/* Parabola di Venere in casa 5 — «La donna degli aquiloni».
   Scene proprie: p1 la festa del vento sulla duna, il suo aquilone più in alto e la corona; p2 la capanna di notte, aquiloni e corone appesi al muro;
   p3 il mattino, il bambino che bussa e l'aquilone storto con la coda di stracci; p4 la duna, l'aquilone che traballa, scende e poi viene preso dal vento, le risate;
   p5 la riva che si riempie di aquiloni; cta la riva da più lontano, con le scie di luce. Motivo: un aquilone a rombo con la coda di nastri che si costruisce, si accende e sale. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(505), SEA = 1130, G = 1250, CREAM = [246, 234, 208], CROOK = [232, 220, 196];
  const KC = [ACC, [250, 206, 120], [150, 196, 230], [196, 160, 236], [160, 220, 170], [246, 234, 208]];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const dy = (x, cx) => G - 250 * Math.exp(-Math.pow((x - cx) / 330, 2));
  const SKY = { night: [[6, 8, 26], [14, 22, 60], [26, 36, 88]], dawn: [[24, 26, 70], [108, 80, 126], [240, 156, 118]], day: [[30, 64, 128], [104, 128, 172], [236, 190, 150]] };
  const GR = Array.from({ length: 28 }, () => ({ u: (R() - 0.5) * 2, h: 22 + R() * 30, p: R() * TAU }));
  const WS = Array.from({ length: 16 }, () => ({ y: 190 + R() * 880, v: 260 + R() * 260, p: R(), l: 80 + R() * 160 }));
  const MO = Array.from({ length: 22 }, () => ({ x: 560 + R() * 460, y: 380 + R() * 760, p: R() * TAU, v: 0.3 + R() * 0.6 }));
  // la riva: cielo (dawn alba, day giorno), luna, mare con le onde, duna con l'erba piegata dal vento, spiaggia
  function land(c, t, o = {}) {
    const dawn = o.dawn || 0, day = o.day || 0, cx = o.cx || 700, wd = o.wind === undefined ? 0.4 : o.wind;
    const col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dawn[i], dawn), SKY.day[i], day));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - dawn * 0.75 - day), -(o.dx || 0));
    const mo = clamp(1 - dawn * 1.3 - day * 1.6); if (mo > 0.02) moon(c, o.moonX || 230, o.moonY || 330, 70, 0.95 * mo);
    const sun = Math.max(dawn, day * 0.8); if (sun > 0) glow(c, 190, SEA, 640, [255, 190, 130], 0.4 * sun);
    const sea = mix(mix([9, 14, 44], [34, 38, 88], dawn), [26, 60, 108], day); c.fillStyle = K(sea); c.fillRect(-240, SEA, W + 480, G - SEA + 10);
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const y = SEA + 7 + i * 20; c.strokeStyle = C(232, 238, 255, 0.1 + 0.045 * i + 0.05 * Math.sin(t * 0.9 + i)); c.lineWidth = 1.4 + i * 0.5; c.beginPath(); for (let x = -240; x <= W + 240; x += 30) { const yy = y + Math.sin(x * 0.011 * (1 + i * 0.13) + t * (0.8 + i * 0.22) + i * 1.7) * (2 + i * 1.3); if (x === -240) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); }
    if (sun > 0) for (let i = 0; i < 9; i++) { const y = SEA + 10 + i * 12, w = 30 + i * 13; c.fillStyle = C(255, 214, 160, 0.3 * sun * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.9))); c.fillRect(190 - w / 2 + Math.sin(t + i) * 8, y, w, 3); }
    const dc = mix(mix([10, 12, 34], [26, 22, 50], dawn), [36, 42, 60], day); c.fillStyle = K(dc); c.beginPath(); c.moveTo(-240, G + 2); for (let x = -240; x <= W + 240; x += 24) c.lineTo(x, dy(x, cx)); c.lineTo(W + 240, G + 2); c.closePath(); c.fill();
    c.strokeStyle = C(255, 206, 150, 0.1 + 0.12 * sun); c.lineWidth = 2; c.beginPath(); for (let x = cx - 520; x <= cx + 520; x += 24) { if (x === cx - 520) c.moveTo(x, dy(x, cx)); else c.lineTo(x, dy(x, cx)); } c.stroke();
    const gc = mix(dc, [120, 150, 120], 0.25 + 0.2 * day); c.strokeStyle = K(gc, 0.95); c.lineWidth = 2.6;
    for (const g of GR) { const x = cx + g.u * 400, y = dy(x, cx) + 3, bend = 8 + 20 * wd + Math.sin(t * (2 + wd * 2) + g.p) * (5 + 6 * wd); for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 5, y); c.quadraticCurveTo(x + k * 6 + bend * 0.3, y - g.h * 0.6, x + k * 9 + bend, y - g.h * (1 - Math.abs(k) * 0.25)); c.stroke(); } }
    const bc = mix([5, 6, 16], [14, 17, 26], day); c.fillStyle = K(bc); c.fillRect(-240, G, W + 480, 900);
    c.strokeStyle = C(236, 240, 255, 0.2 + 0.1 * sun); c.lineWidth = 3; c.beginPath(); for (let x = -240; x <= W + 240; x += 30) { const yy = G + 1 + Math.sin(x * 0.02 + t * 1.3) * 2.5; if (x === -240) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke();
  }
  // le folate: righe chiare che attraversano il cielo
  function gusts(c, t, a) { if (a <= 0) return; c.lineCap = 'round'; for (const w of WS) { const u = (t * w.v / 1500 + w.p) % 1, x = -220 + u * (W + 440), al = a * Math.sin(u * Math.PI) * 0.3; c.strokeStyle = C(236, 240, 255, al); c.lineWidth = 2; c.beginPath(); c.moveTo(x, w.y); c.quadraticCurveTo(x + w.l * 0.5, w.y - 12 * Math.sin(t + w.p * 9), x + w.l, w.y + 6 * Math.sin(t * 1.3 + w.p * 5)); c.stroke(); } }
  // l'aquilone a rombo: build lo costruisce (stecche, tela, coda), crook lo fa storto, rags = coda di stracci, still = appeso al muro, lit = alone di luce
  function kite(c, t, x, y, s, rot, col, o = {}) {
    const b = o.build === undefined ? 1 : clamp(o.build), k = o.crook || 0, lit = o.lit || 0; if (b <= 0) return;
    const w = 62 * s, h1 = 78 * s, h2 = 112 * s, bx = k * 12 * s, P = [[0, -h1], [w * (1 + k * 0.22), k * 12 * s], [bx, h2], [-w * (1 - k * 0.28), -k * 18 * s]];
    const ta = prog(b, 0.7, 1), L = (o.tail || 190) * s, n = o.rags ? 4 : 5, sp = o.still ? 0.7 : 4.2, am = o.still ? 0.22 : 1;
    const tp = (u) => [bx + Math.sin(u * 7 - t * sp + x * 0.013) * 20 * s * u * am, h2 + u * L * ta];
    if (lit > 0) glow(c, x, y, 200 * s, col, 0.42 * lit);
    c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = 'round'; c.lineCap = 'round';
    if (ta > 0) {
      c.strokeStyle = K(o.rags ? [206, 200, 214] : col, 0.75); c.lineWidth = Math.max(1.4, 2.2 * s); c.beginPath(); c.moveTo(bx, h2); for (let i = 1; i <= 20; i++) { const [px, py] = tp(i / 20); c.lineTo(px, py); } c.stroke();
      for (let j = 1; j <= n; j++) { const [px, py] = tp(j / (n + 0.3)), q = 10 * s;
        if (o.rags) { c.fillStyle = C(206, 200, 214, 0.85); c.save(); c.translate(px, py); c.rotate(j * 1.3 + Math.sin(t * sp + j) * 0.3); c.fillRect(-q * 1.2, -q * 0.5, q * 2.4, q); c.restore(); }
        else { c.fillStyle = K(j % 2 ? CREAM : col, 0.92); c.beginPath(); c.moveTo(px, py); c.lineTo(px - q * 1.3, py - q * 0.7); c.lineTo(px - q * 1.3, py + q * 0.7); c.closePath(); c.moveTo(px, py); c.lineTo(px + q * 1.3, py - q * 0.7); c.lineTo(px + q * 1.3, py + q * 0.7); c.closePath(); c.fill(); } }
    }
    const path = () => { c.beginPath(); P.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); };
    const sa = prog(b, 0.3, 0.7);
    if (sa > 0) { c.fillStyle = K(col, 0.94 * sa); path(); c.fill(); c.fillStyle = C(INK[0], INK[1], INK[2], 0.2 * sa); c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.closePath(); c.fill();
      if (k) { c.fillStyle = K(ACC, 0.85 * sa); c.fillRect(-w * 0.46, -h1 * 0.08, w * 0.4, h1 * 0.42); c.fillStyle = C(150, 196, 230, 0.8 * sa); c.fillRect(w * 0.2, h2 * 0.22, w * 0.3, h1 * 0.3); } }
    const s1 = prog(b, 0, 0.2), s2 = prog(b, 0.12, 0.34), sc0 = mix(GOLD, INK, sa); c.strokeStyle = K(sc0, 0.9); c.lineWidth = Math.max(1.6, 3 * s);
    if (s1 > 0) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); c.lineTo(lerp(P[0][0], P[2][0], s1), lerp(P[0][1], P[2][1], s1)); c.stroke(); }
    if (s2 > 0) { c.beginPath(); c.moveTo(P[3][0], P[3][1]); c.lineTo(lerp(P[3][0], P[1][0], s2), lerp(P[3][1], P[1][1], s2)); c.stroke(); }
    const oa = prog(b, 0.25, 0.5); if (oa > 0) { c.strokeStyle = C(255, 244, 222, 0.55 * oa); c.lineWidth = Math.max(1.2, 2 * s); path(); c.stroke(); }
    c.restore();
  }
  const hand = (x, y, s, f, arm) => [x + f * s * (24 + Math.cos(arm * D) * 116), y + s * (-250 + Math.sin(arm * D) * 116)];
  function cord(c, x0, y0, x1, y1, a = 0.5) { if (a <= 0) return; c.strokeStyle = C(246, 234, 208, a); c.lineWidth = 1.8; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(lerp(x0, x1, 0.62), lerp(y0, y1, 0.36), x1, y1); c.stroke(); }
  // la corona della festa: un cerchio di foglie d'oro
  function wreath(c, x, y, r, a) { if (a <= 0) return; glow(c, x, y, r * 2.6, GOLD, 0.36 * a); c.fillStyle = K(GOLD, 0.95 * a); for (let i = 0; i < 16; i++) { const an = -Math.PI / 2 + 0.35 + i * (TAU - 0.7) / 15, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r; c.save(); c.translate(px, py); c.rotate(an + Math.PI / 2 + 0.5 * (i < 8 ? 1 : -1)); c.beginPath(); c.ellipse(0, 0, r * 0.27, r * 0.11, 0, 0, TAU); c.fill(); c.restore(); } }
  function pennant(c, t, x, y, h, col) { c.strokeStyle = K(INK); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.fillStyle = K(col, 0.88); c.beginPath(); c.moveTo(x, y - h); for (let i = 1; i <= 8; i++) { const u = i / 8; c.lineTo(x + u * 96, y - h + u * 24 + Math.sin(u * 6 - t * 5 + x) * 9 * u); } c.lineTo(x, y - h + 46); c.closePath(); c.fill(); }
  const woman = (c, t, x, y, o = {}) => fig(c, t, x, y, 1.0, { kind: 'gown', top: 'scarf', face: o.face || 1, arm: o.arm === undefined ? 20 : o.arm, head: o.head || 0, trim: ACC, warm: o.warm || 0, lean: o.lean || 0 });
  const boy = (c, t, x, y, o = {}) => fig(c, t, x, y, 0.62, { kind: 'tunic', top: 'cap', face: o.face || 1, arm: o.arm === undefined ? 30 : o.arm, head: o.head || 0, walk: o.walk || 0, phase: o.phase || 0, warm: o.warm || 0, seed: 4 });
  // la capanna vista da dentro: assi, lanterna appesa, finestrella sulla notte
  function room(c, t) {
    c.fillStyle = C(20, 17, 40); c.fillRect(-240, -260, W + 480, G + 260); c.strokeStyle = C(8, 8, 22, 0.7); c.lineWidth = 3; for (let x = -200; x <= W + 200; x += 118) { c.beginPath(); c.moveTo(x, -260); c.lineTo(x, G); c.stroke(); }
    c.fillStyle = C(12, 18, 54); c.fillRect(84, 930, 150, 170); glow(c, 190, 980, 70, [255, 226, 180], 0.3); c.fillStyle = C(250, 236, 200, 0.95); c.beginPath(); c.arc(190, 980, 17, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.rect(84, 930, 150, 170); c.clip(); for (let i = 0; i < 3; i++) { const u = (t * 0.33 + i / 3) % 1, x = 60 + u * 220; c.strokeStyle = C(236, 240, 255, 0.4 * Math.sin(u * Math.PI)); c.lineWidth = 2; c.beginPath(); c.moveTo(x, 1030 + i * 22); c.lineTo(x + 46, 1026 + i * 22); c.stroke(); } c.restore();
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 10; c.strokeRect(84, 930, 150, 170); c.lineWidth = 5; c.beginPath(); c.moveTo(159, 930); c.lineTo(159, 1100); c.stroke();
    const fl = 0.86 + 0.14 * Math.sin(t * 8) * Math.sin(t * 5.1), lx = 900 + Math.sin(t * 1.1) * 6; c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 4; c.beginPath(); c.moveTo(900, -260); c.lineTo(lx, 330); c.stroke();
    glow(c, lx, 370, 760 * fl, [255, 190, 120], 0.3); c.fillStyle = C(255, 208, 134); c.beginPath(); c.roundRect(lx - 22, 330, 44, 64, 9); c.fill(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 5; c.stroke(); glow(c, lx, 362, 70, [255, 240, 200], 0.8 * fl);
    c.fillStyle = C(6, 7, 18); c.fillRect(-240, G, W + 480, 900); c.fillStyle = C(255, 200, 130, 0.16); c.fillRect(-240, G, W + 480, 3);
  }
  const WALL = [[320, 650, 1.0, -0.06, 0], [520, 615, 1.14, 0.05, 1], [705, 665, 0.94, -0.04, 2], [410, 945, 0.86, 0.07, 3], [620, 960, 0.9, -0.05, 4]];
  // la capanna vista da fuori, con la porta che si apre
  function hut(c, t, open) {
    c.fillStyle = C(9, 10, 26); c.fillRect(30, 900, 330, G - 900); c.fillStyle = K(INK); c.beginPath(); c.moveTo(-10, 904); c.lineTo(195, 770); c.lineTo(400, 904); c.closePath(); c.fill();
    c.strokeStyle = C(255, 200, 130, 0.3); c.lineWidth = 3; c.beginPath(); c.moveTo(-10, 904); c.lineTo(195, 770); c.lineTo(400, 904); c.stroke();
    c.fillStyle = C(lerp(52, 255, open), lerp(70, 196, open), lerp(118, 120, open), 0.55 + 0.35 * open); c.fillRect(84, 980, 84, 70); c.strokeStyle = K(INK); c.lineWidth = 5; c.strokeRect(84, 980, 84, 70);
    c.fillStyle = C(3, 4, 12); c.fillRect(246, 1030, 88, G - 1030);
    if (open > 0) { glow(c, 290, 1150, 300, [255, 200, 130], 0.42 * open * (0.9 + 0.1 * Math.sin(t * 6))); c.fillStyle = C(255, 206, 140, 0.85 * open); c.fillRect(246, 1030, 88 * open, G - 1030); }
  }
  // la flotta della riva: sei aquiloni con chi li tiene (2 = la donna, 3 = il bambino con quello storto) e tre lontani
  const FL = [[150, 590, 0.78, 110], [330, 350, 0.92, 270], [545, 500, 0.86, 640], [730, 250, 1.06, 790], [885, 450, 0.88, 890], [945, 725, 0.7, 972]].map(([x, y, s, gx], i) => ({ x, y, s, gx, p: i * 1.7, col: i === 3 ? CROOK : KC[(i + (i > 3 ? 1 : 0)) % 5] }));
  const FAR = [[250, 800, 3], [600, 770, 1], [840, 690, 4]];
  const kpos = (k, t) => [k.x + Math.sin(t * 0.7 + k.p) * 26, k.y + Math.cos(t * 0.9 + k.p * 1.3) * 16];
  function shore(c, t, up, trace) {
    const cx = 715; land(c, t, { day: 1, cx, wind: 0.7 }); gusts(c, t, 0.45);
    pennant(c, t, 60, G, 250, KC[1]);
    FAR.forEach(([x, y, ci], i) => { const a = ease(clamp(up * 1.5 - 0.5 - i * 0.1)); if (a > 0) { c.save(); c.globalAlpha = 0.8 * a; kite(c, t, x + Math.sin(t * 0.6 + i * 2) * 14, lerp(G - 220, y, a) + Math.cos(t * 0.8 + i) * 9, 0.4, 0.3 + Math.sin(t + i) * 0.1, KC[ci], { tail: 150 }); c.restore(); } });
    FL.forEach((k, i) => {
      const a = ease(clamp(up * 1.7 - i * 0.09)), main = i === 2 || i === 3, sz = i === 2 ? 1 : i === 3 ? 0.62 : 0.44, gy = dy(k.gx, cx) + 4, f = k.x >= k.gx ? 1 : -1, arm = lerp(10, -52, a) + Math.sin(t * 1.4 + i) * 6;
      const [hx, hy] = hand(k.gx, gy, sz, f, arm), [px, py] = kpos(k, t), x = lerp(hx + f * 30, px, a), y = lerp(hy - 50, py, a);
      if (trace > 0 && a > 0.9) for (let j = 1; j <= 8; j++) { const [qx, qy] = kpos(k, t - j * 0.24); glow(c, qx - j * 13 * k.s, qy + j * 7 * k.s, 26 * k.s, k.col, 0.34 * trace * (1 - j / 9)); }
      cord(c, hx, hy, x, y, 0.42); kite(c, t, x, y, k.s, f * (0.28 + Math.sin(t * 0.9 + k.p) * 0.12), k.col, { crook: i === 3 ? 1 : 0, rags: i === 3, lit: trace * 0.5 });
      if (i === 2) woman(c, t, k.gx, gy, { face: f, arm, head: -10 * a, warm: 0.5 });
      else if (i === 3) boy(c, t, k.gx, gy, { face: f, arm, head: -12 * a, warm: 0.4 });
      else fig(c, t, k.gx, gy, sz, { kind: i % 2 ? 'robe' : 'tunic', top: i % 2 ? 'hood' : 'cap', face: f, arm, seed: i + 6 });
    });
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), cx = 700, up = eout(prog(s, 0.2, 4.2)), t0 = lerp(l1, d, 0.58), win = ease(prog(s, t0, t0 + 1.5));
      land(c, t, { dawn: 1, day: 0.45, cx, wind: 0.6, dx: s * 5 }); gusts(c, t, 0.5);
      pennant(c, t, 70, G, 300, KC[1]);
      [[170, 0.5, 300, 650, 2], [900, 0.46, 968, 740, 3], [345, 0.46, 470, 500, 4]].forEach(([x, sz, kx, ky, ci], i) => {
        const y = dy(x, cx) + 4, f = kx > x ? 1 : -1, arm = -44 + Math.sin(s * 1.3 + i) * 6, [hx, hy] = hand(x, y, sz, f, arm), u = eout(prog(s, 0.2 + i * 0.3, 4.6));
        const px = lerp(hx + f * 20, kx + Math.sin(t * 0.8 + i * 2) * 22, u), py = lerp(hy - 30, ky + Math.cos(t * 1.1 + i) * 16, u);
        cord(c, hx, hy, px, py, 0.4); kite(c, t, px, py, 0.6, f * 0.25 + Math.sin(t + i) * 0.1, KC[ci], { tail: 170 });
        fig(c, t, x, y, sz, { kind: i % 2 ? 'robe' : 'tunic', top: i % 2 ? 'hood' : 'cap', face: f, arm, seed: i + 2 });
      });
      const wx = 690, wy = dy(wx, cx) + 4, arm = -50 + Math.sin(s * 1.4) * 5, [hx, hy] = hand(wx, wy, 1, 1, arm);
      const px = lerp(hx + 30, 880 + Math.sin(t * 0.6) * 24, up), py = lerp(hy - 60, 300 + Math.cos(t * 0.8) * 14, up);
      cord(c, hx, hy, px, py, 0.5); kite(c, t, px, py, 1.12, 0.3 + Math.sin(t * 0.9) * 0.08, ACC, { lit: 0.3 + 0.7 * win });
      woman(c, t, wx, wy, { arm, head: -9 * up, warm: win * 0.6 });
      wreath(c, wx + 6, wy - 392 - (1 - win) * 150, 46, win);
    },
    p2(c, t, s, d) {
      const z = 1 + ease(prog(s, 0, d)) * 0.1, reach = ease(prog(s, 0.8, 2.4)) * (1 - ease(prog(s, d - 2.4, d - 1.0))), low = ease(prog(s, d - 2.2, d - 0.6));
      c.translate(430, 820); c.scale(z, z); c.translate(-430, -820);
      room(c, t);
      for (let i = 0; i < 5; i++) { const x = 250 + i * 122; c.fillStyle = K(INK); c.beginPath(); c.arc(x, 388, 6, 0, TAU); c.fill(); wreath(c, x, 440, 40, 0.72 + 0.28 * Math.sin(t * 1.7 + i * 1.3)); }
      WALL.forEach(([x, y, sz, r, ci]) => { c.fillStyle = K(INK); c.beginPath(); c.arc(x, y - 78 * sz - 8, 6, 0, TAU); c.fill(); kite(c, t, x, y, sz, r, KC[ci], { still: 1, tail: 84 }); });
      for (const m of MO) { const al = 0.5 + 0.5 * Math.sin(t * m.v * 2 + m.p); c.fillStyle = C(255, 226, 180, 0.5 * al); c.beginPath(); c.arc(m.x + Math.sin(t * m.v + m.p) * 26, m.y + Math.cos(t * m.v * 0.7 + m.p) * 22 - ((t * 6 * m.v) % 40), 2.4, 0, TAU); c.fill(); }
      woman(c, t, 835, G + 2, { face: -1, arm: lerp(44, -16, reach), head: low * 12 });
      c.fillStyle = C(4, 5, 14, 0.28 * low); c.fillRect(-300, -300, W + 600, 2600);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), cx = 1160, come = eout(prog(s, 0, 1.8)), back = ease(prog(s, 3.0, 4.4)), open = ease(prog(s, 2.9, 4.0)), out = ease(prog(s, 3.5, 5.0)), b = prog(s, l1 - 0.2, l1 + 2.6), doubt = ease(prog(s, l2 - 0.2, l2 + 1.2));
      land(c, t, { dawn: 1, day: 0.12, cx, wind: 0.3, dx: s * 4 }); gusts(c, t, 0.2);
      hut(c, t, open);
      const kn = s > 1.8 && s < 3.0, bx = lerp(lerp(1210, 410, come), 655, back), by = dy(bx, cx) + 4, wx = lerp(285, 405, out);
      if (out > 0) { c.save(); c.globalAlpha = out; woman(c, t, wx, G + 2, { arm: lerp(34, -6, ease(b)), head: doubt * 12 - ease(b) * 4 * (1 - doubt) }); c.restore(); }
      kite(c, t, 530, 1000 - ease(b) * 22 + doubt * 16, 0.9, -0.08 + doubt * 0.2 + Math.sin(s * 1.3) * 0.03, CROOK, { build: b, crook: 1, rags: 1, tail: 150 });
      boy(c, t, bx, by, { face: -1, arm: kn ? -18 + Math.sin(s * 15) * 16 : lerp(34, -24, ease(b)) + doubt * 10, walk: come < 1 || (back > 0 && back < 1) ? 1 : 0, phase: s * 7, head: doubt * 12 });
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), cx = 560, take = ease(prog(s, l1, l1 + 2.4)), joy = ease(prog(s, l2, l2 + 1.0)), t2 = lerp(l2, d, 0.36), joy2 = ease(prog(s, t2, t2 + 1.2));
      land(c, t, { dawn: 1 - 0.5 * take, day: 0.25 + 0.5 * take, cx, wind: 0.35 + 0.65 * take, dx: s * 4 }); gusts(c, t, 0.2 + 0.8 * take);
      const bx = 615, by = dy(bx, cx) + 4 - Math.abs(Math.sin(s * 8)) * 7 * joy, wx = 330, wy = dy(wx, cx) + 4 - Math.abs(Math.sin(s * 7 + 1)) * 5 * joy2, w0 = prog(s, 0.3, l1);
      const kx = lerp(730 + w0 * 90 + Math.sin(s * 3.1) * 32, 850 + Math.sin(t * 0.6) * 22, take), ky = lerp(810 - Math.sin(w0 * Math.PI * 0.9) * 200 + w0 * 100 + Math.sin(s * 4.3) * 22, 300 + Math.cos(t * 0.8) * 14, take);
      const barm = lerp(-34 + Math.sin(s * 5) * 12, -62 + Math.sin(s * 9) * 6 * joy, take), [hx, hy] = hand(bx, by, 0.62, 1, barm);
      if (joy2 > 0) glow(c, wx + 10, wy - 300, 400, ACC, 0.2 * joy2);
      if (take > 0) for (let j = 1; j <= 7; j++) glow(c, kx - j * 14, ky + j * 10, 26, CROOK, 0.22 * take * (1 - j / 8));
      cord(c, hx, hy, kx, ky, 0.5); kite(c, t, kx, ky, 1.0, lerp(Math.sin(s * 5) * 0.55 + w0 * 0.5, 0.3 + Math.sin(t * 0.9) * 0.08, take), CROOK, { crook: 1, rags: 1, lit: take * 0.7 });
      woman(c, t, wx, wy, { arm: lerp(lerp(26, -10, take), -44 + Math.sin(s * 6) * 8, joy2), head: -take * 8 - joy2 * 10 + (joy2 > 0.4 ? Math.sin(s * 9) * 3 : 0), warm: joy2 * 0.85 });
      boy(c, t, bx, by, { arm: barm, head: -take * 10 - joy * 8, warm: joy * 0.6 });
      if (joy > 0) for (let i = 0; i < 7; i++) { const u = (s * 0.55 + i / 7) % 1, who = i % 2 && joy2 > 0 ? [wx + 30, wy - 330, joy2] : [bx + 26, by - 215, joy], px = who[0] + Math.sin(i * 2.1 + u * 5) * 46, py = who[1] - u * 170, al = who[2] * Math.sin(u * Math.PI); glow(c, px, py, 22, [255, 236, 196], 0.5 * al); c.fillStyle = C(255, 244, 220, 0.9 * al); c.beginPath(); c.arc(px, py, 3, 0, TAU); c.fill(); }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) shore(c, t, prog(s, 0.1, l1 + 2.4), 0);
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la riva da più lontano, tutti gli aquiloni in volo, ognuno con la sua scia di luce
  function finale(c, t, s) {
    const z = 1 - ease(prog(s, 0, 9)) * 0.1, up = ease(prog(s, 0.4, 3.2)) * 120;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    shore(c, t, 1, ease(prog(s, 0.3, 2.6)));
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
  }
  // motivo: un aquilone a rombo con la coda di nastri; b lo costruisce, lit lo accende e lo fa salire; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const ks = 2.05 * s, rise = lit * (46 * s + Math.sin(t * 1.5) * 8 * s), cx = x + 10 * s, cy = y - 400 * s - rise, rot = 0.22 + lit * Math.sin(t * 1.1) * 0.05;
    if (ghost > 0) { c.save(); c.translate(cx, cy); c.rotate(rot); c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -78 * ks); c.lineTo(62 * ks, 0); c.lineTo(0, 112 * ks); c.lineTo(-62 * ks, 0); c.closePath(); c.stroke(); c.setLineDash([]); c.restore(); }
    if (b <= 0) return;
    if (lit > 0) glow(c, cx, cy, 420 * s, [255, 206, 170], 0.42 * lit);
    c.save(); c.globalAlpha *= clamp(b * 1.6); kite(c, t, cx, cy, ks, rot, ACC, { build: b, tail: 84, lit: lit * 0.6, still: lit > 0 ? 0 : 1 }); c.restore();
    if (lit > 0) for (let i = 0; i < 12; i++) { const u = (t * 0.17 + i / 12) % 1, px = cx + Math.sin(i * 2.4 + t * 0.8) * (60 + u * 170) * s, py = cy + 150 * s - u * 520 * s, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 32 * s, [255, 214, 170], 0.55 * al); c.fillStyle = C(255, 240, 214, 0.95 * al); c.beginPath(); c.arc(px, py, 4.6 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
