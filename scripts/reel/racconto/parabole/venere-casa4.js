/* Parabola di Venere in casa 4 — «La casa senza crepe».
   Scene proprie: p1 la casa vista in sezione, la tavola apparecchiata e la lampada; p2 la cantina dove finisce tutto ciò che si incrina;
   p3 la cena, il disaccordo e la tazza che cade; p4 i cocci raccolti e riuniti con un filo d'oro, la botola che si chiude;
   p5 il mattino, la tazza riparata con un fiore; cta la casa da lontano con il giardino. Motivo: una tazza incrinata che il filo d'oro riaccende, con un fiore dentro. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(404), LAMP = [255, 200, 126], PORC = [232, 228, 240], BLUE = [120, 140, 230], ROSE = [255, 176, 160];
  const FY = 960, TY = 836, CY = 1250, MX = 770, DX = 300;
  const ITEMS = Array.from({ length: 11 }, (_, i) => ({ x: i < 6 ? 240 + i * 96 : 288 + (i - 6) * 96, y: i < 6 ? 1078 : 1164, k: [0, 1, 2, 1, 0, 2, 1, 1, 2, 0, 1][i] }));
  const UP = Array.from({ length: 18 }, () => ({ x: 90 + R() * 900, v: 28 + R() * 44, p: R() }));
  const GARDEN = Array.from({ length: 12 }, (_, i) => ({ x: i < 6 ? 14 + i * 24 + R() * 8 : 946 + (i - 6) * 24 + R() * 8, h: 40 + R() * 60, p: R() * TAU }));
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const col = (a, al = 1) => C(a[0], a[1], a[2], al);
  // la tazza (k = grandezza), la crepa (crack) e il filo d'oro che la ripara (gold)
  const ZZ = [[-0.25, 1], [0.15, 0.68], [-0.3, 0.42], [0.1, 0.2], [-0.1, 0]];
  const cupPath = (c, x, y, k) => { const w = 22 * k, h = 30 * k; c.beginPath(); c.moveTo(x - w, y - h); c.bezierCurveTo(x - w, y - h * 0.3, x - w * 0.7, y, x - w * 0.45, y); c.lineTo(x + w * 0.45, y); c.bezierCurveTo(x + w * 0.7, y, x + w, y - h * 0.3, x + w, y - h); c.closePath(); };
  function seam(c, x, y, w, h, k, cr, gold) {
    const path = () => { c.beginPath(); ZZ.forEach(([u, v], i) => { const px = x + u * w, py = y - v * h; if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.moveTo(x + 0.15 * w, y - 0.68 * h); c.lineTo(x + 0.62 * w, y - 0.5 * h); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (cr > 0 && gold < 1) { c.strokeStyle = C(30, 22, 44, 0.9 * cr * (1 - gold)); c.lineWidth = Math.max(1.8, 1.5 * k); path(); c.stroke(); }
    if (gold > 0) { glow(c, x, y - h * 0.5, w * 2.4, GOLD, 0.42 * gold); c.strokeStyle = C(255, 206, 110, gold); c.lineWidth = Math.max(2.6, 2.2 * k); path(); c.stroke(); }
  }
  function cup(c, x, y, k, o = {}) {
    const a = o.a === undefined ? 1 : o.a, w = 22 * k, h = 30 * k; if (a <= 0) return;
    c.save(); c.globalAlpha *= clamp(a);
    c.strokeStyle = col(PORC, 0.92); c.lineWidth = Math.max(2.4, 3.4 * k); c.beginPath(); c.arc(x + w * 0.96, y - h * 0.55, h * 0.26, -1.3, 1.5); c.stroke();
    c.fillStyle = col(PORC, 0.95); cupPath(c, x, y, k); c.fill();
    c.strokeStyle = col(ACC, 0.95); c.lineWidth = Math.max(2, 1.6 * k); c.beginPath(); c.moveTo(x - w, y - h); c.lineTo(x + w, y - h); c.stroke();
    seam(c, x, y, w, h, k, o.crack || 0, o.gold || 0); c.restore();
  }
  // le cose incrinate della cantina: tazza, piatto, brocca
  function item(c, it, a, gold) {
    if (a <= 0) return; const { x, y, k } = it;
    if (k === 0) { cup(c, x, y, 0.95, { a, crack: 1, gold }); return; }
    c.save(); c.globalAlpha *= clamp(a); c.fillStyle = col(PORC, 0.92);
    if (k === 1) { c.beginPath(); c.arc(x, y - 22, 22, 0, TAU); c.fill(); c.strokeStyle = col(ACC, 0.8); c.lineWidth = 2; c.beginPath(); c.arc(x, y - 22, 14, 0, TAU); c.stroke(); seam(c, x, y, 20, 44, 1, 1, gold); }
    else { c.beginPath(); c.ellipse(x, y - 24, 18, 24, 0, 0, TAU); c.fill(); c.fillRect(x - 9, y - 60, 18, 16); c.strokeStyle = col(PORC, 0.92); c.lineWidth = 3; c.beginPath(); c.arc(x + 17, y - 34, 11, -1.3, 1.5); c.stroke(); seam(c, x, y, 17, 50, 1, 1, gold); }
    c.restore();
  }
  function shards(c, x, y, sp, a) { if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); c.fillStyle = col(PORC, 0.95); [[-1, 0, 0.3], [0.1, -0.5, -0.5], [1, 0.1, 0.9]].forEach(([dx, dy, r]) => { c.save(); c.translate(x + dx * 26 * sp, y - 9 + dy * 14 * sp); c.rotate(r * sp); c.beginPath(); c.moveTo(-13, 8); c.lineTo(-7, -11); c.lineTo(11, -7); c.lineTo(13, 8); c.closePath(); c.fill(); c.restore(); }); c.restore(); }
  function flower(c, t, x, y, k, s = 1) {
    if (k <= 0) return; const h = 126 * s * k, bx = x + (10 + Math.sin(t * 1.3) * 5) * s, by = y - h;
    c.strokeStyle = C(120, 172, 120, 0.95); c.lineWidth = Math.max(2.6, 3.6 * s); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 10 * s, y - h * 0.6, bx, by); c.stroke();
    const r = 22 * s * clamp(k * 1.6 - 0.6); if (r <= 0.6) return; glow(c, bx, by, r * 3.2, ROSE, 0.4);
    c.fillStyle = col(ROSE, 0.96); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 0.2; c.beginPath(); c.arc(bx + Math.cos(a) * r * 0.62, by + Math.sin(a) * r * 0.62, r * 0.5, 0, TAU); c.fill(); } c.fillStyle = C(255, 236, 170); c.beginPath(); c.arc(bx, by, r * 0.36, 0, TAU); c.fill();
  }
  function steam(c, t, x, y, a) { if (a <= 0) return; c.lineCap = 'round'; for (let j = 0; j < 2; j++) { c.strokeStyle = C(255, 236, 210, 0.3 * a); c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10, px = x + (j ? 8 : -8) + Math.sin(u * 5 - t * 2.2 + j * 2) * 7 * u, py = y - u * 46; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); } }
  // la casa in sezione: cielo, tetto, stanza con finestra e lampada, pavimento con la botola (hatch), cantina con gli scaffali
  function home(c, t, o = {}) {
    const day = o.day || 0, lamp = o.lamp === undefined ? 1 : o.lamp, sw = (o.swing === undefined ? 1 : o.swing) * Math.sin(t * 1.1) * 0.07, cel = o.cel === undefined ? 0.3 : o.cel, n = o.n === undefined ? 6 : o.n, gold = o.gold || 0, ho = o.hatch || 0;
    sky(c, col(mix([6, 8, 26], [70, 104, 164], day)), col(mix([16, 22, 62], [182, 170, 180], day)), col(mix([30, 34, 86], [255, 214, 166], day)));
    stars(c, t, clamp(1 - day * 1.2)); if (day < 0.9) moon(c, 890, 240, 54, 0.95 * (1 - day)); if (day > 0) glow(c, 120, 900, 720, [255, 220, 160], 0.42 * day);
    c.fillStyle = col(mix([7, 8, 20], [22, 30, 30], day)); c.fillRect(-240, FY, W + 480, 1300); c.fillStyle = C(255, 200, 130, 0.16); c.fillRect(-240, FY, W + 480, 3);
    c.fillStyle = col(mix([10, 11, 30], [30, 28, 50], day)); c.fillRect(690, 368, 52, 110); c.beginPath(); c.moveTo(104, 526); c.lineTo(540, 326); c.lineTo(976, 526); c.closePath(); c.fill(); c.fillRect(150, 520, 780, FY - 520);
    c.strokeStyle = col(ACC, 0.5); c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(104, 526); c.lineTo(540, 326); c.lineTo(976, 526); c.stroke();
    const g = c.createLinearGradient(0, 540, 0, FY); g.addColorStop(0, col(mix([32, 24, 44], [78, 62, 68], day))); g.addColorStop(1, col(mix([50, 32, 44], [100, 76, 70], day))); c.fillStyle = g; c.fillRect(170, 540, 740, FY - 540);
    // la finestra sul fondo
    c.fillStyle = col(mix([16, 22, 62], [255, 228, 184], day)); c.fillRect(214, 616, 104, 136); if (day > 0) glow(c, 266, 684, 260, [255, 226, 180], 0.3 * day);
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 7; c.strokeRect(214, 616, 104, 136); c.beginPath(); c.moveTo(266, 616); c.lineTo(266, 752); c.moveTo(214, 684); c.lineTo(318, 684); c.stroke(); c.strokeStyle = col(ACC, 0.45); c.lineWidth = 2; c.strokeRect(208, 610, 116, 148);
    // la lampada appesa
    const fl = 0.93 + 0.07 * Math.sin(t * 6) * Math.sin(t * 3.7), lx = 540 + Math.sin(sw) * 110, ly = 540 + Math.cos(sw) * 110;
    glow(c, lx, ly + 16, 540, LAMP, 0.36 * lamp * fl); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 4; c.beginPath(); c.moveTo(540, 540); c.lineTo(lx, ly); c.stroke();
    c.fillStyle = col(LAMP, 0.25 + 0.75 * lamp * fl); c.beginPath(); c.arc(lx, ly + 22, 15, 0, TAU); c.fill(); c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(lx - 14, ly - 2); c.lineTo(lx + 14, ly - 2); c.lineTo(lx + 44, ly + 24); c.lineTo(lx - 44, ly + 24); c.closePath(); c.fill(); c.strokeStyle = col(ACC, 0.7); c.lineWidth = 2.5; c.beginPath(); c.moveTo(lx - 44, ly + 24); c.lineTo(lx + 44, ly + 24); c.stroke();
    // il pavimento, la cantina
    c.fillStyle = C(5, 6, 16); c.fillRect(150, FY, 780, 14);
    c.fillStyle = col(mix(mix([8, 10, 26], [18, 22, 50], cel), [44, 36, 44], gold * 0.7)); c.fillRect(190, FY + 14, 700, CY - FY - 14); glow(c, 520, 1120, 440, gold > 0.5 ? GOLD : BLUE, 0.1 + 0.14 * cel);
    c.strokeStyle = C(160, 170, 230, 0.2 + 0.3 * cel); c.lineWidth = 4; c.beginPath(); c.moveTo(210, 1080); c.lineTo(770, 1080); c.moveTo(210, 1166); c.lineTo(770, 1166); c.stroke();
    ITEMS.forEach((it, i) => item(c, it, clamp(n - i) * (0.4 + 0.6 * cel), gold));
    c.strokeStyle = C(160, 170, 230, 0.25 + 0.4 * cel); c.lineWidth = 5; c.beginPath(); c.moveTo(822, FY + 8); c.lineTo(822, CY); c.moveTo(870, FY + 8); c.lineTo(870, CY); for (let y = FY + 44; y < CY; y += 44) { c.moveTo(822, y); c.lineTo(870, y); } c.stroke();
    if (ho > 0.02) { c.fillStyle = col(mix([8, 10, 26], [18, 22, 50], cel)); c.fillRect(808, FY, 76, 14); glow(c, 846, FY + 8, 130, gold > 0.5 ? GOLD : BLUE, 0.34 * ho * (o.hglow === undefined ? 1 : o.hglow)); }
    const an = (180 - 78 * ho) * D; c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 9; c.lineCap = 'butt'; c.beginPath(); c.moveTo(886, FY + 2); c.lineTo(886 + Math.cos(an) * 80, FY + 2 - Math.sin(an) * 80); c.stroke(); if (ho > 0.02) { c.strokeStyle = col(ACC, 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(886, FY - 2); c.lineTo(886 + Math.cos(an) * 80, FY - 2 - Math.sin(an) * 80); c.stroke(); }
  }
  function table(c) {
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(404, TY, 292, 14); c.fillRect(424, TY, 12, FY - TY); c.fillRect(664, TY, 12, FY - TY);
    c.fillStyle = col(ACC, 0.42); for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(404 + i * 36.5, TY + 14); c.lineTo(440.5 + i * 36.5, TY + 14); c.lineTo(422 + i * 36.5, TY + 34); c.closePath(); c.fill(); }
    c.fillStyle = C(255, 206, 140, 0.4); c.fillRect(398, TY - 4, 304, 5);
  }
  const mother = (c, t, o = {}) => fig(c, t, o.x === undefined ? MX : o.x, FY, 0.8, { kind: 'robe', top: 'bun', face: -1, arm: o.arm === undefined ? 24 : o.arm, head: o.head || 0, sit: o.sit || 0, lean: o.lean || 0, trim: ACC, warm: o.warm || 0, walk: o.walk || 0, phase: o.phase || 0 });
  const daughter = (c, t, o = {}) => fig(c, t, o.x === undefined ? DX : o.x, FY, 0.7, { kind: 'gown', top: 'bare', face: 1, arm: o.arm === undefined ? 30 : o.arm, head: o.head || 0, trim: ROSE, warm: o.warm || 0, walk: o.walk || 0, phase: o.phase || 0, seed: 3 });
  const mhand = (x, arm, sit = 0, s = 0.8, y = FY) => [x - (24 + Math.cos(arm * D) * 116) * s, y + (-250 * lerp(1, 0.6, sit) + Math.sin(arm * D) * 116) * s];
  const CUPS = [462, 551, 640], CK = 1.25;
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), come = eout(prog(s, 0.4, 2.6)), lit = ease(prog(s, l1 + 1.6, l1 + 2.6));
      home(c, t, { lamp: 0.4 + 0.6 * lit, swing: 0.5 });
      const ks = CUPS.map((x, i) => ease(prog(s, 1.0 + i * 1.5, 1.6 + i * 1.5))), busy = ks[2] < 1 ? 1 : 0;
      daughter(c, t, { x: lerp(212, DX, come), walk: come < 1 ? 1 : 0, phase: s * 6, arm: 34 + Math.sin(s * 1.3) * 5 });
      mother(c, t, { arm: busy ? 22 + Math.sin(s * 4.2) * 16 : lerp(22, 40, lit), head: busy ? 8 : 0, warm: 0.4 * lit });
      table(c); CUPS.forEach((x, i) => { cup(c, x, TY - 3, CK, { a: ks[i] }); steam(c, t, x, TY - 46, ks[i] * lit); });
    },
    p2(c, t, s, d) {
      const k = ease(prog(s, 0, 2.4)), z = lerp(1, 1.3, k), wk = prog(s, 1.0, d - 2.6), put = ease(prog(s, d - 2.4, d - 1.2)), mx = lerp(800, 520, ease(wk)), arm = lerp(16, 40, put);
      c.translate(540, 800); c.scale(z, z); c.translate(-540, -lerp(800, 1100, k));
      home(c, t, { lamp: 0.6, swing: 0.4, cel: 0.3 + 0.7 * k, n: 7 + put, hatch: 1, hglow: 0.7 });
      daughter(c, t, { arm: 40, head: 8 }); table(c); CUPS.forEach((x) => cup(c, x, TY - 3, CK));
      fig(c, t, mx, CY, 0.68, { kind: 'robe', top: 'bun', face: -1, arm, head: 10, trim: ACC, walk: wk > 0 && wk < 1 ? 1 : 0, phase: s * 6 });
      if (put < 1) { const [hx, hy] = mhand(mx, arm, 0, 0.68, CY), it = ITEMS[7]; item(c, { x: lerp(hx - 6, it.x, put), y: lerp(hy + 22, it.y, put), k: it.k }, 1 - put, 0); }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), sp = ease(prog(s, 0.4, 1.6)), jolt = ease(prog(s, l1 - 0.2, l1 + 0.4)), fall = prog(s, l1 + 0.3, l1 + 1.4), hush = ease(prog(s, l2 - 0.3, l2 + 1.0));
      home(c, t, { lamp: 1 - 0.5 * hush, swing: 1 - hush });
      daughter(c, t, { x: lerp(DX, DX + 34, sp), walk: sp > 0 && sp < 1 ? 1 : 0, phase: s * 6, arm: lerp(34, -24 + Math.sin(s * 4) * 9 * (1 - hush), sp), head: -6 * sp });
      mother(c, t, { arm: lerp(lerp(24, 4, jolt), 50, hush), head: lerp(0, 12, hush) });
      table(c); cup(c, CUPS[0], TY - 3, CK); cup(c, CUPS[1], TY - 3, CK); steam(c, t, CUPS[0], TY - 46, 1 - hush); steam(c, t, CUPS[1], TY - 46, 1 - hush);
      if (fall < 1) { const u = clamp((fall - 0.4) / 0.6); c.save(); c.translate(lerp(CUPS[2], 724, fall), TY - 3 + u * u * (FY - TY + 3) - 18); c.rotate(u * 2.6); cup(c, 0, 18, CK, { crack: u }); c.restore(); }
      else { const b = prog(s, l1 + 1.4, l1 + 2.0); glow(c, 724, FY - 6, 170, PORC, 0.5 * (1 - b)); shards(c, 724, FY, 0.4 + 0.6 * eout(b), 1); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), bend = ease(prog(s, 0.3, 1.5)), up = ease(prog(s, 1.7, 2.7)), look = Math.sin(prog(s, 2.5, l1 - 0.1) * Math.PI), sit = ease(prog(s, l1 - 0.3, l1 + 1.0)), mend = ease(prog(s, l1 + 1.3, Math.max(l1 + 2.6, l2 - 0.3))), hear = ease(prog(s, l2 + 0.2, l2 + 1.6));
      home(c, t, { lamp: 0.5 + 0.5 * mend, swing: mend, hatch: 1 - sit, hglow: 0.5 + 0.5 * look, cel: 0.3 + 0.45 * look * (1 - sit) });
      daughter(c, t, { x: lerp(DX + 34, DX + 56, hear), arm: lerp(64, -14 + Math.sin(s * 3.4) * 12, hear), head: lerp(12, -6, hear), warm: 0.7 * hear });
      const mx = lerp(MX, MX - 22, sit), arm = lerp(lerp(24, 76, bend * (1 - up)), 30, sit), ms = 0.42 * sit, [hx, hy] = mhand(mx, arm, ms);
      mother(c, t, { x: mx, arm, sit: ms, lean: 24 * bend * (1 - up), head: 10 * look + 8 * sit * (1 - hear), warm: 0.6 * mend });
      table(c); cup(c, CUPS[0], TY - 3, CK); cup(c, CUPS[1], TY - 3, CK);
      const px = lerp(lerp(724, hx, up), CUPS[2], sit), py = lerp(lerp(FY, hy + 14, up), TY - 3, sit);
      shards(c, px, py, lerp(1, 0.5, up) * (1 - mend), 1 - mend); cup(c, CUPS[2], TY - 3, CK, { a: mend, gold: mend });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), day = ease(prog(s, 0, 2.6)), live = ease(prog(s, l1 - 0.2, l1 + 1.2)), fl = ease(prog(s, l1 + 0.6, Math.max(l1 + 2.2, l2 - 0.6))), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) room(c, t, s, day, live, fl);
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // la stanza del mattino: la botola aperta, le cose della cantina con il filo d'oro, la tazza riparata e il fiore
  function room(c, t, s, day, live, fl) {
    home(c, t, { day, lamp: 1 - 0.55 * day, hatch: 1, hglow: 0.6, cel: 0.4 + 0.5 * live, gold: live, n: 8 });
    daughter(c, t, { x: DX + 56, arm: -8 + Math.sin(t * 3) * 14 * live, head: -6, warm: 0.6 });
    mother(c, t, { x: MX - 22, sit: 0.42, arm: lerp(30, 6, fl) + Math.sin(t * 2.2) * 6 * live, head: -4, warm: 0.6 });
    table(c); cup(c, CUPS[0], TY - 3, CK); cup(c, CUPS[1], TY - 3, CK); steam(c, t, CUPS[0], TY - 46, live); steam(c, t, CUPS[1], TY - 46, live);
    flower(c, t, CUPS[2], TY - 34, fl); cup(c, CUPS[2], TY - 3, CK, { gold: 1 });
  }
  // finale: la casa vista da più lontano nel mattino, il giardino che fiorisce ai lati, le scintille d'oro che salgono
  function finale(c, t, s) {
    const z = 1.3 - ease(prog(s, 0, 5.5)) * 0.4, up = ease(prog(s, 0.2, 2.6)) * 190;
    c.save(); c.translate(540, 800 - up); c.scale(z, z); c.translate(-lerp(600, 540, ease(prog(s, 0, 5.5))), -800);
    room(c, t, s, 1, 1, 1);
    GARDEN.forEach((f, i) => { const k = ease(prog(s, 1.0 + (i % 6) * 0.3, 3.4 + (i % 6) * 0.3)); if (k <= 0) return; const h = f.h * k, x = f.x + Math.sin(t * 1.2 + f.p) * 4; c.strokeStyle = C(120, 172, 120, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(f.x, FY); c.quadraticCurveTo(f.x, FY - h * 0.6, x, FY - h); c.stroke(); c.fillStyle = col(i % 2 ? ROSE : [255, 232, 190], 0.95); for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i; c.beginPath(); c.arc(x + Math.cos(a) * 7 * k, FY - h + Math.sin(a) * 7 * k, 6 * k, 0, TAU); c.fill(); } });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, GOLD, 0.5 * al); c.fillStyle = C(255, 236, 190, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: una tazza. b la fa apparire e la incrina; lit trasforma la crepa in un filo d'oro e fa crescere il fiore; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const yb = y - 60 * s, k = 6.2 * s;
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = col(GOLD, 0.6 * ghost); c.lineWidth = 3; cupPath(c, x, yb, k); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) glow(c, x, yb - 130 * s, 560 * s, [255, 214, 150], 0.45 * lit);
    if (lit > 0) flower(c, t, x, yb - 150 * s, lit, 1.55 * s);
    cup(c, x, yb, k, { a: clamp(b * 1.5), crack: clamp((b - 0.35) / 0.4), gold: lit });
    if (lit > 0) for (let i = 0; i < 10; i++) { const u = (t * 0.16 + i / 10) % 1, px = x + Math.sin(i * 2.4 + t * 0.5) * (50 + u * 150) * s, py = yb - 120 * s - u * 240 * s, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 30 * s, GOLD, 0.55 * al); c.fillStyle = C(255, 240, 206, 0.95 * al); c.beginPath(); c.arc(px, py, 4.5 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
