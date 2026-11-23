// TOY KIT: piezas comunes del estilo "juguete 3D" (plástico brillante, mar con reflejos, luz de estudio suave).
// Necesita THREE y K (kit STAGE) como globales. Define window.TOY.
{
  const TOY = (window.TOY = {});
  const C = (TOY.COL = {
    red: '#e3242b', blue: '#1e6fd9', yellow: '#ffc81f', green: '#22a34a', orange: '#ff8a1f', white: '#f4f2ee', black: '#232528',
    teal: '#18a7a0', lime: '#8ccc2a', purple: '#7a4cc9', pink: '#ff6fa8', sand: '#e9cf98', navy: '#1f3b73', grey: '#8a939c',
    caption: '#ffd60a', ink: '#14171c',
  });

  // ---------------------------------------------------------------- materiales
  // plástico de juguete: color liso, capa de barniz brillante encima
  TOY.plastic = (color = '#ffffff', o = {}) => new THREE.MeshPhysicalMaterial({
    color: o.vc ? '#ffffff' : color, vertexColors: !!o.vc, roughness: o.rough == null ? 0.32 : o.rough, metalness: 0,
    clearcoat: o.coat == null ? 1 : o.coat, clearcoatRoughness: o.coatRough == null ? 0.08 : o.coatRough,
    emissive: o.emissive || '#000000', emissiveIntensity: o.emissiveIntensity || 1, side: o.side || THREE.FrontSide, transparent: !!o.opacity, opacity: o.opacity || 1,
  });
  TOY.mesh = (geo, mat, o = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; return m; };

  // une varias geometrías en una sola con color por pieza: [[geo, '#color'], ...]
  TOY.merge = (parts) => {
    const pos = [], nor = [], col = [], c = new THREE.Color();
    for (const [g0, hex] of parts) {
      const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal; c.set(hex);
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    out.computeBoundingSphere(); return out;
  };
  const tr = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = null) => { if (s) g.scale(...(Array.isArray(s) ? s : [s, s, s])); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; };
  TOY.tr = tr;

  // ---------------------------------------------------------------- piezas de construcción (genéricas, sin marca)
  const P = (TOY.PITCH = 0.2), BH = 0.24;
  TOY.brickGeo = (nx, nz, color, plate = false) => {
    const h = plate ? BH / 3 : BH, parts = [[tr(K.roundedBox(nx * P - 0.006, h, nz * P - 0.006, 0.014, 3), 0, h / 2, 0), color]];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) parts.push([tr(new THREE.CylinderGeometry(0.06, 0.06, 0.036, 18), (i - (nx - 1) / 2) * P, h + 0.018, (j - (nz - 1) / 2) * P), color]);
    return TOY.merge(parts);
  };

  // ---------------------------------------------------------------- cielo, agua, luz
  TOY.sky = (S) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#5aa2e6') }, hor: { value: new THREE.Color('#e9f4ff') }, low: { value: new THREE.Color('#bcd8ef') }, sunDir: { value: new THREE.Vector3(0.4, 0.5, -0.6).normalize() }, sunC: { value: new THREE.Color('#fff3dc') }, sunK: { value: 1 } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vD; uniform vec3 top, hor, low, sunC, sunDir; uniform float sunK;
        void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = y > 0.0 ? mix(hor, top, pow(smoothstep(0.0, 0.6, y), 0.8)) : mix(hor, low, smoothstep(0.0, -0.2, y));
          float s = max(dot(d, sunDir), 0.0); c += sunC * sunK * (pow(s, 8.0) * 0.25 + pow(s, 200.0) * 1.5);
          gl_FragColor = vec4(c, 1.0); }`,
    }));
    m.renderOrder = -1; S.scene.add(m); return m;
  };
  // el mar: un espejo de verdad (refleja barco, juguetes y cielo) con ondas finas que se mueven
  TOY.water = (S, o = {}) => {
    const N = K.noise(11), R = 256;
    const nrm = K.canvasTex(R, R, (ctx) => {
      const img = ctx.createImageData(R, R), h = (x, y) => N.fbm(x / R * 6, y / R * 6, 0, 4);
      for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) {
        const dx = h((x + 1) % R, y) - h((x - 1 + R) % R, y), dy = h(x, (y + 1) % R) - h(x, (y - 1 + R) % R), k = (y * R + x) * 4;
        const v = new THREE.Vector3(-dx * 6, -dy * 6, 1).normalize();
        img.data[k] = (v.x * 0.5 + 0.5) * 255; img.data[k + 1] = (v.y * 0.5 + 0.5) * 255; img.data[k + 2] = (v.z * 0.5 + 0.5) * 255; img.data[k + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }, { data: true, repeat: [o.repeat || 26, o.repeat || 26] });
    const floor = K.mirrorFloor(S, { y: 0, size: o.size || 160, color: o.color || '#1b5f92', strength: o.strength == null ? 0.75 : o.strength, roughness: 0.12, fresnel: true, surfaceRoughness: 0.08,
      material: { normalMap: nrm, normalScale: new THREE.Vector2(0.35, 0.35), metalness: 0 } });
    floor.userData.nrm = nrm;
    floor.userData.update = (t) => { nrm.offset.set(t * 0.012, t * 0.02); };
    return floor;
  };
  TOY.lights = (S) => {
    K.env(S, { top: '#8fc3f2', horizon: '#f4f8ff', bottom: '#5e86a8', intensity: 0.9, panels: [{ pos: [12, 16, 8], size: [14, 14], color: '#fff6e8', power: 9 }, { pos: [-14, 8, 10], size: [10, 6], color: '#dbeaff', power: 3 }] });
    const sun = K.sun(S, { pos: [6, 12, 6], target: [0, 0, 0], color: '#fff2df', power: 2.6, size: 8, soft: 1.4, mapSize: 2048, far: 80 });
    const sky = K.skyLight(S, { color: '#bcdcff', power: 0.8, size: 8, mapSize: 1024, spread: 0.9 });
    const fit = (dir, size, center = [0, 0, 0], power = 2.6) => {
      sun.position.set(center[0] + dir[0] * 30, center[1] + dir[1] * 30, center[2] + dir[2] * 30); sun.target.position.set(...center); sun.intensity = power;
      for (const l of [sun, sky]) { const c = l.shadow.camera; if (c.right !== size) { c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.updateProjectionMatrix(); } }
      sky.target.position.set(...center);
    };
    return { sun, sky, fit };
  };

  // ---------------------------------------------------------------- el carguero de juguete
  TOY.ship = (o = {}) => {
    const g = new THREE.Group(), L = 6.2, W = 1.5;
    const prof = new THREE.Shape();
    prof.moveTo(-L / 2, 0.95); prof.lineTo(-L / 2, -0.25); prof.quadraticCurveTo(-L / 2, -0.45, -L / 2 + 0.3, -0.45); prof.lineTo(L / 2 - 0.9, -0.45); prof.quadraticCurveTo(L / 2 - 0.2, -0.4, L / 2 + 0.25, 0.95); prof.closePath();
    const hullG = new THREE.ExtrudeGeometry(prof, { depth: W - 0.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 4, curveSegments: 16 }); hullG.translate(0, 0, -(W - 0.24) / 2);
    const hull = TOY.mesh(hullG, TOY.plastic(o.hull || C.navy)); g.add(hull);
    const stripe = TOY.mesh(tr(K.roundedBox(L - 0.4, 0.07, W + 0.06, 0.03, 2), -0.1, 0.62, 0), TOY.plastic(C.white)); g.add(stripe);
    const bot = TOY.mesh(tr(K.roundedBox(L - 1.0, 0.36, W + 0.02, 0.08, 3), -0.35, -0.28, 0), TOY.plastic(C.red)); g.add(bot);
    const deck = TOY.mesh(tr(K.roundedBox(L - 0.3, 0.08, W - 0.02, 0.03, 2), 0, 0.98, 0), TOY.plastic('#c9cdd2', { rough: 0.5 })); g.add(deck);
    // puente de mando a popa
    const bridge = TOY.mesh(TOY.merge([[tr(K.roundedBox(0.9, 0.8, W - 0.2, 0.06, 3), -L / 2 + 0.6, 1.42, 0), C.white], [tr(K.roundedBox(0.92, 0.14, W - 0.1, 0.04, 2), -L / 2 + 0.6, 1.62, 0), '#26313d'], [tr(K.roundedBox(1.05, 0.06, W, 0.03, 2), -L / 2 + 0.6, 1.85, 0), C.white],
      [tr(new THREE.CylinderGeometry(0.14, 0.17, 0.55, 20), -L / 2 + 0.45, 2.15, 0), o.funnel || C.orange], [tr(new THREE.CylinderGeometry(0.145, 0.145, 0.08, 20), -L / 2 + 0.45, 2.38, 0), C.black]]), TOY.plastic('#fff', { vc: true }));
    g.add(bridge);
    // contenedores: 3 filas x 6 columnas x 2 pisos, cada uno suelto para poder caer
    const cont = [], palette = [C.red, C.blue, C.orange, C.green, C.yellow, C.teal, '#c43c8f', '#3b4cc0'], r = K.rng(o.seed || 3);
    const cGeo = {}; const contGeo = (col) => cGeo[col] || (cGeo[col] = (() => {
      const parts = [[K.roundedBox(0.74, 0.34, 0.4, 0.025, 2), col]];
      for (let k = -3; k <= 3; k++) parts.push([tr(new THREE.BoxGeometry(0.03, 0.29, 0.42), k * 0.1, 0, 0), new THREE.Color(col).multiplyScalar(0.85).getStyle()]);
      return TOY.merge(parts);
    })());
    const cMat = TOY.plastic('#fff', { vc: true, rough: 0.4 });
    for (let lay = 0; lay < 2; lay++) for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) {
      const colr = palette[Math.floor(r() * palette.length)], m = TOY.mesh(contGeo(colr), cMat);
      const home = [-1.6 + col * 0.78, 1.2 + lay * 0.36, (row - 1) * 0.43];
      m.position.set(...home); m.userData = { home, color: colr }; g.add(m); cont.push(m);
    }
    g.userData = { hull, cont, L, W };
    return g;
  };

  // ---------------------------------------------------------------- salpicaduras: ráfagas de gotas brillantes
  TOY.splashes = (S, parent, max = 900) => {
    const geo = new THREE.SphereGeometry(1, 10, 8), mat = TOY.plastic('#e8f6ff', { rough: 0.1, emissive: '#7fb9e0', emissiveIntensity: 0.15 });
    const inst = new THREE.InstancedMesh(geo, mat, max); inst.frustumCulled = false; inst.castShadow = false; parent.add(inst);
    const bursts = [];
    const add = (pos, t0, n = 40, power = 1, size = 0.05) => { const r = K.rng(Math.round(t0 * 1000 + pos[0] * 77)); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, sp = (0.5 + r()) * power; bursts.push({ p: pos, t0: t0 + r() * 0.08, v: [Math.cos(a) * sp * 0.9, (1.6 + r() * 2.2) * power, Math.sin(a) * sp * 0.9], s: size * (0.5 + r()) }); } };
    const update = (t) => {
      let n = 0;
      for (const b of bursts) {
        const u = t - b.t0; if (u < 0 || u > 1.6 || n >= max) continue;
        const y = b.p[1] + b.v[1] * u - 4.9 * u * u; if (y < -0.05) continue;
        K.place(inst, n++, [b.p[0] + b.v[0] * u, y, b.p[2] + b.v[2] * u], null, b.s * (1 - u / 1.8));
      }
      inst.count = n; inst.instanceMatrix.needsUpdate = true;
    };
    return { add, update, inst };
  };

  // ---------------------------------------------------------------- subtítulos palabra a palabra
  // VO: { lines: [{ speech: [t0, t1], show }] }. Cada frase se reparte entre sus palabras según lo que se tarda en decirlas,
  // y se enseña de 2 a 4 palabras cada vez; la que suena en ese momento va en amarillo.
  TOY.captions = (VO, o = {}) => {
    const words = [];
    const weight = (w) => { const d = w.replace(/[^0-9]/g, '').length; return d >= 3 ? d * 3.2 : Math.max(2, w.replace(/[^\p{L}]/gu, '').length) + (/[,.…:!?]$/.test(w) ? 2.5 : 0); };
    for (const L of VO.lines) {
      const ws = L.show.split(/\s+/).filter(Boolean), tot = ws.reduce((s, w) => s + weight(w), 0); let acc = L.speech[0];
      const chunk = []; ws.forEach((w, i) => { const d = (L.speech[1] - L.speech[0]) * weight(w) / tot; words.push({ w, t0: acc, t1: acc + d, line: L }); acc += d; });
    }
    // grupos: corta en puntuación o cada 3 palabras
    const groups = []; let cur = [];
    words.forEach((x, i) => { cur.push(x); const end = /[,.…:!?]$/.test(x.w) || cur.length >= (o.maxWords || 3) || i === words.length - 1 || words[i + 1].line !== x.line; if (end) { groups.push(cur); cur = []; } });
    groups.forEach((g, i) => { g.t0 = g[0].t0; g.t1 = Math.max(g[g.length - 1].t1, (groups[i + 1] ? Math.min(groups[i + 1][0].t0, g[g.length - 1].t1 + 0.6) : g[g.length - 1].t1 + 0.8)); });
    const draw = (ctx, t, W, H) => {
      const g = groups.find((g) => t >= g.t0 - 0.02 && t < g.t1); if (!g) return;
      const size = o.size || Math.round(W * 0.085), font = `900 ${size}px "Montserrat", "Arial Black", sans-serif`;
      ctx.font = font; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const text = g.map((x) => x.w.toUpperCase()), sp = size * 0.5, widths = text.map((s) => ctx.measureText(s).width);
      // en una o dos líneas, sin pasar del 86% del ancho
      const lines = [[]]; let lw = 0; text.forEach((s, i) => { if (lw + widths[i] > W * 0.86 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push(i); lw += widths[i] + sp; });
      const y0 = H * (o.y || 0.64) - (lines.length - 1) * size * 0.58, pop = K.ease.outBack(K.seg(t, g.t0, g.t0 + 0.18));
      lines.forEach((li, k) => {
        const tw = li.reduce((s, i) => s + widths[i], 0) + sp * (li.length - 1); let x = W / 2 - tw / 2;
        li.forEach((i) => {
          const on = t >= g[i].t0 && t < g[i].t1 + 0.05, sc = (on ? 1.08 : 1) * (0.85 + 0.15 * pop), cx = x + widths[i] / 2, cy = y0 + k * size * 1.16;
          ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
          ctx.lineWidth = size * 0.2; ctx.strokeStyle = C.ink; ctx.strokeText(text[i], -widths[i] / 2, 0);
          ctx.fillStyle = on ? C.caption : '#ffffff'; ctx.fillText(text[i], -widths[i] / 2, 0); ctx.restore();
          x += widths[i] + sp;
        });
      });
    };
    return { draw, words, groups };
  };
  // un número grande que cuenta (para cifras clave)
  TOY.counter = (ctx, W, H, text, k, o = {}) => {
    if (k <= 0) return; const size = o.size || Math.round(W * 0.15);
    ctx.save(); ctx.globalAlpha = Math.min(1, k * 3); ctx.font = `900 ${size}px "Montserrat", "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const y = H * (o.y || 0.2), s = 0.8 + 0.2 * K.ease.outBack(Math.min(1, k * 2)); ctx.translate(W / 2, y); ctx.scale(s, s);
    ctx.lineWidth = size * 0.16; ctx.strokeStyle = C.ink; ctx.strokeText(text, 0, 0); ctx.fillStyle = o.color || C.caption; ctx.fillText(text, 0, 0);
    if (o.sub) { ctx.font = `800 ${Math.round(size * 0.36)}px "Montserrat", sans-serif`; ctx.lineWidth = size * 0.07; ctx.strokeText(o.sub, 0, size * 0.72); ctx.fillStyle = '#fff'; ctx.fillText(o.sub, 0, size * 0.72); }
    ctx.restore();
  };
  TOY.fmt = (n) => Math.round(n).toLocaleString('es-ES').replace(/\s/g, '.').replace(/,/g, '.');

  // escenas cortadas: [{ t0, group, ... }] -> la escena activa en t
  TOY.sceneAt = (scenes, t) => { let s = scenes[0]; for (const x of scenes) if (t >= x.t0) s = x; return s; };
}
