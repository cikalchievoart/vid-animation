// Retro circular lightning-bolt chest graphic preset.
import { TAU } from '../../../core/math.js';

export function drawRetroBolt(g, cfg = {}) {
  const primary = cfg.primary || '#2563eb';
  const secondary = cfg.secondary || '#60a5fa';
  const accent = cfg.accent || '#facc15';
  const ink = cfg.ink || '#1e293b';

  const cx = 256, cy = 276, R = 186;

  // Main circular retro badge fill + clipped lower accent arc
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = primary;
  g.fill();
  g.clip();
  g.fillStyle = secondary;
  g.beginPath();
  g.ellipse(cx + 24, cy + 168, 220, 128, -0.18, 0, TAU);
  g.fill();
  g.restore();

  // Outer dark-navy ring + crisp white inner ring
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.strokeStyle = ink;
  g.lineWidth = 18;
  g.stroke();

  g.beginPath();
  g.arc(cx, cy, 158, 0, TAU);
  g.strokeStyle = '#f7f8fa';
  g.lineWidth = 8;
  g.stroke();

  // Bold 4-point sparkle helper
  const drawSparkle = (x, y, s, fill, stroke, sw = 0) => {
    g.beginPath();
    g.moveTo(x, y - s);
    g.quadraticCurveTo(x + s * 0.16, y - s * 0.16, x + s, y);
    g.quadraticCurveTo(x + s * 0.16, y + s * 0.16, x, y + s);
    g.quadraticCurveTo(x - s * 0.16, y + s * 0.16, x - s, y);
    g.quadraticCurveTo(x - s * 0.16, y - s * 0.16, x, y - s);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    if (sw > 0) {
      g.strokeStyle = stroke;
      g.lineWidth = sw;
      g.stroke();
    }
  };

  // Top-left white sparkle inside ring
  drawSparkle(cx - 92, cy - 80, 26, '#ffffff');

  // Bold golden-yellow lightning bolt centered inside circle
  const bolt = [
    [cx + 18, cy - 122],
    [cx - 72, cy + 8],
    [cx - 6, cy + 8],
    [cx - 28, cy + 124],
    [cx + 76, cy - 16],
    [cx + 10, cy - 16],
  ];
  g.beginPath();
  bolt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = accent;
  g.fill();
  g.strokeStyle = ink;
  g.lineWidth = 14;
  g.stroke();

  // Bottom-right accent sparkle overlapping outside ring
  drawSparkle(cx + 150, cy + 132, 34, accent, ink, 10);

  // Two minimal retro-casual rounded accent bars below badge (no text)
  g.fillStyle = ink;
  g.beginPath();
  g.roundRect(cx - 110, 512, 220, 24, 12);
  g.fill();

  g.fillStyle = primary;
  g.beginPath();
  g.roundRect(cx - 88, 558, 110, 18, 9);
  g.fill();

  g.fillStyle = accent;
  g.beginPath();
  g.roundRect(cx + 40, 558, 48, 18, 9);
  g.fill();
}
