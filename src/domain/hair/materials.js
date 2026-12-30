// Procedural PBR hair strand materials and barber taper undercut fade texture.
import * as THREE from 'three';
import { rng, smooth } from '../../core/math.js';
import { once, paint } from '../../core/geometry.js';

// Build PBR hair strand materials (colorMap, bumpMap, roughnessMap) with 3 depth tiers.
export function hairStrandMaterials(baseHex = '#1e1d22') {
  return once('hair_pbr_' + baseHex, () => {
    const base = new THREE.Color(baseHex);
    const rootCol = base.clone().multiplyScalar(0.55);
    const darkCol = base.clone().multiplyScalar(0.76);
    const midCol = base.clone();
    const liftCol = base.clone().lerp(new THREE.Color('#6b7280'), 0.22);
    const sheenCol = base.clone().lerp(new THREE.Color('#9ca3af'), 0.42);
    const hex = (c) => '#' + c.getHexString();

    const W = 512, H = 512;
    const r = rng(4207);

    // 1) Color map (sRGB): longitudinal silky hair fibers + root AO + mid-shaft sheen band + dark margins
    const colorMap = paint(W, H, (g) => {
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0.0, hex(rootCol));
      bg.addColorStop(0.18, hex(darkCol));
      bg.addColorStop(0.45, hex(midCol));
      bg.addColorStop(0.78, hex(darkCol));
      bg.addColorStop(1.0, hex(rootCol));
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // 190 fine longitudinal hair fibers
      for (let i = 0; i < 190; i++) {
        const x = (i / 190) * W + (r() - 0.5) * 3.5;
        const lw = 1.2 + r() * 2.8;
        const pick = r();
        const col = pick < 0.34 ? darkCol : pick < 0.78 ? midCol : liftCol;
        const wave = (r() - 0.5) * 7;
        g.strokeStyle = hex(col);
        g.globalAlpha = 0.28 + r() * 0.44;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + wave, H * 0.33, x - wave * 0.6, H * 0.66, x + wave * 0.3, H);
        g.stroke();
      }
      g.globalAlpha = 1;

      // Soft anisotropic silky sheen band across upper mid-shaft
      const sheen = g.createLinearGradient(0, H * 0.22, 0, H * 0.58);
      sheen.addColorStop(0.0, 'rgba(200,210,230,0)');
      sheen.addColorStop(0.42, `rgba(${Math.round(sheenCol.r * 255)},${Math.round(sheenCol.g * 255)},${Math.round(sheenCol.b * 255)},0.34)`);
      sheen.addColorStop(0.62, 'rgba(220,228,242,0.16)');
      sheen.addColorStop(1.0, 'rgba(200,210,230,0)');
      g.fillStyle = sheen;
      g.fillRect(0, H * 0.22, W, H * 0.36);

      // Break up sheen band with crisp fine strands
      for (let i = 0; i < 60; i++) {
        const x = r() * W;
        g.strokeStyle = hex(rootCol);
        g.globalAlpha = 0.18 + r() * 0.25;
        g.lineWidth = 1.0 + r() * 2.0;
        g.beginPath();
        g.moveTo(x, H * 0.18);
        g.lineTo(x + (r() - 0.5) * 5, H * 0.66);
        g.stroke();
      }
      g.globalAlpha = 1;

      // Edge AO margins (u near 0 and 1) for clear sculpted lock separation
      const edgeL = g.createLinearGradient(0, 0, W * 0.18, 0);
      edgeL.addColorStop(0, 'rgba(6,6,10,0.58)');
      edgeL.addColorStop(1, 'rgba(6,6,10,0)');
      g.fillStyle = edgeL;
      g.fillRect(0, 0, W * 0.18, H);

      const edgeR = g.createLinearGradient(W, 0, W * 0.82, 0);
      edgeR.addColorStop(0, 'rgba(6,6,10,0.58)');
      edgeR.addColorStop(1, 'rgba(6,6,10,0)');
      g.fillStyle = edgeR;
      g.fillRect(W * 0.82, 0, W * 0.18, H);
    });

    // 2) Bump map (linear): longitudinal fiber ridges for directional & studio light catch
    const rb = rng(4211);
    const bumpMap = paint(W, H, (g) => {
      g.fillStyle = '#808080';
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 240; i++) {
        const x = (i / 240) * W + (rb() - 0.5) * 2.5;
        const v = Math.round(52 + rb() * 165);
        const wave = (rb() - 0.5) * 6;
        g.strokeStyle = `rgb(${v},${v},${v})`;
        g.globalAlpha = 0.55 + rb() * 0.4;
        g.lineWidth = 1.4 + rb() * 2.4;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + wave, H * 0.35, x - wave * 0.5, H * 0.7, x, H);
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    bumpMap.colorSpace = THREE.NoColorSpace;

    // 3) Roughness map (linear): silkier mid-shaft sheen (0.36), more matte root/tips (0.72)
    const rr = rng(4219);
    const roughnessMap = paint(W, H, (g) => {
      const rg = g.createLinearGradient(0, 0, 0, H);
      rg.addColorStop(0.0, '#c0c0c0');
      rg.addColorStop(0.24, '#888888');
      rg.addColorStop(0.42, '#5c5c5c');
      rg.addColorStop(0.62, '#808080');
      rg.addColorStop(1.0, '#b8b8b8');
      g.fillStyle = rg;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 120; i++) {
        const x = rr() * W;
        const v = Math.round(90 + rr() * 90);
        g.strokeStyle = `rgba(${v},${v},${v},0.35)`;
        g.lineWidth = 1.5 + rr() * 2.5;
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + (rr() - 0.5) * 4, H);
        g.stroke();
      }
    });
    roughnessMap.colorSpace = THREE.NoColorSpace;

    const mkMat = (tint, roughMult, bumpScale) => new THREE.MeshStandardMaterial({
      color: tint,
      map: colorMap,
      bumpMap,
      bumpScale,
      roughnessMap,
      roughness: roughMult,
      metalness: 0.04,
      vertexColors: true,
      envMapIntensity: 0.9,
    });

    return {
      deepMat: mkMat('#cfd2da', 1.08, 0.022),
      mainMat: mkMat('#ffffff', 0.96, 0.028),
      accentMat: mkMat('#e6e9f2', 0.88, 0.032),
      coreMat: new THREE.MeshStandardMaterial({ color: rootCol.clone().multiplyScalar(0.92), roughness: 0.88, metalness: 0 }),
    };
  });
}

