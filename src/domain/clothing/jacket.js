// Open or closed zip-up long-sleeve jacket torso and elbow-overlapping sleeve builders.
import * as THREE from 'three';
import { D, TAU } from '../../core/math.js';
import { once, shaded, block, plastic, add, group } from '../../core/geometry.js';
import { addJeansWaistband } from './jeans.js';
import { addShirtGraphic } from './graphics/index.js';

export function addJacketTorso(trunk, s, shirt) {
  const jk = s.jacket;
  const jkMat = plastic(jk.color || '#2563eb', { rough: 0.48 });
  const trimMat = plastic(jk.trim || '#1d4ed8', { rough: 0.62 });
  const zipMat = plastic(jk.zipper || '#d8dfe8', { rough: 0.34 });

  // Inner clean tee (slightly recessed inside jacket height/width to guarantee zero z-fighting)
  add(trunk, block(1.80, 1.76, 0.90, { r: 0.11, y0: 1.07, seg: 4 }), shirt);
  if (s.shirtGraphic) {
    addShirtGraphic(trunk, s.shirtGraphic, 0.46, 0.64, 1.24, 0.454);
  }
  add(trunk, once('tee_collar', () => {
    const g = new THREE.TorusGeometry(0.55, 0.062, 10, 36);
    g.rotateX(Math.PI / 2);
    g.scale(1, 0.8, 0.72);
    return shaded(g, 0.1);
  }), s.collar || s.shirt, 0, 1.98, 0.02);

  // Waistband + belt tucked cleanly under open jacket hem
  if (s.jeans) addJeansWaistband(trunk, s.jeans);

  // Jacket back panel
  add(trunk, block(2.02, 1.96, 0.56, { r: 0.13, y0: 1.02 }), jkMat, 0, 0, -0.26);
  // Back bottom rib hem
  add(trunk, block(2.04, 0.20, 0.59, { r: 0.06 }), trimMat, 0, 0.12, -0.26);

  if (jk.open !== false) {
    // Left and right open front panels (clean 0.56 gap in center showing inner white tee & belt)
    for (const x of [-1, 1]) {
      add(trunk, block(0.73, 1.96, 0.62, { r: 0.11, y0: 1.02 }), jkMat, x * 0.645, 0, 0.24);
      // Front bottom rib hem
      add(trunk, block(0.75, 0.20, 0.65, { r: 0.05 }), trimMat, x * 0.645, 0.12, 0.24);
      // Zipper rail along inner open edge
      add(trunk, block(0.044, 1.78, 0.04, { r: 0.015 }), zipMat, x * 0.285, 1.06, 0.545);
      // Slanted welt pocket on lower front panel
      add(trunk, block(0.36, 0.08, 0.05, { r: 0.025 }), trimMat, x * 0.64, 0.54, 0.555, 0, 0, x * 15);
    }
    // Subtle zipper pull tab on viewer-right hem
    add(trunk, block(0.06, 0.12, 0.04, { r: 0.015 }), zipMat, 0.285, 0.23, 0.578);
  } else {
    add(trunk, block(2.02, 1.96, 0.62, { r: 0.11, y0: 1.02 }), jkMat, 0, 0, 0.24);
    add(trunk, block(2.04, 0.20, 0.65, { r: 0.05 }), trimMat, 0, 0.12, 0.24);
    add(trunk, block(0.055, 1.80, 0.045, { r: 0.015 }), zipMat, 0, 1.06, 0.55);
  }

  // Open stand/fold casual collar symmetrically centered around +z (front gap ±48°)
  const openAngle = 48 * D;
  add(trunk, once('jk_collar_v2', () => {
    const g = new THREE.TorusGeometry(0.64, 0.115, 10, 32, TAU - openAngle * 2);
    g.rotateX(Math.PI / 2);
    g.rotateY(-Math.PI / 2 - openAngle);
    g.scale(1.06, 1.32, 0.84);
    return shaded(g, 0.16);
  }), jkMat, 0, 2.04, -0.02);
  // Thin inner collar rim accent
  add(trunk, once('jk_collar_trim_v2', () => {
    const g = new THREE.TorusGeometry(0.58, 0.045, 8, 28, TAU - openAngle * 2);
    g.rotateX(Math.PI / 2);
    g.rotateY(-Math.PI / 2 - openAngle);
    g.scale(1.06, 1.2, 0.84);
    return shaded(g, 0.1);
  }), trimMat, 0, 2.13, -0.02);
  // Small left/right front collar lapel points flanking the tee opening
  for (const x of [-1, 1]) {
    add(trunk, block(0.22, 0.18, 0.12, { r: 0.04 }), jkMat, x * 0.42, 2.00, 0.44, -12, x * 24, x * -10);
  }
}

export function addJacketArm(trunk, K, side, x, s, sleeveMat, cuffMat, skin) {
  const sh = group(trunk, x * 1.475, 1.7, 0);
  K['arm' + side] = sh;
  add(sh, block(0.95, 1.12, 1.00, { r: 0.14, y0: -0.26 }), sleeveMat);
  if (s.sleeveBand) add(sh, block(0.96, 0.2, 1.01, { r: 0.05 }), s.sleeveBand, 0, -0.2, 0);
  const el = group(sh, 0, -0.68, 0);
  K['elbow' + side] = el;
  // Forearm sleeve overlaps elbow pivot cleanly so no gap opens when bending
  add(el, block(0.89, 0.72, 0.91, { r: 0.13, y0: -0.24 }), sleeveMat);
  // Darker ribbed wrist cuff
  add(el, block(0.92, 0.17, 0.94, { r: 0.06, y0: -0.57 }), cuffMat);
  // Skin hand block extending below cuff
  add(el, block(0.76, 0.38, 0.78, { r: 0.14, y0: -0.74 }), skin);
}
