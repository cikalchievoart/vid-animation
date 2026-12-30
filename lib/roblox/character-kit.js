// Reusable /roblox character extension kit (non-invasive to .agents/skills/roblox/template.html).
// Provides HAIR.twoBlock, open zip-up long-sleeve jacket, denim jeans textures, accented sneakers,
// and helpers makeCharacter(name, overrides) / makeMainCharacter(overrides).

function deepMerge(base, over) {
  if (!over || typeof over !== 'object' || Array.isArray(over)) return over === undefined ? base : over;
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const k of Object.keys(over)) {
    const bv = base ? base[k] : undefined;
    const ov = over[k];
    if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      out[k] = deepMerge(bv, ov);
    } else {
      out[k] = ov;
    }
  }
  return out;
}

export function installCharacterKit(ctx) {
  const {
    THREE, D, TAU, clamp, lerp, smooth, shaded,
    block, ball, tube, lathe, plastic, add, group, paint, once,
    HEAD, HAIR, HATS, legGeo, badge, stripes, faceTexture,
    makeBaseKid, CHARACTERS = {},
  } = ctx;

  // Deterministic PRNG for procedural hair fiber & barber fade textures (never Math.random()).
  function hashRng(seed) {
    let s = seed | 0;
    return () => {
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Build PBR hair strand materials (colorMap, bumpMap, roughnessMap) with 3 depth tiers.
  function hairStrandMaterials(baseHex = '#1e1d22') {
    return once('hair_pbr_' + baseHex, () => {
      const base = new THREE.Color(baseHex);
      const rootCol = base.clone().multiplyScalar(0.55);
      const darkCol = base.clone().multiplyScalar(0.76);
      const midCol = base.clone();
      const liftCol = base.clone().lerp(new THREE.Color('#6b7280'), 0.22);
      const sheenCol = base.clone().lerp(new THREE.Color('#9ca3af'), 0.42);
      const hex = (c) => '#' + c.getHexString();

      const W = 512, H = 512;
      const r = hashRng(4207);

      // 1) Color map (sRGB): longitudinal silky hair fibers + root AO + mid-shaft sheen band + dark margins
      const colorMap = paint(W, H, (g) => {
        const bg = g.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0.0, hex(rootCol));
        bg.addColorStop(0.18, hex(darkCol));
        bg.addColorStop(0.45, hex(midCol));
        bg.addColorStop(0.78, hex(darkCol));
        bg.addColorStop(1.0, hex(rootCol));
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);

        // 190 fine longitudinal hair fibers
        for (let i = 0; i < 190; i++) {
          const x = (i / 190) * W + (r() - 0.5) * 3.5;
          const lw = 1.2 + r() * 2.8;
          const pick = r();
          const col = pick < 0.34 ? darkCol : pick < 0.78 ? midCol : liftCol;
          const wave = (r() - 0.5) * 7;
          g.strokeStyle = hex(col);
          g.globalAlpha = 0.28 + r() * 0.44;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(x, 0);
          g.bezierCurveTo(x + wave, H * 0.33, x - wave * 0.6, H * 0.66, x + wave * 0.3, H);
          g.stroke();
        }
        g.globalAlpha = 1;

        // Soft anisotropic silky sheen band across upper mid-shaft
        const sheen = g.createLinearGradient(0, H * 0.22, 0, H * 0.58);
        sheen.addColorStop(0.0, 'rgba(200,210,230,0)');
        sheen.addColorStop(0.42, `rgba(${Math.round(sheenCol.r * 255)},${Math.round(sheenCol.g * 255)},${Math.round(sheenCol.b * 255)},0.34)`);
        sheen.addColorStop(0.62, 'rgba(220,228,242,0.16)');
        sheen.addColorStop(1.0, 'rgba(200,210,230,0)');
        g.fillStyle = sheen;
        g.fillRect(0, H * 0.22, W, H * 0.36);

        // Break up sheen band with crisp fine strands
        for (let i = 0; i < 60; i++) {
          const x = r() * W;
          g.strokeStyle = hex(rootCol);
          g.globalAlpha = 0.18 + r() * 0.25;
          g.lineWidth = 1.0 + r() * 2.0;
          g.beginPath();
          g.moveTo(x, H * 0.18);
          g.lineTo(x + (r() - 0.5) * 5, H * 0.66);
          g.stroke();
        }
        g.globalAlpha = 1;

        // Edge AO margins (u near 0 and 1) for clear sculpted lock separation
        const edgeL = g.createLinearGradient(0, 0, W * 0.18, 0);
        edgeL.addColorStop(0, 'rgba(6,6,10,0.58)');
        edgeL.addColorStop(1, 'rgba(6,6,10,0)');
        g.fillStyle = edgeL;
        g.fillRect(0, 0, W * 0.18, H);

        const edgeR = g.createLinearGradient(W, 0, W * 0.82, 0);
        edgeR.addColorStop(0, 'rgba(6,6,10,0.58)');
        edgeR.addColorStop(1, 'rgba(6,6,10,0)');
        g.fillStyle = edgeR;
        g.fillRect(W * 0.82, 0, W * 0.18, H);
      });

      // 2) Bump map (linear): longitudinal fiber ridges for directional & studio light catch
      const rb = hashRng(4211);
      const bumpMap = paint(W, H, (g) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 240; i++) {
          const x = (i / 240) * W + (rb() - 0.5) * 2.5;
          const v = Math.round(52 + rb() * 165);
          const wave = (rb() - 0.5) * 6;
          g.strokeStyle = `rgb(${v},${v},${v})`;
          g.globalAlpha = 0.55 + rb() * 0.4;
          g.lineWidth = 1.4 + rb() * 2.4;
          g.beginPath();
          g.moveTo(x, 0);
          g.bezierCurveTo(x + wave, H * 0.35, x - wave * 0.5, H * 0.7, x, H);
          g.stroke();
        }
        g.globalAlpha = 1;
      });
      bumpMap.colorSpace = THREE.NoColorSpace;

      // 3) Roughness map (linear): silkier mid-shaft sheen (0.36), more matte root/tips (0.72)
      const rr = hashRng(4219);
      const roughnessMap = paint(W, H, (g) => {
        const rg = g.createLinearGradient(0, 0, 0, H);
        rg.addColorStop(0.0, '#c0c0c0');
        rg.addColorStop(0.24, '#888888');
        rg.addColorStop(0.42, '#5c5c5c');
        rg.addColorStop(0.62, '#808080');
        rg.addColorStop(1.0, '#b8b8b8');
        g.fillStyle = rg;
        g.fillRect(0, 0, W, H);
        for (let i = 0; i < 120; i++) {
          const x = rr() * W;
          const v = Math.round(90 + rr() * 90);
          g.strokeStyle = `rgba(${v},${v},${v},0.35)`;
          g.lineWidth = 1.5 + rr() * 2.5;
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x + (rr() - 0.5) * 4, H);
          g.stroke();
        }
      });
      roughnessMap.colorSpace = THREE.NoColorSpace;

      const mkMat = (tint, roughMult, bumpScale) => new THREE.MeshStandardMaterial({
        color: tint,
        map: colorMap,
        bumpMap,
        bumpScale,
        roughnessMap,
        roughness: roughMult,
        metalness: 0.04,
        vertexColors: true,
        envMapIntensity: 0.9,
      });

      return {
        deepMat: mkMat('#cfd2da', 1.08, 0.022),
        mainMat: mkMat('#ffffff', 0.96, 0.028),
        accentMat: mkMat('#e6e9f2', 0.88, 0.032),
        coreMat: new THREE.MeshStandardMaterial({ color: rootCol.clone().multiplyScalar(0.92), roughness: 0.88, metalness: 0 }),
      };
    });
  }

  // Transparent barber taper fade texture for the shaved undercut sides & nape.
  // u=0/1: back (-z), u=0.25/0.75: sides (±x), u=0.50: front (+z). v=1 top -> v=0 bottom.
  function undercutFadeMaterial(underHex = '#232229') {
    return once('uc_fade_mat_' + underHex, () => {
      const col = new THREE.Color(underHex);
      const dark = col.clone().multiplyScalar(0.68);
      const light = col.clone().lerp(new THREE.Color('#5b5d66'), 0.28);
      const r = hashRng(8803);

      const map = paint(512, 256, (g, w, h) => {
        // Vertical density fade: solid clipped hair upper half, smooth barber taper lower 38%
        g.clearRect(0, 0, w, h);
        const vert = g.createLinearGradient(0, 0, 0, h);
        vert.addColorStop(0.0, `rgba(${Math.round(dark.r * 255)},${Math.round(dark.g * 255)},${Math.round(dark.b * 255)},0.96)`);
        vert.addColorStop(0.46, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.90)`);
        vert.addColorStop(0.76, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.42)`);
        vert.addColorStop(0.96, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.06)`);
        vert.addColorStop(1.0, `rgba(${Math.round(col.r * 255)},${Math.round(col.g * 255)},${Math.round(col.b * 255)},0.0)`);
        g.fillStyle = vert;
        g.fillRect(0, 0, w, h);

        // Dense fine vertical buzzed hair strokes for smooth velvety barber taper texture
        for (let i = 0; i < 4200; i++) {
          const x = r() * w;
          const y = r() * h * 0.96;
          const ny = y / h;
          const len = 7 + r() * 16 * (1 - ny * 0.35);
          const pick = r();
          const c = pick < 0.45 ? dark : pick < 0.82 ? col : light;
          const alpha = (1 - smooth(0.32, 0.94, ny)) * (0.14 + r() * 0.24);
          g.strokeStyle = `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${alpha.toFixed(3)})`;
          g.lineWidth = 0.55 + r() * 0.65;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + (r() - 0.5) * 0.8, y + len);
          g.stroke();
        }

        // Feathered front-cheek fade mask (zero hard vertical line near temples/front)
        // Front center is u=0.50 (x=256); |a| < 58° -> x in [174..338] fully transparent
        g.globalCompositeOperation = 'destination-in';
        const mask = g.createLinearGradient(0, 0, w, 0);
        mask.addColorStop(0.0, 'rgba(255,255,255,1)');
        mask.addColorStop(0.28, 'rgba(255,255,255,1)');   // ~79° side
        mask.addColorStop(0.35, 'rgba(255,255,255,0.0)'); // ~54° temple fade out
        mask.addColorStop(0.65, 'rgba(255,255,255,0.0)');
        mask.addColorStop(0.72, 'rgba(255,255,255,1)');
        mask.addColorStop(1.0, 'rgba(255,255,255,1)');
        g.fillStyle = mask;
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
      });
      map.wrapS = THREE.RepeatWrapping;

      return new THREE.MeshStandardMaterial({
        map,
        transparent: true,
        depthWrite: false,
        roughness: 0.84,
        metalness: 0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
    });
  }

  // Exact head outer radius at height y (mirrors lathe('head') bevel r=0.76, h=1.26, b=0.20).
  function headSurfaceR(y) {
    const half = HEAD.h / 2; // 0.63
    const b = 0.20;
    if (y >= half) return 0;
    if (y > half - b) {
      const dy = y - (half - b);
      return HEAD.r - b + Math.sqrt(Math.max(0, b * b - dy * dy));
    }
    if (y < -half + b) {
      const dy = (-half + b) - y;
      return HEAD.r - b + Math.sqrt(Math.max(0, b * b - dy * dy));
    }
    return HEAD.r;
  }

  // Convert (angle in degrees, height y, outward offset from skull) -> [x, y, z].
  // angle 0 = front (+z), +90 = viewer-right (+x), -90 = viewer-left (-x), ±180 = back (-z).
  function onSkull(angDeg, y, offset = 0.08) {
    const th = angDeg * D;
    const baseR = y > HEAD.h / 2 - 0.03 ? Math.max(0.05, headSurfaceR(HEAD.h / 2 - 0.03) * (1 - clamp((y - (HEAD.h / 2 - 0.03)) / 0.28))) : headSurfaceR(y);
    const r = baseR + offset;
    return [r * Math.sin(th), y, r * Math.cos(th)];
  }

  // Build a thin tight shell following the head contour (for inner scalp core or faded undercut).
  function skullShellGeo(key, topLineFn, botLineFn, { outTop = 0.016, outBot = 0.003, dome = 0, closedTop = false, thSeg = 72, ySeg = 12 } = {}) {
    return once('shell_' + key, () => {
      const pos = [], uv = [], idx = [];
      const rows = closedTop ? ySeg + 8 : ySeg;
      const m = rows + 1;
      for (let i = 0; i <= thSeg; i++) {
        const u = i / thSeg;
        const th = u * TAU - Math.PI;
        const aDeg = Math.abs(th / D);
        const sDeg = th / D;
        const yTop = topLineFn(aDeg, sDeg);
        const yBot = botLineFn(aDeg, sDeg);

        if (closedTop) {
          const topR = headSurfaceR(yTop) + outTop;
          const apexY = HEAD.h / 2 + dome;
          for (let j = 0; j < 8; j++) {
            const p = (j / 8) * (Math.PI / 2);
            const rr = topR * (Math.sin(p) ** 0.78);
            const yy = lerp(apexY, yTop, Math.sin(p) ** 1.15);
            pos.push(rr * Math.sin(th), yy, rr * Math.cos(th));
            uv.push(u, 1);
          }
        }
        for (let j = 0; j <= ySeg; j++) {
          const k = j / ySeg;
          const yy = lerp(yTop, yBot, k);
          const rr = headSurfaceR(yy) + lerp(outTop, outBot, k);
          pos.push(rr * Math.sin(th), yy, rr * Math.cos(th));
          uv.push(u, 1 - k);
        }
      }
      for (let i = 0; i < thSeg; i++) {
        for (let j = 0; j < m - 1; j++) {
          const a = i * m + j;
          const b = a + m;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    });
  }

  // Sculpted crescent/ridged ribbon strand geometry (replaces bulky cylinder tubes).
  // Cross-section has a soft convex outer ridge tapering to feathered side edges and a flat inner hug.
  function buildStrandGeo(pts, { wRoot = 0.14, wMid = 0.22, wTip = 0.008, thick = 0.085, roll = 0, segU = 18 } = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const samples = curve.getPoints(segU);
    const center = new THREE.Vector3(0, 0.24, -0.02);

    // 9-point closed crescent cross-section: outer arc (-1..+1), then subtle concave inner back (+0.55..-0.55)
    const PROFILE = [
      [-1.0, -0.05],
      [-0.58, 0.62],
      [0.0, 1.0],
      [0.58, 0.62],
      [1.0, -0.05],
      [0.55, -0.26],
      [0.0, -0.32],
      [-0.55, -0.26],
      [-1.0, -0.05], // duplicate closing seam for clean UV wrap
    ];
    const P = PROFILE.length;
    const pos = [], uv = [], col = [], idx = [];

    for (let i = 0; i <= segU; i++) {
      const t = i / segU;
      const p = samples[i];
      const tan = curve.getTangent(t).normalize();
      const outDir = new THREE.Vector3(p.x - center.x, p.y - center.y, p.z - center.z);
      if (outDir.lengthSq() < 1e-4) outDir.set(0, 1, 0);
      outDir.normalize();

      let sideDir = new THREE.Vector3().crossVectors(tan, outDir);
      if (sideDir.lengthSq() < 1e-5) sideDir.set(1, 0, 0);
      sideDir.normalize();
      let nrmDir = new THREE.Vector3().crossVectors(sideDir, tan).normalize();

      // Gentle optional ribbon twist along strand
      if (roll !== 0) {
        const ang = roll * D * smooth(0.15, 0.95, t);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const s2 = sideDir.clone().multiplyScalar(ca).addScaledVector(nrmDir, sa);
        const n2 = nrmDir.clone().multiplyScalar(ca).addScaledVector(sideDir, -sa);
        sideDir = s2;
        nrmDir = n2;
      }

      // Lush sculpted width profile tapering to a crisp feathered hair tip
      let w;
      if (t < 0.24) w = lerp(wRoot, wMid, smooth(0, 0.24, t));
      else if (t < 0.62) w = lerp(wMid, wMid * 0.88, smooth(0.24, 0.62, t));
      else w = lerp(wMid * 0.88, wTip, (smooth(0.62, 1.0, t)) ** 0.85);

      const th = thick * (t < 0.22 ? lerp(0.55, 1.0, smooth(0, 0.22, t)) : lerp(1.0, 0.14, smooth(0.22, 1.0, t) ** 0.9));
      // Subtle vertex-color AO: darker at root, brighter along mid outer ridge, softer at tip/underside
      const lenAo = lerp(0.76, 1.0, smooth(0.0, 0.28, t)) * lerp(1.0, 0.84, smooth(0.72, 1.0, t));

      for (let k = 0; k < P; k++) {
        const [sx, sy] = PROFILE[k];
        const vx = p.x + sideDir.x * (sx * w) + nrmDir.x * (sy * th);
        const vy = p.y + sideDir.y * (sx * w) + nrmDir.y * (sy * th);
        const vz = p.z + sideDir.z * (sx * w) + nrmDir.z * (sy * th);
        pos.push(vx, vy, vz);
        // u wraps across outer face 0..1 cleanly so edge AO sits on margins
        const u = k <= 4 ? k / 4 : (8 - k) / 4;
        uv.push(u, 1 - t);
        const faceAo = sy > 0 ? lerp(0.84, 1.0, sy) : 0.72;
        const c = lenAo * faceAo;
        col.push(c, c, c);
      }
    }

    // Outward winding: (a, b, c) and (b, d, c) where a->b is +sideDir and a->c is +tan -> cross(side, tan) = +nrmDir
    for (let i = 0; i < segU; i++) {
      for (let k = 0; k < P - 1; k++) {
        const a = i * P + k;
        const b = a + 1;
        const c = (i + 1) * P + k;
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  // Merge an array of compatible BufferGeometries into one draw call.
  function mergeGeos(list) {
    let vCount = 0, iCount = 0;
    for (const g of list) {
      vCount += g.attributes.position.count;
      iCount += g.index.count;
    }
    const pos = new Float32Array(vCount * 3);
    const nrm = new Float32Array(vCount * 3);
    const uv = new Float32Array(vCount * 2);
    const col = new Float32Array(vCount * 3);
    const idx = new Uint32Array(iCount);
    let vOff = 0, iOff = 0;
    for (const g of list) {
      const vc = g.attributes.position.count;
      pos.set(g.attributes.position.array, vOff * 3);
      nrm.set(g.attributes.normal.array, vOff * 3);
      uv.set(g.attributes.uv.array, vOff * 2);
      col.set(g.attributes.color.array, vOff * 3);
      const gi = g.index.array;
      for (let k = 0; k < gi.length; k++) idx[iOff + k] = gi[k] + vOff;
      vOff += vc;
      iOff += gi.length;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
  }

  // Build layered 360° modern Korean two-block groom geometry tiers (deep, main, accent).
  // Polished rounded crown dome (no flat-top), soft comma/curtain part, tucked temple tips.
  function buildTwoBlockGeos() {
    return once('twoBlock_sculpted_v2', () => {
      const deep = [];
      const main = [];
      const accent = [];

      // Natural slightly off-center crown part around x = +0.04 (52/48 balance)
      const partFront = (y, z, side) => [0.04 + side * 0.03, y, z];

      // --- SUB-LAYER 2: Deep Base Volume Locks (replaces old rubber dome helmet) ---
      for (const s of [-1, 1]) {
        deep.push(buildStrandGeo([
          partFront(0.79, 0.28, s),
          onSkull(s * 24, 0.72, 0.095),
          onSkull(s * 50, 0.45, 0.072),
          onSkull(s * 68, 0.24, 0.050),
          onSkull(s * 76, 0.07, 0.025),
        ], { wRoot: 0.16, wMid: 0.24, wTip: 0.03, thick: 0.088 }));

        deep.push(buildStrandGeo([
          [0.04 + s * 0.04, 0.83, 0.10],
          onSkull(s * 48, 0.72, 0.102),
          onSkull(s * 74, 0.42, 0.078),
          onSkull(s * 87, 0.19, 0.056),
          onSkull(s * 93, 0.04, 0.028),
        ], { wRoot: 0.18, wMid: 0.27, wTip: 0.035, thick: 0.092 }));

        deep.push(buildStrandGeo([
          [0.03 + s * 0.05, 0.84, -0.04],
          onSkull(s * 76, 0.72, 0.100),
          onSkull(s * 98, 0.41, 0.078),
          onSkull(s * 108, 0.18, 0.058),
          onSkull(s * 112, 0.03, 0.028),
        ], { wRoot: 0.18, wMid: 0.28, wTip: 0.035, thick: 0.092 }));

        deep.push(buildStrandGeo([
          [0.03 + s * 0.04, 0.83, -0.15],
          onSkull(s * 108, 0.71, 0.100),
          onSkull(s * 124, 0.40, 0.080),
          onSkull(s * 130, 0.16, 0.060),
          onSkull(s * 134, 0.00, 0.030),
        ], { wRoot: 0.19, wMid: 0.29, wTip: 0.04, thick: 0.094 }));

        deep.push(buildStrandGeo([
          [0.02 + s * 0.03, 0.81, -0.22],
          onSkull(s * 138, 0.69, 0.098),
          onSkull(s * 148, 0.38, 0.080),
          onSkull(s * 154, 0.13, 0.060),
          onSkull(s * 156, -0.03, 0.030),
        ], { wRoot: 0.19, wMid: 0.29, wTip: 0.04, thick: 0.092 }));

        deep.push(buildStrandGeo([
          [0.01 + s * 0.02, 0.79, -0.24],
          onSkull(s * 164, 0.68, 0.098),
          onSkull(s * 169, 0.37, 0.080),
          onSkull(s * 172, 0.11, 0.060),
          onSkull(s * 174, -0.05, 0.028),
        ], { wRoot: 0.18, wMid: 0.28, wTip: 0.04, thick: 0.092 }));

        // Upper rounded crown bridge hugging top dome so silhouette is lush and rounded (not flat-topped)
        deep.push(buildStrandGeo([
          [0.04 + s * 0.02, 0.82, 0.30],
          [0.04 + s * 0.22, 0.84, 0.20],
          onSkull(s * 36, 0.62, 0.098),
          onSkull(s * 45, 0.40, 0.070),
        ], { wRoot: 0.17, wMid: 0.25, wTip: 0.045, thick: 0.088 }));
      }

      // Rear-crown rounding bridge locks
      deep.push(buildStrandGeo([
        [0.02, 0.85, 0.10],
        [0.02, 0.87, -0.18],
        onSkull(178, 0.64, 0.105),
        onSkull(179, 0.36, 0.080),
      ], { wRoot: 0.20, wMid: 0.30, wTip: 0.05, thick: 0.092 }));

      // --- SUB-LAYER 3: Primary Sculpted Locks (mainMat) ---
      // 3a) Front Curtain / Comma Bangs (soft curved C-sweep, slight 52/48 asymmetry, clean brow clearance y >= 0.365)
      // Left Inner Comma Sweep
      main.push(buildStrandGeo([
        [0.01, 0.83, 0.22],
        [-0.14, 0.78, 0.48],
        onSkull(-18, 0.56, 0.125),
        onSkull(-27, 0.425, 0.118),
        onSkull(-16, 0.382, 0.088),
      ], { wRoot: 0.135, wMid: 0.185, wTip: 0.014, thick: 0.086, roll: 14 }));

      // Right Inner Comma Sweep (slightly fuller 52% side)
      main.push(buildStrandGeo([
        [0.07, 0.83, 0.22],
        [0.20, 0.78, 0.48],
        onSkull(22, 0.55, 0.128),
        onSkull(30, 0.415, 0.120),
        onSkull(20, 0.378, 0.088),
      ], { wRoot: 0.14, wMid: 0.195, wTip: 0.014, thick: 0.088, roll: -14 }));

      // Mid Curtain Sweeps draping gracefully outside eyebrows
      main.push(buildStrandGeo([
        [-0.01, 0.84, 0.14],
        [-0.24, 0.79, 0.38],
        onSkull(-36, 0.48, 0.124),
        onSkull(-48, 0.29, 0.088),
        onSkull(-54, 0.14, 0.036),
      ], { wRoot: 0.145, wMid: 0.20, wTip: 0.012, thick: 0.086, roll: 10 }));

      main.push(buildStrandGeo([
        [0.08, 0.84, 0.14],
        [0.29, 0.79, 0.37],
        onSkull(39, 0.47, 0.124),
        onSkull(51, 0.28, 0.088),
        onSkull(57, 0.13, 0.036),
      ], { wRoot: 0.15, wMid: 0.205, wTip: 0.012, thick: 0.086, roll: -10 }));

      // Outer Cheek/Temple Framing Locks (tips tucked close to cheeks/temples)
      main.push(buildStrandGeo([
        [-0.02, 0.85, 0.08],
        [-0.36, 0.78, 0.22],
        onSkull(-54, 0.45, 0.116),
        onSkull(-65, 0.23, 0.072),
        onSkull(-68, 0.05, 0.024),
      ], { wRoot: 0.13, wMid: 0.185, wTip: 0.010, thick: 0.078, roll: 8 }));

      main.push(buildStrandGeo([
        [0.09, 0.85, 0.08],
        [0.39, 0.78, 0.21],
        onSkull(56, 0.44, 0.116),
        onSkull(66, 0.22, 0.072),
        onSkull(69, 0.04, 0.024),
      ], { wRoot: 0.13, wMid: 0.185, wTip: 0.010, thick: 0.078, roll: -8 }));

      // Delicate upper forehead wisps softening the center-part V opening
      main.push(buildStrandGeo([
        [0.03, 0.81, 0.32],
        onSkull(-8, 0.68, 0.118),
        onSkull(-16, 0.54, 0.116),
        onSkull(-12, 0.435, 0.085),
      ], { wRoot: 0.08, wMid: 0.115, wTip: 0.008, thick: 0.064, roll: 16 }));

      main.push(buildStrandGeo([
        [0.06, 0.81, 0.32],
        onSkull(11, 0.68, 0.118),
        onSkull(20, 0.54, 0.116),
        onSkull(18, 0.435, 0.085),
      ], { wRoot: 0.08, wMid: 0.115, wTip: 0.008, thick: 0.064, roll: -16 }));

      // 3b) Side Two-Block Layered Strands (3 staggered locks per side = 6 total, rounded crown arch!)
      for (const s of [-1, 1]) {
        main.push(buildStrandGeo([
          [0.03 + s * 0.04, 0.86, 0.02],
          onSkull(s * 50, 0.73, 0.132),
          onSkull(s * 72, 0.44, 0.118),
          onSkull(s * 78, 0.22, 0.082),
          onSkull(s * 80, 0.05, 0.034),
        ], { wRoot: 0.14, wMid: 0.195, wTip: 0.016, thick: 0.084 }));

        main.push(buildStrandGeo([
          [0.03 + s * 0.05, 0.85, -0.08],
          onSkull(s * 70, 0.72, 0.130),
          onSkull(s * 90, 0.43, 0.118),
          onSkull(s * 95, 0.23, 0.084),
          onSkull(s * 97, 0.09, 0.038),
        ], { wRoot: 0.145, wMid: 0.20, wTip: 0.018, thick: 0.084 }));

        main.push(buildStrandGeo([
          [0.02 + s * 0.05, 0.84, -0.15],
          onSkull(s * 92, 0.70, 0.128),
          onSkull(s * 108, 0.42, 0.116),
          onSkull(s * 114, 0.21, 0.084),
          onSkull(s * 116, 0.06, 0.038),
        ], { wRoot: 0.145, wMid: 0.20, wTip: 0.018, thick: 0.084 }));
      }

      // 3c) Back Layered Crown Strands (6 staggered locks draping smoothly over rounded back crown & nape fade!)
      const backAngles = [-130, -148, -166, 178, 158, 138];
      const backTipsY = [0.02, -0.03, 0.04, -0.04, 0.01, 0.05];
      backAngles.forEach((ang, idx) => {
        const s = ang < 0 ? -1 : 1;
        const jitter = ((idx % 2) ? 1 : -1) * 0.012;
        main.push(buildStrandGeo([
          [0.02 + s * 0.03, 0.84 - Math.abs(idx - 2.5) * 0.008, -0.14],
          onSkull(ang * 0.94, 0.71, 0.130 + jitter),
          onSkull(ang * 0.98, 0.40, 0.120 + jitter),
          onSkull(ang, 0.17, 0.090 + jitter * 0.5),
          onSkull(ang + s * 2, backTipsY[idx], 0.040),
        ], { wRoot: 0.15, wMid: 0.205, wTip: 0.018, thick: 0.086 }));
      });

      // --- SUB-LAYER 4: Slender Airy Accent / Wisp Strands (accentMat) ---
      // Delicate curtain highlight wisps (strictly y >= 0.39 over brows)
      accent.push(buildStrandGeo([
        [0.02, 0.84, 0.24],
        [-0.17, 0.80, 0.46],
        onSkull(-24, 0.54, 0.148),
        onSkull(-30, 0.41, 0.124),
      ], { wRoot: 0.06, wMid: 0.092, wTip: 0.008, thick: 0.058, roll: 14 }));

      accent.push(buildStrandGeo([
        [0.07, 0.84, 0.24],
        [0.21, 0.80, 0.46],
        onSkull(27, 0.53, 0.150),
        onSkull(34, 0.40, 0.124),
      ], { wRoot: 0.06, wMid: 0.094, wTip: 0.008, thick: 0.058, roll: -14 }));

      // Rounded crown volume lift wisps catching overhead studio light
      accent.push(buildStrandGeo([
        [-0.01, 0.86, 0.12],
        [-0.24, 0.86, 0.12],
        onSkull(-48, 0.60, 0.146),
        onSkull(-63, 0.35, 0.114),
      ], { wRoot: 0.07, wMid: 0.10, wTip: 0.009, thick: 0.060 }));

      accent.push(buildStrandGeo([
        [0.08, 0.86, 0.11],
        [0.27, 0.86, 0.11],
        onSkull(51, 0.59, 0.146),
        onSkull(66, 0.34, 0.114),
      ], { wRoot: 0.07, wMid: 0.10, wTip: 0.009, thick: 0.060 }));

      // Back/side rim-light feathered wisps
      accent.push(buildStrandGeo([
        [0.00, 0.85, -0.08],
        onSkull(-114, 0.72, 0.146),
        onSkull(-132, 0.44, 0.138),
        onSkull(-138, 0.21, 0.100),
      ], { wRoot: 0.072, wMid: 0.108, wTip: 0.010, thick: 0.060 }));

      accent.push(buildStrandGeo([
        [0.04, 0.85, -0.08],
        onSkull(118, 0.72, 0.146),
        onSkull(136, 0.43, 0.138),
        onSkull(142, 0.20, 0.100),
      ], { wRoot: 0.072, wMid: 0.108, wTip: 0.010, thick: 0.060 }));

      return {
        deepGeo: mergeGeos(deep),
        mainGeo: mergeGeos(main),
        accentGeo: mergeGeos(accent),
      };
    });
  }

  // Register HAIR.twoBlock: realistic, layered, PBR-textured sculpted 3D two-block hair
  // with smooth barber taper undercut fade and eyebrow-safe curtain/comma bangs.
  HAIR.twoBlock = (g, baseMatOrHex, opts = {}) => {
    const baseHex = typeof baseMatOrHex === 'string'
      ? baseMatOrHex
      : (opts.color || (baseMatOrHex && baseMatOrHex.color ? '#' + baseMatOrHex.color.getHexString() : '#1e1d22'));
    const underHex = opts.undercut || '#232229';

    const mats = hairStrandMaterials(baseHex);
    const ucMat = undercutFadeMaterial(underHex);
    const { deepGeo, mainGeo, accentGeo } = buildTwoBlockGeos();

    // 1a) Tight inner scalp core (tucked up to 0.628 at front center so ZERO rim shows on forehead skin!)
    const coreGeo = skullShellGeo('twoBlock_core_v3',
      (a) => (a < 36 ? 0.628 : lerp(0.628, 0.44, smooth(36, 70, a))),
      (a) => {
        if (a < 34) return 0.628;
        if (a < 70) return lerp(0.628, 0.15, smooth(34, 70, a));
        return lerp(0.15, 0.07, smooth(70, 180, a));
      },
      { outTop: 0.012, outBot: 0.008, dome: 0.21, closedTop: true, thSeg: 64, ySeg: 8 }
    );
    const coreMesh = add(g, coreGeo, mats.coreMat);
    coreMesh.castShadow = true;

    // 1b) Tapered barber undercut fade shell (hugs skull flush, fades smoothly to skin at nape & temples)
    const fadeGeo = skullShellGeo('twoBlock_fade_v1',
      (a) => (a < 60 ? 0.14 : lerp(0.16, 0.12, smooth(60, 180, a))),
      (a) => {
        if (a < 72) return lerp(-0.04, -0.14, smooth(54, 72, a));
        if (a < 130) return lerp(-0.14, -0.24, smooth(72, 130, a));
        return lerp(-0.24, -0.35, smooth(130, 180, a));
      },
      { outTop: 0.014, outBot: 0.003, thSeg: 72, ySeg: 10 }
    );
    const fadeMesh = new THREE.Mesh(fadeGeo, ucMat);
    fadeMesh.receiveShadow = true;
    fadeMesh.castShadow = false;
    g.add(fadeMesh);

    // 2) Deep base volume locks
    add(g, deepGeo, mats.deepMat);
    // 3) Primary sculpted locks
    add(g, mainGeo, mats.mainMat);
    // 4) Slender highlight wisps
    add(g, accentGeo, mats.accentMat);
  };

  // Clone legGeo with uniform arc-length UVs so flat faces & corners share even texel density:
  // u=0.00/1.00: +x center, u=0.25: +z (front) center, u=0.50: -x center, u=0.75: -z (back) center.
  function jeansLegGeo(w) {
    return once('jeansleg_v2_' + w, () => {
      const g = legGeo(w).clone().toNonIndexed();
      const pos = g.attributes.position;
      const uv = g.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const v = clamp((y + 2) / 2);
        let u;
        const ax = Math.abs(x), az = Math.abs(z);
        if (az >= ax) {
          const t = clamp(x / Math.max(1e-4, az), -1, 1);
          if (z >= 0) u = 0.25 - t * 0.125;      // +z front: +x->0.125, 0->0.25, -x->0.375
          else u = 0.75 + t * 0.125;             // -z back:  -x->0.625, 0->0.75, +x->0.875
        } else {
          const t = clamp(z / Math.max(1e-4, ax), -1, 1);
          if (x < 0) u = 0.50 - t * 0.125;       // -x side:  +z->0.375, 0->0.50, -z->0.625
          else u = t >= 0 ? t * 0.125 : 1 + t * 0.125; // +x side: -z->0.875, 0->0/1, +z->0.125
        }
        uv.setXY(i, u, v);
      }
      // Unwrap triangles crossing the u=0/1 seam (+x center) so RepeatWrapping interpolates cleanly
      for (let i = 0; i < pos.count; i += 3) {
        const u0 = uv.getX(i), u1 = uv.getX(i + 1), u2 = uv.getX(i + 2);
        if (Math.max(u0, u1, u2) - Math.min(u0, u1, u2) > 0.5) {
          if (u0 < 0.5) uv.setX(i, u0 + 1);
          if (u1 < 0.5) uv.setX(i + 1, u1 + 1);
          if (u2 < 0.5) uv.setX(i + 2, u2 + 1);
        }
      }
      uv.needsUpdate = true;
      return g;
    });
  }

  // Denim texture matching jeansLegGeo's uniform perimeter UVs (4 equal 64px quadrants):
  // +x (R outer): x=0/256 | +z (front): x=64 (32..96) | -x (L outer): x=128 | -z (back): x=192 (160..224).
  // v=1 (canvas y=0): hip/top; v=0 (canvas y=256): ankle/bottom. Shoe top sits at canvas y≈211.
  function denimTexture(jeans, side) {
    const key = `denim_v3_${jeans.color}_${jeans.stitch}_${jeans.cuff}_${side}`;
    return once(key, () => {
      const tex = paint(256, 256, (g, w, h) => {
        g.fillStyle = jeans.color || '#2b4368';
        g.fillRect(0, 0, w, h);

        // Fine diagonal denim twill weave
        g.lineWidth = 1;
        for (let i = -h; i < w + h; i += 3) {
          g.strokeStyle = i % 6 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(10,18,35,0.055)';
          g.beginPath();
          g.moveTo(i, 0);
          g.lineTo(i + h, h);
          g.stroke();
        }

        // Subtle vertical thigh/knee wash fade on front face (+z: x=32..96)
        const wash = g.createRadialGradient(64, 112, 5, 64, 112, 34);
        wash.addColorStop(0, 'rgba(140,180,235,0.20)');
        wash.addColorStop(1, 'rgba(140,180,235,0)');
        g.fillStyle = wash;
        g.fillRect(32, 48, 64, 136);

        // Subtle back shade (-z: x=160..224)
        const bwash = g.createRadialGradient(192, 116, 5, 192, 116, 30);
        bwash.addColorStop(0, 'rgba(10,18,34,0.14)');
        bwash.addColorStop(1, 'rgba(10,18,34,0)');
        g.fillStyle = bwash;
        g.fillRect(160, 48, 64, 136);

        const stitch = jeans.stitch || '#a68352';
        const drawStitch = (x1, y1, x2, y2, dash = [4, 3], lw = 1.35) => {
          g.save();
          g.strokeStyle = stitch;
          g.lineWidth = lw;
          g.setLineDash(dash);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.stroke();
          g.restore();
        };

        // Outer side seam double topstitch (crisp thin parallel lines)
        if (side === 'L') {
          g.fillStyle = 'rgba(10,18,34,0.20)';
          g.fillRect(127, 0, 2, 188);
          drawStitch(125, 4, 125, 188);
          drawStitch(131, 4, 131, 188);
          g.fillRect(0, 0, 2, 188);
          g.fillRect(w - 2, 0, 2, 188);
        } else {
          g.fillStyle = 'rgba(10,18,34,0.20)';
          g.fillRect(0, 0, 1.5, 188);
          g.fillRect(w - 1.5, 0, 1.5, 188);
          drawStitch(3, 4, 3, 188);
          drawStitch(w - 3, 4, w - 3, 188);
          g.fillRect(127, 0, 2, 188);
        }

        // Front scoop pocket strictly inside front quadrant (x=32..96), sloping up toward outer side
        g.save();
        const pxStart = side === 'L' ? 68 : 60;
        const pxEnd = side === 'L' ? 96 : 32;
        const pcx = side === 'L' ? 76 : 52;
        g.strokeStyle = 'rgba(10,18,34,0.52)';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(pxStart, 8);
        g.quadraticCurveTo(pcx, 32, pxEnd, 36);
        g.stroke();
        g.strokeStyle = stitch;
        g.lineWidth = 1.3;
        g.setLineDash([3, 2.5]);
        g.beginPath();
        g.moveTo(pxStart + (side === 'L' ? 3 : -3), 8);
        g.quadraticCurveTo(pcx + (side === 'L' ? 2 : -2), 29, pxEnd, 32);
        g.stroke();
        g.restore();

        // Clean back patch pocket centered inside back quadrant (x=160..224 -> 173..211)
        g.fillStyle = 'rgba(12,22,40,0.22)';
        g.beginPath();
        g.moveTo(173, 26);
        g.lineTo(211, 26);
        g.lineTo(211, 56);
        g.lineTo(192, 66);
        g.lineTo(173, 56);
        g.closePath();
        g.fill();
        g.save();
        g.strokeStyle = stitch;
        g.lineWidth = 1.35;
        g.setLineDash([3.5, 2.5]);
        g.stroke();
        g.restore();

        // Turned-up cuff band cleanly above sneaker collar (canvas y=191..216)
        g.fillStyle = 'rgba(8,14,28,0.38)';
        g.fillRect(0, 187, w, 4);
        g.fillStyle = jeans.cuff || '#385684';
        g.fillRect(0, 191, w, 25);
        drawStitch(0, 196, w, 196, [4, 3], 1.4);
        drawStitch(0, 211, w, 211, [4, 3], 1.2);
      });
      tex.wrapS = THREE.RepeatWrapping;
      return tex;
    });
  }

  // Chest graphic painted on transparent canvas so it layers seamlessly on any tee.
  function shirtGraphicTexture(cfg = {}) {
    const style = cfg.style || 'retroBolt';
    const primary = cfg.primary || '#2563eb';
    const secondary = cfg.secondary || '#60a5fa';
    const accent = cfg.accent || '#facc15';
    const ink = cfg.ink || '#1e293b';
    const text = cfg.text || 'LOL';
    const color = cfg.color || '#18181b';
    const key = `shirt_gfx_v2_${style}_${primary}_${secondary}_${accent}_${ink}_${text}_${color}`;

    return once(key, () => paint(512, 712, (g) => {
      g.lineCap = 'round';
      g.lineJoin = 'round';

      if (style === 'retroBolt') {
        const cx = 256, cy = 276, R = 186;

        // Main circular retro badge fill + clipped lower accent arc
        g.save();
        g.beginPath();
        g.arc(cx, cy, R, 0, TAU);
        g.fillStyle = primary;
        g.fill();
        g.clip();
        g.fillStyle = secondary;
        g.beginPath();
        g.ellipse(cx + 24, cy + 168, 220, 128, -0.18, 0, TAU);
        g.fill();
        g.restore();

        // Outer dark-navy ring + crisp white inner ring
        g.beginPath();
        g.arc(cx, cy, R, 0, TAU);
        g.strokeStyle = ink;
        g.lineWidth = 18;
        g.stroke();

        g.beginPath();
        g.arc(cx, cy, 158, 0, TAU);
        g.strokeStyle = '#f7f8fa';
        g.lineWidth = 8;
        g.stroke();

        // Bold 4-point sparkle helper
        const drawSparkle = (x, y, s, fill, stroke, sw = 0) => {
          g.beginPath();
          g.moveTo(x, y - s);
          g.quadraticCurveTo(x + s * 0.16, y - s * 0.16, x + s, y);
          g.quadraticCurveTo(x + s * 0.16, y + s * 0.16, x, y + s);
          g.quadraticCurveTo(x - s * 0.16, y + s * 0.16, x - s, y);
          g.quadraticCurveTo(x - s * 0.16, y - s * 0.16, x, y - s);
          g.closePath();
          g.fillStyle = fill;
          g.fill();
          if (sw > 0) {
            g.strokeStyle = stroke;
            g.lineWidth = sw;
            g.stroke();
          }
        };

        // Top-left white sparkle inside ring
        drawSparkle(cx - 92, cy - 80, 26, '#ffffff');

        // Bold golden-yellow lightning bolt centered inside circle
        const bolt = [
          [cx + 18, cy - 122],
          [cx - 72, cy + 8],
          [cx - 6, cy + 8],
          [cx - 28, cy + 124],
          [cx + 76, cy - 16],
          [cx + 10, cy - 16],
        ];
        g.beginPath();
        bolt.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.fillStyle = accent;
        g.fill();
        g.strokeStyle = ink;
        g.lineWidth = 14;
        g.stroke();

        // Bottom-right accent sparkle overlapping outside ring
        drawSparkle(cx + 150, cy + 132, 34, accent, ink, 10);

        // Two minimal retro-casual rounded accent bars below badge (no text)
        g.fillStyle = ink;
        g.beginPath();
        g.roundRect(cx - 110, 512, 220, 24, 12);
        g.fill();

        g.fillStyle = primary;
        g.beginPath();
        g.roundRect(cx - 88, 558, 110, 18, 9);
        g.fill();

        g.fillStyle = accent;
        g.beginPath();
        g.roundRect(cx + 40, 558, 48, 18, 9);
        g.fill();
      } else if (style === 'lolWink') {
        // 1) Crisp bold vector "LOL" (font-independent rounded display paths)
        const drawLOL = (ox, oy, fillCol) => {
          g.save();
          g.translate(ox, oy);
          g.strokeStyle = fillCol;
          g.lineWidth = 36;
          g.lineCap = 'round';
          g.lineJoin = 'round';

          // Left L (outer x: 58..162, y: 76..226)
          g.beginPath();
          g.moveTo(76, 94);
          g.lineTo(76, 208);
          g.lineTo(144, 208);
          g.stroke();

          // Center O (outer x: 190..322, y: 76..226)
          g.beginPath();
          g.ellipse(256, 151, 48, 57, 0, 0, TAU);
          g.stroke();

          // Right L (outer x: 350..454, y: 76..226)
          g.beginPath();
          g.moveTo(368, 94);
          g.lineTo(368, 208);
          g.lineTo(436, 208);
          g.stroke();
          g.restore();
        };

        // Subtle soft shadow then crisp foreground ink
        drawLOL(0, 6, 'rgba(15,23,42,0.16)');
        drawLOL(0, 0, color);

        // 2) Authentic glossy 3D Apple iOS-style 😜 (Winking Face with Tongue, U+1F61C)
        const cx = 256, cy = 462, R = 174;

        // Soft drop shadow beneath emoji sphere
        g.save();
        g.fillStyle = 'rgba(120,72,0,0.16)';
        g.beginPath();
        g.arc(cx, cy + 9, R, 0, TAU);
        g.fill();
        g.restore();

        // Main glossy 3D yellow sphere
        const faceGrad = g.createRadialGradient(cx - 18, cy - 52, 22, cx, cy, R * 1.12);
        faceGrad.addColorStop(0.00, '#FFF48A');
        faceGrad.addColorStop(0.42, '#FFD629');
        faceGrad.addColorStop(0.80, '#F7A500');
        faceGrad.addColorStop(0.95, '#DE8000');
        faceGrad.addColorStop(1.00, '#C56700');

        g.save();
        g.beginPath();
        g.arc(cx, cy, R, 0, TAU);
        g.fillStyle = faceGrad;
        g.fill();
        g.clip();

        // Subtle top glossy specular oval
        const specGrad = g.createRadialGradient(cx - 10, cy - 116, 10, cx - 10, cy - 104, 122);
        specGrad.addColorStop(0.0, 'rgba(255,255,255,0.50)');
        specGrad.addColorStop(0.55, 'rgba(255,255,255,0.16)');
        specGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
        g.fillStyle = specGrad;
        g.beginPath();
        g.ellipse(cx - 8, cy - 104, 118, 66, -0.06, 0, TAU);
        g.fill();

        // Soft warm bottom bounce glow
        const bounceGrad = g.createRadialGradient(cx, cy + 162, 12, cx, cy + 148, 128);
        bounceGrad.addColorStop(0.0, 'rgba(255,220,90,0.34)');
        bounceGrad.addColorStop(1.0, 'rgba(255,220,90,0)');
        g.fillStyle = bounceGrad;
        g.beginPath();
        g.ellipse(cx, cy + 150, 126, 48, 0, 0, TAU);
        g.fill();

        // Subtle warm iOS rosy cheeks
        for (const s of [-1, 1]) {
          const chk = g.createRadialGradient(cx + s * 108, cy + 32, 4, cx + s * 108, cy + 32, 44);
          chk.addColorStop(0.0, 'rgba(255,105,55,0.22)');
          chk.addColorStop(1.0, 'rgba(255,105,55,0)');
          g.fillStyle = chk;
          g.beginPath();
          g.ellipse(cx + s * 108, cy + 32, 46, 32, 0, 0, TAU);
          g.fill();
        }
        g.restore();

        // Subtle warm amber outer rim stroke
        g.beginPath();
        g.arc(cx, cy, R, 0, TAU);
        g.strokeStyle = 'rgba(180,95,0,0.42)';
        g.lineWidth = 4;
        g.stroke();

        // Eyebrows (warm Apple dark brown, tapered playful arches)
        g.save();
        g.strokeStyle = '#68380E';
        g.lineCap = 'round';
        // Viewer's LEFT brow (above wink): slightly lower, cheeky tilt inward
        g.lineWidth = 14;
        g.beginPath();
        g.moveTo(cx - 118, cy - 82);
        g.quadraticCurveTo(cx - 82, cy - 102, cx - 44, cy - 90);
        g.stroke();
        // Viewer's RIGHT brow (above big open eye): raised higher
        g.beginPath();
        g.moveTo(cx + 38, cy - 106);
        g.quadraticCurveTo(cx + 76, cy - 126, cx + 114, cy - 100);
        g.stroke();
        g.restore();

        // Viewer's LEFT eye: closed wink chevron (>) pointing inward
        g.save();
        // Subtle 3D highlight crease beneath the wink
        g.strokeStyle = 'rgba(255,245,165,0.58)';
        g.lineWidth = 18;
        g.beginPath();
        g.moveTo(cx - 110, cy - 52);
        g.quadraticCurveTo(cx - 72, cy - 35, cx - 46, cy - 22);
        g.quadraticCurveTo(cx - 76, cy - 10, cx - 108, cy + 12);
        g.stroke();

        // Bold dark-brown winking eye
        g.strokeStyle = '#4E2608';
        g.lineWidth = 22;
        g.beginPath();
        g.moveTo(cx - 110, cy - 58);
        g.quadraticCurveTo(cx - 76, cy - 42, cx - 48, cy - 26);
        g.quadraticCurveTo(cx - 78, cy - 12, cx - 108, cy + 4);
        g.stroke();
        g.restore();

        // Viewer's RIGHT eye: big playful open white sclera + dark-brown glossy pupil + catchlight
        const ex = cx + 70, ey = cy - 32, er = 46;
        g.save();
        g.beginPath();
        g.arc(ex, ey, er, 0, TAU);
        g.fillStyle = '#FFFFFF';
        g.fill();
        g.clip();
        // Subtle top eyelid recessed shadow inside sclera
        const eyeShade = g.createLinearGradient(ex, ey - er, ex, ey + er * 0.2);
        eyeShade.addColorStop(0.0, 'rgba(130,85,35,0.22)');
        eyeShade.addColorStop(0.45, 'rgba(130,85,35,0.04)');
        eyeShade.addColorStop(1.0, 'rgba(255,255,255,0)');
        g.fillStyle = eyeShade;
        g.fillRect(ex - er, ey - er, er * 2, er * 2);

        // Large glossy dark-brown pupil shifted slightly inward
        const px = ex - 10, py = ey + 2, pr = 22;
        const pGrad = g.createRadialGradient(px - 6, py - 6, 3, px, py, pr);
        pGrad.addColorStop(0.0, '#6A3710');
        pGrad.addColorStop(0.55, '#3D1D06');
        pGrad.addColorStop(1.0, '#240F02');
        g.fillStyle = pGrad;
        g.beginPath();
        g.arc(px, py, pr, 0, TAU);
        g.fill();

        // Crisp specular catchlight dot
        g.fillStyle = 'rgba(255,255,255,0.92)';
        g.beginPath();
        g.arc(px - 7, py - 7, 6.2, 0, TAU);
        g.fill();
        g.restore();

        g.beginPath();
        g.arc(ex, ey, er, 0, TAU);
        g.strokeStyle = 'rgba(140,83,24,0.55)';
        g.lineWidth = 4;
        g.stroke();

        // Open grinning mouth (deep warm maroon-brown cavity + glossy upper teeth)
        const mouthPath = new Path2D();
        mouthPath.moveTo(cx - 102, cy + 32);
        mouthPath.quadraticCurveTo(cx, cy + 50, cx + 102, cy + 32);
        mouthPath.bezierCurveTo(cx + 108, cy + 122, cx + 62, cy + 150, cx, cy + 150);
        mouthPath.bezierCurveTo(cx - 62, cy + 150, cx - 108, cy + 122, cx - 102, cy + 32);
        mouthPath.closePath();

        // Subtle bright lower-lip rim highlight under grin
        g.save();
        g.translate(0, 4);
        g.fillStyle = 'rgba(255,244,155,0.45)';
        g.fill(mouthPath);
        g.restore();

        const mGrad = g.createRadialGradient(cx, cy + 84, 16, cx, cy + 82, 114);
        mGrad.addColorStop(0.0, '#59210B');
        mGrad.addColorStop(0.68, '#461807');
        mGrad.addColorStop(1.0, '#2F0E03');
        g.save();
        g.fillStyle = mGrad;
        g.fill(mouthPath);
        g.clip(mouthPath);

        // Curved glossy upper white teeth band
        const teethGrad = g.createLinearGradient(cx, cy + 30, cx, cy + 72);
        teethGrad.addColorStop(0.0, '#E8EEF4');
        teethGrad.addColorStop(0.28, '#FFFFFF');
        teethGrad.addColorStop(0.84, '#F5F7FA');
        teethGrad.addColorStop(1.0, '#CBD5E1');
        g.fillStyle = teethGrad;
        g.beginPath();
        g.moveTo(cx - 106, cy + 28);
        g.quadraticCurveTo(cx, cy + 48, cx + 106, cy + 28);
        g.lineTo(cx + 102, cy + 62);
        g.quadraticCurveTo(cx, cy + 76, cx - 102, cy + 62);
        g.closePath();
        g.fill();
        g.restore();

        g.strokeStyle = '#52220B';
        g.lineWidth = 4;
        g.stroke(mouthPath);

        // Glossy 3D Apple coral-pink-red tongue sticking out downward
        const tonguePath = new Path2D();
        tonguePath.moveTo(cx - 50, cy + 72);
        tonguePath.quadraticCurveTo(cx, cy + 66, cx + 50, cy + 72);
        tonguePath.bezierCurveTo(cx + 56, cy + 128, cx + 48, cy + 190, cx, cy + 192);
        tonguePath.bezierCurveTo(cx - 48, cy + 190, cx - 56, cy + 128, cx - 50, cy + 72);
        tonguePath.closePath();

        // Soft cast shadow on chin under tongue tip
        g.save();
        g.translate(0, 5);
        g.fillStyle = 'rgba(130,52,0,0.28)';
        g.fill(tonguePath);
        g.restore();

        const tGrad = g.createLinearGradient(cx, cy + 68, cx, cy + 194);
        tGrad.addColorStop(0.0, '#E83258');
        tGrad.addColorStop(0.32, '#FF6B8B');
        tGrad.addColorStop(0.68, '#F43F63');
        tGrad.addColorStop(1.0, '#C81E42');
        g.save();
        g.fillStyle = tGrad;
        g.fill(tonguePath);
        g.clip(tonguePath);

        // Soft shadow where tongue exits under upper teeth/mouth cavity
        const topSh = g.createLinearGradient(cx, cy + 68, cx, cy + 104);
        topSh.addColorStop(0.0, 'rgba(95,12,28,0.48)');
        topSh.addColorStop(1.0, 'rgba(95,12,28,0)');
        g.fillStyle = topSh;
        g.fillRect(cx - 60, cy + 66, 120, 40);

        // Center vertical tongue crease fading softly downward
        const creaseGrad = g.createLinearGradient(cx, cy + 74, cx, cy + 158);
        creaseGrad.addColorStop(0.0, 'rgba(145,16,42,0.72)');
        creaseGrad.addColorStop(0.75, 'rgba(165,22,52,0.38)');
        creaseGrad.addColorStop(1.0, 'rgba(165,22,52,0)');
        g.strokeStyle = creaseGrad;
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(cx, cy + 72);
        g.lineTo(cx, cy + 156);
        g.stroke();

        // Two wet glossy highlight ovals on left & right tongue lobes
        for (const s of [-1, 1]) {
          g.fillStyle = 'rgba(255,255,255,0.32)';
          g.beginPath();
          g.ellipse(cx + s * 23, cy + 128, 12, 26, s * -0.08, 0, TAU);
          g.fill();
        }
        g.restore();

        g.strokeStyle = '#9E1432';
        g.lineWidth = 5;
        g.stroke(tonguePath);
      }
    }));
  }

  function addShirtGraphic(parent, cfg, w, h, y, z) {
    const mat = new THREE.MeshStandardMaterial({
      map: shirtGraphicTexture(cfg),
      transparent: true,
      depthWrite: false,
      roughness: 0.64,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const m = new THREE.Mesh(once(`shirt_gfx_geo_${w}x${h}`, () => new THREE.PlaneGeometry(w, h)), mat);
    m.position.set(0, y, z);
    m.receiveShadow = true;
    m.castShadow = false;
    parent.add(m);
    return m;
  }

  // Enhanced makeKid supporting open zip-up long-sleeve jacket, jeans, accented sneakers, tee graphic, and HAIR.twoBlock.
  // Delegates untouched characters straight to makeBaseKid(s).
  function makeKid(s) {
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
      const jk = s.jacket;
      const jkMat = plastic(jk.color || '#2563eb', { rough: 0.48 });
      const trimMat = plastic(jk.trim || '#1d4ed8', { rough: 0.62 });
      const zipMat = plastic(jk.zipper || '#d8dfe8', { rough: 0.34 });

      // Inner clean tee (slightly recessed inside jacket height/width to guarantee zero z-fighting)
      add(K.trunk, block(1.80, 1.76, 0.90, { r: 0.11, y0: 1.07, seg: 4 }), shirt);
      if (s.shirtGraphic) {
        addShirtGraphic(K.trunk, s.shirtGraphic, 0.46, 0.64, 1.24, 0.454);
      }
      add(K.trunk, once('tee_collar', () => {
        const g = new THREE.TorusGeometry(0.55, 0.062, 10, 36);
        g.rotateX(Math.PI / 2);
        g.scale(1, 0.8, 0.72);
        return shaded(g, 0.1);
      }), s.collar || s.shirt, 0, 1.98, 0.02);

      // Waistband + belt tucked cleanly under open jacket hem
      if (s.jeans) {
        add(K.trunk, block(1.90, 0.22, 0.95, { r: 0.06, y0: 0.11 }), plastic(s.jeans.color || '#2b4368', { rough: 0.68 }));
        add(K.trunk, block(1.94, 0.11, 0.99, { r: 0.03, y0: 0.13 }), plastic(s.jeans.belt || '#222630', { rough: 0.55 }));
        add(K.trunk, block(0.22, 0.14, 0.06, { r: 0.02 }), plastic(s.jeans.buckle || '#c8cdd6', { rough: 0.32 }), 0, 0.13, 0.495);
      }

      // Jacket back panel
      add(K.trunk, block(2.02, 1.96, 0.56, { r: 0.13, y0: 1.02 }), jkMat, 0, 0, -0.26);
      // Back bottom rib hem
      add(K.trunk, block(2.04, 0.20, 0.59, { r: 0.06 }), trimMat, 0, 0.12, -0.26);

      if (jk.open !== false) {
        // Left and right open front panels (clean 0.56 gap in center showing inner white tee & belt)
        for (const x of [-1, 1]) {
          add(K.trunk, block(0.73, 1.96, 0.62, { r: 0.11, y0: 1.02 }), jkMat, x * 0.645, 0, 0.24);
          // Front bottom rib hem
          add(K.trunk, block(0.75, 0.20, 0.65, { r: 0.05 }), trimMat, x * 0.645, 0.12, 0.24);
          // Zipper rail along inner open edge
          add(K.trunk, block(0.044, 1.78, 0.04, { r: 0.015 }), zipMat, x * 0.285, 1.06, 0.545);
          // Slanted welt pocket on lower front panel
          add(K.trunk, block(0.36, 0.08, 0.05, { r: 0.025 }), trimMat, x * 0.64, 0.54, 0.555, 0, 0, x * 15);
        }
        // Subtle zipper pull tab on viewer-right hem
        add(K.trunk, block(0.06, 0.12, 0.04, { r: 0.015 }), zipMat, 0.285, 0.23, 0.578);
      } else {
        add(K.trunk, block(2.02, 1.96, 0.62, { r: 0.11, y0: 1.02 }), jkMat, 0, 0, 0.24);
        add(K.trunk, block(2.04, 0.20, 0.65, { r: 0.05 }), trimMat, 0, 0.12, 0.24);
        add(K.trunk, block(0.055, 1.80, 0.045, { r: 0.015 }), zipMat, 0, 1.06, 0.55);
      }

      // Open stand/fold casual collar symmetrically centered around +z (front gap ±48°)
      const openAngle = 48 * D;
      add(K.trunk, once('jk_collar_v2', () => {
        const g = new THREE.TorusGeometry(0.64, 0.115, 10, 32, TAU - openAngle * 2);
        g.rotateX(Math.PI / 2);
        g.rotateY(-Math.PI / 2 - openAngle);
        g.scale(1.06, 1.32, 0.84);
        return shaded(g, 0.16);
      }), jkMat, 0, 2.04, -0.02);
      // Thin inner collar rim accent
      add(K.trunk, once('jk_collar_trim_v2', () => {
        const g = new THREE.TorusGeometry(0.58, 0.045, 8, 28, TAU - openAngle * 2);
        g.rotateX(Math.PI / 2);
        g.rotateY(-Math.PI / 2 - openAngle);
        g.scale(1.06, 1.2, 0.84);
        return shaded(g, 0.1);
      }), trimMat, 0, 2.13, -0.02);
      // Small left/right front collar lapel points flanking the tee opening
      for (const x of [-1, 1]) {
        add(K.trunk, block(0.22, 0.18, 0.12, { r: 0.04 }), jkMat, x * 0.42, 2.00, 0.44, -12, x * 24, x * -10);
      }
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
      const sh = group(K.trunk, x * 1.475, 1.7, 0);
      K['arm' + side] = sh;

      if (isLongJacket) {
        add(sh, block(0.95, 1.12, 1.00, { r: 0.14, y0: -0.26 }), sleeveMat);
        if (s.sleeveBand) add(sh, block(0.96, 0.2, 1.01, { r: 0.05 }), s.sleeveBand, 0, -0.2, 0);
        const el = group(sh, 0, -0.68, 0);
        K['elbow' + side] = el;
        // Forearm sleeve overlaps elbow pivot cleanly so no gap opens when bending
        add(el, block(0.89, 0.72, 0.91, { r: 0.13, y0: -0.24 }), sleeveMat);
        // Darker ribbed wrist cuff
        add(el, block(0.92, 0.17, 0.94, { r: 0.06, y0: -0.57 }), cuffMat);
        // Skin hand block extending below cuff
        add(el, block(0.76, 0.38, 0.78, { r: 0.14, y0: -0.74 }), skin);
      } else {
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

      // Sneaker upper + sole
      add(knee, block(1.02, 0.36, 1.12, { r: 0.12 }), s.shoes || '#f3f4f6', 0, -0.83, 0.05);
      add(knee, block(1.06, 0.13, 1.17, { r: 0.06 }), s.sole || '#ffffff', 0, -0.95, 0.05);
      if (s.shoeAccent) {
        const acc = plastic(s.shoeAccent, { rough: 0.48 });
        // Outer & inner royal-blue sneaker stripes
        add(knee, block(0.036, 0.084, 0.56, { r: 0.014 }), acc, x * 0.51, -0.81, 0.03, 10, 0, 0);
        add(knee, block(0.028, 0.072, 0.44, { r: 0.012 }), acc, -x * 0.51, -0.81, 0.03, 10, 0, 0);
        // Heel tab
        add(knee, block(0.48, 0.16, 0.06, { r: 0.022 }), acc, 0, -0.76, -0.51);
        // Tongue accent at front ankle
        add(knee, block(0.42, 0.09, 0.16, { r: 0.025 }), acc, 0, -0.665, 0.34, -14, 0, 0);
      }
    }

    if (s.skirt) add(K.tilt, block(2.08, 0.95, 1.06, { r: 0.1, prof: [[0, 0.7], [1, 0]] }), s.skirt, 0, -0.28, 0);
    K.root.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) o.frustumCulled = true; });
    return K;
  }

  function makePieces(s) {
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

  function makeCharacter(name, overrides = {}) {
    const entry = CHARACTERS[name];
    if (!entry) throw new Error(`Unknown character preset: "${name}". Available: ${Object.keys(CHARACTERS).join(', ')}`);
    const merged = deepMerge(entry.spec || entry, overrides);
    return makeKid(merged);
  }

  function makeMainCharacter(overrides = {}) {
    const mainEntry = Object.values(CHARACTERS).find((c) => c.role === 'main-character') || CHARACTERS.miko;
    if (!mainEntry) throw new Error('No main character preset found in CHARACTERS.');
    return makeCharacter(mainEntry.id, overrides);
  }

  return { makeKid, makePieces, makeCharacter, makeMainCharacter };
}
