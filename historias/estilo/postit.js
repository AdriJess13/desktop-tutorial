{
  // ---------------------------------------------------------------- Cosas de cada día #2: las notas adhesivas
  const VO = /*@@VO_POSTIT@@*/;
  const S = VO.lines.map((l) => l.speech[0]);
  const E = VO.lines.map((l) => l.speech[1]);
  const D = VO.duration;
  const NOTE = '#ffe066', NOTE_COLS = ['#ffe066', '#ff8fb8', '#7fd3ff', '#9be27a', '#ffb05c'];

  registerStyle({
    id: 'toy-postit', name: 'Juguete 3D', topic: 'Las notas adhesivas nacieron de un pegamento que salió mal',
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
      const vcMat = (o = {}) => T.plastic('#fff', { vc: true, ...o });

      // ------------------------------------------------------------ una nota que se curva al despegarse (la tira de pegamento está en el borde de atrás, z = -size/2)
      const paperMat = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.75, clearcoat: 0.1, side: THREE.DoubleSide });
      const makeNote = (size, col) => {
        const g = new THREE.PlaneGeometry(size, size, 2, 24); g.rotateX(-Math.PI / 2);
        const p0 = g.attributes.position.array.slice(), m = T.mesh(g, paperMat(col));
        // curl: curvatura (rad por unidad) que empieza a contar desde la tira de pegamento
        m.userData.curl = (c, from = 0) => {
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const x = p0[i * 3], d = p0[i * 3 + 2] + size / 2, e = Math.max(0, d - from * size);
            let y = 0, z = d;
            if (Math.abs(c) > 1e-4 && e > 0) { y = (1 - Math.cos(c * e)) / c; z = d - e + Math.sin(c * e) / c; }
            p.setXYZ(i, x, y, z - size / 2);
          }
          p.needsUpdate = true; g.computeVertexNormals();
        };
        m.userData.curl(0); return m;
      };

      // ------------------------------------------------------------ estudio (suelo + fondo curvo), como en las burbujas
      const studio = new THREE.Group(); scene.add(studio);
      const floorMat = T.plastic('#f3e6d3', { rough: 0.55, coat: 0.3 });
      studio.add(T.mesh(tr(new THREE.PlaneGeometry(60, 60), 0, 0, 0, -Math.PI / 2), floorMat, { cast: false }));
      const sweep = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 60, 40, 1, true, Math.PI, Math.PI / 2), floorMat); sweep.rotation.z = Math.PI / 2; sweep.position.set(0, 6, -12); sweep.receiveShadow = true; studio.add(sweep);
      studio.add(T.mesh(tr(new THREE.PlaneGeometry(60, 30), 0, 21, -18), floorMat, { cast: false }));

      // muñequitos de clavija
      const pegGeo = (body, o = {}) => {
        const parts = [[tr(new THREE.CapsuleGeometry(0.16, 0.34, 6, 18), 0, 0.33, 0), body], [tr(new THREE.SphereGeometry(0.15, 24, 16), 0, 0.76, 0), o.skin || '#f5c9a2'],
          [tr(new THREE.SphereGeometry(0.155, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), 0, 0.79, -0.01), o.hair || '#2b2b2b'],
          [tr(new THREE.SphereGeometry(0.02, 10, 8), -0.05, 0.78, 0.135), C.ink], [tr(new THREE.SphereGeometry(0.02, 10, 8), 0.05, 0.78, 0.135), C.ink]];
        if (o.mouth) parts.push([tr(new THREE.SphereGeometry(0.028, 12, 8), 0, 0.7, 0.14, 0, 0, 0, [1, 0.8, 0.5]), '#7a2b2b']);
        if (o.collar) parts.push([tr(new THREE.TorusGeometry(0.12, 0.03, 8, 24), 0, 0.6, 0, Math.PI / 2), C.white]);
        if (o.coat) parts.push([tr(K.roundedBox(0.3, 0.05, 0.02, 0.01, 2), 0, 0.5, 0.155), '#cfd8e3'], [tr(new THREE.SphereGeometry(0.018, 8, 6), 0, 0.4, 0.158), '#9aa6b5'], [tr(new THREE.SphereGeometry(0.018, 8, 6), 0, 0.3, 0.158), '#9aa6b5']);
        if (o.glasses) for (const s of [-1, 1]) parts.push([tr(new THREE.TorusGeometry(0.035, 0.008, 6, 16), s * 0.05, 0.785, 0.145), C.ink]);
        return T.merge(parts);
      };
      const pegMat = vcMat({ rough: 0.35 });
      const mkPeg = (body, o) => T.mesh(pegGeo(body, o), pegMat);

      // tubo de pegamento
      const tubeGeo = T.merge([[tr(new THREE.CylinderGeometry(0.075, 0.075, 0.36, 24), 0, 0.18, 0), C.white], [tr(new THREE.CylinderGeometry(0.077, 0.077, 0.16, 24), 0, 0.19, 0), C.yellow],
        [tr(K.roundedBox(0.16, 0.03, 0.04, 0.01, 2), 0, 0.0, 0), '#d9d9d9'], [tr(new THREE.CylinderGeometry(0.03, 0.06, 0.05, 20), 0, 0.385, 0), C.white], [tr(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 20), 0, 0.45, 0), C.red]]);

      // ============================================================ A y H: el bloc de notas
      const heroSet = new THREE.Group(); scene.add(heroSet); heroSet.position.y = 0.04;
      heroSet.add(T.mesh(tr(K.roundedBox(3.2, 0.04, 3.2, 0.03, 3), 0, -0.02, 0), T.plastic('#3b8fe8', { rough: 0.3 }), { cast: false }));
      const PS = 0.76, PH = 0.14;
      const padParts = []; for (let i = 0; i < 14; i++) padParts.push([tr(K.roundedBox(PS, PH / 14 - 0.0015, PS, 0.004, 1), 0, (i + 0.5) * PH / 14, 0), i % 2 ? '#ffe36e' : '#f7d94f']);
      const pad = T.mesh(T.merge(padParts), vcMat({ rough: 0.7, coat: 0.15 })); heroSet.add(pad);
      const heroNote = makeNote(PS, NOTE); const heroHolder = new THREE.Group(); heroHolder.add(heroNote); heroSet.add(heroHolder);
      // un lápiz al lado
      const pencil = T.mesh(T.merge([[tr(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 6), 0, 0, 0), C.orange], [tr(new THREE.ConeGeometry(0.035, 0.1, 6), 0, 0.5, 0), '#f1d3a3'], [tr(new THREE.ConeGeometry(0.012, 0.035, 8), 0, 0.535, 0), C.ink], [tr(new THREE.CylinderGeometry(0.036, 0.036, 0.06, 12), 0, -0.48, 0), '#c0c4c9'], [tr(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 12), 0, -0.54, 0), C.pink]]), vcMat());
      pencil.rotation.set(Math.PI / 2, 0, 0.5); pencil.position.set(0.75, 0.035, 0.15); heroSet.add(pencil);
      const heroCam = { p: [0.0, 2.3, 2.5], a: [0, 0.0, 0.1] };
      // la nota vuela hacia la cámara y se queda pegada delante
      const flyEnd = (() => { const p = new THREE.Vector3(...heroCam.p), a = new THREE.Vector3(...heroCam.a), d = a.clone().sub(p).normalize(); return { pos: p.clone().add(d.multiplyScalar(2.6)).sub(heroSet.position), rx: Math.atan2(-(a.z - p.z), (p.y - a.y)) }; })();
      const sceneHero = (t, end) => {
        L.fit([0.4, 0.9, 0.5], 2.5, [0, 0, 0], 2.8); scene.environmentIntensity = 1.0; bgCol.set('#bfe3f7');
        let fly, curl;
        if (!end) {
          const peel = K.ease.inOut(K.seg(t, 0.7, 1.7)), tf = wordT(/pegamento/i, 0) - 0.2;
          fly = K.ease.inOut(K.seg(t, tf, tf + 0.7)); curl = 3.2 * peel * (1 - fly) + 0.25 * fly;
        } else {
          fly = 1 - K.ease.inOut(K.seg(t, S[9] + 0.1, S[9] + 0.9)); curl = 0.25 * fly + 1.4 * Math.max(0, Math.sin(Math.PI * K.seg(t, S[9] + 0.9, S[9] + 1.5))) * 0.3;
        }
        heroNote.userData.curl(curl, 0.1);
        const base = [0, PH + 0.002, 0], wob = Math.sin(t * 3) * 0.04 * fly * (end ? 0 : 1);
        heroHolder.position.set(K.lerp(base[0], flyEnd.pos.x, fly), K.lerp(base[1], flyEnd.pos.y, fly) + 0.15 * Math.sin(Math.PI * fly), K.lerp(base[2], flyEnd.pos.z, fly));
        heroHolder.rotation.set(flyEnd.rx * fly, 0.35 * Math.sin(Math.PI * fly) + wob, -0.12 * fly);
        const k = K.seg(t, end ? S[9] : 0, end ? D : S[1], K.ease.inOut);
        return end ? { p: [0.15 * k, 2.3 + 0.3 * k, 2.5 + 0.2 * k], a: [0, 0, 0.1], fov: 40, focus: [0, 0.1, 0], ap: 0.03 }
          : { p: [0.2 - 0.2 * k, 2.3, 2.5], a: heroCam.a, fov: 40, focus: [0, 0.1, 0.1], ap: 0.03 };
      };

      // ============================================================ B: el laboratorio de 1968
      const lab = new THREE.Group(); scene.add(lab);
      const tiles = K.canvasTex(256, 256, (ctx) => { ctx.fillStyle = '#e9f7f1'; ctx.fillRect(0, 0, 256, 256); ctx.strokeStyle = '#bfe0d3'; ctx.lineWidth = 6; for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 64, 0); ctx.lineTo(i * 64, 256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * 64); ctx.lineTo(256, i * 64); ctx.stroke(); } }, { repeat: [8, 4] });
      lab.add(T.mesh(tr(new THREE.PlaneGeometry(10, 5), 0, 2.5, -1.2), new THREE.MeshPhysicalMaterial({ map: tiles, roughness: 0.4, clearcoat: 0.5 }), { cast: false }));
      lab.add(T.mesh(tr(new THREE.PlaneGeometry(10, 7), 0, 0.002, 2.2, -Math.PI / 2), T.plastic('#8fd1c2', { rough: 0.5, coat: 0.5 }), { cast: false }));
      const table = T.mesh(T.merge([[tr(K.roundedBox(2.6, 0.08, 1.0, 0.03, 3), 0, 0.86, 0), '#f4f2ee'], ...[-1.2, 1.2].flatMap((x) => [-0.4, 0.4].map((z) => [tr(new THREE.CylinderGeometry(0.035, 0.035, 0.82, 12), x, 0.41, z), '#9aa3ad']))]), vcMat({ rough: 0.35 }));
      table.position.set(0, 0, -0.5); lab.add(table);
      const glassMat = T.plastic('#e6f6ff', { rough: 0.03, opacity: 0.35, side: THREE.DoubleSide }); glassMat.depthWrite = false;
      const flask = (x, z, col, h = 0.32) => {
        const g = new THREE.Group(); g.position.set(x, 0.9, z); lab.add(g);
        const pts = [[0, 0], [0.12, 0], [0.13, 0.03], [0.13, h * 0.45], [0.05, h * 0.75], [0.045, h], [0.055, h + 0.01]].map(([a, b]) => new THREE.Vector2(a, b));
        g.add(T.mesh(new THREE.LatheGeometry(pts, 32), glassMat, { cast: false }));
        const liq = T.mesh(new THREE.LatheGeometry([[0, 0.005], [0.115, 0.005], [0.12, 0.03], [0.12, h * 0.42], [0, h * 0.42]].map(([a, b]) => new THREE.Vector2(a, b)), 32), T.plastic(col, { rough: 0.1, emissive: col, emissiveIntensity: 0.25 }));
        g.add(liq); return g;
      };
      flask(-1.0, -0.65, '#ff5fa2'); flask(-0.72, -0.75, '#5fd0ff', 0.4); flask(0.95, -0.7, '#a6e34a', 0.28);
      const BUB = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 10, 8), T.plastic('#ffffff', { rough: 0.05, opacity: 0.8 }), 18); BUB.frustumCulled = false; lab.add(BUB);
      const chemist = mkPeg('#f4f6f8', { coat: true, glasses: true, hair: '#7a5233' }); chemist.position.set(-0.55, 0, 0.35); lab.add(chemist);
      const labTube = T.mesh(tubeGeo, vcMat()); lab.add(labTube);
      const blockR = T.mesh(K.roundedBox(0.3, 0.3, 0.3, 0.04, 3), T.plastic(C.red)), blockB = T.mesh(K.roundedBox(0.3, 0.3, 0.3, 0.04, 3), T.plastic(C.blue)); lab.add(blockR, blockB);
      const glob = T.mesh(tr(new THREE.SphereGeometry(0.06, 16, 10), 0, 0, 0, 0, 0, 0, [1.4, 0.35, 1.4]), T.plastic('#f5f7ff', { rough: 0.05, opacity: 0.85 })); lab.add(glob);
      const tPegaba = wordT(/^PEGABA/i, S[2]), tDespega = wordT(/despegaba/i, S[2]), tFloj = wordT(/flojísimo/i, S[2]);
      const sceneLab = (t) => {
        L.fit([0.35, 0.85, 0.6], 3, [0, 0.8, -0.3], 2.6); scene.environmentIntensity = 0.95; bgCol.set('#e9f7f1');
        chemist.position.y = Math.abs(Math.sin(t * 5)) * 0.04 * (t < S[2] ? 1 : 0.3); chemist.rotation.set(0, 0.35, 0);
        for (let i = 0; i < 18; i++) { const f = i % 3, u = (t * 0.6 + K.hash(i, 3)) % 1, x = [-1.0, -0.72, 0.95][f], z = [-0.65, -0.75, -0.7][f], hh = [0.32, 0.4, 0.28][f]; K.place(BUB, i, [x + 0.02 * Math.sin(i + t * 4), 0.9 + hh * 0.42 + u * hh * 0.9, z], null, u < 0.95 ? 1 - u * 0.5 : 0); }
        BUB.instanceMatrix.needsUpdate = true;
        // el tubo aprieta una gota de pegamento sobre el bloque rojo
        const squeeze = K.seg(t, S[1] + 2.4, S[1] + 3.0) * (1 - K.seg(t, S[1] + 3.4, S[1] + 3.8));
        labTube.position.set(0.12 - 0.04 * squeeze, 1.22, -0.32); labTube.rotation.set(0, 0, Math.PI * 0.82); labTube.scale.set(1 + 0.25 * squeeze, 1 - 0.15 * squeeze, 1 + 0.25 * squeeze);
        const gk = K.ease.outBack(K.seg(t, S[1] + 2.8, S[1] + 3.4));
        // el bloque azul baja, se pega, sube con el rojo... y el rojo se cae
        const down = K.ease.inOut(K.seg(t, S[2] + 0.1, S[2] + 0.8)), up = K.ease.inOut(K.seg(t, tPegaba + 0.1, tPegaba + 0.8)), drop = K.seg(t, tDespega - 0.05, tDespega + 0.35);
        const yR0 = 0.9 + 0.15, by = K.lerp(1.75, yR0 + 0.3 + 0.012, down) + 0.5 * up;
        blockB.position.set(0.25, by, -0.5); blockB.rotation.set(0, 0.2, 0.04 * Math.sin(t * 2) * up);
        const stuck = up > 0 && drop <= 0, ry = stuck ? by - 0.3 - 0.012 : (drop > 0 ? Math.max(yR0, by - 0.3 - 0.012 - 4.9 * (drop * 0.4) ** 2 * 6) : yR0);
        const bounce = drop >= 1 ? 0.06 * Math.abs(Math.sin((t - tDespega - 0.35) * 9)) * Math.exp(-(t - tDespega - 0.35) * 4) : 0;
        blockR.position.set(0.25, ry + bounce, -0.5); blockR.rotation.set(0, 0.2, drop > 0 ? 0.25 * Math.sin(Math.PI * Math.min(1, drop * 1.2)) : 0);
        glob.position.set(0.25, (down < 0.99 ? yR0 + 0.152 : (stuck ? ry + 0.152 : yR0 + 0.152)), -0.5); glob.scale.setScalar(gk * (down > 0.99 ? 0.7 : 1)); glob.visible = gk > 0.01 && !(down > 0.99 && !stuck && drop > 0);
        const k = K.seg(t, S[1], S[3], K.ease.inOut), close = K.ease.inOut(K.seg(t, S[2] - 0.6, S[2] + 0.4));
        return { p: [K.lerp(-0.3, 0.55, close), K.lerp(1.75, 1.45, close), K.lerp(4.3, 2.1, close) - 0.2 * k], a: [K.lerp(-0.2, 0.25, close), K.lerp(0.85, 1.2, close), -0.3], fov: 44, focus: [K.lerp(-0.3, 0.25, close), 1.1, -0.4], ap: 0.025 };
      };

      // ============================================================ C: años en la estantería, cogiendo polvo
      const shelfSet = new THREE.Group(); scene.add(shelfSet);
      shelfSet.add(T.mesh(tr(new THREE.PlaneGeometry(10, 6), 0, 3, -0.4), T.plastic('#f6e7c8', { rough: 0.8, coat: 0.1 }), { cast: false }));
      shelfSet.add(T.mesh(tr(new THREE.PlaneGeometry(10, 6), 0, 0.002, 2, -Math.PI / 2), T.plastic('#b9814f', { rough: 0.45, coat: 0.6 }), { cast: false }));
      const shelf = T.mesh(T.merge([[tr(K.roundedBox(1.6, 0.06, 0.4, 0.02, 2), 0, 1.0, -0.2), '#a8743f'], [tr(K.roundedBox(0.05, 0.18, 0.3, 0.01, 2), -0.6, 0.92, -0.25), '#7c5530'], [tr(K.roundedBox(0.05, 0.18, 0.3, 0.01, 2), 0.6, 0.92, -0.25), '#7c5530']]), vcMat({ rough: 0.55 }));
      shelfSet.add(shelf);
      const shelfTube = T.mesh(tubeGeo, vcMat()); shelfTube.rotation.set(0, 0, Math.PI / 2); shelfTube.position.set(0.05, 1.105, -0.15); shelfSet.add(shelfTube);
      const jar = T.mesh(T.merge([[tr(new THREE.CylinderGeometry(0.09, 0.09, 0.2, 20), 0, 0.1, 0), '#b8d8ff'], [tr(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 20), 0, 0.22, 0), C.green]]), vcMat()); jar.position.set(-0.45, 1.03, -0.2); shelfSet.add(jar);
      const books = T.mesh(T.merge([[tr(K.roundedBox(0.07, 0.28, 0.22, 0.01, 2), 0.38, 1.17, -0.22), C.purple], [tr(K.roundedBox(0.07, 0.24, 0.22, 0.01, 2), 0.46, 1.15, -0.22), C.teal], [tr(K.roundedBox(0.07, 0.26, 0.22, 0.01, 2), 0.54, 1.16, -0.22, 0, 0, -0.18), C.orange]]), vcMat()); shelfSet.add(books);
      const DUST = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 6, 5), T.plastic('#9a958c', { rough: 0.9, coat: 0 }), 220); DUST.frustumCulled = false; shelfSet.add(DUST);
      const DP = Array.from({ length: 220 }, (_, i) => { const r = K.rng(900 + i), onTube = i < 120; return onTube ? [0.05 + r.range(-0.2, 0.25), 1.105 + 0.07 + r.range(-0.01, 0.01), -0.15 + r.range(-0.04, 0.04), r()] : [r.range(-0.75, 0.75), 1.032, -0.2 + r.range(-0.17, 0.17), r()]; });
      // el calendario de pared: las hojas pasan, de 1968 a 1974
      const YEARS = ['1968', '1969', '1970', '1971', '1972', '1973', '1974'];
      const pageTex = YEARS.map((y) => K.canvasTex(256, 320, (ctx) => { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 256, 320); ctx.fillStyle = '#e3242b'; ctx.fillRect(0, 0, 256, 70); ctx.fillStyle = '#ffffff'; ctx.font = '800 40px Montserrat, Arial'; ctx.textAlign = 'center'; ctx.fillText('AÑO', 128, 50); ctx.fillStyle = '#14171c'; ctx.font = '900 88px Montserrat, Arial'; ctx.fillText(y, 128, 200); ctx.fillStyle = '#c7ccd2'; for (let i = 0; i < 4; i++) ctx.fillRect(40, 236 + i * 18, 176, 7); }));
      const cal = new THREE.Group(); cal.position.set(-0.45, 1.75, -0.38); shelfSet.add(cal);
      cal.add(T.mesh(K.roundedBox(0.5, 0.06, 0.04, 0.015, 2), T.plastic(C.ink)));
      const pages = pageTex.map((tex, i) => { const g = new THREE.Group(); const m = T.mesh(tr(new THREE.PlaneGeometry(0.46, 0.575), 0, -0.29, 0), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.8 }), { cast: false }); g.add(m); g.position.set(0, -0.02, 0.025 + (YEARS.length - i) * 0.0015); cal.add(g); return g; });
      const sceneShelf = (t) => {
        L.fit([0.3, 0.8, 0.7], 2.5, [0, 1.1, -0.2], 2.4); scene.environmentIntensity = 0.9; bgCol.set('#f6e7c8');
        const u = K.seg(t, S[3] - 0.1, E[3] + 0.3);
        DP.forEach((d, i) => K.place(DUST, i, [d[0], d[1], d[2]], null, K.ease.out(K.seg(u, d[3] * 0.75, d[3] * 0.75 + 0.2)) * (0.7 + 0.6 * K.hash(i, 1))));
        DUST.instanceMatrix.needsUpdate = true;
        shelfTube.material.color.setScalar(1 - 0.35 * u);
        pages.forEach((g, i) => { const tf = S[3] + 0.15 + i * 0.42, f = K.ease.inOut(K.seg(t, tf, tf + 0.35)); g.rotation.x = i < YEARS.length - 1 ? -2.2 * f : 0; g.visible = f < 0.999 || i === YEARS.length - 1; });
        const k = K.seg(t, S[3], S[4], K.ease.inOut);
        return { p: [-0.1 + 0.15 * k, 1.35 + 0.05 * k, 2.3 - 0.35 * k], a: [-0.15, 1.35, -0.3], fov: 44, focus: [0, 1.2, -0.2], ap: 0.025 };
      };

      // ============================================================ D y E: el coro de la iglesia
      const choir = new THREE.Group(); scene.add(choir);
      choir.add(T.mesh(tr(new THREE.PlaneGeometry(10, 6), 0, 3, -1.0), T.plastic('#efe2cf', { rough: 0.8, coat: 0.1 }), { cast: false }));
      choir.add(T.mesh(tr(new THREE.PlaneGeometry(10, 6), 0, 0.002, 2, -Math.PI / 2), T.plastic('#9a6a3e', { rough: 0.45, coat: 0.6 }), { cast: false }));
      const winTex = K.canvasTex(256, 384, (ctx) => {
        ctx.fillStyle = '#5b3a22'; ctx.fillRect(0, 0, 256, 384);
        ctx.save(); ctx.beginPath(); ctx.moveTo(24, 384); ctx.lineTo(24, 128); ctx.arc(128, 128, 104, Math.PI, 0); ctx.lineTo(232, 384); ctx.closePath(); ctx.clip();
        const cols = ['#ff5f6d', '#ffc94a', '#4fb3ff', '#6fdc8c', '#b07cff'], r = K.rng(4);
        for (let y = 0; y < 384; y += 48) for (let x = 0; x < 256; x += 52) { ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.fillRect(x, y, 52, 48); }
        ctx.strokeStyle = '#3a2716'; ctx.lineWidth = 6; for (let y = 0; y <= 384; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); } for (let x = 0; x <= 256; x += 52) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 384); ctx.stroke(); }
        ctx.restore();
      });
      const winMat = new THREE.MeshPhysicalMaterial({ map: winTex, emissiveMap: winTex, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.4, transparent: true });
      for (const x of [-1.15, 1.15]) choir.add(T.mesh(tr(new THREE.PlaneGeometry(0.75, 1.12), x, 1.75, -0.99), winMat, { cast: false }));
      const singerA = mkPeg('#8e2b46', { collar: true, mouth: true, hair: '#5b3a22' }), singerB = mkPeg('#2f4f8f', { collar: true, mouth: true, hair: '#2b2b2b', glasses: true });
      singerA.position.set(-0.32, 0, 0); singerB.position.set(0.32, 0, 0); choir.add(singerA, singerB);
      // el libro de canciones (abierto), delante del cantante de la derecha
      const book = new THREE.Group(); book.position.set(0.32, 0.5, 0.28); book.rotation.set(-0.75, 0, 0); choir.add(book);
      const coverM = T.plastic('#6b1f2f', { rough: 0.5 }), pageM = paperMat('#fbf6ea');
      for (const s of [-1, 1]) {
        const half = new THREE.Group(); half.rotation.z = s * 0.18; book.add(half);
        half.add(T.mesh(tr(K.roundedBox(0.2, 0.012, 0.28, 0.005, 2), s * 0.1, 0, 0), coverM));
        half.add(T.mesh(tr(K.roundedBox(0.19, 0.03, 0.27, 0.004, 1), s * 0.1, 0.021, 0), pageM));
      }
      // marcapáginas: tiras de papel que asoman por arriba del libro
      const STRIPS = [0, 1, 2].map((i) => { const m = T.mesh(K.roundedBox(0.035, 0.003, 0.2, 0.001, 1), paperMat('#ffffff')); book.add(m); return m; });
      const TABS = [0, 1, 2].map((i) => { const m = T.mesh(K.roundedBox(0.05, 0.003, 0.07, 0.001, 1), paperMat(NOTE_COLS[i])); book.add(m); return m; });
      const noteTex = K.canvasTex(128, 128, (ctx) => { ctx.clearRect(0, 0, 128, 128); ctx.fillStyle = '#14171c'; ctx.beginPath(); ctx.ellipse(46, 96, 22, 16, -0.4, 0, 7); ctx.fill(); ctx.fillRect(62, 18, 9, 80); ctx.beginPath(); ctx.moveTo(62, 18); ctx.quadraticCurveTo(100, 30, 104, 62); ctx.quadraticCurveTo(92, 44, 71, 40); ctx.closePath(); ctx.fill(); });
      const NOTES = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTex, transparent: true, depthWrite: false })); s.scale.setScalar(0.16); choir.add(s); return s; });
      const tCaian = wordT(/caían/i, S[5]), tQued = wordT(/quedaban/i, S[6]);
      const sceneChoir = (t, mode) => {
        L.fit([0.3, 0.8, 0.7], 2.5, [0, 0.6, 0], 2.4); scene.environmentIntensity = 0.85; bgCol.set('#efe2cf');
        const sing = Math.sin(t * 6);
        singerA.rotation.set(0, 0.25, 0.05 * sing); singerB.rotation.set(0, -0.25, -0.05 * sing); singerA.position.y = 0.015 * Math.abs(sing); singerB.position.y = 0.015 * Math.abs(Math.cos(t * 6));
        NOTES.forEach((s, i) => { const u = (t * 0.45 + i / 7) % 1; s.position.set((i % 2 ? 0.32 : -0.32) + 0.15 * Math.sin(u * 6 + i), 0.95 + u * 1.0, 0.05); s.material.opacity = Math.sin(Math.PI * u) * (mode === 'fail' ? 1 : 0.8); s.material.rotation = 0.3 * Math.sin(u * 5 + i); });
        if (mode === 'fail') {
          const shake = 0.12 * Math.sin(t * 9) * K.seg(t, tCaian - 0.6, tCaian) * (1 - K.seg(t, tCaian + 1.2, tCaian + 1.6));
          book.rotation.set(-0.75 + shake, 0, shake * 0.6);
          STRIPS.forEach((m, i) => {
            const t0 = tCaian - 0.25 + i * 0.25, u = Math.max(0, t - t0), fall = u > 0;
            const x0 = -0.05 + i * 0.05, z0 = -0.2;
            if (!fall) { m.position.set(x0, 0.04, z0); m.rotation.set(0, 0, 0); m.visible = true; return; }
            // cae del libro al suelo, dando vueltas (en coordenadas del libro, aproximado)
            const y = 0.04 - 1.6 * u * u * 4.9, done = y < -0.95;
            m.position.set(x0 + 0.05 * Math.sin(u * 8 + i), Math.max(-0.95, y) , z0 + 0.5 * Math.min(u, 0.45) + (done ? 0 : 0.06 * Math.sin(u * 12)));
            m.rotation.set(u * 7 * (done ? 0 : 1) + (done ? 1.2 : 0), u * 3, 0.3 * i);
          });
          TABS.forEach((m) => { m.visible = false; });
          const k = K.seg(t, S[4], S[6], K.ease.inOut), close = K.ease.inOut(K.seg(t, S[5] - 0.6, S[5] + 0.3));
          return { p: [K.lerp(0.0, 0.5, close), K.lerp(1.1, 0.95, close), K.lerp(2.9, 1.7, close) - 0.15 * k], a: [K.lerp(0, 0.3, close), K.lerp(0.75, 0.5, close), 0], fov: 44, focus: [0.3, 0.55, 0.2], ap: 0.025 };
        }
        // la solución: tiras con pegamento que se quedan en su sitio aunque el libro se agite
        STRIPS.forEach((m) => { m.visible = false; });
        const shake = 0.22 * Math.sin(t * 11) * K.seg(t, tQued - 0.3, tQued) * (1 - K.seg(t, tQued + 1.0, tQued + 1.4));
        book.rotation.set(-0.75 + shake, 0, shake * 0.8);
        TABS.forEach((m, i) => { const t0 = S[6] + 0.3 + i * 0.35, u = K.ease.out(K.seg(t, t0, t0 + 0.4)); m.visible = u > 0.01; m.position.set(0.21 + 0.03 * (1 - u), 0.04 + 0.4 * (1 - u), -0.08 + i * 0.07); m.rotation.set(0, 0, 0.2 * (1 - u)); });
        const k = K.seg(t, S[6], S[7], K.ease.inOut);
        return { p: [0.6 + 0.1 * k, 1.05, 1.6 - 0.1 * k], a: [0.32, 0.52, 0.2], fov: 42, focus: [0.32, 0.5, 0.25], ap: 0.02 };
      };

      // ============================================================ F: 1980, la fábrica
      const fac = new THREE.Group(); scene.add(fac);
      fac.add(T.mesh(tr(new THREE.CircleGeometry(14, 48), 0, 0.003, 0, -Math.PI / 2), T.plastic('#7cc456', { rough: 0.7, coat: 0.2 }), { cast: false }));
      const building = T.mesh(T.merge([[tr(K.roundedBox(1.8, 1.0, 1.2, 0.05, 3), -1.2, 0.5, -0.4), '#e8e2d6'], ...[0, 1, 2].map((i) => [tr(new THREE.CylinderGeometry(0.0001, 0.42, 0.32, 3, 1), -1.8 + i * 0.6, 1.16, -0.4, 0, Math.PI / 6, 0, [1, 1, 2.8]), '#e3242b']),
        [tr(new THREE.CylinderGeometry(0.1, 0.12, 0.9, 16), -0.55, 1.4, -0.75), '#c9c4ba'], [tr(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), -0.55, 1.86, -0.75), C.red], [tr(K.roundedBox(0.5, 0.42, 0.02, 0.02, 2), -0.3, 0.26, 0.2), '#2b2f36'],
        ...[0, 1, 2].map((i) => [tr(K.roundedBox(0.3, 0.22, 0.02, 0.02, 2), -1.85 + i * 0.45, 0.65, 0.21), '#7fd3ff'])]), vcMat({ rough: 0.4 }));
      fac.add(building);
      const belt = T.mesh(T.merge([[tr(K.roundedBox(3.2, 0.1, 0.5, 0.04, 3), 1.25, 0.32, 0.1), '#3a3f47'], ...[0.1, 2.4].flatMap((x) => [-0.15, 0.35].map((z) => [tr(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 10), x, 0.14, z), '#9aa3ad']))]), vcMat({ rough: 0.4 }));
      fac.add(belt);
      const SMOKE = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 14, 10), T.plastic('#ffffff', { rough: 0.9, coat: 0 }), 8); SMOKE.frustumCulled = false; fac.add(SMOKE);
      const packGeo = (col) => T.merge([[tr(K.roundedBox(0.3, 0.12, 0.3, 0.02, 2), 0, 0.06, 0), col], [tr(K.roundedBox(0.31, 0.03, 0.31, 0.01, 1), 0, 0.12, 0), new THREE.Color(col).multiplyScalar(0.9).getStyle()]]);
      const PACKS = NOTE_COLS.map((c) => { const m = new THREE.InstancedMesh(packGeo(c), T.plastic('#fff', { vc: true, rough: 0.6, coat: 0.2 }), 8); m.castShadow = true; m.frustumCulled = false; fac.add(m); return m; });
      const sceneFactory = (t) => {
        L.fit([0.45, 0.8, 0.45], 3.5, [0.2, 0.4, 0], 2.8); scene.environmentIntensity = 1.0; bgCol.set('#bfe3f7');
        for (let i = 0; i < 8; i++) { const u = (t * 0.35 + i / 8) % 1; K.place(SMOKE, i, [-0.55 + 0.25 * u, 1.95 + u * 1.1, -0.75], null, 0.5 + 1.2 * u); } SMOKE.instanceMatrix.needsUpdate = true;
        PACKS.forEach((m, c) => { let n = 0; for (let i = 0; i < 8; i++) { const idx = i * 5 + c, x = -0.3 + ((t - S[7] + 0.4) * 0.9 - idx * 0.42); if (x < -0.3 || x > 2.75) continue; K.place(m, n++, [x, 0.37, 0.1], [0, 0.1 * K.hash(idx, 2), 0]); } m.count = n; m.instanceMatrix.needsUpdate = true; });
        const k = K.seg(t, S[7], S[8], K.ease.inOut);
        return { p: [1.3 - 0.4 * k, 1.8, 5.0 - 0.4 * k], a: [0.3, 0.65, -0.1], fov: 46, focus: [0.6, 0.5, 0.1], ap: 0.018 };
      };

      // ============================================================ G: hoy, la oficina llena de notas
      const office = new THREE.Group(); scene.add(office);
      office.add(T.mesh(tr(new THREE.PlaneGeometry(10, 6), 0, 3, -0.8), T.plastic('#cfe6ff', { rough: 0.8, coat: 0.1 }), { cast: false }));
      office.add(T.mesh(tr(new THREE.PlaneGeometry(10, 6), 0, 0.002, 2, -Math.PI / 2), T.plastic('#9bb0c9', { rough: 0.6, coat: 0.3 }), { cast: false }));
      const desk = T.mesh(T.merge([[tr(K.roundedBox(1.7, 0.06, 0.8, 0.02, 2), -0.35, 0.78, -0.35), '#f4f2ee'], ...[-1.1, 0.4].flatMap((x) => [-0.65, -0.05].map((z) => [tr(new THREE.CylinderGeometry(0.03, 0.03, 0.76, 10), x, 0.38, z), '#5b6470'])),
        [tr(K.roundedBox(0.9, 0.58, 0.05, 0.03, 3), -0.35, 1.18, -0.55), '#2b2f36'], [tr(K.roundedBox(0.82, 0.5, 0.01, 0.02, 2), -0.35, 1.18, -0.52), '#3e8ef0'], [tr(K.roundedBox(0.08, 0.18, 0.05, 0.02, 2), -0.35, 0.89, -0.57), '#2b2f36'], [tr(K.roundedBox(0.3, 0.02, 0.18, 0.01, 2), -0.35, 0.8, -0.57), '#2b2f36'],
        [tr(K.roundedBox(0.55, 0.02, 0.18, 0.01, 2), -0.35, 0.82, -0.18), '#e3e6ea']]), vcMat({ rough: 0.35 }));
      office.add(desk);
      const fridge = T.mesh(T.merge([[tr(K.roundedBox(0.7, 1.7, 0.6, 0.06, 3), 1.05, 0.85, -0.45), '#f4f6f8'], [tr(K.roundedBox(0.71, 0.015, 0.61, 0.005, 1), 1.05, 1.15, -0.45), '#c9ced4'], [tr(K.roundedBox(0.04, 0.3, 0.04, 0.015, 2), 0.78, 1.35, -0.13), '#9aa3ad'], [tr(K.roundedBox(0.04, 0.3, 0.04, 0.015, 2), 0.78, 0.85, -0.13), '#9aa3ad']]), vcMat({ rough: 0.25 }));
      office.add(fridge);
      const mug = T.mesh(T.merge([[tr(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 20), 0.2, 0.875, -0.2), C.red], [tr(new THREE.TorusGeometry(0.035, 0.012, 8, 16), 0.26, 0.875, -0.2), C.red]]), vcMat()); office.add(mug);
      // dónde aparecen las notas: marco del monitor, pared, puerta de la nevera
      const SPOTS = [];
      [[-0.73, 1.38], [-0.73, 1.05], [0.03, 1.38], [0.03, 1.02], [-0.55, 1.45], [-0.15, 1.45]].forEach(([x, y]) => SPOTS.push({ p: [x, y, -0.515], n: 0 }));
      [[0.85, 1.55], [1.2, 1.4], [0.95, 1.0], [1.25, 0.75], [1.1, 1.25], [0.9, 0.55], [1.25, 1.62]].forEach(([x, y]) => SPOTS.push({ p: [x, y, -0.142], n: 0 }));
      [[-1.5, 1.9], [-1.15, 2.05], [-0.8, 1.85], [0.2, 2.0], [0.45, 1.75], [-1.45, 1.4], [-1.2, 1.2]].forEach(([x, y]) => SPOTS.push({ p: [x, y, -0.79], n: 0 }));
      const SQG = tr(K.roundedBox(0.16, 0.16, 0.004, 0.004, 1), 0, -0.08, 0);
      const OFF = NOTE_COLS.map((c) => { const m = new THREE.InstancedMesh(SQG, paperMat(c), SPOTS.length); m.frustumCulled = false; m.castShadow = true; office.add(m); return m; });
      const sceneOffice = (t) => {
        L.fit([0.35, 0.85, 0.6], 3, [0, 1, -0.4], 2.6); scene.environmentIntensity = 1.0; bgCol.set('#cfe6ff');
        const cnt = NOTE_COLS.map(() => 0);
        SPOTS.forEach((s, i) => { const c = i % NOTE_COLS.length, t0 = S[8] - 0.1 + (i / SPOTS.length) * 2.4 + 0.15 * K.hash(i, 5), u = K.ease.outBack(K.seg(t, t0, t0 + 0.3)); if (u <= 0.001) return; K.place(OFF[c], cnt[c]++, [s.p[0], s.p[1] + 0.08, s.p[2]], [0.15 * (1 - u) + 0.05 * Math.sin(t * 2 + i) * 0.3, 0, (K.hash(i, 9) - 0.5) * 0.3], u); });
        OFF.forEach((m, c) => { m.count = cnt[c]; m.instanceMatrix.needsUpdate = true; });
        const k = K.seg(t, S[8], S[9], K.ease.inOut);
        return { p: [0.15 + 0.2 * k, 1.45, 3.4 - 0.4 * k], a: [-0.05, 1.25, -0.5], fov: 46, focus: [0, 1.2, -0.4], ap: 0.018 };
      };

      // ============================================================ montaje
      const SCENES = [
        { t0: 0, run: (t) => sceneHero(t, false), sets: [heroSet, studio] },
        { t0: S[1] - 0.1, run: sceneLab, sets: [lab] },
        { t0: S[3] - 0.1, run: sceneShelf, sets: [shelfSet] },
        { t0: S[4] - 0.1, run: (t) => sceneChoir(t, 'fail'), sets: [choir] },
        { t0: S[6] - 0.1, run: (t) => sceneChoir(t, 'ok'), sets: [choir] },
        { t0: S[7] - 0.1, run: sceneFactory, sets: [fac] },
        { t0: S[8] - 0.1, run: sceneOffice, sets: [office] },
        { t0: S[9] - 0.1, run: (t) => sceneHero(t, true), sets: [heroSet, studio] },
      ];
      const ALL = [studio, heroSet, lab, shelfSet, choir, fac, office];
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
          T.counter(ctx, W2, H, '1968', K.seg(t, S[1] + 0.3, S[1] + 0.5) * (1 - K.seg(t, S[2] - 0.4, S[2] - 0.1)), { y: 0.16 });
          T.counter(ctx, W2, H, '1980', K.seg(t, S[7] + 0.2, S[7] + 0.4) * (1 - K.seg(t, S[8] - 0.4, S[8] - 0.1)), { y: 0.16 });
          mark(ctx, W2, H, false, K.seg(t, tDespega, tDespega + 0.2) * (1 - K.seg(t, S[3] - 0.3, S[3] - 0.05)));
          mark(ctx, W2, H, false, K.seg(t, tCaian + 0.3, tCaian + 0.5) * (1 - K.seg(t, S[6] - 0.3, S[6] - 0.05)));
          mark(ctx, W2, H, true, K.seg(t, tQued, tQued + 0.2) * (1 - K.seg(t, S[7] - 0.3, S[7] - 0.05)));
        },
      };
    },

    sound(k) {
      const r = globalThis.K.rng(12), L = VO.lines.map((l) => l.speech[0]), D2 = VO.duration;
      k.music('pulse', 0, D2, { bpm: 100, gain: 0.5, chords: [['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'A3', 'C4'], ['G3', 'Bb3', 'D4', 'F4'], ['C4', 'E4', 'G4', 'Bb4']] });
      // gancho: la nota se despega y sale volando
      k.play('tape', 0.75, { gain: 0.5 }); k.play('paper', 1.3, { gain: 0.4 }); k.play('whoosh', 2.4, { gain: 0.35 }); k.play('slap', 3.2, { gain: 0.45 });
      // laboratorio
      k.play('whoosh', L[1] - 0.15, { gain: 0.3 }); k.play('ding', L[1] + 0.35, { gain: 0.4, f: 'E6' });
      k.withMinor(() => { for (let t = L[1] + 0.2; t < L[3] - 0.3; t += 0.12 + r() * 0.15) k.play('blip', t, { gain: 0.25, f: 500 + r() * 600, type: 'sine', dur: 0.05 }); });
      k.play('press', L[1] + 2.5, { gain: 0.35 }); k.play('thud', L[2] + 0.8, { gain: 0.35, f: 160 });
      k.play('tape', L[2] + 2.2, { gain: 0.4 }); k.play('thud', L[2] + 3.2, { gain: 0.45, f: 120 }); k.play('error', L[2] + 3.25, { gain: 0.45 });
      // años: las hojas del calendario
      k.play('whoosh', L[3] - 0.15, { gain: 0.25 }); for (let i = 0; i < 6; i++) k.play('paper', L[3] + 0.2 + i * 0.42, { gain: 0.3 });
      // el coro
      k.play('bell', L[4] - 0.05, { gain: 0.25, f: 'C5' });
      k.withMinor(() => { ['C5', 'E5', 'G5', 'E5', 'F5', 'A5', 'G5', 'E5'].forEach((n, i) => k.tone(L[4] + 0.3 + i * 0.5, { f: n, type: 'sine', dur: 0.45, gain: 0.05, a: 0.05, hold: 0.25, verb: 0.4 })); });
      for (let i = 0; i < 3; i++) k.play('paper', L[5] + 1.6 + i * 0.25, { gain: 0.35 }); k.play('error', L[5] + 2.6, { gain: 0.4 });
      // la solución
      for (let i = 0; i < 3; i++) k.play('slap', L[6] + 0.65 + i * 0.35, { gain: 0.35 }); k.play('success', L[6] + 2.2, { gain: 0.4, f: 'C6' });
      // 1980 y la fábrica
      k.play('whoosh', L[7] - 0.15, { gain: 0.3 }); k.play('stamp', L[7] + 0.3, { gain: 0.4 }); k.play('roller', L[7] + 0.4, { gain: 0.3, dur: 3.2 });
      // la oficina
      k.play('whoosh', L[8] - 0.15, { gain: 0.3 }); for (let i = 0; i < 20; i++) k.play('pop', L[8] + i * 0.12 + r() * 0.05, { gain: 0.25 + r() * 0.15, f: 500 + r() * 500, pan: r() - 0.5 });
      k.play('sparkle', L[8] + 1.2, { gain: 0.4 });
      // final
      k.play('whoosh', L[9] + 0.1, { gain: 0.3 }); k.play('slap', L[9] + 0.9, { gain: 0.45 }); k.play('success', L[9] + 1.2, { gain: 0.35, f: 'G6' });
    },
  });
}
