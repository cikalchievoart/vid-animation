"""FFmpeg audio mixer (BGM loop/trim/fades, optional VO + sidechain ducking, SFX cues)."""
import os
import subprocess
from pathlib import Path

from .paths import resolve_path


def has_audio_config(audio_cfg: dict | None) -> bool:
    if not audio_cfg or not isinstance(audio_cfg, dict):
        return False
    return bool(audio_cfg.get('bgm') or audio_cfg.get('vo') or (audio_cfg.get('sfx') or []))


def _fmt(val: float) -> str:
    return f'{float(val):.4f}'.rstrip('0').rstrip('.') or '0'


def mix_audio(video_in: Path, audio_cfg: dict | None, spec_dir: Path, duration: float, video_out: Path):
    """Mux configured BGM/VO/SFX onto video_in without re-encoding video; writes atomically to video_out."""
    if not has_audio_config(audio_cfg):
        if video_in.resolve() != video_out.resolve():
            os.replace(video_in, video_out)
        return

    cfg = audio_cfg or {}
    inputs: list[str] = ['-i', str(video_in)]
    filters: list[str] = []
    mix_labels: list[str] = []
    next_idx = 1

    vo_path = None
    vo_idx = None
    if cfg.get('vo'):
        vo_path = resolve_path(spec_dir, cfg['vo'])
        if not vo_path.exists():
            raise FileNotFoundError(f'VO audio not found: {vo_path}')
        vo_idx = next_idx
        next_idx += 1
        inputs.extend(['-i', str(vo_path)])

    bgm_idx = None
    if cfg.get('bgm'):
        bgm_path = resolve_path(spec_dir, cfg['bgm'])
        if not bgm_path.exists():
            raise FileNotFoundError(f'BGM audio not found: {bgm_path}')
        bgm_start = max(0.0, float(cfg.get('bgmStart', 0.0)))
        bgm_idx = next_idx
        next_idx += 1
        inputs.extend(['-stream_loop', '-1', '-ss', _fmt(bgm_start), '-i', str(bgm_path)])

    sfx_entries: list[tuple[int, float, float]] = []
    for item in cfg.get('sfx') or []:
        raw_p = item.get('path')
        if not raw_p:
            continue
        sfx_path = resolve_path(spec_dir, raw_p)
        if not sfx_path.exists():
            raise FileNotFoundError(f'SFX audio not found: {sfx_path}')
        at_sec = max(0.0, float(item.get('at', 0.0)))
        vol = float(item.get('volume', 1.0))
        inputs.extend(['-i', str(sfx_path)])
        sfx_entries.append((next_idx, at_sec, vol))
        next_idx += 1

    # Always prepare a stereo 48kHz base timeline pad matching duration so amix(duration=first) never clips/truncates
    # unless BGM is first and already trimmed to duration.
    has_vo = vo_idx is not None
    if has_vo:
        vo_vol = float(cfg.get('voVolume', 1.0))
        vo_chain = (
            f'[{vo_idx}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,'
            f'apad=whole_dur={_fmt(duration)},atrim=0:{_fmt(duration)},asetpts=PTS-STARTPTS,'
            f'volume={_fmt(vo_vol)}[vo_raw]'
        )
        filters.append(vo_chain)
        if bgm_idx is not None and cfg.get('duck', True):
            filters.append('[vo_raw]asplit=2[vo_mix][vo_sc]')
            mix_labels.append('[vo_mix]')
            duck_src = '[vo_sc]'
        else:
            mix_labels.append('[vo_raw]')
            duck_src = None
    else:
        duck_src = None

    if bgm_idx is not None:
        bgm_vol = float(cfg.get('bgmVolume', 0.25))
        fade_in = max(0.0, min(duration, float(cfg.get('fadeIn', 0.0))))
        fade_out = max(0.0, min(duration, float(cfg.get('fadeOut', 0.0))))
        parts = [
            f'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
            f'atrim=0:{_fmt(duration)}',
            'asetpts=PTS-STARTPTS',
            f'volume={_fmt(bgm_vol)}',
        ]
        if fade_in > 0:
            parts.append(f'afade=t=in:st=0:d={_fmt(fade_in)}')
        if fade_out > 0:
            st = max(0.0, duration - fade_out)
            parts.append(f'afade=t=out:st={_fmt(st)}:d={_fmt(fade_out)}')
        filters.append(f'[{bgm_idx}:a]' + ','.join(parts) + '[bgm_pre]')

        if duck_src is not None:
            filters.append(
                f'[bgm_pre]{duck_src}sidechaincompress=threshold=0.03:ratio=6:attack=25:release=350[bgm_mix]'
            )
            mix_labels.append('[bgm_mix]')
        else:
            mix_labels.append('[bgm_pre]')

    for i, (s_idx, at_sec, vol) in enumerate(sfx_entries):
        delay_ms = int(round(at_sec * 1000))
        lbl = f'[sfx_{i}]'
        chain = [
            'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
            f'volume={_fmt(vol)}',
        ]
        if delay_ms > 0:
            chain.append(f'adelay={delay_ms}|{delay_ms}')
        chain.append(f'apad=whole_dur={_fmt(duration)}')
        chain.append(f'atrim=0:{_fmt(duration)}')
        chain.append('asetpts=PTS-STARTPTS')
        filters.append(f'[{s_idx}:a]' + ','.join(chain) + lbl)
        mix_labels.append(lbl)

    if len(mix_labels) == 1:
        pre_out = mix_labels[0]
    else:
        pre_out = '[mixed]'
        filters.append(
            ''.join(mix_labels) + f'amix=inputs={len(mix_labels)}:duration=first:dropout_transition=0:normalize=0{pre_out}'
        )

    normalize_flag = cfg.get('normalize')
    use_loudnorm = (normalize_flag is True) or (has_vo and normalize_flag is not False)
    if use_loudnorm:
        target_lufs = float(cfg.get('targetLufs', -14.0))
        filters.append(f'{pre_out}loudnorm=I={_fmt(target_lufs)}:TP=-1.5:LRA=11[aout]')
    else:
        filters.append(f'{pre_out}alimiter=limit=0.95:attack=5:release=50[aout]')

    video_out.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = video_out.parent / f'.{video_out.stem}.mux.mp4'
    if tmp_out.exists():
        tmp_out.unlink()

    cmd = [
        'ffmpeg', '-v', 'error', '-y',
        *inputs,
        '-filter_complex', ';'.join(filters),
        '-map', '0:v:0',
        '-map', '[aout]',
        '-c:v', 'copy',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-ar', '48000',
        '-ac', '2',
        '-movflags', '+faststart',
        '-shortest',
        str(tmp_out),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 or not tmp_out.exists():
        if tmp_out.exists():
            tmp_out.unlink()
        raise RuntimeError(f'Audio muxing failed:\n{res.stderr.strip()}')

    os.replace(tmp_out, video_out)
