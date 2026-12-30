// HyperFrames runtime bootstrapper: initializes character presets, mounts the episode scene,
// and wires deterministic time seeking via hf-seek.
import { initCharacters } from '../domain/characters/registry.js';

export function bootstrap({ spec, characters, duration, sceneModule }) {
  initCharacters(characters || {});

  if (typeof sceneModule?.createScene !== 'function') {
    throw new Error('Episode scene module must export createScene({ spec, characters, duration }).');
  }

  const res = sceneModule.createScene({ spec, characters, duration });
  const renderAt = typeof res === 'function' ? res : res?.renderAt;

  if (typeof renderAt !== 'function') {
    throw new Error('createScene() must return renderAt(t) or { renderAt(t) }.');
  }

  window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
  renderAt(window.__hfThreeTime || 0);
}
