{
  // ---------------------------------------------------------------- content (change this for a new topic)
  // "Por qué se arrugan los dedos en el agua", told in air: a big inflatable finger dips its tip in a pool, the nerve
  // sends the order down to the tip (yellow balloon arrows), the finger comes out, stands up and its tip lets air out:
  // less volume under the same skin, so the skin creases into grooves. Then it presses a wet ball and holds it.
  // Captions in balloon tube letters (STROKEFONT: A-Z 0-9 . , ! ? - + : ' / & % # @ =, no accents).
  // Long version with a voiceover (a YouTube Short of about 35 s): the voice tells the detail, the picture follows it.
  const VOICE = { file: 'voz/dedos.wav', lines: [0.3, 4.7, 8.9, 12.65, 18.35, 22.8, 29.8] };   // when each spoken line starts
  const BEATS = [
    { at: 0.0, until: 4.45, say: 'NO ABSORBE\nAGUA' },
    { at: 4.7, until: 8.65, say: 'EL NERVIO\nDA LA ORDEN' },
    { at: 8.9, until: 12.4, say: 'CIERRA\nLOS VASOS' },
    { at: 12.65, until: 18.1, say: 'MENOS\nVOLUMEN:\nSE ARRUGA' },
    { at: 18.35, until: 22.55, say: 'SIN NERVIO\nNO SE\nARRUGA' },
    { at: 22.8, until: 26.35, say: 'AGARRA\nMEJOR\nLO MOJADO' },
    { at: 26.55, until: 29.55, say: 'COMO UN\nNEUMATICO' },
    { at: 29.8, until: 99, say: 'MODO\nLLUVIA' },
  ];
  const DURATION = 35.5;
  const ROOM = '#2545f2';
  const SKIN = '#ff9a7a', CREAM = '#f7f3ea', NAIL = '#ffe9e0', RING = '#ff6a1c', WATER = '#35b4ff', NERVE = '#ffc414', VESSEL = '#ff3a2e', TYRE = '#2c2d33';
  const BALL = ['#ff3d8f', '#ffc414', '#f7f3ea', '#ff6a1c'];

  // ---------------------------------------------------------------- one schedule for picture and sound
  const T = {
    dip: [0.0, 1.0],              // the finger comes down tip first into the pool
    splash: 0.95,
    water: [1.7, 2.45, 3.2],      // blue arrows of water push at the finger and bounce off: it does not drink
    nerve: [5.0, 5.75, 6.5],      // three yellow arrows set off down the finger, one after another
    nerveRun: 0.9,
    vessels: [9.4, 11.0],         // the red vessels under the skin go thin
    lift: [11.25, 12.05],         // up out of the water...
    stand: 11.85,                 // ...and turned tip-up on a spring
    vents: [13.6, 14.7, 15.8],    // three vents: each lets a little air out of the tip and the grooves deepen
    slide: [18.2, 18.9],          // the finger steps aside...
    proof: 18.6,                  // ...for a second finger whose nerve is cut
    cut: 19.1,                    // a red cross on its nerve
    dud: [19.6, 20.3],            // its arrow stops at the cut and goes flat: no order, no wrinkles
    proofOut: 22.35,
    ball: 23.0,                   // a wet beach ball pops up in the pool
    press: [23.55, 24.35],        // the finger turns down and presses it: it holds
    tyre: 26.65,                  // a tyre pops up beside it: the same kind of tread
    rain: 29.85,                  // and it starts to rain
  };
  const L = 3.4, R = 0.56;        // finger length and radius
  const ring = (tau, hz, damp) => (tau <= 0 ? 0 : Math.exp(-damp * tau) * Math.sin(2 * Math.PI * hz * tau));
  const wrinkle = (t) => T.vents.reduce((a, tv) => a + K.spring(t - tv, 2.4, 0.42) / 3, 0);

  registerStyle({
    id: 'inflated-dedos-voz',
    voice: VOICE,
    name: 'Inflated',
    topic: 'Por qué se arrugan los dedos en el agua',
    duration: DURATION,
    fonts: [],
    render: { samples: 48, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.18, bloomThreshold: 1.0, vignette: 0.22, grain: 0.006, fov: 30, background: '#000000' },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const V = (x, y, z) => new THREE.Vector3(x, y, z);

      // ------------------------------------------------------------ studio (as the reference)
      K.env(S, { top: '#2b3cb0', horizon: '#3f5bff', bottom: ROOM, intensity: 1.0, blur: 0.03, panels: [
        { pos: [0.5, 11, 2.5], size: [9, 3.4], color: '#ffffff', power: 30 },
        { pos: [-9, 6, 8], size: [4, 6], color: '#fff3e2', power: 22 },
        { pos: [11, 3.5, 0.5], size: [1.1, 9], color: '#eaf0ff', power: 30 },
      ] });
      const SOFTBOX_FILL = 0.12;
      const KEY_FROM = new THREE.Vector3(-7, 12, 10).normalize();
      const key = K.sun(S, { color: '#fff6ea', power: 2.6, size: 6, soft: 1.9, far: 70 });
      const sky = K.skyLight(S, { power: 0.5, size: 8 });
      scene.add(new THREE.HemisphereLight('#f2f0ff', '#989fe6', 1.1));
      const paper = { color: ROOM, roughness: 0.9, envMap: scene.environment, envMapIntensity: SOFTBOX_FILL };
      K.mirrorFloor(S, { color: ROOM, surfaceRoughness: 0.9, roughness: 0.5, strength: 0.3, material: paper });
      {
        const prof = [[-7, 0]];
        for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI / 2; prof.push([-7 - Math.sin(a) * 7, 7 - Math.cos(a) * 7]); }
        prof.push([-14, 60]);
        const pos = [], idx = [];
        prof.forEach(([z, y], i) => { pos.push(-80, y, z, 80, y, z); if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i); });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial(paper)); m.receiveShadow = true; m.position.y = 0.002; scene.add(m);
        m.layers.set(1); camera.layers.enable(1);
      }

      // ------------------------------------------------------------ vinyl (as the reference)
      function vinyl(color, o = {}) {
        const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.24, metalness: 0, ior: 1.9, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.15, sheenRoughness: 0.5,
          sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.5), side: o.side || THREE.FrontSide, vertexColors: !!o.vertexColors });
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, o.uniforms || {});
          if (o.vertex) sh.vertexShader = o.vertex(sh.vertexShader);
          sh.fragmentShader = (o.fragment ? o.fragment(sh.fragmentShader) : sh.fragmentShader)
            .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (o.paint || '') + '\n totalEmissiveRadiance += diffuseColor.rgb * 0.18;')
            .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\n iblIrradiance *= ' + SOFTBOX_FILL.toFixed(3) + ';')
            .replace('reflectedLight.directSpecular + reflectedLight.indirectSpecular', 'reflectedLight.indirectSpecular')
            .replace('( clearcoatSpecularDirect + clearcoatSpecularIndirect )', 'clearcoatSpecularIndirect');
        };
        m.customProgramCacheKey = () => 'vinyl:' + (o.key || 'plain');
        return m;
      }
      const solid = (geo, mat, parent, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; (parent || scene).add(m); return m; };
      const merge = (list) => {
        let n = 0, ni = 0; list.forEach((g) => { n += g.attributes.position.count; ni += g.index.count; });
        const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), idx = new Uint32Array(ni); let o = 0, oi = 0;
        list.forEach((g) => { pos.set(g.attributes.position.array, o * 3); nrm.set(g.attributes.normal.array, o * 3); const ix = g.index.array; for (let i = 0; i < ix.length; i++) idx[oi + i] = ix[i] + o; o += g.attributes.position.count; oi += ix.length; });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
        return g;
      };
      const turned = (pts, seg = 40) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(64).map((p) => new THREE.Vector2(Math.max(p.x, 0), p.y)), seg);
      const C = (x) => x.toFixed(4);

      // ------------------------------------------------------------ the finger: one inflated skin
      // Rest shape along +y: a rounded valve end at y = 0 (cream cuff), a slightly tapering barrel with two pale welds
      // at the knuckles, and a round tip at y = L. The vertex shader lets air out of the tip: the same skin over less
      // volume buckles into grooves that run along the fingertip, like the real thing.
      function fingerGeometry() {
        const pts = [];
        for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + Math.PI / 2 * i / 20; pts.push(new THREE.Vector2(R * 0.97 * Math.cos(a), 0.3 + 0.3 * Math.sin(a))); }
        for (let i = 1; i <= 110; i++) { const y = 0.3 + (L - R - 0.3) * i / 110; pts.push(new THREE.Vector2(R * (1 - 0.07 * (y / L)) * (1 + 0.025 * Math.exp(-(((y - 1.15) / 0.18) ** 2)) + 0.025 * Math.exp(-(((y - 2.2) / 0.18) ** 2))), y)); }
        const rt = R * (1 - 0.07 * ((L - R) / L));
        for (let i = 1; i <= 40; i++) { const a = Math.PI / 2 * i / 40; pts.push(new THREE.Vector2(Math.max(1e-4, rt * Math.cos(a)), L - R + R * 1.05 * Math.sin(a))); }
        const g = new THREE.LatheGeometry(pts, 144);
        g.rotateY(Math.PI / 2);   // the lathe seam goes to the back
        return g;
      }
      const FINGER_VERT = /* glsl */`
        uniform float uWr, uGirth;
        varying vec3 vRest; varying float vWr;
        vec3 skin(vec3 p) {
          float r = length(p.xz), a = atan(p.z, p.x);
          float tip = smoothstep(${C(L - 1.6)}, ${C(L - 0.75)}, p.y);
          float nail = smoothstep(0.1, 0.7, p.z / max(r, 1e-3)) * smoothstep(${C(L - 1.35)}, ${C(L - 0.95)}, p.y);
          float k = uWr * tip * (1.0 - 0.9 * nail);
          float g = sin(a * 12.0 + 1.4 * sin(p.y * 4.2 + a * 3.0));
          float groove = pow(0.5 + 0.5 * g, 3.0);
          p.xz *= uGirth * (1.0 - k * (0.05 + 0.17 * groove));
          p.y -= k * 0.08 * smoothstep(${C(L - 0.7)}, ${C(L)}, p.y);
          return p;
        }`;
      const FINGER_PAINT = /* glsl */`
        { float y = vRest.y;
          vec3 col = diffuseColor.rgb;
          col = mix(col, col * 1.35 + 0.08, 0.6 * (exp(-pow((y - 1.15) / 0.025, 2.0)) + exp(-pow((y - 2.2) / 0.025, 2.0))));   // pale welds at the knuckles
          col = mix(col, col * vec3(0.9, 0.78, 0.8), 0.35 * vWr);                                                      // a puckered tip is a little darker
          diffuseColor.rgb = col; }`;
      function makeHand(fU) {
      const hand = new THREE.Group(); scene.add(hand);
      const fingerG = new THREE.Group(); fingerG.position.y = -L / 2; hand.add(fingerG);
      const finger = solid(fingerGeometry(), vinyl(SKIN, { key: 'finger', uniforms: fU, paint: FINGER_PAINT,
        vertex: (v) => v.replace('#include <common>', '#include <common>\n' + FINGER_VERT)
          .replace('#include <beginnormal_vertex>', `vec3 eP = skin(position);
            vec3 eT = normalize(cross(normal, abs(normal.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), eB = cross(normal, eT);
            vec3 objectNormal = normalize(cross(skin(position + 0.008 * eT) - eP, skin(position + 0.008 * eB) - eP));
            if (dot(objectNormal, normal) < 0.0) objectNormal = -objectNormal;
            vRest = position; vWr = uWr * smoothstep(${C(L - 1.6)}, ${C(L - 0.75)}, position.y);`)
          .replace('#include <begin_vertex>', 'vec3 transformed = eP;'),
        fragment: (f) => f.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying float vWr;') }), fingerG);
      finger.frustumCulled = false;
      {
        const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
        d.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, fU); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FINGER_VERT).replace('#include <begin_vertex>', 'vec3 transformed = skin(position);'); };
        finger.customDepthMaterial = d;
      }
      // the nail: a flat cream pillow on the back of the tip
      const nail = solid(new THREE.SphereGeometry(1, 40, 24), vinyl(NAIL, { key: 'nail' }), fingerG);
      nail.position.set(0, L - 0.5, R * 0.8); nail.scale.set(0.34, 0.42, 0.13); nail.rotation.x = -0.18;
      // the rest of the hand, so it reads as a pointing finger: a fist with three curled fingers, a thumb and a cream cuff
      const skinMat = vinyl(SKIN, { key: 'palm' });
      solid(K.roundedBox(1.75, 1.5, 1.05, 0.42, 6), skinMat, fingerG).position.set(0.62, -0.55, -0.12);
      [0.38, 0.82, 1.24].forEach((x, i) => { const c = solid(new THREE.CapsuleGeometry(0.27, 0.55 - 0.06 * i, 8, 24), skinMat, fingerG); c.rotation.x = Math.PI / 2; c.position.set(x, 0.12 - 0.06 * i, -0.42); });
      { const th = solid(new THREE.CapsuleGeometry(0.25, 0.75, 8, 24), skinMat, fingerG); th.position.set(-0.32, -0.45, -0.52); th.rotation.set(0.2, 0, 0.5); }
      solid(new THREE.CylinderGeometry(0.62, 0.66, 0.4, 40), vinyl(CREAM, { key: 'cuff' }), fingerG).position.set(0.62, -1.42, -0.12);
      return { hand, fingerG };
      }
      const fU = { uWr: { value: 0 }, uGirth: { value: 1 } }, fU2 = { uWr: { value: 0 }, uGirth: { value: 1 } };
      const { hand, fingerG } = makeHand(fU), hand2 = makeHand(fU2).hand;
      // the vessels: two red tubes under the skin of the finger, full of blood until the nerve closes them
      const vessels = [-0.2, 0.2].map((x) => { const m = solid(new THREE.CapsuleGeometry(0.075, L - 1.5, 8, 20), vinyl(VESSEL, { key: 'vessel' }), fingerG); m.position.set(x, 0.55 + (L - 1.5) / 2, R * 0.93); return m; });
      // the cut nerve on the second finger: a red cross
      const cross = new THREE.Group(); scene.add(cross);
      for (const a of [0.78, -0.78]) { const c = solid(new THREE.CapsuleGeometry(0.07, 0.5, 8, 16), vinyl(VESSEL, { key: 'cross' }), cross); c.rotation.z = a; }


      // ------------------------------------------------------------ the pool: an inflatable ring round a disc of water
      const POOL = { r: 1.75, tube: 0.36, water: 0.24 };
      solid(new THREE.TorusGeometry(POOL.r, POOL.tube, 28, 96).rotateX(Math.PI / 2), vinyl(RING, { key: 'ring' })).position.y = POOL.tube * 0.9;
      solid(new THREE.TorusGeometry(POOL.r, POOL.tube * 0.4, 16, 96).rotateX(Math.PI / 2), vinyl(CREAM, { key: 'ring2' })).position.y = POOL.tube * 0.9 + POOL.tube * 0.78;
      const water = solid(new THREE.CircleGeometry(POOL.r, 72).rotateX(-Math.PI / 2), vinyl(WATER, { key: 'water' }), null, false);
      water.position.y = POOL.water; water.receiveShadow = true;
      const ripples = [0, 1, 2].map(() => solid(new THREE.TorusGeometry(1, 0.035, 10, 72).rotateX(Math.PI / 2), vinyl(CREAM, { key: 'rip' }), null, false));
      const drops = Array.from({ length: 6 }, () => solid(turned([[0, -0.1], [0.06, -0.08], [0.075, -0.02], [0.05, 0.05], [0.015, 0.11], [0, 0.13]], 20), vinyl(WATER, { key: 'drop' })));

      // ------------------------------------------------------------ arrows: yellow for the order, cream for air let out
      const arrowGeo = turned([[0, -0.5], [0.1, -0.49], [0.155, -0.42], [0.155, -0.08], [0.17, 0.0], [0.31, 0.05], [0.35, 0.12], [0.3, 0.2], [0.13, 0.41], [0.035, 0.49], [0, 0.5]]).scale(1, 1, 0.6);
      const nerveArrows = T.nerve.map(() => solid(arrowGeo, vinyl(NERVE, { key: 'nerve' })));
      const ventArrows = Array.from({ length: 6 }, () => solid(arrowGeo, vinyl(CREAM, { key: 'vent' })));
      const nerveLight = new THREE.PointLight('#ffb02a', 0, 3, 2); scene.add(nerveLight);
      const waterArrows = T.water.map(() => solid(arrowGeo, vinyl(WATER, { key: 'warrow' })));
      const dud = solid(arrowGeo, vinyl(NERVE, { key: 'nerve' }));
      // the tyre: an inflatable tyre with a deep tread, the same kind of grooves as the wrinkled fingertip
      const tyre = new THREE.Group(); scene.add(tyre);
      solid(new THREE.TorusGeometry(0.46, 0.24, 40, 120), vinyl(TYRE, { key: 'tyre',
        vertex: (v) => v.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', `vec3 transformed = position; vLoc = position;
          { float a = atan(position.y, position.x), r = length(position.xy); vec3 c = vec3(cos(a), sin(a), 0.0) * 0.46; vec3 n = normalize(position - c);
            float tread = smoothstep(0.35, 0.6, dot(n, vec3(cos(a), sin(a), 0.0))) * step(0.5, fract(a * 22.0 / 6.28318 + 0.15 * sign(position.z)));
            transformed -= n * 0.045 * tread; }`),
        fragment: (f) => f.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;') }), tyre);
      solid(new THREE.CylinderGeometry(0.3, 0.3, 0.28, 40).rotateX(Math.PI / 2), vinyl(CREAM, { key: 'hub' }), tyre);
      const rainGeo = turned([[0, -0.1], [0.06, -0.08], [0.075, -0.02], [0.05, 0.05], [0.015, 0.11], [0, 0.13]], 16);
      const rain = Array.from({ length: 44 }, (_, i) => ({ m: solid(rainGeo, vinyl(WATER, { key: 'drop' }), null, false), x: -2.6 + 5.2 * K.hash(i, 1), z: -1.5 + 4 * K.hash(i, 2), ph: K.hash(i, 3), s: 1.2 + 0.8 * K.hash(i, 4) }));

      // ------------------------------------------------------------ the beach ball (wet: it shines like the rest)
      const ball = solid(new THREE.SphereGeometry(0.62, 48, 32), vinyl('#ffffff', { key: 'ball', uniforms: { uPal: { value: BALL.map((c) => new THREE.Color(c)) } },
        vertex: (v) => v.replace('#include <common>', '#include <common>\nvarying vec3 vLoc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;'),
        fragment: (f) => f.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; uniform vec3 uPal[4];'),
        paint: '{ float a = atan(vLoc.z, vLoc.x) / 6.28318 * 8.0; diffuseColor.rgb = uPal[int(mod(floor(a + 8.0), 4.0))]; if (abs(vLoc.y) > 0.56) diffuseColor.rgb = vec3(0.97, 0.95, 0.92); }' }));

      // ------------------------------------------------------------ captions: small balloon letters (as the reference)
      const LETTER = 0.118;
      function balloonLines(text) {
        const lay = STROKEFONT.layout(text, { size: 1, align: 'center', spacing: 0.24, lineGap: 0.7, step: 0.07, round: 0.14 }), rows = new Map();
        lay.strokes.forEach((st) => { const y = lay.glyphs[st.glyph].y; if (!rows.has(y)) rows.set(y, []); rows.get(y).push(st); });
        return [...rows.keys()].sort((a, b) => b - a).map((y) => {
          const parts = [], bl = (p, r) => parts.push(new THREE.SphereGeometry(r, 14, 10).translate(p[0], p[1] - y, 0));
          rows.get(y).forEach((st) => {
            const pts = st.points.map((p) => [p[0], p[1] - y]);
            if (st.closed && STROKEFONT.length(st) < 0.5) { bl(st.points.reduce((a, p) => [a[0] + p[0] / st.points.length, a[1] + p[1] / st.points.length], [0, 0]), LETTER * 1.15); return; }
            parts.push(K.tube(pts, LETTER, { closed: st.closed, segments: pts.length * 2, radial: 12 }));
            if (!st.closed) { bl(st.points[0], LETTER); bl(st.points[st.points.length - 1], LETTER); }
          });
          const u = { uPuff: { value: 0 } };
          const m = solid(merge(parts), vinyl(CREAM, { key: 'letters', uniforms: u, vertex: (v) => v.replace('#include <common>', '#include <common>\nuniform float uPuff;').replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uPuff;') }), null, false);
          m.frustumCulled = false; m.userData.u = u; m.userData.y = y;
          return m;
        });
      }
      const captions = BEATS.map((b) => ({ ...b, lines: balloonLines(b.say) }));
      const CAP = { y: 0.335, size: 0.034, near: 0.75 };   // block centre height and cap height as fractions of the frame height

      // ------------------------------------------------------------ the finger's path
      // hand = the middle of the finger; rotation.z = PI points it down, 0 up, -2.55 down and to the right onto the ball
      const BALL_AT = [0.15, 0, 0.1];
      const pressDir = 2.5, tipOnBall = V(BALL_AT[0] + 0.05, POOL.water + 0.62 * 0.9 + 0.62 - 0.08, BALL_AT[2]);
      const pressCentre = tipOnBall.clone().sub(V(Math.sin(pressDir), Math.cos(pressDir), 0).multiplyScalar(L / 2 + 0.02));   // turned round: the tip goes the other way
      const lift = (t) => K.seg(t, T.lift[0], T.lift[1], K.ease.inOut);
      const press = (t) => K.seg(t, T.press[0], T.press[1], K.ease.inOut);
      const DIP = Math.PI + 0.4;   // tip down and to the right: the hand comes in from the upper left
      function pose(t) {
        const down = K.lerp(L / 2 * Math.cos(0.4) + 1.6, L / 2 * Math.cos(0.4) - 0.12, K.spring(t - T.dip[0] - 0.05, 1.3, 0.55)), up = 4.3;
        let x = K.lerp(-0.62, -0.1, lift(t)), y = K.lerp(down, up, lift(t)), rz = DIP * (1 - K.spring(t - T.stand, 0.85, 0.5));
        const ry = Math.PI * K.seg(t, T.stand + 0.35, T.stand + 0.95, K.ease.inOut);   // it turns round to show the pad of the fingertip
        y += 0.05 * Math.sin(1.7 * t) * K.smooth(T.stand + 0.5, T.stand + 1.5, t);
        x -= 1.05 * K.seg(t, T.slide[0], T.slide[1], K.ease.inOut);
        const p = press(t);
        x = K.lerp(x, pressCentre.x, p); y = K.lerp(y, pressCentre.y, p); rz = K.lerp(rz, pressDir, p);
        if (t > T.press[1]) rz += 0.03 * ring(t - T.press[1], 2.2, 3);
        return { x, y, rz, ry };
      }
      const tipOf = (P) => { const dx = -Math.sin(P.rz) * L / 2; return V(P.x + dx * Math.cos(P.ry), P.y + Math.cos(P.rz) * L / 2, -dx * Math.sin(P.ry)); };

      // ------------------------------------------------------------ camera: one slow crane (portrait frame)
      const cam = {
        aimX: K.path([[0, 0.1], [4.4, 0.05], [8.6, -0.2], [10.6, -0.35], [12.6, 0], [17.8, 0], [19.4, 0.05], [22.3, 0.05], [24.2, -0.2], [27.6, 0.1], [35.5, 0.0]]),
        aimY: K.path([[0, 2.35], [4.4, 2.4], [8.6, 2.6], [10.6, 2.45], [12.6, 4.2], [13.8, 4.85], [17.8, 4.9], [19.4, 4.55], [22.3, 4.5], [24.2, 2.8], [27.6, 2.4], [35.5, 2.7]]),
        dist: K.path([[0, 15.2], [4.4, 14.6], [8.6, 13.6], [10.6, 11.2], [12.6, 13.4], [13.8, 10.4], [17.8, 10.0], [19.4, 13.6], [22.3, 13.2], [24.2, 14.2], [27.6, 14.6], [35.5, 15.6]]),
        high: K.path([[0, 6.4], [4.4, 5.6], [8.6, 4.4], [10.6, 3.2], [12.6, 1.6], [13.8, 0.5], [17.8, 0.6], [19.4, 0.8], [22.3, 0.9], [24.2, 3.8], [27.6, 3.0], [35.5, 3.6]]),
        side: K.path([[0, -1.2], [17, 0.6], [35.5, 1.4]]),
      };
      const vX = new THREE.Vector3(), vY = new THREE.Vector3(), vZ = new THREE.Vector3(), focusAt = new THREE.Vector3();

      return {
        update(t) {
          const P = pose(t), wr = wrinkle(t);
          hand.position.set(P.x, P.y, 0); hand.rotation.set(0, P.ry, P.rz);
          const thump = ring(t - T.dip[1], 3.0, 6) + ring(t - T.press[1], 3.2, 6) + 0.6 * T.water.reduce((a, tw) => a + ring(t - tw - 0.3, 3.2, 6), 0);
          hand.scale.set(1 + 0.03 * thump, 1 - 0.04 * thump, 1 + 0.03 * thump);
          fU.uWr.value = wr; fU.uGirth.value = 1 - 0.035 * Math.min(1, wr) + 0.02 * T.vents.reduce((a, tv) => a + ring(t - tv, 3.1, 5), 0);
          const tip = tipOf(P);

          // ripples: when the tip goes in, when it comes out, when the ball pops up
          [T.splash, T.lift[0] + 0.1, T.ball + 0.05].forEach((t0, i) => {
            const u = t - t0, m = ripples[i]; m.visible = u > 0 && u < 1.4; if (!m.visible) return;
            const at = i === 2 ? [BALL_AT[0], BALL_AT[2]] : [tip.x, 0];
            const r = 0.35 + 1.1 * K.ease.out(K.clamp(u / 1.4)); m.position.set(at[0], POOL.water + 0.01, at[1]); m.scale.set(Math.min(r, POOL.r - 0.15 - Math.abs(at[0])), 1, Math.min(r, POOL.r - 0.15)); m.scale.y = 1 - K.seg(u, 0.8, 1.4);
          });
          // drops fall from the tip while it comes out
          drops.forEach((d, i) => {
            const born = T.lift[0] + 0.15 + i * 0.16, u = t - born; d.visible = u > 0 && u < 0.6; if (!d.visible) return;
            const from = tipOf(pose(born)); d.position.set(from.x + 0.06 * Math.sin(i * 2.3), from.y - 0.05 - 4.9 * u * u, 0.04 * Math.cos(i * 1.7));
            d.visible = d.position.y > POOL.water; d.scale.setScalar(0.9 + 0.3 * K.hash(i));
          });

          // water pushes at the finger and bounces off: blue arrows on the water point at it, hit, and are knocked back
          waterArrows.forEach((m, i) => {
            const u = t - T.water[i]; m.visible = u > 0 && u < 1.1; if (!m.visible) return;
            const ang = [Math.PI, 0, 2.4][i], cx = tip.x, d = 1.45 - 0.75 * K.seg(u, 0, 0.3, K.ease.in) + 0.75 * K.spring(u - 0.3, 2.6, 0.4) * 0.9;
            m.position.set(cx + Math.cos(ang) * d, POOL.water + 0.32, 0.25 + Math.sin(ang) * d * 0.6);
            m.rotation.set(0, 0, Math.cos(ang) > 0 ? Math.PI / 2 : -Math.PI / 2);
            m.scale.setScalar(0.62 * K.spring(u, 5, 0.45) * (1 - K.seg(u, 0.8, 1.1, K.ease.in)));
          });
          // the vessels: a heartbeat while they are full, then they go thin and flat
          const shut = K.seg(t, T.vessels[0], T.vessels[1], K.ease.inOut), beat = 0.08 * Math.pow(Math.max(0, Math.sin(t * 7.5)), 6) * (1 - shut);
          vessels.forEach((m) => { const g = (1 - 0.72 * shut) * (1 + beat); m.scale.set(g, 1 - 0.06 * shut, g * (1 - 0.3 * shut)); m.visible = t < T.stand + 0.7; });

          // the proof: a second finger swells up beside it, tip up, pad to the camera; its nerve is cut, so its arrow
          // stops at the cross and goes flat, and its tip stays smooth. Then it lets its air out and is gone.
          const sw = K.spring(t - T.proof, 1.8, 0.5) * (1 - K.seg(t, T.proofOut, T.proofOut + 0.35, K.ease.in));
          hand2.visible = t > T.proof && t < T.proofOut + 0.35;
          const P2 = { x: 1.15, y: 4.3 + 0.05 * Math.sin(1.7 * t + 1), rz: 0, ry: Math.PI };
          hand2.position.set(P2.x, P2.y - (1 - Math.min(1, sw)) * 1.2, 0); hand2.rotation.set(0, Math.PI, 0); hand2.scale.set(Math.max(0.01, sw) * (1 - 0.15 * (1 - sw)), Math.max(0.01, sw), Math.max(0.01, sw));
          fU2.uWr.value = 0;
          const midY = P2.y + 0.05;
          cross.visible = t > T.cut && hand2.visible; cross.position.set(P2.x, midY, R + 0.35); cross.scale.setScalar(K.spring(t - T.cut, 4, 0.45) * Math.min(1, Math.max(0, sw)));
          { const u = (t - T.dud[0]) / (T.dud[1] - T.dud[0]); dud.visible = u > 0 && u < 2.2 && hand2.visible; if (dud.visible) {
            const along = K.lerp(P2.y + L / 2 - 0.4, midY + 0.55, K.ease.out(K.clamp(u)));
            dud.position.set(P2.x, along, R + 0.32); dud.rotation.set(0, 0, Math.PI);
            const flat = K.seg(u, 1.1, 1.6); dud.scale.set(0.8 * (1 + 0.5 * flat), 0.8 * (1 - 0.85 * flat), 0.8 * (1 - 0.5 * flat)) ; dud.scale.multiplyScalar(K.spring(u * (T.dud[1] - T.dud[0]), 5, 0.45)); dud.visible = flat < 0.98; } }

          // the tyre pops up in front of the pool, tilted so its tread shows, and settles
          tyre.visible = t > T.tyre;
          { const g = K.spring(t - T.tyre, 2.4, 0.4); tyre.position.set(1.05, 0.7 * Math.min(1, g), 1.9); tyre.rotation.set(0, 0.95, 0.4 * (1 - Math.min(1, g)) + 0.02 * ring(t - T.tyre - 0.5, 2, 3)); tyre.scale.setScalar(Math.max(0.01, g)); }

          // rain: drops fall all over the studio, more and more
          rain.forEach((d, i) => {
            const start = T.rain + 1.5 * d.ph, u = (t - start) / 0.85 + d.ph; d.m.visible = t > start; if (!d.m.visible) return;
            const k = u % 1; d.m.position.set(d.x, 8.5 - 8.4 * k, d.z); d.m.scale.set(d.s, d.s * 1.4, d.s);
          });

          // the order: yellow arrows run down the front of the finger to the tip and pop there
          let glow = 0;
          nerveArrows.forEach((m, i) => {
            const u = (t - T.nerve[i]) / T.nerveRun; m.visible = u > 0 && u < 1.15; if (!m.visible) return;
            const k = K.clamp(u), s = K.spring(u * T.nerveRun, 5, 0.45) * (1 - K.seg(u, 0.95, 1.15));
            const along = K.lerp(0.25, L - 0.55, K.ease.inOut(k)) - L / 2;     // from the knuckle to the tip, in the finger's own axis
            const ax = -Math.sin(P.rz), ay = Math.cos(P.rz);
            m.position.set(P.x + ax * along, P.y + ay * along, R + 0.32); m.rotation.set(0, 0, P.rz); m.scale.setScalar(0.85 * s);
            glow = Math.max(glow, s * K.smooth(0.7, 1, u));
          });
          nerveLight.position.set(tip.x, tip.y + 0.2, 0.9); nerveLight.intensity = 6 * glow;

          // air out: each vent sends two cream arrows away from the tip
          ventArrows.forEach((m, j) => {
            const tv = T.vents[j >> 1], u = (t - tv) / 0.75; m.visible = u > 0 && u < 1; if (!m.visible) return;
            const side = j % 2 ? 1 : -1, dir = P.rz + side * 1.75, d = 0.75 + 0.9 * u;
            m.position.set(tip.x - Math.sin(dir) * d, tip.y + Math.cos(dir) * d - 0.45, 0.35); m.rotation.set(0, 0, dir);
            m.scale.setScalar(0.5 * K.spring(u * 0.75, 5, 0.45) * (1 - K.seg(u, 0.7, 1, K.ease.in)));
          });

          // the ball pops up out of the water, bobs, and is held still once pressed
          const b = t - T.ball, held = press(t);
          ball.visible = b > -0.05;
          const bob = (1 - held) * 0.05 * Math.sin(3.1 * t);
          ball.position.set(BALL_AT[0], K.lerp(-0.5, POOL.water + 0.62 * 0.9, K.spring(b, 2.6, 0.4)) + bob - 0.06 * held, BALL_AT[2]);
          ball.rotation.set(0.3, 1.2 * t * (1 - held), 0.25);
          const sq = 0.07 * held + 0.03 * ring(t - T.press[1], 3, 5);
          ball.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);

          // lights travel with the finger
          focusAt.set(0, 1.8, 0);
          key.target.position.copy(focusAt); key.position.copy(focusAt).addScaledVector(KEY_FROM, 24); sky.target.position.copy(focusAt);

          // camera
          const ax = cam.aimX(t), ay = cam.aimY(t), d = cam.dist(t), high = cam.high(t), side = cam.side(t);
          K.look(camera, [ax + side, ay + high, Math.sqrt(d * d - high * high - side * side)], [ax, ay, 0]);
          K.focus(camera, [P.x, P.y, 0.4], 0.012);

          // captions: fixed in the top of the picture, a little in front of the finger
          camera.updateMatrixWorld();
          vX.setFromMatrixColumn(camera.matrixWorld, 0); vY.setFromMatrixColumn(camera.matrixWorld, 1); vZ.setFromMatrixColumn(camera.matrixWorld, 2);
          const dc = CAP.near * d, frameH = 2 * Math.tan(camera.fov * Math.PI / 360) * dc, unit = CAP.size * frameH;
          captions.forEach((c) => {
            const out = K.seg(t, c.until, c.until + 0.22, K.ease.in);
            c.lines.forEach((m, i) => {
              const blown = c.at <= 0 ? 1 : K.spring(t - c.at - 0.09 * i, 3.4, 0.42), fat = (0.16 + 0.84 * blown) * (1 - 0.8 * out);
              m.visible = (c.at <= 0 || t >= c.at + 0.09 * i) && out < 1; if (!m.visible) return;
              const row = 0.05 * Math.sin(t * 1.3 + i * 1.9) - 0.5 * out;
              m.position.copy(camera.position).addScaledVector(vZ, -dc).addScaledVector(vX, 0.03 * unit * Math.sin(t * 1.1 + i)).addScaledVector(vY, CAP.y * frameH + (m.userData.y + row) * unit);
              m.quaternion.copy(camera.quaternion); m.scale.setScalar(unit);
              m.userData.u.uPuff.value = LETTER * (fat - 1);
            });
          });
        },
      };
    },

    sound(k) {
      const r = globalThis.K.rng(5);
      k.bed('room', 0, DURATION, { gain: 0.7 });
      // the water knocks and is knocked back
      T.water.forEach((tw, i) => { k.play('pop', tw, { f: 500 + 60 * i, gain: 0.35, minor: true }); k.tone(tw + 0.3, { f: [[0, 260], [0.12, 420]], type: 'triangle', dur: 0.16, gain: 0.16, filter: 'bandpass', f2: 1100, q: 3 }); });
      // the vessels: a soft heartbeat that stops as they close
      for (let t = 8.95; t < T.vessels[1]; t += 0.84) { const g = 1 - globalThis.K.seg(t, T.vessels[0], T.vessels[1]); k.play('thud', t, { f: 70, gain: 0.35 * g, minor: true }); k.play('thud', t + 0.18, { f: 62, gain: 0.22 * g, minor: true }); }
      k.tone(T.vessels[0], { f: [[0, 420], [T.vessels[1] - T.vessels[0], 180]], dur: T.vessels[1] - T.vessels[0], gain: 0.07, a: 0.2, hold: 1.0 });
      // the second finger swells, its arrow stops at the cut and goes flat; it lets its air out
      k.tone(T.proof, { f: [[0, 160], [0.5, 320]], dur: 0.6, gain: 0.18, a: 0.1 }); k.play('pop', T.proof + 0.5, { f: 460, gain: 0.6 });
      k.play('stamp', T.cut, { gain: 0.35 });
      k.play('buzz', T.dud[0], { dur: 0.6, f: 160, gain: 0.3 }); k.play('error', T.dud[1] + 0.05, { gain: 0.5 });
      k.noise(T.proofOut, { dur: 0.45, filter: 'highpass', f: [[0, 3500], [0.45, 1200]], gain: 0.15, a: 0.02 });
      // the tyre pops up and bounces, and the rain starts
      k.play('pop', T.tyre, { f: 300, gain: 0.8 }); k.play('thud', T.tyre + 0.25, { f: 80, gain: 0.45 });
      k.bed('rain', T.rain, DURATION, { gain: 2.0 });
      BEATS.forEach((b, i) => { if (b.at > 0) k.tone(b.at, { f: [[0, 520 + 60 * i], [0.09, 760 + 80 * i]], dur: 0.13, gain: 0.1, pan: 0.3, minor: true }); });
      // the finger comes down with a rubbery creak and goes into the water
      k.play('swish', 0.15, { gain: 0.4 });
      k.noise(T.splash, { dur: 0.5, color: 'pink', filter: 'bandpass', f: [[0, 1800], [0.5, 500]], q: 0.8, gain: 0.3, a: 0.01, verb: 0.3 });
      k.play('thud', T.splash, { gain: 0.35, f: 110 });
      k.withMinor(() => { for (let i = 0; i < 4; i++) k.play('pop', T.splash + 0.15 + i * 0.12, { f: 700 + 120 * i, gain: 0.25 }); });
      // the order runs down the finger: a little electric buzz and a pop at the tip for each arrow
      T.nerve.forEach((tn, i) => {
        k.play('buzz', tn, { dur: T.nerveRun * 0.8, f: 180 + 40 * i, gain: 0.35 });
        k.tone(tn, { f: [[0, 900 - 80 * i], [T.nerveRun, 450 - 40 * i]], type: 'triangle', dur: T.nerveRun, gain: 0.06, a: 0.05 });
        k.play('pop', tn + T.nerveRun, { f: 620 + 90 * i, gain: 0.7 });
      });
      // out of the water, drops, and up on a spring
      k.play('whoosh', T.lift[0], { gain: 0.45, dur: 0.7 });
      k.withMinor(() => { for (let i = 0; i < 6; i++) k.play('tick', T.lift[0] + 0.45 + i * 0.16, { f: 2500 + r() * 1500, gain: 0.5 }); });
      k.tone(T.stand + 0.2, { f: [[0, 190], [0.25, 260]], type: 'sawtooth', dur: 0.3, gain: 0.1, filter: 'bandpass', f2: 900, q: 5 });
      // three vents: air hisses out and the skin creaks into grooves
      T.vents.forEach((tv, i) => {
        k.noise(tv, { dur: 0.5, filter: 'highpass', f: [[0, 3800], [0.5, 1800]], gain: 0.16, a: 0.02, hold: 0.15, pan: 0.1 });
        for (let n = 0; n < 3; n++) k.tone(tv + 0.05 + n * 0.07, { f: [[0, 240 - 25 * i + 15 * n], [0.06, 200 - 25 * i]], type: 'sawtooth', dur: 0.07, gain: 0.16, filter: 'bandpass', f2: 800, q: 5, minor: true });
        k.tone(tv + 0.02, { f: [[0, 320 - 50 * i], [0.25, 210 - 40 * i]], dur: 0.3, gain: 0.16, verb: 0.1 });
      });
      // the ball pops up, the finger presses it: a squeak of wet vinyl, and it holds
      k.play('pop', T.ball, { f: 380, gain: 0.9 });
      k.noise(T.ball + 0.02, { dur: 0.4, color: 'pink', filter: 'bandpass', f: [[0, 1500], [0.4, 600]], gain: 0.2, verb: 0.3 });
      k.play('swish', T.press[0] + 0.1, { gain: 0.4 });
      k.play('thud', T.press[1], { gain: 0.6, f: 90 });
      k.tone(T.press[1] + 0.04, { f: [[0, 620], [0.12, 940]], type: 'triangle', dur: 0.16, gain: 0.14, filter: 'bandpass', f2: 1400, q: 4 });
      k.play('ding', T.press[1] + 0.6, { gain: 0.3, f: 'G6' });
    },
  });
}
