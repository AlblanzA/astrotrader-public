/* Parabola di Venere in Vergine — «La rammendatrice».
   Scene proprie: p1 la bottega di sera, il lume, i panni appesi al filo, lo strappo che si chiude punto dopo punto e i punti che non si vedono più;
   p2 la notte, lei che disfa il proprio lavoro e ricomincia; p3 l'inverno, la bambina che porta lo scialle fatto a mano, il punto storto, l'ago che si alza;
   p4 da vicino: il punto storto che si scalda, l'ago che si ferma e si abbassa; p5 il mattino, lo scialle sulle spalle e la bambina che passa alla finestra;
   cta la bottega nella luce del mattino. Motivo: lo scialle a maglia, fila dopo fila, con il punto storto che si accende. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, glow, moon, chart, fig, o2, off2 } = A;
  const R = rng(606), GY = 1250, TOP = 1090, GX = 470, SG = 0.95, LT = [255, 226, 170], LAMP = [255, 190, 110];
  const WIN = { x: 750, y: 540, w: 212, h: 340 }, PEG = [592, 740], SS = 0.62;
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const WST = Array.from({ length: 16 }, () => ({ x: R(), y: R() * 0.6, p: R() * TAU }));
  const WSN = Array.from({ length: 26 }, () => ({ x: R(), y: R(), v: 0.08 + R() * 0.1, p: R() * TAU }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  const LINE = (u) => [lerp(84, 640, u), lerp(486, 452, u) + Math.sin(u * Math.PI) * 34];
  const TEAR = Array.from({ length: 9 }, (_, i) => [336 + (i % 2 ? 7 : -7) * (i > 0 && i < 8 ? 1 : 0), TOP + 16 + i * 13]);
  // un panno steso al filo: 0 camicia, 1 telo, 2 veste
  function garment(c, t, u, kind, i, day) {
    const [x, y] = LINE(u), col = mix([40, 38, 70], [92, 86, 112], day);
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + i * 1.9) * 0.035); c.fillStyle = K(col); c.strokeStyle = K([255, 206, 160], 0.3 + 0.2 * day); c.lineWidth = 2; c.lineJoin = 'round'; c.beginPath();
    if (kind === 0) { c.moveTo(-34, 0); c.lineTo(34, 0); c.lineTo(64, 34); c.lineTo(48, 52); c.lineTo(34, 40); c.lineTo(34, 128); c.lineTo(-34, 128); c.lineTo(-34, 40); c.lineTo(-48, 52); c.lineTo(-64, 34); }
    else if (kind === 1) { c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(30, 150); c.quadraticCurveTo(0, 160, -30, 150); }
    else { c.moveTo(-22, 0); c.lineTo(22, 0); c.lineTo(28, 50); c.lineTo(54, 140); c.lineTo(-54, 140); c.lineTo(-28, 50); }
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = K(ACC, 0.55); c.lineWidth = 2.4; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(-14, 84); c.lineTo(12, 96); c.stroke(); c.setLineDash([]);
    c.fillStyle = K(GOLD, 0.8); c.fillRect(-20, -7, 5, 14); c.fillRect(15, -7, 5, 14);
    c.restore();
  }
  // la bottega: muro, finestra sul vicolo (notte, win = neve, day = mattino, kid = la bambina che passa), filo dei panni, pavimento
  function room(c, t, o = {}) {
    const day = o.day || 0, win = o.win || 0, lamp = o.lamp === undefined ? 1 : o.lamp;
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, K(mix([10, 9, 26], [54, 50, 80], day))); g.addColorStop(1, K(mix([28, 21, 40], [112, 92, 98], day))); c.fillStyle = g; c.fillRect(-500, -500, W + 1000, GY + 500);
    glow(c, 215, 1000, 560, LAMP, 0.3 * lamp * (1 - day * 0.75));
    c.save(); c.beginPath(); c.rect(WIN.x, WIN.y, WIN.w, WIN.h); c.clip();
    const s0 = mix(mix([8, 12, 40], [30, 38, 78], win), [112, 164, 212], day), s1 = mix(mix([30, 36, 92], [92, 104, 146], win), [255, 222, 172], day);
    const wg = c.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h); wg.addColorStop(0, K(s0)); wg.addColorStop(1, K(s1)); c.fillStyle = wg; c.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
    const night = clamp(1 - day - win * 0.6);
    if (night > 0) { for (const st of WST) { c.fillStyle = C(255, 244, 220, night * (0.5 + 0.5 * Math.sin(t * 1.6 + st.p))); c.beginPath(); c.arc(WIN.x + st.x * WIN.w, WIN.y + st.y * WIN.h, 2.2, 0, TAU); c.fill(); } moon(c, WIN.x + 150, WIN.y + 84, 30, 0.95 * night); }
    if (day > 0) glow(c, WIN.x + 60, WIN.y + WIN.h, 300, [255, 236, 190], 0.6 * day);
    const hc = mix([6, 7, 20], [64, 62, 96], day); c.fillStyle = K(hc); c.beginPath(); c.moveTo(WIN.x - 10, WIN.y + WIN.h); c.lineTo(WIN.x - 10, WIN.y + 250); c.lineTo(WIN.x + 70, WIN.y + 196); c.lineTo(WIN.x + 150, WIN.y + 250); c.lineTo(WIN.x + 150, WIN.y + 226); c.lineTo(WIN.x + 230, WIN.y + 226); c.lineTo(WIN.x + 230, WIN.y + WIN.h); c.closePath(); c.fill();
    c.fillStyle = K(LAMP, 0.85 * (1 - day)); c.fillRect(WIN.x + 52, WIN.y + 262, 26, 34);
    if (win > 0) for (const f of WSN) { const y = (f.y + t * f.v) % 1, x = f.x + Math.sin(t * 0.8 + f.p) * 0.05; c.fillStyle = C(236, 240, 255, 0.85 * win); c.beginPath(); c.arc(WIN.x + x * WIN.w, WIN.y + y * WIN.h, 3, 0, TAU); c.fill(); }
    if (o.kid && o.kid.k > 0) { const kx = lerp(WIN.x + WIN.w + 70, WIN.x + 118, eout(o.kid.k)), wv = o.kid.wave || 0; fig(c, t, kx, 967, 0.55, { kind: 'tunic', top: 'bun', face: -1, trim: ACC, arm: wv > 0 ? lerp(60, -62 + Math.sin(t * 7) * 16, wv) : 60, walk: o.kid.k < 1 ? 1 : 0, phase: t * 8, head: -6 * wv, warm: 0.4 }); }
    c.restore();
    if (day > 0) { c.fillStyle = C(255, 226, 170, 0.09 * day); c.beginPath(); c.moveTo(WIN.x, WIN.y); c.lineTo(WIN.x + WIN.w, WIN.y); c.lineTo(WIN.x + 60, GY); c.lineTo(WIN.x - 430, GY); c.closePath(); c.fill(); }
    c.strokeStyle = K([5, 5, 16]); c.lineWidth = 16; c.strokeRect(WIN.x, WIN.y, WIN.w, WIN.h); c.lineWidth = 7; c.beginPath(); c.moveTo(WIN.x + WIN.w / 2, WIN.y); c.lineTo(WIN.x + WIN.w / 2, WIN.y + WIN.h); c.moveTo(WIN.x, WIN.y + WIN.h * 0.42); c.lineTo(WIN.x + WIN.w, WIN.y + WIN.h * 0.42); c.stroke();
    c.strokeStyle = K([255, 206, 150], 0.3 + 0.3 * day); c.lineWidth = 2; c.strokeRect(WIN.x - 8, WIN.y - 8, WIN.w + 16, WIN.h + 16);
    c.fillStyle = K([5, 5, 16]); c.fillRect(WIN.x - 26, WIN.y + WIN.h + 6, WIN.w + 52, 18); c.fillStyle = K([255, 206, 150], 0.4); c.fillRect(WIN.x - 26, WIN.y + WIN.h + 6, WIN.w + 52, 3);
    c.fillStyle = K(mix([6, 6, 16], [16, 14, 26], day)); c.fillRect(-500, GY, W + 1000, 1400); c.fillStyle = K([255, 200, 130], 0.16 + 0.12 * day); c.fillRect(-500, GY, W + 1000, 3);
    c.strokeStyle = K([200, 190, 170], 0.55); c.lineWidth = 2.4; c.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = LINE(i / 24); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke();
    c.fillStyle = K([5, 5, 16]); c.fillRect(612, 372, 352, 12); c.fillStyle = K([255, 206, 150], 0.35); c.fillRect(612, 372, 352, 3);
    [[650, ACC], [716, [226, 150, 130]], [782, LT], [848, [150, 170, 220]], [914, ACC]].forEach(([x, col], i) => { const h = 58 + (i % 2) * 12; c.fillStyle = K([5, 5, 16]); c.fillRect(x - 22, 372 - h - 6, 44, 6); c.fillRect(x - 22, 366, 44, 6); c.fillStyle = K(mix(col, [40, 36, 60], 0.45 - 0.25 * day), 0.95); c.fillRect(x - 16, 372 - h, 32, h - 6); c.strokeStyle = C(255, 240, 214, 0.28); c.lineWidth = 1.6; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x - 16, 372 - h + k * h / 5.4); c.lineTo(x + 16, 372 - h + k * h / 5.4 + 5); c.stroke(); } });
    garment(c, t, 0.16, 0, 0, day); garment(c, t, 0.46, 1, 1, day); garment(c, t, 0.76, 2, 2, day);
  }
  // il tavolo da lavoro con il lume
  function table(c, t, lamp = 1, day = 0) {
    const col = mix([8, 8, 22], [22, 20, 34], day); c.fillStyle = K(col); c.fillRect(150, TOP, 430, 20); c.fillRect(172, TOP + 20, 16, GY - TOP - 20); c.fillRect(540, TOP + 20, 16, GY - TOP - 20); c.fillRect(150, TOP + 20, 430, 12);
    c.fillStyle = K([255, 200, 130], 0.4); c.fillRect(146, TOP - 3, 438, 4);
    const lx = 212, fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
    c.fillStyle = K([5, 5, 16]); c.beginPath(); c.moveTo(lx - 30, TOP - 3); c.lineTo(lx - 18, TOP - 34); c.lineTo(lx + 18, TOP - 34); c.lineTo(lx + 30, TOP - 3); c.closePath(); c.fill();
    c.strokeStyle = K([230, 226, 255], 0.5); c.lineWidth = 2.5; c.beginPath(); c.moveTo(lx - 15, TOP - 34); c.bezierCurveTo(lx - 34, TOP - 70, lx - 12, TOP - 104, lx - 9, TOP - 122); c.lineTo(lx + 9, TOP - 122); c.bezierCurveTo(lx + 12, TOP - 104, lx + 34, TOP - 70, lx + 15, TOP - 34); c.stroke();
    if (lamp > 0) { glow(c, lx, TOP - 66, 210 * fl, LAMP, 0.55 * lamp); c.fillStyle = C(255, 226, 150, lamp); c.beginPath(); c.ellipse(lx, TOP - 58, 8, 19 * fl, 0, 0, TAU); c.fill(); glow(c, lx, TOP - 58, 46, [255, 244, 210], 0.8 * lamp * fl); }
  }
  // il panno da rammendare, steso sul bordo del tavolo: open = lo strappo, st = quanti punti (0..8), sa = quanto si vedono
  function cloth(c, t, o = {}) {
    const st = o.st === undefined ? 8 : o.st, sa = o.sa === undefined ? 1 : o.sa;
    c.fillStyle = K([58, 54, 92]); c.strokeStyle = K([255, 210, 170], 0.4); c.lineWidth = 2.2; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(246, TOP - 4); c.lineTo(426, TOP - 4); c.lineTo(432, TOP + 128); c.quadraticCurveTo(384, TOP + 146, 338, TOP + 132); c.quadraticCurveTo(292, TOP + 120, 240, TOP + 136); c.closePath(); c.fill(); c.stroke();
    c.lineCap = 'round'; TEAR.forEach((p, i) => { if (i === 0) return; const closed = clamp(st - (i - 1)), q = TEAR[i - 1]; c.strokeStyle = C(3, 4, 12, 0.95 * (1 - closed * 0.9)); c.lineWidth = lerp(9, 2, closed); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke(); });
    for (let i = 0; i < 8; i++) { const a = clamp(st - i) * sa; if (a <= 0) continue; const y = TOP + 22 + i * 13; c.strokeStyle = K(LT, 0.95 * a); c.lineWidth = 3.4; c.beginPath(); c.moveTo(322, y - 3); c.lineTo(350, y + 3); c.stroke(); if (sa > 0.5) glow(c, 336, y, 18, LT, 0.35 * a); }
  }
  const stitchAt = (st) => [336, TOP + 22 + clamp(st, 0, 7.6) * 13];
  const hand = (f, arm, L = 116) => [GX + f * SG * (24 + Math.cos(arm * D) * L), GY + SG * (-250 + Math.sin(arm * D) * L)];
  function thread(c, t, x0, y0, x1, y1, a, sag = 40) { if (a <= 0) return; c.strokeStyle = K(LT, 0.9 * a); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + Math.sin(t * 3) * 8, Math.max(y0, y1) + sag, x1, y1); c.stroke(); glow(c, x1, y1, 26, LT, 0.6 * a); }
  function needle(c, x, y, ang, len, a = 1) { if (a <= 0) return; const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len; c.lineCap = 'round'; c.strokeStyle = C(255, 246, 226, 0.95 * a); c.lineWidth = 4.5; c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.stroke(); glow(c, ex, ey, 40, LT, 0.75 * a); return [ex, ey]; }
  // lo scialle a maglia: x,y = il centro del bordo in alto. b = quante file, mark = il punto storto visto come difetto, hot = lo stesso punto che si scalda, lit = tutto acceso
  const kink = (x, y, s) => [x + 47 * s, y + 98 * s];
  function shawl(c, t, x, y, s, o = {}) {
    const b = o.b === undefined ? 1 : o.b, lit = o.lit || 0, hot = o.hot || 0, mark = o.mark || 0, w = 210 * s, h = 290 * s, n = 7;
    const shape = () => { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 20 * s, x + w, y); c.lineTo(x, y + h); c.closePath(); };
    if (o.ghost > 0) { c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * o.ghost); c.lineWidth = 3; shape(); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    c.save(); c.globalAlpha *= clamp(b * 2.5); c.lineJoin = 'round'; c.lineCap = 'round';
    if (lit > 0) glow(c, x, y + h * 0.4, h * 1.3, ACC, 0.3 * lit);
    const body = mix([30, 28, 54], [104, 86, 62], lit); c.fillStyle = K(body); shape(); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = Math.max(2, 3.4 * s); shape(); c.stroke();
    c.strokeStyle = K(mix(ACC, [255, 236, 190], lit), 0.8); c.lineWidth = Math.max(1.6, 2.4 * s);
    for (let k = 0; k < 9; k++) for (const sd of [-1, 1]) { const u = (k + 0.7) / 9.4, px = x + sd * w * (1 - u), py = y + h * u, sw = Math.sin(t * 1.6 + k + sd) * 4 * s; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sd * 8 * s + sw, py + 24 * s); c.stroke(); }
    const [kx, ky] = kink(x, y, s);
    for (let i = 1; i <= n; i++) { if (b < i / (n + 1)) break; const u = i / 8.2, yy = y + h * u + 10 * s * (1 - u), ww = w * (1 - u) * 0.86, st = 15 * s; c.strokeStyle = K(mix(ACC, [255, 236, 190], lit), 0.5 + 0.4 * lit); c.lineWidth = Math.max(1.6, 2.6 * s); c.beginPath(); let m = 0;
      for (let px = -ww; px <= ww + 0.1; px += st, m++) { const X = x + px, Y = yy + (m % 2 ? 4.5 : -4.5) * s; if (i === 3 && Math.abs(X - kx) < st * 0.6) { c.lineTo(kx - 5 * s, ky - 16 * s); c.lineTo(kx + 9 * s, ky + 18 * s); } else if (m) c.lineTo(X, Y); else c.moveTo(X, Y); }
      c.stroke(); }
    if (b >= 3 / (n + 1)) {
      if (hot > 0) glow(c, kx, ky, 90 * s * (0.9 + 0.1 * Math.sin(t * 3)), LT, 0.8 * hot);
      c.strokeStyle = K(mix(mix(ACC, [226, 232, 255], mark), [255, 240, 200], hot), 1); c.lineWidth = Math.max(2.6, 5 * s); c.beginPath(); c.moveTo(kx - 16 * s, ky + 6 * s); c.lineTo(kx - 5 * s, ky - 16 * s); c.lineTo(kx + 9 * s, ky + 18 * s); c.lineTo(kx + 20 * s, ky - 2 * s); c.stroke();
      if (mark > 0) { c.setLineDash([7, 7]); c.lineDashOffset = t * 20; c.strokeStyle = C(226, 232, 255, 0.85 * mark); c.lineWidth = 2.5; c.beginPath(); c.arc(kx, ky, (40 + 5 * Math.sin(t * 4)) * Math.max(s, 0.5), 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    c.restore();
  }
  const peg = (c) => { c.fillStyle = K([5, 5, 16]); c.beginPath(); c.arc(PEG[0], PEG[1] - 6, 9, 0, TAU); c.fill(); c.fillStyle = K(GOLD, 0.8); c.beginPath(); c.arc(PEG[0], PEG[1] - 6, 4, 0, TAU); c.fill(); };
  const mender = (c, t, o = {}) => fig(c, t, GX, GY + 2, SG, Object.assign({ kind: 'gown', top: 'scarf', trim: ACC, face: -1, arm: 40 }, o));
  // la bottega al mattino (p5 e finale): wear = lo scialle dal piolo alle spalle, kid = la bambina alla finestra, wave = il saluto
  function morning(c, t, st) {
    const wear = st.wear, wv = st.wave || 0, day = st.day === undefined ? 1 : st.day;
    room(c, t, { day, lamp: 1 - day, win: 1 - day, kid: { k: st.kid || 0, wave: wv } }); peg(c);
    mender(c, t, { face: 1, arm: lerp(46, -38 + Math.sin(t * 3.2) * 12, wv), head: -6 - 6 * wv, warm: 0.3 + 0.4 * wear });
    const u = ease(wear), sx = lerp(PEG[0], GX + 8, u), sy = lerp(PEG[1], GY + 2 - 270 * SG, u) - Math.sin(u * Math.PI) * 70, ss = lerp(SS, 0.42, u);
    shawl(c, t, sx, sy, ss, { lit: 0.25 + 0.5 * u, hot: 0.5 + 0.5 * u });
    table(c, t, 1 - day, day); cloth(c, t, { sa: 0.12 });
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), come = eout(prog(s, 0.4, 2.6)), go = ease(prog(s, l1 - 1.8, l1 + 0.4)), vx = lerp(lerp(1200, 770, come), 1220, go), f = go > 0 ? 1 : -1;
      const st = 8 * prog(s, 1.2, l1 - 0.2), sa = lerp(1, 0.1, ease(prog(s, l1 + 0.6, l1 + 2.6))), sew = st < 8 ? 1 : 0, arm = sew ? 42 + Math.sin(s * 5.2) * 12 : 34;
      room(c, t, {}); peg(c);
      mender(c, t, { arm, head: 10 });
      fig(c, t, vx, GY + 2, 0.94, { kind: 'robe', top: 'cap', face: f, arm: 34, walk: come < 1 || go > 0 ? 1 : 0, phase: s * 6, seed: 3 });
      if (go < 0.9) { const bx = vx + f * 0.94 * 118, by = GY - 0.94 * 186; c.fillStyle = K([58, 54, 92]); c.strokeStyle = K([255, 210, 170], 0.4); c.lineWidth = 2; c.beginPath(); c.ellipse(bx, by, 40, 26, 0, 0, TAU); c.fill(); c.stroke(); }
      table(c, t); cloth(c, t, { st, sa });
      const [hx, hy] = hand(-1, arm), [px, py] = stitchAt(st);
      if (sew) { needle(c, hx, hy, 2.2, 34); thread(c, t, hx, hy, px, py, prog(s, 0.8, 1.4), 26); }
      else { const sp = prog(s, l1 + 0.6, l1 + 2.6); if (sp > 0 && sp < 1) glow(c, 336, lerp(TOP + 16, TOP + 120, sp), 46, LT, 0.5 * Math.sin(sp * Math.PI)); }
    },
    p2(c, t, s, d) {
      const z = 1.22 + 0.16 * ease(prog(s, 0, d)), un = prog(s, 0.5, d * 0.62), re = prog(s, d * 0.66, d), st = 8 * (1 - un) + 2.6 * re, pull = un > 0 && un < 1;
      c.translate(350, 1100); c.scale(z, z); c.translate(-350, -1100);
      room(c, t, {}); peg(c);
      const arm = pull ? lerp(40, -6, 0.5 - 0.5 * Math.cos(un * TAU * 4)) : 42 + Math.sin(s * 5.2) * 10 * (re > 0 ? 1 : 0);
      mender(c, t, { arm, head: 16 });
      table(c, t); cloth(c, t, { st, sa: 1 });
      const [hx, hy] = hand(-1, arm), [px, py] = stitchAt(st);
      needle(c, hx, hy, 2.2, 34); thread(c, t, hx, hy, px, py, 1, pull ? 6 : 26);
      // il filo disfatto: un groviglio di luce che cresce sul tavolo
      const tg = clamp(un * 1.2); if (tg > 0) { c.strokeStyle = K(LT, 0.75); c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i <= 60 * tg; i++) { const a = i * 0.55, r = 6 + (i % 11) * 2.6, x = 496 + Math.cos(a) * r * 1.5, y = TOP - 16 + Math.sin(a * 1.3) * r * 0.6; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); glow(c, 496, TOP - 16, 50, LT, 0.25 * tg); }
      c.fillStyle = C(4, 5, 14, 0.22 * ease(prog(s, d * 0.5, d))); c.fillRect(-500, -500, W + 1000, 3000);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), tg = Math.max(1.6, Math.min(3.0, l1 - 3.4)), come = eout(prog(s, 0.3, tg)), give = ease(prog(s, tg, tg + 0.9)), unf = ease(prog(s, tg + 0.7, tg + 2.0));
      const go = ease(prog(s, l1 - 0.6, l1 + 1.4)), kx = lerp(lerp(1190, 830, come), 1210, go), kf = go > 0 ? 1 : -1, mark = ease(prog(s, l1, l1 + 0.8)), up = ease(prog(s, l2 + 0.1, l2 + 1.1));
      room(c, t, { win: 1 }); peg(c);
      shawl(c, t, PEG[0], PEG[1], SS, { b: unf, mark });
      const arm = lerp(lerp(40, 30, give), -56, up);
      mender(c, t, { face: give > 0.5 ? 1 : -1, arm, head: lerp(10, -14, give) });
      const ka = lerp(40, -30, give) + 50 * go;
      fig(c, t, kx, GY + 2, 0.6, { kind: 'tunic', top: 'bun', face: kf, trim: ACC, arm: ka, walk: come < 1 || (go > 0 && go < 1) ? 1 : 0, phase: s * 8, head: -10 * give });
      if (give < 1) { const bx0 = kx - 0.6 * (24 + Math.cos(ka * D) * 116) - 10, by0 = GY + 2 + 0.6 * (-250 + Math.sin(ka * D) * 116), bx = lerp(bx0, PEG[0], give), by = lerp(by0, PEG[1] + 30, give) - Math.sin(give * Math.PI) * 60; glow(c, bx, by, 50, ACC, 0.3); c.fillStyle = K(mix([30, 28, 54], ACC, 0.35)); c.strokeStyle = K(GOLD, 0.8); c.lineWidth = 2.4; c.beginPath(); c.ellipse(bx, by, 34, 22, 0, 0, TAU); c.fill(); c.stroke(); }
      table(c, t); cloth(c, t, { sa: 0.12 });
      if (up > 0) { const [hx, hy] = hand(1, arm, 130), [kx2, ky2] = kink(PEG[0], PEG[1], SS), an = Math.atan2(ky2 - hy, kx2 - hx); needle(c, hx, hy, an, 62, up); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), z = 1.5, hot = ease(prog(s, l1 - 0.2, l1 + 2.4)), near = ease(prog(s, 0.2, 1.6)) * (1 - ease(prog(s, l2, l2 + 1.2))), down = ease(prog(s, l2, l2 + 1.4));
      c.translate(540, 830); c.scale(z, z); c.translate(-600, -850);
      room(c, t, { win: 1 }); peg(c);
      if (hot > 0) glow(c, PEG[0], PEG[1] + 80, 420, LAMP, 0.16 * hot);
      shawl(c, t, PEG[0], PEG[1], SS, { mark: 1 - hot, hot, lit: 0.35 * hot });
      const arm = lerp(-56, 38, down), [hx, hy] = hand(1, arm, 130), [kx, ky] = kink(PEG[0], PEG[1], SS);
      mender(c, t, { face: 1, arm, armLen: 130, head: lerp(-16, -4, down), warm: 0.5 * hot });
      const an = lerp(Math.atan2(ky - hy, kx - hx), 0.5, down), len = lerp(62, Math.hypot(kx - hx, ky - hy) - 12, near) + Math.sin(s * 9) * 2 * near;
      needle(c, hx, hy, an, len, 1 - 0.7 * down);
      // le mani piccole che si erano stancate: due ferri di luce e il gomitolo, accanto al punto storto
      if (hot > 0) { c.save(); c.globalAlpha *= hot * 0.9; c.lineCap = 'round'; c.strokeStyle = C(255, 240, 210, 0.9); c.lineWidth = 3; const wob = Math.sin(t * 2.4) * 0.12; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(kx + k * 8, ky + 4); c.lineTo(kx + k * 8 + Math.sin(k * 0.6 + wob) * 92 * k, ky + 4 - Math.cos(0.6 + wob * k) * 92); c.stroke(); } const bx = kx + 112, by = ky + 64; glow(c, bx, by, 44, LT, 0.5); c.fillStyle = K(mix(ACC, [255, 236, 190], 0.4)); c.beginPath(); c.arc(bx, by, 17, 0, TAU); c.fill(); c.strokeStyle = K(GOLD, 0.8); c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(bx, by, 17, 6 + i * 4, i * 1.1 + t * 0.4, 0, TAU); c.stroke(); } c.strokeStyle = K(LT, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(kx + 14, ky + 6); c.quadraticCurveTo(kx + 50, ky + 90, bx - 14, by + 4); c.stroke(); c.restore(); }
      table(c, t); cloth(c, t, { sa: 0.12 });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) morning(c, t, { day: ease(prog(s, 0, 1.8)), wear: prog(s, 1.0, Math.min(3.4, l1 - 0.6)), kid: prog(s, l1 - 0.2, l1 + 1.6), wave: ease(prog(s, l1 + 1.5, l1 + 2.3)) });
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la bottega nella luce del mattino vista da più lontano, lo scialle sulle spalle, la bambina che saluta dalla finestra
  function finale(c, t, s) {
    const z = 1.1 - ease(prog(s, 0, 9)) * 0.2, up = ease(prog(s, 0.4, 3.2)) * 200;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    morning(c, t, { wear: 1, kid: 1, wave: 1 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, LT, 0.45 * al); c.fillStyle = C(255, 240, 214, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: lo scialle; b lo lavora fila dopo fila, lit accende il punto storto; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = 0.92 * s / 0.6, y0 = y - 292 * k;
    shawl(c, t, x, y0, k, { b, lit: 0.7 * lit, hot: lit, ghost });
    if (lit > 0 && b > 0) { const [kx, ky] = kink(x, y0, k); for (let i = 0; i < 8; i++) { const u = (t * 0.22 + i / 8) % 1, a = i * 2.4, px = kx + Math.cos(a) * (20 + u * 150) * k, py = ky - u * 230 * k, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 30 * k, LT, 0.55 * al); c.fillStyle = C(255, 242, 214, 0.95 * al); c.beginPath(); c.arc(px, py, 4 * k, 0, TAU); c.fill(); } }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
