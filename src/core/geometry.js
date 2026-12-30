// Core Three.js primitives, caching, vertex shading, materials, canvas textures, and geometry merging.
import * as THREE from 'three';
import { D, clamp, lerp } from './math.js';

const _made = new Map();
export const once = (key, fn) => { if (!_made.has(key)) _made.set(key, fn()); return _made.get(key); };

// every shape gets a soft baked gradient (darker towards the bottom) as vertex colours
export function shaded(geo, k = .15) {
  geo.computeBoundingBox(); const { min, max } = geo.boundingBox, p = geo.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = (p.getY(i) - min.y) / Math.max(1e-6, max.y - min.y), s = 1 - k * (1 - v) ** 1.5; c.set([s, s, s], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}

// a block with soft rounded edges. prof: [[v 0..1 from the bottom, extra width]], for cuffs, hems and flares. seg: extra rings, so it can bend
export function block(w, h, d, o = {}) {
  return once('b' + [w, h, d] + JSON.stringify(o), () => {
    const { r = .13, n = 4, prof = [[0, 0], [1, 0]], shade = .15, seg = 1, y0 = 0 } = o;
    const R = Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002), lv = [];
    const grow = (v) => { let i = 0; while (i < prof.length - 2 && v > prof[i + 1][0]) i++; const [a, x] = prof[i], [b, y] = prof[i + 1]; return lerp(x, y, clamp((v - a) / (b - a))); };
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; lv.push([-h / 2 + R * (1 - Math.cos(a)), R * (1 - Math.sin(a)), grow(0)]); }
    const vs = new Set(prof.map((p) => p[0])); for (let i = 1; i < seg; i++) vs.add(i / seg);
    for (const v of [...vs].sort((a, b) => a - b)) if (v > .001 && v < .999) lv.push([lerp(-h / 2 + R, h / 2 - R, v), 0, grow(v)]);
    for (let i = n; i >= 0; i--) { const a = i / n * Math.PI / 2; lv.push([h / 2 - R * (1 - Math.cos(a)), R * (1 - Math.sin(a)), grow(1)]); }
    const m = 4 * (n + 1), pos = [], uv = [], idx = [];
    for (const [y, ins, g] of lv) {
      const X = (w + g) / 2 - ins, Z = (d + g) / 2 - ins, cr = Math.max(R - ins, .01);
      for (let q = 0; q < 4; q++) for (let j = 0; j <= n; j++) {
        const a = (q + j / n) * Math.PI / 2, sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1;
        pos.push(sx * (X - cr) + cr * Math.cos(a), y + y0, sz * (Z - cr) + cr * Math.sin(a)); uv.push((q * (n + 1) + j) / m, (y + h / 2) / h);
      }
    }
    for (let i = 0; i < lv.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); }
    const c0 = pos.length / 3; pos.push(0, -h / 2 + y0, 0, 0, h / 2 + y0, 0); uv.push(.5, 0, .5, 1);
    const top = (lv.length - 1) * m;
    for (let j = 0; j < m; j++) { const k = (j + 1) % m; idx.push(c0, j, k, c0 + 1, top + k, top + j); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals(); return shaded(geo, shade);
  });
}

export const ball = (r, o = {}) => once('s' + r + JSON.stringify(o), () => shaded(new THREE.SphereGeometry(r, 24, 18), o.shade ?? .15));
export const tube = (r, h, o = {}) => once('t' + r + ',' + h + JSON.stringify(o), () => shaded(new THREE.CylinderGeometry(o.top ?? r, r, h, o.seg ?? 16), o.shade ?? .12));
export const lathe = (key, pts, seg = 44, shade = .15) => once('l' + key, () => shaded(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg), shade));
export const plastic = (color, o = {}) => once('m' + color + (o.map ? o.map.uuid : '') + (o.rough ?? ''), () => new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? .52, metalness: 0, vertexColors: true, map: o.map || null }));
export const glowing = (color, k = 1) => once('g' + color + k, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));

export function add(parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? plastic(mat) : mat);
  m.position.set(x, y, z); m.rotation.set(rx * D, ry * D, rz * D); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; };

// a texture drawn with canvas 2D
export function paint(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Merge an array of compatible BufferGeometries into one draw call.
export function mergeGeos(list) {
  let vCount = 0, iCount = 0;
  for (const g of list) {
    vCount += g.attributes.position.count;
    iCount += g.index.count;
  }
  const pos = new Float32Array(vCount * 3);
  const nrm = new Float32Array(vCount * 3);
  const uv = new Float32Array(vCount * 2);
  const col = new Float32Array(vCount * 3);
  const idx = new Uint32Array(iCount);
  let vOff = 0, iOff = 0;
  for (const g of list) {
    const vc = g.attributes.position.count;
    pos.set(g.attributes.position.array, vOff * 3);
    nrm.set(g.attributes.normal.array, vOff * 3);
    uv.set(g.attributes.uv.array, vOff * 2);
    col.set(g.attributes.color.array, vOff * 3);
    const gi = g.index.array;
    for (let k = 0; k < gi.length; k++) idx[iOff + k] = gi[k] + vOff;
    vOff += vc;
    iOff += gi.length;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}
