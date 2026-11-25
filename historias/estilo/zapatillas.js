{
  // ---------------------------------------------------------------- contenido
  const VO = /*@@VO_ZAP@@*/;
  const S = VO.lines.map((l) => l.speech[0]);
  const D = VO.duration;
  // el mapa: Pacífico norte de 170°E a 110°W (lon en grados este) y de 25°N a 65°N
  const MAP = { lon0: 170, lon1: 250, lat0: 25, lat1: 65, w: 6.4, d: 4.6 };
  const STORM_AT = [199, 48];           // ~161°W 48°N, al sur de la península de Alaska
  const COAST_AT = [235.6, 47.4];       // costa de Washington
  const W = (lon) => (lon < 0 ? lon + 360 : lon);
  const LAND = [
    // Norteamérica (Alaska, Canadá, EE. UU.), cerrada por fuera del mapa
    [[-168, 66], [-165, 64.5], [-161, 63.5], [-165, 62.3], [-164.5, 60.5], [-162, 59.8], [-158, 58.6], [-157, 57.5], [-158.5, 56.2], [-162, 55], [-164.8, 54.4], [-162, 55.6], [-159, 55.8], [-156, 56.8], [-153.5, 57.8], [-152, 59.8], [-150.5, 61], [-148, 60], [-145, 60.3], [-141, 59.8], [-138, 59], [-136, 58.2], [-134.5, 57], [-133, 55.3], [-131, 54.3], [-130, 53.5], [-128.5, 51], [-127, 50.5], [-125, 48.6], [-124.7, 48.4], [-124.1, 46.5], [-124, 44], [-124.5, 42.5], [-124.2, 40.5], [-123.8, 39], [-122.5, 37.5], [-121.5, 36], [-120.5, 34.5], [-118.5, 34], [-117.1, 32.5], [-116, 30], [-114.5, 28], [-112.5, 25], [-105, 24], [-105, 67]],
    // Chukotka (Rusia), arriba a la izquierda
    [[170, 67], [170, 62.5], [174, 61.8], [178, 62.5], [180, 64.5], [-175, 65.5], [-171, 66.3], [-171, 67]],
    // isla de Vancouver
    [[-128.3, 50.8], [-125.5, 50.4], [-123.4, 48.4], [-124.8, 48.6], [-127.8, 50.1]],
  ];
  const ALEUTIANS = [[-178, 51.8], [-175.5, 52.0], [-172.5, 52.3], [-169.5, 52.8], [-167, 53.6], [-165.5, 54.1]];

  registerStyle({
    id: 'toy-zapatillas', name: 'Juguete 3D', topic: 'En 1990 cayeron al mar unas 60.000 zapatillas Nike',
    duration: D,
    fonts: ['900 90px "Montserrat"', '800 40px "Montserrat"'],
    render: { samples: 48, shutter: 0.45, tone: 'agx', exposure: 1.18, saturation: 1.12, contrast: 1.04, bloom: 0.25, bloomThreshold: 1.5, vignette: 0.14, grain: 0.012, fov: 40, background: '#cfe7ff', far: 600 },

    build(St) {
      const { THREE, K, scene, camera } = St;
      const T = TOY, C = T.COL, tr = T.tr;
      const caps = T.captions(VO);
      const wordT = (re, from = 0) => { const w = caps.words.find((x) => x.t0 >= from && re.test(x.w)); return w ? w.t0 : from; };
      const sky = T.sky(St), water = T.water(St), L = T.lights(St);
      scene.fog = new THREE.Fog('#cfe7ff', 40, 180);
      const SUNNY = { top: '#2f86e0', hor: '#cfe7ff', sunK: 1 }, STORM = { top: '#3e4a5a', hor: '#8e9aa6', sunK: 0.0 };
      const setSky = (o) => { sky.material.uniforms.top.value.set(o.top); sky.material.uniforms.hor.value.set(o.hor); sky.material.uniforms.sunK.value = o.sunK; scene.fog.color.set(o.hor); };
      const mixSky = (a, b, k) => ({ top: new THREE.Color(a.top).lerp(new THREE.Color(b.top), k).getStyle(), hor: new THREE.Color(a.hor).lerp(new THREE.Color(b.hor), k).getStyle(), sunK: K.lerp(a.sunK, b.sunK, k) });
      const bob = (t, seed, a = 0.035) => a * Math.sin(t * 1.7 + seed * 2.1) + a * 0.5 * Math.sin(t * 2.9 + seed);
      const floatRot = (t, seed, yaw) => [0.1 * Math.sin(t * 1.3 + seed), yaw, 0.1 * Math.cos(t * 1.1 + seed * 1.7)];
      const splash = T.splashes(St, scene);

      // ------------------------------------------------------------ la zapatilla (genérica, sin logotipos)
      const sneakerGeo = (upper, accent, sole = C.white) => {
        const s = K.roundedBox(1.0, 0.13, 0.4, 0.06, 4), sp = s.attributes.position;
        for (let i = 0; i < sp.count; i++) { const x = sp.getX(i); sp.setY(i, sp.getY(i) + 0.07 * K.smooth(0.25, 0.5, x)); }
        s.translate(0, 0.065, 0); s.computeVertexNormals();
        const u = new THREE.SphereGeometry(0.5, 40, 24), up = u.attributes.position;
        for (let i = 0; i < up.count; i++) { let x = up.getX(i), y = up.getY(i), z = up.getZ(i); y = Math.max(y, -0.05); const toe = K.smooth(-0.2, 0.45, x); y *= 0.5 * (1 - 0.62 * toe); if (y > 0.05) y += 0.09 * K.smooth(0.05, -0.4, x) * (y / 0.25); z *= 0.36 * (1 - 0.18 * toe); up.setXYZ(i, x * 0.98, y + 0.14, z); }
        u.computeVertexNormals();
        const collar = tr(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 28), -0.24, 0.45, 0, 0, 0, 0.32, [1.3, 1, 0.8]);
        const tongue = tr(K.roundedBox(0.18, 0.05, 0.15, 0.025, 3), -0.04, 0.37, 0, 0, 0, -0.4);
        const parts = [[s, sole], [u, upper], [collar, C.black], [tongue, upper]];
        for (const side of [-1, 1]) {
          const pts = []; for (let k = 0; k <= 8; k++) { const a = k / 8; pts.push([-0.38 + 0.62 * a, 0.13 + 0.1 * a + 0.03 * Math.sin(a * Math.PI), side * (0.176 - 0.035 * a * a)]); }
          parts.push([K.tube(pts, 0.018, { segments: 24, radial: 8 }), accent]);
        }
        for (let k = 0; k < 4; k++) parts.push([tr(K.roundedBox(0.03, 0.025, 0.17, 0.01, 2), 0.02 + k * 0.075, 0.35 - k * 0.035, 0, 0, 0, -0.45), C.white]);
        parts.push([tr(new THREE.SphereGeometry(0.05, 12, 10), -0.48, 0.22, 0, 0, 0, 0, [0.6, 1.2, 1.4]), accent]);   // talón
        return T.merge(parts);
      };
      const WAYS = [[C.white, C.red], [C.blue, C.white], [C.black, C.yellow], ['#c9ced6', C.orange], [C.white, C.blue], [C.red, C.white], [C.teal, C.white], [C.white, C.green]];
      const shoeMat = T.plastic('#fff', { vc: true, rough: 0.35 });
      const SHOE_GEO = WAYS.map(([a, b]) => sneakerGeo(a, b));
      const shoes = SHOE_GEO.map((g) => { const m = new THREE.InstancedMesh(g, shoeMat, 400); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; });
      let usedS = WAYS.map(() => 0);
      const putShoe = (seed, p, r, s = 1) => { const k = Math.floor(K.hash(seed, 5) * WAYS.length), i = usedS[k]++; if (i < 400) K.place(shoes[k], i, p, r, s); };
      const flushShoes = () => shoes.forEach((m, k) => { m.count = usedS[k]; m.instanceMatrix.needsUpdate = true; });

      // ============================================================ A: llueven zapatillas sobre el mar
      const RAINS = Array.from({ length: 110 }, (_, i) => { const r = K.rng(100 + i); return { x: r.range(-3.2, 3.2), z: r.range(-9, 1), land: r.range(0, 4.2), h: r.range(5, 9), yaw: r.range(0, 6.3), spin: [r.range(-5, 5), r.range(-5, 5), r.range(-5, 5)], seed: 100 + i }; });
      RAINS.push({ x: 0.1, z: 2.2, land: 0.5, h: 4, yaw: 0.2, spin: [3, 4, -3], seed: 3, hero: true });
      RAINS.forEach((q) => splash.add([q.x, 0, q.z], q.land, q.hero ? 60 : 14, q.hero ? 1.1 : 0.6, q.hero ? 0.05 : 0.035));
      const sceneA = (t) => {
        setSky(SUNNY); L.fit([0.5, 0.75, 0.45], 7, [0, 0, -2]); scene.environmentIntensity = 0.9; water.visible = true;
        for (const q of RAINS) {
          const u = t - q.land, ft = Math.sqrt(q.h / 4.9), s = q.hero ? 1.15 : 0.9; if (u < -ft) continue;
          if (u < 0) putShoe(q.seed, [q.x, 4.9 * u * u, q.z], [q.spin[0] * u, q.yaw + q.spin[1] * u, q.spin[2] * u], s);
          else putShoe(q.seed, [q.x + 0.05 * u, 0.0 + bob(t, q.seed) - 0.1 * Math.exp(-u * 3) * Math.sin(u * 9), q.z], floatRot(t, q.seed, q.yaw), s);
        }
        const p = K.seg(t, 0, S[1], K.ease.inOut);
        return { p: [0.2 + 0.3 * p, 1.35 - 0.15 * p, 6.0 - 0.8 * p], a: [0.1, 0.55, -1.0], fov: 46, focus: [0.1, 0.25, 2.2], ap: 0.05 };
      };

      // ============================================================ B: la tormenta y los contenedores (S[1] → S[3])
      const shipSet = new THREE.Group(); scene.add(shipSet);
      const ship = T.ship({ seed: 21, hull: '#7a1f2b', funnel: C.yellow }); shipSet.add(ship);
      const shipPose = (t) => ({ pos: [-0.4 + 0.1 * (t - S[1]), 0.08 * Math.sin(t * 1.9), 0], rot: [0.16 * Math.sin(t * 1.3) + 0.06 * Math.sin(t * 2.7), 0, 0.07 * Math.sin(t * 1.05)] });
      const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
      const shipMatrix = (t) => { const p = shipPose(t); return _m4.compose(_v.set(...p.pos), _q.setFromEuler(_e.set(...p.rot)), _s).clone(); };
      const tFall = S[2] - 0.1;
      const FALL = ship.userData.cont.filter((m) => m.userData.home[1] > 1.4).slice(0, 10).map((src, i) => {
        const m = src.clone(); m.visible = false; scene.add(m); const r = K.rng(400 + i);
        const tr0 = tFall + i * 0.2 + r.range(0, 0.1), v = [r.range(-0.4, 0.4), r.range(0.4, 1.2), r.range(1.4, 2.6)], spin = [r.range(1, 3), r.range(-1.5, 1.5), r.range(-1, 1)];
        const w0 = new THREE.Vector3(...src.userData.home).applyMatrix4(shipMatrix(tr0)).toArray(), a = -4.9, b = v[1], c = w0[1] - 0.12, tEnter = tr0 + (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
        const entry = [w0[0] + v[0] * (tEnter - tr0), 0, w0[2] + v[2] * (tEnter - tr0)]; splash.add(entry, tEnter, 45, 1.1, 0.06);
        return { src, m, tr0, v, spin, w0, tEnter, entry, seed: i, opens: i < 5 };
      });
      // lluvia y rayos
      const rainM = new THREE.MeshBasicMaterial({ color: '#dfe9f3', transparent: true, opacity: 0.55, depthWrite: false });
      const RAIN = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.008, 0.45, 2, 4), rainM, 700); RAIN.frustumCulled = false; RAIN.castShadow = false; scene.add(RAIN);
      const FLASH = [S[1] + 0.4, S[1] + 2.6, S[2] + 1.6, S[3] + 0.8];
      const flash = (t) => FLASH.reduce((m, f) => Math.max(m, t > f ? Math.exp(-(t - f) * 9) * (0.6 + 0.4 * Math.sin((t - f) * 60) ** 2) : 0), 0);
      const bolt = (() => { const r = K.rng(77), pts = [[0, 14, -22]]; for (let k = 1; k <= 9; k++) pts.push([pts[k - 1][0] + r.range(-1.2, 1.2), 14 - k * 1.6, -22]); return T.mesh(K.tube(pts, 0.09, { segments: 60, radial: 6 }), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), { cast: false }); })();
      bolt.material.color.setScalar(4); scene.add(bolt);
      const rainUpdate = (t, k, center) => {
        for (let i = 0; i < 700; i++) { const r = K.rng(900 + i), x = center[0] + r.range(-7, 7), z = center[2] + r.range(-8, 4), ph = ((t * 1.6 + r()) % 1), y = 7 - ph * 7.5; K.place(RAIN, i, [x - y * 0.25, y, z], [0, 0, 0.25], k > 0 ? 1 : 0); }
        RAIN.count = 700; RAIN.instanceMatrix.needsUpdate = true;
      };
      const sceneStorm = (t) => {
        const st = K.seg(t, S[1] - 0.2, S[1] + 0.8), fl = flash(t);
        const sk = mixSky(SUNNY, STORM, st); if (fl > 0.05) { sk.top = new THREE.Color(sk.top).lerp(new THREE.Color('#dfe8ff'), fl * 0.8).getStyle(); sk.hor = new THREE.Color(sk.hor).lerp(new THREE.Color('#ffffff'), fl * 0.7).getStyle(); }
        setSky(sk); L.fit([0.3, 0.85, 0.4], 8, [0, 0.5, 0], K.lerp(2.6, 0.7, st) + 4 * fl); scene.environmentIntensity = K.lerp(0.9, 0.45, st) + 0.8 * fl; water.visible = true;
        bolt.visible = fl > 0.25; bolt.position.x = 6 * Math.sin(FLASH.findIndex((f) => t > f) * 2.3);
        const p = shipPose(t); ship.position.set(...p.pos); ship.rotation.set(...p.rot);
        const gone = new Set();
        for (const f of FALL) {
          const u = t - f.tr0; if (u < 0) { f.m.visible = false; continue; }
          gone.add(f.src); f.m.visible = true; const ue = Math.min(u, f.tEnter - f.tr0);
          if (u < f.tEnter - f.tr0) { f.m.position.set(f.w0[0] + f.v[0] * ue, f.w0[1] + f.v[1] * ue - 4.9 * ue * ue, f.w0[2] + f.v[2] * ue); f.m.rotation.set(f.spin[0] * u, f.spin[1] * u, f.spin[2] * u); }
          else { const w = u - (f.tEnter - f.tr0); f.m.position.set(f.entry[0] + 0.1 * w, 0.1 + bob(t, f.seed, 0.06) - 0.3 * Math.exp(-w * 2.5) * Math.sin(w * 6), f.entry[2] + 0.3 * (1 - Math.exp(-w))); f.m.rotation.set(0.12 * Math.sin(t + f.seed), f.spin[1] * (f.tEnter - f.tr0), 0.1 * Math.cos(t * 1.3 + f.seed)); }
        }
        ship.userData.cont.forEach((m) => { m.visible = !gone.has(m); });
        rainUpdate(t, st, [0, 0, 0]);
        const cam = K.path([[S[1], [8.4, 2.4, 6.4]], [S[2], [8.0, 2.8, 7.8]], [S[3], [6.4, 2.4, 8.2]]])(t), aim = K.path([[S[1], [-0.4, 1.1, 0]], [S[2], [-0.2, 1.1, 0.4]], [S[3], [0.4, 0.5, 1.6]]])(t);
        return { p: cam, a: aim, fov: 48, focus: [0, 1, 0.5], ap: 0.035 };
      };

      // ============================================================ C: cinco contenedores se abren y salen miles de zapatillas (S[3] → S[4])
      const openSet = new THREE.Group(); scene.add(openSet);
      const OPEN = FALL.filter((f) => f.opens).map((f, i) => {
        const g = new THREE.Group(), body = f.m.clone(); body.visible = true; body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); g.add(body);
        const lid = T.mesh(K.roundedBox(0.74, 0.04, 0.4, 0.015, 2), T.plastic(f.src.userData.color, { rough: 0.4 })); g.add(lid); openSet.add(g);
        const at = [-2.4 + i * 1.2, 0, -0.6 + (i % 2) * 1.0], tOpen = wordT(/abrieron/i, S[3]) + i * 0.18;
        splash.add([at[0], 0.2, at[2]], tOpen, 25, 1, 0.04);
        return { g, body, lid, at, tOpen, seed: i };
      });
      const SPILL = Array.from({ length: 420 }, (_, i) => { const r = K.rng(1300 + i), o = i % OPEN.length, a = r.range(0, Math.PI * 2); return { o, tb: OPEN[o].tOpen + 0.05 + Math.floor(i / OPEN.length) * 0.02, dir: [Math.cos(a), Math.sin(a)], v0: [r.range(0.8, 2.6), r.range(1.4, 3)], far: r.range(1.2, 5.5), yaw: r.range(0, 6.3), spin: [r.range(-7, 7), r.range(-7, 7), r.range(-7, 7)], seed: 1300 + i }; });
      const sceneOpen = (t) => {
        const st = 1 - K.seg(t, S[3] + 1.5, S[4]);
        setSky(mixSky(SUNNY, STORM, st * 0.8)); L.fit([0.4, 0.8, 0.4], 7, [0, 0, 0], K.lerp(2.6, 1.0, st)); scene.environmentIntensity = K.lerp(0.9, 0.5, st); water.visible = true;
        rainUpdate(t, st > 0.3 ? 1 : 0, [0, 0, 0]);
        for (const o of OPEN) {
          o.g.position.set(o.at[0], 0.12 + bob(t, o.seed, 0.05), o.at[2]); o.g.rotation.set(0.08 * Math.sin(t + o.seed), 0.4 + o.seed * 0.7, 0.06 * Math.cos(t * 1.2 + o.seed));
          const u = t - o.tOpen; if (u < 0) { o.lid.position.set(0, 0.19, 0); o.lid.rotation.set(0, 0, 0); } else { o.lid.position.set(0.3 * u, 0.19 + 2.2 * u - 4.9 * u * u, 0.2 * u); o.lid.rotation.set(2 * u, 0, 1.5 * u); if (o.lid.position.y < 0.02) o.lid.position.y = 0.02 + bob(t, o.seed + 9, 0.03); }
        }
        for (const q of SPILL) {
          const o = OPEN[q.o], u = t - q.tb; if (u < 0) continue; const base = [o.at[0], 0.3, o.at[2]], tl = (q.v0[1] + Math.sqrt(q.v0[1] ** 2 + 2 * 4.9 * 0.3)) / 4.9;
          if (u < tl) putShoe(q.seed, [base[0] + q.dir[0] * q.v0[0] * u, 0.3 + q.v0[1] * u - 4.9 * u * u, base[2] + q.dir[1] * q.v0[0] * u], [q.spin[0] * u, q.yaw + q.spin[1] * u, q.spin[2] * u], 0.42);
          else { const w = u - tl, d0 = q.v0[0] * tl, d = d0 + (q.far - d0 * 0.4) * (1 - Math.exp(-w / 1.4)); putShoe(q.seed, [base[0] + q.dir[0] * d, -0.03 + bob(t, q.seed, 0.02), base[2] + q.dir[1] * d], floatRot(t, q.seed, q.yaw), 0.42); }
        }
        const k = K.seg(t, S[3], S[4], K.ease.inOut);
        return { p: [K.lerp(1.5, 0.5, k), K.lerp(3.2, 5.2, k), K.lerp(7.2, 8.4, k)], a: [-0.3, 0.2, 0.2], fov: 48, focus: [0, 0.2, 0], ap: 0.04 };
      };

      // ============================================================ D y G: el mapa del Pacífico sobre una mesa
      const mapSet = new THREE.Group(); scene.add(mapSet);
      const table = T.mesh(tr(new THREE.PlaneGeometry(60, 60), 0, 0.01, 0, -Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#b27a4b', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 }), { cast: false }); mapSet.add(table);
      const toUV = (lon, lat) => [(W(lon) - MAP.lon0) / (MAP.lon1 - MAP.lon0), (MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0)];
      const mapTex = K.canvasTex(2048, 1472, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3b9be0'); g.addColorStop(1, '#1f6fbf'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 3; for (let y = 60; y < h; y += 70) { ctx.beginPath(); for (let x = 0; x <= w; x += 20) ctx.lineTo(x, y + 8 * Math.sin(x / 60 + y)); ctx.stroke(); }
        const P = (lon, lat) => { const [u, v] = toUV(lon, lat); return [u * w, v * h]; };
        for (const poly of LAND) { ctx.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fillStyle = '#bfe08a'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
        for (const [lo, la] of ALEUTIANS) { const [x, y] = P(lo, la); ctx.beginPath(); ctx.ellipse(x, y, 16, 9, -0.3, 0, Math.PI * 2); ctx.fillStyle = '#bfe08a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); }
        const label = (txt, lon, lat, size, col = '#1d3b24') => { const [x, y] = P(lon, lat); ctx.font = `900 ${size}px "Montserrat", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(txt, x, y); };
        label('ALASKA', -152, 63.5, 64); label('CANADÁ', -118, 56, 64); label('EE. UU.', -114.5, 41, 64); label('RUSIA', 176, 64.6, 44);
        label('OCÉANO PACÍFICO', -160, 37, 72, 'rgba(255,255,255,0.85)');
        label('Washington', -116.6, 47.4, 44);
      });
      const board = T.mesh(tr(K.roundedBox(MAP.w + 0.2, 0.12, MAP.d + 0.2, 0.05, 3), 0, 0.07, 0), T.plastic('#f2efe8', { rough: 0.5 })); mapSet.add(board);
      const mapTop = T.mesh(tr(new THREE.PlaneGeometry(MAP.w, MAP.d), 0, 0.135, 0, -Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: mapTex, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15 }), { cast: false }); mapSet.add(mapTop);
      const onMap = (lon, lat, y = 0.14) => { const [u, v] = toUV(lon, lat); return [(u - 0.5) * MAP.w, y, (v - 0.5) * MAP.d]; };
      const pin = (col) => { const g = new THREE.Group(); g.add(T.mesh(tr(new THREE.ConeGeometry(0.07, 0.32, 18), 0, 0.16, 0, Math.PI), T.plastic(col))); g.add(T.mesh(tr(new THREE.SphereGeometry(0.12, 20, 16), 0, 0.38, 0), T.plastic(col))); return g; };
      const pinStorm = pin(C.red), pinCoast = pin(C.green); pinStorm.position.set(...onMap(...STORM_AT)); pinCoast.position.set(...onMap(...COAST_AT)); mapSet.add(pinStorm, pinCoast);
      const ROUTE = new THREE.CatmullRomCurve3([[199, 48], [208, 49.6], [218, 50.2], [227, 49.2], [232.5, 48.1], [235.4, 47.5]].map(([lo, la]) => new THREE.Vector3(...onMap(lo, la, 0.17))), false, 'centripetal');
      const DOTS = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 10), T.plastic(C.white), 60); DOTS.frustumCulled = false; mapSet.add(DOTS);
      const miniShoe = new THREE.Mesh(SHOE_GEO[0], shoeMat); miniShoe.castShadow = true; mapSet.add(miniShoe);
      // la corriente: un circuito en el sentido de las agujas del reloj, con flechas que lo recorren
      const GYRE = new THREE.CatmullRomCurve3([[172, 44], [190, 46.5], [210, 47.5], [228, 46], [236, 40], [238, 33], [230, 27.5], [210, 26.5], [188, 28.5], [175, 34], [172, 40]].map(([lo, la]) => new THREE.Vector3(...onMap(lo, la, 0.16))), true, 'centripetal');
      const arrowG = new THREE.ConeGeometry(0.07, 0.2, 3); arrowG.rotateZ(-Math.PI / 2);
      const ARROWS = new THREE.InstancedMesh(arrowG, T.plastic(C.white, { emissive: '#ffffff', emissiveIntensity: 0.25 }), 40); ARROWS.frustumCulled = false; mapSet.add(ARROWS);
      const lupa = (() => { const g = new THREE.Group(); g.add(T.mesh(tr(new THREE.TorusGeometry(0.42, 0.06, 18, 48), 0, 0, 0, Math.PI / 2), T.plastic(C.black))); g.add(T.mesh(tr(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 40), 0, 0, 0), new THREE.MeshPhysicalMaterial({ color: '#dff3ff', roughness: 0.02, transmission: 0.9, thickness: 0.1, transparent: true, opacity: 0.35 }), { cast: false })); g.add(T.mesh(tr(new THREE.CylinderGeometry(0.06, 0.07, 0.7, 16), 0.72, 0, 0, 0, 0, Math.PI / 2), T.plastic(C.orange))); return g; })();
      mapSet.add(lupa);
      const ON_MAP_SHOES = Array.from({ length: 26 }, (_, i) => { const r = K.rng(4000 + i); return { u: r(), off: r.range(-0.12, 0.12), yaw: r.range(0, 6.3), seed: 4000 + i }; });
      const sceneMap = (t, mode) => {
        setSky(SUNNY); L.fit([0.35, 0.85, 0.4], 5, [0, 0, 0], 2.4); scene.environmentIntensity = 0.9; water.visible = false;
        const _p = new THREE.Vector3(), _d = new THREE.Vector3();
        if (mode === 'route') {
          const u = K.seg(t, S[4] + 0.4, S[5] - 0.4, K.ease.inOut);
          for (let i = 0; i < 60; i++) { const a = i / 59; ROUTE.getPointAt(a, _p); K.place(DOTS, i, _p.toArray(), null, a <= u ? 1 : 0); }
          DOTS.count = 60; DOTS.instanceMatrix.needsUpdate = true;
          ROUTE.getPointAt(Math.min(u, 0.999), _p); ROUTE.getTangentAt(Math.min(u, 0.999), _d);
          miniShoe.visible = true; miniShoe.position.set(_p.x, 0.16 + 0.03 * Math.sin(t * 6), _p.z); miniShoe.rotation.set(0, Math.atan2(-_d.z, _d.x), 0.08 * Math.sin(t * 5)); miniShoe.scale.setScalar(0.26);
          pinStorm.scale.setScalar(K.ease.outBack(K.seg(t, S[4], S[4] + 0.35))); pinCoast.scale.setScalar(K.ease.outBack(K.seg(t, S[5] - 0.9, S[5] - 0.5)));
          ARROWS.count = 0; lupa.visible = false;
          const k = K.seg(t, S[4], S[5]);
          const target = onMap(K.lerp(214, 220, k), 47.5);
          return { p: [target[0] + 0.2, 8.4 - 0.8 * k, target[2] + 4.6], a: [target[0], 0, target[2] + 0.2], fov: 42, focus: target, ap: 0.015 };
        }
        // las corrientes
        DOTS.count = 0; miniShoe.visible = false; pinStorm.scale.setScalar(1); pinCoast.scale.setScalar(1);
        for (let i = 0; i < 40; i++) { const a = ((i / 40 + (t - S[7]) * 0.06) % 1 + 1) % 1; GYRE.getPointAt(a, _p); GYRE.getTangentAt(a, _d); K.place(ARROWS, i, _p.toArray(), [0, Math.atan2(-_d.z, _d.x), 0], K.seg(t, S[7], S[7] + 0.6)); }
        ARROWS.count = 40; ARROWS.instanceMatrix.needsUpdate = true;
        for (const q of ON_MAP_SHOES) { const a = ((q.u + (t - S[7]) * 0.03) % 1 + 1) % 1; GYRE.getPointAt(a, _p); GYRE.getTangentAt(a, _d); putShoe(q.seed, [_p.x - _d.z * q.off * 4, 0.16, _p.z + _d.x * q.off * 4], [0, q.yaw, 0], 0.16); }
        lupa.visible = true; const lu = (t - S[7]) * 0.35; const lp = onMap(K.lerp(232, 222, 0.5 + 0.5 * Math.sin(lu)), 38 + 3 * Math.sin(lu * 1.7), 0.7);
        lupa.position.set(...lp); lupa.rotation.set(0.25, -0.4, 0.15); lupa.scale.setScalar(0.6);
        const k = K.seg(t, S[7], D, K.ease.inOut);
        return { p: [0.6 - 0.6 * k, K.lerp(5.6, 8.2, k), K.lerp(4.6, 5.8, k)], a: [0.4 - 0.4 * k, 0, -0.2], fov: 44, focus: [0.4, 0.2, 0], ap: 0.02 };
      };

      // ============================================================ E y F: la playa del noroeste (S[5] → S[7])
      const beach = new THREE.Group(); scene.add(beach);
      const NB = K.noise(31), sandY = (x, z) => -0.28 + 0.12 * (z + 2) + 0.03 * NB.fbm(x * 0.4, z * 0.4, 0, 3);
      const sandGeo = (() => { const g = new THREE.PlaneGeometry(60, 30, 160, 80); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 9; p.setXYZ(i, x, sandY(x, z), z); } g.computeVertexNormals(); return g; })();
      beach.add(T.mesh(sandGeo, new THREE.MeshPhysicalMaterial({ color: '#d8c7a4', roughness: 0.85, sheen: 0.4, sheenColor: '#fff2d0' }), { cast: false }));
      const foam = T.mesh(tr(new THREE.PlaneGeometry(60, 0.5, 120, 1), 0, 0, 0, -Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.85, clearcoat: 1 }), { cast: false }); beach.add(foam);
      const rockM = T.plastic('#5d636b', { rough: 0.55, coat: 0.4 }), pineM = T.plastic('#2f6b45', { rough: 0.45 }), trunkM = T.plastic('#6b4a35');
      const rock = (x, z, s, h, seed) => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, N = K.noise(seed); for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.18 * N.n3(v.x * 1.5, v.y * 1.5, v.z * 1.5); p.setXYZ(i, v.x * k * s, Math.max(-0.2, v.y) * k * h, v.z * k * s); } g.computeVertexNormals(); const m = T.mesh(g, rockM); m.position.set(x, 0, z); beach.add(m); return m; };
      // farallones en el agua, con pinos encima, como en la costa de Washington
      [[-4.2, -7, 1.3, 3.2, 1], [3.6, -9, 1.6, 4.0, 2], [6.5, -6, 0.9, 2.0, 3]].forEach(([x, z, s, h, seed]) => { rock(x, z, s, h, seed); for (let k = 0; k < 4; k++) { const tx = x + (k - 1.5) * s * 0.35, ty = h * 0.85; beach.add(T.mesh(tr(new THREE.ConeGeometry(0.35, 1.1, 10), tx, ty + 0.75, z, 0, 0, 0), pineM)); beach.add(T.mesh(tr(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 8), tx, ty + 0.15, z), trunkM)); } });
      [[-3.4, 1.4, 0.6, 0.45, 7], [3.8, 2.0, 0.8, 0.5, 8], [-2.6, 0.2, 0.35, 0.3, 9]].forEach(([x, z, s, h, seed]) => { const m = rock(x, z, s, h, seed); m.position.y = sandY(x, z); });
      const BEACH_SHOES = Array.from({ length: 34 }, (_, i) => { const r = K.rng(5000 + i), x = r.range(-4.5, 4.5), z = r.range(-0.4, 1.4); return { x, z, yaw: r.range(0, 6.3), tilt: [r.range(-0.4, 0.4), r.range(-0.3, 0.3)], seed: 5000 + i, wash: r() < 0.35 }; }).filter((q) => Math.hypot(q.x - 0.3, q.z - 1.4) > 0.9);
      // la zapatilla que se lava y se la ponen: sucia → limpia → da saltitos
      const hero = new THREE.Mesh(SHOE_GEO[0], T.plastic('#fff', { vc: true, rough: 0.35 })); hero.castShadow = true; beach.add(hero);
      const HERO = [0.3, 1.5];
      const tWash = wordT(/lavaba/i, S[5]), tWear = wordT(/ponía/i, S[5]);
      const BUB = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55, iridescence: 1, iridescenceIOR: 1.3 }), 40); BUB.frustumCulled = false; BUB.castShadow = false; beach.add(BUB);
      // las parejas: zapatillas sueltas que se buscan y se juntan
      const PAIRS = [[-0.62, 0.35, 0], [0.62, 0.35, 2], [-0.62, 1.25, 5], [0.62, 1.25, 1]].map(([x, z, way], i) => { const r = K.rng(6000 + i); return { x, z, way, from: [[x + r.range(-1.2, -0.7), z + r.range(-0.5, 0.4)], [x + r.range(0.7, 1.2), z + r.range(-0.4, 0.5)]], t0: S[6] + 0.3 + i * 0.35, seed: i }; });
      const HEART = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.35); s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5); return new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); })();
      const HEARTS = new THREE.InstancedMesh(HEART, T.plastic('#ff3b5c', { emissive: '#ff1f4b', emissiveIntensity: 0.3 }), 4); HEARTS.frustumCulled = false; beach.add(HEARTS);
      const sceneBeach = (t, mode) => {
        setSky(SUNNY); L.fit([0.55, 0.7, 0.45], 6, [0, 0, 1], 2.5); scene.environmentIntensity = 0.95; water.visible = true;
        const zr = 0.55 + 0.45 * Math.sin(t * 1.1); foam.position.set(0, sandY(0, zr) + 0.012, zr);
        if (mode === 'wash') {
          for (const q of BEACH_SHOES) { let z = q.z, y = sandY(q.x, q.z) + 0.02; if (q.wash) { const ph = ((t * 0.2 + K.hash(q.seed, 3)) % 1); z = K.lerp(-1.5, q.z, K.ease.out(ph)); y = Math.max(sandY(q.x, z) + 0.02, bob(t, q.seed, 0.02) - 0.03); } putShoe(q.seed, [q.x, y, z], [q.tilt[0], q.yaw, q.tilt[1]], 0.5); }
          const clean = K.seg(t, tWash + 0.1, tWash + 1.0), hop = t > tWear ? Math.abs(Math.sin((t - tWear) * 7)) * 0.35 * Math.exp(-(t - tWear) * 0.9) : 0;
          hero.visible = true; hero.material.color.set('#7d6a50').lerp(new THREE.Color('#ffffff'), clean); hero.material.clearcoat = clean;
          hero.position.set(HERO[0], sandY(...HERO) + 0.02 + hop, HERO[1]); hero.rotation.set(0, 0.15, (t > tWear ? 0.15 * Math.sin((t - tWear) * 14) : 0)); hero.scale.setScalar(0.62);
          let n = 0; for (let i = 0; i < 26; i++) { const r = K.rng(8000 + i), u = t - tWash - r() * 0.8; if (u < 0 || u > 1.3) continue; K.place(BUB, n++, [HERO[0] + r.range(-0.4, 0.4), sandY(...HERO) + 0.1 + u * r.range(0.3, 0.9), HERO[1] + r.range(-0.25, 0.25)], null, (0.018 + 0.03 * r()) * Math.sin(Math.PI * u / 1.3)); }
          BUB.count = n; BUB.instanceMatrix.needsUpdate = true; HEARTS.count = 0;
          const k = K.seg(t, S[5], S[6], K.ease.inOut);
          return { p: [HERO[0] - 0.3 + 0.2 * k, 1.15, HERO[1] + 2.6 - 0.4 * k], a: [HERO[0], 0.12, HERO[1] + 0.15], fov: 42, focus: [HERO[0], 0.2, HERO[1]], ap: 0.04 };
        }
        // parejas
        hero.visible = false; BUB.count = 0; let nh = 0;
        for (const q of PAIRS) {
          const u = K.ease.inOut(K.seg(t, q.t0, q.t0 + 0.9));
          [-1, 1].forEach((side, j) => { const [fx, fz] = q.from[j], x = K.lerp(fx, q.x, u), z = K.lerp(fz, q.z + side * 0.13, u); putShoe(q.way * 1000 + 17, [x, sandY(x, z) + 0.02 + 0.08 * Math.sin(Math.PI * u), z], [0, K.lerp(side * 1.4 + q.seed, 0.15, u), 0], 0.5); });
          const hu = t - q.t0 - 0.9; if (hu > 0) K.place(HEARTS, nh++, [q.x, sandY(q.x, q.z) + 0.55 + 0.2 * K.ease.out(K.clamp(hu)), q.z], [Math.PI, 0.3 * Math.sin(t * 2 + q.seed), Math.PI], 0.3 * K.ease.outBack(K.clamp(hu / 0.4)));
        }
        HEARTS.count = nh; HEARTS.instanceMatrix.needsUpdate = true;
        const k = K.seg(t, S[6], S[7]);
        return { p: [0, 3.0 - 0.3 * k, 3.7 - 0.3 * k], a: [0, -0.15, 0.95], fov: 44, focus: [0.2, 0.2, 0.9], ap: 0.035 };
      };

      // ============================================================ montaje
      const SCENES = [
        { t0: 0, run: sceneA, sets: [] },
        { t0: S[1], run: sceneStorm, sets: [shipSet] },
        { t0: S[3] - 0.1, run: sceneOpen, sets: [openSet] },
        { t0: S[4] - 0.1, run: (t) => sceneMap(t, 'route'), sets: [mapSet] },
        { t0: S[5] - 0.1, run: (t) => sceneBeach(t, 'wash'), sets: [beach] },
        { t0: S[6] - 0.1, run: (t) => sceneBeach(t, 'pairs'), sets: [beach] },
        { t0: S[7] - 0.1, run: (t) => sceneMap(t, 'gyre'), sets: [mapSet] },
      ];
      const ALL = [shipSet, openSet, mapSet, beach];
      return {
        update(t) {
          const sc = T.sceneAt(SCENES, t);
          ALL.forEach((g) => { g.visible = sc.sets.includes(g); });
          const stormish = sc.run === sceneStorm; FALL.forEach((f) => { if (!stormish) f.m.visible = false; });
          if (sc.run !== sceneStorm && sc.run !== sceneOpen) RAIN.count = 0;
          bolt.visible = bolt.visible && stormish;
          usedS = WAYS.map(() => 0); water.userData.update(t);
          const c = sc.run(t);
          flushShoes(); splash.update(t);
          K.look(camera, c.p, c.a, c.fov); K.focus(camera, c.focus, c.ap);
          sky.position.copy(camera.position);
          sky.material.uniforms.sunDir.value.set(...L.sun.position.toArray()).normalize();
        },
        overlay(ctx, t, W2, H) {
          caps.draw(ctx, t, W2, H);
          const k1 = K.seg(t, S[4] + 0.2, S[4] + 0.4) * (1 - K.seg(t, S[5] - 0.4, S[5] - 0.1));
          T.counter(ctx, W2, H, '6 MESES', k1, { y: 0.17, size: Math.round(W2 * 0.14), sub: 'A LA DERIVA' });
          const k0 = K.seg(t, 0.4, 0.6) * (1 - K.seg(t, S[1] - 0.4, S[1] - 0.1));
          T.counter(ctx, W2, H, T.fmt(60000 * K.ease.out(K.seg(t, 0.4, 3.2))), k0, { y: 0.17, sub: 'ZAPATILLAS' });
        },
      };
    },

    sound(k) {
      const r = globalThis.K.rng(5), L = VO.lines.map((l) => l.speech[0]);
      k.music('pulse', 0, D, { bpm: 100, gain: 0.5, chords: [['D4', 'F#4', 'A4', 'C#5'], ['B3', 'D4', 'F#4', 'A4'], ['G3', 'B3', 'D4', 'F#4'], ['A3', 'C#4', 'E4', 'G4']] });
      k.noise(0, { dur: D, color: 'pink', filter: 'lowpass', f: 700, gain: 0.06, a: 1, hold: D - 2, bus: 'amb' });
      k.withMinor(() => { for (let t = 0.3; t < 4.4; t += 0.06 + r() * 0.09) k.noise(t, { dur: 0.12, filter: 'bandpass', f: 900 + r() * 1500, q: 1.2, gain: 0.06 + r() * 0.05, pan: r() * 1.4 - 0.7 }); });
      for (let t = 0.4; t < 3.2; t += 0.07) k.play('count', t, { gain: 0.25 });
      // tormenta: lluvia, viento y truenos
      k.noise(L[1] - 0.2, { dur: L[4] - L[1], color: 'pink', filter: 'highpass', f: 2500, gain: 0.12, a: 0.6, hold: L[4] - L[1] - 1.5, bus: 'amb' });
      k.noise(L[1] - 0.2, { dur: L[4] - L[1], color: 'brown', filter: 'lowpass', f: 380, gain: 0.2, a: 0.8, hold: L[4] - L[1] - 1.8, bus: 'amb' });
      [L[1] + 0.4, L[1] + 2.6, L[2] + 1.6, L[3] + 0.8].forEach((t) => { k.play('impact', t + 0.05, { gain: 0.8, f: 55 }); k.noise(t, { dur: 2, color: 'brown', filter: 'lowpass', f: [[0, 900], [2, 120]], gain: 0.35 }); });
      for (let i = 0; i < 10; i++) { const t = L[2] - 0.1 + i * 0.2 + 0.6; k.play('thud', t, { gain: 0.3, f: 90 + r() * 40, pan: r() - 0.5 }); k.noise(t, { dur: 0.4, color: 'pink', filter: 'lowpass', f: 1800, gain: 0.14 }); }
      // se abren los contenedores
      for (let i = 0; i < 5; i++) k.play('stamp', L[3] + 0.6 + i * 0.18, { gain: 0.45, pan: -0.6 + i * 0.3 });
      k.withMinor(() => { for (let t = L[3] + 0.7; t < L[3] + 3.4; t += 0.03 + r() * 0.05) k.noise(t, { dur: 0.08, filter: 'bandpass', f: 600 + r() * 900, q: 1.5, gain: 0.08, pan: r() - 0.5 }); });
      // el mapa: la ruta se dibuja
      k.play('pop', L[4], { gain: 0.6, f: 520 }); for (let t = L[4] + 0.4; t < L[5] - 0.4; t += 0.12) k.play('tick', t, { gain: 0.25, f: 4800 }); k.play('pop', L[5] - 0.9, { gain: 0.6, f: 700 }); k.play('ding', L[5] - 0.5, { gain: 0.4, f: 'A5' });
      // la playa: burbujas, saltitos, corazones
      for (let t = L[5]; t < L[7]; t += 5.7) k.noise(t, { dur: 3.2, color: 'pink', filter: 'bandpass', f: 900, q: 0.4, gain: 0.16, a: 1.4, hold: 0.3, bus: 'amb' });
      k.withMinor(() => { for (let t = L[5] + 1.3; t < L[5] + 2.4; t += 0.05 + r() * 0.06) k.play('blip', t, { gain: 0.5, f: 900 + r() * 1400, type: 'sine', dur: 0.05 }); });
      for (let i = 0; i < 4; i++) k.tone(L[5] + 2.1 + i * 0.45, { f: [[0, 300], [0.15, 700]], dur: 0.18, gain: 0.08, type: 'triangle' });
      for (let i = 0; i < 4; i++) { k.play('swish', L[6] + 0.3 + i * 0.35, { gain: 0.35 }); k.play('ding', L[6] + 1.2 + i * 0.35, { gain: 0.35, f: ['C6', 'E6', 'G6', 'C7'][i] }); }
      // las corrientes y la ciencia
      k.play('whoosh', L[7] - 0.15, { gain: 0.35 }); k.play('sparkle', L[8] + 0.3, { gain: 0.6 }); k.play('success', L[9], { gain: 0.45, f: 'D6' });
    },
  });
}
