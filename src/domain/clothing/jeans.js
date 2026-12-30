// Skinned bending legs, uniform-UV jeans geometry, procedural denim textures, and belt/waistband.
import * as THREE from 'three';
import { clamp, smooth } from '../../core/math.js';
import { once, block, plastic, add, paint } from '../../core/geometry.js';

export const legGeo = (w) => once('leg' + w, () => {             // one soft block that can bend at the knee (two bones)
  const g = block(w, 2, .94, { r: .12, seg: 14, y0: -1, shade: .2 }).clone(), p = g.attributes.position, si = [], sw = [];
  for (let i = 0; i < p.count; i++) { const k = 1 - smooth(-1.32, -.68, p.getY(i)); si.push(0, 1, 0, 0); sw.push(1 - k, k, 0, 0); }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); return g;
});

// Clone legGeo with uniform arc-length UVs so flat faces & corners share even texel density:
// u=0.00/1.00: +x center, u=0.25: +z (front) center, u=0.50: -x center, u=0.75: -z (back) center.
export function jeansLegGeo(w) {
  return once('jeansleg_v2_' + w, () => {
    const g = legGeo(w).clone().toNonIndexed();
    const pos = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const v = clamp((y + 2) / 2);
      let u;
      const ax = Math.abs(x), az = Math.abs(z);
      if (az >= ax) {
        const t = clamp(x / Math.max(1e-4, az), -1, 1);
        if (z >= 0) u = 0.25 - t * 0.125;      // +z front: +x->0.125, 0->0.25, -x->0.375
        else u = 0.75 + t * 0.125;             // -z back:  -x->0.625, 0->0.75, +x->0.875
      } else {
        const t = clamp(z / Math.max(1e-4, ax), -1, 1);
        if (x < 0) u = 0.50 - t * 0.125;       // -x side:  +z->0.375, 0->0.50, -z->0.625
        else u = t >= 0 ? t * 0.125 : 1 + t * 0.125; // +x side: -z->0.875, 0->0/1, +z->0.125
      }
      uv.setXY(i, u, v);
    }
    // Unwrap triangles crossing the u=0/1 seam (+x center) so RepeatWrapping interpolates cleanly
    for (let i = 0; i < pos.count; i += 3) {
      const u0 = uv.getX(i), u1 = uv.getX(i + 1), u2 = uv.getX(i + 2);
      if (Math.max(u0, u1, u2) - Math.min(u0, u1, u2) > 0.5) {
        if (u0 < 0.5) uv.setX(i, u0 + 1);
        if (u1 < 0.5) uv.setX(i + 1, u1 + 1);
        if (u2 < 0.5) uv.setX(i + 2, u2 + 1);
      }
    }
    uv.needsUpdate = true;
    return g;
  });
}

