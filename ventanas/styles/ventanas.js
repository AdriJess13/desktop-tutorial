{
  // ---------------------------------------------------------------- contenido
  const VO = /*@@VO@@*/;
  const S0 = VO.lines.map((l) => l.speech[0]), E0 = VO.lines.map((l) => l.speech[1]);
  const W_ = (i, f) => S0[i] + f * (E0[i] - S0[i]);   // un punto dentro de la frase i (0..1)
  const TITLE = ['¿POR QUÉ LAS', 'VENTANAS DE', 'LOS AVIONES SON', 'REDONDAS?'];
  const OVERLINE = 'RAYOS X  /  PANEL DEL FUSELAJE';
  // las partes que se encienden una a una; `at` es cuando la voz las nombra
  const PARTS = [
    { name: 'ESQUINA', note: 'la tensión se acumula aquí', at: W_(2, 0.84) },
    { name: 'GRIETA', note: 'fatiga del metal', at: W_(5, 0.74) },
    { name: 'BORDE CURVO', note: 'la tensión se reparte', at: W_(7, 0.42) },
  ];
  const SCAN = [0.5, 3.0];                 // el plano de escaneo recorre el panel
  const PULL = W_(1, 0.42);                // "se presuriza": el panel se estira
  const FLOW = [S0[2] - 0.1, W_(2, 0.5)];  // "la tensión tiene que rodear la ventana"
  const CYCLES = [S0[4] + 0.3, W_(5, 0.5)];// ciclos de presurización (contador hasta 3.057)
  const CRACK = [S0[5] - 0.4, W_(5, 0.72)];// la grieta crece desde la esquina
  const SWAP = [S0[6] - 0.2, S0[6] + 1.0]; // entra el panel con la ventana redondeada
  const FLOW2 = [S0[7] - 0.1, W_(7, 0.38)];
  const DUR = VO.duration;

  // subtítulos: cada frase se reparte entre sus palabras según lo que se tarda en decirlas; grupos de hasta 3 palabras
  const CAPS = (() => {
    const words = [], weight = (w) => { const d = w.replace(/[^0-9]/g, '').length; return d >= 3 ? d * 3.2 : Math.max(2, w.replace(/[^\p{L}]/gu, '').length) + (/[,.…:!?]$/.test(w) ? 2.5 : 0); };
    VO.lines.forEach((Ln, li) => { const ws = Ln.show.toUpperCase().split(/\s+/).filter(Boolean), tot = ws.reduce((a, w) => a + weight(w), 0); let acc = Ln.speech[0]; ws.forEach((w) => { const d = (Ln.speech[1] - Ln.speech[0]) * weight(w) / tot; words.push({ w, t0: acc, t1: acc + d, li }); acc += d; }); });
    const groups = []; let cur = [];
    words.forEach((x, i) => { cur.push(x); if (/[,.…:!?]$/.test(x.w) || cur.length >= 3 || i === words.length - 1 || words[i + 1].li !== x.li) { cur.line = x.li; groups.push(cur); cur = []; } });
    groups.forEach((g, i) => { const last = g[g.length - 1]; g.t0 = g[0].t0; g.t1 = groups[i + 1] ? Math.min(groups[i + 1][0].t0, last.t1 + 0.6) : last.t1 + 0.8; });
    return groups;
  })();
  const COOL = '#b0d0ec', ACCENT = '#ff9a22';

  // ---------------------------------------------------------------- el panel (en planta: x a lo largo, z a lo ancho)
  const PW = 6.4, PD = 4.2, PT = 0.08;     // ancho, fondo y grosor de la chapa
  const WA = 0.75;                         // media anchura de la ventana cuadrada
  const OA = 0.82, OB = 0.62;              // semiejes de la ventana ovalada (x, z): x va de abajo arriba en pantalla
  const ZM = 1.95;                         // las líneas de tensión van de -ZM a ZM
  const NL = 14;                           // número de líneas
  const LY = 0.16;                         // altura de las líneas sobre el panel

  // las líneas de tensión: la carga va de izquierda a derecha y tiene que rodear la ventana
  const sqProfile = (x) => K.smooth(-WA - 0.16, -WA + 0.03, x) * (1 - K.smooth(WA - 0.03, WA + 0.16, x));
  const ovProfile = (x) => { const u = x / (OA + 0.55); return Math.max(0, 1 - u * u) ** 0.75; };
  const lineZ = (kind, x, z0) => {
    const s = Math.sign(z0), a = Math.abs(z0), m = kind === 'sq' ? (WA + 0.07) * sqProfile(x) : (OB + 0.08) * ovProfile(x);
    return s * (a + m * (1 - a / ZM));
  };
  // cuánto se concentra la tensión en cada punto (0..1): en las esquinas de la cuadrada, casi nada en la ovalada
  const hotAt = (kind, x, z0) => {
    const near = (1 - Math.abs(z0) / ZM) ** 2;
    if (kind === 'sq') { const dx = Math.abs(x) - WA; return near * Math.exp(-(dx * dx) / 0.03); }
    return 0.22 * near * Math.exp(-(x * x) / 0.25);
  };
  const LINES = (kind) => Array.from({ length: NL }, (_, i) => { const z0 = ((i + 0.5) / NL * 2 - 1) * ZM; return { z0, pts: Array.from({ length: 181 }, (_, j) => { const x = -PW / 2 + 0.15 + (PW - 0.3) * j / 180; return [x, lineZ(kind, x, z0), hotAt(kind, x, z0)]; }) }; });
  // la grieta: sale de la esquina de arriba a la derecha (x = WA, z = -WA) hacia fuera, quebrada
  const CRACK_PTS = (() => { const r = K.rng(31), pts = [[WA - 0.02, -WA + 0.02]]; for (let i = 1; i <= 14; i++) { const p = pts[i - 1]; pts.push([p[0] + 0.07 + r.range(-0.02, 0.03), p[1] - 0.06 + r.range(-0.045, 0.04)]); } return pts; })();

  registerStyle({
    id: 'x-ray-ventanas', name: 'X-Ray', family: 'Filters over 3D',
    topic: 'Por qué las ventanas de los aviones son redondas',
    duration: DUR,
    fonts: ['700 78px "Space Grotesk"', '500 44px "Space Grotesk"', '500 30px "IBM Plex Mono"'],
    render: { samples: 48, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.5, bloomThreshold: 0.9, vignette: 0.34, grain: 0.025, fov: 24, background: '#050607' },

    build(S) {
      const { THREE, K, scene, camera, renderer } = S;
      renderer.localClippingEnabled = true;

      // ================================================================ el kit de rayos X (igual que la referencia)
      const cutPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
      const CUT = { value: new THREE.Vector4() }, REF = { value: new THREE.Vector4(0, 1, 0, -0.04) };
      const setCut = (x) => { cutPlane.constant = -x; CUT.value.set(-1, 0, 0, x); };
      const xray = (color, density, sheet = 0) => new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: density }, uSheet: { value: sheet }, uCut: CUT, uRef: REF },
        vertexShader: 'varying vec3 vW, vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform vec3 uColor; uniform float uK, uSheet; uniform vec4 uCut, uRef; varying vec3 vW, vN;
          void main(){
            vec3 ro = cameraPosition, rd = vW - ro; float d = length(rd), len; rd /= d;
            if (uSheet > 0.0) {
              if (dot(uCut.xyz, vW) + uCut.w < 0.0) discard;
              len = uSheet / max(abs(dot(normalize(vN), rd)), 0.07);
            } else {
              float dn = dot(uCut.xyz, rd); dn = abs(dn) < 1e-5 ? 1e-5 : dn;
              float sc = -(dot(uCut.xyz, ro) + uCut.w) / dn;
              d = dn > 0.0 ? max(d, sc) : min(d, sc);
              len = (gl_FrontFacing ? -1.0 : 1.0) * (d + (dot(uRef.xyz, ro) + uRef.w) / dot(uRef.xyz, rd));
            }
            gl_FragColor = vec4(uColor * uK * len, 1.0);
          }`,
        side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false,
        blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
      });
      const sectioned = (geo, mat, capColor, capGain) => {
        mat.clippingPlanes = [cutPlane]; mat.clipShadows = true;
        const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
        const cap = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(capColor).multiplyScalar(capGain), side: THREE.BackSide, clippingPlanes: [cutPlane] }));
        m.add(cap); return m;
      };

      // ---- geometría: formas planas con agujeros, extruidas hacia arriba (sólidos cerrados)
      const rrect = (w, h, r, ccw = true) => { const s = new THREE.Path(), x = w / 2, y = h / 2; r = Math.min(r, x, y);
        s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
        s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
      const ellipse = (a, b) => { const p = new THREE.Path(); p.absellipse(0, 0, a, b, 0, Math.PI * 2, false); return p; };
      const toShape = (path) => { const s = new THREE.Shape(); s.curves = path.curves; s.currentPoint = path.currentPoint; return s; };
      // window(kind, grow): el contorno de la ventana (agrandado `grow`)
      const winPath = (kind, grow = 0) => kind === 'sq' ? rrect(2 * (WA + grow), 2 * (WA + grow), 0.07 + grow * 0.3) : ellipse(OA + grow, OB + grow);
      const slab = (outer, hole, depth, y0) => {
        const sh = toShape(outer); if (hole) sh.holes.push(hole);
        const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 48 });
        g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); g.computeVertexNormals(); return g;   // forma en x/-z, grosor hacia arriba
      };
      const mergeGeos = (list) => {
        const pos = [], nor = [];
        for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
        const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return out;
      };
      const rivetsAround = (kind, grow, step) => {
        const list = [], P = winPath(kind, grow).getSpacedPoints(Math.round((kind === 'sq' ? 8 * (WA + grow) : 2 * Math.PI * (OA + OB) / 2 + grow * 6) / step));
        P.slice(0, -1).forEach((p) => { const g = new THREE.CylinderGeometry(0.034, 0.034, 0.03, 14); g.translate(p.x, PT + 0.045 + 0.015, -p.y); list.push(g); });
        return list;
      };
      const edgeRivets = () => { const list = []; for (let x = -PW / 2 + 0.25; x <= PW / 2 - 0.2; x += 0.22) for (const z of [-PD / 2 + 0.16, PD / 2 - 0.16]) { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.026, 12); g.translate(x, PT + 0.013, z); list.push(g); }
        for (let z = -PD / 2 + 0.4; z <= PD / 2 - 0.35; z += 0.22) for (const x of [-PW / 2 + 0.16, PW / 2 - 0.16]) { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.026, 12); g.translate(x, PT + 0.013, z); list.push(g); } return list; };

      // ================================================================ la escena
      K.env(S, { top: '#0b0d11', horizon: '#08090c', bottom: '#020203', panels: [
        { pos: [0, 12, 5], size: [20, 2.6], color: '#eef4ff', power: 7 },
        { pos: [0, 15, -2], size: [26, 12], color: '#dfe8f5', power: 1.1 },
        { pos: [-13, 4, 3], size: [3, 7], color: '#cfe0ff', power: 6 },
        { pos: [5, 4, -13], size: [12, 3], color: '#8fb6ff', power: 2.2 },
      ] });
      const key = K.spot(S, { pos: [-5, 11, 7.5], target: [0, 0, 0], color: '#fff3e2', power: 1500, angle: 0.62, penumbra: 0.95, soft: 0.8 });

      const bed = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: '#0e1115', roughness: 0.62, metalness: 0.2 }));
      bed.rotation.x = -Math.PI / 2; bed.position.y = -0.002; bed.receiveShadow = true; scene.add(bed);
      const BW = 26, PX = 4096 / BW;
      const marksTex = K.canvasTex(4096, 4096, (c) => {
        const X = (x) => (x + BW / 2) * PX, Z = X, line = (x0, z0, x1, z1, a, w = 2) => { c.strokeStyle = `rgba(168,207,242,${a})`; c.lineWidth = w; c.beginPath(); c.moveTo(X(x0), Z(z0)); c.lineTo(X(x1), Z(z1)); c.stroke(); };
        c.fillStyle = '#000'; c.fillRect(0, 0, 4096, 4096);
        const step = 0.25;
        for (let i = -40; i <= 40; i++) { const major = i % 4 === 0, x = i * step; if (Math.abs(x) < 9.5) line(x, -5.5, x, 5.5, major ? 0.13 : 0.05, major ? 2 : 1.5); }
        for (let i = -22; i <= 22; i++) { const major = i % 4 === 0, z = i * step; line(-9.5, z, 9.5, z, major ? 0.13 : 0.05, major ? 2 : 1.5); }
        c.setLineDash([36, 10, 6, 10]); line(-4.4, 0, 4.4, 0, 0.45, 2); line(0, -3, 0, 3, 0.3, 2); c.setLineDash([]);
        const px = 3.75, pz = 2.65; c.strokeStyle = 'rgba(168,207,242,0.3)'; c.lineWidth = 2; c.strokeRect(X(-px), Z(-pz), 2 * px * PX, 2 * pz * PX);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { line(sx * px, sz * pz, sx * (px - 0.4), sz * pz, 0.85, 5); line(sx * px, sz * pz, sx * px, sz * (pz - 0.4), 0.85, 5); }
        c.font = '500 44px "IBM Plex Mono"'; c.textAlign = 'left'; c.textBaseline = 'bottom'; c.fillStyle = 'rgba(168,207,242,0.75)';
      });
      const marks = new THREE.Mesh(new THREE.PlaneGeometry(BW, BW), new THREE.MeshBasicMaterial({ map: marksTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
      marks.rotation.x = -Math.PI / 2; marks.position.y = 0.003; scene.add(marks);

      const brush = K.canvasTex(2048, 64, (c) => { const r = K.rng(3); for (let x = 0; x < 2048; x++) { const v = Math.round(160 + r.range(-22, 22) + (r.chance(0.03) ? r.range(-30, 25) : 0)); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, 0, 1, 64); } }, { data: true });
      const alu = (color, rough) => new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: rough, roughnessMap: brush, bumpMap: brush, bumpScale: 0.02 });

      // ---- un panel completo: chapa, refuerzo de la ventana, cristal, remaches, larguero y cuadernas por debajo
      const makePanel = (kind, withLit) => {
        const g = new THREE.Group(), lit = new THREE.Group(), film = new THREE.Group(); g.add(lit, film); const X = {};
        const part = (name, geo, litMat, capGain, density, color = COOL) => {
          if (withLit && litMat) lit.add(sectioned(geo, litMat, COOL, capGain));
          X[name] = xray(color, density); const m = new THREE.Mesh(geo, X[name]); m.frustumCulled = false; film.add(m); return m;
        };
        part('skin', slab(rrect(PW, PD, 0.1), winPath(kind, 0), PT, 0), alu('#c3c8cf', 0.5), 1.7, 1.6);
        part('doubler', slab(winPath(kind, 0.3), winPath(kind, 0.0), 0.045, PT), alu('#b6bcc4', 0.42), 1.7, 2.0);
        part('glass', slab(winPath(kind, -0.03), null, 0.035, 0.02), new THREE.MeshStandardMaterial({ color: '#16202b', roughness: 0.08, metalness: 0.2 }), 0.6, 0.55);
        part('rivets', mergeGeos(rivetsAround(kind, 0.17, 0.2).concat(edgeRivets())), alu('#dfe3e8', 0.35), 1.9, 3.2);
        // por debajo: dos cuadernas (a lo ancho) y dos largueros (a lo largo), que se ven en la placa como bandas más claras
        const ribs = []; for (const x of [-2.35, 2.35]) ribs.push(slab(rrect(0.16, PD - 0.2, 0.03), null, 0.12, -0.12).translate(x, 0, 0));
        for (const z of [-1.55, 1.55]) ribs.push(slab(rrect(PW - 0.3, 0.12, 0.03), null, 0.09, -0.09).translate(0, 0, z));
        part('frames', mergeGeos(ribs), null, 0, 0.55);
        return { g, lit, film, X };
      };
      const SQ = makePanel('sq', true), OV = makePanel('ov', false);
      const LIFT = 0.12; SQ.g.position.y = LIFT; OV.g.position.y = LIFT;
      scene.add(SQ.g, OV.g);

      // ---- el plano de escaneo
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 2.6), new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(COOL) }, uGain: { value: 1 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 uColor; uniform float uGain; varying vec2 vUv;
          void main(){ vec2 e = min(vUv, 1.0 - vUv) * vec2(4.9, 2.6); float frame = smoothstep(0.035, 0.0, min(e.x, e.y)) * 1.6, floorLine = smoothstep(0.07, 0.0, vUv.y * 2.6) * 3.0;
            gl_FragColor = vec4(uColor * uGain * (0.035 + 0.05 * (1.0 - vUv.y) + frame + floorLine), 1.0); }`,
        side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      sheet.rotation.y = Math.PI / 2; scene.add(sheet);

      // ---- la tensión: cintas que se dibujan de izquierda a derecha, más calientes donde se aprietan
      const ribbon = (pts, w) => {
        const pos = [], aS = [], aV = [], aH = [], idx = [];
        pts.forEach((p, i) => {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, s = i / (pts.length - 1);
          pos.push(p[0] + dz / l * w / 2, 0, p[1] - dx / l * w / 2, p[0] - dz / l * w / 2, 0, p[1] + dx / l * w / 2); aS.push(s, s); aV.push(1, -1); aH.push(p[2], p[2]);
          if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
        });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1)); g.setAttribute('aV', new THREE.Float32BufferAttribute(aV, 1)); g.setAttribute('aH', new THREE.Float32BufferAttribute(aH, 1)); g.setIndex(idx);
        return g;
      };
      const flowMat = () => new THREE.ShaderMaterial({
        uniforms: { uCool: { value: new THREE.Color(COOL) }, uHot: { value: new THREE.Color(ACCENT).lerp(new THREE.Color('#ffffff'), 0.25) }, uHead: { value: 0 }, uGain: { value: 1 }, uFlow: { value: 0 }, uHotK: { value: 0 } },
        vertexShader: 'attribute float aS, aV, aH; varying float vS, vV, vH; void main(){ vS = aS; vV = aV; vH = aH; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 uCool, uHot; uniform float uHead, uGain, uFlow, uHotK; varying float vS, vV, vH;
          void main(){ if (vS > uHead) discard;
            float tip = exp(-(uHead - vS) * 9.0), pulse = pow(0.5 + 0.5 * sin(6.2832 * (vS * 5.0 - uFlow)), 6.0), h = clamp(vH * uHotK, 0.0, 1.0);
            vec3 c = mix(uCool * 0.55, uHot * 1.9, h);
            gl_FragColor = vec4(c * uGain * (1.0 - vV * vV) * (0.75 + 1.6 * tip + 0.6 * pulse + 1.4 * h), 1.0); }`,
        side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const makeFlow = (kind, parent) => { const mat = flowMat(), grp = new THREE.Group(); grp.position.y = LY; LINES(kind).forEach((L) => { const m = new THREE.Mesh(ribbon(L.pts, 0.03), mat); m.frustumCulled = false; m.renderOrder = 5; grp.add(m); }); parent.add(grp); return mat; };
      const flowSq = makeFlow('sq', SQ.g), flowOv = makeFlow('ov', OV.g);

      // flechas de tiro en los dos bordes: la presión de la cabina estira la chapa
      const glow = (gain = 1, col = COOL) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(gain), blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
      const arrowGeo = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.09); s.lineTo(0.34, 0.09); s.lineTo(0.34, 0.2); s.lineTo(0.6, 0); s.lineTo(0.34, -0.2); s.lineTo(0.34, -0.09); s.lineTo(0, -0.09); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; })();
      const arrowMat = glow(1.6), arrows = [];
      for (const side of [-1, 1]) for (const z of [-1.3, -0.45, 0.45, 1.3]) { const m = new THREE.Mesh(arrowGeo, arrowMat); m.rotation.y = side < 0 ? Math.PI : 0; m.userData = { side, z }; m.renderOrder = 6; m.frustumCulled = false; SQ.g.add(m); arrows.push(m); }
      const arrowsOv = []; for (const side of [-1, 1]) for (const z of [-1.3, -0.45, 0.45, 1.3]) { const m = new THREE.Mesh(arrowGeo, arrowMat); m.rotation.y = side < 0 ? Math.PI : 0; m.userData = { side, z }; m.renderOrder = 6; m.frustumCulled = false; OV.g.add(m); arrowsOv.push(m); }

      // la grieta
      const crackGeo = ribbon(CRACK_PTS.map((p) => [p[0], p[1], 1]), 0.035), crackMat = flowMat(); crackMat.uniforms.uHotK.value = 1.2;
      const crack = new THREE.Mesh(crackGeo, crackMat); crack.position.y = LY + 0.01; crack.renderOrder = 7; crack.frustumCulled = false; SQ.g.add(crack);
      // resplandor de las cuatro esquinas
      const cornerMat = glow(0, ACCENT), corners = [];
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32).rotateX(-Math.PI / 2), cornerMat); m.position.set(sx * WA, LY - 0.01, sz * WA); m.renderOrder = 4; SQ.g.add(m); corners.push(m); }

      // ---- cámara: [azimut, elevación, distancia, objetivo x, y, z]. Un solo movimiento que no se para.
      const camPath = K.path([[0, [-58, 18, 23, -0.6, 0.2, 0]], [1.4, [-63, 27, 24, -0.3, 0.2, 0]], [3.4, [-80, 58, 29, 0.2, 0.2, 0]], [6.5, [-88, 74, 34, 0.45, 0.2, 0]], [14, [-90, 80, 33.5, 0.45, 0.2, 0]], [26, [-90, 82, 32, 0.4, 0.2, 0]], [DUR + 0.5, [-90, 84, 29, 0.3, 0.2, 0]]]);
      const camAt = (t) => { const [az, el, d, tx, ty, tz] = camPath(t), a = az * Math.PI / 180, e = el * Math.PI / 180; return { pos: [tx + d * Math.cos(e) * Math.sin(a), ty + d * Math.sin(e), tz + d * Math.cos(e) * Math.cos(a)], aim: [tx, ty, tz] }; };

      const scanX = (t) => { const k = K.seg(t, SCAN[0], SCAN[1]); return K.lerp(-PW / 2 - 0.4, PW / 2 + 0.4, 0.45 * k + 0.55 * k * k * (3 - 2 * k)); };
      const flare = (t, t0, rest = 0.5) => (t < t0 ? 0 : K.seg(t, t0, t0 + 0.1) * (rest + (1 - rest) * Math.exp(-(t - t0 - 0.1) * 2.4)));
      const cycle = (t) => { if (t < CYCLES[0] || t > CYCLES[1] + 0.3) return 0; const u = K.seg(t, CYCLES[0], CYCLES[1]), ph = (u * u * 26 + u * 4); return 0.5 - 0.5 * Math.cos(ph * Math.PI * 2); };   // presurizar / despresurizar, cada vez más rápido
      const cool = new THREE.Color(COOL), accent = new THREE.Color(ACCENT), v3 = new THREE.Vector3();
      const SWAPX = (t) => K.ease.inOutQuint(K.seg(t, SWAP[0], SWAP[1]));

      const api = {
        t: 0,
        update(t) {
          api.t = t;
          const cam = camAt(t); K.look(camera, cam.pos, cam.aim); K.focus(camera, cam.aim, K.lerp(0.02, 0.012, K.seg(t, 0, 3.5)));
          const sx = scanX(t), done = t >= SCAN[1];
          setCut(done ? 100 : sx); SQ.lit.visible = !done; SQ.film.visible = t > SCAN[0];
          sheet.position.set(sx, 1.25, 0); sheet.material.uniforms.uGain.value = K.seg(t, SCAN[0] - 0.3, SCAN[0] + 0.05) * (1 - K.seg(t, SCAN[1] - 0.12, SCAN[1] + 0.3)); sheet.visible = t < SCAN[1] + 0.35;
          const dim = K.seg(t, SCAN[0] + 0.9, SCAN[1] + 0.4, K.ease.inOut);
          key.intensity = 1500 * (1 - 0.93 * dim); scene.environmentIntensity = 1 - 0.8 * dim; marks.material.color.setScalar(0.55 + 0.5 * dim);

          // el cambio de panel: el cuadrado sale por la izquierda y entra el ovalado por la derecha
          const sw = SWAPX(t); SQ.g.position.x = -9.5 * sw; OV.g.position.x = 9.5 * (1 - sw); SQ.g.visible = sw < 0.999; OV.g.visible = sw > 0.001;

          // tirón de la presión (y los ciclos)
          const cy = cycle(t), pull = K.seg(t, PULL, PULL + 0.35, K.ease.out) * (t < CYCLES[0] ? 1 : 0.55 + 0.45 * cy);
          arrows.forEach((m) => { m.position.set(m.userData.side * (PW / 2 + 0.15 + 0.25 * pull), LY, m.userData.z); m.scale.setScalar(pull > 0.001 ? 0.6 + 0.4 * pull : 0.0001); });
          arrowMat.color.copy(cool).multiplyScalar(1.6 * K.seg(t, PULL, PULL + 0.2));
          const pull2 = K.seg(t, FLOW2[0] - 0.4, FLOW2[0], K.ease.out);
          arrowsOv.forEach((m) => { m.position.set(m.userData.side * (PW / 2 + 0.15 + 0.25 * pull2), LY, m.userData.z); m.scale.setScalar(pull2 > 0.001 ? 0.6 + 0.4 * pull2 : 0.0001); });

          // las líneas de tensión
          const u1 = flowSq.uniforms; u1.uHead.value = t < FLOW[0] ? -1 : K.seg(t, FLOW[0], FLOW[1], K.ease.inOut) * 1.001; u1.uFlow.value = t * 0.8; u1.uGain.value = 1 + 0.5 * cy;
          u1.uHotK.value = 2.2 * flare(t, PARTS[0].at, 0.65) * (1 + 0.35 * cy);
          const u2 = flowOv.uniforms; u2.uHead.value = t < FLOW2[0] ? -1 : K.seg(t, FLOW2[0], FLOW2[1], K.ease.inOut) * 1.001; u2.uFlow.value = t * 0.8; u2.uGain.value = 1;
          u2.uHotK.value = 1.2 * flare(t, PARTS[2].at, 0.6);
          cornerMat.color.copy(accent).multiplyScalar(0.9 * flare(t, PARTS[0].at, 0.45) * (1 + 0.6 * cy));
          corners.forEach((m, i) => m.scale.setScalar(1 + 0.4 * Math.exp(-Math.max(0, t - PARTS[0].at) * 3)));

          // el panel se enciende un poco en cada ciclo
          SQ.X.skin.uniforms.uK.value = 1.6 * (1 + 0.25 * cy); SQ.X.skin.uniforms.uColor.value.copy(cool).lerp(accent, 0.12 * cy);
          OV.X.skin.uniforms.uK.value = 1.6;
          // la grieta crece desde la esquina
          crackMat.uniforms.uHead.value = t < CRACK[0] ? -1 : K.ease.in(K.seg(t, CRACK[0], CRACK[1])) * 1.001; crackMat.uniforms.uFlow.value = t;
          crackMat.uniforms.uGain.value = 1.3 + 1.5 * flare(t, PARTS[1].at, 0.3);
        },

        overlay(ctx, t, W, H) {
          camera.updateMatrixWorld();
          const s = W / 1080, P = (x, y, z) => { v3.set(x, y, z).project(camera); return [(v3.x * 0.5 + 0.5) * W, (0.5 - v3.y * 0.5) * H]; };
          const mix = (k) => `rgb(${Math.round(K.lerp(214, 255, k))},${Math.round(K.lerp(232, 150, k))},${Math.round(K.lerp(247, 60, k))})`;
          const L = 72 * s, TOP = 250 * s;   // margen izquierdo y primera línea útil (por encima tapa la interfaz de Shorts)
          ctx.textBaseline = 'alphabetic'; ctx.lineCap = 'butt'; ctx.textAlign = 'left';
          const shade = (b = 16) => { ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = b * s; };

          // el título: es la primera frase de la voz
          const ta = 1 - K.seg(t, E0[0] + 0.15, E0[0] + 0.5);
          if (ta > 0) {
            ctx.globalAlpha = ta; shade(20);
            ctx.fillStyle = ACCENT; ctx.font = `500 ${30 * s}px "IBM Plex Mono"`; ctx.letterSpacing = `${3 * s}px`; ctx.fillText(OVERLINE, L, TOP);
            ctx.fillStyle = '#f2f6fa'; ctx.font = `700 ${96 * s}px "Space Grotesk"`; ctx.letterSpacing = `${1 * s}px`;
            TITLE.forEach((l, i) => { const k = K.ease.out(K.seg(t, 0.1 + i * 0.12, 0.45 + i * 0.12)); ctx.globalAlpha = ta * k; ctx.fillText(l, L - (1 - k) * 30 * s, TOP + (100 + i * 100) * s); });
          }
          const sa = K.seg(t, SCAN[0] - 0.1, SCAN[0] + 0.2) * (1 - K.seg(t, SCAN[1] - 0.25, SCAN[1]));
          if (sa > 0) {
            const pct = Math.round(K.clamp((scanX(t) + PW / 2) / PW) * 100), label = 'SCAN ' + String(pct).padStart(3, '0') + ' %';
            ctx.globalAlpha = sa; ctx.fillStyle = '#d6e8f7'; ctx.font = `500 ${40 * s}px "IBM Plex Mono"`; ctx.letterSpacing = '0px'; shade(10);
            ctx.textAlign = 'right'; ctx.fillText(label, W - L, H * 0.6); ctx.textAlign = 'left';
          }
          // rótulos de contexto, arriba a la izquierda
          const tag = (text, k, sub, subSize = 64) => { if (k <= 0) return; ctx.globalAlpha = k; shade(14); ctx.fillStyle = ACCENT; ctx.font = `500 ${30 * s}px "IBM Plex Mono"`; ctx.letterSpacing = `${3 * s}px`; ctx.fillText(text, L, TOP); if (sub) { ctx.fillStyle = '#e6eff7'; ctx.font = `700 ${subSize * s}px "Space Grotesk"`; ctx.letterSpacing = `${1 * s}px`; ctx.fillText(sub, L - 2 * s, TOP + 78 * s); } };
          const fade = (a, b) => K.seg(t, a, a + 0.3) * (1 - K.seg(t, b - 0.3, b));
          tag('PRESIÓN DE CABINA', fade(PULL, S0[3]), 'estira la chapa');
          tag('1954  ·  DH.106 COMET', fade(S0[3], S0[4]), 'se rompían en vuelo');
          tag('ENSAYO EN UN TANQUE DE AGUA', fade(S0[4], SWAP[0] + 0.2));
          tag('DESPUÉS', K.seg(t, SWAP[1] - 0.2, SWAP[1] + 0.2), 'esquinas redondeadas');
          // contador de ciclos, debajo del rótulo del ensayo
          const ck = fade(CYCLES[0], SWAP[0] + 0.2);
          if (ck > 0) {
            const n = Math.round(3057 * K.ease.inOut(K.seg(t, CYCLES[0], CYCLES[1]))), nn = n >= 1000 ? Math.floor(n / 1000) + '.' + String(n % 1000).padStart(3, '0') : String(n);
            ctx.globalAlpha = ck; shade(16); ctx.textAlign = 'right'; ctx.fillStyle = '#f4f8fb'; ctx.font = `700 ${110 * s}px "Space Grotesk"`; ctx.letterSpacing = `${2 * s}px`; ctx.fillText(nn, W - L, TOP + 124 * s);
            ctx.fillStyle = '#a9c7df'; ctx.font = `500 ${30 * s}px "IBM Plex Mono"`; ctx.letterSpacing = `${2 * s}px`; ctx.fillText('CICLOS DE PRESURIZACIÓN', W - L, TOP + 172 * s); ctx.textAlign = 'left';
          }
          // rótulo con línea guía: sube (dir -1) o baja (dir 1) desde el punto; el texto se queda dentro de la pantalla
          const call = (p, anchor, dir, len) => {
            const k = K.seg(t, p.at - 0.08, p.at + 0.3, K.ease.out), kn = K.seg(t, p.at + 0.02, p.at + 0.35, K.ease.out), ko = K.seg(t, p.at + 0.22, p.at + 0.6, K.ease.out);
            if (k <= 0) return;
            const hot = flare(t, p.at, 0.0), [ax, ay] = P(...anchor), tip = ay + dir * len * s * k, col = mix(Math.min(1, hot * 1.3));
            ctx.globalAlpha = 1; shade(14); ctx.strokeStyle = col; ctx.fillStyle = col;
            ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(ax, ay + dir * 11 * s); ctx.lineTo(ax, tip); ctx.stroke();
            ctx.beginPath(); ctx.arc(ax, ay, 10 * s, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(ax, ay, 3.5 * s, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.moveTo(ax, tip); ctx.lineTo(ax + 22 * s * k, tip); ctx.stroke();
            ctx.font = `700 ${80 * s}px "Space Grotesk"`; ctx.letterSpacing = `${2 * s}px`; const w1 = ctx.measureText(p.name).width;
            ctx.font = `500 ${44 * s}px "Space Grotesk"`; ctx.letterSpacing = `${0.5 * s}px`; const w2 = ctx.measureText(p.note).width;
            const tx = K.clamp(ax - 10 * s, L, W - L - Math.max(w1, w2)), end = ay + dir * len * s, top = dir < 0 ? end - 132 * s : end + 14 * s;
            ctx.globalAlpha = kn; ctx.fillStyle = '#f4f8fb'; ctx.font = `700 ${80 * s}px "Space Grotesk"`; ctx.letterSpacing = `${2 * s}px`; ctx.fillText(p.name, tx + (1 - kn) * 26 * s, top + 62 * s);
            ctx.globalAlpha = ko; shade(22); ctx.fillStyle = '#d3e4f2'; ctx.font = `500 ${44 * s}px "Space Grotesk"`; ctx.letterSpacing = `${0.5 * s}px`; ctx.fillText(p.note, tx + (1 - ko) * 18 * s, top + 116 * s);
          };
          const sqx = SQ.g.position.x, ovx = OV.g.position.x, y = LIFT + LY;
          if (t < SWAP[0] + 0.15) {
            if (t < S0[4] + 0.2) call(PARTS[0], [sqx + WA, y, -WA], -1, 230);
            const tipP = CRACK_PTS[CRACK_PTS.length - 1]; call(PARTS[1], [sqx + tipP[0], y, tipP[1]], -1, 150);
          }
          if (t > SWAP[1] - 0.2) call(PARTS[2], [ovx + OA + 0.02, y, 0], -1, 230);

          // subtítulos palabra a palabra (la primera frase ya es el título)
          ctx.shadowBlur = 0; ctx.globalAlpha = 1;
          const g = CAPS.find((g) => t >= g.t0 - 0.02 && t < g.t1);
          if (g && g.line > 0) {
            const size = Math.round(74 * s), sp = size * 0.32; ctx.font = `700 ${size}px "Space Grotesk"`; ctx.letterSpacing = '0px'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
            const text = g.map((x) => x.w), widths = text.map((w) => ctx.measureText(w).width), tw = widths.reduce((a, b) => a + b, 0) + sp * (text.length - 1);
            let x = W / 2 - tw / 2; const cy = H * 0.73, pop = K.ease.outBack(K.seg(t, g.t0, g.t0 + 0.16));
            text.forEach((w, i) => {
              const on = t >= g[i].t0 && t < g[i].t1 + 0.05, sc = (on ? 1.06 : 1) * (0.88 + 0.12 * pop);
              ctx.save(); ctx.translate(x + widths[i] / 2, cy); ctx.scale(sc, sc);
              ctx.lineWidth = size * 0.22; ctx.strokeStyle = '#05070a'; ctx.strokeText(w, -widths[i] / 2, 0);
              ctx.fillStyle = on ? ACCENT : '#ffffff'; ctx.fillText(w, -widths[i] / 2, 0); ctx.restore();
              x += widths[i] + sp;
            });
            ctx.textBaseline = 'alphabetic';
          }
          ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.letterSpacing = '0px';
        },
      };
      return api;
    },

    sound(k) {
      k.bed('room', 0, DUR, { gain: 0.9 }); k.bed('hum', 0, DUR, { gain: 0.45 });
      // el escáner
      const d = SCAN[1] - SCAN[0];
      k.play('click', SCAN[0] - 0.02, { gain: 0.9 });
      k.tone(SCAN[0], { f: [[0, 92], [d, 138]], type: 'sawtooth', dur: d + 0.1, gain: 0.07, a: 0.12, hold: d - 0.25, filter: 'lowpass', f2: 700 });
      k.noise(SCAN[0], { dur: d + 0.15, color: 'pink', filter: 'bandpass', f: [[0, 700], [d, 2400]], q: 2.2, gain: 0.1, a: 0.2, hold: d - 0.4, verb: 0.15 });
      k.withMinor(() => { for (let i = 1; i <= 9; i++) k.play('tick', SCAN[0] + d * i / 10, { gain: 0.45, f: 5200, pan: -0.6 + i * 0.12 }); });
      k.play('tock', SCAN[1], { gain: 0.7, f: 420 }); k.play('thud', SCAN[1] + 0.02, { gain: 0.3 });
      // la cabina se presuriza: un soplido grave y la chapa que cruje al tensarse
      k.noise(PULL - 0.1, { dur: 0.9, color: 'brown', filter: 'lowpass', f: [[0, 200], [0.5, 600]], gain: 0.3, a: 0.3 });
      k.tone(PULL + 0.05, { f: [[0, 70], [0.6, 95]], type: 'sawtooth', dur: 0.8, gain: 0.06, a: 0.05, filter: 'lowpass', f2: 500 });
      k.play('whoosh', FLOW[0] - 0.05, { gain: 0.3, dur: 0.9 });
      // las esquinas se encienden: chasquido metálico
      k.play('click', PARTS[0].at + 0.04, { gain: 0.6, pan: -0.3 }); k.tone(PARTS[0].at, { f: 110, dur: 0.9, gain: 0.14, a: 0.02 }); k.play('ding', PARTS[0].at + 0.02, { gain: 0.22, f: 2093, pan: -0.3 });
      // los ciclos: un golpe sordo por cada presurización, cada vez más seguidos
      const r = globalThis.K.rng(5);
      for (let n = 0, t = CYCLES[0]; t < CYCLES[1]; n++) { const u = (t - CYCLES[0]) / (CYCLES[1] - CYCLES[0]); k.play('tock', t, { gain: 0.35 + 0.15 * u, f: 260 + 40 * u, pan: r() * 0.4 - 0.2 }); t += Math.max(0.09, 0.55 * (1 - u) ** 1.6); }
      // la grieta: crujidos metálicos que se aceleran, y un chasquido al aparecer el rótulo
      k.withMinor(() => { for (let t = CRACK[0] + 0.4; t < CRACK[1]; t += 0.06 + r() * 0.18 * (1 - (t - CRACK[0]) / (CRACK[1] - CRACK[0]))) k.noise(t, { dur: 0.02, filter: 'bandpass', f: 2500 + r() * 3000, q: 3, gain: 0.18, pan: 0.3 }); });
      k.play('impact', PARTS[1].at, { gain: 0.5, f: 90, pan: 0.3 }); k.play('click', PARTS[1].at + 0.06, { gain: 0.6, pan: 0.3 });
      // 1954: los Comet se rompían en vuelo; un golpe grave y un zumbido que queda debajo
      k.play('impact', S0[3] + 0.05, { gain: 0.45, f: 70 }); k.tone(S0[3] + 0.05, { f: [[0, 58], [4, 52]], type: 'sawtooth', dur: 4.6, gain: 0.035, a: 0.6, hold: 3.2, filter: 'lowpass', f2: 300 });
      k.play('whoosh', S0[4] - 0.1, { gain: 0.22, dur: 0.8 });
      // cambio de panel
      k.play('whoosh', SWAP[0] + 0.1, { gain: 0.4, dur: 0.8 }); k.play('thud', SWAP[1] - 0.05, { gain: 0.35, f: 120 });
      k.play('whoosh', FLOW2[0] - 0.05, { gain: 0.25, dur: 0.9 });
      k.play('click', PARTS[2].at + 0.06, { gain: 0.6, pan: 0.2 }); k.tone(PARTS[2].at, { f: 82, dur: 0.9, gain: 0.14, a: 0.02 });
      k.play('ding', PARTS[2].at + 0.6, { gain: 0.35, f: 'D6' }); k.play('ding', PARTS[2].at + 0.7, { gain: 0.3, f: 'A6' });
      // final: un barrido suave y un tono que se apaga
      k.play('whoosh', S0[8] - 0.15, { gain: 0.2, dur: 1.0 }); k.play('ding', S0[8] + 0.1, { gain: 0.22, f: 'D6' }); k.tone(DUR - 2.4, { f: 147, dur: 2.4, gain: 0.05, a: 0.3, hold: 1.2 });
    },
  });
}
