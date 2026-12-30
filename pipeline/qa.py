"""Automated video QA checks (ffprobe metadata, black frames, audio clipping/silence) and contact sheets."""
import json
import re
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

from .paths import KIT_DIR

sys.path.insert(0, str(KIT_DIR))
import anim  # noqa: E402


def probe_video(video: Path) -> dict:
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(video)],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(r.stdout)


def detect_black_frames(video: Path, min_dur: float = 0.2) -> list[dict]:
    r = subprocess.run(
        ['ffmpeg', '-hide_banner', '-i', str(video), '-vf', f'blackdetect=d={min_dur}:pix_th=0.10', '-an', '-f', 'null', '-'],
        capture_output=True,
        text=True,
    )
    hits = []
    for line in r.stderr.splitlines():
        m = re.search(r'black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)', line)
        if m:
            hits.append({'start': float(m.group(1)), 'end': float(m.group(2)), 'duration': float(m.group(3))})
    return hits


def measure_audio_levels(video: Path) -> dict | None:
    r = subprocess.run(
        ['ffmpeg', '-hide_banner', '-i', str(video), '-vn', '-af', 'volumedetect', '-f', 'null', '-'],
        capture_output=True,
        text=True,
    )
    mean_m = re.search(r'mean_volume:\s*([-\d.inf]+)\s*dB', r.stderr)
    max_m = re.search(r'max_volume:\s*([-\d.inf]+)\s*dB', r.stderr)
    if not mean_m or not max_m:
        return None
    return {
        'mean_volume': float(mean_m.group(1)),
        'max_volume': float(max_m.group(1)),
    }


def _parse_fps(raw: str | None) -> float:
    if not raw:
        return 0.0
    try:
        return float(Fraction(raw))
    except (ValueError, ZeroDivisionError):
        return 0.0


def validate_video(video: Path, expected_duration: float, expect_audio: bool = False) -> dict:
    """Run full QA checks and print a concise status table; returns {'ok': bool, 'checks': [...]}."""
    checks: list[tuple[str, bool, str]] = []

    exists = video.exists() and video.stat().st_size > 0
    size_mb = (video.stat().st_size / (1024 * 1024)) if exists else 0.0
    checks.append(('file', exists, f'{size_mb:.2f} MB' if exists else 'missing or empty'))
    if not exists:
        _print_report(video, checks)
        return {'ok': False, 'checks': checks}

    info = probe_video(video)
    streams = info.get('streams', [])
    fmt = info.get('format', {})
    vstream = next((s for s in streams if s.get('codec_type') == 'video'), None)
    astream = next((s for s in streams if s.get('codec_type') == 'audio'), None)

    v_ok = vstream is not None
    checks.append(('video_stream', v_ok, 'present' if v_ok else 'missing'))
    if vstream:
        codec = vstream.get('codec_name')
        checks.append(('video_codec', codec == 'h264', str(codec)))
        w, h = int(vstream.get('width', 0)), int(vstream.get('height', 0))
        checks.append(('resolution', (w, h) == (1080, 1920), f'{w}x{h}'))
        pix = vstream.get('pix_fmt')
        checks.append(('pix_fmt', pix == 'yuv420p', str(pix)))
        fps = _parse_fps(vstream.get('r_frame_rate'))
        checks.append(('fps', abs(fps - 30.0) <= 0.1, f'{fps:.2f}'))

    dur = float(fmt.get('duration', 0.0))
    dur_ok = abs(dur - expected_duration) <= 0.15
    checks.append(('duration', dur_ok, f'{dur:.3f}s (expected {expected_duration:.3f}s)'))

    blacks = detect_black_frames(video, min_dur=0.2)
    checks.append(('black_frames', len(blacks) == 0, f'{len(blacks)} found' if blacks else 'none'))

    if expect_audio:
        a_ok = astream is not None and astream.get('codec_name') == 'aac'
        checks.append(('audio_stream', a_ok, astream.get('codec_name', 'missing') if astream else 'missing'))
        if a_ok:
            levels = measure_audio_levels(video)
            if levels is None:
                checks.append(('audio_levels', False, 'could not measure'))
            else:
                max_ok = levels['max_volume'] < -0.1
                mean_ok = levels['mean_volume'] > -55.0
                checks.append(('audio_clipping', max_ok, f"max {levels['max_volume']:.1f} dB"))
                checks.append(('audio_level', mean_ok, f"mean {levels['mean_volume']:.1f} dB"))

    _print_report(video, checks)
    return {'ok': all(ok for _, ok, _ in checks), 'checks': checks}


def _print_report(video: Path, checks: list[tuple[str, bool, str]]):
    print(f'\nQA Report: {video.name}')
    for name, ok, detail in checks:
        status = 'PASS' if ok else 'FAIL'
        print(f'  [{status}] {name:<15} {detail}')


def make_grid(snaps_dir: Path, out_path: Path, cols: int = 4, rows: int = 2, cell_w: int = 540, cell_h: int = 960):
    shots = sorted(snaps_dir.glob('frame-*.png'))
    if not shots:
        sys.exit(f'no snapshots found in {snaps_dir}')
    selected = shots[: cols * rows]
    inputs = []
    for s in selected:
        inputs.extend(['-i', str(s)])
    n = len(selected)
    filters = [f'[{i}:v]scale={cell_w}:{cell_h}[v{i}]' for i in range(n)]
    concat_in = ''.join(f'[v{i}]' for i in range(n))
    filters.append(f'{concat_in}concat=n={n}:v=1:a=0,tile={cols}x{rows}:margin=8:padding=8:color=0xeef3f9[out]')
    out_path.parent.mkdir(parents=True, exist_ok=True)
    anim.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters), '-map', '[out]', '-frames:v', '1', str(out_path)])
    print(f'grid: {out_path}')


def make_contact_sheet(video: Path, out_path: Path, n: int = 6):
    anim.sheet(video, out_path, n=n)
