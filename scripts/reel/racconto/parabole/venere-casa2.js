/* Parabola di Venere in casa 2 — «La ragazza del miele».
   Scene proprie: p1 la collina delle arnie al tramonto, la bilancia e il canto; p2 la notte e il barattolo delle monete che non basta mai;
   p3 l'inverno, le arnie sotto la neve e i barattoli vuoti; p4 i viandanti venuti per il canto; p5 la primavera, i fiori nel barattolo delle monete;
   cta la collina dall'alto con le api di luce. Motivo: un'arnia di paglia che si accende e lascia uscire le api di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, snow, chart, fig, o2, off2 } = A;
  const R = rng(202), HONEY = [250, 196, 92], GX = 300, TOP = 1100;
  const hy = (x) => 1250 - 400 * Math.exp(-Math.pow((x - 900) / 420, 2));
  const HV = [[775, 0.58], [925, 0.68], [1050, 0.54]].map(([x, s]) => [x, hy(x) + 8, s]);
  const BEES = Array.from({ length: 30 }, () => ({ h: Math.floor(R() * 3), r: 40 + R() * 150, v: 0.6 + R() * 1.2, p: R() * TAU, e: 0.4 + R() * 0.5 }));
  const FL = Array.from({ length: 13 }, (_, i) => ({ x: 700 + i * 31 + R() * 16, h: 34 + R() * 46 }));
  const HF = Array.from({ length: 46 }, () => { const x = 380 + R() * 760; return { x, y: hy(x) + 14 + R() * Math.max(4, 1236 - hy(x)), p: R() * TAU }; });
  const UP = Array.from({ length: 22 }, () => ({ x: 80 + R() * 920, v: 30 + R() * 50, p: R() }));
  const SKY = { night: [[6, 8, 26], [16, 22, 62], [30, 34, 86]], dusk: [[26, 22, 66], [104, 62, 108], [232, 142, 104]], win: [[12, 16, 38], [34, 46, 84], [84, 98, 140]], day: [[58, 96, 160], [176, 168, 178], [255, 216, 164]] };
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const rr = (c, x, y, w, h, r) => { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  // il paesaggio: cielo (dusk tramonto, win inverno, day mattino di primavera), luna, collina, terreno
  function land(c, t, o = {}) {
    const dusk = o.dusk || 0, win = o.win || 0, day = o.day || 0;
    const col = [0, 1, 2].map((i) => mix(mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.win[i], win), SKY.day[i], day));
    sky(c, C(col[0][0], col[0][1], col[0][2]), C(col[1][0], col[1][1], col[1][2]), C(col[2][0], col[2][1], col[2][2])); stars(c, t, clamp(1 - dusk * 0.6 - day - win * 0.4), -(o.dx || 0));
    if (day < 0.9) moon(c, o.moonX || 860, o.moonY || 340, 74, 0.95 * (1 - day) * (1 - dusk * 0.5));
    if (day > 0) glow(c, 160, 1160, 720, [255, 220, 160], 0.4 * day);
    if (dusk > 0) glow(c, 130, 1230, 640, [255, 170, 110], 0.36 * dusk);
    const hc = mix(mix([11, 14, 40], [58, 68, 110], win * 0.85), [34, 58, 62], day);
    c.fillStyle = C(hc[0], hc[1], hc[2]); c.beginPath(); c.moveTo(-240, 1250); for (let x = -240; x <= W + 240; x += 24) c.lineTo(x, hy(x)); c.lineTo(W + 240, 1250); c.closePath(); c.fill();
    if (day > 0) for (const f of HF) { const a = day * (0.5 + 0.5 * Math.sin(t * 1.4 + f.p)); c.fillStyle = C(255, 226, 190, 0.75 * a); c.beginPath(); c.arc(f.x, f.y, 3.2, 0, TAU); c.fill(); }
    const gc = mix(mix([5, 6, 16], [9, 11, 26], win), [16, 24, 26], day); c.fillStyle = C(gc[0], gc[1], gc[2]); c.fillRect(-240, 1250, W + 480, 900);
    c.fillStyle = win > 0 ? C(226, 232, 248, 0.2 + 0.6 * win) : C(255, 200, 130, 0.14); c.fillRect(-240, 1250, W + 480, 3 + 7 * win);
  }
  // l'arnia di paglia: lit = sveglia (porta accesa), snow = cappuccio di neve
  function skep(c, t, x, y, s, o = {}) {
    const w = 86 * s, h = 150 * s, lit = o.lit || 0, sn = o.snow || 0;
    if (lit > 0) glow(c, x, y - h * 0.5, 200 * s, HONEY, 0.26 * lit * (0.8 + 0.2 * Math.sin(t * 2 + x)));
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(x - w * 1.2, y - 2, w * 2.4, 12 * s);
    c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w, y - h * 0.9, x - w * 0.6, y - h, x, y - h); c.bezierCurveTo(x + w * 0.6, y - h, x + w, y - h * 0.9, x + w, y); c.closePath(); c.fill();
    c.strokeStyle = C(HONEY[0], HONEY[1], HONEY[2], 0.28 + 0.5 * lit); c.lineWidth = Math.max(1.6, 3.2 * s);
    for (let i = 1; i < 5; i++) { const yy = y - h * i / 5, ww = w * Math.sqrt(1 - Math.pow(i / 5, 2.4)) * 0.97; c.beginPath(); c.moveTo(x - ww, yy); c.quadraticCurveTo(x, yy + 9 * s, x + ww, yy); c.stroke(); }
    c.fillStyle = C(3, 4, 12); c.beginPath(); c.arc(x, y - 3 * s, 16 * s, Math.PI, 0); c.fill();
    if (lit > 0) { c.fillStyle = C(255, 214, 140, 0.85 * lit); c.beginPath(); c.arc(x, y - 3 * s, 10 * s, Math.PI, 0); c.fill(); }
    if (sn > 0) { c.fillStyle = C(226, 232, 248, 0.94 * sn); c.beginPath(); c.moveTo(x - w * 0.8, y - h * 0.68); c.bezierCurveTo(x - w * 0.6, y - h * 1.1, x + w * 0.6, y - h * 1.1, x + w * 0.8, y - h * 0.68); c.quadraticCurveTo(x + w * 0.4, y - h * 0.58, x, y - h * 0.68); c.quadraticCurveTo(x - w * 0.4, y - h * 0.58, x - w * 0.8, y - h * 0.68); c.fill(); }
  }
  function hives(c, t, o) { for (const [x, y, s] of HV) skep(c, t, x, y, s, o); }
  function bees(c, t, a) { if (a <= 0) return; for (const b of BEES) { const h = HV[b.h], px = h[0] + Math.cos(t * b.v + b.p) * b.r * (0.6 + 0.4 * Math.sin(t * 0.3 + b.p)), py = h[1] - 90 * h[2] + Math.sin(t * b.v * 1.37 + b.p * 2) * b.r * b.e; glow(c, px, py, 16, HONEY, 0.55 * a); c.fillStyle = C(255, 236, 196, 0.95 * a); c.beginPath(); c.arc(px, py, 2.6, 0, TAU); c.fill(); } }
  function flower(c, x, y, r, i = 0) { if (r <= 0.6) return; const col = i % 2 ? [255, 226, 190] : ACC; c.fillStyle = C(col[0], col[1], col[2], 0.95); for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + i; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.48, 0, TAU); c.fill(); } c.fillStyle = C(255, 246, 220); c.beginPath(); c.arc(x, y, r * 0.34, 0, TAU); c.fill(); }
  function meadow(c, t, k) { if (k <= 0) return; FL.forEach((f, i) => { const h = f.h * k, x = f.x + Math.sin(t * 1.2 + i) * 4; c.strokeStyle = C(64, 116, 88, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(f.x, 1252); c.quadraticCurveTo(f.x, 1252 - h * 0.6, x, 1252 - h); c.stroke(); flower(c, x, 1252 - h, 13 * k, i); }); }
  function jar(c, x, y, s, fill, a = 1) {
    if (a <= 0) return; const w = 21 * s, h = 58 * s, fh = (h - 8 * s) * clamp(fill); c.save(); c.globalAlpha *= clamp(a);
    if (fill > 0.02) { glow(c, x, y - h * 0.5, 70 * s, HONEY, 0.32 * fill); c.fillStyle = C(HONEY[0], HONEY[1], HONEY[2], 0.94); rr(c, x - w + 3 * s, y - fh - 2 * s, 2 * w - 6 * s, fh, 6 * s); c.fill(); }
    c.strokeStyle = C(220, 226, 255, 0.6); c.lineWidth = 2.5; rr(c, x - w, y - h, 2 * w, h, 8 * s); c.stroke();
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(x - w - 2 * s, y - h - 9 * s, 2 * w + 4 * s, 10 * s); c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.8); c.lineWidth = 2; c.strokeRect(x - w - 2 * s, y - h - 9 * s, 2 * w + 4 * s, 10 * s);
    c.restore();
  }
  // la bilancia a due piatti sul banco: tilt in radianti, sul piatto destro un barattolo
  function balance(c, x, tilt, fill) {
    const y = TOP, py0 = y - 128, dx = Math.cos(tilt) * 74, dy = Math.sin(tilt) * 74;
    c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x, py0); c.moveTo(x - 28, y - 3); c.lineTo(x + 28, y - 3); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(x - dx, py0 - dy); c.lineTo(x + dx, py0 + dy); c.stroke();
    for (const k of [-1, 1]) { const px = x + k * dx, py = py0 + k * dy; c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.lineWidth = 1.6; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 24, py + 64); c.moveTo(px, py); c.lineTo(px + 24, py + 64); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(px - 28, py + 64); c.quadraticCurveTo(px, py + 78, px + 28, py + 64); c.stroke();
      if (k === 1) jar(c, px, py + 66, 0.78, fill); else { c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.95); c.beginPath(); c.arc(px - 8, py + 58, 9, 0, TAU); c.arc(px + 9, py + 60, 7, 0, TAU); c.fill(); } }
  }
  // il barattolo delle monete: lvl = quante monete, target = la riga del «abbastanza», flowers = i fiori che ne prendono il posto
  function bigjar(c, t, x, lvl, o = {}) {
    const y = TOP - 3, w = 44, h = 132, fl = o.flowers || 0, top = y - (h - 12) * clamp(lvl);
    if (lvl > 0 && fl < 1) { glow(c, x, y - h * 0.4, 130, GOLD, 0.2 * lvl * (1 - fl)); c.save(); rr(c, x - w + 4, y - h + 4, 2 * w - 8, h - 6, 10); c.clip(); c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9 * (1 - fl)); c.fillRect(x - w, top, 2 * w, y - top); c.strokeStyle = C(INK[0], INK[1], INK[2], 0.55 * (1 - fl)); c.lineWidth = 2; let n = 0; for (let yy = y - 8; yy > top - 4; yy -= 11, n++) for (let k = -1; k <= 1; k++) { c.beginPath(); c.ellipse(x + k * 27 + (n % 2) * 9, yy, 13, 5, 0, 0, TAU); c.stroke(); } c.restore(); }
    if (fl > 0) for (let i = 0; i < 5; i++) { const a = -0.56 + i * 0.28, len = (130 + (i % 2) * 44) * fl, bx = x + Math.sin(a) * len + Math.sin(t * 1.3 + i) * 5, by = y - h * 0.4 - Math.cos(a) * len; c.strokeStyle = C(70, 124, 92, 0.95); c.lineWidth = 3.4; c.beginPath(); c.moveTo(x + (i - 2) * 7, y - 12); c.quadraticCurveTo(x + (i - 2) * 9, y - h, bx, by); c.stroke(); flower(c, bx, by, 17 * fl, i); }
    c.strokeStyle = C(220, 226, 255, 0.55); c.lineWidth = 3; rr(c, x - w, y - h, 2 * w, h, 12); c.stroke();
    if (o.target !== undefined) { const ty = y - (h - 12) * o.target; c.setLineDash([9, 9]); c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.55 + 0.4 * Math.sin(t * 3)); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x - w - 26, ty); c.lineTo(x + w + 26, ty); c.stroke(); c.setLineDash([]); }
  }
  function table(c, k = 0) {
    const col = mix([7, 8, 22], [24, 26, 34], k); c.fillStyle = C(col[0], col[1], col[2]); c.fillRect(GX - 150, TOP, 540, 150);
    c.fillStyle = C(Math.round(ACC[0] * 0.5), Math.round(ACC[1] * 0.42), Math.round(ACC[2] * 0.4)); for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(GX - 150 + i * 60, TOP); c.lineTo(GX - 90 + i * 60, TOP); c.lineTo(GX - 120 + i * 60, TOP + 34); c.closePath(); c.fill(); }
    c.fillStyle = C(255, 200, 130, 0.34); c.fillRect(GX - 158, TOP - 4, 556, 5);
  }
  // il canto: tre nastri di luce che salgono dalla ragazza, con perle che li percorrono
  function song(c, t, a, big = 1) {
    if (a <= 0) return; const x = GX + 34, y = 918; c.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const P = (u) => [x + u * 500 * big, y - u * (220 + j * 80) * big + Math.sin(u * 8 - t * 2.6 + j * 2.1) * 36 * u * big];
      c.beginPath(); for (let i = 0; i <= 40; i++) { const [px, py] = P(i / 40); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      const g = c.createLinearGradient(x, y, x + 500 * big, y - 320 * big); g.addColorStop(0, C(255, 226, 170, 0)); g.addColorStop(0.22, C(255, 226, 170, 0.8 * a)); g.addColorStop(1, C(ACC[0], ACC[1], ACC[2], 0)); c.strokeStyle = g; c.lineWidth = 5.5 - j * 1.2; c.stroke();
      for (let k = 0; k < 4; k++) { const u = (t * 0.2 + k / 4 + j * 0.13) % 1, [px, py] = P(u), al = a * Math.sin(u * Math.PI); glow(c, px, py, 30, HONEY, 0.5 * al); c.fillStyle = C(255, 242, 212, 0.95 * al); c.beginPath(); c.arc(px, py, 3.6, 0, TAU); c.fill(); }
    }
  }
  const girl = (c, t, o = {}) => fig(c, t, GX, 1252, 1.0, { kind: 'gown', top: 'hat', face: o.face || 1, arm: o.arm === undefined ? 14 : o.arm, head: o.head || 0, trim: ACC, warm: o.warm || 0 });
  // i viandanti dell'inverno: la vecchia con il bastone e un bambino; k = quanto sono arrivati, step = il passo avanti della vecchia
  function travelers(c, t, s, k, step = 0, joy = 0) {
    [['robe', 'hood', 0.94, 770, 0], ['tunic', 'cap', 0.62, 915, 1.2]].forEach(([kind, top, sz, x, dl], i) => {
      const a = eout(clamp(k * 1.5 - dl * 0.2)); if (a <= 0) return;
      fig(c, t, lerp(1260 + i * 70, x - (i === 0 ? step * 26 : 0), a), 1252, sz, { kind, top, face: -1, walk: a < 1 ? 1 : (i === 0 && step > 0 && step < 1 ? 1 : 0), phase: s * (5 + i), arm: i === 0 ? lerp(58, -8, step * (1 - joy * 0.4)) : lerp(46, -30, joy), hold: i === 0 ? 'staff' : undefined, lean: i === 0 ? -5 : 0, head: -joy * 10, seed: i + 3 });
    });
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), come = eout(prog(s, 0.6, 3.0)), go = ease(prog(s, l1 - 2.0, l1 + 0.4)), tx = lerp(lerp(1270, 800, come), 1320, go), f = go > 0 ? 1 : -1;
      const weigh = prog(s, l1, l1 + 3.2), t0 = lerp(l1, d, 0.55), sing = ease(prog(s, t0, t0 + 1.2)), taken = ease(prog(s, 2.9, 3.7));
      land(c, t, { dusk: 1 - ease(prog(s, 0, d)) * 0.45, dx: s * 5 }); hives(c, t, { lit: 0.7 }); bees(c, t, 0.9);
      girl(c, t, { arm: lerp(26, 8, ease(weigh)) + Math.sin(s * 1.6) * 5, head: -sing * 8, warm: sing * 0.4 });
      table(c); bigjar(c, t, 205, 0.3 + 0.04 * prog(s, 3.4, 4.3));
      balance(c, 470, weigh > 0 ? 0.22 * Math.cos(weigh * 13) * (1 - ease(weigh)) : 0.16 + Math.sin(s * 1.1) * 0.02, 1);
      jar(c, 572, TOP - 3, 1, 1); jar(c, 620, TOP - 3, 1, 1);
      fig(c, t, tx, 1252, 0.98, { kind: 'robe', top: 'cap', face: f, arm: 30, walk: come < 1 || go > 0 ? 1 : 0, phase: s * 6 });
      jar(c, lerp(668, tx + f * 122, taken), lerp(TOP - 3, 1094, taken), 1, 1);
      const cu = prog(s, 3.4, 4.3); if (cu > 0 && cu < 1) { const px = lerp(680, 205, cu), py = lerp(1064, 968, cu) - Math.sin(cu * Math.PI) * 150; glow(c, px, py, 40, GOLD, 0.6); c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2]); c.beginPath(); c.ellipse(px, py, 12, 4 + 8 * Math.abs(Math.cos(cu * 12)), 0, 0, TAU); c.fill(); }
      song(c, t, sing);
    },
    p2(c, t, s, d) {
      const z = 1.32 + ease(prog(s, 0, d)) * 0.26, lvl = 0.3 + 0.3 * ease(prog(s, 0.4, d)), low = ease(prog(s, d * 0.55, d * 0.55 + 1.6));
      c.translate(300, 1010); c.scale(z, z); c.translate(-300, -1010);
      land(c, t, { moonX: 560, moonY: 560 }); hives(c, t, {});
      girl(c, t, { face: -1, arm: lerp(-20 + Math.sin(s * 3.2) * 7, 34, low), head: low * 14 });
      table(c); jar(c, 572, TOP - 3, 1, 1); jar(c, 620, TOP - 3, 1, 1); balance(c, 470, 0.16, 0);
      bigjar(c, t, 205, lvl, { target: lvl + 0.24 + 0.5 * ease(prog(s, 0.4, d)) });
      for (let i = 0; i < 9; i++) { const a0 = 0.6 + i * (d * 0.55 - 0.6) / 9, u = prog(s, a0, a0 + 0.5); if (u > 0 && u < 1) { const px = lerp(170, 205, u), py = lerp(960, TOP - 3 - 120 * lvl, u * u); glow(c, px, py, 34, GOLD, 0.5); c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2]); c.beginPath(); c.ellipse(px, py, 12, 3 + 9 * Math.abs(Math.cos(u * 10 + i)), 0, 0, TAU); c.fill(); } }
      c.fillStyle = C(4, 5, 14, 0.3 * low); c.fillRect(-300, 0, W + 600, 2200);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), win = ease(prog(s, 0, 2.6)), sad = ease(prog(s, l1 - 0.4, l1 + 1.0));
      land(c, t, { win }); hives(c, t, { snow: win });
      girl(c, t, { arm: lerp(20, 62, sad), head: sad * 14 });
      table(c); bigjar(c, t, 205, 0.6); balance(c, 470, -0.2 + Math.sin(s * 0.9) * 0.01, 0);
      jar(c, 572, TOP - 3, 1, 1 - win); jar(c, 620, TOP - 3, 1, 1 - win); jar(c, 668, TOP - 3, 1, 1 - win);
      travelers(c, t, s, prog(s, l2 - 0.3, l2 + 3.2));
      snow(c, t, 0.25 + 0.75 * win, 26, 0.8 * win);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), no = ease(prog(s, 0.4, 1.6)) * (1 - ease(prog(s, l1 - 0.4, l1 + 0.6))), step = ease(prog(s, l1, l1 + 1.6)), sing = ease(prog(s, l2 + 0.2, l2 + 1.3));
      c.translate(620, 1090); c.scale(1.04, 1.04); c.translate(-620, -1090);
      land(c, t, { win: 1 }); hives(c, t, { snow: 1, lit: 0.45 * sing });
      if (sing > 0) glow(c, GX + 30, 930, 420, HONEY, 0.3 * sing);
      girl(c, t, { arm: lerp(lerp(62, 6, no), -20, sing), head: lerp(14, 0, no) + (no > 0.5 ? Math.sin(s * 5) * 5 : 0) - sing * 10, warm: sing * 0.7 });
      table(c); bigjar(c, t, 205, 0.6); balance(c, 470, -0.2, 0); jar(c, 572, TOP - 3, 1, 0); jar(c, 620, TOP - 3, 1, 0); jar(c, 668, TOP - 3, 1, 0);
      travelers(c, t, s, 1, step, sing);
      snow(c, t, 1, 22 - sing * 14, 0.8); song(c, t, sing, 1.12);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), day = ease(prog(s, 0, 2.8)), fl = ease(prog(s, l1 + 0.3, l1 + 2.4)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        land(c, t, { win: 1 - day, day }); hives(c, t, { snow: 1 - day, lit: day }); bees(c, t, day); meadow(c, t, ease(prog(s, 1.2, 4.2)));
        girl(c, t, { arm: 4 + Math.sin(s * 1.8) * 10, head: -8, warm: 0.5 * day });
        table(c, day); bigjar(c, t, 205, 0.6, { flowers: fl }); balance(c, 470, Math.sin(s * 1.5) * 0.06, day);
        jar(c, 572, TOP - 3, 1, day); jar(c, 620, TOP - 3, 1, day); jar(c, 668, TOP - 3, 1, day);
        if (1 - day > 0.02) snow(c, t, 1 - day, 20, 0.7 * (1 - day));
        song(c, t, ease(prog(s, 2.2, 3.6)));
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la collina in primavera vista da più lontano, la ragazza che canta, le api di luce che salgono nel cielo
  function finale(c, t, s) {
    const z = 1.2 - ease(prog(s, 0, 9)) * 0.28, up = ease(prog(s, 0.4, 3.2)) * 210;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    land(c, t, { day: 1 }); hives(c, t, { lit: 1 }); bees(c, t, 1); meadow(c, t, 1);
    girl(c, t, { arm: -24 + Math.sin(t * 2) * 14, head: -10, warm: 0.6 });
    table(c, 1); bigjar(c, t, 205, 0.6, { flowers: 1 }); balance(c, 470, Math.sin(t * 1.5) * 0.06, 1); jar(c, 572, TOP - 3, 1, 1); jar(c, 620, TOP - 3, 1, 1); jar(c, 668, TOP - 3, 1, 1);
    song(c, t, 1, 1.1);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, HONEY, 0.5 * al); c.fillStyle = C(255, 240, 206, 0.9 * al); c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); }
  }
  // motivo: un'arnia di paglia; b la costruisce anello dopo anello, lit la accende e ne fa uscire le api di luce; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const w = 190 * s, h = 380 * s, yb = y - 60 * s;
    const dome = () => { c.beginPath(); c.moveTo(x - w, yb); c.bezierCurveTo(x - w, yb - h * 0.9, x - w * 0.6, yb - h, x, yb - h); c.bezierCurveTo(x + w * 0.6, yb - h, x + w, yb - h * 0.9, x + w, yb); c.closePath(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3; dome(); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) glow(c, x, yb - h * 0.5, h * 1.5, [255, 214, 150], 0.5 * lit);
    c.save(); c.globalAlpha *= clamp(b * 1.5);
    c.fillStyle = C(Math.round(lerp(12, 74, lit)), Math.round(lerp(13, 48, lit)), Math.round(lerp(34, 30, lit))); dome(); c.fill(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.lineWidth = 3.5; dome(); c.stroke();
    c.strokeStyle = C(HONEY[0], HONEY[1], HONEY[2], 0.45 + 0.5 * lit); c.lineWidth = 3;
    for (let i = 1; i < 7; i++) { if (b < i / 8) break; const yy = yb - h * i / 7, ww = w * Math.sqrt(1 - Math.pow(i / 7, 2.4)) * 0.97; c.beginPath(); c.moveTo(x - ww, yy); c.quadraticCurveTo(x, yy + 12 * s, x + ww, yy); c.stroke(); }
    c.fillStyle = C(3, 4, 12); c.beginPath(); c.arc(x, yb - 4 * s, 40 * s, Math.PI, 0); c.fill();
    if (lit > 0) { c.fillStyle = C(255, 220, 150, 0.9 * lit); c.beginPath(); c.arc(x, yb - 4 * s, 28 * s, Math.PI, 0); c.fill(); }
    c.restore();
    if (lit > 0) for (let i = 0; i < 14; i++) { const u = (t * 0.16 + i / 14) % 1, a = i * 2.4 + t * 0.9, px = x + Math.cos(a) * (50 + u * 260) * s, py = yb - h * 0.1 - u * h * 1.2, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 34 * s, HONEY, 0.6 * al); c.fillStyle = C(255, 240, 206, 0.95 * al); c.beginPath(); c.arc(px, py, 5 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
