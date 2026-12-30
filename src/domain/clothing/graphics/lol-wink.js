// Bold vector "LOL" + glossy 3D Apple iOS-style winking face with tongue (U+1F61C) chest graphic.
import { TAU } from '../../../core/math.js';

export function drawLolWink(g, cfg = {}) {
  const color = cfg.color || '#18181b';

  // 1) Crisp bold vector "LOL" (font-independent rounded display paths)
  const drawLOL = (ox, oy, fillCol) => {
    g.save();
    g.translate(ox, oy);
    g.strokeStyle = fillCol;
    g.lineWidth = 36;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // Left L (outer x: 58..162, y: 76..226)
    g.beginPath();
    g.moveTo(76, 94);
    g.lineTo(76, 208);
    g.lineTo(144, 208);
    g.stroke();

    // Center O (outer x: 190..322, y: 76..226)
    g.beginPath();
    g.ellipse(256, 151, 48, 57, 0, 0, TAU);
    g.stroke();

    // Right L (outer x: 350..454, y: 76..226)
    g.beginPath();
    g.moveTo(368, 94);
    g.lineTo(368, 208);
    g.lineTo(436, 208);
    g.stroke();
    g.restore();
  };

  // Subtle soft shadow then crisp foreground ink
  drawLOL(0, 6, 'rgba(15,23,42,0.16)');
  drawLOL(0, 0, color);

  // 2) Authentic glossy 3D Apple iOS-style 😜 (Winking Face with Tongue, U+1F61C)
  const cx = 256, cy = 462, R = 174;

  // Soft drop shadow beneath emoji sphere
  g.save();
  g.fillStyle = 'rgba(120,72,0,0.16)';
  g.beginPath();
  g.arc(cx, cy + 9, R, 0, TAU);
  g.fill();
  g.restore();

  // Main glossy 3D yellow sphere
  const faceGrad = g.createRadialGradient(cx - 18, cy - 52, 22, cx, cy, R * 1.12);
  faceGrad.addColorStop(0.00, '#FFF48A');
  faceGrad.addColorStop(0.42, '#FFD629');
  faceGrad.addColorStop(0.80, '#F7A500');
  faceGrad.addColorStop(0.95, '#DE8000');
  faceGrad.addColorStop(1.00, '#C56700');

  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = faceGrad;
  g.fill();
  g.clip();

  // Subtle top glossy specular oval
  const specGrad = g.createRadialGradient(cx - 10, cy - 116, 10, cx - 10, cy - 104, 122);
  specGrad.addColorStop(0.0, 'rgba(255,255,255,0.50)');
  specGrad.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  specGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  g.fillStyle = specGrad;
  g.beginPath();
  g.ellipse(cx - 8, cy - 104, 118, 66, -0.06, 0, TAU);
  g.fill();

  // Soft warm bottom bounce glow
  const bounceGrad = g.createRadialGradient(cx, cy + 162, 12, cx, cy + 148, 128);
  bounceGrad.addColorStop(0.0, 'rgba(255,220,90,0.34)');
  bounceGrad.addColorStop(1.0, 'rgba(255,220,90,0)');
  g.fillStyle = bounceGrad;
  g.beginPath();
  g.ellipse(cx, cy + 150, 126, 48, 0, 0, TAU);
  g.fill();

  // Subtle warm iOS rosy cheeks
  for (const s of [-1, 1]) {
    const chk = g.createRadialGradient(cx + s * 108, cy + 32, 4, cx + s * 108, cy + 32, 44);
    chk.addColorStop(0.0, 'rgba(255,105,55,0.22)');
    chk.addColorStop(1.0, 'rgba(255,105,55,0)');
    g.fillStyle = chk;
    g.beginPath();
    g.ellipse(cx + s * 108, cy + 32, 46, 32, 0, 0, TAU);
    g.fill();
  }
  g.restore();

  // Subtle warm amber outer rim stroke
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.strokeStyle = 'rgba(180,95,0,0.42)';
  g.lineWidth = 4;
  g.stroke();

  // Eyebrows (warm Apple dark brown, tapered playful arches)
  g.save();
  g.strokeStyle = '#68380E';
  g.lineCap = 'round';
  // Viewer's LEFT brow (above wink): slightly lower, cheeky tilt inward
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(cx - 118, cy - 82);
  g.quadraticCurveTo(cx - 82, cy - 102, cx - 44, cy - 90);
  g.stroke();
  // Viewer's RIGHT brow (above big open eye): raised higher
  g.beginPath();
  g.moveTo(cx + 38, cy - 106);
  g.quadraticCurveTo(cx + 76, cy - 126, cx + 114, cy - 100);
  g.stroke();
  g.restore();

  // Viewer's LEFT eye: closed wink chevron (>) pointing inward
  g.save();
  // Subtle 3D highlight crease beneath the wink
  g.strokeStyle = 'rgba(255,245,165,0.58)';
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(cx - 110, cy - 52);
  g.quadraticCurveTo(cx - 72, cy - 35, cx - 46, cy - 22);
  g.quadraticCurveTo(cx - 76, cy - 10, cx - 108, cy + 12);
  g.stroke();

  // Bold dark-brown winking eye
  g.strokeStyle = '#4E2608';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(cx - 110, cy - 58);
  g.quadraticCurveTo(cx - 76, cy - 42, cx - 48, cy - 26);
  g.quadraticCurveTo(cx - 78, cy - 12, cx - 108, cy + 4);
  g.stroke();
  g.restore();

  // Viewer's RIGHT eye: big playful open white sclera + dark-brown glossy pupil + catchlight
  const ex = cx + 70, ey = cy - 32, er = 46;
  g.save();
  g.beginPath();
  g.arc(ex, ey, er, 0, TAU);
  g.fillStyle = '#FFFFFF';
  g.fill();
  g.clip();
  // Subtle top eyelid recessed shadow inside sclera
  const eyeShade = g.createLinearGradient(ex, ey - er, ex, ey + er * 0.2);
  eyeShade.addColorStop(0.0, 'rgba(130,85,35,0.22)');
  eyeShade.addColorStop(0.45, 'rgba(130,85,35,0.04)');
  eyeShade.addColorStop(1.0, 'rgba(255,255,255,0)');
  g.fillStyle = eyeShade;
  g.fillRect(ex - er, ey - er, er * 2, er * 2);

  // Large glossy dark-brown pupil shifted slightly inward
  const px = ex - 10, py = ey + 2, pr = 22;
  const pGrad = g.createRadialGradient(px - 6, py - 6, 3, px, py, pr);
  pGrad.addColorStop(0.0, '#6A3710');
  pGrad.addColorStop(0.55, '#3D1D06');
  pGrad.addColorStop(1.0, '#240F02');
  g.fillStyle = pGrad;
  g.beginPath();
  g.arc(px, py, pr, 0, TAU);
  g.fill();

  // Crisp specular catchlight dot
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.beginPath();
  g.arc(px - 7, py - 7, 6.2, 0, TAU);
  g.fill();
  g.restore();

  g.beginPath();
  g.arc(ex, ey, er, 0, TAU);
  g.strokeStyle = 'rgba(140,83,24,0.55)';
  g.lineWidth = 4;
  g.stroke();

  // Open grinning mouth (deep warm maroon-brown cavity + glossy upper teeth)
  const mouthPath = new Path2D();
  mouthPath.moveTo(cx - 102, cy + 32);
  mouthPath.quadraticCurveTo(cx, cy + 50, cx + 102, cy + 32);
  mouthPath.bezierCurveTo(cx + 108, cy + 122, cx + 62, cy + 150, cx, cy + 150);
  mouthPath.bezierCurveTo(cx - 62, cy + 150, cx - 108, cy + 122, cx - 102, cy + 32);
  mouthPath.closePath();

  // Subtle bright lower-lip rim highlight under grin
  g.save();
  g.translate(0, 4);
  g.fillStyle = 'rgba(255,244,155,0.45)';
  g.fill(mouthPath);
  g.restore();

  const mGrad = g.createRadialGradient(cx, cy + 84, 16, cx, cy + 82, 114);
  mGrad.addColorStop(0.0, '#59210B');
  mGrad.addColorStop(0.68, '#461807');
  mGrad.addColorStop(1.0, '#2F0E03');
  g.save();
  g.fillStyle = mGrad;
  g.fill(mouthPath);
  g.clip(mouthPath);

  // Curved glossy upper white teeth band
  const teethGrad = g.createLinearGradient(cx, cy + 30, cx, cy + 72);
  teethGrad.addColorStop(0.0, '#E8EEF4');
  teethGrad.addColorStop(0.28, '#FFFFFF');
  teethGrad.addColorStop(0.84, '#F5F7FA');
  teethGrad.addColorStop(1.0, '#CBD5E1');
  g.fillStyle = teethGrad;
  g.beginPath();
  g.moveTo(cx - 106, cy + 28);
  g.quadraticCurveTo(cx, cy + 48, cx + 106, cy + 28);
  g.lineTo(cx + 102, cy + 62);
  g.quadraticCurveTo(cx, cy + 76, cx - 102, cy + 62);
  g.closePath();
  g.fill();
  g.restore();

  g.strokeStyle = '#52220B';
  g.lineWidth = 4;
  g.stroke(mouthPath);

  // Glossy 3D Apple coral-pink-red tongue sticking out downward
  const tonguePath = new Path2D();
  tonguePath.moveTo(cx - 50, cy + 72);
  tonguePath.quadraticCurveTo(cx, cy + 66, cx + 50, cy + 72);
  tonguePath.bezierCurveTo(cx + 56, cy + 128, cx + 48, cy + 190, cx, cy + 192);
  tonguePath.bezierCurveTo(cx - 48, cy + 190, cx - 56, cy + 128, cx - 50, cy + 72);
  tonguePath.closePath();

  // Soft cast shadow on chin under tongue tip
  g.save();
  g.translate(0, 5);
  g.fillStyle = 'rgba(130,52,0,0.28)';
  g.fill(tonguePath);
  g.restore();

  const tGrad = g.createLinearGradient(cx, cy + 68, cx, cy + 194);
  tGrad.addColorStop(0.0, '#E83258');
  tGrad.addColorStop(0.32, '#FF6B8B');
  tGrad.addColorStop(0.68, '#F43F63');
  tGrad.addColorStop(1.0, '#C81E42');
  g.save();
  g.fillStyle = tGrad;
  g.fill(tonguePath);
  g.clip(tonguePath);

  // Soft shadow where tongue exits under upper teeth/mouth cavity
  const topSh = g.createLinearGradient(cx, cy + 68, cx, cy + 104);
  topSh.addColorStop(0.0, 'rgba(95,12,28,0.48)');
  topSh.addColorStop(1.0, 'rgba(95,12,28,0)');
  g.fillStyle = topSh;
  g.fillRect(cx - 60, cy + 66, 120, 40);

  // Center vertical tongue crease fading softly downward
  const creaseGrad = g.createLinearGradient(cx, cy + 74, cx, cy + 158);
  creaseGrad.addColorStop(0.0, 'rgba(145,16,42,0.72)');
  creaseGrad.addColorStop(0.75, 'rgba(165,22,52,0.38)');
  creaseGrad.addColorStop(1.0, 'rgba(165,22,52,0)');
  g.strokeStyle = creaseGrad;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(cx, cy + 72);
  g.lineTo(cx, cy + 156);
  g.stroke();

  // Two wet glossy highlight ovals on left & right tongue lobes
  for (const s of [-1, 1]) {
    g.fillStyle = 'rgba(255,255,255,0.32)';
    g.beginPath();
    g.ellipse(cx + s * 23, cy + 128, 12, 26, s * -0.08, 0, TAU);
    g.fill();
  }
  g.restore();

  g.strokeStyle = '#9E1432';
  g.lineWidth = 5;
  g.stroke(tonguePath);
}
