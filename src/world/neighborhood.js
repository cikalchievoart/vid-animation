// Wide proportional suburban neighborhood (road 16.5w, sidewalks 4.8w, houses at x = ±22.5).
import { block, add, group } from '../core/geometry.js';
import { makePBRMaterial } from '../core/pbr.js';
import {
  makeRichHouse,
  makeMailbox,
  makeFlowerPot,
  makeSchoolBus,
  makeSedan,
  makeSportsCar,
  makeParkBench,
  makeLamppost,
  makeRichTree,
  makeClothesline,
  makeWifiRouter,
  makeDishCounter,
  makeMoneyStack,
} from './props-rich.js';

export function makeNeighborhood(scene) {
  const root = group(scene);

  const grassMat = makePBRMaterial('grass', { repeat: [22, 26] });
  const asphaltMat = makePBRMaterial('asphalt', { repeat: [3, 22] });
  const walkMat = makePBRMaterial('sidewalk', { repeat: [1.5, 28] });

  const lawn = add(root, block(260, 1, 260, { r: 0.02, shade: 0 }), grassMat, 0, -0.58, -15);
  lawn.castShadow = false;
  const road = add(root, block(16.5, 1, 200, { r: 0.02, shade: 0 }), asphaltMat, 0, -0.49, -15);
  road.castShadow = false;

  // Wide raised concrete sidewalks at x = ±10.65 (outer edge ±13.05, clear of house porches at ±13.5!)
  for (const s of [-1, 1]) {
    const sw = add(root, block(4.8, 1, 200, { r: 0.08, shade: 0 }), walkMat, s * 10.65, -0.34, -15);
    sw.castShadow = false;
    const curb = add(root, block(0.42, 0.4, 200, { r: 0.05, shade: 0 }), '#c8c3ba', s * 8.32, 0.02, -15);
    curb.castShadow = false;
  }

  for (let z = -90; z <= 60; z += 7.5) {
    const d = add(root, block(0.36, 0.03, 3.4, { r: 0.01, shade: 0 }), '#f8fafc', 0, 0.02, z);
    d.castShadow = false;
  }
  for (let cx = -6.0; cx <= 6.0; cx += 1.6) {
    const cw = add(root, block(0.88, 0.03, 3.2, { r: 0.01, shade: 0 }), '#f1f5f9', cx, 0.025, 6);
    cw.castShadow = false;
  }

  for (let z = -56; z <= 32; z += 22) {
    makeLamppost(root, -8.8, z, 1);
    makeLamppost(root, 8.8, z + 10, -1);
  }

  // 8 full-scale proportional houses at x = ±22.5 (front porch stops cleanly at x = ±13.1)
  const houseSpecs = [
    { key: 'emak', x: -22.5, z: 2, yaw: 90, color: '#f3d06b', roof: '#8f3b32', style: 'clapboard', stories: 1, hasPorch: true },
    { key: 'warung', x: 22.5, z: 0, yaw: -90, color: '#58b3c2', roof: '#b4483a', style: 'clapboard', stories: 2, hasBalcony: true, hasPorch: false },
    { key: 'grandma', x: -22.5, z: -26, yaw: 90, color: '#f0b8c5', roof: '#7c4d66', style: 'brick', stories: 1, hasPorch: true, warmWindows: true },
    { key: 'pakRT', x: 22.5, z: -26, yaw: -90, color: '#c4e0b8', roof: '#4c6f59', style: 'clapboard', stories: 1, hasPorch: true },
    { key: 'h5', x: -22.5, z: 28, yaw: 90, color: '#d7c5b2', roof: '#704e3d', style: 'brick', stories: 1, hasPorch: true },
    { key: 'h6', x: 22.5, z: 28, yaw: -90, color: '#f2e8cf', roof: '#3c5f8a', style: 'clapboard', stories: 1, hasPorch: true },
    { key: 'h7', x: -22.5, z: -54, yaw: 90, color: '#d4846a', roof: '#5a3b34', style: 'brick', stories: 2, hasPorch: true },
    { key: 'h8', x: 22.5, z: -54, yaw: -90, color: '#e9c46a', roof: '#4a5568', style: 'clapboard', stories: 1, hasPorch: true },
  ];

  const houses = [];
  const named = {};
  for (const hs of houseSpecs) {
    const h = makeRichHouse(root, hs.x, hs.z, hs.yaw, hs);
    h.userData = { key: hs.key, basePos: h.position.clone() };
    houses.push(h);
    named[hs.key] = h;
  }

  // Hero proportional props positioned cleanly off walking lanes
  const mailbox = makeMailbox(root, -12.2, 0.16, 13.5);
  const flowerPot = makeFlowerPot(root, 12.2, 0.16, -20.5);
  flowerPot.userData.basePos = flowerPot.position.clone();

  const clothesline = makeClothesline(root, -15.5, 0.0, 12.5, 90);
  const wifi = makeWifiRouter(root, 11.4, 0.16, 4.5);
  const dishCounter = makeDishCounter(root, -11.5, 0.16, -12.5, 90);

  // Full-scale vehicles on road lanes (x = ±4.2)
  const sportsCar = makeSportsCar(root, -4.4, 0.0, 16.5, 180, '#ef4444');
  sportsCar.userData.basePos = sportsCar.position.clone();

  const car1 = makeSedan(root, -4.2, 0.0, -9.0, 0, '#2563eb');
  const car2 = makeSedan(root, 4.2, 0.0, -14.0, 180, '#10b981');
  const car3 = makeSedan(root, 4.2, 0.0, -34.0, 180, '#f97316');
  const cars = [car1, car2, car3];
  for (const c of cars) c.userData.basePos = c.position.clone();

  const schoolBus = makeSchoolBus(root, -4.2, 0.0, -40.0, 0);
  schoolBus.userData.basePos = schoolBus.position.clone();

  const benches = [
    makeParkBench(root, -12.4, 0.16, -15.0, 90),
    makeParkBench(root, 12.4, 0.16, -13.0, -90),
  ];

  // Layered trees tucked neatly between houses (clear of sidewalks)
  const treeCoords = [
    [-16.0, -12.5, 1.05, 11], [16.2, -12.8, 1.12, 12],
    [-16.0, -40.0, 1.1, 13], [16.2, -40.5, 1.05, 14],
    [-16.0, 15.5, 1.0, 15], [16.2, 15.8, 1.08, 16],
  ];
  for (const [tx, tz, ts, seed] of treeCoords) makeRichTree(root, tx, tz, ts, seed);

  // Reusable money props for Beat 1 (hook stack) & Beat 6 (house-tall mountain)
  const hookStack = makeMoneyStack(root, -7.2, 0.16, 10.5, 2.2, 1.4, 1.4);
  const wifiMountain = group(root, 14.8, 0.0, -10.8);
  makeMoneyStack(wifiMountain, 0, 0, 0, 5.6, 4.2, 4.8);
  makeMoneyStack(wifiMountain, 0.2, 4.2, -0.2, 4.4, 4.0, 3.8);
  makeMoneyStack(wifiMountain, -0.2, 8.2, 0.1, 3.2, 3.6, 3.0);
  makeMoneyStack(wifiMountain, 0, 11.8, 0, 2.0, 2.6, 2.0);

  // Street flood layer for Beat 8-9
  const floodLayer = makeMoneyStack(root, 0, 0.05, -20, 22, 2.2, 95);

  return {
    root,
    houses,
    named,
    mailbox,
    flowerPot,
    clothesline,
    wifi,
    dishCounter,
    sportsCar,
    cars,
    schoolBus,
    benches,
    hookStack,
    wifiMountain,
    floodLayer,
  };
}
