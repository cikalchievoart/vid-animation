// Clean bright studio stage with gradient backdrop, circular pedestal, and rear-right rim light.
import * as THREE from 'three';
import { once, shaded, tube, add, group, paint } from '../core/geometry.js';

export function makeStudioSet(scene, {
  accentColor = '#2563eb',
  floorColor = '#e6edf5',
  pedestalTopColor = '#f8fafc',
  pedestalBaseColor = '#cbd5e1',
  backdropTop = '#dbeafe',
  backdropMid = '#eef3f9',
  backdropBot = '#e6edf5',
  rimColor = '#dceaff',
  rimIntensity = 0.9,
} = {}) {
  const studioFloor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 64),
    new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.92, metalness: 0 })
  );
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -0.36;
  studioFloor.receiveShadow = true;
  scene.add(studioFloor);

  const backdropTex = paint(512, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, backdropTop);
    grad.addColorStop(0.55, backdropMid);
    grad.addColorStop(1, backdropBot);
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

  // Pedestal top sits cleanly at y = 0 so feet rest on it
  const pedestal = group(scene, 0, 0, 0);
  add(pedestal, tube(2.6, 0.24, { seg: 64, shade: 0.08 }), pedestalTopColor, 0, -0.12, 0);
  add(pedestal, tube(2.8, 0.14, { seg: 64, shade: 0.1 }), pedestalBaseColor, 0, -0.30, 0);
  // Thin accent rim ring
  add(pedestal, once('ped_ring', () => {
    const g = new THREE.TorusGeometry(2.6, 0.045, 10, 72);
    g.rotateX(Math.PI / 2);
    return shaded(g, 0.05);
  }), accentColor, 0, -0.02, 0);

  // Soft subtle rim light from rear-right to separate dark hair from studio backdrop
  const rimLight = new THREE.DirectionalLight(rimColor, rimIntensity);
  rimLight.position.set(10, 9, -12);
  scene.add(rimLight);

  return { studioFloor, backdrop, pedestal, rimLight };
}
