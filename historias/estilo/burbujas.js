{
  // ---------------------------------------------------------------- Cosas de cada día #1: el plástico de burbujas
  const VO = /*@@VO_BURBUJAS@@*/;
  const S = VO.lines.map((l) => l.speech[0]);
  const E = VO.lines.map((l) => l.speech[1]);
  const D = VO.duration;

  registerStyle({
    id: 'toy-burbujas', name: 'Juguete 3D', topic: 'El plástico de burbujas iba a ser papel pintado',
    duration: D,
    fonts: ['900 90px "Montserrat"', '800 40px "Montserrat"'],
    render: { samples: 48, shutter: 0.45, tone: 'agx', exposure: 1.15, saturation: 1.12, contrast: 1.04, bloom: 0.22, bloomThreshold: 1.5, vignette: 0.14, grain: 0.012, fov: 40, background: '#bfe3f7', far: 300 },

    build(St) {
      const { THREE, K, scene, camera } = St;
      const T = TOY, C = T.COL, tr = T.tr;
      const caps = T.captions(VO);
      const wordT = (re, from = 0) => { const w = caps.words.find((x) => x.t0 >= from && re.test(x.w)); return w ? w.t0 : from; };
      const L = T.lights(St);
      const bgCol = new THREE.Color('#bfe3f7'); scene.background = bgCol;

      // ------------------------------------------------------------ el plástico de burbujas (lámina + burbujas instanciadas)
      const bubMat = T.plastic('#b5e2ff', { rough: 0.03, opacity: 0.6, emissive: '#000000' });
      bubMat.depthWrite = false;
      const baseMat = T.plastic('#cdeaff', { rough: 0.12, opacity: 0.22, side: THREE.DoubleSide }); baseMat.depthWrite = false;
      const bubGeo = tr(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0, 0, 0, 0, 0, [1, 0.85, 1]);
      const wrapSheet = (nx, nz, o = {}) => {
        const pitch = o.pitch || 0.12, r = o.r || 0.046, w = nx * pitch, d = nz * pitch, g = new THREE.Group();
        const base = T.mesh(K.roundedBox(w, 0.008, d, 0.004, 2), baseMat, { cast: false }); g.add(base);
        const inst = new THREE.InstancedMesh(bubGeo, bubMat, nx * nz); inst.castShadow = true; inst.frustumCulled = false; g.add(inst);
        const cells = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cells.push({ x: (i - (nx - 1) / 2) * pitch + (j % 2 ? pitch / 2 : 0) - pitch / 4, z: (j - (nz - 1) / 2) * pitch, h: K.hash(i, j * 7 + 3) });
        // k(c) -> [grow 0..1, pop 0..1, squish 0..1]
        const set = (fn) => {
          cells.forEach((c, i) => {
            const [grow, pop, sq] = fn(c, i), s = r * K.clamp(grow) * (1 + 0.06 * Math.sin(c.h * 40));
            const y = (1 - 0.8 * K.clamp(pop)) * (1 - 0.45 * (sq || 0));
            K.place(inst, i, [c.x, 0.004, c.z], [0, c.h * 6, pop > 0.5 ? 0.25 * (c.h - 0.5) : 0], [s * (1 + 0.15 * pop + 0.2 * (sq || 0)), s * Math.max(0.05, y), s * (1 + 0.15 * pop)]);
          });
          inst.instanceMatrix.needsUpdate = true;
        };
        set(() => [1, 0, 0]);
        g.userData = { set, cells, w, d, base, inst };
        return g;
      };

      // ------------------------------------------------------------ escenario de estudio (suelo + fondo curvo)
      const studio = new THREE.Group(); scene.add(studio);
      const floorMat = T.plastic('#f3e6d3', { rough: 0.55, coat: 0.3 });
      studio.add(T.mesh(tr(new THREE.PlaneGeometry(60, 60), 0, 0, 0, -Math.PI / 2), floorMat, { cast: false }));
      const sweep = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 60, 40, 1, true, Math.PI, Math.PI / 2), floorMat); sweep.rotation.z = Math.PI / 2; sweep.position.set(0, 6, -12); sweep.receiveShadow = true; studio.add(sweep);
      studio.add(T.mesh(tr(new THREE.PlaneGeometry(60, 30), 0, 21, -18), floorMat, { cast: false }));

      // ============================================================ A y J: la lámina en primer plano, explotando burbujas
      const heroSet = new THREE.Group(); scene.add(heroSet); heroSet.position.y = 0.06;
      const hero = wrapSheet(22, 30); heroSet.add(hero);
      heroSet.add(T.mesh(tr(K.roundedBox(3.4, 0.04, 4.4, 0.03, 3), 0, -0.022, 0), T.plastic('#2f86e0', { rough: 0.3 }), { cast: false }));
      const popOrder = (c, ox, oz) => Math.hypot(c.x - ox, c.z - oz) + 0.25 * c.h;
      const sceneHero = (t, end) => {
        L.fit([0.4, 0.9, 0.5], 3, [0, 0, 0], 2.8); scene.environmentIntensity = 1.0; bgCol.set('#bfe3f7');
        const t0 = end ? S[9] : 0.6, sp = end ? 1.8 : 1.1;
        hero.userData.set((c) => { const tp = t0 + popOrder(c, end ? 0 : -0.6, end ? 0 : 1.6) / sp; return [1, K.ease.out(K.seg(t, tp, tp + 0.08)), 0]; });
        const k = K.seg(t, end ? S[9] : 0, end ? D : S[1], K.ease.inOut);
        return end
          ? { p: [0, 2.6 + 0.6 * k, 1.6 + 0.4 * k], a: [0, 0, 0], fov: 40, focus: [0, 0, 0.2], ap: 0.03 }
          : { p: [0.25 - 0.4 * k, 0.55 + 0.35 * k, 1.9 - 0.3 * k], a: [-0.1, 0, 0.2], fov: 42, focus: [0, 0.05, 0.9], ap: 0.05 };
      };

      // ------------------------------------------------------------ muñequitos (ingenieros de juguete)
      const pegGeo = (body, glasses) => {
        const parts = [[tr(new THREE.CapsuleGeometry(0.16, 0.34, 6, 18), 0, 0.33, 0), body], [tr(new THREE.SphereGeometry(0.15, 24, 16), 0, 0.76, 0), '#f5c9a2'],
          [tr(new THREE.SphereGeometry(0.155, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), 0, 0.79, -0.01), glasses ? '#5b3a22' : '#2b2b2b'],
          [tr(new THREE.SphereGeometry(0.02, 10, 8), -0.05, 0.78, 0.135), C.ink], [tr(new THREE.SphereGeometry(0.02, 10, 8), 0.05, 0.78, 0.135), C.ink],
          [tr(K.roundedBox(0.3, 0.05, 0.02, 0.01, 2), 0, 0.5, 0.155), C.white]];
        if (glasses) for (const s of [-1, 1]) parts.push([tr(new THREE.TorusGeometry(0.035, 0.008, 6, 16), s * 0.05, 0.785, 0.145), C.ink]);
        return T.merge(parts);
      };
      const pegMat = T.plastic('#fff', { vc: true, rough: 0.35 });
      const mkPeg = (body, glasses) => T.mesh(pegGeo(body, glasses), pegMat);

      // ============================================================ B y D: la sala de 1957
      const room = new THREE.Group(); scene.add(room);
      const paper = K.canvasTex(512, 512, (ctx) => {
        ctx.fillStyle = '#9ed9c6'; ctx.fillRect(0, 0, 512, 512);
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 128 + (y % 2 ? 64 : 0) + 64, cy = y * 128 + 64; ctx.fillStyle = '#f7f1e3'; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8a5b'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, 7); ctx.fill(); ctx.strokeStyle = '#2f6f63'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx + 40, cy - 40); ctx.lineTo(cx + 64, cy - 64); ctx.stroke(); }
      }, { repeat: [5, 3] });
      const wall = T.mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshPhysicalMaterial({ map: paper, roughness: 0.7 }), { cast: false }); wall.position.set(0, 3, -1.6); room.add(wall);
      room.add(T.mesh(tr(new THREE.PlaneGeometry(10, 8), 0, 0.002, 2.2, -Math.PI / 2), T.plastic('#b9814f', { rough: 0.45, coat: 0.6 }), { cast: false }));
      room.add(T.mesh(tr(K.roundedBox(10, 0.14, 0.06, 0.02, 2), 0, 0.07, -1.57), T.plastic(C.white)));
      const sofa = T.mesh(T.merge([[tr(K.roundedBox(1.9, 0.38, 0.75, 0.12, 4), 0, 0.36, 0), '#e0566b'], [tr(K.roundedBox(1.9, 0.62, 0.22, 0.1, 4), 0, 0.72, -0.28), '#e0566b'],
        [tr(K.roundedBox(0.22, 0.5, 0.78, 0.09, 4), -1.0, 0.5, 0), '#c9465b'], [tr(K.roundedBox(0.22, 0.5, 0.78, 0.09, 4), 1.0, 0.5, 0), '#c9465b'],
        ...[-0.8, 0.8].flatMap((x) => [-0.25, 0.25].map((z) => [tr(new THREE.CylinderGeometry(0.03, 0.02, 0.2, 10), x, 0.1, z), '#3b2a1e']))]), T.plastic('#fff', { vc: true, rough: 0.5, coat: 0.4 }));
      sofa.position.set(0.9, 0, -1.05); room.add(sofa);
      const lamp = T.mesh(T.merge([[tr(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 24), 0, 0.02, 0), C.black], [tr(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 10), 0, 0.77, 0), C.black], [tr(new THREE.CylinderGeometry(0.16, 0.3, 0.34, 24, 1, true), 0, 1.6, 0), C.yellow]]), T.plastic('#fff', { vc: true, side: THREE.DoubleSide }));
      lamp.position.set(-0.45, 0, -1.2); room.add(lamp);
      const peg1 = mkPeg(C.blue, true), peg2 = mkPeg(C.orange, false); room.add(peg1, peg2);
      // el rollo de papel pintado y el panel de burbujas en la pared
      const roll = T.mesh(T.merge([[tr(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 24), 0, 0, 0, 0, 0, Math.PI / 2), '#9ed9c6'], [tr(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 10), 0, 0, 0, 0, 0, Math.PI / 2), '#f7f1e3']]), T.plastic('#fff', { vc: true }));
      room.add(roll);
      const wallWrap = new THREE.Group(); room.add(wallWrap);
      const ww = wrapSheet(16, 24, { pitch: 0.1, r: 0.045 }); ww.rotation.x = Math.PI / 2; ww.position.set(0, -1.2, 0); wallWrap.add(ww);   // gira alrededor del borde de arriba
      const sceneRoom = (t, mode) => {
        L.fit([0.35, 0.85, 0.6], 3.5, [0, 0.6, -0.8], 2.4); scene.environmentIntensity = 0.95; bgCol.set('#f3e6d3');
        const hop = (s) => Math.abs(Math.sin(t * 5 + s)) * 0.05;
        if (mode === 'idea') {
          peg1.position.set(-1.05, hop(0), -0.3); peg1.rotation.set(0, 0.5, 0); peg2.position.set(-0.25, hop(1.5), 0.1); peg2.rotation.set(0, -0.35, 0);
          roll.visible = true; const u = K.ease.out(K.seg(t, S[1] + 0.6, S[1] + 1.4)); roll.position.set(-0.65, 0.95 + 0.06 * Math.sin(t * 3), -0.05); roll.rotation.set(0, 0.2, 0.1 * Math.sin(t * 2)); roll.scale.setScalar(0.3 + 0.7 * u);
          wallWrap.visible = false;
          const k = K.seg(t, S[1], S[2], K.ease.inOut);
          return { p: [-0.2 + 0.4 * k, 1.25, 3.9 - 0.7 * k], a: [-0.2, 0.75, -0.6], fov: 44, focus: [-0.6, 0.7, 0], ap: 0.03 };
        }
        // nadie lo quiere: el panel de burbujas en la pared se despega y cae
        roll.visible = false; wallWrap.visible = true;
        const sad = K.seg(t, wordT(/nadie/i, S[3]), wordT(/nadie/i, S[3]) + 0.5);
        peg1.position.set(-1.25, 0, 0.2); peg1.rotation.set(0.25 * sad, 0.45, 0); peg2.position.set(-0.5, 0, 0.45); peg2.rotation.set(0.25 * sad, -0.2, 0);
        const fall = K.seg(t, E[3] - 0.6, E[3] + 0.3), fk = fall * fall;
        wallWrap.position.set(-0.2, 2.6 - 2.45 * fk, -1.58 + 0.9 * fk); wallWrap.rotation.set(-1.45 * K.ease.inOut(fall), 0, 0.15 * fall);
        ww.userData.set(() => [1, 0, 0]);
        const k = K.seg(t, S[3], S[4], K.ease.inOut);
        return { p: [0.3, 1.35 + 0.1 * k, 4.0 - 0.4 * k], a: [-0.2, 1.05, -0.8], fov: 46, focus: [-0.2, 1.2, -1.2], ap: 0.025 };
      };

      // ============================================================ C: dos cortinas de ducha que se juntan y nacen las burbujas
      const curtSet = new THREE.Group(); scene.add(curtSet);
      const curtain = (col) => {
        const g = new THREE.PlaneGeometry(1.5, 2.2, 40, 30), m = T.plastic(col, { rough: 0.25, opacity: 0.8, side: THREE.DoubleSide });
        const mesh = T.mesh(g, m); mesh.userData.p0 = g.attributes.position.array.slice(); return mesh;
      };
      const cA = curtain('#79c6ff'), cB = curtain('#ff9fd0'); curtSet.add(cA, cB);
      const rod = T.mesh(tr(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 12), 0, 2.45, 0, 0, 0, Math.PI / 2), T.plastic('#c8ccd2', { rough: 0.2 })); curtSet.add(rod);
      const RINGS = new THREE.InstancedMesh(new THREE.TorusGeometry(0.05, 0.012, 8, 20), T.plastic('#c8ccd2', { rough: 0.2 }), 20); RINGS.frustumCulled = false; curtSet.add(RINGS);
      const born = wrapSheet(14, 20, { pitch: 0.105, r: 0.042 }); born.rotation.x = Math.PI / 2; born.position.set(0, 1.25, 0.06); curtSet.add(born);
      const wave = (mesh, t, amp, seed, flat) => {
        const p = mesh.geometry.attributes.position, p0 = mesh.userData.p0;
        for (let i = 0; i < p.count; i++) { const x = p0[i * 3], y = p0[i * 3 + 1], fold = Math.sin(x * 9 + seed) * 0.08 * (1 - flat) + amp * Math.sin(t * 2 + y * 2 + x * 3 + seed) * (1.1 - y / 2.2) * 0.5; p.setZ(i, fold); }
        p.needsUpdate = true; mesh.geometry.computeVertexNormals();
      };
      const sceneCurtains = (t) => {
        L.fit([0.3, 0.8, 0.7], 3, [0, 1.2, 0], 2.6); scene.environmentIntensity = 1.0; bgCol.set('#f3e6d3');
        const tm = wordT(/burbujas/i, S[2]) - 0.15, join = K.ease.inOut(K.seg(t, S[2] + 0.1, S[2] + 1.6)), flat = K.seg(t, S[2] + 1.0, tm);
        cA.position.set(K.lerp(-1.6, -0.0, join), 1.25, -0.02 + 0.02 * join); cB.position.set(K.lerp(1.6, 0.0, join), 1.25, 0.02 - 0.02 * join);
        cA.scale.set(1 - 0.03 * flat, 1, 1); cB.scale.set(1 - 0.03 * flat, 1, 1);
        wave(cA, t, 0.15, 0, flat); wave(cB, t, 0.15, 2, flat);
        const fade = K.seg(t, tm + 0.6, tm + 1.4); cA.material.opacity = 0.8 * (1 - 0.6 * fade); cB.material.opacity = 0.8 * (1 - 0.6 * fade);
        for (let i = 0; i < 20; i++) { const side = i < 10 ? cA : cB, x = side.position.x + ((i % 10) / 9 - 0.5) * 1.4; K.place(RINGS, i, [x, 2.4, 0], [0, Math.PI / 2, 0]); } RINGS.instanceMatrix.needsUpdate = true;
        born.visible = t > tm - 0.05;
        born.userData.set((c) => { const tg = tm + 0.05 + 0.6 * (Math.hypot(c.x, c.z) / 1.3) + 0.15 * c.h; return [K.ease.outBack(K.seg(t, tg, tg + 0.35)), 0, 0]; });
        const k = K.seg(t, S[2], S[3], K.ease.inOut);
        return { p: [0.6 - 0.9 * k, 1.35, 3.6 - 0.6 * k], a: [0, 1.3, 0], fov: 44, focus: [0, 1.3, 0], ap: 0.025 };
      };

      // ============================================================ E: el invernadero
      const green = new THREE.Group(); scene.add(green);
      green.add(T.mesh(tr(new THREE.CircleGeometry(14, 48), 0, 0.003, 0, -Math.PI / 2), T.plastic('#7cc456', { rough: 0.7, coat: 0.2 }), { cast: false }));
      const GW = 2.4, GD = 3.2, GH = 1.2, frameM = T.plastic(C.white, { rough: 0.3 });
      const fparts = [];
      for (const x of [-GW / 2, GW / 2]) for (const z of [-GD / 2, 0, GD / 2]) fparts.push([tr(K.roundedBox(0.05, GH, 0.05, 0.01, 2), x, GH / 2, z), C.white]);
      for (const z of [-GD / 2, 0, GD / 2]) { for (const s of [-1, 1]) fparts.push([tr(K.roundedBox(0.05, Math.hypot(GW / 2, 0.6) + 0.04, 0.05, 0.01, 2), s * GW / 4, GH + 0.3, z, 0, 0, s * -Math.atan2(GW / 2, 0.6)), C.white]); }
      fparts.push([tr(K.roundedBox(0.06, 0.06, GD + 0.05, 0.01, 2), 0, GH + 0.6, 0), C.white]);
      for (const x of [-GW / 2, GW / 2]) fparts.push([tr(K.roundedBox(0.05, 0.05, GD, 0.01, 2), x, GH, 0), C.white]);
      green.add(T.mesh(T.merge(fparts), T.plastic('#fff', { vc: true })));
      const glassM = T.plastic('#dff4ff', { rough: 0.05, opacity: 0.18, side: THREE.DoubleSide }); glassM.depthWrite = false;
      for (const x of [-GW / 2, GW / 2]) green.add(T.mesh(tr(new THREE.PlaneGeometry(GD, GH), x, GH / 2, 0, 0, Math.PI / 2), glassM, { cast: false }));
      green.add(T.mesh(tr(new THREE.PlaneGeometry(GW, GH), 0, GH / 2, GD / 2), glassM, { cast: false }));
      const roofs = [-1, 1].map((s) => { const w = wrapSheet(Math.round(GD / 0.12), Math.round(Math.hypot(GW / 2, 0.6) / 0.12), { pitch: 0.12 }); const g = new THREE.Group(); w.rotation.y = Math.PI / 2; g.add(w); green.add(g); g.userData.s = s; return g; });
      // plantas en macetas
      const potGeo = T.merge([[tr(new THREE.CylinderGeometry(0.11, 0.08, 0.16, 18), 0, 0.08, 0), '#c8643c'], [tr(new THREE.CylinderGeometry(0.115, 0.115, 0.03, 18), 0, 0.16, 0), '#b4572f']]);
      const leafGeo = T.merge([[tr(new THREE.CylinderGeometry(0.012, 0.015, 0.3, 8), 0, 0.15, 0), '#3f8f3a'], [tr(new THREE.SphereGeometry(0.07, 14, 10), 0.06, 0.24, 0, 0, 0, 0, [1, 0.45, 0.6]), '#4fbf48'], [tr(new THREE.SphereGeometry(0.07, 14, 10), -0.06, 0.3, 0, 0, 0, 0, [1, 0.45, 0.6]), '#4fbf48'], [tr(new THREE.SphereGeometry(0.06, 14, 10), 0, 0.34, 0), '#ff6f91']]);
      const POTS = new THREE.InstancedMesh(potGeo, T.plastic('#fff', { vc: true }), 24), PLANTS = new THREE.InstancedMesh(leafGeo, T.plastic('#fff', { vc: true, rough: 0.45 }), 24);
      [POTS, PLANTS].forEach((m) => { m.castShadow = true; m.frustumCulled = false; green.add(m); });
      const PL = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) PL.push([(i - 1.5) * 0.48, (j - 2.5) * 0.48, K.hash(i, j)]);
      const sceneGreen = (t) => {
        L.fit([0.5, 0.8, 0.35], 4, [0, 0.5, 0], 2.8); scene.environmentIntensity = 1.0; bgCol.set('#bfe3f7');
        const on = K.ease.out(K.seg(t, S[4] + 0.3, S[4] + 1.4)), fail = K.seg(t, S[5], S[5] + 1.2, K.ease.inOut), slide = K.seg(t, S[5] + 0.5, S[6] - 0.1);
        roofs.forEach((g) => { const s = g.userData.s, a = Math.atan2(0.6, GW / 2); g.position.set(s * GW / 4 + s * 0.6 * slide * slide, GH + 0.33 + 2 * (1 - on) - 0.9 * slide * slide, 0); g.rotation.set(0, 0, s * -a + s * 0.6 * slide); g.children[0].userData.set((c) => [1, K.seg(t, S[5] + 0.2 + c.h * 0.8, S[5] + 0.3 + c.h * 0.8), 0]); });
        PL.forEach(([x, z, h], i) => { K.place(POTS, i, [x, 0, z], [0, h * 6, 0]); K.place(PLANTS, i, [x, 0.16, z], [0.9 * fail * (0.6 + 0.4 * h), h * 6, 0], [1, 1 - 0.35 * fail, 1]); });
        POTS.instanceMatrix.needsUpdate = true; PLANTS.instanceMatrix.needsUpdate = true;
        PLANTS.material.color.setRGB(1 - 0.1 * fail, 1 - 0.45 * fail, 1 - 0.7 * fail);
        const k = K.seg(t, S[4], S[6], K.ease.inOut), a = 0.7 - 0.9 * k;
        return { p: [5.2 * Math.sin(a), 2.6 + 0.4 * k, 5.2 * Math.cos(a)], a: [0, 0.75, 0], fov: 42, focus: [0, 0.8, 0], ap: 0.02 };
      };

      // ============================================================ F: un jarrón cae sobre las burbujas y no se rompe
      const fragile = new THREE.Group(); scene.add(fragile); fragile.position.y = 0.06;
      const pad = wrapSheet(16, 16); fragile.add(pad);
      fragile.add(T.mesh(tr(K.roundedBox(2.4, 0.04, 2.4, 0.03, 3), 0, -0.022, 0), T.plastic('#ff6f91', { rough: 0.3 }), { cast: false }));
      const vasePts = [[0, 0], [0.16, 0], [0.2, 0.05], [0.24, 0.2], [0.22, 0.36], [0.12, 0.5], [0.09, 0.62], [0.12, 0.7], [0.11, 0.71]].map(([x, y]) => new THREE.Vector2(x, y));
      const vase = T.mesh(new THREE.LatheGeometry(vasePts, 40), T.plastic('#4aa3ff', { rough: 0.08 })); fragile.add(vase);
      const band = T.mesh(tr(new THREE.TorusGeometry(0.235, 0.015, 8, 40), 0, 0.27, 0, Math.PI / 2), T.plastic(C.yellow)); vase.add(band);
      const cup = T.mesh(T.merge([[new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.13, 0.04], [0.15, 0.18], [0.14, 0.181]].map(([x, y]) => new THREE.Vector2(x, y)), 32), C.white], [tr(new THREE.TorusGeometry(0.05, 0.015, 8, 20), 0.15, 0.1, 0), C.white], [tr(new THREE.TorusGeometry(0.145, 0.01, 8, 32), 0, 0.12, 0, Math.PI / 2), C.red]]), T.plastic('#fff', { vc: true, side: THREE.DoubleSide }));
      fragile.add(cup);
      const drop = (t, t0, h, x, z) => { const ft = Math.sqrt(h / 4.9), u = t - t0; if (u < ft) return { y: h - 4.9 * Math.max(0, u) ** 2, imp: 0 }; const w = u - ft; return { y: 0.25 * Math.abs(Math.sin(w * 6)) * Math.exp(-w * 3.2), imp: Math.exp(-w * 5) }; };
      const sceneFragile = (t) => {
        L.fit([0.4, 0.85, 0.5], 2.2, [0, 0.3, 0], 2.8); scene.environmentIntensity = 1.0; bgCol.set('#ffe6c7');
        const v = drop(t, S[6] + 0.2, 2.6, -0.2, 0), c = drop(t, wordT(/proteger/i, S[6]) - 0.25, 2.4, 0.45, 0.25);
        vase.position.set(-0.25, v.y + 0.012, -0.05); vase.rotation.set(0.15 * Math.sin(t * 7) * v.imp, 0.6, 0.1 * Math.sin(t * 9) * v.imp);
        cup.position.set(0.45, c.y + 0.012, 0.3); cup.rotation.set(0, -0.6 + t * 0.3, 0.1 * c.imp);
        pad.userData.set((q) => { const dv = Math.hypot(q.x + 0.25, q.z + 0.05), dc = Math.hypot(q.x - 0.45, q.z - 0.3); return [1, 0, Math.max(v.imp * K.clamp(1 - dv / 0.35), c.imp * K.clamp(1 - dc / 0.25))]; });
        const k = K.seg(t, S[6], S[7], K.ease.inOut);
        return { p: [0.3 + 0.3 * k, 0.75 + 0.15 * k, 2.4 - 0.3 * k], a: [0.05, 0.42 - 0.08 * k, 0], fov: 42, focus: [0, 0.3, 0.1], ap: 0.03 };
      };

      // ============================================================ G: el ordenador antiguo se envuelve en burbujas
      const comp = new THREE.Group(); scene.add(comp);
      const reelGeo = T.merge([[tr(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), 0, 0, 0, Math.PI / 2), '#2b2f36'], [tr(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), 0, 0, 0.005, Math.PI / 2), '#d9dde3'],
        ...[0, 1, 2].map((k) => [tr(new THREE.CylinderGeometry(0.03, 0.03, 0.045, 12), 0.11 * Math.cos(k * 2.09), 0.11 * Math.sin(k * 2.09), 0.005, Math.PI / 2), '#d9dde3'])]);
      const cab = T.mesh(T.merge([[tr(K.roundedBox(1.0, 1.7, 0.6, 0.05, 3), 0, 0.85, 0), '#aeb6bf'], [tr(K.roundedBox(0.84, 0.62, 0.02, 0.03, 2), 0, 1.2, 0.3), '#e9edf1'], [tr(K.roundedBox(0.84, 0.5, 0.02, 0.03, 2), 0, 0.45, 0.3), '#3c4a5c']]), T.plastic('#fff', { vc: true, rough: 0.4 }));
      comp.add(cab);
      const REELS = new THREE.InstancedMesh(reelGeo, T.plastic('#fff', { vc: true, rough: 0.3 }), 2); REELS.frustumCulled = false; comp.add(REELS);
      const LEDS = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 2 }), 24); LEDS.frustumCulled = false; comp.add(LEDS);
      const desk = T.mesh(T.merge([[tr(K.roundedBox(1.1, 0.75, 0.55, 0.04, 3), 1.25, 0.375, 0.1), '#aeb6bf'], [tr(K.roundedBox(1.15, 0.05, 0.6, 0.02, 2), 1.25, 0.77, 0.1), '#e9edf1'], [tr(K.roundedBox(0.8, 0.04, 0.25, 0.015, 2), 1.25, 0.81, 0.2, 0.15), '#3c4a5c']]), T.plastic('#fff', { vc: true, rough: 0.4 }));
      comp.add(desk);
      const cw = [0, 1, 2].map((k) => { const w = wrapSheet(10, 18, { pitch: 0.12 }); const g = new THREE.Group(); w.rotation.x = Math.PI / 2; g.add(w); comp.add(g); return g; });
      const box = T.mesh(T.merge([[tr(K.roundedBox(1.3, 0.04, 0.9, 0.01, 2), 0, 0, 0), '#c9935a'], [tr(K.roundedBox(0.2, 0.045, 0.92, 0.01, 2), 0, 0.002, 0), '#e8d6a8']]), T.plastic('#fff', { vc: true, rough: 0.7, coat: 0.1 })); comp.add(box);
      const sceneComp = (t) => {
        L.fit([0.3, 0.85, 0.6], 3, [0.4, 0.8, 0], 2.6); scene.environmentIntensity = 0.95; bgCol.set('#e7ecf5');
        REELS.count = 2; [-0.2, 0.2].forEach((x, i) => K.place(REELS, i, [x, 1.25, 0.32], [0, 0, t * (i ? -3 : 3)])); REELS.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 24; i++) { const on = K.hash(i, Math.floor(t * 6)) > 0.5; K.place(LEDS, i, [-0.33 + (i % 8) * 0.095, 0.62 - Math.floor(i / 8) * 0.12, 0.32], null, on ? 1 : 0.3); LEDS.setColorAt(i, new THREE.Color(['#ff5a4f', '#ffd24a', '#5ee37a'][i % 3])); }
        LEDS.instanceMatrix.needsUpdate = true; LEDS.instanceColor.needsUpdate = true;
        const tw = wordT(/ordenadores/i, S[7]) - 0.35, faces = [[0, 0.33, 0], [-0.53, 0, Math.PI / 2], [0.53, 0, -Math.PI / 2]];
        cw.forEach((g, i) => { const u = K.ease.out(K.seg(t, tw + i * 0.35, tw + i * 0.35 + 0.9)), [x, z, ry] = faces[i]; g.position.set(x + (i ? 0 : 0), -1.08 + 1.94 * u, z + (i ? 0 : 0.03)); g.rotation.set(0, ry, 0); g.children[0].position.set(0, 0, 0); g.visible = u > 0.01; g.scale.set(i ? 0.6 : 1.0, 1, 1); });
        const bu = K.ease.inOut(K.seg(t, E[7] - 0.4, E[7] + 0.4)); box.position.set(0, 5 - 3.25 * bu, 0); box.visible = bu > 0;
        const k = K.seg(t, S[7], S[8], K.ease.inOut);
        return { p: [1.7 - 0.6 * k, 1.7 + 0.2 * k, 4.4 - 0.3 * k], a: [0.5, 0.9, 0], fov: 46, focus: [0.3, 1, 0.3], ap: 0.02 };
      };

      // ============================================================ H: un invento que da la vuelta al mundo
      const world = new THREE.Group(); scene.add(world);
      const N = K.noise(5);
      const earthTex = K.canvasTex(512, 256, (ctx) => {
        const img = ctx.createImageData(512, 256);
        for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) { const lat = (y / 256 - 0.5) * Math.PI, n = N.fbm(Math.cos(x / 512 * 6.283) * 1.6, Math.sin(x / 512 * 6.283) * 1.6, lat * 1.4, 4) + 0.1 * Math.cos(lat * 2); const land = n > 0.08, ice = Math.abs(lat) > 1.3, k = (y * 512 + x) * 4;
          const c = ice ? [245, 248, 252] : land ? [104, 196, 92] : [44, 138, 226]; img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255; }
        ctx.putImageData(img, 0, 0);
      }, { data: true });
      const earth = T.mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshPhysicalMaterial({ map: earthTex, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.1 })); earth.position.y = 1.4; world.add(earth);
      const pkgGeo = T.merge([[K.roundedBox(0.16, 0.12, 0.12, 0.015, 2), '#c9935a'], [tr(K.roundedBox(0.035, 0.125, 0.125, 0.008, 2), 0, 0, 0), '#e8d6a8']]);
      const PKG = new THREE.InstancedMesh(pkgGeo, T.plastic('#fff', { vc: true, rough: 0.6, coat: 0.2 }), 60); PKG.castShadow = true; PKG.frustumCulled = false; world.add(PKG);
      const ORB = Array.from({ length: 60 }, (_, i) => { const r = K.rng(700 + i); return { r: r.range(1.25, 1.7), inc: r.range(-1.2, 1.2), ph: r.range(0, 6.3), sp: r.range(0.4, 0.9) * (r() > 0.5 ? 1 : -1), t0: r.range(0, 1.2) }; });
      const sceneWorld = (t) => {
        L.fit([0.4, 0.8, 0.6], 2.5, [0, 1.4, 0], 2.8); scene.environmentIntensity = 1.0; bgCol.set('#bfe3f7');
        earth.rotation.set(0.35, t * 0.35, 0);
        ORB.forEach((o, i) => { const g = K.ease.outBack(K.seg(t, S[8] + o.t0, S[8] + o.t0 + 0.4)), a = o.ph + t * o.sp, p = new THREE.Vector3(Math.cos(a) * o.r, 0, Math.sin(a) * o.r).applyAxisAngle(new THREE.Vector3(1, 0, 0), o.inc); K.place(PKG, i, [p.x, p.y + 1.4, p.z], [a, a * 0.7, 0], g); });
        PKG.instanceMatrix.needsUpdate = true;
        const k = K.seg(t, S[8], S[9], K.ease.inOut);
        return { p: [0.4 * k, 1.5 + 0.3 * k, 4.6 - 0.5 * k], a: [0, 1.4, 0], fov: 44, focus: [0, 1.4, 0.8], ap: 0.02 };
      };

      // ============================================================ montaje
      const SCENES = [
        { t0: 0, run: (t) => sceneHero(t, false), sets: [heroSet, studio] },
        { t0: S[1] - 0.1, run: (t) => sceneRoom(t, 'idea'), sets: [room] },
        { t0: S[2] - 0.1, run: sceneCurtains, sets: [curtSet, studio] },
        { t0: S[3] - 0.1, run: (t) => sceneRoom(t, 'fail'), sets: [room] },
        { t0: S[4] - 0.1, run: sceneGreen, sets: [green] },
        { t0: S[6] - 0.1, run: sceneFragile, sets: [fragile, studio] },
        { t0: S[7] - 0.1, run: sceneComp, sets: [comp, studio] },
        { t0: S[8] - 0.1, run: sceneWorld, sets: [world, studio] },
        { t0: S[9] - 0.1, run: (t) => sceneHero(t, true), sets: [heroSet, studio] },
      ];
      const ALL = [studio, heroSet, room, curtSet, green, fragile, comp, world];
      // marcas grandes: ✗ y ✓
      const mark = (ctx, W, H, ok, k) => {
        if (k <= 0) return; const s = W * 0.2 * (0.6 + 0.4 * K.ease.outBack(Math.min(1, k * 1.6))), y = H * 0.22;
        ctx.save(); ctx.globalAlpha = Math.min(1, k * 3); ctx.translate(W / 2, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 0, 7); ctx.fillStyle = ok ? '#22a34a' : '#e3242b'; ctx.fill(); ctx.lineWidth = s * 0.06; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.beginPath(); if (ok) { ctx.moveTo(-s * 0.28, 0); ctx.lineTo(-s * 0.06, s * 0.22); ctx.lineTo(s * 0.3, -s * 0.22); } else { ctx.moveTo(-s * 0.24, -s * 0.24); ctx.lineTo(s * 0.24, s * 0.24); ctx.moveTo(s * 0.24, -s * 0.24); ctx.lineTo(-s * 0.24, s * 0.24); }
        ctx.lineWidth = s * 0.13; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
      };
      const badge = (ctx, W, H, text, k, y = 0.09) => {
        if (k <= 0) return; const size = Math.round(W * 0.06); ctx.save(); ctx.globalAlpha = Math.min(1, k * 3); ctx.font = `900 ${size}px "Montserrat", "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(text).width + size * 1.4, h = size * 1.9, x = W / 2, yy = H * y + (1 - K.ease.outBack(Math.min(1, k * 1.5))) * -40;
        ctx.beginPath(); ctx.roundRect(x - w / 2, yy - h / 2, w, h, h / 2); ctx.fillStyle = C.caption; ctx.fill(); ctx.lineWidth = size * 0.16; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.fillText(text, x, yy + size * 0.05); ctx.restore();
      };
      const tNadie = wordT(/nadie/i, S[3]), tTampoco = wordT(/tampoco/i, S[5]), tPerfecto = wordT(/perfecto/i, S[6]);
      return {
        update(t) {
          const sc = T.sceneAt(SCENES, t);
          ALL.forEach((g) => { g.visible = sc.sets.includes(g); });
          const c = sc.run(t);
          K.look(camera, c.p, c.a, c.fov); K.focus(camera, c.focus, c.ap);
        },
        overlay(ctx, t, W2, H) {
          caps.draw(ctx, t, W2, H);
          badge(ctx, W2, H, 'COSAS DE CADA DÍA', K.seg(t, 0.2, 0.5) * (1 - K.seg(t, S[1] - 0.4, S[1] - 0.1)));
          badge(ctx, W2, H, 'COSAS DE CADA DÍA', K.seg(t, S[9], S[9] + 0.3));
          const k1 = K.seg(t, S[1] + 0.3, S[1] + 0.5) * (1 - K.seg(t, S[2] - 0.4, S[2] - 0.1));
          T.counter(ctx, W2, H, '1957', k1, { y: 0.16 });
          mark(ctx, W2, H, false, K.seg(t, tNadie, tNadie + 0.2) * (1 - K.seg(t, S[4] - 0.3, S[4] - 0.05)));
          mark(ctx, W2, H, false, K.seg(t, tTampoco, tTampoco + 0.2) * (1 - K.seg(t, S[6] - 0.3, S[6] - 0.05)));
          mark(ctx, W2, H, true, K.seg(t, tPerfecto, tPerfecto + 0.2) * (1 - K.seg(t, S[7] - 0.3, S[7] - 0.05)));
        },
      };
    },

    sound(k) {
      const r = globalThis.K.rng(9), L = VO.lines.map((l) => l.speech[0]);
      k.music('pulse', 0, D, { bpm: 104, gain: 0.5, chords: [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'F4']] });
      // las burbujas explotando (gancho y final)
      for (let i = 0; i < 26; i++) k.play('pop', 0.6 + i * 0.11 + r() * 0.05, { gain: 0.35 + r() * 0.2, f: 500 + r() * 700, pan: r() - 0.5 });
      for (let i = 0; i < 24; i++) k.play('pop', L[9] + i * 0.1 + r() * 0.05, { gain: 0.3 + r() * 0.2, f: 500 + r() * 700, pan: r() - 0.5 });
      k.play('whoosh', L[1] - 0.15, { gain: 0.3 }); k.play('ding', L[1] + 0.35, { gain: 0.4, f: 'E6' });
      // las cortinas se juntan y nacen las burbujas
      k.play('swish', L[2] + 0.2, { gain: 0.4 }); k.play('swish', L[2] + 0.9, { gain: 0.3 });
      k.withMinor(() => { for (let t = L[2] + 1.8; t < L[2] + 3.0; t += 0.04 + r() * 0.05) k.play('blip', t, { gain: 0.35, f: 900 + r() * 1200, type: 'sine', dur: 0.05 }); });
      // fracasos
      k.play('error', L[3] + 0.5, { gain: 0.45 }); k.play('thud', L[4] - 0.4, { gain: 0.4, f: 80 });
      k.play('whoosh', L[4] - 0.15, { gain: 0.3 }); k.play('error', L[5] + 0.1, { gain: 0.45 });
      // el jarrón y la taza caen sobre las burbujas
      k.play('whoosh', L[6] + 0.2, { gain: 0.25 }); k.play('thud', L[6] + 0.93, { gain: 0.35, f: 120 }); k.play('thud', L[6] + 2.1, { gain: 0.3, f: 140 });
      k.play('success', L[6] + 1.6, { gain: 0.4, f: 'C6' });
      // el ordenador
      k.play('boot', L[7], { gain: 0.25 }); for (let i = 0; i < 3; i++) k.play('swish', L[7] + 0.4 + i * 0.35, { gain: 0.3 }); k.play('stamp', L[8] - 0.2, { gain: 0.4 });
      // el mundo
      k.play('whoosh', L[8] - 0.15, { gain: 0.3 }); k.play('sparkle', L[8] + 0.5, { gain: 0.5 }); k.play('success', L[9] - 0.2, { gain: 0.35, f: 'G6' });
    },
  });
}
