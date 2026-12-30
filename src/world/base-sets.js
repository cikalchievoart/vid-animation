// Built-in /roblox props, streets, chalkboard handwriting, and indoor rooms.
import * as THREE from 'three';
import { D, TAU, lerp, rng } from '../core/math.js';
import { once, shaded, block, ball, tube, lathe, plastic, glowing, add, group, paint } from '../core/geometry.js';
import { INK } from '../core/faces.js';

export const PROPS = {
  desk: (parent, x, z, yaw = 0, { paper = true, pencil = '#ffc928' } = {}) => {           // top at y 2.36
    const g = group(parent, x, 0, z); g.rotation.y = yaw * D;
    add(g, block(3.3, .24, 2.3, { r: .09 }), '#f0c27a', 0, 2.24, 0); add(g, block(3.0, .34, 2.0, { r: .06 }), '#8f9bab', 0, 1.98, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, tube(.1, 2, { shade: .2 }), '#8f9bab', a * 1.38, 1, b * .88);
    if (paper) add(g, block(.95, .025, 1.25, { r: .01, shade: 0 }), '#ffffff', -.25, 2.375, .1, 0, 14);
    if (pencil) add(g, tube(.05, .95, { seg: 6 }), pencil, .72, 2.41, .1, 90, 0, 24);
    return g; },
  chair: (parent, x, z, yaw = 0, color = '#2f7be0') => {                                  // seat at y 1.5
    const g = group(parent, x, 0, z); g.rotation.y = yaw * D;
    add(g, block(1.9, .18, 1.7, { r: .08 }), color, 0, 1.41, 0); add(g, block(1.9, 1.05, .18, { r: .08 }), color, 0, 2.5, -.86, -7);
    for (const a of [-1, 1]) { add(g, tube(.075, 1.4), '#8f9bab', a * .78, .68, .65); add(g, tube(.075, 2.6), '#8f9bab', a * .78, 1.28, -.78); }
    return g; },
  bigDesk: (parent, x, z) => {                                                              // the teacher's desk, top at y 2.9
    const g = group(parent, x, 0, z), wood = '#a8673a', dark = '#8a4f2a';
    add(g, block(5.6, .32, 2.9, { r: .12 }), '#c98850', 0, 2.74, 0);
    for (const s of [-1, 1]) { add(g, block(1.5, 2.55, 2.5, { r: .1 }), wood, s * 1.9, 1.3, 0); for (const f of [-1, 1]) for (let i = 0; i < 2; i++) { add(g, block(1.2, .95, .1, { r: .05 }), dark, s * 1.9, .8 + i * 1.15, f * 1.27); add(g, ball(.1), '#ffd667', s * 1.9, .8 + i * 1.15, f * 1.36); } }
    add(g, block(2.4, 1.5, .16, { r: .05 }), dark, 0, 1.85, 0); return g; },
  globe: (parent, x, y, z) => {
    const g = group(parent, x, y, z), map = once('globemap', () => paint(512, 256, (c) => { c.fillStyle = '#2f93e6'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#62c454'; const r = rng(5); for (let i = 0; i < 9; i++) { const a = r() * 512, b = 50 + r() * 150; for (let j = 0; j < 7; j++) { c.beginPath(); c.ellipse(a + (r() - .5) * 80, b + (r() - .5) * 60, 14 + r() * 24, 10 + r() * 18, r() * 3, 0, TAU); c.fill(); } } }));
    add(g, tube(.42, .12), '#8a4f2a', 0, .06, 0); add(g, tube(.06, .4), '#ffd667', 0, .3, 0); add(g, once('gring', () => shaded(new THREE.TorusGeometry(.66, .045, 8, 40, Math.PI), .1)), '#ffd667', 0, 1.08, 0, 0, 0, -68);
    g.userData.ball = add(g, ball(.58), plastic('#ffffff', { map }), 0, 1.08, 0); return g; },
  apple: (parent, x, y, z) => { const g = group(parent, x, y, z); add(g, lathe('apple', [[0, .06], [.12, 0], [.25, .06], [.33, .26], [.28, .46], [.12, .54], [0, .47]], 24), '#f0382f'); add(g, tube(.025, .2), '#6b4226', .02, .6, 0, 0, 0, -12); add(g, block(.2, .04, .12, { r: .02 }), '#59b84a', .13, .64, 0, 0, 0, 24); return g; },
  books: (parent, x, y, z, yaw = 0, colors = ['#e84a5f', '#2aa7a0', '#f6b73c']) => { const g = group(parent, x, y, z); g.rotation.y = yaw * D; colors.forEach((c, i) => { const b = group(g, (i % 2) * .08, .14 + i * .27, 0); b.rotation.y = (i * 13 - 10) * D; add(b, block(1.25, .25, .9, { r: .05 }), c); add(b, block(1.2, .17, .86, { r: .02 }), '#fff6e0', .05, 0, .03); }); return g; },
  cup: (parent, x, y, z) => { const g = group(parent, x, y, z); add(g, tube(.24, .55, { top: .27 }), '#2aa7a0', 0, .28, 0); ['#ffc928', '#f0382f', '#59b84a'].forEach((c, i) => add(g, tube(.045, .8, { seg: 6 }), c, (i - 1) * .1, .7, i % 2 * .08, i * 7 - 6, 0, (1 - i) * 13)); return g; },
  backpack: (parent, x, z, color) => { const g = group(parent, x, 0, z); add(g, block(1.2, 1.4, .7, { r: .22, y0: .7 }), color); add(g, block(.9, .6, .2, { r: .09 }), color, 0, .45, .4); add(g, block(.5, .1, .1, { r: .04 }), '#ffffff', 0, .68, .5); return g; },
  clock: (parent, x, y, z, hh = 9, mm = 0) => { const g = group(parent, x, y, z), map = once('clock' + hh + mm, () => paint(256, 256, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.strokeStyle = INK; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12); c.lineWidth = i % 3 ? 5 : 10; c.beginPath(); c.moveTo(0, -104); c.lineTo(0, -90); c.stroke(); c.restore(); } for (const [a, l, w] of [[(hh + mm / 60) / 12, 54, 13], [mm / 60, 80, 9]]) { c.save(); c.rotate(a * TAU); c.lineWidth = w; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, -l); c.stroke(); c.restore(); } }));
    add(g, tube(.95, .2, { seg: 40 }), INK, 0, 0, 0, 90); const f = add(g, once('disc', () => shaded(new THREE.CircleGeometry(.84, 40), 0)), plastic('#ffffff', { map }), 0, 0, .11); f.castShadow = false; return g; },
  window: (parent, x, y, z, yaw = 0) => { const g = group(parent, x, y, z); g.rotation.y = yaw * D;
    const map = once('view', () => paint(256, 320, (c) => { const s = c.createLinearGradient(0, 0, 0, 320); s.addColorStop(0, '#58b4ff'); s.addColorStop(1, '#c4ecff'); c.fillStyle = s; c.fillRect(0, 0, 256, 320); c.fillStyle = '#fff'; for (const [a, b, r] of [[70, 110, 26], [100, 96, 34], [136, 112, 26], [200, 190, 18], [222, 182, 24]]) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } c.fillStyle = '#6fcb5c'; c.beginPath(); c.ellipse(80, 340, 170, 80, 0, 0, TAU); c.fill(); c.fillStyle = '#57b548'; c.beginPath(); c.ellipse(230, 345, 150, 74, 0, 0, TAU); c.fill(); }));
    const v = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.6), new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.12, 1.12, 1.12) })); g.add(v);
    for (const [w, h, a, b] of [[4.3, .36, 0, 2.4], [4.6, .4, 0, -2.4], [.36, 4.9, -1.95, 0], [.36, 4.9, 1.95, 0], [.16, 4.6, 0, 0], [3.8, .16, 0, .3]]) add(g, block(w, h, .3, { r: .05 }), '#ffffff', a, b, .08); return g; },
  door: (parent, x, z) => { const g = group(parent, x, 0, z); add(g, block(3.9, 7.6, .24, { r: .06 }), '#ffffff', 0, 3.8, 0); add(g, block(3.2, 7.1, .3, { r: .05 }), '#b8713f', 0, 3.6, .04); for (const b of [1.9, 5.3]) add(g, block(2.2, 2.3, .1, { r: .05 }), '#a5612f', 0, b, .2); add(g, ball(.17), '#ffd667', 1.2, 3.5, .32); return g; },
  poster: (parent, x, y, z, yaw, draw, w = 2.6, h = 3.4) => { const g = group(parent, x, y, z); g.rotation.y = yaw * D; add(g, block(w, h, .06, { r: .02, shade: .05 }), '#ffffff'); const m = new THREE.Mesh(new THREE.PlaneGeometry(w - .24, h - .24), new THREE.MeshStandardMaterial({ map: paint(256, Math.round(256 * (h - .24) / (w - .24)), draw), roughness: .7 })); m.position.z = .04; m.receiveShadow = true; g.add(m); return g; },
  bunting: (parent, x0, x1, y, z, n = 12) => { const c = ['#ff5040', '#ffc928', '#22c08b', '#2f7be0', '#ff6f91']; for (let i = 0; i < n; i++) { const k = (i + .5) / n, s = new THREE.Mesh(once('flag', () => shaded(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-.5, 0), new THREE.Vector2(.5, 0), new THREE.Vector2(0, -.95)]), { depth: .04, bevelEnabled: false }), .1)), plastic(c[i % 5])); s.position.set(lerp(x0, x1, k), y - .9 * (1 - (2 * ((k * 2) % 1) - 1) ** 2), z); s.castShadow = true; parent.add(s); } },
  shelf: (parent, x, z, yaw = 0, w = 6) => { const g = group(parent, x, 0, z); g.rotation.y = yaw * D; const r = rng(Math.round(x * 7 + z * 13) | 1), cs = ['#e84a5f', '#2aa7a0', '#f6b73c', '#4a7fe0', '#8d55ff', '#59b84a', '#ff8fb0'];
    add(g, block(w, .2, 1.4, { r: .05 }), '#e0aa63', 0, 3.5, 0); add(g, block(w, .2, 1.4, { r: .05 }), '#e0aa63', 0, 1.8, 0); add(g, block(w, 3.5, .16, { r: .04 }), '#c98d4c', 0, 1.75, -.6); for (const s of [-1, 0, 1]) add(g, block(.2, 3.5, 1.4, { r: .05 }), '#e0aa63', s * (w / 2 - .1), 1.75, 0);
    for (const y of [.1, 1.9]) for (let q = -w / 2 + .5; q < w / 2 - .4;) { const b = .2 + r() * .2, h = .9 + r() * .5; if (Math.abs(q) > .25 && r() > .12) add(g, block(b, h, .9, { r: .04 }), cs[Math.floor(r() * cs.length)], q, y + h / 2, 0, 0, 0, r() > .85 ? 9 : 0); q += b + .03; } return g; },
  tree: (parent, x, z, s = 1, color = '#58b947') => { const g = group(parent, x, 0, z); g.scale.setScalar(s); add(g, tube(.34, 3.4, { top: .24 }), '#8a5a35', 0, 1.6, 0); for (const [a, b, c, r] of [[0, 4.6, 0, 1.9], [-.9, 3.9, .5, 1.3], [1.0, 4.0, .3, 1.35], [.2, 6.0, -.1, 1.25]]) add(g, once('leaf' + r, () => shaded(new THREE.IcosahedronGeometry(r, 2), .35)), color, a, b, c); return g; },
  bush: (parent, x, z, s = 1, color = '#4aa83e') => { const g = group(parent, x, 0, z); g.scale.setScalar(s); for (const [a, r] of [[-.7, .62], [0, .85], [.75, .66]]) add(g, once('leaf' + r, () => shaded(new THREE.IcosahedronGeometry(r, 2), .35)), color, a, r * .7, 0); return g; },
  cloud: (parent, x, y, z, s = 1) => { const g = group(parent, x, y, z); g.scale.set(s, s * .72, s); for (const [a, b, r] of [[0, .3, 2], [-2.1, -.2, 1.4], [2.2, -.1, 1.6], [3.8, -.5, 1]]) add(g, ball(r, { shade: .12 }), glowing('#ffffff', 1), a, b, 0).castShadow = false; return g; },
  house: (parent, x, z, yaw = 0, color = '#f4c95d', roof = '#8c3b3b') => {                  // front towards +z, 9 wide, 13 tall
    const g = group(parent, x, 0, z), white = '#fffaf0'; g.rotation.y = yaw * D;
    const side = once('siding' + color, () => { const t = paint(8, 64, (c) => { c.fillStyle = color; c.fillRect(0, 0, 8, 64); c.fillStyle = 'rgba(90,50,20,.22)'; c.fillRect(0, 58, 8, 6); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, 0, 8, 5); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 14); return t; });
    add(g, block(9, 9, 8, { r: .06 }), plastic('#ffffff', { map: side }), 0, 4.5, 0); add(g, block(9.4, .7, 8.4, { r: .06 }), '#b9b1a4', 0, .3, 0);
    add(g, once('gable', () => { const q = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-4.5, 0), new THREE.Vector2(4.5, 0), new THREE.Vector2(0, 3.9)]), { depth: 8, bevelEnabled: false }); q.translate(0, 0, -4); return shaded(q, .05); }), color, 0, 9, 0);
    for (const s of [-1, 1]) { add(g, block(6.7, .34, 9.6, { r: .08 }), roof, s * 2.55, 10.95, 0, 0, 0, s * -41); add(g, block(6.7, .3, .3, { r: .05 }), white, s * 2.5, 10.8, 4.75, 0, 0, s * -41); }
    for (const [a, b] of [[-2.5, 6.8], [2.5, 6.8], [2.5, 2.9]]) { add(g, block(2.1, 2.6, .2, { r: .05 }), white, a, b, 4.05); add(g, block(1.7, 2.2, .1, { r: .02 }), '#a9dcf7', a, b, 4.14); add(g, block(1.7, .12, .12, { r: .03 }), white, a, b, 4.2); add(g, block(.12, 2.2, .12, { r: .03 }), white, a, b, 4.2); for (const s of [-1, 1]) add(g, block(.62, 2.6, .12, { r: .04 }), roof, a + s * 1.42, b, 4.08); }
    add(g, block(2.5, 4.5, .2, { r: .05 }), white, -2.4, 2.4, 4.05); add(g, block(1.9, 4, .16, { r: .05 }), roof, -2.4, 2.2, 4.14); add(g, ball(.14), '#ffd667', -1.75, 2.1, 4.3); add(g, block(3.4, .5, 1.8, { r: .08 }), '#d9d6ce', -2.4, .1, 4.9); add(g, block(3.6, .26, 2.2, { r: .08 }), roof, -2.4, 5.0, 4.9, 10); return g; },
};

