#!/usr/bin/env python3
"""Reusable /roblox scene builder with persistent characters/*.json and lib/roblox/character-kit.js.

Usage:
    python3 scripts/render_roblox.py <spec.json> [--snap 0,0.5,1.0] [--grid out/sheet.png]
"""
import argparse
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
KIT_DIR = ROOT / '.agents' / 'kit'
sys.path.insert(0, str(KIT_DIR))
import anim  # noqa: E402

DEFAULT_TEMPLATE = ROOT / 'lib' / 'roblox' / 'base-template.html'
CHAR_KIT_JS = ROOT / 'lib' / 'roblox' / 'character-kit.js'


def load_characters():
    chars = {}
    char_dir = ROOT / 'characters'
    if char_dir.exists():
        for path in sorted(char_dir.glob('*.json')):
            data = json.loads(path.read_text(encoding='utf-8'))
            cid = data.get('id') or path.stem
            chars[cid] = data
    return chars


def resolve_path(base_dir: Path, raw: str | None, default: Path | None = None) -> Path:
    if not raw:
        if default is None:
            raise ValueError('Missing required path')
        return default
    p = Path(raw)
    if p.is_absolute():
        return p
    cand = (base_dir / p).resolve()
    if cand.exists():
        return cand
    return (ROOT / p).resolve()


def prepare_roblox(template: Path, scene_js: Path | None, spec: dict, characters: dict, dur: float, work: Path):
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)

    html = template.read_text(encoding='utf-8')
    spec_json = json.dumps(spec, ensure_ascii=False).replace('</', '<\\/')
    chars_json = json.dumps(characters, ensure_ascii=False).replace('</', '<\\/')

    html = (
        html
        .replace('__SPEC__', spec_json)
        .replace('__CHARACTERS__', chars_json)
        .replace('__DURATION__', f'{dur:.3f}')
    )
    if scene_js is not None:
        scene_src = scene_js.read_text(encoding='utf-8')
        html = html.replace('/* __SCENE__ */', scene_src)

    (work / 'index.html').write_text(html, encoding='utf-8')

    for f in (KIT_DIR / 'fonts').glob('*.woff2'):
        anim.link(f, work / 'fonts' / f.name)
    anim.link(KIT_DIR / 'vendor' / 'gsap.min.js', work / 'vendor' / 'gsap.min.js')

    three_dir = KIT_DIR / 'node_modules' / 'three'
    anim.link(three_dir / 'build' / 'three.module.js', work / 'vendor' / 'three' / 'three.module.js')
    for rel in ['environments/RoomEnvironment.js', 'geometries/RoundedBoxGeometry.js', 'utils/BufferGeometryUtils.js']:
        anim.link(three_dir / 'examples' / 'jsm' / rel, work / 'vendor' / 'three' / 'addons' / rel)

    anim.link(CHAR_KIT_JS, work / 'lib' / 'character-kit.js')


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


def main():
    parser = argparse.ArgumentParser(description='Render a /roblox scene using shared characters and character-kit.js')
    parser.add_argument('spec', help='Path to scene spec.json')
    parser.add_argument('--snap', help='Comma-separated timestamps for quick PNG snapshots')
    parser.add_argument('--grid', help='Optional output PNG path for a 4x2 contact grid from --snap frames')
    args = parser.parse_args()

    anim.check_setup(three=True)

    spec_path = Path(args.spec).resolve()
    spec_dir = spec_path.parent
    spec = json.loads(spec_path.read_text(encoding='utf-8'))
    characters = load_characters()

    dur = float(spec.get('duration', 6.0)) + float(spec.get('hold', 0.0))
    out = Path(spec.get('out') or spec_path.with_suffix('.mp4'))
    if not out.is_absolute():
        out = (spec_dir / out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    template = resolve_path(spec_dir, spec.get('template'), DEFAULT_TEMPLATE)
    scene_js = resolve_path(spec_dir, spec.get('scene')) if spec.get('scene') else None

    work = spec_dir / '.work' / out.stem
    prepare_roblox(template, scene_js, spec, characters, dur, work)

    if args.snap:
        times = [float(x.strip()) for x in args.snap.split(',') if x.strip()]
        snaps_dir = out.parent / 'snaps'
        if snaps_dir.exists():
            shutil.rmtree(snaps_dir)
        anim.snapshots(work, times, snaps_dir)
        if args.grid:
            grid_path = Path(args.grid).resolve()
            make_grid(snaps_dir, grid_path)
        return

    anim.render(work, out)
    sh = out.with_suffix('.sheet.jpg')
    anim.sheet(out, sh)
    print(f'done: {out}\nsheet: {sh}')


if __name__ == '__main__':
    main()
