// SVG overlay captions and 3D-to-screen projection with vertical safe-zone constants.
import * as THREE from 'three';
import { W, H, lerp, wobble } from './math.js';

export const SAFE_ZONE = { top: 220, bottom: 1500, side: 100 };

// caption(text, { t0, t1, x, y, size, color }) returns draw(t). t1 = Infinity holds to the end
export function caption(text, { t0, t1 = Infinity, x = 540, y = 1130, size = 100, tilt = 0, hit = 1.35, color = '#ffffff' }) {
  const svg = document.getElementById('words');
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'text'), sh = el.cloneNode();
  for (const e of [sh, el]) { e.textContent = text; e.style.fontSize = size + 'px'; e.style.strokeWidth = size * .19 + 'px'; e.style.letterSpacing = '.025em'; svg.append(e); }
  el.style.fill = color;
  sh.style.fill = sh.style.stroke = 'rgba(20,14,18,.35)';
  return (t, dx = 0, dy = 0) => {
    const a = t - t0, on = a >= 0 && t < t1, s = a < .07 ? lerp(hit, .93, a / .07) : 1 + .07 * wobble(a - .07, 30, 9) + .012 * Math.sin(t * 5);
    for (const [e, o] of [[sh, size * .075], [el, 0]]) {
      e.style.display = on ? '' : 'none';
      e.setAttribute('transform', `translate(${(x + dx).toFixed(1)} ${(y + dy + o).toFixed(1)}) rotate(${(tilt + 1.2 * wobble(a, 26, 7)).toFixed(2)}) scale(${s.toFixed(3)}) translate(0 ${(size * .35).toFixed(1)})`);
    }
  };
}

// where a point of the 3D world is on the picture, in px
export const onScreen = (camera, x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; };
