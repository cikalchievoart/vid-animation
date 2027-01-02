#!/usr/bin/env python3
"""Generate per-beat Indonesian VO using ElevenLabs REST API (stdlib only), measure durations, and sync spec.json.

Usage:
    python pipeline/tts.py [--voice-id <id>] [--model eleven_multilingual_v2] [--speed 1.14] [--gap 0.14]
"""
import argparse
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENV_PATH = ROOT / '.env'
SCRIPT_MD = ROOT / 'videos' / '00-character-showcase' / 'script.md'
SPEC_JSON = ROOT / 'videos' / '00-character-showcase' / 'spec.json'
VO_DIR = ROOT / 'assets' / 'audio' / 'vo'

# Energetic youthful voices (Adam intentionally excluded per user feedback)
VOICE_FALLBACKS = [
    ('Liam', 'TX3LPaxmHKxFdv7VOQHJ'),
    ('Charlie', 'IKne3meq5aSn9XLyUdCD'),
    ('Will', 'bIHbv24MWmeRgasZH58o'),
    ('Chris', 'iP95p4xoKVk53GoZ742B'),
]

SFX_ANCHORS = [
    ('pop-float.wav', 0, 0.25, 0.55),
    ('ding.wav', 1, 0.55, 0.52),
    ('clunk.wav', 2, 0.15, 0.52),
    ('boing.wav', 2, 0.65, 0.50),
    ('whip-whoosh.wav', 3, 0.00, 0.56),
    ('ding.wav', 3, 0.55, 0.48),
    ('pop-float.wav', 4, 0.45, 0.54),
    ('record-scratch.wav', 5, 0.20, 0.50),
    ('whoosh-up.wav', 5, 0.60, 0.52),
    ('megaphone-beep.wav', 6, 0.35, 0.52),
    ('low-rumble.wav', 7, 0.15, 0.56),
    ('low-rumble.wav', 8, 0.15, 0.58),
    ('jump-whoosh.wav', 9, 0.18, 0.54),
    ('paper-flutter.wav', 9, 0.58, 0.50),
    ('idea-chime.wav', 10, 0.35, 0.54),
    ('thud-settle.wav', 10, 0.65, 0.60),
    ('cheer.wav', 11, 0.08, 0.48),
    ('record-scratch.wav', 11, 0.62, 0.48),
    ('clunk.wav', 12, 0.72, 0.56),
]


def load_api_key() -> str:
    if os.environ.get('ELEVENLABS_API_KEY'):
        return os.environ['ELEVENLABS_API_KEY'].strip()
    if ENV_PATH.exists():
        for line in ENV_PATH.read_text(encoding='utf-8').splitlines():
            line = line.strip()
            if line.startswith('ELEVENLABS_API_KEY='):
                return line.split('=', 1)[1].strip().strip('"').strip("'")
    sys.exit('ELEVENLABS_API_KEY not found in environment or .env')


def parse_vo_lines(md_path: Path) -> list[str]:
    text = md_path.read_text(encoding='utf-8')
    lines = []
    for raw in text.splitlines():
        m = re.match(r'^\d+\.\s+(.+?)\s*$', raw)
        if m:
            lines.append(m.group(1))
    if not lines:
        sys.exit(f'No numbered VO lines found in {md_path}')
    return lines


