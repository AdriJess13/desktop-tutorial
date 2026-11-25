{
  // ---------------------------------------------------------------- content (change this for a new topic)
  // "Por qué la tostada cae del lado de la mantequilla" (Robert Matthews, 1995): a slice slides off a normal table
  // (about 75 cm), only has time for half a turn and lands butter-down. A second table grows to about 3 m: from there
  // the slice has time for a whole turn and lands butter-up. 1 world unit = 50 cm.
  const H1 = 1.5, H2 = 6.0;                    // table tops: 75 cm and 3 m
  const WORDS = { low: '75 cm', half: 'media\nvuelta', high: '3 m', full: '¡vuelta\nentera!' };
  const BOX = {
    card: '#e98a3c', floor: '#e98a3c',
    crust: ['#c0702c', '#9a531d'], crumb: ['#f6e2b5', '#efcf8e'], butter: ['#f9d84a', '#fff2a6'],
    table: ['#2f4a8c', '#4467b8'], leg: ['#253677', '#3a57a8'], cream: ['#f3e6cd', '#eec78c'], coral: ['#de3a26', '#f2814f'], mint: ['#3aa58c', '#7fd0b4'],
  };
  const FONT = '700 200px "Fredoka"';
  const DURATION = 11;

  const POSES = 15;
  const pose = (t) => Math.floor(t * POSES + 1e-3) / POSES;
  const snap = (t) => Math.round(t * POSES) / POSES;
  const since = (tq, t0) => Math.round((tq - t0) * POSES);
  const nudge = (id, tq, amt) => (K.hash(id, Math.round(tq * POSES)) - 0.5) * 2 * amt;

  // one schedule for picture and sound
  function schedule() {
    const s = {
      push1: snap(0.5), tip1: snap(1.1), land1: snap(1.1 + 0.8),     // slides to the edge, tips, falls half a turn
      word75: snap(0.35), wordHalf: snap(2.45),
      grow: [snap(3.6), snap(5.6)],                                  // the second table is built up, pose by pose
      word3: snap(5.8),
      tip2: snap(6.9), land2: snap(6.9 + 1.6),                       // twice the fall time from four times the height
      wordFull: snap(8.95),
    };
    s.grows = Array.from({ length: 9 }, (_, i) => snap(K.lerp(s.grow[0], s.grow[1], i / 8)));
    return s;
  }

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
  const SL = { w: 0.78, h: 0.16, d: 0.72 };                         // a slice of bread, about 20 cm across at this scale... friendly, not exact
  function toast(seed) {
    const g = new THREE.Group();
    g.add(part(lumpy(K.roundedBox(SL.w, SL.h, SL.d, 0.07, 5), { amount: 0.018, size: 0.35, seed, dents: 2, dentSize: 0.15, dentDepth: 0.015 }), clay(BOX.crust, { marbleAmount: 0.35, marbleSize: 0.15 })));
    const crumb = part(lumpy(K.roundedBox(SL.w - 0.14, 0.05, SL.d - 0.14, 0.025, 4), { amount: 0.01, size: 0.25, seed: seed + 1 }), clay(BOX.crumb, { marbleAmount: 0.5, marbleSize: 0.08, bump: 0.012 }));
    crumb.position.y = SL.h / 2 - 0.012; g.add(crumb);
    const crumbB = crumb.clone(); crumbB.position.y = -SL.h / 2 + 0.012; crumbB.rotation.x = Math.PI; g.add(crumbB);
    const butter = part(lumpy(K.roundedBox(0.36, 0.08, 0.3, 0.035, 4), { amount: 0.016, size: 0.2, seed: seed + 2, dents: 1, dentSize: 0.12, dentDepth: 0.02 }), clay(BOX.butter, { marbleAmount: 0.4, roughness: 0.45, sheen: 0.6 }));
    butter.position.set(0.03, SL.h / 2 + 0.05, -0.02); butter.rotation.y = 0.25; g.add(butter);
    return { g, butter };
  }
  function table(h, seed, top) {
    const g = new THREE.Group(), legs = [];
    const T = part(lumpy(K.roundedBox(1.9, 0.22, 1.5, 0.08, 6), { amount: 0.03, size: 0.6, seed, dents: 3, dentSize: 0.3, dentDepth: 0.03 }), clay(top || BOX.table, { marbleAmount: 0.3 }));
    g.add(T);
    for (const [x, z] of [[-0.75, -0.55], [0.75, -0.55], [-0.75, 0.55], [0.75, 0.55]]) { const L = part(lumpy(new THREE.CylinderGeometry(0.09, 0.11, 1, 16, 6), { amount: 0.02, size: 0.3, seed: seed + x * 7 + z * 3 }), clay(BOX.leg, { marbleAmount: 0.25 })); L.position.set(x, 0, z); g.add(L); legs.push(L); }
    const set = (hh) => { T.position.y = hh - 0.11; legs.forEach((L) => { L.scale.y = hh - 0.2; L.position.y = (hh - 0.2) / 2; }); };
    set(h);
    return { g, set };
  }

  registerStyle({
    id: 'soft-clay-tostada',
    name: 'Soft Clay',
    family: 'Material worlds',
    topic: 'Por qué la tostada cae del lado de la mantequilla',
    duration: DURATION,
    fonts: [FONT],
    render: { samples: 48, shutter: 0, tone: 'neutral', exposure: 1.0, bloom: 0.06, bloomThreshold: 1.1, vignette: 0.26, grain: 0.014, fov: 30, background: '#5a2c10' },

    build(S) {
      const { scene, camera } = S;
      const plan = schedule(), rnd = K.rng(7);

      const KEY = 1500;
      K.env(S, { top: '#f6f2ea', horizon: '#e9d2b8', bottom: '#6b4a32', intensity: 0.22, panels: [{ pos: [-9, 12, 10], size: [16, 12], color: '#fff2df', power: 2.4 }] });
      const key = K.spot(S, { pos: [-7, 13, 10], target: [0.2, 2.6, -0.4], color: '#fff0dc', power: KEY, angle: 0.55, penumbra: 1, soft: 1.3, near: 6, far: 45, bias: -0.0003 });
      K.skyLight(S, { color: '#ffeedd', power: 0.7, size: 9.5, center: [0, 2.5, 0], spread: 0.85 });

      // the seamless paper sweep
      const FLOOR_BACK = -2.0, COVE = 1.9, WALL = FLOOR_BACK - COVE;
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

      // ---- the two tables, side by side
      const X1 = -1.9, X2 = 2.3;
      const t1 = table(H1, 11), t2 = table(H1, 23, BOX.mint);
      t1.g.position.set(X1, 0, 0); t1.g.rotation.y = 0.04; t2.g.position.set(X2, 0, -0.1); t2.g.rotation.y = -0.05;
      scene.add(t1.g, t2.g);
      // a plate and a cup on the first table, so it reads as breakfast
      const plate = part(lumpy(new THREE.CylinderGeometry(0.36, 0.3, 0.06, 28, 2), { amount: 0.012, size: 0.3, seed: 5 }), clay(BOX.cream, { marbleAmount: 0.15 }));
      plate.position.set(X1 - 0.45, H1 + 0.03, 0.15); scene.add(plate);
      const cup = new THREE.Group(); cup.add(part(lumpy(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 22, 3), { amount: 0.01, size: 0.2, seed: 6 }), clay(BOX.coral, { marbleAmount: 0.3 })));
      const handle = part(lumpy(new THREE.TorusGeometry(0.08, 0.03, 10, 18), { amount: 0.006, size: 0.15, seed: 7 }), clay(BOX.coral)); handle.position.set(0.17, 0.02, 0); handle.rotation.y = 0; cup.add(handle);
      cup.position.set(X1 - 0.5, H1 + 0.15, -0.4); scene.add(cup);

      // ---- the two slices: same bread, same butter, only the height differs
      const A = toast(31), B = toast(57);
      scene.add(A.g, B.g);
      const splat = part(lumpy(new THREE.CylinderGeometry(0.3, 0.32, 0.03, 24, 1), { amount: 0.03, size: 0.15, seed: 9 }), clay(BOX.butter, { marbleAmount: 0.4, roughness: 0.4 }));
      scene.add(splat);

      // ---- words pressed onto the backdrop, letter by letter
      const stuck = [];
      const press = (text, land, at, size, colour, id) => {
        const opts = { font: FONT, size, depth: size * 0.22, bevel: size * 0.07, bevelSegments: 4 }, mat = clay(colour, { marbleAmount: 0.2 });
        K.text3dLetters(text, opts).forEach((L, i) => {
          const m = part(lumpy(L.geometry, { amount: size * 0.015, size: size * 0.4, seed: id * 10 + i }), mat);
          stuck.push({ m, land: snap(land + i * 1 / POSES), at: [at[0] + L.x, at[1] + L.y + rnd.range(-0.02, 0.02), WALL], depth: size * 0.22, tilt: rnd.range(-0.04, 0.04), id: id * 100 + i }); scene.add(m);
        });
      };
      press(WORDS.low, plan.word75, [-1.45, 3.55], 0.75, BOX.cream, 1);
      press(WORDS.half, plan.wordHalf, [-1.3, 2.25], 0.52, BOX.coral, 2);
      press(WORDS.high, plan.word3, [X2, H2 + 1.15], 1.05, BOX.cream, 3);
      press(WORDS.full, plan.wordFull, [0.8, 2.25], 0.52, BOX.mint, 4);

      // ---- the fall: tip over the edge, turn in the air, hit the floor as a squashed pose, settle
      // dir = +1 falls off the right edge, -1 off the left. turns = how far round it gets before it lands.
      const fall = (o, tq, tStart, tTip, tLand, edgeX, h, dir, turns, restX) => {
        const top = h + SL.h / 2 + 0.005;
        if (tq < tTip) {                                   // pushed along the table toward the edge
          const u = K.seg(tq, tStart, tTip, K.ease.inOut);
          o.g.position.set(edgeX - dir * K.lerp(0.75, 0.32, u), top, 0.05); o.g.rotation.set(0, 0, 0); o.g.scale.set(1, 1, 1);
          return;
        }
        if (tq < tLand) {                                  // falling: turns at a steady rate, drops faster and faster
          const u = (tq - tTip) / (tLand - tTip), y = K.lerp(top, SL.h / 2 + 0.01, u * u);
          o.g.position.set(edgeX + dir * (0.05 + u * Math.abs(restX - edgeX)), y + Math.sin(Math.PI * u) * 0.05, 0.05);
          o.g.rotation.set(0, 0, -dir * 2 * Math.PI * turns * K.ease.out(Math.min(1, u * 1.08))); o.g.scale.set(1, 1, 1);
          return;
        }
        const a = since(tq, tLand), sq = a === 0 ? [1.18, 0.62] : a === 1 ? [0.94, 1.12] : a === 2 ? [1.03, 0.96] : [1, 1];
        o.g.position.set(restX, SL.h / 2 * sq[1] + 0.01, 0.05);
        o.g.rotation.set(nudge(o === A ? 1 : 2, tq, 0.02) * K.clamp(1 - a / 4), 0, -dir * 2 * Math.PI * turns);
        o.g.scale.set(sq[0], sq[1], sq[0]);
      };

      // ---- camera: macro on the slice, follow it down, pull back to show both tables, then up to the tall one
      const cam = {
        pos: K.path([[0, [X1 + 0.3, H1 + 0.75, 4.3]], [1.4, [X1 + 0.95, H1 + 0.3, 4.3]], [2.6, [-0.9, 2.1, 8.2]], [4.6, [0.2, 4.2, 18.0]], [6.4, [0.2, 4.6, 20.5]], [8.6, [0.15, 4.1, 19.6]], [DURATION, [0.15, 3.9, 19.0]]]),
        aim: K.path([[0, [X1 + 0.2, H1 + 0.08, 0]], [1.4, [X1 + 0.8, H1 - 0.1, 0]], [2.6, [-0.9, 1.75, 0]], [4.6, [0.2, 3.6, -0.6]], [6.4, [0.2, 4.0, -0.8]], [8.6, [0.15, 3.5, -0.6]], [DURATION, [0.15, 3.4, -0.6]]]),
        focus: K.path([[0, [X1 + 0.15, H1 + 0.1, 0.05]], [1.4, [X1 + 0.85, H1, 0.05]], [2.6, [-0.9, 0.9, 0.05]], [4.6, [0.0, 2.5, -0.4]], [8.6, [0.2, 1.2, -0.2]], [DURATION, [0.0, 0.5, 0.0]]]),
        ap: K.track([[0, 0.05], [2.6, 0.05], [4.6, 0.06], [8.6, 0.05], [DURATION, 0.045]]),
      };

      return {
        update(t) {
          const tq = pose(t);
          // the tall table is built up pose by pose, in uneven steps, flinching as each bit of clay is added
          const steps = plan.grows.filter((g) => tq >= g).length, h2 = K.lerp(H1, H2, steps / plan.grows.length) + (steps && steps < plan.grows.length ? nudge(5, tq, 0.04) : 0);
          t2.set(h2);
          // slice A on the low table, slice B rides up on the tall one
          fall(A, tq, plan.push1, plan.tip1, plan.land1, X1 + 0.85, H1, 1, 0.5, -0.48);
          if (tq < plan.tip2) { B.g.position.set(X2 - 0.05, h2 + SL.h / 2 + 0.005, 0.0); B.g.rotation.set(0, 0.12, 0); B.g.scale.set(1, 1, 1); if (tq > plan.grow[1]) { const u = K.seg(tq, plan.grow[1] + 0.3, plan.tip2, K.ease.inOut); B.g.position.x = X2 - 0.05 - 0.43 * u; } }
          else fall(B, tq, plan.tip2, plan.tip2, plan.land2, X2 - 0.85, H2, -1, 1.0, 0.5);
          // the butter left on the floor under slice A
          const as = since(tq, plan.land1); splat.visible = as >= 0; splat.position.set(-0.46, 0.012, 0.05); splat.scale.set(as === 0 ? 1.25 : 1, 1, as === 0 ? 1.25 : 1);
          A.butter.scale.set(1, as >= 0 ? 0.55 : 1, 1);

          for (const w of stuck) {
            const a = since(tq, w.land), s = a === 0 ? [1.2, 0.45] : a === 1 ? [0.93, 1.22] : a === 2 ? [1.03, 0.94] : [1, 1], loose = K.clamp(1 - a / 5);
            w.m.visible = a >= 0;
            w.m.scale.set(s[0], s[0], s[1]);
            w.m.position.set(w.at[0] + nudge(w.id, tq, 0.02) * loose, w.at[1] + nudge(w.id + 0.3, tq, 0.02) * loose, w.at[2] + w.depth * s[1] / 2 - 0.03);
            w.m.rotation.z = w.tilt + nudge(w.id + 0.6, tq, 0.07) * loose;
          }
          key.intensity = KEY * (1 + nudge(1, tq, 0.012));
          K.look(camera, cam.pos(t), cam.aim(t)); K.focus(camera, cam.focus(t), cam.ap(t));
        },
      };
    },

    sound(k) {
      const plan = schedule();
      k.bed('room', 0, DURATION, { gain: 0.9 });
      k.music('pad', 0, DURATION, { bpm: 72, gain: 0.45, chords: [['C4', 'E4', 'G4', 'B4'], ['F3', 'A3', 'C4', 'E4']] });
      const slap = (t, pan, f) => { k.play('slap', t, { gain: 0.45, pan }); k.play('pop', t, { gain: 0.5, f, pan }); };
      [plan.word75, plan.wordHalf, plan.word3, plan.wordFull].forEach((t0, wi) => { const n = [WORDS.low, WORDS.half, WORDS.high, WORDS.full][wi].replace(/\s/g, '').length; for (let i = 0; i < n; i++) slap(t0 + i / POSES, -0.3 + 0.08 * i, 420 + 40 * i); });
      // slice A: a soft scrape along the table, a whoosh, a wet butter-side splat
      k.noise(plan.push1, { dur: plan.tip1 - plan.push1, color: 'pink', filter: 'bandpass', f: 1200, q: 1, gain: 0.08, a: 0.05 });
      k.play('whoosh', plan.tip1, { gain: 0.35, dur: plan.land1 - plan.tip1 });
      k.play('press', plan.land1, { gain: 0.8, pan: -0.1 }); k.noise(plan.land1, { dur: 0.15, color: 'brown', filter: 'lowpass', f: 600, gain: 0.35 }); k.play('error', plan.land1 + 0.25, { gain: 0.4, f: 'A3' });
      // the tall table is built up, one squelchy lump at a time
      plan.grows.forEach((t0, i) => { k.play('thud', t0, { gain: 0.35, f: 140 - i * 6 }); k.play('pop', t0, { gain: 0.25, f: 300 + i * 30 }); });
      // slice B: a longer fall, the whoosh rises, lands with a soft dry thump: butter up
      k.play('whoosh', plan.tip2, { gain: 0.4, dur: plan.land2 - plan.tip2, top: 3200 });
      k.play('thud', plan.land2, { gain: 0.6, f: 120 }); k.play('success', plan.land2 + 0.25, { gain: 0.6, f: 'G5' });
    },
  });
}
