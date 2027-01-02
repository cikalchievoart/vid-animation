// Detailed procedural geometry props scaled proportionally to 5.2-unit characters (1m ~ 3.15 units).
import * as THREE from 'three';
import { D, rng } from '../core/math.js';
import { once, shaded, block, ball, tube, plastic, glowing, add, group, paint } from '../core/geometry.js';
import { makePBRMaterial } from '../core/pbr.js';

function addGlassPane(parent, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(block(w, h, d, { r: 0.02, shade: 0.04 }), mat);
  m.position.set(x, y, z);
  m.castShadow = false;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

const glassMat = () => once('rich_glass', () => new THREE.MeshStandardMaterial({
  color: '#9ad4f5',
  roughness: 0.14,
  metalness: 0.28,
}));

const warmWindowMat = () => once('rich_glass_warm', () => new THREE.MeshStandardMaterial({
  color: '#ffe29c',
  emissive: '#ffbc5e',
  emissiveIntensity: 0.55,
  roughness: 0.2,
  metalness: 0.12,
}));

const rupiahTex = () => once('rupiah_tex', () => {
  const t = paint(256, 256, (g, w, h) => {
    // Stacked horizontal banknote stripes alternating red 100k & green 20k with cream bands
    const rows = 8, rh = h / rows;
    for (let i = 0; i < rows; i++) {
      g.fillStyle = i % 2 === 0 ? '#d94862' : '#40916c';
      g.fillRect(0, i * rh, w, rh - 2);
      g.fillStyle = 'rgba(255,248,230,0.42)';
      g.fillRect(10, i * rh + 6, w - 20, rh - 14);
      g.fillStyle = i % 2 === 0 ? '#9e2a3b' : '#2d6a4f';
      g.fillRect(0, (i + 1) * rh - 3, w, 3);
    }
    // vertical money wrapper bands
    g.fillStyle = '#fef3c7';
    g.fillRect(w * 0.44, 0, w * 0.12, h);
    g.fillStyle = '#b45309';
    g.fillRect(w * 0.45, 0, 2, h);
    g.fillRect(w * 0.55, 0, 2, h);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
});

const rupiahBillSingleTex = () => once('rupiah_bill', () => paint(128, 64, (g, w, h) => {
  g.fillStyle = '#e14965';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffd1dc';
  g.lineWidth = 4;
  g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#fff5f7';
  g.beginPath(); g.arc(w * 0.34, h * 0.5, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#9e2a3b';
  g.fillRect(w * 0.56, 18, 36, 10);
  g.fillRect(w * 0.56, 36, 26, 8);
}));

// Full-scale proportional house (14.0w x 12.0d, door 3.2x6.8, porch awning at y=8.6 clearing 5.2-unit characters)
export function makeRichHouse(parent, x, z, yaw = 0, opts = {}) {
  const {
    color = '#f4c95d',
    roof = '#8c3b3b',
    trim = '#fffaf0',
    brickBase = '#a9624c',
    style = 'clapboard',
    stories = 1,
    hasBalcony = false,
    hasPorch = true,
    hasChimney = true,
    width = 14.0,
    depth = 12.0,
    warmWindows = false,
  } = opts;

  const g = group(parent, x, 0, z);
  g.rotation.y = yaw * D;

  const wallMat = style === 'brick'
    ? once('hm_brick_' + color, () => makePBRMaterial('brick', { color, repeat: [3.5, stories * 2.2] }))
    : once('hm_clap_' + color, () => makePBRMaterial('clapboard', { color, repeat: [1.5, stories * 2.5] }));
  const roofMat = once('hm_roof_' + roof, () => makePBRMaterial('roof', { color: roof, repeat: [4, 4] }));
  const baseMat = once('hm_base_' + brickBase, () => makePBRMaterial('brick', { color: brickBase, repeat: [4, 0.9] }));
  const woodMat = once('hm_wood', () => makePBRMaterial('wood', { color: '#b47c4c', repeat: [3, 1] }));
  const trimMat = plastic(trim, { rough: 0.45 });
  const winMat = warmWindows ? warmWindowMat() : glassMat();

  const wallH = stories === 2 ? 16.5 : 11.2;
  // Foundation skirt (0..1.0)
  add(g, block(width + 0.6, 1.0, depth + 0.6, { r: 0.1 }), baseMat, 0, 0.5, 0);
  // Main body
  add(g, block(width, wallH, depth, { r: 0.1 }), wallMat, 0, 1.0 + wallH / 2, 0);
  // Corner pilasters
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(g, block(0.46, wallH + 0.1, 0.46, { r: 0.06 }), trimMat, sx * (width / 2 - 0.05), 1.0 + wallH / 2, sz * (depth / 2 - 0.05));
  }
  add(g, block(width + 0.6, 0.38, depth + 0.6, { r: 0.06 }), trimMat, 0, 1.0 + wallH, 0);

  // Gable triangle
  const gableH = 5.0;
  const gableGeo = once('rgable_' + width + '_' + depth, () => {
    const sh = new THREE.Shape([
      new THREE.Vector2(-width / 2, 0),
      new THREE.Vector2(width / 2, 0),
      new THREE.Vector2(0, gableH),
    ]);
    const e = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
    e.translate(0, 0, -depth / 2);
    return shaded(e, 0.08);
  });
  add(g, gableGeo, wallMat, 0, 1.0 + wallH, 0);

  // Pitched PBR roof
  const slopeLen = Math.hypot(width / 2 + 1.05, gableH + 0.35);
  const slopeAng = Math.atan2(gableH, width / 2) / D;
  for (const s of [-1, 1]) {
    add(g, block(slopeLen, 0.46, depth + 1.8, { r: 0.09 }), roofMat, s * (width / 4 + 0.32), 1.0 + wallH + gableH / 2 + 0.1, 0, 0, 0, -s * slopeAng);
    add(g, block(slopeLen + 0.1, 0.36, 0.28, { r: 0.05 }), trimMat, s * (width / 4 + 0.32), 1.0 + wallH + gableH / 2 - 0.05, depth / 2 + 0.85, 0, 0, -s * slopeAng);
    add(g, block(slopeLen + 0.1, 0.36, 0.28, { r: 0.05 }), trimMat, s * (width / 4 + 0.32), 1.0 + wallH + gableH / 2 - 0.05, -(depth / 2 + 0.85), 0, 0, -s * slopeAng);
  }
  add(g, block(0.55, 0.5, depth + 1.9, { r: 0.09 }), roof, 0, 1.0 + wallH + gableH + 0.25, 0);

  if (hasChimney) {
    add(g, block(1.5, 3.6, 1.5, { r: 0.08 }), baseMat, width * 0.28, 1.0 + wallH + 3.0, -depth * 0.22);
    add(g, block(1.8, 0.32, 1.8, { r: 0.06 }), '#6d6660', width * 0.28, 1.0 + wallH + 4.85, -depth * 0.22);
  }

  // Round attic window
  add(g, tube(1.15, 0.28, { seg: 20 }), trimMat, 0, 1.0 + wallH + 2.0, depth / 2 + 0.08, 90);
  add(g, tube(0.9, 0.3, { seg: 20 }), winMat, 0, 1.0 + wallH + 2.0, depth / 2 + 0.1, 90);

  const addWindow = (wx, wy, wz = depth / 2 + 0.1, ry = 0) => {
    const wg = group(g, wx, wy, wz);
    wg.rotation.y = ry * D;
    add(wg, block(3.1, 3.4, 0.26, { r: 0.06 }), trimMat, 0, 0, 0);
    addGlassPane(wg, 2.5, 2.85, 0.16, 0, 0, 0.07, winMat);
    add(wg, block(2.6, 0.16, 0.2, { r: 0.03 }), trimMat, 0, 0, 0.14);
    add(wg, block(0.16, 2.95, 0.2, { r: 0.03 }), trimMat, 0, 0, 0.14);
    add(wg, block(3.4, 0.24, 0.45, { r: 0.05 }), trimMat, 0, -1.7, 0.12);
    for (const s of [-1, 1]) {
      add(wg, block(0.75, 3.35, 0.14, { r: 0.04 }), roof, s * 1.95, 0, 0.04);
    }
  };

  if (stories === 2) {
    addWindow(-3.6, 13.0);
    addWindow(3.6, 13.0);
    addWindow(3.6, 5.2);
    if (hasBalcony) {
      add(g, block(width - 0.8, 0.35, 2.8, { r: 0.06 }), woodMat, 0, 9.2, depth / 2 + 1.4);
      add(g, block(width - 0.8, 0.2, 0.22, { r: 0.04 }), trimMat, 0, 11.2, depth / 2 + 2.65);
      for (let bx = -(width / 2 - 1.0); bx <= width / 2 - 1.0; bx += 1.2) {
        add(g, block(0.16, 1.85, 0.16, { r: 0.02 }), trimMat, bx, 10.2, depth / 2 + 2.65);
      }
      for (const sx of [-1, 1]) {
        add(g, tube(0.22, 8.8, { seg: 10 }), trimMat, sx * (width / 2 - 0.9), 4.8, depth / 2 + 2.55);
      }
    }
  } else {
    addWindow(-3.6, 5.4);
    addWindow(3.6, 5.4);
  }
  addWindow(0, 5.8, 0.0, 90);
  g.children[g.children.length - 1].position.set(width / 2 + 0.1, 5.8, 0);
  addWindow(0, 5.8, 0.0, -90);
  g.children[g.children.length - 1].position.set(-(width / 2 + 0.1), 5.8, 0);

  // Full-scale front door (3.2w x 6.8h, clears 5.2-unit character easily)
  const dx = -2.8;
  add(g, block(3.9, 7.3, 0.3, { r: 0.06 }), trimMat, dx, 4.4, depth / 2 + 0.08);
  add(g, block(3.2, 6.8, 0.22, { r: 0.06 }), roof, dx, 4.15, depth / 2 + 0.18);
  addGlassPane(g, 1.5, 1.8, 0.12, dx, 5.6, depth / 2 + 0.26, winMat);
  add(g, ball(0.2), '#ffd667', dx + 1.05, 3.6, depth / 2 + 0.38);

  if (hasPorch) {
    // Deep comfortable porch (depth 3.4) with awning cleanly high at y = 8.6
    add(g, block(width - 0.8, 0.72, 3.4, { r: 0.09 }), woodMat, 0, 0.36, depth / 2 + 1.68);
    add(g, block(4.4, 0.36, 1.35, { r: 0.06 }), '#c9c4bb', dx, 0.18, depth / 2 + 3.85);
    add(g, block(width - 0.4, 0.36, 3.8, { r: 0.07 }), roofMat, 0, 8.65, depth / 2 + 1.85, 8);
    for (const px of [-width / 2 + 0.85, width / 2 - 0.85]) {
      add(g, tube(0.24, 7.9, { seg: 10 }), trimMat, px, 4.55, depth / 2 + 3.15);
      add(g, block(0.62, 0.38, 0.62, { r: 0.05 }), trimMat, px, 0.88, depth / 2 + 3.15);
    }
    add(g, block(5.4, 0.18, 0.18, { r: 0.04 }), trimMat, 3.1, 2.55, depth / 2 + 3.15);
    for (let rx = 0.8; rx <= 5.4; rx += 0.9) {
      add(g, block(0.14, 1.75, 0.14, { r: 0.02 }), trimMat, rx, 1.68, depth / 2 + 3.15);
    }
  }
  return g;
}

export function makeMailbox(parent, x, y, z) {
  const g = group(parent, x, y, z);
  const metal = once('mb_metal', () => makePBRMaterial('metal', { color: '#3b82f6' }));
  add(g, block(0.32, 3.1, 0.32, { r: 0.05 }), '#7d5336', 0, 1.55, 0);
  add(g, block(0.3, 0.2, 1.3, { r: 0.04 }), '#7d5336', 0, 2.85, 0.3);
  add(g, block(1.0, 0.78, 1.65, { r: 0.16 }), metal, 0, 3.3, 0.4);
  add(g, tube(0.5, 1.65, { seg: 14 }), metal, 0, 3.68, 0.4, 90);
  add(g, block(0.1, 0.72, 0.14, { r: 0.02 }), '#ef4444', 0.56, 3.68, 0.68);
  return g;
}

export function makeFlowerPot(parent, x, y, z, color = '#d96b43') {
  const g = group(parent, x, y, z);
  add(g, tube(0.7, 1.15, { top: 0.9, seg: 14 }), color, 0, 0.58, 0);
  add(g, tube(0.96, 0.24, { top: 0.98, seg: 14 }), color, 0, 1.12, 0);
  add(g, tube(0.82, 0.14, { seg: 12 }), '#4a3525', 0, 1.14, 0);
  const fCols = ['#ff5f87', '#ffd166', '#ff8c42'];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    add(g, tube(0.06, 0.85, { seg: 6 }), '#44a038', Math.cos(a) * 0.32, 1.6, Math.sin(a) * 0.32, 0, 0, Math.cos(a) * 14);
    add(g, ball(0.3, { shade: 0.2 }), fCols[i % 3], Math.cos(a) * 0.4, 2.0, Math.sin(a) * 0.4);
  }
  return g;
}

// Full-scale Sedan (5.6w x 4.8h x 13.2l — clearly wider & much longer than a 5.2-unit character)
export function makeSedan(parent, x, y, z, yaw = 0, color = '#3b82f6') {
  const g = group(parent, x, y, z);
  g.rotation.y = yaw * D;
  const body = once('car_' + color, () => makePBRMaterial('metal', { color, roughness: 0.26, metalness: 0.45 }));
  const chrome = once('car_chr', () => makePBRMaterial('metal', { color: '#dde3ec' }));
  // Lower chassis
  add(g, block(5.6, 1.95, 13.2, { r: 0.38 }), body, 0, 2.1, 0);
  // Cabin greenhouse
  add(g, block(4.85, 1.85, 6.8, { r: 0.36 }), body, 0, 3.85, -0.5);
  addGlassPane(g, 4.35, 1.4, 0.16, 0, 3.78, 2.9, glassMat());
  addGlassPane(g, 4.35, 1.4, 0.16, 0, 3.78, -3.9, glassMat());
  for (const sx of [-2.44, 2.44]) addGlassPane(g, 0.14, 1.32, 5.2, sx, 3.78, -0.5, glassMat());
  // Bumpers & lights
  add(g, block(5.75, 0.55, 0.55, { r: 0.12 }), '#1d2026', 0, 1.35, 6.6);
  add(g, block(5.75, 0.55, 0.55, { r: 0.12 }), '#1d2026', 0, 1.35, -6.6);
  for (const sx of [-1.85, 1.85]) {
    add(g, ball(0.36, { shade: 0 }), glowing('#fff8d6', 1.4), sx, 2.2, 6.6);
    add(g, block(0.95, 0.38, 0.14, { r: 0.05 }), glowing('#ff4b4b', 1.2), sx, 2.2, -6.6);
  }
  // 4 big proportional wheels
  for (const sx of [-2.68, 2.68]) for (const wz of [-3.9, 3.9]) {
    add(g, tube(1.15, 0.78, { seg: 20 }), '#1d2026', sx, 1.15, wz, 0, 0, 90);
    add(g, tube(0.62, 0.84, { seg: 14 }), chrome, sx, 1.15, wz, 0, 0, 90);
  }
  return g;
}

// Sleek full-scale Sports Car (5.8w x 4.1h x 13.8l)
export function makeSportsCar(parent, x, y, z, yaw = 0, color = '#ef4444') {
  const g = group(parent, x, y, z);
  g.rotation.y = yaw * D;
  const body = once('scar_' + color, () => makePBRMaterial('metal', { color, roughness: 0.2, metalness: 0.58 }));
  const carbon = once('scar_cbn', () => makePBRMaterial('metal', { color: '#1f232b', roughness: 0.4, metalness: 0.35 }));
  const chrome = once('car_chr', () => makePBRMaterial('metal', { color: '#dde3ec' }));
  // Low wide wedge body
  add(g, block(5.8, 1.65, 13.8, { r: 0.36 }), body, 0, 1.85, 0);
  // Low sloped hood nose
  add(g, block(5.6, 0.85, 4.4, { r: 0.26 }), body, 0, 2.3, 4.2, 6);
  // Sleek cockpit
  add(g, block(4.5, 1.45, 5.2, { r: 0.38 }), carbon, 0, 3.25, -0.4);
  addGlassPane(g, 4.1, 1.15, 0.16, 0, 3.2, 2.22, glassMat());
  addGlassPane(g, 4.1, 1.05, 0.16, 0, 3.2, -3.02, glassMat());
  // White racing stripe
  add(g, block(0.9, 0.08, 13.6, { r: 0.02 }), '#f8fafc', 0, 2.7, 0);
  // Rear wing spoiler
  for (const sx of [-1.85, 1.85]) add(g, block(0.24, 1.35, 0.45, { r: 0.04 }), carbon, sx, 3.25, -6.1);
  add(g, block(5.9, 0.22, 1.35, { r: 0.06 }), body, 0, 3.95, -6.15, -8);
  // Headlights & taillights
  for (const sx of [-1.95, 1.95]) {
    add(g, block(0.95, 0.34, 0.2, { r: 0.06 }), glowing('#fff8d6', 1.65), sx, 2.05, 6.88);
    add(g, block(1.2, 0.32, 0.18, { r: 0.05 }), glowing('#ff3b3b', 1.55), sx, 2.1, -6.9);
  }
  // Low-profile wide wheels
  for (const sx of [-2.85, 2.85]) for (const wz of [-4.2, 4.2]) {
    add(g, tube(1.18, 0.92, { seg: 20 }), '#16191f', sx, 1.18, wz, 0, 0, 90);
    add(g, tube(0.72, 0.98, { seg: 14 }), chrome, sx, 1.18, wz, 0, 0, 90);
  }
  return g;
}

// Full-scale School Bus (7.0w x 8.8h x 22.0l — towers above 5.2-unit characters)
export function makeSchoolBus(parent, x, y, z, yaw = 0) {
  const g = group(parent, x, y, z);
  g.rotation.y = yaw * D;
  const yellow = once('bus_ylw', () => makePBRMaterial('metal', { color: '#f5b81d', roughness: 0.32, metalness: 0.25 }));
  const chrome = once('bus_chr', () => makePBRMaterial('metal', { color: '#d8dee9' }));
  add(g, block(7.0, 6.4, 18.0, { r: 0.38 }), yellow, 0, 5.2, -1.2);
  add(g, block(6.2, 3.3, 4.2, { r: 0.32 }), yellow, 0, 3.65, 9.6);
  for (const sx of [-3.54, 3.54]) {
    add(g, block(0.16, 0.38, 17.5, { r: 0.05 }), '#1f232b', sx, 3.4, -1.2);
    add(g, block(0.16, 0.34, 17.5, { r: 0.05 }), '#1f232b', sx, 5.0, -1.2);
  }
  for (const sx of [-3.48, 3.48]) for (let wz = -7.8; wz <= 5.4; wz += 3.3) {
    addGlassPane(g, 0.16, 2.15, 2.55, sx, 6.6, wz, glassMat());
  }
  addGlassPane(g, 5.8, 2.1, 0.2, 0, 6.6, 7.82, glassMat());
  add(g, block(7.15, 0.8, 0.7, { r: 0.1 }), '#1f232b', 0, 1.85, 11.7);
  add(g, block(7.15, 0.8, 0.7, { r: 0.1 }), '#1f232b', 0, 1.85, -10.2);
  for (const sx of [-2.2, 2.2]) {
    add(g, ball(0.42, { shade: 0 }), glowing('#fff3bf', 1.45), sx, 3.3, 11.7);
    add(g, ball(0.32, { shade: 0 }), glowing('#ff5544', 1.3), sx, 2.9, -10.2);
  }
  for (const sx of [-3.35, 3.35]) for (const wz of [-6.8, 7.8]) {
    add(g, tube(1.55, 0.92, { seg: 20 }), '#1d2026', sx, 1.55, wz, 0, 0, 90);
    add(g, tube(0.82, 0.98, { seg: 14 }), chrome, sx, 1.55, wz, 0, 0, 90);
  }
  return g;
}

export function makeParkBench(parent, x, y, z, yaw = 0) {
  const g = group(parent, x, y, z);
  g.rotation.y = yaw * D;
  const wood = once('bench_wood', () => makePBRMaterial('wood', { color: '#b47442' }));
  for (const a of [-0.36, 0.36]) add(g, block(5.2, 0.24, 0.62, { r: 0.05 }), wood, 0, 1.65, a);
  for (const b of [2.45, 3.2]) add(g, block(5.2, 0.54, 0.2, { r: 0.05 }), wood, 0, b, -0.82, -10);
  for (const sx of [-2.05, 2.05]) {
    add(g, block(0.24, 1.65, 1.55, { r: 0.05 }), '#272b33', sx, 0.82, -0.05);
    add(g, block(0.24, 1.95, 0.24, { r: 0.05 }), '#272b33', sx, 2.4, -0.78, -10);
  }
  return g;
}

export function makeLamppost(parent, x, z, side = 1) {
  const g = group(parent, x, 0, z);
  const iron = once('lamp_iron', () => makePBRMaterial('metal', { color: '#2b303a' }));
  add(g, tube(0.46, 1.2, { top: 0.32, seg: 10 }), iron, 0, 0.6, 0);
  add(g, tube(0.18, 11.4, { top: 0.14, seg: 10 }), iron, 0, 6.8, 0);
  add(g, block(2.6, 0.22, 0.22, { r: 0.05 }), iron, side * 1.15, 12.4, 0);
  add(g, block(1.15, 0.34, 0.72, { r: 0.09 }), iron, side * 2.1, 12.3, 0);
  add(g, ball(0.32, { shade: 0 }), glowing('#fff2c2', 1.35), side * 2.1, 12.05, 0);
  return g;
}

export function makeRichTree(parent, x, z, s = 1, seed = 1) {
  const r = rng(seed);
  const g = group(parent, x, 0, z);
  g.scale.setScalar(s);
  const bark = once('tree_bark', () => makePBRMaterial('wood', { color: '#7a4f31', repeat: [1, 2] }));
  add(g, tube(0.55, 5.4, { top: 0.36, seg: 10 }), bark, 0, 2.65, 0);
  const shades = ['#4ea842', '#5ebf4d', '#3e8f38'];
  const puffs = [
    [0, 7.6, 0, 3.1], [-1.6, 6.4, 0.85, 2.1], [1.65, 6.5, 0.55, 2.2],
    [0.25, 9.6, -0.25, 2.05], [-0.7, 7.1, -1.25, 1.9],
  ];
  puffs.forEach(([px, py, pz, rad], i) => {
    add(g, once('rt_leaf_' + rad, () => shaded(new THREE.IcosahedronGeometry(rad, 2), 0.32)), shades[(i + Math.floor(r() * 2)) % 3], px, py, pz);
  });
  return g;
}

export function makeClothesline(parent, x, y, z, yaw = 0) {
  const g = group(parent, x, y, z);
  g.rotation.y = yaw * D;
  const iron = once('cl_iron', () => makePBRMaterial('metal', { color: '#64748b' }));
  for (const sx of [-4.2, 4.2]) {
    add(g, tube(0.14, 7.0, { seg: 10 }), iron, sx, 3.5, 0);
    add(g, block(0.8, 0.14, 0.14, { r: 0.03 }), iron, sx, 6.85, 0);
  }
  add(g, tube(0.04, 8.4, { seg: 6 }), '#cbd5e1', 0, 6.75, 0, 0, 0, 90);
  const shirts = ['#f43f5e', '#38bdf8', '#fde047', '#a855f7', '#4ade80'];
  shirts.forEach((col, i) => {
    const px = -3.0 + i * 1.5;
    add(g, block(1.15, 1.55, 0.12, { r: 0.05 }), col, px, 5.88, 0, 4, 0, (i % 2 ? 3 : -3));
    add(g, block(1.65, 0.45, 0.1, { r: 0.04 }), col, px, 6.32, 0);
  });
  return g;
}

export function makeMiniSoccerField(parent, x, y, z) {
  const g = group(parent, x, y, z);
  const turfTex = once('soccer_turf', () => paint(512, 384, (c, w, h) => {
    const stripes = 10;
    for (let i = 0; i < stripes; i++) {
      c.fillStyle = i % 2 === 0 ? '#3fa34d' : '#4cb857';
      c.fillRect((w / stripes) * i, 0, w / stripes, h);
    }
    c.strokeStyle = '#ffffff';
    c.lineWidth = 8;
    c.strokeRect(18, 18, w - 36, h - 36);
    c.beginPath(); c.moveTo(w / 2, 18); c.lineTo(w / 2, h - 18); c.stroke();
    c.beginPath(); c.arc(w / 2, h / 2, 54, 0, Math.PI * 2); c.stroke();
  }));
  const turf = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 18),
    new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.88 }),
  );
  turf.rotation.x = -Math.PI / 2;
  turf.position.y = 0.05;
  turf.receiveShadow = true;
  g.add(turf);

  const makeGoal = (gx, ry) => {
    const gg = group(g, gx, 0, 0);
    gg.rotation.y = ry * D;
    add(gg, tube(0.16, 4.4, { seg: 10 }), '#f8fafc', 0, 2.2, -3.2);
    add(gg, tube(0.16, 4.4, { seg: 10 }), '#f8fafc', 0, 2.2, 3.2);
    add(gg, tube(0.16, 6.6, { seg: 10 }), '#f8fafc', 0, 4.4, 0, 90);
    const net = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 4.3, 6.3),
      new THREE.MeshBasicMaterial({ color: '#e2e8f0', wireframe: true, transparent: true, opacity: 0.65 }),
    );
    net.position.set(-0.9, 2.15, 0);
    gg.add(net);
  };
  makeGoal(-10.6, 0);
  makeGoal(10.6, 180);

  const sball = add(g, ball(0.55, { shade: 0.1 }), '#f8fafc', 1.2, 0.58, 1.5);
  return { group: g, ball: sball };
}

