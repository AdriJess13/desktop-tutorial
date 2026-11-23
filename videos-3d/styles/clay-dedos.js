{
  // ---------------------------------------------------------------- content (change this for a new topic)
  // "Por qué se arrugan los dedos en el agua", in plasticine: a clay hand dips its fingertips in a bowl of water, the
  // nerve gives the order (a yellow spark runs down to the fingertips), the hand comes out and its fingertips pucker
  // pose by pose, like grooves pressed in with a modelling tool, and a clay tyre rolls up beside it: the same tread.
  const WORDS = [   // pressed onto the front of the bowl, letter by letter; each set is peeled off when the next arrives
    { text: 'en el agua', at: 0.45, size: 0.42, colour: 'coral' },
    { text: 'el nervio\nda la orden', at: 2.9, size: 0.34, colour: 'yellow' },
    { text: 'la piel\nse arruga', at: 5.6, size: 0.36, colour: 'coral' },
    { text: '¡como un\nneumático!', at: 8.3, size: 0.34, colour: 'tyre' },
  ];
  const BOX = {
    card: '#2b7a86', skin: ['#eab08c', '#d98f6c'], nail: ['#f4d6c6', '#ffffff'], bowl: ['#f3e6cd', '#eec78c'], water: '#4fb3d9',
    yellow: ['#f4ad08', '#ee7f14'], cream: ['#f3e6cd', '#eec78c'], coral: ['#de3a26', '#f2814f'], tyre: ['#2c2d33', '#45464e'], hub: ['#c9ced6', '#ffffff'],
  };
  const FONT = '700 200px "Fredoka"';
  const DURATION = 11;

  const POSES = 15;
  const pose = (t) => Math.floor(t * POSES + 1e-3) / POSES;
  const since = (tq, t0) => Math.round((tq - t0) * POSES);
  const nudge = (id, tq, amt) => (K.hash(id, Math.round(tq * POSES)) - 0.5) * 2 * amt;

  // one schedule for picture and sound
  const T = {
    dip: [0.15, 1.35],           // the hand comes down and the fingertips go in
    ripple: 1.35,
    spark: [2.7, 4.3],           // the spark runs from the wrist down the four fingers into the water
    lift: [4.6, 5.5],            // out of the water...
    turn: [5.5, 6.2],            // ...turned to show the fingertips
    wrinkle: [6.3, 6.75, 7.2],   // three replacement poses: smooth -> a little -> more -> fully puckered
    drops: [4.75, 4.95, 5.2],
    tyre: [7.9, 9.0],            // the tyre rolls in and settles
    tap: 9.6,                    // the hand gives it a little tap
  };

  // ---------------------------------------------------------------- the clay kit (from the reference style)
  let SURFACE = null;
  function claySurface() {
    if (SURFACE) return SURFACE;
    const N = 1024, r = K.rng(3);
    SURFACE = K.canvasTex(N, N, (ctx) => {
      ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, N, N);
      const tiled = (x, y, pad, draw) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -pad || x + ox > N + pad || y + oy < -pad || y + oy > N + pad) continue; ctx.save(); ctx.translate(x + ox, y + oy); draw(); ctx.restore(); } };
      const pc = document.createElement('canvas'); pc.width = pc.height = 440; const p = pc.getContext('2d');
      for (let i = 0; i < 8; i++) {
        const R = r.range(80, 160), sp = r.range(13, 17), ph = [r.range(0, 6.3), r.range(0, 6.3)], sx = r.range(0.62, 0.82);
        p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, 440, 440);
        p.translate(220, 220); p.rotate(r.range(0, 6.3));
        let g = p.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(0,0,0,0.26)'); g.addColorStop(0.75, 'rgba(0,0,0,0.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        p.fillStyle = g; p.fillRect(-220, -220, 440, 440);
        p.strokeStyle = 'rgba(255,255,255,0.5)'; p.lineWidth = sp * 0.4; p.lineJoin = 'round';
        for (let k = 1; k * sp < R * 1.6; k++) {
          p.beginPath();
          for (let a = 0; a < 6.283; a += 0.05) { const rr = k * sp * (1 + 0.07 * Math.sin(3 * a + ph[0]) + 0.04 * Math.sin(5 * a + ph[1] + k * 0.4)), X = rr * Math.cos(a) * sx, Y = rr * Math.sin(a) * 1.15 + k * sp * 0.42; if (a === 0) p.moveTo(X, Y); else p.lineTo(X, Y); }
          p.closePath(); p.stroke();
        }
        p.globalCompositeOperation = 'destination-in'; g = p.createRadialGradient(0, 0, R * 0.25, 0, 0, R); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        p.fillStyle = g; p.fillRect(-220, -220, 440, 440);
        tiled(r.range(0, N), r.range(0, N), 230, () => ctx.drawImage(pc, -220, -220));
      }
      ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const L = r.range(120, 430), a = r.range(0, 6.3), w = r.range(2, 5), bend = r.range(-30, 30);
        tiled(r.range(0, N), r.range(0, N), 460, () => {
          ctx.rotate(a);
          ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-L / 2, 0); ctx.quadraticCurveTo(0, bend, L / 2, 0); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = w * 0.8; ctx.beginPath(); ctx.moveTo(-L / 2, w); ctx.quadraticCurveTo(0, bend + w, L / 2, w); ctx.stroke();
        });
      }
      for (let i = 0; i < 4; i++) {
        const a = r.range(0, 6.3), pts = Array.from({ length: 9 }, (_, k) => [(k - 4) * 85, r.range(-26, 26)]);
        tiled(r.range(0, N), r.range(0, N), 420, () => {
          ctx.rotate(a);
          for (const [dy, style, w] of [[0, 'rgba(0,0,0,0.4)', 3.5], [5, 'rgba(255,255,255,0.22)', 5]]) { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy))); ctx.stroke(); }
        });
      }
      for (let i = 0; i < 170; i++) {
        const rad = r.range(1.5, 4.5) * (r.chance(0.08) ? 2.4 : 1), up = r.chance(0.22);
        tiled(r.range(0, N), r.range(0, N), 16, () => { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rad); g.addColorStop(0, up ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.8)'); g.addColorStop(1, up ? 'rgba(255,255,255,0)' : 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, 7); ctx.fill(); });
      }
      const im = ctx.getImageData(0, 0, N, N), d = im.data;
      for (let i = 0; i < d.length; i += 4) { const v = d[i] + r.range(-7, 7); d[i] = d[i + 1] = d[i + 2] = v; }
      ctx.putImageData(im, 0, 0);
    }, { data: true, repeat: [1, 1] });
    return SURFACE;
  }
  const CLAY_GLSL = `
    uniform sampler2D uSurf; uniform vec3 uOff, uMarble; uniform float uTile, uBump, uLump, uLumpSize, uMarbleAmt, uMarbleSize;
    varying vec3 vClayP, vClayN;
    float cHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float cNoise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(mix(mix(cHash(i), cHash(i + vec3(1,0,0)), f.x), mix(cHash(i + vec3(0,1,0)), cHash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(cHash(i + vec3(0,0,1)), cHash(i + vec3(1,0,1)), f.x), mix(cHash(i + vec3(0,1,1)), cHash(i + vec3(1,1,1)), f.x), f.y), f.z); }
    vec2 clayH(vec3 p, vec3 w){
      vec3 q = p / uTile + uOff;
      float fine = dot(w, vec3(texture2D(uSurf, q.zy).r, texture2D(uSurf, q.xz).r, texture2D(uSurf, q.xy).r)) - 0.5;
      vec3 l = p / uLumpSize + uOff * 9.0;
      return vec2(uBump * fine + uLump * (cNoise(l) + 0.5 * cNoise(l * 2.3 + 5.0) - 0.75), fine);
    }
    vec3 clayBump(vec3 pos, vec3 n, vec2 dH, float face){
      vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx);
      float det = dot(sx, r1) * face;
      return normalize(abs(det) * n - sign(det) * (dH.x * r1 + dH.y * r2));
    }`;
  let clayCount = 0;
  function clay(colour, o = {}) {
    const [base, mix] = Array.isArray(colour) ? colour : [colour, o.marble || colour], c = new THREE.Color(base), r = K.rng(101 + clayCount++);
    const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: o.roughness == null ? 0.6 : o.roughness, metalness: 0,
      sheen: o.sheen == null ? 0.4 : o.sheen, sheenRoughness: 0.5, sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.2) });
    const u = { uSurf: { value: claySurface() }, uOff: { value: new THREE.Vector3(r(), r(), r()) }, uMarble: { value: new THREE.Color(mix) },
      uTile: { value: o.tile || 1.5 }, uBump: { value: o.bump == null ? 0.007 : o.bump }, uLump: { value: o.lump == null ? 0.02 : o.lump }, uLumpSize: { value: o.lumpSize || 0.3 },
      uMarbleAmt: { value: o.marbleAmount == null ? 0.4 : o.marbleAmount }, uMarbleSize: { value: o.marbleSize || 0.5 } };
    m.userData.clay = u;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClayP, vClayN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvClayP = position; vClayN = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + CLAY_GLSL)
        .replace('#include <map_fragment>', `#include <map_fragment>
          vec3 cW = pow(abs(normalize(vClayN)), vec3(4.0)); cW /= cW.x + cW.y + cW.z;
          vec2 cH = clayH(vClayP, cW);
          vec2 cD = vec2(clayH(vClayP + dFdx(vClayP), cW).x, clayH(vClayP + dFdy(vClayP), cW).x) - cH.x;
          float cM = cNoise(vClayP * 0.7 / uMarbleSize + uOff * 5.0);
          float cS = smoothstep(0.3, 0.95, sin(dot(vClayP, vec3(1.1, 1.8, 0.9)) / uMarbleSize + cM * 9.0 + uOff.x * 40.0)) * (0.35 + cM);
          diffuseColor.rgb = mix(diffuseColor.rgb, uMarble, clamp(uMarbleAmt * cS, 0.0, 1.0));
          diffuseColor.rgb *= 1.0 + 0.3 * cH.y;`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.55 * cH.y + 0.12 * (cM - 0.5), 0.32, 1.0);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = clayBump(-vViewPosition, normal, cD, faceDirection);');
    };
    m.customProgramCacheKey = () => 'soft-clay';
    return m;
  }
  function lumpy(geo, o = {}) {
    const amount = o.amount == null ? 0.03 : o.amount, f = 1 / (o.size || 0.6), seed = o.seed || 1;
    const g = geo.clone(), n = K.noise(seed), r = K.rng(seed + 77), P = g.attributes.position, N = g.attributes.normal, dents = [];
    for (let i = 0; i < (o.dents || 0); i++) { const k = r.int(0, P.count - 1); dents.push([P.getX(k), P.getY(k), P.getZ(k), N.getX(k), N.getY(k), N.getZ(k), (o.dentSize || 0.25) * r.range(0.7, 1.3), (o.dentDepth || 0.04) * r.range(0.6, 1.2)]); }
    const warp = (x, y, z, out) => {
      let dx = 2 * amount * n.n3(x * f + 31.4, y * f, z * f), dy = 2 * amount * n.n3(x * f, y * f + 47.2, z * f), dz = 2 * amount * n.n3(x * f, y * f, z * f + 12.9);
      for (const d of dents) { const q = Math.hypot(x - d[0], y - d[1], z - d[2]) / d[6]; if (q < 1) { const k = d[7] * (1 - q * q) * (1 - q * q); dx -= d[3] * k; dy -= d[4] * k; dz -= d[5] * k; } }
      return out.set(x + dx, y + dy, z + dz);
    };
    const p = new THREE.Vector3(), nn = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), E = 2e-3;
    for (let i = 0; i < P.count; i++) {
      p.fromBufferAttribute(P, i); nn.fromBufferAttribute(N, i);
      t1.set(0, 1, 0); if (Math.abs(nn.y) > 0.9) t1.set(1, 0, 0);
      t1.crossVectors(nn, t1).normalize(); t2.crossVectors(nn, t1);
      warp(p.x, p.y, p.z, a); warp(p.x + t1.x * E, p.y + t1.y * E, p.z + t1.z * E, b); warp(p.x + t2.x * E, p.y + t2.y * E, p.z + t2.z * E, c);
      b.sub(a); c.sub(a); nn.crossVectors(b, c).normalize();
      P.setXYZ(i, a.x, a.y, a.z); N.setXYZ(i, nn.x, nn.y, nn.z);
    }
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
  const part = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };


  // ---------------------------------------------------------------- the models (this topic)
  // A finger: a capsule from the knuckle (y = 0) to the tip. The pad side faces +z (the palm side). `wr` is how deep
  // the wrinkles are pressed in on the last third of the finger.
  function fingerGeo(len, r, wr, seed) {
    const prof = []; for (let i = 0; i <= 90; i++) { const y = (len + r) * i / 90; prof.push(new THREE.Vector2(y <= len ? r * (1 - 0.06 * y / len) : Math.sqrt(Math.max(0, r * r - (y - len) * (y - len))) * 0.94, y)); }
    prof[0].x = r * 0.999; prof.unshift(new THREE.Vector2(0.001, 0)); prof.push(new THREE.Vector2(0.001, len + r));
    const g = new THREE.LatheGeometry(prof, 40);   // many rows along the finger, so the pad can be grooved
    const p = g.attributes.position, n = new THREE.Vector3();
    g.computeVertexNormals(); const N = g.attributes.normal;
    const top = len + r;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = y / top;
      if (wr <= 0 || u < 0.58 || z < -0.2 * r) continue;
      const pad = K.smooth(0.0, 0.75 * r, z) * K.smooth(0.5, 0.62, u) * (1 - K.smooth(0.9, 0.97, u));
      const g1 = Math.pow(0.5 + 0.5 * Math.sin(y * 30 + 1.6 * Math.sin(x * 11 + seed)), 2) - 0.35;                    // ridges across the pad, wavy like a print
      const d = wr * pad * g1;
      n.set(N.getX(i), N.getY(i), N.getZ(i));
      p.setXYZ(i, x - n.x * d, y - n.y * d, z - n.z * d);
    }
    g.computeVertexNormals();
    return lumpy(g, { amount: 0.012, size: 0.25, seed });
  }
  const FINGERS = [   // [x of the knuckle, length, radius, splay]
    [-0.56, 1.0, 0.15, 0.07], [-0.19, 1.22, 0.165, 0.02], [0.19, 1.32, 0.17, -0.02], [0.56, 1.18, 0.165, -0.07],
  ];
  const WR = [0, 0.018, 0.03, 0.042];   // wrinkle depth of the four replacement poses

  registerStyle({
    id: 'soft-clay-dedos',
    name: 'Soft Clay',
    family: 'Material worlds',
    topic: 'Por qué se arrugan los dedos en el agua',
    duration: DURATION,
    fonts: [FONT],
    render: { samples: 48, shutter: 0, tone: 'neutral', exposure: 1.0, bloom: 0.06, bloomThreshold: 1.1, vignette: 0.26, grain: 0.014, fov: 30, background: '#0d3a3d' },

    build(S) {
      const { scene, camera } = S;
      const rnd = K.rng(7);

      const KEY = 1500;
      K.env(S, { top: '#f6f2ea', horizon: '#b9d2d0', bottom: '#3f6466', intensity: 0.22, panels: [{ pos: [-9, 12, 10], size: [16, 12], color: '#fff2df', power: 2.4 }] });
      const key = K.spot(S, { pos: [-7, 13, 10], target: [0, 3.0, -0.3], color: '#fff0dc', power: KEY, angle: 0.55, penumbra: 1, soft: 1.3, near: 6, far: 45, bias: -0.0003 });
      K.skyLight(S, { color: '#e2f2ff', power: 0.75, size: 9.5, center: [0, 2.5, 0], spread: 0.85 });

      // the seamless paper sweep
      const FLOOR_BACK = -1.6, COVE = 1.9, WALL = FLOOR_BACK - COVE;
      {
        const front = 16, height = 20, Lf = front - FLOOR_BACK, La = Math.PI / 2 * COVE, L = Lf + La + height - COVE;
        const g = new THREE.PlaneGeometry(70, 1, 1, 140), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const s = (p.getY(i) + 0.5) * L, x = p.getX(i);
          if (s < Lf) p.setXYZ(i, x, 0, front - s);
          else if (s < Lf + La) { const a = (s - Lf) / COVE; p.setXYZ(i, x, COVE - COVE * Math.cos(a), FLOOR_BACK - COVE * Math.sin(a)); }
          else p.setXYZ(i, x, COVE + s - Lf - La, WALL);
        }
        g.computeVertexNormals();
        const tooth = K.canvasTex(256, 256, (ctx) => { const im = ctx.createImageData(256, 256), r = K.rng(9); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 128 + r.range(-60, 60); im.data[i + 3] = 255; } ctx.putImageData(im, 0, 0); }, { data: true, repeat: [40, L * 0.6] });
        const card = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: BOX.card, roughness: 0.93, bumpMap: tooth, bumpScale: 0.35 }));
        card.receiveShadow = true; scene.add(card);
      }

      // ---- the bowl of water
      const bowl = part(lumpy(new THREE.LatheGeometry([[0, 0.02], [0.9, 0.04], [1.35, 0.35], [1.55, 0.95], [1.62, 1.0], [1.5, 1.02], [1.42, 0.6], [1.0, 0.22], [0, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)), 48), { amount: 0.03, size: 0.6, seed: 3, dents: 3, dentSize: 0.3, dentDepth: 0.03 }), clay(BOX.bowl, { marbleAmount: 0.25 }));
      bowl.position.set(0, 0, 0.2); scene.add(bowl);
      const waterMat = new THREE.MeshPhysicalMaterial({ color: BOX.water, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.3 });
      const water = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48).rotateX(-Math.PI / 2), waterMat); water.position.set(0, 0.82, 0.2); water.receiveShadow = true; scene.add(water);
      const ripples = [0, 1, 2].map((i) => { const m = part(new THREE.TorusGeometry(1, 0.025, 8, 48).rotateX(Math.PI / 2), clay('#cdeffa', { roughness: 0.3 })); m.position.set(0, 0.83, 0.2); scene.add(m); return m; });

      // ---- the hand: palm, four fingers (each with four replacement shapes), thumb, forearm. Palm faces +z.
      const skin = clay(BOX.skin, { marbleAmount: 0.2, marbleSize: 0.3, lump: 0.012 }), nailMat = clay(BOX.nail, { roughness: 0.35, marbleAmount: 0.3 });
      const hand = new THREE.Group(); scene.add(hand);
      hand.add(part(lumpy(K.roundedBox(1.55, 1.7, 0.55, 0.24, 6), { amount: 0.03, size: 0.5, seed: 11, dents: 3, dentSize: 0.3, dentDepth: 0.025 }), skin));
      const arm = part(lumpy(new THREE.CapsuleGeometry(0.5, 4.2, 8, 24).translate(0, -2.9, 0), { amount: 0.035, size: 0.7, seed: 12 }), skin); arm.scale.set(1, 1, 0.75); hand.add(arm);
      const fingers = FINGERS.map(([x, len, r, splay], fi) => {
        const g = new THREE.Group(); g.position.set(x, 0.72, 0); g.rotation.z = splay; hand.add(g);
        const shapes = WR.map((wr) => { const m = part(fingerGeo(len, r, wr, 20 + fi), skin); g.add(m); return m; });
        const nail = part(lumpy(K.roundedBox(r * 1.3, r * 1.5, r * 0.35, r * 0.15, 4), { amount: 0.006, size: 0.1, seed: 40 + fi }), nailMat);
        nail.position.set(0, len - r * 0.15, -r * 0.86); nail.rotation.x = -0.12; g.add(nail);                        // on the back of the finger
        for (const y of [len * 0.36, len * 0.68]) { const c = part(new THREE.TorusGeometry(r * 0.98, 0.012, 6, 24, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2 + Math.PI / 2), skin); c.position.set(0, y, 0); c.scale.set(1, 1, 1); g.add(c); }   // knuckle creases
        return { g, shapes, len, r };
      });
      const thumb = new THREE.Group(); thumb.position.set(0.72, -0.25, 0.12); thumb.rotation.z = -0.85; hand.add(thumb);
      thumb.add(part(fingerGeo(0.75, 0.19, 0, 30), skin));
      const tNail = part(lumpy(K.roundedBox(0.24, 0.27, 0.07, 0.03, 4), { amount: 0.005, size: 0.1, seed: 33 }), nailMat); tNail.position.set(0, 0.7, -0.17); thumb.add(tNail);

      // ---- the nerve's order: a yellow clay bolt at the wrist and four sparks that run down the fingers
      const yellow = clay(BOX.yellow, { roughness: 0.4, marbleAmount: 0.4 });
      const boltShape = new THREE.Shape([[0, 0.5], [0.22, 0.08], [0.06, 0.08], [0.2, -0.5], [-0.2, 0.0], [-0.04, 0.0], [-0.14, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)));
      const bolt = part(lumpy(new THREE.ExtrudeGeometry(boltShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }), { amount: 0.01, size: 0.15, seed: 50 }), yellow);
      hand.add(bolt); bolt.position.set(0, -0.95, 0.34);
      const sparks = FINGERS.map(() => { const m = part(lumpy(new THREE.SphereGeometry(0.11, 16, 12), { amount: 0.015, size: 0.08, seed: 51 }), yellow); hand.add(m); return m; });
      const drops = T.drops.map((_, i) => { const m = part(lumpy(new THREE.SphereGeometry(0.09, 14, 10).scale(0.85, 1.25, 0.85), { amount: 0.01, size: 0.06, seed: 60 + i }), clay('#7fd0ec', { roughness: 0.15 })); scene.add(m); return m; });

      // ---- the tyre: a fat black ring with a tread pressed into it, and a silver hub
      const tyre = new THREE.Group(); scene.add(tyre);
      {
        const tg = new THREE.TorusGeometry(0.75, 0.32, 24, 64), p = tg.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y, x), rr = Math.hypot(x, y); if (rr > 0.85) { const gr = Math.pow(0.5 + 0.5 * Math.sin(a * 34 + 3 * Math.sin(z * 9)), 5) * 0.06 * K.smooth(0.85, 1.05, rr); p.setXYZ(i, x - Math.cos(a) * gr, y - Math.sin(a) * gr, z); } }
        tg.computeVertexNormals();
        tyre.add(part(lumpy(tg, { amount: 0.02, size: 0.4, seed: 70 }), clay(BOX.tyre, { roughness: 0.7, marbleAmount: 0.3 })));
        tyre.add(part(lumpy(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 32).rotateX(Math.PI / 2), { amount: 0.015, size: 0.3, seed: 71 }), clay(BOX.hub, { roughness: 0.35 })));
      }

      // ---- words pressed onto the backdrop, letter by letter; each set is peeled off when the next arrives
      const stuck = [];
      WORDS.forEach((w, wi) => {
        const size = w.size, opts = { font: FONT, size, depth: size * 0.22, bevel: size * 0.07, bevelSegments: 4 }, mat = clay(BOX[w.colour], { marbleAmount: 0.2 });
        const next = WORDS[wi + 1] ? WORDS[wi + 1].at : 99;
        K.text3dLetters(w.text, opts).forEach((L, i) => {
          const m = part(lumpy(L.geometry, { amount: size * 0.015, size: size * 0.4, seed: wi * 10 + i }), mat);
          const y = 0.66 + L.y, rr = (y > 0.35 ? 1.35 + (y - 0.35) / 0.6 * 0.2 : 0.9 + (y - 0.04) / 0.31 * 0.45) + 0.02, ang = Math.asin(K.clamp(L.x / rr, -0.9, 0.9));
          stuck.push({ m, land: Math.round((w.at + i / POSES) * POSES) / POSES, off: next - 0.25, at: [Math.sin(ang) * rr, y + rnd.range(-0.015, 0.015), 0.2 + Math.cos(ang) * rr], ry: ang, depth: size * 0.22, tilt: rnd.range(-0.04, 0.04), id: wi * 100 + i }); scene.add(m);
        });
      });

      // ---- the camera: close on the fingertips going in, back to show the hand as it turns, then wide enough for the tyre
      const cam = {
        pos: K.path([[0, [0.0, 2.8, 10.6]], [2.6, [0.1, 2.9, 10.8]], [5.0, [0.0, 3.5, 10.6]], [6.6, [0.1, 4.95, 7.2]], [7.8, [0.1, 5.0, 7.0]], [9.2, [0.3, 2.9, 11.6]], [DURATION, [0.3, 2.9, 11.3]]]),
        aim: K.path([[0, [0.0, 2.4, 0]], [2.6, [0.0, 2.5, 0]], [5.0, [0.0, 3.3, 0]], [6.6, [0.1, 4.75, 0]], [7.8, [0.1, 4.8, 0]], [9.2, [0.3, 2.4, 0]], [DURATION, [0.3, 2.45, 0]]]),
        focus: K.path([[0, [0, 1.4, 0.4]], [2.6, [0, 2.2, 0.4]], [5.0, [0, 3.8, 0.6]], [6.6, [0.1, 4.8, 0.75]], [7.8, [0.1, 4.8, 0.75]], [9.2, [0.3, 3.5, 0.8]], [DURATION, [0.3, 3.5, 0.8]]]),
        ap: K.track([[0, 0.05], [5.0, 0.05], [6.6, 0.035], [7.8, 0.035], [9.2, 0.04], [DURATION, 0.04]]),
      };

      return {
        update(t) {
          const tq = pose(t);
          // the hand: fingers down into the bowl, then lifted, then turned up to face us (all on twos)
          const down = K.seg(tq, T.dip[0], T.dip[1], K.ease.out), lift = K.seg(tq, T.lift[0], T.lift[1], K.ease.inOut), turn = K.seg(tq, T.turn[0], T.turn[1], K.ease.inOut);
          const yDown = K.lerp(5.0, 3.12, down) + 2.4 * lift;                                   // the palm centre when fingers point down
          const yUp = 2.8;                                                                     // ...and when they point up, wrist toward the bowl
          hand.position.set(0.15 * turn, K.lerp(yDown, yUp + 0.6 * (1 - turn), turn), K.lerp(0.25, 0.6, turn));
          hand.rotation.set(0, 0, Math.PI * (1 - turn)); arm.rotation.x = 0.75 * turn;
          const jig = (since(tq, T.dip[1]) >= 0 && since(tq, T.dip[1]) < 4) || (lift > 0 && lift < 1) || (turn > 0 && turn < 1);
          hand.rotation.x = jig ? nudge(1, tq, 0.02) : 0; hand.rotation.y = jig ? nudge(2, tq, 0.03) : 0;
          // wrinkles: replacement shapes, one more pressed-in stage at each cue
          const stage = T.wrinkle.filter((w) => tq >= w).length;
          fingers.forEach((f) => f.shapes.forEach((m, i) => { m.visible = i === stage; }));
          // the order: the bolt pops in at the wrist, the sparks run down each finger to the tip
          const bk = since(tq, T.spark[0]);
          bolt.visible = bk >= 0 && tq < T.spark[1] + 0.3; bolt.scale.setScalar(bk === 0 ? 1.35 : bk === 1 ? 0.9 : 1);
          sparks.forEach((s, i) => {
            const f = fingers[i], u = K.seg(tq, T.spark[0] + 0.3 + i * 0.12, T.spark[1] - 0.25 + i * 0.12);
            s.visible = u > 0 && u < 1;
            const y = K.lerp(-0.7, 0.72 + f.len + f.r, u), x = K.lerp(0, FINGERS[i][0] + Math.sin(FINGERS[i][3]) * -(y - 0.72), K.smooth(0, 0.35, u));
            s.position.set(x, y, 0.34); s.scale.setScalar(1 + 0.25 * Math.sin(tq * 40));
          });
          // ripples when the fingers go in, and when they come out
          ripples.forEach((m, i) => {
            const a = Math.max(K.seg(tq, T.ripple + i * 0.25, T.ripple + i * 0.25 + 1.2), K.seg(tq, T.lift[0] + i * 0.2, T.lift[0] + i * 0.2 + 1.0));
            m.visible = a > 0 && a < 1; const r = 0.3 + 1.0 * a; m.scale.set(r, 1, r);
          });
          // drops fall from the fingertips back into the bowl
          drops.forEach((d, i) => { const a = K.seg(tq, T.drops[i], T.drops[i] + 0.35), x = FINGERS[i + 1][0]; d.visible = a > 0 && a < 1; d.position.set(x * 0.9, K.lerp(hand.position.y - 2.0, 0.85, a * a), 0.55); });
          // the tyre rolls in from the right and settles beside the hand; a little tap at the end
          const tr = K.seg(tq, T.tyre[0], T.tyre[1]), ta = since(tq, T.tap);
          const tl = since(tq, T.tyre[1]), sq = tl === 0 ? [1.12, 0.82] : tl === 1 ? [0.95, 1.06] : [1, 1];
          tyre.scale.set(0.5 * sq[0], 0.5 * sq[1], 0.5); tyre.position.set(K.lerp(4.2, 1.18, tr), K.lerp(0.6, 1.5, tr) + 1.3 * Math.sin(Math.PI * tr), 1.2); tyre.rotation.set(0, -0.35, (4.2 - tyre.position.x) / 0.53);   // hops in and lands on the rim
          if (ta >= 0 && ta < 3) tyre.position.x += [0.06, 0.03, 0.01][ta];
          if (ta >= 0 && ta < 3) hand.rotation.z += [-0.05, -0.02, 0][ta];

          for (const w of stuck) {
            const a = since(tq, w.land), b = since(tq, w.off), s = a === 0 ? [1.2, 0.45] : a === 1 ? [0.93, 1.22] : a === 2 ? [1.03, 0.94] : [1, 1], loose = K.clamp(1 - a / 5);
            const gone = b >= 0 ? K.clamp(1 - b / 3) : 1;
            w.m.visible = a >= 0 && gone > 0.01;
            w.m.scale.set(s[0] * gone, s[0] * gone, s[1]);
            const out = w.depth * s[1] / 2 - 0.02;
            w.m.position.set(w.at[0] + Math.sin(w.ry) * out + nudge(w.id, tq, 0.015) * loose, w.at[1] + nudge(w.id + 0.3, tq, 0.015) * loose, w.at[2] + Math.cos(w.ry) * out);
            w.m.rotation.set(0, w.ry, w.tilt + nudge(w.id + 0.6, tq, 0.07) * loose);
          }
          key.intensity = KEY * (1 + nudge(1, tq, 0.012));
          K.look(camera, cam.pos(t), cam.aim(t)); K.focus(camera, cam.focus(t), cam.ap(t));
        },
      };
    },

    sound(k) {
      k.bed('room', 0, DURATION, { gain: 0.9 });
      k.music('pad', 0, DURATION, { bpm: 66, gain: 0.45, chords: [['G3', 'B3', 'D4', 'A4'], ['C4', 'E4', 'G4', 'D5']] });
      const slap = (t, pan, f) => { k.play('slap', t, { gain: 0.4, pan }); k.play('pop', t, { gain: 0.45, f, pan }); };
      WORDS.forEach((w) => { const n = w.text.replace(/\s/g, '').length; for (let i = 0; i < n; i++) slap(w.at + i / POSES, -0.3 + 0.06 * i, 420 + 35 * i); });
      // fingertips into the water: a soft plunge and a few bubbles
      k.noise(T.dip[1] - 0.05, { dur: 0.35, color: 'pink', filter: 'lowpass', f: [[0, 2200], [0.3, 500]], gain: 0.3 });
      [0.1, 0.25, 0.45].forEach((d, i) => k.play('blip', T.dip[1] + d, { gain: 0.25, f: ['C6', 'E6', 'G6'][i], type: 'sine' }));
      // the order: a little zap and four sparks running down
      k.play('glitch', T.spark[0], { gain: 0.5 }); FINGERS.forEach((_, i) => k.play('blip', T.spark[0] + 0.3 + i * 0.12, { gain: 0.25, f: ['A5', 'C6', 'E6', 'A6'][i], type: 'sine' }));
      // out of the water, drips, and the turn
      k.noise(T.lift[0], { dur: 0.5, color: 'pink', filter: 'bandpass', f: [[0, 600], [0.5, 2400]], q: 0.8, gain: 0.18 });
      T.drops.forEach((t0) => k.play('blip', t0 + 0.35, { gain: 0.25, f: 'E6', type: 'sine' }));
      k.play('swish', T.turn[0], { dur: T.turn[1] - T.turn[0], gain: 0.25 });
      // each wrinkle stage: a modelling tool pressing into clay
      T.wrinkle.forEach((t0, i) => { k.play('press', t0, { gain: 0.45 + 0.1 * i }); k.play('tick', t0, { gain: 0.3, f: 2400 + i * 400 }); });
      // the tyre rolls in and the hand taps it
      k.play('roller', T.tyre[0], { dur: T.tyre[1] - T.tyre[0], gain: 0.3, pan: 0.5 }); k.play('thud', T.tyre[1], { gain: 0.35, f: 110, pan: 0.4 });
      k.play('tock', T.tap, { gain: 0.45, f: 380, pan: 0.3 }); k.play('success', T.tap + 0.2, { gain: 0.55, f: 'G5' });
    },
  });
}
