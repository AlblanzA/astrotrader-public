/* Parabola della Luna in casa 7 — «La pattinatrice del lago».
   Scene proprie: p1 il lago ghiacciato al tramonto, la coppia che pattina per mano, il volo quando lui ride e la nuvola quando è cupo; p2 tre mattine sulla riva, il sole che sorge alle spalle
   di lei e il tempo che fa sopra la testa di lui; p3 lui lascia la mano e va a sedersi, lei sola in mezzo al ghiaccio; p4 la luna sorge, lei si spinge e disegna un cerchio tutto suo, lui guarda dalla panca;
   p5 i due cerchi che si disegnano, si toccano, e loro che si riprendono per mano; cta lo stesso lago da più lontano con la luna fra i due. Motivo: due cerchi di luce sul ghiaccio che si toccano senza coprirsi. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, ACC, sc, lin, sky, glow, stars, moon, snow, chart, fig, pine, house } = A;
  const R = rng(7707), HY = 800, GY = 1250, PALE = [226, 236, 255], ROSE = [255, 176, 120];
  const K = (c, a = 1) => C(c[0], c[1], c[2], a), mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const wrap = (x, m, o = 0) => ((x % m) + m) % m - o;
  const dep = (y) => lerp(0.3, 0.86, clamp((y - HY - 30) / (GY - HY - 30)));        // quanto è grande chi sta a quell'altezza del ghiaccio
  const PAL = { // cielo alto, medio, basso; ghiaccio lontano, vicino; colline lontane, vicine
    night: [[7, 11, 36], [24, 36, 88], [66, 84, 146], [92, 122, 184], [30, 46, 98], [34, 44, 92], [17, 23, 56]],
    dusk: [[32, 30, 82], [122, 78, 136], [244, 164, 130], [224, 168, 168], [84, 84, 148], [92, 70, 126], [44, 38, 82]],
    dawn: [[72, 108, 172], [186, 178, 196], [255, 222, 178], [236, 222, 222], [128, 156, 204], [132, 142, 184], [66, 82, 128]],
    grey: [[30, 36, 60], [64, 72, 102], [104, 112, 140], [124, 134, 160], [50, 60, 92], [58, 66, 96], [30, 36, 60]],
  };
  const PINE = Array.from({ length: 26 }, () => ({ x: R() * 2400, h: 70 + R() * 90 })), SCR = Array.from({ length: 60 }, () => ({ x: R() * 1700, p: R(), l: 40 + R() * 150, c: (R() - 0.5) * 30 }));
  const GLIT = Array.from({ length: 46 }, () => ({ x: R() * 1700, p: R(), f: 1 + R() * 2.4, q: R() * TAU })), HOME = [[150, 46, 0.9], [300, 40, 0.5], [1080, 44, 0.8], [1490, 38, 0.6], [1960, 46, 0.9], [2100, 40, 0.7]];
  const far = (x) => 700 - 62 * Math.sin(x * 0.0042 + 1) - 34 * Math.sin(x * 0.011 + 2), near = (x) => 772 - 26 * Math.sin(x * 0.006) - 12 * Math.sin(x * 0.019 + 1);
  const cloud = (c, x, y, s, col, a) => { c.fillStyle = K(col, a); c.beginPath(); for (const [dx, dy, r] of [[-70, 8, 34], [-30, -12, 46], [22, -20, 54], [72, 2, 38], [0, 16, 50]]) { c.moveTo(x + (dx + r) * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } c.fill(); };
  // il lago: pal mescola due tavolozze; dx fa scorrere; mo = [x, y, alfa] luna; sun = [x, y]
  function lake(c, t, a, b, k, o = {}) {
    const q = PAL[a].map((v, i) => mix(v, PAL[b][i], k)), dx = o.dx || 0, st = o.stars === undefined ? 0 : o.stars;
    sky(c, K(q[0]), K(q[1]), K(q[2])); const g = c.createLinearGradient(0, 0, 0, HY); g.addColorStop(0, K(q[0])); g.addColorStop(0.6, K(q[1])); g.addColorStop(1, K(q[2])); c.fillStyle = g; c.fillRect(-500, -500, W + 1000, HY + 520);
    if (st > 0) stars(c, t, st, -dx * 0.05);
    if (o.sun) { glow(c, o.sun[0], o.sun[1], 520, [255, 226, 160], 0.6); c.fillStyle = C(255, 244, 210); c.beginPath(); c.arc(o.sun[0], o.sun[1], 62, 0, TAU); c.fill(); }
    if (o.mo) moon(c, o.mo[0], o.mo[1], o.mo[3] || 84, o.mo[2]);
    if (o.gloom > 0) for (let i = 0; i < 6; i++) cloud(c, lerp(1500, 90 + i * 190, ease(o.gloom)) + Math.sin(t * 0.3 + i) * 14, 250 + (i % 3) * 96, 1.9, mix([96, 88, 120], [58, 62, 92], i / 6), 0.72 * o.gloom);
    c.fillStyle = K(q[5]); c.beginPath(); c.moveTo(-500, HY + 4); for (let x = -500; x <= W + 500; x += 20) c.lineTo(x, far(x + dx * 0.12)); c.lineTo(W + 500, HY + 4); c.closePath(); c.fill();
    c.strokeStyle = K(PALE, 0.28); c.lineWidth = 3; c.beginPath(); for (let x = -500; x <= W + 500; x += 20) c.lineTo(x, far(x + dx * 0.12)); c.stroke();
    for (const p of PINE) { const x = wrap(p.x - dx * 0.24, 2400, 500); if (x < W + 400) pine(c, x, near(x + dx * 0.24) + 12, p.h, K(mix(q[6], [0, 0, 0], 0.2))); }
    for (const [hx, w, lit] of HOME) { const x = wrap(hx - dx * 0.24, 2400, 500); if (x < W + 400) house(c, t, x, HY - 8, 0.62, (a === 'dawn' ? 0.25 : lit) * (o.homes === undefined ? 1 : o.homes), K(mix(q[6], [0, 0, 0], 0.35)), { w: w * 2.2, h: 62, roof: 52 }); }
    c.fillStyle = K(q[6]); c.beginPath(); c.moveTo(-500, HY + 6); for (let x = -500; x <= W + 500; x += 20) c.lineTo(x, Math.max(near(x + dx * 0.24), HY - 16)); c.lineTo(W + 500, HY + 6); c.closePath(); c.fill();
    // il ghiaccio
    const ig = c.createLinearGradient(0, HY, 0, 1420); ig.addColorStop(0, K(q[3])); ig.addColorStop(0.35, K(mix(q[3], q[4], 0.55))); ig.addColorStop(1, K(q[4])); c.fillStyle = ig; c.fillRect(-500, HY, W + 1000, 1500);
    c.fillStyle = K(mix(q[3], [255, 255, 255], 0.5), 0.8); c.beginPath(); c.moveTo(-500, HY - 10); for (let x = -500; x <= W + 500; x += 20) c.lineTo(x, HY - 12 + 7 * Math.sin((x + dx * 0.3) * 0.02)); for (let x = W + 500; x >= -500; x -= 20) c.lineTo(x, HY + 8 + 5 * Math.sin((x + dx * 0.3) * 0.013)); c.closePath(); c.fill();
    const lg = c.createLinearGradient(0, HY, 0, HY + 130); lg.addColorStop(0, K(q[6], 0.34)); lg.addColorStop(1, K(q[6], 0)); c.fillStyle = lg; c.fillRect(-500, HY + 6, W + 1000, 130);
    if (o.mo && o.mo[2] > 0) { const m = o.mo[4] === undefined ? 1 : o.mo[4]; for (let i = 0; i < 26; i++) { const y = HY + 14 + i * i * 0.66, ww = (26 + i * 5.4) * (0.7 + 0.3 * Math.sin(t * 1.7 + i * 1.9)); c.fillStyle = C(255, 240, 206, 0.34 * m * (1 - i / 34)); c.beginPath(); c.ellipse(o.mo[0] + Math.sin(t * 0.8 + i) * 6, y, ww, 3 + i * 0.28, 0, 0, TAU); c.fill(); } glow(c, o.mo[0], HY + 120, 360, [255, 232, 190], 0.22 * m); }
    for (const e of SCR) { const p = 0.06 + e.p * 0.94, y = HY + p * p * 520, x = wrap(e.x - dx * lerp(0.3, 1.1, p), 1900, 420), l = e.l * p; c.strokeStyle = K(PALE, 0.1 + 0.16 * p); c.lineWidth = 1 + 1.6 * p; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + e.c * p * 0.5, x + l, y + e.c * p * 0.2); c.stroke(); }
    for (const e of GLIT) { const p = 0.08 + e.p * 0.92, y = HY + p * p * 500, x = wrap(e.x - dx * lerp(0.3, 1.1, p), 1900, 420), al = Math.pow(0.5 + 0.5 * Math.sin(t * e.f + e.q), 4); c.fillStyle = C(255, 255, 255, 0.75 * al); c.beginPath(); c.arc(x, y, 1.4 + 2 * p, 0, TAU); c.fill(); }
  }
  // chi pattina: riflesso sul ghiaccio, lama, sciarpa al vento (v = velocità 0..1)
  function skater(c, t, x, y, s, who, o = {}) {
    const f = o.face || 1, v = o.v === undefined ? 0.6 : o.v, up = o.up || 0, her = who === 'her', col = her ? ACC : ROSE;
    const q = { kind: her ? 'gown' : 'tunic', top: her ? 'bun' : 'cap', trim: col, warm: o.warm || 0.35, face: f, head: o.head || 0, lean: o.lean || 0, arm: o.arm === undefined ? 30 : o.arm, armLen: o.armLen, sit: o.sit || 0, seed: her ? 1 : 2 };
    if (!o.noref) { c.save(); c.globalAlpha *= 0.2; c.translate(0, 2 * y + 8 * s); c.scale(1, -1); c.beginPath(); c.rect(x - 400 * s, y - 800 * s - 400 * up, 800 * s, 800 * s + 400 * up + 2); c.clip(); fig(c, t, x, y - up, s, q); c.restore(); }
    c.fillStyle = C(10, 14, 40, 0.3); c.beginPath(); c.ellipse(x, y + 6 * s, (her ? 104 : 60) * s * (1 - up / 300), 9 * s, 0, 0, TAU); c.fill();
    const fy = y - 12 * s - up; if (!o.sit) { c.strokeStyle = K(PALE, 0.95); c.lineWidth = 4.5 * s; c.lineCap = 'round'; for (const k of her ? [-16, 24] : [-20, 20]) { c.beginPath(); c.moveTo(x + f * (k - 26) * s, fy + 11 * s); c.lineTo(x + f * (k + 24) * s, fy + 11 * s); c.quadraticCurveTo(x + f * (k + 36) * s, fy + 10 * s, x + f * (k + 36) * s, fy + 2 * s); c.stroke(); } }
    fig(c, t, x, fy, s, q);
    const hh = lerp(1, 0.6, o.sit || 0), nx = x - f * 6 * s + (o.lean || 0) * D * 280 * s * f, ny = fy - 280 * s * hh; c.strokeStyle = K(col, 0.95); c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineWidth = 15 * s; c.beginPath(); c.moveTo(nx - f * 26 * s, ny); c.quadraticCurveTo(nx + f * 6 * s, ny + 12 * s, nx + f * 34 * s, ny - 2 * s); c.stroke();
    c.lineWidth = 12 * s; c.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12, px = nx - f * (20 + u * 128 * v) * s, py = ny + (u * 104 * (1 - v) + Math.sin(u * 5.5 - t * 7) * 15 * u * v) * s; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  }
  // due braccia che si incontrano a metà strada
  function hands(ax, ay, as, af, bx, by, bs, bf, k = 1) {
    const sa = [ax + af * 24 * as, ay - 262 * as], sb = [bx + bf * 24 * bs, by - 262 * bs], m = [(sa[0] + sb[0]) / 2, (sa[1] + sb[1]) / 2 + 34 * as];
    const ang = (p, s, f) => [Math.atan2((m[1] - p[1]) / s, f * (m[0] - p[0]) / s) / D, Math.hypot(m[0] - p[0], m[1] - p[1]) / s]; return [ang(sa, as, af), ang(sb, bs, bf), m];
  }
  // un solco di luce sul ghiaccio: P(u) punti, da u0 a u1
  function trail(c, P, u0, u1, a, col, w = 5) {
    if (u1 <= u0 || a <= 0) return; const n = Math.max(4, Math.ceil((u1 - u0) * 90)); c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [lw, al, cc] of [[w * 4.6, 0.16, col], [w * 2.2, 0.3, col], [w * 0.8, 0.95, [250, 252, 255]]]) { c.strokeStyle = K(cc, al * a); c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= n; i++) { const [x, y] = P(lerp(u0, u1, i / n)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore();
  }
  const spray = (c, t, x, y, f, a) => { for (let i = 0; i < 9; i++) { const u = (t * 1.9 + i / 9) % 1; c.fillStyle = C(240, 246, 255, 0.85 * a * (1 - u)); c.beginPath(); c.arc(x - f * (20 + u * 90), y - Math.sin(u * Math.PI) * (16 + (i % 4) * 9), 3.2 * (1 - u * 0.5), 0, TAU); c.fill(); } };
  const cam = (c, px, py, z, ty = py) => { c.translate(540, ty); c.scale(z, z); c.translate(-px, -py); };
  const veil = (c, a) => { if (a > 0) { c.fillStyle = C(6, 8, 24, a); c.fillRect(-900, -900, W + 1800, 4200); } };
  const sum = (f, s) => { let a = 0; const h = 0.05; for (let x = 0; x < s; x += h) a += f(x) * Math.min(h, s - x); return a; };
  // la coppia che scivola verso destra, mano nella mano
  function pair(c, t, x, y, o = {}) {
    const s = 0.84, hx = x - 112, mx = x + 112, up = o.up || 0, sw = Math.sin(t * 1.7) * 5, [ha, ma] = hands(hx, y - up - 10, s, 1, mx, y - 10 - (o.upm || 0), s, 1);
    for (const [k, col, yy] of [[hx, ACC, y + 4], [mx, ROSE, y - 2]]) trail(c, (u) => [k - 20 - u * 900, yy + Math.sin((k - u * 900 + (o.dx || 0)) * 0.009) * 7 * u * 3], 0, 1, 0.5 * (o.tr === undefined ? 1 : o.tr), col, 3.4);
    skater(c, t, mx, y, s, 'him', { v: o.v, arm: ma[0], armLen: ma[1], lean: o.lean || 4, head: o.headm || 0, warm: o.warm, up: o.upm || 0 }); skater(c, t, hx, y, s, 'her', { v: o.v, arm: ha[0], armLen: ha[1], lean: (o.lean || 4) + sw * 0.3, head: o.headh || 0, warm: o.warm, up });
    if (o.v > 0.3) { spray(c, t, hx, y, 1, o.v * (up > 8 ? 0 : 1)); spray(c, t + 0.3, mx, y, 1, o.v); }
  }
  const BX = 838, BY = 958;
  const bench = (c, x, y, s) => { c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(x - 120 * s, y - 92 * s, 240 * s, 18 * s); c.fillRect(x - 100 * s, y - 92 * s, 14 * s, 92 * s); c.fillRect(x + 86 * s, y - 92 * s, 14 * s, 92 * s); c.fillRect(x - 120 * s, y - 92 * s, 240 * s, 4 * s); c.fillStyle = K(PALE, 0.5); c.fillRect(x - 120 * s, y - 94 * s, 240 * s, 5 * s); };
  const bank = (c, x, y) => { c.fillStyle = C(198, 212, 240, 0.9); c.beginPath(); c.ellipse(x + 20, y + 4, 190, 22, 0, 0, TAU); c.fill(); c.fillStyle = C(228, 236, 252, 0.9); c.beginPath(); c.ellipse(x + 30, y - 2, 150, 14, 0, 0, TAU); c.fill(); };
  // il cerchio di lei, un po' storto
  const CP = (u) => { const a = 96 * D + u * TAU, w = 1 + 0.06 * Math.sin(a * 2 + 0.6) + 0.035 * Math.sin(a * 3); return [446 + Math.cos(a) * 236 * w, 1112 + Math.sin(a) * 104 * w]; };
  const turn = (v) => (v < 0 ? -1 : 1) * Math.max(0.5, Math.min(1, Math.abs(v) * 2.6));
  function alone(c, t, u, o = {}) { const [x, y] = CP(u), a = 96 * D + u * TAU, f = u > 0 ? turn(-Math.sin(a)) : -1, s = dep(y) * 1.0; skater(c, t, x, y, s, 'her', { face: o.face || f, v: o.v === undefined ? 0.8 : o.v, arm: o.arm === undefined ? 4 + Math.sin(t * 1.6) * 12 : o.arm, lean: o.lean === undefined ? 5 : o.lean, head: o.head || 0, warm: o.warm || 0.5 }); if ((o.v || 0) > 0.4) spray(c, t, x, y, Math.sign(f), 0.9 * s); }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), sad = lerp(l1, d, 0.44), gl = ease(prog(s, sad - 0.3, sad + 1.3)), fly = ease(prog(s, l1 - 0.2, l1 + 0.7)) * (1 - gl);
      const dx = sum((x) => 250 + 260 * ease(prog(x, l1 - 0.3, l1 + 0.6)) - 440 * ease(prog(x, sad - 0.2, sad + 1.4)), s), j = prog(s, l1 + 0.45, l1 + 1.75), up = Math.sin(j * Math.PI) * 120;
      cam(c, 540, 1060, lerp(1.0, 1.12, ease(prog(s, 0, d))), 1050); lake(c, t, 'dusk', 'grey', gl, { dx, stars: 0.35, gloom: gl, sun: gl < 0.02 ? [300 - dx * 0.02, 690] : undefined });
      pair(c, t, 540 + Math.sin(s * 0.7) * 16, 1216, { dx, up, upm: up * 0.16, v: lerp(0.72 + 0.28 * fly, 0.08, gl), lean: lerp(5 + 3 * fly, -2, gl), headm: lerp(-4 - 12 * fly, 17, gl), headh: lerp(-4 - 12 * fly, 14, ease(prog(s, sad + 0.5, sad + 1.8))), warm: lerp(0.4 + 0.5 * fly, 0.05, gl), tr: 1 - 0.7 * gl });
      if (fly > 0) for (let i = 0; i < 16; i++) { const u = (t * 0.8 + i / 16) % 1, x = 470 - u * 430 + Math.sin(i * 7) * 50, y = 1010 + Math.sin(i * 3.1) * 170 - up * 0.4; glow(c, x, y, 22, ACC, 0.6 * fly * Math.sin(u * Math.PI)); c.fillStyle = C(255, 255, 255, fly * Math.sin(u * Math.PI)); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
      if (gl > 0) { snow(c, t, 0.5 * gl, -30, 0.6 * gl); }
    },
    p2(c, t, s, d) {
      const n = 3, q = clamp(s / d, 0, 0.9999) * n, i = Math.floor(q), u = q - i, rise = ease(prog(u, 0.0, 0.75)), mood = [0, 1, 2], look = ease(prog(s, 0.2, 1.3));
      const ch = (k) => ease(prog(q, k - 0.12, k + 0.12)), sunny = 1 - ch(1), rain = ch(2), cl = ch(1), his = lerp(-8, lerp(8, 20, rain), cl), lag = (k) => ease(prog(q, k + 0.1, k + 0.4)), hers = lerp(-8, lerp(8, 18, lag(2)), lag(1));
      cam(c, lerp(520, 556, ease(prog(s, 0, d))), 950, lerp(1.3, 1.52, ease(prog(s, 0, d))), 720); lake(c, t, 'dawn', 'dawn', 0, { sun: [300, lerp(790, 560, rise)], homes: 0.6 });
      bank(c, 540, GY + 26); c.fillStyle = C(214, 224, 246); c.fillRect(-500, GY + 22, W + 1000, 700);
      const s0 = 0.98; skater(c, t, 384, GY + 14, s0, 'her', { v: 0.12, arm: 62, head: lerp(-10, hers, look), lean: 2, warm: 0.3, noref: 1 }); skater(c, t, 704, GY + 14, s0, 'him', { face: -1, v: 0.12, arm: lerp(40, 68, cl), head: his, warm: 0.3, noref: 1 });
      // il tempo che fa sopra la testa di lui, e che passa a lei
      const em = (x, y, k, a, sn, r) => { c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * 5); c.scale(k, k); if (sn > 0) { glow(c, 0, 0, 120, [255, 206, 110], 0.7 * sn * a); c.strokeStyle = C(255, 214, 120, sn * a); c.lineWidth = 7; c.lineCap = 'round'; for (let j = 0; j < 10; j++) { const an = j * TAU / 10 + t * 0.4; c.beginPath(); c.moveTo(Math.cos(an) * 48, Math.sin(an) * 48); c.lineTo(Math.cos(an) * 68, Math.sin(an) * 68); c.stroke(); } c.fillStyle = C(255, 228, 150, sn * a); c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill(); }
        if (sn < 1) { cloud(c, 0, 0, 0.86, mix([92, 102, 140], [48, 54, 92], r), (1 - sn) * a); if (r > 0) for (let j = 0; j < 9; j++) { const uu = (t * 1.5 + j * 0.37) % 1; c.strokeStyle = C(70, 100, 180, r * a * (1 - uu)); c.lineWidth = 4.5; c.beginPath(); c.moveTo(-62 + j * 15, 40 + uu * 66); c.lineTo(-66 + j * 15, 58 + uu * 66); c.stroke(); } } c.restore(); };
      em(712, 772, 1, 1, sunny, rain); em(366, 800, 0.6, 0.9 * ease(prog(s, 1.2, 2.0)), 1 - lag(1), lag(2));
      for (let j = 0; j < 7; j++) { const uu = (t * 0.45 + j / 7) % 1, x = lerp(640, 430, uu), y = 800 - Math.sin(uu * Math.PI) * 46, al = Math.sin(uu * Math.PI) * look; c.fillStyle = K(mix([255, 196, 96], [64, 84, 150], cl), 0.9 * al); c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fill(); }
      for (let k = 1; k < n; k++) { const b = 1 - Math.min(1, Math.abs(q - k) / 0.1); if (b > 0) { c.fillStyle = C(10, 16, 48, 0.62 * ease(b)); c.fillRect(-900, -900, W + 1800, 4200); } }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), let_ = ease(prog(s, 0.9, 1.5)), gone = ease(prog(s, 1.3, l1 - 0.2)), seat = ease(prog(s, l1 - 0.5, l1 + 0.3)), wide = ease(prog(s, 1.2, l1 + 1.6)), [x0, y0] = CP(0);
      const px = lerp(x0 + 224, BX, gone), py = lerp(y0, BY, gone), ms = lerp(0.84, 0.52, gone), a0 = eout(prog(s, -0.4, 1.2)), sl = (1 - a0) * -150, try_ = prog(s, l1 + 1.4, d), wob = Math.sin(s * 6.5) * 5 * ease(prog(s, l1 + 1.4, l1 + 2)) * (1 - 0.5 * try_);
      cam(c, lerp(560, 540, wide), lerp(1080, 1000, wide), lerp(1.3, 1.0, wide), lerp(1020, 1000, wide)); lake(c, t, 'dusk', 'night', ease(prog(s, 0, d)) * 0.92, { stars: 0.3 + 0.6 * ease(prog(s, 1, d)) });
      bank(c, BX, BY); bench(c, BX, BY, 0.52);
      const [ha, ma] = hands(x0 + sl, y0, 0.84, 1, px + sl, py, ms, 1), hold = 1 - let_;
      const him = () => { if (seat < 1) skater(c, t, px + sl, py, ms, 'him', { face: 1, v: 0.5 * (1 - seat), arm: lerp(40, ma[0], hold), armLen: lerp(112, ma[1], hold), lean: 3, head: 10, warm: 0.2 }); if (seat > 0) { c.save(); c.globalAlpha *= seat; sitHim(c, t, 12, 0.1); c.restore(); } };
      him(); skater(c, t, x0 + sl, y0, 0.84, 'her', { face: 1, v: lerp(0.5, 0.06, let_), arm: lerp(lerp(8, 52, ease(prog(s, l1, l1 + 1.4))), ha[0], hold) + wob * 2, armLen: lerp(116, ha[1], hold), lean: lerp(3, 0, let_) + wob, head: lerp(0, 12, ease(prog(s, l1, l1 + 1.2))), warm: 0.15 });
      snow(c, t, 0.35 * wide, -14, 0.6 * wide); veil(c, 0.14 * wide);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), mo = ease(prog(s, -0.2, 3.4)), u = prog(s, 2.0, l2 - 0.3), v = ease(prog(s, 1.9, 3.0)), uu = (u < 1 ? Math.pow(u, 1.25) : 1) + Math.max(0, s - l2 + 0.3) * 0.11, zo = ease(prog(s, l2 - 0.3, l2 + 1.6)), tu = ease(prog(s, 0.9, 1.9));
      cam(c, lerp(540, 800, zo), lerp(1000, 905, zo), lerp(1.0, 1.72, zo), lerp(1000, 900, zo)); lake(c, t, 'dusk', 'night', 0.92 + 0.08 * mo, { stars: 0.9, mo: [372, lerp(850, 420, mo), 1, 92, mo] });
      bank(c, BX, BY); bench(c, BX, BY, 0.52); trail(c, CP, 0, Math.min(1, uu), 1, ACC, 5.4); if (uu > 1) trail(c, CP, 0, uu - 1, 0.8, ACC, 5.4);
      const far = CP(uu)[1] < BY; if (!far) sitHim(c, t, lerp(12, -14, ease(prog(s, l1, l2 + 0.6))), 0.15 + 0.85 * zo);
      if (uu <= 0.0001) { const [x, y] = CP(0); skater(c, t, x, y, 0.84, 'her', { face: lerp(1, -1, tu) < 0 ? -Math.max(0.3, Math.abs(1 - 2 * tu)) : Math.max(0.3, Math.abs(1 - 2 * tu)), v: 0.06, arm: lerp(52, 24, tu), lean: 0, head: lerp(12, -12, ease(prog(s, 0.3, 1.5))), warm: 0.15 + 0.5 * mo }); }
      else alone(c, t, uu, { v: 0.2 + 0.7 * v, lean: 2 + 5 * v, warm: 0.5 + 0.3 * u, head: -4 - 6 * u });
      if (far) sitHim(c, t, -14, 1);
      if (zo > 0) { glow(c, BX, BY - 130, 190, ROSE, 0.42 * zo); }
      snow(c, t, 0.22 * (1 - zo), -14, 0.5);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), cut = l1 - 0.35;
      if (s < cut) { const dx = 900 + s * 330; cam(c, 540, 1060, 1.06, 1050); lake(c, t, 'dusk', 'night', 0.3, { dx, stars: 0.5 }); pair(c, t, 540 + Math.sin(s) * 14, 1216, { dx, v: 0.85, lean: 5, headm: -8, headh: -8, warm: 0.7 }); veil(c, ease(prog(s, cut - 0.4, cut))); }
      else { rings(c, t, s - cut); veil(c, 1 - ease(prog(s, cut, cut + 0.5))); }
    },
    cta(c, t, s, d) { rings(c, t, t - (sc.p5.start + lin('p5', 1) - 0.35)); },
  };
  // lui seduto sulla panca: busto sopra il sedile, cosce in avanti, gambe giù fino alle lame
  function sitHim(c, t, head, warm) {
    const s = 0.56, sy = BY - 46; c.save(); c.beginPath(); c.rect(BX - 200, sy - 320, 400, 324); c.clip(); skater(c, t, BX + 8, sy + 126 * s, s, 'him', { face: -1, v: 0.08, arm: 58, head, warm, noref: 1 }); c.restore();
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 24 * s; for (const k of [0, 16]) { c.beginPath(); c.moveTo(BX + 14, sy - 6); c.lineTo(BX - 40 - k, sy - 4); c.lineTo(BX - 46 - k, BY + 4); c.stroke(); } c.strokeStyle = K(PALE, 0.95); c.lineWidth = 2.6; c.beginPath(); c.moveTo(BX - 76, BY + 12); c.lineTo(BX - 36, BY + 12); c.stroke();
  }
  // i due cerchi: ciascuno il suo, poi si toccano; q = secondi dall'inizio del disegno
  const RG = [[358, -1], [722, 1]], RXX = 182, RYY = 84, CYY = 1112;
  function rings(c, t, q) {
    const l1 = lin('p5', 1), l2 = lin('p5', 2), T1 = Math.max(2.6, (l2 - l1) * 0.66), dr = Math.pow(prog(q, 0.3, T1), 1.0), meet = ease(prog(q, T1, T1 + 0.9)), mo = ease(prog(q, 0, T1)), up = 205 * ease(prog(t, sc.p5.end - 1.5, sc.p5.end + 1.2)), back = ease(prog(t, sc.p5.end - 2, sc.p5.end + 8));
    c.save(); cam(c, 540, 1000, lerp(1.0, 0.9, back), 1000 - up); lake(c, t, 'dusk', 'night', 0.45 + 0.5 * mo, { stars: 0.6 + 0.4 * mo, mo: [540, lerp(560, 430, mo), 1, 96, 0.4 + 0.6 * mo] });
    const wa = ease(prog(t, sc.p5.end - 0.5, sc.p5.end + 2)); if (wa > 0) chart(c, t, q, 540, 430, 300, { alpha: 0.26 * wa, hi: 0.6 });
    // gente lontana che pattina
    for (let i = 0; i < 4; i++) { const a = t * (0.22 + i * 0.05) + i * 1.7, x = 540 + Math.cos(a) * (300 + i * 46), y = HY + 50 + i * 10 + Math.sin(a) * 16; fig(c, t, x, y, 0.15 + i * 0.01, { kind: ['tunic', 'gown', 'robe', 'gown'][i], top: ['cap', 'bun', 'hood', 'scarf'][i], face: Math.sin(a) > 0 ? -1 : 1, arm: 10, lean: 5, warm: 0.5 }); }
    const PT = (i, a) => [RG[i][0] + Math.cos(a) * RXX, CYY + Math.sin(a) * RYY], OP = 1.12, SPAN = TAU - 2 * OP, A0 = (i, u) => (i === 0 ? OP + u * SPAN : Math.PI - OP - u * SPAN), cl = meet * OP / SPAN;   // ognuno parte dal davanti e si allontana; alla fine i due solchi si chiudono da soli e si toccano
    for (const i of [0, 1]) trail(c, (u) => PT(i, A0(i, u)), -cl, dr + cl, 1, i ? ROSE : ACC, 5);
    if (meet > 0) { const pu = 0.5 + 0.5 * Math.sin(t * 2.2); glow(c, 540, CYY, 150 + 30 * pu, [255, 240, 210], 0.55 * meet); for (let i = 0; i < 2; i++) { const a = t * 0.9 * (i ? -1 : 1) + (i ? 0 : Math.PI), [x, y] = PT(i, a); glow(c, x, y, 46, i ? ROSE : ACC, 0.9 * meet); } }
    const pos = [0, 1].map((i) => { const a = A0(i, dr), [x, y] = PT(i, a), vx = (i === 0 ? -1 : 1) * Math.sin(a), tx = 540 + (i ? 104 : -104); return { x: lerp(x + (i ? 1 : -1) * 0, tx, meet), y: lerp(y, CYY + 6, meet), f: meet > 0.05 ? (i ? -1 : 1) : turn(vx) }; });
    const ss = pos.map((p) => dep(p.y) * 1.02), [ha, ma] = hands(pos[0].x, pos[0].y, ss[0], 1, pos[1].x, pos[1].y, ss[1], -1), sway = Math.sin(t * 1.3) * 1.6 * meet, od = pos[0].y < pos[1].y ? [0, 1] : [1, 0];
    for (const i of od) { const p = pos[i], h = i ? ma : ha; skater(c, t, p.x, p.y, ss[i], i ? 'him' : 'her', { face: p.f, v: lerp(0.85, 0.2, meet), arm: lerp(6, h[0], meet), armLen: lerp(116, h[1], meet), lean: lerp(5, sway, meet), head: -6, warm: 0.6 + 0.4 * meet }); if (meet < 0.5 && dr > 0) spray(c, t, p.x, p.y, Math.sign(p.f), 0.8 * ss[i]); }
    for (let i = 0; i < 20; i++) { const u = (t * 0.06 + i / 20) % 1, x = 120 + (i * 173) % 840 + Math.sin(t * 0.7 + i) * 24, y = 1180 - u * 620; c.fillStyle = C(255, 246, 226, 0.7 * mo * Math.sin(u * Math.PI)); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
    c.restore();
  }
  // motivo: uno specchio di ghiaccio con due cerchi di luce che si toccano, e le due piccole figure che li percorrono
  function motif(c, t, x, y, s, b, lit, ghost) {
    s *= 1.28; const cy = y - 172 * s, rx = 156 * s, ry = 92 * s, px = 372 * s, py = 176 * s;
    const pond = () => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, w = 1 + 0.035 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 5); i ? c.lineTo(x + Math.cos(a) * px * w, cy + Math.sin(a) * py * w) : c.moveTo(x + Math.cos(a) * px * w, cy + Math.sin(a) * py * w); } c.closePath(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; pond(); c.stroke(); for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * rx, cy, rx, ry, 0, 0, TAU); c.stroke(); } c.setLineDash([]); }
    if (b <= 0) return; if (lit > 0) glow(c, x, cy, 620 * s, ACC, 0.3 * lit);
    c.save(); c.globalAlpha *= clamp(b * 1.6); const g = c.createLinearGradient(0, cy - py, 0, cy + py); g.addColorStop(0, K(mix([92, 120, 184], [136, 176, 232], lit))); g.addColorStop(1, K(mix([48, 66, 128], [60, 92, 168], lit))); c.fillStyle = g; pond(); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 3.5; c.stroke(); c.restore();
    const k = ease(clamp(b * 1.25 - 0.2)), PT = (i, a) => [x + (i ? 1 : -1) * rx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    for (const i of [0, 1]) { const a0 = i ? 0 : Math.PI, dir = i ? 1 : -1, sp = a0 + dir * (k * TAU + t * 0.55); trail(c, (u) => PT(i, a0 + dir * u * TAU), 0, k, (0.55 + 0.45 * lit) * clamp(b * 2), i ? ROSE : ACC, 4.2); if (k > 0.02) { const [fx, fy] = PT(i, sp), vx = -Math.sin(sp) * dir; if (lit > 0) glow(c, fx, fy - 30 * s, 110 * s, i ? ROSE : ACC, 0.6 * lit); c.save(); c.globalAlpha *= clamp(b * 2); fig(c, t, fx, fy, 0.34 * s * 1.25, { kind: i ? 'tunic' : 'gown', top: i ? 'cap' : 'bun', trim: i ? ROSE : ACC, face: turn(vx), arm: 4, lean: 5, warm: 0.5 + 0.5 * lit }); c.restore(); } }
    if (lit > 0) { const pu = 0.85 + 0.15 * Math.sin(t * 3); glow(c, x, cy, 170 * s * pu, [255, 242, 214], 0.95 * lit); c.fillStyle = C(255, 250, 232, lit); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.2, r = (i % 2 ? 7 : 26 * pu) * s * 1.3; c.lineTo(x + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