// Transparent barber taper fade texture for the shaved undercut sides & nape.
// u=0/1: back (-z), u=0.25/0.75: sides (±x), u=0.50: front (+z). v=1 top -> v=0 bottom.
export function undercutFadeMaterial(underHex = '#232229') {
  return once('uc_fade_mat_' + underHex, () => {
    const col = new THREE.Color(underHex);
    const dark = col.clone().multiplyScalar(0.68);
    const light = col.clone().lerp(new THREE.Color('#5b5d66'), 0.28);
    const r = rng(8803);

    const map = paint(512, 256, (g, w, h) => {
      // Vertical density fade: solid clipped hair upper half, smooth barber taper lower 38%
      g.clearRect(0, 0, w, h);
      const vert = g.createLinearGradient(0, 0, 0, h);
      vert.addColorStop(0.0, `rgba(${Math.round(dark.r * 255)},${Math.round(dark.g * 255)},${Math.round(dark.b * 255)},0.96)`);
      vert.addColorStop(0.46, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.90)`);
      vert.addColorStop(0.76, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.42)`);
      vert.addColorStop(0.96, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.06)`);
      vert.addColorStop(1.0, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.0)`);
      g.fillStyle = vert;
      g.fillRect(0, 0, w, h);

      // Dense fine vertical buzzed hair strokes for smooth velvety barber taper texture
      for (let i = 0; i < 4200; i++) {
        const x = r() * w;
        const y = r() * h * 0.96;
        const ny = y / h;
        const len = 7 + r() * 16 * (1 - ny * 0.35);
        const pick = r();
        const c = pick < 0.45 ? dark : pick < 0.82 ? col : light;
        const alpha = (1 - smooth(0.32, 0.94, ny)) * (0.14 + r() * 0.24);
        g.strokeStyle = `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${alpha.toFixed(3)})`;
        g.lineWidth = 0.55 + r() * 0.65;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 0.8, y + len);
        g.stroke();
      }

      // Feathered front-cheek fade mask (zero hard vertical line near temples/front)
      // Front center is u=0.50 (x=256); |a| < 58° -> x in [174..338] fully transparent
      g.globalCompositeOperation = 'destination-in';
      const mask = g.createLinearGradient(0, 0, w, 0);
      mask.addColorStop(0.0, 'rgba(255,255,255,1)');
      mask.addColorStop(0.28, 'rgba(255,255,255,1)');   // ~79° side
      mask.addColorStop(0.35, 'rgba(255,255,255,0.0)'); // ~54° temple fade out
      mask.addColorStop(0.65, 'rgba(255,255,255,0.0)');
      mask.addColorStop(0.72, 'rgba(255,255,255,1)');
      mask.addColorStop(1.0, 'rgba(255,255,255,1)');
      g.fillStyle = mask;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    });
    map.wrapS = THREE.RepeatWrapping;

    return new THREE.MeshStandardMaterial({
      map,
      transparent: true,
      depthWrite: false,
      roughness: 0.84,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
  });
}