export function makeMoneyStack(parent, x, y, z, w = 2.0, h = 1.2, d = 1.2) {
  const mat = once('money_stack_mat', () => new THREE.MeshStandardMaterial({
    map: rupiahTex(),
    roughness: 0.62,
    metalness: 0.04,
  }));
  const m = add(parent, block(w, h, d, { r: 0.08, shade: 0.08 }), mat, x, y + h / 2, z);
  return m;
}

export function makeMoneyWave(scene) {
  const grp = group(scene, 0, 0, 0);
  // Curved tsunami crest wall
  const shape = new THREE.Shape();
  shape.moveTo(-16, 0);
  shape.bezierCurveTo(-12, 16, -2, 26, 12, 25);
  shape.bezierCurveTo(6, 18, 2, 10, 10, 0);
  shape.lineTo(-16, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 36, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2 });
  geo.rotateY(Math.PI / 2);
  geo.translate(-18, 0, 0);
  const tex = rupiahTex().clone();
  tex.needsUpdate = true;
  tex.repeat.set(0.14, 0.14);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.52,
    metalness: 0.06,
  });
  const wall = new THREE.Mesh(geo, mat);
  wall.castShadow = true;
  wall.receiveShadow = true;
  grp.add(wall);

  // Scattered 3D flying bills riding the tsunami crest
  const billMat = once('bill_mat', () => new THREE.MeshStandardMaterial({
    map: rupiahBillSingleTex(),
    side: THREE.DoubleSide,
    roughness: 0.55,
  }));
  const r = rng(707);
  const billGeo = new THREE.PlaneGeometry(1.6, 0.8);
  const bills = new THREE.InstancedMesh(billGeo, billMat, 90);
  const dm = new THREE.Object3D();
  for (let i = 0; i < 90; i++) {
    dm.position.set((r() - 0.5) * 34, 4 + r() * 23, -6 + r() * 18);
    dm.rotation.set(r() * 3.14, r() * 3.14, r() * 3.14);
    dm.scale.setScalar(0.85 + r() * 0.8);
    dm.updateMatrix();
    bills.setMatrixAt(i, dm.matrix);
  }
  bills.instanceMatrix.needsUpdate = true;
  grp.add(bills);
  return grp;
}

