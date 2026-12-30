// Core math, easing, deterministic PRNG, keyframe tracks, and canvas constants.
export const W = 1080;
export const H = 1920;
export const D = Math.PI / 180;
export const TAU = Math.PI * 2;

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (x) => 1 - (1 - clamp(x)) ** 3;
export const easeIn = (x) => clamp(x) ** 2.4;
export const back = (x) => { x = clamp(x) - 1; return 1 + 2.9 * x ** 3 + 1.9 * x ** 2; };                    // overshoots, then settles
export const wobble = (a, f = 22, d = 6) => a > 0 ? Math.exp(-d * a) * Math.sin(f * a) : 0;                  // damped spring after an impact at a = 0
export const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// a smooth curve through [time, value] keys; a value is a number or an array of numbers
export function track(t, keys) {
  const n = keys.length, arr = Array.isArray(keys[0][1]);
  const V = (i) => arr ? keys[i][1] : [keys[i][1]];
  let out;
  if (t <= keys[0][0]) out = V(0); else if (t >= keys[n - 1][0]) out = V(n - 1);
  else {
    let i = 0; while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], s = (t - keys[i][0]) / h, s2 = s * s, s3 = s2 * s;
    const slope = (j, c) => j <= 0 || j >= n - 1 ? 0 : (V(j + 1)[c] - V(j - 1)[c]) / (keys[j + 1][0] - keys[j - 1][0]);
    out = V(i).map((a, c) => (2 * s3 - 3 * s2 + 1) * a + (s3 - 2 * s2 + s) * h * slope(i, c) + (3 * s2 - 2 * s3) * V(i + 1)[c] + (s3 - s2) * h * slope(i + 1, c));
  }
  return arr ? out : out[0];
}

export function deepMerge(base, over) {
  if (!over || typeof over !== 'object' || Array.isArray(over)) return over === undefined ? base : over;
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const k of Object.keys(over)) {
    const bv = base ? base[k] : undefined;
    const ov = over[k];
    if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      out[k] = deepMerge(bv, ov);
    } else {
      out[k] = ov;
    }
  }
  return out;
}
