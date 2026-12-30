// Character preset registry loaded from characters/*.json at runtime bootstrap.
import { deepMerge } from '../../core/math.js';
import { makeKid } from './builder.js';

let _characters = {};

export function initCharacters(map = {}) {
  _characters = { ...map };
}

export function getCharacters() {
  return _characters;
}

export function getCharacterPreset(name) {
  const entry = _characters[name];
  if (!entry) {
    throw new Error(`Unknown character preset: "${name}". Available: ${Object.keys(_characters).join(', ')}`);
  }
  return entry;
}

export function makeCharacter(name, overrides = {}) {
  const entry = getCharacterPreset(name);
  const merged = deepMerge(entry.spec || entry, overrides);
  return makeKid(merged);
}

export function makeMainCharacter(overrides = {}) {
  const mainEntry = Object.values(_characters).find((c) => c.role === 'main-character') || _characters.miko;
  if (!mainEntry) throw new Error('No main character preset found in CHARACTERS.');
  return makeCharacter(mainEntry.id, overrides);
}