// Denim texture matching jeansLegGeo's uniform perimeter UVs (4 equal 64px quadrants):
// +x (R outer): x=0/256 | +z (front): x=64 (32..96) | -x (L outer): x=128 | -z (back): x=192 (160..224).
// v=1 (canvas y=0): hip/top; v=0 (canvas y=256): ankle/bottom. Shoe top sits at canvas y≈211.
export function denimTexture(jeans, side) {
  const key = `denim_v3_${jeans.color}_${jeans.stitch}_${jeans.cuff}_${side}`;
  return once(key, () => {
    const tex = paint(256, 256, (g, w, h) => {
      g.fillStyle = jeans.color || '#2b4368';
      g.fillRect(0, 0, w, h);

      // Fine diagonal denim twill weave
      g.lineWidth = 1;
      for (let i = -h; i < w + h; i += 3) {
        g.strokeStyle = i % 6 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(10,18,35,0.055)';
        g.beginPath();
        g.moveTo(i, 0);
        g.lineTo(i + h, h);
        g.stroke();
      }

      // Subtle vertical thigh/knee wash fade on front face (+z: x=32..96)
      const wash = g.createRadialGradient(64, 112, 5, 64, 112, 34);
      wash.addColorStop(0, 'rgba(140,180,235,0.20)');
      wash.addColorStop(1, 'rgba(140,180,235,0)');
      g.fillStyle = wash;
      g.fillRect(32, 48, 64, 136);

      // Subtle back shade (-z: x=160..224)
      const bwash = g.createRadialGradient(192, 116, 5, 192, 116, 30);
      bwash.addColorStop(0, 'rgba(10,18,34,0.14)');
      bwash.addColorStop(1, 'rgba(10,18,34,0)');
      g.fillStyle = bwash;
      g.fillRect(160, 48, 64, 136);

      const stitch = jeans.stitch || '#a68352';
      const drawStitch = (x1, y1, x2, y2, dash = [4, 3], lw = 1.35) => {
        g.save();
        g.strokeStyle = stitch;
        g.lineWidth = lw;
        g.setLineDash(dash);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
        g.restore();
      };

      // Outer side seam double topstitch (crisp thin parallel lines)
      if (side === 'L') {
        g.fillStyle = 'rgba(10,18,34,0.20)';
        g.fillRect(127, 0, 2, 188);
        drawStitch(125, 4, 125, 188);
        drawStitch(131, 4, 131, 188);
        g.fillRect(0, 0, 2, 188);
        g.fillRect(w - 2, 0, 2, 188);
      } else {
        g.fillStyle = 'rgba(10,18,34,0.20)';
        g.fillRect(0, 0, 1.5, 188);
        g.fillRect(w - 1.5, 0, 1.5, 188);
        drawStitch(3, 4, 3, 188);
        drawStitch(w - 3, 4, w - 3, 188);
        g.fillRect(127, 0, 2, 188);
      }

      // Front scoop pocket strictly inside front quadrant (x=32..96), sloping up toward outer side
      g.save();
      const pxStart = side === 'L' ? 68 : 60;
      const pxEnd = side === 'L' ? 96 : 32;
      const pcx = side === 'L' ? 76 : 52;
      g.strokeStyle = 'rgba(10,18,34,0.52)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(pxStart, 8);
      g.quadraticCurveTo(pcx, 32, pxEnd, 36);
      g.stroke();
      g.strokeStyle = stitch;
      g.lineWidth = 1.3;
      g.setLineDash([3, 2.5]);
      g.beginPath();
      g.moveTo(pxStart + (side === 'L' ? 3 : -3), 8);
      g.quadraticCurveTo(pcx + (side === 'L' ? 2 : -2), 29, pxEnd, 32);
      g.stroke();
      g.restore();

      // Clean back patch pocket centered inside back quadrant (x=160..224 -> 173..211)
      g.fillStyle = 'rgba(12,22,40,0.22)';
      g.beginPath();
      g.moveTo(173, 26);
      g.lineTo(211, 26);
      g.lineTo(211, 56);
      g.lineTo(192, 66);
      g.lineTo(173, 56);
      g.closePath();
      g.fill();
      g.save();
      g.strokeStyle = stitch;
      g.lineWidth = 1.35;
      g.setLineDash([3.5, 2.5]);
      g.stroke();
      g.restore();

      // Turned-up cuff band cleanly above sneaker collar (canvas y=191..216)
      g.fillStyle = 'rgba(8,14,28,0.38)';
      g.fillRect(0, 187, w, 4);
      g.fillStyle = jeans.cuff || '#385684';
      g.fillRect(0, 191, w, 25);
      drawStitch(0, 196, w, 196, [4, 3], 1.4);
      drawStitch(0, 211, w, 211, [4, 3], 1.2);
    });
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  });
}

// Waistband + belt tucked cleanly under open jacket hem
export function addJeansWaistband(trunk, jeans) {
  add(trunk, block(1.90, 0.22, 0.95, { r: 0.06, y0: 0.11 }), plastic(jeans.color || '#2b4368', { rough: 0.68 }));
  add(trunk, block(1.94, 0.11, 0.99, { r: 0.03, y0: 0.13 }), plastic(jeans.belt || '#222630', { rough: 0.55 }));
  add(trunk, block(0.22, 0.14, 0.06, { r: 0.02 }), plastic(jeans.buckle || '#c8cdd6', { rough: 0.32 }), 0, 0.13, 0.495);
}