// outdoors: grass, a road with pavements along z, houses, trees, clouds. Use makeStage({ sky: '#7cc6ff', shadow: [-24, 24, 24, -30] })
export function makeStreet(scene, { road = 9, length = 140 } = {}) {
  const g = group(scene); add(g, block(160, 1, length, { r: .02, shade: 0 }), '#5fbf4f', 0, -.62, 0).castShadow = false; add(g, block(road, 1, length, { r: .02, shade: 0 }), '#4a4d57', 0, -.5, 0).castShadow = false;
  for (const s of [-1, 1]) { add(g, block(3, 1, length, { r: .1, shade: 0 }), '#d9d6ce', s * (road / 2 + 1.5), -.32, 0); for (let z = -length / 2; z < length / 2; z += 3) add(g, block(2.9, .02, .07, { r: .005, shade: 0 }), '#b9b6ae', s * (road / 2 + 1.5), .19, z).castShadow = false; }
  for (let z = -length / 2; z < length / 2; z += 5) add(g, block(.3, .04, 2.4, { r: .01, shade: 0 }), '#ffffff', 0, .02, z).castShadow = false; return g;
}

// chalk handwriting, drawn as strokes (no font needed). Each glyph lives on a 4 x 6 grid
export const CHALK = { A: [[0, 6, 2, 0, 4, 6], [.7, 4, 3.3, 4]], B: [[0, 0, 0, 6, 2.6, 6, 3.8, 4.6, 2.6, 3, 0, 3], [0, 0, 2.4, 0, 3.4, 1.4, 2.4, 3]], C: [[4, .8, 2.4, 0, .6, .8, 0, 3, .6, 5.2, 2.4, 6, 4, 5.2]], D: [[0, 0, 0, 6, 2.2, 6, 4, 4, 4, 2, 2.2, 0, 0, 0]], E: [[3.8, 0, 0, 0, 0, 6, 3.8, 6], [0, 3, 3, 3]], F: [[3.8, 0, 0, 0, 0, 6], [0, 3, 3, 3]], G: [[4, .8, 2.4, 0, .6, .8, 0, 3, .6, 5.2, 2.4, 6, 4, 5.2, 4, 3.3, 2.4, 3.3]], H: [[0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]], I: [[1, 0, 3, 0], [2, 0, 2, 6], [1, 6, 3, 6]], J: [[3.4, 0, 3.4, 4.6, 2, 6, .5, 5]], K: [[0, 0, 0, 6], [4, 0, 0, 3.4], [1.2, 2.6, 4, 6]], L: [[0, 0, 0, 6, 3.8, 6]], M: [[0, 6, 0, 0, 2, 3.4, 4, 0, 4, 6]], N: [[0, 6, 0, 0, 4, 6, 4, 0]], O: [[2, 0, .5, .9, 0, 3, .5, 5.1, 2, 6, 3.5, 5.1, 4, 3, 3.5, .9, 2, 0]], P: [[0, 6, 0, 0, 2.6, 0, 3.8, 1.6, 2.6, 3.3, 0, 3.3]], Q: [[2, 0, .5, .9, 0, 3, .5, 5.1, 2, 6, 3.5, 5.1, 4, 3, 3.5, .9, 2, 0], [2.6, 4.4, 4.2, 6.3]], R: [[0, 6, 0, 0, 2.6, 0, 3.8, 1.6, 2.6, 3.2, 0, 3.2], [2, 3.2, 4, 6]], S: [[3.8, .8, 2, 0, .3, 1.3, 2, 2.9, 3.8, 4.4, 2, 6, .1, 5.2]], T: [[0, 0, 4, 0], [2, 0, 2, 6]], U: [[0, 0, 0, 4.4, 2, 6, 4, 4.4, 4, 0]], V: [[0, 0, 2, 6, 4, 0]], W: [[0, 0, 1, 6, 2, 2.4, 3, 6, 4, 0]], X: [[0, 0, 4, 6], [4, 0, 0, 6]], Y: [[0, 0, 2, 3, 4, 0], [2, 3, 2, 6]], Z: [[0, 0, 4, 0, 0, 6, 4, 6]],
  0: [[2, 0, .5, .9, .2, 3, .5, 5.1, 2, 6, 3.5, 5.1, 3.8, 3, 3.5, .9, 2, 0]], 1: [[.8, 1.2, 2.2, 0, 2.2, 6]], 2: [[.2, 1.3, 2, 0, 3.7, 1.6, 2.4, 3.6, .1, 6, 3.9, 6]], 3: [[.2, .7, 2, 0, 3.6, 1.5, 1.8, 2.9, 3.8, 4.4, 2, 6, .1, 5.2]], 4: [[3, 6, 3, 0, 0, 4.2, 4, 4.2]], 5: [[3.6, 0, .6, 0, .3, 2.8, 2.2, 2.4, 3.8, 4.1, 2.2, 6, .2, 5.3]], 6: [[3.4, .3, 1, 2, .2, 4.4, 2, 6, 3.7, 4.4, 2, 2.9, .4, 4]], 7: [[.1, 0, 3.9, 0, 1.6, 6]], 8: [[2, 2.9, .5, 1.4, 2, 0, 3.5, 1.4, 2, 2.9, .2, 4.5, 2, 6, 3.8, 4.5, 2, 2.9]], 9: [[3.6, 2, 2, 3.1, .4, 1.6, 2, 0, 3.6, 1.6, 3.2, 4.2, 1.6, 6]], '!': [[2, 0, 2, 4], [2, 5.7, 2, 6]], '?': [[.4, 1.2, 2, 0, 3.6, 1.4, 2, 3, 2, 4], [2, 5.7, 2, 6]], '+': [[2, 1.4, 2, 4.8], [.3, 3.1, 3.7, 3.1]], '-': [[.5, 3.1, 3.5, 3.1]], '=': [[.4, 2.2, 3.6, 2.2], [.4, 4, 3.6, 4]] };