export function makeWifiRouter(parent, x, y, z) {
  const g = group(parent, x, y, z);
  const wood = once('wifi_wood', () => makePBRMaterial('wood', { color: '#9c6644' }));
  // Small table (height 2.5)
  add(g, block(2.2, 0.22, 1.6, { r: 0.05 }), wood, 0, 2.4, 0);
  for (const sx of [-0.85, 0.85]) for (const sz of [-0.55, 0.55]) {
    add(g, tube(0.08, 2.4, { seg: 8 }), wood, sx, 1.2, sz);
  }
  // Router box + antennas + glowing LEDs
  add(g, block(1.3, 0.3, 0.85, { r: 0.06 }), '#1e293b', 0, 2.66, 0);
  for (const sx of [-0.45, 0.45]) add(g, tube(0.04, 1.05, { seg: 8 }), '#0f172a', sx, 3.25, -0.25, -14);
  const led1 = add(g, ball(0.06, { shade: 0 }), glowing('#22c55e', 1.6), -0.35, 2.68, 0.43);
  const led2 = add(g, ball(0.06, { shade: 0 }), glowing('#ef4444', 1.6), -0.1, 2.68, 0.43);
  return { group: g, led1, led2 };
}

export function makeBroom() {
  const g = new THREE.Group();
  add(g, tube(0.075, 4.4, { seg: 10 }), '#a47148', 0, -0.5, 0);
  add(g, block(1.4, 0.95, 0.32, { r: 0.08, prof: [[0, 0.38], [1, -0.28]] }), '#eab308', 0, -2.95, 0);
  add(g, block(0.85, 0.22, 0.36, { r: 0.04 }), '#dc2626', 0, -2.42, 0);
  return g;
}

