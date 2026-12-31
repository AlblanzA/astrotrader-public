/* Parabola di Venere in casa 6 — «La fornaia».
   Scene proprie: p1 il forno del paese prima dell'alba, sotto la stella del mattino, e il pane lasciato a ogni porta; p2 la porta aperta e la tavola a cui lei non si siede mai;
   p3 la notte della febbre, il forno freddo e il paese che si sveglia senza pane; p4 i vicini: uno accende il forno, una spazza la farina, una porta la scodella e le siede accanto;
   p5 il mattino, il pane ancora, e poi la tavola con gli altri; cta il forno da lontano con le faville che salgono. Motivo: una pagnotta tonda con i tagli che si accende dall'interno. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, ACC, sc, lin, sky, glow, stars, embers, smoke, archWin, house, chart, fig, o2, off2 } = A;
  const R = rng(606), FIRE = [255, 168, 84], CRUST = [228, 170, 98], FLOUR = [242, 236, 224];
  const GY = 1252, OX = 262, TOP = 1108, STX = [1250, 1570, 1890], CAM = 1030;
  const FAR = [[640, 0.6], [752, 0.8], [872, 0.7], [972, 0.56]];
  const UP = Array.from({ length: 22 }, () => ({ x: 80 + R() * 920, v: 28 + R() * 48, p: R() }));
  const MOTE = Array.from({ length: 12 }, () => ({ x: R(), v: 0.5 + R(), p: R() * TAU }));
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const col = (a, al = 1) => C(a[0], a[1], a[2], al);
  const hy = (x) => GY - 150 * Math.exp(-Math.pow((x - 800) / 340, 2));
  const hand = (x, y, s, f, arm, sit = 0) => [x + f * s * (24 + Math.cos(arm * D) * 116), y + s * (-250 * lerp(1, 0.6, sit) + Math.sin(arm * D) * 116)];
  // il cielo prima dell'alba (dawn 0 = ancora notte, 1 = mattino; cold = la notte della febbre) con la stella del mattino
  function skyD(c, t, o = {}) {
    const dawn = o.dawn || 0, cold = o.cold || 0;
    sky(c, col(mix(mix([8, 10, 34], [7, 11, 30], cold), [70, 112, 176], dawn)), col(mix(mix([26, 28, 80], [18, 28, 64], cold), [190, 178, 186], dawn)), col(mix(mix([112, 70, 112], [46, 58, 102], cold), [255, 214, 170], dawn)));
    stars(c, t, clamp(1 - dawn * 1.3), -(o.dx || 0));
    glow(c, 930, 1250, 720, [255, 176, 136], (0.2 + 0.3 * dawn) * (1 - cold * 0.6));
    const sa = lerp(1, 0.32, dawn), tw = 0.8 + 0.2 * Math.sin(t * 3.1), sx = 800, sy = 520;
    glow(c, sx, sy, 170, [255, 240, 214], 0.5 * sa * tw); c.strokeStyle = C(255, 246, 226, 0.9 * sa); c.lineWidth = 3; c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + (k % 2 ? 0 : 0), L = (k % 2 ? 30 : 50) * tw; c.beginPath(); c.moveTo(sx - Math.cos(a) * L, sy - Math.sin(a) * L); c.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L); c.stroke(); }
    c.fillStyle = C(255, 250, 236, sa); c.beginPath(); c.arc(sx, sy, 8, 0, TAU); c.fill();
  }
  // la collina con le case lontane del paese (lit: quanto è sveglia ogni casa) e il terreno
  function land(c, t, o = {}) {
    const dawn = o.dawn || 0, hc = mix([11, 14, 40], [40, 58, 72], dawn);
    c.fillStyle = col(hc); c.beginPath(); c.moveTo(-400, GY); for (let x = -400; x <= W + 400; x += 24) c.lineTo(x, hy(x)); c.lineTo(W + 400, GY); c.closePath(); c.fill();
    FAR.forEach(([x, s], i) => house(c, t, x, hy(x) + 8, s, typeof o.lit === 'function' ? o.lit(i) : (o.lit || 0), col(mix([15, 18, 48], [30, 40, 60], dawn)), { door: 1 }));
    c.fillStyle = col(mix([5, 6, 16], [18, 22, 28], dawn)); c.fillRect(-400, GY, 3400, 900);
    c.fillStyle = C(255, 200, 150, 0.14 + 0.1 * dawn); c.fillRect(-400, GY, 3400, 3);
  }
  // il forno a cupola con la bocca ad arco e il camino; fire 0..1
  function oven(c, t, fire) {
    const x = OX, yb = GY - 70, fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
    if (fire > 0) glow(c, x, yb - 60, 470, FIRE, 0.36 * fire * fl);
    c.fillStyle = col(mix([13, 14, 36], [46, 27, 30], fire * 0.7)); c.fillRect(x + 62, GY - 452, 56, 220); c.fillRect(x + 52, GY - 462, 76, 14);
    c.beginPath(); c.moveTo(x - 180, yb); c.bezierCurveTo(x - 180, yb - 250, x - 90, yb - 290, x, yb - 290); c.bezierCurveTo(x + 90, yb - 290, x + 180, yb - 250, x + 180, yb); c.closePath(); c.fill();
    c.strokeStyle = C(255, 190, 120, 0.2 + 0.4 * fire); c.lineWidth = 3; c.stroke();
    c.fillStyle = col(mix([9, 10, 26], [30, 20, 26], fire * 0.6)); c.fillRect(x - 196, yb, 392, 70);
    c.strokeStyle = C(255, 190, 120, 0.25 + 0.3 * fire); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 196, yb); c.lineTo(x + 196, yb); c.stroke();
    c.strokeStyle = col(ACC, 0.34 + 0.4 * fire); c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(x + Math.cos(a) * 74, yb - 70 + Math.sin(a) * 74); c.lineTo(x + Math.cos(a) * 98, yb - 70 + Math.sin(a) * 98); c.stroke(); }
    archWin(c, x, yb - 4, 128, 132); c.fillStyle = C(3, 4, 12); c.fill();
    if (fire > 0) {
      c.save(); archWin(c, x, yb - 4, 128, 132); c.clip();
      const g = c.createRadialGradient(x, yb - 10, 6, x, yb - 30, 130); g.addColorStop(0, C(255, 214, 130, 0.95 * fire)); g.addColorStop(1, C(190, 60, 20, 0.5 * fire)); c.fillStyle = g; c.fillRect(x - 70, yb - 140, 140, 140);
      for (let k = 0; k < 4; k++) { const fx = x - 39 + k * 26, hF = (62 + 22 * Math.sin(t * 7 + k * 1.7)) * fire, tip = fx + 7 * Math.sin(t * 5 + k); c.fillStyle = C(255, 226 - k * 12, 150, 0.85 * fire); c.beginPath(); c.moveTo(fx - 16, yb - 4); c.quadraticCurveTo(fx - 18, yb - 4 - hF * 0.5, tip, yb - 4 - hF); c.quadraticCurveTo(fx + 18, yb - 4 - hF * 0.5, fx + 16, yb - 4); c.closePath(); c.fill(); }
      c.restore(); embers(c, t, x + 90, GY - 462, 70, 300, 0.8 * fire); smoke(c, t, x + 90, GY - 466, 0.9 * fire, 1.3);
    }
  }
  function table(c, x0, x1, k = 0) {
    c.fillStyle = col(mix([8, 9, 24], [26, 26, 34], k)); c.fillRect(x0 - 16, TOP, x1 - x0 + 32, 18); c.fillRect(x0 + 6, TOP + 18, 16, GY - TOP - 18); c.fillRect(x1 - 22, TOP + 18, 16, GY - TOP - 18);
    c.fillStyle = C(255, 200, 130, 0.36); c.fillRect(x0 - 16, TOP - 3, x1 - x0 + 32, 4);
  }
  // la pagnotta con i tre tagli: warm = quanto è calda
  function loaf(c, x, y, r, warm, a = 1) {
    if (a <= 0 || r <= 0.5) return; c.save(); c.globalAlpha *= clamp(a);
    if (warm > 0) glow(c, x, y - r * 0.3, r * 2.8, FIRE, 0.42 * warm);
    c.fillStyle = col(mix([40, 34, 48], CRUST, 0.3 + 0.7 * warm)); c.beginPath(); c.ellipse(x, y, r, r * 0.68, 0, Math.PI, 0); c.closePath(); c.fill();
    c.strokeStyle = C(255, 238, 204, 0.5 + 0.45 * warm); c.lineWidth = Math.max(1.6, r * 0.09); c.lineCap = 'round';
    for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.42 - r * 0.12, y - r * 0.2); c.lineTo(x + k * r * 0.42 + r * 0.12, y - r * 0.5); c.stroke(); }
    c.restore();
  }
  // la scodella di minestra con il vapore a sbuffi
  function bowl(c, t, x, y, s, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a);
    glow(c, x, y - 20 * s, 80 * s, [255, 214, 160], 0.3);
    for (let j = 0; j < 3; j++) { const u = (t * 0.35 + j / 3) % 1; c.fillStyle = C(255, 240, 220, 0.34 * (1 - u)); c.beginPath(); c.arc(x + Math.sin(u * 6 + j * 2) * 9 * s, y - 34 * s - u * 64 * s, (5 + u * 9) * s, 0, TAU); c.fill(); }
    c.fillStyle = col(FLOUR, 0.96); c.beginPath(); c.arc(x, y - 24 * s, 26 * s, 0, Math.PI); c.closePath(); c.fill(); c.fillRect(x - 10 * s, y - 3 * s, 20 * s, 4 * s);
    c.strokeStyle = col(ACC, 0.95); c.lineWidth = Math.max(2, 3 * s); c.beginPath(); c.moveTo(x - 26 * s, y - 24 * s); c.lineTo(x + 26 * s, y - 24 * s); c.stroke();
    c.restore();
  }
  function broom(c, hx, hy, bx) {
    for (const [w, st] of [[9, col(INK)], [2.4, C(255, 196, 130, 0.55)]]) { c.strokeStyle = st; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + (hx - bx) * 0.45, hy - 96); c.lineTo(bx, GY - 30); c.stroke(); }
    c.fillStyle = col(mix(INK, CRUST, 0.45)); c.beginPath(); c.moveTo(bx - 8, GY - 34); c.lineTo(bx + 8, GY - 34); c.lineTo(bx + 26, GY); c.lineTo(bx - 26, GY); c.closePath(); c.fill();
  }
  function dust(c, t, x, a) { if (a <= 0) return; for (const m of MOTE) { const u = (t * 0.4 * m.v + m.p) % 1; c.fillStyle = col(FLOUR, 0.6 * a * Math.sin(u * Math.PI)); c.beginPath(); c.arc(x - 70 + m.x * 140 + Math.sin(t * 1.3 + m.p) * 10, GY - 4 - u * 70, 3, 0, TAU); c.fill(); } }
  // una casa della strada: finestra (lit), porta ad arco (open), pane sulla soglia (loaf), gente a tavola dietro il vetro (inside)
  function bigHouse(c, t, x, o = {}) {
    const lit = o.lit || 0, open = o.open || 0, fl = 0.88 + 0.12 * Math.sin(t * 6 + x), wx = x - 70, wy = GY - 236;
    c.fillStyle = C(13, 15, 40); c.fillRect(x - 140, GY - 300, 280, 300); c.beginPath(); c.moveTo(x - 168, GY - 300); c.lineTo(x, GY - 436); c.lineTo(x + 168, GY - 300); c.closePath(); c.fill();
    c.strokeStyle = C(236, 240, 255, 0.2); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 168, GY - 300); c.lineTo(x, GY - 436); c.lineTo(x + 168, GY - 300); c.stroke();
    c.fillStyle = C(40, 54, 100, 0.6); c.fillRect(wx - 48, wy, 96, 104);
    if (lit > 0) { c.fillStyle = C(255, 190, 110, lit * fl); c.fillRect(wx - 48, wy, 96, 104); glow(c, wx, wy + 52, 190 * lit, AMBER, 0.45 * lit * fl); }
    if (o.inside && lit > 0) { c.fillStyle = C(INK[0], INK[1], INK[2], 0.9 * lit); for (const [dx, r, p] of [[-22, 15, 0], [20, 13, 2]]) { const b = Math.sin(t * 1.8 + p) * 2; c.beginPath(); c.arc(wx + dx, wy + 58 + b, r, 0, TAU); c.fill(); c.fillRect(wx + dx - r - 3, wy + 72 + b, 2 * r + 6, 20); } c.fillRect(wx - 48, wy + 88, 96, 16); }
    c.strokeStyle = C(13, 15, 40); c.lineWidth = 6; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + 104); c.stroke(); c.strokeStyle = C(255, 190, 120, 0.3); c.lineWidth = 3; c.strokeRect(wx - 48, wy, 96, 104);
    archWin(c, x + 66, GY, 92, 184); c.fillStyle = C(3, 4, 12, 0.95); c.fill();
    if (open > 0) { c.save(); archWin(c, x + 66, GY, 92, 184); c.clip(); c.fillStyle = C(255, 196, 120, 0.9 * open); c.fillRect(x + 20, GY - 190, 92 * open, 190); c.restore(); glow(c, x + 66, GY - 90, 280 * open, AMBER, 0.36 * open); }
    c.strokeStyle = C(255, 190, 120, 0.28); c.lineWidth = 3; archWin(c, x + 66, GY, 92, 184); c.stroke();
    if (o.loaf > 0) loaf(c, x - 14, GY - 2, 30 * eout(o.loaf), 1, o.loaf);
  }
  const baker = (c, t, x, o = {}) => fig(c, t, x, o.y || GY, 0.98, { kind: 'gown', top: 'scarf', face: o.face || 1, arm: o.arm === undefined ? 20 : o.arm, head: o.head || 0, sit: o.sit || 0, lean: o.lean || 0, trim: ACC, warm: o.warm || 0, walk: o.walk || 0, phase: o.phase || 0 });
  // i tre vicini seduti o in piedi dietro la tavola lunga del finale
  function feast(c, t, k, sitB) {
    const a = eout(clamp(k));
    baker(c, t, 640, { y: GY - 60 * sitB, sit: sitB, arm: lerp(40 + Math.sin(t * 5) * 12, 24, sitB), warm: 0.5 });
    if (a > 0) {
      fig(c, t, lerp(1240, 790, a), GY - 60 * ease(prog(k, 1, 1.5)), 0.88, { kind: 'robe', top: 'hood', face: -1, sit: ease(prog(k, 1, 1.5)), arm: 30, walk: a < 1 ? 1 : 0, phase: t * 5, seed: 3, warm: 0.3 });
      fig(c, t, lerp(1420, 930, a), GY - 60 * ease(prog(k, 1.1, 1.6)), 0.96, { kind: 'robe', top: 'cap', beard: 1, face: -1, sit: ease(prog(k, 1.1, 1.6)), arm: 34 + Math.sin(t * 1.6) * 6, walk: a < 1 ? 1 : 0, phase: t * 5.4, seed: 5, warm: 0.3 });
    }
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), cam = ease(prog(s, l1 - 0.3, l1 + 2.6)) * CAM, fire = ease(prog(s, 0.3, 2.4)), go = prog(s, l1 - 0.2, d - 0.5), wx = lerp(720, STX[2] + 40, go);
      skyD(c, t, { dawn: 0.04, dx: s * 4 + cam * 0.06 }); c.save(); c.translate(-cam, 0);
      land(c, t, {}); oven(c, t, fire);
      if (go <= 0) baker(c, t, wx, { arm: 40 + Math.sin(s * 5) * 13, warm: 0.3 * fire });
      table(c, 620, 920); const took = 1 - ease(prog(s, l1 - 0.5, l1 + 0.2));
      for (let i = 0; i < 4; i++) { const k = eout(prog(s, 1.7 + i * 0.6, 2.3 + i * 0.6)); loaf(c, 665 + i * 72, TOP - 2, 30 * k, 1, k * took); }
      STX.forEach((x, i) => bigHouse(c, t, x, { loaf: prog(wx, x - 110, x - 40), lit: 0.75 * ease(prog(wx, x - 20, x + 130)) }));
      if (go > 0) { baker(c, t, wx, { arm: 24, walk: go < 1 ? 1 : 0, phase: s * 6, warm: 0.3 }); const [hx, hy2] = hand(wx, GY, 0.98, 1, 24); loaf(c, hx + 6, hy2 + 10, 26, 1); }
      c.restore();
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), z = 1.12 + 0.08 * ease(prog(s, 0, d)), open = ease(prog(s, 0.3, 1.5)), turn = prog(s, l1 - 0.2, l1 + 0.2), away = ease(prog(s, l1 + 0.2, d - 0.3));
      c.translate(540, 1040); c.scale(z, z); c.translate(-540, -1040);
      skyD(c, t, { dawn: 0.1, dx: s * 3 }); c.save(); c.translate(-CAM, 0); land(c, t, {});
      STX.forEach((x, i) => bigHouse(c, t, x, { loaf: 1, lit: [0.7, 1, 0.55][i], open: i === 1 ? open : 0, inside: i === 1 }));
      if (open > 0.3) { c.save(); c.globalAlpha = clamp((open - 0.3) * 2); fig(c, t, STX[1] + 66, GY, 0.7, { kind: 'robe', top: 'cap', face: -1, arm: lerp(-34 + Math.sin(s * 4.4) * 16, 40, away), head: away * 8, seed: 2, warm: 0.6 }); c.restore(); }
      baker(c, t, STX[1] - 175 - 60 * away, { face: turn > 0.5 ? -1 : 1, arm: lerp(48, 66, ease(turn)), head: turn > 0.5 ? 6 + 12 * away : Math.sin(s * 5) * 5 * prog(s, 1.2, 2.0) * (1 - turn), walk: away > 0 && away < 1 ? 0.7 : 0, phase: s * 4 });
      c.restore(); c.fillStyle = C(4, 5, 14, 0.22 * away); c.fillRect(-300, 0, W + 600, 2200);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), z = 1 + 0.07 * ease(prog(s, 0, d)), sit = ease(prog(s, 0.2, 1.9)), low = ease(prog(s, l2 - 0.5, l2 + 1.2));
      c.translate(560, 1080); c.scale(z, z); c.translate(-560, -1080);
      skyD(c, t, { dawn: 0.04 + 0.3 * ease(prog(s, l1, d)), cold: 1, dx: s * 3 });
      land(c, t, { lit: (i) => 0.7 * ease(prog(s, l1 + 0.6 + i * 0.55, l1 + 1.5 + i * 0.55)) }); oven(c, t, 0); table(c, 640, 920);
      c.fillStyle = col(FLOUR, 0.2); c.beginPath(); c.ellipse(780, TOP - 3, 60, 7, 0, 0, TAU); c.fill();
      baker(c, t, 560, { sit, arm: lerp(30, 78, sit), head: 8 * sit + 14 * low, lean: Math.sin(s * 9) * 0.7 * sit });
      for (const m of MOTE) { const u = (t * 0.08 * m.v + m.p) % 1; c.fillStyle = C(200, 214, 255, 0.3 * Math.sin(u * Math.PI)); c.beginPath(); c.arc(120 + m.x * 860 + Math.sin(t * 0.6 + m.p) * 20, 1200 - u * 420, 2.6, 0, TAU); c.fill(); }
      c.fillStyle = C(6, 10, 30, 0.2 * low); c.fillRect(-300, 0, W + 600, 2200);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), come = prog(s, 0.9, l1 + 0.3), fire = ease(prog(s, l1 + 0.5, l1 + 2.2)), tm = lerp(l1, l2, 0.62), give = ease(prog(s, tm, tm + 1.0)), sitN = ease(prog(s, tm + 0.8, tm + 2.0)), rest = ease(prog(s, l2, l2 + 1.2));
      skyD(c, t, { dawn: 0.34 + 0.26 * ease(prog(s, 0, d)), cold: 1 - ease(prog(s, l1, l1 + 2)), dx: s * 3 });
      land(c, t, { lit: 0.7, dawn: 0.2 }); oven(c, t, fire); table(c, 640, 920);
      const a1 = eout(clamp(come * 1.6)), a2 = eout(clamp(come * 1.6 - 0.25)), a3 = eout(clamp(come * 1.6 - 0.5));
      // l'uomo che accende il forno
      fig(c, t, lerp(1240, 438, a1), GY, 0.95, { kind: 'robe', top: 'cap', beard: 1, face: -1, arm: lerp(34, -6 + Math.sin(s * 3) * 6 * (1 - fire), prog(s, l1, l1 + 0.8)), walk: a1 < 1 ? 1 : 0, phase: s * 6, seed: 5, warm: fire * 0.6 });
      // la ragazza che spazza la farina
      const sw = Math.sin(s * 4.2) * 34 * prog(s, l1 + 1.0, l1 + 1.6), gx = lerp(1420, 932, a3), ga = 52 + sw * 0.3, [bx0, by0] = hand(gx, GY, 0.94, -1, ga);
      fig(c, t, gx, GY, 0.94, { kind: 'tunic', top: 'bun', face: -1, arm: ga, walk: a3 < 1 ? 1 : 0, phase: s * 6.4, seed: 7, warm: fire * 0.3 });
      if (a3 > 0.2) { broom(c, bx0, by0, bx0 - 60 - sw); dust(c, t, bx0 - 80 - sw, prog(s, l1 + 1.2, l1 + 2) * (1 - rest * 0.5)); }
      // la fornaia seduta e la vecchia con la scodella
      baker(c, t, 590, { sit: 1, arm: lerp(78, 12, give), head: lerp(20, -4, ease(prog(s, 0.5, 1.6)) * 0.4 + give * 0.6), warm: 0.6 * give });
      const nx = lerp(1330, 790, a2), [hx, hy2] = hand(nx, GY, 0.88, -1, 26, sitN), [kx, ky] = hand(590, GY, 0.98, 1, 12, 1);
      fig(c, t, nx, GY, 0.88, { kind: 'robe', top: 'hood', face: -1, sit: sitN, arm: lerp(26, 60, give * (1 - sitN * 0.5)), walk: a2 < 1 ? 1 : 0, phase: s * 5, seed: 3, warm: 0.4 * give });
      if (a2 > 0.1) bowl(c, t, lerp(hx - 8, kx + 14, give), lerp(hy2 + 6, ky + 10, give), 1);
      if (rest > 0) glow(c, 690, 1060, 420, FIRE, 0.14 * rest);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), day = ease(prog(s, 0, 2.8)), k = prog(s, l1 - 0.2, l1 + 2.0) * 1.6, sitB = ease(prog(s, l1 + 0.9, l1 + 2.0)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        skyD(c, t, { dawn: 0.5 + 0.5 * day, dx: s * 3 }); land(c, t, { lit: 0.8, dawn: day }); oven(c, t, 1);
        feast(c, t, k, sitB); table(c, 580, 990, day);
        for (let i = 0; i < 3; i++) { const q = eout(prog(s, 0.8 + i * 0.6, 1.4 + i * 0.6)); loaf(c, 612 + i * 62, TOP - 2, 28 * q, 1, q); }
        bowl(c, t, 800, TOP - 2, 0.9, prog(s, l1 + 1.6, l1 + 2.2)); bowl(c, t, 930, TOP - 2, 0.9, prog(s, l1 + 1.8, l1 + 2.4));
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il forno e la tavola da più lontano nel mattino, tutti seduti, le faville che salgono verso la stella
  function finale(c, t, s) {
    const z = 1.0 - ease(prog(s, 0, 9)) * 0.1, up = ease(prog(s, 0.4, 3.2)) * 210;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    skyD(c, t, { dawn: 1 }); land(c, t, { lit: 0.8, dawn: 1 }); oven(c, t, 1);
    feast(c, t, 1.6, 1); table(c, 580, 990, 1);
    for (let i = 0; i < 3; i++) loaf(c, 612 + i * 62, TOP - 2, 28, 1); bowl(c, t, 800, TOP - 2, 0.9); bowl(c, t, 930, TOP - 2, 0.9);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, FIRE, 0.5 * al); c.fillStyle = C(255, 236, 200, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: una pagnotta tonda; b la fa lievitare e le incide i tagli, lit la accende dall'interno e ne fa salire il vapore; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const w = 210 * s, h = 250 * s, yb = y - 30 * s;
    const dome = (k = 1) => { c.beginPath(); c.moveTo(x - w, yb); c.bezierCurveTo(x - w * 1.04, yb - h * 0.75 * k, x - w * 0.55, yb - h * k, x, yb - h * k); c.bezierCurveTo(x + w * 0.55, yb - h * k, x + w * 1.04, yb - h * 0.75 * k, x + w, yb); c.quadraticCurveTo(x, yb + 26 * s, x - w, yb); c.closePath(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3; dome(); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    const rise = 0.55 + 0.45 * ease(clamp(b * 1.4));
    if (lit > 0) glow(c, x, yb - h * 0.5, h * 1.9, [255, 196, 130], 0.5 * lit);
    c.save(); c.globalAlpha *= clamp(b * 1.5);
    c.fillStyle = col(mix([14, 14, 36], [150, 96, 52], lit)); dome(rise); c.fill(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.lineWidth = 3.5; dome(rise); c.stroke();
    c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const q = clamp(b * 4 - 1.2 - i * 0.7); if (q <= 0) continue; const cx = x + (i - 1) * w * 0.5, y0 = yb - h * rise * (i === 1 ? 0.32 : 0.26), y1 = yb - h * rise * (i === 1 ? 0.8 : 0.66);
      const x0 = cx - w * 0.1, x1 = cx + w * 0.1; if (lit > 0) glow(c, cx, (y0 + y1) / 2, 90 * s, [255, 226, 160], 0.6 * lit * (0.85 + 0.15 * Math.sin(t * 3 + i)));
      c.strokeStyle = col(mix(GOLD, [255, 240, 200], lit), 0.6 + 0.4 * lit); c.lineWidth = (5 + 5 * lit) * s + 1.5; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx + w * 0.08, (y0 + y1) / 2, lerp(x0, x1, q), lerp(y0, y1, q)); c.stroke(); }
    c.restore();
    if (lit > 0) for (let i = 0; i < 12; i++) { const u = (t * 0.15 + i / 12) % 1, px = x + Math.sin(i * 2.4 + u * 5) * (40 + u * 120) * s, py = yb - h * 0.9 - u * h * 1.3, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 34 * s, FIRE, 0.5 * al); c.fillStyle = C(255, 240, 210, 0.9 * al); c.beginPath(); c.arc(px, py, 4.5 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
