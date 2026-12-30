"""Centralized repository path constants and path resolution helpers."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / 'src'
TEMPLATE_HTML = SRC_DIR / 'runtime' / 'template.html'
CHARACTERS_DIR = ROOT / 'characters'
ASSETS_DIR = ROOT / 'assets'
VIDEOS_DIR = ROOT / 'videos'
EPISODE_TEMPLATE_DIR = VIDEOS_DIR / '_template'
KIT_DIR = ROOT / '.agents' / 'kit'


def resolve_path(base_dir: Path, raw: str | None, default: Path | None = None) -> Path:
    """Resolve a path relative to base_dir first, falling back to repo ROOT."""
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
