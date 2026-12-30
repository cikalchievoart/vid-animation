// Poses, blending, hop arcs, and piece-pop physics.
// Limbs are [swing forwards, out to the side, bend]. "L" is the left side of the picture when the kid faces the camera.
import { D, clamp, lerp, smooth, wobble } from './math.js';
import { faceTexture } from './faces.js';

export const setFace = (K, name) => { K.faceMat.map = faceTexture(name, K.spec.face); };

export const REST = { x: 0, y: 0, z: 0, yaw: 0, tilt: 0, side: 0, lean: 0, twist: 0, roll: 0, sq: 1, air: false, armL: [0, 5, 6], armR: [0, 5, 6], legL: [0, 0, 0], legR: [0, 0, 0], head: [0, 0, 0], face: 'smile' };

// pose(kid, {...}): y is the surface under the feet (air: false keeps the lowest foot on it). sq < 1 squashes, > 1 stretches. head is [nod, turn, tip]
export function pose(K, p) {
  p = { ...REST, ...p };
  K.root.position.set(p.x, p.y, p.z); K.root.rotation.y = p.yaw * D;
  const foot = (l) => -(Math.cos(l[0] * D) + Math.cos((l[0] - l[2]) * D) + .5 * Math.abs(Math.sin((l[0] - l[2]) * D))) * Math.cos(l[1] * D);
  K.tilt.position.y = p.air ? 2 : -Math.min(foot(p.legL), foot(p.legR));
  K.tilt.rotation.set(p.tilt * D, 0, p.side * D);
  K.squash.scale.set(1 / Math.sqrt(p.sq), p.sq, 1 / Math.sqrt(p.sq));
  K.trunk.rotation.set(p.lean * D, p.twist * D, p.roll * D);
  for (const [S, x] of [['L', -1], ['R', 1]]) {
    const a = p['arm' + S], l = p['leg' + S];
    K['arm' + S].rotation.set(-a[0] * D, 0, x * a[1] * D); K['elbow' + S].rotation.x = -a[2] * D;
    K['leg' + S].rotation.set(-l[0] * D, 0, x * l[1] * D); K['knee' + S].rotation.x = l[2] * D;
  }
  K.neck.rotation.set(p.head[0] * D, p.head[1] * D, p.head[2] * D, 'YXZ'); setFace(K, p.face);
}

// blend two poses; k 0..1
export function mix(a, b, k) {
  a = { ...REST, ...a }; b = { ...REST, ...b }; if (k <= 0) return a; if (k >= 1) return b;
  const o = {}; for (const q in a) o[q] = typeof a[q] === 'number' ? lerp(a[q], b[q], k) : Array.isArray(a[q]) ? a[q].map((v, i) => lerp(v, b[q][i], k)) : k < .5 ? a[q] : b[q]; return o;
}

