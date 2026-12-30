// Unified hair and hat registries combining built-in /roblox styles with custom PBR hair styles.
import { HEAD, hairCap } from './strand-geometry.js';
import { BASE_HAIR, HATS } from './base-styles.js';
import { twoBlockHair } from './two-block.js';

export { HEAD, hairCap, HATS, twoBlockHair };
export const HAIR = {
  ...BASE_HAIR,
  twoBlock: twoBlockHair,
};
