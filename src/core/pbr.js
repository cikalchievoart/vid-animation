// Procedural paired PBR CanvasTexture generators (albedo sRGB, linear roughnessMap, linear bumpMap).
import * as THREE from 'three';
import { rng } from './math.js';
import { once } from './geometry.js';

function makeCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext('2d')];
}

function finalizeTex(cv, repeat, isColor) {
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeTriplet(w, h, drawFn, repeat = [1, 1]) {
  const [cA, gA] = makeCanvas(w, h);
  const [cR, gR] = makeCanvas(w, h);
  const [cB, gB] = makeCanvas(w, h);
  drawFn(gA, gR, gB, w, h);
  return {
    map: finalizeTex(cA, repeat, true),
    roughnessMap: finalizeTex(cR, repeat, false),
    bumpMap: finalizeTex(cB, repeat, false),
  };
}

function shadeHex(hex, amt) {
  const c = new THREE.Color(hex);
  const f = 1 + amt;
  c.r = Math.min(1, Math.max(0, c.r * f));
  c.g = Math.min(1, Math.max(0, c.g * f));
  c.b = Math.min(1, Math.max(0, c.b * f));
  return '#' + c.getHexString();
}

function drawNoise(g, w, h, seed, alpha, count, rMin, rMax, light = true) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const y = r() * h;
    const sz = rMin + r() * (rMax - rMin);
    const v = light ? (r() > 0.5 ? 255 : 0) : Math.floor(r() * 255);
    g.fillStyle = light ? `rgba(${v},${v},${v},${alpha * (0.4 + 0.6 * r())})` : `rgba(${v},${v},${v},${alpha})`;
    g.fillRect(x, y, sz, sz);
  }
}

export function pbrAsphalt(repeat = [2, 18]) {
  return once('pbr_asphalt_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      gA.fillStyle = '#3d414b'; gA.fillRect(0, 0, w, h);
      gR.fillStyle = '#d4d4d4'; gR.fillRect(0, 0, w, h);
      gB.fillStyle = '#808080'; gB.fillRect(0, 0, w, h);
      const r = rng(101);
      for (let i = 0; i < 4200; i++) {
        const x = r() * w, y = r() * h, s = 1 + r() * 2.6;
        const bright = r() > 0.45 ? 1 : -1;
        gA.fillStyle = bright > 0 ? `rgba(190,196,210,${0.05 + r() * 0.08})` : `rgba(18,20,26,${0.12 + r() * 0.14})`;
        gA.fillRect(x, y, s, s);
        const rv = bright > 0 ? 175 + Math.floor(r() * 45) : 215 + Math.floor(r() * 35);
        gR.fillStyle = `rgb(${rv},${rv},${rv})`; gR.fillRect(x, y, s, s);
        const bv = bright > 0 ? 145 + Math.floor(r() * 65) : 65 + Math.floor(r() * 55);
        gB.fillStyle = `rgb(${bv},${bv},${bv})`; gB.fillRect(x, y, s, s);
      }
      // subtle tire wear tracks
      for (const tx of [w * 0.28, w * 0.72]) {
        const gr = gR.createLinearGradient(tx - 26, 0, tx + 26, 0);
        gr.addColorStop(0, 'rgba(130,130,130,0)');
        gr.addColorStop(0.5, 'rgba(115,115,115,0.45)');
        gr.addColorStop(1, 'rgba(130,130,130,0)');
        gR.fillStyle = gr; gR.fillRect(tx - 26, 0, 52, h);
        const ga = gA.createLinearGradient(tx - 24, 0, tx + 24, 0);
        ga.addColorStop(0, 'rgba(20,22,28,0)');
        ga.addColorStop(0.5, 'rgba(20,22,28,0.16)');
        ga.addColorStop(1, 'rgba(20,22,28,0)');
        gA.fillStyle = ga; gA.fillRect(tx - 24, 0, 48, h);
      }
      // fine tar micro-crack
      gA.strokeStyle = 'rgba(20,22,26,0.45)'; gA.lineWidth = 1.5;
      gB.strokeStyle = '#303030'; gB.lineWidth = 2;
      for (const g of [gA, gB]) {
        g.beginPath(); g.moveTo(42, 0); g.lineTo(66, 80); g.lineTo(54, 170); g.lineTo(76, 256); g.stroke();
      }
    }, repeat)
  );
}

