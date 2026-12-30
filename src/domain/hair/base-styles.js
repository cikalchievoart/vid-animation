// Built-in /roblox base hair styles and hats.
import * as THREE from 'three';
import { D, TAU, rng, smooth, lerp } from '../../core/math.js';
import { once, shaded, block, ball, lathe, add } from '../../core/geometry.js';
import { HEAD, hairCap } from './strand-geometry.js';

export const BASE_HAIR = {
  short: (g, m) => add(g, hairCap('short', (a) => a < 62 ? .34 + .05 * Math.sin(a * .12) : lerp(.3, -.28, smooth(62, 130, a)), { lump: (th) => .012 * Math.sin(th * 9) }), m),
  swoop: (g, m) => add(g, hairCap('swoop', (a, s) => a < 66 ? .30 + .12 * Math.sin(s * D * 1.5 + .4) : lerp(.16, -.36, smooth(66, 120, a)), { out: .1, dome: .42, lump: (th, s) => .05 * Math.sin(th * 1.5 + 1) * (1 - s) }), m),
  bob: (g, m) => add(g, hairCap('bob', (a) => a < 52 ? .33 : lerp(.33, -.62, smooth(52, 66, a)), { out: .12, dome: .36, lump: (th, s) => s > .7 ? .05 * (s - .7) / .3 : 0 }), m),
  long: (g, m) => { add(g, hairCap('long', (a) => a < 52 ? .33 : a < 110 ? lerp(.33, -.5, smooth(52, 66, a)) : lerp(-.5, -1.45, smooth(110, 140, a)), { out: .1, lump: (th, s) => .014 * Math.sin(th * 10) * s }), m); },
  pony: (g, m) => { BASE_HAIR.short(g, m); add(g, block(.46, 1.25, .42, { r: .2, prof: [[0, -.22], [.6, .12], [1, 0]] }), m, 0, -.1, -1.02, -14); add(g, ball(.2), '#ff4f8b', 0, .46, -.86); },
  buns: (g, m) => { BASE_HAIR.short(g, m); for (const s of [-1, 1]) add(g, ball(.36), m, s * .62, .78, -.1); },
  curly: (g, m) => { const r = rng(7); add(g, hairCap('curlybase', (a) => a < 60 ? .36 : lerp(.3, -.2, smooth(60, 120, a)), { out: .06 }), m); for (let i = 0; i < 34; i++) { const a = r() * TAU, e = r(), q = .34 + .52 * Math.sqrt(1 - e * e * .8); if (Math.cos(a) > .45 && e < .45) continue; add(g, ball(.25), m, Math.sin(a) * q, .34 + e * .5, Math.cos(a) * q); } },
  spiky: (g, m) => { BASE_HAIR.short(g, m); for (let i = 0; i < 9; i++) { const a = (i - 4) * 24, row = i % 2; add(g, once('spike', () => shaded(new THREE.ConeGeometry(.2, .55, 5), .1)), m, Math.sin(a * D) * .52, .82, (row ? .28 : -.18), row ? 34 : -10, 0, -a * .55); } },
};

export const HATS = {
  beanie: (g, c, pom) => {
    add(g, hairCap('beanie', () => .32, { out: .1, dome: .62, pw: .78, lump: (th) => .012 * Math.cos(th * 26) }), c);
    add(g, once('cuff', () => {
      const pts = [], n = 10; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; pts.push(new THREE.Vector2(HEAD.r + .1 + .13 * Math.cos(a) ** .6, .46 + .19 * Math.sin(a))); }
      const geo = new THREE.LatheGeometry(pts, 130), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const th = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + .016 * Math.cos(th * 32); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
      geo.computeVertexNormals(); return shaded(geo, .2);
    }), c);
    if (pom) add(g, once('pom', () => { const geo = new THREE.SphereGeometry(.31, 30, 22), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .09 * Math.sin(x * 31 + 1) * Math.sin(y * 29) * Math.sin(z * 33 + 2) + .03 * Math.sin(y * 60 + x * 40); p.setXYZ(i, x * k, y * k, z * k); } geo.computeVertexNormals(); return shaded(geo, .22); }), pom, 0, 1.2, 0);
  },
  cap: (g, c) => { add(g, hairCap('capdome', () => .28, { out: .1, dome: .44 }), c); add(g, block(1.2, .1, .8, { r: .05 }), c, 0, .33, 1.02, 8); add(g, ball(.08), c, 0, .83, 0); },
  band: (g, c) => add(g, lathe('band', [[HEAD.r + .1, .22], [HEAD.r + .13, .26], [HEAD.r + .13, .44], [HEAD.r + .1, .48]]), c),
};
