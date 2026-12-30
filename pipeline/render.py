#!/usr/bin/env python3
"""Main CLI to snapshot, render, remix audio, and QA-check any Roblox episode spec.json.

Usage:
    python3 pipeline/render.py <spec.json> [--snap 0,0.5,1.0] [--grid out/sheet.png]
    python3 pipeline/render.py <spec.json> [--no-audio] [--remix-audio] [--qa-only] [--skip-qa]
"""
import argparse
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.audio import has_audio_config, mix_audio  # noqa: E402
from pipeline.paths import KIT_DIR  # noqa: E402
from pipeline.qa import make_contact_sheet, make_grid, validate_video  # noqa: E402
from pipeline.workspace import load_characters, prepare_workspace  # noqa: E402

sys.path.insert(0, str(KIT_DIR))
import anim  # noqa: E402


def main():
    parser = argparse.ArgumentParser(description='Render a Roblox episode using src/ ES modules and characters/*.json')
    parser.add_argument('spec', help='Path to episode spec.json')
    parser.add_argument('--snap', help='Comma-separated timestamps for quick PNG snapshots')
    parser.add_argument('--grid', help='Optional output PNG path for a 4x2 contact grid from --snap frames')
    parser.add_argument('--no-audio', action='store_true', help='Skip audio mixing even if spec.json defines audio')
    parser.add_argument('--remix-audio', action='store_true', help='Remix spec audio onto existing output MP4 without re-rendering')
    parser.add_argument('--qa-only', action='store_true', help='Run QA validation only on existing output MP4')
    parser.add_argument('--skip-qa', action='store_true', help='Skip post-render QA validation')
    args = parser.parse_args()

    spec_path = Path(args.spec).resolve()
    spec_dir = spec_path.parent
    spec = json.loads(spec_path.read_text(encoding='utf-8'))

    dur = float(spec.get('duration', 6.0)) + float(spec.get('hold', 0.0))
    out = Path(spec.get('out') or spec_path.with_suffix('.mp4'))
    if not out.is_absolute():
        out = (spec_dir / out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet_out = out.with_suffix('.sheet.jpg')

    audio_cfg = spec.get('audio')
    want_audio = (not args.no_audio) and has_audio_config(audio_cfg)

    if args.qa_only:
        res = validate_video(out, dur, expect_audio=want_audio)
        if not res['ok']:
            sys.exit(1)
        return

    if args.remix_audio:
        if not out.exists():
            sys.exit(f'cannot remix audio; output video not found: {out}')
        print(f'remixing audio onto {out.name} ...', flush=True)
        mix_audio(out, audio_cfg, spec_dir, dur, out)
        if not sheet_out.exists():
            make_contact_sheet(out, sheet_out)
        print(f'done: {out}\nsheet: {sheet_out}')
        if not args.skip_qa:
            res = validate_video(out, dur, expect_audio=want_audio)
            if not res['ok']:
                sys.exit(1)
        return

    anim.check_setup(three=True)
    characters = load_characters()
    work = spec_dir / '.work' / out.stem
    prepare_workspace(spec_path, spec, characters, dur, work)

    if args.snap:
        times = [float(x.strip()) for x in args.snap.split(',') if x.strip()]
        snaps_dir = out.parent / 'snaps'
        if snaps_dir.exists():
            shutil.rmtree(snaps_dir)
        anim.snapshots(work, times, snaps_dir)
        if args.grid:
            make_grid(snaps_dir, Path(args.grid).resolve())
        return

    if want_audio:
        raw_video = out.with_name(f'.{out.stem}.video.mp4')
        anim.render(work, raw_video)
        try:
            print(f'mixing audio into {out.name} ...', flush=True)
            mix_audio(raw_video, audio_cfg, spec_dir, dur, out)
        finally:
            if raw_video.exists():
                raw_video.unlink()
    else:
        anim.render(work, out)

    make_contact_sheet(out, sheet_out)
    print(f'done: {out}\nsheet: {sheet_out}')

    if not args.skip_qa:
        res = validate_video(out, dur, expect_audio=want_audio)
        if not res['ok']:
            sys.exit(1)


if __name__ == '__main__':
    main()
