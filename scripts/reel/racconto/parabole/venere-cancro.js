/* Parabola di Venere in Cancro — «La casa sulla marea».
   Scene proprie: p1 l'isolotto con la casa, la marea che si ritira, gli amici che attraversano la sabbia e la tavola apparecchiata; p2 la sera a tavola,
   la parola sbadata dell'amica (una scheggia fredda) che va a posarsi sul petto di lei; p3 le imposte e la porta che si chiudono, la marea che sale,
   i giorni che passano con la sabbia scoperta e la porta chiusa, la minestra che si raffredda; p4 la porta che si apre, lei che attraversa la sabbia bagnata
   con il lume, la scheggia che esce e si scioglie fra le due; p5 la marea che va e viene, la porta aperta con il lume sulla soglia;
   cta l'isolotto da più lontano con la strada di sabbia illuminata. Motivo: la casetta sullo scoglio con le imposte chiuse che apre la porta e lascia scendere una strada di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, smoke, chart, fig, o2, off2 } = A;
  const R = rng(4107), LT = [255, 222, 160], COLD = [170, 196, 255], PEARL = [255, 240, 226];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  // il mondo: riva a sinistra, strada di sabbia, scoglio con la casa a destra. CW sabbia, PL piano dello scoglio, SH riva, HZ orizzonte, LOW/HIGH livelli della marea
  const CW = 1250, PL = 1180, SH = 1206, HZ = 1128, LOW = 1284, HIGH = 1214;
  const SKY = { night: [[7, 9, 30], [18, 26, 72], [42, 52, 112]], dusk: [[30, 28, 80], [112, 78, 126], [238, 164, 144]], dawn: [[46, 60, 124], [150, 134, 174], [250, 210, 190]] };
  const gy = (x) => (x < 240 ? SH - Math.max(0, 90 - x) * 0.12 : x < 300 ? lerp(SH, CW, ease((x - 240) / 60)) : x < 440 ? CW + Math.sin((x - 300) * 0.045) * 2 : x < 495 ? lerp(CW, PL, ease((x - 440) / 55)) : x < 946 ? PL : lerp(PL, 1380, clamp((x - 946) / 30)));
  const POOLS = [[330, 1259, 22], [374, 1266, 30], [420, 1258, 19], [398, 1276, 15], [348, 1274, 12]];
  const GLN = Array.from({ length: 44 }, () => ({ w: 0.45 + R(), dx: R() - 0.5, p: R() * TAU })), WAV = Array.from({ length: 46 }, () => ({ x: R(), u: R(), w: 14 + R() * 40, p: R() * TAU, v: 6 + R() * 14 }));
  const TUFT = Array.from({ length: 9 }, () => ({ x: -40 + R() * 290, h: 12 + R() * 16, p: R() * TAU }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  const HX = 874, HW = 72, WALL = 172, ROOF = 78, DX0 = 812, DX1 = 866, DH = 150, WX0 = 884, WX1 = 930, WY0 = 1064, WY1 = 1114, TX0 = 512, TX1 = 746, TY = PL - 56;
  const BOWLS = [552, 632, 712], SEAT = { F: 548, O: 632, M: 714 }, SHORE = { F: 230, O: 182, M: 132 }, WXH = 798;
  // la macchina da presa: il punto (cx, cy) del mondo va al centro, all'altezza 1110 della scena; ms() porta un punto dello schermo nel mondo (la luna resta ferma in cielo)
  let CAM = { cx: 540, cy: 1150, z: 1 };
  const cam = (c, cx, cy, z) => { CAM = { cx, cy, z }; c.translate(540, 1110); c.scale(z, z); c.translate(-cx, -cy); };
  const ms = (sx, sy) => [CAM.cx + (sx - 540) / CAM.z, CAM.cy + (sy - 1110) / CAM.z];
  const wl = (tide) => lerp(LOW, HIGH, clamp(tide));
  // riflesso della luna (o del lume): una colonna di trattini che tremano, da y0 fino a y1
  function glints(c, t, mx, y0, y1, a, col = PEARL) {
    if (a <= 0) return; c.lineCap = 'round';
    GLN.forEach((g, i) => { const y = HZ + 5 + i * 6.4; if (y < y0 || y > y1) return; const w = (7 + i * 1.5) * g.w * (0.7 + 0.3 * Math.sin(t * 1.9 + g.p)), x = mx + g.dx * (10 + i * 2.6) + Math.sin(t * 0.9 + g.p) * 3, al = a * (0.8 - i * 0.012) * (0.5 + 0.5 * Math.sin(t * 2.3 + g.p * 3)) * clamp((y1 - y) / 24); if (al <= 0.01) return; c.strokeStyle = K(col, al); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); });
  }
  function seaFill(c, t, P) {
    const g = c.createLinearGradient(0, HZ, 0, 1440); g.addColorStop(0, K(P.sea)); g.addColorStop(0.45, K(mix(P.sea, [9, 13, 38], 0.6))); g.addColorStop(1, K([5, 7, 22])); c.fillStyle = g; c.fillRect(-500, HZ, W + 1000, 1200);
    c.lineCap = 'round'; for (const w of WAV) { const y = HZ + 8 + w.u * w.u * 290, x = ((w.x * 1700 + t * w.v) % 1700) - 320, k = 0.5 + w.u; c.strokeStyle = K(PEARL, (0.1 + 0.1 * P.br) * (0.5 + 0.5 * Math.sin(t * 1.1 + w.p))); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - w.w * k, y); c.quadraticCurveTo(x, y - 2.5, x + w.w * k, y); c.stroke(); }
  }
  // fondo: cielo, luna, mare lontano con il riflesso, riva, sabbia con le pozze, scoglio, palo della marea
  function back(c, t, o) {
    const dusk = o.dusk || 0, dawn = o.dawn || 0, night = clamp(1 - dusk * 0.75 - dawn), M0 = o.moon || [300, 520, 92], mo = ms(M0[0], M0[1]), mr = (M0[2] || 92) / CAM.z, ma = o.moonA === undefined ? 1 : o.moonA;
    const col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.dawn[i], dawn)), br = clamp(0.25 + 0.5 * dusk + 0.75 * dawn);
    const P = (o.P = { sea: mix(col[2], [22, 34, 92], 0.55), rock: mix([10, 11, 28], [30, 32, 58], br * 0.7), sand: mix([96, 88, 112], [214, 186, 170], br), br, mo, ma });
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, night, -(o.dx || 0));
    if (ma > 0) moon(c, mo[0], mo[1], mr, 0.96 * ma);
    if (dusk > 0) glow(c, 940, HZ, 620, [255, 170, 130], 0.3 * dusk); if (dawn > 0) glow(c, 120, HZ, 700, [255, 216, 180], 0.34 * dawn);
    seaFill(c, t, P); c.fillStyle = K(PEARL, 0.16 + 0.2 * br); c.fillRect(-500, HZ, W + 1000, 2);
    if (ma > 0) glow(c, mo[0], HZ + 40, 150, PEARL, 0.12 * ma); glints(c, t, mo[0], HZ, 1320, 0.95 * ma);
    // riva e scoglio
    c.fillStyle = K(P.rock); c.beginPath(); c.moveTo(916, PL + 4); c.lineTo(944, 1096); c.lineTo(962, 1074); c.lineTo(978, 1118); c.lineTo(1004, 1150); c.lineTo(1020, 1400); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-500, 2300); for (let x = -500; x <= 1000; x += 10) c.lineTo(x, gy(x)); c.lineTo(1000, 2300); c.closePath(); c.fill();
    c.strokeStyle = K([255, 210, 170], 0.14 + 0.2 * br); c.lineWidth = 2.5; c.beginPath(); for (let x = -500; x <= 976; x += 10) { if (x === -500) c.moveTo(x, gy(x)); else c.lineTo(x, gy(x)); } c.stroke();
    // la strada di sabbia
    const sg = c.createLinearGradient(0, CW - 4, 0, CW + 44); sg.addColorStop(0, K(P.sand)); sg.addColorStop(1, K(mix(P.sand, P.rock, 0.86))); c.fillStyle = sg;
    c.beginPath(); for (let x = 248; x <= 490; x += 8) { if (x === 248) c.moveTo(x, gy(x)); else c.lineTo(x, gy(x)); } c.lineTo(490, CW + 44); c.lineTo(248, CW + 44); c.closePath(); c.fill();
    for (const [px, py, pr] of POOLS) { const warm = o.lampX === undefined ? 0 : clamp(1 - Math.abs(px - o.lampX) / 130), pc = mix(mix(P.sea, PEARL, 0.42), LT, warm); c.fillStyle = K(pc, 0.78); c.beginPath(); c.ellipse(px, py, pr, pr * 0.17, 0, 0, TAU); c.fill(); const w = pr * 0.45 * (0.6 + 0.4 * Math.sin(t * 2.3 + px)); c.strokeStyle = K(warm > 0.3 ? LT : PEARL, 0.9 * Math.max(ma, warm)); c.lineWidth = 2; c.beginPath(); c.moveTo(px - w, py); c.lineTo(px + w, py); c.stroke(); }
    c.lineCap = 'round'; for (const g of TUFT) { const sw = Math.sin(t * 1.3 + g.p) * 4, y = gy(g.x) + 2; c.strokeStyle = K(mix([34, 44, 60], [110, 130, 110], br), 0.9); c.lineWidth = 2.2; c.beginPath(); c.moveTo(g.x - 4, y); c.lineTo(g.x - 8 + sw, y - g.h * 0.8); c.moveTo(g.x, y); c.lineTo(g.x + sw, y - g.h); c.moveTo(g.x + 4, y); c.lineTo(g.x + 9 + sw, y - g.h * 0.7); c.stroke(); }
    // il palo della marea, con gli anelli
    c.strokeStyle = K(mix([22, 22, 48], [52, 50, 80], br)); c.lineWidth = 8; c.beginPath(); c.moveTo(286, 1300); c.lineTo(284, 1136); c.stroke(); c.strokeStyle = K(GOLD, 0.8); c.lineWidth = 2.5; for (const y of [1148, 1180, 1212]) { c.beginPath(); c.moveTo(279, y); c.lineTo(290, y); c.stroke(); }
  }
  // la casa: win = finestre accese, shut = imposte chiuse, door = porta aperta, lamp = lume sulla soglia, slit = filo di luce sotto la porta chiusa
  function hut(c, t, o) {
    const win = o.win || 0, sh = o.shut || 0, op = o.door || 0, P = o.P, yT = PL - WALL, fl = 0.88 + 0.12 * Math.sin(t * 7.3) * Math.sin(t * 3.1), wl2 = win * (1 - sh);
    const wallC = mix(mix([15, 16, 40], [40, 40, 70], P.br * 0.7), [66, 44, 52], win * 0.3);
    c.fillStyle = K(mix(wallC, [8, 8, 22], 0.4)); c.fillRect(910, yT - ROOF * 0.84, 18, 60); if (win > 0.05) smoke(c, t, 919, yT - ROOF * 0.84, win * 0.9, 0.55);
    c.fillStyle = K(wallC); c.fillRect(HX - HW, yT, HW * 2, WALL + 2);
    c.fillStyle = K(mix([9, 10, 26], [26, 26, 52], P.br * 0.7)); c.beginPath(); c.moveTo(HX - HW - 16, yT + 2); c.lineTo(HX, yT - ROOF); c.lineTo(HX + HW + 16, yT + 2); c.closePath(); c.fill();
    c.strokeStyle = K(ACC, 0.42); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(HX - HW - 16, yT + 2); c.lineTo(HX, yT - ROOF); c.lineTo(HX + HW + 16, yT + 2); c.stroke();
    c.strokeStyle = K([255, 210, 170], 0.2); c.lineWidth = 2; c.strokeRect(HX - HW, yT + 2, HW * 2, WALL);
    // l'occhio del solaio
    c.fillStyle = win > 0 ? K([255, 200, 124], 0.9 * win * fl) : K([40, 52, 96], 0.6); c.beginPath(); c.arc(HX, yT - 26, 11, 0, TAU); c.fill(); if (win > 0) glow(c, HX, yT - 26, 40, LT, 0.4 * win);
    // la finestra e le imposte
    c.fillStyle = K([34, 44, 88], 0.75); c.fillRect(WX0, WY0, WX1 - WX0, WY1 - WY0);
    if (win > 0) { c.fillStyle = K([255, 204, 128], win * fl); c.fillRect(WX0, WY0, WX1 - WX0, WY1 - WY0); if (wl2 > 0) glow(c, (WX0 + WX1) / 2, (WY0 + WY1) / 2, 130 * wl2, LT, 0.5 * wl2 * fl); }
    c.strokeStyle = K([20, 18, 40]); c.lineWidth = 3; c.beginPath(); c.moveTo((WX0 + WX1) / 2, WY0); c.lineTo((WX0 + WX1) / 2, WY1); c.moveTo(WX0, (WY0 + WY1) / 2); c.lineTo(WX1, (WY0 + WY1) / 2); c.stroke();
    const pw = (WX1 - WX0) / 2; for (const k of [-1, 1]) { const hx = k < 0 ? WX0 : WX1, ex = hx + k * pw * Math.cos(Math.PI * sh), x0 = Math.min(hx, ex), w = Math.abs(ex - hx); if (w < 1) continue; c.fillStyle = K(mix([30, 28, 58], [60, 52, 78], P.br)); c.fillRect(x0, WY0 - 2, w, WY1 - WY0 + 4); c.strokeStyle = K(GOLD, 0.75); c.lineWidth = 2; c.strokeRect(x0, WY0 - 2, w, WY1 - WY0 + 4); c.lineWidth = 1.4; c.strokeStyle = K(GOLD, 0.5); for (let y = WY0 + 8; y < WY1; y += 10) { c.beginPath(); c.moveTo(x0 + 2, y); c.lineTo(x0 + w - 2, y); c.stroke(); } }
    // la porta
    const dy = PL - DH, dw = DX1 - DX0; c.fillStyle = K([5, 5, 16]); c.fillRect(DX0, dy, dw, DH + 2);
    if (op > 0) { glow(c, (DX0 + DX1) / 2, PL - 50, 260 * op, LT, 0.46 * op * fl); c.fillStyle = K([255, 210, 136], op * fl); c.fillRect(DX0, dy, dw, DH + 2); const lg = c.createLinearGradient(DX0 + 20, PL, 510, PL); lg.addColorStop(0, K(LT, 0.5 * op)); lg.addColorStop(1, K(LT, 0)); c.fillStyle = lg; c.fillRect(510, PL - 3, DX1 - 510, 7); }
    const th = op * 104 * D, ex = DX1 - dw * Math.cos(th), x0 = Math.min(ex, DX1), w = Math.abs(DX1 - ex);
    if (w > 0.8) { c.fillStyle = K(mix([22, 20, 46], [46, 40, 66], P.br)); c.fillRect(x0, dy, w, DH + 2); c.strokeStyle = K(GOLD, 0.8); c.lineWidth = 2.4; c.strokeRect(x0, dy, w, DH + 2); if (w > 16) { c.lineWidth = 1.4; c.strokeStyle = K(GOLD, 0.4); for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(x0 + w * i / 3, dy + 4); c.lineTo(x0 + w * i / 3, PL - 2); c.stroke(); } c.fillStyle = K(GOLD, 0.95); c.beginPath(); c.arc(ex + (ex < DX1 ? 9 : -9), PL - 70, 3.4, 0, TAU); c.fill(); } }
    if (o.slit > 0) { c.fillStyle = K([255, 200, 130], 0.8 * o.slit * fl); c.fillRect(DX0 + 4, PL - 3, dw - 8, 3); glow(c, (DX0 + DX1) / 2, PL, 50, LT, 0.22 * o.slit * fl); }
    if (o.lamp > 0) lamp(c, t, 876, PL, 0.8, o.lamp);
  }
  function lamp(c, t, x, y, s, a) { const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); glow(c, x, y - 18 * s, 170 * s * fl, LT, 0.55 * a); c.fillStyle = K([255, 214, 140], a); c.beginPath(); c.roundRect(x - 10 * s, y - 32 * s, 20 * s, 30 * s, 5 * s); c.fill(); c.strokeStyle = K(INK); c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(x, y - 36 * s, 6 * s, Math.PI, 0); c.stroke(); glow(c, x, y - 18 * s, 34 * s, PEARL, 0.8 * a * fl); }
  // la tavola apparecchiata davanti alla casa: bowls = quante scodelle, steam = quanto fumano
  function table(c, t, o) {
    const n = o.bowls === undefined ? 3 : o.bowls, st = o.steam === undefined ? 1 : o.steam, warm = (o.win || 0) * (1 - (o.shut || 0));
    c.fillStyle = K([9, 9, 24]); c.fillRect(TX0 + 12, TY, 9, 56); c.fillRect(TX1 - 21, TY, 9, 56);
    const cl = mix([44, 40, 72], [120, 92, 100], 0.25 + 0.5 * warm); c.fillStyle = K(cl); c.fillRect(TX0, TY, TX1 - TX0, 20); for (let x = TX0 + 11; x < TX1; x += 22) { c.beginPath(); c.arc(x, TY + 20, 11, 0, Math.PI); c.fill(); }
    c.fillStyle = K(ACC, 0.75); c.fillRect(TX0 - 3, TY - 3, TX1 - TX0 + 6, 4);
    BOWLS.forEach((x, i) => { if (i >= n) return; c.fillStyle = K(mix([150, 140, 160], PEARL, 0.35 + 0.65 * Math.max(warm, 0.3))); c.beginPath(); c.ellipse(x, TY - 14, 15, 12, 0, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = K(mix([96, 70, 70], [236, 170, 110], st)); c.beginPath(); c.ellipse(x, TY - 14, 13, 3, 0, 0, TAU); c.fill();
      if (st > 0.02) { c.lineCap = 'round'; for (let j = 0; j < 2; j++) { const u = (t * 0.35 + j * 0.5 + i * 0.27) % 1; c.strokeStyle = K([236, 240, 255], 0.55 * st * Math.sin(u * Math.PI)); c.lineWidth = 2.2; c.beginPath(); const y0 = TY - 20 - u * 44; c.moveTo(x + (j ? 4 : -4), y0); c.quadraticCurveTo(x + (j ? 10 : -10) + Math.sin(t * 2 + i + j) * 4, y0 - 10, x + (j ? 3 : -3), y0 - 20); c.stroke(); } } });
    if (n >= 3) { c.fillStyle = K(mix([120, 112, 140], PEARL, 0.5)); c.beginPath(); c.moveTo(668, TY - 3); c.lineTo(665, TY - 24); c.quadraticCurveTo(672, TY - 34, 679, TY - 24); c.lineTo(676, TY - 3); c.closePath(); c.fill(); }
  }
  // il mare davanti: copre tutto ciò che sta sotto il livello della marea
  function water(c, t, o) {
    const WL = wl(o.tide || 0), P = o.P, wv = (x) => WL + Math.sin(x * 0.021 + t * 1.3) * 2.6 + Math.sin(x * 0.05 - t * 0.9) * 1.6;
    c.save(); c.beginPath(); c.moveTo(-500, 2300); for (let x = -500; x <= 1580; x += 16) c.lineTo(x, wv(x)); c.lineTo(1580, 2300); c.closePath(); c.clip(); seaFill(c, t, P);
    glints(c, t, P.mo[0], HZ, WL + 90, 0.95 * P.ma);
    if (o.lampX !== undefined) glints(c, t, o.lampX, WL, WL + 60, 0.7, LT);
    c.restore();
    c.strokeStyle = K(PEARL, 0.3 + 0.2 * P.br); c.lineWidth = 2.4; c.beginPath(); for (let x = -500; x <= 1580; x += 16) { if (x === -500) c.moveTo(x, wv(x)); else c.lineTo(x, wv(x)); } c.stroke();
    const rd = o.road || 0; if (rd > 0) { for (let x = 262; x <= 500; x += 34) glow(c, x, gy(x) + 3, 54, LT, 0.3 * rd * (0.75 + 0.25 * Math.sin(t * 2.2 + x * 0.05))); c.strokeStyle = K(LT, 0.5 * rd); c.lineWidth = 3; c.setLineDash([16, 14]); c.lineDashOffset = -t * 22; c.beginPath(); for (let x = 252; x <= 512; x += 8) { if (x === 252) c.moveTo(x, gy(x) + 5); else c.lineTo(x, gy(x) + 5); } c.stroke(); c.setLineDash([]); }
  }
  function world(c, t, o, act = {}) { back(c, t, o); hut(c, t, o); if (act.behind) act.behind(); if (o.table !== 0) table(c, t, o); if (act.front) act.front(); water(c, t, o); }
  // le figure: W la donna della casa, F l'amica, M l'uomo con il berretto, O la vecchia con lo scialle
  const WHO = { W: { kind: 'gown', top: 'bun', trim: ACC, sz: 0.5 }, F: { kind: 'robe', top: 'scarf', trim: GOLD, sz: 0.5 }, M: { kind: 'tunic', top: 'cap', sz: 0.52 }, O: { kind: 'robe', top: 'hood', sz: 0.44, hold: 'staff', arm: 52, lean: 5, seed: 4 } };
  const P = (c, t, k, x, o = {}) => { const w = WHO[k]; fig(c, t, x, gy(x) + 2, w.sz, Object.assign({}, w, o)); };
  const chest = (x) => [x, gy(x) - 116];
  // la parola che ferisce: una scheggia fredda; melt la scioglie in luce
  function shard(c, t, x, y, a, melt = 0, rot = 0.5) {
    if (a <= 0) return; const col = mix(COLD, ACC, melt), r = 12 * (1 - melt * 0.6);
    glow(c, x, y, lerp(34, 190, melt) * (0.9 + 0.1 * Math.sin(t * 5)), col, lerp(0.75, 0.5, melt) * a);
    if (melt < 1) { c.save(); c.translate(x, y); c.rotate(rot + Math.sin(t * 2) * 0.1); c.fillStyle = K(mix([236, 242, 255], PEARL, melt), a * (1 - melt)); c.beginPath(); c.moveTo(-r * 1.5, 0); c.lineTo(0, -r * 0.42); c.lineTo(r * 1.5, 0); c.lineTo(0, r * 0.42); c.closePath(); c.fill(); c.restore(); }
  }
  // l'attraversata di p5 e del finale: q = secondi da quando la porta si apre
  const crossQ = (t) => t - (sc.p5.start + lin('p5', 1) + 0.9);
  function crossing(c, t, q) { [['F', 0, 5.6], ['O', 0.7, 7.8], ['M', 1.3, 8.4]].forEach(([k, a, b], i) => { const u = prog(q, a, b); P(c, t, k, lerp(SHORE[k], SEAT[k], u), { face: 1, walk: u > 0 && u < 1 ? 1 : 0, phase: q * (7 - i * 0.6) + i, arm: k === 'O' ? 52 : 34 - 50 * ease(prog(u, 0.86, 1)), warm: 0.4 * u }); }); }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), ebb = ease(prog(s, 0.4, l1 + 0.5)), zk = ease(prog(s, l1 + 1.4, d - 0.2));
      cam(c, lerp(540, 640, zk), lerp(1250, 1216, zk), lerp(1, 1.42, zk));
      const go = [['F', l1 + 0.3, d - 2.0], ['O', l1 + 0.8, d - 1.1], ['M', l1 + 1.3, d - 0.5]], hi = ease(prog(s, d - 2.4, d - 1.2));
      world(c, t, { dusk: 1 - 0.4 * prog(s, 0, d), tide: 0.94 * (1 - ebb), moon: [290, lerp(500, 380, zk), lerp(96, 104, zk)], win: 1, door: 1, bowls: Math.floor(prog(s, 0.8, l1 + 0.4) * 3.01), steam: 1 }, {
        behind() { go.forEach(([k, a, b], i) => { const u = prog(s, a, b); P(c, t, k, lerp(SHORE[k], SEAT[k], u), { face: 1, walk: u > 0 && u < 1 ? 1 : 0, phase: s * (7 - i * 0.6) + i, arm: k === 'O' ? 52 : 34, head: u <= 0 ? -4 : 0, warm: 0.4 * u }); }); },
        front() { P(c, t, 'W', WXH, { face: -1, arm: lerp(24 + Math.sin(s * 2.6) * 14, -36 + Math.sin(s * 5) * 8, hi), head: -4 * hi, warm: 0.6 }); },
      });
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), k = ease(prog(s, 0, d)), laugh = ease(prog(s, 0.3, 1.0)) * (1 - ease(prog(s, l1 - 0.2, l1 + 0.8)));
      const fly = ease(prog(s, l1 - 1.2, l1 - 0.2)), hurt = ease(prog(s, l1 - 0.3, l1 + 1.0)), fx = SEAT.F, wx = WXH, mth = [fx + 26, gy(fx) - 158], [cx, cy] = chest(wx - 6);
      cam(c, lerp(672, 690, k), 1152, 1.82 + 0.14 * k);
      world(c, t, { dusk: 0.3 * (1 - k), moon: [290, 380, 104], win: 1 - 0.3 * hurt, door: 1 - 0.25 * hurt, steam: 1 }, {
        behind() {
          P(c, t, 'F', fx, { face: 1, arm: lerp(50, -64, laugh) + Math.sin(s * 6) * 10 * laugh, head: -6 * laugh + Math.sin(s * 11) * 5 * laugh, warm: 0.5 });
          P(c, t, 'O', SEAT.O, { face: 1, head: Math.sin(s * 2.1) * 4, warm: 0.4 }); P(c, t, 'M', SEAT.M, { face: -1, head: Math.sin(s * 9 + 1) * 4 * laugh + 6 * hurt, warm: 0.4 });
        },
        front() { P(c, t, 'W', wx, { face: -1, arm: lerp(38 + Math.sin(s * 2.4) * 8, 70, hurt), head: lerp(-4, 18, hurt), warm: 0.6 * (1 - hurt) }); },
      });
      if (laugh > 0 && fly < 1) for (let i = 0; i < 2; i++) { const u = (s * 1.1 + i / 2) % 1; c.strokeStyle = K(LT, 0.8 * (1 - u) * laugh); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(mth[0], mth[1], 8 + u * 26, -0.8, 0.5); c.stroke(); }
      if (s > l1 - 1.2) shard(c, t, lerp(mth[0], cx, fly), lerp(mth[1], cy, fly) - Math.sin(fly * Math.PI) * 26, clamp(fly * 4) * (1 - 0.25 * hurt), 0, 0.5);
      c.fillStyle = C(4, 6, 20, 0.26 * hurt); c.fillRect(-400, -400, W + 800, 2800);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), shut = ease(prog(s, 0.7, 1.9)), inn = prog(s, 2.1, 2.9), door = 1 - ease(prog(s, 2.7, 3.5));
      const wide = ease(prog(s, 2.6, Math.max(4.2, l1 - 0.2))), tbl = ease(prog(s, l2 - 0.5, l2 + 1.4)), gone = 1 - ease(prog(s, l2 - 1.2, l2 - 0.5)), ph = prog(s, l1 - 0.3, l2 - 0.2) * TAU * 2, day = 0.5 - 0.5 * Math.cos(ph), calm = 1 - tbl;
      const tide = s < l1 - 0.3 ? ease(prog(s, 2.6, l1 - 0.3)) : 0.5 + 0.5 * Math.cos(ph), low = Math.pow(day, 2);
      cam(c, lerp(lerp(790, 540, wide), 640, tbl), lerp(lerp(1196, 1250, wide), 1166, tbl), lerp(lerp(1.5, 1, wide), 1.8, tbl));
      const come = (i) => eout(prog(s, l1 - 0.2 + i * 0.3, l1 + 1.6 + i * 0.3)), wx = lerp(862, 840, ease(inn)), mp = prog(s, 0, d);
      world(c, t, { dawn: 0.85 * day * calm, moon: [lerp(290, 640, mp), 380 - Math.sin(mp * Math.PI) * 50, lerp(104, 100, mp)], moonA: 1 - 0.8 * day * calm, tide, win: 0.8 * (1 - ease(prog(s, 2.9, 3.9))), shut, door, slit: ease(prog(s, 3.5, 4.2)) * 0.8, steam: 1 - ease(prog(s, l1, l2 + 1.6)) }, {
        behind() { c.save(); c.globalAlpha *= gone; ['M', 'O', 'F'].forEach((k, i) => { const u = come(i), step = k === 'F' ? low * 100 : k === 'M' ? low * 14 : 0; if (u <= 0) return; P(c, t, k, lerp(-90 + i * 30, SHORE[k], u) + step, { face: 1, walk: u < 1 || (step > 3 && step < (k === 'F' ? 96 : 12)) ? 1 : 0, phase: s * 6 + i, arm: k === 'O' ? 52 : k === 'F' ? lerp(40, -34, low) : 40, head: k === 'F' ? -6 * low : 4 }); }); c.restore(); },
        front() { if (inn < 1) { c.save(); c.globalAlpha *= 1 - ease(prog(inn, 0.55, 1)); const f = inn > 0.05 ? -1 : 1; P(c, t, 'W', wx, { face: f, arm: inn > 0.05 ? 62 : lerp(40, -24, ease(prog(s, 0.3, 0.9))) + 26 * ease(prog(s, 1.7, 2.1)), head: 14, walk: inn > 0.05 ? 1 : 0, phase: s * 7 }); const [sx, sy] = chest(wx + f * 6); shard(c, t, sx, sy, 0.75); c.restore(); } },
      });
      c.fillStyle = C(4, 6, 20, 0.2 * (1 - day * calm)); c.fillRect(-400, -400, W + 800, 2800);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), door = ease(prog(s, 0.3, 1.2)), wk = prog(s, 1.2, Math.max(3.4, l1 - 0.5)), ke = ease(wk), wx = lerp(838, 402, ke);
      const fx = lerp(236, 262, ease(prog(wk, 0.8, 1))) + 18 * ease(prog(s, l2 + 0.5, l2 + 1.8)), out = ease(prog(s, l1 + 0.1, l1 + 1.5)), melt = ease(prog(s, l2 + 0.4, l2 + 2.4));
      cam(c, lerp(770, 338, ke), lerp(1200, 1238, ke), lerp(1.5, 1.9, ke));
      const [sx, sy] = chest(wx - 6), hx = wx - 0.5 * (24 + Math.cos(38 * D) * 116);
      world(c, t, { tide: 0, moon: [lerp(640, 250, ke), lerp(380, 420, ke), 100], win: 0.5 * door, shut: 1 - door, door, steam: 0, lampX: hx }, {
        behind() { c.save(); c.globalAlpha *= ease(prog(ke, 0.78, 0.96)); P(c, t, 'F', fx, { face: 1, walk: (wk > 0.8 && wk < 1) || (s > l2 + 0.5 && s < l2 + 1.8) ? 1 : 0, phase: s * 6, arm: lerp(lerp(44, 20, out), -16, ease(prog(s, l2 + 0.8, l2 + 2.2))), head: lerp(0, 14, ease(prog(s, l2 - 0.2, l2 + 0.6))) - 18 * ease(prog(s, l2 + 1.4, l2 + 2.6)), warm: 0.2 + 0.5 * melt }); c.restore(); },
        front() { c.save(); c.globalAlpha *= clamp(prog(s, 0.8, 1.3)); P(c, t, 'W', wx, { face: -1, walk: wk > 0 && wk < 1 ? 1 : 0, phase: s * 7, arm: 38, hold: 'lantern', head: lerp(12, -8, ease(prog(s, l1 - 0.3, l1 + 0.5))), warm: 0.3 + 0.5 * melt }); c.restore(); },
      });
      const mx = (wx + fx) / 2 - 4, my = gy(wx) - 172;
      if (s > 1.0) shard(c, t, lerp(sx, mx, out), lerp(sy, my, out) - Math.sin(out * Math.PI) * 10, clamp(prog(s, 1.0, 1.5)) * (0.75 + 0.25 * out) * (1 - ease(prog(s, l2 + 2.0, l2 + 3.4)) * 0.6), melt, 0.5 + out * 1.1);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const ph = prog(s, 0, l1 + 0.4) * TAU * 1.5, door = ease(prog(s, l1 + 0.1, l1 + 1.1)), q = crossQ(t), dn = ease(prog(s, 0.5, l1 + 0.5)) * (1 - 0.55 * ease(prog(s, l2 - 1.6, l2 + 0.2)));
        c.save(); cam(c, 540, 1250, 1);
        world(c, t, { dawn: 0.9 * dn, dusk: 0.4 * ease(prog(s, l2 - 1.6, l2 + 0.2)), moon: [540, 470, 84], moonA: (1 - 0.75 * dn) * ease(prog(s, 0, 1.1)), tide: 0.5 + 0.5 * Math.cos(ph), win: door, shut: 1 - ease(prog(s, l1 + 0.6, l1 + 1.6)), door, lamp: ease(prog(s, l1 + 0.7, l1 + 1.5)), road: ease(prog(s, l1 + 1.0, l1 + 2.4)), steam: door, bowls: door > 0.5 ? 3 : 0 }, {
          behind() { crossing(c, t, q); },
          front() { if (door > 0.3) { c.save(); c.globalAlpha *= clamp((door - 0.3) * 3); P(c, t, 'W', WXH, { face: -1, arm: -30 + Math.sin(t * 3) * 12, head: -6, warm: 0.6 }); c.restore(); } },
        }); c.restore(); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: l'isolotto da più lontano, la luna al centro della ruota, la strada di sabbia illuminata, gli amici che attraversano, la porta aperta
  function finale(c, t, s) {
    const z = 1 - ease(prog(s, 0, 9)) * 0.09, up = ease(prog(s, 0.4, 3.6)) * 150, q = crossQ(t);
    c.save(); cam(c, 540, 1250 + up / z, z);
    world(c, t, { dusk: 0.4, moon: [540, 470, 84], tide: 0, win: 1, door: 1, lamp: 1, road: 1, steam: 1 }, {
      behind() { crossing(c, t, q); }, front() { P(c, t, 'W', WXH, { face: -1, arm: -30 + Math.sin(t * 3) * 12, head: -6, warm: 0.7 }); },
    });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.4 * al); c.fillStyle = K(PEARL, 0.85 * al); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  }
  // motivo: la casetta sullo scoglio. b la costruisce (scoglio, muri, tetto, porta e imposte chiuse); lit apre le imposte e la porta e fa scendere la strada di luce; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = 1.12 * s / 0.6, y0 = y - 32 * k, yb = y0 - 58 * k, hw = 64 * k, wall = 100 * k, roof = 62 * k, yT = yb - wall, dx = x - 24 * k, dw = 19 * k, dh = 72 * k, wx = x + 30 * k, ww = 17 * k, wy = yb - 62 * k;
    const outline = () => { c.beginPath(); c.moveTo(x - 168 * k, y0); c.lineTo(x - 128 * k, y0 - 30 * k); c.lineTo(x - 92 * k, yb); c.lineTo(x - hw, yb); c.lineTo(x - hw, yT); c.lineTo(x - hw - 12 * k, yT); c.lineTo(x, yT - roof); c.lineTo(x + hw + 12 * k, yT); c.lineTo(x + hw, yT); c.lineTo(x + hw, yb); c.lineTo(x + 96 * k, yb); c.lineTo(x + 122 * k, y0 - 36 * k); c.lineTo(x + 168 * k, y0); c.closePath(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.62 * ghost); c.lineWidth = 3; outline(); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    const pa = (a0, a1) => ease(prog(b, a0, a1)), aR = pa(0, 0.25), aW = pa(0.2, 0.5), aF = pa(0.45, 0.7), aD = pa(0.65, 0.92), fl = 0.9 + 0.1 * Math.sin(t * 6.1) * Math.sin(t * 2.7);
    if (lit > 0) { glow(c, dx, yb - 30 * k, 430 * k, ACC, 0.3 * lit); glow(c, dx, yb - 30 * k, 200 * k, LT, 0.42 * lit * fl); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    // il mare attorno allo scoglio
    c.strokeStyle = K(ACC, 0.5 * aR); c.lineWidth = 2.4; for (let i = 0; i < 2; i++) for (const sd of [-1, 1]) { c.beginPath(); for (let u = 0; u <= 1.001; u += 0.1) { const px = x + sd * (178 + i * 26 + u * 84) * k, py = y0 + (6 + i * 16) * k + Math.sin(u * 9 + t * 2 + i * 2 + sd) * 3 * k; if (u === 0) c.moveTo(px, py); else c.lineTo(px, py); } c.stroke(); }
    // lo scoglio
    c.save(); c.globalAlpha *= aR; c.fillStyle = K([13, 14, 36]); c.beginPath(); c.moveTo(x - 168 * k, y0); c.lineTo(x - 128 * k, y0 - 30 * k); c.lineTo(x - 92 * k, yb); c.lineTo(x + 96 * k, yb); c.lineTo(x + 122 * k, y0 - 36 * k); c.lineTo(x + 168 * k, y0); c.closePath(); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 3.2; c.stroke(); c.restore();
    // i muri
    c.save(); c.globalAlpha *= aW; c.fillStyle = K(mix([17, 18, 44], [74, 50, 56], lit)); c.fillRect(x - hw, yT, hw * 2, wall); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3.2; c.strokeRect(x - hw, yT, hw * 2, wall); c.restore();
    // il tetto
    c.save(); c.globalAlpha *= aF; c.fillStyle = K([10, 11, 30]); c.beginPath(); c.moveTo(x - hw - 12 * k, yT); c.lineTo(x, yT - roof); c.lineTo(x + hw + 12 * k, yT); c.closePath(); c.fill(); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3.2; c.stroke(); c.restore();
    // la porta e la finestra con le imposte
    c.save(); c.globalAlpha *= aD;
    c.fillStyle = K([5, 5, 16]); c.fillRect(wx - ww, wy - ww, ww * 2, ww * 2); if (lit > 0) { c.fillStyle = K([255, 208, 132], lit * fl); c.fillRect(wx - ww, wy - ww, ww * 2, ww * 2); }
    for (const sd of [-1, 1]) { const hx = wx + sd * ww, ex = hx - sd * ww * Math.cos(Math.PI * lit), x0 = Math.min(hx, ex), w = Math.abs(ex - hx); if (w < 1) continue; c.fillStyle = K([30, 28, 58]); c.fillRect(x0, wy - ww - 2, w, ww * 2 + 4); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 2.2; c.strokeRect(x0, wy - ww - 2, w, ww * 2 + 4); c.lineWidth = 1.4; for (let yy = wy - ww + 7 * k; yy < wy + ww; yy += 8 * k) { c.beginPath(); c.moveTo(x0 + 2, yy); c.lineTo(x0 + w - 2, yy); c.stroke(); } }
    c.fillStyle = K([5, 5, 16]); c.fillRect(dx - dw, yb - dh, dw * 2, dh); if (lit > 0) { c.fillStyle = K([255, 214, 140], lit * fl); c.fillRect(dx - dw, yb - dh, dw * 2, dh); }
    const th = lit * 104 * D, ex = dx + dw - dw * 2 * Math.cos(th), x0 = Math.min(ex, dx + dw), w = Math.abs(dx + dw - ex);
    if (w > 0.8) { c.fillStyle = K([24, 22, 50]); c.fillRect(x0, yb - dh, w, dh); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 2.6; c.strokeRect(x0, yb - dh, w, dh); if (w > 14) { c.fillStyle = K(GOLD); c.beginPath(); c.arc(ex + 7 * k, yb - dh * 0.46, 3 * k, 0, TAU); c.fill(); } }
    c.restore();
    // la strada di luce che scende dalla porta sull'acqua
    if (lit > 0) { const y1 = y + 170 * k, g = c.createLinearGradient(0, yb, 0, y1); g.addColorStop(0, K(LT, 0.85 * lit)); g.addColorStop(0.35, K(ACC, 0.5 * lit)); g.addColorStop(1, K(ACC, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(dx - dw, yb); c.lineTo(dx + dw, yb); c.lineTo(dx + 84 * k, y1); c.lineTo(dx - 84 * k, y1); c.closePath(); c.fill();
      for (let i = 0; i < 9; i++) { const u = ((t * 0.16 + i / 9) % 1), py = lerp(yb + 8 * k, y1, u), w = lerp(dw, 80 * k, u) * (0.6 + 0.3 * Math.sin(t * 2.4 + i * 1.9)); c.strokeStyle = K(PEARL, 0.8 * lit * Math.sin(u * Math.PI)); c.lineWidth = 2.6; c.beginPath(); c.moveTo(dx - w, py); c.lineTo(dx + w, py); c.stroke(); } }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