export function makeDishCounter(parent, x, y, z, yaw = 0) {
  const g = group(parent, x, y, z);
  g.rotation.y = yaw * D;
  const steel = once('dish_steel', () => makePBRMaterial('metal', { color: '#cbd5e1', roughness: 0.28, metalness: 0.55 }));
  add(g, block(5.4, 2.55, 2.4, { r: 0.08 }), steel, 0, 1.28, 0);
  add(g, block(5.6, 0.24, 2.6, { r: 0.06 }), '#f8fafc', 0, 2.65, 0);
  // Sink basin + faucet
  add(g, block(2.0, 0.14, 1.5, { r: 0.04 }), '#93c5fd', -0.9, 2.75, 0);
  add(g, tube(0.08, 0.9, { seg: 10 }), steel, -0.9, 3.15, -0.78);
  // Stacked gleaming white plates
  for (let i = 0; i < 6; i++) add(g, tube(0.55, 0.12, { seg: 16 }), '#ffffff', 1.35, 2.84 + i * 0.14, 0.1);
  // Soap bubbles
  for (const [bx, by, bz, br] of [[-1.3, 3.05, 0.2, 0.26], [-0.7, 3.2, -0.1, 0.32], [-0.4, 3.0, 0.35, 0.2]]) {
    add(g, ball(br, { shade: 0 }), glowing('#e0f2fe', 1.25), bx, by, bz);
  }
  return g;
}

