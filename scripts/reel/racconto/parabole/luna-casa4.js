/* Parabola della Luna in casa 4 — «La donna del noce».
   Mondo: il cortile di una vecchia casa di famiglia con un grande noce; la terra è vista in sezione sotto la linea del suolo, con le radici.
   Scene proprie: p1 crepuscolo d'autunno, la donna esce di casa e va sotto il noce; ai rami l'altalena, la campanella, i nastri, la lanterna spenta, la scala appoggiata;
   p2 gli anni passano: le foglie cadono, i rami secchi ingrigiscono, l'ombra dell'albero sale sul muro e la finestra si spegne;
   p3 notte d'inverno con il vento e la luna dietro i rami: il grande ramo secco si spezza e cade davanti alla porta;
   p4 il mattino: la sega, la mano sulla corteccia (una luce corre nei rami vivi, si spegne in quelli secchi), i rami secchi cadono, la legna, la finestra accesa, le radici che si illuminano;
   p5 primavera: foglie e fiori, la luce che entra dalla finestra, il bambino sull'altalena, la campanella; cta l'albero da lontano di notte con le radici di luce.
   Motivo: un albero con, sotto la linea di terra, le radici che si accendono; con la luce spuntano le foglie. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, snow, smoke, archWin, chart, fig, o2, off2 } = A;
  const R = rng(4404);
  const K = (a, al = 1) => C(a[0], a[1], a[2], al);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const GY = 1090, TX = 660, SW = 0.5;
  const MOON = [232, 238, 255], WARM = [255, 196, 120], ROOTL = mix(ACC, [255, 255, 236], 0.5), AUT = [226, 150, 62], STEEL = [206, 214, 236];
  const PAL = { dusk: [[34, 28, 84], [150, 86, 112], [242, 156, 100]], night: [[6, 8, 26], [14, 18, 54], [28, 34, 84]], morn: [[40, 58, 116], [132, 136, 180], [244, 200, 168]], day: [[40, 88, 152], [128, 172, 196], [244, 220, 176]], fin: [[7, 9, 30], [18, 24, 70], [36, 42, 100]] };
  const pmix = (a, b, k) => [0, 1, 2].map((i) => mix(a[i], b[i], k));
  const cam = (c, cx, cy, z, sx = 540, sy = 960) => { c.translate(sx, sy); c.scale(z, z); c.translate(-cx, -cy); };
  const bez = (b, u) => { const v = 1 - u; return [v * v * v * b[0] + 3 * v * v * u * b[2] + 3 * v * u * u * b[4] + u * u * u * b[6], v * v * v * b[1] + 3 * v * v * u * b[3] + 3 * v * u * u * b[5] + u * u * u * b[7]]; };
  // i sette rami: x0,y0, due punti di controllo, punta, spessore alla base, secco (1) o vivo (0)
  const BR = [
    [632, 850, 560, 800, 430, 720, 262, 668, 30, 1],   // 0 il grande ramo basso verso la casa: secco, cade in p3
    [640, 800, 590, 690, 500, 600, 400, 520, 24, 0],   // 1 vivo: la lanterna
    [650, 770, 630, 640, 560, 500, 520, 400, 17, 1],   // 2 secco: i nastri
    [662, 770, 670, 640, 700, 500, 680, 370, 22, 0],   // 3 vivo: la cima
    [672, 780, 730, 660, 820, 560, 860, 450, 17, 1],   // 4 secco
    [678, 800, 760, 720, 860, 660, 960, 600, 22, 0],   // 5 vivo: la campanella
    [684, 850, 770, 800, 880, 790, 1000, 770, 28, 0],  // 6 vivo: l'altalena
  ].map((b) => {
    const dead = b[9], pts = [], tw = [], lv = [], nT = dead ? 4 : 7;
    for (let k = 0; k <= 16; k++) pts.push(bez(b, k / 16));
    for (let j = 0; j < nT; j++) {
      const u = 0.28 + 0.72 * (j + 0.6) / nT, [px, py] = bez(b, Math.min(1, u)), [qx, qy] = bez(b, Math.min(1, u + 0.03)), [rx, ry] = bez(b, Math.max(0, u - 0.03));
      const dir = Math.atan2(qy - ry, qx - rx), side = j % 2 ? 1 : -1, a = dir + side * (0.55 + R() * 0.5), len = ((dead ? 34 : 66) + R() * (dead ? 44 : 56)) * (1.1 - 0.35 * u);
      const ex = px + Math.cos(a) * len, ey = py + Math.sin(a) * len, mx = px + Math.cos(a - side * 0.3) * len * 0.55, my = py + Math.sin(a - side * 0.3) * len * 0.55;
      tw.push([px, py, mx, my, ex, ey, Math.max(2.5, b[8] * 0.26 * (1.2 - u))]);
      for (let m = 0; m < 13; m++) { const q = 0.25 + R() * 0.9; lv.push({ x: lerp(px, ex, q) + (R() - 0.5) * 52, y: lerp(py, ey, q) + (R() - 0.5) * 52, r: R() * TAU, z: 9 + R() * 8, th: R(), ph: R() * TAU, bl: R() < 0.24 }); }
    }
    for (let m = 0; m < 12; m++) lv.push({ x: b[6] + (R() - 0.5) * 60, y: b[7] + (R() - 0.5) * 60, r: R() * TAU, z: 9 + R() * 8, th: R(), ph: R() * TAU, bl: R() < 0.24 });
    return { b, pts, tw, lv, dead, w: b[8] };
  });
  // punto sul ramo i al parametro u, con il ramo ruotato di rot attorno alla base
  const bpt = (i, u, rot = 0) => { const b = BR[i].b, [x, y] = bez(b, u), dx = x - b[0], dy = y - b[1], cs = Math.cos(rot), sn = Math.sin(rot); return [b[0] + dx * cs - dy * sn, b[1] + dx * sn + dy * cs]; };
  // le radici: segmenti [x0,y0,x1,y1,spessore,t0,t1] con t = ordine in cui la luce li raggiunge (0..1)
  const ROOT = (() => {
    const r = rng(909), segs = [];
    function grow(x, y, a, len, w, d, t0) {
      const n = 4; let px = x, py = y, tt = t0;
      for (let i = 0; i < n; i++) { a = clamp(a + (r() - 0.5) * 0.5, 0.1, Math.PI - 0.1); if (py > GY + 250) a = a < Math.PI / 2 ? 0.12 : Math.PI - 0.12; const nx = clamp(px + Math.cos(a) * len / n, 96, 1004), ny = clamp(py + Math.sin(a) * len / n, GY + 16, GY + 292); segs.push([px, py, nx, ny, w * (1 - i / n * 0.32), tt, tt + 1]); px = nx; py = ny; tt += 1; }
      if (d < 2) for (let j = 0; j < 2; j++) grow(px, py, a + (j ? 1 : -1) * (0.32 + r() * 0.42), len * (0.6 + r() * 0.16), w * 0.6, d + 1, tt);
    }
    [[-60, 166, 168, 15], [-40, 140, 160, 13], [-16, 112, 150, 14], [8, 86, 150, 15], [30, 60, 150, 13], [50, 36, 158, 14], [62, 14, 160, 15]].forEach(([dx, deg, len, w]) => grow(TX + dx, GY + 4, deg * D, len, w, 0, 0));
    const mx = Math.max(...segs.map((s) => s[6])); segs.forEach((s) => { s[5] /= mx; s[6] /= mx; }); return segs;
  })();
  const STONE = Array.from({ length: 40 }, () => ({ x: -500 + R() * 2100, y: GY + 30 + R() * 700, w: 8 + R() * 22 }));
  const FALL = Array.from({ length: 16 }, () => ({ x: 280 + R() * 700, y: 420 + R() * 380, v: 40 + R() * 50, p: R() * TAU }));
  const UP = Array.from({ length: 22 }, () => ({ x: 120 + R() * 840, v: 24 + R() * 40, p: R() }));
  function skyS(c, t, pal, st = 1, dx = 0) { sky(c, K(pal[0]), K(pal[1]), K(pal[2])); if (st > 0) stars(c, t, st, -dx); }
  function luna(c, x, y, r, a = 1) {
    glow(c, x, y, r * 4.2, MOON, 0.22 * a); glow(c, x, y, r * 1.8, [255, 255, 255], 0.2 * a);
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, C(255, 255, 255, a)); g.addColorStop(1, C(208, 218, 244, a)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = C(150, 164, 208, 0.2 * a); for (const [dx, dy, rr] of [[-0.32, -0.18, 0.2], [0.24, 0.3, 0.28], [0.12, -0.44, 0.12]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); c.fill(); }
  }
  // la terra in sezione: colline lontane, suolo, strati, sassi, e le radici. lit = le radici si accendono dal tronco verso le punte
  function earth(c, t, o = {}) {
    const lit = o.lit || 0, sn = o.snow || 0, far = o.far || [22, 24, 64], edge = o.edge || [255, 200, 130];
    c.fillStyle = K(far); c.beginPath(); c.moveTo(-900, GY + 4); c.lineTo(-900, 1010); c.bezierCurveTo(-300, 930, 60, 1030, 420, 1000); c.bezierCurveTo(760, 970, 1100, 1040, 2000, 960); c.lineTo(2000, GY + 4); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, GY, 0, GY + 520); g.addColorStop(0, C(24, 18, 34)); g.addColorStop(0.5, C(13, 10, 22)); g.addColorStop(1, C(6, 5, 13)); c.fillStyle = g; c.fillRect(-900, GY, 2900, 1700);
    c.strokeStyle = C(255, 214, 170, 0.05); c.lineWidth = 2; for (let i = 0; i < 4; i++) { const y = GY + 70 + i * 82; c.beginPath(); c.moveTo(-900, y); for (let x = -900; x <= 2000; x += 90) c.lineTo(x, y + Math.sin(x * 0.011 + i * 1.7) * 12); c.stroke(); }
    c.fillStyle = C(255, 220, 190, 0.07); for (const q of STONE) { c.beginPath(); c.ellipse(q.x, q.y, q.w, q.w * 0.55, 0, 0, TAU); c.fill(); }
    if (lit > 0) glow(c, TX, GY + 130, 470, ROOTL, 0.2 * lit * (0.9 + 0.1 * Math.sin(t * 1.6)));
    c.lineCap = 'round';
    for (const [x0, y0, x1, y1, w] of ROOT) { c.strokeStyle = C(50, 42, 60); c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    for (const [x0, y0, x1, y1, w] of ROOT) { c.strokeStyle = C(120, 104, 110, 0.32); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x0, y0 - w * 0.3); c.lineTo(x1, y1 - w * 0.3); c.stroke(); }
    if (lit > 0) ROOT.forEach(([x0, y0, x1, y1, w, t0], i) => {
      const k = clamp((lit * 1.35 - t0) * 3.2); if (k <= 0) return;
      c.strokeStyle = K(ROOTL, 0.95 * k); c.lineWidth = w * 0.62 + 1.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, k), lerp(y0, y1, k)); c.stroke();
      if (i % 3 === 0) { const u = 1 - ((t * 0.55 + i * 0.37) % 1), px = lerp(x0, x1, u), py = lerp(y0, y1, u); glow(c, px, py, 26, ROOTL, 0.7 * k); c.fillStyle = C(255, 255, 244, 0.95 * k); c.beginPath(); c.arc(px, py, 2.8, 0, TAU); c.fill(); }
    });
    c.fillStyle = sn > 0 ? K(mix(edge, [232, 238, 252], sn), 0.5 + 0.42 * sn) : K(edge, 0.5); c.fillRect(-900, GY - 1 - 5 * sn, 2900, 4 + 5 * sn);
    if (o.grass) { c.strokeStyle = K(o.grass, 0.8); c.lineWidth = 2.5; for (let i = 0; i < 34; i++) { const x = -80 + i * 37 + (i % 3) * 9, sw = Math.sin(t * 1.5 + i) * 4; if (Math.abs(x - TX) < 74) continue; c.beginPath(); c.moveTo(x, GY); c.quadraticCurveTo(x + sw * 0.4, GY - 12, x + sw, GY - 20 - (i % 4) * 4); c.moveTo(x + 8, GY); c.quadraticCurveTo(x + 8 + sw * 0.4, GY - 8, x + 11 + sw, GY - 14); c.stroke(); } }
  }
  // la casa: win = luce alla finestra (0..1), shade = l'ombra dell'albero che sale sul muro, door = porta aperta, fire = fumo dal comignolo
  function home(c, t, o = {}) {
    const win = o.win || 0, sh = o.shade || 0, door = o.door || 0, wall = o.wall || [30, 32, 74], roof = o.roof || [12, 13, 34], x0 = 84, x1 = 364, top = GY - 250, fl = 0.9 + 0.1 * Math.sin(t * 6.3) * Math.sin(t * 2.9);
    c.fillStyle = K(roof); c.fillRect(300, top - 84, 26, 70);
    if (o.fire > 0) smoke(c, t, 313, top - 86, o.fire * 1.6, 0.9);
    c.fillStyle = K(wall); c.fillRect(x0, top, x1 - x0, 252);
    c.strokeStyle = K(mix(wall, [255, 255, 255], 0.12), 0.5); c.lineWidth = 2; for (let r = 1; r < 5; r++) { c.beginPath(); c.moveTo(x0, top + r * 50); c.lineTo(x1, top + r * 50); c.stroke(); }
    if (sh > 0) { c.save(); c.beginPath(); c.rect(x0, top, x1 - x0, 252); c.clip(); const e = lerp(x1 + 40, x0 - 260, sh); c.fillStyle = C(4, 5, 16, 0.84); c.beginPath(); c.moveTo(x1 + 10, top - 10); c.lineTo(e + 250, top - 10); c.lineTo(e, GY + 10); c.lineTo(x1 + 10, GY + 10); c.closePath(); c.fill(); c.restore(); }
    c.fillStyle = K(roof); c.beginPath(); c.moveTo(x0 - 20, top + 4); c.lineTo(224, top - 104); c.lineTo(x1 + 20, top + 4); c.closePath(); c.fill();
    c.strokeStyle = K(o.rim || WARM, 0.4); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0 - 20, top + 4); c.lineTo(224, top - 104); c.lineTo(x1 + 20, top + 4); c.stroke();
    if (o.snow > 0) { c.strokeStyle = C(232, 238, 252, 0.8 * o.snow); c.lineWidth = 7; c.beginPath(); c.moveTo(x0 - 14, top); c.lineTo(224, top - 102); c.lineTo(x1 + 14, top); c.stroke(); }
    // la finestra accanto all'albero
    const wx = 252, wy = top + 62, ww = 78, wh = 96; c.fillStyle = K(mix([16, 20, 48], [255, 198, 116], win * fl)); c.fillRect(wx, wy, ww, wh);
    if (win > 0.05) glow(c, wx + ww / 2, wy + wh / 2, 60 + 130 * win, WARM, 0.5 * win * fl);
    if (o.beam > 0) { const bm = c.createLinearGradient(wx + ww, wy, 640, 560); bm.addColorStop(0, C(255, 236, 180, 0.42 * o.beam)); bm.addColorStop(1, C(255, 236, 180, 0)); c.fillStyle = bm; c.beginPath(); c.moveTo(wx + 6, wy + 4); c.lineTo(620, 470); c.lineTo(760, 600); c.lineTo(wx + ww - 4, wy + wh - 4); c.closePath(); c.fill(); }
    c.strokeStyle = K(roof); c.lineWidth = 7; c.strokeRect(wx, wy, ww, wh); c.lineWidth = 4; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh / 2); c.lineTo(wx + ww, wy + wh / 2); c.stroke();
    // la porta
    const dx = 152, dw = 94, dh = 188; archWin(c, dx, GY, dw, dh); c.fillStyle = C(5, 6, 16); c.fill();
    if (door > 0) { c.save(); archWin(c, dx, GY, dw, dh); c.clip(); const g = c.createLinearGradient(0, GY - dh, 0, GY); g.addColorStop(0, K(mix([5, 6, 16], [255, 206, 130], door * (0.35 + 0.65 * win)))); g.addColorStop(1, K(mix([5, 6, 16], [196, 120, 70], door * (0.35 + 0.65 * win)))); c.fillStyle = g; c.fillRect(dx - dw / 2, GY - dh, dw, dh); if (o.inDoor) { c.globalAlpha *= clamp(door * 1.5 - 0.3); fig(c, t, dx + 2, GY, 0.46, { kind: 'robe', top: 'scarf', face: 1, trim: ACC, head: o.inDoor === 2 ? 8 : 0 }); } c.restore(); }
    c.strokeStyle = K(o.rim || WARM, 0.34); c.lineWidth = 3; archWin(c, dx, GY, dw, dh); c.stroke();
  }
  function leafShape(c, x, y, z, r) { c.beginPath(); c.ellipse(x, y, z, z * 0.46, r, 0, TAU); c.fill(); }
  /* il noce. o: leaf 0..1 quante foglie sui rami vivi, dleaf sui rami secchi, lc/lc2 colori delle foglie, grey 0..1 quanto sono grigi i rami secchi,
     sway ampiezza del vento, st[i] = { rot, dx, dy, a } ramo staccato, pulse[i] 0..1 la luce che corre nel ramo, snow, bloom, rim */
  function tree(c, t, o = {}) {
    const leaf = o.leaf || 0, dleaf = o.dleaf || 0, lc = o.lc || AUT, lc2 = o.lc2 || mix(lc, [255, 240, 200], 0.35), grey = o.grey || 0, sway = o.sway || 0.006, rim = o.rim || WARM, bark = o.bark || [10, 11, 26], st = o.st || {}, pulse = o.pulse || {}, rots = [];
    c.lineCap = 'round'; c.lineJoin = 'round';
    BR.forEach((B, i) => {
      const s = st[i] || {}, a = s.a === undefined ? 1 : s.a; const rot = (s.rot || 0) + (s.fix ? 0 : sway * Math.sin(t * (1.1 + i * 0.17) + i * 1.7) * (0.7 + (i % 3) * 0.3)); rots[i] = rot; if (a <= 0) return;
      const col = B.dead ? mix(bark, [96, 98, 118], grey) : bark, lk = B.dead ? dleaf : leaf, b = B.b;
      c.save(); c.translate(b[0] + (s.dx || 0), b[1] + (s.dy || 0)); c.rotate(rot); c.translate(-b[0], -b[1]); c.globalAlpha *= a;
      c.strokeStyle = K(col);
      for (const [px, py, mx, my, ex, ey, w] of B.tw) { c.lineWidth = w; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(mx, my, ex, ey); c.stroke(); if (B.dead) { c.lineWidth = Math.max(1.6, w * 0.5); c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + (ey - py) * 0.3, my - (ex - px) * 0.3); c.stroke(); } }
      for (let k = 0; k < 16; k++) { c.lineWidth = B.w * (1 - 0.7 * k / 16); c.beginPath(); c.moveTo(B.pts[k][0], B.pts[k][1]); c.lineTo(B.pts[k + 1][0], B.pts[k + 1][1]); c.stroke(); }
      c.strokeStyle = K(B.dead ? mix(rim, [210, 214, 232], grey) : rim, B.dead ? 0.2 + 0.3 * grey : 0.3); c.lineWidth = 2; c.beginPath(); B.pts.forEach(([x, y], k) => { const yy = y - B.w * (1 - 0.7 * k / 16) * 0.3; if (k) c.lineTo(x, yy); else c.moveTo(x, yy); }); c.stroke();
      if (o.snow > 0) { c.strokeStyle = C(236, 240, 255, 0.78 * o.snow); c.lineWidth = 3.4; c.beginPath(); B.pts.forEach(([x, y], k) => { const yy = y - B.w * (1 - 0.7 * k / 16) * 0.5; if (k > 1) c.lineTo(x, yy); else c.moveTo(x, yy); }); c.stroke(); }
      if (lk > 0) for (const f of B.lv) { const q = clamp((lk - f.th) * 6); if (q <= 0) continue; const sw = Math.sin(t * 1.7 + f.ph) * 0.22; c.fillStyle = K(f.ph > 3.1 ? lc : lc2, 0.93); leafShape(c, f.x + sw * 6, f.y, f.z * q, f.r + sw); if (o.bloom > 0 && f.bl) { c.fillStyle = C(255, 250, 226, 0.96 * o.bloom); c.beginPath(); c.arc(f.x + 6, f.y - 5, 5.2 * o.bloom * q, 0, TAU); c.fill(); } }
      const pu = pulse[i]; if (pu > 0 && pu < 1) { const lim = B.dead ? 0.34 : 1, u = Math.min(pu * 1.15, lim), al = B.dead ? clamp(1 - pu * 2.4) : Math.sin(Math.min(1, pu * 1.15) * Math.PI * 0.92 + 0.08), pc = B.dead ? [170, 174, 196] : ROOTL, [px, py] = bez(b, u);
        c.strokeStyle = K(pc, 0.8 * al); c.lineWidth = 4; c.beginPath(); for (let k = 0; k <= 10; k++) { const [qx, qy] = bez(b, Math.max(0, u - 0.26) + (Math.min(u, 0.26)) * k / 10); if (k) c.lineTo(qx, qy); else c.moveTo(qx, qy); } c.stroke(); glow(c, px, py, 64, pc, 0.85 * al); c.fillStyle = C(255, 255, 244, al); c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill(); }
      c.restore();
    });
    // il tronco, con il piede largo sulle radici
    c.fillStyle = K(bark); c.beginPath(); c.moveTo(TX - 78, GY + 2); c.bezierCurveTo(TX - 44, GY - 30, TX - 40, GY - 150, TX - 32, 860); c.lineTo(TX - 24, 770); c.quadraticCurveTo(TX, 750, TX + 24, 770); c.lineTo(TX + 32, 860); c.bezierCurveTo(TX + 40, GY - 150, TX + 44, GY - 30, TX + 78, GY + 2); c.closePath(); c.fill();
    c.strokeStyle = K(rim, 0.3); c.lineWidth = 2.5; c.beginPath(); c.moveTo(TX - 78, GY + 1); c.bezierCurveTo(TX - 44, GY - 30, TX - 40, GY - 150, TX - 32, 860); c.stroke();
    c.strokeStyle = K(rim, 0.13); c.lineWidth = 2; for (const [dx, y0, y1] of [[-14, 1050, 900], [6, 1070, 860], [20, 1020, 930], [-4, 850, 790]]) { c.beginPath(); c.moveTo(TX + dx, y0); c.quadraticCurveTo(TX + dx + 6, (y0 + y1) / 2, TX + dx - 2, y1); c.stroke(); }
    if (o.snow > 0) { c.fillStyle = C(236, 240, 255, 0.7 * o.snow); c.beginPath(); c.ellipse(TX, GY - 2, 96, 7, 0, 0, TAU); c.fill(); }
    return rots;
  }
  // la scala a pioli appoggiata al tronco
  function ladder(c, rim = WARM) {
    const a = [528, GY], b = [618, 842], ox = 30; c.lineCap = 'round';
    for (const col of [K([10, 11, 26]), K(rim, 0.26)]) { c.strokeStyle = col; c.lineWidth = col === K([10, 11, 26]) ? 8 : 1.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(a[0] - ox, a[1]); c.lineTo(b[0] - ox, b[1] + 8); c.stroke(); }
    c.strokeStyle = K([10, 11, 26]); c.lineWidth = 6; for (let i = 1; i < 7; i++) { const q = i / 7.4; c.beginPath(); c.moveTo(lerp(a[0], b[0], q), lerp(a[1], b[1], q)); c.lineTo(lerp(a[0], b[0], q) - ox, lerp(a[1], b[1], q) + 3); c.stroke(); }
  }
  // l'altalena appesa al ramo 6: ang = oscillazione (rad), kid = il bambino seduto
  function swing(c, t, rot, ang, o = {}) {
    const a1 = bpt(6, 0.5, rot), a2 = bpt(6, 0.76, rot), L = 196, sx = Math.sin(ang) * L, sy = Math.cos(ang) * L, p1 = [a1[0] + sx, a1[1] + sy], p2 = [a2[0] + sx, a2[1] + sy + (a1[1] - a2[1])];
    c.lineCap = 'round'; c.strokeStyle = K(mix(GOLD, [255, 255, 255], 0.2), 0.8); c.lineWidth = 2.6; c.beginPath(); c.moveTo(a1[0], a1[1]); c.lineTo(p1[0], p1[1]); c.moveTo(a2[0], a2[1]); c.lineTo(p2[0], p2[1]); c.stroke();
    if (o.kid) { c.save(); c.translate((p1[0] + p2[0]) / 2, p1[1]); c.rotate(-ang * 0.8); fig(c, t, 0, 30, 0.3, { kind: 'tunic', top: 'cap', face: -1, sit: 0.3, trim: ACC, arm: -64, armLen: 100, armW: 20, head: -6 - ang * 30, warm: 0.5 }); c.restore(); }
    c.strokeStyle = K(o.glow > 0 ? mix(GOLD, [255, 255, 255], 0.5) : GOLD, 0.95); c.lineWidth = 8; c.beginPath(); c.moveTo(p1[0] - 8, p1[1]); c.lineTo(p2[0] + 8, p2[1]); c.stroke();
    if (o.glow > 0) glow(c, (p1[0] + p2[0]) / 2, p1[1], 84, [255, 236, 190], 0.32 * o.glow);
  }
  // la campanella appesa al ramo 5: ring 0..1 suona (dondola e manda cerchi)
  function bell(c, t, rot, ring = 0, gl = 0) {
    const [ax, ay] = bpt(5, 0.93, rot), an = Math.sin(t * 1.3) * 0.06 + ring * Math.sin(t * 11) * 0.42;
    c.save(); c.translate(ax, ay); c.rotate(an); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.stroke();
    if (gl > 0 || ring > 0) glow(c, 0, 60, 110, [255, 232, 170], 0.5 * Math.max(gl, ring));
    c.fillStyle = K(mix(GOLD, [255, 244, 200], Math.max(gl, ring) * 0.6)); c.beginPath(); c.moveTo(-5, 40); c.quadraticCurveTo(-17, 46, -17, 66); c.lineTo(-22, 76); c.lineTo(22, 76); c.lineTo(17, 66); c.quadraticCurveTo(17, 46, 5, 40); c.closePath(); c.fill();
    c.beginPath(); c.arc(Math.sin(t * 11) * 7 * ring, 82, 5, 0, TAU); c.fill(); c.restore();
    if (ring > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; c.strokeStyle = C(255, 236, 180, 0.7 * ring * (1 - u)); c.lineWidth = 3; c.beginPath(); c.arc(ax, ay + 62, 26 + u * 84, -0.5, 0.5); c.stroke(); c.beginPath(); c.arc(ax, ay + 62, 26 + u * 84, Math.PI - 0.5, Math.PI + 0.5); c.stroke(); }
  }
  // la lanterna appesa al ramo 1: lit 0..1
  function lantern(c, t, rot, lit = 0, gl = 0) {
    const [ax, ay] = bpt(1, 0.74, rot), sw = Math.sin(t * 1.1 + 2) * 4, x = ax + sw, y = ay + 38, fl = 0.86 + 0.14 * Math.sin(t * 9) * Math.sin(t * 5.3);
    c.strokeStyle = K(GOLD, 0.8); c.lineWidth = 2.2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(x, y); c.stroke();
    if (lit > 0) glow(c, x, y + 34, 230 * lit * fl, WARM, 0.5 * lit); if (gl > 0) glow(c, x, y + 34, 110, [255, 240, 200], 0.45 * gl);
    c.fillStyle = K(mix([22, 26, 58], [255, 210, 130], lit * fl)); c.beginPath(); c.roundRect(x - 20, y + 6, 40, 56, 7); c.fill(); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3.4; c.stroke();
    c.beginPath(); c.moveTo(x - 24, y + 6); c.lineTo(x, y - 8); c.lineTo(x + 24, y + 6); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x, y + 62); c.moveTo(x - 20, y + 34); c.lineTo(x + 20, y + 34); c.stroke();
  }
  // i nastri legati al ramo 2 (secco): seguono il ramo quando cade
  function ribbons(c, t, rot, o = {}) {
    const s = o.st || {}, a = (s.a === undefined ? 1 : s.a) * (o.a === undefined ? 1 : o.a), wind = o.wind || 0.25; if (a <= 0) return;
    [[0.62, [204, 112, 132], 104], [0.8, [118, 156, 214], 92], [0.95, [214, 190, 120], 112]].forEach(([u, col, len], i) => {
      const [bx, by] = bpt(2, u, rot), x0 = bx + (s.dx || 0), y0 = by + (s.dy || 0);
      c.strokeStyle = K(mix(col, [255, 255, 255], (o.gl || 0) * 0.4), 0.82 * a); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0);
      for (let k = 1; k <= 10; k++) { const q = k / 10; c.lineTo(x0 + q * len * wind * 1.6 + Math.sin(q * 6 - t * (3 + wind * 5) + i * 2) * 9 * q * (0.6 + wind), y0 + q * len * (1 - wind * 0.5)); } c.stroke();
      if (o.gl > 0) glow(c, x0, y0 + len * 0.5, 90, col, 0.4 * o.gl * a);
    });
  }
  const woman = (c, t, x, o = {}) => fig(c, t, x, GY, SW, Object.assign({ kind: 'robe', top: 'scarf', trim: ACC }, o));
  const hand = (x, f, arm, L = 116) => [x + f * SW * (24 + Math.cos(arm * D) * L), GY + SW * (-250 + Math.sin(arm * D) * L)];
  function saw(c, x, y, an) { c.save(); c.translate(x, y); c.rotate(an); c.lineCap = 'round'; c.strokeStyle = K(INK); c.lineWidth = 9; c.beginPath(); c.moveTo(-8, 0); c.lineTo(12, 0); c.stroke(); c.strokeStyle = K(STEEL, 0.95); c.lineWidth = 3.4; c.beginPath(); c.moveTo(10, 0); c.lineTo(84, 0); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(48, -40, 84, 0); c.stroke(); c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(16 + i * 8, 0); c.lineTo(20 + i * 8, 6); c.stroke(); } c.restore(); }
  // il ramo caduto: stato del ramo 0 quando è a terra, davanti alla porta
  const DOWN = { rot: -26.2 * D, dx: -122, dy: 224, fix: 1 };
  function logs(c, x, a, rim = WARM) { if (a <= 0) return; c.save(); c.globalAlpha *= a; [[0, 0], [50, 0], [100, 0], [25, -26], [75, -26], [50, -52]].forEach(([dx, dy]) => { c.fillStyle = C(14, 14, 30); c.beginPath(); c.arc(x + dx, GY - 15 + dy, 15, 0, TAU); c.fill(); c.strokeStyle = K(rim, 0.6); c.lineWidth = 2; c.stroke(); c.strokeStyle = K(rim, 0.3); c.beginPath(); c.arc(x + dx, GY - 15 + dy, 7, 0, TAU); c.stroke(); }); c.restore(); }
  function leavesFall(c, t, a, col, n = 16) { if (a <= 0) return; for (let i = 0; i < n; i++) { const f = FALL[i], u = ((t * f.v / 600 + f.p) % 1), y = f.y + u * (GY - f.y), x = f.x + Math.sin(t * 1.3 + f.p * 3) * 40 - u * 60; c.fillStyle = K(col, a * Math.sin(u * Math.PI)); leafShape(c, x, y, 11, t * 2 + f.p * 5); } }
  const scenes = {
    // crepuscolo d'autunno: lei esce di casa e va sotto il noce; poi le cose appese ai rami, una a una
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), z = 0.96 + 0.04 * ease(prog(s, 0, d)), door = ease(prog(s, 0.1, 0.9)) * (1 - ease(prog(s, 2.2, 3.2)));
      const wk = prog(s, 0.8, Math.min(5.2, l1 - 0.6)), wx = lerp(152, 452, ease(wk)), up = ease(prog(s, Math.min(5.2, l1 - 0.6), Math.min(5.2, l1 - 0.6) + 1.2));
      const g = [0, 1, 2, 3].map((i) => { const a = l1 + (d - l1) * (0.1 + 0.21 * i); return prog(s, a, a + 1.5); }), gl = g.map((q) => Math.sin(q * Math.PI));
      skyS(c, t, PAL.dusk, 0.3, s * 3); glow(c, 160, 1010, 820, [255, 160, 110], 0.26);
      cam(c, 540, 1000, z, 540, 1000);
      earth(c, t, { far: [60, 44, 92], grass: [120, 96, 84] });
      home(c, t, { win: 0.8, door, fire: 0.5 });
      const rots = tree(c, t, { leaf: 0.62, dleaf: 0.16, grey: 0.25, sway: 0.008 });
      ladder(c); lantern(c, t, rots[1], 0, gl[3]); ribbons(c, t, rots[2], { gl: gl[2], wind: 0.25 + 0.2 * gl[2] }); bell(c, t, rots[5], gl[1] * 0.8, gl[1]);
      swing(c, t, rots[6], Math.sin(t * 1.2) * 0.04 + 0.2 * gl[0] * Math.sin(s * 3.4), { glow: gl[0] });
      woman(c, t, wx, { walk: wk > 0 && wk < 1 ? 1 : 0, phase: s * 5.6, arm: lerp(76, -52, up) + Math.sin(s * 2) * 2, head: -12 * up - 6 * prog(s, l1, l1 + 1) });
      leavesFall(c, t, 0.85, AUT, 9);
    },
    // non taglia niente; gli anni passano: meno foglie, più grigio, l'ombra sul muro, la finestra che si spegne
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), l2 = lin('p2', 2), yrs = ease(prog(s, l1 - 0.3, l2 + 0.6)), zk = ease(prog(s, l1 + 0.4, l2 + 0.4)), dark = ease(prog(s, l2 - 0.8, d - 0.3));
      const reach = ease(prog(s, 0.3, 1.5)) * (1 - ease(prog(s, l1 * 0.55, l1 * 0.55 + 0.8))), say = ease(prog(s, l1 * 0.55, l1 * 0.55 + 0.8)) * (1 - ease(prog(s, l1 - 0.2, l1 + 0.8)));
      skyS(c, t, pmix(PAL.dusk, PAL.night, 0.2 + 0.55 * yrs), 0.3 + 0.5 * yrs, s * 3); glow(c, 160, 1010, 820, [255, 160, 110], 0.22 * (1 - yrs));
      cam(c, lerp(540, 486, zk), lerp(1000, 970, zk), lerp(1.0, 1.15, zk), 540, 1000);
      earth(c, t, { far: mix([60, 44, 92], [24, 26, 66], yrs), grass: [110, 92, 86] });
      home(c, t, { win: lerp(0.8, 0.05, dark), shade: yrs, fire: 0.5 * (1 - yrs), wall: mix([30, 32, 74], [24, 26, 62], yrs) });
      const rots = tree(c, t, { leaf: lerp(0.62, 0.15, yrs), dleaf: 0.16 * (1 - prog(s, 0, l1)), grey: lerp(0.25, 1, ease(prog(s, 0.2, l1 + 1))), sway: 0.008, lc: mix(AUT, [150, 110, 80], yrs) });
      ladder(c); lantern(c, t, rots[1]); ribbons(c, t, rots[2], { a: 1 - 0.3 * yrs }); bell(c, t, rots[5]); swing(c, t, rots[6], Math.sin(t * 1.2) * 0.04);
      woman(c, t, 452, { face: say > 0.3 ? 1 : -1, arm: lerp(lerp(76, -62, reach), 28, say), armLen: lerp(116, 70, say), head: -14 * reach + say * Math.sin(s * 5.5) * 6 + 12 * dark });
      leavesFall(c, t, 0.9 * Math.sin(prog(s, l1 - 0.5, l2 + 1) * Math.PI), mix(AUT, [150, 110, 80], yrs));
      c.fillStyle = C(4, 5, 16, 0.3 * dark); c.fillRect(-900, -400, 2900, 2900);
    },
    // notte d'inverno: il vento, la luna dietro i rami; il ramo secco si spezza e cade davanti alla porta
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), tK = l1 + 0.6, crack = prog(s, tK - 0.7, tK), fall = prog(s, tK, tK + 0.75), f2 = fall * fall, land = prog(s, tK + 0.75, tK + 1.5), wake = ease(prog(s, tK + 0.9, tK + 1.4)), door = ease(prog(s, tK + 1.3, tK + 1.9));
      const zk = ease(prog(s, tK - 0.9, tK + 1.0)), gust = 0.024 + 0.014 * Math.sin(t * 0.9);
      skyS(c, t, PAL.night, 0.9, s * 6);
      cam(c, lerp(548, 524, zk), lerp(830, 930, zk), lerp(1.0, 1.06, zk), 540, lerp(880, 980, zk));
      luna(c, 800, 520, 118);
      earth(c, t, { snow: 1, far: [22, 26, 66], edge: MOON });
      home(c, t, { win: wake * 0.85, door, inDoor: 2, snow: 1, rim: MOON, wall: [26, 30, 70] });
      const st0 = fall > 0 ? { rot: lerp(0.02, DOWN.rot, f2) + Math.sin(land * Math.PI * 3) * 0.02 * (1 - land), dx: DOWN.dx * f2, dy: DOWN.dy * f2 - Math.sin(land * Math.PI) * 10 * (1 - land), fix: 1 } : { rot: crack * 0.05 * Math.sin(s * 40) + crack * 0.03 };
      const rots = tree(c, t, { leaf: 0, grey: 1, sway: gust, rim: MOON, snow: fall > 0 ? 0.8 : 1, st: { 0: st0 } });
      ladder(c, MOON); lantern(c, t, rots[1]); ribbons(c, t, rots[2], { wind: 0.8, a: 0.7 }); bell(c, t, rots[5], 0.5 + 0.3 * Math.sin(t * 0.9)); swing(c, t, rots[6], 0.2 * Math.sin(t * 2.1) + 0.08);
      if (crack > 0 && fall < 0.5) { const q = Math.sin(prog(s, tK - 0.12, tK + 0.3) * Math.PI); glow(c, 634, 848, 150, [255, 244, 214], 0.9 * q); c.strokeStyle = C(255, 250, 230, q); c.lineWidth = 4; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4; c.beginPath(); c.moveTo(634 + Math.cos(a) * 22, 848 + Math.sin(a) * 22); c.lineTo(634 + Math.cos(a) * (40 + 36 * q), 848 + Math.sin(a) * (40 + 36 * q)); c.stroke(); } }
      if (land > 0 && land < 1) for (let i = 0; i < 12; i++) { const x = 130 + i * 34, u = land; c.fillStyle = C(236, 240, 255, 0.75 * (1 - u)); c.beginPath(); c.arc(x + (i % 2 ? 1 : -1) * u * 26, GY - 6 - Math.sin(u * Math.PI) * (36 + (i % 3) * 22), 5 + (i % 3) * 3, 0, TAU); c.fill(); }
      c.setTransform(1, 0, 0, 1, 0, 0);
      snow(c, t, 0.8, 250, 0.8); snow(c, t * 1.3 + 7, 0.3, 320, 0.5);
    },
    // il mattino: la sega; la mano sulla corteccia e la luce che corre nei rami vivi; i rami secchi cadono; la legna, il fuoco, le radici
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3);
      const go = prog(s, 0.5, l1 - 0.2), back = prog(s, l3 - 1.8, l3 + 0.4), inside = ease(prog(s, l3 + 0.3, l3 + 0.7));
      const wx = back > 0 ? lerp(762, 200, ease(back)) : lerp(152, 762, ease(go)), moving = (go > 0 && go < 1) || (back > 0 && back < 1);
      const ask = ease(prog(s, l1 - 0.1, l1 + 0.7)) * (1 - ease(prog(s, l2 - 0.3, l2 + 0.3))), cut = ease(prog(s, l2 - 0.1, l2 + 0.4)) * (1 - ease(prog(s, l2 + 2.0, l2 + 2.6)));
      const fire = ease(prog(s, l3 + 0.6, l3 + 1.3)), rootL = prog(s, l3 + 0.5, l3 + 1.9), keep = ease(prog(s, l2 + 2.0, l2 + 2.8)) * (1 - ease(prog(s, l3 - 0.2, l3 + 0.8)));
      const pulse = {}, order = [1, 2, 3, 4, 5, 6], gap = Math.max(0.42, (l2 - l1 - 0.9) / 6); order.forEach((i, k) => { pulse[i] = prog(s, l1 + 0.6 + k * gap, l1 + 0.6 + k * gap + Math.max(0.9, gap * 1.5)); });
      const drop = (t0) => { const q = prog(s, t0, t0 + 1.0); return q <= 0 ? {} : { rot: 0.5 * q * q, dy: 560 * q * q, dx: 20 * q, a: 1 - prog(q, 0.55, 0.95), fix: 1 }; };
      const st = { 0: DOWN, 2: drop(l2 + 0.5), 4: drop(l2 + 1.3) }, lg = ease(prog(s, l2 + 0.9, l2 + 1.8)); st[0] = Object.assign({}, DOWN, { a: 1 - lg });
      skyS(c, t, PAL.morn, 0.12, s * 3); glow(c, 900, 1040, 820, [255, 214, 170], 0.3);
      cam(c, 540, 1000, 1.0 - 0.04 * ease(prog(s, l3 - 1, l3 + 1.5)), 540, 1000);
      earth(c, t, { snow: 0.9, far: [70, 76, 128], edge: [240, 240, 250], lit: rootL });
      home(c, t, { win: fire, door: Math.max(ease(prog(s, 0, 0.6)) * (1 - ease(prog(s, 1.4, 2.2))), ease(prog(s, l3 - 0.2, l3 + 0.3)) * (1 - ease(prog(s, l3 + 0.8, l3 + 1.4)))), fire, snow: 0.9, rim: [255, 226, 190], wall: [44, 46, 92], roof: [16, 17, 40] });
      const rots = tree(c, t, { leaf: 0, grey: 1, sway: 0.008, rim: [255, 226, 190], snow: 0.7 * (1 - fire * 0.5), st, pulse });
      logs(c, 300, lg * (1 - ease(prog(s, l3 - 0.4, l3 + 0.1))), [255, 226, 190]);
      ladder(c, [255, 226, 190]); lantern(c, t, rots[1]); ribbons(c, t, rots[2], { st: st[2], a: 0.7 }); bell(c, t, rots[5], keep * 0.9, keep); swing(c, t, rots[6], Math.sin(t * 1.2) * 0.04 + keep * 0.2 * Math.sin(s * 3.2), { glow: keep });
      const f = back > 0 ? -1 : (go < 1 ? 1 : (keep > 0.4 ? 1 : -1)), arm = back > 0 ? 70 : lerp(lerp(lerp(64, -36, ask), -44 + Math.sin(s * 13) * 16, cut), 40, keep);
      if (inside < 1) { c.save(); c.globalAlpha *= 1 - inside; woman(c, t, wx, { face: f, walk: moving ? 1 : 0, phase: s * 6, arm, head: -10 * ask - 8 * cut - 4 * keep });
        const sa = Math.max(1 - ask, cut) * (1 - ease(prog(s, l2 + 2.0, l2 + 2.5))); if (sa > 0.02) { const [hx, hy] = hand(wx, f, arm); c.save(); c.globalAlpha *= sa; saw(c, hx, hy, f > 0 ? 0.5 : Math.PI + lerp(-0.5, 0.75, cut) + (cut > 0 ? Math.sin(s * 13) * 0.1 : 0)); c.restore(); }
        c.restore(); }
      if (ask > 0.5 && cut < 0.2) { const [hx, hy] = hand(762, -1, -36); glow(c, hx, hy, 70, ROOTL, 0.5 * ask * (0.7 + 0.3 * Math.sin(t * 6))); }
      if (cut > 0.3) for (let i = 0; i < 6; i++) { const u = (s * 1.6 + i / 6) % 1; c.fillStyle = C(255, 236, 200, 0.8 * (1 - u) * cut); c.beginPath(); c.arc(680 + (i - 2.5) * 9 + u * 14, 800 + u * 120, 2.6, 0, TAU); c.fill(); }
    },
    // primavera: foglie e fiori, la luce nella finestra, il bambino sull'altalena, la campanella
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const grow = ease(prog(s, 0.2, Math.min(4.5, l1 - 0.3))), kid = ease(prog(s, l1 - 0.9, l1 + 0.2)), ring = ease(prog(s, l1 + 0.8, l1 + 1.6)), ang = kid * 0.46 * Math.sin((s - l1) * 2.5);
        skyS(c, t, PAL.day, 0, s * 3); glow(c, 900, 420, 900, [255, 236, 190], 0.3);
        c.save(); cam(c, 540, 1000, 1.0 - 0.04 * ease(prog(s, 0, d)), 540, 1000);
        earth(c, t, { far: [58, 110, 120], edge: mix(ACC, [255, 255, 255], 0.2), grass: mix(ACC, [40, 90, 60], 0.45), lit: 0.75 + 0.25 * grow });
        home(c, t, { win: 0.5 + 0.4 * grow, beam: grow, fire: 0.4, wall: [58, 62, 110], roof: [18, 20, 44], rim: [255, 240, 200] });
        const GREEN = mix(ACC, [60, 130, 70], 0.3), rots = tree(c, t, { leaf: lerp(0.12, 1, grow), lc: GREEN, lc2: mix(ACC, [255, 255, 220], 0.25), bloom: ease(prog(s, 1.4, 3.6)), sway: 0.01, rim: [255, 240, 200], bark: [14, 15, 32], st: { 0: { a: 0 }, 2: { a: 0 }, 4: { a: 0 } } });
        ladder(c, [255, 240, 200]); lantern(c, t, rots[1]); bell(c, t, rots[5], ring, ring * 0.8); swing(c, t, rots[6], Math.sin(t * 1.2) * 0.04 * (1 - kid) + ang, { kid: kid > 0.02, glow: 0.4 * kid });
        woman(c, t, 430, { arm: lerp(74, -30, kid) + kid * Math.sin(s * 4) * 9, head: -8 * kid, warm: 0.4 });
        c.restore();
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); o2.save(); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); o2.restore(); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
      const dk = 1 - ease(prog(s, -0.2, 0.9)); if (dk > 0) { c.fillStyle = C(5, 6, 18, dk); c.fillRect(0, 0, W, H); }   // entra dal buio: non affiora chiara dietro la lezione
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: di notte, l'albero intero visto da più lontano, la luna, la finestra accesa, le radici di luce sotto la terra
  function finale(c, t, s) {
    const z = lerp(1.0, 0.8, ease(prog(s, 0, 9)));
    skyS(c, t, PAL.fin, 1, s * 2); luna(c, 214, 262, 62); glow(c, 214, 262, 800, MOON, 0.1);
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.18 * wa, hi: 0.6 });
    c.save(); cam(c, 560, lerp(1000, 900, ease(prog(s, 0, 9))), z, 540, lerp(1000, 838, ease(prog(s, 0, 9))));
    earth(c, t, { far: [20, 26, 70], edge: mix(ACC, [255, 255, 255], 0.3), grass: mix(ACC, [30, 60, 70], 0.6), lit: 1 });
    home(c, t, { win: 0.95, fire: 0.6, rim: MOON, wall: [26, 30, 70] });
    const rots = tree(c, t, { leaf: 1, lc: mix(ACC, [30, 70, 80], 0.5), lc2: mix(ACC, [200, 230, 255], 0.3), bloom: 0.8, sway: 0.008, rim: MOON, st: { 0: { a: 0 }, 2: { a: 0 }, 4: { a: 0 } } });
    ladder(c, MOON); lantern(c, t, rots[1], 1); bell(c, t, rots[5], 0, 0.3); swing(c, t, rots[6], Math.sin(t * 1.3) * 0.12, { glow: 0.25 });
    c.restore();
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1180 - u * 1000, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 40, al = Math.sin(u * Math.PI); glow(c, x, y, 22, ROOTL, 0.4 * al); c.fillStyle = C(255, 255, 240, 0.85 * al); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
  }
  // motivo: un albero e, sotto la linea di terra, le sue radici. b lo costruisce (terra, tronco, rami, radici); lit accende le radici e fa spuntare le foglie; ghost = contorno tratteggiato
  const MR = (() => { const r = rng(61), segs = []; function grow(x, y, a, len, w, d, t0) { let px = x, py = y, tt = t0; for (let i = 0; i < 3; i++) { a = clamp(a + (r() - 0.5) * 0.5, 0.2, Math.PI - 0.2); const nx = clamp(px + Math.cos(a) * len / 3, -215, 215), ny = clamp(py + Math.sin(a) * len / 3, 8, 172); segs.push([px, py, nx, ny, w * (1 - i * 0.12), tt, tt + 1]); px = nx; py = ny; tt += 1; } if (d < 2) for (let j = 0; j < 2; j++) grow(px, py, a + (j ? 1 : -1) * (0.4 + r() * 0.3), len * 0.66, w * 0.62, d + 1, tt); } [[-26, 160, 100], [-12, 122, 92], [0, 90, 88], [12, 58, 92], [26, 20, 100]].forEach(([dx, deg, len]) => grow(dx, 2, deg * D, len, 9, 0, 0)); const mx = Math.max(...segs.map((q) => q[6])); segs.forEach((q) => { q[5] /= mx; q[6] /= mx; }); return segs; })();
  const MB = [[-8, -118, -70, -170, -128, -196], [-4, -126, -40, -220, -70, -282], [0, -130, 4, -230, -4, -318], [4, -126, 44, -214, 78, -276], [8, -118, 74, -164, 132, -190]];
  const ML = (() => { const r = rng(62), a = []; MB.forEach((b) => { for (let k = 0; k < 15; k++) { const u = 0.3 + r() * 0.8, v = 1 - Math.min(1, u), uu = Math.min(1, u); a.push({ x: v * v * b[0] + 2 * v * uu * b[2] + uu * uu * b[4] + (r() - 0.5) * 64, y: v * v * b[1] + 2 * v * uu * b[3] + uu * uu * b[5] + (r() - 0.5) * 58, r: r() * TAU, z: 11 + r() * 8, th: r(), ph: r() * TAU }); } }); return a; })();
  function motif(c, t, x, y, s, b, lit, ghost) {
    const gy = y - 158 * s;
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 240 * s, gy); c.lineTo(x + 240 * s, gy); c.stroke(); c.beginPath(); c.ellipse(x, gy - 208 * s, 168 * s, 122 * s, 0, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(x - 12 * s, gy); c.lineTo(x - 10 * s, gy - 90 * s); c.moveTo(x + 12 * s, gy); c.lineTo(x + 10 * s, gy - 90 * s); c.stroke(); c.restore(); }
    if (b <= 0) return;
    const kg = clamp(b * 5), kt = clamp(b * 4 - 0.5), kb = clamp(b * 3 - 1), kr = clamp(b * 2.4 - 1.15);
    if (lit > 0) { glow(c, x, gy + 80 * s, 400 * s, ROOTL, 0.36 * lit * (0.9 + 0.1 * Math.sin(t * 2))); glow(c, x, gy - 200 * s, 330 * s, ACC, 0.22 * lit); }
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = C(14, 11, 24, 0.82 * kg); c.beginPath(); c.moveTo(x - 240 * s * kg, gy); c.lineTo(x + 240 * s * kg, gy); c.quadraticCurveTo(x + 200 * s * kg, gy + 186 * s, x, gy + 190 * s); c.quadraticCurveTo(x - 200 * s * kg, gy + 186 * s, x - 240 * s * kg, gy); c.fill();
    for (const [x0, y0, x1, y1, w, t0] of MR) { const k = clamp((kr * 1.3 - t0) * 3); if (k <= 0) continue; c.strokeStyle = K(mix(GOLD, [90, 76, 70], 0.45), 0.9); c.lineWidth = Math.max(1.4, w * s); c.beginPath(); c.moveTo(x + x0 * s, gy + y0 * s); c.lineTo(x + lerp(x0, x1, k) * s, gy + lerp(y0, y1, k) * s); c.stroke(); }
    if (lit > 0) MR.forEach(([x0, y0, x1, y1, w, t0], i) => { const k = clamp((lit * 1.4 - t0) * 3); if (k <= 0) return; c.strokeStyle = K(ROOTL, 0.96 * k); c.lineWidth = Math.max(1.6, w * s * 0.8); c.beginPath(); c.moveTo(x + x0 * s, gy + y0 * s); c.lineTo(x + lerp(x0, x1, k) * s, gy + lerp(y0, y1, k) * s); c.stroke(); if (i % 2 === 0) { const u = 1 - ((t * 0.5 + i * 0.37) % 1), px = x + lerp(x0, x1, u) * s, py = gy + lerp(y0, y1, u) * s; glow(c, px, py, 22 * s + 6, ROOTL, 0.8 * k); c.fillStyle = C(255, 255, 244, 0.95 * k); c.beginPath(); c.arc(px, py, 2.4, 0, TAU); c.fill(); } });
    c.strokeStyle = K(mix(GOLD, ROOTL, lit * 0.5), 0.95 * kg); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x - 240 * s * kg, gy); c.lineTo(x + 240 * s * kg, gy); c.stroke();
    if (kt > 0) { c.fillStyle = C(12, 13, 30); c.strokeStyle = K(GOLD, 0.92); c.lineWidth = 3; const h = 132 * s * kt; c.beginPath(); c.moveTo(x - 30 * s, gy); c.quadraticCurveTo(x - 12 * s, gy - 30 * s, x - 9 * s, gy - h); c.lineTo(x + 9 * s, gy - h); c.quadraticCurveTo(x + 12 * s, gy - 30 * s, x + 30 * s, gy); c.fill(); c.stroke(); }
    if (kb > 0) for (const [x0, y0, cx, cy, x1, y1] of MB) { c.strokeStyle = K(GOLD, 0.92); c.lineWidth = 4.2 * s + 1.4; c.beginPath(); c.moveTo(x + x0 * s, gy + y0 * s); for (let k = 1; k <= 12; k++) { const u = k / 12 * kb, v = 1 - u; c.lineTo(x + (v * v * x0 + 2 * v * u * cx + u * u * x1) * s, gy + (v * v * y0 + 2 * v * u * cy + u * u * y1) * s); } c.stroke(); }
    if (lit > 0) for (const f of ML) { const q = clamp((lit * 1.25 - f.th) * 4); if (q <= 0) continue; const sw = Math.sin(t * 1.7 + f.ph) * 0.2; c.fillStyle = K(f.ph > 3.1 ? ACC : mix(ACC, [255, 255, 220], 0.35), 0.94); leafShape(c, x + f.x * s + sw * 3, gy + f.y * s, f.z * s * q + q, f.r + sw); }
    c.restore();
  }
  return { scenes, motif };
});
