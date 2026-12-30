// Realistic layered PBR-textured sculpted 3D Korean two-block hair with barber taper undercut fade.
import * as THREE from 'three';
import { lerp, smooth } from '../../core/math.js';
import { once, add, mergeGeos } from '../../core/geometry.js';
import { hairStrandMaterials, undercutFadeMaterial } from './materials.js';
import { onSkull, skullShellGeo, buildStrandGeo } from './strand-geometry.js';

// Build layered 360° modern Korean two-block groom geometry tiers (deep, main, accent).
// Polished rounded crown dome (no flat-top), soft comma/curtain part, tucked temple tips.
export function buildTwoBlockGeos() {
  return once('twoBlock_sculpted_v2', () => {
    const deep = [];
    const main = [];
    const accent = [];

    // Natural slightly off-center crown part around x = +0.04 (52/48 balance)
    const partFront = (y, z, side) => [0.04 + side * 0.03, y, z];

    // --- SUB-LAYER 2: Deep Base Volume Locks (replaces old rubber dome helmet) ---
    for (const s of [-1, 1]) {
      deep.push(buildStrandGeo([
        partFront(0.79, 0.28, s),
        onSkull(s * 24, 0.72, 0.095),
        onSkull(s * 50, 0.45, 0.072),
        onSkull(s * 68, 0.24, 0.050),
        onSkull(s * 76, 0.07, 0.025),
      ], { wRoot: 0.16, wMid: 0.24, wTip: 0.03, thick: 0.088 }));

      deep.push(buildStrandGeo([
        [0.04 + s * 0.04, 0.83, 0.10],
        onSkull(s * 48, 0.72, 0.102),
        onSkull(s * 74, 0.42, 0.078),
        onSkull(s * 87, 0.19, 0.056),
        onSkull(s * 93, 0.04, 0.028),
      ], { wRoot: 0.18, wMid: 0.27, wTip: 0.035, thick: 0.092 }));

      deep.push(buildStrandGeo([
        [0.03 + s * 0.05, 0.84, -0.04],
        onSkull(s * 76, 0.72, 0.100),
        onSkull(s * 98, 0.41, 0.078),
        onSkull(s * 108, 0.18, 0.058),
        onSkull(s * 112, 0.03, 0.028),
      ], { wRoot: 0.18, wMid: 0.28, wTip: 0.035, thick: 0.092 }));

      deep.push(buildStrandGeo([
        [0.03 + s * 0.04, 0.83, -0.15],
        onSkull(s * 108, 0.71, 0.100),
        onSkull(s * 124, 0.40, 0.080),
        onSkull(s * 130, 0.16, 0.060),
        onSkull(s * 134, 0.00, 0.030),
      ], { wRoot: 0.19, wMid: 0.29, wTip: 0.04, thick: 0.094 }));

      deep.push(buildStrandGeo([
        [0.02 + s * 0.03, 0.81, -0.22],
        onSkull(s * 138, 0.69, 0.098),
        onSkull(s * 148, 0.38, 0.080),
        onSkull(s * 154, 0.13, 0.060),
        onSkull(s * 156, -0.03, 0.030),
      ], { wRoot: 0.19, wMid: 0.29, wTip: 0.04, thick: 0.092 }));

      deep.push(buildStrandGeo([
        [0.01 + s * 0.02, 0.79, -0.24],
        onSkull(s * 164, 0.68, 0.098),
        onSkull(s * 169, 0.37, 0.080),
        onSkull(s * 172, 0.11, 0.060),
        onSkull(s * 174, -0.05, 0.028),
      ], { wRoot: 0.18, wMid: 0.28, wTip: 0.04, thick: 0.092 }));

      // Upper rounded crown bridge hugging top dome so silhouette is lush and rounded (not flat-topped)
      deep.push(buildStrandGeo([
        [0.04 + s * 0.02, 0.82, 0.30],
        [0.04 + s * 0.22, 0.84, 0.20],
        onSkull(s * 36, 0.62, 0.098),
        onSkull(s * 45, 0.40, 0.070),
      ], { wRoot: 0.17, wMid: 0.25, wTip: 0.045, thick: 0.088 }));
    }

    // Rear-crown rounding bridge locks
    deep.push(buildStrandGeo([
      [0.02, 0.85, 0.10],
      [0.02, 0.87, -0.18],
      onSkull(178, 0.64, 0.105),
      onSkull(179, 0.36, 0.080),
    ], { wRoot: 0.20, wMid: 0.30, wTip: 0.05, thick: 0.092 }));

    // --- SUB-LAYER 3: Primary Sculpted Locks (mainMat) ---
    // 3a) Front Curtain / Comma Bangs (soft curved C-sweep, slight 52/48 asymmetry, clean brow clearance y >= 0.365)
    // Left Inner Comma Sweep
    main.push(buildStrandGeo([
      [0.01, 0.83, 0.22],
      [-0.14, 0.78, 0.48],
      onSkull(-18, 0.56, 0.125),
      onSkull(-27, 0.425, 0.118),
      onSkull(-16, 0.382, 0.088),
    ], { wRoot: 0.135, wMid: 0.185, wTip: 0.014, thick: 0.086, roll: 14 }));

    // Right Inner Comma Sweep (slightly fuller 52% side)
    main.push(buildStrandGeo([
      [0.07, 0.83, 0.22],
      [0.20, 0.78, 0.48],
      onSkull(22, 0.55, 0.128),
      onSkull(30, 0.415, 0.120),
      onSkull(20, 0.378, 0.088),
    ], { wRoot: 0.14, wMid: 0.195, wTip: 0.014, thick: 0.088, roll: -14 }));

    // Mid Curtain Sweeps draping gracefully outside eyebrows
    main.push(buildStrandGeo([
      [-0.01, 0.84, 0.14],
      [-0.24, 0.79, 0.38],
      onSkull(-36, 0.48, 0.124),
      onSkull(-48, 0.29, 0.088),
      onSkull(-54, 0.14, 0.036),
    ], { wRoot: 0.145, wMid: 0.20, wTip: 0.012, thick: 0.086, roll: 10 }));

    main.push(buildStrandGeo([
      [0.08, 0.84, 0.14],
      [0.29, 0.79, 0.37],
      onSkull(39, 0.47, 0.124),
      onSkull(51, 0.28, 0.088),
      onSkull(57, 0.13, 0.036),
    ], { wRoot: 0.15, wMid: 0.205, wTip: 0.012, thick: 0.086, roll: -10 }));

    // Outer Cheek/Temple Framing Locks (tips tucked close to cheeks/temples)
    main.push(buildStrandGeo([
      [-0.02, 0.85, 0.08],
      [-0.36, 0.78, 0.22],
      onSkull(-54, 0.45, 0.116),
      onSkull(-65, 0.23, 0.072),
      onSkull(-68, 0.05, 0.024),
    ], { wRoot: 0.13, wMid: 0.185, wTip: 0.010, thick: 0.078, roll: 8 }));

    main.push(buildStrandGeo([
      [0.09, 0.85, 0.08],
      [0.39, 0.78, 0.21],
      onSkull(56, 0.44, 0.116),
      onSkull(66, 0.22, 0.072),
      onSkull(69, 0.04, 0.024),
    ], { wRoot: 0.13, wMid: 0.185, wTip: 0.010, thick: 0.078, roll: -8 }));

    // Delicate upper forehead wisps softening the center-part V opening
    main.push(buildStrandGeo([
      [0.03, 0.81, 0.32],
      onSkull(-8, 0.68, 0.118),
      onSkull(-16, 0.54, 0.116),
      onSkull(-12, 0.435, 0.085),
    ], { wRoot: 0.08, wMid: 0.115, wTip: 0.008, thick: 0.064, roll: 16 }));

    main.push(buildStrandGeo([
      [0.06, 0.81, 0.32],
      onSkull(11, 0.68, 0.118),
      onSkull(20, 0.54, 0.116),
      onSkull(18, 0.435, 0.085),
    ], { wRoot: 0.08, wMid: 0.115, wTip: 0.008, thick: 0.064, roll: -16 }));

    // 3b) Side Two-Block Layered Strands (3 staggered locks per side = 6 total, rounded crown arch!)
    for (const s of [-1, 1]) {
      main.push(buildStrandGeo([
        [0.03 + s * 0.04, 0.86, 0.02],
        onSkull(s * 50, 0.73, 0.132),
        onSkull(s * 72, 0.44, 0.118),
        onSkull(s * 78, 0.22, 0.082),
        onSkull(s * 80, 0.05, 0.034),
      ], { wRoot: 0.14, wMid: 0.195, wTip: 0.016, thick: 0.084 }));

      main.push(buildStrandGeo([
        [0.03 + s * 0.05, 0.85, -0.08],
        onSkull(s * 70, 0.72, 0.130),
        onSkull(s * 90, 0.43, 0.118),
        onSkull(s * 95, 0.23, 0.084),
        onSkull(s * 97, 0.09, 0.038),
      ], { wRoot: 0.145, wMid: 0.20, wTip: 0.018, thick: 0.084 }));

      main.push(buildStrandGeo([
        [0.02 + s * 0.05, 0.84, -0.15],
        onSkull(s * 92, 0.70, 0.128),
        onSkull(s * 108, 0.42, 0.116),
        onSkull(s * 114, 0.21, 0.084),
        onSkull(s * 116, 0.06, 0.038),
      ], { wRoot: 0.145, wMid: 0.20, wTip: 0.018, thick: 0.084 }));
    }

    // 3c) Back Layered Crown Strands (6 staggered locks draping smoothly over rounded back crown & nape fade!)
    const backAngles = [-130, -148, -166, 178, 158, 138];
    const backTipsY = [0.02, -0.03, 0.04, -0.04, 0.01, 0.05];
    backAngles.forEach((ang, idx) => {
      const s = ang < 0 ? -1 : 1;
      const jitter = ((idx % 2) ? 1 : -1) * 0.012;
      main.push(buildStrandGeo([
        [0.02 + s * 0.03, 0.84 - Math.abs(idx - 2.5) * 0.008, -0.14],
        onSkull(ang * 0.94, 0.71, 0.130 + jitter),
        onSkull(ang * 0.98, 0.40, 0.120 + jitter),
        onSkull(ang, 0.17, 0.090 + jitter * 0.5),
        onSkull(ang + s * 2, backTipsY[idx], 0.040),
      ], { wRoot: 0.15, wMid: 0.205, wTip: 0.018, thick: 0.086 }));
    });

    // --- SUB-LAYER 4: Slender Airy Accent / Wisp Strands (accentMat) ---
    // Delicate curtain highlight wisps (strictly y >= 0.39 over brows)
    accent.push(buildStrandGeo([
      [0.02, 0.84, 0.24],
      [-0.17, 0.80, 0.46],
      onSkull(-24, 0.54, 0.148),
      onSkull(-30, 0.41, 0.124),
    ], { wRoot: 0.06, wMid: 0.092, wTip: 0.008, thick: 0.058, roll: 14 }));

    accent.push(buildStrandGeo([
      [0.07, 0.84, 0.24],
      [0.21, 0.80, 0.46],
      onSkull(27, 0.53, 0.150),
      onSkull(34, 0.40, 0.124),
    ], { wRoot: 0.06, wMid: 0.094, wTip: 0.008, thick: 0.058, roll: -14 }));

    // Rounded crown volume lift wisps catching overhead studio light
    accent.push(buildStrandGeo([
      [-0.01, 0.86, 0.12],
      [-0.24, 0.86, 0.12],
      onSkull(-48, 0.60, 0.146),
      onSkull(-63, 0.35, 0.114),
    ], { wRoot: 0.07, wMid: 0.10, wTip: 0.009, thick: 0.060 }));

    accent.push(buildStrandGeo([
      [0.08, 0.86, 0.11],
      [0.27, 0.86, 0.11],
      onSkull(51, 0.59, 0.146),
      onSkull(66, 0.34, 0.114),
    ], { wRoot: 0.07, wMid: 0.10, wTip: 0.009, thick: 0.060 }));

    // Back/side rim-light feathered wisps
    accent.push(buildStrandGeo([
      [0.00, 0.85, -0.08],
      onSkull(-114, 0.72, 0.146),
      onSkull(-132, 0.44, 0.138),
      onSkull(-138, 0.21, 0.100),
    ], { wRoot: 0.072, wMid: 0.108, wTip: 0.010, thick: 0.060 }));

    accent.push(buildStrandGeo([
      [0.04, 0.85, -0.08],
      onSkull(118, 0.72, 0.146),
      onSkull(136, 0.43, 0.138),
      onSkull(142, 0.20, 0.100),
    ], { wRoot: 0.072, wMid: 0.108, wTip: 0.010, thick: 0.060 }));

    return {
      deepGeo: mergeGeos(deep),
      mainGeo: mergeGeos(main),
      accentGeo: mergeGeos(accent),
    };
  });
}

