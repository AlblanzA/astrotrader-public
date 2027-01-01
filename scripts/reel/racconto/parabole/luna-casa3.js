/* Parabola della Luna in casa 3 — «Il carro della sera».
   Scene proprie: p1 il carro con i passeggeri fra due villaggi, le loro parole sono luci che finiscono nella cesta di chi guida; p2 tre passeggeri e tre luci diverse, poi lei sola;
   p3 la cesta trabocca, il carro si abbassa e l'asino si ferma; p4 la sorella arriva con la lanterna, sale accanto a lei e le luci escono dalla cesta e salgono in cielo finché la luna tramonta;
   p5 e cta il carro riparte ogni sera e sulla via di casa parla lei. Motivo: la lanterna a falce di luna del carro. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, chart, fig } = A;
  const R = rng(3303), GY = 1250, BED = 1128, PALE = [224, 234, 255], WARM = [255, 208, 142], LOVE = [255, 150, 150], GRIEF = [140, 176, 255], FEAR = [170, 226, 196];
  const K = (c, a = 1) => C(c[0], c[1], c[2], a), mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[7, 9, 32], [22, 28, 78], [64, 62, 122]], dusk: [[34, 32, 92], [112, 76, 132], [240, 158, 118]], deep: [[5, 7, 24], [14, 20, 56], [38, 44, 92]] };
  const TREES = Array.from({ length: 9 }, (_, i) => ({ x: i * 300 + R() * 130, h: 210 + R() * 150, w: 0.8 + R() * 0.5 })), STN = Array.from({ length: 34 }, (_, i) => ({ x: i * 50, w: 38 + R() * 16, h: 24 + R() * 20 })), PEB = Array.from({ length: 40 }, () => ({ x: R() * 1500, y: 14 + R() * 90, r: 2 + R() * 4 }));
  const HOMES = Array.from({ length: 7 }, (_, i) => ({ x: i * 62 + R() * 18, w: 46 + R() * 16, h: 40 + R() * 44 })), BAG = Array.from({ length: 26 }, () => ({ u: R(), v: R(), p: R() * TAU, k: Math.floor(R() * 4) })), COLS = [LOVE, GRIEF, FEAR, WARM];
  const wrap = (x, m, o = 0) => ((x % m) + m) % m - o;
  const roll = (s, t0) => (s < t0 ? s : t0 + (1 - Math.exp(-(s - t0) * 1.6)) / 1.6);
  // falce di luna (gobba a destra)
  const crescent = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, -Math.PI * 0.62, Math.PI * 0.62); c.quadraticCurveTo(x + r * 0.62, y, x + Math.cos(-Math.PI * 0.62) * r, y + Math.sin(-Math.PI * 0.62) * r); c.closePath(); };
  function land(c, t, dx, o = {}) {
    const du = o.dusk || 0, de = o.deep || 0, col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], du), SKY.deep[i], de)); sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, 1 - du * 0.65, -dx * 0.03);
    const mx = o.mx || 250, my = o.my || 330; glow(c, mx, my, 290, PALE, 0.3); c.fillStyle = C(250, 242, 220); crescent(c, mx, my, 62); c.fill();
    if (du > 0) glow(c, 860, 1040, 720, [255, 168, 120], 0.34 * du);
    if (o.cam) { const [px, z] = o.cam; c.translate(540, GY - (o.up || 0)); c.scale(z, z); c.translate(-px, -GY); }
    const hill = (amp, y, f, k, cc) => { c.fillStyle = K(cc); c.beginPath(); c.moveTo(-200, 1400); for (let x = -200; x <= W + 300; x += 20) { const q = (x + dx * k) * f; c.lineTo(x, y - amp * (Math.sin(q) + 0.45 * Math.sin(q * 2.3 + 1))); } c.lineTo(W + 300, 1400); c.fill(); };
    hill(64, 960, 0.0052, 0.08, mix(col[2], [20, 22, 58], 0.45)); hill(44, 1040, 0.0074, 0.2, mix(col[2], [15, 17, 46], 0.68));
    for (const [off, k] of [[420, 0.3], [1700, 0.3]]) { const bx = wrap(off - dx * k, 2400, 500); for (const h of HOMES) { const x = bx + h.x, y = 1086; c.fillStyle = C(17, 18, 46); c.fillRect(x, y - h.h, h.w, h.h + 40); c.beginPath(); c.moveTo(x - 6, y - h.h); c.lineTo(x + h.w / 2, y - h.h - 30); c.lineTo(x + h.w + 6, y - h.h); c.fill(); c.fillStyle = C(255, 214, 142, 0.85); c.fillRect(x + h.w / 2 - 6, y - h.h + 14, 12, 15); } glow(c, bx + 200, 1060, 260, WARM, 0.12); }
    c.fillStyle = C(13, 14, 36); c.fillRect(-200, 1100, W + 600, 1200);
    for (const q of TREES) { const x = wrap(q.x - dx * 0.62, 2700, 300), y = 1176, sw = Math.sin(t * 1.2 + q.x) * 4; c.strokeStyle = C(12, 12, 32); c.lineWidth = 13 * q.w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw * 0.4, y - q.h * 0.6); c.stroke(); c.fillStyle = K(mix([18, 26, 54], [66, 42, 74], du)); c.beginPath(); c.ellipse(x + sw, y - q.h * 0.8, 56 * q.w, q.h * 0.42, 0, 0, TAU); c.fill(); c.strokeStyle = K(PALE, 0.13); c.lineWidth = 2; c.beginPath(); c.ellipse(x + sw, y - q.h * 0.8, 56 * q.w, q.h * 0.42, 0, Math.PI * 0.9, Math.PI * 1.5); c.stroke(); }
    for (const q of STN) { const x = wrap(q.x - dx * 0.8, 1700, 200); c.fillStyle = C(30, 31, 62); c.beginPath(); c.roundRect(x, 1198 - q.h, q.w, q.h + 8, 8); c.fill(); c.strokeStyle = K(PALE, 0.14); c.lineWidth = 1.5; c.stroke(); }
    c.fillStyle = K(mix([34, 33, 62], [84, 58, 74], du)); c.fillRect(-200, 1200, W + 600, 1000); c.fillStyle = K(PALE, 0.2); for (const p of PEB) { c.beginPath(); c.ellipse(wrap(p.x - dx, 1500, 200), 1200 + p.y, p.r * 1.6, p.r * 0.7, 0, 0, TAU); c.fill(); }
  }
  // la lanterna a falce del carro
  function lamp(c, t, x, y, r, lit, a = 1) { const fl = 0.9 + 0.1 * Math.sin(t * 7) * Math.sin(t * 4.1); if (lit > 0) glow(c, x + r * 0.4, y, r * 5, WARM, 0.46 * lit * fl * a); crescent(c, x, y, r); c.fillStyle = K(mix([40, 40, 78], [255, 226, 164], lit), a); c.fill(); c.strokeStyle = K(GOLD, 0.95 * a); c.lineWidth = Math.max(2, r * 0.07); c.stroke(); if (lit > 0) glow(c, x + r * 0.6, y, r * 1.1, [255, 244, 214], 0.7 * lit * fl * a); }
  function wheel(c, x, y, r, a) { c.strokeStyle = C(20, 17, 38); c.lineWidth = 11; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.lineWidth = 6; for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); c.stroke(); } c.strokeStyle = K(WARM, 0.5); c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.stroke(); c.fillStyle = K(GOLD); c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); }
  function donkey(c, t, x, y, ph, go, o = {}) {
    const bob = Math.abs(Math.sin(ph)) * 5 * go, hd = o.head || 0; c.save(); c.translate(x, y - bob); c.scale(0.96, 0.96); c.lineCap = 'round'; c.lineJoin = 'round'; const ink = C(42, 37, 68);
    [[-62, 0], [-44, Math.PI], [46, Math.PI * 0.5], [62, Math.PI * 1.5]].forEach(([lx, p], i) => { const sw = Math.sin(ph + p) * 20 * go; c.strokeStyle = i % 2 ? C(28, 25, 50) : ink; c.lineWidth = 15; c.beginPath(); c.moveTo(lx, -84); c.lineTo(lx + sw * 0.5, -42); c.lineTo(lx + sw, bob); c.stroke(); });
    c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.moveTo(-88, -122); c.quadraticCurveTo(-112, -96, -106 + Math.sin(t * 2.6) * 9, -58); c.stroke();
    c.fillStyle = ink; c.beginPath(); c.ellipse(-4, -112, 90, 41, 0, 0, TAU); c.fill(); c.strokeStyle = K(PALE, 0.34); c.lineWidth = 2.5; c.beginPath(); c.ellipse(-4, -112, 90, 41, 0, Math.PI * 1.08, Math.PI * 1.8); c.stroke();
    c.save(); c.translate(62, -128); c.rotate(hd * D); c.strokeStyle = ink; c.lineWidth = 38; c.beginPath(); c.moveTo(0, 4); c.lineTo(34, -56); c.stroke(); c.fillStyle = ink; c.save(); c.translate(48, -70); c.rotate(0.62); c.beginPath(); c.ellipse(14, 0, 43, 20, 0, 0, TAU); c.fill(); c.restore();
    for (const q of [0, 1]) { c.save(); c.translate(30 + q * 15, -84); c.rotate((-0.22 + q * 0.26) + Math.sin(t * 1.7 + q) * 0.07 - (o.ears || 0) * 0.9); c.beginPath(); c.ellipse(0, -27, 8, 31, 0, 0, TAU); c.fill(); c.strokeStyle = K(PALE, 0.3); c.lineWidth = 2; c.stroke(); c.restore(); }
    c.fillStyle = K(WARM, 0.95); c.beginPath(); c.arc(56, -72, 3.4, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = K(ACC, 0.8); c.lineWidth = 6; c.beginPath(); c.moveTo(38, -148); c.quadraticCurveTo(56, -112, 44, -78); c.stroke(); c.restore();
  }
  // un punto di luce: una parola detta
  const word = (c, x, y, col, a, r = 7) => { if (a <= 0) return; glow(c, x, y, r * 5, col, 0.6 * a); c.fillStyle = K(mix(col, [255, 255, 255], 0.55), a); c.beginPath(); c.arc(x, y, r * 0.62, 0, TAU); c.fill(); };
  const DRV = [640, BED - 26], BK = [548, BED - 62];
  // luci che vanno da un punto alla cesta: n luci a ciclo continuo
  function speak(c, t, x, y, col, a, n = 4, tx = BK[0], ty = BK[1]) { for (let i = 0; i < n; i++) { const u = (t * 0.34 + i / n) % 1, e = ease(u); word(c, lerp(x, tx, e), lerp(y, ty, e) - Math.sin(u * Math.PI) * 110 + Math.sin(t * 3 + i) * 5, col, a * Math.sin(u * Math.PI), 7); } }
  // il carro: load 0-1 quanto è piena la cesta, pass = passeggeri [{x,kind,top,s,a,...}], sis = la sorella accanto
  function cart(c, t, dx, o = {}) {
    const go = o.go === undefined ? 1 : o.go, load = o.load || 0, sag = load * 15 * (o.heavy || 0), jolt = Math.sin(dx * 0.055) * 3 * go, y = sag + jolt, wa = dx / 64;
    c.lineCap = 'round'; c.strokeStyle = C(30, 24, 44); c.lineWidth = 9; c.beginPath(); c.moveTo(700, BED + 26 + y); c.lineTo(900, GY - 104); c.stroke();
    donkey(c, t, 868, GY, dx * 0.055, go, { head: o.dhead || 0, ears: o.ears || 0 });
    c.strokeStyle = C(36, 30, 52); c.lineWidth = 8; c.beginPath(); c.moveTo(700, BED + 10 + y); c.lineTo(704, BED - 214 + y); c.quadraticCurveTo(706, BED - 250 + y, 744, BED - 246 + y); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(744, BED - 246 + y); c.lineTo(744, BED - 226 + y); c.stroke();
    c.save(); c.translate(744, BED - 226 + y); c.rotate(Math.sin(t * 1.9) * 0.08 * (0.4 + go)); lamp(c, t, -6, 34, 30, o.lit === undefined ? 1 : o.lit); c.restore();
    for (const p of o.pass || []) if (p.a > 0) { c.save(); c.globalAlpha *= clamp(p.a); if (p.hl) glow(c, p.x, BED - 90, 150, p.col, 0.5 * p.hl); fig(c, t, p.x, BED + 8 + y, p.s || 0.66, { kind: p.kind, top: p.top, sit: 0.85, arm: 20 + Math.sin(t * 2.1 + p.x) * 16, trim: p.col, warm: 0.3 + 0.6 * (p.hl || 0), seed: p.x, head: Math.sin(t * 1.3 + p.x) * 5, beard: p.beard }); c.restore(); }
    // la cesta delle parole
    const [bx, by] = [BK[0], BK[1] + y]; if (load > 0) { glow(c, bx, by - 10, 60 + 150 * load, WARM, 0.12 + 0.2 * load); const n = Math.round(load * BAG.length); for (let i = 0; i < n; i++) { const b = BAG[i], h = 20 + 86 * load; word(c, bx + (b.u - 0.5) * 74 + Math.sin(t * 1.4 + b.p) * 4, by + 12 - b.v * h + Math.sin(t * 1.8 + b.p) * 4, COLS[b.k], 0.9, 4.2); } }
    c.fillStyle = C(70, 50, 56); c.beginPath(); c.moveTo(bx - 46, by); c.lineTo(bx + 46, by); c.lineTo(bx + 36, by + 62); c.lineTo(bx - 36, by + 62); c.closePath(); c.fill(); c.strokeStyle = K(WARM, 0.65); c.lineWidth = 2; c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(bx - 45 + i * 3, by + i * 15); c.lineTo(bx + 45 - i * 3, by + i * 15); c.stroke(); }
    c.fillStyle = C(32, 27, 48); c.fillRect(600, BED - 34 + y, 100, 40);
    fig(c, t, DRV[0] + (o.shift || 0), DRV[1] + 8 + y, 0.72, { kind: 'gown', top: 'hat', sit: 0.85, arm: o.arm === undefined ? 22 : o.arm, head: o.head || 0, lean: o.lean || 0, trim: ACC, warm: o.warm || 0.3, face: o.face || 1 });
    if (o.sis > 0) { const k = o.sis, sx = k < 0.5 ? lerp(40, 190, k * 2) : lerp(190, 478, k * 2 - 1), sy = lerp(GY, BED + 8 + y, ease(clamp(k * 4 - 1.7))); fig(c, t, sx, sy, 0.7, { kind: 'gown', top: 'bun', sit: 0.85 * ease(clamp(k * 2 - 1)), arm: o.sarm === undefined ? 24 : o.sarm, trim: WARM, warm: 0.6, walk: k < 0.98 && k > 0.02 ? 1 : 0, phase: t * 6, head: o.shead || 0, hold: o.slamp ? 'lantern' : undefined }); }
    c.fillStyle = C(48, 37, 56); c.beginPath(); c.roundRect(196, BED - 2 + y, 512, 52, 8); c.fill(); c.strokeStyle = K(WARM, 0.55); c.lineWidth = 2.5; c.stroke(); c.strokeStyle = K(WARM, 0.25); for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(196 + i * 64, BED + 2 + y); c.lineTo(196 + i * 64, BED + 46 + y); c.stroke(); } for (let i = 0; i < 6; i++) { c.fillStyle = K(ACC, 0.75); c.beginPath(); c.arc(244 + i * 84, BED + 24 + y, 7, 0, TAU); c.fill(); }
    wheel(c, 308, GY - 60, 60, wa); wheel(c, 604, GY - 60, 60, wa); return y;
  }
  const PS = (a, hl = [0, 0, 0]) => [{ x: 262, kind: 'gown', top: 'bun', col: LOVE, a: a[0], hl: hl[0] }, { x: 366, kind: 'robe', top: 'hood', col: GRIEF, a: a[1], hl: hl[1] }, { x: 460, kind: 'tunic', top: 'cap', col: FEAR, a: a[2], hl: hl[2], s: 0.54 }];
  const V = 120;
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), dx = s * V, sp = ease(prog(s, l1 - 0.2, l1 + 1)), z = lerp(0.9, 0.97, ease(prog(s, 0, d)));
      land(c, t, dx, { dusk: 1 - 0.55 * prog(s, 0, d), cam: [602, z] });
      cart(c, t, dx, { pass: PS([1, 1, 1]), load: 0.1 + 0.3 * ease(prog(s, l1 + 0.6, d)), head: sp * -6 }); speak(c, t, 290, BED - 130, LOVE, sp, 3); speak(c, t + 1, 392, BED - 130, GRIEF, sp, 3); speak(c, t + 2, 482, BED - 100, FEAR, sp, 3);
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), dx = 900 + s * V, w = l1 / 3, hl = [0, 1, 2].map((i) => ease(prog(s, i * w, i * w + 0.5)) * (1 - ease(prog(s, (i + 1) * w, (i + 1) * w + 0.6)))), out = ease(prog(s, l1 - 0.5, l1 + 1.0));
      const z = lerp(0.97, 1.08, ease(prog(s, 0, d)));
      land(c, t, dx, { dusk: 0.3 * (1 - prog(s, 0, d)), cam: [lerp(602, 655, out), z] }); cart(c, t, dx, { pass: PS([1 - out, 1 - out, 1 - out], hl), load: 0.4 + 0.3 * prog(s, 0, l1), head: out * 12 });
      speak(c, t, 290, BED - 130, LOVE, hl[0]); speak(c, t, 392, BED - 130, GRIEF, hl[1]); speak(c, t, 482, BED - 100, FEAR, hl[2]);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), t0 = l1 - 0.7, dx = 2000 + roll(s, t0) * V * 0.75, go = 1 - ease(prog(s, t0, t0 + 1.4)), hv = ease(prog(s, 0.3, l1)), z = lerp(1.0, 1.12, ease(prog(s, 0, d)));
      land(c, t, dx, { deep: 0.7, cam: [lerp(640, 668, ease(prog(s, 0, d))), z] });
      cart(c, t, dx, { load: lerp(0.7, 1, hv), heavy: hv, go, head: 10 + hv * 16, lean: hv * 7, arm: lerp(22, 62, hv), dhead: (1 - go) * (14 + Math.sin(s * 3) * 4), ears: 1 - go, lit: 0.75 });
    },
    p4(c, t, s, d) {
      const l0 = lin('p4', 0), l1 = lin('p4', 1), l2 = lin('p4', 2), dx = 2600, k = ease(prog(s, l0 + 0.2, l0 + 4.2)), sing = ease(prog(s, l2 - 0.5, l2 + 1.0)), em = ease(prog(s, l2 - 0.3, d)), z = lerp(0.92, 1.04, ease(prog(s, l1 - 1, l1 + 2))) - 0.1 * ease(prog(s, l2, d));
      land(c, t, dx, { deep: 0.7 * (1 - em), mx: lerp(250, 300, em), my: lerp(330, 1000, em), cam: [lerp(560, 602, k), z] });
      cart(c, t, dx, { go: 0, load: lerp(1, 0.08, em), heavy: 1 - em, head: lerp(26, -12, ease(prog(s, l1, l1 + 1.6))), lean: 7 * (1 - sing), face: s > l1 - 0.3 ? -1 : 1, arm: lerp(58, -10 + Math.sin(s * 2) * 14, sing), sis: k, slamp: s < l0 + 4.4, sarm: 20, shead: -4 + Math.sin(s * 1.7) * 4, warm: 0.3 + 0.6 * sing, dhead: 10 - 10 * sing });
      rising(c, t, sing);
    },
    p5(c, t, s, d) { home(c, t, s); },
    cta(c, t, s, d) { home(c, t, t - sc.p5.start); },
  };
  // le luci escono dalla cesta e salgono in cielo
  function rising(c, t, a, up = 760) { if (a <= 0) return; for (let i = 0; i < 20; i++) { const b = BAG[i], u = (t * 0.13 + i / 20) % 1; word(c, BK[0] + (b.u - 0.5) * (70 + u * 620) + Math.sin(t + b.p) * 16, BK[1] - 20 - u * up, COLS[b.k], a * Math.min(1, u * 6) * (1 - u * 0.55), 8 - u * 3); } }
  function home(c, t, s) {
    const l1 = lin('p5', 1), dx = 3400 + s * V, out = ease(prog(s, l1 - 1.1, l1 + 0.2)), z = lerp(0.98, 0.87, ease(prog(s, 0, 15)));
    c.save(); land(c, t, dx, { dusk: 0.9 * (1 - out), cam: [602, z], up: 190 * ease(prog(t, sc.p5.end - 1.6, sc.p5.end + 1.2)) });
    const ch = ease(prog(s, l1 + 2.5, l1 + 5)); if (ch > 0) chart(c, t, s, 540, 470, 340, { alpha: 0.2 * ch, hi: 0.6 });
    c.save(); cart(c, t, dx, { pass: PS([1 - out, 1 - out, 1 - out]), load: 0.3 * (1 - out) + 0.14, sis: 0, face: out > 0.5 ? -1 : 1, arm: lerp(22, -6 + Math.sin(t * 2) * 16, out), head: -8 * out, warm: 0.3 + 0.5 * out }); c.restore();
    if (out > 0) { c.save(); c.globalAlpha *= out; fig(c, t, 440, BED + 8 + Math.sin(dx * 0.055) * 3, 0.7, { kind: 'gown', top: 'bun', sit: 0.85, arm: 24, trim: WARM, warm: 0.6, head: -5 + Math.sin(t * 1.5) * 4 }); c.fillStyle = C(48, 37, 56); c.fillRect(330, BED + 1 + Math.sin(dx * 0.055) * 3, 220, 46); c.fillStyle = K(ACC, 0.75); for (let i = 1; i < 4; i++) { c.beginPath(); c.arc(244 + i * 84, BED + 24 + Math.sin(dx * 0.055) * 3, 7, 0, TAU); c.fill(); } wheel(c, 308, GY - 60, 60, dx / 64); wheel(c, 604, GY - 60, 60, dx / 64); c.restore(); }
    speak(c, t, 290, BED - 130, LOVE, 1 - out, 3); speak(c, t + 1, 392, BED - 130, GRIEF, 1 - out, 3); rising(c, t, out); c.restore();
  }
  function motif(c, t, x, y, s, b, lit, ghost) {
    const r = 150 * s, cy = y - 230 * s, cx = x - 30 * s, pole = () => { c.beginPath(); c.moveTo(x - 190 * s, y); c.lineTo(x - 190 * s, y - 380 * s); c.quadraticCurveTo(x - 186 * s, y - 470 * s, x - 90 * s, y - 468 * s); c.quadraticCurveTo(x, y - 466 * s, cx + 20 * s, cy - r); c.stroke(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; crescent(c, cx, cy, r); c.stroke(); pole(); c.setLineDash([]); }
    if (b <= 0) return; c.save(); c.globalAlpha *= clamp(b * 1.5); c.lineCap = 'round'; c.strokeStyle = K(GOLD, 0.75); c.lineWidth = 5; pole(); c.save(); c.translate(cx, cy - r); c.rotate(Math.sin(t * 1.5) * 0.05); lamp(c, t, 0, r, r, lit); c.restore();
    if (lit > 0) for (let i = 0; i < 12; i++) { const q = BAG[i], u = (t * 0.15 + i / 12) % 1; word(c, cx + r * 0.5 + (q.u - 0.5) * (120 + 420 * u) * s, cy - u * 330 * s, COLS[q.k], lit * Math.sin(u * Math.PI), 7); } c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
