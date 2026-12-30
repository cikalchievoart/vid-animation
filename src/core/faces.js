// Faces drawn in ink on a curved patch at the front of the head.
import { D, TAU } from './math.js';
import { once, paint } from './geometry.js';

export const INK = '#221b1d';

export const FACES = {   // eyes, brow tilt (+ is angry), brow lift, mouth, look [x, y]
  smile: { eyes: 'dot', brow: 0, lift: 0, mouth: 'smile' },
  happy: { eyes: 'happy', brow: -6, lift: 10, mouth: 'laugh' },
  grin: { eyes: 'dot', brow: -8, lift: 10, mouth: 'grin' },
  focus: { eyes: 'dot', brow: 20, lift: -14, mouth: 'line' },
  go: { eyes: 'dot', brow: 18, lift: -8, mouth: 'yell' },
  yell: { eyes: 'dot', brow: -16, lift: 14, mouth: 'yell' },
  yell2: { eyes: 'dot', brow: -20, lift: 22, mouth: 'YELL' },
  shock: { eyes: 'wide', brow: -14, lift: 24, mouth: 'o' },
  scared: { eyes: 'wide', brow: -24, lift: 22, mouth: 'YELL' },
  wince: { eyes: 'shut', brow: 16, lift: 0, mouth: 'teeth' },
  worry: { eyes: 'dot', brow: -20, lift: 10, mouth: 'wavy' },
  sideeye: { eyes: 'dot', brow: -14, lift: 14, mouth: 'side', look: [-30, 10] },
  awkward: { eyes: 'dot', brow: -18, lift: 20, mouth: 'teeth', look: [-30, 12] },
  blink: { eyes: 'closed', brow: 0, lift: 0, mouth: 'smile' },
  dizzy: { eyes: 'x', brow: -8, lift: 18, mouth: 'tongue' },
};

export function faceTexture(name, o = {}) {
  return once('f' + name + JSON.stringify(o), () => paint(640, 360, (g) => {
    const f = FACES[name], L = f.look || [0, 0], brow = o.brow || '#4a2f22';
    g.lineCap = g.lineJoin = 'round'; g.translate(320, 176); g.scale(1.1, 1.1); g.translate(-320, -176);
    const line = (pts, w, c = INK) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? (p.length > 2 ? g.quadraticCurveTo(...p) : g.lineTo(...p)) : g.moveTo(...p)); g.stroke(); };
    const oval = (x, y, rx, ry, c, sw) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (sw) { g.strokeStyle = INK; g.lineWidth = sw; g.stroke(); } };
    if (o.freckles) for (const [x, y] of [[-170, 48], [-145, 58], [-122, 46], [170, 48], [145, 58], [122, 46]]) oval(320 + x, 150 + y, 5, 5, 'rgba(160,82,40,.6)');
    if (o.blush) for (const s of [-1, 1]) oval(320 + s * 178, 206, 40, 24, 'rgba(255,90,90,.28)');
    for (const s of [-1, 1]) {
      const x = 320 + s * 104 + L[0], y = 148 + L[1];
      if (f.eyes === 'dot') { oval(x, y, 27, 42, INK); oval(x + 9, y - 16, 9, 13, '#fff'); oval(x - 8, y + 18, 5, 6, 'rgba(255,255,255,.6)'); }
      if (f.eyes === 'wide') { oval(x, y, 47, 55, '#fff', 9); oval(x + 2, y + 4, 17, 21, INK); oval(x + 8, y - 4, 6, 8, '#fff'); }
      if (f.eyes === 'happy') line([[x - 34, y + 18], [x, y - 42, x + 34, y + 18]], 14);
      if (f.eyes === 'closed') line([[x - 32, y], [x, y + 18, x + 32, y]], 12);
      if (f.eyes === 'shut') line([[x + s * 30, y - 28], [x - s * 26, y], [x + s * 30, y + 28]], 14);
      if (f.eyes === 'x') { line([[x - 28, y - 30], [x + 28, y + 30]], 15); line([[x + 28, y - 30], [x - 28, y + 30]], 15); }
      const by = 78 - f.lift, a = Math.tan(f.brow * D) * 38;                              // brows
      line([[x - 40, by + s * a], [x, by - 10, x + 40, by - s * a]], 15, brow);
    }
    const mx = 320 + L[0] * .5, my = 258;
    const hole = (w, h, y) => {                                                              // an open shouting mouth
      const m = new Path2D(); m.moveTo(mx - w, y - h * .55); m.quadraticCurveTo(mx, y - h * .95, mx + w, y - h * .55); m.bezierCurveTo(mx + w * 1.1, y + h * .6, mx + w * .55, y + h, mx, y + h); m.bezierCurveTo(mx - w * .55, y + h, mx - w * 1.1, y + h * .6, mx - w, y - h * .55); m.closePath();
      g.save(); g.fillStyle = '#8c1522'; g.fill(m); g.clip(m);
      g.fillStyle = '#ff6b74'; g.beginPath(); g.ellipse(mx, y + h * .95, w * .7, h * .62, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.fillRect(mx - w, y - h, w * 2, h * .56); g.restore();
      g.strokeStyle = INK; g.lineWidth = 10; g.stroke(m);
    };
    if (f.mouth === 'smile') line([[mx - 54, my - 12], [mx, my + 34, mx + 54, my - 12]], 12);
    if (f.mouth === 'side') line([[mx - 50, my + 6], [mx - 10, my + 18, mx + 40, my - 8]], 12);
    if (f.mouth === 'line') line([[mx - 34, my + 4], [mx + 34, my + 4]], 12);
    if (f.mouth === 'wavy') line([[mx - 60, my + 8], [mx - 40, my - 20, mx - 20, my + 6], [mx, my + 30, mx + 20, my + 6], [mx + 40, my - 18, mx + 60, my + 8]], 12);
    if (f.mouth === 'o') { oval(mx, my + 6, 30, 42, '#8c1522', 10); }
    if (f.mouth === 'laugh') hole(84, 62, my - 2);
    if (f.mouth === 'yell') hole(66, 60, my - 2);
    if (f.mouth === 'YELL') hole(82, 84, my - 4);
    if (f.mouth === 'grin' || f.mouth === 'teeth') {
      const h = f.mouth === 'grin' ? 46 : 32;
      g.beginPath(); g.roundRect(mx - 78, my - 22, 156, h, f.mouth === 'grin' ? [10, 10, 40, 40] : 15); g.fillStyle = '#fff'; g.fill(); g.save(); g.clip();
      for (let i = -2; i <= 2; i++) line([[mx + i * 30, my - 30], [mx + i * 30, my + 40]], 4, 'rgba(34,27,29,.35)'); g.restore();
      g.beginPath(); g.roundRect(mx - 78, my - 22, 156, h, f.mouth === 'grin' ? [10, 10, 40, 40] : 15); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    }
    if (f.mouth === 'tongue') { g.beginPath(); g.roundRect(mx + 2, my - 2, 46, 56, [4, 4, 23, 23]); g.fillStyle = '#ff6b74'; g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.stroke(); line([[mx - 60, my - 4], [mx - 20, my + 14, mx + 60, my - 4]], 12); }
    if (o.plaster) { g.save(); g.translate(478, 222); g.rotate(-.5); g.beginPath(); g.roundRect(-40, -15, 80, 30, 14); g.fillStyle = '#f6b98a'; g.fill(); g.strokeStyle = 'rgba(120,60,30,.55)'; g.lineWidth = 4; g.stroke(); g.fillStyle = 'rgba(150,80,40,.35)'; g.fillRect(-14, -15, 28, 30); g.restore(); }
  }));
}