export function pbrSidewalk(repeat = [1, 24]) {
  return once('pbr_sidewalk_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      gA.fillStyle = '#dad6ce'; gA.fillRect(0, 0, w, h);
      gR.fillStyle = '#c8c8c8'; gR.fillRect(0, 0, w, h);
      gB.fillStyle = '#909090'; gB.fillRect(0, 0, w, h);
      drawNoise(gA, w, h, 202, 0.08, 1800, 1, 3, true);
      drawNoise(gR, w, h, 203, 0.14, 900, 2, 5, false);
      drawNoise(gB, w, h, 204, 0.16, 1200, 1, 3, false);
      // expansion joints
      for (const y of [0, 128]) {
        gA.fillStyle = '#9e9a92'; gA.fillRect(0, y, w, 5);
        gA.fillStyle = 'rgba(255,255,255,0.35)'; gA.fillRect(0, y + 5, w, 2);
        gR.fillStyle = '#f0f0f0'; gR.fillRect(0, y, w, 5);
        gB.fillStyle = '#262626'; gB.fillRect(0, y, w, 5);
      }
      gA.fillStyle = 'rgba(130,126,118,0.45)'; gA.fillRect(126, 0, 3, h);
      gB.fillStyle = '#484848'; gB.fillRect(126, 0, 3, h);
    }, repeat)
  );
}

export function pbrBrick(color = '#b85a43', repeat = [2, 2]) {
  return once('pbr_brick_' + color + '_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      gA.fillStyle = '#d3cdc2'; gA.fillRect(0, 0, w, h);
      gR.fillStyle = '#e8e8e8'; gR.fillRect(0, 0, w, h);
      gB.fillStyle = '#383838'; gB.fillRect(0, 0, w, h);
      const r = rng(303), rows = 8, cols = 4;
      const bw = w / cols, bh = h / rows;
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (bw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * bw + off + 3, y = row * bh + 3;
          const bw2 = bw - 6, bh2 = bh - 6;
          gA.fillStyle = shadeHex(color, (r() - 0.5) * 0.24);
          gA.fillRect(x, y, bw2, bh2);
          const rv = 175 + Math.floor(r() * 55);
          gR.fillStyle = `rgb(${rv},${rv},${rv})`; gR.fillRect(x, y, bw2, bh2);
          const bv = 175 + Math.floor(r() * 55);
          gB.fillStyle = `rgb(${bv},${bv},${bv})`; gB.fillRect(x, y, bw2, bh2);
        }
      }
      drawNoise(gA, w, h, 309, 0.06, 900, 1, 3, true);
    }, repeat)
  );
}

export function pbrClapboard(color = '#f4c95d', repeat = [1, 2]) {
  return once('pbr_clap_' + color + '_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      const r = rng(404), slats = 8, sh = h / slats;
      for (let i = 0; i < slats; i++) {
        const y = i * sh;
        const grad = gA.createLinearGradient(0, y, 0, y + sh);
        grad.addColorStop(0, shadeHex(color, 0.08 + (r() - 0.5) * 0.04));
        grad.addColorStop(0.84, shadeHex(color, -0.04));
        grad.addColorStop(1, shadeHex(color, -0.26));
        gA.fillStyle = grad; gA.fillRect(0, y, w, sh);
        const gb = gB.createLinearGradient(0, y, 0, y + sh);
        gb.addColorStop(0, '#c8c8c8'); gb.addColorStop(0.82, '#ffffff'); gb.addColorStop(0.92, '#3a3a3a'); gb.addColorStop(1, '#282828');
        gB.fillStyle = gb; gB.fillRect(0, y, w, sh);
        gR.fillStyle = i % 2 ? '#b8b8b8' : '#c6c6c6'; gR.fillRect(0, y, w, sh);
      }
      drawNoise(gA, w, h, 405, 0.035, 500, 2, 6, true);
    }, repeat)
  );
}

