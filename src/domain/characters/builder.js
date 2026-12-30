// Character rig builders: base /roblox kid, extended jacket/jeans/twoBlock kid, and 6-block pop pieces.
import * as THREE from 'three';
import { D } from '../../core/math.js';
import { once, shaded, block, ball, tube, lathe, plastic, add, group } from '../../core/geometry.js';
import { faceTexture } from '../../core/faces.js';
import { HEAD, HAIR, HATS } from '../hair/index.js';
import { badge, stripes } from '../clothing/badges.js';
import { legGeo, jeansLegGeo, denimTexture } from '../clothing/jeans.js';
import { addJacketTorso, addJacketArm } from '../clothing/jacket.js';
import { addShirtGraphic } from '../clothing/graphics/index.js';
import { addSneaker } from '../clothing/sneakers.js';

// makeBaseKid({ skin, shirt, stripe, pants, shoes, hair: ['short', '#333'], hat: ['beanie', colour, pompom], hoodie, badge: ['bolt', colour], pack, sleeveBand, skirt, glasses, face: { plaster, freckles, blush } })
export function makeBaseKid(s) {
  const K = { spec: s, root: group(null) };
  const skin = s.skin || '#f5c79f', shirt = s.stripe ? plastic('#ffffff', { map: stripes(s.shirt, s.stripe) }) : plastic(s.shirt), sleeve = s.stripe ? plastic('#ffffff', { map: stripes(s.shirt, s.stripe, 3) }) : shirt;
  K.squash = group(K.root); K.tilt = group(K.squash, 0, 2, 0); K.trunk = group(K.tilt);
  // torso
  add(K.trunk, block(2, 2, 1, { r: .13, y0: 1, seg: 4, prof: s.hoodie ? [[0, .1], [.1, .13], [.15, .01], [1, 0]] : [[0, .05], [.05, .05], [.08, 0], [1, 0]] }), shirt);
  if (s.hoodie) {
    add(K.trunk, block(1.28, .58, .12, { r: .06, prof: [[0, .1], [1, -.14]] }), shirt, 0, .6, .53);
    add(K.trunk, once('hood', () => { const g = new THREE.TorusGeometry(.66, .2, 12, 40); g.rotateX(Math.PI / 2); g.scale(1, .8, .86); return shaded(g, .2); }), shirt, 0, 2.0, -.04, -7);
    add(K.trunk, ball(.5), shirt, 0, 1.92, -.6).scale.set(1.35, .85, .7);
    for (const x of [-1, 1]) { add(K.trunk, tube(.045, .62), s.string || '#ffffff', x * .3, 1.5, .53); add(K.trunk, ball(.075), s.string || '#ffffff', x * .3, 1.17, .55); }
  } else add(K.trunk, once('collar', () => { const g = new THREE.TorusGeometry(.6, .075, 10, 36); g.rotateX(Math.PI / 2); g.scale(1, .8, .72); return shaded(g, .1); }), s.collar || s.shirt, 0, 2, .02);
  if (s.badge) add(K.trunk, badge(s.badge[0]), s.badge[1], 0, s.hoodie ? 1.16 : 1.12, .5).scale.setScalar(s.hoodie ? .62 : .9);
  if (s.dungarees) { add(K.trunk, block(1.3, 1.0, .1, { r: .05 }), s.dungarees, 0, .62, .5); for (const x of [-1, 1]) { add(K.trunk, block(.24, 1.1, .08, { r: .04 }), s.dungarees, x * .56, 1.5, .5); add(K.trunk, ball(.08), '#ffe08a', x * .56, 1.02, .58); } }
  if (s.pack) {
    add(K.trunk, block(1.6, 1.7, .62, { r: .2 }), s.pack, 0, 1.05, -.86); add(K.trunk, block(1.2, .7, .2, { r: .09 }), s.pack, 0, .7, -1.2);
    for (const x of [-1, 1]) add(K.trunk, block(.24, 1.62, 1.2, { r: .08 }), s.pack, x * .74, 1.27, 0);
  }
  // head
  K.neck = group(K.trunk, 0, 1.98, 0); K.head = group(K.neck, 0, .63, 0);
  const b = .2, hh = HEAD.h / 2, pr = [[0, -hh]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pr.push([HEAD.r - b + b * Math.sin(a), -hh + b - b * Math.cos(a)]); } for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; pr.push([HEAD.r - b + b * Math.cos(a), hh - b + b * Math.sin(a)]); } pr.push([0, hh]);
  add(K.head, lathe('head', pr, 48, .12), skin);
  K.faceMat = new THREE.MeshStandardMaterial({ map: faceTexture('smile', s.face), transparent: true, depthWrite: false, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const fm = new THREE.Mesh(once('facegeo', () => new THREE.CylinderGeometry(HEAD.r + .004, HEAD.r + .004, .92, 30, 1, true, -62 * D, 124 * D)), K.faceMat); fm.position.y = -.03; fm.receiveShadow = true; K.head.add(fm);
  if (s.hair) HAIR[s.hair[0]](K.head, plastic(s.hair[1], { rough: .62 }));
  if (s.hat) HATS[s.hat[0]](K.head, plastic(s.hat[1], { rough: .7 }), s.hat[2] ? plastic(s.hat[2], { rough: .85 }) : null);
  if (s.glasses) for (const x of [-1, 1]) { add(K.head, once('rim', () => shaded(new THREE.TorusGeometry(.2, .035, 10, 30), .1)), s.glasses, x * .26, .1, .76, 0, x * 18); add(K.head, block(.05, .05, .6, { r: .02 }), s.glasses, x * .68, .12, .45, 0, x * -14); }
  // arms: sleeve block + hand block, with an elbow
  for (const [side, x] of [['L', -1], ['R', 1]]) {
    const sh = group(K.trunk, x * 1.475, 1.7, 0); K['arm' + side] = sh;
    add(sh, block(.93, 1.14, .98, { r: .13, y0: -.27, prof: s.hoodie ? [[0, .12], [.14, .15], [.22, .02], [1, 0]] : [[0, .07], [.1, .07], [.14, 0], [1, 0]] }), sleeve);
    if (s.sleeveBand) add(sh, block(.945, .2, .995, { r: .05 }), s.sleeveBand, 0, -.2, 0);
    const el = group(sh, 0, -.68, 0); K['elbow' + side] = el; add(el, block(.82, 1.02, .84, { r: .14, y0: -.38 }), skin);
    // legs: one bending block + shoe
    const leg = group(K.tilt, x * .505, 0, 0); K['leg' + side] = leg;
    const hip = new THREE.Bone(), knee = new THREE.Bone(); knee.position.y = -1; hip.add(knee);
    const mesh = new THREE.SkinnedMesh(legGeo(.97), plastic(s.skirt ? skin : s.pants)); mesh.add(hip); mesh.bind(new THREE.Skeleton([hip, knee])); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; leg.add(mesh);
    K['knee' + side] = knee;
    add(knee, block(1.02, .36, 1.12, { r: .12 }), s.shoes || '#f4f4f4', 0, -.83, .05); add(knee, block(1.06, .13, 1.17, { r: .06 }), s.sole || '#ffffff', 0, -.95, .05);
  }
  if (s.skirt) add(K.tilt, block(2.08, .95, 1.06, { r: .1, prof: [[0, .7], [1, 0]] }), s.skirt, 0, -.28, 0);
  K.root.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) o.frustumCulled = true; });
  return K;
}

