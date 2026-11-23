{
  // ---------------------------------------------------------------- content: the play (change this block first for a new story)
  // "El efecto puerta" (Radvansky, Universidad de Notre Dame): you go to the kitchen for a glass of water, the doorway
  // works like a change of scene for the brain, the thought is filed away, and in the kitchen you stand there not
  // knowing why you came. Back in the living room, it comes back. One set: living room on the left, kitchen on the
  // right, a doorway in the middle. Crossing the doorway IS the scene change, and it happens in view.
  const CARDS = [
    { place: '1 · EL SALÓN', lines: ['VA A LA COCINA', 'A POR UN VASO DE AGUA'] },
    { place: '2 · LA PUERTA', lines: ['EL CEREBRO CAMBIA', 'DE ESCENA Y LO ARCHIVA'] },
    { place: '3 · LA COCINA', lines: ['¿A QUÉ VENÍA YO?'] },
    { place: '4 · DE VUELTA AL SALÓN', lines: ['¡EL VASO DE AGUA!'] },
  ];

  // The prompt book: every move of scenery, actors and lamps on one clock. Picture and sound both read these times.
  const CUE = {
    bubbleIn: [0.35, 1.15],     // the thought (a glass of water) is flown in over her head
    walk1: [2.6, 4.9],          // she slides along her slot toward the doorway and through it
    cross1: 4.05,               // the moment she is in the doorway
    file: [4.1, 4.75],          // the thought is pulled up into the flies: filed away
    card: [4.3, 6.55, 9.25],    // the front card is pulled, showing the next
    qIn: [5.4, 6.0],            // a question mark is flown in instead
    puzzle: [6.0, 7.9],         // she looks about, lost (the scratching-head card)
    walk2: [8.0, 9.9],          // back the way she came
    cross2: 8.85,               // in the doorway again
    qOut: [8.85, 9.3],          // the question mark goes up
    back: [9.0, 9.6],           // and the glass of water comes down again
    aha: 9.95,                  // a little hop: remembered
  };
  const D = 12;

  registerStyle({
    id: 'spotlight-stage-puerta',
    name: 'Spotlight Stage',
    family: 'Spaces and journeys',
    topic: 'El efecto puerta: por qué olvidas a qué ibas al entrar en otra habitación',
    duration: D,
    fonts: ['500 100px "Oswald"', '700 100px "Oswald"', '800 100px "Playfair Display"'],
    render: { samples: 40, shutter: 0.4, tone: 'filmic', exposure: 1.0, bloom: 0.3, bloomThreshold: 1.3, vignette: 0.42, grain: 0.014, fov: 30, background: '#010102' },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const TAU = Math.PI * 2;
      const add = (geo, mat, pos, parent = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(pos[0], pos[1], pos[2]); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };

      // ------------------------------------------------------------ the stage: a tall, narrow opening for a vertical picture
      const CURTAIN_Z = 0.15, CURTAIN_TOP = 11, WING_X = 3.9, OPEN_X = 2.5, HEM_Y = 7.0, BACK_Z = -4.4;
      const Z = { wall: -2.1, mid: -1.85, men: -1.6, door: -1.25, front: -0.8, easel: 0.75 };

      // ------------------------------------------------------------ beams: depth pre-pass, haze, the proscenium gate (as in the reference)
      const HAZE_GAIN = 0.4;
      const gateU = { value: new THREE.Vector3(CURTAIN_Z, OPEN_X, HEM_Y) };
      const depthRT = new THREE.WebGLRenderTarget(S.W, S.H, { depthTexture: new THREE.DepthTexture(S.W, S.H), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
      const pre = { tDepth: { value: depthRT.depthTexture }, uProjInv: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2(S.W, S.H) } };
      const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
      const probe = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)), new THREE.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false, depthTest: false }));
      probe.frustumCulled = false; probe.renderOrder = 4; scene.add(probe);
      let inPre = false;
      probe.onBeforeRender = (renderer, sc, cam) => {
        if (inPre) return; inPre = true;
        const rt = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, hide = [dust, probe, ...lamps.map((L) => L.beam)].filter((o) => o.visible);
        hide.forEach((o) => { o.visible = false; }); sc.overrideMaterial = depthOnly; renderer.shadowMap.autoUpdate = false;
        renderer.setRenderTarget(depthRT); renderer.clear(); renderer.render(sc, cam);
        sc.overrideMaterial = null; renderer.shadowMap.autoUpdate = auto; hide.forEach((o) => { o.visible = true; });
        renderer.setRenderTarget(rt); pre.uProjInv.value.copy(cam.projectionMatrix).invert();
        inPre = false;
      };
      const BEAM_VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
      const HAZE = `
        float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
        float haze(vec3 p, float t){ return 0.45 + 0.85 * vn(p * 0.5 + vec3(0.11, -0.05, 0.07) * t) + 0.5 * vn(p * 1.5 + vec3(-0.16, 0.09, 0.12) * t); }
        uniform vec3 uGate;
        float gate(vec3 p, vec3 apex){
          float a = apex.z - uGate.x, b = p.z - uGate.x; if (a * b >= 0.0) return 1.0;
          vec3 h = mix(apex, p, a / (a - b));
          return smoothstep(0.0, 0.2, uGate.y - abs(h.x)) * smoothstep(0.0, 0.2, uGate.z - h.y);
        }`;
      const BEAM_FS = `
        uniform vec3 uApex, uDir, uColor; uniform float uCosO, uCosI, uNear, uLen, uTime, uSeed, uWingX;
        uniform sampler2D tDepth; uniform mat4 uProjInv; uniform vec2 uRes;
        varying vec3 vW;
        ${HAZE}
        void main(){
          vec3 ro = cameraPosition, rd = normalize(vW - ro), co = ro - uApex;
          float dv = dot(rd, uDir), cv = dot(co, uDir), c2 = uCosO * uCosO;
          float a = dv * dv - c2, b = dv * cv - dot(rd, co) * c2, c = cv * cv - dot(co, co) * c2, disc = b * b - a * c;
          if (disc <= 0.0 || abs(a) < 1e-6) discard;
          float sq = sqrt(disc), tA = (-b - sq) / a, tB = (-b + sq) / a, t0, t1;
          if (a < 0.0) { t0 = tB; t1 = tA; if (cv + dv * 0.5 * (t0 + t1) < 0.0) discard; }
          else if (dv > 0.0) { t0 = max(tA, tB); t1 = 1e4; } else { t0 = -1e4; t1 = min(tA, tB); }
          float sN = (uNear - cv) / dv, sL = (uLen - cv) / dv;
          t0 = max(t0, min(sN, sL)); t1 = min(t1, max(sN, sL));
          float tf = (0.005 - ro.y) / rd.y; if (rd.y < 0.0) t1 = min(t1, tf); else t0 = max(t0, tf);
          vec2 suv = gl_FragCoord.xy / uRes;
          vec4 vp = uProjInv * vec4(suv * 2.0 - 1.0, texture2D(tDepth, suv).x * 2.0 - 1.0, 1.0);
          t1 = min(t1, length(vp.xyz / vp.w));
          t0 = max(t0, 0.0);
          if (t1 <= t0) discard;
          const int N = 26;
          float dt = (t1 - t0) / float(N), jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uSeed) * 43758.5453), sum = 0.0;
          for (int i = 0; i < N; i++) {
            vec3 p = ro + rd * (t0 + (float(i) + jit) * dt), q = p - uApex;
            float h = dot(q, uDir), ca = h / length(q);
            float edge = smoothstep(uCosO, uCosI, ca);
            float fall = pow(uNear / h, 1.5);
            float wing = (p.z < uGate.x && abs(p.x) > uWingX) ? 0.0 : 1.0;
            sum += edge * fall * haze(p, uTime) * gate(p, uApex) * wing;
          }
          float fwd = 0.75 + 0.9 * pow(0.5 - 0.5 * dv, 2.0);
          gl_FragColor = vec4(uColor * sum * dt * fwd, 1.0);
        }`;
      const unitCone = new THREE.ConeGeometry(1, 1, 56, 1, false); unitCone.translate(0, -0.5, 0); unitCone.rotateX(Math.PI);
      const lamps = [], yAxis = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), tmp = new THREE.Vector3();
      function makeLamp(o) {
        const L = { o, color: new THREE.Color('#ffffff'), level: 0, apex: new THREE.Vector3(), dir: new THREE.Vector3(0, -1, 0), cosO: 1, cosI: 1 };
        L.light = K.spot(S, { pos: o.pos, target: [0, 0, 0], power: 0, angle: o.angle, penumbra: o.penumbra, soft: o.soft == null ? 0.08 : o.soft, shadow: o.shadow !== false, mapSize: o.mapSize || 2048, near: 0.6, far: 40, bias: -0.0006 });
        L.uni = { uApex: { value: L.apex }, uDir: { value: L.dir }, uColor: { value: new THREE.Color() }, uCosO: { value: 1 }, uCosI: { value: 1 }, uNear: { value: 1 }, uLen: { value: 30 }, uTime: { value: 0 }, uSeed: { value: 0 }, uWingX: { value: WING_X + 0.4 }, uGate: gateU, tDepth: pre.tDepth, uProjInv: pre.uProjInv, uRes: pre.uRes };
        L.beam = new THREE.Mesh(unitCone, new THREE.ShaderMaterial({ vertexShader: BEAM_VS, fragmentShader: BEAM_FS, uniforms: L.uni, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
        L.beam.frustumCulled = false; L.beam.renderOrder = 5; scene.add(L.beam);
        L.set = (aim, level, q = {}) => {
          const ang = q.angle == null ? o.angle : q.angle, lensR = o.lens || 0.14;
          if (q.color) L.color.setRGB(q.color[0], q.color[1], q.color[2]);
          dir.set(aim[0] - o.pos[0], aim[1] - o.pos[1], aim[2] - o.pos[2]).normalize();
          const near = lensR / Math.tan(ang);
          L.apex.set(o.pos[0], o.pos[1], o.pos[2]).addScaledVector(dir, -near); L.dir.copy(dir); L.level = level;
          L.cosO = Math.cos(ang); L.cosI = Math.cos(ang * (1 - o.penumbra));
          L.light.position.copy(L.apex); L.light.target.position.set(aim[0], aim[1], aim[2]); L.light.angle = ang; L.light.color.copy(L.color); L.light.intensity = o.power * level;
          const u = L.uni; u.uCosO.value = L.cosO; u.uCosI.value = L.cosI; u.uNear.value = near;
          u.uColor.value.copy(L.color).multiplyScalar(level * (o.haze == null ? 1 : o.haze) * HAZE_GAIN);
          const len = q.reach == null ? 30 : tmp.set(aim[0], aim[1], aim[2]).sub(L.apex).length() + q.reach, r = len * Math.tan(ang) * 1.04;
          u.uLen.value = len;
          L.beam.position.copy(L.apex); L.beam.quaternion.setFromUnitVectors(yAxis, dir); L.beam.scale.set(r, len, r); L.beam.visible = level > 0.002;
        };
        lamps.push(L); return L;
      }
      // the rig: a follow spot on her, a narrow one on the thought, two crossed washes, a top light, a special on the easel
      const follow = makeLamp({ pos: [-4.5, 8.4, 13], power: 950, angle: 0.13, penumbra: 0.5, lens: 0.16, haze: 1.5, soft: 0.12 });
      const follow2 = makeLamp({ pos: [4.6, 8.8, 13], power: 900, angle: 0.08, penumbra: 0.45, lens: 0.16, haze: 1.0, soft: 0.1 });
      const wash = [-1, 1].map((s) => makeLamp({ pos: [s * 4.6, 6.6, 11], power: 560, angle: 0.42, penumbra: 0.85, lens: 0.2, haze: 0.05, dust: 0.15, soft: 0.16 }));
      const top = makeLamp({ pos: [0.2, 10, -0.5], power: 1300, angle: 0.15, penumbra: 0.6, lens: 0.14, haze: 2.4, soft: 0.06 });
      const cardLamp = makeLamp({ pos: [1.2, 6.8, 11.5], power: 820, angle: 0.18, penumbra: 0.45, lens: 0.14, haze: 0.1, dust: 0.3, soft: 0.1, mapSize: 1024 });

      // ------------------------------------------------------------ dust that only shows inside a beam
      const NL = lamps.length, NDUST = 2400, dr = K.rng(7), dp = new Float32Array(NDUST * 3), ds = new Float32Array(NDUST * 4);
      for (let i = 0; i < NDUST; i++) { dp.set([dr.range(-4.5, 4.5), dr.range(0.1, 8), dr.range(-2.5, 6)], i * 3); ds.set([dr(), dr(), dr(), dr()], i * 4); }
      const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3)); dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(ds, 4));
      const dustU = { uTime: { value: 0 }, uA: { value: lamps.map(() => new THREE.Vector3()) }, uD: { value: lamps.map(() => new THREE.Vector3()) }, uC: { value: lamps.map(() => new THREE.Color()) }, uK: { value: lamps.map(() => new THREE.Vector3()) }, uGate: gateU, uPx: { value: S.H / (2 * Math.tan(15 * Math.PI / 180)) } };
      const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
        uniforms: dustU, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
        vertexShader: `uniform float uTime, uPx; uniform vec3 uA[${NL}], uD[${NL}], uC[${NL}], uK[${NL}]; attribute vec4 aSeed; varying vec3 vC;
          ${HAZE}
          void main(){
            vec3 p = position + vec3(sin(uTime * 0.31 + aSeed.x * 6.28) * 0.22 + uTime * 0.035, uTime * (0.02 + 0.03 * aSeed.y) + sin(uTime * 0.5 + aSeed.z * 6.28) * 0.06, cos(uTime * 0.27 + aSeed.w * 6.28) * 0.2);
            vec3 c = vec3(0.0);
            for (int i = 0; i < ${NL}; i++) { vec3 q = p - uA[i]; float h = dot(q, uD[i]); if (h > uK[i].z) c += uC[i] * smoothstep(uK[i].x, uK[i].y, h / length(q)) * pow(uK[i].z / h, 1.5) * gate(p, uA[i]); }
            float glint = 0.25 + 0.75 * pow(abs(sin(uTime * (0.8 + 2.4 * aSeed.y) + aSeed.x * 40.0)), 8.0);
            vC = c * glint;
            vec4 mv = viewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv; gl_PointSize = (0.011 + 0.01 * aSeed.z) * uPx / -mv.z;
          }`,
        fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vC * smoothstep(0.5, 0.15, d), 1.0); }',
      }));
      dust.frustumCulled = false; dust.renderOrder = 6; scene.add(dust);

      // ------------------------------------------------------------ the house curtain and valance (as in the reference)
      const velvetMap = K.canvasTex(512, 1024, (c, w, h) => {
        c.fillStyle = '#6a0812'; c.fillRect(0, 0, w, h);
        const r = K.rng(3);
        for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r.chance(0.5) ? '40,0,6' : '190,40,50'},${r.range(0.02, 0.07)})`; c.fillRect(r.range(0, w), 0, r.range(1, 3), h); }
        const g = c.createLinearGradient(0, h * 0.925, 0, h * 0.965); g.addColorStop(0, '#6b4a12'); g.addColorStop(0.3, '#e0b04a'); g.addColorStop(0.7, '#c8962f'); g.addColorStop(1, '#5a3c0c');
        c.fillStyle = g; c.fillRect(0, h * 0.925, w, h * 0.04);
        for (let x = 0; x < w; x += 8) { c.fillStyle = r.chance(0.5) ? '#d39a2c' : '#a8701a'; c.fillRect(x, h * 0.966, 5, h * 0.034); }
      }, { repeat: [5, 1] });
      const warmU = { value: new THREE.Color('#ffb48a').multiplyScalar(0.2) };
      const velvetMat = (map) => {
        const m = new THREE.MeshPhysicalMaterial({ map, roughness: 0.92, sheen: 1, sheenColor: new THREE.Color('#e02a34'), sheenRoughness: 0.4, side: THREE.DoubleSide });
        m.onBeforeCompile = (sh) => {
          sh.uniforms.uWarm = warmU;
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uWarm;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
            { vec3 wl = normalize((viewMatrix * vec4(0.3, 0.5, 0.8, 0.0)).xyz); float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
              reflectedLight.directDiffuse += uWarm * material.diffuseColor * (max(dot(normal, wl), 0.0) + 2.5 * rim); }`);
        };
        return m;
      };
      const velvet = velvetMat(velvetMap);
      const NF = 7, CLOTH = 1.45 * (WING_X + 0.12);
      function makeCurtain(side) {
        const NU = 126, NV = 26, geo = new THREE.PlaneGeometry(1, 1, NU, NV), pos = geo.attributes.position, uv = geo.attributes.uv, r = K.rng(side + 5);
        const foldAmp = Array.from({ length: NF + 2 }, () => r.range(0.75, 1.2)), foldPh = Array.from({ length: NF + 2 }, () => r.range(-0.5, 0.5));
        const mesh = add(geo, velvet, null); mesh.frustumCulled = false;
        let last = '';
        mesh.userData.set = (lead, lag) => {
          const key = lead.toFixed(4) + '|' + lag.toFixed(4); if (key === last) return; last = key;
          const span = WING_X - lead, lam = span / NF;
          const amp = K.clamp(lam / (2 * Math.PI) * Math.sqrt(2 * Math.max(0, (CLOTH / span) ** 2 - 1)) * 0.7, 0.08, 0.2);
          for (let i = 0; i < pos.count; i++) {
            const u = uv.getX(i), v = uv.getY(i), cf = u * NF, k = Math.floor(cf), f = cf - k;
            const a = K.lerp(foldAmp[k], foldAmp[k + 1], f) * (0.8 + 0.35 * (1 - v)), ph = K.lerp(foldPh[k], foldPh[k + 1], f) * (1 - v) * 0.9;
            const s = 2 * Math.PI * (cf + ph * 0.25);
            const z = amp * a * (Math.sin(s) + 0.28 * Math.sin(2 * s + 1.1 + 2.2 * v));
            const hang = (1 - v) * (1 - v) * (0.25 + 0.75 * u);
            pos.setXYZ(i, side * (WING_X - span * u - lag * hang), 0.02 + v * (CURTAIN_TOP - 0.02), CURTAIN_Z + z + (side > 0 ? 0.07 : 0));
          }
          pos.needsUpdate = true; geo.computeVertexNormals();
        };
        return mesh;
      }
      const curtains = [makeCurtain(-1), makeCurtain(1)];
      {
        const map = velvetMap.clone(); map.repeat.set(5, 1); map.needsUpdate = true;
        const geo = new THREE.PlaneGeometry(10, 2.6, 180, 8), p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.07 * Math.sin(x * 7.3) + 0.03 * Math.sin(x * 17 + 1.3)); p.setY(i, y + (y < -1.2 ? 0.05 * Math.cos(x * 7.3) : 0)); }
        geo.computeVertexNormals();
        add(geo, velvetMat(map), [0, HEM_Y + 1.3, CURTAIN_Z + 0.24]);
      }

      // ------------------------------------------------------------ the boards, the black drapes, the slots
      const boards = K.canvasTex(1024, 1024, (c, w, h) => {
        const r = K.rng(21), NP = 14, pw = w / NP;
        for (let p = 0; p < NP; p++) {
          let y = -r.range(0, h * 0.6);
          while (y < h) {
            const len = r.range(h * 0.45, h * 0.9), tone = r.range(0.75, 1.15);
            c.fillStyle = `rgb(${Math.round(64 * tone)},${Math.round(40 * tone)},${Math.round(24 * tone)})`; c.fillRect(p * pw, y, pw, len);
            for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(${r.chance(0.5) ? '20,10,4' : '120,84,50'},${r.range(0.04, 0.12)})`; c.fillRect(p * pw + r.range(0, pw), y, r.range(0.6, 2), len); }
            c.fillStyle = 'rgba(8,5,3,0.9)'; c.fillRect(p * pw, y + len - 2, pw, 2.5);
            for (const nx of [0.22, 0.78]) { c.fillStyle = 'rgba(10,8,6,0.8)'; c.beginPath(); c.arc(p * pw + pw * nx, y + len - 12, 2.2, 0, 7); c.fill(); }
            y += len;
          }
          c.fillStyle = 'rgba(6,4,2,0.95)'; c.fillRect(p * pw - 1, 0, 2.2, h);
        }
        for (let k = 0; k < 420; k++) {
          const x = r.range(0, w), y = r.range(0, h), l = r.range(10, 90), a = r.range(-0.5, 0.5);
          c.strokeStyle = `rgba(150,110,70,${r.range(0.03, 0.12)})`; c.lineWidth = r.range(0.6, 3);
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * l, y + Math.cos(a) * l); c.stroke();
        }
      }, { repeat: [20, 20] });
      K.mirrorFloor(S, { y: 0, color: '#ffffff', surfaceRoughness: 0.5, roughness: 0.3, strength: 0.55, fresnel: true, material: { map: boards } });
      const drape = new THREE.MeshBasicMaterial({ color: '#000000' });
      add(new THREE.PlaneGeometry(40, 14), drape, [0, 7, BACK_Z], scene, false);
      const wood = new THREE.MeshStandardMaterial({ color: '#7a5330', roughness: 0.7 }), steel = new THREE.MeshStandardMaterial({ color: '#8a8d93', roughness: 0.45, metalness: 0.6 });
      const groove = new THREE.MeshBasicMaterial({ color: '#070504' });
      for (const z of [Z.mid, Z.men, Z.front]) { const m = add(new THREE.PlaneGeometry(10, 0.045).rotateX(-Math.PI / 2), groove, [0, 0.006, z], scene, false); m.receiveShadow = false; }

      // ------------------------------------------------------------ CUT-OUTS (the reference's card kit)
      const INK = '#2a1c12', CARD = '#e6d9bb';
      const ell = (cx, cy, rx, ry = rx, n = 26, a0 = 0, a1 = TAU) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (a1 - a0 > TAU - 1e-6 ? n : n - 1); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
      const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const round = (pts, it = 3) => { for (let k = 0; k < it; k++) { const o = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); }); pts = o; } return pts; };
      const strip = (line, w) => {
        const Lf = [], Rt = [], n = line.length, wf = typeof w === 'function' ? w : () => w;
        line.forEach((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = wf(i / (n - 1)) / 2; Lf.push([p[0] - dy / l * h, p[1] + dx / l * h]); Rt.unshift([p[0] + dy / l * h, p[1] - dx / l * h]); });
        return Lf.concat(Rt);
      };
      const limb = (x1, y1, x2, y2, r1, r2 = r1) => { const a = Math.atan2(y2 - y1, x2 - x1); return ell(x2, y2, r2, r2, 9, a - Math.PI / 2, a + Math.PI / 2).concat(ell(x1, y1, r1, r1, 9, a + Math.PI / 2, a + Math.PI * 1.5)); };
      const place = (items, s = 1, dx = 0, dy = 0, flip = 1) => items.map((it) => { const f = (a) => a.map(([x, y]) => [dx + flip * s * x, dy + s * y]), o = Object.assign({}, it); if (it.pts) o.pts = f(it.pts); if (it.holes) o.holes = it.holes.map(f); if (it.line) o.line = f(it.line); return o; });
      const label = (c, text, x, y, size, font, color, align = 'center') => { c.save(); c.translate(x, y); c.scale(size / 100, -size / 100); c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(text, 0, 0); c.restore(); };
      function cutout(items, o = {}) {
        const cut = items.filter((it) => it.pts && it.cut !== false), pad = 0.04;
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const it of cut) for (const p of it.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
        x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
        const w = x1 - x0, h = y1 - y0, res = Math.min(o.res || 280, 4000 / w, 4000 / h), T = o.thick || 0.045;
        const tex = K.canvasTex(Math.ceil(w * res), Math.ceil(h * res), (c, W, H) => {
          c.fillStyle = CARD; c.fillRect(0, 0, W, H);
          c.setTransform(res, 0, 0, -res, -x0 * res, y1 * res);
          c.lineJoin = 'round'; c.lineCap = 'round';
          const trace = (pts) => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
          for (const it of items) {
            if (it.draw) { c.save(); it.draw(c); c.restore(); continue; }
            if (it.line) { c.beginPath(); it.line.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = it.color || INK; c.lineWidth = it.w || 0.011; c.stroke(); continue; }
            if (!it.fill) continue;
            c.beginPath(); trace(it.pts); (it.holes || []).forEach(trace);
            c.fillStyle = it.fill; c.fill('evenodd');
            if (it.ink !== 0) { c.strokeStyle = INK; c.lineWidth = it.ink || 0.011; c.stroke(); }
          }
          c.setTransform(1, 0, 0, 1, 0, 0);
          const r = K.rng(o.seed || 11), n = W * H / 260;
          for (let i = 0; i < n; i++) { c.fillStyle = r.chance(0.5) ? `rgba(255,244,220,${r.range(0.02, 0.07)})` : `rgba(40,25,10,${r.range(0.02, 0.07)})`; c.fillRect(r.range(0, W), r.range(0, H), r.range(1, 3.5), r.range(1, 3.5)); }
        });
        const v2 = (a) => a.map((p) => new THREE.Vector2(p[0], p[1]));
        const geo = new THREE.ExtrudeGeometry(cut.map((it) => { const s = new THREE.Shape(v2(it.pts)); (it.holes || []).forEach((hh) => s.holes.push(new THREE.Path(v2(hh)))); return s; }), { depth: T, bevelEnabled: false, curveSegments: 1 });
        geo.translate(0, 0, -T / 2);
        const uv = geo.attributes.uv, p = geo.attributes.position;
        for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / w, (p.getY(i) - y0) / h);
        for (const g of geo.groups) if (g.materialIndex === 1) for (let i = g.start; i < g.start + g.count; i++) uv.setXY(i, 0.4 * pad / w, 0.4 * pad / h);
        geo.clearGroups();
        const mesh = add(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }), null, o.parent || scene);
        mesh.userData.box = { x0, y0, x1, y1 };
        return mesh;
      }
      const rodGeo = new THREE.CylinderGeometry(0.011, 0.011, 10, 6).translate(0, 5, 0);
      function hung(mesh, z, rods) { const g = new THREE.Group(); g.position.z = z; scene.add(g); g.add(mesh); for (const r of rods) add(rodGeo, steel, [r[0], r[1], -0.03], g, false); return g; }
      function onSlot(mesh, z, wing, baseW) { const g = new THREE.Group(); g.position.z = z; scene.add(g); mesh.position.y = 0.05; g.add(mesh); add(K.roundedBox(baseW, 0.05, 0.13, 0.012, 2), wood, [0, 0.03, 0], g); add(new THREE.CylinderGeometry(0.009, 0.009, 14, 6).rotateZ(Math.PI / 2), steel, [wing * (7 + baseW / 2), 0.035, 0], g, false); g.userData.card = mesh; return g; }

      // ------------------------------------------------------------ ART: the woman, in profile, facing right (height 1, then scaled)
      const SKIN = '#e0ad86';
      function womanArt(o) {
        const it = [], dress = '#2f6f8f', st = o.stride || 0;
        const arm = ([ex, ey, hx, hy], col) => it.push({ pts: limb(0, 0.775, ex, ey, 0.038, 0.032), fill: col }, { pts: limb(ex, ey, hx, hy, 0.032, 0.026), fill: col }, { pts: ell(hx, hy, 0.027, 0.027, 12), fill: SKIN });
        arm(o.far, '#24566f');
        it.push({ pts: limb(-0.02, 0.36, -0.04 - st, 0.05, 0.03, 0.026), fill: SKIN }, { pts: limb(-0.09 - st, 0.02, 0.0 - st, 0.02, 0.022), fill: '#5a2a22' });
        it.push({ pts: limb(0.02, 0.36, 0.05 + st, 0.05, 0.03, 0.026), fill: SKIN }, { pts: limb(0.02 + st, 0.02, 0.12 + st, 0.02, 0.022), fill: '#7a3a2e' });
        it.push({ pts: round([[-0.07, 0.8], [0.06, 0.8], [0.085, 0.62], [0.15, 0.33], [-0.16, 0.33], [-0.085, 0.62]], 2), fill: dress });             // dress
        it.push({ line: [[-0.13, 0.4], [0.12, 0.4]], w: 0.008, color: 'rgba(255,240,210,0.5)' });
        it.push({ pts: limb(0, 0.8, 0.01, 0.86, 0.03), fill: SKIN });
        it.push({ pts: [[0.062, 0.93], [0.084, 0.9], [0.06, 0.89]], fill: SKIN }, { pts: ell(0.012, 0.918, 0.056, 0.068), fill: SKIN });
        it.push({ pts: ell(0.04, 0.93, 0.006, 0.008, 8), fill: INK, cut: false, ink: 0 });
        it.push({ pts: ell(0.0, 0.93, 0.064, 0.074, 18, 0.5, 3.9).concat([[-0.06, 0.86], [-0.03, 0.9]]), fill: '#6b3420' }, { pts: ell(-0.07, 0.94, 0.035, 0.035, 12), fill: '#6b3420' });   // hair in a bun
        arm(o.near, dress);
        return place(it, o.h, 0, 0, o.facing || 1);
      }
      // ------------------------------------------------------------ ART: the back wall, one painting: living room left, kitchen right
      const WALL = { w: 3.4, h: 7.6 };
      function paintWall(c) {
        const box = (x0, y0, x1, y1, col) => { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); };
        // living room: warm striped paper, a dado, a framed picture and a clock
        box(-WALL.w, 0, 0, WALL.h, '#a8673a'); for (let x = -WALL.w; x < 0; x += 0.3) box(x, 1.3, x + 0.1, WALL.h, 'rgba(120,60,28,0.35)');
        box(-WALL.w, 0, 0, 1.3, '#5c3420'); box(-WALL.w, 1.25, 0, 1.33, '#d9b783');
        box(-2.6, 3.4, -1.2, 4.6, '#d9b783'); box(-2.5, 3.5, -1.3, 4.5, '#3c5a4a'); c.fillStyle = '#e8c86a'; c.beginPath(); c.arc(-1.75, 4.15, 0.16, 0, TAU); c.fill();   // a little landscape
        c.fillStyle = '#2f4a3a'; c.beginPath(); c.moveTo(-2.5, 3.5); c.lineTo(-2.05, 3.95); c.lineTo(-1.7, 3.7); c.lineTo(-1.3, 4.0); c.lineTo(-1.3, 3.5); c.fill();
        c.fillStyle = '#f0e2c0'; c.beginPath(); c.arc(-2.9, 5.4, 0.28, 0, TAU); c.fill(); c.strokeStyle = '#3a2416'; c.lineWidth = 0.04; c.stroke();
        c.beginPath(); c.moveTo(-2.9, 5.4); c.lineTo(-2.9, 5.6); c.moveTo(-2.9, 5.4); c.lineTo(-2.76, 5.36); c.stroke();
        // kitchen: pale green paint, white tiles, wall cupboards, a shelf of jars
        box(0, 0, WALL.w, WALL.h, '#7fa595'); box(0, 1.0, WALL.w, 2.6, '#e9efe8');
        c.strokeStyle = 'rgba(90,120,110,0.5)'; c.lineWidth = 0.015;
        for (let y = 1.0; y <= 2.6; y += 0.2) { c.beginPath(); c.moveTo(0, y); c.lineTo(WALL.w, y); c.stroke(); }
        for (let x = 0; x <= WALL.w; x += 0.2) { c.beginPath(); c.moveTo(x, 1.0); c.lineTo(x, 2.6); c.stroke(); }
        for (const x of [0.9, 1.8, 2.7]) { box(x - 0.42, 4.2, x + 0.42, 5.4, '#e9dcc0'); box(x - 0.36, 4.27, x + 0.36, 5.33, '#d7c6a2'); box(x + 0.22, 4.4, x + 0.27, 4.7, '#6b4a2a'); }
        box(0.5, 3.2, 3.0, 3.27, '#8b5d33'); [[0.7, '#c86a3a'], [1.15, '#e8d7a0'], [1.6, '#a8452f'], [2.1, '#e8d7a0'], [2.55, '#6a8f5a']].forEach(([x, col]) => box(x, 3.27, x + 0.3, 3.65, col));
        box(-0.04, 0, 0.04, WALL.h, '#2a1c12');                                                  // the corner between the two rooms
      }
      // the doorway: two jambs and a lintel, with the door standing open into the kitchen
      const DOOR = { half: 0.55, h: 3.4, jamb: 0.2 };
      function frameArt() {
        const W = '#e8dcc0', it = [];
        it.push({ pts: rect(-DOOR.half - DOOR.jamb, 0, -DOOR.half, DOOR.h), fill: W }, { pts: rect(DOOR.half, 0, DOOR.half + DOOR.jamb, DOOR.h), fill: W });
        it.push({ pts: rect(-DOOR.half - DOOR.jamb - 0.06, DOOR.h, DOOR.half + DOOR.jamb + 0.06, DOOR.h + 0.24), fill: W });
        for (const x of [-DOOR.half - DOOR.jamb / 2, DOOR.half + DOOR.jamb / 2]) it.push({ line: [[x, 0.05], [x, DOOR.h - 0.05]], w: 0.012, color: 'rgba(120,100,70,0.6)' });
        return it;
      }
      function leafArt() {
        const it = [{ pts: rect(0, 0, 1.04, 3.33), fill: '#9a6438' }];
        for (const [y0, y1] of [[0.2, 1.45], [1.7, 3.1]]) it.push({ pts: rect(0.15, y0, 0.89, y1), fill: '#86552e', cut: false, ink: 0.008 });
        it.push({ pts: ell(0.85, 1.42, 0.05, 0.05, 12), fill: '#e0c070', cut: false });
        return it;
      }
      function sofaArt() {
        const A = '#7b2e2a', B = '#94403a';
        return [{ pts: round([[-1.0, 0.15], [1.0, 0.15], [1.05, 0.9], [0.85, 1.0], [-0.85, 1.0], [-1.05, 0.9]], 2), fill: A },
          { pts: round(rect(-0.8, 0.55, 0.8, 0.82), 1), fill: B }, { pts: round(rect(-1.12, 0.15, -0.82, 0.82), 1), fill: B }, { pts: round(rect(0.82, 0.15, 1.12, 0.82), 1), fill: B },
          { pts: rect(-0.95, 0, -0.85, 0.16), fill: '#3a2416' }, { pts: rect(0.85, 0, 0.95, 0.16), fill: '#3a2416' }];
      }
      function lampArt() { return [{ pts: rect(-0.03, 0, 0.03, 1.9), fill: '#3a2a1a' }, { pts: rect(-0.22, 0, 0.22, 0.06), fill: '#3a2a1a' }, { pts: [[-0.3, 1.85], [0.3, 1.85], [0.2, 2.25], [-0.2, 2.25]], fill: '#f0d79a' }]; }
      function counterArt() {
        const it = [{ pts: rect(-1.0, 0, 1.0, 1.0), fill: '#d9cdb0' }, { pts: rect(-1.08, 1.0, 1.08, 1.1), fill: '#5c4a3a' }];
        for (const x of [-0.5, 0.5]) it.push({ pts: rect(x - 0.42, 0.12, x + 0.42, 0.9), fill: '#cbbd9c', cut: false, ink: 0.008 }, { pts: rect(x - 0.06, 0.75, x + 0.06, 0.8), fill: '#6b4a2a', cut: false, ink: 0 });
        it.push({ pts: strip([[0.6, 1.1], [0.6, 1.45], [0.38, 1.45], [0.38, 1.36]], 0.05), fill: '#9aa0a8' });       // the tap
        it.push({ pts: [[-0.48, 1.1], [-0.3, 1.1], [-0.27, 1.45], [-0.51, 1.45]], fill: '#cfe6ee' }, { pts: [[-0.47, 1.12], [-0.31, 1.12], [-0.295, 1.32], [-0.49, 1.32]], fill: '#6fb6d6', cut: false, ink: 0 });   // and a glass, right there
        return it;
      }
      // a thought: a cloud on a rod with two little puffs trailing down toward the head. kind: 'water' or 'question'
      function bubbleArt(kind) {
        const cloud = Array.from({ length: 64 }, (_, i) => { const a = i / 64 * TAU, r = 1 + 0.07 * Math.cos(9 * a); return [0.78 * r * Math.cos(a), 0.95 + 0.56 * r * Math.sin(a)]; });
        const it = [{ pts: cloud, fill: '#fbf5e6', ink: 0.016 }, { pts: ell(-0.55, 0.22, 0.08, 0.08, 16), fill: '#fbf5e6', ink: 0.012 }, { pts: ell(-0.36, 0.36, 0.12, 0.12, 18), fill: '#fbf5e6', ink: 0.012 }];
        if (kind === 'water') {
          it.push({ pts: [[-0.2, 0.6], [0.2, 0.6], [0.26, 1.3], [-0.26, 1.3]], fill: '#d8eef4', cut: false, ink: 0.016 });
          it.push({ pts: [[-0.19, 0.63], [0.19, 0.63], [0.23, 1.08], [-0.23, 1.08]], fill: '#4aa3d0', cut: false, ink: 0 });
          it.push({ line: [[-0.14, 0.7], [-0.17, 1.2]], w: 0.03, color: 'rgba(255,255,255,0.7)' });
        } else it.push({ draw(c) { label(c, '?', 0.0, 0.96, 1.05, '800 100px "Playfair Display"', '#8f1d15'); } });
        return it;
      }

      // ------------------------------------------------------------ the set
      const wall = cutout([{ draw: paintWall }, { pts: rect(-WALL.w, 0, WALL.w, WALL.h) }], { res: 200, seed: 2 }); wall.position.z = Z.wall;
      const sofa = onSlot(cutout(sofaArt(), { seed: 4 }), Z.mid, -1, 2.1); sofa.position.x = -1.75;
      const fl = onSlot(cutout(lampArt(), { seed: 5 }), Z.mid + 0.04, -1, 0.5); fl.position.x = -3.0;
      const counter = onSlot(cutout(counterArt(), { seed: 6 }), Z.mid, 1, 2.1); counter.position.x = 1.85;
      const frame = cutout(frameArt(), { seed: 7 }); frame.position.set(0, 0, Z.door);
      const leaf = new THREE.Group(); leaf.position.set(DOOR.half, 0.02, Z.door - 0.02); scene.add(leaf); cutout(leafArt(), { seed: 8, parent: leaf }); leaf.rotation.y = -1.15;   // open, into the kitchen
      const MAN_H = 2.65;
      const walker = onSlot(cutout(womanArt({ h: MAN_H, stride: 0.04, near: [0.1, 0.6, 0.18, 0.46], far: [0.06, 0.62, 0.1, 0.46] }), { seed: 12 }), Z.men, -1, 0.6);
      const puzzledCard = cutout(womanArt({ h: MAN_H, near: [0.13, 0.84, 0.05, 0.95], far: [0.06, 0.62, 0.1, 0.46] }), { seed: 13, parent: walker }); puzzledCard.position.y = 0.05;   // hand on head
      const water = hung(cutout(bubbleArt('water'), { seed: 14, thick: 0.035 }), Z.men + 0.08, [[0.0, 1.5]]);
      const question = hung(cutout(bubbleArt('question'), { seed: 15, thick: 0.035 }), Z.men + 0.1, [[0.0, 1.5]]);

      // ------------------------------------------------------------ the easel: one card per scene, big enough to read on a phone
      const EASEL = { x: 0, w: 3.7, h: 1.3, y: 0.1, tilt: -0.22 }, CPX = 300, INKC = '#14110e';
      const fit = (c, text, font, maxPx, width) => { c.font = `${font} 100px "Oswald"`; return Math.min(maxPx, 100 * width / c.measureText(text).width); };
      function drawCard(c, W, H, card) {
        c.fillStyle = '#e9dfc6'; c.fillRect(0, 0, W, H);
        const r = K.rng(77); for (let i = 0; i < 2600; i++) { c.fillStyle = r.chance(0.5) ? `rgba(255,250,235,${r.range(0.03, 0.08)})` : `rgba(60,40,15,${r.range(0.02, 0.06)})`; c.fillRect(r.range(0, W), r.range(0, H), r.range(1, 4), r.range(1, 4)); }
        c.strokeStyle = INKC; c.lineWidth = 6; c.strokeRect(16, 16, W - 32, H - 32); c.lineWidth = 2; c.strokeRect(28, 28, W - 56, H - 56);
        c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#8f1d15';
        c.letterSpacing = '5px'; const kp = fit(c, card.place, '700', 58, W - 160); c.font = `700 ${kp}px "Oswald"`; c.fillText(card.place, W / 2 + 3, 98); c.letterSpacing = '0px';
        c.fillRect(W / 2 - 70, 118, 140, 5);
        c.fillStyle = INKC;
        const Y = card.lines.length === 1 ? [318] : [250, 372];
        card.lines.forEach((l, i) => { const px = fit(c, l, '500', card.lines.length === 1 ? 150 : 118, W - 120); c.font = `500 ${px}px "Oswald"`; c.fillText(l, W / 2, Y[i]); });
      }
      const easel = new THREE.Group(); easel.position.set(EASEL.x, 0, Z.easel); easel.rotation.x = EASEL.tilt; scene.add(easel);
      for (const sx of [-1, 1]) { const leg = add(K.roundedBox(0.07, 1.75, 0.05, 0.012, 2), wood, [sx * 1.6, 0.86, -0.06], easel); leg.rotation.z = -sx * 0.06; }
      add(K.roundedBox(EASEL.w + 0.2, 0.05, 0.14, 0.012, 2), wood, [0, EASEL.y - 0.03, 0.03], easel);
      const edgeMat = new THREE.MeshStandardMaterial({ color: '#d9cdb0', roughness: 0.9 }), backMat = new THREE.MeshStandardMaterial({ color: '#cbbd9c', roughness: 0.95 });
      const cards = CARDS.map((card, i) => {
        const tex = K.canvasTex(EASEL.w * CPX, Math.round(EASEL.h * CPX), (c, W, H) => drawCard(c, W, H, card));
        return add(new THREE.BoxGeometry(EASEL.w, EASEL.h, 0.014), [edgeMat, edgeMat, edgeMat, edgeMat, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), backMat], [0, EASEL.y + EASEL.h / 2, 0.02 * (CARDS.length - i)], easel);
      });

      // ------------------------------------------------------------ the prompt book, written out: where everything is at time t
      const E = K.ease, seg = K.seg, rgb = (h) => new THREE.Color(h).toArray();
      const AMBER = rgb('#ffc98a'), WARM = rgb('#ffe2bd'), MINT = rgb('#c9f0e2'), WHITE = rgb('#f4f1ea');
      const mix3 = (a, b, k) => [K.lerp(a[0], b[0], k), K.lerp(a[1], b[1], k), K.lerp(a[2], b[2], k)];
      const LIV = -1.55, KIT = 1.55;
      const walkX = K.track([[0, LIV], [CUE.walk1[0], LIV], [CUE.walk1[1], KIT, 'inOut'], [CUE.walk2[0], KIT], [CUE.walk2[1], LIV + 0.15, 'inOut']]);
      const cam = {
        pos: K.path([[0, [-0.35, 6.4, 16.6]], [4.3, [0.1, 6.5, 17.0]], [7.2, [0.35, 6.55, 16.8]], [D + 1, [-0.3, 6.7, 15.9]]]),
        aim: K.path([[0, [-0.3, 3.05, -1.5]], [4.3, [0.05, 3.1, -1.5]], [7.2, [0.3, 3.1, -1.5]], [D + 1, [-0.25, 3.25, -1.5]]]),
      };
      const kitchenK = (x) => K.smooth(-0.6, 0.6, x);                       // 0 in the living room, 1 in the kitchen: the light follows her

      return {
        update(t) {
          const lag = 0.14 * Math.exp(-2.2 * t) * Math.sin(TAU * 0.85 * t + 0.6);
          curtains[0].userData.set(OPEN_X, lag); curtains[1].userData.set(OPEN_X, lag);
          K.look(camera, cam.pos(t), cam.aim(t)); K.focus(camera, [0, 2.6, -1.5], 0.01);

          // ---- she walks: right, then back left. The card turns round (we see its back, painted the same) to face left.
          const x = walkX(t), v = (walkX(t + 0.02) - walkX(t - 0.02)) / 0.04;
          walker.position.x = x;
          const facingLeft = t > CUE.walk2[0] - 0.15;
          walker.userData.card.rotation.set(0, facingLeft ? Math.PI : 0, -0.03 * Math.sign(v) * Math.abs(Math.sin(TAU * 2.6 * t)) * K.clamp(Math.abs(v)));
          const puzzled = t > CUE.puzzle[0] && t < CUE.puzzle[1];
          walker.userData.card.visible = !puzzled; puzzledCard.visible = puzzled;
          puzzledCard.rotation.set(0, Math.sin(TAU * 0.9 * (t - CUE.puzzle[0])) > 0.3 ? Math.PI : 0, 0.02 * Math.sin(TAU * 1.8 * t));   // she looks this way and that
          const hop = Math.max(0, Math.sin(Math.PI * seg(t, CUE.aha, CUE.aha + 0.32))) * 0.22;
          walker.position.y = hop;

          // ---- the thoughts, flown on rods above her head
          const head = [x + (facingLeft ? -0.6 : 0.6), 3.05];
          const wIn = seg(t, CUE.bubbleIn[0], CUE.bubbleIn[1], E.out), wUp = seg(t, CUE.file[0], CUE.file[1], E.in), wBack = seg(t, CUE.back[0], CUE.back[1], E.out);
          const wy = wUp < 1 ? 6.5 * (1 - wIn) + 7.0 * wUp : 7.0 * (1 - wBack);
          water.position.set(head[0], head[1] + wy, Z.men + 0.08); water.scale.set(facingLeft ? -1 : 1, 1, 1);
          const sw = (t0) => { const s = t - t0; return s > 0 ? 0.03 * Math.exp(-4 * s) * Math.sin(TAU * 2 * s) : 0; };
          water.rotation.z = wUp < 1 ? sw(CUE.bubbleIn[1]) : sw(CUE.back[1]);
          const qIn = seg(t, CUE.qIn[0], CUE.qIn[1], E.out), qOut = seg(t, CUE.qOut[0], CUE.qOut[1], E.in);
          question.position.set(head[0], head[1] + 6.5 * (1 - qIn) + 7.0 * qOut, Z.men + 0.1); question.rotation.z = sw(CUE.qIn[1]);
          question.visible = t > CUE.qIn[0] - 0.1 && qOut < 1;

          // ---- the easel: the front card is pulled away to the right, showing the next
          cards.forEach((m, i) => { m.position.x = i < 3 ? 5 * seg(t, CUE.card[i], CUE.card[i] + 0.5, E.in) : 0; });

          // ---- the lighting plot: warm amber in the living room, cool mint in the kitchen, following her through the door
          const k = kitchenK(x), doorFlash = Math.exp(-Math.pow((t - CUE.cross1) / 0.18, 2)) + Math.exp(-Math.pow((t - CUE.cross2) / 0.18, 2));
          follow.set([x + 0.05, 1.5 + hop, Z.men], 0.95 + 0.4 * doorFlash, { color: mix3(WARM, WHITE, k), angle: 0.13 });
          const thoughtOn = Math.max(wIn * (1 - wUp), wBack, qIn * (1 - qOut));
          follow2.set([head[0], head[1] + 1.0, Z.men + 0.1], 0.15 + 0.85 * thoughtOn, { color: WHITE, angle: 0.085 });
          wash.forEach((L, i) => L.set([(i ? -1 : 1) * 1.2, 2.4, -1.7], 0.55, { color: mix3(AMBER, MINT, k) }));
          top.set([x, 0.9, Z.men], 0.5 + 0.6 * doorFlash, { color: mix3(AMBER, MINT, k), reach: 1.6 });
          cardLamp.set([EASEL.x, EASEL.y + EASEL.h / 2, Z.easel], 0.7, { color: WARM });

          lamps.forEach((L, i) => {
            L.uni.uTime.value = t; L.uni.uSeed.value = (t * 977) % 61;
            dustU.uA.value[i].copy(L.apex); dustU.uD.value[i].copy(L.dir); dustU.uC.value[i].copy(L.color).multiplyScalar(L.level * (L.o.dust == null ? 1 : L.o.dust) * 5);
            dustU.uK.value[i].set(L.cosO, L.cosI, L.uni.uNear.value);
          });
          dustU.uTime.value = t;
        },
      };
    },

    sound(k) {
      k.bed('room', 0, D, { gain: 0.9 });
      k.music('pad', 0, CUE.cross1, { bpm: 240 / CUE.cross1, chords: [['F3', 'C4', 'A4', 'E4']], gain: 0.9 });
      k.music('pad', CUE.cross1, CUE.cross2, { bpm: 240 / (CUE.cross2 - CUE.cross1), chords: [['D3', 'A3', 'F4', 'E4']], gain: 0.7 });
      k.music('pad', CUE.cross2, D, { bpm: 240 / (D - CUE.cross2), chords: [['C3', 'G3', 'E4', 'C5']], gain: 0.8 });
      k.play('thud', 0.02, { gain: 0.2, f: 70 });
      // the thought is flown in on its rod and settles with a small rock
      k.play('swish', CUE.bubbleIn[0], { dur: 0.6, gain: 0.25 }); k.play('tock', CUE.bubbleIn[1], { gain: 0.45, f: 620 }); k.play('ding', CUE.bubbleIn[1] + 0.05, { gain: 0.35, f: 'E6' });
      // she slides along her slot; in the doorway the lamps clunk over and the thought is yanked up into the flies
      k.play('roller', CUE.walk1[0], { dur: CUE.walk1[1] - CUE.walk1[0], gain: 0.18, pan: -0.2 });
      k.play('stamp', CUE.cross1, { gain: 0.45 }); k.play('buzz', CUE.cross1, { dur: 0.22, gain: 0.18, f: 98 });
      k.play('whoosh', CUE.file[0], { dur: CUE.file[1] - CUE.file[0] + 0.2, gain: 0.3, top: 2400 }); k.play('click', CUE.file[1], { gain: 0.5 });
      CUE.card.forEach((t) => { k.play('paper', t, { dur: 0.4, gain: 0.8, pan: 0.4 }); k.play('swish', t + 0.1, { dur: 0.3, gain: 0.2, pan: 0.5 }); });
      // the question mark comes down: a puzzled two-note
      k.play('swish', CUE.qIn[0], { dur: 0.5, gain: 0.22 }); k.play('tock', CUE.qIn[1], { gain: 0.45, f: 420 }); k.play('blip', CUE.qIn[1] + 0.1, { gain: 0.3, f: 'A5', type: 'sine' }); k.play('blip', CUE.qIn[1] + 0.32, { gain: 0.3, f: 'D5', type: 'sine' });
      [CUE.puzzle[0] + 0.3, CUE.puzzle[0] + 0.85, CUE.puzzle[0] + 1.4].forEach((t) => k.play('tock', t, { gain: 0.2, f: 300 }));
      // back through the door: the question goes up, the glass of water comes back down, a happy hop
      k.play('roller', CUE.walk2[0], { dur: CUE.walk2[1] - CUE.walk2[0], gain: 0.18, pan: 0.2 });
      k.play('stamp', CUE.cross2, { gain: 0.4 }); k.play('whoosh', CUE.qOut[0], { dur: 0.5, gain: 0.25 });
      k.play('swish', CUE.back[0], { dur: 0.5, gain: 0.25 }); k.play('tock', CUE.back[1], { gain: 0.5, f: 620 });
      k.play('success', CUE.back[1] + 0.05, { gain: 0.55, f: 'C6' }); k.play('sparkle', CUE.back[1] + 0.15, { gain: 0.5, n: 6 });
      k.play('jump', CUE.aha, { gain: 0.4 }); k.play('tock', CUE.aha + 0.32, { gain: 0.3, f: 520 });
    },
  });
}
