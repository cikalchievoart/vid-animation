// Volumetric clouds: overhead GLSL raymarched FBM slab + 3D drifting cloud banks houses can fly through.
import * as THREE from 'three';
import { rng } from '../core/math.js';

const CLOUD_NOISE_GLSL = `
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  float vnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = hash31(i + vec3(0,0,0));
    float n100 = hash31(i + vec3(1,0,0));
    float n010 = hash31(i + vec3(0,1,0));
    float n110 = hash31(i + vec3(1,1,0));
    float n001 = hash31(i + vec3(0,0,1));
    float n101 = hash31(i + vec3(1,0,1));
    float n011 = hash31(i + vec3(0,1,1));
    float n111 = hash31(i + vec3(1,1,1));
    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }
  float fbm3(vec3 p) {
    float s = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      s += a * vnoise(p);
      p = p * 2.03 + vec3(1.7, 9.2, 4.1);
      a *= 0.5;
    }
    return s;
  }
`;

export function makeVolumetricClouds(scene, { seed = 2027, altitude = 28 } = {}) {
  const grp = new THREE.Group();
  scene.add(grp);

  // Layer 1: Overhead raymarched volumetric cloud deck (14-step FBM march + Beer-Lambert + HG scattering)
  const deckMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.35, 0.68, 0.64).normalize() },
      uSunCol: { value: new THREE.Color('#fff6e5') },
      uShadowCol: { value: new THREE.Color('#8ea9cc') },
      uDensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uShadowCol;
      uniform float uDensity;
      ${CLOUD_NOISE_GLSL}

      float sampleCloud(vec3 p, float hNorm) {
        vec3 q = p * 0.022 + vec3(uTime * 0.025, 0.0, uTime * 0.014);
        float n = fbm3(q);
        float shape = smoothstep(0.0, 0.25, hNorm) * smoothstep(1.0, 0.55, hNorm);
        return max(0.0, (n - 0.44) * 2.15) * shape * uDensity;
      }

      void main() {
        vec3 ro = cameraPosition;
        vec3 rd = normalize(vWorldPos - ro);
        float distFade = 1.0 - smoothstep(110.0, 170.0, length(vUv - 0.5) * 340.0);
        if (distFade <= 0.01) discard;

        // 14-step local march through cloud slab depth
        float T = 1.0;
        vec3 lightAcc = vec3(0.0);
        float cosTheta = dot(rd, normalize(uSunDir));
        float g = 0.62;
        float hg = (1.0 - g * g) / (4.0 * 3.14159 * pow(max(0.08, 1.0 + g * g - 2.0 * g * cosTheta), 1.5));
        float scatter = 0.45 + min(1.8, hg * 2.2);

        for (int i = 0; i < 12; i++) {
          float h = (float(i) + 0.5) / 12.0;
          vec3 p = vWorldPos + rd * (h * 18.0 - 9.0);
          float d = sampleCloud(p, h);
          if (d > 0.002) {
            // 1 shadow sample toward sun
            float sd = sampleCloud(p + normalize(uSunDir) * 6.0, clamp(h + 0.28, 0.0, 1.0));
            float sunLight = exp(-sd * 2.4) * scatter;
            vec3 c = mix(uShadowCol, uSunCol * 1.15, clamp(sunLight * 0.72 + h * 0.35, 0.0, 1.0));
            float alpha = 1.0 - exp(-d * 0.52);
            lightAcc += T * c * alpha;
            T *= (1.0 - alpha);
            if (T < 0.06) break;
          }
        }

        float a = clamp((1.0 - T) * distFade, 0.0, 0.92);
        if (a < 0.01) discard;
        gl_FragColor = vec4(lightAcc / max(a, 0.001), a);
      }
    `,
  });

  const deck = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), deckMat);
  deck.rotation.x = Math.PI / 2;
  deck.position.set(0, altitude + 20, -10);
  deck.frustumCulled = false;
  deck.renderOrder = -2;
  grp.add(deck);

  // Layer 2: 3D volumetric cloud banks positioned around corridor (y = 18..36) for houses to breach
  const puffMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.35, 0.68, 0.64).normalize() },
      uSunCol: { value: new THREE.Color('#fff6e5') },
      uShadowCol: { value: new THREE.Color('#8ea9cc') },
      uDensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vPosW;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPosW = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vNormalW;
      varying vec3 vPosW;
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uShadowCol;
      uniform float uDensity;
      ${CLOUD_NOISE_GLSL}

      void main() {
        vec3 n = normalize(vNormalW);
        vec3 v = normalize(cameraPosition - vPosW);
        float ndotv = max(0.0, dot(n, v));
        float edge = pow(ndotv, 1.45);
        float noise = fbm3(vPosW * 0.16 + vec3(uTime * 0.08, 0.0, uTime * 0.05));
        float ndotl = dot(n, normalize(uSunDir)) * 0.5 + 0.5;
        float silver = pow(max(0.0, dot(-v, normalize(uSunDir))), 5.0) * (1.0 - ndotv) * 0.85;
        vec3 col = mix(uShadowCol, uSunCol * 1.12, smoothstep(0.18, 0.92, ndotl * 0.78 + noise * 0.35)) + uSunCol * silver;
        float a = clamp(edge * smoothstep(0.24, 0.78, noise + 0.15) * 0.72 * uDensity, 0.0, 0.82);
        if (a < 0.02) discard;
        gl_FragColor = vec4(col, a);
      }
    `,
  });

  const puffGeo = new THREE.IcosahedronGeometry(1, 3);
  const r = rng(seed);
  const clusters = [
    [-28, 25, -42, 1.5], [26, 28, -48, 1.7], [0, 31, -56, 2.0],
    [-24, 22, -16, 1.25], [25, 23, -12, 1.3], [-16, 30, 8, 1.35],
    [18, 27, 12, 1.25], [-38, 34, -22, 1.8], [38, 33, -28, 1.75],
    [-8, 35, -34, 1.4], [10, 34, -24, 1.45],
  ];
  const banks = [];
  for (const [cx, cy, cz, sc] of clusters) {
    const bank = new THREE.Group();
    bank.position.set(cx, cy, cz);
    bank.userData = { baseX: cx, baseY: cy, speed: 0.25 + r() * 0.25, phase: r() * 6.28 };
    const lobes = 5 + Math.floor(r() * 3);
    for (let i = 0; i < lobes; i++) {
      const m = new THREE.Mesh(puffGeo, puffMat);
      const sx = (3.4 + r() * 2.8) * sc;
      const sy = (1.6 + r() * 1.4) * sc;
      const sz = (2.8 + r() * 2.4) * sc;
      m.scale.set(sx, sy, sz);
      m.position.set((r() - 0.5) * 9.5 * sc, (r() - 0.5) * 1.8 * sc, (r() - 0.5) * 4.5 * sc);
      m.renderOrder = 3;
      bank.add(m);
    }
    grp.add(bank);
    banks.push(bank);
  }

  function update(t, sunDir, sunColor, shadowColor, density = 1.0) {
    for (const mat of [deckMat, puffMat]) {
      mat.uniforms.uTime.value = t;
      if (sunDir) mat.uniforms.uSunDir.value.copy(sunDir);
      if (sunColor) mat.uniforms.uSunCol.value.copy(sunColor);
      if (shadowColor) mat.uniforms.uShadowCol.value.copy(shadowColor);
      mat.uniforms.uDensity.value = density;
    }
    for (const b of banks) {
      b.position.x = b.userData.baseX + Math.sin(t * 0.08 + b.userData.phase) * 3.5;
      b.position.y = b.userData.baseY + Math.cos(t * 0.22 + b.userData.phase) * 0.45;
    }
  }

  return { group: grp, update };
}
