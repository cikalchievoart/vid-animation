// Episode 00: Tiap Diomelin, Dapat Sejuta (proportional world, collision-free 13 beats)
// Engine: procedural geometry, paired PBR textures, atmospheric scattering sky,
// volumetric raymarched clouds, deterministic GPU particles, and HDR motion blur.
import {
  THREE,
  makeStage,
  makeMainCharacter,
  makeKid,
  makeRoom,
  PROPS,
  chalkboard,
  chalk,
  makePapers,
  makeAtmosphericSky,
  makeVolumetricClouds,
  makeGpuParticles,
  makeNeighborhood,
  makeMiniSoccerField,
  makeMoneyStack,
  makeMoneyWave,
  makeBroom,
  makePiggyBank,
  makeTupperwareTable,
  makeMegaphone,
  pose,
  POSES,
  track,
  smooth,
  clamp,
  easeOut,
  caption,
  group,
  D,
} from '@roblox';

const DEFAULT_BEATS = [
  0.0, 4.18, 8.87, 13.75, 18.26, 22.86, 27.64,
  31.45, 35.72, 39.62, 43.06, 47.52, 51.98, 56.62,
];

export function createScene({ spec = {} } = {}) {
  const B = (Array.isArray(spec.beats) && spec.beats.length === 14) ? spec.beats : DEFAULT_BEATS;
  const bt = (i, k = 0) => B[i] + (B[i + 1] - B[i]) * k;

  const stage = makeStage({
    sky: '#8fc8ff',
    sunFrom: [-20, 36, 26],
    sun: 1.85,
    hemi: 1.25,
    ground: '#c8b89d',
    shadow: [-46, 46, 46, -46],
    glow: 0.42,
    env: 0.35,
  });
  const { scene, camera } = stage;

  // 1. Atmospheric scattering sky + aerial fog
  const sky = makeAtmosphericSky(scene, { radius: 300 });

  // 2. Volumetric raymarched cloud deck + 3D drifting cloud banks
  const clouds = makeVolumetricClouds(scene, { seed: 2027, altitude: 32 });

  // 3. Full-scale proportional neighborhood street at (0, 0, 0)
  const hood = makeNeighborhood(scene);
  const moneyWave = makeMoneyWave(scene);
  moneyWave.visible = false;

  // 4. Mini soccer field set at (180, 0, 0) for Beat 3
  const fieldRoom = group(scene, 180, 0, 0);
  const soccer = makeMiniSoccerField(fieldRoom, 0, 0, 0);

  // 5. Spacious PBR classroom set at (-180, 0, 0) for Beat 5
  const classRoom = group(scene, -180, 0, 0);
  makeRoom(classRoom, {
    w: 28, d: 32, h: 14, back: -16,
    wall: '#f4ead2', ceiling: '#f2ece0', floor: '#cc9c6b', lamps: 3,
  });
  chalkboard(classRoom, 0, 7.6, -15.7, 12.0, 4.6, (g, w) => {
    chalk(g, 'KELAS 6A', w / 2, 78, 86, '#fff8dc', 3);
    chalk(g, 'NO SANDAL!', w / 2, 240, 82, '#ffe066', 7);
  });
  PROPS.window(classRoom, -13.7, 7.4, -3, 90);
  PROPS.clock(classRoom, 10.5, 9.8, -15.7, 8, 30);
  PROPS.bigDesk(classRoom, 0, -9.5);
  PROPS.desk(classRoom, 0, 1.5, 0);
  PROPS.desk(classRoom, -7.2, 1.5, 0);
  PROPS.desk(classRoom, 7.2, 1.5, 0);
  const deskMoney1 = makeMoneyStack(classRoom, -0.5, 2.36, 1.5, 1.3, 0.9, 0.9);
  const deskMoney2 = makeMoneyStack(classRoom, 0.7, 2.36, 1.5, 1.1, 1.5, 0.9);
  const classPapers = makePapers(
    classRoom,
    [
      [0.0, 3.6, 1.2, bt(4, 0.35), 22, 0.95],
      [0.5, 4.0, 1.4, bt(4, 0.55), 18, 0.85],
    ],
    () => 0.1,
  );

  // 6. Warm PBR kitchen dining room at (0, 0, -200) for Beat 13 (Tupperware twist)
  const kitchen = group(scene, 0, 0, -200);
  makeRoom(kitchen, {
    w: 24, d: 26, h: 13, back: -13,
    wall: '#fae6d2', ceiling: '#f7efe6', floor: '#c99362', lamps: 2,
  });
  PROPS.window(kitchen, -6.5, 7.2, -12.8);
  PROPS.shelf(kitchen, 7.5, -11.5, 0, 5.2);
  const tupSet = makeTupperwareTable(kitchen, 0, 0, -2.5);

  // 7. Cast: permanent Miko + supporting characters
  const miko = makeMainCharacter();
  scene.add(miko.root);

  const megaphone = makeMegaphone();
  megaphone.position.set(0, -1.65, 0.55);
  megaphone.rotation.set(90 * D, 0, 0);
  megaphone.visible = false;
  miko.armR.add(megaphone);

  const broom = makeBroom();
  broom.position.set(0, -1.5, 0.45);
  broom.rotation.set(22 * D, 0, 12 * D);
  broom.visible = false;
  miko.armR.add(broom);

  const piggy = makePiggyBank();
  piggy.position.set(-0.35, -1.65, 1.35);
  piggy.visible = false;
  miko.armR.add(piggy);

  const kakak = makeKid({
    skin: '#e6b892', shirt: '#38bdf8', collar: '#f8fafc', pants: '#1e3a8a',
    shoes: '#f8fafc', hair: ['spiky', '#1f2937'], face: { brow: '#1f2937' },
  });
  scene.add(kakak.root);

  const bocah = makeKid({
    skin: '#e8bc96', shirt: '#22c55e', collar: '#fef9c3', pants: '#374151',
    shoes: '#ef4444', hair: ['curly', '#292524'], face: { freckles: true, brow: '#292524' },
  });
  bocah.root.scale.setScalar(0.84);
  scene.add(bocah.root);

  const pakRT = makeKid({
    skin: '#e0ac84', shirt: '#0f766e', collar: '#f8fafc', pants: '#3e3028',
    shoes: '#2a2a30', hair: ['short', '#242126'], hat: ['cap', '#1e293b'], face: { brow: '#242126' },
  });
  scene.add(pakRT.root);

  const nenek = makeKid({
    skin: '#e2b595', shirt: '#d8b4fe', collar: '#ffffff', pants: '#475569',
    shoes: '#334155', hair: ['buns', '#cbd5e1'], glasses: '#475569', face: { blush: true, brow: '#94a3b8' },
  });
  scene.add(nenek.root);

  const guru = makeKid({
    skin: '#dca882', shirt: '#4d7c0f', collar: '#fefce8', pants: '#334155',
    shoes: '#1e293b', hair: ['swoop', '#292524'], glasses: '#1e293b', face: { brow: '#292524' },
  });
  scene.add(guru.root);

  const emakSpecs = [
    { shirt: '#e11d48', hair: ['buns', '#27272a'] },
    { shirt: '#f97316', hair: ['bob', '#451a03'] },
    { shirt: '#a855f7', hair: ['pony', '#1f2937'] },
    { shirt: '#ec4899', hair: ['curly', '#18181b'] },
    { shirt: '#0284c7', hair: ['buns', '#3f3f46'] },
    { shirt: '#eab308', hair: ['long', '#27272a'] },
  ];
  const emaks = emakSpecs.map((es) => {
    const k = makeKid({
      skin: '#e4b28a', shirt: es.shirt, collar: '#ffffff', pants: '#3f3f46',
      shoes: '#27272a', hair: es.hair, face: { blush: true, brow: '#221f22' },
    });
    scene.add(k.root);
    return k;
  });

  // 8. Deterministic GPU particle system
  const particles = makeGpuParticles(scene, {
    ambientCount: 280,
    seed: 1337,
    events: [
      { kind: 'sparkle', at: [-7.2, 2.0, 10.5], t0: bt(0, 0.28), count: 52, power: 1.2, spread: 2.8, color: '#ffe066' },
      { kind: 'sparkle', at: [1.0, 2.5, 16.5], t0: bt(1, 0.55), count: 60, power: 1.35, spread: 4.5, color: '#ffe066' },
      { kind: 'sparkle', at: [180, 3.0, 0], t0: bt(2, 0.62), count: 65, power: 1.5, spread: 6.5, color: '#ffe066' },
      { kind: 'sparkle', at: [-180, 3.8, 1.5], t0: bt(4, 0.45), count: 55, power: 1.2, spread: 3.0, color: '#ffe066' },
      { kind: 'sparkle', at: [14.8, 8.0, -10.8], t0: bt(5, 0.55), count: 95, power: 1.9, spread: 6.0, color: '#ffe066' },
      { kind: 'wind', at: [-10.5, 3.5, -4.0], t0: bt(9, 0.08), count: 72, power: 1.7, spread: 10.0 },
      { kind: 'dust', at: [0, 1.5, -24.0], t0: bt(10, 0.55), count: 90, power: 2.4, spread: 14.0, color: '#ffe4b5' },
      { kind: 'sparkle', at: [0, 6.0, -24.0], t0: bt(10, 0.62), count: 110, power: 2.0, spread: 14.0, color: '#ffe066' },
      { kind: 'sparkle', at: [0, 2.2, -202.0], t0: bt(12, 0.65), count: 52, power: 1.1, spread: 2.2, color: '#f472b6' },
    ],
  });

  // 9. Sentence-case captions at safe zone y = 1280
  const capDefs = [
    ['tiap diomelin,', bt(0, 0.06), bt(0, 0.52), 82, '#ffffff'],
    ['masuk sejuta', bt(0, 0.52), B[1], 88, '#ffe066'],
    ['lupa jemuran,', bt(1, 0.06), bt(1, 0.48), 80, '#ffffff'],
    ['beli mobil sport', bt(1, 0.48), B[2], 82, '#ffe066'],
    ['pecahin pot,', bt(2, 0.06), bt(2, 0.48), 84, '#ffffff'],
    ['beli lapangan', bt(2, 0.48), B[3], 84, '#ffffff'],
    ['aku Miko,', bt(3, 0.08), bt(3, 0.48), 88, '#ffffff'],
    ['juara bikin emosi', bt(3, 0.48), B[4], 76, '#ffe066'],
    ['guru ngomel,', bt(4, 0.14), bt(4, 0.52), 84, '#ffffff'],
    ['duit numpuk', bt(4, 0.52), B[5], 88, '#ffffff'],
    ['matiin WiFi,', bt(5, 0.12), bt(5, 0.52), 84, '#ffffff'],
    ['setinggi rumah', bt(5, 0.52), B[6], 84, '#ffffff'],
    ['nge-prank', bt(6, 0.12), bt(6, 0.50), 90, '#ffffff'],
    ['Emak komplek', bt(6, 0.50), B[7], 84, '#ffe066'],
    ['banjir duit,', bt(7, 0.14), bt(7, 0.52), 86, '#ffffff'],
    ['mobil terseret', bt(7, 0.52), B[8], 82, '#ffffff'],
    ['tsunami duit', bt(8, 0.08), bt(8, 0.52), 86, '#ffe066'],
    ['ke rumah Nenek', bt(8, 0.52), B[9], 82, '#ffffff'],
    ['ngebut nyapu,', bt(9, 0.08), bt(9, 0.50), 82, '#ffffff'],
    ['cuci piring', bt(9, 0.50), B[10], 88, '#ffffff'],
    ['Emak terharu,', bt(10, 0.08), bt(10, 0.52), 82, '#ffffff'],
    ['tsunami lenyap', bt(10, 0.52), B[11], 82, '#ffffff'],
    ['cek celengan,', bt(11, 0.46), bt(11, 0.72), 82, '#ffffff'],
    ['kosong melompong', bt(11, 0.72), B[12], 74, '#ffe066'],
    ['Tupperware Emak', bt(12, 0.14), bt(12, 0.66), 76, '#ffe066'],
    ['jatuh!', bt(12, 0.66), B[13] + 0.4, 98, '#ffe066'],
  ];
  const captions = capDefs.map(([txt, t0, t1, size, color]) =>
    caption(txt, { t0, t1, x: 540, y: 1280, size, color, hit: 1.18 }),
  );

  const cCloudSunDay = new THREE.Color('#fff9ed');
  const cCloudSunGold = new THREE.Color('#ffd394');
  const cCloudSunSet = new THREE.Color('#ffa266');
  const cCloudShadDay = new THREE.Color('#8ea9cc');
  const cCloudShadSet = new THREE.Color('#5f5580');
  const curCloudSun = new THREE.Color();
  const curCloudShad = new THREE.Color();

  function renderAt(t) {
    // Reset dynamic transforms & prop visibilities deterministically
    megaphone.visible = false;
    broom.visible = false;
    piggy.visible = false;
    moneyWave.visible = false;
    hood.floodLayer.visible = false;
    hood.hookStack.visible = false;
    hood.wifiMountain.visible = false;
    hood.sportsCar.visible = false;
    hood.flowerPot.position.copy(hood.flowerPot.userData.basePos);
    hood.flowerPot.rotation.set(0, 0, 0);
    hood.cars.forEach((c) => { c.visible = true; c.position.copy(c.userData.basePos); c.rotation.set(0, c.rotation.y, 0); });
    hood.schoolBus.position.copy(hood.schoolBus.userData.basePos);
    hood.schoolBus.rotation.set(0, 0, 0);
    hood.cars[0].rotation.y = 0;
    hood.cars[1].rotation.y = 180 * D;
    hood.cars[2].rotation.y = 180 * D;
    tupSet.tupperware.position.set(0, 2.66, 0.45);
    tupSet.tupperware.rotation.set(0, 0, 0);

    // Hide supporting cast unless active in current beat
    kakak.root.visible = false;
    bocah.root.visible = false;
    pakRT.root.visible = false;
    nenek.root.visible = false;
    guru.root.visible = false;
    emaks.forEach((e) => { e.root.visible = false; });

    // Atmospheric scattering sky shift (morning -> golden afternoon -> sunset)
    const kGold = smooth(B[6], B[8], t);
    const kSunset = smooth(B[8], B[11], t);
    const elevDeg = 44 - 26 * kGold - 8 * kSunset;
    const azimDeg = -28 - 22 * kGold - 12 * kSunset;
    const sunDir = sky.update(t, elevDeg, azimDeg, 2.1 + 1.4 * kGold, stage);

    curCloudSun.copy(cCloudSunDay).lerp(cCloudSunGold, kGold).lerp(cCloudSunSet, kSunset);
    curCloudShad.copy(cCloudShadDay).lerp(cCloudShadSet, kSunset);
    clouds.update(t, sunDir, curCloudSun, curCloudShad, 1.0 + 0.15 * kGold);
    particles.update(t, smooth(B[7], B[9], t) * (1 - smooth(bt(10, 0.45), B[11], t)));

    let pMiko = { ...POSES.stand(t), x: 10.4, y: 0.16, z: 10.5, yaw: -15, face: 'smile' };
    let camPos = [0.0, 4.2, 16.5];
    let camLook = [-9.5, 2.8, 8.8];
    let blurX = 0, blurY = 0, blurRad = 0;

    // --- BEAT 1: Hook (diomelin -> masuk sejuta) ---
    if (t < B[1]) {
      const k = smooth(bt(0, 0.25), bt(0, 0.52), t);
      hood.hookStack.visible = k > 0.05;
      hood.hookStack.scale.setScalar(Math.max(0.01, easeOut(k)));
      pakRT.root.visible = true;
      pose(pakRT, { ...POSES.point(t), x: -10.4, y: 0.16, z: 5.8, yaw: 12, face: 'yell2' });
      pMiko = { ...POSES.stand(t), x: -10.2, y: 0.16, z: 10.8, yaw: 120, face: k > 0.35 ? 'grin' : 'smile' };
      camPos = [-2.2, 4.0, 17.5];
      camLook = [-9.4, 2.7, 8.8];
    }
    // --- BEAT 2: Kakak lupa jemuran -> beli mobil sport ---
    else if (t < B[2]) {
      const k = (t - B[1]) / (B[2] - B[1]);
      kakak.root.visible = true;
      if (k < 0.48) {
        emaks[0].root.visible = true;
        pose(emaks[0], { ...POSES.point(t), x: -12.6, y: 0.16, z: 10.8, yaw: 20, face: 'yell2' });
        pose(kakak, { ...POSES.shrug(), x: -10.0, y: 0.16, z: 14.5, yaw: 165, face: 'worry' });
        camPos = [-2.0, 4.4, 21.5];
        camLook = [-12.2, 3.6, 12.6];
      } else {
        hood.sportsCar.visible = true;
        pose(kakak, { ...POSES.cheer(t), x: 1.6, y: 0.0, z: 17.8, yaw: 12, face: 'happy' });
        camPos = [5.2, 4.2, 29.8];
        camLook = [-1.8, 2.2, 16.5];
      }
      pMiko.x = 200; // offscreen
    }
    // --- BEAT 3: Bocah mecahin pot Pak RT -> beli lapangan bola ---
    else if (t < B[3]) {
      const k = (t - B[2]) / (B[3] - B[2]);
      bocah.root.visible = true;
      if (k < 0.48) {
        hood.flowerPot.rotation.z = 82 * D;
        hood.flowerPot.position.y = 0.65;
        pakRT.root.visible = true;
        pose(pakRT, { ...POSES.point(t), x: 10.4, y: 0.16, z: -17.0, yaw: 180, face: 'yell2' });
        pose(bocah, { ...POSES.shrug(), x: 10.2, y: 0.16, z: -23.5, yaw: -10, face: 'awkward' });
        camPos = [2.2, 4.0, -10.5];
        camLook = [10.6, 2.6, -20.5];
      } else {
        pose(bocah, { ...POSES.cheer(t), x: 180.0, y: 0.05, z: 0.0, yaw: 0, face: 'happy' });
        soccer.ball.position.x = 1.6 + Math.sin(t * 4) * 0.6;
        camPos = [180.0, 9.2, 17.5];
        camLook = [180.0, 2.2, 0.0];
      }
      pMiko.x = 200;
    }
    // --- BEAT 4: Whip-pan intro Miko (kaos LOL) ---
    else if (t < B[4]) {
      const a = t - B[3];
      blurX = a < 0.35 ? (1 - smooth(0, 0.35, a)) * 0.028 : 0;
      const zIn = smooth(bt(3, 0.2), bt(3, 0.78), t);
      pMiko = { ...POSES.stand(t), x: 10.6, y: 0.16, z: 11.2, yaw: -10, armR: [24, 30, 38], face: 'grin' };
      camPos = [
        THREE.MathUtils.lerp(13.2, 10.6, easeOut(clamp(a / 0.5))),
        THREE.MathUtils.lerp(3.8, 3.2, zIn),
        THREE.MathUtils.lerp(21.2, 17.6, zIn),
      ];
      camLook = [10.6, 2.95, 11.2];
    }
    // --- BEAT 5: Spacious PBR classroom (guru ngomel, duit numpuk) ---
    else if (t < B[5]) {
      const k = smooth(bt(4, 0.25), bt(4, 0.72), t);
      deskMoney1.scale.setScalar(Math.max(0.01, easeOut(k)));
      deskMoney2.scale.setScalar(Math.max(0.01, easeOut(clamp((k - 0.15) / 0.85))));
      guru.root.visible = true;
      pose(guru, { ...POSES.point(t), x: -176.2, y: 0.0, z: -8.0, yaw: -22, face: 'yell2' });
      pMiko = { ...POSES.cheer(t), x: -183.4, y: 0.0, z: 1.5, yaw: 14, armL: [18, 22, 24], armR: [24, 22, 24], face: 'grin' };
      classPapers(t);
      camPos = [-178.5, 5.2, 17.8];
      camLook = [-180.0, 3.7, -2.5];
    }
    // --- BEAT 6: Matiin WiFi warga -> gunung uang setinggi rumah ---
    else if (t < B[6]) {
      const k = smooth(bt(5, 0.42), bt(5, 0.90), t);
      hood.wifiMountain.visible = k > 0.04;
      hood.wifiMountain.scale.set(1, Math.max(0.01, easeOut(k)), 1);
      pMiko = { ...POSES.stand(t), x: 9.0, y: 0.16, z: 4.5, yaw: 85, armR: [62, 12, 32], face: 'grin' };
      const angPos = [[4.2, -1.0], [5.8, -4.5], [1.8, -3.5], [4.0, 2.2]];
      angPos.forEach(([ax, az], i) => {
        emaks[i].root.visible = true;
        pose(emaks[i], { ...POSES.yell(t, i), x: ax, y: 0.0, z: az, yaw: 90, face: 'yell2' });
      });
      camPos = [-5.2, 6.6, 17.5];
      camLook = [11.5, 5.8, -5.0];
    }
    // --- BEAT 7: Prank semua Emak komplek pakai toa ---
    else if (t < B[7]) {
      megaphone.visible = true;
      pMiko = { ...POSES.yell(t), x: 0.0, y: 0.0, z: 6.2, yaw: 175, armR: [88, 6, 36], face: 'yell2' };
      const xs = [-6.8, -4.1, -1.4, 1.4, 4.1, 6.8];
      emaks.forEach((e, i) => {
        e.root.visible = true;
        pose(e, { ...POSES.yell(t, i * 0.7), x: xs[i], y: 0.0, z: -5.5, yaw: 0, face: i % 2 ? 'yell2' : 'yell' });
      });
      camPos = [4.8, 4.6, 15.2];
      camLook = [-0.5, 2.8, -2.5];
    }
    // --- BEAT 8: Jalanan banjir duit, mobil & bus terseret ---
    else if (t < B[8]) {
      const k = (t - B[7]) / (B[8] - B[7]);
      hood.floodLayer.visible = true;
      hood.floodLayer.position.y = 0.05 + k * 1.4;
      moneyWave.visible = true;
      moneyWave.scale.set(1.0, 0.72 + 0.25 * k, 1.0);
      moneyWave.position.set(0, 0, THREE.MathUtils.lerp(-66.0, -32.0, k));
      hood.cars.forEach((c, i) => {
        c.position.y = 0.5 + k * 2.2 + Math.sin(t * 2.5 + i) * 0.35;
        c.position.z = c.userData.basePos.z + k * 10.0;
        c.rotation.x = Math.sin(t * 2.0 + i) * 0.14;
      });
      hood.schoolBus.position.y = 0.6 + k * 2.8;
      hood.schoolBus.position.z = hood.schoolBus.userData.basePos.z + k * 14.0;
      hood.schoolBus.rotation.z = Math.sin(t * 1.8) * 0.1;
      blurY = 0.005 * Math.sin(Math.PI * k);
      pMiko = { ...POSES.panic(t), x: -10.4, y: 0.16, z: 2.0, yaw: 145, face: 'shock' };
      camPos = [11.5, 9.2, 16.0];
      camLook = [-1.5, 4.5, -24.0];
    }
    // --- BEAT 9: Tsunami duit menembus awan ke rumah Nenek ---
    else if (t < B[9]) {
      const k = (t - B[8]) / (B[9] - B[8]);
      hood.floodLayer.visible = true;
      hood.floodLayer.position.y = 1.6;
      moneyWave.visible = true;
      moneyWave.scale.set(1.15, 1.32, 1.15);
      moneyWave.position.set(-4.0, 0, THREE.MathUtils.lerp(-50.0, -33.0, k));
      nenek.root.visible = true;
      // Grandma stands clearly on her deep porch (deck y=0.72, awning cleanly at y=8.65!)
      pose(nenek, { ...POSES.panic(t), x: -14.8, y: 0.72, z: -26.0, yaw: 92, face: 'scared' });
      camPos = [14.0, 12.8, -1.5];
      camLook = [-12.0, 11.8, -28.0];
      pMiko.x = 200;
    }
    // --- BEAT 10: Ngebut nyapu jalan & cuci piring se-komplek ---
    else if (t < B[10]) {
      const k = (t - B[9]) / (B[10] - B[9]);
      blurX = 0.01;
      if (k < 0.5) {
        const kk = k / 0.5;
        broom.visible = true;
        pMiko = {
          ...POSES.run(t * 16),
          x: -10.5,
          y: 0.16,
          z: THREE.MathUtils.lerp(6.0, -9.0, kk),
          yaw: 180,
          armR: [42, 12, 34],
          face: 'focus',
        };
        camPos = [0.5, 4.4, THREE.MathUtils.lerp(13.0, -1.0, kk)];
        camLook = [-10.5, 2.8, THREE.MathUtils.lerp(3.0, -10.0, kk)];
      } else {
        hood.cars[0].visible = false;
        pMiko = {
          ...POSES.stand(t),
          x: -8.6,
          y: 0.16,
          z: -12.5,
          yaw: -90,
          armL: [62 + Math.sin(t * 18) * 14, 14, 48],
          armR: [62 - Math.sin(t * 18) * 14, 14, 48],
          face: 'go',
        };
        camPos = [-2.2, 4.6, -15.8];
        camLook = [-10.2, 2.8, -12.5];
      }
    }
    // --- BEAT 11: Emak terharu, tsunami lenyap seketika ---
    else if (t < B[11]) {
      const k = (t - B[10]) / (B[11] - B[10]);
      const shrink = 1 - smooth(0.32, 0.72, k);
      moneyWave.visible = shrink > 0.02;
      moneyWave.scale.set(1.0, Math.max(0.01, shrink * 1.2), 1.0);
      moneyWave.position.set(-2.0, 0, -34.0);
      const xs = [-6.8, -4.1, -1.4, 1.4, 4.1, 6.8];
      emaks.forEach((e, i) => {
        e.root.visible = true;
        pose(e, { ...POSES.stand(t, i), x: xs[i], y: 0.0, z: -6.0, yaw: 0, armL: [32, 14, 52], armR: [32, 14, 52], face: 'happy' });
      });
      pMiko = { ...POSES.stand(t), x: 0, y: 0, z: 3.5, yaw: 180, face: 'smile' };
      camPos = [0.0, 7.6, 17.0];
      camLook = [0.0, 4.8, -16.0];
    }
    // --- BEAT 12: Nenek meluk Miko, warga sorak -> celengan kosong ---
    else if (t < B[12]) {
      const k = (t - B[11]) / (B[12] - B[11]);
      if (k < 0.50) {
        nenek.root.visible = true;
        // 2.4-unit spacing prevents head/arm clipping while clearly reading as happy reunion
        pose(nenek, { ...POSES.cheer(t), x: -2.4, y: 0.0, z: 2.0, yaw: 55, face: 'happy' });
        pMiko = { ...POSES.cheer(t, 0.5), x: 0.0, y: 0.0, z: 2.0, yaw: -15, face: 'happy' };
        emaks.slice(0, 4).forEach((e, i) => {
          e.root.visible = true;
          pose(e, { ...POSES.cheer(t, i + 1), x: -6.0 + i * 4.0, y: 0.0, z: -6.0, yaw: 0, face: 'happy' });
        });
        camPos = [0.6, 4.0, 12.2];
        camLook = [-0.8, 2.8, 1.5];
      } else {
        piggy.visible = true;
        pMiko = { ...POSES.stand(t), x: 0.0, y: 0.0, z: 2.0, yaw: 0, armR: [120, 8, 20], face: 'awkward' };
        camPos = [0.2, 3.8, 8.6];
        camLook = [0.0, 3.1, 2.0];
      }
    }
    // --- BEAT 13: Kitchen dining room — Tupperware Emak jatuh! ---
    else {
      const k = (t - B[12]) / (B[13] - B[12]);
      const push = smooth(0.32, 0.68, k);
      const drop = smooth(0.68, 0.90, k);
      // Slide pink-purple Tupperware cleanly off front edge of table (z = -2.5 + 1.8 = -0.7)
      tupSet.tupperware.position.set(
        0,
        2.66 - drop * 2.28,
        0.45 + push * 1.45 + drop * 0.45,
      );
      tupSet.tupperware.rotation.x = drop * 110 * D;
      tupSet.tupperware.rotation.z = drop * 28 * D;

      // Miko stands cleanly behind table at z = -205.8 (1.5u clear of table edge -204.3)
      pMiko = {
        ...POSES.stand(t),
        x: 0.0,
        y: 0.0,
        z: -205.8,
        yaw: 0,
        armR: [45 + push * 35, 10, 22],
        face: drop > 0.1 ? 'grin' : 'sideeye',
      };
      emaks[0].root.visible = true;
      pose(emaks[0], {
        ...(drop > 0.05 ? POSES.yell(t) : POSES.stand(t)),
        x: 5.0,
        y: 0.0,
        z: -205.0,
        yaw: -42,
        face: drop > 0.05 ? 'shock' : 'focus',
      });
      camPos = [-1.4, 4.6, -193.6];
      camLook = [1.0, 2.7, -203.0];
    }

    pose(miko, pMiko);
    camera.position.set(...camPos);
    camera.lookAt(...camLook);
    stage.setMotionBlur(blurX, blurY, blurRad);
    stage.render();
    captions.forEach((fn) => fn(t));
  }

  return renderAt;
}
