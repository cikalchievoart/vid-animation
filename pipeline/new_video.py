#!/usr/bin/env python3
"""Scaffold a new Roblox episode folder from videos/_template/.

Usage:
    python3 pipeline/new_video.py <slug> [--title "Judul Video"] [--duration 15.0]
"""
import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from pipeline.paths import EPISODE_TEMPLATE_DIR, VIDEOS_DIR  # noqa: E402


def _default_title(slug: str) -> str:
    cleaned = re.sub(r'^\d+[-_]*', '', slug).replace('-', ' ').replace('_', ' ').strip()
    return cleaned.title() if cleaned else slug


def main():
    parser = argparse.ArgumentParser(description='Create a new video episode folder from videos/_template/')
    parser.add_argument('slug', help='Folder slug under videos/ (e.g. 01-sekolah-kocak)')
    parser.add_argument('--title', help='Human-readable video title')
    parser.add_argument('--duration', type=float, default=15.0, help='Initial target duration in seconds')
    args = parser.parse_args()

    if not EPISODE_TEMPLATE_DIR.exists():
        sys.exit(f'template folder not found: {EPISODE_TEMPLATE_DIR}')

    dst = VIDEOS_DIR / args.slug
    if dst.exists():
        sys.exit(f'destination already exists: {dst}')

    title = args.title or _default_title(args.slug)
    out_file = f'out/{args.slug}.mp4'
    dur_str = f'{args.duration:g}'
    if '.' not in dur_str:
        dur_str = f'{args.duration:.1f}'

    shutil.copytree(EPISODE_TEMPLATE_DIR, dst)
    replacements = {
        '__SLUG__': args.slug,
        '__TITLE__': title,
        '__DURATION__': dur_str,
        '__OUT__': out_file,
    }
    for name in ('plan.md', 'script.md', 'spec.json', 'scene.js'):
        p = dst / name
        if p.exists():
            text = p.read_text(encoding='utf-8')
            for k, v in replacements.items():
                text = text.replace(k, v)
            p.write_text(text, encoding='utf-8')

    print(f'created: {dst}')
    print('next steps:')
    print(f'  1. Isi rencana & naskah di videos/{args.slug}/plan.md dan script.md')
    print(f'  2. Edit koreografi di videos/{args.slug}/scene.js & timing di spec.json')
    print(f'  3. Quick snapshot: python3 pipeline/render.py videos/{args.slug}/spec.json --snap 0,1.5,3.0')
    print(f'  4. Full render:    python3 pipeline/render.py videos/{args.slug}/spec.json')


if __name__ == '__main__':
    main()
