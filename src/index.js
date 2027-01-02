// Public @roblox facade for episode scenes.
export * as THREE from 'three';

export {
  W, H, D, TAU,
  clamp, lerp, smooth, easeOut, easeIn, back, wobble, rng, track, deepMerge,
} from './core/math.js';

export {
  once, shaded, block, ball, tube, lathe, plastic, glowing, add, group, paint, mergeGeos,
} from './core/geometry.js';

export {
  pbrAsphalt, pbrSidewalk, pbrBrick, pbrClapboard, pbrRoofTiles, pbrWoodPlanks, pbrMetal, pbrGrass,
  makePBRMaterial,
} from './core/pbr.js';

export { makeStage } from './core/stage.js';
export { INK, FACES, faceTexture } from './core/faces.js';
export { setFace, REST, pose, mix, POSES, hopPath, popPieces } from './core/poses.js';
export { SAFE_ZONE, caption, onScreen } from './core/captions.js';

export { HEAD, hairCap, HAIR, HATS, twoBlockHair } from './domain/hair/index.js';
export { BADGE, badge, stripes } from './domain/clothing/badges.js';
export { legGeo, jeansLegGeo, denimTexture, addJeansWaistband } from './domain/clothing/jeans.js';
export { addJacketTorso, addJacketArm } from './domain/clothing/jacket.js';
export { addSneaker } from './domain/clothing/sneakers.js';
export { SHIRT_GRAPHICS, shirtGraphicTexture, addShirtGraphic } from './domain/clothing/graphics/index.js';

export {
  makeBaseKid, makeKid, makePieces,
  initCharacters, getCharacters, getCharacterPreset, makeCharacter, makeMainCharacter,
} from './domain/characters/index.js';

export {
  makeStudioSet,
  PROPS, makeStreet, CHALK, chalk, chalkboard, makeRoom,
  makeLava, makeBreakingFloor, makeSplash, makePuffs, makePapers,
  makeAtmosphericSky, makeVolumetricClouds, makeGpuParticles,
  makeRichHouse, makeMailbox, makeFlowerPot, makeSedan, makeSportsCar, makeSchoolBus,
  makeParkBench, makeLamppost, makeRichTree, makeClothesline, makeMiniSoccerField,
  makeMoneyStack, makeMoneyWave, makeWifiRouter, makeBroom, makeDishCounter,
  makePiggyBank, makeTupperwareTable, makeMegaphone, makeSmartphone,
  makeNeighborhood,
} from './world/index.js';
