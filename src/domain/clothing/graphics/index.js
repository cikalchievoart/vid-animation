// Shirt chest graphic registry, texture factory, and plane mesh helper.
import * as THREE from 'three';
import { once, paint } from '../../../core/geometry.js';
import { drawRetroBolt } from './retro-bolt.js';
import { drawLolWink } from './lol-wink.js';

export const SHIRT_GRAPHICS = {
  retroBolt: drawRetroBolt,
  lolWink: drawLolWink,
};

// Chest graphic painted on transparent canvas so it layers seamlessly on any tee.
export function shirtGraphicTexture(cfg = {}) {
  const style = cfg.style || 'retroBolt';
  const primary = cfg.primary || '#2563eb';
  const secondary = cfg.secondary || '#60a5fa';
  const accent = cfg.accent || '#facc15';
  const ink = cfg.ink || '#1e293b';
  const text = cfg.text || 'LOL';
  const color = cfg.color || '#18181b';
  const key = `shirt_gfx_v2_${style}_${primary}_${secondary}_${accent}_${ink}_${text}_${color}`;

  return once(key, () => paint(512, 712, (g) => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const draw = SHIRT_GRAPHICS[style];
    if (draw) draw(g, { ...cfg, primary, secondary, accent, ink, text, color });
  }));
}

export function addShirtGraphic(parent, cfg, w, h, y, z) {
  const mat = new THREE.MeshStandardMaterial({
    map: shirtGraphicTexture(cfg),
    transparent: true,
    depthWrite: false,
    roughness: 0.64,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const m = new THREE.Mesh(once(`shirt_gfx_geo_${w}x${h}`, () => new THREE.PlaneGeometry(w, h)), mat);
  m.position.set(0, y, z);
  m.receiveShadow = true;
  m.castShadow = false;
  parent.add(m);
  return m;
}
