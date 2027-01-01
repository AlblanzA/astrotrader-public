/* Parabola della Luna in casa 8 — «La guida della grotta».
   Scene proprie: p1 la montagna di notte con la bocca della grotta, poi dentro, la fila di viandanti che si tengono per mano al buio; p2 i segreti come falene di luce che si posano sulla sua veste,
   poi la svolta davanti a cui affretta il passo; p3 la sala chiusa con la lampada spenta e il ricordo della madre, lei ferma sulla soglia; p4 la bambina le tiene la mano, entrano, la lampada si accende
   e la sala si riempie di cristalli; p5 la fila con la lampada che si ferma alla svolta, poi la sala con la luna nell'apertura della volta; cta la sala da più lontano.
   Motivo: il geode, una pietra scura che dentro è piena di cristalli accesi attorno a una fiammella. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, pine } = A;
  const R = rng(8808), GY = 1250, WARM = [255, 206, 138], ICE = [158, 196, 255], VIO = [186, 150, 255], PALE = [224, 230, 255];
  const K = (c, a = 1) => C(c[0], c[1], c[2], a), mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const wrap = (x, m, o = 0) => ((x % m) + m) % m - o;
  const teeth = (n, step, h0, h1) => Array.from({ length: n }, (_, i) => ({ x: i * step + R() * step * 0.6, w: 34 + R() * 46, h: h0 + R() * h1, b: (R() - 0.5) * 16 }));
  const T1 = teeth(20, 110, 120, 260), T2 = teeth(16, 140, 60, 210), G1 = teeth(18, 120, 40, 130), G2 = teeth(13, 180, 20, 60), PEB = Array.from({ length: 40 }, () => ({ x: R() * 1600, y: 14 + R() * 96, r: 3 + R() * 6 }));
  const DROP = Array.from({ length: 9 }, () => ({ x: R() * 1500, p: R(), v: 0.22 + R() * 0.14 }));
  // i cristalli della sala: lungo il bordo della cavità, con la punta verso l'interno
  const CX = 560, CY = 800, RX = 450, RY = 560, HUE = [ACC, VIO, ICE, ACC, [255, 206, 214]];
  const rim = (a) => { const w = 1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 11 + 2); return [CX + Math.cos(a) * RX * w, Math.min(GY, CY + Math.sin(a) * RY * w)]; };
  const CRY = []; for (let i = 0; i < 34; i++) { const a = lerp(-204, 24, i / 33) * D + (R() - 0.5) * 0.05; if (Math.abs(a + Math.PI / 2) < 0.24) continue; const [x, y] = rim(a), n = 2 + Math.floor(R() * 2); for (let k = 0; k < n; k++) CRY.push({ x: x + Math.cos(a) * 16, y: y + Math.sin(a) * 16, a: Math.atan2(CY + 60 - y, CX - x) + (k - (n - 1) / 2) * 0.42 + (R() - 0.5) * 0.2, l: 70 + R() * 120 * (k === 0 ? 1 : 0.7), w: 15 + R() * 15, h: Math.floor(R() * 5), p: R() * TAU }); }
  const FLO = Array.from({ length: 9 }, (_, i) => ({ x: [170, 214, 250, 800, 846, 890, 940, 968, 140][i], y: GY + 8, a: (-90 + (R() - 0.5) * 50) * D, l: 50 + R() * 90, w: 14 + R() * 12, h: i % 5, p: R() * TAU })), ALL = CRY.concat(FLO);
  function crystal(c, t, q, k, s = 1) {
    const col = HUE[q.h], tw = 0.82 + 0.18 * Math.sin(t * 1.7 + q.p), w = q.w * s, l = q.l * s; c.save(); c.translate(q.x, q.y); c.rotate(q.a);
    if (k > 0.05) glow(c, l * 0.6, 0, l * 1.15, col, 0.24 * k * tw);
    const dark = [40, 42, 84], a = mix(dark, mix(col, [255, 255, 255], 0.3), k * 0.95 * tw), b = mix([26, 27, 60], mix(col, [60, 30, 90], 0.45), k * 0.9);
    c.fillStyle = K(b); c.beginPath(); c.moveTo(-10, -w); c.lineTo(l * 0.74, -w); c.lineTo(l, 0); c.lineTo(l * 0.74, w); c.lineTo(-10, w); c.closePath(); c.fill();
    c.fillStyle = K(a); c.beginPath(); c.moveTo(-10, -w); c.lineTo(l * 0.74, -w); c.lineTo(l, 0); c.lineTo(l * 0.7, w * 0.18); c.lineTo(-10, w * 0.18); c.closePath(); c.fill();
    c.strokeStyle = K(mix([74, 78, 134], [255, 250, 250], k), 0.35 + 0.4 * k); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-10, w * 0.18); c.lineTo(l * 0.7, w * 0.18); c.lineTo(l, 0); c.moveTo(l * 0.7, w * 0.18); c.lineTo(l * 0.74, w); c.stroke(); c.restore();
  }
  // la lampada a olio della madre: base d'ottone, vetro panciuto, anello
  function lamp(c, t, x, y, s, lit, o = {}) {
    const fl = 0.9 + 0.1 * Math.sin(t * 8) * Math.sin(t * 4.7); if (lit > 0) { glow(c, x, y - 52 * s, (o.r || 420) * s, WARM, 0.42 * lit * fl); glow(c, x, y - 52 * s, 110 * s, [255, 238, 200], 0.6 * lit * fl); }
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round'; const br = mix([92, 78, 84], [232, 186, 104], 0.25 + 0.75 * lit);
    c.strokeStyle = K(br); c.lineWidth = 4; c.beginPath(); c.arc(0, -108, 13, 0, TAU); c.stroke();
    c.fillStyle = lit > 0 ? K(mix([60, 64, 110], [255, 226, 160], lit), 0.35 + 0.35 * lit) : C(96, 104, 156, 0.4); c.beginPath(); c.moveTo(-13, -28); c.bezierCurveTo(-36, -44, -28, -76, -12, -88); c.lineTo(12, -88); c.bezierCurveTo(28, -76, 36, -44, 13, -28); c.closePath(); c.fill(); c.strokeStyle = K(PALE, 0.55); c.lineWidth = 2; c.stroke();
    if (lit > 0) { c.fillStyle = C(255, 246, 214, lit); c.beginPath(); c.moveTo(0, -76 - 5 * fl * lit); c.quadraticCurveTo(11, -50, 0, -38); c.quadraticCurveTo(-11, -50, 0, -76 - 5 * fl * lit); c.fill(); }
    c.fillStyle = K(br); c.fillRect(-14, -96, 28, 9); c.beginPath(); c.moveTo(-15, -30); c.lineTo(15, -30); c.lineTo(20, -18); c.quadraticCurveTo(36, -12, 32, 0); c.lineTo(-32, 0); c.quadraticCurveTo(-36, -12, -20, -18); c.closePath(); c.fill(); c.restore();
  }
  // una falena di luce: un segreto detto al buio
  function moth(c, t, x, y, s, a, p = 0) { if (a <= 0) return; const f = 0.45 + 0.55 * Math.abs(Math.sin(t * 7 + p)); glow(c, x, y, 34 * s, PALE, 0.5 * a); c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3 + p) * 0.3); c.fillStyle = C(236, 240, 255, 0.92 * a); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k * 16 * s * f, -17 * s, k * 19 * s * f, -3 * s); c.quadraticCurveTo(k * 12 * s * f, 4 * s, k * 9 * s * f, 12 * s); c.closePath(); c.fill(); } c.restore(); }
  const tooth = (c, x, y, w, h, b, dir) => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.25, y + dir * h * 0.35, x + b, y + dir * h); c.quadraticCurveTo(x + w * 0.25, y + dir * h * 0.35, x + w, y); c.closePath(); c.fill(); };
  // il corridoio della grotta che scorre: warm = luce della lampada portata a mano, in (lx, ly)
  function cave(c, t, dx, o = {}) {
    const w = o.warm || 0, g = c.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, K(mix([10, 11, 30], [24, 16, 36], w))); g.addColorStop(0.55, K(mix([44, 50, 108], [92, 66, 104], w))); g.addColorStop(0.9, K(mix([30, 34, 80], [70, 48, 78], w))); c.fillStyle = g; c.fillRect(-300, -300, W + 600, 2500);
    for (let i = 0; i < 3; i++) glow(c, wrap(260 + i * 620 - dx * 0.25, 1860, 300), 820 + i * 40, 420, [96, 110, 210], 0.2 * (1 - w * 0.5));
    c.fillStyle = K(mix([27, 30, 70], [56, 38, 66], w)); for (const q of T1) tooth(c, wrap(q.x - dx * 0.4, 2200, 300), 150, q.w, q.h + 90, q.b, 1); c.fillRect(-300, -300, W + 600, 452); for (const q of G1) tooth(c, wrap(q.x - dx * 0.4, 2160, 300), GY + 10, q.w * 1.1, q.h + 60, q.b, -1);
    if (o.arch !== undefined) arch(c, t, o.arch, o.archGlow || 0);
    if (w > 0) glow(c, o.lx, o.ly, 620, WARM, 0.34 * w);
    c.fillStyle = K(mix([15, 16, 42], [32, 22, 42], w)); for (const q of T2) tooth(c, wrap(q.x - dx, 2240, 300), 90, q.w * 1.2, q.h + 60, q.b, 1); c.fillRect(-300, -300, W + 600, 392);
    c.fillStyle = K(mix([17, 18, 46], [40, 28, 50], w)); c.fillRect(-300, GY, W + 600, 1200); for (const q of G2) tooth(c, wrap(q.x - dx, 2340, 300), GY + 4, q.w, q.h, q.b, -1); c.fillStyle = K(mix(PALE, WARM, w), 0.2); c.fillRect(-300, GY, W + 600, 3); for (const p of PEB) { c.beginPath(); c.ellipse(wrap(p.x - dx, 1600, 200), GY + p.y, p.r * 1.6, p.r * 0.7, 0, 0, TAU); c.fill(); }
    for (const q of DROP) { const u = (t * q.v + q.p) % 1, x = wrap(q.x - dx, 1500, 200), y = 300 + u * u * (GY - 300); c.fillStyle = K(PALE, 0.55); c.beginPath(); c.ellipse(x, y, 2.4, 8, 0, 0, TAU); c.fill(); if (u < 0.16) { const e = u / 0.16; c.strokeStyle = K(PALE, 0.4 * (1 - e)); c.lineWidth = 2; c.beginPath(); c.ellipse(x, GY + 12, 30 * e, 8 * e, 0, 0, TAU); c.stroke(); } }
  }
  // la svolta: l'apertura laterale che porta alla sala chiusa
  function arch(c, t, x, gl) { const p = (w, h) => { c.beginPath(); c.moveTo(x - w, GY + 4); c.bezierCurveTo(x - w * 1.12, GY - h * 0.6, x - w * 0.7, GY - h, x + w * 0.05, GY - h * 1.02); c.bezierCurveTo(x + w * 0.8, GY - h * 0.96, x + w * 1.1, GY - h * 0.5, x + w, GY + 4); c.closePath(); }; c.fillStyle = C(20, 21, 54); p(172, 560); c.fill(); c.strokeStyle = K(PALE, 0.16); c.lineWidth = 3; c.stroke(); c.fillStyle = C(4, 4, 14); p(136, 510); c.fill(); if (gl > 0) { c.save(); p(136, 510); c.clip(); glow(c, x, GY - 200, 380, ACC, 0.75 * gl); glow(c, x, GY - 120, 240, WARM, 0.5 * gl); for (let i = 0; i < 7; i++) crystal(c, t, { x: x - 130 + i * 43, y: GY - 440 + Math.abs(i - 3) * 62, a: (90 + (i - 3) * 14) * D, l: 84, w: 13, h: i % 5, p: i }, gl); c.restore(); } else glow(c, x, GY - 210, 130, ACC, 0.07 + 0.04 * Math.sin(t * 2)); }
  const arm = (x, s, f, a) => [x + f * s * (24 + Math.cos(a * D) * 116), GY - s * (250 - Math.sin(a * D) * 116)];
  const TR = [['tunic', 'cap', 0.8, [158, 196, 255]], ['gown', 'bun', 0.74, [255, 206, 138]], ['robe', 'hood', 0.8, [186, 150, 255]]];
  // la fila: la guida davanti con la mano tesa indietro, i viandanti in catena
  function line(c, t, gx, go, ph, o = {}) {
    for (let i = TR.length - 1; i >= 0; i--) { const q = TR[i]; fig(c, t, gx - 152 - i * 142, GY, q[2], { kind: q[0], top: q[1], trim: q[3], arm: 24 + Math.sin(ph * 0.5 + i) * 5, walk: go, phase: ph + i * 1.3, warm: o.warm || 0.15, seed: i, head: o.look ? -6 : 0 }); }
    if (o.gx) gx = o.gx;
    fig(c, t, gx, GY, 0.86, { kind: 'gown', top: 'scarf', trim: ACC, arm: o.lamp ? 18 : 148, walk: o.gx > 651 && o.gx < 773 ? 1 : go, phase: ph + 2, warm: o.warm || 0.35, head: o.head || 0, lean: o.lean || 0, face: o.face || 1 });
    if (o.lamp) { const [hx, hy] = arm(gx, 0.86, o.face || 1, 18); lamp(c, t, hx, hy + 110, 0.86, 1, { r: 560 }); }
  }
  // la sala: k = quanta luce (si allarga dalla lampada), mo = luna nell'apertura della volta
  function room(c, t, k, o = {}) {
    const LX = 700, LY = 1066; c.fillStyle = K(mix([9, 9, 26], [30, 20, 42], k)); c.fillRect(-400, -500, W + 800, 2900);
    const path = () => { c.beginPath(); for (let i = 0; i <= 80; i++) { const [x, y] = rim(i / 80 * TAU); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
    const g = c.createRadialGradient(LX, LY - 60, 20, CX, CY, 700); g.addColorStop(0, K(mix([48, 54, 112], [214, 138, 132], k))); g.addColorStop(0.5, K(mix([34, 38, 86], [116, 68, 122], k))); g.addColorStop(1, K(mix([20, 22, 56], [52, 34, 84], k))); path(); c.fillStyle = g; c.fill();
    // l'apertura nella volta: il cielo, e la luna quando arriva
    c.save(); c.beginPath(); c.ellipse(CX, 268, 92, 74, 0, 0, TAU); c.fillStyle = C(10, 14, 44); c.fill(); c.strokeStyle = K(PALE, 0.25); c.lineWidth = 3; c.stroke(); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = K(PALE, 0.5 + 0.4 * Math.sin(t * 2 + i)); c.beginPath(); c.arc(CX - 76 + i * 19, 232 + (i * 37) % 76, 2, 0, TAU); c.fill(); } if (o.mo > 0) moon(c, CX + lerp(150, 0, o.mo), 268, 52, 1); c.restore();
    if (o.mo > 0) { const b = c.createLinearGradient(0, 300, 0, GY); b.addColorStop(0, K(PALE, 0.34 * o.mo)); b.addColorStop(1, K(PALE, 0.03 * o.mo)); c.fillStyle = b; c.beginPath(); c.moveTo(CX - 70, 300); c.lineTo(CX + 70, 300); c.lineTo(CX + 250, GY); c.lineTo(CX - 250, GY); c.closePath(); c.fill(); }
    for (const q of ALL) crystal(c, t, q, ease(clamp(k * 2.1 - Math.hypot(q.x - LX, q.y - LY) / 900)));
    c.fillStyle = K(mix([13, 14, 38], [44, 28, 54], k)); c.fillRect(-400, GY, W + 800, 1400); c.fillStyle = K(mix(PALE, WARM, k), 0.22); c.fillRect(-400, GY, W + 800, 3); for (const p of PEB) { c.beginPath(); c.ellipse(p.x - 200, GY + p.y, p.r * 1.6, p.r * 0.7, 0, 0, TAU); c.fill(); }
    // la pietra con la lampada
    c.fillStyle = K(mix([22, 23, 54], [62, 40, 66], k)); c.beginPath(); c.moveTo(LX - 86, GY + 4); c.lineTo(LX - 66, LY + 12); c.quadraticCurveTo(LX, LY - 8, LX + 70, LY + 10); c.lineTo(LX + 96, GY + 4); c.closePath(); c.fill(); c.strokeStyle = K(mix(PALE, WARM, k), 0.3); c.lineWidth = 2.5; c.stroke();
    if (!o.nolamp) lamp(c, t, LX, LY + 4, 1.0, o.lit || 0, { r: 700 });
    if (!(o.lit > 0)) { c.strokeStyle = K(PALE, 0.28); c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(LX + 14, LY - 92 + i * 14); c.quadraticCurveTo(LX + 34, LY - 66 + i * 12, LX + 60 - i * 3, LY + 6); c.stroke(); } }
    for (let i = 0; i < 26; i++) { const u = (t * 0.03 * (1 + (i % 3)) + i / 26) % 1, x = 170 + (i * 137) % 780 + Math.sin(t * 0.6 + i) * 20, y = GY - 60 - u * 880; c.fillStyle = K(mix(ICE, WARM, k), (0.18 + 0.5 * k) * Math.sin(u * Math.PI)); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
  }
  const cam = (c, px, py, z, ty = py) => { c.translate(540, ty); c.scale(z, z); c.translate(-px, -py); };
  const veil = (c, a) => { if (a > 0) { c.fillStyle = C(4, 4, 14, a); c.fillRect(-900, -900, W + 1800, 4200); } };
  const V = 130, NEST = [[-58, 40], [22, 62], [-20, 96], [60, 34], [-44, 118], [14, 138], [44, 104], [-8, 30], [-26, 168], [30, 176], [-70, 72], [72, 66], [4, 212]];
  function outside(c, t, s, z) {
    sky(c, C(8, 11, 36), C(28, 36, 92), C(92, 84, 146)); stars(c, t, 1, -s * 2); moon(c, 250, 330, 70, 1); cam(c, lerp(540, 706, z), lerp(1000, 1100, z), 1 + z * 5.4, lerp(1000, 900, z));
    c.fillStyle = C(40, 46, 102); c.beginPath(); c.moveTo(-300, 1260); c.lineTo(-100, 900); c.lineTo(90, 1010); c.lineTo(300, 800); c.lineTo(560, 1100); c.lineTo(1400, 1260); c.closePath(); c.fill();
    c.fillStyle = C(20, 22, 58); c.beginPath(); c.moveTo(180, 1260); c.lineTo(330, 1010); c.lineTo(420, 930); c.lineTo(520, 690); c.lineTo(600, 610); c.lineTo(690, 430); c.lineTo(770, 540); c.lineTo(840, 590); c.lineTo(960, 800); c.lineTo(1400, 1000); c.lineTo(1400, 1260); c.closePath(); c.fill(); c.strokeStyle = K(PALE, 0.28); c.lineWidth = 3; c.beginPath(); c.moveTo(330, 1010); c.lineTo(420, 930); c.lineTo(520, 690); c.lineTo(600, 610); c.lineTo(690, 430); c.stroke(); c.fillStyle = C(214, 222, 250, 0.5); c.beginPath(); c.moveTo(690, 430); c.lineTo(640, 530); c.lineTo(676, 512); c.lineTo(700, 560); c.lineTo(728, 520); c.lineTo(770, 540); c.closePath(); c.fill();
    c.strokeStyle = C(44, 48, 104, 0.8); c.lineWidth = 4; for (const q of [[560, 800, 620, 940], [860, 760, 900, 900], [770, 660, 800, 760], [470, 960, 500, 1080]]) { c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); }
    c.fillStyle = C(46, 50, 108); c.beginPath(); c.moveTo(560, 1256); c.bezierCurveTo(550, 1000, 620, 890, 700, 884); c.bezierCurveTo(800, 890, 846, 1010, 838, 1256); c.closePath(); c.fill(); c.fillStyle = C(4, 4, 14); c.beginPath(); c.moveTo(588, 1256); c.bezierCurveTo(580, 1020, 636, 920, 702, 914); c.bezierCurveTo(782, 920, 816, 1030, 810, 1256); c.closePath(); c.fill();
    for (const [x, h] of [[60, 190], [130, 250], [930, 230], [1010, 290]]) pine(c, x, 1262, h, C(12, 14, 40)); c.fillStyle = C(24, 26, 62); c.fillRect(-400, 1248, W + 800, 1300); c.fillStyle = K(PALE, 0.22); c.fillRect(-400, 1248, W + 800, 3);
    const go = 1 - ease(prog(s, 3.6, 4.4)), k = eout(prog(s, -0.4, 4.4)), ph = s * 6; for (let i = 2; i >= 0; i--) { const q = TR[i]; fig(c, t, lerp(-60 - i * 130, 372 - i * 128, k), GY, q[2] * 0.86, { kind: q[0], top: q[1], trim: q[3], arm: 30, walk: go, phase: ph + i, warm: 0.4, seed: i }); } fig(c, t, 560, GY, 0.74, { kind: 'gown', top: 'scarf', trim: ACC, face: -1, arm: lerp(60, 12, ease(prog(s, 1.6, 3.4))), warm: 0.6 });
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), cut = l1 - 0.25, z = ease(prog(s, cut - 1.5, cut + 0.1));
      if (s < cut) { outside(c, t, s, z); veil(c, ease(prog(s, cut - 0.95, cut - 0.1))); } else { const dx = s * V; cam(c, 590, GY, lerp(1.26, 1.14, ease(prog(s, cut, d)))); cave(c, t, dx); line(c, t, 790, 1, dx * 0.055, { head: -4 }); veil(c, 1 - ease(prog(s, cut, cut + 0.9))); }
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), q = Math.max(0, s - l1 + 0.3), dx = 900 + s * V + 62 * q * Math.min(q, 2), fast = ease(prog(s, l1, l1 + 0.8)), ax = 1230 - (dx - (900 + (l1 - 0.3) * V)) * 0.86;
      cam(c, lerp(610, 580, fast), GY, lerp(1.22, 1.06, fast)); cave(c, t, dx, { arch: ax }); const gx = 790 + fast * 30; line(c, t, gx, 1, dx * 0.055, { head: fast * 8, lean: fast * 6 });
      const n = 13; for (let i = 0; i < n; i++) { const a0 = 0.3 + i * (l1 - 1.0) / n, u = ease(prog(s, a0, a0 + 2)), j = i % 3, sx = gx - 130 - j * 142, [mx, my] = NEST[i], tx = gx + mx, ty = GY - my; if (s > a0) moth(c, t, lerp(sx, tx, u), lerp(GY - 290, ty, u) - Math.sin(u * Math.PI) * 120 + Math.sin(t * 3 + i) * 4 * (1 - u), lerp(1.25, 0.72, u), Math.min(1, (s - a0) * 3) * (1 - 0.3 * u), u < 1 ? i * 2 : 1.2 + i * 0.02); }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), gh = ease(prog(s, 0.2, 1.3)) * (1 - ease(prog(s, l1 - 1.3, l1 + 0.3))), back = ease(prog(s, l1 + 1.6, d + 0.2));
      cam(c, lerp(560, 520, ease(prog(s, 0, d))), 1010, lerp(1.0, 1.16, ease(prog(s, 0, d))), 1010); room(c, t, 0.24 * gh, { lit: gh });
      // la soglia a sinistra, con lei ferma
      c.fillStyle = C(74, 84, 156); c.beginPath(); c.moveTo(116, GY + 3); c.bezierCurveTo(100, 1000, 140, 850, 240, 842); c.bezierCurveTo(340, 850, 368, 1000, 360, GY + 3); c.closePath(); c.fill(); glow(c, 240, 1040, 300, ICE, 0.25);
      fig(c, t, 246 - back * 90, GY, 0.8, { kind: 'gown', top: 'scarf', trim: ACC, face: back > 0.1 ? -1 : 1, arm: back > 0.1 ? 62 : lerp(70, 22, gh), head: 4 + 10 * ease(prog(s, l1 - 0.5, l1 + 1)), warm: 0.35 + 0.3 * gh, walk: back > 0.05 && back < 0.98 ? 1 : 0, phase: s * 5 });
      if (gh > 0) { c.save(); c.globalAlpha *= 0.62 * gh; glow(c, 560, 1080, 260, WARM, 0.5); fig(c, t, 560, GY, 0.84, { kind: 'gown', top: 'bun', trim: WARM, arm: 32, warm: 1, head: 6 }); c.restore(); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), cut = l2 - 0.15;
      if (s < cut) {
        const go = 1 - ease(prog(s, 0.9, 1.7)), x0 = lerp(250, 400, eout(prog(s, -0.3, 1.7))), turn = s > l1 + 0.2, mv = ease(prog(s, l1 + 0.5, cut + 0.3)), sh = Math.sin(s * 34) * 1.6 * ease(prog(s, 1.8, 2.4)) * (1 - ease(prog(s, l1, l1 + 0.6)));
        cam(c, lerp(560, 600, ease(prog(s, 0, cut))), GY - 60, lerp(1.1, 1.36, ease(prog(s, 0, cut))), GY - 60); cave(c, t, 2200 + Math.min(s, 1.4) * 60, { arch: 872 });
        const gx = x0 + mv * 170, kx = gx + (turn ? 160 : 172); fig(c, t, gx, GY, 0.86, { kind: 'gown', top: 'scarf', trim: ACC, arm: 46 + sh * 1.4, walk: Math.max(go, mv > 0.02 ? 0.8 : 0), phase: s * 5, warm: 0.5, head: 10 - 8 * mv }); fig(c, t, kx, GY, 0.52, { kind: 'gown', top: 'bun', trim: WARM, face: turn ? 1 : -1, arm: turn ? 188 : -24 + sh, walk: Math.max(go, mv > 0.02 ? 0.8 : 0), phase: s * 6.5, warm: 0.7, head: turn ? 0 : -12 });
        const hx = gx + 0.86 * 104, hy = GY - 0.86 * 166; glow(c, hx, hy, 90, WARM, 0.35 * ease(prog(s, 1.6, 2.6))); veil(c, ease(prog(s, cut - 0.55, cut)));
      } else {
        const q = s - cut, k = ease(prog(q, 1.7, 4.1)), lit = ease(prog(q, 1.5, 2.1)), walk = 1 - ease(prog(q, 0.9, 1.3)), gx = lerp(330, 540, eout(prog(q, 0, 1.3)));
        cam(c, lerp(610, 560, k), lerp(1060, 900, k), lerp(1.34, 0.98, k), lerp(1060, 900, k)); room(c, t, k, { lit }); fig(c, t, gx - 128, GY, 0.52, { kind: 'gown', top: 'bun', trim: WARM, arm: lerp(-20, -50, k), walk, phase: s * 6.5, warm: 0.4 + 0.6 * k, head: -14 * k }); fig(c, t, gx, GY, 0.86, { kind: 'gown', top: 'scarf', trim: ACC, arm: lerp(40, lerp(22, -4, k), ease(prog(q, 0.9, 1.5))), walk, phase: s * 5, warm: 0.4 + 0.6 * k, head: -10 * k }); veil(c, 1 - ease(prog(q, 0, 0.6)));
      }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), cut = l2 - 0.5, st = l1 + 1.2;
      if (s < cut) { const v = s < st ? s : st + (1 - Math.exp(-(s - st) * 1.5)) / 1.5, dx = 3000 + v * V, go = 1 - ease(prog(s, st + 0.4, st + 1.6)), end = 3000 + (st + 0.667) * V, ax = 905 + (end - dx), face = s > st + 1.9 ? -1 : 1, mg = 650 + 124 * ease(prog(s, st + 0.9, st + 1.9)), [hx, hy] = arm(mg, 0.86, face, 18); cam(c, 560, GY, lerp(1.06, 1, ease(prog(s, 0, 4)))); cave(c, t, dx, { arch: ax, archGlow: ease(prog(s, st - 0.6, st + 1.8)) * 0.9 + 0.05, warm: 1, lx: hx, ly: hy }); line(c, t, 650, go, dx * 0.055, { gx: mg, lamp: 1, warm: 0.7, face, look: face < 0, head: face < 0 ? -4 : 0 }); veil(c, ease(prog(s, cut - 0.5, cut))); }
      else { home(c, t, s - cut); veil(c, 1 - ease(prog(s, cut, cut + 0.6))); }
    },
    cta(c, t, s, d) { home(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  function home(c, t, s) {
    const up = 190 * ease(prog(t, sc.p5.end - 1.4, sc.p5.end + 1.2)), mo = ease(prog(s, 0.2, 2.6)); c.save(); cam(c, 560, 760, lerp(1.04, 0.9, ease(prog(s, 0, 9))), 760 - up + 20); room(c, t, 1, { lit: 1, mo });
    const wa = ease(prog(s, 3, 5.5)); if (wa > 0) chart(c, t, s, 560, 700, 300, { alpha: 0.2 * wa, hi: 0.6 });
    fig(c, t, 250, GY, 0.74, { kind: 'robe', top: 'hood', trim: VIO, arm: 40, warm: 0.7, head: -12, seed: 1 }); fig(c, t, 380, GY, 0.74, { kind: 'tunic', top: 'cap', trim: ICE, arm: -20 + Math.sin(t * 1.4) * 8, warm: 0.7, head: -10, seed: 2 }); fig(c, t, 490, GY, 0.5, { kind: 'gown', top: 'bun', trim: WARM, arm: -44 + Math.sin(t * 2) * 10, warm: 0.9, head: -14 }); fig(c, t, 850, GY, 0.84, { kind: 'gown', top: 'scarf', trim: ACC, face: -1, arm: 10 + Math.sin(t * 1.6) * 8, warm: 0.9, head: -6 }); c.restore();
  }
  // motivo: il geode. b lo costruisce (pietra, poi cristalli), lit accende la fiammella e i cristalli
  const GEO = Array.from({ length: 22 }, (_, i) => ({ a: i * TAU / 22 + (R() - 0.5) * 0.1, l: 50 + R() * 52, w: 13 + R() * 8, h: Math.floor(R() * 5), p: R() * TAU }));
  function motif(c, t, x, y, s, b, lit, ghost) {
    const cy = y - 235 * s, rr = (r) => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, w = r * (1 + 0.05 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 7)) * s; i ? c.lineTo(x + Math.cos(a) * w * 1.08, cy + Math.sin(a) * w) : c.moveTo(x + Math.cos(a) * w * 1.08, cy + Math.sin(a) * w); } c.closePath(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; rr(225); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return; if (lit > 0) glow(c, x, cy, 520 * s, ACC, 0.36 * lit); c.save(); c.globalAlpha *= clamp(b * 1.5); c.fillStyle = K(mix([30, 31, 66], [62, 44, 80], lit)); rr(225); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 3.5; c.stroke(); c.fillStyle = K(mix([9, 9, 26], [76, 36, 74], lit)); rr(172); c.fill();
    GEO.forEach((q, i) => { const u = ease(clamp(b * 1.6 - i / 22 * 0.7 - 0.2)); if (u > 0) crystal(c, t, { x: x + Math.cos(q.a) * 190 * s, y: cy + Math.sin(q.a) * 176 * s, a: q.a + Math.PI, l: q.l * u, w: q.w, h: q.h, p: q.p }, 0.12 + 0.88 * lit, s * 1.25); });
    if (lit > 0) { const fl = 0.92 + 0.08 * Math.sin(t * 8); glow(c, x, cy, 190 * s, WARM, 0.8 * lit * fl); c.fillStyle = C(255, 246, 216, lit); c.beginPath(); c.moveTo(x, cy - 50 * s * fl); c.quadraticCurveTo(x + 28 * s, cy + 8 * s, x, cy + 30 * s); c.quadraticCurveTo(x - 28 * s, cy + 8 * s, x, cy - 50 * s * fl); c.fill(); } c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
