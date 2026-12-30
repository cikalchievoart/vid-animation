// Sneaker upper, sole, and optional side/heel/tongue accent strips.
import { block, plastic, add } from '../../core/geometry.js';

export function addSneaker(knee, x, s) {
  add(knee, block(1.02, 0.36, 1.12, { r: 0.12 }), s.shoes || '#f3f4f6', 0, -0.83, 0.05);
  add(knee, block(1.06, 0.13, 1.17, { r: 0.06 }), s.sole || '#ffffff', 0, -0.95, 0.05);
  if (s.shoeAccent) {
    const acc = plastic(s.shoeAccent, { rough: 0.48 });
    // Outer & inner sneaker stripes
    add(knee, block(0.036, 0.084, 0.56, { r: 0.014 }), acc, x * 0.51, -0.81, 0.03, 10, 0, 0);
    add(knee, block(0.028, 0.072, 0.44, { r: 0.012 }), acc, -x * 0.51, -0.81, 0.03, 10, 0, 0);
    // Heel tab
    add(knee, block(0.48, 0.16, 0.06, { r: 0.022 }), acc, 0, -0.76, -0.51);
    // Tongue accent at front ankle
    add(knee, block(0.42, 0.09, 0.16, { r: 0.025 }), acc, 0, -0.665, 0.34, -14, 0, 0);
  }
}
