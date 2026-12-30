// World effects: lava shader, breaking floor shards, splashes, puffs, and fluttering papers.
import * as THREE from 'three';
import { TAU, clamp, easeOut, smooth, back, rng } from '../core/math.js';
import { once, shaded, ball, plastic, paint } from '../core/geometry.js';

// rings: [[x, z, t0, size]] ripples that run over the surface. calm: [[x, z, radius]] spots without bubbles
export function makeLava(scene, { w = 40, d = 60, z = -2, rings = [], calm = [] } = {}) {
  const N = 10, R = [...Array(N)].map((_, i) => new THREE.Vector4(...(rings[i] || [0, 0, 999, 0])));
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, r: { value: R } },
    vertexShader: `uniform float t; varying vec3 p; void main(){ vec3 q = position; p = q; q.y += .07 * sin(q.x * 1.1 + t * 2.2) + .06 * sin(q.z * 1.4 - t * 1.8 + q.x * .5); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform float t; uniform vec4 r[${N}]; varying vec3 p;
      vec2 h2(vec2 q){ q = vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3))); return fract(sin(q) * 43758.5453); }
      vec2 cells(vec2 x){ vec2 n = floor(x), f = fract(x); float a = 8., b = 8.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = h2(n + g); o = .5 + .42 * sin(t * 1.1 + 6.283 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b - a); }
      void main(){ vec2 q = p.xz * .34 + vec2(t * .05, t * .12); q += .16 * vec2(sin(q.y * 2.6 + t), cos(q.x * 2.3 - t * .8));
        vec2 c = cells(q), s = cells(q * 2.3 + 7.);
        vec3 deep = vec3(.80, .055, .004), mid = vec3(1.12, .175, .008), hot = vec3(1.42, .46, .022), core = vec3(1.75, 1.05, .16);
        vec3 col = mix(deep, mid, smoothstep(.62, .18, c.x));
        col = mix(col, hot, smoothstep(.17, .07, c.y)); col = mix(col, core, smoothstep(.07, .025, c.y));
        col = mix(col, hot, .7 * smoothstep(.17, .12, s.x));
        for (int i = 0; i < ${N}; i++) { float a = t - r[i].z; if (a > 0. && a < 2.5) { float d = length(p.xz - r[i].xy); float e = exp(-pow((d - .5 - 4.6 * a * (1. - .16 * a)) / (.2 + .24 * a), 2.)) * exp(-2. * a) * r[i].w; col = mix(col, core, clamp(e * 1.5, 0., 1.)); } }
        gl_FragColor = vec4(col, 1.); }` });
  const geo = new THREE.PlaneGeometry(w, d, 70, 100); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, z);
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; scene.add(m);
  const glow = [[-5, -10], [5, -4], [-6.5, 7]].map(([x, zz]) => { const l = new THREE.PointLight(0xff6a1c, 0, 15, 1.6); l.position.set(x, 1, zz); scene.add(l); return l; });
  const r0 = rng(31), bub = [...Array(34)].map(() => ({ x: (r0() - .5) * 18, z: -18 + r0() * 30, T: .7 + r0() * .8, o: r0() * 5, s: .16 + r0() * .34 })).filter((b) => !calm.some((c) => Math.hypot(b.x - c[0], b.z - c[1]) < c[2]));
  const bm = new THREE.InstancedMesh(once('bubble', () => shaded(new THREE.SphereGeometry(1, 20, 14), .85)), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.5, .55, .05) }), bub.length); bm.frustumCulled = false; scene.add(bm);
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
  return { set: (t, level, k) => {                                                         // k 0..1: how much the lava lights the room
    mat.uniforms.t.value = t; m.position.y = level; glow.forEach((l, i) => { l.intensity = k * (34 + 5 * Math.sin(t * 7 + i * 2)); l.position.y = level + .9; });
    bub.forEach((b, i) => { const a = ((t + b.o) % b.T) / b.T, s = k < .3 ? 0 : a < .86 ? b.s * back(a / .8) : 0; M.compose(new THREE.Vector3(b.x, level - .05, b.z), Q.setFromEuler(E.set(0, 0, 0)), new THREE.Vector3(s + 1e-4, s * .9 + 1e-4, s + 1e-4)); bm.setMatrixAt(i, M); }); bm.instanceMatrix.needsUpdate = true; } };
}

