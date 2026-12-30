// Renderer look: soft bright light, soft shadows, and a small bloom glow on highlights.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { W, H } from './math.js';

export function makeStage({ sky = '#bfe3ff', sunFrom = [-8, 22, 17], sun = 1.85, hemi = 1.3, ground = '#e6cfae', shadow = [-12, 12, 16, -22], glow = .55, env = .32 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(sky);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .05).texture; scene.environmentIntensity = env;
  const camera = new THREE.PerspectiveCamera(58, W / H, .2, 260);
  const hemiL = new THREE.HemisphereLight(0xffffff, new THREE.Color(ground), hemi); scene.add(hemiL);
  const sunL = new THREE.DirectionalLight(0xfff2dc, sun); sunL.castShadow = true; sunL.shadow.mapSize.set(3072, 3072);
  const [l, r, tp, b] = shadow; Object.assign(sunL.shadow.camera, { left: l, right: r, top: tp, bottom: b, near: 1, far: 90 });
  sunL.shadow.bias = -.0006; sunL.shadow.normalBias = .05; sunL.shadow.radius = 5;
  sunL.position.set(...sunFrom).multiplyScalar(1.4); scene.add(sunL, sunL.target);
  // post: render in linear light, blur what is brighter than white, add it back, soft shoulder
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const mk = (k) => new THREE.WebGLRenderTarget(W / k, H / k, { type: THREE.HalfFloatType, depthBuffer: false });
  const q = [mk(4), mk(4), mk(10), mk(10)];
  const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 v; uniform sampler2D a, b, c; uniform vec2 d; uniform float k;' + fs, uniforms: u, depthTest: false, depthWrite: false });
  const U = () => ({ a: { value: null }, b: { value: null }, c: { value: null }, d: { value: new THREE.Vector2() }, k: { value: glow } });
  const bright = pass('void main(){ vec3 x = texture2D(a, v).rgb; float m = max(x.r, max(x.g, x.b)); gl_FragColor = vec4(min(x, vec3(4.)) * smoothstep(1.25, 2.2, m), 1.); }', U());
  const blur = pass('void main(){ vec3 s = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.); s += texture2D(a, v + d * float(i)).rgb * g; w += g; } gl_FragColor = vec4(s / w, 1.); }', U());
  const final = pass(`vec3 enc(vec3 x){ return mix(x * 12.92, 1.055 * pow(x, vec3(1. / 2.4)) - .055, step(.0031308, x)); }
    void main(){ vec3 x = texture2D(a, v).rgb + (texture2D(b, v).rgb * .5 + texture2D(c, v).rgb * .75) * k;
      x = mix(x, .8 + .2 * (1. - exp(-(x - .8) / .2 * .62)) , step(.8, x));
      vec2 q = v - .5; x *= 1. - .22 * dot(q, q);
      gl_FragColor = vec4(enc(clamp(x, 0., 1.)), 1.); }`, U());
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), final); quad.frustumCulled = false;
  const ps = new THREE.Scene(); ps.add(quad); const pc = new THREE.Camera();
  const run = (m, to, a, b, c, dx = 0, dy = 0) => { quad.material = m; m.uniforms.a.value = a; m.uniforms.b.value = b; m.uniforms.c.value = c; m.uniforms.d.value.set(dx, dy); renderer.setRenderTarget(to); renderer.render(ps, pc); };
  const render = () => {
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    run(bright, q[0], rt.texture);
    run(blur, q[1], q[0].texture, null, null, 4 / W, 0); run(blur, q[0], q[1].texture, null, null, 0, 4 / H);
    run(blur, q[3], q[0].texture, null, null, 10 / W, 0); run(blur, q[2], q[3].texture, null, null, 0, 10 / H);
    run(blur, q[3], q[2].texture, null, null, 16 / W, 0); run(blur, q[2], q[3].texture, null, null, 0, 16 / H);
    run(final, null, rt.texture, q[0].texture, q[2].texture);
  };
  return { renderer, scene, camera, sun: sunL, hemi: hemiL, render };
}
