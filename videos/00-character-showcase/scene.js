// Miko (/roblox style) character showcase: 360 turntable, expression close-ups, and action poses.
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

// Clean bright studio stage with soft subtle backdrop & circular wooden/cream pedestal
const studioFloor = new THREE.Mesh(
  new THREE.CircleGeometry(30, 64),
  new THREE.MeshStandardMaterial({ color: '#e6edf5', roughness: 0.92, metalness: 0 })
);
studioFloor.rotation.x = -Math.PI / 2;
studioFloor.position.y = -0.36;
studioFloor.receiveShadow = true;
scene.add(studioFloor);

const backdropTex = paint(512, 512, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#dbeafe');
  grad.addColorStop(0.55, '#eef3f9');
  grad.addColorStop(1, '#e6edf5');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  const rad = g.createRadialGradient(w * 0.5, h * 0.44, 16, w * 0.5, h * 0.44, 240);
  rad.addColorStop(0, 'rgba(255,255,255,0.68)');
  rad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, w, h);
});
const backdrop = new THREE.Mesh(
  new THREE.PlaneGeometry(46, 36),
  new THREE.MeshBasicMaterial({ map: backdropTex })
);
backdrop.position.set(0, 12, -10);
scene.add(backdrop);

// Pedestal top sits cleanly at y = 0 so Miko's feet rest on it
const pedestal = group(scene, 0, 0, 0);
add(pedestal, tube(2.6, 0.24, { seg: 64, shade: 0.08 }), '#f8fafc', 0, -0.12, 0);
add(pedestal, tube(2.8, 0.14, { seg: 64, shade: 0.1 }), '#cbd5e1', 0, -0.30, 0);
// Thin royal-blue rim ring echoing Miko's jacket palette
add(pedestal, once('ped_ring', () => {
  const g = new THREE.TorusGeometry(2.6, 0.045, 10, 72);
  g.rotateX(Math.PI / 2);
  return shaded(g, 0.05);
}), '#2563eb', 0, -0.02, 0);

// Spawn Miko using the shared preset from characters/miko.json
const miko = makeMainCharacter();
scene.add(miko.root);

// Soft subtle rim light from rear-right to separate dark hair from studio backdrop
const rimLight = new THREE.DirectionalLight('#dceaff', 0.9);
rimLight.position.set(10, 9, -12);
scene.add(rimLight);

// Safe-zone labels (top y=250, bottom y=1445 — clear of Miko's hair & sneakers)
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

function renderAt(t) {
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
}