export function makePiggyBank() {
  const g = new THREE.Group();
  const pink = plastic('#f9a8d4', { rough: 0.32 });
  add(g, ball(0.68), pink, 0, 0, 0).scale.set(1.0, 0.92, 1.28);
  add(g, tube(0.28, 0.28, { seg: 14 }), '#f472b6', 0, -0.05, 0.88, 90);
  for (const sx of [-0.36, 0.36]) add(g, block(0.28, 0.36, 0.14, { r: 0.06 }), '#f472b6', sx, 0.56, 0.35, 0, 0, sx * -20);
  for (const sx of [-0.34, 0.34]) for (const sz of [-0.42, 0.42]) add(g, tube(0.14, 0.35, { seg: 10 }), '#f472b6', sx, -0.62, sz);
  // Coin slot
  add(g, block(0.45, 0.08, 0.1, { r: 0.02 }), '#1f2937', 0, 0.62, 0);
  return g;
}

export function makeTupperwareTable(parent, x, y, z) {
  const g = group(parent, x, y, z);
  const wood = once('tup_wood', () => makePBRMaterial('wood', { color: '#a47148', repeat: [2, 1] }));
  // Dining table top at y = 2.65
  add(g, block(5.4, 0.32, 3.6, { r: 0.08 }), wood, 0, 2.5, 0);
  for (const sx of [-2.25, 2.25]) for (const sz of [-1.4, 1.4]) {
    add(g, block(0.32, 2.4, 0.32, { r: 0.05 }), wood, sx, 1.2, sz);
  }
  // Iconic pink-purple Tupperware box with snap lid
  const tup = group(g, 0, 2.66, 0.45);
  const boxMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.88 });
  add(tup, block(1.45, 0.72, 1.15, { r: 0.14 }), boxMat, 0, 0.36, 0);
  add(tup, block(1.56, 0.2, 1.26, { r: 0.08 }), '#7e22ce', 0, 0.76, 0);
  return { group: g, tupperware: tup };
}

export function makeMegaphone() {
  const g = new THREE.Group();
  const body = once('mega_w', () => makePBRMaterial('metal', { color: '#f8fafc', roughness: 0.3, metalness: 0.2 }));
  add(g, tube(0.18, 0.55, { top: 0.24, seg: 14 }), '#ef4444', 0, 0, 0, 90);
  add(g, tube(0.22, 0.9, { top: 0.68, seg: 18 }), body, 0, 0, 0.62, 90);
  add(g, tube(0.7, 0.12, { seg: 18 }), '#ef4444', 0, 0, 1.08, 90);
  add(g, block(0.14, 0.62, 0.22, { r: 0.04 }), '#1f232b', 0, -0.36, 0.05, 18);
  return g;
}

export function makeSmartphone(glowColor = '#7dd3fc') {
  const g = new THREE.Group();
  add(g, block(0.46, 0.82, 0.07, { r: 0.06 }), '#1f242e', 0, 0, 0);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.7), glowing(glowColor, 1.35));
  scr.position.z = 0.04;
  g.add(scr);
  return g;
}
