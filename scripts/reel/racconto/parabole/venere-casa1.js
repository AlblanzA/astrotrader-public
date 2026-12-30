/* Parabola di Venere in casa 1 — «La ragazza delle maschere».
   Scene proprie: p1 la fiera di notte e una maschera per ogni cliente, p2 la parete delle maschere e il volto che manca,
   p3 il bambino davanti alla bancarella, p4 la maschera tolta, p5 il mattino e la gente che torna, cta le maschere che salgono nel cielo.
   Motivo: una maschera che si scosta e lascia vedere un volto di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, ACC, sc, lin, sky, glow, stars, moon, chart, nightSky, fig, o2, off2 } = A;
  const R = rng(101), PALE = [232, 220, 196], MOODS = ['smile', 'quiet', 'stern', 'laugh', 'sad'];
  const LAN = Array.from({ length: 8 }, (_, i) => ({ x: 15 + i * 150, p: R() * TAU }));
  const WALLM = [[-170, -440, 'smile'], [0, -455, 'quiet'], [170, -440, 'stern'], [-205, -300, 'laugh'], [205, -300, 'sad']];
  const UP = Array.from({ length: 9 }, (_, i) => ({ x: 120 + R() * 840, v: 40 + R() * 50, p: R(), m: MOODS[i % 5], r: 30 + R() * 16 }));
  function mask(c, x, y, r, mood, a = 1, rot = 0, sx = 1) {
    if (a <= 0 || Math.abs(sx) < 0.03) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, 1); c.globalAlpha *= clamp(a);
    c.fillStyle = C(PALE[0], PALE[1], PALE[2]); c.beginPath(); c.ellipse(0, 0, r * 0.78, r, 0, 0, TAU); c.fill();
    c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.9); c.lineWidth = Math.max(2, r * 0.07); c.stroke();
    c.fillStyle = C(INK[0], INK[1], INK[2]);
    for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * r * 0.32, -r * 0.2, r * 0.17, mood === 'laugh' ? r * 0.06 : r * 0.1, mood === 'stern' ? k * 0.35 : mood === 'sad' ? -k * 0.3 : 0, 0, TAU); c.fill(); }
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = Math.max(2.5, r * 0.08); c.lineCap = 'round'; c.beginPath();
    if (mood === 'smile') c.arc(0, r * 0.22, r * 0.34, 0.25, Math.PI - 0.25);
    else if (mood === 'laugh') { c.arc(0, r * 0.2, r * 0.4, 0.1, Math.PI - 0.1); c.closePath(); }
    else if (mood === 'quiet') { c.moveTo(-r * 0.22, r * 0.45); c.lineTo(r * 0.22, r * 0.45); }
    else c.arc(0, r * 0.72, r * 0.34, Math.PI + 0.35, TAU - 0.35);
    if (mood === 'laugh') c.fill(); else c.stroke();
    c.fillStyle = C(ACC[0], ACC[1], ACC[2], 0.55); for (const k of [-1, 1]) { c.beginPath(); c.arc(k * r * 0.5, r * 0.2, r * 0.1, 0, TAU); c.fill(); }
    c.restore();
  }
  function lanterns(c, t, y, on) {
    c.strokeStyle = C(255, 200, 130, 0.3); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-60, y - 30); for (let i = 0; i < 8; i++) c.quadraticCurveTo(15 + i * 150, y + 40, 90 + i * 150, y - 30); c.stroke();
    for (const l of LAN) { const ly = y + 5 + Math.sin(t * 1.1 + l.p) * 3, f = 0.75 + 0.25 * Math.sin(t * 3 + l.p * 5); if (on > 0) glow(c, l.x, ly + 26, 120, AMBER, 0.32 * f * on);
      c.fillStyle = C(Math.round(lerp(40, 255, on)), Math.round(lerp(34, 196, on)), Math.round(lerp(40, 110, on))); c.beginPath(); c.ellipse(l.x, ly + 26, 17, 24, 0, 0, TAU); c.fill(); c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(l.x - 9, ly - 2, 18, 7); c.fillRect(l.x - 9, ly + 47, 18, 6); }
  }
  function sparks(c, t, x, y, a, n = 7) { for (let i = 0; i < n; i++) { const u = (t * 0.35 + i / n) % 1, px = x + Math.sin(i * 2.4 + t) * 90, py = y - u * 220; glow(c, px, py, 26, ACC, 0.5 * a * (1 - u)); c.fillStyle = C(255, 236, 214, 0.9 * a * (1 - u)); c.beginPath(); c.arc(px, py, 3.2, 0, TAU); c.fill(); } }
  // la fiera: cielo, tende lontane, filo di lanterne, terreno; day 0..1 porta il mattino
  function fair(c, t, dx = 0, day = 0) {
    if (day > 0) { sky(c, C(Math.round(lerp(6, 60, day)), Math.round(lerp(8, 70, day)), Math.round(lerp(26, 130, day))), C(Math.round(lerp(16, 214, day)), Math.round(lerp(22, 140, day)), Math.round(lerp(62, 120, day))), C(Math.round(lerp(30, 255, day)), Math.round(lerp(34, 214, day)), Math.round(lerp(86, 160, day)))); stars(c, t, 1 - day, -dx); } else nightSky(c, t, -dx);
    if (day < 0.9) moon(c, 220, 330, 78, 0.95 * (1 - day));
    for (let i = 0; i < 5; i++) { const x = 60 + i * 250 - dx * 0.5, h = 150 + (i % 2) * 50; c.fillStyle = C(Math.round(lerp(10, 70, day)), Math.round(lerp(12, 50, day)), Math.round(lerp(34, 80, day))); c.beginPath(); c.moveTo(x - 110, 1250); c.lineTo(x - 110, 1250 - h); c.lineTo(x, 1250 - h - 80); c.lineTo(x + 110, 1250 - h); c.lineTo(x + 110, 1250); c.closePath(); c.fill(); if (day < 1) glow(c, x, 1250 - h * 0.5, 90, AMBER, 0.16 * (1 - day) * (0.7 + 0.3 * Math.sin(t * 2 + i))); }
    lanterns(c, t, 560, 1 - day);
    c.fillStyle = C(Math.round(lerp(5, 30, day)), Math.round(lerp(6, 22, day)), Math.round(lerp(16, 40, day))); c.fillRect(-200, 1250, W + 400, 900); c.fillStyle = C(255, 200, 130, 0.12); c.fillRect(-200, 1250, W + 400, 3);
  }
  // la bancarella: tavola con le maschere appese, pali, tenda a strisce, banco; `dentro` disegna chi sta dietro il banco
  function stall(c, t, x, y, o, dentro) {
    const day = o.day || 0, w = 300, top = y - 600;
    c.fillStyle = C(Math.round(lerp(10, 40, day)), Math.round(lerp(12, 30, day)), Math.round(lerp(34, 52, day))); c.fillRect(x - w + 30, top + 110, 2 * w - 60, 340);
    c.strokeStyle = C(255, 200, 130, 0.16); c.lineWidth = 2; c.strokeRect(x - w + 30, top + 110, 2 * w - 60, 340);
    if (o.masks !== 0) WALLM.forEach(([dx, dy, m], i) => { glow(c, x + dx, y + dy, 80, PALE, 0.1 + 0.05 * Math.sin(t * 1.3 + i)); mask(c, x + dx, y + dy + Math.sin(t * 1.2 + i * 1.7) * 3, 47, m, o.dim === undefined ? 0.9 : o.dim, Math.sin(t * 0.9 + i) * 0.05 * (1 + (o.wob || 0) * 4)); });
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(x - w, top, 16, 600); c.fillRect(x + w - 16, top, 16, 600);
    for (let i = 0; i < 8; i++) { const ww = (2 * w + 40) / 8, x0 = x - w - 20 + i * ww; c.fillStyle = i % 2 ? C(Math.round(ACC[0] * 0.5), Math.round(ACC[1] * 0.4), Math.round(ACC[2] * 0.45)) : C(18, 16, 40); c.beginPath(); c.moveTo(x0, top - 40); c.lineTo(x0 + ww, top - 40); c.lineTo(x0 + ww, top + 70); c.quadraticCurveTo(x0 + ww / 2, top + 112 + Math.sin(t * 1.6 + i) * 5, x0, top + 70); c.closePath(); c.fill(); }
    c.strokeStyle = C(255, 200, 130, 0.35); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w - 20, top - 40); c.lineTo(x + w + 20, top - 40); c.stroke();
    if (dentro) dentro();
    c.fillStyle = C(Math.round(lerp(7, 26, day)), Math.round(lerp(8, 20, day)), Math.round(lerp(22, 36, day))); c.fillRect(x - w - 10, y - 150, 2 * w + 20, 150);
    c.fillStyle = C(255, 200, 130, 0.3); c.fillRect(x - w - 10, y - 150, 2 * w + 20, 4);
  }
  // la ragazza: mood = maschera sul volto, flip = giro della maschera quando cambia, off 0..1 = la maschera scende nella mano
  function girl(c, t, x, o) {
    const f = o.face || 1, off = o.off || 0, arm = o.arm === undefined ? 30 : o.arm;
    fig(c, t, x, 1252, 1.0, { kind: 'gown', top: 'bun', face: f, arm, head: o.head || 0, trim: ACC, warm: o.warm || 0 });
    const hx = x + f * 16, hy = 932, ax = x + f * (24 + Math.cos(arm * D) * 116), ay = 1002 + Math.sin(arm * D) * 116;
    if (off > 0) glow(c, hx, hy, 130, ACC, 0.35 * off);
    if (o.mood) mask(c, lerp(hx, ax, off), lerp(hy, ay, off), 42, o.mood, 1, f * off * 0.5, o.flip === undefined ? 1 : o.flip);
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), sw = prog(s, l1 + 1.9, l1 + 2.5), mood = sw < 0.5 ? 'smile' : 'quiet';
      fair(c, t, s * 6);
      stall(c, t, 640, 1250, {}, () => girl(c, t, 640, { face: -1, arm: -8 + Math.sin(s * 1.4) * 8, mood, flip: sw > 0 && sw < 1 ? Math.abs(1 - 2 * sw) : 1 }));
      const b1 = eout(prog(s, 0.4, 2.6)), out1 = ease(prog(s, l1 + 0.2, l1 + 2.0));
      if (out1 < 1) fig(c, t, lerp(lerp(-160, 215, b1), -220, out1), 1252, 0.98, { kind: 'robe', top: 'cap', arm: 40, face: out1 > 0 ? -1 : 1, walk: b1 < 1 || out1 > 0 ? 1 : 0, phase: s * 6 });
      const b2 = eout(prog(s, l1 + 1.6, l1 + 3.4));
      if (b2 > 0) fig(c, t, lerp(-180, 215, b2), 1252, 1.04, { kind: 'robe', top: 'hat', beard: true, arm: 62, hold: 'staff', walk: b2 < 1 ? 1 : 0, phase: s * 5 });
      const ad = prog(s, 2.4, 3.4) * (1 - prog(s, l1, l1 + 0.6)) + prog(s, l1 + 3.4, l1 + 4.4);
      if (ad > 0) sparks(c, t, 420, 900, ad);
    },
    p2(c, t, s, d) {
      const z = 1 + ease(prog(s, 0, d)) * 0.22, hang = ease(prog(s, 0.5, 2.2)), lost = ease(prog(s, d * 0.5, d * 0.5 + 1.6));
      c.translate(620, 950); c.scale(z, z); c.translate(-620, -950);
      nightSky(c, t, 0); c.fillStyle = C(10, 11, 32); c.fillRect(-300, 420, W + 600, 830);
      c.strokeStyle = C(255, 200, 130, 0.08); c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-240 + i * 190, 420); c.lineTo(-240 + i * 190, 1250); c.stroke(); }
      c.fillStyle = C(5, 6, 16); c.fillRect(-300, 1250, W + 600, 900); c.fillStyle = C(255, 200, 130, 0.12); c.fillRect(-300, 1250, W + 600, 3);
      const fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 2.3); glow(c, 150, 1040, 330, AMBER, 0.34 * fl * (1 - lost * 0.5));
      c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(70, 1120, 170, 14); c.fillRect(90, 1134, 12, 116); c.fillRect(208, 1134, 12, 116); c.fillRect(140, 1060, 22, 60); c.fillStyle = C(255, 214, 150); c.beginPath(); c.ellipse(151, 1044, 7, 15 * fl, 0, 0, TAU); c.fill();
      WALLM.forEach(([dx, dy, m], i) => { if (i === 0 && hang < 1) return; glow(c, 720 + dx, 1250 + dy, 80, PALE, 0.08); mask(c, 720 + dx, 1250 + dy, 47, m, 0.85 - lost * 0.35, Math.sin(t * 0.8 + i) * 0.04); });
      c.setLineDash([10, 10]); c.strokeStyle = C(ACC[0], ACC[1], ACC[2], (0.25 + 0.6 * lost) * (0.7 + 0.3 * Math.sin(t * 2.6))); c.lineWidth = 3.5; c.beginPath(); c.ellipse(720, 1075, 39, 50, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      const arm = lerp(lerp(-10, -52, hang), 84, ease(prog(s, 2.4, 3.6)));
      girl(c, t, 420, { face: 1, arm: lerp(arm, -78, lost), head: lost * 16 });
      if (hang < 1) { const ax = 444 + Math.cos(arm * D) * 116, ay = 1002 + Math.sin(arm * D) * 116; mask(c, lerp(ax + 30, 720 + WALLM[0][0], hang), lerp(ay, 1250 + WALLM[0][1], hang), 44, 'smile', 1, (1 - hang) * 0.4); }
      if (lost > 0) glow(c, 436, 932, 110, ACC, 0.2 * lost);
      c.fillStyle = C(4, 5, 14, 0.32 * lost); c.fillRect(-300, 0, W + 600, 2200);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), walk = eout(prog(s, 0.2, l1 - 0.4)), going = 1 - prog(walk, 0.92, 1), look = ease(prog(s, l1, l1 + 0.8)) * (1 - ease(prog(s, l1 + 2.2, l1 + 3.0))), ask = ease(prog(s, l2, l2 + 0.8));
      fair(c, t, s * 4);
      stall(c, t, 640, 1250, { wob: look }, () => girl(c, t, 640, { face: -1, arm: 30, mood: 'smile', head: ask * 8 }));
      fig(c, t, lerp(-120, 225, walk), 1252, 0.62, { kind: 'tunic', top: 'cap', walk: going, phase: s * 8, arm: lerp(70, -50, look), head: -look * 22 - ask * 12 });
      if (ask > 0) glow(c, 250, 1000, 180, ACC, 0.22 * ask);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), seek = prog(s, 1.0, l1 - 0.6), off = ease(prog(s, l1 + 1.4, l1 + 2.6)), joy = ease(prog(s, l2, l2 + 0.8));
      c.translate(540, 1100); c.scale(1.18, 1.18); c.translate(-540, -1100);
      fair(c, t, 20);
      const k = Math.min(4, Math.floor(seek * 5)), fr = (seek * 5) % 1, flip = seek > 0 && seek < 1 ? Math.abs(1 - 2 * fr) : 1;
      stall(c, t, 640, 1250, { dim: 0.5 }, () => girl(c, t, 640, { face: -1, arm: lerp(20, 50, off), mood: ['smile', 'quiet', 'stern', 'laugh', 'smile'][k], flip, off, head: lerp(0, -6, off) + (seek > 0 && seek < 1 ? Math.sin(s * 9) * 3 : 0), warm: off * 0.7 }));
      fig(c, t, 235, 1252, 0.62, { kind: 'tunic', top: 'cap', arm: lerp(70, -60, joy), head: -14, walk: joy * 0.6, phase: s * 9 });
      if (joy > 0) sparks(c, t, 430, 1040, joy, 9);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), day = ease(prog(s, 0, 2.5)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        fair(c, t, 0, day);
        stall(c, t, 640, 1250, { day }, () => girl(c, t, 640, { face: -1, arm: -10 + Math.sin(s * 2) * 14, warm: 0.5 * day }));
        [['robe', 'cap', 0.98, 0], ['robe', 'hat', 1.04, 1.3], ['tunic', 'cap', 0.62, 2.4], ['gown', 'scarf', 0.96, 3.4]].forEach(([kind, top, sz, dl], i) => { const a = eout(prog(s, l1 - 1.2 + dl, l1 + 1.4 + dl)); if (a > 0) fig(c, t, lerp(-160 - i * 40, 250 - i * 95, a), 1252 + i * 6, sz, { kind, top, beard: i === 1, walk: a < 1 ? 1 : 0, phase: s * (5 + i), arm: 50, seed: i }); });
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la bancarella al mattino, la ragazza a viso scoperto, le maschere che salgono nel cielo e si sciolgono
  function finale(c, t, s) {
    const z = 1.22 - ease(prog(s, 0, 9)) * 0.3, up = ease(prog(s, 0.4, 3.2)) * 210;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    fair(c, t, 0, 1);
    stall(c, t, 640, 1250, { day: 1, masks: 0 }, () => girl(c, t, 640, { face: -1, arm: -30 + Math.sin(t * 2.2) * 16, warm: 0.6 }));
    fig(c, t, 235, 1252, 0.62, { kind: 'tunic', top: 'cap', arm: -50 + Math.sin(t * 2.2 + 1) * 14 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1000 - u * 900, x = m.x + Math.sin(t * 0.6 + m.p * TAU) * 40; mask(c, x, y, m.r, m.m, 0.7 * Math.sin(u * Math.PI), Math.sin(t * 0.8 + m.p * TAU) * 0.3); }
  }
  // motivo: una maschera che si scosta (lit) e lascia vedere un volto di luce; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const cy = y - 250 * s, r = 190 * s;
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3; c.beginPath(); c.ellipse(x, cy, r * 0.78, r, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) { glow(c, x, cy, r * 2.6, [255, 214, 160], 0.55 * lit); c.fillStyle = C(255, 232, 196, 0.9 * lit); c.beginPath(); c.ellipse(x, cy, r * 0.62, r * 0.82, 0, 0, TAU); c.fill(); }
    mask(c, x + lit * r * 1.25, cy + lit * r * 0.5, r, 'quiet', clamp(b * 1.5), lit * 0.45);
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
