"""Build isolated HyperFrames render workspaces by linking src/, episode scripts, and vendor assets."""
import json
import shutil
import sys
from pathlib import Path

from .paths import CHARACTERS_DIR, KIT_DIR, SRC_DIR, TEMPLATE_HTML, resolve_path

sys.path.insert(0, str(KIT_DIR))
import anim  # noqa: E402

SKIP_DIRS = {'.work', 'out', '__pycache__', '.git', 'snaps'}
SKIP_FILES = {'.DS_Store'}


def load_characters() -> dict:
    """Load every character preset JSON from characters/ keyed by id (or stem)."""
    chars = {}
    if CHARACTERS_DIR.exists():
        for path in sorted(CHARACTERS_DIR.glob('*.json')):
            data = json.loads(path.read_text(encoding='utf-8'))
            cid = data.get('id') or path.stem
            chars[cid] = data
    return chars


def link_tree(src_root: Path, dst_root: Path, exts: set[str] | None = None, exclude_names: set[str] | None = None):
    """Recursively hard-link (or copy) files from src_root into dst_root, skipping build/meta dirs."""
    exclude_names = exclude_names or set()
    for path in sorted(src_root.rglob('*')):
        rel = path.relative_to(src_root)
        if any(part in SKIP_DIRS for part in rel.parts):
            continue
        if not path.is_file() or path.name in SKIP_FILES:
            continue
        if rel.as_posix() in exclude_names or (len(rel.parts) == 1 and path.name in exclude_names):
            continue
        if exts is not None and path.suffix.lower() not in exts:
            continue
        anim.link(path, dst_root / rel)


def prepare_workspace(spec_path: Path, spec: dict, characters: dict, dur: float, work: Path):
    """Recreate .work/<stem>/ with index.html, src/, episode/, fonts, GSAP, and Three.js addons."""
    spec_dir = spec_path.parent
    template = resolve_path(spec_dir, spec.get('template'), TEMPLATE_HTML)
    scene_js = resolve_path(spec_dir, spec.get('scene', 'scene.js'))

    if not scene_js.exists():
        raise FileNotFoundError(f'Scene file not found: {scene_js}')

    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True)

    # Link engine modules and episode scripts
    link_tree(SRC_DIR, work / 'src', exts={'.js', '.html'})
    link_tree(spec_dir, work / 'episode', exts={'.js', '.json'}, exclude_names={'spec.json'})

    try:
        rel_scene = scene_js.relative_to(spec_dir)
        scene_module_url = './episode/' + rel_scene.as_posix()
    except ValueError:
        anim.link(scene_js, work / 'episode' / scene_js.name)
        scene_module_url = f'./episode/{scene_js.name}'

    html = template.read_text(encoding='utf-8')
    spec_json = json.dumps(spec, ensure_ascii=False).replace('</', '<\\/')
    chars_json = json.dumps(characters, ensure_ascii=False).replace('</', '<\\/')
    html = (
        html
        .replace('__SPEC__', spec_json)
        .replace('__CHARACTERS__', chars_json)
        .replace('__DURATION__', f'{dur:.3f}')
        .replace('__SCENE_MODULE__', scene_module_url)
    )
    (work / 'index.html').write_text(html, encoding='utf-8')

    # Link shared vendor dependencies from .agents/kit/ (read-only)
    for f in (KIT_DIR / 'fonts').glob('*.woff2'):
        anim.link(f, work / 'fonts' / f.name)
    anim.link(KIT_DIR / 'vendor' / 'gsap.min.js', work / 'vendor' / 'gsap.min.js')

    three_dir = KIT_DIR / 'node_modules' / 'three'
    anim.link(three_dir / 'build' / 'three.module.js', work / 'vendor' / 'three' / 'three.module.js')
    for rel in [
        'environments/RoomEnvironment.js',
        'geometries/RoundedBoxGeometry.js',
        'utils/BufferGeometryUtils.js',
    ]:
        anim.link(three_dir / 'examples' / 'jsm' / rel, work / 'vendor' / 'three' / 'addons' / rel)