def call_tts(api_key: str, voice_id: str, model_id: str, speed: float, text: str, out_path: Path) -> tuple[bool, int, str]:
    url = f'https://api.elevenlabs.io/v1/text-to-speech/{voice_id}'
    payload = json.dumps({
        'text': text,
        'model_id': model_id,
        'voice_settings': {
            'stability': 0.42,
            'similarity_boost': 0.80,
            'style': 0.40,
            'use_speaker_boost': True,
            'speed': speed,
        },
    }).encode('utf-8')
    req = urllib.request.Request(
        url,
        data=payload,
        method='POST',
        headers={
            'xi-api-key': api_key,
            'Content-Type': 'application/json',
            'Accept': 'audio/mpeg',
            'User-Agent': 'vid-animation-tts/1.0',
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            out_path.write_bytes(resp.read())
            return True, resp.status, ''
    except urllib.error.HTTPError as e:
        return False, e.code, e.read().decode('utf-8', 'replace')


def probe_duration(path: Path) -> float:
    r = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(r.stdout.strip())


def concat_beats(files: list[Path], gap: float, out_path: Path):
    inputs = []
    for f in files:
        inputs.extend(['-i', str(f)])
    n = len(files)
    parts = [f'[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,apad=pad_dur={gap:.3f}[a{i}]' for i in range(n)]
    chain = ''.join(f'[a{i}]' for i in range(n)) + f'concat=n={n}:v=0:a=1[out]'
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(parts) + ';' + chain,
         '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '192k', str(out_path)],
        check=True,
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--voice-id', default='')
    parser.add_argument('--model', default='eleven_multilingual_v2')
    parser.add_argument('--speed', type=float, default=1.14)
    parser.add_argument('--gap', type=float, default=0.14)
    args = parser.parse_args()

    api_key = load_api_key()
    if not api_key.startswith('sk_'):
        sys.exit('ELEVENLABS_API_KEY in .env must start with "sk_".')

    candidates = [('Custom', args.voice_id)] if args.voice_id else VOICE_FALLBACKS
    VO_DIR.mkdir(parents=True, exist_ok=True)
    lines = parse_vo_lines(SCRIPT_MD)
    total_words = sum(len(l.split()) for l in lines)

    # Probe first beat to choose a working non-Adam voice ID
    chosen_name, chosen_id = None, None
    first_out = VO_DIR / 'ep00-beat-01.mp3'
    for name, vid in candidates:
        ok, code, err = call_tts(api_key, vid, args.model, args.speed, lines[0], first_out)
        if ok:
            chosen_name, chosen_id = name, vid
            print(f'Selected voice "{chosen_name}" ({chosen_id}, speed={args.speed}, model={args.model})')
            break
        print(f'  voice "{name}" ({vid}) failed HTTP {code}: {err[:160]}')
        if code not in (400, 404, 422):
            sys.exit(f'Stopping due to HTTP {code} from ElevenLabs.')

    if not chosen_id:
        sys.exit('All fallback voice IDs failed; provide a valid --voice-id from your ElevenLabs account.')

    files: list[Path] = [first_out]
    d1 = probe_duration(first_out)
    cursor = d1 + args.gap
    beats = [0.0, round(cursor, 3)]
    print(f'  beat 01: {d1:.2f}s  -> {first_out.name}')

    for idx, line in enumerate(lines[1:], start=2):
        out_f = VO_DIR / f'ep00-beat-{idx:02d}.mp3'
        ok, code, err = call_tts(api_key, chosen_id, args.model, args.speed, line, out_f)
        if not ok:
            sys.exit(f'ElevenLabs HTTP {code} on beat {idx:02d}: {err}')
        dur = probe_duration(out_f)
        cursor += dur + args.gap
        beats.append(round(cursor, 3))
        files.append(out_f)
        print(f'  beat {idx:02d}: {dur:.2f}s  -> {out_f.name}')

    merged = VO_DIR / 'ep00-vo.mp3'
    concat_beats(files, args.gap, merged)
    vo_dur = probe_duration(merged)
    wpm = total_words / max(1e-3, vo_dur) * 60.0
    total_dur = round(vo_dur + 0.6, 2)
    print(f'VO measured: {vo_dur:.2f}s ({total_words} words, {wpm:.1f} wpm), video duration: {total_dur:.2f}s')

    sfx_list = []
    for fname, bi, frac, vol in SFX_ANCHORS:
        at = round(beats[bi] + (beats[bi + 1] - beats[bi]) * frac, 3)
        sfx_list.append({'path': f'assets/audio/sfx/ep00/{fname}', 'at': at, 'volume': vol})

    spec = json.loads(SPEC_JSON.read_text(encoding='utf-8'))
    spec['title'] = 'Tiap Diomelin, Dapat Sejuta'
    spec['beats'] = beats
    spec['duration'] = total_dur
    audio = spec.setdefault('audio', {})
    audio['vo'] = 'assets/audio/vo/ep00-vo.mp3'
    audio['voVolume'] = 1.0
    audio['bgmVolume'] = 0.22
    audio['duck'] = True
    audio['normalize'] = True
    audio['targetLufs'] = -14.0
    audio['sfx'] = sfx_list
    SPEC_JSON.write_text(json.dumps(spec, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'spec.json updated: voice="{chosen_name}", {len(beats)} beat markers, {len(sfx_list)} SFX cues.')


if __name__ == '__main__':
    main()
