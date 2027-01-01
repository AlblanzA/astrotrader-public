/* Parabola della Luna in casa 5 — «La donna della giostra».
   Scene proprie: p1 il poggio in un giorno chiaro, la giostra a manovella con il tetto a spicchi, i bambini che corrono ai cavalli, lei che gira la manovella;
   p2 il giorno grigio: la giostra si ferma, il telo scende a coprirla, i bambini aspettano allo steccato e se ne vanno, i giorni passano sul telo;
   p3 la sera grigia: lei seduta accanto alla giostra coperta, la bambina che scosta il telo e sale su un cavallo;
   p4 il telo cade, lei gira piano: i lumini si accendono a uno a uno, la luna sorge dietro il tetto, i bambini tornano su per il poggio;
   p5 la giostra gira nel giorno chiaro (veloce) e in quello grigio (lenta), con il telo diventato bandiera sul pennone; cta il poggio da lontano, di notte, sotto la luna.
   Motivo: la giostra con il tetto a spicchi e i cavalli sulle aste: b la costruisce, lit accende i lumini e la fa girare. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, chart, fig, o2, off2 } = A;
  const R = rng(1505);
  const K = (a, al = 1) => C(a[0], a[1], a[2], al);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const MOON = [232, 238, 255], CREAM = [246, 234, 208], DK = [9, 11, 30], LAMP = [255, 216, 146], CLOTH = [124, 128, 160];
  const DAY = [[36, 76, 150], [112, 150, 200], [244, 208, 168]], GREYD = [[52, 58, 80], [96, 104, 128], [146, 148, 160]], NIGHT = [[6, 8, 28], [14, 18, 58], [34, 40, 92]], NIGHTG = [[12, 14, 28], [28, 32, 52], [52, 54, 76]];
  const G = 1240, CX = 520, GS = 0.9, CRX = 842, WX = 920, FY = 58;
  const RP = 270, RYP = 34, RR = 300, RYR = 38, RH = 215, ROOF = -400, APEX = -570, PEN = -650, NH = 5, NL = 18;
  const HCOL = [CREAM, [255, 206, 120], [150, 204, 240], ACC, [255, 168, 150]];
  const WIDE = [540, 1000, 1.03, 1048];
  const gy = (x) => G + 0.00035 * (x - 540) * (x - 540);
  const ramp = (x, r) => (x <= 0 ? 0 : x < r ? (x * x) / (2 * r) : x - r / 2);   // integrale di una velocità che sale da 0 a 1 in r secondi
  const cam = (c, cx, cy, z, sx = 540, sy = 960) => { c.translate(sx, sy); c.scale(z, z); c.translate(-cx, -cy); };
  const camMix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const CL = Array.from({ length: 9 }, (_, i) => ({ x: R() * 1700, y: 150 + R() * 560, w: 130 + R() * 170, v: 5 + R() * 9, d: i % 3 === 1 }));
  const TUFT = Array.from({ length: 16 }, () => ({ x: -120 + R() * 1320, p: R() * TAU, h: 16 + R() * 16 }));
  const UP = Array.from({ length: 22 }, () => ({ x: 170 + R() * 720, v: 26 + R() * 40, p: R() }));
  const HOUSES = Array.from({ length: 7 }, (_, i) => ({ x: 52 + i * 30 + R() * 8, w: 22 + R() * 12, h: 16 + R() * 12 }));
  const fh = (x, k) => 1128 + k * 30 - 34 * Math.sin(x * 0.0042 + k * 1.7) - 20 * Math.sin(x * 0.011 + k * 2.3);
  const hX = (i, th) => CX + GS * RH * Math.cos((i * TAU) / NH - th);            // x di un cavallo sulla scena
  function silverMoon(c, x, y, r, a = 1) {
    glow(c, x, y, r * 4.2, MOON, 0.24 * a); glow(c, x, y, r * 1.9, [255, 255, 255], 0.2 * a);
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, C(255, 255, 255, a)); g.addColorStop(1, C(206, 216, 244, a)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = C(150, 164, 208, 0.2 * a); for (const [dx, dy, rr] of [[-0.32, -0.18, 0.2], [0.24, 0.3, 0.28], [0.12, -0.44, 0.12], [-0.2, 0.42, 0.1]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); c.fill(); }
  }
  // cielo: lum 0 notte .. 1 giorno, grey 0 sereno .. 1 coperto
  function cielo(c, t, o) {
    const lum = o.lum, gr = o.grey || 0, col = [0, 1, 2].map((i) => mix(mix(NIGHT[i], DAY[i], lum), mix(NIGHTG[i], GREYD[i], lum), gr));
    sky(c, K(col[0]), K(col[1]), K(col[2])); const sa = clamp((1 - lum * 1.7) * (1 - gr * 0.85)); if (sa > 0) stars(c, t, sa, -(o.dx || 0));
  }
  // il paesaggio: sole o luna, nuvole che scorrono, colline lontane con il paese, il poggio con l'erba
  function terra(c, t, o) {
    const lum = o.lum, gr = o.grey || 0, cs = o.cs || 1;
    const sun = lum * (1 - gr); if (sun > 0.02) { glow(c, 850, 300, 560, [255, 236, 190], 0.5 * sun); c.fillStyle = C(255, 244, 214, 0.95 * sun); c.beginPath(); c.arc(850, 300, 46, 0, TAU); c.fill(); }
    if (o.moon) silverMoon(c, o.moon[0], o.moon[1], o.moon[2], o.moon[3] === undefined ? 1 : o.moon[3]);
    for (const q of CL) {
      const x = ((q.x + t * q.v * cs) % 1900) - 400, lt = mix(mix([60, 68, 112], [255, 248, 236], lum), mix([44, 48, 70], q.d ? [74, 80, 100] : [178, 182, 196], lum), gr), al = lerp(0.1 + 0.34 * lum, q.d ? 0.5 : 0.42, gr);
      c.fillStyle = K(lt, al); for (const [dx, dy, rw, rh] of [[0, 0, 1, 0.3], [-0.4, 0.1, 0.62, 0.22], [0.42, 0.08, 0.7, 0.24], [0.08, -0.16, 0.5, 0.24]]) { c.beginPath(); c.ellipse(x + dx * q.w, q.y + dy * q.w, rw * q.w * 0.62, rh * q.w * 0.62, 0, 0, TAU); c.fill(); }
    }
    for (let k = 0; k < 2; k++) {
      c.fillStyle = K(mix(mix(k ? [11, 13, 40] : [15, 18, 52], k ? [52, 88, 128] : [84, 122, 168], lum), mix(k ? [13, 15, 30] : [18, 20, 40], k ? [58, 66, 86] : [82, 90, 110], lum), gr));
      c.beginPath(); c.moveTo(-500, 2500); for (let x = -500; x <= 1600; x += 25) c.lineTo(x, fh(x, k)); c.lineTo(1600, 2500); c.closePath(); c.fill();
      if (k === 0) {   // il paese lontano, con il campanile e le finestre accese di notte
        const hc = K(mix(mix([9, 11, 34], [44, 74, 112], lum), mix([11, 13, 26], [50, 58, 78], lum), gr)), wl = clamp(1 - lum * 1.5);
        for (const h of HOUSES) { const y = fh(h.x, 0) + 5; c.fillStyle = hc; c.fillRect(h.x - h.w / 2, y - h.h, h.w, h.h + 4); c.beginPath(); c.moveTo(h.x - h.w / 2 - 4, y - h.h); c.lineTo(h.x, y - h.h - 12); c.lineTo(h.x + h.w / 2 + 4, y - h.h); c.closePath(); c.fill();
          if (wl > 0) { c.fillStyle = C(255, 206, 130, 0.9 * wl * (0.8 + 0.2 * Math.sin(t * 3 + h.x))); c.fillRect(h.x - 3, y - h.h + 5, 6, 7); } }
        const bx = 150, by = fh(bx, 0) + 4; c.fillStyle = hc; c.fillRect(bx - 7, by - 64, 14, 66); c.beginPath(); c.moveTo(bx - 10, by - 64); c.lineTo(bx, by - 86); c.lineTo(bx + 10, by - 64); c.closePath(); c.fill();
      }
    }
    c.fillStyle = K(mix(mix([8, 10, 28], [22, 52, 70], lum), mix([10, 12, 24], [36, 46, 60], lum), gr)); c.beginPath(); c.moveTo(-500, 2600); for (let x = -500; x <= 1600; x += 25) c.lineTo(x, gy(x)); c.lineTo(1600, 2600); c.closePath(); c.fill();
    const rim = K(mix(MOON, [255, 244, 210], lum), 0.2 + 0.16 * lum + 0.2 * (o.moonlit || 0)); c.strokeStyle = rim; c.lineWidth = 3; c.beginPath(); for (let x = -500; x <= 1600; x += 25) c.lineTo(x, gy(x)); c.stroke();
    c.lineWidth = 2.5; c.lineCap = 'round'; for (const q of TUFT) { const y = gy(q.x), sw = Math.sin(t * 1.4 + q.p) * 5; c.beginPath(); c.moveTo(q.x, y); c.quadraticCurveTo(q.x + sw * 0.4, y - q.h * 0.5, q.x + sw, y - q.h); c.moveTo(q.x + 8, y); c.quadraticCurveTo(q.x + 8 + sw * 0.4, y - q.h * 0.35, q.x + 11 + sw, y - q.h * 0.66); c.stroke(); }
  }
  // lo steccato basso sul fianco del poggio (continua fuori dal quadro)
  function steccato(c, L) {
    const col = K(mix(DK, [120, 96, 84], L * 0.8)), ed = K(mix(DK, [255, 226, 180], L), 0.45);
    c.strokeStyle = col; c.lineCap = 'butt'; c.lineWidth = 8; for (const h of [-40, -17]) { c.beginPath(); for (let x = -220; x <= 226; x += 20) c.lineTo(x, gy(x) + h); c.stroke(); }
    for (let x = -206; x <= 226; x += 36) { const y = gy(x); c.fillStyle = col; c.beginPath(); c.moveTo(x - 6, y + 2); c.lineTo(x - 6, y - FY + 8); c.lineTo(x, y - FY); c.lineTo(x + 6, y - FY + 8); c.lineTo(x + 6, y + 2); c.closePath(); c.fill(); c.strokeStyle = ed; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 6, y - FY + 8); c.lineTo(x, y - FY); c.lineTo(x + 6, y - FY + 8); c.stroke(); c.strokeStyle = col; c.lineWidth = 8; }
  }
  // un cavallo di legno (coordinate locali, centro sul dorso, guarda a destra) con chi lo cavalca
  function cavallo(c, t, col, L, rider, girl, wave, i) {
    const fc = K(mix(DK, col, L)), ed = K(mix(DK, [255, 244, 220], L), 0.4);
    c.strokeStyle = fc; c.fillStyle = fc; c.lineWidth = 9; c.beginPath(); c.moveTo(34, 8); c.lineTo(58, 26); c.lineTo(50, 50); c.moveTo(24, 12); c.lineTo(38, 38); c.lineTo(26, 54); c.moveTo(-34, 8); c.lineTo(-54, 30); c.lineTo(-42, 52); c.moveTo(-26, 12); c.lineTo(-30, 40); c.lineTo(-46, 54); c.stroke();
    c.lineWidth = 10; c.beginPath(); c.moveTo(-46, -8); c.quadraticCurveTo(-76, -26, -82, 14); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 50, 23, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(20, -14); c.lineTo(50, -62); c.lineTo(58, -80); c.lineTo(64, -62); c.lineTo(90, -44); c.lineTo(85, -31); c.lineTo(62, -36); c.lineTo(48, 6); c.closePath(); c.fill();
    c.strokeStyle = ed; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 50, 23, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); c.beginPath(); c.moveTo(64, -62); c.lineTo(90, -44); c.stroke();
    c.strokeStyle = K(mix(DK, col === GOLD ? CREAM : GOLD, L)); c.lineWidth = 6; c.beginPath(); c.moveTo(24, -20); c.lineTo(50, -62); c.stroke();
    c.fillStyle = K(mix(DK, col === ACC ? GOLD : ACC, L)); c.beginPath(); c.ellipse(-2, -19, 24, 11, 0, Math.PI, 0); c.fill();
    c.fillStyle = K(DK); c.beginPath(); c.arc(72, -50, 3.2, 0, TAU); c.fill();
    if (rider > 0) {
      c.save(); c.globalAlpha *= rider; const wv = wave ? Math.sin(t * 5 + i * 1.9) * wave : 0;
      c.fillStyle = K(INK); c.strokeStyle = K(INK); c.beginPath(); c.moveTo(-15, -16); c.lineTo(-11, -66); c.quadraticCurveTo(0, -76, 11, -66); c.lineTo(14, -16); c.closePath(); c.fill();
      c.lineWidth = 10; c.beginPath(); c.moveTo(2, -22); c.lineTo(14, 12); c.moveTo(2, -58); c.lineTo(lerp(26, 20, clamp(wave || 0)), lerp(-42, -100 + wv * 10, clamp(wave || 0))); c.stroke();
      c.beginPath(); c.arc(2, -90 + wv * 2, 15, 0, TAU); c.fill();
      if (girl) { c.beginPath(); c.arc(-11, -100 + wv * 2, 9, 0, TAU); c.fill(); c.strokeStyle = K(ACC, 0.95); c.lineWidth = 5; c.beginPath(); c.moveTo(-11, -67); c.lineTo(11, -67); c.stroke(); }
      c.strokeStyle = C(255, 200, 140, 0.32); c.lineWidth = 2; c.beginPath(); c.arc(2, -90 + wv * 2, 15, -2.4, -0.4); c.stroke();
      c.restore();
    }
  }
  // il telo che copre la giostra (coordinate della giostra). drop = scende dall'alto, lift = un lembo scostato a destra, pull = cade a terra
  function telo(c, t, L, cv) {
    const drop = cv.drop === undefined ? 1 : cv.drop, lf = cv.lift || 0, pull = cv.pull || 0; if (drop <= 0 || pull >= 1) return;
    c.save(); c.translate(0, 24); c.scale(1 + 0.05 * pull, 1 - 0.95 * pull); c.translate(0, -24); c.globalAlpha *= 1 - clamp((pull - 0.8) * 5);
    if (drop < 1) { c.beginPath(); c.rect(-420, -720, 840, 30 + 730 * drop); c.clip(); }
    const xr = RR + 14, xb = RR + 28, fl = (i) => Math.sin(t * 1.3 + i * 1.7) * 5;
    const p1x = lerp(xb, xr + 2, lf), p1y = lerp(24, ROOF + 40, lf), p0x = lerp(70, -40, lf);
    c.beginPath(); c.moveTo(0, PEN - 14); c.quadraticCurveTo(xr * 0.5, -505, xr, ROOF + 10); c.lineTo(p1x, p1y);
    c.quadraticCurveTo(lerp(xb * 0.6, 40, lf), lerp(32 + fl(0), ROOF + 34, lf), p0x, 26); c.quadraticCurveTo(-xb * 0.5, 36 + fl(1), -xb, 24); c.lineTo(-xr, ROOF + 10); c.quadraticCurveTo(-xr * 0.5, -505, 0, PEN - 14); c.closePath();
    const g = c.createLinearGradient(0, PEN, 0, 30); g.addColorStop(0, K(mix(DK, mix(CLOTH, [255, 255, 255], 0.22), L))); g.addColorStop(0.45, K(mix(DK, CLOTH, L))); g.addColorStop(1, K(mix(DK, mix(CLOTH, DK, 0.3), L))); c.fillStyle = g; c.fill();
    c.strokeStyle = K(mix(DK, [236, 240, 255], L), 0.55); c.lineWidth = 3; c.stroke();
    c.strokeStyle = K(DK, 0.26); c.lineWidth = 4; for (let i = -3; i <= 3; i++) { if (lf > 0.2 && i > -1) continue; c.beginPath(); c.moveTo((i * xr) / 3.5, ROOF + 18 - Math.abs(i) * 3); c.quadraticCurveTo((i * xr) / 3.5 + fl(i), ROOF / 2, (i * xb) / 3.5 + fl(i + 3), 18); c.stroke(); }
    c.strokeStyle = K(mix(DK, [236, 240, 255], L), 0.3); c.lineWidth = 3; c.beginPath(); c.ellipse(0, ROOF + 6, xr - 2, RYR, 0, lf > 0.2 ? Math.PI * 0.42 : 0.12, Math.PI - 0.12); c.stroke();
    for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, PEN - 10); c.quadraticCurveTo(k * xr * 0.3, -560, k * xr * 0.62, ROOF - 40); c.stroke(); }
    c.restore();
  }
  /* la giostra a manovella: piedi al centro della pedana in (cx, y). th = angolo di rotazione, lamps = quanti lumini accesi (0..1, a uno a uno),
     light = luce sui colori, night = quanto splendono i lumini, riders = chi cavalca (uno per cavallo), girl = indice della bambina,
     cover = telo, flag = il telo diventato bandiera, build = costruzione (per il motivo) */
  function giostra(c, t, cx, y, s, o = {}) {
    const th = o.th || 0, L = o.light === undefined ? 0.7 : o.light, lamps = o.lamps || 0, nite = o.night === undefined ? 1 : o.night, b = o.build === undefined ? 1 : o.build, riders = o.riders || [], cv = o.cover, fg = o.flag || 0;
    const covered = cv ? (cv.drop === undefined ? 1 : cv.drop) * (1 - (cv.pull || 0)) : 0;
    c.save(); c.translate(cx, y); c.scale(s, s); c.lineJoin = 'round'; c.lineCap = 'round';
    const aP = clamp(b * 5), aR = clamp(b * 4 - 0.8), aS = clamp(b * 4 - 1.6), ga = c.globalAlpha;
    if (lamps > 0) glow(c, 0, -210, 560, LAMP, 0.2 * lamps * (0.35 + 0.65 * nite));
    // pedana
    c.globalAlpha = ga * aP; c.fillStyle = K(mix(DK, [40, 34, 70], L)); c.beginPath(); c.ellipse(0, 20, RP, RYP, 0, 0, TAU); c.fill(); c.fillRect(-RP, 0, RP * 2, 20);
    c.fillStyle = K(mix(DK, [86, 74, 128], L)); c.beginPath(); c.ellipse(0, 0, RP, RYP, 0, 0, TAU); c.fill(); c.strokeStyle = K(mix(DK, GOLD, L), 0.9); c.lineWidth = 4; c.stroke();
    for (let k = 0; k < 14; k++) { const a = (k * TAU) / 14 - th, z = Math.sin(a); if (z < 0.1) continue; c.fillStyle = K(mix(DK, k % 2 ? ACC : CREAM, L), 0.9); c.beginPath(); c.arc(RP * Math.cos(a), RYP * z + 11, 5, 0, TAU); c.fill(); }
    const hs = []; for (let i = 0; i < NH; i++) { const a = (i * TAU) / NH - th; hs.push({ i, a, z: Math.sin(a) }); } hs.sort((p, q) => p.z - q.z);
    const drawH = (h) => {
      const al = clamp(b * 5 - 2.6 - h.i * 0.3); if (aS <= 0) return; const px = RH * Math.cos(h.a), bob = Math.sin(th * 2.5 + h.i * 2.2), hy = lerp(-122, -182, (bob + 1) / 2) + 14 * h.z, ds = 0.84 + 0.16 * h.z, LL = L * (0.6 + 0.4 * (h.z + 1) / 2), fx = Math.sign(h.z || 1) * Math.max(0.3, Math.abs(h.z));
      c.globalAlpha = ga * aS; c.strokeStyle = K(mix(DK, GOLD, LL)); c.lineWidth = 6; c.beginPath(); c.moveTo(px, ROOF + 30 * h.z); c.lineTo(px, RYP * h.z * 0.8); c.stroke();
      if (al <= 0) return; c.globalAlpha = ga * al; c.save(); c.translate(px, hy); c.scale(ds * 1.3 * fx, ds * 1.3); cavallo(c, t, HCOL[h.i], LL, riders[h.i] || 0, o.girl === h.i, o.wave || 0, h.i); c.restore();
    };
    for (const h of hs) if (h.z < 0) drawH(h);
    // tamburo centrale con gli specchi che girano
    c.globalAlpha = ga * aP; c.fillStyle = K(mix(DK, [58, 50, 100], L)); c.fillRect(-32, ROOF, 64, -ROOF + 4);
    for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6 - th, z = Math.sin(a); if (z <= 0) continue; const x = 32 * Math.cos(a); c.strokeStyle = K(mix(DK, k % 2 ? ACC : GOLD, L), 0.85 * z); c.lineWidth = 5; c.beginPath(); c.moveTo(x, ROOF + 40); c.lineTo(x, -16); c.stroke(); }
    for (const h of hs) if (h.z >= 0) drawH(h);
    // tetto a ombrello a spicchi
    c.globalAlpha = ga * aR;
    for (let k = 0; k < 12; k++) {
      const a0 = ((((k * TAU) / 12 - th) % TAU) + TAU) % TAU, a1 = a0 + TAU / 12;
      for (const of of [0, TAU]) { const u0 = Math.max(a0, of), u1 = Math.min(a1, of + Math.PI); if (u1 - u0 < 0.001) continue; const shd = 0.64 + 0.36 * Math.sin((u0 + u1) / 2);
        c.fillStyle = K(mix(DK, k % 2 ? CREAM : ACC, L * shd)); c.beginPath(); c.moveTo(0, APEX); for (let q = 0; q <= 4; q++) { const u = lerp(u0, u1, q / 4); c.lineTo(RR * Math.cos(u), ROOF + RYR * Math.sin(u)); } c.closePath(); c.fill(); }
    }
    for (let k = 0; k < 24; k++) { const a = (k * TAU) / 24 + TAU / 48 - th, z = Math.sin(a); if (z < 0.04) continue; c.fillStyle = K(mix(DK, k % 2 ? ACC : CREAM, L * (0.7 + 0.3 * z))); c.beginPath(); c.ellipse(RR * Math.cos(a), ROOF + RYR * z + 1, 38 * (0.22 + 0.78 * z), 24, 0, 0, Math.PI); c.fill(); }
    c.strokeStyle = K(mix(DK, [255, 244, 220], L), 0.5); c.lineWidth = 3; c.beginPath(); c.moveTo(-RR, ROOF); c.lineTo(0, APEX); c.lineTo(RR, ROOF); c.stroke();
    c.strokeStyle = K(mix(DK, GOLD, L)); c.lineWidth = 5; c.beginPath(); c.moveTo(0, APEX); c.lineTo(0, PEN); c.stroke(); c.fillStyle = K(mix(DK, GOLD, L)); c.beginPath(); c.arc(0, APEX + 2, 11, 0, TAU); c.fill();
    // pennone: la bandierina, oppure il telo diventato bandiera
    const fa = 1 - covered; if (fa > 0) { c.globalAlpha = ga * aR * fa; const len = 58 + 150 * fg, w0 = 34 + 30 * fg, w1 = lerp(0, 34, fg), col = mix(ACC, CLOTH, fg * 0.86), n = 10;
      const wy = (u) => Math.sin(t * 3.2 - u * 4.6) * (7 + 9 * fg) * u;
      c.fillStyle = K(mix(DK, col, clamp(L + 0.12))); c.beginPath(); for (let q = 0; q <= n; q++) { const u = q / n; c.lineTo(u * len, PEN + 2 + wy(u) + u * 8 * fg); } for (let q = n; q >= 0; q--) { const u = q / n; c.lineTo(u * len, PEN + 2 + lerp(w0, w1 + (w0 - w1) * 0.5, u) + wy(u) * 0.9 + u * 8 * fg); } c.closePath(); c.fill();
      if (fg > 0) { c.strokeStyle = K(mix(DK, ACC, clamp(L + 0.12)), fg); c.lineWidth = 5; c.beginPath(); for (let q = 0; q <= n; q++) { const u = q / n; c.lineTo(u * len, PEN + 6 + wy(u) + u * 8 * fg); } c.stroke(); c.strokeStyle = K(DK, 0.22 * fg); c.lineWidth = 3; for (const u of [0.36, 0.68]) { c.beginPath(); c.moveTo(u * len, PEN + 8 + wy(u) + u * 8 * fg); c.lineTo(u * len, PEN + lerp(w0, w1 + (w0 - w1) * 0.5, u) - 2 + wy(u) * 0.9 + u * 8 * fg); c.stroke(); } } }
    // corona di lumini sotto il tetto
    c.globalAlpha = ga * aR;
    for (let j = 0; j < NL; j++) { const a = (j * TAU) / NL - th, z = Math.sin(a); if (z < 0.03) continue; const x = RR * 0.985 * Math.cos(a), yy = ROOF + RYR * z + 30, on = clamp(lamps * NL - j), fl = 0.86 + 0.14 * Math.sin(t * 7 + j * 2.3);
      c.fillStyle = K(mix(DK, [120, 112, 150], L)); c.beginPath(); c.arc(x, yy, 6.5, 0, TAU); c.fill();
      if (on > 0) { glow(c, x, yy, (58 + 40 * nite) * (0.5 + 0.5 * z), LAMP, on * fl * (0.5 + 0.4 * nite)); c.fillStyle = C(255, 244, 214, on); c.beginPath(); c.arc(x, yy, 6.5, 0, TAU); c.fill(); } }
    c.globalAlpha = ga; if (cv) telo(c, t, L, cv);
    c.restore();
  }
  // la manovella: palo con il volano e il pomello (phi = angolo), cinghia verso la pedana
  function manovella(c, x, y, phi, L) {
    const cy = y - 128, col = K(mix(DK, [70, 62, 110], L)), ed = K(mix(DK, GOLD, L));
    c.lineCap = 'round'; c.strokeStyle = K(mix(DK, [120, 96, 84], L), 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(x, cy); c.lineTo(CX + RP * GS - 10, gy(CX) + 6); c.stroke();
    c.fillStyle = col; c.fillRect(x - 8, cy, 16, 130); c.fillRect(x - 24, y - 6, 48, 10);
    c.strokeStyle = ed; c.lineWidth = 6; c.beginPath(); c.arc(x, cy, 30, 0, TAU); c.stroke(); c.lineWidth = 3; for (let k = 0; k < 4; k++) { const a = phi + (k * TAU) / 4; c.beginPath(); c.moveTo(x, cy); c.lineTo(x + Math.cos(a) * 30, cy + Math.sin(a) * 30); c.stroke(); }
    c.fillStyle = ed; c.beginPath(); c.arc(x, cy, 7, 0, TAU); c.fill(); c.beginPath(); c.arc(x + Math.cos(phi) * 30, cy + Math.sin(phi) * 30, 8, 0, TAU); c.fill();
  }
  // la donna della giostra (guarda verso la giostra). knob = punto che la mano tiene
  function donna(c, t, w) {
    const x = w.x === undefined ? WX : w.x, y = gy(x), s = 0.66, f = -1, sit = w.sit || 0, hh = lerp(1, 0.6, sit); let arm = w.arm, armLen = 116;
    if (sit > 0.02) { c.globalAlpha *= clamp(sit * 2); c.fillStyle = K(mix(DK, [120, 96, 84], w.L * 0.8)); c.fillRect(x + 6, y - 58, 84, 60); c.strokeStyle = K(mix(DK, [255, 226, 180], w.L), 0.4); c.lineWidth = 2; c.strokeRect(x + 6, y - 58, 84, 60); c.globalAlpha /= clamp(sit * 2); }
    if (w.knob) { const dx = (w.knob[0] - x) / (f * s) - 24, dy = (w.knob[1] - y) / s + 250 * hh; arm = Math.atan2(dy, dx) / D; armLen = Math.min(165, Math.hypot(dx, dy)); }
    if (w.warm > 0) glow(c, x, y - 150, 260, LAMP, 0.16 * w.warm);
    fig(c, t, x, y, s, { kind: 'robe', top: 'scarf', face: f, sit, head: w.head || 0, lean: w.lean || 0, arm, armLen, walk: w.walk || 0, phase: w.phase || 0, warm: w.warm || 0, trim: ACC });
    if (w.tear > 0) { const hx = x + f * s * 34, hy = y - s * (322 * hh + (1 - hh) * 26) + 4; glow(c, hx, hy, 15, [255, 255, 255], 0.5 * w.tear * (0.6 + 0.4 * Math.sin(t * 3.1))); c.fillStyle = C(255, 255, 255, 0.9 * w.tear); c.beginPath(); c.arc(hx, hy, 2.2, 0, TAU); c.fill(); }
  }
  function bimbo(c, t, k) {
    const a = k.a === undefined ? 1 : k.a; if (a <= 0) return; const y = (k.y === undefined ? gy(k.x) : k.y) - (k.jump || 0);
    c.save(); c.globalAlpha *= a; fig(c, t, k.x, y, k.s || 0.36, { kind: 'tunic', top: k.top || 'bare', face: k.face || 1, arm: k.arm, armW: 22, walk: k.walk || 0, phase: k.phase || 0, trim: k.trim || GOLD, seed: k.x }); c.restore();
  }
  const light = (o) => clamp(0.36 + 0.5 * o.lum * (1 - 0.32 * (o.grey || 0)) + 0.42 * (o.lamps || 0) * (1 - o.lum * 0.7));
  // una scena intera dai suoi parametri
  function scena(c, t, o) {
    cielo(c, t, o);
    c.save(); const cm = o.cam || WIDE; cam(c, cm[0], cm[1], cm[2], 540, cm[3]);
    terra(c, t, o);
    const L = light(o), Lf = clamp(0.36 + 0.5 * o.lum * (1 - 0.32 * (o.grey || 0)));
    for (const k of o.kids || []) bimbo(c, t, k);
    steccato(c, Lf);
    giostra(c, t, CX, gy(CX), GS, { th: o.th || 0, lamps: o.lamps || 0, night: 1 - o.lum * 0.75, light: L, riders: o.riders, girl: o.girl, wave: o.wave, cover: o.cover, flag: o.flag });
    if (o.spot > 0) glow(c, o.spotAt[0], o.spotAt[1], 170, MOON, 0.16 * o.spot);
    const phi = o.phi || 0; manovella(c, CRX, gy(CRX), phi, Lf);
    if (o.w) donna(c, t, Object.assign({ L: Lf, knob: o.w.crank ? [CRX + Math.cos(phi) * 30, gy(CRX) - 128 + Math.sin(phi) * 30] : null }, o.w));
    for (const k of o.front || []) bimbo(c, t, k);
    if (o.motes > 0) for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1180 - u * 760, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 40, al = Math.sin(u * Math.PI) * o.motes; glow(c, x, y, 22, LAMP, 0.4 * al); c.fillStyle = C(255, 244, 220, 0.85 * al); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
    c.restore();
  }
  const TH1 = -18 * D, TH3 = -42 * D, FRONT = gy(CX) + 58;
  const scenes = {
    // il giorno chiaro: i bambini corrono ai cavalli, lei gira la manovella, la giostra parte e i lumini si accendono
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), r = d - l1, tc = l1 + 0.16 * r, th = TH1 + 1.25 * ramp(s - tc, 1.8), mount = prog(s, l1 - 1.0, l1 - 0.3), lamps = prog(s, l1 + 0.5 * r, l1 + 0.82 * r), go = prog(s, tc, tc + 2);
      const front = [0, 1, 2].map((j) => { const q = prog(s, 0.3 + j * 0.35, l1 - 1.1), x = lerp(150 - j * 40, hX(j, TH1), ease(q)); return { x, y: lerp(gy(x), FRONT, ease(prog(q, 0.05, 0.5))), walk: q < 1 ? 1 : 0, phase: s * 9 + j * 2, top: ['cap', 'bun', 'bare'][j], trim: j === 1 ? ACC : GOLD, a: 1 - mount }; });
      const kids = [0, 1].map((j) => ({ x: 110 + j * 84, top: j ? 'hood' : 'cap', arm: -70 + 30 * Math.sin(t * 6 + j * 2) * go, jump: Math.abs(Math.sin(t * 5 + j * 1.6)) * 14 * go }));
      scena(c, t, { lum: 1, grey: 0, dx: s * 3, th, lamps, riders: [mount, mount, mount, 0, 0], girl: 1, wave: go, phi: (th - TH1) * 2.4 - 0.6, w: { crank: 1, lean: 2 + 2 * go * Math.sin(s * 3) }, kids, front, cam: [540, 1000, 1.03, 1048 - 10 * ease(prog(s, 0, d))] });
    },
    // il giorno grigio: la giostra si ferma, il telo scende, i bambini aspettano e se ne vanno, i giorni passano
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), l2 = lin('p2', 2), r2 = d - l2, grey = ease(prog(s, -0.4, 1.4)), q = Math.min(s, 1.5), th = 0.4 + 1.1 * (q - (q * q) / 3), drop = ease(prog(s, 0.4 * l1, l1 - 0.2));
      const tgo = l2 + 0.22 * r2, tday = l2 + 0.5 * r2, pass = prog(s, tday, d + 0.4), lum = 1 - 0.82 * Math.pow(Math.sin(pass * Math.PI * 1.5), 2), sit = ease(prog(s, tday - 0.4, tday + 0.8));
      const no = prog(s, l1, l1 + 0.5) * (1 - prog(s, l2 - 0.6, l2)), up = ease(prog(s, 0.3 * l1, 0.5 * l1)) * (1 - ease(prog(s, l1 - 0.5, l1 + 0.1)));
      const kids = [0, 1, 2].map((j) => { const g = Math.max(0, s - tgo - j * 0.25); return { x: 196 - j * 52 - g * 74, top: ['bun', 'cap', 'bare'][j], trim: j === 0 ? ACC : GOLD, face: g > 0 ? -1 : 1, walk: g > 0 ? 1 : 0, phase: g * 7, a: 1 - prog(g, 1.6, 2.6), y: gy(196 - j * 52 - g * 74) + Math.sin(t * 1.6 + j * 2) * (g > 0 ? 0 : 2) }; });
      scena(c, t, { lum, grey, dx: s * 3, cs: 1, th, lamps: 1 - prog(s, 0.2, 1.3), cover: { drop }, phi: (th - 0.4) * 2.4, w: { arm: lerp(lerp(78, -42, up), 20, no), head: 7 * Math.sin(s * 5.5) * no + 18 * sit, lean: -2 * up + 3 * sit, sit }, kids });
    },
    // la sera grigia: lei seduta accanto alla giostra coperta; la bambina scosta il telo e sale su un cavallo
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), r = l1, t1 = 0.34 * r, t2 = 0.6 * r, walk = prog(s, 0.2, t1 + 0.3), gx = lerp(150, 585, walk), lift = ease(prog(s, t1, t1 + 1.1)), q = ease(prog(s, t2 - 0.5, t2 + 0.7)), on = prog(s, t2 + 0.3, t2 + 0.9);
      const sx = hX(0, TH3), sy = gy(CX) - GS * 170, look = ease(prog(s, l1 + 0.3, l1 + 1.6));
      const front = [{ x: lerp(gx, sx - 6, q), y: lerp(FRONT, gy(CX) - 8, q), s: lerp(0.36, 0.3, q), walk: walk < 1 || (q > 0 && q < 1) ? 1 : 0, phase: s * 7, top: 'bun', trim: ACC, a: 1 - on }];
      scena(c, t, { lum: 0.46, grey: 0.85, dx: s * 2, th: TH3, cover: { lift }, riders: [on, 0, 0, 0, 0], girl: 0, wave: 0.25 * look, spot: on * (0.5 + 0.5 * look), spotAt: [sx, sy], w: { sit: 1, arm: 74, head: lerp(20, -5, look) + Math.sin(t * 1.2) * 1.5, lean: 3 - 3 * look }, front, cam: [lerp(590, 600, ease(prog(s, 0, d))), 1040, lerp(1.14, 1.2, ease(prog(s, 0, d))), 1040] });
    },
    // il telo cade, lei gira piano: i lumini a uno a uno, la luna dietro il tetto, i bambini che tornano
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), pull = ease(prog(s, 0.2 * l1, 0.2 * l1 + 1.3)), tcr = 0.2 * l1 + 1.5, th = TH3 + 0.55 * ramp(s - tcr, 2.2), stand = ease(prog(s, 0.1, 0.2 * l1 + 0.2));
      const lamps = prog(s, l1 + 0.1, l1 + 3.3), rise = ease(prog(s, l1 + 0.5, l2 + 1.0)), clr = ease(prog(s, l1, l2 + 0.5)), back = prog(s, l3 + 0.1, l3 + 2.6), warm = ease(prog(s, l3 + 1.2, d - 0.3));
      const reach = ease(prog(s, 0.1 * l1, 0.2 * l1 + 0.1)) * (1 - ease(prog(s, tcr - 0.5, tcr)));
      const kids = [0, 1, 2].map((j) => { const k = ease(prog(back, j * 0.12, 0.76 + j * 0.12)), x = lerp(-150 - j * 50, 196 - j * 52, k); return { x, top: ['bun', 'cap', 'bare'][j], trim: GOLD, walk: k < 1 ? 1 : 0, phase: s * 8 + j, arm: k >= 1 ? -70 + 26 * Math.sin(t * 5 + j * 2) : undefined, jump: k >= 1 ? Math.abs(Math.sin(t * 4.4 + j * 1.6)) * 10 : 0 }; });
      const zk = ease(prog(s, l2 - 0.8, l3 + 0.4));
      scena(c, t, { lum: lerp(0.46, 0.05, clr), grey: lerp(0.85, 0.08, clr), dx: s * 2, moon: [CX, lerp(1420, 716, rise), 176], moonlit: rise, th, lamps, cover: { lift: 1, pull }, riders: [1, 0, 0, 0, 0], girl: 0, wave: 0.3 + 0.7 * ease(prog(s, l2, l2 + 1.5)), phi: (th - TH3) * 2.4 - 0.6,
        w: s < tcr - 0.5 ? { sit: 1 - stand, arm: lerp(74, -38, reach), head: -4, lean: -3 * reach } : { crank: 1, head: lerp(8, -5, warm), lean: lerp(5, 1, warm), warm, tear: prog(s, tcr, tcr + 1) * (1 - prog(s, l1 + 1.2, l1 + 2.6)) },
        kids: back > 0 ? kids : [], motes: ease(prog(s, l2 - 0.4, l2 + 1.2)), cam: camMix([600, 1040, 1.2, 1040], WIDE, zk) });
    },
    // da allora: veloce nei giorni chiari, lenta in quelli grigi, con il telo per bandiera; poi la notte di luna
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const hf = 0.52 * l1, grey = ease(prog(s, hf - 0.5, hf + 0.9)) * (1 - 0.7 * ease(prog(s, l1 + 0.4, l2))), th = 1.9 * s - 1.35 * ramp(s - (hf - 0.6), 1.5), eve = ease(prog(s, l1 + 0.3, l2)), zk = ease(prog(s, l1 - 0.3, l1 + 1.4));
        const kids = [{ x: 200, top: 'cap', arm: -70 + 28 * Math.sin(t * 6), jump: Math.abs(Math.sin(t * 5)) * 12 }];
        scena(c, t, { lum: lerp(1, 0.5, eve), grey, dx: s * 3, th, lamps: 1, flag: 1, riders: [1, 1, 1, 1, 0], girl: 0, wave: 1 - 0.5 * grey, phi: th * 2.4, w: { crank: 1, lean: 2 + 2 * Math.sin(s * 3), head: -4 }, kids, cam: camMix(WIDE, [590, 940, 1.13, 1000], zk) });
        if (zk > 0) { c.save(); cam(c, ...camMix(WIDE, [590, 940, 1.13, 1000], zk).slice(0, 3), 540, camMix(WIDE, [590, 940, 1.13, 1000], zk)[3]); glow(c, CX + 110, gy(CX) + GS * (PEN + 30), 210, ACC, 0.2 * zk * (1 - ex) * (0.8 + 0.2 * Math.sin(t * 2.4))); c.restore(); }
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalAlpha = 1; o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
      const dk = 1 - ease(prog(s, -0.2, 0.9)); if (dk > 0) { c.fillStyle = C(5, 6, 18, dk); c.fillRect(0, 0, W, H); }   // entra dal buio: non affiora chiara dietro la lezione
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il poggio da più lontano, di notte, la giostra accesa che gira sotto la luna
  function finale(c, t, s) {
    const zk = ease(prog(s, 0, 9)), th = 0.8 * s;
    const kids = [0, 1].map((j) => ({ x: 120 + j * 76, top: j ? 'bare' : 'cap', arm: -70 + 22 * Math.sin(t * 4 + j * 2), jump: Math.abs(Math.sin(t * 3.6 + j * 1.6)) * 8 }));
    scena(c, t, { lum: 0.04, grey: 0, dx: s * 2, moon: [770, lerp(420, 372, zk), 84], moonlit: 1, th, lamps: 1, flag: 1, riders: [1, 1, 1, 0, 1], girl: 0, wave: 0.7, phi: th * 2.4, w: { crank: 1, lean: 2, head: -5, warm: 1 }, kids, motes: 1, cam: [540, 1000, lerp(0.96, 0.8, zk), lerp(1000, 936, zk)] });
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 430, 360, { alpha: 0.16 * wa, hi: 0.6 });
  }
  // motivo: la giostra. b la costruisce (pedana, tetto, aste, cavalli), lit accende i lumini e la fa girare; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s * 0.82, by = y + 14;
    if (ghost > 0) { c.save(); c.translate(x, by); c.scale(k, k); c.setLineDash([16, 14]); c.lineDashOffset = -t * 20; c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-RR, ROOF); c.lineTo(0, APEX); c.lineTo(RR, ROOF); c.ellipse(0, ROOF, RR, RYR, 0, 0, Math.PI); c.moveTo(0, APEX); c.lineTo(0, PEN); c.moveTo(RP, 6); c.ellipse(0, 6, RP, RYP, 0, 0, TAU); for (const q of [-0.7, 0, 0.7]) { c.moveTo(RH * q, ROOF + 30); c.lineTo(RH * q, 10); } c.stroke(); c.restore(); }
    if (b <= 0) return;
    const ts = t - (sc.lesson.start + lin('lesson', 1)), th = TH1 + (lit > 0 ? 0.9 * ramp(ts - 0.1, 1.8) : 0);
    if (lit > 0) glow(c, x, by - 200 * k, 560 * s, ACC, 0.2 * lit);
    giostra(c, t, x, by, k, { th, lamps: lit, night: 1, light: 0.52 + 0.42 * lit, build: b });
  }
  return { scenes, motif };
});
