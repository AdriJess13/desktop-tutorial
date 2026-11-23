{
  // ---------------------------------------------------------------- content (change this block for a new topic)
  // "What if the Earth suddenly stopped spinning?" Four beats:
  //   1. the low-poly Earth spins, a paper flag on Ecuador reads 1.670 KM/H, and the planet stops dead
  //   2. down on the Ecuador coast: everything that is not fixed keeps going east (sea, air, objects)
  //   3. back on the stopped planet: one side stays in day for 6 months and bakes, the other freezes in 6 months of night
  //   4. the end state, and a teaser: loose rocks begin to float off (the next episode is about gravity)
  const R = 3;                                   // globe radius (world units)
  const SPEED_KMH = '1.670';                     // equatorial rotation speed, 40.075 km / 23,93 h ≈ 1.670 km/h
  const T = {
    stop: 3.6,                                   // the planet stops
    dive: 5.4, toLand: 6.7,                      // the camera dives at Ecuador; a cloud wipes the frame and we land on the coast
    sign: 7.4,                                   // the 1.670 km/h sign unfolds over the town
    wave: 9.0, f1: 9.5,                          // the sea keeps going: a wave rises and runs east over the land
    air: 10.6, f2: 10.9,                         // the air keeps going: clouds race, trees bend
    objs: 12.4, f3: 12.7,                        // the wave reaches the town: houses, boats, cars are carried east
    toGlobe: 20.0,                               // a wave sheet wipes the lens; back to the stopped globe
    flagDay: 21.8, flagNight: 25.6,
    heat: 27.4, freeze: 30.6,                    // the day side bakes, the night side freezes
    flagHot: 33.6, flagCold: 35.0,
    float: 42.4,                                 // teaser: loose rocks start to float away
    end: 50,
  };
  const WAVE_X0 = -9, WAVE_V = 2.2, FLOOD = 0.95, CREST = 1.05;   // the travelling wave on the coast (world units, seconds)
  const CAPS = [
    [0.35, 3.45, 'Imagina que mañana la Tierra dejara de girar de repente.'],
    [3.75, 6.2, 'Lo que ocurriría sería aterrador.'],
    [7.0, 12.6, 'Todo lo que no estuviera sujeto seguiría moviéndose por la inercia.'],
    [12.9, 19.3, 'Los océanos, la atmósfera y los objetos continuarían desplazándose a enormes velocidades.'],
    [20.7, 27.0, 'Además, si dejara de girar permanentemente,'],
    [27.3, 39.7, 'cambiarían radicalmente nuestros días, noches y condiciones climáticas.'],
    [40.6, 45.9, '¿Te gustaría descubrir qué pasaría si la Tierra perdiera su gravedad?'],
    [46.2, 50.0, 'Suscríbete para descubrirlo.'],
  ];

  // ---------------------------------------------------------------- the palette (the reference family, plus heat and ice)
  const PAL = {
    seaDeep: '#1f6a80', sea: '#2e8f9c', seaShallow: '#63bfb4', foam: '#e6f5ea', river: '#59b9cc',
    sand: '#ecd3a0', bed: '#c9b99a', grass: '#a5bf66', meadow: '#86ad5c', forest: '#5d9160', pine: '#3f7d62', leaf: '#74a857', ochre: '#e0a646',
    rock: '#a3929b', rockDark: '#857a8c', snow: '#fffbf4', trunk: '#7d5e4e', palm: '#9b7656',
    cloud: '#fff8ef', cloudSide: '#f4e7de', cloudBase: '#c8c4dc',
    paper: '#fff6e4', ink: '#22303c', accent: '#e9684a', roof: '#d0654a', wall: '#fff1dc', wall2: '#f6dcb8', wall3: '#f3c4a8', road: '#d9c7a4',
    hot: '#e8a44c', hot2: '#e27b4c', ice: '#e2f2f1',
    skyTop: '#66a9cf', skyPale: '#f7ead9', haze: '#f8dcc0', sun: '#ffcf99',
  };
  const _hsl = {};
  function tone(hex, key, amount = 1) {
    const c = new THREE.Color(hex); c.getHSL(_hsl);
    return c.setHSL(_hsl.h + (K.hash(key, 1.3) - 0.5) * 0.03 * amount, K.clamp(_hsl.s * (1 + (K.hash(key, 7.7) - 0.5) * 0.22 * amount)), K.clamp(_hsl.l * (1 + (K.hash(key, 13.1) - 0.5) * 0.15 * amount)));
  }

  // ---------------------------------------------------------------- the continents, as rough outlines [lon, lat]
  // Coarse but recognisable at globe scale; Antarctica is everything south of 66°S.
  const LANDS = [
    [[-168, 66], [-162, 70], [-140, 70], [-125, 70], [-95, 72], [-80, 73], [-65, 62], [-60, 55], [-55, 50], [-66, 45], [-70, 42], [-76, 38], [-81, 31], [-80, 25], [-82, 27], [-85, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-88, 15], [-83, 10], [-78, 8], [-80, 7], [-86, 12], [-92, 14], [-105, 20], [-110, 24], [-112, 30], [-117, 32], [-120, 34], [-124, 40], [-124, 48], [-130, 55], [-140, 60], [-150, 60], [-158, 57], [-165, 60]],
    [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-20, 72], [-30, 68], [-42, 60], [-50, 64], [-55, 70], [-60, 76]],
    [[-80, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-38, -13], [-40, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -42], [-66, -48], [-69, -52], [-73, -53], [-75, -48], [-73, -38], [-71, -30], [-70, -18], [-76, -14], [-81, -6], [-80.5, -1], [-78, 3]],
    [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [5, 53], [8, 57], [5, 62], [12, 66], [20, 70], [28, 71], [40, 67], [45, 68], [60, 70], [70, 73], [80, 73], [100, 77], [112, 74], [130, 72], [140, 72], [160, 70], [180, 68], [180, 65], [170, 60], [163, 58], [156, 51], [150, 59], [140, 54], [135, 44], [128, 39], [126, 35], [121, 31], [121, 25], [110, 20], [108, 15], [109, 11], [104, 9], [100, 14], [100, 7], [103, 1], [98, 8], [97, 16], [92, 22], [88, 21], [80, 15], [77, 8], [73, 18], [70, 22], [62, 25], [57, 26], [56, 24], [58, 20], [50, 15], [43, 13], [39, 22], [35, 28], [36, 34], [35, 36], [27, 37], [26, 40], [22, 37], [19, 40], [13, 45], [12, 42], [16, 38], [10, 44], [3, 42], [0, 38], [-6, 36]],
    [[-17, 21], [-16, 13], [-12, 8], [-8, 4], [-2, 5], [5, 6], [9, 4], [9, -1], [12, -6], [13, -12], [12, -17], [15, -27], [18, -34], [22, -34], [27, -33], [32, -28], [35, -24], [35, -18], [40, -15], [40, -10], [39, -4], [42, 0], [48, 5], [51, 11], [44, 11], [43, 13], [39, 18], [35, 26], [33, 31], [25, 32], [20, 31], [11, 33], [10, 37], [3, 37], [-6, 35], [-10, 30], [-13, 27]],
    [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
    [[114, -22], [114, -34], [118, -35], [124, -33], [131, -31], [136, -35], [140, -38], [147, -39], [150, -37], [153, -28], [153, -25], [146, -19], [142, -11], [136, -12], [136, -15], [131, -12], [125, -14], [122, -18]],
    [[109, 1], [115, 7], [119, 5], [118, 1], [116, -4], [110, -3]],
    [[95, 5], [98, 4], [106, -6], [102, -4]],
    [[130, 31], [136, 34], [141, 37], [142, 43], [145, 44], [140, 41], [134, 35]],
    [[-5, 50], [1, 51], [2, 53], [-1, 57], [-3, 59], [-6, 58], [-5, 55], [-3, 54], [-5, 52]],
    [[131, -1], [141, -3], [150, -10], [144, -8], [137, -5]],
    [[172, -34], [178, -38], [174, -41], [167, -46], [171, -44]],
    [[-24, 64], [-14, 64], [-14, 66], [-22, 66]],
    [[120, 18], [122, 18], [126, 7], [122, 7]],
  ];
  const DESERTS = [[16, 31, -16, 33], [15, 31, 36, 58], [25, 35, 58, 72], [-32, -18, 117, 145], [38, 46, 90, 112], [-28, -20, 15, 25], [28, 36, -117, -103]];
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const isLand = (lat, lon) => lat < -66 || LANDS.some((P) => inPoly(lon, lat, P));
  const DEG = Math.PI / 180;
  const ll2v = (lat, lon, r = 1) => [r * Math.cos(lat * DEG) * Math.cos(lon * DEG), r * Math.sin(lat * DEG), -r * Math.cos(lat * DEG) * Math.sin(lon * DEG)];
  const v2ll = (x, y, z) => { const l = Math.hypot(x, y, z); return [Math.asin(y / l) / DEG, Math.atan2(-z, x) / DEG]; };
  const interp = (tab, x) => { if (x >= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (x >= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return K.lerp(va, vb, (x - a) / (b - a)); } return tab[tab.length - 1][1]; };
  const ANDES = [[12, -73], [0, -78.5], [-15, -75], [-30, -70], [-52, -73]];

  // ---------------------------------------------------------------- facet tools (as in the reference)
  const _q = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Vector3();
  const vkey = (p, i) => Math.round(p.getX(i) * 500) + ',' + Math.round(p.getY(i) * 500) + ',' + Math.round(p.getZ(i) * 500);
  function jitter(geo, amount, seed = 1) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = Math.round(p.getX(i) * 500) * 0.731 + Math.round(p.getY(i) * 500) * 1.913 + Math.round(p.getZ(i) * 500) * 3.377 + seed * 17.17;
      p.setXYZ(i, p.getX(i) + (K.hash(k, 1) - 0.5) * 2 * amount, p.getY(i) + (K.hash(k, 2) - 0.5) * 2 * amount, p.getZ(i) + (K.hash(k, 3) - 0.5) * 2 * amount);
    }
    return geo;
  }
  function facet(src, paint) {
    const g = src.index ? src.toNonIndexed() : src, p = g.attributes.position, pos = [], col = [], nor = [], cen = [];
    for (let i = 0; i < p.count; i += 3) {
      _a.fromBufferAttribute(p, i); _b.fromBufferAttribute(p, i + 1); _c.fromBufferAttribute(p, i + 2);
      _n.subVectors(_b, _a).cross(_m.subVectors(_c, _a));
      if (_n.length() < 1e-6) continue;
      _n.normalize(); _m.copy(_a).add(_b).add(_c).divideScalar(3);
      const k = paint(_m, _n, i / 3);
      if (!k) continue;                                         // paint() may drop a triangle by returning null
      for (const v of [_a, _b, _c]) { pos.push(v.x, v.y, v.z); col.push(k.r, k.g, k.b); nor.push(_n.x, _n.y, _n.z); cen.push(_m.x, _m.y, _m.z); }
    }
    const out = new THREE.BufferGeometry();
    for (const [name, arr] of [['position', pos], ['color', col], ['normal', nor], ['aCen', cen]]) out.setAttribute(name, new THREE.Float32BufferAttribute(arr, 3));
    return out;
  }
  function merge(list) {
    const out = new THREE.BufferGeometry();
    for (const name of Object.keys(list[0].attributes)) {
      const size = list[0].attributes[name].itemSize, arr = new Float32Array(list.reduce((s, g) => s + g.attributes[name].array.length, 0));
      let o = 0; for (const g of list) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
      out.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    return out;
  }
  function unfold(geo, { from = [0, 0, 0], speed = 3, duration = 0, start = 0 } = {}) {
    const p = geo.attributes.position, cen = geo.attributes.aCen, n = p.count / 3, edges = new Map(), nb = Array.from({ length: n }, () => []);
    for (let f = 0; f < n; f++) for (let e = 0; e < 3; e++) {
      const k0 = vkey(p, f * 3 + e), k1 = vkey(p, f * 3 + (e + 1) % 3), k = k0 < k1 ? k0 + '|' + k1 : k1 + '|' + k0, o = edges.get(k);
      if (o) { nb[f].push([o.f, e, o.e]); nb[o.f].push([f, o.e, e]); } else edges.set(k, { f, e });
    }
    const born = new Float32Array(n).fill(Infinity), hinge = new Int8Array(n), seen = new Uint8Array(n);
    const dist = (f, x, y, z) => Math.hypot(cen.getX(f * 3) - x, cen.getY(f * 3) - y, cen.getZ(f * 3) - z);
    for (let k = 0; k < n; k++) {
      let f = -1, best = Infinity;
      for (let i = 0; i < n; i++) if (!seen[i] && born[i] < best) { best = born[i]; f = i; }
      if (f < 0) {
        for (let i = 0; i < n; i++) if (!seen[i]) { const d = dist(i, from[0], from[1], from[2]); if (d < best) { best = d; f = i; } }
        born[f] = best / speed;
      }
      seen[f] = 1;
      for (const [g, , eg] of nb[f]) { const t = born[f] + dist(g, cen.getX(f * 3), cen.getY(f * 3), cen.getZ(f * 3)) / speed; if (!seen[g] && t < born[g]) { born[g] = t; hinge[g] = eg; } }
    }
    const last = Math.max(...born), pace = duration ? duration / last : 1;
    const A = new Float32Array(n * 9), B = new Float32Array(n * 9), bt = new Float32Array(n * 3);
    for (let f = 0; f < n; f++) {
      _a.fromBufferAttribute(p, f * 3 + (hinge[f] + 1) % 3); _b.fromBufferAttribute(p, f * 3 + hinge[f]);
      for (let v = 0; v < 3; v++) { _a.toArray(A, f * 9 + v * 3); _b.toArray(B, f * 9 + v * 3); bt[f * 3 + v] = start + born[f] * pace + K.hash(f, 3.1) * 0.04; }
    }
    geo.setAttribute('aHingeA', new THREE.BufferAttribute(A, 3)); geo.setAttribute('aHingeB', new THREE.BufferAttribute(B, 3)); geo.setAttribute('aBorn', new THREE.BufferAttribute(bt, 1));
    return geo;
  }

  // faceted(): the one material of the style (reference), plus `body` (extra vertex GLSL, e.g. the travelling wave)
  const clock = { value: 0 };
  const WAVE = 'float seaWave(vec2 p, float t){ return sin(p.x * 1.25 + t * 1.35) * cos(p.y * 1.05 - t * 1.1) * 0.6 + sin(p.x * 2.7 - p.y * 2.2 + t * 2.3) * 0.4; }\n';
  function faceted(o = {}) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: o.roughness == null ? 0.9 : o.roughness, metalness: 0, side: o.unfold || o.double ? THREE.DoubleSide : THREE.FrontSide });
    const uniforms = Object.assign({ uTime: clock, uFold: { value: o.fold || 0.38 } }, o.uniforms || {});
    const patch = (sh, colour) => {
      Object.assign(sh.uniforms, uniforms);
      let head = 'uniform float uTime, uFold; attribute vec3 aCen;\n' + (o.head || ''), body = '';
      if (o.wave) { head += WAVE; body += `transformed.y += seaWave(transformed.xz, uTime) * ${o.wave.toFixed(4)};\n`; }
      if (o.body) body += o.body + '\n';
      if (o.unfold) {
        head += 'attribute vec3 aHingeA, aHingeB; attribute float aBorn;\n';
        body += `float fu = clamp((uTime - aBorn) / uFold, 0.0, 1.0);
          float fopen = 1.0 - pow(1.0 - fu, 3.0) + 0.3 * sin(fu * 3.14159) * fu * fu;
          float fang = (1.0 - fopen) * 2.4;
          vec3 fax = normalize(aHingeB - aHingeA), frel = transformed - aHingeA;
          frel = frel * cos(fang) + cross(fax, frel) * sin(fang) + fax * dot(fax, frel) * (1.0 - cos(fang));
          transformed = mix(0.5 * (aHingeA + aHingeB), aHingeA + frel, smoothstep(0.0, 0.45, fu));\n`;
      }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + head).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + body);
      if (colour && o.tint) sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n' + o.tint);
    };
    const id = JSON.stringify([o.wave, o.unfold, o.tint, o.head, o.glow, o.body]);
    m.onBeforeCompile = (sh) => {
      patch(sh, true);
      if (o.glow) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ${o.glow.toFixed(3)};`);
    };
    m.customProgramCacheKey = () => 'facet' + id;
    if (o.unfold || o.wave || o.body) {
      m.depth = new THREE.MeshDepthMaterial({ side: m.side });
      m.depth.onBeforeCompile = (sh) => patch(sh, false); m.depth.customProgramCacheKey = () => 'facetDepth' + id;
    }
    return m;
  }
  const mesh = (geo, mat, o = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = true; if (mat.depth) m.customDepthMaterial = mat.depth; return m; };

  // ---------------------------------------------------------------- ground tools (reference)
  function scatter([x0, z0, x1, z1], spacing, seed, root = 11) {
    const r = K.rng(seed), out = [];
    const cell = (x, z, s) => { if (s > spacing(x + s / 2, z + s / 2)) { const h = s / 2; cell(x, z, h); cell(x + h, z, h); cell(x, z + h, h); cell(x + h, z + h, h); } else out.push([x + s * r.range(0.15, 0.85), z + s * r.range(0.15, 0.85)]); };
    for (let x = x0; x < x1; x += root) for (let z = z0; z < z1; z += root) cell(x, z, root);
    return out;
  }
  function triangulate(pts) {
    const n = pts.length, P = pts.concat([[-4e3, -4e3], [4e3, -4e3], [0, 4e3]]);
    const circ = (a, b, c) => {
      const [ax, ay] = P[a], [bx, by] = P[b], [cx, cy] = P[c], d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
      const x = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d, y = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
      return { a, b, c, x, y, r2: (ax - x) * (ax - x) + (ay - y) * (ay - y) };
    };
    let open = [circ(n, n + 1, n + 2)]; const done = [];
    for (const i of pts.map((_, k) => k).sort((u, v) => P[u][0] - P[v][0])) {
      const [px, py] = P[i], edge = new Map(), keep = [];
      for (const t of open) {
        const dx = px - t.x, dy = py - t.y;
        if (dx > 0 && dx * dx > t.r2) { done.push(t); continue; }
        if (dx * dx + dy * dy >= t.r2) { keep.push(t); continue; }
        for (const [u, v] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]]) { const k = u < v ? u * 1e6 + v : v * 1e6 + u; if (edge.has(k)) edge.delete(k); else edge.set(k, [u, v]); }
      }
      open = keep; for (const [u, v] of edge.values()) open.push(circ(u, v, i));
    }
    return done.concat(open).filter((t) => t.a < n && t.b < n && t.c < n).map((t) => [t.a, t.b, t.c]);
  }
  function upward(tris) {
    const pos = [];
    for (const [a, b, c] of tris) { const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); pos.push(...a, ...(up < 0 ? c : b), ...(up < 0 ? b : c)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }
  const surface = (pts, height) => upward(triangulate(pts).map((tri) => tri.map((i) => [pts[i][0], pts[i][2] == null ? height(pts[i][0], pts[i][1]) : pts[i][2], pts[i][1]])));

  // ---------------------------------------------------------------- props
  function rockGeo(seed) {
    const g = jitter(new THREE.IcosahedronGeometry(0.5, 1), 0.11, seed); g.scale(1.15, 0.72, 0.9);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.12) p.setY(i, -0.12);
    return facet(g, (c, n) => tone(n.y > 0.55 ? PAL.rock : PAL.rockDark, c.x * 31 + c.y * 17 + c.z * 7 + seed));
  }
  function pineGeo(seed, slim = 1) {
    const r = K.rng(seed), parts = [];
    const trunk = new THREE.CylinderGeometry(0.04, 0.06, 0.26, 5); trunk.translate(0, 0.13, 0);
    parts.push(facet(trunk, (c) => tone(PAL.trunk, c.x * 9 + c.z * 5 + c.y)));
    [[0.33, 0.46, 0.2], [0.25, 0.42, 0.5], [0.165, 0.4, 0.78]].forEach(([rad, h, y], i) => {
      const g = jitter(new THREE.ConeGeometry(rad * slim, h, 6, 1), 0.022, seed + i);
      g.rotateZ(r.range(-0.07, 0.07)); g.rotateY(r.range(0, 6.28)); g.translate(r.range(-0.015, 0.015), y + h / 2, r.range(-0.015, 0.015));
      parts.push(facet(g, (c, n) => tone(PAL.pine, c.x * 13 + c.y * 7 + c.z * 3 + seed, 1).multiplyScalar(n.y < -0.5 ? 0.6 : 1 + i * 0.1)));
    });
    return merge(parts);
  }
  function treeGeo(seed, colour) {
    const parts = [], trunk = new THREE.CylinderGeometry(0.035, 0.055, 0.42, 5); trunk.translate(0, 0.21, 0);
    parts.push(facet(trunk, (c) => tone(PAL.trunk, c.x * 9 + c.z * 5 + c.y)));
    [[0, 0.68, 0, 0.36], [0.2, 0.52, 0.08, 0.22]].forEach(([x, y, z, rad], i) => {
      const g = jitter(new THREE.IcosahedronGeometry(rad, 1), rad * 0.16, seed + i * 3); g.scale(1, 0.92, 1); g.translate(x, y, z);
      parts.push(facet(g, (c, n) => tone(colour, c.x * 13 + c.y * 7 + c.z * 3 + seed, 1.2).multiplyScalar(0.92 + 0.14 * n.y)));
    });
    return merge(parts);
  }
  // a coconut palm: a bent faceted trunk and a crown of drooping cut-paper fronds
  function palmGeo(seed) {
    const r = K.rng(seed), parts = [], H = 0.95, bend = 0.16;
    const trunk = new THREE.CylinderGeometry(0.026, 0.042, H, 6, 4); trunk.translate(0, H / 2, 0);
    { const p = trunk.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getY(i) / H; p.setX(i, p.getX(i) + bend * u * u); } }
    parts.push(facet(trunk, (c) => tone(PAL.palm, c.y * 31 + seed, 1.4)));
    for (let i = 0; i < 7; i++) {
      const g = new THREE.OctahedronGeometry(1, 0); g.scale(0.3, 0.022, 0.075); g.translate(0.27, 0, 0);
      g.rotateZ(-0.35 - r.range(0, 0.35)); g.rotateY(i * Math.PI * 2 / 7 + r.range(-0.2, 0.2)); g.translate(bend, H, 0);
      parts.push(facet(g, (c, n, k) => tone(k % 2 ? PAL.leaf : PAL.forest, i * 7 + k + seed, 1.2)));
    }
    const nut = new THREE.IcosahedronGeometry(0.045, 0); nut.translate(bend + 0.02, H - 0.05, 0.02);
    parts.push(facet(nut, (c, n, k) => tone(PAL.trunk, k + seed)));
    return merge(parts);
  }
  // a small house: a jittered box and a gable roof
  function houseGeo(seed, w, h, d, wall) {
    const body = jitter(new THREE.BoxGeometry(w, h, d), 0.008, seed); body.translate(0, h / 2, 0);
    const wx = w / 2 + 0.035, dz = d / 2 + 0.045, rh = Math.min(w, d) * 0.55;
    const A = [-wx, h, dz], B = [wx, h, dz], C = [wx, h, -dz], D = [-wx, h, -dz], E = [-wx, h + rh, 0], F = [wx, h + rh, 0];
    const roof = new THREE.BufferGeometry(); roof.setAttribute('position', new THREE.Float32BufferAttribute([A, B, F, A, F, E, C, D, E, C, E, F, A, E, D, B, C, F].flat(), 3));
    const door = new THREE.BoxGeometry(w * 0.22, h * 0.5, 0.02); door.translate(w * 0.12, h * 0.25, d / 2 + 0.006);
    return merge([facet(body, (c, n) => tone(wall, c.x * 17 + c.z * 9 + c.y * 5 + seed, 0.7).multiplyScalar(n.y > 0.5 ? 1 : 0.97)), facet(roof, (c, n, i) => tone(PAL.roof, i + seed * 3, 0.9)), facet(door, () => tone(PAL.trunk, seed))]);
  }
  function carGeo(seed, colour) {
    const body = jitter(new THREE.BoxGeometry(0.36, 0.09, 0.17), 0.006, seed); body.translate(0, 0.075, 0);
    const cab = jitter(new THREE.BoxGeometry(0.19, 0.08, 0.15), 0.006, seed + 1); cab.translate(-0.02, 0.16, 0);
    const parts = [facet(body, (c, n, i) => tone(colour, i + seed, 0.6)), facet(cab, (c, n, i) => tone(Math.abs(n.y) > 0.5 ? colour : PAL.cloudBase, i + seed, 0.5))];
    for (const [x, z] of [[-0.11, 0.09], [0.11, 0.09], [-0.11, -0.09], [0.11, -0.09]]) { const g = new THREE.CylinderGeometry(0.04, 0.04, 0.035, 6); g.rotateX(Math.PI / 2); g.translate(x, 0.04, z); parts.push(facet(g, () => new THREE.Color(PAL.ink))); }
    return merge(parts);
  }
  function cloudGeo(puffs, seed, flat = true) {
    return merge(puffs.map(([x, y, z, rad], i) => {
      const g = jitter(new THREE.IcosahedronGeometry(rad, 1), rad * 0.12, seed + i * 5); g.scale(1, 0.86, 0.92); g.translate(x, y, z);
      const p = g.attributes.position, base = -0.012 * i; if (flat) for (let k = 0; k < p.count; k++) if (p.getY(k) < base) p.setY(k, base);
      return facet(g, (c, n) => tone(n.y < -0.5 ? PAL.cloudBase : n.y > 0.3 ? PAL.cloud : PAL.cloudSide, c.x * 11 + c.y * 5 + c.z * 3 + seed + i, 0.55));
    }));
  }
  function dropGeo(w, h) { const g = new THREE.OctahedronGeometry(1, 0); g.scale(w, h, w); return facet(g, () => new THREE.Color(1, 1, 1)); }
  function boatGeo() {
    const P = { bow: [0.36, 0.13, 0], stern: [-0.36, 0.13, 0], l: [0, 0.11, 0.12], r: [0, 0.11, -0.12], keel: [0, -0.05, 0], mast: [0.02, 0.56, 0], s0: [-0.2, 0.14, 0], s1: [0.22, 0.14, 0] };
    const tris = [['bow', 'l', 'keel'], ['l', 'stern', 'keel'], ['stern', 'r', 'keel'], ['r', 'bow', 'keel'], ['bow', 'stern', 'l'], ['bow', 'r', 'stern'], ['s0', 's1', 'mast'], ['s1', 's0', 'mast']];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tris.flatMap((t) => t.flatMap((k) => P[k])), 3));
    return facet(g, (c, n, i) => tone(i >= 6 ? PAL.accent : PAL.paper, i, 0.6));
  }

  // A paper flag on a pin (reference), with an optional numeral (num = '' for words only) and a scale.
  function flag(num, word, { height = 1.25, side = 1, scale = 1 } = {}) {
    const FONT = '700 150px "Oswald"', PXH = 250, BH = 0.64, u = BH / PXH, gap = num ? 34 : 0, pad = 50, notch = 70;
    const meas = document.createElement('canvas').getContext('2d'); meas.font = FONT; meas.letterSpacing = '7px';
    const wn = num ? meas.measureText(String(num)).width : 0, ww = meas.measureText(word).width, W = Math.ceil(pad + wn + gap + ww + pad + notch);
    const x0 = side > 0 ? pad : notch + pad;
    const tex = K.canvasTex(W, PXH, (ctx) => {
      ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, W, PXH);
      ctx.font = FONT; ctx.letterSpacing = '7px'; ctx.textBaseline = 'alphabetic';
      if (num) { ctx.fillStyle = PAL.accent; ctx.fillText(String(num), x0, PXH / 2 + 60); }
      ctx.fillStyle = PAL.ink; ctx.fillText(word, x0 + wn + gap, PXH / 2 + 60);
    });
    const w = W * u, s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w - notch * u, BH / 2); s.lineTo(w, BH); s.lineTo(0, BH); s.closePath();
    const sg = new THREE.ShapeGeometry(s), uv = sg.attributes.uv, sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) { const fx = sp.getX(i) / w; uv.setXY(i, side > 0 ? fx : 1 - fx, sp.getY(i) / BH); if (side < 0) sp.setX(i, -sp.getX(i)); }
    if (side < 0) sg.index.array.reverse();
    const board = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.3, roughness: 0.95, side: THREE.DoubleSide }));
    board.position.set(0, height - BH - 0.05, 0.03); board.castShadow = true; board.receiveShadow = true;
    const pg = new THREE.CylinderGeometry(0.02, 0.02, height, 5); pg.translate(0, height / 2, 0);
    const pole = new THREE.Group(), pin = mesh(facet(pg, () => new THREE.Color(PAL.ink)), faceted({ roughness: 0.6 }));
    const head = mesh(facet(new THREE.IcosahedronGeometry(0.075, 0), (c, n, i) => tone(PAL.accent, i, 0.7)), faceted({ roughness: 0.5 })); head.position.y = height + 0.04;
    pole.add(pin, head, board);
    const group = new THREE.Group(), holder = new THREE.Group(); holder.add(pole); holder.scale.setScalar(scale); group.add(holder);
    const pop = (t, t0) => {
      const a = K.spring(t - t0, 2.6, 0.38), b = K.spring(t - t0 - 0.14, 2.1, 0.42);
      group.visible = t > t0; pole.scale.set(1, Math.max(0.001, a), 1);
      board.rotation.y = side * (1 - b) * -1.9; board.scale.set(Math.max(0.001, K.seg(t, t0 + 0.12, t0 + 0.34, K.ease.out)), 1, 1);
    };
    return { group, pop, width: w * scale };
  }
  // A paper arrow sign: the speed of the ground, pointing east
  function arrowSign(num, word) {
    const FONT = '700 150px "Oswald"', PXH = 250, BH = 0.7, u = BH / PXH, pad = 56, head = 150;
    const meas = document.createElement('canvas').getContext('2d'); meas.font = FONT; meas.letterSpacing = '7px';
    const wn = meas.measureText(num).width, ww = meas.measureText(word).width, Wpx = Math.ceil(pad + wn + 34 + ww + pad + head);
    const tex = K.canvasTex(Wpx, PXH, (ctx) => {
      ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, Wpx, PXH);
      ctx.font = FONT; ctx.letterSpacing = '7px'; ctx.fillStyle = PAL.accent; ctx.fillText(num, pad, PXH / 2 + 60);
      ctx.fillStyle = PAL.ink; ctx.fillText(word, pad + wn + 34, PXH / 2 + 60);
      ctx.fillStyle = PAL.accent; ctx.fillRect(Wpx - head, 0, head, PXH);
    });
    const w = Wpx * u, hw = head * u, s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w - hw, 0); s.lineTo(w - hw, -0.16); s.lineTo(w + 0.12, BH / 2); s.lineTo(w - hw, BH + 0.16); s.lineTo(w - hw, BH); s.lineTo(0, BH); s.closePath();
    const sg = new THREE.ShapeGeometry(s), uv = sg.attributes.uv, sp = sg.attributes.position;
    for (let i = 0; i < sp.count; i++) uv.setXY(i, K.clamp(sp.getX(i) / w, 0, 0.999), K.clamp(sp.getY(i) / BH, 0.001, 0.999));
    const board = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.3, roughness: 0.95, side: THREE.DoubleSide }));
    board.castShadow = true; board.receiveShadow = true; board.position.set(-0.2, 0, 0.03);
    return { board, width: w };
  }

  registerStyle({
    id: 'low-poly-tierra',
    name: 'Low-Poly',
    family: 'Filters over 3D',
    look: 'A miniature world of flat, faceted shapes, like folded paper or cut stone: every triangle is one tone, and neighbours differ slightly, inside a short palette of sand, coral and cream against teal water and sage greens.',
    motion: 'Things grow by unfolding facet by facet from one point, or pop out of the ground with a bounce; water heaves so its facets keep catching the light, clouds drift, small cut-gem droplets rise and fall.',
    light: 'One low, warm sun from the side with soft-edged shadows, a cool blue sky filling the shadow sides so every facet turns either warm or cool, and peach haze that swallows the distance.',
    materials: 'Matte paper-like facets with no texture at all; only the water is slightly glossy. Colour comes per triangle from the palette, never from gradients.',
    camera: 'One continuous crane move on a long lens with tilt-shift-shallow focus, so the landscape feels like a tabletop model: close on each stage in turn, then out to the whole scene.',
    post: 'True depth of field and motion blur, colours kept true (neutral tone curve), a gentle vignette and only enough grain to keep the sky from banding. No filter pass: the facets are real geometry.',
    explains: 'Processes that happen in a place: cycles, journeys, supply chains, how a system of parts feeds itself.',
    topic: '¿Qué pasaría si la Tierra dejara de girar?',
    duration: T.end,
    fonts: ['700 150px "Oswald"', '500 60px "Oswald"'],
    render: { samples: 64, shutter: 0.4, tone: 'neutral', exposure: 1.0, bloom: 0.35, bloomThreshold: 1.25, vignette: 0.22, grain: 0.014, fov: 30, background: PAL.haze, far: 400 },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const N = K.noise(7), smooth = K.smooth;
      scene.add(camera);                                         // the wipes ride in front of the lens
      // vertical (Shorts): the same long lens turned on its side, so the old frame height now spans the width
      const PORTRAIT = S.H > S.W;
      if (PORTRAIT) { camera.fov = 2 * Math.atan(Math.tan(15 * Math.PI / 180) * 16 / 9) * 180 / Math.PI; camera.updateProjectionMatrix(); }

      // ------------------------------------------------------------ light, sky and haze (shared by both sets)
      const SUN_G1 = new THREE.Vector3(-0.72, 0.32, 0.62).normalize();    // the spinning globe: lit from the front-left
      const SUN_G3 = new THREE.Vector3(-0.98, 0.16, -0.12).normalize();   // the stopped globe: lit from the left, half in night
      const SUN_L = new THREE.Vector3(-0.78, 0.4, 0.3).normalize();       // the coast: a low warm sun from the west (the sea side)
      K.env(S, { top: '#7db7dd', horizon: '#ffe2c4', bottom: '#8fa98a', intensity: 0.55, panels: [{ pos: [SUN_L.x * 30, SUN_L.y * 30, SUN_L.z * 30], size: [10, 10], color: PAL.sun, power: 14, round: true }] });
      const sun = K.sun(S, { pos: [0, 40, 0], target: [0, 0, 0], color: '#ffe0ba', power: 3.5, size: 15, soft: 2.2, mapSize: 4096, far: 110, normalBias: 0.03 });
      const sky = K.skyLight(S, { color: '#a9c9ff', power: 0.9, size: 13, center: [0, 1, 0], mapSize: 2048, spread: 0.9 });
      const fogLand = new THREE.Fog(PAL.haze, 12, 56), fogGlobe = new THREE.Fog(PAL.haze, 26, 70);
      const skyDome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        uniforms: { top: { value: new THREE.Color(PAL.skyTop) }, pale: { value: new THREE.Color(PAL.skyPale) }, haze: { value: new THREE.Color(PAL.haze) }, sunC: { value: new THREE.Color(PAL.sun) }, sunDir: { value: SUN_L.clone() } },
        vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec3 vD; uniform vec3 top, haze, pale, sunC, sunDir;
          void main(){ vec3 d = normalize(vD); float s = max(dot(d, sunDir), 0.0);
            float y = max(d.y, 0.0);
            vec3 c = mix(mix(haze, pale, smoothstep(0.0, 0.12, y)), top, smoothstep(0.06, 0.5, y));
            c += sunC * (pow(s, 5.0) * 0.35 + pow(s, 40.0) * 0.8 + smoothstep(0.9988, 0.9992, s) * 5.0);
            gl_FragColor = vec4(c, 1.0); }`,
      }));
      scene.add(skyDome);
      const setLight = (dir, size, center) => {
        sun.position.set(center[0] + dir.x * 45, center[1] + dir.y * 45, center[2] + dir.z * 45); sun.target.position.set(...center);
        const c = sun.shadow.camera; if (c.right !== size) { c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.updateProjectionMatrix(); }
        const k = sky.shadow.camera; if (k.right !== size) { k.left = -size; k.right = size; k.top = size; k.bottom = -size; k.updateProjectionMatrix(); }
        sky.target.position.set(...center); skyDome.material.uniforms.sunDir.value.copy(dir);
      };

      // ================================================================ SET 1: THE GLOBE
      const globe = new THREE.Group(); scene.add(globe);
      const tilt = new THREE.Group(); tilt.rotation.z = -23.4 * DEG; tilt.rotation.x = -0.3; globe.add(tilt);
      const spin = new THREE.Group(); tilt.add(spin);
      const CLIM = { uSun: { value: new THREE.Vector3(1, 0, 0) }, uHeat: { value: 0 }, uFreeze: { value: 0 }, cHot1: { value: new THREE.Color(PAL.hot) }, cHot2: { value: new THREE.Color(PAL.hot2) }, cIce: { value: new THREE.Color(PAL.ice) }, cSnow: { value: new THREE.Color(PAL.snow) }, cShallow: { value: new THREE.Color(PAL.seaShallow) } };
      const CLIM_HEAD = 'uniform vec3 uSun, cHot1, cHot2, cIce, cSnow, cShallow; uniform float uHeat, uFreeze;\n';
      const CLIM_K = `float sd = dot(normalize(aCen), uSun);
        float jh = fract(sin(dot(aCen, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        float hot = smoothstep(0.0, 0.07, sd - 1.06 + 1.2 * uHeat + (jh - 0.5) * 0.14);
        float ice = smoothstep(0.0, 0.07, -1.06 + 1.2 * uFreeze - sd + (jh - 0.5) * 0.14);\n`;

      // land: an icosphere, jittered, lifted where the outlines say land, each facet painted by latitude, height and desert
      const elevCache = new Map();
      const elev = (x, y, z) => {
        const key = Math.round(x * 2000) + ',' + Math.round(y * 2000) + ',' + Math.round(z * 2000);
        let e = elevCache.get(key); if (e !== undefined) return e;
        const [lat, lon] = v2ll(x, y, z);
        if (!isLand(lat, lon)) e = -0.016;
        else {
          e = 0.016 + 0.02 * Math.max(0, N.fbm(x * 3, y * 3, z * 3, 3) + 0.15);
          if (lat > -56 && lat < 12) e += 0.05 * Math.exp(-Math.pow((lon - interp(ANDES, lat)) / 3.2, 2));
          e += 0.06 * Math.exp(-Math.pow((lat - 31) / 5, 2) - Math.pow((lon - 86) / 15, 2));
          if (lat > 30 && lat < 62) e += 0.03 * Math.exp(-Math.pow((lon - (-112 - 0.45 * (lat - 40))) / 5, 2));
          if (lat < -66 || (lon > -60 && lon < -18 && lat > 60)) e += 0.02;
        }
        elevCache.set(key, e); return e;
      };
      const landGeo = (() => {
        const base = jitter(new THREE.IcosahedronGeometry(1, 5), 0.006, 3).toNonIndexed(), p = base.attributes.position;
        for (let i = 0; i < p.count; i++) { _a.fromBufferAttribute(p, i).normalize(); const e = elev(_a.x, _a.y, _a.z); _a.multiplyScalar(R * (1 + e)); p.setXYZ(i, _a.x, _a.y, _a.z); }
        return facet(base, (c, n, f) => {
          let landN = 0, eSum = 0;
          for (let k = 0; k < 3; k++) { _q.fromBufferAttribute(p, f * 3 + k); const r = _q.length() / R - 1; if (r > 0) landN++; eSum += r; }
          if (landN < 2) return null;
          const [lat, lon] = v2ll(c.x, c.y, c.z), e = eSum / 3, key = c.x * 12.9898 + c.y * 78.233 + c.z * 37.7, j = K.hash(key, 5) - 0.5;
          const desert = DESERTS.some(([a, b, l0, l1]) => lat > a && lat < b && lon > l0 && lon < l1);
          let name;
          if (lat < -63 || lat > 67 + j * 4 || (lon > -60 && lon < -18 && lat > 60)) name = 'snow';
          else if (e > 0.068 + j * 0.01) name = 'snow';
          else if (e > 0.047 + j * 0.008) name = K.hash(key, 9) < 0.55 ? 'rock' : 'rockDark';
          else if (desert) name = K.hash(key, 3) < 0.65 ? 'sand' : 'ochre';
          else if (Math.abs(lat) < 13) name = K.hash(key, 4) < 0.55 ? 'forest' : 'pine';
          else if (Math.abs(lat) > 52) name = K.hash(key, 4) < 0.6 ? 'pine' : 'forest';
          else name = N.fbm(c.x * 2, c.y * 2, c.z * 2, 2) > 0 ? 'meadow' : K.hash(key, 8) < 0.5 ? 'grass' : 'leaf';
          return tone(PAL[name], key, name === 'snow' ? 0.35 : 1);
        });
      })();
      const land = mesh(landGeo, faceted({ uniforms: CLIM, head: CLIM_HEAD, tint: CLIM_K + `vec3 hc = mix(cHot1, cHot2, step(0.55, jh)); vColor.rgb = mix(vColor.rgb, hc * (0.9 + 0.2 * jh), hot * 0.9); vColor.rgb = mix(vColor.rgb, cSnow * (0.94 + 0.08 * jh), ice);` }));
      spin.add(land);

      // sea: a coarser icosphere at radius R, heaving radially; shallow near the coasts, sea ice at the poles
      const seaGeo = (() => {
        const base = jitter(new THREE.IcosahedronGeometry(1, 4), 0.01, 5).toNonIndexed(), p = base.attributes.position;
        for (let i = 0; i < p.count; i++) { _a.fromBufferAttribute(p, i).normalize().multiplyScalar(R); p.setXYZ(i, _a.x, _a.y, _a.z); }
        return facet(base, (c) => {
          const [lat, lon] = v2ll(c.x, c.y, c.z), key = c.x * 3.1 + c.y * 5.3 + c.z * 7.7;
          if (lat > 77 || lat < -64) return tone(PAL.foam, key, 0.6);
          const near = [[4, 0], [-4, 0], [0, 4], [0, -4]].some(([a, b]) => isLand(lat + a, lon + b / Math.max(0.2, Math.cos(lat * DEG))));
          return tone(near ? PAL.seaShallow : N.fbm(c.x * 0.9, c.y * 0.9, c.z * 0.9, 2) > 0.05 ? PAL.seaDeep : PAL.sea, key, 1.1);
        });
      })();
      const ocean = mesh(seaGeo, faceted({ roughness: 0.3, uniforms: CLIM, head: CLIM_HEAD,
        body: 'transformed += normalize(transformed) * (sin(transformed.x * 2.3 + uTime * 1.3) * cos(transformed.z * 2.1 - uTime * 1.1) * 0.6 + sin(transformed.y * 3.1 + transformed.x * 1.7 + uTime * 2.0) * 0.4) * 0.016;',
        tint: CLIM_K + 'vColor.rgb = mix(vColor.rgb, cShallow * (0.95 + 0.15 * jh), hot * 0.55); vColor.rgb = mix(vColor.rgb, cIce * (0.93 + 0.1 * jh), ice);' }), { cast: false });
      spin.add(ocean);

      // the spin: fast enough to read, then a dead stop with a small settle; the clouds carry on (inertia) and slow down
      const OMEGA = 0.55;
      const ECU = ll2v(-0.5, -79.5, R * 1.012);                 // the Ecuador coast
      // choose the final angle so Ecuador ends up front-left, where its flag reads well
      const camStop = new THREE.Vector3(1.2, 2.6, 15.6);
      const A_STOP = (() => {
        let best = 0, bd = -2; const want = new THREE.Vector3(-0.5, 0.5, 0.7).normalize();
        for (let a = 0; a < Math.PI * 2; a += 0.002) { spin.rotation.y = a; globe.updateMatrixWorld(true); const w = new THREE.Vector3(...ECU).applyMatrix4(spin.matrixWorld).normalize(); const d = w.dot(want); if (d > bd) { bd = d; best = a; } }
        return best;
      })();
      const spinAngle = (t) => (t < T.stop ? A_STOP - OMEGA * (T.stop - t) : A_STOP + 0.035 * Math.sin((t - T.stop) * 9) * Math.exp(-(t - T.stop) * 5));
      const cloudAngle = (t) => (t < T.stop ? spinAngle(t) : A_STOP + OMEGA * 2.4 * (1 - Math.exp(-(t - T.stop) / 2.4)));
      spin.rotation.y = A_STOP; globe.updateMatrixWorld(true);
      const SPIN_INV = spin.matrixWorld.clone().invert(), SPIN_Q = new THREE.Quaternion(); spin.getWorldQuaternion(SPIN_Q);
      const ECU_W = new THREE.Vector3(...ECU).applyMatrix4(spin.matrixWorld);
      const toLocalDir = (v) => v.clone().applyMatrix4(new THREE.Matrix4().extractRotation(SPIN_INV)).normalize();

      // something placed on the stopped globe: at a world direction, standing on the surface, turned to face a camera position
      const Y = new THREE.Vector3(0, 1, 0);
      const standOn = (obj, worldDir, facePos, lift = 0.02) => {
        const nW = worldDir.clone().normalize(), pW = nW.clone().multiplyScalar(R * 1.0 + lift);
        const upW = nW.clone().multiplyScalar(0.45).add(Y).normalize();
        const fwd = facePos.clone().sub(pW); fwd.addScaledVector(upW, -fwd.dot(upW)).normalize();
        const right = new THREE.Vector3().crossVectors(upW, fwd).normalize(), m = new THREE.Matrix4().makeBasis(right, upW, fwd);
        const qW = new THREE.Quaternion().setFromRotationMatrix(m);
        obj.position.copy(pW.applyMatrix4(SPIN_INV)); obj.quaternion.copy(SPIN_Q.clone().invert().multiply(qW));
      };

      // clouds on the globe: their own shell, so they can keep going after the ground stops
      const cloudSpin = new THREE.Group(); tilt.add(cloudSpin);
      const gClouds = [];
      { const r = K.rng(31);
        for (let i = 0; i < 26; i++) {
          const lat = r.range(-58, 62), lon = r.range(-180, 180), s = r.range(0.2, 0.36);
          const m = mesh(cloudGeo([[0, 0.25, 0, 0.9], [-0.95, 0.1, 0.1, 0.65], [0.9, 0.12, 0, 0.7], [1.5, 0.02, 0.1, 0.42]], 40 + i), faceted({ glow: 0.22 }), { cast: true });
          const n = new THREE.Vector3(...ll2v(lat, lon)); m.position.copy(n).multiplyScalar(R * 1.075); m.quaternion.setFromUnitVectors(Y, n); m.rotateY(r.range(0, 6.28)); m.scale.setScalar(s);
          m.userData = { n, s }; cloudSpin.add(m); gClouds.push(m);
        }
      }

      // the spin arrow over the north pole: it turns with the planet, stops with it, then folds away
      const arrowRing = new THREE.Group(); tilt.add(arrowRing); arrowRing.position.y = R * 1.17;
      {
        const pts = []; for (let a = 0; a <= 1.45 * Math.PI; a += 0.12) pts.push([Math.cos(a) * 1.45, 0, -Math.sin(a) * 1.45]);
        const tubeM = mesh(facet(K.tube(pts, 0.07, { segments: 40, radial: 6 }), (c, n, i) => tone(PAL.accent, i, 0.6)), faceted({ roughness: 0.6 }));
        const a1 = 1.45 * Math.PI, headG = new THREE.ConeGeometry(0.2, 0.42, 6); headG.rotateZ(-Math.PI / 2);
        const headM = mesh(facet(headG, (c, n, i) => tone(PAL.accent, i + 9, 0.6)), faceted({ roughness: 0.6 }));
        headM.position.set(Math.cos(a1) * 1.45, 0, -Math.sin(a1) * 1.45); headM.rotation.y = Math.atan2(Math.cos(a1), -Math.sin(a1));
        arrowRing.add(tubeM, headM);
      }

      // flags on the globe
      const fSpeed = flag(SPEED_KMH, 'KM/H', { height: 1.55, scale: 0.72 });
      spin.add(fSpeed.group); standOn(fSpeed.group, ECU_W.clone(), camStop, 0);
      const gFlags = [
        { f: flag('6', 'MESES DE DÍA', { height: 1.1, scale: 0.6 }), t: T.flagDay },
        { f: flag('6', 'MESES DE NOCHE', { height: 1.1, scale: 0.6, side: -1 }), t: T.flagNight },
        { f: flag('', 'CALOR EXTREMO', { height: 1.2, scale: 0.66, side: -1 }), t: T.flagHot },
        { f: flag('', 'FRÍO EXTREMO', { height: 1.2, scale: 0.66 }), t: T.flagCold },
      ];
      gFlags.forEach((g) => spin.add(g.f.group));

      // the sun, a glowing cut gem far off on the light side (seen in the wide shots)
      const sunBall = new THREE.Mesh(facet(jitter(new THREE.IcosahedronGeometry(3.4, 1), 0.2, 9), (c, n, i) => tone('#ffd9a0', i, 0.8).multiplyScalar(3.2)), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
      sunBall.position.copy(SUN_G3).multiplyScalar(62); globe.add(sunBall);

      // steam off the baking side, ice glints on the frozen side, and loose rocks that start to float at the end
      const SUN3_L = toLocalDir(SUN_G3);
      const dropMat = new THREE.MeshStandardMaterial({ color: '#dff6ff', emissive: '#bfeaff', emissiveIntensity: 0.55, flatShading: true, roughness: 0.4 });
      const NS = 90, steam = new THREE.InstancedMesh(dropGeo(0.03, 0.06), dropMat, NS); steam.frustumCulled = false; spin.add(steam);
      const randDirNear = (r, axis, maxAng) => { for (;;) { const v = new THREE.Vector3(r.range(-1, 1), r.range(-1, 1), r.range(-1, 1)); if (v.lengthSq() > 1 || v.lengthSq() < 0.01) continue; v.normalize(); if (v.dot(axis) > Math.cos(maxAng)) return v; } };
      const STEAM = (() => { const r = K.rng(77); return Array.from({ length: NS }, (_, i) => ({ n: randDirNear(r, SUN3_L, 1.0), ph: r(), life: 1.6 + r() * 1.2, s: 0.7 + r() * 0.8 })); })();
      const camEndW = new THREE.Vector3(Math.sin(-20 * DEG), 0.33, Math.cos(-20 * DEG)).normalize();
      const FLOATERS = (() => { const r = K.rng(91), ax = toLocalDir(camEndW); return Array.from({ length: 34 }, (_, i) => ({ n: randDirNear(r, ax, 1.25), d: r.range(0, 4.5), sp: r.range(0.18, 0.36), s: r.range(0.12, 0.26), rot: [r.range(0, 6), r.range(0, 6), r.range(0, 6)], w: r.range(-1, 1) })); })();
      const rockA = new THREE.InstancedMesh(rockGeo(5), faceted(), FLOATERS.length); rockA.castShadow = true; rockA.frustumCulled = false; spin.add(rockA);
      const NF = 40, floatDrops = new THREE.InstancedMesh(dropGeo(0.04, 0.07), dropMat, NF); floatDrops.frustumCulled = false; spin.add(floatDrops);
      const FDROPS = (() => { const r = K.rng(93), ax = toLocalDir(camEndW); return Array.from({ length: NF }, () => ({ n: randDirNear(r, ax, 1.3), d: r.range(0.5, 5), sp: r.range(0.25, 0.45), s: r.range(0.8, 1.4) })); })();

      // ================================================================ SET 2: THE ECUADOR COAST
      // The Pacific to the west (left of frame), a beach, a little town, a ridge behind it with the flags, volcanoes in the haze.
      const coastSet = new THREE.Group(); scene.add(coastSet);
      const coastX = (z) => -3.0 + 0.4 * Math.sin(z * 0.5 + 0.4) + 0.18 * Math.sin(z * 1.4 + 2);
      const VOLC = [[5.5, -17, 6.2, 6.0], [-4, -23, 5.2, 6], [16, -21, 7, 8.5], [-14, -29, 6, 9], [28, -32, 9, 12], [-30, -38, 8, 12]];
      const peak = (x, z, p, i) => { const dx = x - p[0], dz = z - p[1], a = Math.atan2(dz, dx); const r = p[3] * (1 + 0.15 * Math.sin(a * 3 + i * 1.9) + 0.08 * Math.sin(a * 5 + i * 3.1)); return p[2] * Math.pow(Math.max(0, 1 - Math.hypot(dx, dz) / r), 1.25); };
      const RIDGE_Z = (x) => -6.0 + 0.35 * Math.sin(x * 0.5);
      const natural = (x, z) => {
        const d = x - coastX(z) + 0.25 * N.fbm(x * 0.3, z * 0.3, 0, 3);
        if (d <= 0) return Math.max(-1.6, d * 0.5);
        const ridge = 2.25 * Math.exp(-Math.pow((z - RIDGE_Z(x)) / 1.45, 2)) * smooth(-3.5, 0.5, x);
        const hills = 1.7 * smooth(8.5, 13, x) * (0.65 + 0.35 * Math.sin(z * 0.6));
        let v = 0; VOLC.forEach((p, i) => { v = Math.max(v, peak(x, z, p, i)); });
        return 0.07 + 0.3 * (1 - Math.exp(-d * 0.55)) + 0.012 * d + ridge + hills + v + N.fbm(x * 0.6, z * 0.6, 1, 3) * 0.14 * smooth(0, 2, d);
      };
      const height = natural;
      const hero = (x, z) => Math.max(Math.abs(x - 2) - 11, -10 - z, z - 9, 0);
      const landPts = scatter([-50, -60, 50, 16], (x, z) => 0.6 * (1 + hero(x, z) * 0.22), 3);
      VOLC.forEach((p) => landPts.push([p[0], p[1]]));
      const paintCoast = (c, n) => {
        const key = c.x * 12.9898 + c.z * 78.233 + c.y * 37.7, j = K.hash(key, 5) - 0.5;
        let name;
        if (c.y < 0.16 + j * 0.06) name = 'sand';
        else if (c.y > 4.3 + j * 0.6 && n.y > 0.45) name = 'snow';
        else if (n.y < 0.74 + j * 0.06 || c.y > 3.4) name = K.hash(key, 9) < 0.6 ? 'rock' : 'rockDark';
        else if (c.y > 1.0 + j * 0.4) name = 'forest';
        else name = N.fbm(c.x * 0.3, c.z * 0.3, 3, 2) > 0.02 ? 'meadow' : 'grass';
        return tone(PAL[name], key, name === 'snow' ? 0.35 : 1);
      };
      coastSet.add(mesh(facet(surface(landPts, height), paintCoast), faceted()));
      // the road through the town, a strip of pale facets just above the ground
      const roadX = (z) => 1.05 + 0.3 * Math.sin(z * 0.45);
      {
        const tris = [], row = (z) => { const x = roadX(z), w = 0.17; return [[x - w, height(x - w, z) + 0.03, z], [x + w, height(x + w, z) + 0.03, z]]; };
        for (let z = -3.6; z < 9; z += 0.35) { const [a, b] = row(z), [c, d] = row(z + 0.35); tris.push([a, b, d], [a, d, c]); }
        coastSet.add(mesh(facet(upward(tris), (c, n, i) => tone(PAL.road, i, 0.8)), faceted(), { cast: false }));
      }
      // the sea, under the whole set: when the wave comes it floods the land. One function for picture (GLSL) and props (JS).
      const waveFront = (t) => WAVE_X0 + WAVE_V * Math.max(0, t - T.wave);
      const waveOn = (t) => smooth(T.wave, T.wave + 1.3, t);
      const waveY = (x, t) => { const xw = waveFront(t); return waveOn(t) * (FLOOD * (1 - smooth(xw - 1.8, xw + 0.4, x)) + CREST * Math.exp(-Math.pow((x - xw + 0.5) / 1.0, 2))); };
      const seaPts = scatter([-70, -70, 50, 22], (x, z) => 0.5 * (1 + hero(x, z) * 0.3), 5);
      const paintSea = (c) => {
        const depth = -natural(c.x, c.z), key = c.x * 3.1 + c.z * 7.7;
        return tone(depth < -0.01 ? PAL.river : depth < 0.06 ? PAL.foam : depth < 0.4 ? PAL.seaShallow : depth < 1.0 ? PAL.sea : PAL.seaDeep, key, 1.1);
      };
      const WU = { uWave: { value: new THREE.Vector4(WAVE_X0, WAVE_V, T.wave, FLOOD) }, uCrest: { value: CREST } };
      const WAVE_HEAD = 'uniform vec4 uWave; uniform float uCrest;\nfloat waveX(){ return uWave.x + uWave.y * max(uTime - uWave.z, 0.0); }\nfloat waveOn(){ return smoothstep(uWave.z, uWave.z + 1.3, uTime); }\n';
      const coastSea = mesh(facet(surface(seaPts, () => 0), paintSea), faceted({ roughness: 0.3, wave: 0.06, uniforms: WU, head: WAVE_HEAD,
        body: 'transformed.y += waveOn() * (uWave.w * (1.0 - smoothstep(waveX() - 1.8, waveX() + 0.4, transformed.x)) + uCrest * exp(-pow((transformed.x - waveX() + 0.5) / 1.0, 2.0)));',
        tint: 'float cr = waveOn() * exp(-pow((aCen.x - waveX() + 0.35) / 0.55, 2.0)); float jf = fract(sin(dot(aCen.xz, vec2(12.9898, 78.233))) * 43758.5453); vColor.rgb = mix(vColor.rgb, vec3(0.84, 0.95, 0.9), clamp(cr * 1.3 - jf * 0.4, 0.0, 1.0));' }), { cast: false });
      coastSet.add(coastSea);

      // props, each with a home, a kind and a release time (when the wave front reaches it)
      const props = [];
      const release = (x) => T.wave + (x - WAVE_X0) / WAVE_V - 0.35;
      { const r = K.rng(12);
        const HOUSES = [[-1.25, -1.6], [-0.55, -2.0], [0.2, -1.7], [-1.4, -0.4], [-0.6, -0.7], [0.35, -0.3], [-1.2, 0.8], [-0.35, 0.55], [0.3, 1.0], [1.8, -1.9], [2.55, -1.45], [3.3, -1.9], [1.85, -0.5], [2.6, -0.1], [3.4, -0.6], [1.75, 0.85], [2.55, 1.3], [3.35, 0.85], [-0.8, 1.9], [2.3, 2.3]];
        HOUSES.forEach(([x, z], i) => props.push({ kind: 'house' + (i % 3), x, z, y: height(x, z), rot: r.range(-0.25, 0.25) + (i % 2 ? Math.PI / 2 : 0), s: r.range(0.9, 1.15), heavy: 1 }));
        for (let i = 0; i < 10; i++) { const z = -3.6 + i * 0.95 + r.range(-0.2, 0.2), x = coastX(z) + 0.55 + r.range(0, 0.5); props.push({ kind: 'palm' + (i % 2), x, z, y: height(x, z) - 0.02, rot: r.range(0, 6.28), s: r.range(0.85, 1.15), heavy: 0.5, tree: 1 }); }
        for (let i = 0; i < 14; i++) { const x = r.range(4.2, 7.8), z = r.range(-3.4, 3.4); props.push({ kind: i % 4 === 1 ? 'ochre' : 'tree', x, z, y: height(x, z) - 0.03, rot: r.range(0, 6.28), s: r.range(0.7, 1.0), heavy: 0.6, tree: 1 }); }
        for (let i = 0; i < 26; i++) { const x = r.range(-3, 9), z = RIDGE_Z(x) + r.range(-1.2, 1.4); if (height(x, z) < 1.3) continue; props.push({ kind: i % 2 ? 'pine' : 'pine2', x, z, y: height(x, z) - 0.03, rot: r.range(0, 6.28), s: r.range(0.7, 1.0), heavy: 1, tree: 1, fixed: 1 }); }
        [[-5.4, -0.4], [-4.7, 1.5], [-6.2, 2.6]].forEach(([x, z], i) => props.push({ kind: 'boat', x, z, y: 0.02, rot: 0.3 + i * 0.6, s: 0.8, heavy: 0.2, boat: 1 }));
        [[roadX(-1.2), -1.2], [roadX(1.6), 1.6]].forEach(([x, z], i) => props.push({ kind: 'car' + i, x, z, y: height(x, z) + 0.03, rot: Math.PI / 2 + 0.1, s: 1, heavy: 0.4 }));
        for (let i = 0; i < 8; i++) { const z = r.range(-3, 4), x = coastX(z) + r.range(-0.2, 0.3); props.push({ kind: 'rock', x, z, y: height(x, z) - 0.02, rot: r.range(0, 6.28), s: r.range(0.3, 0.6), heavy: 1.4 }); }
        props.forEach((p, i) => { p.tr = p.fixed ? Infinity : release(p.x); p.seed = i; p.ph = K.hash(i, 3) * 6.28; p.spinK = (K.hash(i, 4) - 0.5) * 2; });
      }
      const KINDS = { house0: houseGeo(1, 0.4, 0.3, 0.32, PAL.wall), house1: houseGeo(2, 0.32, 0.38, 0.3, PAL.wall2), house2: houseGeo(3, 0.46, 0.27, 0.3, PAL.wall3), palm0: palmGeo(4), palm1: palmGeo(5), tree: treeGeo(6, PAL.leaf), ochre: treeGeo(7, PAL.ochre), pine: pineGeo(8), pine2: pineGeo(9, 0.8), boat: boatGeo(), car0: carGeo(10, PAL.accent), car1: carGeo(11, '#5aa0b8'), rock: rockGeo(12) };
      const propMat = faceted({ double: true }), inst = {};
      for (const k of Object.keys(KINDS)) {
        const list = props.filter((p) => p.kind === k);
        const m = inst[k] = new THREE.InstancedMesh(KINDS[k], propMat, Math.max(1, list.length)); m.count = list.length; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; coastSet.add(m);
        list.forEach((q, i) => { q.slot = i; m.setColorAt(i, new THREE.Color().setScalar(0.92 + 0.16 * K.hash(q.x, q.z))); });
      }
      // where a prop is at time t: at home; leaning in the wind; then picked up by the water and carried east, tumbling
      const _e = new THREE.Euler();
      const propAt = (q, t) => {
        const gust = smooth(T.air, T.air + 0.8, t), lean = q.tree ? -gust * (q.fixed ? 0.18 : 0.38) * (1 + 0.18 * Math.sin(t * 9 + q.ph)) : 0;
        let x = q.x, y = q.y, z = q.z, rx = 0, ry = q.rot, rz = lean;
        if (q.boat && t < q.tr) { y = 0.03 + 0.06 * Math.sin(t * 1.4 + q.ph); rz = 0.06 * Math.sin(t * 1.3 + q.ph); }
        if (t > q.tr) {
          const u = t - q.tr, k = q.heavy, dx = WAVE_V * 1.05 * (u - 0.45 * (1 - Math.exp(-u / 0.45))) + 0.35 * u * u / (1 + k);
          x = q.x + dx; z = q.z + 0.25 * Math.sin(u * 0.9 + q.ph) * u * 0.3;
          const wy = waveY(x, t) - 0.12 * k;
          y = Math.max(q.y, wy) + (1.2 / (1 + k)) * Math.max(0, Math.sin(Math.min(u, 3) * 0.9)) * 0.6;
          rz = lean - u * (1.1 / (0.6 + k)) * (0.6 + 0.4 * q.spinK); rx = 0.5 * Math.sin(u * 1.7 + q.ph) * Math.min(1, u) / (0.5 + k); ry = q.rot + q.spinK * u * 0.8;
        }
        return [[x, y, z], [rx, ry, rz]];
      };
      // the speed sign over the town, pinned to the ground (it is "sujeto", so it stays)
      const sign = arrowSign(SPEED_KMH, 'KM/H');
      const signG = new THREE.Group(); coastSet.add(signG);
      const SIGN_AT = [2.3, -2.7];
      signG.position.set(SIGN_AT[0], height(SIGN_AT[0], SIGN_AT[1]) - 0.02, SIGN_AT[1]);
      const signPole = mesh(facet(new THREE.CylinderGeometry(0.025, 0.025, 1.95, 5).translate(0, 0.97, 0), () => new THREE.Color(PAL.ink)), faceted({ roughness: 0.6 }));
      const signHold = new THREE.Group(); signHold.position.set(0, 1.62, 0); signHold.add(sign.board); sign.board.position.set(-0.2, -0.35, 0.03);
      signG.add(signPole, signHold);
      // the three flags on the ridge
      const STEP_FLAGS = [[1, 'OCÉANOS', -0.4, T.f1], [2, 'ATMÓSFERA', 2.7, T.f2], [3, 'OBJETOS', 5.8, T.f3]].map(([num, word, x, t0]) => {
        const f = flag(num, word, { height: 1.3 }), z = RIDGE_Z(x) + 0.35; f.group.position.set(x, height(x, z) - 0.02, z); f.group.rotation.y = -0.08; coastSet.add(f.group); return { f, t0 };
      });
      // clouds over the coast: they drift, then race east with the air
      const coastClouds = [[-5, 4.4, -7], [1.5, 5.0, -9], [7, 4.6, -6.5], [-11, 4.8, -9], [12, 5.2, -10], [-2, 5.6, -13], [17, 4.8, -8]].map(([x, y, z], i) => {
        const m = mesh(cloudGeo([[0, 0.3, 0, 1.0], [-1.05, 0.12, 0.1, 0.72], [1.0, 0.18, -0.05, 0.8], [1.8, 0.02, 0.12, 0.5], [0.25, 0.02, 0.55, 0.62]], 60 + i), faceted({ glow: 0.22 }));
        m.userData.home = [x, y, z]; m.scale.setScalar(0.85 + 0.3 * K.hash(i, 2)); coastSet.add(m); return m;
      });
      const wrap = (x, a, b) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));
      // wind: thin streaks and torn leaves racing east once the air keeps going
      const NW = 120, streaks = new THREE.InstancedMesh(dropGeo(1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff2e2', emissiveIntensity: 0.6, flatShading: true, transparent: true, opacity: 0.75 }), NW); streaks.frustumCulled = false; streaks.castShadow = false; coastSet.add(streaks);
      const NL = 90, leaves = new THREE.InstancedMesh(facet(new THREE.OctahedronGeometry(1, 0).scale(0.06, 0.012, 0.03), (c, n, i) => tone(i % 2 ? PAL.leaf : PAL.ochre, i)), faceted({ double: true }), NL); leaves.frustumCulled = false; coastSet.add(leaves);

      // ================================================================ the wipes in front of the lens
      const wipeCloud = mesh(cloudGeo([[0, 0, 0, 1.05], [-0.95, -0.1, 0.1, 0.85], [0.95, -0.05, 0, 0.9], [0, 0.65, 0, 0.8], [-0.45, -0.6, 0.15, 0.8], [0.55, -0.55, 0, 0.75], [1.75, 0.1, 0, 0.7], [-1.75, 0.15, 0, 0.7], [1.2, 0.7, -0.1, 0.6], [-1.2, 0.7, 0, 0.6]], 81, false), faceted({ glow: 0.35 }), { cast: false });
      wipeCloud.receiveShadow = false; camera.add(wipeCloud);
      const wipeWater = (() => {
        const g = jitter(new THREE.PlaneGeometry(6, 4.4, 16, 12), 0.06, 4), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.12 * Math.sin(x * 2.1 + y) + (y > 1.6 ? -0.3 * (y - 1.6) : 0)); if (y > 2.1) p.setY(i, 2.1 + 0.25 * Math.sin(x * 3.2)); }
        return mesh(facet(g, (c, n, i) => tone(c.y > 1.75 ? PAL.foam : c.y > 1.2 ? PAL.seaShallow : K.hash(i, 2) < 0.5 ? PAL.sea : PAL.seaDeep, i, 1.1)), faceted({ roughness: 0.3, glow: 0.12, double: true }), { cast: false });
      })();
      wipeWater.receiveShadow = false; camera.add(wipeWater);

      // ================================================================ camera
      // set 1: a slow push on the spinning globe, a shake at the stop, then a dive at Ecuador
      const eN = ECU_W.clone().normalize();
      const diveEnd = ECU_W.clone().addScaledVector(eN, 1.5).add(new THREE.Vector3(0.25, 0.35, 0.6));
      const cam1 = {
        pos: K.path([[0, [2.4, 3.4, 18.4]], [T.stop, camStop.toArray()], [T.dive, [0.6, 2.4, 14.2]], [T.toLand + 0.4, diveEnd.toArray()]]),
        aim: K.path([[0, [0.2, -0.38, 0]], [T.stop, [-0.2, -0.35, 0]], [T.dive, ECU_W.clone().multiplyScalar(0.45).add(new THREE.Vector3(0, -0.25, 0)).toArray()], [T.toLand + 0.4, ECU_W.toArray()]]),
      };
      // set 2: in from above, settle on the town, then travel east with the water
      const cam2 = {
        pos: K.path([[T.toLand - 0.4, [-0.5, 8.6, 9.6]], [8.4, [-2.8, 4.6, 11.8]], [11.5, [-1.0, 4.4, 12.0]], [15.5, [2.6, 4.2, 11.6]], [19.0, [5.2, 3.6, 10.6]], [T.toGlobe + 0.4, [6.0, 3.3, 10.2]]]),
        aim: K.path([[T.toLand - 0.4, [0.4, 0.2, -1.2]], [8.4, [0.4, 1.5, -2.6]], [11.5, [1.2, 1.6, -2.8]], [15.5, [3.8, 1.5, -2.2]], [19.0, [7.0, 1.2, -1.6]], [T.toGlobe + 0.4, [8.0, 1.1, -1.4]]]),
        focus: K.track([[0, [0.5, 0.6, -1.5]], [9.0, [0.6, 1.4, -3.6], 'inOut'], [13.0, [2.0, 0.8, -1.0], 'inOut'], [16.0, [5.0, 0.9, -0.6], 'inOut']]),
      };
      // set 3: orbit the stopped globe (azimuth from +z in degrees, elevation in degrees, distance)
      const orbit = K.path([[T.toGlobe - 0.4, [-12, 16, 17.5]], [21.5, [-50, 12, 14.0]], [24.0, [-48, 13, 13.6]], [25.8, [22, 14, 14.0]], [27.4, [18, 13, 14.4]], [29.4, [-38, 15, 14.8]], [30.8, [-34, 13, 14.6]], [32.6, [26, 15, 14.6]], [35.6, [-8, 17, 16.4]], [40.0, [-14, 18, 16.6]], [T.end, [-18, 19, 17.4]]]);
      const orbitPos = (t) => { const [az, el, d] = orbit(t); return [Math.sin(az * DEG) * Math.cos(el * DEG) * d, Math.sin(el * DEG) * d, Math.cos(az * DEG) * Math.cos(el * DEG) * d]; };
      const camAt = (t) => {
        if (t < T.toLand) {
          const p = cam1.pos(t), a = cam1.aim(t), u = t - T.stop;
          if (u > 0) { const sh = 0.16 * Math.exp(-u * 4.5); p[0] += sh * Math.sin(u * 47); p[1] += sh * Math.cos(u * 39); }
          return { p, a, f: K.lerp(R * 0.6, ECU_W.length(), smooth(T.dive, T.toLand, t)), focusPt: t < T.dive ? null : ECU_W.toArray(), ap: K.lerp(0.05, 0.02, smooth(T.dive, T.toLand, t)) };
        }
        if (t < T.toGlobe) return { p: cam2.pos(t), a: cam2.aim(t), focusPt: cam2.focus(t), ap: 0.06 };
        return { p: orbitPos(t), a: [0, -0.32, 0], f: R * 0.75, ap: 0.04 };
      };
      // where each globe flag stands: facing the camera of its shot, near the limb so the paper reads
      const at = (t, az, el) => { const p = new THREE.Vector3(...orbitPos(t)), n = p.clone().normalize(); const side = new THREE.Vector3().crossVectors(Y, n).normalize(); const up = new THREE.Vector3().crossVectors(n, side); return n.multiplyScalar(Math.cos(az * DEG) * Math.cos(el * DEG)).addScaledVector(side, Math.sin(az * DEG) * Math.cos(el * DEG)).addScaledVector(up, Math.sin(el * DEG)); };
      standOn(gFlags[0].f.group, at(22.8, -30, 42), new THREE.Vector3(...orbitPos(22.8)));
      standOn(gFlags[1].f.group, at(26.6, 28, 44), new THREE.Vector3(...orbitPos(26.6)));
      standOn(gFlags[2].f.group, PORTRAIT ? at(36.5, -26, 30) : at(36.5, -50, 8), new THREE.Vector3(...orbitPos(36.5)));
      standOn(gFlags[3].f.group, PORTRAIT ? at(36.5, 30, 32) : at(36.5, 50, 10), new THREE.Vector3(...orbitPos(36.5)));

      return {
        update(t) {
          clock.value = t;
          const onCoast = t >= T.toLand && t < T.toGlobe;
          globe.visible = !onCoast; coastSet.visible = onCoast;
          if (onCoast) { setLight(SUN_L, 15, [0, 0, 0]); scene.fog = fogLand; }
          else { setLight(t < T.toLand ? SUN_G1 : SUN_G3, 4.6, [0, 0, 0]); scene.fog = fogGlobe; }

          // ---- the globe
          if (!onCoast) {
            spin.rotation.y = spinAngle(t); cloudSpin.rotation.y = cloudAngle(t);
            arrowRing.rotation.y = spinAngle(t) - A_STOP;
            const fold = K.seg(t, T.stop + 0.7, T.stop + 1.3, K.ease.inBack);
            arrowRing.visible = t < T.stop + 1.3; arrowRing.scale.set(1 - fold, 1, 1 - fold);
            fSpeed.pop(t, 0.9); fSpeed.group.visible = t > 0.9 && t < T.toLand + 1;
            gFlags.forEach((g, i) => { g.f.pop(t, g.t); if (i < 2) { const o = K.seg(t, T.flagHot - 0.5, T.flagHot - 0.1, K.ease.inBack); g.f.group.scale.setScalar(Math.max(0.001, 1 - o)); g.f.group.visible = g.f.group.visible && o < 1; } });
            sunBall.visible = t > T.toGlobe;
            // climate: the day side bakes, the night side freezes, each spreading from its own pole of the light
            CLIM.uSun.value.copy(SUN3_L);
            CLIM.uHeat.value = t < T.toGlobe ? 0 : K.seg(t, T.heat, T.heat + 5.5, K.ease.inOut);
            CLIM.uFreeze.value = t < T.toGlobe ? 0 : K.seg(t, T.freeze, T.freeze + 5.5, K.ease.inOut);
            gClouds.forEach((m) => { const d = m.userData.n.clone().applyEuler(_e.set(0, cloudAngle(t) - spinAngle(t), 0)).dot(SUN3_L); const k = t < T.toGlobe ? 1 : 1 - smooth(1.02 - 1.2 * CLIM.uHeat.value, 1.12 - 1.2 * CLIM.uHeat.value, d) * 0.95; m.scale.setScalar(m.userData.s * Math.max(0.001, k)); });
            const heatOn = t > T.heat + 0.8 && t > T.toGlobe;
            STEAM.forEach((q, i) => {
              const u = (((t / q.life + q.ph) % 1) + 1) % 1, ok = heatOn && q.n.dot(SUN3_L) > 1.04 - 1.2 * CLIM.uHeat.value;
              const r = R * 1.02 + u * 0.75, sc = ok ? q.s * Math.min(1, u * 10) * (1 - smooth(0.7, 1, u)) : 0;
              K.place(steam, i, [q.n.x * r, q.n.y * r, q.n.z * r], [u * 4 + i, i, 0], sc);
            });
            steam.instanceMatrix.needsUpdate = true;
            // the teaser: loose rocks and droplets lift off and drift away from the surface, turning slowly
            FLOATERS.forEach((q, i) => {
              const u = Math.max(0, t - T.float - q.d), r = R * 1.02 + q.s * 0.3 + q.sp * u * u * 0.35 + 0.02 * Math.sin(t * 2 + i);
              const on = t > T.float + q.d - 0.05;
              K.place(rockA, i, [q.n.x * r, q.n.y * r, q.n.z * r], [q.rot[0] + q.w * u * 0.6, q.rot[1] + u * 0.4, q.rot[2]], on ? q.s * Math.min(1, (t - T.float - q.d + 0.05) * 5) : 0);
            });
            rockA.instanceMatrix.needsUpdate = true;
            FDROPS.forEach((q, i) => { const u = Math.max(0, t - T.float - q.d), r = R * 1.015 + q.sp * u * 0.8; K.place(floatDrops, i, [q.n.x * r, q.n.y * r, q.n.z * r], [0, u + i, 0], u > 0 ? q.s * Math.min(1, u * 4) : 0); });
            floatDrops.instanceMatrix.needsUpdate = true;
          }

          // ---- the coast
          if (onCoast) {
            for (const k of Object.keys(inst)) inst[k].instanceMatrix.needsUpdate = true;
            props.forEach((q) => { const [p, r] = propAt(q, t); K.place(inst[q.kind], q.slot, p, r, q.s); });
            const so = K.spring(t - T.sign, 1.8, 0.5); signHold.scale.set(Math.max(0.001, so), Math.max(0.001, K.seg(t, T.sign, T.sign + 0.25)), 1); const sg = K.seg(t, T.wave - 0.4, T.wave, K.ease.inBack); signHold.scale.x *= Math.max(0.001, 1 - sg); signG.scale.y = Math.max(0.001, 1 - sg); signG.visible = t > T.sign - 0.05 && sg < 1;
            signHold.rotation.z = 0.04 * Math.sin(t * 7) * smooth(T.air, T.air + 1, t);
            STEP_FLAGS.forEach(({ f, t0 }) => f.pop(t, t0));
            const gust = smooth(T.air - 0.3, T.air + 1.2, t);
            coastClouds.forEach((m, i) => { const [x, y, z] = m.userData.home, dx = 0.08 * t + (t > T.air ? 7.5 * (t - T.air) * gust : 0); m.position.set(wrap(x + dx, -24, 26), y + 0.05 * Math.sin(t + i), z); });
            for (let i = 0; i < NW; i++) {
              const sp = 11 + 6 * K.hash(i, 1), x = wrap(-20 + 40 * K.hash(i, 2) + sp * (t - T.air), -18, 22), y = 0.4 + 3.4 * K.hash(i, 3), z = -7 + 11 * K.hash(i, 4);
              K.place(streaks, i, [x, y, z], [0, 0, 0], gust > 0 ? [0.5 + 0.6 * K.hash(i, 5), 0.012, 0.012].map((v) => v * gust) : 0);
            }
            streaks.instanceMatrix.needsUpdate = true;
            for (let i = 0; i < NL; i++) {
              const sp = 5 + 4 * K.hash(i, 6), u = t - T.air - K.hash(i, 7) * 2, x = wrap(-6 + 14 * K.hash(i, 8) + sp * u, -14, 18), y = 0.5 + 2 * K.hash(i, 9) + 0.4 * Math.sin(u * 3 + i), z = -4 + 7 * K.hash(i, 10);
              K.place(leaves, i, [x, y, z], [u * 7 + i, u * 5, u * 9], u > 0 ? 1 : 0);
            }
            leaves.instanceMatrix.needsUpdate = true;
          }

          // ---- the wipes: a cloud across the lens on the way down, a wall of water on the way back out
          const w1 = K.seg(t, T.toLand - 0.7, T.toLand + 0.75, K.ease.inOut);
          wipeCloud.visible = w1 > 0 && w1 < 1; wipeCloud.position.set(K.lerp(-4.2, 4.2, w1), K.lerp(-0.3, 0.2, w1), -2.3); wipeCloud.rotation.set(0.2, 0.3 + w1, 0);
          const w2 = K.seg(t, T.toGlobe - 0.75, T.toGlobe + 0.75, K.ease.inOut);
          wipeWater.visible = w2 > 0 && w2 < 1; wipeWater.position.set(0, K.lerp(-4.8, 4.2, w2), -2.0); wipeWater.rotation.set(-0.15, 0, 0.12 * Math.sin(w2 * 3));

          // ---- camera
          const c = camAt(t);
          if (PORTRAIT) {                                        // pull back along the line of sight so each set still fits across
            const onC = t >= T.toLand && t < T.toGlobe, dv = t < T.toLand ? smooth(T.dive, T.toLand, t) : 0;
            const k = onC ? 1.3 : t < T.toLand ? K.lerp(0.9, 1.0, dv) : 1.04;
            c.p = c.p.map((v, i) => c.a[i] + (v - c.a[i]) * k);
            // the subject sits above the caption: the globe in the upper half, the coast lifted so the town clears the text
            const dy = onC ? -0.55 : t < T.toLand ? K.lerp(-1.05, 0, dv) : -1.0;
            c.a = [c.a[0], c.a[1] + dy, c.a[2]]; c.p = [c.p[0], c.p[1] + dy, c.p[2]];
          }
          K.look(camera, c.p, c.a);
          if (c.focusPt) K.focus(camera, c.focusPt, c.ap); else K.focus(camera, Math.hypot(...c.p) - (c.f || R * 0.7), c.ap);
          skyDome.position.copy(camera.position);
        },

        // captions: a paper strip at the bottom of the frame, large enough for a phone
        overlay(ctx, t, W, H) {
          for (const [a, b, text] of CAPS) {
            if (t < a || t > b) continue;
            const k = K.seg(t, a, a + 0.35, K.ease.out) * (1 - K.seg(t, b - 0.3, b, K.ease.in));
            ctx.font = '500 62px "Oswald"'; ctx.letterSpacing = '1px';
            const words = text.split(' '), lines = []; let cur = '';
            for (const w of words) { const s = cur ? cur + ' ' + w : w; if (ctx.measureText(s).width > (PORTRAIT ? 860 : 1480) && cur) { lines.push(cur); cur = w; } else cur = s; }
            lines.push(cur);
            const lh = 80, wMax = Math.max(...lines.map((l) => ctx.measureText(l).width)), bw = wMax + 76, bh = lines.length * lh + 34, x = W / 2 - bw / 2, y = (PORTRAIT ? H * 0.70 - bh / 2 : H - 64 - bh) + (1 - k) * 18;
            ctx.globalAlpha = k;
            ctx.fillStyle = 'rgba(34, 48, 60, 0.18)'; ctx.beginPath(); ctx.roundRect(x + 6, y + 8, bw, bh, 10); ctx.fill();
            ctx.fillStyle = PAL.paper; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, 10); ctx.fill();
            ctx.fillStyle = PAL.accent; ctx.fillRect(x, y + 14, 8, bh - 28);
            ctx.fillStyle = PAL.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            lines.forEach((l, i) => ctx.fillText(l, W / 2 + 4, y + 17 + lh * (i + 0.5)));
            ctx.globalAlpha = 1;
          }
        },
      };
    },

    sound(k) {
      const K = globalThis.K, r = K.rng(4);
      // a low, uneasy pad that drops out at the stop, then comes back; air and sea beds under the coast
      k.music('pad', 0, T.stop, { bpm: 60, gain: 0.85, chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4']] });
      k.music('pad', T.stop + 1.4, T.toGlobe, { bpm: 60, gain: 0.7, chords: [['D3', 'F3', 'A3', 'C4'], ['Bb2', 'D3', 'F3', 'A3']] });
      k.music('pad', T.toGlobe + 0.4, T.end, { bpm: 54, gain: 0.8, chords: [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['E3', 'G#3', 'B3', 'D4']] });
      k.bed('room', 0, T.end, { gain: 0.6 }); k.bed('hiss', 0, T.end, { gain: 0.5 });
      // the planet turning: a slow rotary hum that dies at the stop
      k.noise(0, { dur: T.stop + 0.05, color: 'brown', filter: 'bandpass', f: 180, q: 1.4, gain: 0.12, a: 0.6, hold: T.stop - 0.7, bus: 'amb' });
      k.play('pop', 0.9, { gain: 0.8, f: 600, pan: -0.3 }); k.play('swish', 1.02, { gain: 0.45 }); k.play('tock', 1.2, { gain: 0.4, f: 700 });
      // the stop: a heavy stamp, a long rumble, a short silence
      k.play('impact', T.stop, { gain: 1.0, f: 90 }); k.play('stamp', T.stop + 0.02, { gain: 0.6 });
      k.noise(T.stop, { dur: 1.8, color: 'brown', filter: 'lowpass', f: [[0, 400], [1.8, 80]], gain: 0.35, a: 0.01 });
      k.play('paper', T.stop + 0.7, { dur: 0.5, gain: 0.6 });                         // the arrow folds away
      // the dive and the cloud across the lens
      k.play('whoosh', T.dive, { gain: 0.5, dur: 1.2, top: 1800 }); k.play('whoosh', T.toLand - 0.4, { gain: 0.55, dur: 0.9, top: 2600, pan: -0.2 });
      // the coast: surf, gulls of air, then the sign unfolds
      k.noise(T.toLand, { dur: T.wave - T.toLand + 0.4, color: 'pink', filter: 'lowpass', f: 900, gain: 0.08, a: 0.5, hold: 1.5, bus: 'amb', pan: -0.5 });
      k.play('paper', T.sign, { dur: 0.45, gain: 0.8 }); k.play('tock', T.sign + 0.25, { gain: 0.5, f: 640 }); k.play('paper', T.wave - 0.4, { dur: 0.35, gain: 0.6 });
      // the sea keeps going: a deep rising roar that rolls left to right and stays under the rest of the coast
      k.noise(T.wave, { dur: T.toGlobe - T.wave, color: 'brown', filter: 'lowpass', f: [[0, 160], [2, 700], [T.toGlobe - T.wave, 500]], gain: 0.5, a: 1.6, hold: T.toGlobe - T.wave - 2.4, pan: -0.2 });
      k.noise(T.wave + 1, { dur: T.toGlobe - T.wave - 1, color: 'pink', filter: 'bandpass', f: 1400, q: 0.5, gain: 0.12, a: 1.5, hold: T.toGlobe - T.wave - 3, pan: 0.2 });
      // the air keeps going: a howl that opens up
      k.noise(T.air - 0.2, { dur: T.toGlobe - T.air + 0.2, color: 'pink', filter: 'bandpass', f: [[0, 400], [1.2, 2400], [T.toGlobe - T.air, 1600]], q: 2.2, gain: 0.2, a: 0.9, hold: T.toGlobe - T.air - 2, pan: 0.3 });
      k.play('whoosh', T.air, { gain: 0.6, dur: 0.9, top: 3200, pan: 0.4 });
      // the flags on the ridge
      [T.f1, T.f2, T.f3].forEach((t, i) => { k.play('pop', t, { gain: 0.9, f: 560 + i * 60, pan: [-0.35, 0.05, 0.4][i] }); k.play('swish', t + 0.12, { gain: 0.5, dur: 0.2 }); k.play('tock', t + 0.3, { gain: 0.45, f: 700 }); });
      // the town is hit: wood and tile cracking, things knocking together as they are carried off
      k.withMinor(() => {
        for (let t = T.objs; t < 17.5; t += 0.12 + r() * 0.22) { const pick = r(); if (pick < 0.4) k.play('tock', t, { f: 300 + r() * 500, gain: 0.35, pan: -0.4 + (t - T.objs) * 0.15 }); else if (pick < 0.7) k.play('thud', t, { f: 90 + r() * 80, gain: 0.3, pan: (t - T.objs) * 0.12 - 0.3 }); else k.noise(t, { dur: 0.06, filter: 'bandpass', f: 2500 + r() * 2000, q: 3, gain: 0.12, pan: r() - 0.5 }); }
      });
      k.play('impact', T.objs, { gain: 0.8, f: 80, pan: -0.2 });
      // the wall of water across the lens
      k.play('whoosh', T.toGlobe - 0.6, { gain: 0.7, dur: 1.2, top: 1400 }); k.noise(T.toGlobe - 0.4, { dur: 1.2, color: 'pink', filter: 'lowpass', f: [[0, 3000], [1.2, 300]], gain: 0.3, a: 0.1, verb: 0.3 });
      // the stopped planet: the flags, a slow warm rise for the heat, glassy crackles for the ice
      k.play('paper', T.flagHot - 0.5, { dur: 0.4, gain: 0.5 });
      [[T.flagDay, -0.3], [T.flagNight, 0.3], [T.flagHot, -0.3], [T.flagCold, 0.3]].forEach(([t, pan], i) => { k.play('pop', t, { gain: 0.8, f: 520 + i * 50, pan }); k.play('swish', t + 0.12, { gain: 0.45, dur: 0.2, pan }); k.play('tock', t + 0.3, { gain: 0.4, f: 680, pan }); });
      k.tone(T.heat, { f: [[0, 90], [5.5, 140]], type: 'triangle', dur: 6.5, gain: 0.08, a: 2.5, hold: 3, filter: 'lowpass', f2: 600, pan: -0.4 });
      k.noise(T.heat + 0.5, { dur: 6, color: 'pink', filter: 'highpass', f: 3500, gain: 0.05, a: 2, hold: 2.5, pan: -0.5 });
      k.withMinor(() => { for (let t = T.freeze; t < T.freeze + 5.8; t += 0.09 + r() * 0.16) k.tone(t, { f: 2400 + r() * 2600, dur: 0.12, gain: 0.03 + 0.02 * r(), a: 0.002, verb: 0.4, pan: 0.2 + r() * 0.6 }); });
      k.play('sparkle', T.freeze + 0.2, { gain: 0.6 });
      // the teaser: things begin to float
      k.play('riser', T.float - 0.4, { gain: 0.6, dur: 3.5 }); k.play('sparkle', T.float + 0.6, { gain: 0.7 }); k.play('sparkle', T.float + 2.2, { gain: 0.5 });
      k.play('ding', 46.2, { gain: 0.55, f: 'A5' }); k.play('ding', 46.32, { gain: 0.4, f: 'E6' });
    },
  });
}
