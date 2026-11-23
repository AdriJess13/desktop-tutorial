{
  // ---------------------------------------------------------------- content (change this block for a new topic)
  // "El efecto mancha de café": a drop of coffee lands on a white table, its edge dries first, a tiny current carries
  // the grounds out to the edge, and when it has dried they stay there as a ring. One voxel word per stage on the
  // front of the base (the voxel font has A-Z 0-9 only, so no accents).
  const STAGES = [
    { word: 'GOTA', at: -1 },
    { word: 'SECA', at: 3.0 },
    { word: 'BORDE', at: 4.7 },
    { word: 'ANILLO', at: 6.75 },
  ];
  const T = {
    fall: [1.15, 1.75],             // a fat drop falls from above...
    land: 1.75,                     // ...and splats into a dome, from the middle out
    steam: [3.0, 4.6],              // the rim steams first
    top: [3.25, 3.95],              // the top layer dries off
    flow: [4.8, 6.4],               // grounds hop out to the edge, cell by cell, behind four arrows
    mid: [5.0, 6.2],                // the middle layer dries off
    film: [6.75, 7.5],              // the last film goes, from the middle outwards
    done: 8.0,
  };
  const DURATION = 9;

  const PAL = {
    top: '#f4efe6', topB: '#ebe3d6', woodA: '#c99a63', woodB: '#b5854f', woodC: '#9c6f42', woodD: '#8a5f37',
    coffee: '#6f4122', coffeeB: '#80502a', coffeeTop: '#9a6436', grounds: '#2e1a0e', groundsB: '#4a2c16',
    stain: '#e3cfb4', ring: '#5b3418', ringB: '#6e4220',
    cup: '#ffffff', cupB: '#e6ecf0', saucer: '#f3f6f8', steam: '#ffffff', arrow: '#ffd36b', letter: '#fff6e6',
    floor: '#a9cbd9', plinth: '#f6f1e7',
  };

  // ---------------------------------------------------------------- the model format (as the reference)
  function model(fn) {
    const cells = new Map();
    fn((x, y, z, c, extra) => { const key = x + ',' + y + ',' + z; if (c) cells.set(key, Object.assign({ x, y, z, c }, extra)); else cells.delete(key); });
    return [...cells.values()];
  }
  function shell(cells, sealed) {
    const has = new Set(cells.map((v) => v.x + ',' + v.y + ',' + v.z)), f = (x, y, z) => has.has(x + ',' + y + ',' + z);
    const minY = Math.min(...cells.map((v) => v.y));
    return cells.filter((v) => !(f(v.x + 1, v.y, v.z) && f(v.x - 1, v.y, v.z) && f(v.x, v.y + 1, v.z) && (f(v.x, v.y - 1, v.z) || (sealed && v.y === minY)) && f(v.x, v.y, v.z + 1) && f(v.x, v.y, v.z - 1))
      && !(sealed && v.y === minY && f(v.x + 1, v.y, v.z) && f(v.x - 1, v.y, v.z) && f(v.x, v.y, v.z + 1) && f(v.x, v.y, v.z - 1) && f(v.x, v.y + 1, v.z)));
  }
  const FONT = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17], I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12],
    K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16], Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 17, 10, 4, 4, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
  };
  const textWidth = (str) => str.length * 6 - 1;
  const text = (str, c, depth = 2) => model((put) => [...str].forEach((ch, i) => (FONT[ch] || []).forEach((bits, r) => {
    for (let b = 0; b < 5; b++) if (bits & (16 >> b)) for (let z = 0; z < depth; z++) put(i * 6 + b, 6 - r, z, c, { col: i * 6 + b });
  })));

  // ---------------------------------------------------------------- the models of this clip
  // A café table top as the base: 37 x 27 cells, a white top with wood under it. The drop sits in the middle.
  const BASE = { hx: 18, hz: 13, top: 8 }, GROUND = BASE.top + 1;
  const SPOT = [1, 1], DROP_R = 10;
  const rOf = (x, z) => Math.hypot(x - SPOT[0], z - SPOT[1]);
  const RIM = DROP_R - 1.6;                                   // where the ring ends up
  const underDrop = (x, z) => rOf(x, z) <= DROP_R + 0.3;
  function baseModel() {
    return shell(model((put) => {
      for (let x = -BASE.hx; x <= BASE.hx; x++) for (let z = -BASE.hz; z <= BASE.hz; z++) {
        const cx = Math.abs(x) - (BASE.hx - 3), cz = Math.abs(z) - (BASE.hz - 3);
        if (cx > 0 && cz > 0 && cx * cx + cz * cz > 3.4 * 3.4) continue;
        for (let y = 0; y <= BASE.top; y++) {
          if (y === BASE.top && underDrop(x, z)) continue;   // the table under the drop is its own part: it stains
          const plank = Math.floor((x + 40) / 5) % 2;
          const c = y === BASE.top ? (K.hash(x, z) > 0.55 ? 'topB' : 'top') : y === BASE.top - 1 ? 'woodD' : y >= 3 ? (plank ? 'woodA' : 'woodB') : 'woodC';
          put(x, y, z, c);
        }
      }
    }), true);
  }
  const tableUnderDrop = () => model((put) => { for (let x = -BASE.hx; x <= BASE.hx; x++) for (let z = -BASE.hz; z <= BASE.hz; z++) if (underDrop(x, z)) put(x, 0, z, K.hash(x, z) > 0.55 ? 'topB' : 'top', { r: rOf(x, z) }); });
  // The drop: a low dome three cells high, a little wobbly at the edge. Grounds float in it.
  const dropModel = () => model((put) => {
    for (let x = -DROP_R - 1; x <= DROP_R + 1; x++) for (let z = -DROP_R - 1; z <= DROP_R + 1; z++) {
      const r = Math.hypot(x, z) * (1 + 0.05 * Math.sin(Math.atan2(z, x) * 5 + 1));
      if (r > DROP_R + 0.3) continue;
      put(x + SPOT[0], 0, z + SPOT[1], r > RIM - 0.6 ? 'coffeeB' : 'coffee', { r, layer: 0 });
      if (r < DROP_R - 2.2) put(x + SPOT[0], 1, z + SPOT[1], 'coffeeB', { r, layer: 1 });
      if (r < DROP_R - 5) put(x + SPOT[0], 2, z + SPOT[1], 'coffeeTop', { r, layer: 2 });
    }
  });
  // grounds: specks inside the drop, each with the place on the rim it will end up
  const GROUNDS = (() => {
    const rr = K.rng(12), out = [];
    while (out.length < 46) {
      const a = rr() * Math.PI * 2, r = Math.sqrt(rr()) * (RIM - 1.2);
      const x = Math.round(SPOT[0] + Math.cos(a) * r), z = Math.round(SPOT[1] + Math.sin(a) * r);
      if (out.some((g) => g.x === x && g.z === z)) continue;
      const ra = Math.atan2(z - SPOT[1], x - SPOT[0]), rim = RIM + rr.range(-0.3, 0.9);
      out.push({ x, z, ex: Math.round(SPOT[0] + Math.cos(ra) * rim), ez: Math.round(SPOT[1] + Math.sin(ra) * rim), y: r < DROP_R - 5 ? 2 : 1, c: rr() < 0.5 ? 'grounds' : 'groundsB', i: out.length });
    }
    return out;
  })();
  // the cup on its saucer, at the back left, still steaming a little
  const CUP = [-11, -6];
  const cupModel = () => model((put) => {
    for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const r = Math.hypot(x, z); if (r <= 6.6) put(x, 0, z, r > 5.6 ? 'cupB' : 'saucer'); }
    for (let y = 1; y <= 9; y++) for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) {
      const r = Math.hypot(x, z), rad = y < 3 ? 3.6 + 0.4 * y : 4.7;
      if (r > rad) continue;
      if (y === 9 && r < rad - 1) { put(x, 8, z, 'coffee'); continue; }
      if (r > rad - 1.1 || y === 1) put(x, y, z, (x + y) % 3 ? 'cup' : 'cupB');
    }
    for (const [x, y] of [[-6, 3], [-7, 4], [-7, 5], [-7, 6], [-6, 7], [-5, 7]]) put(x, y, 0, 'cup');   // handle
  });
  const ARROWS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const arrowCells = () => ARROWS.flatMap(([dx, dz], a) => [[0, 0], [-1, 1], [-1, -1], [-2, 2], [-2, -2], [-1, 0], [-2, 0], [-3, 0]].map(([u, v]) => ({ x: 0, y: 0, z: 0, c: 'arrow', a, u, v, dx, dz })));

  // ---------------------------------------------------------------- the renderer (as the reference)
  function voxelKit(S, opt = {}) {
    const { THREE, scene } = S, size = opt.size || 0.25, shade = opt.shade == null ? 0.085 : opt.shade, parts = [];
    let mesh = null, count = 0;
    function add(cells, o = {}) {
      const at = o.at || [0, 0, 0];
      const voxels = cells.map((v) => {
        const p = { ...v, x: v.x + at[0], y: v.y + at[1], z: v.z + at[2], lx: v.x, ly: v.y, lz: v.z, h: K.hash(v.x + at[0], v.y + at[1] * 1.7, v.z + at[2] + 0.3), h2: K.hash(v.z + at[2] * 3.1, v.x + at[0], v.y + 9.2) };
        p.color = new THREE.Color(PAL[v.c] || v.c).multiplyScalar(1 + (p.h - 0.5) * 2 * shade * (o.shade == null ? 1 : o.shade));
        p.color.r *= 1 + (p.h2 - 0.5) * 0.05; p.color.b *= 1 - (p.h2 - 0.5) * 0.05;
        return p;
      });
      const part = { voxels, anim: o.anim || null, window: o.window || null, glow: o.glow || 0, matrix: o.matrix || null, first: count, phase: null };
      count += voxels.length; parts.push(part);
      return part;
    }
    function finish() {
      const geo = K.roundedBox(size, size, size, size * (opt.bevel == null ? 0.1 : opt.bevel), 1);
      geo.setAttribute('aGlow', new THREE.InstancedBufferAttribute(new Float32Array(count), 1));
      const mat = new THREE.MeshStandardMaterial({ roughness: opt.roughness == null ? 0.6 : opt.roughness, metalness: 0 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow;');
      };
      mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.setColorAt(0, new THREE.Color(1, 1, 1));
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
      scene.add(mesh);
      return mesh;
    }
    const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), SC = new THREE.Vector3(), o = {};
    function update(t) {
      const mat = mesh.instanceMatrix.array, col = mesh.instanceColor.array, glow = mesh.geometry.attributes.aGlow.array;
      let changed = false;
      for (const p of parts) {
        const phase = !p.anim ? 1 : !p.window ? 0 : t < p.window[0] ? -1 : t > p.window[1] ? 1 : 0;
        if (phase !== 0 && p.phase === phase) continue;
        p.phase = phase; changed = true;
        for (let k = 0; k < p.voxels.length; k++) {
          const v = p.voxels[k], i = p.first + k, j = i * 16;
          o.x = v.x; o.y = v.y; o.z = v.z; o.s = 1; o.sx = o.sy = o.sz = 1; o.rx = o.ry = o.rz = 0; o.mix = 0; o.to = null; o.glow = p.glow;
          if (p.anim) p.anim(v, t, o);
          if (o.s <= 0.002) { mat.fill(0, j, j + 16); mat[j + 15] = 1; continue; }
          if (o.rx || o.ry || o.rz || p.matrix) {
            M.compose(P.set(o.x * size, o.y * size, o.z * size), Q.setFromEuler(E.set(o.rx, o.ry, o.rz)), SC.set(o.s * o.sx, o.s * o.sy, o.s * o.sz));
            if (p.matrix) M.premultiply(p.matrix);
            M.toArray(mat, j);
          } else {
            mat.fill(0, j, j + 16); mat[j] = o.s * o.sx; mat[j + 5] = o.s * o.sy; mat[j + 10] = o.s * o.sz; mat[j + 12] = o.x * size; mat[j + 13] = o.y * size; mat[j + 14] = o.z * size; mat[j + 15] = 1;
          }
          const c = v.color, m = o.to ? o.mix : 0;
          col[i * 3] = m ? c.r + (o.to.r - c.r) * m : c.r; col[i * 3 + 1] = m ? c.g + (o.to.g - c.g) * m : c.g; col[i * 3 + 2] = m ? c.b + (o.to.b - c.b) * m : c.b;
          glow[i] = o.glow;
        }
      }
      if (changed) { mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.geometry.attributes.aGlow.needsUpdate = true; }
    }
    return { add, finish, update, size, parts };
  }

  // ---------------------------------------------------------------- voxel motion (as the reference)
  const fall = (u, d = 0.3) => (u <= 0 ? 1 : u < d ? 1 - (u / d) * (u / d) : 0.07 * Math.exp(-8 * (u - d)) * Math.abs(Math.sin((u - d) * 22)));
  const pop = (u, f = 3.2, damp = 0.42) => (u <= 0 ? 0 : K.spring(u, f, damp));
  function knockOff(v, u, o) {
    if (u <= 0) return;
    o.z += (6 + 5 * v.h2) * u; o.x += (v.h - 0.5) * 6 * u; o.y += 3 * v.h2 * u - 36 * u * u;
    o.rx = u * (5 + 9 * v.h); o.rz = u * 8 * (v.h2 - 0.5); o.s *= 1 - K.seg(u, 0.08, 0.24);
  }
  const dropIn = (v, t, o) => { const u = t - v.t0; if (u <= 0) { o.s = 0; return; } o.y += fall(u, 0.34) * 11; o.s = Math.min(1, u / 0.1); };
  const waveDelay = (v) => -1.72 + 0.045 * Math.hypot(v.x, v.z - BASE.hz) + v.y * 0.005 + v.h * 0.04;
  const SWEEP = 0.22, sweepDelay = (v) => K.clamp((v.x + 18) / 36) * SWEEP + v.h * 0.04;
  const wordAnim = (tin, tout) => (v, t, o) => {
    const u = t - tin - sweepDelay(v);
    if (u <= 0) { o.s = 0; return; }
    const k = fall(u, 0.19); o.z += k * 9; o.y += k * 2; o.s = Math.min(1, u / 0.08);
    knockOff(v, t - tout - sweepDelay(v), o);
  };
  // a cube that dries away: it gives a small hop and shrinks to nothing
  const dryOff = (u, o) => { if (u <= 0) return; o.y += 0.5 * Math.sin(Math.min(1, u / 0.25) * Math.PI); o.s *= 1 - K.seg(u, 0.05, 0.25, K.ease.in); };

  registerStyle({
    id: 'voxel-cafe',
    name: 'Voxel',
    topic: 'Por qué el café seco deja un anillo',
    duration: DURATION,
    fonts: [],
    render: { samples: 56, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.28, bloomThreshold: 1.0, vignette: 0.2, grain: 0.012, saturation: 1.06, fov: 16, background: PAL.floor },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const kit = voxelKit(S, { size: 0.25 }), V = kit.size;
      const stamp = (part, extra = 0) => { part.voxels.forEach((v) => { v.t0 = waveDelay(v) + extra; }); return part; };
      const OPEN = [-2, 1.4];

      // ---- the table and the cup arrive with the opening wave
      stamp(kit.add(baseModel(), { anim: dropIn, window: OPEN }));
      const stain = new THREE.Color(PAL.stain), ringC = new THREE.Color(PAL.ring);
      stamp(kit.add(tableUnderDrop(), { at: [0, BASE.top, 0], anim: (v, t, o) => {
        dropIn(v, t, o);
        // what the coffee leaves on the table: a pale stain inside, a dark ring at the edge
        const dry = K.seg(t, T.film[0] + 0.03 * v.r, T.film[0] + 0.25 + 0.03 * v.r);
        if (v.r > RIM - 0.9 && v.r < RIM + 1.4) { o.to = ringC; o.mix = 0.85 * K.seg(t, T.flow[0] + 0.4, T.flow[1] + 0.4); }
        else if (v.r <= RIM - 0.9) { o.to = stain; o.mix = 0.8 * dry; }
      } }));
      stamp(kit.add(cupModel(), { at: [CUP[0], GROUND, CUP[1]], anim: dropIn, window: OPEN }), 0.25);

      // ---- the words
      STAGES.forEach((s, i) => {
        const tout = i + 1 < STAGES.length ? STAGES[i + 1].at - 0.1 : 99;
        kit.add(text(s.word, 'letter', 2), { at: [-Math.floor(textWidth(s.word) / 2), 1, BASE.hz + 1], shade: 0.35, anim: wordAnim(s.at, tout), window: [s.at - 0.1, tout + 0.7] });
      });

      // ---- the falling drop: a fat rounded lump that stretches as it falls and is gone the moment it lands
      const lump = model((put) => { for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (x * x + y * y + z * z <= 5) put(x, y, z, y > 0 ? 'coffeeTop' : 'coffee'); });
      kit.add(lump, { anim: (v, t, o) => {
        const u = K.seg(t, T.fall[0], T.fall[1]); if (t < T.fall[0] - 0.05 || t > T.land) { o.s = 0; return; }
        const stretch = 1 + 0.6 * u;
        o.x = SPOT[0] + v.lx; o.z = SPOT[1] + v.lz; o.y = K.lerp(GROUND + 44, GROUND + 2, u * u) + v.ly * stretch;
      } });
      // the dome, built from the middle out when it lands, then dried away layer by layer
      kit.add(dropModel(), { at: [0, GROUND, 0], anim: (v, t, o) => {
        const u = t - T.land - v.r * 0.022 - v.layer * 0.05;
        if (u <= 0) { o.s = 0; return; }
        o.s = pop(u, 3.4, 0.45); o.y += (1 - Math.min(1, o.s)) * 0.8 + 0.25 * Math.exp(-6 * u) * Math.sin(u * 18 - v.r * 0.7);   // a ripple runs out
        if (v.layer === 2) dryOff(t - T.top[0] - (1 - v.r / 5) * (T.top[1] - T.top[0]) * 0.8 - v.h * 0.1, o);
        if (v.layer === 1) dryOff(t - T.mid[0] - (1 - v.r / 8) * (T.mid[1] - T.mid[0]) * 0.85 - v.h * 0.1, o);
        if (v.layer === 0) dryOff(t - T.film[0] - 0.03 * v.r - v.h * 0.05 - (v.r > RIM - 0.6 ? 0.3 : 0), o);
      } });
      // splash crumbs
      kit.add(Array.from({ length: 10 }, (_, i) => ({ x: SPOT[0], y: GROUND + 1, z: SPOT[1], c: i % 2 ? 'coffee' : 'coffeeTop', i })), { anim: (v, t, o) => {
        const u = t - T.land; if (u <= 0 || u > 0.6) { o.s = 0; return; }
        const a = v.i * 0.63 + 0.2; o.x += Math.cos(a) * 18 * u; o.z += Math.sin(a) * 18 * u; o.y += 14 * u - 40 * u * u; o.s = 0.6 * (1 - K.seg(u, 0.35, 0.6)); o.rx = u * 9; o.rz = u * 6;
      } });
      // the grounds: they sit in the drop, then hop out to the rim one cell at a time and settle on the table there
      const HOP = 0.13;
      kit.add(GROUNDS.map((g) => ({ ...g })), { at: [0, GROUND, 0], shade: 0.5, anim: (v, t, o) => {
        const u = t - T.land - rOf(v.lx, v.lz) * 0.022 - 0.08;
        if (u <= 0) { o.s = 0; return; }
        o.s = pop(u, 3.4, 0.45) * 0.85;
        const steps = Math.max(Math.abs(v.ex - v.lx), Math.abs(v.ez - v.lz)), t0 = T.flow[0] + (v.i % 9) * 0.07, k = Math.max(0, (t - t0) / HOP);
        const n = Math.min(steps, Math.floor(k)), f = n >= steps ? 0 : k - n;
        const along = steps ? (n + K.ease.inOut(f)) / steps : 1;
        o.x = v.lx + (v.ex - v.lx) * along; o.z = v.lz + (v.ez - v.lz) * along;
        const h = steps && k > 0 && n < steps ? Math.sin(f * Math.PI) * 0.6 : 0;               // each hop is a little arc
        const lyr = K.lerp(v.ly, 1, K.seg(t, t0, t0 + steps * HOP));                            // down to sit on the film at the edge
        o.y = GROUND + Math.round(lyr) + h + (k >= steps && k > 0 ? 0.06 * Math.exp(-8 * (k - steps) * HOP) * Math.abs(Math.sin((k - steps) * HOP * 22)) : 0);
        if (t > T.film[1] + 0.2) o.y -= K.seg(t, T.film[1] + 0.2, T.film[1] + 0.35);           // and drop onto the table when the film is gone
      } });
      // four arrows of cubes show the flow outwards
      kit.add(arrowCells(), { glow: 0.12, shade: 0.3, window: [T.flow[0] - 0.1, T.flow[1] + 0.4], anim: (v, t, o) => {
        const u = t - T.flow[0] - v.a * 0.06; if (u <= 0 || t > T.flow[1] + 0.25) { o.s = 0; return; }
        const hop = Math.floor(u / 0.3), f = u / 0.3 - hop, d = 3 + 2 * (hop % 3) + 2 * K.ease.inOut(K.clamp(f * 2));
        o.x = SPOT[0] + v.dx * (d + v.u) - v.dz * v.v; o.z = SPOT[1] + v.dz * (d + v.u) + v.dx * v.v; o.y = GROUND + 4 + Math.sin(K.clamp(f * 2) * Math.PI) * 0.8;
        o.s = pop(u, 4, 0.45) * (1 - K.seg(t, T.flow[1], T.flow[1] + 0.2));
      } });
      // steam: little white cubes stepping up from the rim (and a thread from the cup)
      const sr = K.rng(9), puffs = Array.from({ length: 40 }, (_, i) => {
        const a = sr() * Math.PI * 2, rr = DROP_R - 0.5 - sr() * 1.8;
        return { x: Math.round(SPOT[0] + Math.cos(a) * rr), y: 0, z: Math.round(SPOT[1] + Math.sin(a) * rr), c: 'steam', t0: T.steam[0] + (i / 40) * (T.steam[1] - T.steam[0] - 0.6) + sr() * 0.2 };
      });
      kit.add(puffs, { at: [0, GROUND + 1, 0], shade: 0.2, glow: 0.05, window: [T.steam[0] - 0.1, T.steam[1] + 0.8], anim: (v, t, o) => {
        const u = (t - v.t0) / 0.9; if (u <= 0 || u >= 1) { o.s = 0; return; }
        o.y += Math.floor(u * 9) + K.ease.out((u * 9) % 1); o.x += Math.round(Math.sin(v.h * 9 + u * 3) * 1.2);
        o.s = pop(u * 0.9, 4, 0.5) * (1 - K.seg(u, 0.55, 1)) * 0.8;
      } });
      kit.add(Array.from({ length: 12 }, (_, i) => ({ x: CUP[0] + (i % 3) - 1, y: GROUND + 10, z: CUP[1] + (i % 2), c: 'steam', i })), { shade: 0.2, glow: 0.05, anim: (v, t, o) => {
        const u = ((t * 0.7 + v.i / 12) % 1); if (t < 0.6) { o.s = 0; return; }
        o.y += Math.floor(u * 10); o.x += Math.round(Math.sin(u * 5 + v.i) * 1.3); o.s = 0.6 * (1 - u) * K.smooth(0, 0.1, u);
      } });
      kit.finish();

      // ---- table top and plinth (as the reference)
      const floorTex = K.canvasTex(512, 512, (ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.22, '#f2f7fa'); g.addColorStop(0.6, '#c3d6e3'); g.addColorStop(1, '#a9c2d4'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: PAL.floor, map: floorTex, roughness: 0.9 }));
      const plinthH = 0.5, baseY = -0.5 * V;
      floor.rotation.x = -Math.PI / 2; floor.position.y = baseY - plinthH; floor.receiveShadow = true; scene.add(floor);
      const plinth = new THREE.Mesh(K.roundedBox((BASE.hx * 2 + 9) * V, plinthH, (BASE.hz * 2 + 10) * V, 0.16, 6), new THREE.MeshStandardMaterial({ color: PAL.plinth, roughness: 0.45 }));
      plinth.position.set(0, baseY - plinthH / 2, 0.5 * V); plinth.castShadow = true; plinth.receiveShadow = true; scene.add(plinth);

      // ---- light (as the reference)
      K.env(S, { top: '#bcd9f0', horizon: '#eef3f6', bottom: '#b9c4b4', intensity: 0.32 });
      K.sun(S, { pos: [-8, 13, 9], target: [0, 1.5, 0], color: '#fff0d6', power: 3.0, size: 10, soft: 0.5, mapSize: 4096 });
      K.skyLight(S, { color: '#d6e4ff', power: 1.25, size: 10, center: [0, 1.5, 0], mapSize: 2048 });

      // ---- camera: close on the drop and the word, an arc that pulls back while the ring forms (portrait frame)
      const rad = Math.PI / 180;
      const shot = K.path([   // [yaw, pitch, frame height in cells, target x, y, z]
        [0, [-12, 38, 60, 0, 6.5, 1]],
        [3.0, [-5, 39, 61, 0, 6.5, 1]],
        [6.0, [2, 41, 67, 0, 6.0, 0.5]],
        [9, [4, 44, 74, 0, 5.5, 0]],
      ]);
      const aperture = K.track([[0, 0.3], [4, 0.36], [8, 0.42]]);

      return {
        update(t) {
          kit.update(t);
          const [yaw, pitch, frameH, tx, ty, tz] = shot(t), dist = frameH * V / (2 * Math.tan(camera.fov / 2 * rad));
          const dir = [Math.sin(yaw * rad) * Math.cos(pitch * rad), Math.sin(pitch * rad), Math.cos(yaw * rad) * Math.cos(pitch * rad)];
          const pos = [tx * V + dir[0] * dist, ty * V + dir[1] * dist, tz * V + dir[2] * dist];
          K.look(camera, pos, [tx * V, ty * V, tz * V]);
          const depth = (p) => (pos[0] - p[0] * V) * dir[0] + (pos[1] - p[1] * V) * dir[1] + (pos[2] - p[2] * V) * dir[2];
          K.focus(camera, (depth([0, 4, BASE.hz + 2]) + depth([SPOT[0], GROUND, SPOT[1]])) / 2, aperture(t));
        },
      };
    },

    sound(k) {
      const K = globalThis.K, r = K.rng(8);
      k.bed('room', 0, DURATION, { gain: 0.7 });
      k.music('pad', 0, DURATION, { bpm: 110, gain: 0.7, chords: [['A3', 'E4', 'C5'], ['F3', 'C4', 'A4'], ['C4', 'G4', 'E5'], ['G3', 'D4', 'B4']] });
      k.withMinor(() => { for (let t = 0.02; t < 0.95; t += 0.04 + r() * 0.03) k.play('tock', t, { gain: 0.42 * (1 - t / 1.1), f: 420 + r() * 500, pan: r.range(-0.7, 0.7) }); });
      // the drop: a falling whistle and a wet splat, and the ripple running out
      k.tone(T.fall[0], { f: [[0, 1400], [T.fall[1] - T.fall[0], 500]], type: 'triangle', dur: T.fall[1] - T.fall[0], gain: 0.05, a: 0.05 });
      k.play('thud', T.land, { gain: 0.6, f: 120 });
      k.noise(T.land, { dur: 0.35, color: 'pink', filter: 'bandpass', f: [[0, 1600], [0.35, 500]], q: 0.9, gain: 0.3, a: 0.005, verb: 0.25 });
      k.withMinor(() => { for (let i = 0; i < 6; i++) k.play('pop', T.land + 0.05 + i * 0.05, { f: 500 + i * 70, gain: 0.25, pan: (i - 3) * 0.2 }); });
      // every new word: the old one knocked off, the new one clicked on
      STAGES.slice(1).forEach((s) => {
        k.play('swish', s.at - 0.1, { gain: 0.6 });
        [...s.word].forEach((_, i) => k.play('tock', s.at + 0.19 + (i + 0.5) / s.word.length * SWEEP, { gain: 0.6, f: 980 + i * 60, pan: (i - s.word.length / 2) * 0.12 }));
      });
      // drying: a soft hiss from the rim and little pops as cubes go
      k.noise(T.steam[0], { dur: T.steam[1] - T.steam[0] + 0.5, filter: 'highpass', f: 4200, gain: 0.05, a: 0.4, hold: 1.0, pan: 0.1 });
      k.withMinor(() => { for (let i = 0; i < 8; i++) k.play('pop', T.top[0] + i * 0.09, { f: 900 + i * 40, gain: 0.18, pan: r.range(-0.5, 0.5) }); });
      // the grounds hop out: a run of tiny ticks, rising
      k.withMinor(() => { for (let i = 0; i < 26; i++) k.play('tick', T.flow[0] + i * 0.05 + r() * 0.02, { f: 3000 + i * 60, gain: 0.45, pan: r.range(-0.6, 0.6) }); });
      ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => k.play('blip', T.flow[0] + i * 0.3, { f: n, type: 'sine', gain: 0.4 }));
      k.withMinor(() => { for (let i = 0; i < 6; i++) k.play('pop', T.mid[0] + i * 0.18, { f: 700 + i * 30, gain: 0.15 }); });
      // the film goes and the ring is left
      k.noise(T.film[0], { dur: 0.8, filter: 'highpass', f: [[0, 5000], [0.8, 2500]], gain: 0.06, a: 0.1 });
      k.play('success', T.film[1] + 0.1, { gain: 0.5, f: 'C6' });
      k.play('ding', T.done, { gain: 0.35, f: 'G6' });
    },
  });
}
