/* Parabola di Venere in Ariete — «La ragazza e l'uccello rosso».
   Scene proprie: p1 il bosco di betulle all'alba, la ragazza che corre con il retino e prende ogni uccello; p2 la sera, le gabbie appese al ramo
   piene di uccelli che tacciono; p3 l'uccello rosso di luce che sfugge, l'inseguimento per giorni e notti, la presa e il silenzio;
   p4 la mano che si apre, l'uccello che resta sul ramo, lei che per la prima volta resta ferma; p5 la primavera, il canto, le gabbie aperte una a una;
   cta la radura dall'alto con l'uccello rosso sulla mano aperta. Motivo: la gabbia aperta con l'uccello di luce che resta posato sopra. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(1404), GY = 1250, LT = [255, 226, 170], CREAM2 = [238, 232, 226];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[8, 10, 30], [20, 26, 70], [44, 44, 96]], dawn: [[40, 48, 112], [168, 112, 146], [255, 192, 150]], day: [[72, 124, 184], [176, 196, 214], [255, 228, 186]], dusk: [[30, 26, 74], [112, 70, 116], [232, 138, 104]] };
  // le betulle: x, larghezza, piano (0 lontano, 2 vicino), seme. HOME = la radura delle gabbie (ferma); RUN = la striscia che scorre nella corsa
  const HOME = [[170, 62, 2], [968, 50, 2], [858, 28, 1], [60, 22, 1], [90, 16, 0], [330, 14, 0], [450, 18, 0], [560, 14, 0], [640, 16, 0], [800, 14, 0], [1030, 16, 0]].map(([x, w, l], i) => ({ x, w, l, sd: i + 1 }));
  const SP = 1500, RUN = []; { let x = 0; for (let i = 0; x < SP - 70; i++) { const l = i % 3 === 0 ? 2 : i % 3 === 1 ? 0 : 1; RUN.push({ x, w: l === 2 ? 46 + R() * 14 : l === 1 ? 24 + R() * 8 : 13 + R() * 6, l, sd: 20 + i }); x += 96 + R() * 84; } }
  const DET = {}; const det = (sd) => DET[sd] || (DET[sd] = (() => { const r = rng(sd * 77 + 5); return { marks: Array.from({ length: 13 }, () => ({ u: r(), p: 0.2 + r() * 0.6, q: 0.16 + r() * 0.3 })), twigs: Array.from({ length: 5 }, (_, i) => ({ y: 30 + r() * 350, side: i % 2 ? 1 : -1, len: 70 + r() * 90, drop: 80 + r() * 90, ph: r() * TAU })) }; })());
  const MOTES = Array.from({ length: 26 }, () => ({ x: R() * W, y: 300 + R() * 900, v: 8 + R() * 16, p: R() * TAU }));
  const TUFT = Array.from({ length: 30 }, () => ({ x: -100 + R() * (W + 200), h: 10 + R() * 18, p: R() * TAU, f: R() }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  const BQ = (u) => [lerp(lerp(150, 440, u), lerp(440, 760, u), u), lerp(lerp(704, 600, u), lerp(600, 640, u), u)];
  const bw = (x) => lerp(15, 5, clamp((x - 150) / 610)), byc = (x) => BQ(clamp((x - 150) / 610))[1];
  const CG = [338, 474, 610], CS = 1.08, PERCH = [712, byc(712) - bw(712) - 30], NETX = 610, SX = 800;
  // integrale di una velocità a trapezio (parte fra a0 e a1, si ferma fra b0 e b1): lo scorrere del bosco durante la corsa
  const trap = (s, a0, a1, b0, b1) => { const up = (q) => (q < a0 ? 0 : q < a1 ? (q - a0) * (q - a0) / (2 * (a1 - a0)) : (a1 - a0) / 2 + (q - a1)); let v = up(Math.min(s, b0)); if (s > b0) { const x = Math.min(s, b1) - b0; v += x - x * x / (2 * (b1 - b0)); } return v; };
  function birch(c, t, x, tr, P, leaf) {
    const w = tr.w, l = tr.l, col = P.trunk[l], x0 = x - w / 2, dt = det(tr.sd), sh = mix(col, [22, 22, 52], 0.5);
    const g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, K(col)); g.addColorStop(0.62, K(col)); g.addColorStop(1, K(sh)); c.fillStyle = g;
    c.beginPath(); c.moveTo(x0 - w * 0.14, GY + 6); c.lineTo(x0 + w * 0.12, -320); c.lineTo(x0 + w * 0.88, -320); c.lineTo(x0 + w * 1.14, GY + 6); c.closePath(); c.fill();
    c.fillStyle = K(mix([22, 20, 42], col, l === 0 ? 0.45 : 0.1), 0.85); for (const m of dt.marks) { c.beginPath(); c.ellipse(x0 + w * m.p, GY - 40 - m.u * (GY + 200), w * m.q, 1.6 + w * 0.05, 0, 0, TAU); c.fill(); }
    if (l === 0 || leaf <= 0) return;
    c.lineCap = 'round'; for (const tw of dt.twigs) { const s2 = Math.sin(t * 1.1 + tw.ph) * 9, ex = x + tw.side * tw.len + s2, ey = tw.y + tw.drop, mx = x + tw.side * tw.len * 0.7, my = tw.y - 10;
      c.strokeStyle = K(mix([40, 36, 62], col, 0.2), 0.85); c.lineWidth = l === 2 ? 3 : 2; c.beginPath(); c.moveTo(x, tw.y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.fillStyle = K(P.leaf, 0.9 * leaf); for (let i = 1; i <= 7; i++) { const u = i / 7, px = (1 - u) * (1 - u) * x + 2 * u * (1 - u) * mx + u * u * ex, py = (1 - u) * (1 - u) * tw.y + 2 * u * (1 - u) * my + u * u * ey; c.beginPath(); c.ellipse(px + (i % 2 ? 7 : -7), py + 6, l === 2 ? 7.5 : 5.5, l === 2 ? 4.6 : 3.4, tw.side * 0.7 + i, 0, TAU); c.fill(); } }
  }
  // il bosco: cielo (dawn alba, day mattino di primavera, dusk sera; senza niente è notte), betulle su tre piani, terreno
  function wood(c, t, o = {}) {
    const dawn = o.dawn || 0, day = o.day || 0, dusk = o.dusk || 0, dx = o.dx || 0, leaf = o.leaf === undefined ? 0.7 : o.leaf;
    const col = [0, 1, 2].map((i) => mix(mix(mix(SKY.night[i], SKY.dawn[i], dawn), SKY.day[i], day), SKY.dusk[i], dusk)), br = clamp(0.4 + 0.6 * Math.max(dawn, day, dusk * 0.78));
    sky(c, K(col[0]), K(col[1]), K(col[2])); const night = clamp(1 - dawn - day - dusk * 0.7); stars(c, t, night, -dx * 0.05);
    if (night > 0.25) moon(c, 800, 330, 70, 0.95 * clamp(night * 1.6 - 0.4));
    if (dawn + day > 0) glow(c, o.sunX || 830, GY - 60, 700, [255, 214, 170], 0.34 * clamp(dawn + day) * (1 - dusk));
    if (dusk > 0) glow(c, 150, GY - 30, 640, [255, 160, 110], 0.32 * dusk);
    const P = { trunk: [0, 1, 2].map((l) => mix(col[1], mix([70, 72, 110], CREAM2, br), [0.36, 0.66, 1][l])), leaf: mix([64, 86, 84], mix([196, 220, 128], [255, 226, 150], dusk * 0.5), br) };
    const far = mix(col[2], [24, 26, 60], 0.62); c.fillStyle = K(far); c.beginPath(); c.moveTo(-300, GY + 4); for (let x = -300; x <= W + 300; x += 30) c.lineTo(x, GY - 96 - Math.sin((x + dx * 0.2) * 0.011) * 34 - Math.sin((x + dx * 0.2) * 0.037 + 2) * 16); c.lineTo(W + 300, GY + 4); c.closePath(); c.fill();
    const list = o.home ? HOME : RUN, par = [0.35, 0.65, 1];
    for (let l = 0; l < 3; l++) for (const tr of list) { if (tr.l !== l) continue; const x = o.home ? tr.x : ((tr.x - dx * par[l]) % SP + SP) % SP - 210; if (x > -120 && x < W + 120) birch(c, t, x, tr, P, leaf); }
    const gc = mix([7, 8, 20], [20, 28, 30], br); c.fillStyle = K(gc); c.fillRect(-400, GY, W + 800, 1300); c.fillStyle = K([255, 206, 150], 0.1 + 0.16 * br); c.fillRect(-400, GY, W + 800, 3);
    c.lineCap = 'round'; for (const g of TUFT) { const x = o.home ? g.x : ((g.x - dx) % (W + 200) + W + 200) % (W + 200) - 100, sw = Math.sin(t * 1.4 + g.p) * 4; c.strokeStyle = K(mix([30, 44, 44], [96, 140, 92], br), 0.9); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 5, GY + 2); c.lineTo(x - 8 + sw, GY - g.h * 0.8); c.moveTo(x, GY + 2); c.lineTo(x + sw, GY - g.h); c.moveTo(x + 5, GY + 2); c.lineTo(x + 9 + sw, GY - g.h * 0.7); c.stroke();
      if (o.flow && g.f < 0.6 * o.flow) { c.fillStyle = K(g.f < 0.3 ? ACC : [255, 240, 214], 0.95); c.beginPath(); c.arc(x + sw, GY - g.h - 3, 5.5, 0, TAU); c.fill(); } }
    const ma = o.motes === undefined ? 0.7 * br : o.motes; for (const m of MOTES) { const y = ((m.y - t * m.v) % 900 + 900) % 900 + 300, x = ((m.x - dx * 0.5 + Math.sin(t * 0.5 + m.p) * 40) % W + W) % W, a = ma * (0.5 + 0.5 * Math.sin(t * 1.7 + m.p)); glow(c, x, y, 16, LT, 0.4 * a); c.fillStyle = K([255, 240, 210], 0.8 * a); c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }
  }
  function bough(c, t, leaf = 0.7, P = [196, 220, 128]) {
    c.fillStyle = K([26, 24, 48]); c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = BQ(i / 20), w = lerp(15, 5, i / 20); if (i) c.lineTo(x, y - w); else c.moveTo(x, y - w); } for (let i = 20; i >= 0; i--) { const [x, y] = BQ(i / 20), w = lerp(15, 5, i / 20); c.lineTo(x, y + w); } c.closePath(); c.fill();
    c.strokeStyle = K([255, 206, 160], 0.42); c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = BQ(i / 20), w = lerp(15, 5, i / 20); if (i) c.lineTo(x, y - w); else c.moveTo(x, y - w); } c.stroke();
    c.lineCap = 'round'; [[0.12, -1], [0.34, -1], [0.56, -1], [0.78, -1], [1, -1]].forEach(([u, sd], i) => { const [x, y] = BQ(u), sw = Math.sin(t * 1.2 + i * 1.7) * 6, ex = x + 50 + sw, ey = y + sd * (58 + i * 6); c.strokeStyle = K([26, 24, 48]); c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y + sd * 40, ex, ey); c.stroke(); c.fillStyle = K(P, 0.92 * leaf); for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(lerp(x + 16, ex, k / 3) + (k % 2 ? 8 : -6), lerp(y + sd * 30, ey, k / 3), 8, 5, 0.6 + k, 0, TAU); c.fill(); } });
  }
  // uccello: x,y = centro del corpo, guarda a destra. fly = ali che battono (ph la fase), lit = quanto è acceso, red = l'uccello rosso di luce
  function bird(c, t, x, y, s, o = {}) {
    const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0) return;
    const f = o.face || 1, lit = clamp(o.lit || 0), red = o.red, col = mix(red ? [156, 62, 58] : o.dull ? [86, 78, 122] : [16, 16, 38], red ? [255, 156, 124] : [255, 226, 156], lit);
    if (lit > 0) glow(c, x, y - 8 * s, (red ? 170 : 96) * s * (0.92 + 0.08 * Math.sin(t * 5 + x * 0.01)), red ? ACC : LT, (red ? 0.8 : 0.6) * lit * a);
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * f, s); c.rotate((o.tilt || 0) * D); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = K(col); c.strokeStyle = red ? K([255, 204, 170], 0.6 + 0.4 * lit) : K(mix([255, 204, 144], [176, 108, 60], lit), 0.55 + 0.4 * lit); c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-20, -8); c.lineTo(-66, o.fly ? -4 : 12); c.lineTo(-60, o.fly ? 12 : 26); c.lineTo(-16, 9); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 30, 19, -0.18, 0, TAU); c.fill(); c.stroke();
    c.save(); c.translate(22, -17); c.rotate((o.head || 0) * D); c.beginPath(); c.arc(0, 0, 13.5, 0, TAU); c.fill(); c.stroke();
    const op = (o.sing || 0) * 0.34; for (const k of [-1, 1]) { c.save(); c.translate(10, 0); c.rotate(k * op); c.beginPath(); c.moveTo(0, k * 5); c.lineTo(18, k * 0.5); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = K(lit > 0.3 || red ? [255, 246, 226] : [255, 214, 160], 0.9); c.beginPath(); c.arc(4, -3, 2.6, 0, TAU); c.fill(); c.restore();
    c.fillStyle = K(col);
    if (o.fly) { const wy = -Math.sin(o.ph || 0) * 50; c.beginPath(); c.moveTo(-16, -8); c.quadraticCurveTo(-18, wy * 0.6 - 6, -26, wy - 4); c.lineTo(16, -5); c.closePath(); c.fill(); c.stroke(); }
    else { c.beginPath(); c.ellipse(-6, 2, 21, 10.5, 0.26, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-3, 17); c.lineTo(-3, 30); c.moveTo(8, 16); c.lineTo(8, 30); c.stroke(); }
    c.restore();
  }
  // gabbia appesa: x,y = il punto dove pende dal ramo. open = lo sportello, bird = l'uccello dentro, build = le sbarre una a una, ghost = solo il contorno tratteggiato
  function cage(c, t, x, y, s, o = {}) {
    const op = o.open || 0, w = 52 * s, h = (o.h || 150) * s, yT = y + 44 * s, yB = yT + h, bd = o.build === undefined ? 1 : o.build;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.1 + x * 0.004) * 0.024 * (o.sway === undefined ? 1 : o.sway)); if (o.flip) c.scale(-1, 1); c.translate(-x, -y); c.lineCap = 'round'; c.lineJoin = 'round';
    const body = () => { c.beginPath(); c.moveTo(x - w, yB); c.lineTo(x - w, yT + w); c.arc(x, yT + w, w, Math.PI, 0); c.lineTo(x + w, yB); c.closePath(); };
    if (o.ghost) { c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * o.ghost); c.lineWidth = 3; body(); c.stroke(); c.setLineDash([]); c.restore(); return; }
    if (o.hang !== false) { c.strokeStyle = K([26, 24, 48]); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, yT - 13 * s); c.stroke(); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3; c.beginPath(); c.arc(x, yT - 7 * s, 7 * s, 0, TAU); c.stroke(); }
    body(); c.fillStyle = K(mix([10, 11, 28], [96, 52, 40], o.warm || 0), 0.5 + 0.2 * (o.warm || 0)); c.fill();
    const yP = yB - 40 * s; c.strokeStyle = K(GOLD, 0.6); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w * 0.8, yP); c.lineTo(x + w * 0.8, yP); c.stroke();
    if (o.bird) bird(c, t, x - 2 * s, yP - 30 * 0.7 * s, 0.7 * s, o.bird);
    const d0 = yB - h * 0.62, d1 = yB - 10 * s; c.strokeStyle = K(GOLD, 0.92); c.lineWidth = Math.max(2.2, 2.6 * s * 0.8);
    for (let k = -2; k <= 2; k++) { if (bd < (k + 3) / 6) continue; const dxk = k * w / 3, top = yT + w - Math.sqrt(w * w - dxk * dxk); c.beginPath(); c.moveTo(x + dxk, top); if (k === 1 && op > 0) { c.lineTo(x + dxk, d0); c.stroke(); c.strokeStyle = K(GOLD, 0.92 * (1 - op)); c.beginPath(); c.moveTo(x + dxk, d0); c.lineTo(x + dxk, yB); c.stroke(); c.strokeStyle = K(GOLD, 0.92); } else { c.lineTo(x + dxk, yB); c.stroke(); } }
    c.lineWidth = 3.2; body(); c.stroke(); c.beginPath(); c.moveTo(x - w, yT + w); c.lineTo(x + w, yT + w); c.stroke();
    if (op > 0) { const th = op * 112 * D, hx = x + w * 2 / 3, ex = hx - Math.cos(th) * w * 2 / 3, sk = Math.sin(th) * 7 * s; c.fillStyle = K([3, 4, 12], 0.5 * op); c.fillRect(x, d0, w * 2 / 3, d1 - d0); c.strokeStyle = K(LT, 0.95); c.lineWidth = 3.4; c.beginPath(); c.moveTo(hx, d0); c.lineTo(ex, d0 - sk); c.lineTo(ex, d1 - sk); c.lineTo(hx, d1); c.closePath(); c.stroke(); c.beginPath(); c.moveTo((hx + ex) / 2, d0 - sk / 2); c.lineTo((hx + ex) / 2, d1 - sk / 2); c.stroke(); }
    c.fillStyle = K(INK); c.fillRect(x - w - 6 * s, yB, 2 * w + 12 * s, 12 * s); c.fillStyle = K(GOLD, 0.9); c.fillRect(x - w - 6 * s, yB, 2 * w + 12 * s, 3);
    c.restore();
  }
  // la ragazza: tunica, capelli raccolti; hand() dà il punto della mano (stesse misure di fig)
  const girl = (c, t, x, y, s, o = {}) => fig(c, t, x, y, s, Object.assign({ kind: 'tunic', top: 'bun', trim: ACC }, o));
  const DROP = 53;
  function stump(c) { c.fillStyle = K([20, 19, 40]); c.beginPath(); c.moveTo(SX - 62, GY + 3); c.lineTo(SX - 54, GY - 50); c.lineTo(SX + 54, GY - 50); c.lineTo(SX + 62, GY + 3); c.closePath(); c.fill(); c.fillStyle = K([206, 196, 190]); c.beginPath(); c.ellipse(SX, GY - 50, 54, 11, 0, 0, TAU); c.fill(); c.strokeStyle = K([120, 108, 110], 0.8); c.lineWidth = 2; c.beginPath(); c.ellipse(SX, GY - 50, 30, 6, 0, 0, TAU); c.stroke(); }
  // seduta sul ceppo: il busto scende fino al ceppo (le gambe dritte restano nascoste) e le gambe si piegano in avanti
  function seated(c, t, x, y, s, o) {
    const sit = o.sit || 0, f = o.face || 1; if (sit <= 0.01) { stump(c); girl(c, t, x, y, s, Object.assign({}, o, { sit: 0 })); return; }
    stump(c); c.save(); c.beginPath(); c.rect(-400, -400, W + 800, lerp(GY + 30, GY - 47, sit) + 400); c.clip(); girl(c, t, x, y + DROP * sit, s, Object.assign({}, o, { sit: 0 })); c.restore();
    const hy = GY - 60, kx = x + f * 74 * s * sit; c.strokeStyle = K(INK); c.lineWidth = 27 * s; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + f * 4 * s, hy); c.lineTo(kx, hy + 3); c.lineTo(kx + f * 5 * s, y - 15 * s); c.stroke();
    c.strokeStyle = K([255, 190, 120], 0.3); c.lineWidth = 2; c.beginPath(); c.moveTo(x + f * 10 * s, hy - 13 * s); c.lineTo(kx, hy - 10 * s); c.stroke();
  }
  const hand = (x, y, s, f, arm, o = {}) => { const px = 24 + Math.cos(arm * D) * 116, py = -250 + Math.sin(arm * D) * 116 + DROP * (o.sit || 0) / s, a = (o.lean || 0) * D; return [x + f * s * (px * Math.cos(a) - py * Math.sin(a)), y - (o.bob || 0) * s + s * (px * Math.sin(a) + py * Math.cos(a))]; };
  const hoop = (hx, hy, ang, f, s) => [hx + f * Math.cos(ang * D) * 196 * s, hy + Math.sin(ang * D) * 196 * s];
  // il retino: asta dal pugno lungo ang, cerchio in cima e sacco di rete che pende (tx,ty = dove cade la punta del sacco)
  function net(c, hx, hy, ang, f, s, o = {}) {
    const ca = f * Math.cos(ang * D), sa = Math.sin(ang * D), r = 46 * s, ex = hx + ca * 150 * s, ey = hy + sa * 150 * s, [cx, cy] = hoop(hx, hy, ang, f, s), tx = cx + (o.tx || 0) * s, ty = cy + (o.ty === undefined ? 100 : o.ty) * s;
    c.lineCap = 'round'; c.strokeStyle = K(INK); c.lineWidth = 8 * s; c.beginPath(); c.moveTo(hx - ca * 26 * s, hy - sa * 26 * s); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = K([255, 200, 140], 0.45); c.lineWidth = 2; c.beginPath(); c.moveTo(hx - ca * 26 * s, hy - sa * 26 * s - 3); c.lineTo(ex, ey - 3); c.stroke();
    const mx = (cx + tx) / 2, my = (cy + ty) / 2 + 20 * s; c.beginPath(); c.moveTo(cx - r, cy); c.quadraticCurveTo(mx - r * 0.9, my, tx, ty); c.quadraticCurveTo(mx + r * 0.9, my, cx + r, cy); c.closePath(); c.fillStyle = K(LT, 0.13); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 2.4; c.stroke();
    c.lineWidth = 1.6; c.strokeStyle = K(GOLD, 0.6); for (const u of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(cx + u * r * 2 * 0.9, cy + 6 * s); c.quadraticCurveTo(mx + u * r, my, tx, ty); c.stroke(); } for (const v of [0.3, 0.58]) { c.beginPath(); c.moveTo(lerp(cx - r, tx, v) + 6 * s, lerp(cy, ty, v)); c.quadraticCurveTo(lerp(cx, tx, v), lerp(cy, ty, v) + 14 * s, lerp(cx + r, tx, v) - 6 * s, lerp(cy, ty, v)); c.stroke(); }
    c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 4.5 * s; c.beginPath(); c.ellipse(cx, cy, r, r * 0.34, 0, 0, TAU); c.stroke();
  }
  // il palmo: una coppa d'ombra, con le dita che da chiuse (open 0) si distendono (open 1)
  function palm(c, hx, hy, s, f, open, a = 1) { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.fillStyle = K(INK); c.strokeStyle = K([255, 196, 130], 0.5); c.lineWidth = 2; c.beginPath(); c.ellipse(hx + f * 8 * s, hy - 2 * s, 30 * s, 13 * s, 0, 0, Math.PI); c.closePath(); c.fill(); c.stroke(); const an = lerp(-158, -14, open) * D; c.strokeStyle = K(INK); c.lineWidth = 10 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + f * 34 * s, hy); c.quadraticCurveTo(hx + f * (34 + Math.cos(an) * 20 + 14) * s, hy + (Math.sin(an) * 30 - 4) * s, hx + f * (34 + Math.cos(an) * 44) * s, hy + Math.sin(an) * 44 * s); c.stroke(); c.restore(); }
  // il canto: nastri di luce con perle che li percorrono
  function song(c, t, x, y, a, o = {}) {
    if (a <= 0) return; const dx = o.dx === undefined ? 460 : o.dx, dy = o.dy === undefined ? -210 : o.dy, n = o.n || 3, col = o.col || ACC, wob = o.wob === undefined ? 34 : o.wob, sp = o.spread === undefined ? 70 : o.spread; c.lineCap = 'round';
    for (let j = 0; j < n; j++) {
      const Pt = (u) => [x + u * dx, y + u * (dy - j * sp) + Math.sin(u * 8 - t * 2.6 + j * 2.1) * wob * u];
      c.beginPath(); for (let i = 0; i <= 40; i++) { const [px, py] = Pt(i / 40); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      const g = c.createLinearGradient(x, y, x + dx, y + dy); g.addColorStop(0, K(LT, 0)); g.addColorStop(0.2, K(LT, 0.85 * a)); g.addColorStop(0.6, K(col, 0.7 * a)); g.addColorStop(1, K(col, 0)); c.strokeStyle = g; c.lineWidth = 5.5 - j * 1.2; c.stroke();
      for (let k = 0; k < 4; k++) { const u = (t * 0.2 + k / 4 + j * 0.13) % 1, [px, py] = Pt(u), al = a * Math.sin(u * Math.PI); glow(c, px, py, 30, col, 0.55 * al); c.fillStyle = K([255, 242, 220], 0.95 * al); c.beginPath(); c.arc(px, py, 3.6, 0, TAU); c.fill(); }
    }
  }
  const cages = (c, t, st = {}) => CG.forEach((x, i) => { const op = st.open ? st.open[i] : 0, out = st.out ? st.out[i] : 0; cage(c, t, x, byc(x) + bw(x), CS, { open: op, warm: op * 0.6, bird: out > 0.02 ? null : { dull: 1, head: lerp(24, 0, op), lit: op * 0.8, face: i === 1 ? -1 : 1 } }); });
  const flatNet = (c) => net(c, NETX, GY - 9, 0, -1, 0.9, { tx: -70, ty: 8 });
  // la radura in primavera (p5 e finale). st: stand la ragazza si alza, open/out le gabbie e gli uccelli liberati, land l'uccello rosso sulla mano, learn il canto di lei
  function spring(c, t, st) {
    const stand = st.stand, land = st.land || 0, gx = lerp(SX, 716, ease(prog(stand, 0.5, 1))), sG = 0.92, arm = lerp(lerp(58, -44, stand), -16, land), sit = 1 - stand;
    wood(c, t, { day: 1, home: 1, leaf: 1, flow: 1, sunX: 880 }); bough(c, t, 1); cages(c, t, st); flatNet(c);
    CG.forEach((x, i) => { const out = st.out[i]; if (out <= 0.02) return; const an = t * 0.9 + i * 2.1, ox = 520 + Math.cos(an) * (190 - i * 30), oy = 400 + Math.sin(an * 1.3) * 90 + i * 34, u = ease(out), px = lerp(x - 4, ox, u), py = lerp(byc(x) + 170, oy, u) - Math.sin(u * Math.PI) * 40; bird(c, t, px, py, lerp(0.7, 0.76, u), { fly: 1, ph: t * 14 + i, lit: 0.85, face: Math.sin(an) > 0 ? -1 : 1 }); });
    seated(c, t, gx, GY + 2, sG, { face: -1, arm, sit: clamp(sit * 2), head: -12, warm: 0.3, walk: stand > 0.5 && stand < 1 ? 1 : 0, phase: t * 7 });
    const [hx, hy] = hand(gx, GY + 2, sG, -1, arm, { sit: clamp(sit * 2) }); palm(c, hx, hy, sG, -1, 1, land);
    const u = ease(land), fl = land > 0.02 && land < 0.98, rx = lerp(PERCH[0], hx - 10, u), ry = lerp(PERCH[1], hy - 40, u) - Math.sin(u * Math.PI) * 110;
    bird(c, t, rx, ry, 1, { red: 1, lit: 1, face: -1, fly: fl ? 1 : 0, ph: t * 15, sing: fl ? 0 : 0.5 + 0.5 * Math.sin(t * 6), head: fl ? 0 : -8 });
    if (!fl) song(c, t, rx - 40, ry - 22, land > 0.5 ? 0.9 : 1, land > 0.5 ? { dx: -430, dy: -330, spread: 60 } : { dx: -540, dy: -250 });
    const hy2 = GY + 2 - sG * 300 + DROP * clamp(sit * 2); song(c, t, gx - 34, hy2, (st.learn || 0) * 0.62 * (1 - land), { dx: -210, dy: -150, n: 2, col: LT, wob: 22, spread: 50 });
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), c1 = Math.max(1.6, Math.min(3.4, l1 - 2.4)), c2 = l1 + 0.3, sw = (tc) => ease(prog(s, tc, tc + 0.26)) - ease(prog(s, tc + 0.6, tc + 1.25));
      const swing = Math.max(sw(c1), sw(c2)), arm = -58 + 68 * swing, gx = lerp(230, 400, prog(s, 0, d)), ph = s * 9.5, sG = 0.9, lean = 7;
      wood(c, t, { dawn: 1, day: prog(s, 0, d) * 0.25, dx: s * 200, leaf: 0.7 });
      const [hx, hy] = hand(gx, GY + 2, sG, 1, arm, { lean, bob: Math.abs(Math.sin(ph)) * 7 }), pa = arm - 6, [cx, cy] = hoop(hx, hy, pa, 1, sG);
      [[c1, 300, 930, 0], [c2, 350, 880, 1]].forEach(([tc, ox, oy, i]) => { const u = ease(prog(s, tc - 0.1, tc + 0.3)), al = i ? prog(s, c1 + 0.5, c1 + 1.1) : prog(s, 0.1, 0.6), fx = gx + ox + Math.sin(t * 1.9 + i * 2) * 26 + (i ? (1 - al) * 120 : 0), fy = oy + Math.sin(t * 3.1 + i) * 30; bird(c, t, lerp(fx, cx + (i ? 15 : -13) * sG, u), lerp(fy, cy + (i ? 40 : 50) * sG, u), lerp(0.78, 0.6, u), { fly: u < 0.9 ? 1 : 0, ph: t * 16 + i * 2, tilt: 24 * u, alpha: al, head: 20 * u }); });
      girl(c, t, gx, GY + 2, sG, { arm, walk: 1, phase: ph, lean, head: -4 });
      net(c, hx, hy, pa, 1, sG);
    },
    p2(c, t, s, d) {
      const z = 1 + 0.08 * ease(prog(s, 0, d)), sit = ease(prog(s, 0.7, 2.1)), low = ease(prog(s, 1.6, 3.4)), k = ease(prog(s, 0, d));
      c.translate(480, 950); c.scale(z, z); c.translate(-480, -950);
      wood(c, t, { dusk: 1 - 0.4 * k, home: 1, leaf: 0.7 }); bough(c, t, 0.7, [150, 160, 120]); cages(c, t); flatNet(c);
      seated(c, t, SX, GY + 2, 0.92, { face: -1, sit, head: 22 * low, arm: lerp(36, 64, low) });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), tc1 = Math.min(1.9, l1 - 2.4), tc2 = Math.min(3.3, l1 - 1.0), tc = l2 + 0.7, sG = 0.9;
      const spd = ease(prog(s, l1 - 0.5, l1 + 0.3)) * (1 - ease(prog(s, l2 + 0.1, l2 + 0.9))), dx = trap(s, l1 - 0.5, l1 + 0.3, l2 + 0.1, l2 + 0.9) * 560;
      const ph = prog(s, l1 - 0.2, l2 + 0.5) * TAU * 2, L = 0.5 + 0.5 * Math.cos(ph), dim = ease(prog(s, tc + 0.3, tc + 1.8));
      wood(c, t, { dawn: L * (1 - 0.4 * dim), dusk: Math.max(0, Math.sin(ph)) * 0.55, dx, leaf: 0.8 });
      const got = ease(prog(s, tc - 0.06, tc + 0.3)), sw = (q) => ease(prog(s, q, q + 0.26)) - ease(prog(s, q + 0.6, q + 1.25)), swing = Math.max(sw(tc1), sw(tc2), ease(prog(s, tc, tc + 0.26)));
      const arm = -58 + 68 * swing, gx = 300, run = spd > 0.03 ? 1 : 0, fz = s * 10.5, lean = 8 * spd;
      const [hx, hy] = hand(gx, GY + 2, sG, 1, arm, { lean, bob: run ? Math.abs(Math.sin(fz)) * 7 : 0 }), pa = arm - 6, [cx, cy] = hoop(hx, hy, pa, 1, sG);
      const posR = (q) => { const en = eout(prog(q, 0.1, 1.3)), d1 = ease(prog(q, tc1 + 0.04, tc1 + 0.4)) - ease(prog(q, tc1 + 0.8, tc2 - 0.1)), d2 = ease(prog(q, tc2 + 0.04, tc2 + 0.4)), ch = ease(prog(q, l1 - 0.3, l1 + 0.6)), tired = ease(prog(q, l2 + 0.1, tc));
        let x = lerp(930, 640, en) + 170 * d1 + 190 * d2, y = lerp(500, 950, en) - 310 * d1 - 340 * d2 + Math.sin(q * 6) * 8;
        x = lerp(x, 800 + Math.sin(q * 2.3) * 50, ch); y = lerp(y, 690 + Math.sin(q * 3.7) * 64, ch); return [lerp(x, 610, tired), lerp(y, 905, tired)]; };
      const [rx0, ry0] = posR(s), lit = 1 - 0.9 * ease(prog(s, tc + 0.3, tc + 1.7)), bx = lerp(rx0, cx, got), by = lerp(ry0, cy + 46 * sG, got);
      if (got < 0.5) for (let i = 9; i >= 1; i--) { const [px, py] = posR(s - i * 0.05); glow(c, px - spd * i * 16, py, 60 - i * 4, ACC, 0.34 * (1 - i / 10) * prog(s, 0.1, 0.6)); }
      bird(c, t, bx, by, lerp(0.95, 0.66, got), { red: 1, lit, fly: got < 0.9 ? 1 : 0, ph: t * 17, tilt: 22 * got, alpha: prog(s, 0.05, 0.5), head: 24 * (1 - lit), sing: got > 0 ? 0 : 0.5 + 0.5 * Math.sin(t * 7) });
      if (got <= 0) for (let i = 0; i < 2; i++) { const u = (s * 0.9 + i / 2) % 1; c.strokeStyle = K(LT, 0.8 * (1 - u) * prog(s, 0.6, 1.2)); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(bx + 44, by - 16, 14 + u * 40, -0.7, 0.7); c.stroke(); }
      girl(c, t, gx, GY + 2, sG, { arm, walk: run, phase: fz, lean, head: lerp(-10, 12, ease(prog(s, tc + 0.5, tc + 1.6))) });
      net(c, hx, hy, pa, 1, sG);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), z = 1.2, open = ease(prog(s, 0.5, 1.5)), hop = ease(prog(s, l1 + 0.1, l1 + 1.3)), sit = ease(prog(s, l2 + 0.3, l2 + 1.7)), lit = 0.1 + 0.8 * ease(prog(s, l1 + 1.2, d - 0.2));
      c.translate(520, 1250); c.scale(z, z); c.translate(-520, -1250);
      wood(c, t, { dawn: 0.8 + 0.2 * ease(prog(s, 0, d)), home: 1, leaf: 0.8 }); bough(c, t, 0.8); cages(c, t); flatNet(c);
      const gx = SX, sG = 0.92, arm = lerp(-12, 58, ease(prog(s, l1 + 1.0, l1 + 2.6)));
      seated(c, t, gx, GY + 2, sG, { face: -1, arm, sit, head: lerp(10, -16, hop) });
      const [hx, hy] = hand(gx, GY + 2, sG, -1, arm, { sit }), fl = hop > 0.01 && hop < 0.99;
      const rx = lerp(hx - 10, PERCH[0], hop), ry = lerp(hy - 38, PERCH[1], hop) - Math.sin(hop * Math.PI) * 60;
      bird(c, t, rx, ry, lerp(0.9, 1, hop), { red: 1, lit, face: hop > 0.5 ? 1 : -1, fly: fl ? 1 : 0, ph: t * 16, head: lerp(24, 0, ease(prog(s, 1.4, 2.2))) - 8 * ease(prog(s, l2, l2 + 1)) });
      palm(c, hx, hy, sG, -1, open, 1 - ease(prog(s, l1 + 1.0, l1 + 1.8)));
      const note = prog(s, d - 2.2, d - 0.4); if (note > 0 && hop >= 1) for (let i = 0; i < 2; i++) { const u = (s * 0.7 + i / 2) % 1; c.strokeStyle = K(LT, 0.85 * (1 - u) * note); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(rx + 44, ry - 18, 14 + u * 46, -0.7, 0.7); c.stroke(); }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) spring(c, t, { stand: ease(prog(s, l1 - 0.3, l1 + 0.5)), open: CG.map((_, i) => ease(prog(s, l1 + 0.5 + (2 - i) * 0.5, l1 + 1.0 + (2 - i) * 0.5))), out: CG.map((_, i) => prog(s, l1 + 0.8 + (2 - i) * 0.5, l1 + 2.0 + (2 - i) * 0.5)), learn: ease(prog(s, 1.4, 3.0)) });
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la radura in primavera vista da più lontano, le gabbie aperte, gli uccelli liberi, l'uccello rosso che si posa sulla mano aperta
  function finale(c, t, s) {
    const z = 1.14 - ease(prog(s, 0, 9)) * 0.22, up = ease(prog(s, 0.4, 3.2)) * 200;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    spring(c, t, { stand: 1, open: [1, 1, 1], out: [1, 1, 1], land: prog(s, 1.0, 2.6), learn: 1 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K([255, 236, 214], 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: la gabbia; b la costruisce sbarra dopo sbarra e apre lo sportello, poi l'uccello si posa sopra; lit lo accende e lo fa cantare; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = 1.13 * s / 0.6, sc2 = 2 * k, y0 = y - 288 * k + 5, yT = y0 + 44 * sc2;
    if (ghost > 0) cage(c, t, x, y0, sc2, { h: 95, ghost, sway: 0, hang: false });
    if (b <= 0) return;
    if (lit > 0) glow(c, x, yT + 60 * k, 420 * k, ACC, 0.34 * lit);
    c.save(); c.globalAlpha *= clamp(b * 2.2);
    cage(c, t, x, y0, sc2, { h: 95, build: clamp(b * 1.5), open: ease(prog(b, 0.5, 0.85)), warm: lit, sway: 0, hang: false, flip: 1 });
    c.restore();
    const ba = ease(prog(b, 0.72, 1)), bob = Math.sin(t * 2.2) * 3 * k * lit;
    bird(c, t, x - 4 * k, yT - 38 * k + bob - (1 - ba) * 70 * k, 1.32 * k, { red: 1, lit: 0.16 + 0.84 * lit, alpha: ba, fly: ba < 0.98 ? 1 : 0, ph: t * 15, sing: lit * (0.5 + 0.5 * Math.sin(t * 6)), head: -8 * lit });
    if (lit > 0) song(c, t, x + 52 * k, yT - 56 * k, lit, { dx: 330 * k, dy: 10 * k, n: 2, wob: 22 * k, spread: -46 * k });
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
