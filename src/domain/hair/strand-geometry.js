// Head contour constants and procedural hair cap / skull shell / ribbon strand geometry builders.
import * as THREE from 'three';
import { D, TAU, clamp, lerp, smooth } from '../../core/math.js';
import { once, shaded } from '../../core/geometry.js';

export const HEAD = { r: .76, h: 1.26 };

// a hair cap that follows the head. line(a): how far down it reaches at angle a (0 = front, 180 = back)
export function hairCap(key, line, { out = .08, dome = .34, lump = () => 0, pw = .7 } = {}) {
  return once('h' + key, () => {
    const TH = 80, A = 10, B = 10, pos = [], idx = [], R = HEAD.r + out, ys = HEAD.h / 2 - .26, m = A + B + 2;
    for (let i = 0; i <= TH; i++) {
      const th = i / TH * TAU - Math.PI, L = line(Math.abs(th / D), th / D), put = (r, y) => pos.push(r * Math.sin(th), y, r * Math.cos(th));
      for (let j = 0; j <= A; j++) { const p = j / A * Math.PI / 2; put((R + lump(th, j / A * .5)) * Math.sin(p) ** pw, ys + dome * Math.max(0, Math.cos(p)) ** .85); }
      for (let j = 1; j <= B; j++) put(R + lump(th, .5 + j / B * .5), lerp(ys, L, j / B));
      put(HEAD.r - .03, L + .05);
    }
    for (let i = 0; i < TH; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, c = a + m; idx.push(a, a + 1, c, c, a + 1, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return shaded(g, .2);
  });
}

// Exact head outer radius at height y (mirrors lathe('head') bevel r=0.76, h=1.26, b=0.20).
export function headSurfaceR(y) {
  const half = HEAD.h / 2; // 0.63
  const b = 0.20;
  if (y >= half) return 0;
  if (y > half - b) {
    const dy = y - (half - b);
    return HEAD.r - b + Math.sqrt(Math.max(0, b * b - dy * dy));
  }
  if (y < -half + b) {
    const dy = (-half + b) - y;
    return HEAD.r - b + Math.sqrt(Math.max(0, b * b - dy * dy));
  }
  return HEAD.r;
}

// Convert (angle in degrees, height y, outward offset from skull) -> [x, y, z].
// angle 0 = front (+z), +90 = viewer-right (+x), -90 = viewer-left (-x), ±180 = back (-z).
export function onSkull(angDeg, y, offset = 0.08) {
  const th = angDeg * D;
  const baseR = y > HEAD.h / 2 - 0.03 ? Math.max(0.05, headSurfaceR(HEAD.h / 2 - 0.03) * (1 - clamp((y - (HEAD.h / 2 - 0.03)) / 0.28))) : headSurfaceR(y);
  const r = baseR + offset;
  return [r * Math.sin(th), y, r * Math.cos(th)];
}

// Build a thin tight shell following the head contour (for inner scalp core or faded undercut).
export function skullShellGeo(key, topLineFn, botLineFn, { outTop = 0.016, outBot = 0.003, dome = 0, closedTop = false, thSeg = 72, ySeg = 12 } = {}) {
  return once('shell_' + key, () => {
    const pos = [], uv = [], idx = [];
    const rows = closedTop ? ySeg + 8 : ySeg;
    const m = rows + 1;
    for (let i = 0; i <= thSeg; i++) {
      const u = i / thSeg;
      const th = u * TAU - Math.PI;
      const aDeg = Math.abs(th / D);
      const sDeg = th / D;
      const yTop = topLineFn(aDeg, sDeg);
      const yBot = botLineFn(aDeg, sDeg);

      if (closedTop) {
        const topR = headSurfaceR(yTop) + outTop;
        const apexY = HEAD.h / 2 + dome;
        for (let j = 0; j < 8; j++) {
          const p = (j / 8) * (Math.PI / 2);
          const rr = topR * (Math.sin(p) ** 0.78);
          const yy = lerp(apexY, yTop, Math.sin(p) ** 1.15);
          pos.push(rr * Math.sin(th), yy, rr * Math.cos(th));
          uv.push(u, 1);
        }
      }
      for (let j = 0; j <= ySeg; j++) {
        const k = j / ySeg;
        const yy = lerp(yTop, yBot, k);
        const rr = headSurfaceR(yy) + lerp(outTop, outBot, k);
        pos.push(rr * Math.sin(th), yy, rr * Math.cos(th));
        uv.push(u, 1 - k);
      }
    }
    for (let i = 0; i < thSeg; i++) {
      for (let j = 0; j < m - 1; j++) {
        const a = i * m + j;
        const b = a + m;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}

// Sculpted crescent/ridged ribbon strand geometry (replaces bulky cylinder tubes).
// Cross-section has a soft convex outer ridge tapering to feathered side edges and a flat inner hug.
export function buildStrandGeo(pts, { wRoot = 0.14, wMid = 0.22, wTip = 0.008, thick = 0.085, roll = 0, segU = 18 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const samples = curve.getPoints(segU);
  const center = new THREE.Vector3(0, 0.24, -0.02);

  // 9-point closed crescent cross-section: outer arc (-1..+1), then subtle concave inner back (+0.55..-0.55)
  const PROFILE = [
    [-1.0, -0.05],
    [-0.58, 0.62],
    [0.0, 1.0],
    [0.58, 0.62],
    [1.0, -0.05],
    [0.55, -0.26],
    [0.0, -0.32],
    [-0.55, -0.26],
    [-1.0, -0.05], // duplicate closing seam for clean UV wrap
  ];
  const P = PROFILE.length;
  const pos = [], uv = [], col = [], idx = [];

  for (let i = 0; i <= segU; i++) {
    const t = i / segU;
    const p = samples[i];
    const tan = curve.getTangent(t).normalize();
    const outDir = new THREE.Vector3(p.x - center.x, p.y - center.y, p.z - center.z);
    if (outDir.lengthSq() < 1e-4) outDir.set(0, 1, 0);
    outDir.normalize();

    let sideDir = new THREE.Vector3().crossVectors(tan, outDir);
    if (sideDir.lengthSq() < 1e-5) sideDir.set(1, 0, 0);
    sideDir.normalize();
    let nrmDir = new THREE.Vector3().crossVectors(sideDir, tan).normalize();

    // Gentle optional ribbon twist along strand
    if (roll !== 0) {
      const ang = roll * D * smooth(0.15, 0.95, t);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const s2 = sideDir.clone().multiplyScalar(ca).addScaledVector(nrmDir, sa);
      const n2 = nrmDir.clone().multiplyScalar(ca).addScaledVector(sideDir, -sa);
      sideDir = s2;
      nrmDir = n2;
    }

    // Lush sculpted width profile tapering to a crisp feathered hair tip
    let w;
    if (t < 0.24) w = lerp(wRoot, wMid, smooth(0, 0.24, t));
    else if (t < 0.62) w = lerp(wMid, wMid * 0.88, smooth(0.24, 0.62, t));
    else w = lerp(wMid * 0.88, wTip, (smooth(0.62, 1.0, t)) ** 0.85);

    const th = thick * (t < 0.22 ? lerp(0.55, 1.0, smooth(0, 0.22, t)) : lerp(1.0, 0.14, smooth(0.22, 1.0, t) ** 0.9));
    // Subtle vertex-color AO: darker at root, brighter along mid outer ridge, softer at tip/underside
    const lenAo = lerp(0.76, 1.0, smooth(0.0, 0.28, t)) * lerp(1.0, 0.84, smooth(0.72, 1.0, t));

    for (let k = 0; k < P; k++) {
      const [sx, sy] = PROFILE[k];
      const vx = p.x + sideDir.x * (sx * w) + nrmDir.x * (sy * th);
      const vy = p.y + sideDir.y * (sx * w) + nrmDir.y * (sy * th);
      const vz = p.z + sideDir.z * (sx * w) + nrmDir.z * (sy * th);
      pos.push(vx, vy, vz);
      // u wraps across outer face 0..1 cleanly so edge AO sits on margins
      const u = k <= 4 ? k / 4 : (8 - k) / 4;
      uv.push(u, 1 - t);
      const faceAo = sy > 0 ? lerp(0.84, 1.0, sy) : 0.72;
      const c = lenAo * faceAo;
      col.push(c, c, c);
    }
  }

  // Outward winding: (a, b, c) and (b, d, c) where a->b is +sideDir and a->c is +tan -> cross(side, tan) = +nrmDir
  for (let i = 0; i < segU; i++) {
    for (let k = 0; k < P - 1; k++) {
      const a = i * P + k;
      const b = a + 1;
      const c = (i + 1) * P + k;
      const d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
