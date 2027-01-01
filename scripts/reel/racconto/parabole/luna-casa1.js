/* Parabola della Luna in casa 1 — «La ragazza del latte».
   Scene proprie: p1 il paese in salita, tre case sui gradoni con la finestra di tre colori, la ragazza dalla veste bianca che porta il secchio del latte;
   p2 le tre porte si aprono: nella casa dove si litiga la veste si fa rossa, dove si piange blu, dove si fa festa d'oro;
   p3 la sera, davanti alla sua casa spenta, seduta con addosso i colori di tutti che si muovono sulla veste;
   p4 il colle nudo: posa il secchio, la luna piena sorge dall'orizzonte, il suo riflesso nel latte fermo, i colori scivolano via a uno a uno e la veste torna bianca;
   p5 entra ancora nelle case e la luce la sfiora, ma sull'orlo tiene un filo d'argento; cta il paese da lontano sotto la luna alta.
   Motivo: la veste bianca macchiata dai colori degli altri, che torna d'argento e accende il filo sull'orlo. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, smoke, archWin, chart, fig, o2, off2 } = A;
  const R = rng(1101);
  const K = (a, al = 1) => C(a[0], a[1], a[2], al);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const RED = [236, 74, 54], BLUE = [72, 128, 246], ORO = [252, 200, 76], WHITE = [242, 245, 253], DULL = [138, 144, 168], MOON = [232, 238, 255], COL = [RED, BLUE, ORO];
  const SG = 0.5, HS = [{ x: 150, g: 1290 }, { x: 530, g: 1080 }, { x: 940, g: 870 }];
  const PATH = [[105, 1290], [370, 1290], [450, 1080], [485, 1080], [780, 1080], [860, 870], [895, 870]];
  const STONE = Array.from({ length: 46 }, () => ({ x: -300 + R() * 1700, y: R(), w: 30 + R() * 50 }));
  const UP = Array.from({ length: 24 }, () => ({ x: 80 + R() * 920, v: 26 + R() * 44, p: R() }));
  const cam = (c, cx, cy, z, sx = 540, sy = 960) => { c.translate(sx, sy); c.scale(z, z); c.translate(-cx, -cy); };
  const hillY = (x) => 770 - 350 * Math.exp(-Math.pow((x - 300) / 340, 2));
  // posizione lungo la strada a gradoni fra la porta a e la porta b (k 0..1)
  const along = (a, b, k) => { const P = PATH.slice(a * 3, b * 3 + 1), L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; } let u = clamp(k) * tot; for (let i = 0; i < L.length; i++) { if (u <= L[i] || i === L.length - 1) { const q = clamp(u / L[i]); return [lerp(P[i][0], P[i + 1][0], q), lerp(P[i][1], P[i + 1][1], q)]; } u -= L[i]; } return P[0]; };
  function skyN(c, t, o = {}) {
    const dk = o.dusk || 0;
    sky(c, K(mix([6, 8, 28], [24, 28, 84], dk)), K(mix([14, 18, 58], [150, 88, 128], dk)), K(mix([34, 40, 92], [236, 150, 112], dk)));
    stars(c, t, 1 - dk * 0.55, -(o.dx || 0));
  }
  function silverMoon(c, x, y, r, a = 1) {
    glow(c, x, y, r * 4.4, MOON, 0.24 * a); glow(c, x, y, r * 1.9, [255, 255, 255], 0.22 * a);
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, C(255, 255, 255, a)); g.addColorStop(1, C(206, 216, 244, a)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = C(150, 164, 208, 0.2 * a); for (const [dx, dy, rr] of [[-0.32, -0.18, 0.2], [0.24, 0.3, 0.28], [0.12, -0.44, 0.12], [-0.2, 0.42, 0.1]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); c.fill(); }
  }
  // piccola ombra dentro una porta (piedi in x,y; alta h)
  function shade(c, x, y, h, f, o = {}) {
    c.save(); c.translate(x, y); c.scale(f, 1); c.rotate((o.lean || 0) * D); c.fillStyle = K(INK, 0.94); c.strokeStyle = K(INK, 0.94); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-h * 0.2, 0); c.lineTo(-h * 0.13, -h * 0.7); c.quadraticCurveTo(0, -h * 0.78, h * 0.13, -h * 0.7); c.lineTo(h * 0.2, 0); c.closePath(); c.fill();
    c.beginPath(); c.arc(h * 0.03 + (o.nod || 0), -h * 0.86 + Math.abs(o.nod || 0) * 0.6, h * 0.13, 0, TAU); c.fill();
    if (o.arm !== undefined) { const ax = h * 0.06, ay = -h * 0.64, ex = ax + Math.cos(o.arm * D) * h * 0.4, ey = ay + Math.sin(o.arm * D) * h * 0.4; c.lineWidth = h * 0.09; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ex, ey); c.stroke(); if (o.cup) c.fillRect(ex - h * 0.05, ey - h * 0.14, h * 0.11, h * 0.13); }
    c.restore();
  }
  // una casa del paese: finestra del suo colore, porta ad arco che si apre (open) e lascia uscire la luce e le ombre di chi c'è dentro
  function houseD(c, t, i, o = {}) {
    const x0 = HS[i].x, g = HS[i].g, w = 190, ht = 170, rf = 72, col = COL[i], open = o.open || 0, mk = o.moon || 0, dc = x0 + 55, dw = 84, dh = 134;
    const fl = 0.86 + 0.14 * Math.sin(t * [9, 2.2, 5][i] + i) * (i === 0 ? Math.sin(t * 5.3) : 1);
    c.fillStyle = K(mix([17, 20, 52], [22, 27, 66], mk)); c.fillRect(x0, g - ht, w, ht + 2); c.fillRect(x0 + w - 56, g - ht - rf * 0.92, 20, rf * 0.7);
    c.beginPath(); c.moveTo(x0 - 18, g - ht); c.lineTo(x0 + w / 2, g - ht - rf); c.lineTo(x0 + w + 18, g - ht); c.closePath(); c.fill();
    c.strokeStyle = K(MOON, 0.16 + 0.34 * mk); c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0 - 18, g - ht); c.lineTo(x0 + w / 2, g - ht - rf); c.lineTo(x0 + w + 18, g - ht); c.stroke();
    smoke(c, t + i * 3, x0 + w - 46, g - ht - rf * 0.92, 0.8, 0.6);
    const wx = x0 + 140, wy = g - 128; c.fillStyle = K(col, (0.55 + 0.35 * open) * fl); c.fillRect(wx - 22, wy, 44, 54); glow(c, wx, wy + 27, 70 + 50 * open, col, 0.42 * fl);
    c.strokeStyle = C(13, 15, 40); c.lineWidth = 4; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + 54); c.moveTo(wx - 22, wy + 26); c.lineTo(wx + 22, wy + 26); c.stroke();
    archWin(c, dc, g, dw, dh); c.fillStyle = C(3, 4, 12, 0.96); c.fill();
    if (open > 0) {
      glow(c, dc, g - 70, 320 * open, col, 0.44 * open * fl);
      const bg = c.createLinearGradient(dc - 40, 0, dc - 190, 0); bg.addColorStop(0, K(col, 0.3 * open * fl)); bg.addColorStop(1, K(col, 0)); c.fillStyle = bg;
      c.beginPath(); c.moveTo(dc - 40, g - dh + 26); c.lineTo(dc - 190, g - 176); c.lineTo(dc - 190, g); c.lineTo(dc - 40, g); c.closePath(); c.fill();
      c.save(); archWin(c, dc, g, dw, dh); c.clip();
      const dg = c.createLinearGradient(0, g - dh, 0, g); dg.addColorStop(0, K(mix(col, [255, 255, 255], 0.35), open)); dg.addColorStop(1, K(col, open * 0.92)); c.fillStyle = dg; c.fillRect(dc - dw / 2, g - dh, dw, dh);
      c.globalAlpha *= clamp(open * 1.4 - 0.3);
      if (i === 0) { const a = Math.sin(t * 6.2); shade(c, dc - 18, g, 104, 1, { lean: 5 + 6 * a, arm: -52 + 34 * Math.sin(t * 9.4), nod: a * 2 }); shade(c, dc + 20, g, 98, -1, { lean: 5 - 6 * a, arm: -44 + 34 * Math.sin(t * 8.1 + 2), nod: -a * 2 }); }
      if (i === 1) { const q = Math.sin(t * 2.4); shade(c, dc + 4 + Math.sin(t * 11) * 0.7, g, 84, -1, { lean: 13 + 3 * q, arm: -78, nod: 5 }); const u = (t * 0.55) % 1; c.fillStyle = K([230, 240, 255], 0.9 * (1 - u)); c.beginPath(); c.arc(dc - 14, g - 70 + u * 62, 3.2, 0, TAU); c.fill(); }
      if (i === 2) for (let j = 0; j < 3; j++) shade(c, dc - 25 + j * 25, g - Math.abs(Math.sin(t * 4.2 + j * 1.3)) * 10, j === 1 ? 84 : 94, j < 2 ? 1 : -1, { arm: -76 + 18 * Math.sin(t * 4.2 + j), cup: 1 });
      c.restore();
    } else { c.fillStyle = K(col, 0.5 * fl); c.fillRect(dc - dw / 2 + 6, g - 4, dw - 12, 3); }
    c.strokeStyle = K(col, 0.36 + 0.5 * open); c.lineWidth = 3; archWin(c, dc, g, dw, dh); c.stroke();
  }
  // il paese: colle nudo sullo sfondo, tre gradoni con le scale, le tre case; moon = la luna è alta
  function village(c, t, o = {}) {
    const mk = o.moon || 0, op = o.open || [0, 0, 0];
    if (mk > 0) silverMoon(c, 300, 214, 64, mk);
    c.fillStyle = K(mix(mix([17, 20, 56], [44, 38, 92], o.dusk || 0), [26, 32, 78], mk)); c.beginPath(); c.moveTo(-900, 2400); for (let x = -900; x <= 2000; x += 25) c.lineTo(x, hillY(x)); c.lineTo(2000, 2400); c.closePath(); c.fill();
    c.strokeStyle = K(MOON, 0.1 + 0.3 * mk); c.lineWidth = 3; c.beginPath(); for (let x = -900; x <= 2000; x += 25) c.lineTo(x, hillY(x)); c.stroke();
    c.strokeStyle = K(MOON, 0.1 + 0.08 * mk); c.lineWidth = 7; c.lineCap = 'round'; c.setLineDash([14, 18]); c.beginPath(); c.moveTo(900, 850); c.bezierCurveTo(640, 820, 560, 560, 312, 428); c.stroke(); c.setLineDash([]);
    const prof = () => { c.lineTo(-900, 1290); c.lineTo(370, 1290); for (let i = 0; i < 5; i++) { c.lineTo(370 + i * 16, 1290 - (i + 1) * 42); c.lineTo(386 + i * 16, 1290 - (i + 1) * 42); } c.lineTo(780, 1080); for (let i = 0; i < 5; i++) { c.lineTo(780 + i * 16, 1080 - (i + 1) * 42); c.lineTo(796 + i * 16, 1080 - (i + 1) * 42); } c.lineTo(2000, 870); };
    c.fillStyle = C(8, 10, 28); c.beginPath(); c.moveTo(-900, 2400); prof(); c.lineTo(2000, 2400); c.closePath(); c.fill();
    c.save(); c.clip(); c.strokeStyle = K(MOON, 0.07); c.lineWidth = 3; for (const q of STONE) { const gy = q.x < 370 ? 1290 : q.x < 800 ? 1080 : 870, y = gy + 24 + q.y * 380; c.beginPath(); c.moveTo(q.x, y); c.lineTo(q.x + q.w, y); c.stroke(); } c.restore();
    c.strokeStyle = K(MOON, 0.2 + 0.14 * mk); c.lineWidth = 3; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(-900, 1290); prof(); c.stroke();
    HS.forEach((h, i) => houseD(c, t, i, { open: op[i], moon: mk }));
  }
  function gownPath(c) { c.beginPath(); c.moveTo(-40, -270); c.bezierCurveTo(-20, -292, 30, -292, 44, -270); c.bezierCurveTo(52, -210, 30, -176, 42, -150); c.bezierCurveTo(88, -92, 106, -34, 112, 0); c.lineTo(-112, 0); c.bezierCurveTo(-106, -40, -82, -100, -44, -150); c.bezierCurveTo(-34, -180, -50, -214, -40, -270); c.closePath(); }
  // il secchio del latte: bx,by = centro della base. hang = appeso alla mano (manico teso), refl = la luna riflessa nel latte
  function pail(c, t, bx, by, s, o = {}) {
    const rw = 38 * s, bw = 28 * s, rimY = by - 70 * s, refl = o.refl || 0, milk = o.milk || [230, 235, 250];
    if (refl > 0) glow(c, bx, rimY, rw * 3.4, MOON, 0.34 * refl);
    c.strokeStyle = K(ACC, 0.85); c.lineWidth = 2.2 * s + 1; c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.hang) { c.beginPath(); c.moveTo(bx - rw, rimY); c.lineTo(bx, rimY - 46 * s); c.lineTo(bx + rw, rimY); c.stroke(); } else { c.beginPath(); c.ellipse(bx, rimY + 2 * s, rw * 1.02, 26 * s, 0, 0.12, Math.PI - 0.12); c.stroke(); }
    c.fillStyle = C(20, 24, 54); c.beginPath(); c.moveTo(bx - rw, rimY); c.lineTo(bx - bw, by - 3 * s); c.quadraticCurveTo(bx, by + 5 * s, bx + bw, by - 3 * s); c.lineTo(bx + rw, rimY); c.closePath(); c.fill(); c.strokeStyle = K(ACC, 0.7); c.stroke();
    c.strokeStyle = K(ACC, 0.5); c.lineWidth = 2 * s + 0.6; for (const q of [0.34, 0.74]) { const ww = lerp(rw, bw, q); c.beginPath(); c.moveTo(bx - ww, rimY + 70 * s * q); c.quadraticCurveTo(bx, rimY + 70 * s * q + 6 * s, bx + ww, rimY + 70 * s * q); c.stroke(); }
    c.fillStyle = K(milk); c.beginPath(); c.ellipse(bx, rimY, rw, rw * 0.27, 0, 0, TAU); c.fill(); c.strokeStyle = K(ACC, 0.95); c.lineWidth = 2 * s + 0.8; c.stroke();
    if (refl > 0) { const u = (t * 0.4) % 1; c.strokeStyle = C(255, 255, 255, 0.5 * refl * (1 - u)); c.lineWidth = 1.5 * s; c.beginPath(); c.ellipse(bx, rimY, rw * (0.46 + u * 0.44), rw * 0.27 * (0.46 + u * 0.44), 0, 0, TAU); c.stroke();
      glow(c, bx, rimY, rw * 0.7, [255, 255, 255], 0.5 * refl); c.fillStyle = C(255, 255, 255, refl); c.beginPath(); c.ellipse(bx, rimY, rw * 0.44, rw * 0.125, 0, 0, TAU); c.fill(); }
  }
  /* la ragazza: la figura d'ombra del nucleo con sopra la veste colorata.
     dress = { col: colore pieno, patch: [r, b, o] pesi delle chiazze degli altri, tint: [colore, forza] luce che la sfiora senza arrivare all'orlo, hem: filo d'argento, shine: alone } */
  function girl(c, t, x, y, s, o = {}) {
    const f = o.face || 1, sit = o.sit || 0, hh = lerp(1, 0.6, sit), br = Math.sin(t * 1.5) * 0.012, bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0, dr = o.dress || {}, base = dr.col || WHITE, sh = dr.shine || 0;
    if (sh > 0) glow(c, x, y - 150 * s * hh, 300 * s, base, 0.34 * sh);
    fig(c, t, x, y, s, { kind: 'gown', top: 'bun', face: f, sit, lean: o.lean || 0, head: o.head || 0, walk: o.walk || 0, phase: o.phase || 0, trim: ACC });
    c.save(); c.translate(x, y - bob * s); c.scale(s * f, s * (1 + br)); c.rotate((o.lean || 0) * D); c.lineJoin = 'round'; c.lineCap = 'round';
    c.save(); c.scale(lerp(1, 1.2, sit), hh); gownPath(c); c.clip();
    const g = c.createLinearGradient(0, -270, 0, 0); g.addColorStop(0, K(mix(base, [255, 255, 255], 0.3))); g.addColorStop(1, K(mix(base, INK, 0.26))); c.fillStyle = g; c.fillRect(-130, -267, 260, 270);
    if (dr.patch) dr.patch.forEach((w, i) => { if (w <= 0) return; const px = Math.sin(t * 0.8 + i * 2.1) * 58, py = -135 + Math.cos(t * 0.62 + i * 1.9) * 92 + (1 - w) * 190, rg = c.createRadialGradient(px, py, 4, px, py, 128); rg.addColorStop(0, K(COL[i], 0.98 * w)); rg.addColorStop(0.55, K(COL[i], 0.6 * w)); rg.addColorStop(1, K(COL[i], 0)); c.fillStyle = rg; c.fillRect(-130, -267, 260, 270); });
    if (dr.tint) { const tg = c.createLinearGradient(0, -270, 0, 0); tg.addColorStop(0, K(dr.tint[0], dr.tint[1])); tg.addColorStop(0.62, K(dr.tint[0], dr.tint[1] * 0.8)); tg.addColorStop(0.9, K(dr.tint[0], 0)); c.fillStyle = tg; c.fillRect(-130, -267, 260, 270); }
    c.strokeStyle = K(INK, 0.17); c.lineWidth = 3; for (const [x0, x1] of [[-16, -50], [6, 10], [26, 66]]) { c.beginPath(); c.moveTo(x0, -140); c.lineTo(x1, -4); c.stroke(); }
    c.strokeStyle = K(INK, 0.3); c.lineWidth = 4; c.beginPath(); c.moveTo(-44, -152); c.quadraticCurveTo(0, -138, 42, -152); c.stroke();
    if (dr.hem > 0) { c.strokeStyle = C(255, 255, 255, 0.98 * dr.hem); c.lineWidth = 9; c.beginPath(); c.moveTo(-112, -9); c.lineTo(112, -9); c.stroke(); }
    c.restore();
    if (dr.hem > 0) { const u = (t * 0.42) % 1; glow(c, lerp(-96, 96, u), -9 * hh, 54, [255, 255, 255], 0.9 * dr.hem * Math.sin(u * Math.PI)); glow(c, 0, -9 * hh, 150, MOON, 0.26 * dr.hem); }
    if (o.arm !== undefined) { const sx = 24, sy = -250 * hh, L = o.armLen || 116, ex = sx + Math.cos(o.arm * D) * L, ey = sy + Math.sin(o.arm * D) * L;
      if (o.pail) pail(c, t, ex, ey + 116, 1, { hang: 1, milk: o.milk });
      c.strokeStyle = K(mix(dr.patch ? DULL : mix(base, dr.tint ? dr.tint[0] : base, dr.tint ? dr.tint[1] : 0), INK, 0.34)); c.lineWidth = 24; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke(); c.fillStyle = K(INK); c.beginPath(); c.arc(ex, ey, 11, 0, TAU); c.fill(); }
    c.restore();
  }
  const scenes = {
    // il paese in salita al crepuscolo; lei arriva con il secchio, poi la veste bianca da vicino
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), zk = ease(prog(s, l1 - 0.9, l1 + 1.4)), wk = prog(s, 0.1, l1 + 0.5), gx = lerp(30, 105, wk);
      skyN(c, t, { dusk: 0.85, dx: s * 3 }); glow(c, 860, 1120, 760, [255, 150, 120], 0.16);
      c.save(); cam(c, lerp(600, gx + 90, zk), lerp(930, 1128, zk), lerp(0.92, 1.95, zk), 540, lerp(960, 1000, zk));
      village(c, t, { dusk: 0.85 });
      girl(c, t, gx, 1290, SG, { arm: 80 + Math.sin(s * 3) * 3, pail: 1, walk: wk < 1 ? 1 : 0, phase: s * 5.6, dress: { col: WHITE, shine: 0.5 + 0.5 * zk } });
      if (zk > 0) glow(c, gx + 14, 1290 - 322 * SG, 46, [255, 255, 255], 0.3 * zk * (0.7 + 0.3 * Math.sin(t * 2.3)));
      c.restore();
    },
    // le tre porte: la veste prende il rosso, il blu, l'oro
    p2(c, t, s, d) {
      const L = [lin('p2', 1), lin('p2', 2), lin('p2', 3)], zk = ease(prog(s, 0.2, L[0] - 0.2));
      let pos = PATH[0], col = WHITE, mv = 0;
      for (let k = 1; k < 3; k++) { const tv = Math.min(1.5, 0.42 * (L[k] - L[k - 1])), q = prog(s, L[k] - tv + 0.45, L[k] + 0.45); if (q > 0) { pos = along(k - 1, k, ease(q)); mv = q < 1 ? 1 : 0; } }
      const turn = [0, 1, 2].map((k) => ease(prog(s, L[k] + 0.5, L[k] + 1.3))); turn.forEach((q, k) => { col = mix(col, COL[k], q); });
      const open = [0, 1, 2].map((k) => ease(prog(s, 0.5 + k * 0.7, 1.5 + k * 0.7)));
      skyN(c, t, { dusk: 0.6, dx: s * 3 }); glow(c, 860, 1120, 760, [255, 150, 120], 0.1);
      c.save(); cam(c, lerp(600, pos[0] + 84, zk), lerp(930, pos[1] - 150, zk), lerp(0.92, 1.9, zk), 540, lerp(960, 1010, zk));
      village(c, t, { open, dusk: 0.6 });
      const hot = Math.max(turn[0] * (1 - turn[1]), turn[1] * (1 - turn[2]), turn[2]);
      girl(c, t, pos[0], pos[1], SG, { arm: 80 + Math.sin(s * 3) * 3, pail: 1, walk: mv, phase: s * 6.4, head: mv ? 0 : -4, dress: { col, shine: 0.4 + 0.5 * hot } });
      c.restore();
    },
    // la sera, davanti alla sua casa spenta: addosso i colori di tutti
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), z = 1 + 0.12 * ease(prog(s, 0, d)), sit = ease(prog(s, 0.3, 1.9)), low = ease(prog(s, l1 - 0.4, l1 + 1.3)), GY = 1270, gx = 600;
      skyN(c, t, { dusk: 0.1, dx: s * 2 });
      cam(c, 560, 1010, z, 560, 1010);
      c.save(); c.translate(610, 940); c.scale(0.42, 0.42); c.translate(-150, -1290); village(c, t, { open: [0.9, 0.9, 0.9] }); c.restore();
      c.fillStyle = C(8, 11, 36, 0.42); c.fillRect(-200, 300, 1500, 1000);
      c.fillStyle = C(6, 7, 20); c.fillRect(-300, GY, 1700, 900); c.fillStyle = K(MOON, 0.16); c.fillRect(-300, GY, 1700, 3);
      // la sua casa, senza luce
      c.fillStyle = C(10, 12, 32); c.fillRect(60, GY - 300, 330, 300); c.beginPath(); c.moveTo(30, GY - 300); c.lineTo(225, GY - 420); c.lineTo(420, GY - 300); c.closePath(); c.fill();
      c.strokeStyle = K(MOON, 0.2); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(30, GY - 300); c.lineTo(225, GY - 420); c.lineTo(420, GY - 300); c.stroke();
      c.fillStyle = C(30, 38, 78, 0.7); c.fillRect(110, GY - 232, 84, 92); c.strokeStyle = C(10, 12, 32); c.lineWidth = 6; c.beginPath(); c.moveTo(152, GY - 232); c.lineTo(152, GY - 140); c.stroke();
      archWin(c, 300, GY, 104, 200); c.fillStyle = C(3, 4, 12, 0.96); c.fill(); c.strokeStyle = K(MOON, 0.22); c.lineWidth = 3; archWin(c, 300, GY, 104, 200); c.stroke();
      c.fillStyle = C(12, 14, 36); c.fillRect(gx - 190, GY - 16, 380, 18); c.fillStyle = K(MOON, 0.18); c.fillRect(gx - 190, GY - 17, 380, 3);
      for (let i = 0; i < 3; i++) { const a = t * 0.5 + i * 2.1; glow(c, gx + Math.cos(a) * 150, GY - 170 + Math.sin(a * 1.3) * 70, 210, COL[i], 0.17 + 0.05 * Math.sin(t * 1.7 + i)); }
      girl(c, t, gx, GY - 16, 1, { sit, arm: lerp(84, 70, sit), head: 6 * sit + 18 * low, lean: 2 * low, dress: { patch: [1, 1, 1], col: DULL } });
      pail(c, t, gx + 236, GY, 1.05, { milk: [150, 158, 190] });
      c.fillStyle = C(5, 7, 22, 0.24 * low); c.fillRect(-300, 0, 1700, 2300);
    },
    // il colle: il secchio posato, la luna che sorge, il riflesso nel latte, i colori che scivolano via
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), gy = (x) => 1190 + 0.00028 * (x - 540) * (x - 540), GS = 0.95, PS = 1.3, PX = 540;
      const arr = ease(prog(s, 0.1, l1 * 0.52)), ts = l1 * 0.6, setK = ease(prog(s, ts, ts + 1.0)), rise = ease(prog(s, l1 - 0.3, l1 + 3.4)), refl = ease(prog(s, l1 + 1.3, l1 + 3.0)), look = ease(prog(s, l1 + 0.9, l1 + 2.2)) * (1 - ease(prog(s, l3 - 0.2, l3 + 0.9))), mine = ease(prog(s, l3, l3 + 1.2));
      const gp = Math.min(1.1, (l3 - l2) / 3.2), w = [0, 1, 2].map((i) => 1 - ease(prog(s, l2 + 0.25 + i * gp, l2 + 1.15 + i * gp))), clean = 1 - (w[0] + w[1] + w[2]) / 3;
      const gx = lerp(-130, 385, arr), zk = ease(prog(s, l1 - 0.2, l2));
      skyN(c, t, { dx: s * 2 }); glow(c, 690, 1150, 900, MOON, 0.1 + 0.2 * rise);
      cam(c, 520, lerp(960, 990, zk), 1 + 0.3 * zk, 540, 960);
      silverMoon(c, 690, lerp(1400, 570, rise), 165, 1);
      c.fillStyle = C(7, 9, 24); c.beginPath(); c.moveTo(-400, 2400); for (let x = -400; x <= 1500; x += 30) c.lineTo(x, gy(x)); c.lineTo(1500, 2400); c.closePath(); c.fill();
      c.strokeStyle = K(MOON, 0.14 + 0.5 * rise); c.lineWidth = 4; c.beginPath(); for (let x = -400; x <= 1500; x += 30) c.lineTo(x, gy(x)); c.stroke();
      for (let i = 0; i < 9; i++) { const x = 60 + i * 124 + (i % 2) * 30, y = gy(x), sw = Math.sin(t * 1.4 + i) * 5; c.strokeStyle = K(MOON, 0.16 + 0.3 * rise); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw * 0.4, y - 16, x + sw, y - 30); c.moveTo(x + 9, y); c.quadraticCurveTo(x + 9 + sw * 0.4, y - 11, x + 12 + sw, y - 20); c.stroke(); }
      // i colori degli altri che se ne vanno giù per il pendio
      for (let i = 0; i < 3; i++) { const q = prog(s, l2 + 0.5 + i * gp, l2 + 2.7 + i * gp); if (q > 0 && q < 1) { const x = gx - 60 - q * 520, al = Math.sin(q * Math.PI); glow(c, x, gy(x) - 6, 110, COL[i], 0.6 * al); c.fillStyle = K(COL[i], 0.8 * al); c.beginPath(); c.ellipse(x, gy(x) - 2, 46, 7, -0.06, 0, TAU); c.fill(); } }
      const bY = gy(gx), sx = gx + 23, sy = bY - 250 * GS, lean = 12 * Math.sin(setK * Math.PI) + 7 * look;
      const carry = [gx + GS * (24 + Math.cos(80 * D) * 116), bY + GS * (-250 + Math.sin(80 * D) * 116) + 116 * PS], px = lerp(carry[0], PX, setK), py = lerp(carry[1], gy(PX) + 2, setK), hx = px, hy = py - 116 * PS;
      const held = setK < 0.97, ang = held ? Math.atan2(hy - sy, hx - sx - lean * 3.6) / D : lerp(84, 64, mine), aL = held ? Math.min(150, Math.hypot(hx - sx - lean * 3.6, hy - sy) / GS) : 116;
      if (refl > 0) { const bm = c.createLinearGradient(0, 560, 0, py - 70 * PS); bm.addColorStop(0, K(MOON, 0)); bm.addColorStop(1, K(MOON, 0.2 * refl)); c.fillStyle = bm; c.beginPath(); c.moveTo(660, 620); c.lineTo(740, 620); c.lineTo(px + 50, py - 70 * PS); c.lineTo(px - 50, py - 70 * PS); c.closePath(); c.fill(); }
      girl(c, t, gx, bY, GS, { arm: ang, armLen: aL, lean, head: 16 * look - 6 * mine, walk: arr < 1 ? 1 : 0, phase: s * 5.6, dress: { patch: w, col: mix(DULL, WHITE, clean), shine: 0.25 * rise + 0.75 * clean * (0.9 + 0.1 * Math.sin(t * 2)), hem: mine } });
      pail(c, t, px, py, PS, { hang: held, milk: mix([120, 128, 168], [150, 160, 200], rise), refl });
    },
    // entra ancora nelle case: la luce la sfiora, l'orlo resta d'argento
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const q = prog(s, 0.5, Math.max(2.2, l1 - 0.9)), k = ease(q), pos = along(0, 1, k), zk = ease(prog(s, l1 - 0.2, l1 + 1.7));
        const near = Math.max(1 - k * 2.4, 0) + Math.max(k * 2.4 - 1.4, 0), tc = k < 0.5 ? RED : BLUE;
        skyN(c, t, { dx: s * 3 }); glow(c, 300, 300, 900, MOON, 0.12);
        c.save(); cam(c, pos[0] + lerp(84, 30, zk), pos[1] - lerp(150, 84, zk), lerp(1.9, 2.9, zk), 540, 1010);
        village(c, t, { open: [1, 1, 1], moon: 1 });
        girl(c, t, pos[0], pos[1], SG, { arm: 80 + Math.sin(s * 3) * 3, pail: 1, walk: q > 0 && q < 1 ? 1 : 0, phase: s * 6, dress: { col: WHITE, tint: [tc, 0.62 * clamp(near)], hem: 1, shine: 0.5 } });
        c.restore();
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
      const dk = 1 - ease(prog(s, -0.2, 0.8)); if (dk > 0) { c.fillStyle = C(5, 6, 18, dk); c.fillRect(0, 0, W, H); }   // entra dal buio: non affiora dietro la lezione
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il paese da lontano sotto la luna alta, le tre porte accese, lei che sale con l'orlo d'argento
  function finale(c, t, s) {
    const z = lerp(0.96, 0.84, ease(prog(s, 0, 9))), pos = along(1, 2, prog(s, 1.5, 15));
    skyN(c, t, { dx: s * 2 }); glow(c, 330, 260, 900, MOON, 0.14);
    c.save(); cam(c, 540, 900, z, 540, 800);
    village(c, t, { open: [1, 1, 1], moon: 1 });
    girl(c, t, pos[0], pos[1], SG, { arm: 80, pail: 1, walk: 0.6, phase: s * 3.2, dress: { col: WHITE, hem: 1, shine: 0.8 } });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1100 - u * 980, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 40, al = Math.sin(u * Math.PI); glow(c, x, y, 22, MOON, 0.42 * al); c.fillStyle = C(255, 255, 255, 0.85 * al); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
  }
  // motivo: il secchio di latte; b lo costruisce (doghe, cerchi, manico, latte), lit accende la luna riflessa e l'alone d'argento; ghost = contorno tratteggiato
  // motivo: la veste bianca. b la disegna (corpetto, gonna, pieghe), i colori degli altri la macchiano; lit li fa scivolare via, la veste torna d'argento e sull'orlo si accende il filo
  function motif(c, t, x, y, s, b, lit, ghost) {
    const by = y - 14 * s, top = by - 356 * s, wa = by - 236 * s, hw = 150 * s;
    const shape = () => { c.beginPath(); c.moveTo(x - 46 * s, top); c.quadraticCurveTo(x, top + 26 * s, x + 46 * s, top); c.lineTo(x + 56 * s, top + 40 * s); c.quadraticCurveTo(x + 38 * s, wa - 30 * s, x + 34 * s, wa); c.bezierCurveTo(x + 84 * s, wa + 70 * s, x + 132 * s, by - 80 * s, x + hw, by); c.quadraticCurveTo(x, by + 26 * s, x - hw, by); c.bezierCurveTo(x - 132 * s, by - 80 * s, x - 84 * s, wa + 70 * s, x - 34 * s, wa); c.quadraticCurveTo(x - 38 * s, wa - 30 * s, x - 56 * s, top + 40 * s); c.closePath(); };
    const hem = (k = 1) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40; if (q > k) break; const px = x - hw * 0.96 + q * hw * 1.92, py = by - 10 * s + 19 * s * (1 - Math.pow(2 * q - 1, 2)); if (i) c.lineTo(px, py); else c.moveTo(px, py); } };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; shape(); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) { glow(c, x, by - 150 * s, 520 * s, MOON, 0.42 * lit); glow(c, x, by, 300 * s, [255, 255, 255], 0.16 * lit * (0.85 + 0.15 * Math.sin(t * 2.2))); }
    c.save(); c.globalAlpha *= clamp(b * 1.6); c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = K(mix([16, 18, 44], WHITE, lit)); shape(); c.fill();
    c.save(); shape(); c.clip();
    COL.forEach((col, i) => { const on = clamp(b * 3 - 0.9 - i * 0.5) * (1 - clamp(lit * 3.4 - i * 0.9)); if (on <= 0) return; const px = x + (i - 1) * 74 * s + Math.sin(t * 0.8 + i * 2) * 14 * s, py = by - (70 + i * 62) * s + Math.cos(t * 0.6 + i) * 10 * s + clamp(lit * 3.4 - i * 0.9) * 90 * s, g = c.createRadialGradient(px, py, 0, px, py, 150 * s); g.addColorStop(0, K(col, 0.85 * on)); g.addColorStop(1, K(col, 0)); c.fillStyle = g; c.fillRect(x - hw - 20, top - 20, 2 * hw + 40, by - top + 80); });
    c.restore();
    for (let i = 0; i < 5; i++) { const q = (i + 1) / 6, k = clamp(b * 4 - 1.4 - i * 0.2); if (k <= 0) continue; c.strokeStyle = K(mix(GOLD, DULL, lit), 0.3 * k); c.lineWidth = 2; c.beginPath(); c.moveTo(x + lerp(-26, 26, q) * s, wa + 8 * s); c.quadraticCurveTo(x + lerp(-70, 70, q) * s, lerp(wa, by, 0.5), x + lerp(-118, 118, q) * s, by + 4 * s); c.stroke(); }
    c.strokeStyle = K(mix(GOLD, MOON, lit * 0.8), 0.92); c.lineWidth = 3.5; shape(); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(x - 36 * s, wa); c.quadraticCurveTo(x, wa + 12 * s, x + 36 * s, wa); c.stroke();
    const hk = clamp(b * 3 - 1.8); if (hk > 0) { c.strokeStyle = K(mix(DULL, [255, 255, 255], lit), 0.55 + 0.45 * lit); c.lineWidth = (4 + 3 * lit) * s + 1.5; hem(hk); c.stroke(); }
    c.restore();
    if (lit > 0) for (let i = 0; i < 9; i++) { const u = (t * 0.16 + i / 9) % 1, px = x - hw * 0.96 + u * hw * 1.92, py = by - 10 * s + 19 * s * (1 - Math.pow(2 * u - 1, 2)), al = lit * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + i)); glow(c, px, py, 34 * s, MOON, 0.7 * al); c.fillStyle = C(255, 255, 255, 0.95 * al); c.beginPath(); c.arc(px, py, 4.4 * s, 0, TAU); c.fill(); }
  }
  return { scenes, motif };
});
