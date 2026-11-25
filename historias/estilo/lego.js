{
  // ---------------------------------------------------------------- contenido
  // La voz manda: VO trae cuándo empieza y acaba cada frase (generado a partir del audio).
  const VO = /*@@VO_LEGO@@*/;
  const S = VO.lines.map((l) => l.speech[0]);          // inicio de cada frase
  const D = VO.duration;
  const COUNT = 4756940;

  registerStyle({
    id: 'toy-lego', name: 'Juguete 3D', topic: 'En 1997 cayeron al mar casi 5 millones de piezas de LEGO',
    duration: D,
    fonts: ['900 90px "Montserrat"', '800 40px "Montserrat"'],
    render: { samples: 48, shutter: 0.45, tone: 'agx', exposure: 1.18, saturation: 1.12, contrast: 1.04, bloom: 0.2, bloomThreshold: 1.6, vignette: 0.14, grain: 0.012, fov: 40, background: '#e9f4ff', far: 600 },

    build(St) {
      const { THREE, K, scene, camera } = St;
      const T = TOY, C = T.COL, tr = T.tr;
      const caps = T.captions(VO);
      const wordT = (re, from = 0) => { const w = caps.words.find((x) => x.t0 >= from && re.test(x.w)); return w ? w.t0 : from; };
      const sky = T.sky(St), water = T.water(St), L = T.lights(St);
      scene.fog = new THREE.Fog('#cfe7ff', 40, 180);
      const SUNNY = { top: '#2f86e0', hor: '#cfe7ff', sunK: 1 }, STORM = { top: '#55687f', hor: '#b9c6d2', sunK: 0.15 };
      const setSky = (o) => { sky.material.uniforms.top.value.set(o.top); sky.material.uniforms.hor.value.set(o.hor); sky.material.uniforms.sunK.value = o.sunK; scene.fog.color.set(o.hor); };

      // ------------------------------------------------------------ piezas sueltas (instanciadas, un tipo por malla, color por instancia)
      const TYPES = [[2, 4], [2, 2], [1, 2], [1, 4], [2, 2, 1]];
      const COLS = [C.red, C.blue, C.yellow, C.green, C.white, C.orange, C.black, C.lime];
      const brickMat = T.plastic('#ffffff', { vc: true });
      const bricks = TYPES.map(([a, b, plate]) => { const m = new THREE.InstancedMesh(T.brickGeo(a, b, '#ffffff', !!plate), brickMat, 520); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; });
      const _c = new THREE.Color();
      let used = TYPES.map(() => 0);
      const resetBricks = () => { used = TYPES.map(() => 0); };
      const putBrick = (seed, p, r, s = 1) => {
        const ty = Math.floor(K.hash(seed, 1) * TYPES.length), m = bricks[ty], i = used[ty]++;
        if (i >= 520) return; K.place(m, i, p, r, s); m.setColorAt(i, _c.set(COLS[Math.floor(K.hash(seed, 2) * COLS.length)]));
      };
      const flushBricks = () => bricks.forEach((m, k) => { m.count = used[k]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      const bob = (t, seed, a = 0.035) => a * Math.sin(t * 1.7 + seed * 2.1) + a * 0.5 * Math.sin(t * 2.9 + seed);
      const floatRot = (t, seed, yaw) => [0.12 * Math.sin(t * 1.3 + seed), yaw, 0.12 * Math.cos(t * 1.1 + seed * 1.7)];
      const splash = T.splashes(St, scene);

      // ============================================================ escena A: llueven piezas sobre el mar (0 → S[1])
      const RAIN = Array.from({ length: 140 }, (_, i) => {
        const r = K.rng(100 + i), x = r.range(-3.2, 3.2), z = r.range(-9, 1.2), land = r.range(0.0, 4.2);
        return { x, z, land, h: r.range(5, 9), yaw: r.range(0, 6.28), spin: [r.range(-6, 6), r.range(-6, 6), r.range(-6, 6)], seed: 100 + i };
      });
      RAIN.push({ x: 0.15, z: 2.6, land: 0.55, h: 4.2, yaw: 0.5, spin: [3, 5, -4], seed: 7, hero: true });   // la pieza protagonista, cerca de cámara
      RAIN.forEach((q) => splash.add([q.x, 0, q.z], q.land, q.hero ? 60 : 14, q.hero ? 1.1 : 0.6, q.hero ? 0.05 : 0.035));
      const sceneA = (t) => {
        setSky(SUNNY); L.fit([0.5, 0.75, 0.45], 7, [0, 0, -2]);
        for (const q of RAIN) {
          const u = t - q.land, fallT = Math.sqrt(q.h / 4.9);
          if (u < -fallT) continue;
          const s = q.hero ? 2.2 : 1.6;
          if (u < 0) { const y = 4.9 * u * u; putBrick(q.seed, [q.x, Math.min(q.h, y), q.z], [q.spin[0] * u, q.yaw + q.spin[1] * u, q.spin[2] * u], s); }
          else { const sink = 0.12 * Math.exp(-u * 3) * Math.sin(u * 9); putBrick(q.seed, [q.x + 0.05 * u, 0.02 + bob(t, q.seed) - sink, q.z], floatRot(t, q.seed, q.yaw), s); }
        }
        const p = K.lerp(0, 1, K.seg(t, 0, S[1], K.ease.inOut));
        return { p: [0.2 + 0.3 * p, 0.7 - 0.1 * p, 6.4 - 1.0 * p], a: [0.1, 0.9, -1.0], fov: 46, focus: [0.15, 0.3, 2.6], ap: 0.05 };
      };

      // ============================================================ escena B-D: el carguero, la ola y los contenedores
      const shipSet = new THREE.Group(); scene.add(shipSet);
      const ship = T.ship({ seed: 9 }); shipSet.add(ship);
      const tHit = S[2] + 1.75;                               // la ola alcanza el barco
      const shipPose = (t) => {
        const hit = K.spring(t - tHit, 0.9, 0.35), roll = 0.05 * Math.sin(t * 1.2) + 0.32 * (t > tHit ? hit * Math.exp(-(t - tHit) * 0.35) : 0) + (t > tHit ? 0.12 : 0) * K.seg(t, tHit, tHit + 1);
        return { pos: [-0.6 + 0.12 * (t - S[1]), 0.0 + 0.04 * Math.sin(t * 1.5) - 0.12 * (t > tHit ? hit : 0), 0], rot: [roll, 0, 0.025 * Math.sin(t * 0.9)] };
      };
      // la ola: una pared de agua que se levanta detrás del barco y rompe hacia nosotros
      const waveGeo = (() => {
        const g = new THREE.PlaneGeometry(26, 1, 90, 36), p = g.attributes.position, col = [];
        const prof = (v) => { const a = v * Math.PI * 1.15; return [-Math.cos(a) * 1.4 + v * 1.6, Math.sin(a) * (0.9 + 2.2 * v) + v * 1.2]; };   // (z, y) del perfil
        const N = K.noise(5);
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) + 0.5, [z, y] = prof(v), w = 1 + 0.12 * N.n2(x * 0.3, 1); p.setXYZ(i, x, y * w * Math.max(0, v < 0.02 ? 0 : 1), z * w);
          const c = new THREE.Color().lerpColors(new THREE.Color('#1a5f96'), new THREE.Color('#5ac8e8'), Math.min(1, v * 1.4)); if (v > 0.82) c.lerp(new THREE.Color('#ffffff'), (v - 0.82) / 0.18); col.push(c.r, c.g, c.b); }
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
      })();
      const wave = T.mesh(waveGeo, T.plastic('#fff', { vc: true, rough: 0.08, side: THREE.DoubleSide, emissive: '#0d3a5c', emissiveIntensity: 0.25 }), { cast: false }); shipSet.add(wave);
      // contenedores que caen: copias sueltas de los de la capa de arriba
      const FALL = ship.userData.cont.filter((m) => m.userData.home[1] > 1.4).filter((_, i) => i % 18 < 18).slice(0, 12).map((src, i) => {
        const m = src.clone(); m.visible = false; shipSet.add(m); const r = K.rng(300 + i);
        const tr0 = tHit + 0.35 + i * 0.16 + r.range(0, 0.1), v = [r.range(-0.4, 0.4), r.range(0.6, 1.5), r.range(1.6, 2.8)], spin = [r.range(1, 3), r.range(-1.5, 1.5), r.range(-1, 1)];
        return { src, m, tr0, v, spin, seed: i };
      });
      const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
      const shipMatrix = (t) => { const p = shipPose(t); return _m4.compose(_v.set(...p.pos), _q.setFromEuler(_e.set(...p.rot)), _s).clone(); };
      FALL.forEach((f) => {
        const w0 = new THREE.Vector3(...f.src.userData.home).applyMatrix4(shipMatrix(f.tr0)); f.w0 = w0.toArray();
        const a = -4.9, b = f.v[1], c = w0.y - 0.12; f.tEnter = f.tr0 + (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
        splash.add([w0.x + f.v[0] * (f.tEnter - f.tr0), 0, w0.z + f.v[2] * (f.tEnter - f.tr0)], f.tEnter, 50, 1.2, 0.06);
      });
      for (let i = 0; i < 26; i++) splash.add([-0.6 + 0.12 * (tHit - S[1]) + (i - 13) * 0.4, 0.4, 0.9], tHit + 0.05 + (i % 5) * 0.03, 22, 1.8, 0.07);   // la ola rompe contra el casco
      const sceneShip = (t) => {
        const storm = K.seg(t, S[1], S[2] + 0.6);
        setSky({ top: new THREE.Color(SUNNY.top).lerp(new THREE.Color(STORM.top), storm).getStyle(), hor: new THREE.Color(SUNNY.hor).lerp(new THREE.Color(STORM.hor), storm).getStyle(), sunK: K.lerp(1, 0.15, storm) });
        L.fit([0.3, 0.8, 0.5], 8, [0, 0.5, 0], K.lerp(2.6, 1.3, storm)); scene.environmentIntensity = K.lerp(0.9, 0.6, storm);
        const p = shipPose(t); ship.position.set(...p.pos); ship.rotation.set(...p.rot);
        // la ola
        const wu = K.seg(t, S[2] - 0.1, tHit + 0.4), wz = K.lerp(-16, 0.6, K.ease.in(wu)), wh = K.lerp(0.05, 1.25, K.ease.out(K.seg(t, S[2] - 0.1, tHit - 0.3))) * (1 - 0.85 * K.seg(t, tHit + 0.2, tHit + 1.4));
        wave.visible = t > S[2] - 0.15 && t < tHit + 1.5; wave.position.set(0, -0.2, wz); wave.scale.set(1, wh * 1.35, 1.2);
        // contenedores
        const fallen = new Set();
        for (const f of FALL) {
          const u = t - f.tr0;
          if (u < 0) { f.m.visible = false; continue; }
          fallen.add(f.src); f.m.visible = true;
          const ue = Math.min(u, f.tEnter - f.tr0), x = f.w0[0] + f.v[0] * ue, z = f.w0[2] + f.v[2] * ue, y = f.w0[1] + f.v[1] * ue - 4.9 * ue * ue;
          if (u < f.tEnter - f.tr0) { f.m.position.set(x, y, z); f.m.rotation.set(f.spin[0] * u, f.spin[1] * u, f.spin[2] * u); }
          else { const w = u - (f.tEnter - f.tr0), dip = 0.3 * Math.exp(-w * 2.5) * Math.sin(w * 6); f.m.position.set(x + 0.15 * w, 0.1 + bob(t, f.seed, 0.05) - dip, z + 0.25 * (1 - Math.exp(-w))); f.m.rotation.set(0.1 * Math.sin(t + f.seed), f.spin[1] * (f.tEnter - f.tr0) + 0.1 * w, 0.08 * Math.cos(t * 1.3 + f.seed)); }
        }
        ship.userData.cont.forEach((m) => { m.visible = !fallen.has(m); });
        // cámara: de lado, después más abierta para ver la ola entera, y se acerca a los contenedores en el agua
        const cam = K.path([[S[1], [8.6, 2.3, 6.2]], [S[2], [8.4, 2.9, 7.8]], [tHit, [9.8, 3.5, 9.0]], [S[3] + 0.6, [6.8, 2.6, 8.4]], [S[4], [5.2, 2.0, 7.8]]])(t);
        const aim = K.path([[S[1], [-0.4, 1.0, 0]], [S[2], [-0.4, 1.5, -1.4]], [tHit, [0, 1.7, -0.6]], [S[3] + 0.6, [0.3, 0.6, 1.4]], [S[4], [0.6, 0.4, 1.9]]])(t);
        const sh = t > tHit ? 0.12 * Math.exp(-(t - tHit) * 3) : 0;
        return { p: [cam[0] + sh * Math.sin(t * 43), cam[1] + sh * Math.cos(t * 37), cam[2]], a: aim, fov: 48, focus: [0, 1, 0.5], ap: 0.04 };
      };

      // ============================================================ escena E: el contenedor amarillo se abre (S[4] → S[5])
      const boxSet = new THREE.Group(); scene.add(boxSet);
      const box = T.mesh(TOY.merge([[K.roundedBox(2.2, 1.0, 1.15, 0.05, 3), C.yellow], ...Array.from({ length: 15 }, (_, k) => [tr(new THREE.BoxGeometry(0.06, 0.86, 1.18), -1.0 + k * 0.143, 0, 0), '#e9b310'])]), T.plastic('#fff', { vc: true, rough: 0.4 }));
      boxSet.add(box);
      const door = T.mesh(tr(K.roundedBox(0.08, 0.96, 1.1, 0.03, 2), 0, 0, 0), T.plastic('#e9b310', { rough: 0.4 })); boxSet.add(door);
      const tOpen = S[4] + 0.7;
      const SPILL = Array.from({ length: 360 }, (_, i) => { const r = K.rng(700 + i), a = r.range(-1.2, 1.2), sp = r.range(1.8, 4.6); return { tb: tOpen + 0.05 + i * 0.011, dir: [Math.cos(a), Math.sin(a)], v0: [sp, r.range(1.2, 3)], far: r.range(2, 7.5), yaw: r.range(0, 6.3), spin: [r.range(-8, 8), r.range(-8, 8), r.range(-8, 8)], seed: 700 + i }; });
      splash.add([1.2, 0.3, 0], tOpen, 70, 1.4, 0.06);
      const sceneBox = (t) => {
        setSky(SUNNY); L.fit([0.6, 0.75, 0.3], 7, [2, 0, 0]); scene.environmentIntensity = 0.9;
        const bx = 0, by = 0.36 + bob(t, 3, 0.04);
        box.position.set(bx, by, 0); box.rotation.set(0.04 * Math.sin(t * 1.2), 0.1, 0.03 * Math.cos(t));
        const du = t - tOpen;
        if (du < 0) { door.position.set(bx + 1.14, by, 0); door.rotation.set(0, 0, 0.02 * Math.sin(t * 9) * K.seg(t, tOpen - 0.6, tOpen)); }
        else { door.position.set(bx + 1.14 + 2.2 * du, Math.max(0.05, by + 2.4 * du - 4.9 * du * du), 0.5 * du); door.rotation.set(1.5 * du, 0, -2.5 * du); }
        for (const q of SPILL) {
          const u = t - q.tb; if (u < 0) continue;
          const tl = (q.v0[1] + Math.sqrt(q.v0[1] * q.v0[1] + 2 * 4.9 * by)) / 4.9;
          if (u < tl) putBrick(q.seed, [bx + 1.1 + q.dir[0] * q.v0[0] * u, by + q.v0[1] * u - 4.9 * u * u, q.dir[1] * q.v0[0] * u], [q.spin[0] * u, q.yaw, q.spin[2] * u], 1.5);
          else { const w = u - tl, d0 = q.v0[0] * tl, d = d0 + (q.far - d0 * 0.3) * (1 - Math.exp(-w / 1.6)); putBrick(q.seed, [bx + 1.1 + q.dir[0] * d, 0.02 + bob(t, q.seed), q.dir[1] * d], floatRot(t, q.seed, q.yaw), 1.5); }
        }
        const k = K.seg(t, S[4], S[5]);
        return { p: [K.lerp(-2.2, -1.2, k), K.lerp(2.2, 3.4, k), K.lerp(6.2, 7.6, k)], a: [K.lerp(1.0, 2.0, k), 0.4, 0], fov: 46, focus: [1.2, 0.4, 0], ap: 0.05 };
      };

      // ============================================================ escena F: piezas del mar, y un dragón (S[5] → S[6])
      const seaSet = new THREE.Group(); scene.add(seaSet);
      const black = T.plastic(C.black, { rough: 0.25 }), green = T.plastic('#2f9e44'), seaweedM = T.plastic('#4caf50', { rough: 0.35 });
      const octopus = (() => {
        const g = new THREE.Group(); g.add(T.mesh(tr(new THREE.SphereGeometry(0.42, 32, 24), 0, 0.52, 0, 0, 0, 0, [1, 1.12, 1]), black));
        for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, pts = []; for (let s = 0; s <= 10; s++) { const u = s / 10; pts.push([Math.cos(a) * (0.25 + 0.6 * u), 0.25 - 0.22 * u + 0.12 * Math.sin(u * 7), Math.sin(a) * (0.25 + 0.6 * u)]); } const tg = K.tube(pts, 0.07, { segments: 30, radial: 10 }); const p = tg.attributes.position; g.add(T.mesh(tg, black)); }
        for (const s of [-1, 1]) { g.add(T.mesh(tr(new THREE.SphereGeometry(0.09, 16, 12), s * 0.16, 0.62, 0.36), T.plastic(C.white))); g.add(T.mesh(tr(new THREE.SphereGeometry(0.045, 12, 10), s * 0.16, 0.63, 0.43), black)); }
        return g;
      })();
      const seaweed = (() => { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const pts = []; for (let s = 0; s <= 12; s++) { const u = s / 12; pts.push([(k - 1) * 0.18 + 0.12 * Math.sin(u * 6 + k), u * 1.5, 0.05 * Math.cos(u * 5)]); } g.add(T.mesh(tr(K.tube(pts, 0.06, { segments: 36, radial: 8 }), 0, 0, 0, 0, 0, 0, [1, 1, 0.45]), seaweedM)); } return g; })();
      const flipper = (() => { const s = new THREE.Shape(); s.moveTo(-0.15, 0); s.lineTo(0.15, 0); s.bezierCurveTo(0.35, 0.5, 0.45, 0.9, 0.38, 1.25); s.lineTo(0.08, 1.12); s.lineTo(0, 1.3); s.lineTo(-0.08, 1.12); s.lineTo(-0.38, 1.25); s.bezierCurveTo(-0.45, 0.9, -0.35, 0.5, -0.15, 0); const g = new THREE.Group(); for (const x of [-0.35, 0.35]) { const m = T.mesh(tr(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), x, 0.08, 0.6, -Math.PI / 2, 0.2 * Math.sign(x)), black); g.add(m); } return g; })();
      const ring = (() => { const g = new THREE.TorusGeometry(0.55, 0.18, 24, 48), col = [], p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), c = new THREE.Color(Math.floor((a + Math.PI) / (Math.PI / 4)) % 2 ? C.white : C.orange); col.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.rotateX(-Math.PI / 2); return T.mesh(g, T.plastic('#fff', { vc: true })); })();
      const dragon = (() => {
        const g = new THREE.Group(), m = green, eyeW = T.plastic(C.white), eyeB = T.plastic(C.black), belly = T.plastic('#f2c94c');
        g.add(T.mesh(tr(new THREE.CapsuleGeometry(0.32, 0.7, 10, 24), 0, 0.55, 0, 0, 0, Math.PI / 2 - 0.25), m));
        g.add(T.mesh(tr(new THREE.CapsuleGeometry(0.2, 0.55, 8, 20), 0.12, 0.42, 0, 0, 0, Math.PI / 2 - 0.25, [1, 1, 0.9]), belly));
        g.add(T.mesh(tr(new THREE.CapsuleGeometry(0.13, 0.45, 8, 16), 0.55, 0.95, 0, 0, 0, -0.7), m));                       // cuello
        g.add(T.mesh(tr(K.roundedBox(0.5, 0.32, 0.36, 0.12, 4), 0.85, 1.25, 0), m));                                            // cabeza
        g.add(T.mesh(tr(K.roundedBox(0.32, 0.18, 0.26, 0.08, 3), 1.12, 1.17, 0), m));                                           // hocico
        for (const s of [-1, 1]) { g.add(T.mesh(tr(new THREE.SphereGeometry(0.075, 14, 10), 0.92, 1.36, s * 0.16), eyeW)); g.add(T.mesh(tr(new THREE.SphereGeometry(0.04, 10, 8), 0.96, 1.37, s * 0.2), eyeB));
          g.add(T.mesh(tr(new THREE.ConeGeometry(0.06, 0.22, 10), 0.72, 1.48, s * 0.1, 0, 0, 0.4), belly)); }
        const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(0.7, 0.25); wing.lineTo(0.55, 0.0); wing.lineTo(0.75, -0.15); wing.lineTo(0.45, -0.25); wing.lineTo(0.5, -0.5); wing.lineTo(0, -0.2); wing.closePath();
        for (const s of [-1, 1]) { const w = T.mesh(tr(new THREE.ExtrudeGeometry(wing, { depth: 0.04, bevelEnabled: false }), 0.0, 0.85, s * 0.22, s * 1.1, -0.4, 0.2), T.plastic('#1f7a35')); g.add(w); }
        const tail = []; for (let s = 0; s <= 10; s++) { const u = s / 10; tail.push([-0.45 - u * 0.9, 0.35 - 0.2 * u + 0.15 * Math.sin(u * 5), 0.2 * Math.sin(u * 4)]); }
        g.add(T.mesh(K.tube(tail, 0.1, { segments: 30, radial: 12 }), m));
        for (let k = 0; k < 6; k++) g.add(T.mesh(tr(new THREE.ConeGeometry(0.06, 0.16, 8), -0.35 + k * 0.17, 0.92 - k * 0.05 + (k > 3 ? 0.05 : 0), 0), belly));
        return g;
      })();
      const ITEMS = [[octopus, -3.0, /pulpo/i], [seaweed, -1.6, /alga/i], [flipper, -0.1, /aleta/i], [ring, 1.4, /buceo/i], [dragon, 3.2, /dragon/i]];
      ITEMS.forEach(([o, x]) => { o.position.set(x, 0, 0); seaSet.add(o); });
      const tWord = ITEMS.map(([, , re]) => wordT(re, S[5]));
      const STARS = new THREE.InstancedMesh((() => { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 0.4 : 1; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false }); })(), T.plastic(C.yellow, { emissive: '#ffb000', emissiveIntensity: 0.6 }), 24);
      STARS.frustumCulled = false; STARS.castShadow = false; scene.add(STARS);
      const sparkle = (t, t0, c, n = 14, rad = 1.1) => { let k = 0; for (let i = 0; i < n; i++) { const u = t - t0 - i * 0.03; const a = i / n * Math.PI * 2, rr = rad * K.ease.out(K.clamp(u / 0.8)), s = u > 0 && u < 1.4 ? 0.09 * Math.sin(Math.PI * K.clamp(u / 1.4)) : 0; K.place(STARS, k++, [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.8 + 0.2, c[2] + 0.2], [0, 0, u * 4], s); } STARS.count = k; STARS.instanceMatrix.needsUpdate = true; };
      const sceneSea = (t) => {
        setSky(SUNNY); L.fit([0.4, 0.8, 0.5], 6, [0, 0, 0]); scene.environmentIntensity = 0.9;
        ITEMS.forEach(([o, x], i) => {
          const pop = K.spring(t - tWord[i], 1.8, 0.4), isD = o === dragon;
          if (isD) { o.visible = t > tWord[i] - 0.4; o.position.set(x, K.lerp(-1.6, 0.0, K.clamp(pop)) + bob(t, i, 0.03), 0); o.rotation.set(0, -0.5 + 0.1 * Math.sin(t), 0); }
          else { o.visible = true; o.position.set(x, bob(t, i, 0.04) + 0.25 * Math.max(0, Math.sin(Math.PI * K.clamp((t - tWord[i]) / 0.5))), 0); o.rotation.set(0.08 * Math.sin(t * 1.2 + i), 0.4 * Math.sin(t * 0.4 + i), 0.06 * Math.cos(t + i)); }
        });
        sparkle(t, tWord[4], [3.2, 0.9, 0]);
        // la cámara pasa por delante de cada pieza cuando se nombra, y acaba en el dragón
        const camX = K.path([[S[5], -3.2], [tWord[1], -1.7], [tWord[2], -0.2], [tWord[3], 1.3], [tWord[4], 2.9], [S[6], 3.2]])(t);
        return { p: [camX + 0.2, 1.9, 6.0], a: [camX + 0.4, 0.6, 0], fov: 46, focus: [camX + 0.4, 0.5, 0], ap: 0.06 };
      };

      // ============================================================ escena G: el océano reparte las piezas (S[6] → S[7])
      const PLUME = Array.from({ length: 1300 }, (_, i) => { const r = K.rng(2000 + i), a = r.gauss() * 0.35, d = Math.pow(r(), 0.6) * 26; return { a, d, yaw: r.range(0, 6.3), seed: 2000 + i }; });
      const streakM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false });
      const STREAKS = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.05, 1.6, 4, 8).rotateZ(Math.PI / 2), streakM, 90); STREAKS.frustumCulled = false; STREAKS.castShadow = false; scene.add(STREAKS);
      const scenePlume = (t) => {
        setSky(SUNNY); L.fit([0.4, 0.85, 0.3], 22, [6, 0, -6]); scene.environmentIntensity = 0.9;
        const k = K.seg(t, S[6], S[7]), spread = 0.55 + 0.45 * k;
        for (const q of PLUME) { const d = q.d * spread, x = -10 + Math.cos(q.a) * d + 0.6 * (t - S[6]), z = -4 - Math.sin(q.a) * d * 0.6 + 2 * Math.sin(q.d * 0.3 + t * 0.2); putBrick(q.seed, [x, 0.02 + bob(t, q.seed, 0.03), z], floatRot(t, q.seed, q.yaw), 1.3); }
        for (let i = 0; i < 90; i++) { const r = K.rng(5000 + i), x = ((r.range(-30, 30) + (t - S[6]) * 2.4 + 60) % 60) - 22, z = r.range(-26, 6); K.place(STREAKS, i, [x, 0.03, z], [0, 0.2 * Math.sin(z * 0.2), 0], [1 + r(), 1, 1]); }
        STREAKS.count = 90; STREAKS.instanceMatrix.needsUpdate = true;
        return { p: [K.lerp(-9, -4, k), K.lerp(9, 15, k), K.lerp(9, 10, k)], a: [K.lerp(-4, 2, k), 0, -6], fov: 50, focus: [0, 0, -4], ap: 0.0 };
      };

      // ============================================================ escena H-I: la playa (S[7] → fin)
      const beach = new THREE.Group(); scene.add(beach);
      const NB = K.noise(21), sandY = (x, z) => -0.28 + 0.12 * (z + 2) + 0.03 * NB.fbm(x * 0.4, z * 0.4, 0, 3);
      const sandGeo = (() => { const g = new THREE.PlaneGeometry(60, 30, 160, 80); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) + 9; p.setXYZ(i, x, sandY(x, z), z); } g.computeVertexNormals(); return g; })();
      const sand = T.mesh(sandGeo, new THREE.MeshPhysicalMaterial({ color: '#e8cf9a', roughness: 0.85, clearcoat: 0, sheen: 0.4, sheenColor: '#fff2d0' }), { cast: false }); beach.add(sand);
      const foamM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.3, transparent: true, opacity: 0.85, clearcoat: 1 });
      const foam = T.mesh(tr(new THREE.PlaneGeometry(60, 0.5, 120, 1), 0, 0, 0, -Math.PI / 2), foamM, { cast: false }); beach.add(foam);
      const wet = T.mesh(tr(new THREE.PlaneGeometry(60, 1.6, 1, 1), 0, 0, 0, -Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#b99a62', roughness: 0.2, clearcoat: 1, transparent: true, opacity: 0.55 }), { cast: false }); beach.add(wet);
      const SHORE = Array.from({ length: 170 }, (_, i) => { const r = K.rng(3000 + i), x = r.range(-5, 5), z = r.range(-0.4, 1.25), y = sandY(x, z); return { x, z, y, yaw: r.range(0, 6.3), tilt: [r.range(-0.3, 0.3), r.range(-0.3, 0.3)], seed: 3000 + i, wash: r() < 0.3 }; });
      const runup = (t) => 0.55 + 0.45 * Math.sin(t * 1.1);   // hasta dónde sube la ola (z de la orilla)
      const beachDragon = dragon.clone(); beachDragon.scale.setScalar(0.42); beach.add(beachDragon);
      const DR = [0.5, 1.4]; beachDragon.position.set(DR[0], sandY(DR[0], DR[1]) + 0.02, DR[1]); beachDragon.rotation.set(0.05, -0.9, 0.18);
      const sceneBeach = (t) => {
        setSky(SUNNY); L.fit([0.55, 0.7, 0.45], 6, [0, 0, 1]); scene.environmentIntensity = 0.95;
        const zr = runup(t), yf = sandY(0, zr) + 0.012;
        foam.position.set(0, yf, zr); foam.scale.set(1, 1, 0.7 + 0.3 * Math.sin(t * 2.2)); wet.position.set(0, yf - 0.006, zr - 0.6);
        for (const q of SHORE) {
          let z = q.z, y = q.y + 0.02;
          if (q.wash) { const ph = ((t * 0.18 + K.hash(q.seed, 3)) % 1), zz = K.lerp(-1.5, q.z, K.ease.out(ph)); z = zz; y = Math.max(sandY(q.x, zz) + 0.02, bob(t, q.seed, 0.02)); }
          if (Math.hypot(q.x - DR[0], z - DR[1]) < 0.55) continue; putBrick(q.seed, [q.x, y, z], [q.tilt[0], q.yaw, q.tilt[1]], 0.85);
        }
        sparkle(t, S[8] + 0.2, [DR[0], sandY(DR[0], DR[1]) + 0.35, DR[1]], 12, 0.5);
        const close = K.seg(t, S[8] - 0.6, S[8] + 0.9, K.ease.inOut), end = K.seg(t, S[9], D);
        const p = [K.lerp(-0.6, DR[0] - 0.7, close) - 0.4 * end, K.lerp(1.9, 0.75, close) + 1.0 * end, K.lerp(6.5, DR[1] + 2.0, close) + 1.2 * end];
        const a = [K.lerp(0.2, DR[0], close), K.lerp(0.2, 0.25, close), K.lerp(0.4, DR[1], close)];
        return { p, a, fov: 44, focus: close > 0.5 ? [DR[0], 0.2, DR[1]] : [0, 0.1, 1.2], ap: K.lerp(0.04, 0.035, close) };
      };

      // ============================================================ montaje
      const SCENES = [
        { t0: 0, run: sceneA, sets: [] },
        { t0: S[1], run: sceneShip, sets: [shipSet] },
        { t0: S[4] - 0.1, run: sceneBox, sets: [boxSet] },
        { t0: S[5] - 0.1, run: sceneSea, sets: [seaSet] },
        { t0: S[6] - 0.1, run: scenePlume, sets: [] },
        { t0: S[7] - 0.1, run: sceneBeach, sets: [beach] },
      ];
      const ALL = [shipSet, boxSet, seaSet, beach];
      return {
        update(t) {
          const sc = T.sceneAt(SCENES, t);
          ALL.forEach((g) => { g.visible = sc.sets.includes(g); });
          STARS.count = 0; STREAKS.count = 0; resetBricks();
          water.userData.update(t);
          const c = sc.run(t);
          flushBricks(); splash.update(t);
          K.look(camera, c.p, c.a, c.fov); K.focus(camera, c.focus, c.ap);
          sky.position.copy(camera.position);
          sky.material.uniforms.sunDir.value.set(...L.sun.position.toArray()).normalize();
        },
        overlay(ctx, t, W, H) {
          caps.draw(ctx, t, W, H);
          const k1 = K.seg(t, S[4] + 0.3, S[4] + 0.5) * (1 - K.seg(t, S[5] - 0.4, S[5] - 0.1));
          T.counter(ctx, W, H, T.fmt(COUNT * K.ease.out(K.seg(t, S[4] + 0.4, S[4] + 4.8))), k1, { sub: 'PIEZAS', y: 0.18 });
          const k2 = K.seg(t, S[7] + 0.3, S[7] + 0.5) * (1 - K.seg(t, S[8] - 0.3, S[8]));
          T.counter(ctx, W, H, '+25 AÑOS', k2, { y: 0.18, size: Math.round(W * 0.13) });
        },
      };
    },

    sound(k) {
      const r = globalThis.K.rng(9), L = VO.lines.map((l) => l.speech[0]);
      k.music('pulse', 0, D, { bpm: 104, gain: 0.55, chords: [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4']] });
      k.noise(0, { dur: D, color: 'pink', filter: 'lowpass', f: 700, gain: 0.06, a: 1, hold: D - 2, bus: 'amb' });   // el mar
      // la lluvia de piezas: chapoteos pequeños
      k.withMinor(() => { for (let t = 0.3; t < 4.4; t += 0.05 + r() * 0.09) k.noise(t, { dur: 0.12, filter: 'bandpass', f: 1200 + r() * 1800, q: 1.2, gain: 0.06 + r() * 0.05, pan: r() * 1.4 - 0.7 }); });
      k.noise(0.55, { dur: 0.35, color: 'pink', filter: 'lowpass', f: [[0, 3000], [0.3, 500]], gain: 0.3 });
      L.forEach((t, i) => { if (i === 1 || i === 4 || i === 5 || i === 6 || i === 7) k.play('whoosh', t - 0.15, { gain: 0.35, dur: 0.4 }); });
      // tormenta y ola
      k.noise(L[1], { dur: L[4] - L[1], color: 'brown', filter: 'lowpass', f: 400, gain: 0.18, a: 1.2, hold: L[4] - L[1] - 2, bus: 'amb' });
      k.play('thud', L[1] + 1.2, { gain: 0.25, f: 60 });
      k.play('riser', L[2], { gain: 0.5, dur: 1.7 });
      k.play('impact', L[2] + 1.75, { gain: 1.0, f: 70 }); k.noise(L[2] + 1.75, { dur: 1.6, color: 'pink', filter: 'lowpass', f: [[0, 5000], [1.5, 400]], gain: 0.45, verb: 0.3 });
      // contenedores al agua
      for (let i = 0; i < 12; i++) { const t = L[2] + 1.75 + 0.35 + i * 0.16 + 0.55; k.play('thud', t, { gain: 0.3, f: 90 + r() * 40, pan: r() - 0.5 }); k.noise(t, { dur: 0.4, color: 'pink', filter: 'lowpass', f: 1800, gain: 0.15 }); }
      // la puerta se abre y salen las piezas: plástico chocando
      k.play('stamp', L[4] + 0.7, { gain: 0.7 });
      k.withMinor(() => { for (let t = L[4] + 0.75; t < L[4] + 4.8; t += 0.015 + r() * 0.03) k.play('click', t, { gain: 0.25 + r() * 0.2, f: 1500 + r() * 2500, pan: r() * 1.2 - 0.6 }); });
      for (let t = L[4] + 0.4; t < L[4] + 4.8; t += 0.07) k.play('count', t, { gain: 0.3 });
      k.play('ding', L[4] + 4.85, { gain: 0.5, f: 'G6' });
      // piezas del mar y el dragón
      [0.5, 1.2, 1.9, 2.6].forEach((d, i) => k.play('pop', L[5] + d, { gain: 0.6, f: 500 + i * 80 }));
      k.play('sparkle', L[5] + 3.2, { gain: 0.8 }); k.play('success', L[5] + 3.2, { gain: 0.45, f: 'E6' });
      // playa
      for (let t = L[7]; t < D; t += 5.7) k.noise(t, { dur: 3.2, color: 'pink', filter: 'bandpass', f: 900, q: 0.4, gain: 0.16, a: 1.4, hold: 0.3, bus: 'amb' });
      k.play('sparkle', L[8] + 0.2, { gain: 0.6 }); k.play('ding', L[9], { gain: 0.45, f: 'C6' });
    },
  });
}