// Register HAIR.twoBlock: realistic, layered, PBR-textured sculpted 3D two-block hair
// with smooth barber taper undercut fade and eyebrow-safe curtain/comma bangs.
export function twoBlockHair(g, baseMatOrHex, opts = {}) {
  const baseHex = typeof baseMatOrHex === 'string'
    ? baseMatOrHex
    : (opts.color || (baseMatOrHex && baseMatOrHex.color ? '#' + baseMatOrHex.color.getHexString() : '#1e1d22'));
  const underHex = opts.undercut || '#232229';

  const mats = hairStrandMaterials(baseHex);
  const ucMat = undercutFadeMaterial(underHex);
  const { deepGeo, mainGeo, accentGeo } = buildTwoBlockGeos();

  // 1a) Tight inner scalp core (tucked up to 0.628 at front center so ZERO rim shows on forehead skin!)
  const coreGeo = skullShellGeo('twoBlock_core_v3',
    (a) => (a < 36 ? 0.628 : lerp(0.628, 0.44, smooth(36, 70, a))),
    (a) => {
      if (a < 34) return 0.628;
      if (a < 70) return lerp(0.628, 0.15, smooth(34, 70, a));
      return lerp(0.15, 0.07, smooth(70, 180, a));
    },
    { outTop: 0.012, outBot: 0.008, dome: 0.21, closedTop: true, thSeg: 64, ySeg: 8 }
  );
  const coreMesh = add(g, coreGeo, mats.coreMat);
  coreMesh.castShadow = true;

  // 1b) Tapered barber undercut fade shell (hugs skull flush, fades smoothly to skin at nape & temples)
  const fadeGeo = skullShellGeo('twoBlock_fade_v1',
    (a) => (a < 60 ? 0.14 : lerp(0.16, 0.12, smooth(60, 180, a))),
    (a) => {
      if (a < 72) return lerp(-0.04, -0.14, smooth(54, 72, a));
      if (a < 130) return lerp(-0.14, -0.24, smooth(72, 130, a));
      return lerp(-0.24, -0.35, smooth(130, 180, a));
    },
    { outTop: 0.014, outBot: 0.003, thSeg: 72, ySeg: 10 }
  );
  const fadeMesh = new THREE.Mesh(fadeGeo, ucMat);
  fadeMesh.receiveShadow = true;
  fadeMesh.castShadow = false;
  g.add(fadeMesh);

  // 2) Deep base volume locks
  add(g, deepGeo, mats.deepMat);
  // 3) Primary sculpted locks
  add(g, mainGeo, mats.mainMat);
  // 4) Slender highlight wisps
  add(g, accentGeo, mats.accentMat);
}