// floor tiles that crack into shards at breakAt(x, z), then sink or bob on the lava
export function makeBreakingFloor(scene, { x0 = -10, x1 = 10, z0 = -20, z1 = 14, size = 2, colors = ['#c3dbea', '#7fb0d4'], breakAt, keep = .2 }) {
  const CUT = [[[[-1, -1], [-.15, -1], [.1, -.05], [-1, -.2]], [[-.15, -1], [1, -1], [1, .1], [.1, -.05]], [[1, .1], [1, 1], [.1, -.05]], [[1, 1], [.2, 1], [.1, -.05]], [[.2, 1], [-1, 1], [-1, -.2], [.1, -.05]]],
    [[[-1, -1], [.35, -1], [-.2, .15]], [[-1, -1], [-.2, .15], [-.1, 1], [-1, 1]], [[.35, -1], [1, -1], [1, -.3], [-.2, .15]], [[1, -.3], [1, 1], [-.2, .15]], [[1, 1], [-.1, 1], [-.2, .15]]]];
  const r = rng(77), tiles = [], h = size / 2;
  for (let i = 0; x0 + (i + .5) * size < x1 + .01; i++) for (let j = 0; z0 + (j + .5) * size < z1 + .01; j++) tiles.push({ x: x0 + (i + .5) * size, z: z0 + (j + .5) * size, c: (i + j) % 2, cut: Math.floor(r() * 2), q: Math.floor(r() * 4) * Math.PI / 2 });
  const sets = CUT.map((polys, c) => { const T = tiles.filter((q) => q.cut === c); return polys.map((poly) => {
    const m = [0, 1].map((k) => poly.reduce((s, p) => s + p[k], 0) / poly.length), shape = new THREE.Shape(poly.map((p) => new THREE.Vector2((p[0] - m[0]) * h * .985, (p[1] - m[1]) * h * .985)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: .42, bevelEnabled: true, bevelSize: .0, bevelThickness: .03, bevelSegments: 1 }); geo.rotateX(Math.PI / 2); geo.translate(0, -.03, 0); shaded(geo, .3);
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .42, vertexColors: true }), T.length); im.receiveShadow = true; im.castShadow = true; im.frustumCulled = false; scene.add(im);
    const S = T.map((q, i) => { im.setColorAt(i, new THREE.Color(colors[q.c])); const a = q.q, mx = m[0] * h, mz = m[1] * h, cx = mx * Math.cos(a) + mz * Math.sin(a), cz = -mx * Math.sin(a) + mz * Math.cos(a); return { x: q.x, z: q.z, cx, cz, a, tb: breakAt(q.x, q.z) + r() * .12, rx: (r() - .5) * 1.1, rz: (r() - .5) * 1.1, up: .8 + r() * 1.8, life: r() < keep ? 99 : .5 + r() * .9, ph: r() * 6 }; });
    return { im, S }; }); }).flat();
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Z = new THREE.Vector3();
  return { set: (t, level) => sets.forEach(({ im, S }) => { S.forEach((s, i) => {
    const a = t - s.tb, c = clamp((a + .42) / .34), sh = c > 0 && a < 0 ? .03 * Math.sin(t * 70 + s.ph * 5) * c : 0;
    let y = 0, rx = 0, rz = 0, k = 1, o = .1 * back(c);
    if (a >= 0) { const f = level - .02 + .06 * Math.sin(t * 2.6 + s.ph), fly = s.up * a * 2 - 12 * a * a; y = fly > f - 0 && a < .6 ? fly : f; const b = smooth(0, .45, a); rx = s.rx * b * (s.life > 9 ? .32 : 1) + .07 * Math.sin(t * 2 + s.ph); rz = s.rz * b * (s.life > 9 ? .32 : 1) + .07 * Math.cos(t * 2.3 + s.ph); o += .16 * easeOut(a); if (s.life < 9) { const m = smooth(s.life, s.life + .6, a); y -= .5 * m; k = 1 - m; } }
    P.set(s.x + s.cx * (1 + o) + sh, y + c * .02 * Math.sin(s.ph * 9), s.z + s.cz * (1 + o)); Q.setFromEuler(E.set(rx + sh, s.a, rz + sh)); Z.setScalar(Math.max(k, 1e-4)); im.setMatrixAt(i, M.compose(P, Q, Z)); }); im.instanceMatrix.needsUpdate = true; }) };
}

