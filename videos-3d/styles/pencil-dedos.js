{
  // ---------------------------------------------------------------- content (change this for a new topic)
  // "Por qué se arrugan los dedos en el agua": a fingertip drawn in section, like an anatomy plate. It is wet; the
  // nerve tells the blood vessels under the skin to narrow; the pad loses volume and puckers into wrinkles; the
  // wrinkled pad grips a wet pebble. (The strokefont has no accents, so every word here is chosen to need none.)
  const TITLE = 'DEDOS EN EL AGUA';
  const STAGES = [
    { label: 'EN EL AGUA', at: 0.25 },
    { label: 'EL NERVIO AVISA', at: 2.6 },
    { label: 'LOS VASOS SE CIERRAN', at: 5.0 },
    { label: 'MEJOR AGARRE', at: 7.8 },
  ];
  const DURATION = 11;
  const PAPER = '#f2ede0', GRAPHITE = '#33343a', ACCENT = '#cf472b', WASH = '#e8967a';

  function plan() {
    const [s1, s2, s3, s4] = STAGES.map((s) => s.at);
    return {
      finger: { at: -1.8, fillAt: -1.2, fill: 0.8 },
      drops: [s1 + 0.1, s1 + 0.55, s1 + 1.0],              // three drops land on the fingertip and run down
      nerve: { at: s2 + 0.05, dur: 0.9 }, pulses: [s2 + 1.0, s2 + 1.45, s2 + 1.9],
      vessels: { at: s3, squeeze: [s3 + 0.35, s3 + 1.5], washAt: s3 + 0.1 },
      wrinkles: s3 + 1.2,
      tilt: [s4, s4 + 0.9], pebble: s4 - 0.3,
      notes: [s1 + 0.35, s2 + 0.9, s3 + 1.25, s4 + 1.0],
      end: s4 + 1.6,
    };
  }

  // ================================================================ THE PENCIL KIT (from the reference style, unchanged)
  const NOISE = `
    float h11(float n){ return fract(sin(n * 127.1) * 43758.5453); }
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`;

  function pencilKit(S, o = {}) {
    const { THREE, K, scene } = S, lin = (hex) => new THREE.Color(hex);
    const TEXELS = 165;
    let seedN = 0;
    const nextSeed = () => K.hash(++seedN, 3.1) * 97 + 1;
    const N = 2048, PITCH = N / 96;
    const hatch = K.canvasTex(N, N, (ctx) => {
      const r = K.rng(7);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, N, N); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const stroke = (x, y, len, chan) => {
        const tilt = r.gauss() * 0.03, bow = r.range(-3, 3), wd = r.range(2.3, 3.5), press = r.range(0.55, 0.95), n = 10;
        const P = (u) => [x + u * len, y + u * len * tilt + bow * Math.sin(u * Math.PI)];
        for (let dx = -N; dx <= N; dx += N) for (let dy = -N; dy <= N; dy += N) {
          if (x + dx > N + 50 || x + len + dx < -50 || y + dy > N + 50 || y + dy < -50) continue;
          for (let i = 0; i < n; i++) {
            const u = i / n, p0 = P(u), p1 = P(u + 1 / n);
            const pr = press * (0.6 + 0.4 * K.smooth(0, 0.12, u)) * (1 - 0.6 * K.smooth(0.55, 1, u));
            const v = Math.round(255 * pr);
            ctx.strokeStyle = `rgb(${chan === 0 ? v : 0},${chan === 1 ? v : 0},${chan === 2 ? v : 0})`;
            ctx.lineWidth = wd * (1 - 0.45 * K.smooth(0.6, 1, u));
            ctx.beginPath(); ctx.moveTo(p0[0] + dx, p0[1] + dy); ctx.lineTo(p1[0] + dx, p1[1] + dy); ctx.stroke();
          }
        }
      };
      const rows = (chan, phase) => { for (let k = 0; k < N / PITCH; k++) for (let x = -r.range(0, 200); x < N;) { const len = r.range(100, 300); stroke(x, (k + phase) * PITCH + r.range(-2.5, 2.5), len, chan); x += len + r.range(-24, 30); } };
      rows(0, 0); rows(1, 0.5); rows(2, 0.25); rows(2, 0.75);
    }, { data: true, repeat: [1, 1] });

    const U = {
      uTime: { value: 0 }, uBoil: { value: 0 }, uRes: { value: new THREE.Vector2(S.W, S.H) }, uHatch: { value: hatch }, uDens: { value: TEXELS / N },
      uPaper: { value: lin(o.paper || '#f2ede0') }, uGraphite: { value: lin(o.graphite || '#33343a') }, uAccent: { value: lin(o.accent || '#cf472b') },
    };

    function hatchMaterial(geo, p = {}) {
      const m = new THREE.MeshLambertMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, side: p.side || THREE.FrontSide });
      geo.computeBoundingBox();
      const dir = new THREE.Vector3(...(p.wipe || [1, 0.7, -0.6])).normalize(), bb = geo.boundingBox, v = new THREE.Vector3(); let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < 8; i++) { const d = v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).dot(dir); lo = Math.min(lo, d); hi = Math.max(hi, d); }
      const k = 1 / Math.max(1e-4, hi - lo);
      const u = {
        uTime: U.uTime, uHatch: U.uHatch, uDens: U.uDens, uPaper: U.uPaper,
        uT: { value: new THREE.Vector2(p.fillAt == null ? -99 : p.fillAt, p.fillDur || 0.6) },
        uWipe: { value: new THREE.Vector4(dir.x * k, dir.y * k, dir.z * k, -lo * k) },
        uHatchP: { value: new THREE.Vector4(p.angle == null ? 0.95 : p.angle, p.gain == null ? 1 : p.gain, p.lift || 0, p.fan == null ? -0.4 : p.fan) },
        uInk: { value: p.ink ? lin(p.ink) : U.uGraphite.value }, uWash: { value: lin(p.wash || '#ffffff') },
        uWashT: { value: new THREE.Vector3(p.washAt == null ? -99 : p.washAt, p.washDur || 0.6, p.wash ? 1 : 0) },
      };
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObjP, vObjN;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjP = transformed; vObjN = objectNormal;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D uHatch; uniform float uTime, uDens; uniform vec3 uPaper, uInk, uWash, uWashT; uniform vec2 uT; uniform vec4 uHatchP, uWipe;
          varying vec3 vObjP, vObjN;
          ${NOISE}
          vec2 turn(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x + s * p.y, -s * p.x + c * p.y); }
          float laid(float prog, float s, vec2 h, vec2 rag){ return step(s * 0.8 + n2(h * rag) * 0.2, prog * 1.001 - 0.0005); }`)
          .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          vec3 oN = normalize(vObjN);
          vec3 tU = abs(oN.y) > 0.92 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), oN));
          vec2 hc = vec2(dot(vObjP, tU), dot(vObjP, cross(oN, tU)));
          float hAng = uHatchP.x + uHatchP.w * (oN.x * 0.9 + oN.y * 0.45);
          vec2 hA = turn(hc, hAng), hB = turn(hc, hAng - 1.2);
          hA.y += (n2(hc * 0.55 + 1.3) - 0.5) * 0.22; hB.y += (n2(hc * 0.55 + 7.7) - 0.5) * 0.22;
          float sW = dot(vObjP, uWipe.xyz) + uWipe.w, pW = (uTime - uT.x) / uT.y;
          if (laid(clamp(pW * 1.6, 0.0, 1.0), sW, hA, vec2(0.8, 7.0)) < 0.5) discard;`)
          .replace('#include <opaque_fragment>', `
          float tone = dot(outgoingLight, vec3(0.3333)) * uHatchP.y + uHatchP.z;
          float dk = clamp(1.0 - tone, 0.0, 1.0);
          dk += (n2(hc * 1.6 + 3.7) - 0.5) * 0.16 * smoothstep(0.03, 0.2, dk);
          vec3 sA = texture2D(uHatch, hA * uDens + 0.37).rgb, sB = texture2D(uHatch, hB * uDens * 1.07 + 0.11).rgb;
          float lB = laid(clamp((pW - 0.4) / 0.6, 0.0, 1.0), sW, hB, vec2(0.8, 7.0));
          float ink = 1.0 - (1.0 - sA.r * smoothstep(0.10, 0.24, dk)) * (1.0 - sA.g * smoothstep(0.30, 0.42, dk))
            * (1.0 - sB.r * smoothstep(0.46, 0.58, dk) * lB) * (1.0 - sB.g * smoothstep(0.62, 0.72, dk) * lB)
            * (1.0 - sA.b * smoothstep(0.76, 0.86, dk)) * (1.0 - sB.b * smoothstep(0.88, 0.96, dk) * lB);
          ink *= 0.6 + 0.4 * smoothstep(0.15, 0.8, dk);
          vec3 col = uPaper;
          vec2 hM = turn(hc, hAng + 0.35); float band = hM.y / 0.46, across = fract(band) - 0.5;
          vec2 gS = vec2(dFdx(sW), dFdy(sW)), gB = vec2(dFdx(band), dFdy(band));
          float sBand = sW - across * dot(gS, gB) / max(dot(gB, gB), 1e-9) + (h11(floor(band)) - 0.5) * 0.07;
          float wash = step(sBand * 0.9 + 0.05, clamp((uTime - uWashT.x) / uWashT.y, 0.0, 1.0) * 1.001 - 0.0005) * uWashT.z;
          wash *= 0.78 + 0.14 * n2(vec2(hM.x * 0.5, hM.y * 6.0)) + 0.16 * smoothstep(0.38, 0.5, abs(across));
          col = mix(col, uWash, clamp(wash, 0.0, 1.0) * 0.9);
          col = mix(col, uInk, ink * 0.9);
          gl_FragColor = vec4(col, 1.0);`);
      };
      const depth = new THREE.MeshDepthMaterial();
      depth.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uTime: u.uTime, uT: u.uT, uWipe: u.uWipe });
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObjP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjP = transformed;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform vec2 uT; uniform vec4 uWipe; varying vec3 vObjP;')
          .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif ((dot(vObjP, uWipe.xyz) + uWipe.w) * 0.8 + 0.1 > clamp((uTime - uT.x) / uT.y * 1.6, 0.0, 1.0)) discard;');
      };
      m.userData.depth = depth;
      return m;
    }

    const STRIP = 10, sp = [], si = [];
    for (let i = 0; i <= STRIP; i++) { sp.push(i / STRIP, -1, 0, i / STRIP, 1, 0); if (i < STRIP) { const k = i * 2; si.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    const STROKE_VS = `
      attribute vec4 iA, iB, iT, iS;
      uniform float uTime, uBoil; uniform vec2 uRes;
      varying vec4 vL, vS; varying vec4 vK;
      ${NOISE}
      void main(){
        vec4 a = modelViewMatrix * vec4(iA.xyz, 1.0), b = modelViewMatrix * vec4(iB.xyz, 1.0);
        if (a.z > -0.3 && b.z > -0.3) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        if (a.z > -0.3) a = mix(b, a, (-0.3 - b.z) / (a.z - b.z)); else if (b.z > -0.3) b = mix(a, b, (-0.3 - a.z) / (b.z - a.z));
        a.xyz *= 0.997; b.xyz *= 0.997;
        vec4 ca = projectionMatrix * a, cb = projectionMatrix * b, c = mix(ca, cb, position.x);
        vec2 sa = ca.xy / ca.w * uRes * 0.5, sb = cb.xy / cb.w * uRes * 0.5, d = sb - sa;
        float len = max(length(d), 1e-3); vec2 dir = d / len, nrm = vec2(-dir.y, dir.x);
        float along = dot(c.xy / c.w * uRes * 0.5 - sa, dir), seed = iT.z, hw = iT.w * 0.5 + 1.5;
        float wob = (n1(seed * 31.7 + along / 90.0) - 0.5) * 2.0 + sin(position.x * 3.14159) * (h11(seed * 3.3) - 0.5) * 1.8;
        wob += (n1(seed * 17.3 + along / 60.0 + uBoil * 7.1) - 0.5) * 0.7;
        c.xy += nrm * (position.y * hw + wob * iS.z) / (uRes * 0.5) * c.w;
        gl_Position = c;
        vL = vec4(position.x, position.y * hw, along, len); vS = iS;
        vK = vec4(seed, iT.w * 0.5, iA.w, clamp((uTime - iT.x) / max(iT.y, 1e-3), 0.0, 1.0));
      }`;
    const STROKE_FS = `
      uniform vec3 uGraphite, uAccent; uniform float uOpacity;
      varying vec4 vL, vS; varying vec4 vK;
      ${NOISE}
      void main(){
        float prog = 1.0 - (1.0 - vK.w) * (1.0 - vK.w);
        if (vL.x > prog) discard;
        float seed = vK.x, loose = vK.z;
        float a = 1.0 - smoothstep(vK.y - 0.9, vK.y + 0.9, abs(vL.y));
        a *= mix(1.0, 0.58 + 0.42 * n1(seed * 13.1 + vL.z / 36.0), loose);
        a *= mix(1.0, smoothstep(-1.0, 4.0, vL.z) * (0.3 + 0.7 * smoothstep(0.0, 34.0, vL.w - vL.z)), loose);
        if (vS.w > 0.0) a *= step(fract(vL.z / vS.w + seed), 0.6);
        gl_FragColor = vec4(mix(uGraphite, uAccent, vS.y), a * vS.x * uOpacity);
      }`;
    const strokeMaterial = (opacity, extra) => new THREE.ShaderMaterial(Object.assign({
      vertexShader: STROKE_VS, fragmentShader: STROKE_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uTime: U.uTime, uBoil: U.uBoil, uRes: U.uRes, uGraphite: U.uGraphite, uAccent: U.uAccent, uOpacity: { value: opacity } },
    }, extra));

    function line(a, b, p = {}) {
      const ov = p.over || [0, 0], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(...d) || 1, n = d.map((x) => x / len);
      return { a: a.map((x, i) => x - n[i] * ov[0]), b: b.map((x, i) => x + n[i] * ov[1]), at: p.at == null ? -9 : p.at, dur: p.dur || 0.25, w: p.w || 3.2, ink: p.ink == null ? 0.88 : p.ink,
        accent: p.accent ? 1 : 0, wobble: p.wobble == null ? 1.4 : p.wobble, dash: p.dash || 0, loose: p.loose == null ? 1 : p.loose, seed: nextSeed() };
    }
    function strokes(list, p = {}) {
      const n = list.length, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), B = new Float32Array(n * 4), T = new Float32Array(n * 4), St = new Float32Array(n * 4);
      list.forEach((s, i) => { A.set([...s.a, s.loose], i * 4); B.set([...s.b, 0], i * 4); T.set([s.at, s.dur, s.seed, s.w], i * 4); St.set([s.ink, s.accent, s.wobble, s.dash], i * 4); });
      g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); g.setIndex(si);
      g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4));
      g.setAttribute('iT', new THREE.InstancedBufferAttribute(T, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(St, 4));
      g.instanceCount = n;
      const mesh = new THREE.Mesh(g, strokeMaterial(1, p.onTop ? { depthTest: false } : {}));
      mesh.frustumCulled = false; mesh.renderOrder = p.onTop ? 30 : 20; (p.parent || scene).add(mesh);
      if (p.ghost && !p.onTop) { const gh = new THREE.Mesh(g, strokeMaterial(p.ghost, { depthFunc: THREE.GreaterDepth })); gh.frustumCulled = false; gh.renderOrder = 10; (p.parent || scene).add(gh); }
      mesh.userData.set = (i, a, b) => { A.set(a, i * 4); B.set(b, i * 4); g.attributes.iA.needsUpdate = true; g.attributes.iB.needsUpdate = true; };
      return mesh;
    }
    function edgeStrokes(geo, p = {}) {
      const r = K.rng(p.seed || 11), e = new THREE.EdgesGeometry(geo, p.crease || 30).attributes.position, segs = [];
      for (let i = 0; i < e.count; i += 2) {
        let a = [e.getX(i), e.getY(i), e.getZ(i)], b = [e.getX(i + 1), e.getY(i + 1), e.getZ(i + 1)];
        if (b[1] - a[1] < -1e-3 || (Math.abs(b[1] - a[1]) <= 1e-3 && b[0] - b[2] * 0.5 < a[0] - a[2] * 0.5)) [a, b] = [b, a];
        if (!p.keep || p.keep(a, b)) segs.push({ a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) });
      }
      segs.sort((s, q) => (s.a[1] + s.b[1]) * 2 + s.a[0] * 0.2 - s.a[2] * 0.1 - ((q.a[1] + q.b[1]) * 2 + q.a[0] * 0.2 - q.a[2] * 0.1));
      const out = [], at = p.at == null ? -9 : p.at, span = (p.lineDur == null ? 0.6 : p.lineDur) * 0.72, over = p.over == null ? 0.14 : p.over, restate = p.restate == null ? 0.55 : p.restate;
      segs.forEach((s, i) => {
        const t0 = at + span * i / Math.max(1, segs.length - 1), dur = K.clamp(s.len * 0.08, 0.1, 0.3), ov = (k = 1) => Math.min(s.len * 0.25, r.range(0.25, 1) * over * k);
        if (p.construct && s.len > 1.4) out.push(line(s.a, s.b, { at: t0 - 0.4, dur: dur * 1.5, w: 2.1, ink: 0.26, wobble: 0.9, over: [r.range(0.4, 1.3), r.range(0.4, 1.3)] }));
        out.push(line(s.a, s.b, { at: t0, dur, w: p.w || 3.4, ink: p.ink || 0.9, over: [ov(), ov()], wobble: Math.min(1.5, s.len * 2) }));
        if (s.len > 0.4 && r() < restate) {
          const j = () => r.range(-0.028, 0.028);
          out.push(line(s.a.map((x) => x + j()), s.b.map((x) => x + j()), { at: t0 + dur * 0.8, dur, w: 2.4, ink: 0.42, over: [ov(1.5), ov(1.5)] }));
        }
      });
      return out;
    }
    function solid(geo, p = {}) {
      const mat = hatchMaterial(geo, p), mesh = new THREE.Mesh(geo, mat);
      if (p.pos) mesh.position.set(...p.pos); if (p.rot) mesh.rotation.set(...p.rot);
      mesh.castShadow = p.cast !== false; mesh.receiveShadow = true; mesh.customDepthMaterial = mat.userData.depth;
      (p.parent || scene).add(mesh);
      if (p.edges !== false) strokes(edgeStrokes(geo, p), { parent: mesh, ghost: p.ghost == null ? 0.11 : p.ghost });
      return mesh;
    }
    function write(text, p = {}) {
      const r = K.rng(text + (p.x || 0)), size = p.size || 1, lay = STROKEFONT.layout(text, { size, align: 'left', step: 0.11, spacing: p.spacing == null ? 0.2 : p.spacing });
      const map = p.map || ((x, y) => [x, y, 0]), cps = p.cps || 24, at = p.at == null ? -9 : p.at, w = p.w || 5, slant = p.slant == null ? 0.07 : p.slant, list = [];
      const ext = p.ext == null ? 0 : p.ext;
      lay.glyphs.forEach((gl, gi) => {
        const dx = r.range(-0.02, 0.02) * size, dy = r.range(-0.03, 0.03) * size, rot = r.range(-0.035, 0.035), cx = gl.x + gl.w / 2;
        const total = gl.strokeIndexes.reduce((s, k) => s + STROKEFONT.length(lay.strokes[k]), 0) || 1; let done = 0;
        for (const k of gl.strokeIndexes) {
          const st = lay.strokes[k], pts = st.points.map(([x, y]) => { const u = x - cx, v = y; return [(p.x || 0) + cx + u * Math.cos(rot) - v * Math.sin(rot) + v * slant + dx, (p.y || 0) + u * Math.sin(rot) + v * Math.cos(rot) + dy]; });
          if (st.closed) pts.push(pts[0]);
          for (let i = pts.length - 2; i > 0; i--) {
            const ax = pts[i][0] - pts[i - 1][0], ay = pts[i][1] - pts[i - 1][1], bx = pts[i + 1][0] - pts[i][0], by = pts[i + 1][1] - pts[i][1];
            if (Math.abs(ax * by - ay * bx) < 0.05 * Math.hypot(ax, ay) * Math.hypot(bx, by) && ax * bx + ay * by > 0) pts.splice(i, 1);
          }
          for (let i = 1; i < pts.length; i++) {
            const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]), e = ext / (l || 1);
            const a = [pts[i - 1][0] - (pts[i][0] - pts[i - 1][0]) * e, pts[i - 1][1] - (pts[i][1] - pts[i - 1][1]) * e], b = [pts[i][0] + (pts[i][0] - pts[i - 1][0]) * e, pts[i][1] + (pts[i][1] - pts[i - 1][1]) * e];
            list.push(line(map(a[0], a[1]), map(b[0], b[1]), { at: at + (gi + done / total) / cps, dur: l / total / cps, w, ink: p.ink == null ? 0.92 : p.ink, accent: p.accent, wobble: 0, loose: 0 }));
            done += l;
          }
        }
      });
      return { list, width: lay.width, end: at + lay.glyphs.length / cps };
    }
    return { U, solid, strokes, line, edgeStrokes, write, hatchMaterial };
  }

  const PAPER_FILTER = `
    uniform vec3 paper; uniform vec4 rub, smudgeA, smudgeB;
    ${NOISE}
    float fbm(vec2 p){ return 0.5 * n2(p) + 0.3 * n2(p * 2.1 + 5.0) + 0.2 * n2(p * 4.3 + 9.0); }
    float lum(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }
    void main(){
      vec2 p = vUv * res; vec3 c = texture2D(tex, vUv).rgb;
      float sm = 0.0;
      for (int i = 0; i < 2; i++) { vec4 z = i == 0 ? smudgeA : smudgeB; vec2 e = (p - z.xy) / z.zw; sm += smoothstep(1.0, 0.25, length(e) + 0.5 * (fbm(p * 0.004 + float(i) * 9.0) - 0.5)); }
      vec3 drag = vec3(0.0); float ws = 0.0;
      for (int i = 0; i < 10; i++) { float w = 1.0 - float(i) / 10.0; drag += texture2D(tex, vUv - vec2(0.94, -0.34) * float(i) * 4.0 / res).rgb * w; ws += w; }
      c = mix(c, drag / ws, 0.8 * sm) * (1.0 - 0.022 * sm);
      vec2 q = p - rub.xy; q = vec2(q.x * 0.97 + q.y * 0.24, -q.x * 0.24 + q.y * 0.97);
      float er = 1.0 - smoothstep(0.0, 14.0, length(vec2(max(abs(q.x) - rub.z, 0.0), q.y)) - rub.w + 9.0 * n2(p * 0.05));
      c = mix(c, paper, er * 0.8);
      float tooth = 0.55 * n2(p * 0.62) + 0.45 * n2(p * 1.45 + 31.0);
      float k = clamp(1.0 - lum(c) / lum(paper), 0.0, 1.0);
      vec3 sheet = paper * (1.0 + (fbm(p * 0.006) - 0.5) * 0.045 - (0.5 - tooth) * 0.035 + er * 0.012);
      sheet *= 1.0 - 0.05 * smoothstep(0.35, 0.95, length((vUv - 0.5) * vec2(1.0, 0.8)) * 1.6);
      float bite = mix(clamp(0.25 + 1.5 * tooth, 0.0, 1.6), 1.0, smoothstep(0.25, 0.9, k));
      gl_FragColor = vec4(clamp(sheet - (paper - c) * bite, 0.0, 1.0), 1.0);
    }`;

  // ================================================================ THE STYLE
  registerStyle({
    id: 'pencil-sketch-dedos',
    name: 'Pencil Sketch',
    family: 'Filters over 3D',
    topic: 'Por qué se arrugan los dedos en el agua',
    duration: DURATION,
    fonts: [],
    render: { samples: 16, preview: 4, shutter: 0, tone: 'linear', exposure: 1, bloom: 0, vignette: 0, grain: 0, fov: 30, near: 1, far: 160, background: PAPER },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const kit = pencilKit(S, { paper: PAPER, graphite: GRAPHITE, accent: ACCENT }), { solid, strokes, line, write } = kit;
      const P = plan(), rnd = K.rng(5);
      const disp = (hex) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
      S.addFilter(PAPER_FILTER, { paper: { value: disp(PAPER) }, rub: { value: new THREE.Vector4(820, 1480, 80, 26) },
        smudgeA: { value: new THREE.Vector4(250, 330, 210, 80) }, smudgeB: { value: new THREE.Vector4(900, 120, 220, 60) } });
      K.sun(S, { pos: [-6, 14, 8], target: [0, 2, 0], power: Math.PI, size: 8, soft: 0.22 });
      scene.add(new THREE.AmbientLight('#ffffff', Math.PI * 0.3));

      // ---------------------------------------------------------------- the subject: a fingertip, cut lengthwise
      // y runs from the middle of the finger (0) to the tip (L). The back of the finger (nail side) is -x, the pad +x.
      // The front half (z > 0) is cut away so the inside shows on the flat face at z = 0, like an anatomy plate.
      const L = 4.6, R = 1.12, BASE = -1.4;
      const rad = (y) => { const u = Math.max(0, y) / L; return R * (u < 0.7 ? 1 - 0.06 * u + (y < 0 ? 0.03 * Math.sin(-y * 2.2) : 0) : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.7) / 0.3, 2))) * (1 - 0.06 * 0.7)); };
      const prof = []; for (let i = 0; i <= 46; i++) { const y = BASE + (L - BASE) * (1 - Math.pow(1 - i / 46, 1.6)); prof.push(new THREE.Vector2(Math.max(rad(y), 1e-3), y)); }
      prof[prof.length - 1].x = 0.0;
      const pivot = new THREE.Group(); pivot.position.set(0, BASE, 0); scene.add(pivot); const fingerGroup = new THREE.Group(); fingerGroup.position.set(0, -BASE, 0); pivot.add(fingerGroup);
      const skinGeo = new THREE.LatheGeometry(prof, 48, Math.PI / 2, Math.PI);         // the back half (z <= 0)
      solid(skinGeo, { parent: fingerGroup, at: P.finger.at, lineDur: 0.6, fillAt: P.finger.fillAt, fillDur: P.finger.fill, angle: 0.4, fan: 0, crease: 50, construct: true, seed: 3, side: THREE.DoubleSide, lift: 0.08 });
      // the cut face: the outline of the finger, flat
      const cutShape = new THREE.Shape(); prof.forEach((p, i) => (i ? cutShape.lineTo(p.x, p.y) : cutShape.moveTo(p.x, p.y))); for (let i = prof.length - 1; i >= 0; i--) cutShape.lineTo(-prof[i].x, prof[i].y); cutShape.closePath();
      const cutGeo = new THREE.ShapeGeometry(cutShape, 24);
      solid(cutGeo, { parent: fingerGroup, edges: false, cast: false, gain: 0, lift: 0.86, fillAt: P.finger.fillAt + 0.3, fillDur: 0.6, angle: 0.75, fan: 0 });
      // outline of the cut, drawn as loose pencil lines
      const cutLines = []; const outl = [...prof.map((p) => [p.x, p.y, 0.01]), ...prof.slice().reverse().map((p) => [-p.x, p.y, 0.01])];
      for (let i = 1; i < outl.length; i++) cutLines.push(line(outl[i - 1], outl[i], { at: P.finger.at + 0.3 + i * 0.006, dur: 0.05, w: 3.6, wobble: 0.6, over: [0.01, 0.01] }));
      cutLines.push(line([-R * 1.05, 0.05, 0.01], [R * 1.05, 0.05, 0.01], { at: P.finger.at + 0.2, dur: 0.2, w: 2.4, ink: 0.5, over: [0.1, 0.12] }));   // the crease of the last joint
      strokes(cutLines, { parent: fingerGroup, ghost: 0 });
      // the bone and the nail, in section
      const bone = new THREE.Shape(); bone.moveTo(-0.36, 0.25); bone.lineTo(0.26, 0.25); bone.quadraticCurveTo(0.12, 1.6, 0.14, 2.6); bone.quadraticCurveTo(0.34, 2.95, 0.05, 3.15); bone.quadraticCurveTo(-0.3, 3.05, -0.22, 2.6); bone.quadraticCurveTo(-0.2, 1.6, -0.36, 0.25);
      solid(new THREE.ExtrudeGeometry(bone, { depth: 0.04, bevelEnabled: false }).translate(-0.18, 0, 0), { parent: fingerGroup, at: P.finger.at + 0.5, lineDur: 0.4, fillAt: P.finger.at + 0.8, fillDur: 0.5, gain: 0, lift: 0.74, angle: -0.6, fan: 0, ghost: 0, crease: 40 });
      const nailPts = []; for (let i = 0; i <= 12; i++) { const y = 2.55 + i / 12 * 1.55; nailPts.push(new THREE.Vector2(-rad(y) - 0.02, y)); }
      for (let i = 12; i >= 0; i--) { const y = 2.55 + i / 12 * 1.55; nailPts.push(new THREE.Vector2(-rad(y) - 0.14 + 0.08 * (i / 12), y)); }
      solid(new THREE.ExtrudeGeometry(new THREE.Shape(nailPts), { depth: 0.35, bevelEnabled: false }).translate(0, 0, -0.33), { parent: fingerGroup, at: P.finger.at + 0.6, lineDur: 0.3, fillAt: P.finger.at + 0.9, fillDur: 0.4, gain: 0, lift: 0.45, angle: 1.3, fan: 0, ghost: 0, crease: 40 });

      // the nerve: a red pencil line up the pad side, branching under the skin of the pad
      const NV = [[0.42, 0.0], [0.48, 1.0], [0.5, 2.0], [0.55, 3.0], [0.58, 3.6]], nerve = [];
      const nAt = P.nerve.at, nStep = P.nerve.dur / (NV.length + 3);
      for (let i = 1; i < NV.length; i++) nerve.push(line([NV[i - 1][0], NV[i - 1][1], 0.03], [NV[i][0], NV[i][1], 0.03], { at: nAt + (i - 1) * nStep, dur: nStep, w: 4.4, accent: 1, wobble: 0.8 }));
      for (const [dx, dy] of [[0.25, 0.35], [0.3, 0.05], [0.12, 0.5], [0.28, -0.3]]) nerve.push(line([0.58, 3.6, 0.03], [0.58 + dx, 3.6 + dy, 0.03], { at: nAt + NV.length * nStep + 0.05, dur: 0.15, w: 3.2, accent: 1, wobble: 0.6 }));
      strokes(nerve, { parent: fingerGroup, ghost: 0 });
      // signal pulses along the nerve: short red ticks that run up to the pad
      const pulse = strokes(P.pulses.map(() => line([0, 0, 0], [0, 0.01, 0], { at: -9, w: 9, accent: 1, wobble: 0, loose: 0 })), { parent: fingerGroup, onTop: false });

      // the vessels: two tubes under the skin of the pad, washed red; they narrow when the nerve has spoken
      const vessels = [0.72, 0.8].map((x, i) => {
        const pts = []; for (let k = 0; k <= 10; k++) { const y = 0.3 + k / 10 * 3.6; pts.push([Math.min(x - 0.02 * i, rad(y) - 0.13 - i * 0.07), y, 0.0]); }
        return solid(K.tube(pts, 0.085 - i * 0.012, { segments: 40, radial: 12 }), { parent: fingerGroup, at: P.vessels.at + i * 0.1, lineDur: 0.3, fillAt: P.vessels.at + 0.2, fillDur: 0.4, wash: WASH, washAt: P.vessels.washAt, washDur: 0.5, angle: 1.4, fan: 0, ghost: 0, crease: 60, restate: 0 });
      });
      vessels.forEach((v) => { v.userData.x0 = 0; });

      // the wrinkles: curved lines laid on the outside of the pad as it puckers
      const wr = [], wrR = K.rng(17);
      for (let i = 0; i < 9; i++) {
        const y0 = 2.6 + i * 0.2, ph = wrR.range(0, 6), pts = [];
        for (let k = 0; k <= 14; k++) { const phi = Math.PI / 2 + (0.05 + 0.9 * k / 14) * Math.PI / 2, y = y0 + 0.05 * Math.sin(k * 0.9 + ph); const r = rad(Math.min(y, L - 0.05)) + 0.012; pts.push([r * Math.sin(phi), y, r * Math.cos(phi)]); }
        for (let k = 1; k < pts.length; k++) wr.push(line(pts[k - 1], pts[k], { at: P.wrinkles + i * 0.07 + k * 0.012, dur: 0.02, w: 3.2, ink: 0.85, wobble: 0.5, loose: 0 }));
      }
      strokes(wr, { parent: fingerGroup, ghost: 0 });

      // water: drops that land on the tip and run down the pad, and wavy lines of the water the finger was in
      const drops = P.drops.map((t0, i) => ({ t0, m: solid(new THREE.SphereGeometry(0.2 - i * 0.02, 18, 12).scale(0.85, 1.15, 0.85), { parent: fingerGroup, at: t0 - 0.2, lineDur: 0.12, fillAt: t0 - 0.1, fillDur: 0.2, gain: 0, lift: 0.75, angle: 1.0, fan: 0, crease: 80, ghost: 0, restate: 0 }) }));
      const water = [], wv = K.rng(9);
      for (let j = 0; j < 3; j++) { const y = -0.35 - j * 0.32, ph = wv.range(0, 6); for (let k = 0; k < 18; k++) { const x0 = -2.2 + k * 0.26, a = [x0, y + 0.06 * Math.sin(k * 1.3 + ph), 0.4], b = [x0 + 0.26, y + 0.06 * Math.sin((k + 1) * 1.3 + ph), 0.4]; water.push(line(a, b, { at: P.drops[0] - 0.2 + j * 0.15 + k * 0.012, dur: 0.03, w: 2.6, ink: 0.55 - j * 0.12, wobble: 0.4, loose: 0 })); } }
      strokes(water, { ghost: 0 });

      // the wet pebble the wrinkled pad grips at the end
      const pebbleGeo = new THREE.LatheGeometry([[0, -0.3], [0.42, -0.27], [0.6, -0.12], [0.64, 0.0], [0.58, 0.14], [0.38, 0.27], [0, 0.31]].map(([x, y]) => new THREE.Vector2(x, y)), 28);   // a flat river stone with a soft rim
      const PEB = [2.55, 2.9, -0.3];
      const pebble = solid(pebbleGeo, { pos: PEB, rot: [0.25, 0, 1.25], at: P.pebble, lineDur: 0.4, fillAt: P.pebble + 0.2, fillDur: 0.5, angle: 0.6, fan: 0.2, crease: 25, ghost: 0, restate: 0.3 });
      const treads = []; for (let i = 0; i < 5; i++) { const a = [PEB[0] - 0.85, PEB[1] - 0.35 + i * 0.18, 0.6], b = [PEB[0] - 0.62, PEB[1] - 0.3 + i * 0.18, 0.6]; treads.push(line(a, b, { at: P.tilt[1] + 0.05 + i * 0.05, dur: 0.08, w: 3.6, accent: 1, wobble: 0.3, loose: 0 })); }
      strokes(treads, { ghost: 0 });

      // ---------------------------------------------------------------- the page: title and notes lettered on the sheet
      const page = new THREE.Group(), FV = 2 * Math.tan(THREE.MathUtils.degToRad(S.R.fov) / 2) / S.H, PZ = -1 / FV, PAGE_AT = 8, onPage = (x, y) => [x, y, PZ];
      scene.add(page);
      const ink = [], guide = (x0, x1, y, size, at) => { for (const s of [-0.5, 0.5]) ink.push(line(onPage(x0, y + s * size * 1.06), onPage(x1, y + s * size * 1.06), { at, dur: 0.2, w: 1.8, ink: 0.24, wobble: 0.6 })); };
      const TS = 62, title = write(TITLE, { size: TS }), tx = -title.width / 2, ty = 800;
      guide(tx - 40, tx + title.width + 60, ty, TS, -6);
      ink.push(...write(TITLE, { x: tx, y: ty, size: TS, w: 6.6, map: onPage, at: -5, ext: 0.7 }).list);
      ink.push(line(onPage(tx - 6, ty - TS * 0.86), onPage(tx + title.width * 0.7, ty - TS * 0.86 + 5), { at: -5, w: 3.6, accent: 1, wobble: 1.6 }));
      const NS = 44, nx = -400, rows = [-430, -560, -690, -820];
      const notes = STAGES.map((st, i) => {
        const y = rows[i], at = P.notes[i];
        guide(nx - 36, nx + 820, y, NS, at - 0.25);
        ink.push(...write(String(i + 1), { x: nx - (i === 0 ? 5 : 11), y, size: NS * 0.8, w: 5, map: onPage, at, accent: 1, ext: 0.6, slant: 0.02 }).list);
        const R0 = NS * 0.88, M = 26, turns = 1.12, ph = 2.2;
        for (let k = 0; k < M; k++) { const a0 = ph + k / M * turns * 6.283, a1 = ph + (k + 1.25) / M * turns * 6.283, r0 = R0 * (1 + 0.1 * k / M), r1 = R0 * (1 + 0.1 * (k + 1) / M); ink.push(line(onPage(nx + Math.cos(a0) * r0 * 1.05, y + Math.sin(a0) * r0), onPage(nx + Math.cos(a1) * r1 * 1.05, y + Math.sin(a1) * r1), { at: at + 0.04 + k * 0.006, dur: 0.02, w: 3.4, accent: 1, wobble: 0, loose: 0, ink: 0.85 })); }
        const word = write(st.label, { x: nx + NS * 1.5, y, size: NS, w: 5.6, map: onPage, at: at + 0.2, cps: 26, ext: 0.6 });
        ink.push(...word.list);
        return { y, at, end: word.end, wx: nx + NS * 1.5 + word.width };
      });
      strokes(ink, { parent: page, onTop: true });
      // leader lines: from the end of each note up to its part, so they swing as the drawing turns
      const anchors = [() => dropTip, () => [0.5, 2.0, 0.03], () => [0.72, 2.3, 0.05], () => contact];
      let dropTip = [0.6, 4.2, 0.0], contact = [R, 3.6, -0.2];
      const leaders = strokes(notes.flatMap((n) => [line([0, 0, 0], [1, 0, 0], { at: n.end, dur: 0.22, w: 2.6, ink: 0.8, wobble: 1.2 }), line([0, 0, 0], [1, 0, 0], { at: n.end + 0.2, dur: 0.05, w: 3, wobble: 0 }), line([0, 0, 0], [1, 0, 0], { at: n.end + 0.24, dur: 0.05, w: 3, wobble: 0 })]), { parent: page, onTop: true });

      // ---------------------------------------------------------------- camera: one slow arc round the finger, rising and pulling back
      // keys: [angle round (deg from straight at the cut face), height angle, distance, aim x, aim y]
      const shot = K.path([[0, [14, 8, 21.0, 0.3, 0.55]], [3, [21, 10, 21.6, 0.45, 0.55]], [6, [29, 12, 22.3, 0.65, 0.55]], [9, [37, 14, 23.0, 0.85, 0.6]], [DURATION, [41, 15, 23.4, 0.95, 0.6]]]);
      const radd = THREE.MathUtils.degToRad, v = new THREE.Vector3(), w = new THREE.Vector3();

      return {
        update(t) {
          kit.U.uTime.value = t;
          kit.U.uBoil.value = Math.floor(t * 7.5 + 0.5);
          // the finger tilts over to press its pad on the pebble
          const tilt = K.seg(t, P.tilt[0], P.tilt[1], K.ease.inOut), press = Math.sin(Math.PI * K.seg(t, P.tilt[1] - 0.1, P.tilt[1] + 0.3)) * 0.03;
          pivot.rotation.set(0, 0, -0.2 * tilt - press);
          // vessels narrow: squeezed across, never along
          const sq = K.seg(t, P.vessels.squeeze[0], P.vessels.squeeze[1], K.ease.inOut);
          vessels.forEach((m, i) => { const k = 1 - 0.55 * sq; m.scale.set(1, 1, k); m.position.x = (1 - k) * (0.74 + i * 0.05) * 0.35; });
          // drops: fall onto the tip, then slide down the pad and away
          drops.forEach((d, i) => {
            const a = t - d.t0, fall = K.clamp(1 - a / 0.35), slide = K.seg(a, 0.35, 1.6, K.ease.in);
            const y = L + 0.1 - 0.15 * i + 2.2 * fall * fall - 2.6 * slide, yc = K.clamp(y, 0.2, L);
            const x = a < 0.35 ? 0.55 + 0.15 * i : rad(yc) * 0.95 + 0.14;
            d.m.position.set(x, y, a < 0.35 ? -0.2 : -0.32 - 0.06 * i); d.m.visible = a > -0.2 && slide < 1;
          });
          dropTip = [rad(L - 0.4) * 0.8, L - 0.35, -0.2];
          // pulses run up the nerve
          P.pulses.forEach((t0, i) => { const u = K.seg(t, t0, t0 + 0.45), y = 0.2 + 3.3 * u, x = 0.42 + 0.05 * y; const on = u > 0 && u < 1; pulse.userData.set(i, [x, y, 0.04, 0], [x + 0.008, y + (on ? 0.18 : 0), 0.04, 0]); });
          // camera
          const [yaw, til, dist, ax, ay] = shot(t), cy = Math.cos(radd(yaw)), sy = Math.sin(radd(yaw)), ct = Math.cos(radd(til));
          const aim = [ax, ay, 0];
          K.look(camera, [aim[0] + sy * ct * dist, aim[1] + Math.sin(radd(til)) * dist, aim[2] + cy * ct * dist], aim);
          camera.updateMatrixWorld(); pivot.updateMatrixWorld(true);
          page.position.copy(camera.position); page.quaternion.copy(camera.quaternion); page.scale.setScalar(PAGE_AT * FV); page.updateMatrixWorld();
          contact = fingerGroup.localToWorld(w.set(R * 0.98, 3.3, -0.15)).toArray();
          notes.forEach((n, i) => {
            const an = anchors[i](), p = i === 3 ? an : fingerGroup.localToWorld(w.set(an[0], an[1], an[2])).toArray();
            page.worldToLocal(v.set(...p));
            const k = v.z / PZ, a = [(n.wx + 24) * k, (n.y + 6) * k, v.z], b = [v.x, v.y, v.z];
            const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, h = 17 * k;
            leaders.userData.set(i * 3, [...a, 1], [...b, 0]);
            for (const s of [1, 2]) { const an2 = s === 1 ? 0.42 : -0.42, c = Math.cos(an2), sn = Math.sin(an2); leaders.userData.set(i * 3 + s, [b[0] - (ux * c - uy * sn) * h, b[1] - (ux * sn + uy * c) * h, v.z, 0], [...b, 0]); }
          });
        },
      };
    },

    sound(k) {
      const P = plan(), r = globalThis.K.rng(3);
      const pencil = (t, dur, gain = 0.8, pan = 0) => k.play('stroke', t, { material: 'pencil', dur, gain, pan });
      const lines = (t, n, gap, dur, gain, pan) => { for (let i = 0; i < n; i++) pencil(t + i * gap, dur * r.range(0.8, 1.2), gain * r.range(0.8, 1.1), pan + r.range(-0.15, 0.15)); };
      const scribble = (t, dur, gain, pan) => k.withMinor(() => { for (let x = 0; x < dur; x += 0.085) pencil(t + x, 0.06, gain * (0.7 + 0.3 * ((x / 0.085) % 2)), pan + r.range(-0.1, 0.1)); });
      k.bed('room', 0, DURATION, { gain: 0.7 });
      STAGES.forEach((st, i) => { const t = P.notes[i], word = st.label.length / 26; pencil(t, 0.07, 0.7, 0.3); pencil(t + 0.05, 0.16, 0.6, 0.3); k.withMinor(() => lines(t + 0.2, st.label.length, 1 / 26, 0.035, 0.75, 0.35)); pencil(t + 0.2 + word, 0.2, 0.55, 0.2); k.play('tick', t + 0.44 + word, { gain: 0.5, f: 2600, pan: 0.2 }); });
      // water: drops land with a small wet tick, and the waves are lettered on
      P.drops.forEach((t0, i) => { k.play('blip', t0 + 0.35, { gain: 0.35, f: ['E6', 'G6', 'C7'][i], type: 'sine' }); k.noise(t0 + 0.35, { dur: 0.06, filter: 'bandpass', f: 1800, q: 3, gain: 0.12 }); });
      lines(P.drops[0] - 0.2, 3, 0.15, 0.25, 0.5, -0.2);
      // the nerve: one long red pull, then three pulses
      pencil(P.nerve.at, P.nerve.dur, 0.7, 0.1); P.pulses.forEach((t0, i) => k.play('blip', t0, { gain: 0.22, f: ['A5', 'C6', 'E6'][i], type: 'sine' }));
      // vessels: outline, the marker wash, then they squeeze shut
      lines(P.vessels.at, 4, 0.08, 0.2, 0.6, 0.2);
      k.play('stroke', P.vessels.washAt, { material: 'marker', dur: 0.4, gain: 0.5, pan: 0.2 });
      k.tone(P.vessels.squeeze[0], { f: [[0, 220], [P.vessels.squeeze[1] - P.vessels.squeeze[0], 130]], type: 'triangle', dur: P.vessels.squeeze[1] - P.vessels.squeeze[0], gain: 0.05, a: 0.2 });
      // wrinkles: a quick run of short strokes
      scribble(P.wrinkles, 0.75, 0.5, 0.25);
      // the grip: the pebble is drawn, the finger leans over and presses: a small, dry tock
      lines(P.pebble, 4, 0.1, 0.12, 0.5, 0.4); k.play('tock', P.tilt[1], { gain: 0.5, f: 420, pan: 0.3 }); k.play('press', P.tilt[1], { gain: 0.35 });
      lines(P.tilt[1] + 0.05, 5, 0.05, 0.08, 0.6, 0.35);
      k.play('tock', P.end + 0.4, { gain: 0.45, f: 520 });       // the pencil is put down
    },
  });
}