// Enhanced makeKid supporting open zip-up long-sleeve jacket, jeans, accented sneakers, tee graphic, and HAIR.twoBlock.
// Delegates untouched characters straight to makeBaseKid(s).
export function makeKid(s) {
  const usesExt = Boolean(s.jacket || s.jeans || s.shoeAccent || s.shirtGraphic || (Array.isArray(s.hair) && s.hair[0] === 'twoBlock'));
  if (!usesExt) return makeBaseKid(s);

  const K = { spec: s, root: group(null) };
  const skin = s.skin || '#f5c79f';
  const shirt = s.stripe ? plastic('#ffffff', { map: stripes(s.shirt, s.stripe) }) : plastic(s.shirt, { rough: 0.62 });
  const sleeveBase = s.stripe ? plastic('#ffffff', { map: stripes(s.shirt, s.stripe, 3) }) : shirt;

  K.squash = group(K.root);
  K.tilt = group(K.squash, 0, 2, 0);
  K.trunk = group(K.tilt);

  if (s.jacket) {
    addJacketTorso(K.trunk, s, shirt);
  } else {
    add(K.trunk, block(2, 2, 1, { r: 0.13, y0: 1, seg: 4, prof: s.hoodie ? [[0, 0.1], [0.1, 0.13], [0.15, 0.01], [1, 0]] : [[0, 0.05], [0.05, 0.05], [0.08, 0], [1, 0]] }), shirt);
    if (s.shirtGraphic) {
      addShirtGraphic(K.trunk, s.shirtGraphic, 0.76, 1.05, 1.18, 0.504);
    }
    if (s.hoodie) {
      add(K.trunk, block(1.28, 0.58, 0.12, { r: 0.06, prof: [[0, 0.1], [1, -0.14]] }), shirt, 0, 0.6, 0.53);
      add(K.trunk, once('hood', () => { const g = new THREE.TorusGeometry(0.66, 0.2, 12, 40); g.rotateX(Math.PI / 2); g.scale(1, 0.8, 0.86); return shaded(g, 0.2); }), shirt, 0, 2.0, -0.04, -7);
      add(K.trunk, ball(0.5), shirt, 0, 1.92, -0.6).scale.set(1.35, 0.85, 0.7);
      for (const x of [-1, 1]) { add(K.trunk, tube(0.045, 0.62), s.string || '#ffffff', x * 0.3, 1.5, 0.53); add(K.trunk, ball(0.075), s.string || '#ffffff', x * 0.3, 1.17, 0.55); }
    } else {
      add(K.trunk, once('collar', () => { const g = new THREE.TorusGeometry(0.6, 0.075, 10, 36); g.rotateX(Math.PI / 2); g.scale(1, 0.8, 0.72); return shaded(g, 0.1); }), s.collar || s.shirt, 0, 2, 0.02);
    }
  }

  if (s.badge) add(K.trunk, badge(s.badge[0]), s.badge[1], 0, s.hoodie ? 1.16 : 1.12, 0.5).scale.setScalar(s.hoodie ? 0.62 : 0.9);
  if (s.dungarees) {
    add(K.trunk, block(1.3, 1.0, 0.1, { r: 0.05 }), s.dungarees, 0, 0.62, 0.5);
    for (const x of [-1, 1]) { add(K.trunk, block(0.24, 1.1, 0.08, { r: 0.04 }), s.dungarees, x * 0.56, 1.5, 0.5); add(K.trunk, ball(0.08), '#ffe08a', x * 0.56, 1.02, 0.58); }
  }
  if (s.pack) {
    add(K.trunk, block(1.6, 1.7, 0.62, { r: 0.2 }), s.pack, 0, 1.05, -0.86);
    add(K.trunk, block(1.2, 0.7, 0.2, { r: 0.09 }), s.pack, 0, 0.7, -1.2);
    for (const x of [-1, 1]) add(K.trunk, block(0.24, 1.62, 1.2, { r: 0.08 }), s.pack, x * 0.74, 1.27, 0);
  }

  // Head
  K.neck = group(K.trunk, 0, 1.98, 0);
  K.head = group(K.neck, 0, 0.63, 0);
  const b = 0.2, hh = HEAD.h / 2, pr = [[0, -hh]];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); pr.push([HEAD.r - b + b * Math.sin(a), -hh + b - b * Math.cos(a)]); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); pr.push([HEAD.r - b + b * Math.cos(a), hh - b + b * Math.sin(a)]); }
  pr.push([0, hh]);
  add(K.head, lathe('head', pr, 48, 0.12), skin);
  K.faceMat = new THREE.MeshStandardMaterial({
    map: faceTexture('smile', s.face),
    transparent: true,
    depthWrite: false,
    roughness: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const fm = new THREE.Mesh(once('facegeo', () => new THREE.CylinderGeometry(HEAD.r + 0.004, HEAD.r + 0.004, 0.92, 30, 1, true, -62 * D, 124 * D)), K.faceMat);
  fm.position.y = -0.03;
  fm.receiveShadow = true;
  K.head.add(fm);

  if (s.hair) {
    if (s.hair[0] === 'twoBlock') HAIR.twoBlock(K.head, s.hair[1], s.hair[2] || {});
    else HAIR[s.hair[0]](K.head, plastic(s.hair[1], { rough: 0.58 }), s.hair[2] || {});
  }
  if (s.hat) HATS[s.hat[0]](K.head, plastic(s.hat[1], { rough: 0.7 }), s.hat[2] ? plastic(s.hat[2], { rough: 0.85 }) : null);
  if (s.glasses) {
    for (const x of [-1, 1]) {
      add(K.head, once('rim', () => shaded(new THREE.TorusGeometry(0.2, 0.035, 10, 30), 0.1)), s.glasses, x * 0.26, 0.1, 0.76, 0, x * 18);
      add(K.head, block(0.05, 0.05, 0.6, { r: 0.02 }), s.glasses, x * 0.68, 0.12, 0.45, 0, x * -14);
    }
  }

  // Arms & legs
  const isLongJacket = Boolean(s.jacket && s.jacket.longSleeve !== false);
  const sleeveMat = s.jacket ? plastic(s.jacket.color || '#2563eb', { rough: 0.48 }) : sleeveBase;
  const cuffMat = s.jacket ? plastic(s.jacket.trim || '#1d4ed8', { rough: 0.62 }) : sleeveMat;

  for (const [side, x] of [['L', -1], ['R', 1]]) {
    if (isLongJacket) {
      addJacketArm(K.trunk, K, side, x, s, sleeveMat, cuffMat, skin);
    } else {
      const sh = group(K.trunk, x * 1.475, 1.7, 0);
      K['arm' + side] = sh;
      add(sh, block(0.93, 1.14, 0.98, { r: 0.13, y0: -0.27, prof: s.hoodie ? [[0, 0.12], [0.14, 0.15], [0.22, 0.02], [1, 0]] : [[0, 0.07], [0.1, 0.07], [0.14, 0], [1, 0]] }), sleeveMat);
      if (s.sleeveBand) add(sh, block(0.945, 0.2, 0.995, { r: 0.05 }), s.sleeveBand, 0, -0.2, 0);
      const el = group(sh, 0, -0.68, 0);
      K['elbow' + side] = el;
      add(el, block(0.82, 1.02, 0.84, { r: 0.14, y0: -0.38 }), skin);
    }

    // Legs: skinned bending block with uniform perimeter UVs for denim
    const leg = group(K.tilt, x * 0.505, 0, 0);
    K['leg' + side] = leg;
    const hip = new THREE.Bone(), knee = new THREE.Bone();
    knee.position.y = -1;
    hip.add(knee);
    const useJeans = Boolean(s.jeans && !s.skirt);
    const legMat = useJeans
      ? plastic('#ffffff', { map: denimTexture(s.jeans, side), rough: 0.68 })
      : plastic(s.skirt ? skin : s.pants);
    const mesh = new THREE.SkinnedMesh(useJeans ? jeansLegGeo(0.97) : legGeo(0.97), legMat);
    mesh.add(hip);
    mesh.bind(new THREE.Skeleton([hip, knee]));
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    leg.add(mesh);
    K['knee' + side] = knee;

    addSneaker(knee, x, s);
  }

  if (s.skirt) add(K.tilt, block(2.08, 0.95, 1.06, { r: 0.1, prof: [[0, 0.7], [1, 0]] }), s.skirt, 0, -0.28, 0);
  K.root.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) o.frustumCulled = true; });
  return K;
}

export function makePieces(s) {
  const K = makeKid(s), root = group(null), out = [];
  for (const [g, c, at, v, rest] of [
    [K.neck, [0, 0.63, 0], [0, 4.6, 0], [-0.75, 13.8, -0.9], [-34, 14, 8]],
    [K.trunk, [0, 1, 0], [0, 3, 0], [0.5, 9.6, -2.2], [-78, 8, 14]],
    [K.armL, [0, -0.5, 0], [-1.5, 3.2, 0], [-1.2, 12.2, -0.2], [20, 30, 84]],
    [K.armR, [0, -0.5, 0], [1.5, 3.2, 0], [2.5, 11.8, -0.8], [-30, -24, -72]],
    [K.legL, [0, -1, 0], [-0.5, 1, 0], [-1.5, 9.8, 3.2], [-68, 40, 10]],
    [K.legR, [0, -1, 0], [0.5, 1, 0], [-0.1, 9.2, 4.6], [-74, -52, 0]],
  ]) {
    const w = group(root), off = group(w, -c[0], -c[1], -c[2]);
    g.position.set(0, 0, 0);
    off.add(g);
    out.push({ w, at, v, rest });
  }
  return { root, parts: out, kid: K };
}
