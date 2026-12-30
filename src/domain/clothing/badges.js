// Extruded shirt badges and striped shirt texture helpers.
import * as THREE from 'three';
import { TAU } from '../../core/math.js';
import { once, shaded, paint } from '../../core/geometry.js';

export const BADGE = {
  bolt: [[.12, .5], [-.3, -.06], [-.04, -.06], [-.14, -.5], [.3, .1], [.04, .1]],
  star: [...Array(10)].map((_, i) => { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? .19 : .44; return [Math.cos(a) * r, Math.sin(a) * r]; }),
  heart: [...Array(26)].map((_, i) => { const a = i / 26 * TAU; return [.026 * 16 * Math.sin(a) ** 3, .026 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; }),
};

export const badge = (name) => once('badge' + name, () => shaded(new THREE.ExtrudeGeometry(new THREE.Shape(BADGE[name].map((p) => new THREE.Vector2(...p))), { depth: .04, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), .1));

export const stripes = (a, b, n = 5) => once('stripes' + a + b + n, () => paint(16, 256, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let i = 0; i < n; i++) g.fillRect(0, (i + .3) * h / n, w, h / n * .42); }));
