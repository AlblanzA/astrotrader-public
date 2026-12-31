/* Parabola di Venere in casa 3 — «La ragazza delle lettere».
   Scene proprie: p1 il vicolo di notte, il balcone dello scrittoio e le lettere che volano oltre i tetti; p2 la finestra chiusa di fronte e il filo vuoto;
   p3 la notte dei fogli appallottolati; p4 l'alba, il biglietto di due parole appeso al filo e la corda tirata; p5 la sera, il pane che torna sul filo
   e la finestra aperta; cta il vicolo da lontano con i biglietti che vanno e vengono. Motivo: due case unite da un filo su cui scorre un biglietto di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(303), PAPER = [255, 240, 208], LAMP = [255, 196, 120];
  const LX = 330, RX = 750, BY = 930, GX = 270, GY = 1250, P1 = [352, 668], P2 = [752, 668], WX = 786, WY = 610, WW = 124, WH = 200;
  const ROOFS = Array.from({ length: 8 }, (_, i) => ({ x: 318 + i * 54 + R() * 14, w: 56 + R() * 30, h: 40 + R() * 130, lit: R() > 0.45, p: R() * TAU }));
  const BRK = Array.from({ length: 44 }, () => ({ x: R(), y: R(), w: 22 + R() * 30 }));
  const UP = Array.from({ length: 16 }, () => ({ x: 120 + R() * 840, v: 28 + R() * 40, p: R(), r: R() * TAU }));
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const col = (a, al = 1) => C(a[0], a[1], a[2], al);
  // il vicolo: cielo (warm = alba o sera), luna, tetti lontani con qualche finestra accesa, selciato
  function alley(c, t, o = {}) {
    const w = o.warm || 0;
    sky(c, col(mix([6, 8, 26], [40, 34, 84], w)), col(mix([16, 22, 62], [128, 84, 124], w)), col(mix([30, 34, 86], [244, 164, 118], w)));
    stars(c, t, clamp(1 - w * 0.85), -(o.dx || 0)); moon(c, o.moonX || 540, o.moonY || 300, 62, 0.95 * (1 - w * 0.75));
    if (w > 0) glow(c, 540, 1240, 640, [255, 186, 120], 0.36 * w);
    for (const r of ROOFS) {
      const y = GY - 250 - r.h; c.fillStyle = col(mix([9, 11, 30], [30, 26, 58], w)); c.beginPath(); c.moveTo(r.x - r.w / 2, GY); c.lineTo(r.x - r.w / 2, y); c.lineTo(r.x, y - 34); c.lineTo(r.x + r.w / 2, y); c.lineTo(r.x + r.w / 2, GY); c.closePath(); c.fill();
      if (r.lit) { c.fillStyle = col(LAMP, 0.55 * (1 - w * 0.5) * (0.7 + 0.3 * Math.sin(t * 1.1 + r.p))); c.fillRect(r.x - 7, y + 26, 14, 20); }
    }
    c.fillStyle = C(5, 6, 16); c.fillRect(-240, GY, W + 480, 950); c.fillStyle = C(255, 200, 130, 0.14); c.fillRect(-240, GY, W + 480, 3);
  }
  // le due case: a sinistra la porta accesa e il balcone, a destra la finestra con le imposte (open), la luce dietro (rlight) e la sorella (sis)
  function houses(c, t, o = {}) {
    const lamp = o.lamp === undefined ? 1 : o.lamp, open = o.open || 0, rl = o.rlight || 0, w = o.warm || 0, fl = 0.92 + 0.08 * Math.sin(t * 7) * Math.sin(t * 4.3);
    c.fillStyle = col(mix([13, 15, 40], [30, 26, 54], w)); c.fillRect(-240, 420, LX + 240, GY - 420); c.beginPath(); c.moveTo(-240, 424); c.lineTo(LX + 30, 424); c.lineTo(LX - 70, 330); c.lineTo(-240, 330); c.closePath(); c.fill();
    c.fillStyle = col(mix([15, 17, 44], [34, 28, 58], w)); c.fillRect(RX, 470, 1320 - RX, GY - 470); c.beginPath(); c.moveTo(RX - 30, 474); c.lineTo(1320, 474); c.lineTo(1320, 380); c.lineTo(RX + 70, 380); c.closePath(); c.fill();
    c.strokeStyle = col(ACC, 0.4); c.lineWidth = 4; c.beginPath(); c.moveTo(-240, 424); c.lineTo(LX + 30, 424); c.moveTo(RX - 30, 474); c.lineTo(1320, 474); c.stroke(); c.strokeStyle = col(ACC, 0.22); c.lineWidth = 3; c.beginPath(); c.moveTo(LX, 428); c.lineTo(LX, GY); c.moveTo(RX, 478); c.lineTo(RX, GY); c.stroke();
    c.strokeStyle = C(255, 206, 150, 0.08); c.lineWidth = 3; BRK.forEach((b, i) => { const x = i % 2 ? 66 + b.x * 220 : RX + 24 + b.x * 220, y = 500 + b.y * 720; c.beginPath(); c.moveTo(x, y); c.lineTo(x + b.w, y); c.stroke(); });
    // la porta dietro il balcone
    c.fillStyle = C(3, 4, 12); c.beginPath(); c.moveTo(196, BY); c.lineTo(196, 700); c.quadraticCurveTo(256, 628, 316, 700); c.lineTo(316, BY); c.closePath(); c.fill();
    if (lamp > 0) { glow(c, 256, 800, 340, LAMP, 0.32 * lamp * fl); c.fillStyle = col(LAMP, 0.8 * lamp * fl); c.fill(); }
    c.fillStyle = C(6, 7, 20); c.fillRect(150, BY, 262, 16); c.beginPath(); c.moveTo(LX, BY + 16); c.lineTo(LX + 74, BY + 16); c.lineTo(LX, BY + 78); c.closePath(); c.fill();
    // la finestra di fronte
    c.fillStyle = C(3, 4, 12); c.fillRect(WX, WY, WW, WH);
    if (rl > 0 && open > 0) { glow(c, WX + WW / 2, WY + WH / 2, 320, LAMP, 0.34 * rl * open); c.fillStyle = col(LAMP, 0.82 * rl * open); c.fillRect(WX, WY, WW, WH); }
    if (o.sis > 0) { c.save(); c.beginPath(); c.rect(WX, WY, WW, WH); c.clip(); c.globalAlpha *= clamp(o.sis); fig(c, t, WX + WW / 2 + 8, WY + WH + 150, 0.8, { kind: 'robe', top: 'scarf', face: -1, arm: -52 + Math.sin(t * 3.4) * 16 * (o.wave || 0), warm: 0.5, seed: 4 }); c.restore(); }
    const lw = (WW / 2) * Math.cos(open * 84 * D);
    for (const k of [0, 1]) { const x = k ? WX + WW - lw : WX; c.fillStyle = col(mix([22, 26, 56], [46, 40, 70], w)); c.fillRect(x, WY, lw, WH); for (let i = 1; i < 9; i++) { const y = WY + i * WH / 9; c.strokeStyle = rl > 0 ? col(LAMP, 0.2 + 0.7 * rl * (1 - open)) : col(ACC, 0.22); c.lineWidth = 3; c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x + lw - 4, y); c.stroke(); } }
    c.strokeStyle = col(ACC, 0.5); c.lineWidth = 3; c.strokeRect(WX, WY, WW, WH); c.fillStyle = C(6, 7, 20); c.fillRect(WX - 14, WY + WH, WW + 28, 12);
  }
  // il filo a carrucola fra il balcone e la finestra: at(u) è il punto del tratto basso dove si appende qualcosa
  const at = (u, t, sw = 0) => [lerp(P1[0], P2[0], u), lerp(P1[1], P2[1], u) + 16 + Math.sin(u * Math.PI) * (32 + Math.sin(t * 1.3) * 3 + sw)];
  function rope(c, t, o = {}) {
    const sw = o.sway || 0, spin = o.spin || 0; c.lineCap = 'round'; c.strokeStyle = C(214, 204, 184, 0.6); c.lineWidth = 2.6;
    for (const k of [0, 1]) { c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(P1[0], P2[0], u), y = k ? at(u, t, sw)[1] : lerp(P1[1], P2[1], u) - 12 + Math.sin(u * Math.PI) * (20 + Math.sin(t * 1.3) * 3 + sw); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
    for (const [i, p] of [P1, P2].entries()) { c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 7; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + (i ? 14 : -22), p[1] - 30); c.stroke(); c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.arc(p[0], p[1] + 2, 15, 0, TAU); c.fill(); c.strokeStyle = col(GOLD, 0.8); c.lineWidth = 2.5; c.beginPath(); c.arc(p[0], p[1] + 2, 15, 0, TAU); for (let k = 0; k < 3; k++) { const a = spin + k * TAU / 3; c.moveTo(p[0], p[1] + 2); c.lineTo(p[0] + Math.cos(a) * 15, p[1] + 2 + Math.sin(a) * 15); } c.stroke(); }
  }
  // il biglietto appeso con la molletta: a = presenza, lit = quanto è acceso
  function note(c, t, x, y, a, lit = 1, s = 1) {
    if (a <= 0) return; const r = Math.sin(t * 2.2 + x * 0.01) * 0.09; glow(c, x, y + 30 * s, (80 + 14 * Math.sin(t * 3)) * s, PAPER, 0.5 * lit * a);
    c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.globalAlpha *= clamp(a);
    c.fillStyle = col(PAPER, 0.96); c.fillRect(-24, 6, 48, 58); c.strokeStyle = C(120, 92, 96, 0.75); c.lineWidth = 2.6; c.beginPath(); c.moveTo(-14, 26); c.lineTo(12, 26); c.moveTo(-14, 40); c.lineTo(4, 40); c.stroke();
    c.fillStyle = col(GOLD); c.fillRect(-5, -8, 10, 22); c.restore();
  }
  function loaf(c, t, x, y, a) {
    if (a <= 0) return; const r = Math.sin(t * 2 + 1) * 0.07; glow(c, x, y + 44, 110, LAMP, 0.5 * a);
    c.save(); c.translate(x, y); c.rotate(r); c.globalAlpha *= clamp(a); c.strokeStyle = C(214, 204, 184, 0.8); c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-30, 36); c.moveTo(0, 0); c.lineTo(30, 36); c.stroke();
    c.fillStyle = C(206, 140, 72); c.beginPath(); c.ellipse(0, 50, 42, 25, 0, 0, TAU); c.fill(); c.strokeStyle = C(255, 222, 170, 0.9); c.lineWidth = 3; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(i * 18 - 6, 38); c.lineTo(i * 18 + 6, 58); } c.stroke(); c.fillStyle = col(GOLD); c.fillRect(-5, -8, 10, 18); c.restore();
  }
  // la lettera piegata che vola via
  function letter(c, x, y, rot, s, a) {
    if (a <= 0) return; glow(c, x, y, 70 * s, PAPER, 0.5 * a); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = col(PAPER, 0.96 * a); c.fillRect(-28, -18, 56, 36); c.strokeStyle = C(150, 110, 96, 0.85 * a); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-28, -18); c.lineTo(0, 4); c.lineTo(28, -18); c.stroke(); c.restore();
  }
  function ball(c, x, y, i, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col(PAPER, 0.88); c.beginPath(); for (let k = 0; k < 7; k++) { const a = k * TAU / 7, r = 11 + ((i * 7 + k * 5) % 5); if (k) c.lineTo(Math.cos(a) * r, Math.sin(a) * r); else c.moveTo(r, 0); } c.closePath(); c.fill(); c.strokeStyle = C(120, 92, 96, 0.6); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, -3); c.lineTo(2, 2); c.lineTo(7, -4); c.stroke(); c.restore(); }
  // lo scrittoio sul balcone (page = il foglio acceso) e la ringhiera davanti alla ragazza
  function desk(c, t, page = 1) {
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(372, BY - 104); c.lineTo(372, BY); c.stroke();
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(334, BY - 104); c.lineTo(408, BY - 124); c.lineTo(408, BY - 110); c.lineTo(334, BY - 90); c.closePath(); c.fill();
    if (page > 0) { glow(c, 372, BY - 122, 60, PAPER, 0.35 * page); c.fillStyle = col(PAPER, 0.94 * page); c.beginPath(); c.moveTo(346, BY - 112); c.lineTo(398, BY - 126); c.lineTo(398, BY - 134); c.lineTo(346, BY - 120); c.closePath(); c.fill(); }
  }
  function rail(c) {
    c.strokeStyle = col(ACC, 0.5); c.lineWidth = 3; c.beginPath(); for (let x = 162; x <= 402; x += 24) { c.moveTo(x, BY - 84); c.lineTo(x, BY); } c.stroke();
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 9; c.beginPath(); c.moveTo(150, BY - 86); c.lineTo(412, BY - 86); c.stroke(); c.strokeStyle = col(ACC, 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(150, BY - 90); c.lineTo(412, BY - 90); c.stroke();
  }
  const girl = (c, t, o = {}) => fig(c, t, GX, BY, 0.82, { kind: 'gown', top: 'bun', face: 1, arm: o.arm === undefined ? 30 : o.arm, head: o.head || 0, trim: ACC, warm: o.warm || 0 });
  const hand = (arm) => [GX + (24 + Math.cos(arm * D) * 116) * 0.82, BY + (-250 + Math.sin(arm * D) * 116) * 0.82];
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), come = eout(prog(s, 0.5, 3.2)), glad = ease(prog(s, l1, l1 + 1.4)), go = ease(prog(s, l1 + 1.8, l1 + 5.0));
      alley(c, t, { dx: s * 4 }); houses(c, t, {}); rope(c, t);
      girl(c, t, { arm: 48 + Math.sin(s * 5.2) * 7, head: 8 - glad * 10, warm: glad * 0.4 }); desk(c, t); rail(c);
      [['gown', 'scarf', 0.9, 540, 0], ['tunic', 'bare', 0.56, 650, 0.5]].forEach(([kind, top, sz, x, dl], i) => {
        const a = eout(prog(s, 0.5 + dl, 3.2 + dl)), px = lerp(lerp(1180 + i * 60, x, a), 1200 + i * 70, go), mv = a < 1 || (go > 0 && go < 1);
        fig(c, t, px, GY + 2, sz, { kind, top, face: go > 0 ? 1 : -1, arm: go > 0 ? 30 : lerp(40, -46 + Math.sin(s * 3 + i) * 6, a), head: go > 0 ? 0 : -14 * a, walk: mv ? 1 : 0, phase: s * (6 + i), warm: glad * 0.8, seed: i + 2 });
      });
      for (let i = 0; i < 5; i++) { const a0 = 1.6 + i * Math.max(1.6, (d - 4.4) / 4), u = prog(s, a0, a0 + 3.4); if (u > 0 && u < 1) letter(c, lerp(372, 1010, u), lerp(800, 250, u) - Math.sin(u * Math.PI) * 170 + Math.sin(u * 15 + i) * 10, -0.4 + Math.sin(u * 11 + i) * 0.28, lerp(1, 0.4, u), Math.min(1, u * 6) * Math.pow(1 - u, 0.6)); }
    },
    p2(c, t, s, d) {
      const z = 1.1 + ease(prog(s, 0, d)) * 0.2, out = ease(prog(s, d * 0.45, d * 0.45 + 1.6));
      c.translate(560, 760); c.scale(z, z); c.translate(-560, -760);
      alley(c, t, { moonX: 560, moonY: 400, dx: s * 4 }); houses(c, t, { lamp: 0.8, rlight: 0.95 * (1 - out) }); rope(c, t, { sway: Math.sin(s * 0.9) * 7 });
      girl(c, t, { arm: lerp(44, 72, out), head: lerp(-6, 14, out) }); desk(c, t, 0.6); rail(c);
      c.fillStyle = C(4, 5, 14, 0.26 * out); c.fillRect(-300, 0, W + 600, 2200);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), sad = ease(prog(s, l2 + 0.3, l2 + 1.8)), k = prog(s, 0, d);
      alley(c, t, { moonX: lerp(430, 650, k), moonY: 320 - Math.sin(k * Math.PI) * 50, dx: s * 10 }); houses(c, t, { lamp: 0.72 + 0.16 * Math.sin(s * 1.7) }); rope(c, t, { sway: Math.sin(s * 0.7) * 4 });
      girl(c, t, { arm: lerp(48 + Math.sin(s * 6) * 8, 80, sad), head: lerp(8, 22, sad) }); desk(c, t, 1 - sad * 0.5); rail(c);
      for (let i = 0; i < 7; i++) { const a0 = 1.2 + i * (l2 + 1.2 - 1.2) / 7, u = prog(s, a0, a0 + 1.2); if (u <= 0) continue; const gx = 452 + ((i * 67) % 230); ball(c, lerp(396, gx, u), u < 1 ? lerp(800, GY - 12, u * u) - Math.sin(u * Math.PI) * 110 : GY - 12, i, u < 1 ? u * 9 : i); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), w = 0.12 + 0.62 * ease(prog(s, 0, d)), app = ease(prog(s, l1 - 0.2, l1 + 0.7)), pin = ease(prog(s, l2 - 0.1, l2 + 1.2)), pull = ease(prog(s, l2 + 1.4, Math.max(l2 + 3.6, d - 1.3)));
      c.translate(540, 760); c.scale(1.05, 1.05); c.translate(-540, -760);
      alley(c, t, { warm: w, moonX: 600, moonY: 300 + w * 260 }); houses(c, t, { warm: w, lamp: 0.7, rlight: 0.95 * ease(prog(pull, 0.86, 1)) }); rope(c, t, { spin: pull * 16 });
      const arm = lerp(lerp(48 + Math.sin(s * 6) * 6 * (1 - app), -34, pin), -40 + Math.sin(s * 7) * 13 * (pull > 0 && pull < 1 ? 1 : 0), clamp(pull * 8));
      girl(c, t, { arm, head: lerp(8, -6, pin), warm: 0.5 * pull }); desk(c, t, 1 - app); rail(c);
      const [rx, ry] = at(lerp(0.07, 0.94, pull), t), nx = lerp(372, rx, pin), ny = lerp(BY - 190, ry, pin);
      if (pull > 0 && pull < 1) for (let i = 1; i < 6; i++) { const [tx, ty] = at(lerp(0.07, 0.94, clamp(pull - i * 0.03)), t); glow(c, tx, ty + 30, 46, PAPER, 0.16 * (1 - i / 6)); }
      note(c, t, nx, ny, app, 0.7 + 0.3 * pin);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), back = ease(prog(s, 0.5, 3.8)), open = ease(prog(s, l1 - 0.5, l1 + 1.5)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        alley(c, t, { warm: 0.55, moonX: 470, moonY: 330 }); houses(c, t, { warm: 0.55, rlight: 1, open, sis: open, wave: open }); rope(c, t, { spin: -back * 16 });
        girl(c, t, { arm: lerp(24, -36, back), head: -6 * back, warm: 0.5 * back }); desk(c, t, 0.6); rail(c);
        const [x, y] = at(lerp(0.94, 0.09, back), t); loaf(c, t, x, y, 1);
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il vicolo visto da più lontano, le due finestre accese, i biglietti che vanno e vengono sul filo
  function finale(c, t, s) {
    const z = 1.16 - ease(prog(s, 0, 9)) * 0.24, up = ease(prog(s, 0.4, 3.2)) * 150;
    c.save(); c.translate(540, 900 - up); c.scale(z, z); c.translate(-540, -900);
    alley(c, t, { warm: 0.55, moonX: 470, moonY: 330 }); houses(c, t, { warm: 0.55, rlight: 1, open: 1, sis: 1, wave: 1 }); rope(c, t, { spin: t * 2 });
    girl(c, t, { arm: -34 + Math.sin(t * 2) * 12, head: -6, warm: 0.6 }); desk(c, t, 0.6); rail(c);
    for (let i = 0; i < 3; i++) { const u0 = (t * 0.1 + i / 3) % 1, [x, y] = at(lerp(0.07, 0.94, i % 2 ? 1 - u0 : u0), t); note(c, t, x, y, Math.sqrt(Math.sin(u0 * Math.PI)), 1, 0.8); }
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, PAPER, 0.45 * al); c.save(); c.translate(x, y); c.rotate(m.r + t * 0.6); c.fillStyle = col(PAPER, 0.9 * al); c.fillRect(-6, -4, 12, 8); c.restore(); }
  }
  // motivo: due case e un filo. b alza la prima casa, tende il filo e alza la seconda; lit accende le finestre e fa scorrere il biglietto; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const yb = y - 60 * s, hw = 52 * s, hh = 320 * s, gap = 138 * s, ly = yb - hh + 74 * s;
    const tower = (k) => { const cx = x + k * gap; c.beginPath(); c.moveTo(cx - hw, yb); c.lineTo(cx - hw, yb - hh); c.lineTo(cx, yb - hh - 56 * s); c.lineTo(cx + hw, yb - hh); c.lineTo(cx + hw, yb); c.closePath(); };
    const line = (u1) => { c.beginPath(); for (let i = 0; i <= 20; i++) { const u = u1 * i / 20, px = lerp(x - gap + hw, x + gap - hw, u), py = ly + Math.sin(u * Math.PI) * 26 * s; if (i) c.lineTo(px, py); else c.moveTo(px, py); } };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = col(GOLD, 0.6 * ghost); c.lineWidth = 3; tower(-1); c.stroke(); tower(1); c.stroke(); line(1); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) glow(c, x, yb - hh * 0.6, hh * 1.5, [255, 214, 150], 0.45 * lit);
    const ka = [clamp(b * 2.2), clamp((b - 0.62) * 3.4)], ku = clamp((b - 0.2) / 0.5);
    [-1, 1].forEach((k, i) => {
      if (ka[i] <= 0) return; c.save(); c.globalAlpha *= ka[i];
      c.fillStyle = C(Math.round(lerp(12, 40, lit)), Math.round(lerp(13, 34, lit)), Math.round(lerp(34, 58, lit))); tower(k); c.fill(); c.strokeStyle = col(GOLD, 0.9); c.lineWidth = 3.5; tower(k); c.stroke();
      const wx = x + k * gap - 24 * s, wy = yb - hh + 96 * s; c.fillStyle = C(3, 4, 12); c.fillRect(wx, wy, 48 * s, 78 * s); if (lit > 0) { c.fillStyle = C(255, 220, 150, 0.9 * lit); c.fillRect(wx, wy, 48 * s, 78 * s); } c.strokeStyle = col(ACC, 0.8); c.lineWidth = 2.5; c.strokeRect(wx, wy, 48 * s, 78 * s);
      c.restore();
    });
    if (ku > 0) { c.strokeStyle = C(236, 226, 204, 0.9); c.lineWidth = 3; c.lineCap = 'round'; line(ku); c.stroke(); }
    if (ku > 0.2) { const pp = lit > 0 ? 0.5 - 0.5 * Math.cos(t * 0.9) : 0, u = lerp(0.12, 0.88, pp) * Math.min(1, ku / 0.5), px = lerp(x - gap + hw, x + gap - hw, u), py = ly + Math.sin(u * Math.PI) * 26 * s; note(c, t, px, py, clamp(ku * 2), 0.35 + 0.65 * lit, 0.8); }
    if (lit > 0) for (let i = 0; i < 10; i++) { const u = (t * 0.16 + i / 10) % 1, px = x + Math.sin(i * 2.4 + t * 0.5) * (40 + u * 150) * s, py = ly - u * hh * 0.9, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 30 * s, PAPER, 0.55 * al); c.fillStyle = col(PAPER, 0.95 * al); c.beginPath(); c.arc(px, py, 4.5 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
