// Deterministic GPU particle system driven purely by uTime (safe for arbitrary HyperFrames seek).
import * as THREE from 'three';
import { TAU, rng } from '../core/math.js';

// events: [{ kind: 'sparkle'|'dust'|'wind', at: [x,y,z], t0, count, power, spread, color }]
export function makeGpuParticles(scene, { events = [], ambientCount = 240, seed = 42 } = {}) {
  const r = rng(seed);
  const origins = [];
  const vels = [];
  const timings = []; // [t0, life, size, seed]
  const types = [];   // 0=ambient mote, 1=sparkle, 2=dust, 3=wind streak
  const colors = [];

  const pushP = (type, ox, oy, oz, vx, vy, vz, t0, life, size, colHex) => {
    origins.push(ox, oy, oz);
    vels.push(vx, vy, vz);
    timings.push(t0, life, size, r() * 100);
    types.push(type);
    const c = new THREE.Color(colHex);
    colors.push(c.r, c.g, c.b);
  };

  // Ambient sunlit drifting dust/pollen motes (always alive, rise faster when floatBoost > 0)
  for (let i = 0; i < ambientCount; i++) {
    pushP(
      0,
      (r() - 0.5) * 46,
      0.6 + r() * 26,
      (r() - 0.5) * 58,
      (r() - 0.5) * 0.6,
      0.25 + r() * 0.65,
      (r() - 0.5) * 0.6,
      0,
      10,
      0.16 + r() * 0.22,
      r() > 0.35 ? '#fff7d6' : '#c6f0ff',
    );
  }

  for (const ev of events) {
    const [x, y, z] = ev.at;
    const n = ev.count ?? 40;
    const pw = ev.power ?? 1;
    const sp = ev.spread ?? 2.2;
    const t0 = ev.t0 ?? 0;

    if (ev.kind === 'sparkle') {
      const col = ev.color || '#ffe066';
      for (let i = 0; i < n; i++) {
        const a = r() * TAU;
        const rad = r() * sp;
        const col2 = i % 3 === 0 ? '#7de8ff' : i % 3 === 1 ? '#ffffff' : col;
        pushP(
          1,
          x + Math.cos(a) * rad,
          y + (r() - 0.2) * 1.2,
          z + Math.sin(a) * rad,
          Math.cos(a) * (0.4 + r() * 1.1) * pw,
          (1.8 + r() * 3.4) * pw,
          Math.sin(a) * (0.4 + r() * 1.1) * pw,
          t0 + r() * 0.35,
          1.3 + r() * 1.2,
          0.32 + r() * 0.42,
          col2,
        );
      }
    } else if (ev.kind === 'dust') {
      const col = ev.color || '#f4ead8';
      for (let i = 0; i < n; i++) {
        const a = r() * TAU;
        const rad = (0.3 + r() * 0.9) * sp;
        pushP(
          2,
          x + Math.cos(a) * rad,
          y + r() * 0.35,
          z + Math.sin(a) * rad,
          Math.cos(a) * (2.6 + r() * 4.5) * pw,
          (0.6 + r() * 1.8) * pw,
          Math.sin(a) * (2.6 + r() * 4.5) * pw,
          t0 + r() * 0.08,
          0.55 + r() * 0.65,
          0.65 + r() * 0.95,
          col,
        );
      }
    } else if (ev.kind === 'wind') {
      const col = ev.color || '#eef8ff';
      for (let i = 0; i < n; i++) {
        pushP(
          3,
          x + (r() - 0.5) * sp * 2.0,
          y + (r() - 0.5) * sp * 1.2,
          z + (r() - 0.5) * sp * 2.0,
          (r() - 0.5) * 1.5,
          -1.2 - r() * 1.4,
          (8.0 + r() * 9.0) * pw,
          t0 + r() * 1.2,
          0.55 + r() * 0.55,
          0.26 + r() * 0.28,
          col,
        );
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(origins, 3));
  geo.setAttribute('aOrigin', new THREE.Float32BufferAttribute(origins, 3));
  geo.setAttribute('aVel', new THREE.Float32BufferAttribute(vels, 3));
  geo.setAttribute('aTiming', new THREE.Float32BufferAttribute(timings, 4));
  geo.setAttribute('aType', new THREE.Float32BufferAttribute(types, 1));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uFloatBoost: { value: 0 },
      uPixelScale: { value: 920 },
    },
    vertexShader: `
      attribute vec3 aOrigin;
      attribute vec3 aVel;
      attribute vec4 aTiming; // t0, life, size, seed
      attribute float aType;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uFloatBoost;
      uniform float uPixelScale;
      varying float vAlpha;
      varying float vType;
      varying vec3 vColor;

      void main() {
        vType = aType;
        vColor = aColor;
        float t0 = aTiming.x;
        float life = aTiming.y;
        float size = aTiming.z;
        float sd = aTiming.w;
        vec3 pos = aOrigin;
        float alpha = 0.0;

        if (aType < 0.5) {
          // ambient drifting mote
          float cyc = mod(uTime * (0.65 + uFloatBoost * 2.2) + sd, 12.0) / 12.0;
          pos.y = mod(aOrigin.y + uTime * (aVel.y + uFloatBoost * 3.8), 28.0);
          pos.x += sin(uTime * 0.7 + sd) * 0.85;
          pos.z += cos(uTime * 0.55 + sd * 1.3) * 0.85;
          alpha = (0.35 + 0.45 * uFloatBoost) * sin(cyc * 3.14159);
          size *= (1.0 + uFloatBoost * 0.7);
        } else {
          float age = uTime - t0;
          if (age > 0.0 && age < life) {
            float k = age / life;
            if (aType < 1.5) {
              // anti-gravity sparkle burst
              pos += aVel * age + vec3(sin(age * 5.0 + sd) * 0.35, 0.9 * age * age, cos(age * 4.5 + sd) * 0.35);
              alpha = sin(k * 3.14159) * (1.0 - 0.35 * k) * (0.75 + 0.25 * sin(uTime * 18.0 + sd));
            } else if (aType < 2.5) {
              // dust shockwave ring
              float e = 1.0 - exp(-3.4 * k);
              pos += aVel * e * 0.55 + vec3(0.0, 0.8 * k, 0.0);
              alpha = (1.0 - k) * (1.0 - k) * 0.62;
              size *= (0.75 + 1.5 * k);
            } else {
              // wind speed streak
              pos += aVel * age;
              alpha = sin(k * 3.14159) * 0.55;
            }
          }
        }

        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = max(1.0, -mv.z);
        gl_PointSize = clamp(size * uPixelScale / dist, 1.5, 96.0);
        vAlpha = alpha;
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      varying float vType;
      varying vec3 vColor;
      void main() {
        if (vAlpha <= 0.01) discard;
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p) * 2.0;
        if (d > 1.0) discard;
        float shape = 0.0;
        if (vType > 0.5 && vType < 1.5) {
          // crisp 4-point star sparkle
          float core = exp(-d * d * 5.5);
          float cross = max(exp(-abs(p.x) * 18.0 - abs(p.y) * 3.8), exp(-abs(p.y) * 18.0 - abs(p.x) * 3.8));
          shape = clamp(core + cross * 0.9, 0.0, 1.0);
        } else if (vType > 2.5) {
          // elongated wind streak
          float streak = exp(-p.x * p.x * 26.0 - p.y * p.y * 4.0);
          shape = streak;
        } else {
          // soft glowing puff/mote
          shape = smoothstep(1.0, 0.15, d);
        }
        gl_FragColor = vec4(vColor * (vType < 1.5 ? 1.45 : 1.0), vAlpha * shape);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  scene.add(points);

  return {
    points,
    update(t, floatBoost = 0) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uFloatBoost.value = floatBoost;
    },
  };
}
