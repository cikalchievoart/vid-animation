// Physical atmospheric scattering sky dome (Rayleigh + Henyey-Greenstein Mie) + aerial perspective fog.
import * as THREE from 'three';
import { D, clamp } from '../core/math.js';

export function makeAtmosphericSky(scene, { radius = 240 } = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-0.35, 0.68, 0.64).normalize() },
      uTurbidity: { value: 2.2 },
      uZenith: { value: new THREE.Color('#2d72d9') },
      uHorizon: { value: new THREE.Color('#c8e6ff') },
      uGround: { value: new THREE.Color('#7ca28b') },
      uSunColor: { value: new THREE.Color('#fff5dc') },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldDir;
      uniform vec3 uSunDir;
      uniform float uTurbidity;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunColor;

      float hgPhase(float cosTheta, float g) {
        float g2 = g * g;
        return (1.0 - g2) / (4.0 * 3.14159265 * pow(max(0.05, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunDir = normalize(uSunDir);
        float y = dir.y;
        float sunElev = clamp(sunDir.y, 0.0, 1.0);
        float mu = dot(dir, sunDir);

        // Rayleigh vertical gradient + optical depth near horizon
        float h = pow(1.0 - clamp(y, 0.0, 1.0), 2.4);
        vec3 rayleigh = mix(uZenith, uHorizon, h);

        // Sunset warm horizon band driven by sun elevation and forward angle
        float sunsetAmt = pow(1.0 - sunElev, 2.2);
        float azimGlow = pow(max(0.0, mu), 3.0) * smoothstep(-0.15, 0.4, 1.0 - abs(y));
        vec3 warmBand = mix(vec3(1.0, 0.56, 0.24), vec3(1.0, 0.29, 0.16), sunsetAmt * 0.65);
        rayleigh = mix(rayleigh, warmBand, clamp(h * sunsetAmt * 0.85 + azimGlow * sunsetAmt * 0.65, 0.0, 0.85));

        // Mie forward scattering aureole around sun
        float mie = hgPhase(mu, 0.78) * (0.14 + 0.08 * uTurbidity);
        vec3 mieCol = uSunColor * mie * mix(0.95, 1.55, sunsetAmt);

        // Crisp glowing solar disc for bloom
        float disc = smoothstep(0.9986, 0.9996, mu) * 2.8;
        float halo = pow(max(0.0, mu), 32.0) * 0.42;

        vec3 skyCol = rayleigh + mieCol + uSunColor * (disc + halo) * smoothstep(-0.04, 0.06, y);

        // Ground hemisphere reflection below horizon
        float below = smoothstep(0.02, -0.18, y);
        skyCol = mix(skyCol, uGround, below);

        gl_FragColor = vec4(skyCol, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  scene.add(mesh);

  const fog = new THREE.FogExp2('#c8e6ff', 0.0042);
  scene.fog = fog;

  const sunDir = new THREE.Vector3();
  const cZenithDay = new THREE.Color('#276ed6');
  const cZenithGold = new THREE.Color('#3b559e');
  const cZenithSunset = new THREE.Color('#423878');
  const cHorizDay = new THREE.Color('#cbe8ff');
  const cHorizGold = new THREE.Color('#ffd3a1');
  const cHorizSunset = new THREE.Color('#ff9d6b');
  const cSunDay = new THREE.Color('#fff5dc');
  const cSunGold = new THREE.Color('#ffcf86');
  const cSunSunset = new THREE.Color('#ff9e5c');
  const cTmp = new THREE.Color();

  function update(t, elevDeg = 42, azimDeg = -28, turbidity = 2.2, stage = null) {
    const el = elevDeg * D;
    const az = azimDeg * D;
    sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
    mat.uniforms.uSunDir.value.copy(sunDir);
    mat.uniforms.uTurbidity.value = turbidity;
    mat.uniforms.uTime.value = t;

    const kGold = clamp((38 - elevDeg) / 22);
    const kSunset = clamp((18 - elevDeg) / 10);

    mat.uniforms.uZenith.value.copy(cZenithDay).lerp(cZenithGold, kGold).lerp(cZenithSunset, kSunset);
    mat.uniforms.uHorizon.value.copy(cHorizDay).lerp(cHorizGold, kGold).lerp(cHorizSunset, kSunset);
    mat.uniforms.uSunColor.value.copy(cSunDay).lerp(cSunGold, kGold).lerp(cSunSunset, kSunset);

    fog.color.copy(mat.uniforms.uHorizon.value);
    fog.density = 0.0036 + kGold * 0.0014 + kSunset * 0.001;

    if (stage) {
      stage.sun.color.copy(mat.uniforms.uSunColor.value);
      stage.sun.intensity = 1.85 - kSunset * 0.18;
      stage.hemi.color.copy(cTmp.set('#e8f4ff')).lerp(mat.uniforms.uHorizon.value, 0.35);
      stage.hemi.intensity = 1.28 - kSunset * 0.2;
      if (stage.camera) {
        mesh.position.copy(stage.camera.position);
      }
      stage.sun.position.copy(sunDir).multiplyScalar(54);
    }
    return sunDir;
  }

  return { mesh, sunDir, fog, update };
}
