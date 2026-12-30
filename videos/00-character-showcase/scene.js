// Miko (/roblox style) character showcase: 360 turntable, expression close-ups, and action poses.
import {
  makeStage,
  makeStudioSet,
  makeMainCharacter,
  pose,
  POSES,
  mix,
  track,
  smooth,
  clamp,
  back,
  caption,
} from '@roblox';

export function createScene() {
  const stage = makeStage({
    sky: '#eaf1f8',
    sunFrom: [-7, 20, 18],
    sun: 1.85,
    hemi: 1.35,
    ground: '#e8dcc8',
    shadow: [-8, 8, 10, -8],
    glow: 0.35,
    env: 0.35,
  });
  const { scene, camera } = stage;

  // Clean bright studio stage with pedestal and subtle rear-right rim light
  makeStudioSet(scene);

  // Spawn Miko using the shared preset from characters/miko.json
  const miko = makeMainCharacter();
  scene.add(miko.root);

  // Safe-zone labels (top y=255, bottom y=1455 — clear of Miko's hair & sneakers)
  const titleCap = caption('MIKO', { t0: 0, t1: 6.1, x: 540, y: 255, size: 108, hit: 1.15 });
  const labels = [
    caption('DEPAN', { t0: 0, t1: 0.32, y: 1455, size: 64, hit: 1.08 }),
    caption('3/4 DEPAN', { t0: 0.32, t1: 0.80, y: 1455, size: 64, hit: 1.08 }),
    caption('SAMPING', { t0: 0.80, t1: 1.40, y: 1455, size: 64, hit: 1.08 }),
    caption('BELAKANG', { t0: 1.40, t1: 2.15, y: 1455, size: 64, hit: 1.08 }),
    caption('SAMPING 2', { t0: 2.15, t1: 2.75, y: 1455, size: 64, hit: 1.08 }),
    caption('HAPPY', { t0: 2.75, t1: 3.45, y: 1455, size: 68, hit: 1.08 }),
    caption('SHOCK', { t0: 3.45, t1: 3.85, y: 1455, size: 68, hit: 1.08 }),
    caption('AWKWARD', { t0: 3.85, t1: 4.18, y: 1455, size: 64, hit: 1.08 }),
    caption('FOCUS', { t0: 4.18, t1: 4.40, y: 1455, size: 68, hit: 1.08 }),
    caption('LARI', { t0: 4.40, t1: 5.05, y: 1455, size: 64, hit: 1.08 }),
    caption('LOMPAT', { t0: 5.05, t1: 5.55, y: 1455, size: 64, hit: 1.08 }),
    caption('YEAY!', { t0: 5.55, t1: 6.1, y: 1455, size: 70, hit: 1.18 }),
  ];

  return function renderAt(t) {
    let p;
    let camPos = [0, 3.25, 10.6];
    let camLook = [0, 2.25, 0];

    if (t < 3.0) {
      // Smooth 360 turntable hitting exact key angles:
      // t=0.00 -> 0°, t=0.50 -> 36°, t=1.00 -> 90°, t=1.75 -> 180°, t=2.40 -> 270°, t=3.00 -> 360°
      const yaw = track(t, [
        [0.0, 0],
        [0.5, 36],
        [1.0, 90],
        [1.75, 180],
        [2.4, 270],
        [3.0, 360],
      ]);
      let face = 'smile';
      if (t >= 0.35 && t < 0.85) face = 'grin';
      else if (t >= 0.85 && t < 1.35) face = 'focus';
      else if (t >= 2.2) face = 'smile';
      p = { ...POSES.stand(t), yaw, face };
    } else if (t < 4.4) {
      // Close-up portrait framing cycling 4 expressions
      camPos = [0.68, 4.10, 5.45];
      camLook = [0, 3.62, 0];
      let face = 'happy';
      let head = [-2, -6, 2];
      if (t >= 3.45 && t < 3.85) { face = 'shock'; head = [-4, 0, -2]; }
      else if (t >= 3.85 && t < 4.18) { face = 'awkward'; head = [3, -10, -4]; }
      else if (t >= 4.18) { face = 'focus'; head = [2, 4, 0]; }
      p = { ...POSES.stand(t), yaw: 14, head, face };
    } else if (t < 5.05) {
      // Running stride test (mid-stride crisp at t=4.80)
      camPos = [3.4, 3.55, 10.2];
      camLook = [0, 2.30, 0];
      const phase = (t - 4.45) * 10.5 - 2.1; // puts t=4.80 near full stride extension
      p = { ...POSES.run(phase), yaw: 24, y: 0.14 * Math.abs(Math.cos(phase)) };
    } else if (t < 5.55) {
      // Crouch -> big heroic leap (mid-air crisp at t=5.35, clear of top/bottom labels)
      camPos = [3.6, 3.8, 11.4];
      camLook = [0, 3.15, 0];
      if (t < 5.16) {
        const k = smooth(5.05, 5.16, t);
        p = { ...mix(POSES.stand(t), POSES.crouch(), k), yaw: 20 };
      } else {
        const k = clamp((t - 5.16) / 0.39); // k ≈ 0.487 at t=5.35 (peak arc!)
        const airY = 1.05 * 4 * k * (1 - k);
        p = { ...POSES.leap(k), yaw: 20, y: airY };
      }
    } else {
      // Land -> cheer payoff
      camPos = [2.6, 3.4, 10.2];
      camLook = [0, 2.35, 0];
      const a = t - 5.55;
      const cheer = { ...POSES.cheer(t), face: 'happy' };
      p = { ...mix({ ...POSES.land(), sq: 0.86 }, cheer, back(clamp(a / 0.2))), yaw: 16 };
    }

    pose(miko, p);
    camera.position.set(...camPos);
    camera.lookAt(...camLook);
    stage.render();

    titleCap(t);
    labels.forEach((fn) => fn(t));
  };
}
