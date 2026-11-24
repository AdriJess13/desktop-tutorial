{
  // ---------------------------------------------------------------- content (change this for a new topic)
  // "¿Estornudas al ver el sol?", as a picture book in oil: someone steps out of a dim cottage into a golden evening,
  // looks at the low sun, and sneezes (the photic sneeze reflex); the birds on the roof fly off. Then the family comes
  // out, and the child sneezes at the sun too: it runs in families, about one person in four has it.
  // Long version with a voiceover (a YouTube Short of about 33 s), opening on the "dato curioso".
  const VOICE = { file: 'voz/estornudo.wav', lines: [0.4, 5.6, 8.9, 12.2, 13.6, 16.8, 23.5, 27.6] };
  const DURATION = 33;
  const BEATS = [
    { at: 0.0, text: 'Dato curioso...' },
    { at: 5.6, text: 'De lo oscuro, al sol.' },
    { at: 8.9, text: 'Te pica la nariz...' },
    { at: 12.2, text: '¡Achís!' },
    { at: 13.6, text: 'Reflejo fótico.' },
    { at: 16.8, text: 'La luz cruza los cables.' },
    { at: 23.5, text: 'Y se hereda.' },
    { at: 27.6, text: '1 de cada 4 lo tiene.' },
  ];
  const WRITE = 0.45;
  const T = {
    walk: [5.4, 8.1],           // out of the door and along the path
    look: [8.9, 9.6],           // the head tips up to the sun
    tickle: [9.8, 12.15],       // the breath in: the head goes back, a little more, a little more...
    sneeze: 12.25,              // ...achís: a burst of breath, the hat jumps, the birds go
    birds: 12.35,
    nerves: [17.4, 19.6],       // two threads of light are drawn on the head: the eye's nerve and the sneeze's nerve
    spark: 21.3,                // they touch: a spark, and a little sneeze
    family: [23.4, 25.0],       // a parent and a child come out of the door
    child: [25.6, 26.3],        // the child looks up and sneezes too
  };

  function lettering() {
    const out = [];
    BEATS.forEach((b, beat) => { let t = b.at; b.text.split(' ').forEach((word, k) => { const dur = WRITE * (word.length + 1) / (b.text.length + 1); out.push({ beat, word, k, t0: beat ? t : -1, dur: dur * 0.85 }); t += dur; }); });
    return out;
  }

  // ---------------------------------------------------------------- the paint: the two passes of the reference, unchanged
  const BRUSH = `
    uniform float radius;
    vec3 px(vec2 o){ return texture2D(tex, vUv + o / res).rgb; }
    void main(){
      vec3 T = vec3(0.0), mean = vec3(0.0); float wsum = 0.0;
      for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
        vec2 o = vec2(float(i), float(j)) * 3.0; float w = exp(-dot(o, o) / 44.0);
        vec3 a = px(o + vec2(1.5, 0.0)), b = px(o - vec2(1.5, 0.0)), c = px(o + vec2(0.0, 1.5)), d = px(o - vec2(0.0, 1.5));
        vec3 gx = a - b, gy = c - d;
        T += w * vec3(dot(gx, gx), dot(gy, gy), dot(gx, gy)); mean += w * (a + b + c + d) * 0.25; wsum += w;
      }
      T /= wsum; mean /= wsum;
      float root = sqrt((T.x - T.y) * (T.x - T.y) + 4.0 * T.z * T.z), l1 = 0.5 * (T.x + T.y + root), l2 = 0.5 * (T.x + T.y - root);
      vec2 dir = vec2(l1 - T.x, -T.z); dir = length(dir) > 1e-6 ? normalize(dir) : vec2(1.0, 0.0);
      float aniso = l1 + l2 > 1e-7 ? (l1 - l2) / (l1 + l2) : 0.0;
      float ra = radius * clamp(1.0 + aniso, 0.1, 2.0), rb = radius * clamp(1.0 / (1.0 + aniso), 0.1, 2.0);
      int mx = int(sqrt(ra * ra * dir.x * dir.x + rb * rb * dir.y * dir.y)), my = int(sqrt(ra * ra * dir.y * dir.y + rb * rb * dir.x * dir.x));
      float zeta = 2.0 / radius, eta = (zeta + cos(0.58)) / (sin(0.58) * sin(0.58));
      vec4 m[8]; vec3 s[8];
      for (int k = 0; k < 8; k++) { m[k] = vec4(0.0); s[k] = vec3(0.0); }
      for (int y = -my; y <= my; y++) for (int x = -mx; x <= mx; x++) {
        vec2 o = vec2(float(x), float(y));
        vec2 v = 0.5 * vec2(dot(o, dir) / ra, dot(o, vec2(-dir.y, dir.x)) / rb);
        if (dot(v, v) > 0.25) continue;
        vec3 c = px(o);
        float w[8]; float z, vxx = zeta - eta * v.x * v.x, vyy = zeta - eta * v.y * v.y, sum = 0.0;
        z = max(0.0, v.y + vxx); w[0] = z * z; z = max(0.0, -v.x + vyy); w[2] = z * z; z = max(0.0, -v.y + vxx); w[4] = z * z; z = max(0.0, v.x + vyy); w[6] = z * z;
        vec2 q = 0.70710678 * vec2(v.x - v.y, v.x + v.y); vxx = zeta - eta * q.x * q.x; vyy = zeta - eta * q.y * q.y;
        z = max(0.0, q.y + vxx); w[1] = z * z; z = max(0.0, -q.x + vyy); w[3] = z * z; z = max(0.0, -q.y + vxx); w[5] = z * z; z = max(0.0, q.x + vyy); w[7] = z * z;
        for (int k = 0; k < 8; k++) sum += w[k];
        float g = exp(-3.125 * dot(v, v)) / sum;
        for (int k = 0; k < 8; k++) { float wk = w[k] * g; m[k] += vec4(c * wk, wk); s[k] += c * c * wk; }
      }
      vec4 acc = vec4(0.0);
      for (int k = 0; k < 8; k++) {
        vec3 mk = m[k].rgb / m[k].w, sd = abs(s[k] / m[k].w - mk * mk);
        float w = 1.0 / (1.0 + pow(8000.0 * (sd.r + sd.g + sd.b), 4.0));
        acc += vec4(mk * w, w);
      }
      float lm = dot(mean, vec3(0.3, 0.55, 0.15)), detail = (dot(px(vec2(0.0)), vec3(0.3, 0.55, 0.15)) - lm) / (lm + 0.08);
      gl_FragColor = vec4(acc.rgb / acc.w, 0.5 + clamp(detail, -0.16, 0.16) * 2.5);
    }`;
  const SURFACE = `
    uniform sampler2D uCap; uniform vec4 uCapBox; uniform vec2 uCapLine; uniform vec2 uCapPatch; uniform float uCapShow, uCapAlpha;
    float lum(vec3 c){ return dot(c, vec3(0.3, 0.55, 0.15)); }
    float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
    float weave(vec2 p){
      vec2 q = p / 4.0, id = floor(q), f = fract(q) - 0.5; float over = mod(id.x + id.y, 2.0);
      float warp = cos(f.x * 3.14159) * (0.55 + 0.45 * cos(f.y * 6.28318)), weft = cos(f.y * 3.14159) * (0.55 + 0.45 * cos(f.x * 6.28318));
      return mix(warp, weft, over) * (0.8 + 0.4 * h21(id * (over > 0.5 ? vec2(0.0, 1.0) : vec2(1.0, 0.0))));
    }
    float ink(vec2 p){
      vec2 q = (p - uCapBox.xy) / uCapBox.zw;
      if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 0.0;
      float wipe = smoothstep(0.0, 5.0, uCapShow - (p.x - uCapBox.x) - 14.0 * h21(vec2(floor(p.y / 3.0), 7.0)));
      return texture2D(uCap, vec2(q.x, 1.0 - (uCapLine.x + 1.0 - q.y) / uCapLine.y)).r * wipe * uCapAlpha;
    }
    float thickness(vec2 o){ vec4 s = texture2D(tex, vUv + o / res); return 0.25 * lum(s.rgb) + 0.8 * (s.a - 0.5); }
    void main(){
      vec2 p = vUv * res; vec3 c = texture2D(tex, vUv).rgb;
      float edge = min(min(p.x, res.x - p.x), min(p.y, res.y - p.y));
      float painted = smoothstep(0.0, 3.0, edge - 13.0 - 17.0 * vnoise(p * vec2(0.012, 0.11)) - 7.0 * vnoise(p * 0.07));
      float corner = length(max(p - (uCapPatch - 30.0), 0.0)) - 30.0 + 9.0 * vnoise(p * vec2(0.05, 0.012)) + 6.0 * vnoise(p * 0.09);
      painted *= smoothstep(0.0, 3.0, corner);
      float k = ink(p), body = max(painted * smoothstep(0.04, 0.8, lum(c)), k);
      vec2 g = vec2(thickness(vec2(1.5, 0.0)) - thickness(vec2(-1.5, 0.0)), thickness(vec2(0.0, 1.5)) - thickness(vec2(0.0, -1.5))) * painted;
      g += vec2(ink(p + vec2(1.5, 0.0)) - ink(p - vec2(1.5, 0.0)), ink(p + vec2(0.0, 1.5)) - ink(p - vec2(0.0, 1.5))) * 0.22;
      vec2 gw = vec2(weave(p + vec2(0.8, 0.0)) - weave(p - vec2(0.8, 0.0)), weave(p + vec2(0.0, 0.8)) - weave(p - vec2(0.0, 0.8)));
      vec3 n = normalize(vec3(-(g * 1.6 + gw * mix(0.3, 0.07, body)), 1.0));
      vec3 L = normalize(vec3(-0.5, 0.62, 0.6));
      float diff = dot(n, L) / L.z, spec = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 48.0);
      c = mix(vec3(0.90, 0.86, 0.77) * (0.97 + 0.05 * vnoise(p * 0.02)), c, painted);
      c = mix(c, vec3(0.17, 0.11, 0.24) * (0.9 + 0.3 * vnoise(p * vec2(0.5, 0.08))), k);
      c = c * mix(1.0, diff, 0.5) + spec * 0.12 * body;
      c *= 1.0 - 0.07 * (1.0 - body) * (1.0 - weave(p));
      gl_FragColor = vec4(c, 1.0);
    }`;
  const CAP = { font: '700 84px "Caveat"', x: 48, y: 40, row: 120, width: 1040 };   // portrait canvas, 1080 x 1920

  registerStyle({
    id: 'painted-estornudo-voz',
    voice: VOICE,
    name: 'Painted',
    topic: 'El reflejo fótico del estornudo',
    duration: DURATION,
    fonts: [CAP.font],
    render: { samples: 24, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.5, bloomThreshold: 1.05, vignette: 0, grain: 0, saturation: 1.12, contrast: 1.04, fov: 40, far: 500, background: '#f0a878' },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const V = (x, y, z) => new THREE.Vector3(x, y, z), lin = (hex) => new THREE.Color(hex);
      const rnd = K.rng(21), nz = K.noise(3);
      const f = S.W / 1080;   // the brush and the caption are sized for a 1080-wide canvas; scale them with the canvas
      const CAP = { font: `700 ${Math.round(84 * f)}px "Caveat"`, x: 48 * f, y: 40 * f, row: Math.round(120 * f), width: Math.round(1040 * f) };
      S.addFilter(BRUSH, { radius: { value: 9 * f } });

      // ---- the caption corner (as the reference)
      const words = lettering(), meas = document.createElement('canvas').getContext('2d'); meas.font = CAP.font;
      let capWidth = 0;
      BEATS.forEach((b, i) => {
        capWidth = Math.max(capWidth, meas.measureText(b.text).width);
        words.filter((w) => w.beat === i).forEach((w) => { const before = b.text.split(' ').slice(0, w.k).join(' ') + (w.k ? ' ' : ''); w.x0 = meas.measureText(before).width; w.x1 = w.x0 + meas.measureText(w.word).width; });
      });
      const capTex = K.canvasTex(CAP.width, CAP.row * BEATS.length, (ctx, w, h) => {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.font = CAP.font; ctx.textBaseline = 'middle'; ctx.fillStyle = ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
        BEATS.forEach((b, i) => { ctx.fillText(b.text, 8, CAP.row * (i + 0.52)); ctx.strokeText(b.text, 8, CAP.row * (i + 0.52)); });
      }, { data: true });
      const capU = { uCap: { value: capTex }, uCapBox: { value: new THREE.Vector4(CAP.x - 8, CAP.y, CAP.width, CAP.row) }, uCapLine: { value: new THREE.Vector2(0, BEATS.length) },
        uCapPatch: { value: new THREE.Vector2(CAP.x + capWidth + 44, CAP.y + CAP.row + 8) }, uCapShow: { value: 0 }, uCapAlpha: { value: 1 } };
      S.addFilter(SURFACE, capU);
      const caption = (t) => {
        let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1].at - 0.02) i++;
        let show = 0;
        for (const w of words) if (w.beat === i && t >= w.t0) show = Math.max(show, K.lerp(w.x0, w.x1 + 30, K.seg(t, w.t0, w.t0 + w.dur, K.ease.inOut)));
        capU.uCapLine.value.x = i; capU.uCapShow.value = show + 8;
        capU.uCapAlpha.value = i < BEATS.length - 1 ? 1 - K.seg(t, BEATS[i + 1].at - 0.2, BEATS[i + 1].at - 0.04) : 1;
      };

      // ---- the land: a lane that runs from the cottage door toward the low sun, between meadows and far blue hills
      const SUN_AZ = -0.42;                                         // the sun is low, ahead and a little to the right
      const GAZE = [Math.sin(-SUN_AZ), -Math.cos(SUN_AZ)];          // the direction of the sun on the ground (x, z)
      const ground = (x, z) => {
        let h = 0.12 * nz.fbm(x * 0.12, z * 0.12, 0, 3);
        h += 4.5 * Math.exp(-(((z + 34) / 7) ** 2)) * (0.7 + 0.5 * nz.n2(x * 0.06, 2.1)) + 11 * Math.exp(-(((z + 75) / 14) ** 2)) * (0.6 + 0.6 * nz.n2(x * 0.03, 5.3));
        return h;
      };
      const PATH = [[-2.2, -1.3], [-1.0, -0.6], [0.4, 0.15], [2.0, -1.6], [3.6, -5], [5.6, -11], [8, -19]];
      const pathDist = (x, z) => {
        let d = 1e9;
        for (let i = 1; i < PATH.length; i++) {
          const ax = PATH[i - 1][0], az = PATH[i - 1][1], bx = PATH[i][0] - ax, bz = PATH[i][1] - az, k = K.clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz));
          d = Math.min(d, Math.hypot(x - ax - bx * k, z - az - bz * k));
        }
        return d;
      };

      // ---- stations: the views brush dabs are laid out from (as the reference, two stops)
      const STATIONS = {
        door: { eye: [1.2, 1.6, 9], aim: [-1.2, 1.1, -1], seen: 4.5 },
        lane: { eye: [-1, 3, 16], aim: [1, 1.5, -6], seen: 9 },
        face: { eye: [4.5, 1.6, 2.6], aim: [0.4, 1.5, 0.2], seen: 3.2 },
      };
      const REF = {};
      for (const [name, s] of Object.entries(STATIONS)) {
        const d = Math.hypot(s.eye[0] - s.aim[0], s.eye[1] - s.aim[1], s.eye[2] - s.aim[2]);
        const c = new THREE.PerspectiveCamera(2 * Math.atan(Math.tan(17 * Math.PI / 180) * s.seen / d) * 180 / Math.PI, S.W / S.H, 0.1, 900);
        K.look(c, s.eye, s.aim); c.updateMatrixWorld();
        REF[name] = new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
      }
      const GROUND_REFS = [REF.door, REF.lane, REF.face, REF.lane];

      // ---- brush-dab fields (as the reference)
      function dabField(seed, flow) {
        const N = 1024, r = K.rng(seed), data = new Uint8Array(N * N * 4).fill(128), LEN = 84, WID = 22;
        for (let n = Math.round(N * N / (LEN * WID) * 3.4); n > 0; n--) {
          const cx = Math.floor(r() * N), cy = Math.floor(r() * N), len = LEN * r.range(0.55, 1.35), wid = WID * r.range(0.6, 1.25);
          const a = flow(cx / N, cy / N) + r.gauss() * 0.16, ca = Math.cos(a), sa = Math.sin(a), bend = r.range(-0.35, 0.35) / len;
          const tx = r() * 255, ty = r() * 255, tone = r() * 255, hairs = Math.max(3, Math.round(wid / 3.2)), ext = Math.ceil(len / 2 + wid);
          const from = [], to = [], ridge = [];
          for (let h = 0; h < hairs; h++) { from.push(-len / 2 + r() * len * 0.14); to.push(len / 2 - r() * len * 0.32); ridge.push(r.range(-0.3, 0.3)); }
          for (let dy = -ext; dy <= ext; dy++) for (let dx = -ext; dx <= ext; dx++) {
            const u = dx * ca + dy * sa, across = (-dx * sa + dy * ca - bend * u * u) / wid + 0.5;
            if (across < 0 || across >= 1) continue;
            const h = Math.floor(across * hairs);
            if (u < from[h] || u > to[h]) continue;
            const i = ((((cy + dy) % N) + N) % N * N + (((cx + dx) % N) + N) % N) * 4;
            data[i] = tx; data[i + 1] = ty; data[i + 2] = tone;
            data[i + 3] = 255 * K.clamp(0.5 + ridge[h] + 0.25 * Math.pow(Math.abs(across - 0.5) * 2, 3) - 0.15 * (u / len + 0.5));
          }
        }
        const tex = new THREE.DataTexture(data, N, N);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
        return tex;
      }
      const DABS = { sweep: dabField(1, (u, v) => 0.3 * Math.sin(6.283 * (u + 2 * v))), upright: dabField(2, (u, v) => 1.45 + 0.35 * Math.sin(6.283 * (2 * u + v))) };
      const dabScale = (size) => new THREE.Vector2(S.W, S.H).multiplyScalar(0.5 / (1024 * size));

      // ---- paint material (the reference's, without the wind)
      const uTime = { value: 0 };
      const paint = (o = {}) => {
        const { a = '#ffffff', b = a, c = b, dabs = 'sweep', size = 1, tilt = 0.5, at = 'door', moving = false, blend = false, ...std } = o;
        const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 1, metalness: 0 }, std));
        const u = { uDabs: { value: DABS[dabs] }, uRef: { value: REF[at] }, uRefs: { value: GROUND_REFS }, uA: { value: lin(a) }, uB: { value: lin(b) }, uC: { value: lin(c) }, uTilt: { value: tilt },
          uScale: { value: dabScale(size) }, uOff: { value: new THREE.Vector2(rnd(), rnd()) } };
        m.defines = {};
        if (moving) m.defines.DAB_BAKED = '';
        if (blend) m.defines.DAB_BLEND = '';
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, u);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
            uniform mat4 uRef, uRefs[4]; attribute vec3 dabClip; attribute vec4 dabMix; varying vec3 vDab, vDab1, vDab2, vDab3; varying vec4 vDabMix;`)
            .replace('#include <project_vertex>', `
              vec4 mvPosition = vec4(transformed, 1.0);
              #ifdef USE_INSTANCING
                mvPosition = instanceMatrix * mvPosition;
              #endif
              #if defined(DAB_BAKED)
                vDab = dabClip;
              #elif defined(DAB_BLEND)
                vec4 dW = modelMatrix * mvPosition;
                vDab = (uRefs[0] * dW).xyw; vDab1 = (uRefs[1] * dW).xyw; vDab2 = (uRefs[2] * dW).xyw; vDab3 = (uRefs[3] * dW).xyw; vDabMix = dabMix;
              #else
                vDab = (uRef * modelMatrix * mvPosition).xyw;
              #endif
              mvPosition = modelViewMatrix * mvPosition;
              gl_Position = projectionMatrix * mvPosition;`);
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDabs; uniform vec2 uScale, uOff; uniform vec3 uA, uB, uC; uniform float uTilt; varying vec3 vDab, vDab1, vDab2, vDab3; varying vec4 vDabMix;')
            .replace('#include <map_fragment>', `
              #ifdef DAB_BLEND
                vec4 dab = vDabMix.x * texture2D(uDabs, vDab.xy / vDab.z * uScale + uOff) + vDabMix.y * texture2D(uDabs, vDab1.xy / vDab1.z * uScale + uOff + 0.31)
                  + vDabMix.z * texture2D(uDabs, vDab2.xy / vDab2.z * uScale + uOff + 0.57) + vDabMix.w * texture2D(uDabs, vDab3.xy / vDab3.z * uScale + uOff + 0.83);
              #else
                vec4 dab = texture2D(uDabs, vDab.xy / vDab.z * uScale + uOff);
              #endif
              vec3 dabCol = mix(uA, uB, smoothstep(0.1, 0.9, dab.b));
              dabCol = mix(dabCol, uC, step(0.86, fract(dab.b * 5.3 + dab.r * 3.1)));
              diffuseColor.rgb *= dabCol * (1.0 + (dab.a - 0.5) * 0.4);`)
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + vec3(dab.rg - 0.5, 0.0) * uTilt);')
            .replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb *= 1.0 + (dab.b - 0.5) * 0.3 + (dab.a - 0.5) * 0.14;');
        };
        return m;
      };
      const bake = (obj, at) => {
        obj.updateWorldMatrix(true, true);
        obj.traverse((m) => {
          if (!m.isMesh) return;
          const g = (m.geometry = m.geometry.clone()), p = g.attributes.position, out = new Float32Array(p.count * 3), v = new THREE.Vector4();
          for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i), 1).applyMatrix4(m.matrixWorld).applyMatrix4(REF[at]); out.set([v.x, v.y, v.w], i * 3); }
          g.setAttribute('dabClip', new THREE.BufferAttribute(out, 3));
        });
        return obj;
      };
      const add = (geo, mat, pos = [0, 0, 0], o = {}) => {
        const m = new THREE.Mesh(geo, mat); m.position.set(pos[0], pos[1], pos[2]);
        if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
        if (o.scale) m.scale.set(o.scale[0], o.scale[1], o.scale[2]);
        m.castShadow = o.cast !== false; m.receiveShadow = true; (o.parent || scene).add(m); return m;
      };
      const group = (pos, parent = scene, yaw = 0) => { const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); g.rotation.y = yaw; parent.add(g); return g; };
      const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

      // ---- light: one low golden sun ahead, blue-violet sky in the shadows (as the reference)
      const sunDir = (el, az) => V(-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
      K.env(S, { top: '#3f72c0', horizon: '#c9a0b4', bottom: '#3a4a2a', intensity: 0.85 });
      const sun = K.sun(S, { color: '#ffc27c', power: 5.6, size: 14, soft: 0.8, mapSize: 4096, far: 140, normalBias: 0.06 });
      const bounce = new THREE.DirectionalLight('#ff9a6a', 0.7); bounce.position.set(-6, -10, -8); scene.add(bounce);
      scene.fog = new THREE.FogExp2('#d9a59e', 0.012);
      const SKY = `
        uniform vec3 uSun; uniform float uTime, uGlare;
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
        vec3 skyColor(vec3 d){
          float y = clamp(d.y, 0.0, 1.0), s = max(dot(d, uSun), 0.0);
          vec3 c = mix(vec3(1.0, 0.52, 0.20), vec3(0.93, 0.58, 0.42), smoothstep(0.0, 0.07, y));
          c = mix(c, vec3(0.17, 0.28, 0.44), smoothstep(0.04, 0.14, y));
          c = mix(c, vec3(0.035, 0.09, 0.25), smoothstep(0.11, 0.30, y));
          vec3 off = d - uSun;
          c += vec3(1.0, 0.46, 0.14) * exp(-dot(off.xz, off.xz) * 3.5 - off.y * off.y * 60.0) * 0.8 + vec3(1.0, 0.8, 0.45) * pow(s, 150.0) * (1.0 + 2.0 * uGlare);
          vec2 q = d.xz / (y + 0.1) * vec2(0.5, 1.7) + vec2(uTime * 0.035, 0.0);
          float body = fbm(q), toSun = fbm(q + normalize(uSun.xz) * vec2(0.14, 0.45));
          float cover = smoothstep(0.47, 0.62, body) * smoothstep(0.015, 0.05, y) * mix(0.12, 1.0, smoothstep(0.16, 0.09, y));
          vec3 cloud = mix(vec3(0.30, 0.24, 0.42), vec3(1.25, 0.60, 0.36), clamp(0.45 + (body - toSun) * 7.0, 0.0, 1.0)) + vec3(0.7, 0.35, 0.1) * pow(s, 5.0);
          c = mix(c, cloud, cover * 0.92);
          return c + vec3(9.0, 6.4, 3.0) * (1.0 + 1.5 * uGlare) * smoothstep(0.99935, 0.9995, s);
        }`;
      const skyU = { uSun: { value: sunDir(0.075, SUN_AZ) }, uTime, uGlare: { value: 0 }, uRef: { value: REF.lane }, uDabs: { value: DABS.sweep }, uScale: { value: dabScale(1) } };
      add(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
        vertexShader: 'uniform mat4 uRef; varying vec3 vDab, vWorld; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vec4 c = uRef * w; vDab = c.xyw; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform sampler2D uDabs; uniform vec2 uScale; varying vec3 vDab, vWorld; ${SKY}
          void main(){
            vec4 dab = texture2D(uDabs, vDab.xy / vDab.z * uScale / 2.1);
            vec3 c = skyColor(normalize(vWorld - cameraPosition));
            c *= 1.0 + (dab.b - 0.5) * 0.34 + (dab.a - 0.5) * 0.2; c += (dab.r - 0.5) * vec3(0.12, 0.0, -0.1) * (0.2 + c.g);
            gl_FragColor = vec4(c, 1.0);
          }` }), [0, 0, 0], { cast: false });

      // ---- the ground mesh: meadow, a sandy lane, far ridges going blue
      const LAND = { meadow: lin('#5f8a36'), lush: lin('#2f6b3c'), sunny: lin('#a3a83a'), wheat: lin('#dba13a'), sand: lin('#e6c79c'), ridge: lin('#3f6658'), blue: lin('#4c5f90'), violet: lin('#6c68a4') };
      {
        const NX = 260, NZ = 220, g = new THREE.PlaneGeometry(1, 1, NX, NZ), p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), mix = new Float32Array(p.count * 4), c = new THREE.Color();
        for (let i = 0; i < p.count; i++) {
          const u = uv.getX(i) * 2 - 1, au = Math.abs(u), v = uv.getY(i);
          const x = 1 + Math.sign(u) * (au < 0.5 ? 20 * au : 10 + 130 * Math.pow((au - 0.5) * 2, 2.2)), z = v < 0.45 ? 12 - 50 * v : -10.5 - 160 * Math.pow((v - 0.45) / 0.55, 1.7);
          p.setXYZ(i, x, ground(x, z), z);
          const n = nz.fbm(x * 0.2, z * 0.2, 5, 3);
          c.copy(LAND.meadow).lerp(LAND.lush, K.smooth(-0.1, 0.35, n)).lerp(LAND.sunny, K.smooth(0.1, 0.4, -n));
          if (z < -8 && x > 1) c.lerp(LAND.wheat, 0.7 * K.smooth(-8, -12, z) * K.smooth(1, 4, x));
          c.lerp(LAND.ridge, K.smooth(-26, -34, z)).lerp(LAND.blue, K.smooth(-55, -70, z)).lerp(LAND.violet, K.smooth(-95, -115, z));
          c.lerp(LAND.sand, K.smooth(0.65, 0.35, pathDist(x, z) / (1 + Math.max(0, -z) * 0.02)));
          col.set([c.r, c.g, c.b], i * 3);
          const far = K.smooth(-6, -12, z), side = K.smooth(-0.5, 1.5, x);
          mix.set([(1 - side) * (1 - far), far, side * (1 - far), 0], i * 4);
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('dabMix', new THREE.BufferAttribute(mix, 4)); g.computeVertexNormals();
        add(g, paint({ a: '#aeb9d6', b: '#fff2c4', vertexColors: true, size: 1.15, tilt: 0.22, blend: true }));
      }
      // tufts and a few poppies along the lane, and hedges far off
      {
        const r = K.rng(4), blade = new THREE.ConeGeometry(0.04, 1, 3, 2), spots = []; blade.translate(0, 0.5, 0);
        while (spots.length < 1600) { const x = r.range(-6, 9), z = r.range(-12, 6); const d = pathDist(x, z); if (d < 0.6 || (x < -1 && z < -0.6 && x > -5)) continue; if (r() > 0.2 + 0.8 * K.smooth(3.5, 0.8, d)) continue; spots.push([x, z]); }
        const grass = new THREE.InstancedMesh(blade, paint({ a: '#1f4a2c', b: '#7f9a34', c: '#d9a83a', dabs: 'upright', size: 0.5, tilt: 0.6, at: 'lane' }), spots.length);
        const poppies = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), paint({ a: '#c8241c', b: '#ff5a2a', size: 0.4, tilt: 0.6, at: 'lane', emissive: '#a01808', emissiveIntensity: 0.25 }), Math.floor(spots.length / 20));
        spots.forEach(([x, z], i) => {
          K.place(grass, i, [x, ground(x, z) - 0.02, z], [r.range(-0.25, 0.25), r() * 6, r.range(-0.3, 0.3)], [1.5, r.range(0.2, 0.55), 1.5]);
          if (i < poppies.count) K.place(poppies, i, [x + r.range(-0.2, 0.2), ground(x, z) + r.range(0.25, 0.45), z], [r(), r(), r()], [0.08, 0.06, 0.08]);
        });
        for (const m of [grass, poppies]) { m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
        const blob = new THREE.IcosahedronGeometry(1, 1);
        const hedge = new THREE.InstancedMesh(blob, paint({ a: '#1c4440', b: '#4c7a36', c: '#9a7a30', dabs: 'upright', size: 0.6, tilt: 0.6, flatShading: true, at: 'lane' }), 120), r2 = K.rng(8);
        for (let i = 0; i < hedge.count; i++) { const x = r2.range(-40, 40), z = Math.round(r2.range(-45, -12) / 5) * 5 + r2.range(-0.4, 0.4), s = r2.range(0.32, 0.62) * (1 - z * 0.014); if (Math.abs(x - 6) < 3) { K.place(hedge, i, [0, -50, 0], null, 0.001); continue; } K.place(hedge, i, [x, ground(x, z) + s * 0.55, z], [0, r2() * 6, 0], [s * r2.range(0.9, 1.5), s * r2.range(0.8, 1.5), s]); }
        hedge.castShadow = hedge.receiveShadow = true; scene.add(hedge);
        // two trees by the cottage
        const leaf = paint({ a: '#1d4a3c', b: '#5d8f2e', c: '#c9862e', dabs: 'upright', size: 0.6, tilt: 0.7, flatShading: true, at: 'lane' });
        const bark = paint({ a: '#4a2f2a', b: '#7a4a32', dabs: 'upright', size: 0.5, at: 'lane' });
        for (const [x, z, s] of [[-6.2, -4.5, 1.6], [-8.5, -10, 1.4]]) {
          const g = group([x, ground(x, z), z]);
          add(new THREE.CylinderGeometry(0.06 * s, 0.1 * s, 1.0 * s, 5), bark, [0, 0.4 * s, 0], { parent: g });
          for (const [ox, oy, oz, rr] of [[0, 1.35, 0, 0.8], [-0.55, 1.0, 0.2, 0.55], [0.5, 1.05, -0.15, 0.6], [0.1, 1.8, 0.1, 0.5]]) add(blob, leaf, [ox * s, oy * s, oz * s], { parent: g, scale: [rr * s, rr * s * 0.85, rr * s] });
        }
      }

      // ---- the cottage: real walls, so the doorway is a dark hole with a warm lamp inside
      const COT = [-3.1, -2.6];
      const cot = group([COT[0], ground(COT[0], COT[1]) - 0.05, COT[1]]);
      const plaster = paint({ a: '#9c9092', b: '#dccdbb', dabs: 'upright', size: 0.6, tilt: 0.3, at: 'door' });
      const roofMat = paint({ a: '#8a3028', b: '#c85a30', c: '#e07a3a', size: 0.55, tilt: 0.5, at: 'door' });
      const teal = paint({ a: '#1f4f5f', b: '#2f6f78', dabs: 'upright', size: 0.5, at: 'door' });
      const room = paint({ a: '#5a3020', b: '#8a4a26', dabs: 'upright', size: 0.6, at: 'door', emissive: '#ff7a20', emissiveIntensity: 0.12 });
      const W = 3.6, D = 2.6, H = 2.1, DOOR_X = 0.95, DOOR_W = 0.95, DOOR_H = 1.65;
      add(box(W, H, 0.16), plaster, [0, H / 2, -D / 2], { parent: cot });
      for (const x of [-W / 2, W / 2]) add(box(0.16, H, D), plaster, [x, H / 2, 0], { parent: cot });
      add(box(W - 0.3, 0.05, D - 0.3), room, [0, 0.03, 0], { parent: cot, cast: false });
      add(box(W - 0.4, H - 0.1, 0.04), room, [0, H / 2, -D / 2 + 0.1], { parent: cot, cast: false });
      const left = DOOR_X - DOOR_W / 2 + W / 2, right = W / 2 - (DOOR_X + DOOR_W / 2);
      add(box(left, H, 0.16), plaster, [-W / 2 + left / 2, H / 2, D / 2], { parent: cot });
      add(box(right, H, 0.16), plaster, [W / 2 - right / 2, H / 2, D / 2], { parent: cot });
      add(box(DOOR_W, H - DOOR_H, 0.16), plaster, [DOOR_X, DOOR_H + (H - DOOR_H) / 2, D / 2], { parent: cot });
      add(box(0.07, DOOR_H, 0.9), teal, [DOOR_X - DOOR_W / 2 - 0.02, DOOR_H / 2, D / 2 + 0.45], { parent: cot, rot: [0, -0.35, 0] });   // the door leaf, open
      const gable = new THREE.Shape(); gable.moveTo(-1.6, 0); gable.lineTo(1.6, 0); gable.lineTo(0, 1.3); gable.closePath();
      add(new THREE.ExtrudeGeometry(gable, { depth: W + 0.4, bevelEnabled: false }), roofMat, [-(W + 0.4) / 2, H - 0.02, 0], { parent: cot, rot: [0, Math.PI / 2, 0] });
      add(box(0.45, 1.0, 0.45), plaster, [-1.1, H + 0.9, -0.3], { parent: cot });
      add(box(0.72, 0.56, 0.1), new THREE.MeshStandardMaterial({ color: '#2a1a12', emissive: '#ffa028', emissiveIntensity: 1.4 }), [-0.7, 1.2, D / 2 + 0.03], { parent: cot, cast: false });   // lit window
      const lamp = new THREE.PointLight('#ffa23c', 3.0, 6, 2); lamp.position.set(DOOR_X, 1.5, 0.1); cot.add(lamp);
      bake(cot, 'door');
      const DOOR_W_POS = cot.localToWorld(V(DOOR_X, 0, D / 2 + 0.05));

      // ---- people: big simple shapes (legs, a coat, a scarf, a head, a hat). They move, so their dabs are baked.
      function person(o) {
        const root = group([0, 0, 0]), body = group([0, 0, 0], root), s = o.s || 1;
        const coat = paint({ a: o.coat[0], b: o.coat[1], dabs: 'upright', size: 0.45, tilt: 0.45, at: 'face', moving: true });
        const skin = paint({ a: '#c98466', b: '#f2c3a0', size: 0.35, tilt: 0.3, at: 'face', moving: true, emissive: '#a05030', emissiveIntensity: 0.15 });
        const dark = paint({ a: '#2a2030', b: '#4a3a44', dabs: 'upright', size: 0.4, at: 'face', moving: true });
        const legs = [-0.09, 0.09].map((x) => { const l = group([x * s, 0.78 * s, 0], body); add(new THREE.CylinderGeometry(0.07 * s, 0.065 * s, 0.78 * s, 8), dark, [0, -0.39 * s, 0], { parent: l }); add(box(0.13 * s, 0.07 * s, 0.24 * s), dark, [0, -0.76 * s, 0.05 * s], { parent: l }); return l; });
        add(new THREE.LatheGeometry([[0, 0], [0.27, 0], [0.24, 0.3], [0.2, 0.62], [0.16, 0.72], [0, 0.74]].map((q) => new THREE.Vector2(q[0] * s, q[1] * s)), 16), coat, [0, 0.62 * s, 0], { parent: body });
        for (const x of [-1, 1]) { const a = add(new THREE.CapsuleGeometry(0.055 * s, 0.5 * s, 4, 8), coat, [x * 0.24 * s, 1.04 * s, 0], { parent: body }); a.rotation.z = x * 0.12; }
        add(new THREE.TorusGeometry(0.11 * s, 0.05 * s, 8, 16), paint({ a: o.scarf[0], b: o.scarf[1], size: 0.35, at: 'face', moving: true }), [0, 1.35 * s, 0], { parent: body, rot: [Math.PI / 2, 0, 0] });
        const head = group([0, 1.42 * s, 0], body);
        add(new THREE.SphereGeometry(0.17 * s, 20, 14), skin, [0, 0.14 * s, 0], { parent: head, scale: [1, 1.08, 1] });
        add(new THREE.SphereGeometry(0.035 * s, 8, 6), skin, [0, 0.12 * s, 0.17 * s], { parent: head });   // nose
        for (const x of [-1, 1]) add(new THREE.SphereGeometry(0.028 * s, 8, 6), dark, [x * 0.065 * s, 0.18 * s, 0.15 * s], { parent: head, cast: false });   // eyes
        const hat = group([0, 0.27 * s, 0], head);
        if (o.hat) { add(new THREE.CylinderGeometry(0.3 * s, 0.3 * s, 0.025 * s, 20), paint({ a: o.hat[0], b: o.hat[1], size: 0.35, at: 'face', moving: true }), [0, 0, 0], { parent: hat }); add(new THREE.CylinderGeometry(0.14 * s, 0.16 * s, 0.15 * s, 16), paint({ a: o.hat[0], b: o.hat[1], size: 0.35, at: 'face', moving: true }), [0, 0.08 * s, 0], { parent: hat }); }
        else add(new THREE.SphereGeometry(0.18 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), dark, [0, -0.1 * s, -0.02 * s], { parent: hat });   // hair
        root.position.set(0.4, 0, 0.15); bake(root, 'face');
        if (o.nerves) {
          // two threads of light on the side of the head: the eye's nerve (gold) and the sneeze's nerve (cool blue)
          const thread = (pts, col) => { const g = K.tube(pts.map((q) => q.map((v) => v * s)), 0.013 * s, { segments: 120, radial: 8 }); const m = add(g, new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.2, roughness: 0.6 }), [0, 0, 0], { parent: head, cast: false }); m.geometry.setDrawRange(0, 0); return m; };
          o.nerves.eye = thread([[-0.07, 0.19, 0.165], [-0.15, 0.215, 0.1], [-0.2, 0.175, -0.01], [-0.165, 0.14, -0.12], [-0.07, 0.15, -0.2]], '#ffd060');
          o.nerves.nose = thread([[-0.02, 0.115, 0.205], [-0.13, 0.08, 0.15], [-0.205, 0.14, 0.0], [-0.17, 0.21, -0.1], [-0.08, 0.25, -0.17]], '#8ec5ff');
          o.nerves.at = V(-0.205, 0.155, -0.005).multiplyScalar(s);
        }
        return { root, body, legs, head, hat, s };
      }
      const NERVES = {}, hero = person({ coat: ['#24467e', '#3f6fae'], scarf: ['#b0201a', '#e0442a'], hat: ['#c79a3a', '#f0c868'], nerves: NERVES });
      const parent = person({ coat: ['#3c5a2a', '#6a8a3a'], scarf: ['#d8b048', '#f2d27a'] });
      const child = person({ s: 0.62, coat: ['#c8761a', '#f2a63a'], scarf: ['#2f5f8f', '#5a8ac0'], hat: ['#a8302a', '#d85a3a'] });
      const yawTo = (dx, dz) => Math.atan2(dx, dz);
      const SUN_YAW = yawTo(GAZE[0], GAZE[1]);
      // pose a person: where on the ground, which way, walking phase, head tilt
      const place = (P, x, z, yaw, walk, tilt, bob = 0) => {
        P.root.position.set(x, ground(x, z), z); P.root.rotation.y = yaw;
        P.legs[0].rotation.x = 0.45 * Math.sin(walk); P.legs[1].rotation.x = -0.45 * Math.sin(walk);
        P.body.position.y = 0.025 * P.s * Math.abs(Math.sin(walk)) + bob; P.head.rotation.x = -tilt;
      };
      const walkPath = (pts, u) => { const n = pts.length - 1, k = Math.min(n - 1e-6, u * n), i = Math.floor(k), f = k - i; return [K.lerp(pts[i][0], pts[i + 1][0], f), K.lerp(pts[i][1], pts[i + 1][1], f)]; };
      const HERO_PATH = [[DOOR_W_POS.x, DOOR_W_POS.z - 0.6], [DOOR_W_POS.x + 0.3, DOOR_W_POS.z + 0.5], [-0.6, 0.0], [0.4, 0.15]];

      // ---- the sneeze: soft sprites of breath, gold where the sun catches them; birds on the ridge take off
      const puffTex = K.canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0.5)'); g.addColorStop(0.7, 'rgba(255,255,255,0.15)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
      const mkPuffs = (n, seed) => Array.from({ length: n }, (_, i) => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#fff0d8', transparent: true, depthWrite: false })); scene.add(s);
        return { s, a: (K.hash(i, seed) - 0.5) * 1.1, up: (K.hash(i, seed + 1) - 0.3) * 0.7, speed: 1.6 + 1.4 * K.hash(i, seed + 2), size: 0.12 + 0.18 * K.hash(i, seed + 3), delay: 0.08 * K.hash(i, seed + 4) };
      });
      const heroPuffs = mkPuffs(22, 3), childPuffs = mkPuffs(12, 9), heroPuffs2 = mkPuffs(10, 21);
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#fff6c0', transparent: true, depthWrite: false, depthTest: false })); scene.add(spark);
      const puffsAt = (list, t0, from, yaw, scale, t) => list.forEach((q) => {
        const age = t - t0 - q.delay, m = q.s.material; q.s.visible = age > 0 && age < 1.8; if (!q.s.visible) return;
        const d = q.speed * scale * (1 - Math.exp(-3 * age)), dir = yaw + q.a;
        q.s.position.set(from.x + Math.sin(dir) * d, from.y + q.up * d * 0.6 - 0.05 * age, from.z + Math.cos(dir) * d);
        q.s.scale.setScalar(q.size * scale * (0.5 + 1.6 * Math.pow(age, 0.5))); m.opacity = 0.55 * K.smooth(0, 0.06, age) * (1 - K.smooth(0.5, 1.8, age));
      });
      const wing = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.2, 0, 0, -0.2, 0.5, 0.16, 0.22, 0, 0, -0.2, 0.5, 0.16, -0.12, 0.5, 0.16, 0.22, 0.5, 0.16, 0.22, 0.5, 0.16, -0.12, 1.08, 0.02, -0.26], 3));
      const birdMat = new THREE.MeshBasicMaterial({ color: '#33203a', side: THREE.DoubleSide, fog: false });
      const RIDGE = cot.localToWorld(V(0, H + 1.33, 0));
      const birds = Array.from({ length: 5 }, (_, i) => {
        const g = new THREE.Group(), L = new THREE.Mesh(wing, birdMat), R = new THREE.Mesh(wing, birdMat), body = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), birdMat);
        R.scale.x = -1; body.scale.set(0.8, 0.8, 2.2); g.add(L, R, body); g.scale.setScalar(0.32); scene.add(g);
        return { g, L, R, x: RIDGE.x - 1.2 + i * 0.55, ph: K.hash(i, 2) * 6, dir: V(0.6 + 0.5 * K.hash(i, 3), 0.8 + 0.4 * K.hash(i, 4), -0.4 - 0.6 * K.hash(i, 5)) };
      });

      // ---- camera: one continuous shot at walking height (portrait)
      const cam = {
        pos: K.path([[0, [1.6, 1.6, 6.2]], [5.0, [1.0, 1.5, 4.4]], [7.9, [-0.6, 1.45, 3.6]], [9.4, [-1.5, 1.35, 3.1]], [11.2, [2.0, 1.5, 1.8]], [12.6, [3.0, 1.55, -0.7]], [15.5, [3.3, 1.6, 0.6]], [17.6, [1.5, 1.62, -0.6]], [22.4, [1.6, 1.62, -0.45]], [24.2, [2.0, 1.75, 3.2]], [27.0, [2.6, 2.3, 6.8]], [33, [2.7, 2.35, 7.2]]]),
        aim: K.path([[0, [-1.9, 1.2, -1.4]], [5.0, [-1.7, 1.15, -1.3]], [7.9, [0.2, 1.4, -1.6]], [9.4, [1.4, 1.75, -4.5]], [11.2, [0.4, 1.6, 0.0]], [12.6, [0.35, 1.6, 0.3]], [15.5, [0.3, 1.55, 0.0]], [17.6, [0.4, 1.6, 0.15]], [22.4, [0.4, 1.6, 0.15]], [24.2, [-1.0, 1.35, -0.6]], [27.0, [-1.35, 1.25, -1.0]], [33, [-1.35, 1.25, -1.05]]]),
      };

      return {
        update(t) {
          uTime.value = t;
          sun.target.position.set(0, 0, -1); sun.position.copy(sun.target.position).addScaledVector(sunDir(0.2, SUN_AZ + 0.25), 70);
          const look = K.seg(t, T.look[0], T.look[1], K.ease.inOut);
          skyU.uGlare.value = look * (1 - K.seg(t, T.sneeze + 0.2, T.sneeze + 1.5)) + 0.4 * K.seg(t, T.child[0], T.child[1]);

          // the hero: out of the door, along the lane, stops facing the sun
          const w = K.seg(t, T.walk[0], T.walk[1]), [hx, hz] = walkPath(HERO_PATH, K.ease.inOut(w));
          const hyaw = w < 1 ? K.lerp(yawTo(0.2, 1), SUN_YAW, K.smooth(0.55, 1, w)) : SUN_YAW;
          // the sneeze: breathe in (head back in two catches), then snap forward
          const inhale = K.seg(t, T.tickle[0], T.tickle[0] + 0.5, K.ease.inOut) * 0.12 + K.seg(t, T.tickle[0] + 0.9, T.tickle[0] + 1.3, K.ease.inOut) * 0.1 + K.seg(t, T.tickle[1] - 0.5, T.tickle[1], K.ease.inOut) * 0.14;
          const snap = K.seg(t, T.sneeze - 0.06, T.sneeze + 0.05);
          const after = t > T.sneeze ? Math.exp(-4 * (t - T.sneeze)) * Math.cos((t - T.sneeze) * 14) : 0;
          const snap2 = K.seg(t, T.spark + 0.3, T.spark + 0.38) * (1 - K.seg(t, T.spark + 0.5, T.spark + 1.1));
          const tilt = -0.25 * snap2 + 0.32 * look + (inhale - 0.36 * inhale * snap) * (1 - snap) - 0.45 * snap * (t < T.sneeze + 0.4 ? 1 : 1 - K.seg(t, T.sneeze + 0.4, T.sneeze + 1.2)) + 0.05 * after;
          place(hero, hx, hz, hyaw, w > 0 && w < 1 ? (t - T.walk[0]) * 9 : 0, tilt, -0.03 * snap * (1 - K.seg(t, T.sneeze + 0.3, T.sneeze + 0.9)));
          hero.body.rotation.x = 0.08 * inhale * (1 - snap) - 0.12 * snap * (1 - K.seg(t, T.sneeze + 0.3, T.sneeze + 1));
          const hop = t > T.sneeze ? Math.max(0, Math.sin(Math.min(1, (t - T.sneeze) / 0.45) * Math.PI)) * 0.22 : 0;
          hero.hat.position.y = 0.27 + hop; hero.hat.rotation.z = 0.5 * hop;
          hero.root.updateMatrixWorld(true);
          puffsAt(heroPuffs, T.sneeze, hero.head.localToWorld(V(0, 0.12, 0.25)), hyaw, 1, t);
          puffsAt(heroPuffs2, T.spark + 0.32, hero.head.localToWorld(V(0, 0.12, 0.25)), hyaw, 0.55, t);
          // the two nerves are drawn on, glow, touch: a spark where they cross
          const draw = K.seg(t, T.nerves[0], T.nerves[1], K.ease.inOut), fade = 1 - K.seg(t, 23.0, 23.6);
          for (const [m, k0] of [[NERVES.eye, 0], [NERVES.nose, 0.25]]) { const u = K.clamp((draw - k0 * 0.4) / 0.85); m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * u / 6) * 6 * (fade > 0.01 ? 1 : 0)); m.material.emissiveIntensity = (1.6 + 3 * Math.exp(-6 * Math.max(0, t - T.spark)) * (t > T.spark ? 1 : 0) + 0.4 * Math.sin(t * 6)) * fade; }
          { const u = t - T.spark; spark.visible = u > 0 && u < 0.9; if (spark.visible) { spark.position.copy(hero.head.localToWorld(NERVES.at.clone())); spark.scale.setScalar(0.12 + 0.35 * K.spring(u, 3, 0.4) * (1 - K.seg(u, 0.4, 0.9))); spark.material.opacity = 1 - K.seg(u, 0.4, 0.9); } }

          // the family comes out and stands by the door; the child looks up and sneezes too
          const f = K.seg(t, T.family[0], T.family[1]);
          const [px, pz] = walkPath([[DOOR_W_POS.x - 0.2, DOOR_W_POS.z - 0.6], [DOOR_W_POS.x - 0.2, DOOR_W_POS.z + 0.3], [DOOR_W_POS.x - 0.6, DOOR_W_POS.z + 0.95]], K.ease.inOut(f));
          const [cx, cz] = walkPath([[DOOR_W_POS.x + 0.1, DOOR_W_POS.z - 0.7], [DOOR_W_POS.x + 0.1, DOOR_W_POS.z + 0.3], [DOOR_W_POS.x + 0.35, DOOR_W_POS.z + 1.25]], K.ease.inOut(K.seg(t, T.family[0] + 0.25, T.family[1] + 0.2)));
          parent.root.visible = child.root.visible = t > T.family[0] - 0.1;
          place(parent, px, pz, f < 1 ? yawTo(0.1, 1) : K.lerp(yawTo(0.1, 1), SUN_YAW, K.seg(t, T.family[1], T.family[1] + 0.6)), f > 0 && f < 1 ? (t - T.family[0]) * 9 : 0, 0.2 * K.seg(t, T.family[1] + 0.3, T.family[1] + 0.9));
          const cl = K.seg(t, T.child[0] - 0.4, T.child[0]), cs = K.seg(t, T.child[1] - 0.04, T.child[1] + 0.05);
          const ctilt = 0.35 * cl + 0.15 * K.seg(t, T.child[0], T.child[1] - 0.05) * (1 - cs) - 0.45 * cs * (1 - K.seg(t, T.child[1] + 0.4, T.child[1] + 1.1));
          place(child, cx, cz, K.lerp(yawTo(0.2, 1), SUN_YAW, K.seg(t, T.family[1], T.family[1] + 0.5)), t > T.family[0] + 0.25 && t < T.family[1] + 0.2 ? (t - T.family[0]) * 11 : 0, ctilt);
          child.root.updateMatrixWorld(true);
          puffsAt(childPuffs, T.child[1], child.head.localToWorld(V(0, 0.12, 0.25)), child.root.rotation.y, 0.6, t);

          // birds on the ridge: they sit and peck, and the sneeze sends them up toward the light
          birds.forEach((b, i) => {
            const u = t - T.birds - i * 0.05;
            if (u <= 0) { b.g.position.set(b.x, RIDGE.y + 0.05, RIDGE.z); b.g.rotation.set(0, 1.3 + i, 0); b.L.rotation.z = 0.15; b.R.rotation.z = -0.15; return; }
            b.g.position.set(b.x + b.dir.x * u * 2.2, RIDGE.y + 0.05 + b.dir.y * u * 1.8 + 0.4 * u * u, RIDGE.z + b.dir.z * u * 2.2);
            b.g.lookAt(b.g.position.clone().add(b.dir));
            const flap = 0.5 + 0.42 * Math.sin(t * 16 + b.ph); b.L.rotation.z = flap; b.R.rotation.z = -flap;
          });

          K.look(camera, cam.pos(t), cam.aim(t));
          caption(t);
        },
      };
    },

    sound(k) {
      k.bed('room', 0, DURATION, { gain: 0.8 });
      k.music('pad', 0, DURATION, { bpm: 60, gain: 0.65, chords: [['D3', 'A3', 'D4', 'F#4'], ['G3', 'B3', 'D4', 'A4'], ['D3', 'A3', 'D4', 'F#4']] });
      k.noise(0, { dur: DURATION, color: 'pink', filter: 'bandpass', f: 520, q: 0.7, gain: 0.025, a: 1.0, hold: DURATION - 2, bus: 'amb' });   // evening breeze
      k.withMinor(() => {
        for (const t of [0.5, 0.72, 1.9, 4.1, 4.25]) k.tone(t, { f: [[0, 3300], [0.05, 4300], [0.11, 3600]], dur: 0.13, gain: 0.03, a: 0.01, pan: 0.4, verb: 0.5 });   // birds on the roof
        for (const w of lettering()) if (w.beat) k.play('stroke', w.t0, { dur: w.dur, material: 'brush', gain: 1.1, pan: -0.6 });
        for (let i = 0; i < 7; i++) k.noise(T.walk[0] + 0.15 + i * 0.3, { dur: 0.09, color: 'brown', filter: 'bandpass', f: 600, q: 0.8, gain: 0.12, a: 0.01, pan: -0.2 + i * 0.05 });   // steps on the lane
      });
      k.noise(T.walk[0], { dur: 0.6, filter: 'bandpass', f: [[0, 400], [0.6, 250]], q: 2, gain: 0.05, a: 0.2 });   // the door creaks
      // the light: a warm swell as the head tips up into the sun
      k.tone(T.look[0], { f: 'A5', dur: 2.2, gain: 0.04, a: 0.6, verb: 0.7 }); k.tone(T.look[0] + 0.1, { f: 'E6', dur: 2.0, gain: 0.025, a: 0.6, verb: 0.7 });
      // the breath in, in three catches, then the sneeze and the birds
      [0, 0.9, T.tickle[1] - T.tickle[0] - 0.5].forEach((d, i) => k.noise(T.tickle[0] + d, { dur: 0.45, color: 'pink', filter: 'bandpass', f: [[0, 900 + 200 * i], [0.45, 1500 + 300 * i]], q: 1.2, gain: 0.1 + 0.03 * i, a: 0.3 }));
      k.noise(T.sneeze, { dur: 0.35, color: 'white', filter: 'bandpass', f: [[0, 2600], [0.35, 900]], q: 0.7, gain: 0.45, a: 0.005, verb: 0.3 });
      k.tone(T.sneeze, { f: [[0, 320], [0.2, 180]], type: 'triangle', dur: 0.25, gain: 0.12 });
      // the nerves: a soft rising shimmer, a crackle where they touch, a small sneeze
      k.tone(T.nerves[0], { f: [[0, 600], [T.nerves[1] - T.nerves[0], 1200]], dur: T.nerves[1] - T.nerves[0] + 0.4, gain: 0.03, a: 0.5, verb: 0.6 });
      k.play('sparkle', T.spark, { gain: 0.7, n: 6 }); k.noise(T.spark, { dur: 0.15, filter: 'highpass', f: 3000, gain: 0.12, a: 0.002 });
      k.noise(T.spark + 0.32, { dur: 0.2, color: 'white', filter: 'bandpass', f: [[0, 2800], [0.2, 1100]], q: 0.8, gain: 0.25, a: 0.004 });
      for (let i = 0; i < 5; i++) k.noise(T.birds + i * 0.06, { dur: 0.25, color: 'pink', filter: 'bandpass', f: 1800, q: 1.4, gain: 0.08, a: 0.01, pan: 0.2 + i * 0.1 });
      k.play('tock', T.sneeze + 0.45, { f: 300, gain: 0.25 });   // the hat lands back
      // the family: steps, and the little sneeze, and the chord resolves
      k.withMinor(() => { for (let i = 0; i < 6; i++) k.noise(T.family[0] + 0.1 + i * 0.26, { dur: 0.08, color: 'brown', filter: 'bandpass', f: 650, q: 0.8, gain: 0.1, a: 0.01, pan: -0.4 }); });
      k.noise(T.child[1], { dur: 0.22, color: 'white', filter: 'bandpass', f: [[0, 3600], [0.22, 1400]], q: 0.8, gain: 0.3, a: 0.004, verb: 0.3, pan: -0.3 });
      k.tone(T.child[1] + 0.5, { f: 'D5', dur: 2.2, gain: 0.06, a: 0.02, verb: 0.7 }); k.tone(T.child[1] + 0.5, { f: 'F#5', dur: 2.0, gain: 0.03, a: 0.02, verb: 0.7 }); k.tone(T.child[1] + 0.5, { f: 'A5', dur: 2.0, gain: 0.03, a: 0.02, verb: 0.7 });
    },
  });
}
