// Episode scene module for "__TITLE__".
// Everything inside renderAt(t) must be a pure deterministic function of time t.
import {
  makeStage,
  makeStudioSet,
  makeMainCharacter,
  pose,
  POSES,
  caption,
} from '@roblox';

export function createScene({ spec, duration }) {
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

  makeStudioSet(scene);

  const miko = makeMainCharacter();
  scene.add(miko.root);

  const titleCap = caption((spec.title || 'MIKO').toUpperCase(), {
    t0: 0,
    t1: duration + 0.1,
    x: 540,
    y: 255,
    size: 84,
    hit: 1.12,
  });

  return function renderAt(t) {
    pose(miko, { ...POSES.stand(t), yaw: Math.sin(t * 1.2) * 14, face: 'smile' });
    camera.position.set(0, 3.25, 10.6);
    camera.lookAt(0, 2.25, 0);
    stage.render();

    titleCap(t);
  };
}