// droplets thrown up at each event [[x, z, t0, power, count]]
export function makeSplash(scene, events, floor) {
  const r = rng(91), B = []; for (const [x, z, t0, pw, n] of events) for (let i = 0; i < n; i++) { const a = r() * TAU, v = (.8 + r() * 2.6) * pw; B.push({ x: x + Math.cos(a) * .5 * pw, z: z + Math.sin(a) * .5 * pw, t0: t0 + r() * .05, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: (4.5 + r() * 7.5) * pw ** .6, s: (.1 + r() * .2) * Math.min(1.5, .6 + pw * .5), hot: r() }); }
  const im = new THREE.InstancedMesh(ball(1, { shade: .72 }), new THREE.MeshBasicMaterial({ vertexColors: true }), B.length); im.frustumCulled = false; scene.add(im); const C = [new THREE.Color(1.8, .85, .09), new THREE.Color(1.5, .4, .02), new THREE.Color(1.2, .17, .01)]; B.forEach((b, i) => im.setColorAt(i, C[Math.floor(b.hot * 3)]));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Z = new THREE.Vector3(), E = new THREE.Euler();
  return (t) => { B.forEach((b, i) => { const a = t - b.t0, vy = b.vy - 26 * a, y = floor(t) + b.vy * a - 13 * a * a; const on = a > 0 && (y > floor(t) - .2); P.set(b.x + b.vx * a, on ? y : -9, b.z + b.vz * a); const st = 1 + Math.min(.9, Math.abs(vy) * .05); Z.set(b.s / Math.sqrt(st), b.s * st, b.s / Math.sqrt(st)).multiplyScalar(on ? clamp(a * 18) : 1e-4); Q.setFromEuler(E.set(b.vz * .05, 0, -b.vx * .05)); im.setMatrixAt(i, M.compose(P, Q, Z)); }); im.instanceMatrix.needsUpdate = true; };
}

// soft cartoon puffs at [[x, y, z, t0, size, count]]
export function makePuffs(scene, events) {
  const r = rng(53), B = []; for (const [x, y, z, t0, s, n] of events) for (let i = 0; i < n; i++) { const a = (i + r() * .6) / n * TAU; B.push({ x, y, z, t0: t0 + r() * .03, dx: Math.cos(a) * (1.2 + r()) * s, dy: (.2 + r() * 1.1) * s, dz: Math.sin(a) * (.8 + r()) * s, s: (.34 + r() * .3) * s, T: .34 + r() * .2 }); }
  const im = new THREE.InstancedMesh(ball(1, { shade: .25 }), plastic('#fffaf0', { rough: .9 }), B.length); im.frustumCulled = false; scene.add(im); const M = new THREE.Matrix4();
  return (t) => { B.forEach((b, i) => { const k = (t - b.t0) / b.T, on = k > 0 && k < 1, e = easeOut(k), s = on ? b.s * Math.sin(Math.PI * Math.min(1, .12 + k * .88) ** .6) : 1e-4; M.makeScale(s, s, s).setPosition(b.x + b.dx * e, on ? b.y + b.dy * e : -9, b.z + b.dz * e); im.setMatrixAt(i, M); }); im.instanceMatrix.needsUpdate = true; };
}

// sheets of paper thrown up at [[x, y, z, t0, count, power]]; they flutter down, always away from the camera
export function makePapers(scene, bursts, floor) {
  const geo = new THREE.PlaneGeometry(.95, 1.25, 6, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .16 * Math.cos(p.getX(i) * 2.6)); geo.computeVertexNormals();
  const map = paint(128, 168, (g) => { g.fillStyle = '#f1f1ee'; g.fillRect(0, 0, 128, 168); g.fillStyle = '#9cc0ee'; for (let y = 34; y < 156; y += 17) g.fillRect(12, y, 104 - (y * 7 % 40), 4); g.fillStyle = '#ff7b7b'; g.fillRect(12, 14, 44, 7); });
  const r = rng(17), S = []; for (const [x, y, z, t0, n, pw] of bursts) for (let i = 0; i < n; i++) { const a = r() * TAU; S.push({ x: x + (r() - .5) * 1.6, y, z: z + (r() - .5) * 1.2, t0: t0 + r() * .05, vx: Math.cos(a) * (2 + r() * 4) * pw, vz: -Math.abs(Math.sin(a)) * (1.5 + r() * 3) * pw, vy: (9 + r() * 9) * pw, w: [r() * 9 - 4.5, r() * 7 - 3.5, r() * 9 - 4.5], p: r() * 6, s: .8 + r() * .35 }); }
  const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .8 }), S.length); im.castShadow = true; im.frustumCulled = false; scene.add(im);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), Z = new THREE.Vector3();
  return (t) => { S.forEach((s, i) => { const a = t - s.t0, c = 3.4, e = (1 - Math.exp(-c * Math.max(0, a))) / c, y = s.y + s.vy * e - 2.5 * (a - e); P.set(s.x + s.vx * e + .5 * Math.sin(a * 3 + s.p) * clamp(a), y, s.z + s.vz * e); Q.setFromEuler(E.set(s.p + s.w[0] * a, s.w[1] * a, s.p + s.w[2] * a)); Z.setScalar(a > 0 && y > floor(t) ? s.s * clamp(a * 14) : 1e-4); im.setMatrixAt(i, M.compose(P, Q, Z)); }); im.instanceMatrix.needsUpdate = true; };
}