export function pbrRoofTiles(color = '#8c3b3b', repeat = [3, 3]) {
  return once('pbr_roof_' + color + '_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      const r = rng(505), rows = 6, cols = 6;
      const tw = w / cols, th = h / rows;
      gA.fillStyle = shadeHex(color, -0.35); gA.fillRect(0, 0, w, h);
      gR.fillStyle = '#cfcfcf'; gR.fillRect(0, 0, w, h);
      gB.fillStyle = '#242424'; gB.fillRect(0, 0, w, h);
      for (let row = 0; row < rows; row++) {
        const off = (row % 2) * (tw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * tw + off, y = row * th;
          const ga = gA.createLinearGradient(x, y, x + tw, y);
          const tone = (r() - 0.5) * 0.16;
          ga.addColorStop(0, shadeHex(color, tone - 0.2));
          ga.addColorStop(0.45, shadeHex(color, tone + 0.16));
          ga.addColorStop(1, shadeHex(color, tone - 0.22));
          gA.fillStyle = ga; gA.fillRect(x + 1, y + 1, tw - 2, th - 3);
          gA.fillStyle = 'rgba(0,0,0,0.28)'; gA.fillRect(x, y + th - 4, tw, 4);
          const gb = gB.createLinearGradient(x, y, x + tw, y);
          gb.addColorStop(0, '#444'); gb.addColorStop(0.5, '#f4f4f4'); gb.addColorStop(1, '#444');
          gB.fillStyle = gb; gB.fillRect(x + 1, y + 1, tw - 2, th - 4);
          const rv = 140 + Math.floor(r() * 55);
          gR.fillStyle = `rgb(${rv},${rv},${rv})`; gR.fillRect(x + 1, y + 1, tw - 2, th - 3);
        }
      }
    }, repeat)
  );
}

export function pbrWoodPlanks(color = '#c99362', repeat = [2, 3]) {
  return once('pbr_wood_' + color + '_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      const r = rng(606), planks = 8, pw = w / planks;
      for (let i = 0; i < planks; i++) {
        const x = i * pw;
        gA.fillStyle = shadeHex(color, (r() - 0.5) * 0.18);
        gA.fillRect(x, 0, pw, h);
        // subtle grain streaks
        for (let k = 0; k < 14; k++) {
          const gx = x + r() * pw;
          gA.fillStyle = r() > 0.5 ? 'rgba(255,235,205,0.08)' : 'rgba(68,36,16,0.12)';
          gA.fillRect(gx, 0, 1 + r() * 2, h);
          gB.fillStyle = 'rgba(180,180,180,0.22)'; gB.fillRect(gx, 0, 1.5, h);
        }
        gA.fillStyle = 'rgba(60,32,14,0.45)'; gA.fillRect(x, 0, 2, h);
        const jy = Math.floor(r() * h);
        gA.fillRect(x, jy, pw, 2);
        gB.fillStyle = '#303030'; gB.fillRect(x, 0, 2, h); gB.fillRect(x, jy, pw, 2);
        const rv = 115 + Math.floor(r() * 55);
        gR.fillStyle = `rgb(${rv},${rv},${rv})`; gR.fillRect(x + 2, 0, pw - 2, h);
      }
    }, repeat)
  );
}

