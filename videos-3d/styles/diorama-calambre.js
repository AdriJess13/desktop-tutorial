{
  // ---------------------------------------------------------------- content (change this block for a new topic)
  // "Por qué te da calambre el coche": a winter evening on one tile. The car (the thing the story follows) drives
  // home and parks, the driver slides out across the seat and picks up charge, the dry winter air keeps it on them,
  // and when they touch the door it all jumps across in one spark. Three stops, three signs.
  const SIGNS = [
    { word: 'ROCE', at: [0.3, 0.3], h: 1.3 },        // behind the parked car: rubbing on the seat
    { word: 'AIRE SECO', at: [-1.25, -2.75], h: 1.15 },    // on the snowy hill
    { word: '¡ZAS!', at: [1.7, 0.5], h: 2.5 },        // beside the car door
  ];
  const CAPTIONS = [                                   // [from, to, text] small words at the top of the frame
    [0.0, 3.1, '¿Por qué te da calambre\nel coche?'],
    [3.25, 5.7, 'Al rozar el asiento,\ntu cuerpo se carga'],
    [5.8, 7.75, 'El aire seco del invierno\nno deja escapar la carga'],
    [7.9, 11.0, 'Tocas el metal…\n¡y se descarga de golpe!'],
  ];
  const TILE = { w: 7.2, d: 9.2, r: 0.95 }, FLOOR = -3.5;
  // the road leaves the back left corner, snakes forward and runs along the front past the parking spot
  const ROAD = [[-3.7, -1.6], [-2.6, -1.5], [-1.55, -1.1], [-1.05, -0.25], [-1.35, 0.7], [-0.9, 1.55], [0.2, 1.75], [1.3, 1.75], [2.4, 1.75], [3.7, 1.75]];
  const CAR_START_X = -2.5, CAR_STOP_X = 0.55;
  const HOME = { x: 1.9, z: -2.5, w: 2.2, d: 1.9, h: 1.3 };
  const CHARGES = 12;                                  // little glowing beads: the charge the driver picks up

  const PAL = {
    backdrop: '#b9cde0', evening: '#8696c2', grass: '#b7c79c', leaf: ['#5f9c78', '#3e7d68', '#8fb48a'], trunk: '#8b5b3e',
    earth: ['#5c4135', '#8f6248', '#c9955f', '#7c7f8e'], stone: ['#a9a9b0', '#d9cdb8', '#8d8f9c'], snow: '#f3f6fb',
    cream: '#f6ebd8', slate: '#44718a', mustard: '#f0b040', accent: '#e9573f', glass: '#2c4658', dark: '#272b36',
    road: '#6e7080', skin: '#f2c8a2', smoke: '#ffffff', lampGlow: '#ffc56e', charge: '#ffd23f', spark: '#d8ecff', coat: '#4f6bb0',
  };
  const FONT = '600 160px "Fredoka"';

  // ---------------------------------------------------------------- one schedule for picture and sound
  const T = {
    go: 0.35, arrive: 3.0,               // the drive home
    door: 3.2,                           // the driver's door swings open
    slide: [3.45, 4.55],                 // the driver slides out across the seat, charge piling up
    stand: 4.7,                          // feet on the snow
    breath: [5.4, 5.95, 6.5],            // little clouds of breath in the cold, dry air
    tug: [6.0, 6.7],                     // two beads try to leave and are pulled back: the air does not take them
    reach: [7.35, 8.0],                  // the hand goes out to the door
    zap: 8.05,                           // the spark
    hop: 8.25,                           // the driver jumps
    lamp: 8.75, lights: 8.95,
  };
  const FLIPS = [4.75, 6.75, T.zap + 0.15];
  const DURATION = 11;

  // ---------------------------------------------------------------- the diorama kit (from the reference style)
  const D2R = Math.PI / 180;
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  function ring(w, d, r, n = 10) {
    const pts = [], hx = w / 2 - r, hz = d / 2 - r; let u = 0, px = 0, pz = 0;
    for (let k = 0; k < 4; k++) for (let i = 0; i <= n; i++) {
      const a = (k + i / n) * Math.PI / 2, x = (k === 0 || k === 3 ? hx : -hx) + r * Math.cos(a), z = (k < 2 ? hz : -hz) + r * Math.sin(a);
      if (pts.length) u += Math.hypot(x - px, z - pz);
      px = x; pz = z; pts.push({ x, z, nx: Math.cos(a), nz: Math.sin(a), u });
    }
    pts.push({ ...pts[0], u: u + Math.hypot(pts[0].x - px, pts[0].z - pz) });
    pts.around = pts[pts.length - 1].u;
    return pts;
  }
  function loft(loop, profile, cap = true) {
    const P = profile.map(([inset, y, a], j) => { const p0 = profile[Math.max(0, j - 1)], p1 = profile[Math.min(profile.length - 1, j + 1)]; return [inset, y, a == null ? Math.atan2(p0[1] - p1[1], p0[0] - p1[0]) : a]; });
    const M = loop.length, pos = [], nor = [], uv = [], idx = [], y0 = P[0][1], y1 = P[P.length - 1][1];
    for (const [inset, y, a] of P) for (const p of loop) { pos.push(p.x - p.nx * inset, y, p.z - p.nz * inset); nor.push(p.nx * Math.sin(a), Math.cos(a), p.nz * Math.sin(a)); uv.push(p.u / loop.around, (y - y1) / (y0 - y1 || 1)); }
    for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < M - 1; i++) { const a = j * M + i, b = a + 1, c = a + M, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(), sideCount = idx.length;
    if (cap) {
      const base = pos.length / 3; pos.push(0, y0, 0); nor.push(0, 1, 0); uv.push(0, 0);
      for (const p of loop) { const x = p.x - p.nx * P[0][0], z = p.z - p.nz * P[0][0]; pos.push(x, y0, z); nor.push(0, 1, 0); uv.push(x, z); }
      for (let i = 0; i < M - 1; i++) idx.push(base, base + 2 + i, base + 1 + i);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.addGroup(0, sideCount, 0); if (cap) g.addGroup(sideCount, idx.length - sideCount, 1);
    return g;
  }
  const lip = (r, y, n = 5) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI / 2; return [r * (1 - Math.sin(a)), y - r * (1 - Math.cos(a)), a]; });
  function prism(pts, r, depth, bevel = 0.04) {
    const s = new THREE.Shape(), n = pts.length;
    pts.forEach((p, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(Array.isArray(r) ? r[i] : r, da / 2, db / 2);
      const p0 = [p[0] + (a[0] - p[0]) * k / da, p[1] + (a[1] - p[1]) * k / da], p1 = [p[0] + (b[0] - p[0]) * k / db, p[1] + (b[1] - p[1]) * k / db];
      if (i === 0) s.moveTo(p0[0], p0[1]); else s.lineTo(p0[0], p0[1]);
      s.quadraticCurveTo(p[0], p[1], p1[0], p1[1]);
    });
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(depth - 2 * bevel) / 2);
    return g;
  }

  const paints = new Map();
  const paint = (hex, rough = 0.86) => { const key = hex + rough; if (!paints.has(key)) paints.set(key, new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0 })); return paints.get(key); };
  const lampPaint = (hex = PAL.glass, glow = PAL.lampGlow) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45, emissive: glow, emissiveIntensity: 0 });
  function put(parent, geo, mat, p = [0, 0, 0], r, cast = true) {
    const m = new THREE.Mesh(geo, typeof mat === 'string' ? paint(mat) : mat); m.position.set(p[0], p[1], p[2]); if (r) m.rotation.set(r[0], r[1], r[2]);
    m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  }
  const box = (parent, w, h, d, color, p, r = 0.06, rot) => put(parent, K.roundedBox(w, h, d, r, 4), color, p, rot);
  const decal = (parent, w, h, r, mat, p, rot) => put(parent, K.roundedRect(w, h, r), mat, p, rot, false);

  function tile(parent, { w, d, r }) {
    const g = new THREE.Group(); parent.add(g);
    const rr = K.rng(7);
    const grass = K.canvasTex(1024, 1024, (ctx, W) => {
      ctx.fillStyle = PAL.grass; ctx.fillRect(0, 0, W, W);
      for (let i = 0; i < 90; i++) { const x = rr.range(0, W), y = rr.range(0, W), s = rr.range(60, 190), c = rr.chance(0.55) ? '255,255,255' : '70,110,90'; for (const ox of [-W, 0, W]) for (const oy of [-W, 0, W]) { const gr = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, s); gr.addColorStop(0, `rgba(${c},0.16)`); gr.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = gr; ctx.fillRect(x + ox - s, y + oy - s, 2 * s, 2 * s); } }
      for (let i = 0; i < 26000; i++) { ctx.fillStyle = rr.chance(0.6) ? 'rgba(255,255,255,0.14)' : 'rgba(40,80,60,0.10)'; ctx.fillRect(rr.range(0, W), rr.range(0, W), 2, 2); }   // frost
    }, { repeat: [1 / 5, 1 / 5] });
    const grassMat = new THREE.MeshPhysicalMaterial({ map: grass, roughness: 0.95, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#eef6ff') });
    const cap = put(g, loft(ring(w + 0.18, d + 0.18, r + 0.09, 12), [...lip(0.11, 0), [0, -0.19, Math.PI / 2], [0.1, -0.27, Math.PI]]), [grassMat, grassMat]);
    cap.material[0] = new THREE.MeshPhysicalMaterial({ color: PAL.snow, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffffff') });   // a rim of snow on the lip
    const H = 1.8, strata = K.canvasTex(2048, 512, (ctx, W, Hh) => {
      const wave = (base, amp, k, ph) => (x) => base + amp * Math.sin(x / W * Math.PI * 2 * k + ph) + amp * 0.5 * Math.sin(x / W * Math.PI * 2 * (k * 2 + 1) + ph * 2.3);
      const band = (top, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, Hh); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, top(x)); ctx.lineTo(W, Hh); ctx.fill(); };
      ctx.fillStyle = PAL.earth[0]; ctx.fillRect(0, 0, W, Hh);
      band(wave(44, 7, 5, 0.4), PAL.earth[1]); band(wave(170, 14, 3, 1.9), PAL.earth[2]); band(wave(292, 16, 2, 4.0), PAL.earth[3]);
      const blob = (x, y, a, b, rot, color) => { for (const ox of [-W, 0, W]) { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x + ox, y, a, b, rot, 0, 7); ctx.fill(); } };
      for (let i = 0; i < 6; i++) { ctx.strokeStyle = 'rgba(255,240,205,0.28)'; ctx.lineWidth = 5; ctx.beginPath(); const f = wave(194 + i * 15, 12, 3, 1.9 + i * 0.25); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, f(x)); ctx.stroke(); }
      for (let i = 0; i < 46; i++) blob(rr.range(0, W), rr.range(66, 160), rr.range(7, 20), rr.range(5, 12), rr.range(-0.5, 0.5), rr.pick(['#d7c4a6', '#a88a70', '#6f4c3b']));
      for (let i = 0; i < 30; i++) blob(rr.range(0, W), rr.range(322, 500), rr.range(24, 70), rr.range(10, 24), rr.range(-0.3, 0.3), rr.pick(['#8b8e9d', '#6e7181', '#73768a']));
      for (let i = 0; i < 40; i++) { const x = rr.range(0, W); ctx.strokeStyle = 'rgba(60,40,30,0.5)'; ctx.lineWidth = rr.range(2, 4); ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + rr.range(-18, 18), 30, x + rr.range(-26, 26), rr.range(40, 90)); ctx.stroke(); }
    }, { repeat: [2, 1] });
    put(g, loft(ring(w, d, r, 12), [[0, -0.19, Math.PI / 2], [0, -1.32, Math.PI / 2], [0.07, -1.52], [0.3, -1.76], [0.62, -1.9], [0.95, -H - 0.19]], false), new THREE.MeshStandardMaterial({ map: strata, roughness: 0.9 }));
    put(g, loft(ring(w - 1.9, d - 1.9, 0.3), [[0, -H - 0.17, 0]]), PAL.earth[3]);
    const loop = ring(w, d, r, 12), stones = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), paint('#ffffff', 0.9), 30); stones.castShadow = stones.receiveShadow = true; g.add(stones);
    for (let i = 0; i < stones.count; i++) {
      const at = rr.range(0, loop.around), j = loop.findIndex((q) => q.u >= at), a = loop[Math.max(0, j - 1)], b = loop[j], f = (at - a.u) / (b.u - a.u || 1), p = { x: K.lerp(a.x, b.x, f), z: K.lerp(a.z, b.z, f), nx: b.nx, nz: b.nz }, y = rr.range(-0.45, -1.25), s = rr.range(0.05, 0.11);
      K.place(stones, i, [p.x - p.nx * s * 0.25, y, p.z - p.nz * s * 0.25], [rr.range(0, 3), rr.range(0, 3), 0], [s * rr.range(1, 1.7), s * rr.range(0.6, 1), s]);
      stones.setColorAt(i, new THREE.Color(y > -1.0 ? rr.pick(PAL.stone) : PAL.stone[2]));
    }
    g.userData.grass = grassMat;
    return g;
  }
  function ribbon(parent, pts, { width = 1.1, height = 0.05, texture, period = 1 }) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal'); curve.arcLengthDivisions = 600;
    const len = curve.getLength(), n = Math.ceil(len * 14), pos = [], uv = [], idx = [], cross = [[-width / 2, 0, 0], [-width / 2 + 0.05, height, 0.06], [width / 2 - 0.05, height, 0.94], [width / 2, 0, 1]];
    for (let i = 0; i <= n; i++) {
      const p = curve.getPointAt(i / n), tg = curve.getTangentAt(i / n);
      for (const [o, y, v] of cross) { pos.push(p.x - tg.z * o, y, p.z + tg.x * o); uv.push(i / n * len / period, v); }
      if (i < n) for (let k = 0; k < 3; k++) { const a = i * 4 + k; idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    put(parent, g, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }), [0, 0, 0], null, false);
    return Object.assign(curve, { len });
  }
  const gable = (w, h, len, r = 0.1) => prism([[-w / 2, 0], [w / 2, 0], [0, h]], [r, r, r * 1.6], len, 0.05);
  function windowPane(parent, w, h, p, rotY = 0, frame = PAL.cream) {
    const g = new THREE.Group(); g.position.set(p[0], p[1], p[2]); g.rotation.y = rotY; parent.add(g);
    box(g, w + 0.12, h + 0.12, 0.07, frame, [0, 0, 0], 0.03);
    const m = lampPaint(); decal(g, w, h, 0.04, m, [0, 0, 0.04]); box(g, 0.035, h, 0.02, frame, [0, 0, 0.045], 0.008);
    return m;
  }
  function peg(parent, color, hat) {
    const g = new THREE.Group(); parent.add(g);
    const body = new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.185, 0.04], [0.17, 0.3], [0.12, 0.43], [0, 0.46]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
    put(g, body, color); put(g, new THREE.SphereGeometry(0.15, 20, 14), PAL.skin, [0, 0.58, 0]);
    if (hat === 'beanie') { put(g, new THREE.SphereGeometry(0.158, 20, 10, 0, 7, 0, 1.35), PAL.accent, [0, 0.6, 0]); put(g, new THREE.SphereGeometry(0.05, 12, 8), PAL.cream, [0, 0.765, 0]); box(g, 0.3, 0.06, 0.3, PAL.cream, [0, 0.43, 0], 0.03); }
    if (hat === 'hair') put(g, new THREE.SphereGeometry(0.162, 20, 10, 0, 7, 0, 1.75), PAL.trunk, [0, 0.59, -0.012], [-0.35, 0, 0]);
    return g;
  }
  function tree(parent, x, z, s, kind, y = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
    put(g, new THREE.CylinderGeometry(0.06, 0.09, 0.6, 10), PAL.trunk, [0, 0.3, 0]);
    if (kind === 'fir') {
      put(g, new THREE.LatheGeometry([[0, 0.38], [0.4, 0.4], [0.5, 0.52], [0.47, 0.72], [0.3, 1.2], [0.1, 1.68], [0, 1.75]].map(([a, b]) => new THREE.Vector2(a, b)), 22), PAL.leaf[1]);
      put(g, new THREE.LatheGeometry([[0, 1.18], [0.31, 1.2], [0.24, 1.38], [0.1, 1.7], [0, 1.78]].map(([a, b]) => new THREE.Vector2(a, b)), 22), PAL.snow);   // snow on the top
    } else {
      put(g, new THREE.SphereGeometry(0.52, 24, 16), PAL.leaf[kind === 'pale' ? 2 : 0], [0, 0.98, 0]).scale.set(1, 0.92, 1);
      put(g, new THREE.SphereGeometry(0.47, 24, 12, 0, 7, 0, 1.0), PAL.snow, [0, 1.06, 0]).scale.set(1.06, 0.9, 1.06);
    }
    return g;
  }
  function sign(parent, word, number) {
    const g = new THREE.Group(), flip = new THREE.Group(); parent.add(g); g.add(flip);
    const PX = 380, SPACING = 0.05, m = document.createElement('canvas').getContext('2d'); m.font = FONT; m.letterSpacing = SPACING * 160 + 'px';
    const capPx = m.measureText('H').actualBoundingBoxAscent, k = 0.3 * PX / capPx, textW = m.measureText(word).width * k / PX;
    const bh = 0.62, coin = 0.38, bw = textW + coin * 2 + 0.34, tx = -bw / 2 + coin * 2 + 0.08;
    const face = (bg, fg) => new THREE.MeshStandardMaterial({ roughness: 0.8, map: K.canvasTex(Math.round(bw * PX), Math.round(bh * PX), (ctx, W, Hh) => {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, Hh); ctx.fillStyle = fg; ctx.font = FONT.replace('160px', 160 * k + 'px'); ctx.letterSpacing = SPACING * 160 * k + 'px'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(word, (tx + bw / 2) * PX, Hh / 2 + 0.15 * PX);
    }) });
    const disc = (bg, fg) => new THREE.MeshStandardMaterial({ roughness: 0.8, map: K.canvasTex(256, 256, (ctx) => {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 256); ctx.fillStyle = fg; ctx.font = FONT.replace('160px', '190px'); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      const mm = ctx.measureText(String(number)); ctx.fillText(String(number), 128, 128 + mm.actualBoundingBoxAscent / 2);
    }) });
    box(flip, bw, bh, 0.1, PAL.cream, [0, 0, 0], 0.05);
    put(flip, new THREE.CylinderGeometry(coin + 0.07, coin + 0.07, 0.16, 40), PAL.cream, [-bw / 2 + coin, 0, 0], [Math.PI / 2, 0, 0]);
    for (const [side, bg, fg, cbg, cfg] of [[1, '#ece8df', '#7d8996', '#aab3bd', '#f4f1ea'], [-1, PAL.accent, '#fff6e6', '#fff6e6', PAL.accent]]) {
      const s = new THREE.Group(); s.rotation.x = side > 0 ? 0 : Math.PI; flip.add(s);
      decal(s, bw - 0.09, bh - 0.09, 0.03, face(bg, fg), [0, 0, 0.052]);
      put(s, new THREE.CircleGeometry(coin, 40), disc(cbg, cfg), [-bw / 2 + coin, 0, 0.082], null, false);
    }
    const pole = put(g, new THREE.CylinderGeometry(0.05, 0.06, 1, 12), PAL.cream, [0, 0, -0.1]);
    put(g, new THREE.CylinderGeometry(0.13, 0.15, 0.08, 16), PAL.slate, [0, 0.04, -0.1]);
    return { g, flip, pole, setHeight(h) { flip.position.y = h; pole.scale.y = h; pole.position.y = h / 2; } };
  }
  // The vehicle: a small hatchback. A silhouette pushed out sideways, four wheels, glass, lamps and a driver's door
  // (on the +z side, hinged at its front edge) that swings open. x is forward.
  function car(parent, color) {
    const g = new THREE.Group(), body = new THREE.Group(); parent.add(g); g.add(body);
    put(body, prism([[-0.9, 0.2], [0.9, 0.2], [0.93, 0.5], [0.55, 0.6], [0.22, 0.98], [-0.62, 0.98], [-0.88, 0.62]], [0.08, 0.1, 0.1, 0.12, 0.12, 0.14, 0.1], 0.9, 0.06), color);
    const glass = paint(PAL.glass, 0.5);
    const ws = decal(body, 0.62, 0.36, 0.06, glass, [0.4, 0.79, 0]); ws.lookAt(ws.position.clone().add(new THREE.Vector3(0.75, 0.66, 0)));
    const rw = decal(body, 0.5, 0.3, 0.06, glass, [-0.76, 0.81, 0]); rw.lookAt(rw.position.clone().add(new THREE.Vector3(-0.8, 0.3, 0)));
    decal(body, 0.42, 0.28, 0.05, glass, [-0.36, 0.8, -0.452], [0, Math.PI, 0]); decal(body, 0.36, 0.28, 0.05, glass, [0.14, 0.8, -0.452], [0, Math.PI, 0]);
    decal(body, 0.42, 0.28, 0.05, glass, [-0.36, 0.8, 0.452]);
    decal(body, 0.58, 0.42, 0.04, PAL.dark, [0.08, 0.6, 0.447]);                              // the dark inside, seen when the door is open
    box(body, 0.09, 0.1, 0.86, PAL.slate, [0.93, 0.27, 0], 0.03); box(body, 0.09, 0.1, 0.86, PAL.slate, [-0.92, 0.27, 0], 0.03);
    const lamps = lampPaint('#fff3d6', '#fff0c8'); for (const s of [1, -1]) put(body, new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), lamps, [0.945, 0.44, s * 0.3], [0, 0, Math.PI / 2]);
    const door = new THREE.Group(); door.position.set(0.38, 0.6, 0.462); body.add(door);         // hinge at the front edge of the door
    box(door, 0.6, 0.62, 0.05, color, [-0.3, -0.04, 0], 0.03);
    decal(door, 0.36, 0.26, 0.05, glass, [-0.3, 0.2, 0.027]);
    const handle = box(door, 0.13, 0.035, 0.04, '#c9ced6', [-0.5, 0.02, 0.04], 0.015);          // the metal the hand will touch
    handle.material = new THREE.MeshStandardMaterial({ color: '#d3d8de', roughness: 0.3, metalness: 0.9 });
    const seat = box(body, 0.3, 0.14, 0.5, PAL.slate, [0.0, 0.42, 0.05], 0.05);
    const wheels = [];
    for (const [x, z] of [[0.56, 0.39], [0.56, -0.39], [-0.56, 0.39], [-0.56, -0.39]]) {
      const w = new THREE.Group(); w.position.set(x, 0.2, z); g.add(w); wheels.push(w);
      put(w, new THREE.CylinderGeometry(0.2, 0.2, 0.17, 24), PAL.dark, [0, 0, 0], [Math.PI / 2, 0, 0]);
      put(w, new THREE.CylinderGeometry(0.1, 0.1, 0.19, 16), PAL.cream, [0, 0, 0], [Math.PI / 2, 0, 0]);
      put(w, new THREE.CylinderGeometry(0.028, 0.028, 0.2, 8), PAL.dark, [0.055, 0, 0], [Math.PI / 2, 0, 0]);
    }
    return { g, body, door, handle, seat, wheels, lamps };
  }
  function puffs(parent, count) {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), paint(PAL.smoke, 0.95), count); m.castShadow = true; m.frustumCulled = false; parent.add(m);
    return { mesh: m, set(i, at, age, o) {
      const s = age <= 0 || age >= 1 ? 0 : o.size * K.smooth(0, 0.3, age) * (1 - K.smooth(0.55, 1, age)) * (0.7 + 0.5 * age);
      K.place(m, i, [at[0] + (o.drift || 0) * age * age, at[1] + o.rise * age, at[2] + (o.driftZ || 0) * age], null, Math.max(s, 1e-4));
    } };
  }
  const trap = (u, a, b) => { u = K.clamp(u); const v = 1 / (1 - a / 2 - b / 2); return u < a ? v * u * u / (2 * a) : u < 1 - b ? v * (u - a / 2) : 1 - v * (1 - u) * (1 - u) / (2 * b); };
  const hop = (t, t0, len, from, to, height) => { const u = K.clamp((t - t0) / len), e = K.ease.inOut(u), land = t - t0 - len; return [from[0] + (to[0] - from[0]) * e, height * Math.sin(Math.PI * u), from[1] + (to[1] - from[1]) * e, land > 0 ? Math.exp(-land * 14) * Math.sin(land * 30) * 0.12 : 0]; };

  // a caption card drawn in 2D over the frame (kept large: this is watched on a phone)
  function captionOverlay(ctx, t, W, H) {
    for (const [a, b, text] of CAPTIONS) {
      const k = (a <= 0 ? 1 : K.seg(t, a, a + 0.3, K.ease.out)) * (b >= DURATION ? 1 : 1 - K.seg(t, b - 0.25, b));
      if (k <= 0) continue;
      const lines = text.split('\n'), size = 64, lh = size * 1.18;
      ctx.font = `600 ${size}px "Fredoka"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 90, h = lh * lines.length + 60, y = H - 560 + (1 - k) * 30;
      ctx.globalAlpha = k;
      ctx.fillStyle = 'rgba(39,43,54,0.18)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2 + 6, y + 10, w, h, 34); ctx.fill();
      ctx.fillStyle = '#f6ebd8'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y, w, h, 34); ctx.fill();
      ctx.fillStyle = '#272b36'; lines.forEach((l, i) => ctx.fillText(l, W / 2, y + 30 + lh * (i + 0.5)));
      ctx.globalAlpha = 1;
    }
  }

  registerStyle({
    id: 'tiny-diorama-calambre',
    name: 'Tiny Diorama',
    family: 'Spaces and journeys',
    topic: 'Por qué te da calambre el coche',
    duration: DURATION,
    fonts: [FONT],
    render: { samples: 48, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.45, bloomThreshold: 1.0, vignette: 0.2, grain: 0.01, saturation: 1.08, contrast: 1.03, fov: 26, near: 1, far: 300, background: PAL.backdrop },

    build(S) {
      const { THREE, K, scene, camera } = S;

      K.env(S, { top: '#c4dcf2', horizon: '#eef0f4', bottom: '#a9b8c4', intensity: 0.42 });
      const sun = K.sun(S, { pos: [-9, 13, 9], color: '#ffe3c0', power: 3.2, size: 9, soft: 1.3, mapSize: 4096, far: 70 });
      const sky = K.skyLight(S, { color: '#c4d6ff', power: 1.0, size: 8, center: [0, 0, 0], mapSize: 2048 });
      const paper = new THREE.MeshBasicMaterial({ color: PAL.backdrop }); put(scene, new THREE.PlaneGeometry(300, 300), paper, [0, FLOOR, 0], [-Math.PI / 2, 0, 0], false);
      const shade = put(scene, new THREE.PlaneGeometry(TILE.w + 8, TILE.d + 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(512, 512, (ctx, W) => {
        const sx = W / (TILE.w + 8), sz = W / (TILE.d + 8); ctx.filter = 'blur(26px)'; ctx.fillStyle = 'rgba(38,62,92,0.55)';
        ctx.beginPath(); ctx.roundRect(4 * sx, 4 * sz, TILE.w * sx, TILE.d * sz, 50); ctx.fill();
      }) }), [1.2, FLOOR + 0.02, -0.8], [-Math.PI / 2, 0, 0], false);

      const world = new THREE.Group(); scene.add(world);
      const land = tile(world, TILE);
      const roadTex = K.canvasTex(256, 128, (ctx, W, H) => { ctx.fillStyle = PAL.road; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#f3ead8'; ctx.fillRect(40, H / 2 - 5, 120, 10); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, 12, W, 6); ctx.fillRect(0, H - 18, W, 6); }, { repeat: [1, 1] });
      roadTex.wrapS = THREE.RepeatWrapping;
      const road = ribbon(land, ROAD, { width: 1.1, texture: roadTex, period: 0.8 });
      const distAtX = (x, from, to) => { let a = from, b = to; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (road.getPointAt(m / road.len).x < x) a = m; else b = m; } return a; };
      const S0 = distAtX(CAR_START_X, 0, 2.5), S1 = distAtX(CAR_STOP_X, road.len - 4.5, road.len);

      // ---- the house at the back right, snow on its roof, a chimney that smokes
      const home = new THREE.Group(); home.position.set(HOME.x, 0, HOME.z); land.add(home);
      put(home, loft(ring(HOME.w + 0.22, HOME.d + 0.22, 0.16), [...lip(0.05, 0.1), [0, 0, Math.PI / 2]]), PAL.stone[1]);
      box(home, HOME.w, HOME.h, HOME.d, PAL.cream, [0, HOME.h / 2 + 0.06, 0], 0.09);
      put(home, gable(HOME.d + 0.5, 1.0, HOME.w + 0.34), PAL.slate, [0, HOME.h - 0.02, 0], [0, Math.PI / 2, 0]);
      put(home, gable(HOME.d + 0.56, 1.04, HOME.w + 0.4), PAL.snow, [0, HOME.h + 0.06, 0], [0, Math.PI / 2, 0]).scale.set(1, 0.55, 1);
      box(home, 0.3, 0.75, 0.3, PAL.cream, [0.72, HOME.h + 0.45, -0.25], 0.05); box(home, 0.38, 0.09, 0.38, PAL.snow, [0.72, HOME.h + 0.85, -0.25], 0.03);
      const CHIM = [HOME.x + 0.72, HOME.h + 0.93, HOME.z - 0.25];
      const hz = HOME.d / 2, homeWin = [windowPane(home, 0.4, 0.42, [-0.62, 0.78, hz + 0.01], 0, PAL.slate), windowPane(home, 0.4, 0.42, [0.62, 0.78, hz + 0.01], 0, PAL.slate)];
      box(home, 0.6, 0.92, 0.08, PAL.slate, [0, 0.5, hz + 0.01], 0.04); box(home, 0.48, 0.82, 0.05, PAL.mustard, [0, 0.47, hz + 0.05], 0.025);
      const lamp = new THREE.Group(); lamp.position.set(2.45, 0, 1.05); land.add(lamp);
      put(lamp, new THREE.CylinderGeometry(0.04, 0.055, 1.25, 10), PAL.slate, [0, 0.625, 0]); put(lamp, new THREE.CylinderGeometry(0.1, 0.07, 0.07, 12), PAL.slate, [0, 1.27, 0]);
      const bulb = lampPaint('#fff4dd', PAL.lampGlow); put(lamp, new THREE.SphereGeometry(0.13, 16, 12), bulb, [0, 1.42, 0]);
      const lampLight = new THREE.PointLight(PAL.lampGlow, 0, 5, 2); lampLight.position.set(2.45, 1.42, 1.05); land.add(lampLight);

      // ---- winter: a snowy hill at the back left, frosted trees, snow drifts on the grass, a snowman
      const hill = put(land, new THREE.SphereGeometry(1, 40, 20), paint(PAL.snow, 0.9), [-2.0, -0.8, -3.2]); hill.scale.set(1.9, 1.5, 1.3);
      const hillY = (x, z) => -0.8 + 1.5 * Math.sqrt(Math.max(0, 1 - ((x + 2.0) / 1.9) ** 2 - ((z + 3.2) / 1.3) ** 2));
      for (const [x, z, s, kind] of [[-2.9, -3.3, 1.0, 'fir'], [-1.2, -3.6, 1.1, 'fir'], [0.2, -3.4, 0.85, 'fir'], [3.0, -3.6, 0.9, 'fir'], [3.05, -1.2, 0.75, 'round'],
        [-2.95, 0.6, 0.95, 'fir'], [-2.8, 2.9, 0.85, 'round'], [-0.3, 3.4, 0.8, 'fir'], [3.0, 3.3, 0.9, 'fir'], [0.35, -0.6, 0.7, 'pale']]) tree(land, x, z, s, kind, Math.max(0, hillY(x, z) - 0.05));
      const drifts = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 10), paint(PAL.snow, 0.92), 26), dr = K.rng(31); drifts.castShadow = drifts.receiveShadow = true; land.add(drifts);
      for (let i = 0; i < drifts.count; i++) {
        let x, z; do { x = dr.range(-3.3, 3.3); z = dr.range(-4.2, 4.2); } while (Math.abs(z - 1.75) < 0.8 || (Math.abs(x - HOME.x) < 1.5 && Math.abs(z - HOME.z) < 1.3));
        const s = dr.range(0.25, 0.6); K.place(drifts, i, [x, 0, z], [0, dr.range(0, 3), 0], [s * 1.6, s * 0.28, s]);
      }
      const snowman = new THREE.Group(); snowman.position.set(-2.55, 0, 2.2); land.add(snowman);
      put(snowman, new THREE.SphereGeometry(0.32, 20, 14), PAL.snow, [0, 0.28, 0]); put(snowman, new THREE.SphereGeometry(0.22, 20, 14), PAL.snow, [0, 0.7, 0]); put(snowman, new THREE.SphereGeometry(0.15, 18, 12), PAL.snow, [0, 1.0, 0]);
      put(snowman, new THREE.ConeGeometry(0.035, 0.18, 10), PAL.mustard, [0, 1.0, 0.18], [Math.PI / 2, 0, 0]); box(snowman, 0.36, 0.07, 0.36, PAL.accent, [0, 0.86, 0], 0.03);

      // ---- the traveller: the car, its driver, and the charge the driver picks up
      const auto = car(land, PAL.accent), driver = peg(land, PAL.coat, 'beanie');
      const chargeMat = new THREE.MeshStandardMaterial({ color: PAL.charge, emissive: PAL.charge, emissiveIntensity: 2.2, roughness: 0.4 });
      const charges = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 8), chargeMat, CHARGES); charges.frustumCulled = false; land.add(charges);
      const sparkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.spark).multiplyScalar(14) });
      const spark = new THREE.Mesh(new THREE.BufferGeometry(), sparkMat); land.add(spark);
      const flash = new THREE.PointLight('#cfe4ff', 0, 4, 2); land.add(flash);
      const smoke = puffs(land, 12);
      const signs = SIGNS.map((s, i) => { const o = sign(land, s.word, i + 1); o.g.position.set(s.at[0], Math.max(0, hillY(s.at[0], s.at[1])), s.at[1]); o.setHeight(s.h); return o; });

      // ---- where things are at time t
      const carDist = (t) => S0 + (S1 - S0) * trap((t - T.go) / (T.arrive - T.go), 0.25, 0.32);
      const carAt = (t) => { const u = carDist(t) / road.len, p = road.getPointAt(u), tg = road.getTangentAt(u); return { p, tg, yaw: Math.atan2(-tg.z, tg.x) }; };
      const turn = (t) => { const u = t / DURATION; return (-12 + 18 * u * (1.3 - 0.3 * u)) * D2R; };
      const toWorld = (p, th) => [p[0] * Math.cos(th) + p[2] * Math.sin(th), p[1], -p[0] * Math.sin(th) + p[2] * Math.cos(th)];
      const cam = {
        orbit: K.path([[0, [-6, 31, 25.5]], [4.0, [-2, 34, 23]], [6.6, [-1, 36, 22.5]], [8.3, [1, 37, 21.5]], [DURATION, [3, 39, 20.5]]]),
        aim: K.path([[0, [-0.5, 0.2, 0.2]], [4.0, [0.2, 0.15, 1.0]], [6.6, [-0.25, 0.3, 0.4]], [8.3, [0.55, 0.3, 1.2]], [DURATION, [0.5, 0.35, 1.4]]]),
      };
      const sunCol = new THREE.Color(), cA = new THREE.Color('#ffe6c6'), cB = new THREE.Color('#ffc08a'), skyA = new THREE.Color('#c4d6ff'), skyB = new THREE.Color('#a4b0f0'), paperA = new THREE.Color(PAL.backdrop), paperB = new THREE.Color(PAL.evening);
      const SEAT = [CAR_STOP_X + 0.02, 0.32, 1.75], OUT = [CAR_STOP_X - 0.05, 0.0, 2.55], HAND = new THREE.Vector3();
      const rng = K.rng(5), orbit = Array.from({ length: CHARGES }, () => [rng.range(0, 6.28), rng.range(0.22, 0.34), rng.range(0.15, 0.62), rng.range(1.2, 2.4)]);

      return {
        overlay: captionOverlay,
        update(t) {
          const th = turn(t); world.rotation.y = th; shade.rotation.z = th;
          const dusk = K.seg(t, 2.5, 9.5, K.ease.inOut);
          sun.position.set(-9 - 2 * dusk, 13 - 4 * dusk, 9); sun.intensity = 3.2 - 0.6 * dusk; paper.color.copy(paperA).lerp(paperB, dusk); sun.color.copy(sunCol.copy(cA).lerp(cB, dusk));
          sky.color.copy(sunCol.copy(skyA).lerp(skyB, dusk));

          // the drive, with weight: nose up pulling away, nose down braking, a lean in bends
          const v = carAt(t), w = 0.14, acc = (carDist(t + w) - 2 * carDist(t) + carDist(t - w)) / (w * w), speed = (carDist(t + 0.02) - carDist(t - 0.02)) / 0.04;
          const bend = (carAt(t + 0.08).yaw - carAt(t - 0.08).yaw) / 0.16, stopRock = t > T.arrive ? Math.exp(-(t - T.arrive) * 7) * Math.sin((t - T.arrive) * 19) * 0.03 : 0;
          auto.g.position.set(v.p.x, 0.045, v.p.z); auto.g.rotation.y = v.yaw;
          auto.body.position.y = Math.abs(Math.sin(carDist(t) * 5.3)) * 0.008 * K.clamp(speed);
          auto.body.rotation.set(K.clamp(bend * speed * 0.012, -0.1, 0.1), 0, K.clamp(acc * 0.011, -0.085, 0.085) - stopRock);
          auto.wheels.forEach((wh) => { wh.rotation.z = -carDist(t) / 0.2; });
          auto.lamps.emissiveIntensity = 2.6 * K.seg(t, T.go - 0.12, T.go - 0.04);
          auto.door.rotation.y = 1.25 * K.spring(t - T.door, 2.0, 0.55);

          // the driver: slides out across the seat, stands in the snow, breathes, reaches for the door, jumps
          const slide = K.seg(t, T.slide[0], T.slide[1], K.ease.inOut);
          driver.visible = t >= T.slide[0];
          const standK = K.seg(t, T.slide[1], T.stand, K.ease.out), reach = K.seg(t, T.reach[0], T.reach[1], K.ease.inOut), back = K.seg(t, T.zap, T.zap + 0.3, K.ease.out);
          const jump = hop(t, T.hop, 0.32, [0, 0], [0, 0], 0.32)[1];
          const dx = K.lerp(0, 0.22, reach) - 0.3 * back;
          driver.position.set(K.lerp(SEAT[0], OUT[0], slide) + dx, K.lerp(SEAT[1], OUT[1], standK) + jump, K.lerp(SEAT[2], OUT[2], slide) - 0.22 * reach + 0.2 * back);
          driver.rotation.set(-0.35 * reach * (1 - back) + 0.15 * Math.sin(Math.PI * slide), Math.PI / 2 * (1 - standK) + Math.PI * standK, 0);
          driver.scale.setScalar(K.lerp(0.75, 1, K.seg(t, T.slide[0], T.slide[1])));
          HAND.set(driver.position.x + 0.0, driver.position.y + 0.38, driver.position.z - 0.26);

          // the charge: beads pile up while the seat is rubbed, cling while the air is dry, and all jump at once
          const door = auto.door, handleW = new THREE.Vector3(); auto.handle.getWorldPosition(handleW); land.worldToLocal(handleW);
          for (let i = 0; i < CHARGES; i++) {
            const o = orbit[i], born = T.slide[0] + 0.15 + i * (T.slide[1] - T.slide[0]) / CHARGES, age = t - born;
            let s = age > 0 ? K.ease.outBack(K.seg(age, 0, 0.18)) : 0, a = o[0] + t * o[3], r = o[1], y = o[2];
            const tug = (i === 2 || i === 7) ? T.tug[i === 2 ? 0 : 1] : -9, tg = t - tug;
            if (tg > 0 && tg < 0.6) r += 0.35 * Math.sin(Math.PI * tg / 0.6) * Math.exp(-tg * 2);    // tries to leave, gets pulled back
            let p = [driver.position.x + Math.cos(a) * r, driver.position.y + y + 0.05 * Math.sin(t * 5 + i), driver.position.z + Math.sin(a) * r];
            const go = K.seg(t, T.zap - 0.06 + i * 0.006, T.zap + 0.05 + i * 0.006, K.ease.in);
            if (go > 0) { p = mix(p, [handleW.x, handleW.y, handleW.z], go); if (go >= 1) s = 0; }
            K.place(charges, i, p, null, Math.max(1e-4, s));
          }
          charges.instanceMatrix.needsUpdate = true;
          chargeMat.emissiveIntensity = 2.2 + 0.8 * Math.sin(t * 14);

          // the spark: a short zigzag from fingertip to handle that flickers for a few frames
          const zk = t - T.zap, on = zk >= 0 && zk < 0.2;
          spark.visible = on;
          if (on) {
            const a = HAND.clone(), b = handleW.clone(), r = K.rng(Math.floor(zk * 60) + 3), pts = [];
            for (let i = 0; i <= 7; i++) { const u = i / 7, q = a.clone().lerp(b, u); if (i > 0 && i < 7) q.add(new THREE.Vector3(r.range(-0.07, 0.07), r.range(-0.07, 0.07), r.range(-0.05, 0.05))); pts.push([q.x, q.y, q.z]); }
            spark.geometry.dispose(); spark.geometry = K.tube(pts, 0.03 * (1 - zk * 3), { segments: 28, radial: 6 });
          }
          flash.position.copy(handleW); flash.intensity = on ? 9 * (1 - zk / 0.2) : 0;

          // dusk: the street lamp and the windows come on
          const blink = (t0) => (t < t0 ? 0 : t < t0 + 0.05 ? 0.7 : t < t0 + 0.1 ? 0.25 : 1);
          bulb.emissiveIntensity = 5 * blink(T.lamp); lampLight.intensity = 4 * blink(T.lamp);
          homeWin.forEach((m, i) => { m.emissiveIntensity = 3.2 * blink(T.lights + i * 0.12); });

          // smoke from the chimney, breath from the driver
          for (let i = 0; i < 6; i++) { const age = ((t + 10) / 2.2 + i / 6) % 1; smoke.set(i, CHIM, age, { size: 0.24, rise: 1.4, drift: 0.6, driftZ: -0.1 }); }
          T.breath.forEach((t0, i) => smoke.set(6 + i, [driver.position.x + 0.05, driver.position.y + 0.6, driver.position.z + 0.2], (t - t0) / 0.9, { size: 0.09, rise: 0.25, drift: 0.12, driftZ: 0.15 }));
          for (let i = 9; i < 12; i++) smoke.set(i, [0, -5, 0], 0, { size: 0 });
          smoke.mesh.instanceMatrix.needsUpdate = true;

          // camera and lens: one slow rise and push-in; the sharp band follows the car, then the driver's hand
          const [az, el, dist] = cam.orbit(t), ca = cam.aim(t), cp = [ca[0] + dist * Math.sin(az * D2R) * Math.cos(el * D2R), ca[1] + dist * Math.sin(el * D2R), ca[2] + dist * Math.cos(az * D2R) * Math.cos(el * D2R)];
          const subject = mix([v.p.x, 0.5, v.p.z], [handleW.x, 0.6, handleW.z], K.seg(t, T.arrive, T.arrive + 1.0, K.ease.inOut));
          K.look(camera, cp, ca); K.focus(camera, toWorld(subject, th), K.lerp(0.42, 0.3, K.seg(t, 8.5, 10, K.ease.inOut)));

          signs.forEach((s, i) => {
            const wp = toWorld([s.g.position.x, 0, s.g.position.z], th), f = t - FLIPS[i];
            s.g.rotation.y = Math.atan2(cp[0] - wp[0], cp[2] - wp[2]) - th;
            s.flip.rotation.x = -0.3 + Math.PI * (f > 0 ? K.spring(f, 2.0, 0.5) : 0);
            s.flip.position.y = SIGNS[i].h + (f > 0 ? Math.exp(-f * 7) * Math.sin(f * 14) * 0.16 : 0);
          });
        },
      };
    },

    sound(k) {
      k.bed('room', 0, DURATION, { gain: 0.6 });
      k.bed('hiss', 0, DURATION, { gain: 1.2 });                                   // a cold, still evening
      k.music('pad', 0, DURATION, { bpm: 110, gain: 0.55, chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['C4', 'E4', 'G4', 'B4'], ['G3', 'B3', 'D4', 'G4']] });
      const d = T.arrive - T.go;                                                    // the little engine
      for (const [f, g] of [[1, 0.04], [2.02, 0.018]]) k.tone(T.go - 0.1, { f: [[0, 58 * f], [d * 0.3, 118 * f], [d * 0.7, 105 * f], [d + 0.15, 52 * f]], type: 'sawtooth', dur: d + 0.3, a: 0.12, hold: d - 0.2, gain: g, filter: 'lowpass', f2: 520, q: 2, pan: -0.2 });
      k.noise(T.go, { dur: d, color: 'brown', filter: 'bandpass', f: 300, q: 0.8, gain: 0.06, a: 0.5, hold: d - 1.2 });
      k.play('swish', T.arrive - 0.35, { gain: 0.25, dur: 0.3 });
      k.play('click', T.door, { gain: 0.6, pan: 0.1 }); k.play('tock', T.door + 0.05, { gain: 0.35, f: 380 });
      // the seat being rubbed: fabric, and a rising crackle for every bead of charge
      k.noise(T.slide[0], { dur: T.slide[1] - T.slide[0], color: 'pink', filter: 'bandpass', f: [[0, 900], [T.slide[1] - T.slide[0], 1800]], q: 0.8, gain: 0.12, a: 0.1 });
      k.withMinor(() => { for (let i = 0; i < CHARGES; i++) k.play('tick', T.slide[0] + 0.15 + i * (T.slide[1] - T.slide[0]) / CHARGES, { gain: 0.35, f: 3000 + i * 260, pan: 0.15 }); });
      k.play('tock', T.stand, { gain: 0.3, f: 300 });
      T.breath.forEach((t0) => k.noise(t0, { dur: 0.35, color: 'pink', filter: 'lowpass', f: 1400, gain: 0.05, a: 0.1 }));
      T.tug.forEach((t0) => { k.play('blip', t0, { gain: 0.25, f: 'A6', type: 'sine' }); k.play('blip', t0 + 0.18, { gain: 0.2, f: 'E6', type: 'sine' }); });
      FLIPS.forEach((t, i) => { k.play('swish', t, { gain: 0.4, pan: [-0.3, -0.4, 0.4][i] }); k.play('tock', t + 0.2, { gain: 0.45, f: 760, pan: [-0.3, -0.4, 0.4][i] }); k.play('ding', t + 0.2, { gain: i === 2 ? 0.7 : 0.5, f: ['C6', 'E6', 'G6'][i], pan: [-0.3, -0.4, 0.4][i] }); });
      // the zap: a silence before it, then a crack of static
      k.play('riser', T.reach[0], { gain: 0.25, dur: T.reach[1] - T.reach[0] + 0.05 });
      k.play('glitch', T.zap, { gain: 0.9 }); k.noise(T.zap, { dur: 0.12, filter: 'highpass', f: 2500, gain: 0.5, a: 0.001 }); k.play('thud', T.zap, { gain: 0.35, f: 180 });
      k.play('jump', T.hop, { gain: 0.6 }); k.play('tock', T.hop + 0.32, { gain: 0.3, f: 520 });
      k.play('click', T.lamp, { gain: 0.35, pan: 0.4 }); k.play('blip', T.lights, { gain: 0.3, f: 'E6', type: 'sine', pan: 0.5 }); k.play('blip', T.lights + 0.12, { gain: 0.3, f: 'G6', type: 'sine', pan: 0.5 });
      k.play('success', FLIPS[2] + 0.5, { gain: 0.45, f: 'C6' });
    },
  });
}