export const POSES = {
  stand: (t, s = 0) => ({ armL: [2 * Math.sin(t * 3 + s), 6, 8], armR: [-2 * Math.sin(t * 3 + s), 6, 8], lean: Math.sin(t * 3 + s), head: [0, 4 * Math.sin(t * 1.3 + s), 0] }),
  sit: (t, s = 0) => ({ air: true, legL: [88, 2, 80], legR: [88, 2, 80], armL: [42, 2, 34], armR: [42, 2, 34], lean: 4, head: [5, 5 * Math.sin(t * 2 + s), 0] }),
  run: (ph) => { const s = Math.sin(ph), c = Math.cos(ph); return { legL: [12 + 60 * s, 2, 16 + 78 * Math.max(0, c)], legR: [12 - 60 * s, 2, 16 + 78 * Math.max(0, -c)], armL: [10 - 80 * s, 12, 66], armR: [10 + 80 * s, 12, 66], lean: 13, twist: 15 * s, roll: 5 * c, head: [-10, -10 * s, -4 * c], face: 'focus' }; },
  hop: (k, m = 1) => { const b = Math.sin(Math.PI * clamp(k)), A = [26 + 52 * b, 4, 10 + 34 * b], B = [-8 - 56 * b, 5, 14 + 46 * b], u = [64 + 92 * b, 14, 16], d = [-30 - 36 * b, 22 + 20 * b, 26]; return { air: true, legL: m > 0 ? A : B, legR: m > 0 ? B : A, armL: m > 0 ? d : u, armR: m > 0 ? u : d, lean: 8 + 8 * b, roll: -5 * m * b, twist: -10 * m * b, head: [-10, 0, 0], face: 'focus' }; },
  leap: (k) => {                                                                            // the big heroic one: reach, hang, brace
    const A = { armL: [150, 16, 8], armR: [168, 14, 6], legL: [58, 6, 20], legR: [-56, 4, 26], lean: 12, head: [-16, 0, 0], face: 'go' };
    const B = { armL: [176, 40, 14], armR: [182, 42, 14], legL: [78, 16, 58], legR: [-34, 12, 74], lean: -4, head: [-4, 0, 4], face: 'happy' };
    const C = { armL: [104, 62, 12], armR: [96, 66, 12], legL: [36, 8, 12], legR: [22, 8, 18], lean: 8, head: [8, 0, 0], face: 'go' };
    return { ...(k < .5 ? mix(A, B, smooth(.08, .45, k)) : mix(B, C, smooth(.55, .95, k))), air: true }; },
  crouch: () => ({ legL: [52, 8, 92], legR: [46, 8, 88], armL: [-58, 14, 20], armR: [-58, 14, 20], lean: 30, head: [-26, 0, 0], sq: .95, face: 'focus' }),
  land: () => ({ legL: [56, 14, 96], legR: [40, 14, 84], armL: [58, 46, 10], armR: [50, 48, 10], lean: 24, head: [-14, 0, 0], sq: .86, face: 'wince' }),
  cheer: (t, s = 0) => { const b = Math.sin(t * 13 + s); return { armL: [174 + 8 * b, 22 + 12 * b, 10], armR: [174 - 8 * b, 22 + 12 * b, 10], lean: -4, roll: 4 * Math.sin(t * 6.5 + s), head: [-8, 0, 5 * Math.sin(t * 6.5 + s)], legL: [4, 5, 6 + 6 * b], legR: [4, 5, 6 + 6 * b], face: 'happy' }; },
  yell: (t, s = 0) => { const b = Math.sin(t * 17 + s), c = Math.sin(t * 17 + s + 1.4); return { armL: [160 + 20 * b, 26 + 14 * c, 16], armR: [160 - 20 * b, 26 + 14 * b, 16], lean: -2 + 4 * c, roll: 5 * b, head: [-6 + 5 * b, 0, -4 * b], legL: [5 + 5 * b, 4, 10 + 6 * b], legR: [5 - 5 * b, 4, 10 - 6 * b], face: b > 0 ? 'yell2' : 'yell' }; },
  panic: (t, s = 0) => { const b = Math.sin(t * 21 + s); return { armL: [134, -12, 118 + 5 * b], armR: [134, -12, 118 - 5 * b], lean: 5, twist: 10 * b, head: [-4, 10 * b, 0], legL: [12, 2, 22 + 8 * b], legR: [12, 2, 22 - 8 * b], face: 'scared' }; },
  point: (t, s = 0) => { const b = Math.sin(t * 14 + s); return { armL: [30, 26, 30], armR: [88 + 7 * b, 2, 2], lean: 6 + 2 * b, twist: -12, head: [0, 8, 4 * b], face: b > -.2 ? 'yell2' : 'yell' }; },
  balance: (t, s = 0) => { const b = Math.sin(t * 9 + s), c = Math.cos(t * 12 + s); return { armL: [8 * c, 84 + 16 * b, 8], armR: [-8 * c, 84 - 16 * b, 8], roll: 9 * b, lean: 5 * c, legL: [0, 0, 4], legR: [52 + 9 * c, 12, 74], head: [0, 0, -10 * b], face: b > 0 ? 'scared' : 'worry' }; },
  flail: (t, s = 0) => { const b = t * 24 + s; return { air: true, armL: [(b / D) % 360, 34, 8], armR: [(b / D + 150) % 360, 34, 8], legL: [44 * Math.sin(b * .9), 12, 40], legR: [-44 * Math.sin(b * .9), 12, 40], lean: -10, head: [-12, 0, 8 * Math.sin(b * .5)], face: 'scared' }; },
  shrug: () => ({ armL: [40, 46, 62], armR: [40, 46, 62], lean: -3, roll: 4, head: [4, -30, -8], legL: [0, 5, 4], legR: [0, 5, 4], face: 'awkward' }),
};