export function pbrMetal(color = '#cbd5e1', repeat = [1, 1]) {
  return once('pbr_metal_' + color + '_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      gA.fillStyle = color; gA.fillRect(0, 0, w, h);
      gR.fillStyle = '#5c5c5c'; gR.fillRect(0, 0, w, h);
      gB.fillStyle = '#808080'; gB.fillRect(0, 0, w, h);
      const r = rng(707);
      for (let i = 0; i < 420; i++) {
        const y = r() * h;
        gA.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
        gA.fillRect(0, y, w, 1 + r() * 1.5);
        const rv = 70 + Math.floor(r() * 55);
        gR.fillStyle = `rgba(${rv},${rv},${rv},0.28)`; gR.fillRect(0, y, w, 1.5);
        const bv = 100 + Math.floor(r() * 60);
        gB.fillStyle = `rgba(${bv},${bv},${bv},0.22)`; gB.fillRect(0, y, w, 1.2);
      }
    }, repeat)
  );
}

export function pbrGrass(repeat = [14, 18]) {
  return once('pbr_grass_' + repeat.join(','), () =>
    makeTriplet(256, 256, (gA, gR, gB, w, h) => {
      gA.fillStyle = '#5cb84d'; gA.fillRect(0, 0, w, h);
      gR.fillStyle = '#dcdcdc'; gR.fillRect(0, 0, w, h);
      gB.fillStyle = '#787878'; gB.fillRect(0, 0, w, h);
      const r = rng(808);
      for (let i = 0; i < 2400; i++) {
        const x = r() * w, y = r() * h, bh = 3 + r() * 6;
        gA.fillStyle = r() > 0.45 ? 'rgba(130,214,88,0.34)' : 'rgba(48,120,38,0.32)';
        gA.fillRect(x, y, 1.6 + r(), bh);
        const bv = 110 + Math.floor(r() * 110);
        gB.fillStyle = `rgb(${bv},${bv},${bv})`; gB.fillRect(x, y, 2, bh);
      }
    }, repeat)
  );
}

const BUILDERS = {
  asphalt: (o) => pbrAsphalt(o.repeat),
  sidewalk: (o) => pbrSidewalk(o.repeat),
  brick: (o) => pbrBrick(o.color, o.repeat),
  clapboard: (o) => pbrClapboard(o.color, o.repeat),
  roof: (o) => pbrRoofTiles(o.color, o.repeat),
  wood: (o) => pbrWoodPlanks(o.color, o.repeat),
  metal: (o) => pbrMetal(o.color, o.repeat),
  grass: (o) => pbrGrass(o.repeat),
};

const DEFAULTS = {
  asphalt: { roughness: 0.9, metalness: 0.02, bumpScale: 0.055 },
  sidewalk: { roughness: 0.86, metalness: 0, bumpScale: 0.045 },
  brick: { roughness: 0.82, metalness: 0, bumpScale: 0.07 },
  clapboard: { roughness: 0.68, metalness: 0, bumpScale: 0.05 },
  roof: { roughness: 0.62, metalness: 0.04, bumpScale: 0.085 },
  wood: { roughness: 0.64, metalness: 0, bumpScale: 0.045 },
  metal: { roughness: 0.34, metalness: 0.72, bumpScale: 0.02 },
  grass: { roughness: 0.92, metalness: 0, bumpScale: 0.06 },
};

export function makePBRMaterial(kind, opts = {}) {
  const fn = BUILDERS[kind];
  if (!fn) throw new Error('Unknown PBR material kind: ' + kind);
  const d = DEFAULTS[kind];
  const set = fn(opts);
  return new THREE.MeshStandardMaterial({
    map: set.map,
    roughnessMap: set.roughnessMap,
    bumpMap: set.bumpMap,
    roughness: opts.roughness ?? d.roughness,
    metalness: opts.metalness ?? d.metalness,
    bumpScale: opts.bumpScale ?? d.bumpScale,
    vertexColors: opts.vertexColors ?? false,
    color: opts.tint ?? '#ffffff',
  });
}
