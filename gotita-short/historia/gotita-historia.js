window.GOTITA = (() => {
  // ---------------------------------------------------------------- content
  // A picture-book story in one continuous shot. Gotita, a drop of sea water, dreams of seeing the mountain. The evening
  // sun lifts her up as vapour; in a cloud she makes friends; the cloud grows so heavy it rains, and she lands beside a
  // thirsty, wilted flower, which drinks and blooms. Then the river carries her home to the sea, where her friends are
  // waiting. Vertical (9:16) for YouTube Shorts.
  const W = 1080, H = 1920;
  const DURATION = 41;
  const BEATS = [                   // the caption on screen is the narrator's whole sentence
    { at: 0.0, text: 'Gotita vivía en el mar…\ny soñaba con ver la montaña.' },
    { at: 6.5, text: 'Una tarde, el sol la calentó\ntanto… ¡que la hizo volar!' },
    { at: 13.0, text: 'Allá arriba, en una nube,\nconoció a nuevas amigas.' },
    { at: 19.5, text: 'Eran tantas, y pesaban tanto…\n¡que empezó a llover!' },
    { at: 24.8, text: 'Gotita cayó junto a una flor\ncon mucha sed.' },
    { at: 28.5, text: 'La flor bebió…\n¡y despertó!' },
    { at: 33.0, text: 'Y el río llevó a Gotita a casa,\ndonde sus amigas la esperaban.' },
  ];
  // the narration: one recorded line per beat, placed at `at` (seconds). The files live next to the page in voz/
  // (voz1.wav … voz7.wav, or .mp3); `max` is how long a line may run before the next one starts.
  const VOICE = [
    { at: 0.5, max: 6.2, file: 'voz1', text: 'Gotita vivía en el mar… y soñaba con ver la montaña.' },
    { at: 6.9, max: 6.2, file: 'voz2', text: 'Una tarde, el sol la calentó tanto… ¡que la hizo volar!' },
    { at: 13.3, max: 6.3, file: 'voz3', text: 'Allá arriba, en una nube, conoció a nuevas amigas.' },
    { at: 19.8, max: 5.0, file: 'voz4', text: 'Eran tantas, y pesaban tanto… ¡que empezó a llover!' },
    { at: 25.0, max: 3.6, file: 'voz5', text: 'Gotita cayó junto a una flor con mucha sed.' },
    { at: 28.7, max: 4.7, file: 'voz6', text: 'La flor bebió… ¡y despertó!' },
    { at: 33.6, max: 7.2, file: 'voz7', text: 'Y el río llevó a Gotita a casa, donde sus amigas la esperaban.' },
  ];
  const WRITE = 0.6;                 // seconds to brush a caption on
  const DREAM = [1.8, 3.0];          // she turns to look at the far mountain
  const WARM = 6.5, LIFT = 7.3, UP = 12.8;          // the sun warms her, she lifts off, she reaches cloud height
  const GATHER = [12.6, 15.8];       // the vapour gathers into a cloud
  const FRIENDS = [14.0, 14.45, 14.9, 15.35];      // four little drops pop out of the cloud beside her
  const HOP1 = 15.9;                 // she hops for joy
  const DRIFT = [15.6, 19.8];        // the wind carries the cloud over the meadow
  const DARKEN = [18.6, 20.6];       // the cloud grows heavy and dark
  const RAIN_ON = 19.9, RAIN_OFF = 26.2;
  const DROP = 21.0, LAND = 23.4;    // Gotita falls as a raindrop and lands beside the flower
  const LOOK = [24.0, 25.0];         // she turns to the wilted flower
  const REVIVE = 28.6;               // the flower drinks, straightens and blooms
  const HOP2 = 30.9;                 // she hops for joy again
  const JUMP = [32.4, 33.3];         // she hops into the river
  const RIDE = [33.3, 39.0];         // the river carries her to the sea
  const HOLD = 39.0;                 // home at sunset with her friends; hold to the end

  let blobBirths = [], friendLand = [];   // filled by build(): when each piece of cloud appears and when each friend lands (the sound reads them)
  const CAP = { font: '700 86px "Caveat"', x: 52, top: 96, row: 98, width: 1024 };
  const WIND = [0.88, -0.47];

  // wave height of the sea: the same formula in JS (for Gotita bobbing) and GLSL
  const wave = (x, z, t) => 0.075 * Math.sin(0.9 * x + 0.5 * z - 1.6 * t) + 0.05 * Math.sin(-0.4 * x + 1.1 * z - 1.9 * t + 1.3) + 0.03 * Math.sin(1.7 * x + 1.3 * z - 2.6 * t + 0.4);
  const WAVE_GLSL = 'float wave(vec2 p, float t){ return 0.075 * sin(0.9 * p.x + 0.5 * p.y - 1.6 * t) + 0.05 * sin(-0.4 * p.x + 1.1 * p.y - 1.9 * t + 1.3) + 0.03 * sin(1.7 * p.x + 1.3 * p.y - 2.6 * t + 0.4); }';

  function lettering(measure) {     // every word is one pull of a small brush; lines are written one after the other
    const out = [];
    BEATS.forEach((b, beat) => {
      const lines = b.text.split('\n'); let t = b.at, vx = 0;
      const total = b.text.replace('\n', ' ').length + 1;
      b.l1 = 0;
      lines.forEach((line, li) => {
        let before = '';
        line.split(' ').forEach((word) => {
          const x0 = vx + (measure ? measure(before) : 0), x1 = x0 + (measure ? measure(word) : 0);
          const dur = WRITE * (word.length + 1) / total;
          out.push({ beat, word, t0: beat ? t : -1, dur: dur * 0.85, x0, x1 });
          t += dur; before += word + ' ';
        });
        if (li === 0 && measure) { b.l1 = measure(line) + 40; vx = b.l1; }
      });
    });
    return out;
  }

  // ---------------------------------------------------------------- the paint (same two passes as the reference)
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
  // the surface pass: paint relief, canvas weave, ragged edge. The bare corner for the caption is the TOP left here
  // (the bottom of a Short is covered by the player's buttons), and a caption may run over two lines.
  const SURFACE = `
    uniform sampler2D uCap;
    uniform vec4 uCapBox;      // x, y of the lower left corner of a two-line caption block, width, height (px)
    uniform vec2 uCapLine;     // which block is showing, how many blocks
    uniform vec2 uCapPatch;    // size of the bare corner, measured from the top left (px)
    uniform float uCapShow, uCapAlpha, uCapL1;   // how far the brush has got (px, line two continues after line one), fade, width of line one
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
      float vx = (p.x - uCapBox.x) + (q.y > 0.5 ? 0.0 : uCapL1);
      float wipe = smoothstep(0.0, 5.0, uCapShow - vx - 14.0 * h21(vec2(floor(p.y / 3.0), 7.0)));
      return texture2D(uCap, vec2(q.x, 1.0 - (uCapLine.x + 1.0 - q.y) / uCapLine.y)).r * wipe * uCapAlpha;
    }
    float thickness(vec2 o){ vec4 s = texture2D(tex, vUv + o / res); return 0.25 * lum(s.rgb) + 0.8 * (s.a - 0.5); }
    void main(){
      vec2 p = vUv * res; vec3 c = texture2D(tex, vUv).rgb;
      float edge = min(min(p.x, res.x - p.x), min(p.y, res.y - p.y));
      float painted = smoothstep(0.0, 3.0, edge - 13.0 - 17.0 * vnoise(p * vec2(0.012, 0.11)) - 7.0 * vnoise(p * 0.07));
      vec2 pt = vec2(p.x, res.y - p.y);
      float corner = length(max(pt - (uCapPatch - 30.0), 0.0)) - 30.0 + 9.0 * vnoise(p * vec2(0.05, 0.012)) + 6.0 * vnoise(p * 0.09);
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

  const style = {
    id: 'gotita',
    name: 'Painted — Gotita',
    topic: 'The water cycle for children: a drop of sea water rises as vapour, becomes a cloud, falls as rain on the mountain and rides the river back to the sea',
    duration: DURATION,
    width: W, height: H,
    beats: BEATS,
    voice: VOICE,
    fonts: [CAP.font],
    render: { samples: 16, shutter: 0.5, tone: 'neutral', exposure: 1.0, bloom: 0.5, bloomThreshold: 1.05, vignette: 0, grain: 0, saturation: 1.12, contrast: 1.04, fov: 50, far: 900, background: '#f0a878' },

    build(S) {
      const { THREE, K, scene, camera } = S;
      const V = (x, y, z) => new THREE.Vector3(x, y, z), lin = (hex) => new THREE.Color(hex);
      const rnd = K.rng(21), nz = K.noise(3);
      S.brush = S.addFilter(BRUSH, { radius: { value: 9 } });

      // ---- caption corner
      const meas = document.createElement('canvas').getContext('2d');
      {   // shrink the lettering until the widest caption line fits the canvas
        let px = 86; const widest = () => { meas.font = `700 ${px}px "Caveat"`; return Math.max(...BEATS.flatMap((b) => b.text.split('\n').map((l) => meas.measureText(l).width))); };
        while (px > 56 && widest() > W - CAP.x - 90) px -= 2;
        CAP.font = `700 ${px}px "Caveat"`; CAP.row = Math.round(px * 1.14);
      }
      meas.font = CAP.font;
      const words = lettering((s) => meas.measureText(s).width);
      let capWidth = 0;
      BEATS.forEach((b) => b.text.split('\n').forEach((l) => { capWidth = Math.max(capWidth, meas.measureText(l).width); }));
      const BLOCK = CAP.row * 2;
      const capTex = K.canvasTex(CAP.width, BLOCK * BEATS.length, (ctx, w, h) => {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); ctx.font = CAP.font; ctx.textBaseline = 'middle'; ctx.fillStyle = ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
        BEATS.forEach((b, i) => b.text.split('\n').forEach((l, j) => { ctx.fillText(l, 8, BLOCK * i + CAP.row * (j + 0.52)); ctx.strokeText(l, 8, BLOCK * i + CAP.row * (j + 0.52)); }));
      }, { data: true });
      const capU = { uCap: { value: capTex }, uCapBox: { value: new THREE.Vector4(CAP.x - 8, H - CAP.top - BLOCK, CAP.width, BLOCK) }, uCapLine: { value: new THREE.Vector2(0, BEATS.length) },
        uCapPatch: { value: new THREE.Vector2(CAP.x + capWidth + 44, CAP.top + BLOCK + 8) }, uCapShow: { value: 0 }, uCapAlpha: { value: 1 }, uCapL1: { value: 0 } };
      S.addFilter(SURFACE, capU);
      S.captionWidth = capWidth;
      const caption = (t) => {
        let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1].at - 0.02) i++;
        let show = 0;
        for (const w of words) if (w.beat === i && t >= w.t0) show = Math.max(show, K.lerp(w.x0, w.x1 + 30, K.seg(t, w.t0, w.t0 + w.dur, K.ease.inOut)));
        capU.uCapLine.value.x = i; capU.uCapShow.value = show + 8; capU.uCapL1.value = BEATS[i].l1 || 99999;
        capU.uCapAlpha.value = i < BEATS.length - 1 ? 1 - K.seg(t, BEATS[i + 1].at - 0.2, BEATS[i + 1].at - 0.04) : 1;
      };

      // ---- the river: one path from a spring on the mountain to the sea, used by the land, the water and Gotita
      const RIVER2 = [[19.4, -11.4], [18.3, -10.0], [16.5, -9.3], [14.9, -7.5], [12.7, -6.7], [10.7, -4.7], [8.5, -3.9], [6.7, -1.7], [4.7, -0.7], [3.0, 1.5], [1.0, 3.0], [-1.0, 4.0], [-2.6, 4.4]];
      const rCurve = new THREE.CatmullRomCurve3(RIVER2.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
      const RS = rCurve.getSpacedPoints(400).map((p) => [p.x, p.z]);
      const riverAt = (s) => { const f = K.clamp(s) * (RS.length - 1), i = Math.min(RS.length - 2, Math.floor(f)), u = f - i; return [K.lerp(RS[i][0], RS[i + 1][0], u), K.lerp(RS[i][1], RS[i + 1][1], u)]; };
      const RSC = RS.filter((_, i) => i % 8 === 0), RSC_S = RSC.map((_, i) => i * 8 / (RS.length - 1));
      const riverNear = (x, z) => {   // distance to the river, and how far down the river that nearest point is (0 spring .. 1 sea)
        let d = 1e9, s = 0;
        for (let i = 1; i < RSC.length; i++) {
          const ax = RSC[i - 1][0], az = RSC[i - 1][1], bx = RSC[i][0] - ax, bz = RSC[i][1] - az, k = K.clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz));
          const di = Math.hypot(x - ax - bx * k, z - az - bz * k);
          if (di < d) { d = di; s = K.lerp(RSC_S[i - 1], RSC_S[i], k); }
        }
        return [d, s];
      };
      const riverDist = (x, z) => riverNear(x, z)[0];
      const grow = (s) => K.smooth(0, 0.7, s);                  // a thin stream on the mountain, a wide river in the valley
      const bedDepth = (s) => K.lerp(0.4, 0.8, grow(s)), bedWidth2 = (s) => K.lerp(0.1, 1.6, grow(s));
      const halfWidth = (s) => Math.sqrt(bedWidth2(s) * 0.8) * 1.12;

      // ---- the land: beach, meadows, a foothill, the mountain with its snow, far ridges; the river cuts its bed
      const MT = [24, -16];
      const rawGround = (x, z) => {
        let h = -1.6 + 2.1 * K.smooth(-2.5, 3.5, x + 0.9 * nz.n2(z * 0.15, 3.0));
        h += 0.45 * nz.fbm(x * 0.12, z * 0.12, 0, 3) * K.smooth(0, 4, x);
        const dm = Math.hypot(x - MT[0], z - MT[1]), mask = Math.exp(-(dm * dm) / (2 * 7.5 * 7.5));
        h += 13 * mask * (0.88 + 0.24 * nz.n2(x * 0.2, z * 0.2)) + 2.4 * mask * (1 - Math.abs(nz.n2(x * 0.35, z * 0.35)) * 2);
        h += 3.5 * Math.exp(-((x - 12) ** 2) / 60 - ((z + 13) ** 2) / 40);
        h += K.smooth(2, 12, x) * (8 * Math.exp(-(((z + 42) / 10) ** 2)) * (0.6 + 0.6 * nz.n2(x * 0.05, 2.0)) + 17 * Math.exp(-(((z + 90) / 18) ** 2)) * (0.6 + 0.6 * nz.n2(x * 0.03, 6.0)));
        return h;
      };
      const riverY = (s) => { const [x, z] = riverAt(s); return Math.max(rawGround(x, z) - 0.45 * bedDepth(s), 0); };
      const ground = (x, z) => { const [d, s] = riverNear(x, z); return rawGround(x, z) - bedDepth(s) * Math.exp(-(d * d) / bedWidth2(s)) * K.smooth(-1.5, 1.5, x); };

      // ---- stations for the brush dabs
      // ---- the meadow spot where Gotita lands: the flower stands on the bank, she lands beside it
      const SF = 0.36, [rx0, rz0] = riverAt(SF), [rx1, rz1] = riverAt(SF + 0.01);
      let tfx = rx1 - rx0, tfz = rz1 - rz0; { const l = Math.hypot(tfx, tfz); tfx /= l; tfz /= l; }
      let nfx = -tfz, nfz = tfx; if (nfz < 0) { nfx = -nfx; nfz = -nfz; }        // the bank toward the sea and the sun
      const F = [rx0 + nfx * 1.9, 0, rz0 + nfz * 1.9]; F[1] = ground(F[0], F[2]);
      const G = [F[0] - tfx * 1.25 + nfx * 0.35, 0, F[2] - tfz * 1.25 + nfz * 0.35]; G[1] = ground(G[0], G[2]);
      const STATIONS = {
        flower: { eye: [F[0] - 0.5, F[1] + 1.4, F[2] + 4.4], aim: [F[0], F[1] + 0.9, F[2]], seen: 3 },
        sea: { eye: [-4.5, 3, 16], aim: [-4.5, 0.5, 0], seen: 6 },
        sky: { eye: [8, 13, 32], aim: [8, 12, -10], seen: 22 },
        mount: { eye: [13, 11, 0], aim: [19.5, 11, -12], seen: 9.5 },
        river: { eye: [6, 5, 15], aim: [7, 1, -2], seen: 8 },
        drop: { eye: [-4.5, 1.0, 7.5], aim: [-4.5, 0.4, 1.5], seen: 4.5 },
        cloud: { eye: [-4.5, 12.5, 11], aim: [-1.5, 12, -1], seen: 10 },
      };
      const REF = {};
      for (const [name, s] of Object.entries(STATIONS)) {
        const d = Math.hypot(s.eye[0] - s.aim[0], s.eye[1] - s.aim[1], s.eye[2] - s.aim[2]);
        const c = new THREE.PerspectiveCamera(2 * Math.atan(Math.tan(25 * Math.PI / 180) * s.seen / d) * 180 / Math.PI, S.W / S.H, 0.1, 900);
        K.look(c, s.eye, s.aim); c.updateMatrixWorld();
        REF[name] = new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
      }
      const GROUND_REFS = [REF.sea, REF.sky, REF.mount, REF.river];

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
      const DABS = {
        sweep: dabField(1, (u, v) => 0.3 * Math.sin(6.283 * (u + 2 * v))),
        upright: dabField(2, (u, v) => 1.45 + 0.35 * Math.sin(6.283 * (2 * u + v))),
        round: dabField(3, (u, v) => 6.283 * (u * 1.3 + v * 0.7) + 2.0 * Math.sin(6.283 * v * 3.0)),   // dabs that turn around forms: drops and clouds
      };
      const dabScale = (size) => new THREE.Vector2(S.W, S.H).multiplyScalar(0.5 / (1024 * size));

      const MID_S = 0, f3 = (x) => x.toFixed(3);
      const GUST_GLSL = `
        const vec2 WIND = vec2(${f3(WIND[0])}, ${f3(WIND[1])});
        float gustAt(vec2 p, float t){ return 0.25 + 0.25 * sin(dot(p, WIND) * 0.35 - t * 1.4); }`;
      const uTime = { value: 0 };

      const paint = (o = {}) => {
        const { a = '#ffffff', b = a, c = b, dabs = 'sweep', size = 1, tilt = 0.5, at = 'river', moving = false, blend = false, wind = null, stem = 0.4, ...std } = o;
        const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: 1, metalness: 0 }, std));
        const u = { uDabs: { value: DABS[dabs] }, uRef: { value: REF[at] }, uRefs: { value: GROUND_REFS }, uA: { value: lin(a) }, uB: { value: lin(b) }, uC: { value: lin(c) }, uTilt: { value: tilt },
          uScale: { value: dabScale(size) }, uOff: { value: new THREE.Vector2(rnd(), rnd()) }, uTime, uStem: { value: stem } };
        m.userData.u = u;
        m.defines = {};
        if (moving) m.defines.DAB_BAKED = '';
        if (blend) m.defines.DAB_BLEND = '';
        if (wind) m.defines[wind === 'head' ? 'WIND_HEAD' : 'WIND_BLADE'] = '';
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, u);
          sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
            uniform mat4 uRef, uRefs[4]; uniform float uTime, uStem; attribute vec3 dabClip; attribute vec4 dabMix; varying vec3 vDab, vDab1, vDab2, vDab3; varying vec4 vDabMix; varying float vGust;
            ${GUST_GLSL}`)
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
              vGust = 0.0;
              #if defined(USE_INSTANCING) && (defined(WIND_BLADE) || defined(WIND_HEAD))
                vec3 root = instanceMatrix[3].xyz;
                vGust = gustAt(root.xz, uTime);
                float lean = 0.1 + 0.1 * sin(uTime * 2.6 - dot(root.xz, WIND) * 1.1 + 0.6 * sin(root.z * 0.7 + root.x * 0.3)) + vGust * 0.3;
                #ifdef WIND_BLADE
                  float tall = mvPosition.y - root.y, bendAt = lean * clamp(position.y, 0.0, 1.2);
                  mvPosition.xz += WIND * sin(bendAt) * tall; mvPosition.y = root.y + tall * cos(bendAt);
                #else
                  mvPosition.xz += WIND * sin(lean) * uStem; mvPosition.y -= (1.0 - cos(lean)) * uStem;
                #endif
              #endif
              mvPosition = modelViewMatrix * mvPosition;
              gl_Position = projectionMatrix * mvPosition;`);
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uDabs; uniform vec2 uScale, uOff; uniform vec3 uA, uB, uC; uniform float uTilt; varying vec3 vDab, vDab1, vDab2, vDab3; varying vec4 vDabMix; varying float vGust;')
            .replace('#include <map_fragment>', `
              #ifdef DAB_BLEND
                vec4 dab = vDabMix.x * texture2D(uDabs, vDab.xy / vDab.z * uScale + uOff) + vDabMix.y * texture2D(uDabs, vDab1.xy / vDab1.z * uScale + uOff + 0.31)
                  + vDabMix.z * texture2D(uDabs, vDab2.xy / vDab2.z * uScale + uOff + 0.57) + vDabMix.w * texture2D(uDabs, vDab3.xy / vDab3.z * uScale + uOff + 0.83);
              #else
                vec4 dab = texture2D(uDabs, vDab.xy / vDab.z * uScale + uOff);
              #endif
              vec3 dabCol = mix(uA, uB, smoothstep(0.1, 0.9, dab.b));
              dabCol = mix(dabCol, uC, step(0.86, fract(dab.b * 5.3 + dab.r * 3.1)));
              diffuseColor.rgb *= dabCol * (1.0 + (dab.a - 0.5) * 0.4) * (1.0 + 0.3 * vGust);`)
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
        m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; (o.parent || scene).add(m); return m;
      };
      const group = (pos, parent = scene, yaw = 0) => { const g = new THREE.Group(); g.position.set(pos[0], pos[1], pos[2]); g.rotation.y = yaw; parent.add(g); return g; };

      // ---- light: a low sun over the sea, blue sky in every shadow, warm bounce
      const sunDir = (el, az) => V(-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
      const lightElev = K.track([[0, 0.3], [DURATION, 0.2, 'linear']]);
      const discElev = K.track([[0, 0.085], [DURATION, 0.036, 'linear']]);
      K.env(S, { top: '#3f72c0', horizon: '#c9a0b4', bottom: '#3a4a2a', intensity: 0.85 });
      const sun = K.sun(S, { color: '#ffc27c', power: 5.6, size: 30, soft: 1.0, mapSize: 4096, far: 160, normalBias: 0.06 });
      const bounce = new THREE.DirectionalLight('#ff9a6a', 0.7); bounce.position.set(-6, -10, -8); scene.add(bounce);
      scene.fog = new THREE.FogExp2('#d9a59e', 0.0068);

      // ---- sky and water share one sky function
      const SKY = `
        uniform vec3 uSun; uniform float uDusk, uTime;
        float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.0; a *= 0.5; } return s; }
        vec3 skyColor(vec3 d){
          float y = clamp(d.y, 0.0, 1.0), s = max(dot(d, uSun), 0.0);
          vec3 c = mix(vec3(1.0, 0.52, 0.20), vec3(0.93, 0.58, 0.42), smoothstep(0.0, 0.07, y));
          c = mix(c, vec3(0.17, 0.28, 0.44), smoothstep(0.04, 0.16, y));
          c = mix(c, vec3(0.035, 0.09, 0.25), smoothstep(0.13, 0.42, y));
          c *= 1.0 - 0.22 * uDusk;
          vec3 off = d - uSun;
          c += vec3(1.0, 0.46, 0.14) * exp(-dot(off.xz, off.xz) * 3.5 - off.y * off.y * 60.0) * 0.8 + vec3(1.0, 0.8, 0.45) * pow(s, 150.0);
          vec2 q = d.xz / (y + 0.1) * vec2(0.5, 1.7) + vec2(uTime * 0.035, 0.0);
          float body = fbm(q), toSun = fbm(q + normalize(uSun.xz) * vec2(0.14, 0.45));
          float cover = smoothstep(0.47, 0.62, body) * smoothstep(0.015, 0.05, y) * mix(0.12, 1.0, smoothstep(0.2, 0.09, y));
          vec3 cloud = mix(vec3(0.30, 0.24, 0.42), vec3(1.25, 0.60, 0.36), clamp(0.45 + (body - toSun) * 7.0, 0.0, 1.0)) + vec3(0.7, 0.35, 0.1) * pow(s, 5.0);
          c = mix(c, cloud, cover * 0.92);
          return c + vec3(9.0, 6.4, 3.0) * smoothstep(0.99962, 0.99975, s);
        }`;
      const skyU = { uSun: { value: V(0, 0, -1) }, uDusk: { value: 0 }, uTime, uRef: { value: REF.sky }, uDabs: { value: DABS.sweep }, uScale: { value: dabScale(1) } };
      add(new THREE.SphereGeometry(500, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
        vertexShader: 'uniform mat4 uRef; varying vec3 vDab, vWorld; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; vec4 c = uRef * w; vDab = c.xyw; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: `uniform sampler2D uDabs; uniform vec2 uScale; varying vec3 vDab, vWorld; ${SKY}
          void main(){
            vec4 dab = texture2D(uDabs, vDab.xy / vDab.z * uScale / 2.1);
            vec3 c = skyColor(normalize(vWorld - cameraPosition));
            c *= 1.0 + (dab.b - 0.5) * 0.34 + (dab.a - 0.5) * 0.2; c += (dab.r - 0.5) * vec3(0.12, 0.0, -0.1) * (0.2 + c.g);
            gl_FragColor = vec4(c, 1.0);
          }` }), [0, 0, 0], { cast: false, receive: false }).frustumCulled = false;

      // water: the sea moves in waves; the river is a ribbon down its bed. Both reflect the sunset.
      const waterMat = (ref, o) => new THREE.ShaderMaterial({
        uniforms: Object.assign({}, skyU, { uRef: { value: ref }, uDeep: { value: lin(o.deep) }, uFlow: { value: o.flow || 0 }, uWave: { value: o.wave ? 1 : 0 }, uShade: { value: 1 } }),
        vertexShader: `uniform mat4 uRef; uniform float uTime, uWave; attribute float flow; varying vec3 vDab, vWorld, vN; varying float vFlow; ${WAVE_GLSL}
          void main(){
            vec4 w = modelMatrix * vec4(position, 1.0); vDab = (uRef * w).xyw; vFlow = flow;
            float e = 0.06, h = wave(w.xz, uTime) * uWave;
            vN = normalize(vec3(-(wave(w.xz + vec2(e, 0.0), uTime) * uWave - h) / e, 1.0, -(wave(w.xz + vec2(0.0, e), uTime) * uWave - h) / e));
            w.y += h; vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: `uniform sampler2D uDabs; uniform vec2 uScale; uniform vec3 uDeep; uniform float uFlow, uShade; varying vec3 vDab, vWorld, vN; varying float vFlow; ${SKY}
          void main(){
            vec2 uv = vDab.xy / vDab.z * uScale / 1.2 + vec2(uTime * 0.008, 0.0) + vec2(0.0, uFlow * uTime * 0.035);
            vec4 dab = texture2D(uDabs, uv);
            vec3 v = normalize(vWorld - cameraPosition);
            vec3 n = normalize(vN + vec3((dab.r - 0.5) * 0.14, 0.0, (dab.g - 0.5) * 0.26));
            vec3 r = reflect(v, n); r.y = abs(r.y);
            float fr = 0.05 + 0.95 * pow(1.0 - max(dot(-v, n), 0.0), 4.0);
            vec3 c = mix(uDeep * (0.8 + 0.45 * dab.b), skyColor(r) * vec3(0.8, 0.86, 0.92), clamp(fr * 1.5 + 0.2, 0.0, 1.0));
            c *= (1.0 + (dab.a - 0.5) * 0.18) * uShade;
            float fd = exp(-pow(0.0068 * length(vWorld - cameraPosition), 2.0));
            gl_FragColor = vec4(mix(vec3(0.85, 0.65, 0.62), c, 0.35 + 0.65 * fd), 1.0);
          }`,
      });
      {
        const g = new THREE.PlaneGeometry(900, 900, 220, 220), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {   // dense near the story, sparse far away
          const u = p.getX(i) / 450, v = p.getY(i) / 450;
          p.setXY(i, -8 + Math.sign(u) * 450 * Math.pow(Math.abs(u), 2.2), 4 + Math.sign(v) * 450 * Math.pow(Math.abs(v), 2.2));
        }
        g.setAttribute('flow', new THREE.BufferAttribute(new Float32Array(p.count), 1));
        add(g, waterMat(REF.sea, { deep: '#123a52', wave: true }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false, receive: false }).frustumCulled = false;
      }
      // the river ribbon, from the spring to where it meets the sea
      let S_END = 1, riverMat = null;
      for (let s = 0; s <= 1; s += 0.002) if (riverY(s) <= 0.02) { S_END = s + 0.01; break; }
      {
        const N = 260, X = 5, pos = new Float32Array((N + 1) * X * 3), flow = new Float32Array((N + 1) * X), idx = [];
        for (let i = 0; i <= N; i++) {   // five vertices across, each tucked into the bed, so the water lies in its channel even across a slope
          const s = S_END * i / N, [x, z] = riverAt(s), [x2, z2] = riverAt(s + 0.002), dx = x2 - x, dz = z2 - z, l = Math.hypot(dx, dz) || 1, hw = halfWidth(s);
          for (let j = 0; j < X; j++) {
            const k = (j / (X - 1) * 2 - 1) * hw, vx = x - dz / l * k, vz = z + dx / l * k;
            pos.set([vx, Math.max(rawGround(vx, vz) - 0.45 * bedDepth(s), 0.0) + 0.01, vz], (i * X + j) * 3); flow[i * X + j] = s * 6;
            if (i < N && j < X - 1) { const a = i * X + j; idx.push(a, a + X, a + 1, a + 1, a + X, a + X + 1); }
          }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('flow', new THREE.BufferAttribute(flow, 1)); g.setIndex(idx);
        const m = waterMat(REF.river, { deep: '#1d4a58', flow: 1 }); m.side = THREE.DoubleSide; riverMat = m;
        add(g, m, [0, 0, 0], { cast: false, receive: false }).frustumCulled = false;
      }

      // ---- the land mesh
      const LANDC = { meadow: lin('#5f8a36'), lush: lin('#2f6b3c'), sunny: lin('#a3a83a'), sand: lin('#e6c79c'), wet: lin('#9a7a5e'), rock: lin('#7a6a78'), dark: lin('#4c4258'), snow: lin('#f4e8f0'), reed: lin('#3c5a2e'), ridge: lin('#3f6658'), blue: lin('#4c5f90'), violet: lin('#6c68a4'), earth: lin('#a5532f') };
      const landColor = (x, z, h, out) => {
        const n = nz.fbm(x * 0.2, z * 0.2, 5, 3), dr = riverDist(x, z), dm = Math.hypot(x - MT[0], z - MT[1]);
        out.copy(LANDC.meadow).lerp(LANDC.lush, K.smooth(-0.1, 0.35, n)).lerp(LANDC.sunny, K.smooth(0.1, 0.4, -n));
        out.lerp(LANDC.rock, K.smooth(3.5, 7.5, h) * K.smooth(16, 9, dm)).lerp(LANDC.dark, 0.4 * K.smooth(0.1, 0.4, nz.n2(x * 0.5, z * 0.5)) * K.smooth(5, 8, h) * K.smooth(16, 9, dm));
        out.lerp(LANDC.snow, K.smooth(10.6, 11.6, h + 1.2 * nz.n2(x * 0.4, z * 0.4)));
        out.lerp(LANDC.reed, K.smooth(2.2, 1.0, dr) * K.smooth(9, 6, h));
        out.lerp(LANDC.ridge, K.smooth(-30, -38, z)).lerp(LANDC.blue, K.smooth(-55, -70, z)).lerp(LANDC.violet, K.smooth(-100, -120, z));
        out.lerp(LANDC.sand, K.smooth(0.55, 0.2, h) * K.smooth(-0.6, -0.15, h));
        return out.lerp(LANDC.wet, K.smooth(-0.15, -0.5, h));
      };
      {
        const NX = 380, NZ = 300, g = new THREE.PlaneGeometry(1, 1, NX, NZ), p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), mix = new Float32Array(p.count * 4), c = new THREE.Color();
        for (let i = 0; i < p.count; i++) {
          const u = uv.getX(i) * 2 - 1, au = Math.abs(u), v = uv.getY(i);
          const x = 10 + Math.sign(u) * (au < 0.6 ? 25 * au / 0.6 : 25 + 200 * Math.pow((au - 0.6) / 0.4, 2.0)), z = v < 0.55 ? 14 - 40 * v / 0.55 : -26 - 180 * Math.pow((v - 0.55) / 0.45, 1.6);
          const h = ground(x, z);
          p.setXYZ(i, x, h, z); landColor(x, z, h, c); col.set([c.r, c.g, c.b], i * 3);
          const far = K.smooth(-24, -34, z), mt = K.smooth(15, 9, Math.hypot(x - MT[0], z - MT[1])) * (1 - far), sea = K.smooth(2.5, -0.5, x) * (1 - far) * (1 - mt);
          mix.set([sea, far, mt, Math.max(0, 1 - sea - far - mt)], i * 4);
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('dabMix', new THREE.BufferAttribute(mix, 4)); g.computeVertexNormals();
        add(g, paint({ a: '#aeb9d6', b: '#fff2c4', vertexColors: true, size: 1.15, tilt: 0.22, blend: true }), [0, 0, 0], { cast: true }).frustumCulled = false;
      }

      // ---- trees, grass, rocks along the river and on the foothill
      const leaf = paint({ a: '#1d4a3c', b: '#5d8f2e', c: '#c9862e', dabs: 'upright', size: 0.6, tilt: 0.7, flatShading: true, at: 'river' });
      const bark = paint({ a: '#4a2f2a', b: '#7a4a32', dabs: 'upright', size: 0.5, at: 'river' });
      const blob = new THREE.IcosahedronGeometry(1, 1);
      {
        const r = K.rng(11);
        for (let n = 0; n < 34;) {
          const s = r.range(0.1, 0.92), [x, z] = riverAt(s), side = r.sign(), off = r.range(3.0, 5.5) * (r() < 0.3 ? 2.4 : 1), [x2, z2] = riverAt(s + 0.01), dx = x2 - x, dz = z2 - z, l = Math.hypot(dx, dz);
          const tx = x - dz / l * off * side, tz = z + dx / l * off * side, h = ground(tx, tz);
          if (h < 0.4 || h > 7 || riverDist(tx, tz) < 2 || (side > 0 && off < 9) || Math.hypot(tx - F[0], tz - F[2] - 6) < 7.5) continue;   // keep the camera's bank and the view of the flower clear
          const sc = r.range(0.9, 1.5), g = group([tx, h, tz]);
          add(new THREE.CylinderGeometry(0.05 * sc, 0.09 * sc, 1.0 * sc, 5), bark, [0, 0.4 * sc, 0], { parent: g });
          if (r() < 0.4) add(blob, leaf, [0, 2.0 * sc, 0], { parent: g, scale: [0.46 * sc, 1.75 * sc, 0.46 * sc], rot: [0, tx, 0] });
          else for (const [ox, oy, oz, rr] of [[0, 1.35, 0, 0.8], [-0.55, 1.0, 0.2, 0.55], [0.5, 1.05, -0.15, 0.6], [0.1, 1.8, 0.1, 0.5]]) add(blob, leaf, [ox * sc, oy * sc, oz * sc], { parent: g, scale: [rr * sc, rr * sc * 0.85, rr * sc], rot: [ox, oy * 3, oz] });
          n++;
        }
        const blade = new THREE.ConeGeometry(0.035, 1, 3, 3); blade.translate(0, 0.5, 0);
        const pts = [];
        while (pts.length < 4200) {
          const x = r.range(-1, 22), z = r.range(-13, 9), d = riverDist(x, z), h = ground(x, z);
          if (d < 1.15 || h < 0.35 || h > 8 || Math.hypot(x - F[0], z - F[2]) < 0.8 || Math.hypot(x - G[0], z - G[2]) < 0.6 || r() > 0.2 + 0.8 * K.smooth(4, 1.3, d)) continue;
          pts.push([x, z, h]);
        }
        const grass = new THREE.InstancedMesh(blade, paint({ a: '#1f4a2c', b: '#7f9a34', c: '#d9a83a', dabs: 'upright', size: 0.5, tilt: 0.6, at: 'river', wind: 'blade' }), pts.length);
        const flowers = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), paint({ a: '#e8b81c', b: '#fff07a', size: 0.4, tilt: 0.6, at: 'river', wind: 'head', stem: 0.35, emissive: '#a07008', emissiveIntensity: 0.25 }), Math.floor(pts.length / 18));
        pts.forEach(([x, z, h], i) => {
          K.place(grass, i, [x, h - 0.02, z], [r.range(-0.25, 0.25), r() * 6, r.range(-0.3, 0.3)], [1.5, r.range(0.25, 0.7), 1.5]);
          if (i < flowers.count) K.place(flowers, i, [x + r.range(-0.2, 0.2), h + r.range(0.3, 0.5), z + r.range(-0.2, 0.2)], [r(), r(), r()], [0.085, 0.06, 0.085]);
        });
        for (const m of [grass, flowers]) { m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
        const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), paint({ a: '#5a4e62', b: '#a898a6', dabs: 'upright', size: 0.6, tilt: 0.7, flatShading: true, at: 'mount' }), 46);
        for (let i = 0; i < rocks.count; i++) {
          let x, z, h; do { x = r.range(14, 26); z = r.range(-16, -4); h = ground(x, z); } while (h < 3 || h > 10.5 || riverDist(x, z) < 3);
          const s = r.range(0.25, 0.7); K.place(rocks, i, [x, h + s * 0.25, z], [r(), r(), r()], [s * r.range(1, 1.6), s * 0.7, s]);
        }
        rocks.castShadow = rocks.receiveShadow = true; scene.add(rocks);
      }

      // ---- GOTITA: a big glassy drop with two eyes. One rest pose, baked, then moved, squashed and made misty.
      const GS = 1.3;
      const S0 = [-4.5, 0, 1.5], E = [-2.6, 0, 4.4];
      const drop = group([S0[0], 0, S0[2]]);
      const body = new THREE.Group(); body.scale.setScalar(GS); drop.add(body);
      const dropGeo = new THREE.LatheGeometry([[0, 0], [0.22, 0.015], [0.34, 0.1], [0.385, 0.25], [0.36, 0.42], [0.27, 0.6], [0.15, 0.77], [0.05, 0.9], [0, 0.95]].map((q) => new THREE.Vector2(q[0], q[1])), 28);
      const water = paint({ a: '#2f86c8', b: '#a6e0ff', c: '#e8f8ff', dabs: 'round', size: 0.45, tilt: 0.45, at: 'drop', moving: true, roughness: 0.18, metalness: 0.0, emissive: '#2a7ac0', emissiveIntensity: 0.35, transparent: true });
      add(dropGeo, water, [0, 0, 0], { parent: body });
      const eyeMat = paint({ a: '#1a1630', b: '#2a2244', size: 0.3, at: 'drop', moving: true, roughness: 0.3, transparent: true });
      const glintMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(1.6), transparent: true });
      const cheekMat = paint({ a: '#ff8aa0', b: '#ffb0c0', size: 0.3, at: 'drop', moving: true, emissive: '#ff6080', emissiveIntensity: 0.3, transparent: true });
      for (const sx of [-1, 1]) {
        add(new THREE.SphereGeometry(0.068, 14, 10), eyeMat, [sx * 0.115, 0.37, 0.335], { parent: body, scale: [1, 1.3, 0.55], cast: false });
        add(new THREE.SphereGeometry(0.024, 8, 6), glintMat, [sx * 0.115 + 0.022, 0.405, 0.372], { parent: body, cast: false });
        add(new THREE.SphereGeometry(0.05, 10, 6), cheekMat, [sx * 0.21, 0.27, 0.3], { parent: body, scale: [1.2, 0.7, 0.5], rot: [0, sx * 0.6, 0], cast: false });
      }
      add(new THREE.SphereGeometry(0.06, 10, 8), glintMat, [-0.17, 0.62, 0.2], { parent: body, scale: [0.7, 1.6, 0.5], rot: [0, 0, 0.5], cast: false });   // the shine on the glass
      bake(drop, 'drop');
      const dropMats = [water, eyeMat, cheekMat];
      const WATER_A = lin('#2f86c8'), WATER_B = lin('#a6e0ff'), MIST_A = lin('#cfd8f0'), MIST_B = lin('#ffffff');

      // ---- the cloud: soft blobs that grow out of the gathered vapour; it darkens before the rain
      const C0 = [-1.6, 12.2, -1.2], C1 = [F[0] + 1.2, F[1] + 6.6, F[2] - 2.6];
      const cloud = group(C0);
      const cloudMat = paint({ a: '#b79ac0', b: '#fff1e0', c: '#ffc8a0', dabs: 'sweep', size: 0.55, tilt: 0.8, at: 'cloud', moving: true, emissive: '#ff9a6a', emissiveIntensity: 0.22 });
      const CLOUD_LIGHT = { a: lin('#b79ac0'), b: lin('#fff1e0'), c: lin('#ffc8a0'), e: 0.22 }, CLOUD_DARK = { a: lin('#3e3a58'), b: lin('#7d7898'), c: lin('#9a97b4'), e: 0.02 };
      const blobs = [];
      {
        const r = K.rng(31), soft = new THREE.IcosahedronGeometry(1, 3);
        const layout = [];
        for (let i = 0; i < 26; i++) { const x = r.range(-3.6, 3.6), z = r.range(-1.2, 1.2), top = 1.9 * Math.sqrt(Math.max(0, 1 - (x / 3.9) ** 2)); layout.push([x, r.range(-0.2, top), z, r.range(0.55, 0.95) * (1.1 - 0.25 * Math.abs(x) / 3.6)]); }
        for (let i = 0; i < 8; i++) layout.push([-3.0 + i * 0.86 + r.range(-0.15, 0.15), r.range(-0.45, -0.25), r.range(-0.6, 1.2), r.range(0.7, 0.85)]);   // a flat belly
        layout.forEach(([x, y, z, s], i) => {
          const m = add(soft, cloudMat, [x, y, z], { parent: cloud, scale: [s * 1.2, s * 0.9, s], cast: true });
          blobs.push({ m, s: [s * 1.2, s * 0.9, s], born: GATHER[0] + 0.3 + K.hash(i, 40) * 2.6 });
        });
      }
      bake(cloud, 'cloud');
      const cloudAt = (t) => { const u = K.seg(t, DRIFT[0], DRIFT[1], K.ease.inOut); return [K.lerp(C0[0], C1[0], u), K.lerp(C0[1], C1[1], u) + 0.12 * Math.sin(t * 0.8), K.lerp(C0[2], C1[2], u)]; };
      const SEAT = [-0.4, -1.15, 1.75];   // where Gotita sits in the cloud: at its front lower edge, in sight

      // ---- vapour: wisps rising off the warm sea, and soft puffs that rise and gather into the cloud
      const puffTex = K.canvasTex(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(255,255,255,0.5)'); g.addColorStop(0.7, 'rgba(255,255,255,0.15)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); });
      const puffs = Array.from({ length: 44 }, (_, i) => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#fff1e6', transparent: true, depthWrite: false })); scene.add(s);
        const bl = blobs[i % blobs.length];
        return { s, born: WARM + 0.2 + 5.2 * K.hash(i, 1), base: V(S0[0] + K.lerp(-6, 5, K.hash(i, 2)), 0.1, S0[2] + K.lerp(-9, -1, K.hash(i, 3))), speed: 1.1 + 0.7 * K.hash(i, 4), size: 0.35 + 0.35 * K.hash(i, 5), target: bl.m.position.clone(), phase: K.hash(i, 6) * 6 };
      });
      const plume = (o) => {
        const N = o.n || 26, g = new THREE.PlaneGeometry(1, 1, 1, N - 1), fade = new Float32Array(N * 8), p = g.attributes.position;
        for (let i = 0; i < N * 2; i++) fade.set([1, 1, 1, Math.pow(1 - Math.floor(i / 2) / (N - 1), 1.2)], i * 4);
        g.setAttribute('color', new THREE.BufferAttribute(fade, 4));
        const mat = new THREE.MeshBasicMaterial({ color: o.color, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
        add(g, mat, [0, 0, 0], { cast: false, receive: false }).frustumCulled = false;
        return (t, base, lean, show) => {
          mat.opacity = o.alpha * show;
          for (let i = 0; i < N; i++) {
            const k = i / (N - 1), along = o.h * (lean * Math.pow(k, 1.5) + 0.07 * k * Math.sin(7 * k - 2.4 * t + o.seed)), y = o.h * Math.pow(k, 0.75);
            const w = o.w * (0.15 + Math.pow(k, 0.8)) * (1 + 0.28 * Math.sin(15 * k - 5 * t + o.seed)), a = Math.atan2(0.75 * Math.pow(k + 0.02, -0.25), 1.5 * lean * Math.sqrt(k));
            for (const side of [-1, 1]) p.setXYZ(i * 2 + (side + 1) / 2, base.x + (along - side * w * Math.sin(a)) * WIND[0], base.y + y + side * w * Math.cos(a), base.z + (along - side * w * Math.sin(a)) * WIND[1]);
          }
          p.needsUpdate = true;
        };
      };
      const wisps = [[-7.2, -1.5], [-2.2, -2.5], [-5.6, -4.5], [-0.8, 0.2], [-8.8, -5.5], [-3.6, -7]].map(([x, z], i) => ({ draw: plume({ color: '#fff0e4', alpha: 0.42, h: 3.2 + K.hash(i) * 1.6, w: 0.35, n: 22, seed: i * 1.7 }), base: V(x, 0.05, z), i }));
      const trail = plume({ color: '#f4fbff', alpha: 0.5, h: 1.6, w: 0.16, n: 18, seed: 9 });

      // ---- rain: streaks that fall from the cloud's belly, and soft grey curtains under it
      const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.6, 0.04), new THREE.MeshBasicMaterial({ color: '#c8d6f4', transparent: true, opacity: 0.5 }), 520);
      rain.frustumCulled = false; scene.add(rain);
      const rainSeed = Array.from({ length: rain.count }, (_, i) => [K.lerp(-3.6, 3.6, K.hash(i, 11)), K.lerp(-1.6, 1.8, K.hash(i, 12)), K.hash(i, 13), K.hash(i, 14)]);
      const curtTex = K.canvasTex(128, 256, (ctx) => { const id = ctx.createImageData(128, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const a = Math.sin(Math.PI * x / 127) ** 2 * (1 - y / 255) ** 1.5; id.data.set([255, 255, 255, 255 * a], (y * 128 + x) * 4); } ctx.putImageData(id, 0, 0); });
      const curtains = [-2.2, 0.2, 2.4].map((x, i) => { const m = add(new THREE.PlaneGeometry(2.8, 7), new THREE.MeshBasicMaterial({ map: curtTex, color: '#9a9cc0', transparent: true, depthWrite: false, side: THREE.DoubleSide }), [0, 0, 0], { cast: false, receive: false }); return { m, x, i }; });

      // ---- landing beside the flower. A splash when she lands.
      const L = G;
      const splashRing = add(new THREE.TorusGeometry(0.5, 0.05, 6, 28), new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true }), [L[0], L[1] + 0.05, L[2]], { rot: [Math.PI / 2, 0, 0], cast: false, receive: false });
      const splashDrops = Array.from({ length: 8 }, (_, i) => add(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true }), [0, 0, 0], { cast: false, receive: false }));

      // ---- THE FLOWER: a stem of six joints that droops or stands, two leaves, a head of ten petals that close or open.
      // Wilted it is dull brown and hangs its head; after it drinks it stands up, opens and glows orange.
      const flower = group(F);
      const fStem = paint({ a: '#5a5a32', b: '#7a7440', dabs: 'upright', size: 0.35, tilt: 0.5, at: 'flower', moving: true });
      const fPetal = paint({ a: '#7a5a48', b: '#a8875e', c: '#c9a070', dabs: 'round', size: 0.3, tilt: 0.5, at: 'flower', moving: true, emissive: '#ff7a10', emissiveIntensity: 0, side: THREE.DoubleSide });
      const fHeart = paint({ a: '#4a3020', b: '#6a4a2a', dabs: 'round', size: 0.3, tilt: 0.6, at: 'flower', moving: true, emissive: '#c8501a', emissiveIntensity: 0 });
      const joints = []; let parent = flower;
      for (let i = 0; i < 6; i++) {
        const j = group([0, i ? 0.27 : 0, 0], parent); joints.push(j);
        add(new THREE.CylinderGeometry(0.04, 0.05, 0.28, 7), fStem, [0, 0.135, 0], { parent: j });
        parent = j;
      }
      const leaves = [-1, 1].map((sx) => { const piv = group([0, 0.12, 0], joints[1]); add(new THREE.SphereGeometry(1, 10, 6), fStem, [sx * 0.2, 0, 0], { parent: piv, scale: [0.24, 0.035, 0.1] }); return { piv, sx }; });
      const head = group([0, 0.3, 0], joints[5]);
      add(new THREE.SphereGeometry(1, 16, 8), fHeart, [0, 0.03, 0], { parent: head, scale: [0.15, 0.08, 0.15] });
      const petals = Array.from({ length: 10 }, (_, i) => {
        const around = group([0, 0, 0], head, i / 10 * Math.PI * 2), tilt = group([0, 0.02, 0], around);
        add(new THREE.SphereGeometry(1, 12, 6), fPetal, [0, 0, 0.27], { parent: tilt, scale: [0.095, 0.025, 0.2] });
        return tilt;
      });
      bake(flower, 'flower');
      const WILT_BEND = [0.15, 0.32, 0.48, 0.58, 0.62, 0.62], BLOOM_BEND = [0, 0.02, 0.08, 0.16, 0.3, 0.42];   // radians per joint, toward the camera
      const FL = { wilt: [lin('#7a5a48'), lin('#a8875e'), lin('#5a5a32'), lin('#7a7440'), lin('#4a3020'), lin('#6a4a2a')], bloom: [lin('#ff5a00'), lin('#ffb012'), lin('#2f6b2a'), lin('#6fa83a'), lin('#8a3a12'), lin('#d0641a')] };
      const sparks = Array.from({ length: 12 }, (_, i) => add(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0a0').multiplyScalar(2.5), transparent: true }), [0, 0, 0], { cast: false, receive: false }));
      const flowerYaw = Math.atan2(nfx, nfz);   // the flower leans toward the camera's bank
      flower.rotation.y = flowerYaw; flower.scale.setScalar(1.25);
      // a warm patch of evening light on the flower's bank (the eye goes there), brighter once the rain has passed
      const flowerLight = new THREE.PointLight('#ffb060', 0, 7, 2); flowerLight.position.set(F[0] + nfx * 1.6 - tfx * 0.5, F[1] + 2.0, F[2] + nfz * 1.6 - tfz * 0.5); scene.add(flowerLight);
      const bloomAt = (t) => K.clamp(K.spring(t - REVIVE, 0.75, 0.5), 0, 1.15);

      // ---- FRIENDS: four smaller drops, made from Gotita herself (same paint, same mist), that pop out of the cloud
      const FR = [[-1.25, 0.25, 0.1, 0.62], [1.2, 0.35, -0.1, 0.55], [0.6, -0.5, 0.5, 0.5], [-0.75, 0.75, -0.35, 0.58]];
      const FR_LAND = [[3.5, -4], [-3.6, -3], [4.8, 0.6], [-1.2, -6]].map(([dx, dz]) => [F[0] + dx, ground(F[0] + dx, F[2] + dz), F[2] + dz]);
      const FR_HOME = [[-1.05, -0.7], [1.0, -0.95]];
      const friends = FR.map(([x, y, z, sc], i) => { const f = drop.clone(); scene.add(f); return { f, body: f.children[0], off: [x, y, z], sc, land: FR_LAND[i], fall: DROP - 0.35 + 0.3 * i, landAt: LAND - 0.3 + 0.35 * i }; });
      friendLand = friends.map((f) => f.landAt);

      // ---- gulls over the sea at the start
      // ---- gulls over the sea at the start
      const wing = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.2, 0, 0, -0.2, 0.5, 0.16, 0.22, 0, 0, -0.2, 0.5, 0.16, -0.12, 0.5, 0.16, 0.22, 0.5, 0.16, 0.22, 0.5, 0.16, -0.12, 1.08, 0.02, -0.26], 3));
      const birdMat = new THREE.MeshBasicMaterial({ color: '#33203a', side: THREE.DoubleSide, fog: false });
      const birds = Array.from({ length: 4 }, (_, i) => {
        const g = new THREE.Group(), Lw = new THREE.Mesh(wing, birdMat), Rw = new THREE.Mesh(wing, birdMat), b = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), birdMat);
        Rw.scale.x = -1; b.scale.set(0.8, 0.8, 2.2); g.add(Lw, Rw, b); g.scale.setScalar(0.5 + 0.15 * K.hash(i, 3)); scene.add(g);
        return { g, L: Lw, R: Rw, off: V(-i * 1.1, K.hash(i, 1) * 0.8 - i * 0.15, -i * 0.9), phase: K.hash(i, 2) * 6 };
      });
      const flight = (t) => V(-12 + 1.6 * t, 4.2 + 0.25 * Math.sin(t * 0.7), -9 + 0.4 * t);
      const MT_DIR = (() => { const dx = 24 - S0[0], dz = -16 - S0[2], l = Math.hypot(dx, dz); return [dx / l, dz / l]; })();

      // ---- where Gotita is, and how she looks, at time t
      const R0 = (() => { const [x, z] = riverAt(SF); return [x, riverY(SF), z]; })();
      const riderS = (t) => SF + (1 - SF) * K.seg(t, RIDE[0], RIDE[1], K.ease.inOut);
      const seatAt = (t) => { const c = cloudAt(t); return [c[0] + SEAT[0], c[1] + SEAT[1] + 0.06 * Math.sin(t * 2.1), c[2] + SEAT[2]]; };
      const hop = (t, t0, h = 0.45, d = 0.5) => { const u = (t - t0) / d; return u > 0 && u < 1 ? h * Math.sin(Math.PI * u) : 0; };
      const R1 = [-2.4, 10.4, -0.2];
      const gotita = (t) => {
        let p, mist = 0, squash = 1;
        if (t < LIFT) {
          p = [S0[0], wave(S0[0], S0[2], t) - 0.14, S0[2]];
          mist = 0.5 * K.seg(t, WARM, LIFT, K.ease.inOut);
          squash = 1 + 0.06 * Math.sin(K.clamp((t - DREAM[1]) / 1.2) * Math.PI);   // a dreamy sigh
        } else if (t < UP) {
          const u = K.seg(t, LIFT, UP, K.ease.inOut);
          p = [K.lerp(S0[0], R1[0], u) + 0.35 * Math.sin((t - LIFT) * 1.4) * Math.sin(u * Math.PI), K.lerp(wave(S0[0], S0[2], LIFT) - 0.14, R1[1], u), K.lerp(S0[2], R1[2], u)];
          mist = 0.5 + 0.35 * K.smooth(0, 0.3, u);
        } else if (t < DROP) {
          const u = K.seg(t, UP, GATHER[0] + 2.0, K.ease.inOut), s = seatAt(t);
          p = [K.lerp(R1[0], s[0], u), K.lerp(R1[1], s[1], u) + hop(t, HOP1, 0.5), K.lerp(R1[2], s[2], u)];
          mist = 0.85 * (1 - K.seg(t, DARKEN[0] + 0.6, DARKEN[1], K.ease.inOut));
        } else if (t < LAND) {
          const u = K.seg(t, DROP, LAND, (q) => q * q), s = seatAt(DROP);
          p = [K.lerp(s[0], L[0], u) + 0.25 * Math.sin(u * 7), K.lerp(s[1], L[1] - 0.03, u), K.lerp(s[2], L[2], u)];
          squash = 1 + 0.12 * K.smooth(0.2, 0.8, u);   // stretched by the fall
        } else if (t < JUMP[0]) {
          p = [L[0], L[1] - 0.03 + hop(t, HOP2, 0.55), L[2]];
          squash = 1 - 0.25 * Math.exp(-(t - LAND) * 6) * Math.cos((t - LAND) * 22) - 0.12 * Math.exp(-(((t - HOP2 - 0.55) * 9) ** 2));   // lands with a squash; squashes again after the hop
        } else if (t < JUMP[1]) {
          const u = K.seg(t, JUMP[0], JUMP[1], K.ease.inOut);
          p = [K.lerp(L[0], R0[0], u), K.lerp(L[1] - 0.03, R0[1] - 0.16, u) + 0.8 * Math.sin(Math.PI * u), K.lerp(L[2], R0[2], u)];
        } else {
          const s = riderS(t), [x, z] = riverAt(s);
          p = [x, Math.max(riverY(s), wave(x, z, t) * K.smooth(0.85, 1.0, s)) - 0.16 + 0.04 * Math.sin(t * 3.1), z];
          squash = 1 - 0.2 * Math.exp(-(t - JUMP[1]) * 7) * Math.cos((t - JUMP[1]) * 20);
        }
        return { p, mist, squash };
      };
      const friendAt = (f, t) => {   // null when out of the story
        if (t > 35.0) { const [dx, dz] = FR_HOME[friends.indexOf(f)] || [0, 0]; if (!FR_HOME[friends.indexOf(f)]) return null; const x = E[0] + dx, z = E[2] + dz; return [x, wave(x, z, t + friends.indexOf(f)) - 0.1, z]; }
        if (t < FRIENDS[friends.indexOf(f)] || t > f.landAt + 0.08) return null;
        const s = add3(seatAt(Math.min(t, f.fall)), f.off); s[1] += 0.08 * Math.sin(t * 2.6 + friends.indexOf(f) * 1.7) + hop(t, HOP1 + 0.12 * friends.indexOf(f), 0.35);
        if (t < f.fall) return s;
        const u = K.seg(t, f.fall, f.landAt, (q) => q * q);
        return [K.lerp(s[0], f.land[0], u), K.lerp(s[1], f.land[1], u), K.lerp(s[2], f.land[2], u)];
      };

      // ---- camera: one continuous shot that follows Gotita around the whole story
      const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
      const gAt = (t) => gotita(t).p;
      const P = (keys) => K.path(keys);
      const MB = [S0[0] - MT_DIR[0] * 4.6, 1.15, S0[2] - MT_DIR[1] * 4.6], MA = [S0[0] + MT_DIR[0] * 14, 2.7, S0[2] + MT_DIR[1] * 14];   // behind her, looking at the mountain she dreams of
      const rig0 = { pos: P([[0, [-4.65, 0.72, 6.9]], [1.6, [-4.9, 0.78, 6.6]], [4.6, MB], [6.2, add3(MB, [-0.2, 0.1, 0.3])]]), aim: P([[0, [-4.45, 1.45, -4]], [1.6, [-4.3, 1.5, -4]], [3.1, [S0[0] + MT_DIR[0] * 4, 1.4, S0[2] + MT_DIR[1] * 4 - 1.5]], [4.6, MA], [6.2, MA]]) };   // she stays in frame while the camera comes round
      const rise = { pos: P([[6.5, [0.4, 1.3, 4.6]], [9.5, [0.5, 1.6, 5.2]], [12.6, [0.5, 1.3, 5.8]]]), aim: P([[6.5, [0, -0.3, -3]], [9.5, [0, -0.9, -3]], [12.6, [0.1, -0.5, -3]]]) };
      const inCloud = { pos: P([[13.0, [-1.5, -0.2, 9.6]], [15.8, [-1.0, -0.6, 6.4]], [17.4, [-1.4, -0.8, 7.2]], [19.4, [-2.8, -2.6, 11.6]]]), aim: P([[13.0, [0.3, -0.7, -1]], [15.8, [-0.3, -1.0, 1.5]], [17.4, [0, -1.0, 1.2]], [19.4, [0.6, -2.2, 0]]]) };
      const FP = (x, y, z) => [F[0] + x, F[1] + y, F[2] + z];
      const MID = [(F[0] + G[0]) / 2, F[1] + 0.65, (F[2] + G[2]) / 2];
      const FN = (a, y, b) => [MID[0] + tfx * a + nfx * b, F[1] + y, MID[2] + tfz * a + nfz * b];   // offsets across the bank: along the river (a) and toward the camera's bank (b)
      const rainRig = { pos: P([[19.5, FP(-1.6, 3.2, 9.8)], [22.3, FP(-1.3, 2.2, 8.2)], [24.6, FN(0, 1.6, 6.6)]]), aim: P([[19.5, FP(0.6, 4.6, -1.5)], [22.3, FP(0.4, 3.0, -1.0)], [24.6, add3(MID, [0, 0.15, 0])]]) };
      const flowerRig = { pos: P([[24.6, FN(0, 1.6, 6.6)], [28.5, FN(0, 1.4, 6.2)], [32.4, FN(0.1, 1.35, 5.8)]]), aim: P([[24.6, add3(MID, [0, 0.3, 0])], [28.5, add3(MID, [0, 0.3, 0])], [32.4, add3(MID, [0, 0.3, 0])]]) };
      const follow = (t) => {   // behind and above her, looking down the river toward the sea; at the end it comes round to the sunset
        const s = riderS(t), [x, z] = riverAt(s), [x2, z2] = riverAt(Math.min(1, s + 0.01)), y = Math.max(riverY(s), 0);
        let fx = x2 - x, fz = z2 - z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
        const sx = -fz, sz = fx;
        const end = K.seg(t, 36.4, HOLD + 0.4, K.ease.inOut);
        const p1 = [x + sx * 0.9 - fx * 4.5, y + 1.9, z + sz * 0.9 - fz * 4.5], a1 = [x + fx * 3.5, y - 0.3, z + fz * 3.5];
        const p2 = [x - 0.05, y + 1.25, z + 5.6], a2 = [x + 0.1, y + 1.0, z - 4];   // a little wider at the end, so her friends fit beside her
        return { pos: p1.map((q, k) => K.lerp(q, p2[k], end)), aim: a1.map((q, k) => K.lerp(q, a2[k], end)) };
      };
      const cam = (t) => {   // six rigs, each blended into the next, so the whole film is one moving shot
        const g = gAt(t), C = cloudAt(t), f = follow(Math.max(t, RIDE[0]));
        const rigs = [
          [rig0.pos(t), rig0.aim(t)],
          [add3(g, rise.pos(t)), add3(g, rise.aim(t))],
          [add3(C, inCloud.pos(t)), add3(C, inCloud.aim(t))],
          [rainRig.pos(t), rainRig.aim(t)],
          [flowerRig.pos(t), flowerRig.aim(t)],
          [f.pos, f.aim],
        ];
        const w = [K.seg(t, 6.4, 8.4, K.ease.inOut), K.seg(t, 12.2, 14.6, K.ease.inOut), K.seg(t, 18.6, 20.8, K.ease.inOut), K.seg(t, 23.6, 25.0, K.ease.inOut), K.seg(t, 32.4, 34.8, K.ease.inOut)];
        let pos = rigs[0][0], aim = rigs[0][1];
        w.forEach((k, i) => { pos = pos.map((q, j) => K.lerp(q, rigs[i + 1][0][j], k)); aim = aim.map((q, j) => K.lerp(q, rigs[i + 1][1][j], k)); });
        if (t > 22) pos[1] = Math.max(pos[1], ground(pos[0], pos[2]) + 1.0);   // never into the hillside
        return { pos, aim };
      };
      const lerpAngle = (a, b, u) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * u;
      S.debug = { gotita, cloudAt, riverAt, riverY, ground, L, F, G, cam, friendAt, friends };
      blobBirths = blobs.map((b) => b.born);

      return {
        update(t) {
          uTime.value = t;
          sun.target.position.set(8, 0, -4); sun.position.copy(sun.target.position).addScaledVector(sunDir(lightElev(t), 0.55), 80);
          sun.intensity = 5.6 * (1 - 0.15 * t / DURATION);
          skyU.uSun.value.copy(sunDir(discElev(t), 0.12)); skyU.uDusk.value = t / DURATION;

          const c = cam(t);
          // Gotita
          const g = gotita(t);
          drop.position.set(g.p[0], g.p[1], g.p[2]);
          let yaw = Math.atan2(c.pos[0] - g.p[0], c.pos[2] - g.p[2]);
          yaw = lerpAngle(yaw, Math.atan2(MT_DIR[0], MT_DIR[1]), K.seg(t, DREAM[0], DREAM[1], K.ease.inOut) * (1 - K.seg(t, WARM - 0.4, WARM + 0.6, K.ease.inOut)));   // she looks at the mountain
          yaw = lerpAngle(yaw, Math.atan2(F[0] - g.p[0], F[2] - g.p[2]), 0.8 * K.seg(t, LOOK[0], LOOK[1], K.ease.inOut) * (1 - K.seg(t, HOP2 - 0.5, HOP2, K.ease.inOut)));   // and at the flower
          drop.rotation.y = yaw;
          drop.rotation.z = (t < LIFT ? 0.6 * (wave(g.p[0] + 0.3, g.p[2], t) - wave(g.p[0] - 0.3, g.p[2], t)) : 0.08 * Math.sin(t * 1.7));
          const wob = g.mist * 0.06 * Math.sin(t * 9);
          body.scale.set(GS * (1 + wob) / Math.sqrt(g.squash), GS * g.squash * (1 - wob), GS * (1 + wob) / Math.sqrt(g.squash));
          body.rotation.x = -0.35 * K.seg(t, RIDE[0], RIDE[0] + 1.5) * (1 - K.seg(t, 36.4, 38.6, K.ease.inOut));   // on the river she tips her face up to the camera behind her
          // her friends: same look, smaller
          friends.forEach((f, i) => {
            const p = friendAt(f, t); f.f.visible = !!p; if (!p) return;
            const k = t > 35 ? K.spring(t - 35.2 - 0.3 * i, 1.6, 0.5) : K.spring(t - FRIENDS[i], 1.8, 0.45);   // they pop in
            f.f.position.set(p[0], p[1], p[2]); f.f.rotation.y = Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]); f.f.rotation.z = 0.1 * Math.sin(t * 2 + i);
            const sq = t > f.fall && t < f.landAt ? 1.12 : 1;
            f.body.scale.set(GS * f.sc * k / Math.sqrt(sq), GS * f.sc * k * sq, GS * f.sc * k / Math.sqrt(sq));
          });
          // the flower: wilted until it drinks, then it stands, opens and glows
          const bl = bloomAt(t), blc = K.clamp(bl), droop = 1 - bl;
          joints.forEach((j, i) => { j.rotation.x = K.lerp(BLOOM_BEND[i], WILT_BEND[i], droop) + 0.03 * Math.sin(t * 1.3 + i) * blc; });
          leaves.forEach(({ piv, sx }) => { piv.rotation.z = sx * K.lerp(0.25, -0.75, droop); });
          petals.forEach((pt, i) => { pt.rotation.x = -K.lerp(0.08, 1.05, droop) - 0.05 * Math.sin(t * 2 + i); });
          head.scale.setScalar(K.lerp(0.78, 1.0, bl));
          const fu = [fPetal.userData.u, fStem.userData.u, fHeart.userData.u];
          fu.forEach((u, k) => { u.uA.value.copy(FL.wilt[k * 2]).lerp(FL.bloom[k * 2], blc); u.uB.value.copy(FL.wilt[k * 2 + 1]).lerp(FL.bloom[k * 2 + 1], blc); u.uC.value.copy(u.uB.value); });
          fPetal.emissiveIntensity = 0.22 * blc; fHeart.emissiveIntensity = 0.25 * blc;
          flowerLight.intensity = (3.5 * K.seg(t, 22.5, 25.5) + 4.5 * K.seg(t, REVIVE - 0.4, REVIVE + 1.2)) * (1 - K.seg(t, 33.5, 35));
          head.updateWorldMatrix(true, false); const hp = new THREE.Vector3().setFromMatrixPosition(head.matrixWorld);
          sparks.forEach((sp, i) => {
            const age = t - REVIVE - 1.4 - 0.04 * i; sp.visible = age > 0 && age < 1.3; if (!sp.visible) return;
            const a = i / sparks.length * 6.283, up = 0.6 + 0.5 * K.hash(i, 31), out = K.ease.out(K.clamp(age / 1.3));
            sp.position.set(hp.x + Math.cos(a) * 0.9 * out, hp.y + up * out + 0.2 * Math.sin(age * 4), hp.z + Math.sin(a) * 0.6 * out); sp.material.opacity = 1 - K.clamp(age / 1.3);
          });
          const shimmer = K.seg(t, WARM, LIFT) * (1 - K.seg(t, LIFT, LIFT + 1.5));
          water.userData.u.uA.value.copy(WATER_A).lerp(MIST_A, g.mist); water.userData.u.uB.value.copy(WATER_B).lerp(MIST_B, g.mist);
          water.emissiveIntensity = 0.35 + 0.5 * shimmer + 0.25 * g.mist; water.emissive.set(g.mist > 0.3 ? '#ffc090' : '#2a7ac0').lerp(new THREE.Color('#ffb070'), shimmer);
          water.opacity = 1 - 0.38 * g.mist; water.depthWrite = g.mist < 0.3;
          for (const m of [eyeMat, cheekMat, glintMat]) m.opacity = 1 - 0.2 * g.mist;
          trail(t, V(g.p[0] - 0.1, g.p[1] - 1.5, g.p[2]), 0.15, K.seg(t, LIFT, LIFT + 0.8) * (1 - K.seg(t, UP - 1.2, UP + 0.2)));

          // vapour from the warm sea
          const warm = K.seg(t, WARM, WARM + 1.2) * (1 - K.seg(t, 12.5, 14.5));
          for (const w of wisps) w.draw(t, w.base, 0.35 + 0.15 * Math.sin(t * 0.7 + w.i), warm * (0.6 + 0.4 * Math.sin(t * 1.3 + w.i * 2.0) ** 2));
          const C = cloudAt(t);
          cloud.position.set(C[0], C[1], C[2]);
          for (const q of puffs) {
            const age = t - q.born, m = q.s.material;
            q.s.visible = age > 0 && t < GATHER[1] + 0.8;
            if (!q.s.visible) continue;
            const riseY = Math.min(q.speed * age, 11.5), gx = K.seg(t, GATHER[0] - 0.4, GATHER[0] + 2.6, K.ease.inOut);
            const free = V(q.base.x + 0.6 * Math.sin(age * 0.9 + q.phase) + 0.25 * age, q.base.y + riseY, q.base.z + 0.4 * Math.cos(age * 0.7 + q.phase));
            const into = V(C[0] + q.target.x, C[1] + q.target.y, C[2] + q.target.z);
            q.s.position.copy(free.lerp(into, gx));
            q.s.scale.setScalar(q.size * (0.7 + 1.2 * Math.min(1, age / 4)) * (1 + 0.8 * gx));
            m.opacity = 0.42 * K.smooth(0, 0.6, age) * (1 - K.seg(t, GATHER[1] - 0.6, GATHER[1] + 0.8));
          }
          // the cloud grows, then gets heavy and dark
          blobs.forEach((b) => { const k = K.spring(t - b.born, 0.9, 0.7) * K.smooth(b.born - 0.4, b.born + 0.2, t); b.m.scale.set(b.s[0] * k, b.s[1] * k, b.s[2] * k); b.m.visible = k > 0.01; });
          const dk = K.seg(t, DARKEN[0], DARKEN[1], K.ease.inOut), cu = cloudMat.userData.u;
          cu.uA.value.copy(CLOUD_LIGHT.a).lerp(CLOUD_DARK.a, dk); cu.uB.value.copy(CLOUD_LIGHT.b).lerp(CLOUD_DARK.b, dk); cu.uC.value.copy(CLOUD_LIGHT.c).lerp(CLOUD_DARK.c, dk);
          cloudMat.emissiveIntensity = K.lerp(CLOUD_LIGHT.e, CLOUD_DARK.e, dk);
          cloud.scale.set(1 + 0.08 * dk, 1 + 0.04 * dk, 1 + 0.08 * dk);
          const gone = K.seg(t, RAIN_OFF - 0.5, RAIN_OFF + 2.0, K.ease.inOut); cloud.position.y += 3 * gone; cloud.scale.multiplyScalar(1 - 0.6 * gone); cloud.visible = gone < 0.98;   // rained out, it thins and lifts away
          riverMat.uniforms.uShade.value = 0.85 - 0.5 * dk * (1 - K.seg(t, RAIN_OFF - 1, RAIN_OFF + 2));   // under the rain cloud the river is dull

          // rain
          const dens = K.seg(t, RAIN_ON, RAIN_ON + 1.0) * (1 - K.seg(t, RAIN_OFF - 1.5, RAIN_OFF));
          const top = C[1] - 0.6;
          rainSeed.forEach(([ox, oz, ph, keep], i) => {
            const x = C[0] + ox, z = C[2] + oz, floor = ground(x, z), Hh = top - floor, y = top - (((t * 12 + ph * Hh) % Hh) + Hh) % Hh;
            const near = Math.hypot(x - c.pos[0], y - c.pos[1], z - c.pos[2]) > 3.5;   // never a streak right in front of the lens
            K.place(rain, i, [x + (top - y) * 0.06, y, z], [0, 0, -0.06], keep < dens && near ? 1 : 0);
          });
          rain.instanceMatrix.needsUpdate = true;
          for (const cu2 of curtains) {
            cu2.m.position.set(C[0] + cu2.x, top - 3.4, C[2] + 0.3 * cu2.i);
            cu2.m.lookAt(c.pos[0], cu2.m.position.y, c.pos[2]);
            cu2.m.material.opacity = 0.2 * dens * (0.8 + 0.2 * Math.sin(t * 1.1 + cu2.i));
          }
          // splash
          const sp = t - LAND;
          splashRing.visible = sp > 0 && sp < 0.8; splashRing.scale.setScalar(0.4 + 2.2 * K.ease.out(K.clamp(sp / 0.8))); splashRing.material.opacity = 0.9 * (1 - K.clamp(sp / 0.8));
          splashDrops.forEach((d, i) => {
            const a = i / splashDrops.length * 6.283 + 0.3, v = 1.4 + 0.5 * K.hash(i, 21), up = 2.2 + 0.8 * K.hash(i, 22);
            d.visible = sp > 0 && sp < 0.6; d.position.set(L[0] + Math.cos(a) * v * sp, L[1] + 0.1 + up * sp - 4.9 * sp * sp, L[2] + Math.sin(a) * v * sp);
          });

          // gulls
          const lead = flight(t), heading = flight(t + 0.1).sub(lead);
          birds.forEach((b) => {
            b.g.visible = t < 9;
            b.g.position.copy(lead).add(b.off); b.g.position.y += 0.1 * Math.sin(t * 2.2 + b.phase);
            b.g.lookAt(heading.clone().add(b.g.position));
            const flap = 0.5 + 0.42 * Math.sin(t * 6.5 + b.phase); b.L.rotation.z = flap; b.R.rotation.z = -flap;
          });

          K.look(camera, c.pos, c.aim);
          caption(t);
        },
      };
    },

    sound(k) {
      // waves and a warm chord; a dreamy chime, the sun's sparkle, cotton puffs and friends' plinks, gentle rain,
      // a sad low note for the thirsty flower, a rising arpeggio when it blooms, the river, and home
      const H = (i, j = 0) => K.hash(i, j);
      k.music('pad', 0, DURATION, { bpm: 64, gain: 1.5, chords: [['C3', 'G3', 'E4', 'B4'], ['A2', 'E3', 'C4', 'G4'], ['F2', 'C3', 'A3', 'E4'], ['G2', 'D3', 'B3', 'D4'], ['C3', 'G3', 'E4', 'B4'], ['D3', 'A3', 'F4', 'C5'], ['A2', 'E3', 'C4', 'E4'], ['F2', 'C3', 'A3', 'E4'], ['C3', 'G3', 'E4', 'G4'], ['G2', 'D3', 'B3', 'D4'], ['C3', 'G3', 'E4', 'G4']] });
      k.bed('room', 0, DURATION, { gain: 0.9 });
      const sea = (t) => (t < 9 ? 1 : t < 34.5 ? 0.18 : K.smooth(34.5, 37.5, t));
      for (let t = 0, i = 0; t < DURATION; t += 2.1 + 0.7 * H(i, 1), i++) {
        const g = sea(t); if (g < 0.05) continue;
        k.noise(t, { dur: 2.6, color: 'pink', filter: 'lowpass', f: [[0, 320], [1.0, 1300], [2.6, 380]], gain: 0.34 * g, a: 1.0, bus: 'amb', pan: -0.4 + 0.8 * H(i, 2) });
        k.noise(t + 0.9, { dur: 1.4, color: 'white', filter: 'highpass', f: 3800, gain: 0.05 * g, a: 0.15, bus: 'amb', pan: -0.3 + 0.6 * H(i, 3) });
      }
      k.withMinor(() => {
        for (const [t, p] of [[0.7, -0.6], [1.05, -0.55], [4.6, 0.3], [5.3, -0.2], [38.2, 0.5]]) k.tone(t, { f: [[0, 1900], [0.08, 2500], [0.22, 1500]], type: 'triangle', dur: 0.26, gain: 0.03, a: 0.01, pan: p, verb: 0.5 });   // gulls
        for (const w of lettering()) if (w.beat) k.play('stroke', w.t0, { dur: w.dur, material: 'brush', gain: 1.0, pan: -0.6 });
      });
      // the dream: a soft chime as she turns to the mountain
      ['G5', 'C6', 'E6', 'G6'].forEach((n, i) => k.tone(DREAM[0] + 0.5 + i * 0.18, { f: n, dur: 1.6, gain: 0.035, a: 0.01, verb: 0.6, pan: 0.3 }));
      // the sun lifts her
      k.play('sparkle', WARM, { gain: 1.2, n: 8 });
      k.tone(WARM + 0.05, { f: 'E5', dur: 2.2, gain: 0.05, a: 0.4, verb: 0.6 });
      k.play('riser', LIFT - 0.5, { dur: 1.8, gain: 0.8 });
      k.noise(WARM + 0.6, { dur: 6.5, color: 'white', filter: 'highpass', f: [[0, 4200], [6.5, 6500]], gain: 0.03, a: 1.5, hold: 3, bus: 'amb' });
      k.noise(LIFT, { dur: UP - LIFT + 1.5, color: 'pink', filter: 'bandpass', f: [[0, 400], [UP - LIFT, 1500], [UP - LIFT + 1.5, 700]], q: 0.7, gain: 0.15, a: 2.5, bus: 'amb', verb: 0.2 });
      // the cloud: a cotton "puf" for each piece; friends pop in with a plink each; a happy hop
      blobBirths.forEach((t, i) => k.tone(t, { f: [[0, 340 + 160 * H(i, 4)], [0.12, 150]], dur: 0.16, gain: 0.1, a: 0.01, pan: -0.5 + H(i, 5), verb: 0.25 }));
      FRIENDS.forEach((t, i) => { k.tone(t, { f: [[0, ['G5', 'B5', 'D6', 'G6'][i]], [0.03, SOUND.hz(['G5', 'B5', 'D6', 'G6'][i]) * 1.5]], dur: 0.35, gain: 0.07, a: 0.004, verb: 0.4, pan: [-0.4, 0.4, 0.15, -0.2][i] }); });
      for (const t of [HOP1, HOP2]) k.tone(t, { f: [[0, 300], [0.25, 760], [0.5, 420]], dur: 0.5, gain: 0.07, a: 0.01 });   // boing
      k.play('whoosh', DRIFT[0] - 0.2, { dur: 2.4, gain: 0.8, top: 1400, pan: -0.3 });
      k.noise(DRIFT[0], { dur: DRIFT[1] - DRIFT[0] + 1.5, color: 'pink', filter: 'bandpass', f: [[0, 300], [3, 700], [DRIFT[1] - DRIFT[0] + 1.5, 350]], q: 0.8, gain: 0.22, a: 2, hold: 1.5, bus: 'amb', pan: 0.2 });
      // heavy cloud, rain, the fall and the landing
      k.noise(DARKEN[0] + 0.6, { dur: 2.6, color: 'brown', filter: 'lowpass', f: [[0, 160], [0.5, 320], [2.6, 90]], gain: 0.28, a: 0.25, verb: 0.5 });
      k.bed('rain', RAIN_ON, RAIN_OFF, { gain: 2.6 });
      k.noise(RAIN_ON - 0.3, { dur: RAIN_OFF - RAIN_ON + 0.3, color: 'pink', filter: 'bandpass', f: 1800, q: 0.5, gain: 0.12, a: 1.0, hold: RAIN_OFF - RAIN_ON - 2.5, bus: 'amb' });
      k.tone(DROP, { f: [[0, 1400], [LAND - DROP, 520]], dur: LAND - DROP, gain: 0.04, a: 0.6, hold: 1.0, verb: 0.3 });
      k.play('pop', LAND, { f: 900, gain: 0.45 });
      k.tone(LAND, { f: [[0, 700], [0.09, 1500]], dur: 0.14, gain: 0.08, a: 0.004 });
      k.noise(LAND + 0.01, { dur: 0.45, color: 'white', filter: 'bandpass', f: [[0, 2600], [0.45, 900]], q: 0.8, gain: 0.12, a: 0.005, verb: 0.3 });
      k.withMinor(() => friendLand.forEach((t, i) => k.tone(t, { f: [[0, 900], [0.07, 1800]], dur: 0.1, gain: 0.04, a: 0.004, pan: [-0.5, 0.5, 0.3, -0.3][i] })));
      // the thirsty flower: a quiet, sad little phrase; then it drinks and blooms
      [['A4', 0], ['G4', 0.5], ['E4', 1.0]].forEach(([n, d]) => k.tone(24.9 + d, { f: n, type: 'triangle', dur: 1.0, gain: 0.05, a: 0.05, verb: 0.5, pan: 0.2 }));
      k.noise(REVIVE - 0.2, { dur: 0.9, color: 'pink', filter: 'bandpass', f: [[0, 500], [0.9, 1200]], q: 1.2, gain: 0.08, a: 0.3 });   // it drinks
      ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => k.tone(REVIVE + 0.3 + i * 0.16, { f: n, dur: 1.4, gain: 0.05, a: 0.01, verb: 0.5, pan: -0.3 + 0.12 * i }));
      k.play('sparkle', REVIVE + 1.4, { gain: 1.4, n: 9 });
      // into the river, along it, and home
      k.play('pop', JUMP[1], { f: 700, gain: 0.35 });
      k.noise(JUMP[1], { dur: 0.4, color: 'white', filter: 'bandpass', f: [[0, 2200], [0.4, 800]], q: 0.8, gain: 0.1, a: 0.005, verb: 0.3 });
      k.noise(LAND + 0.3, { dur: HOLD - LAND + 0.4, color: 'pink', filter: 'bandpass', f: 900, q: 0.6, gain: 0.1, a: 1.2, hold: HOLD - LAND - 2.2, bus: 'amb' });
      for (let t = JUMP[1] + 0.3, i = 0; t < HOLD - 0.4; t += 0.09 + 0.22 * H(i, 6), i++) k.tone(t, { f: [[0, 380 + 520 * H(i, 7)], [0.05, 700 + 900 * H(i, 8)]], dur: 0.06, gain: 0.03 + 0.03 * H(i, 9), a: 0.004, pan: -0.5 + H(i, 10), bus: 'amb' });
      k.withMinor(() => { for (const t of [25.6, 26.9, 33.8, 34.05, 35.6]) k.tone(t, { f: [[0, 3200], [0.05, 4200], [0.11, 3500]], dur: 0.13, gain: 0.03, a: 0.01, pan: 0.4, verb: 0.5 }); });
      [35.2, 35.5].forEach((t, i) => k.tone(t, { f: [[0, ['B5', 'D6'][i]], [0.03, SOUND.hz(['B5', 'D6'][i]) * 1.5]], dur: 0.35, gain: 0.06, a: 0.004, verb: 0.4, pan: [-0.4, 0.4][i] }));   // her friends are home too
      k.play('ding', HOLD, { f: 'E6', gain: 0.4 });
      k.play('ding', HOLD + 0.12, { f: 'G6', gain: 0.3 });
      for (const [n, g] of [['C4', 0.06], ['G4', 0.04], ['E5', 0.035]]) k.tone(HOLD, { f: n, dur: DURATION - HOLD + 0.3, gain: g, a: 0.08, verb: 0.6 });
    },
  };
  return style;
})();