export function chalk(g, text, cx, y, size, color = '#ffffff', seed = 3) {                       // size = letter height in px
  const u = size / 6, adv = 5.5 * u, r = rng(seed); let x = cx - (text.length * adv - 1.5 * u) / 2;
  g.lineCap = g.lineJoin = 'round';
  for (const ch of text.toUpperCase()) { const dy = (r() - .5) * u * .5, sk = (r() - .5) * .08;
    for (const s of CHALK[ch] || []) for (const [w, a] of [[u * .95, .95], [u * 1.25, .16]]) { g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = w; g.beginPath();
      const P = []; for (let i = 0; i < s.length; i += 2) P.push([x + s[i] * u - s[i + 1] * u * sk, y + s[i + 1] * u + dy]);
      const curvy = P.length > 5; P.forEach((p, i) => { if (!i) g.moveTo(...p); else if (curvy && i < P.length - 1) g.quadraticCurveTo(...p, (p[0] + P[i + 1][0]) / 2, (p[1] + P[i + 1][1]) / 2); else g.lineTo(...p); }); g.stroke(); }
    x += adv; }
  g.globalAlpha = 1;
}

export function chalkboard(parent, x, y, z, w, h, draw) {
  const g = group(parent, x, y, z); add(g, block(w + .7, h + .7, .24, { r: .08 }), '#9a5f34'); const map = paint(Math.round(120 * w), Math.round(120 * h), (c, W2, H2) => { const s = c.createLinearGradient(0, 0, W2, H2); s.addColorStop(0, '#2f6b4b'); s.addColorStop(1, '#265a40'); c.fillStyle = s; c.fillRect(0, 0, W2, H2); const r = rng(2); for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(255,255,255,${.015 + r() * .03})`; c.beginPath(); c.ellipse(r() * W2, r() * H2, 60 + r() * 220, 20 + r() * 60, r() * .6 - .3, 0, TAU); c.fill(); } draw(c, W2, H2); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: .85 })); m.position.z = .13; m.receiveShadow = true; g.add(m);
  add(g, block(w * .9, .12, .4, { r: .04 }), '#9a5f34', 0, -h / 2 - .3, .25); add(g, block(.7, .18, .26, { r: .04 }), '#ffc928', w * .3, -h / 2 - .14, .25); for (const a of [-.28, -.22]) add(g, tube(.05, .36), '#ffffff', w * a, -h / 2 - .19, .28, 0, 0, 90); return g;
}

// a bright room, open towards the camera, with a plank floor (floor: null leaves it out). Walls get soft dark corners; returns { heat(k) } to light the walls from below (lava, fire)
export function makeRoom(scene, { w = 20, d = 40, h = 12.5, back = -20, wall = '#f6e7cb', ceiling = '#efe6d4', skirting = '#ffffff', lamps = 3, floor = '#dca873' } = {}) {
  const wallTex = (c, side) => paint(256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256); const sh = (x0, y0, x1, y1, a) => { const s = g.createLinearGradient(x0, y0, x1, y1); s.addColorStop(0, `rgba(112,80,52,${a})`); s.addColorStop(1, 'rgba(112,80,52,0)'); g.fillStyle = s; g.fillRect(0, 0, 256, 256); }; sh(0, 0, 0, 60, .26); sh(0, 256, 0, 206, .2); if (side !== 'r') sh(0, 0, 46, 0, .2); if (side !== 'l') sh(256, 0, 210, 0, .2); });
  const g = group(scene), plane = (pw, ph, tex, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: tex, roughness: .9, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: rx > 0 ? .42 : rx < 0 ? 0 : .06 })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; g.add(m); return m; };
  plane(w, h, wallTex(wall), 0, h / 2, back, 0, 0); plane(d, h, wallTex(wall, 'r'), -w / 2, h / 2, back + d / 2, 0, Math.PI / 2); plane(d, h, wallTex(wall, 'l'), w / 2, h / 2, back + d / 2, 0, -Math.PI / 2); plane(w, d, wallTex(ceiling), 0, h, back + d / 2, Math.PI / 2, 0);
  if (floor) { const tex = paint(512, 1024, (c) => { c.fillStyle = floor; c.fillRect(0, 0, 512, 1024); const r = rng(8); for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(${r() > .5 ? '255,235,200' : '110,60,20'},${.04 + r() * .09})`; c.fillRect(i * 32, 0, 32, 1024); c.fillStyle = 'rgba(90,48,18,.28)'; c.fillRect(i * 32, 0, 2, 1024); c.fillRect(i * 32, Math.floor(r() * 1024), 32, 3); } }); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 14, d / 28); plane(w, d, tex, 0, 0, back + d / 2, -Math.PI / 2, 0); }
  add(g, block(w, .7, .2, { r: .05 }), skirting, 0, .3, back + .1); for (const s of [-1, 1]) add(g, block(.2, .7, d, { r: .05 }), skirting, s * (w / 2 - .1), .3, back + d / 2);
  for (let i = 0; i < lamps * 2; i++) { const x = (i % 2 ? 1 : -1) * w * .24, z = back + d * .12 + Math.floor(i / 2) * d * .2; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2), glowing('#fffdf4', 1.35)); m.position.set(x, h - .1, z); m.rotation.x = Math.PI / 2; g.add(m); add(g, block(4, .14, 2.4, { r: .04 }), '#ffffff', x, h, z).castShadow = false; }
  const hot = paint(8, 256, (c) => { const s = c.createLinearGradient(0, 0, 0, 256); s.addColorStop(0, 'rgba(0,0,0,1)'); s.addColorStop(.55, 'rgba(60,14,0,1)'); s.addColorStop(1, 'rgba(255,120,24,1)'); c.fillStyle = s; c.fillRect(0, 0, 8, 256); });
  const hm = new THREE.MeshBasicMaterial({ map: hot, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  for (const [pw, x, z, ry] of [[w, 0, back + .25, 0], [d, -w / 2 + .25, back + d / 2, Math.PI / 2], [d, w / 2 - .25, back + d / 2, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, 7), hm); m.position.set(x, 3.5, z); m.rotation.y = ry; m.renderOrder = 2; g.add(m); }
  return { group: g, heat: (k) => { hm.opacity = k * .8; } };
}