// hopPath(t, stops, heights): stops are ground contacts { t0, t1, a: [x, z], b: [x, z], y(t) }; between two stops the kid flies in an arc
export function hopPath(t, stops, heights) {
  let i = 0; while (i < stops.length - 1 && t >= stops[i + 1].t0) i++;
  const S = stops[i], N = stops[i + 1];
  if (!N || t <= S.t1) { const k = clamp((t - S.t0) / Math.max(1e-6, S.t1 - S.t0)); return { air: false, i, k, a: t - S.t0, left: S.t1 - t, x: lerp(S.a[0], S.b[0], k), z: lerp(S.a[1], S.b[1], k), y: S.y(t) }; }
  const k = (t - S.t1) / (N.t0 - S.t1), h = heights[i];
  return { air: true, i, k, a: t - S.t1, x: lerp(S.b[0], N.a[0], k), z: lerp(S.b[1], N.a[1], k), y: lerp(S.y(S.t1), N.y(N.t0), k) + h * 4 * k * (1 - k) };
}

// popPieces(P, a, from, floor): a = seconds since the pop, floor = height they float at
export function popPieces(P, a, from, floor, G = 34) {
  P.root.visible = a >= 0; if (a < 0) return;
  P.parts.forEach((q, i) => {
    const y0 = from[1] + q.at[1], vy = q.v[1], f = floor + (i === 0 ? .55 : .12), hit = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * (y0 - f)))) / G, b = a - hit, k = clamp(a / hit);
    const go = b < 0 ? a : hit + (1 - Math.exp(-3.2 * b)) / 3.2 * .45;
    const y = b < 0 ? y0 + vy * a - G * a * a / 2 : f - .75 * wobble(b, 9, 3.4) + .07 * Math.sin(b * 3.1 + i * 2);
    q.w.position.set(from[0] + q.at[0] * .8 + q.v[0] * go, y, from[2] + q.at[2] + q.v[2] * go);
    const s = 1 - clamp(k * (i === 0 ? 1.5 : 1.15)), r = q.rest, rock = b > 0 ? 10 * Math.exp(-1.2 * b) * Math.sin(b * 7 + i) + 4 * Math.sin(b * 2.6 + i) : 0, spin = i % 2 ? 1 : -1;
    if (i === 0) q.w.rotation.set((r[0] * smooth(.75, 1.1, a / hit) + 9 * Math.sin(a * 9) * s + rock * .6) * D, (r[1] + 26 * Math.sin(a * 7) * s) * D, (r[2] * k - 30 * Math.sin(a * 8) * (1 - k) + rock) * D);   // the head stays upright and faces us
    else q.w.rotation.set((r[0] * k + 400 * spin * s * k * 1.6 + rock) * D, (r[1] * k + 200 * spin * s * k) * D, (r[2] * k + 240 * spin * s * k + rock) * D);
    q.w.scale.setScalar(1 + .22 * Math.exp(-11 * a) * Math.sin(Math.min(a * 30, Math.PI)));
  });
}
