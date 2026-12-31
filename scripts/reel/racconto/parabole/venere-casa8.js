/* Parabola di Venere in casa 8 — «La sorgente nella roccia».
   Scene proprie: p1 la terra arida al tramonto, la parete di roccia con la fessura e il filo d'acqua che canta nella vasca; p2 la notte, le pietre nella fessura;
   p3 la vasca scura e ferma, i viandanti con le brocche vuote; p4 la vecchia, la pietra tolta, la sorgente che torna a cantare;
   p5 l'alba, il ruscello che scende nella valle e la terra che rinverdisce; cta la valle vista da lontano con le gocce di luce che salgono.
   Motivo: una roccia con la fessura; quando si accende ne scende l'acqua di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(808), AQ = [190, 244, 232], GY = 1250, WX = 500;
  const EDGE = [[640, 1250], [622, 1160], [656, 1050], [636, 940], [684, 830], [664, 710], [722, 610], [786, 548], [880, 520]];
  const CRACK = [[748, 700], [730, 770], [744, 830], [722, 890], [734, 950], [724, 1010], [730, 1050]];
  const FALL = [[726, 960], [716, 1020], [704, 1080], [712, 1140], [702, 1204]];
  const STN = [[728, 1022, 36], [708, 982, 31], [746, 972, 29], [724, 938, 32], [738, 900, 27]].map(([x, y, r], i) => ({ x, y, r, sh: Array.from({ length: 7 }, () => 0.74 + R() * 0.4), rot: R() * TAU, i }));
  const NOTES = Array.from({ length: 16 }, () => ({ v: 0.1 + R() * 0.12, p: R(), w: 40 + R() * 150, q: R() * TAU }));
  const DUST = Array.from({ length: 34 }, () => ({ x: R() * 1500, y: 880 + R() * 380, v: 14 + R() * 30, p: R() * TAU, r: 1.2 + R() * 2 }));
  const GR = Array.from({ length: 40 }, (_, i) => ({ x: 586 - i * 14 - R() * 8, h: 16 + R() * 40, p: R() * TAU, f: R() < 0.3 }));
  const UP = Array.from({ length: 22 }, () => ({ x: 80 + R() * 920, v: 30 + R() * 50, p: R() }));
  const SKY = { night: [[6, 8, 24], [18, 20, 56], [44, 36, 80]], dusk: [[30, 22, 60], [122, 66, 92], [236, 150, 98]], day: [[66, 116, 164], [168, 190, 190], [255, 222, 172]] };
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const path = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  // il paesaggio: cielo (dusk tramonto, day alba), luna, altopiani lontani, terra arida (green = la valle che rinverdisce)
  function land(c, t, o = {}) {
    const dusk = o.dusk || 0, day = o.day || 0, gr = o.green || 0;
    const col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.day[i], day));
    sky(c, C(col[0][0], col[0][1], col[0][2]), C(col[1][0], col[1][1], col[1][2]), C(col[2][0], col[2][1], col[2][2])); stars(c, t, clamp(1 - dusk * 0.65 - day), -(o.dx || 0));
    if (day < 0.9) moon(c, o.moonX || 300, o.moonY || 400, 70, 0.95 * (1 - day) * (1 - dusk * 0.55));
    if (day > 0) glow(c, 120, 1150, 760, [255, 222, 164], 0.42 * day);
    if (dusk > 0) glow(c, 150, 1220, 640, [255, 170, 110], 0.36 * dusk);
    const mc = mix(mix([20, 22, 56], [50, 32, 58], dusk), [52, 78, 88], day); c.fillStyle = C(mc[0], mc[1], mc[2]);
    path(c, [[-260, 1250], [-260, 1040], [10, 1030], [70, 968], [300, 960], [372, 1058], [540, 1076], [700, 1250]]); c.closePath(); c.fill();
    const m2 = mix(mix([14, 15, 42], [38, 24, 44], dusk), [40, 62, 68], day); c.fillStyle = C(m2[0], m2[1], m2[2]);
    path(c, [[-260, 1250], [-260, 1150], [150, 1140], [200, 1100], [420, 1104], [470, 1160], [700, 1250]]); c.closePath(); c.fill();
    const gc = mix(mix(mix([8, 7, 16], [22, 15, 20], dusk), [26, 22, 22], day), [14, 30, 26], gr); c.fillStyle = C(gc[0], gc[1], gc[2]); c.fillRect(-260, GY, W + 1700, 900);
    c.fillStyle = C(255, 200, 130, 0.16 + 0.1 * day); c.fillRect(-260, GY, W + 1700, 3);
    const dry = clamp(1 - gr); if (dry > 0.02) for (const m of DUST) { const x = ((m.x + t * m.v) % 1500) - 200, y = m.y + Math.sin(t * 0.8 + m.p) * 14; c.fillStyle = C(255, 214, 170, 0.22 * dry * (0.5 + 0.5 * Math.sin(t * 1.1 + m.p))); c.beginPath(); c.arc(x, y, m.r, 0, TAU); c.fill(); }
  }
  function stone(c, s, x, y, a = 1, rot = 0) {
    if (a <= 0) return; c.save(); c.translate(x, y); c.rotate(s.rot + rot); c.globalAlpha *= clamp(a);
    c.beginPath(); s.sh.forEach((k, i) => { const an = i * TAU / 7, px = Math.cos(an) * s.r * k, py = Math.sin(an) * s.r * k * 0.82; if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.closePath();
    c.fillStyle = C(52, 46, 70); c.fill(); c.strokeStyle = C(255, 204, 150, 0.42); c.lineWidth = 2.5; c.stroke(); c.restore();
  }
  // la parete di roccia: flow = quanta acqua esce dalla fessura, stones = quante pietre la chiudono (anche frazioni), day = luce del mattino
  function rock(c, t, o = {}) {
    const flow = clamp(o.flow || 0), day = o.day || 0, rc = mix([20, 17, 38], [36, 34, 48], day);
    c.fillStyle = C(rc[0], rc[1], rc[2]); path(c, EDGE.concat([[1700, 500], [1700, 1250]])); c.closePath(); c.fill();
    c.strokeStyle = C(255, 200, 140, 0.26 + 0.2 * day); c.lineWidth = 3; c.lineJoin = 'round'; path(c, EDGE); c.stroke();
    c.strokeStyle = C(255, 200, 140, 0.09 + 0.06 * day); c.lineWidth = 2;
    for (const P of [[[684, 830], [800, 800], [900, 860], [1100, 820]], [[656, 1050], [780, 1090], [860, 1040], [1100, 1080]], [[722, 610], [840, 660], [960, 620], [1100, 650]], [[900, 860], [880, 1040]], [[840, 660], [800, 800]]]) { path(c, P); c.stroke(); }
    // la nicchia con il lume della nonna
    const fl = 0.8 + 0.2 * Math.sin(t * 8) * Math.sin(t * 5.1); glow(c, 880, 846, 150, [255, 200, 130], 0.3 * fl);
    c.fillStyle = C(3, 3, 10); c.beginPath(); c.moveTo(852, 880); c.lineTo(852, 838); c.arc(880, 838, 28, Math.PI, 0); c.lineTo(908, 880); c.closePath(); c.fill();
    c.fillStyle = C(255, 214, 150, 0.95); c.beginPath(); c.ellipse(880, 858 - 4 * fl, 7, 14 + 4 * fl, 0, 0, TAU); c.fill(); c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.fillRect(866, 872, 28, 7);
    // la fessura
    if (flow > 0) glow(c, 732, 900, 260, AQ, 0.2 * flow * (0.85 + 0.15 * Math.sin(t * 2.4)));
    c.lineCap = 'round'; c.strokeStyle = C(2, 2, 8); c.lineWidth = 13; path(c, CRACK); c.stroke();
    if (flow > 0) { c.strokeStyle = C(AQ[0], AQ[1], AQ[2], 0.85 * flow); c.lineWidth = 4.5; path(c, CRACK.slice(2)); c.stroke(); }
    // il filo d'acqua che scende nella vasca
    if (flow > 0.02) {
      c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.5 * flow); c.lineWidth = 15 * flow; c.beginPath();
      for (let i = 0; i <= 30; i++) { const u = i / 30, k = u * (FALL.length - 1), j = Math.min(FALL.length - 2, Math.floor(k)), f = k - j, x = lerp(FALL[j][0], FALL[j + 1][0], f) + Math.sin(u * 9 - t * 5) * 4, y = lerp(FALL[j][1], FALL[j + 1][1], f); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke(); c.strokeStyle = C(AQ[0], AQ[1], AQ[2], 0.95 * flow); c.lineWidth = 6 * flow; c.stroke();
      for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1, k = u * (FALL.length - 1), j = Math.min(FALL.length - 2, Math.floor(k)), f = k - j, x = lerp(FALL[j][0], FALL[j + 1][0], f), y = lerp(FALL[j][1], FALL[j + 1][1], f); glow(c, x, y, 34, AQ, 0.6 * flow); c.fillStyle = C(255, 255, 250, 0.95 * flow); c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
    }
    const n = o.stones || 0; for (const s of STN) stone(c, s, s.x, s.y, clamp(n - s.i));
  }
  // la vasca di pietra ai piedi della roccia: bright = acqua viva, sing = il canto (cerchi e scintille che salgono)
  function basin(c, t, o = {}) {
    const br = clamp(o.bright || 0), sing = clamp(o.sing || 0), wc = mix([10, 14, 30], AQ, br * 0.85);
    if (br > 0) glow(c, 700, 1200, 300, AQ, 0.24 * br);
    c.fillStyle = C(30, 27, 48); path(c, [[584, 1192], [816, 1192], [796, 1252], [604, 1252]]); c.closePath(); c.fill();
    c.strokeStyle = C(255, 204, 150, 0.38); c.lineWidth = 3; c.stroke();
    c.fillStyle = C(wc[0], wc[1], wc[2], 0.96); c.beginPath(); c.ellipse(700, 1196, 108, 13, 0, 0, TAU); c.fill(); c.strokeStyle = C(255, 214, 160, 0.5); c.lineWidth = 2.5; c.stroke();
    if (sing > 0) {
      for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; c.strokeStyle = C(255, 255, 250, 0.7 * sing * (1 - u)); c.lineWidth = 2.5; c.beginPath(); c.ellipse(702, 1196, 14 + u * 90, 2 + u * 10, 0, 0, TAU); c.stroke(); }
      for (const m of NOTES) { const u = (t * m.v + m.p) % 1, x = 706 - u * m.w + Math.sin(t * 1.3 + m.q) * 26 * u, y = 1186 - u * 360, al = sing * Math.sin(u * Math.PI); glow(c, x, y, 28, AQ, 0.55 * al); c.fillStyle = C(255, 255, 248, 0.95 * al); c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); }
    }
  }
  // la brocca: fill = acqua di luce dentro
  function jug(c, x, y, s, fill = 0) {
    if (fill > 0.02) glow(c, x, y - 34 * s, 90 * s, AQ, 0.4 * fill);
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(x - 12 * s, y); c.bezierCurveTo(x - 34 * s, y - 14 * s, x - 34 * s, y - 52 * s, x - 11 * s, y - 62 * s); c.lineTo(x - 13 * s, y - 80 * s); c.lineTo(x + 13 * s, y - 80 * s); c.lineTo(x + 11 * s, y - 62 * s); c.bezierCurveTo(x + 34 * s, y - 52 * s, x + 34 * s, y - 14 * s, x + 12 * s, y); c.closePath(); c.fill();
    c.strokeStyle = C(lerp(255, AQ[0], fill), lerp(196, AQ[1], fill), lerp(130, AQ[2], fill), 0.45 + 0.5 * fill); c.lineWidth = 2.5; c.stroke();
    c.lineWidth = 5 * s; c.strokeStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.arc(x + 24 * s, y - 56 * s, 15 * s, -1.6, 1.3); c.stroke();
    if (fill > 0.02) { c.fillStyle = C(AQ[0], AQ[1], AQ[2], 0.9 * fill); c.beginPath(); c.ellipse(x, y - 79 * s, 11 * s, 3.5 * s, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(x, y - 30 * s, 7 * s * fill, 0, TAU); c.fill(); }
  }
  const girl = (c, t, o = {}) => fig(c, t, o.x === undefined ? WX : o.x, GY, 0.95, { kind: 'gown', top: 'bun', face: o.face || 1, arm: o.arm === undefined ? 40 : o.arm, armLen: o.armLen, head: o.head || 0, trim: ACC, warm: o.warm || 0, walk: o.walk || 0, phase: o.phase || 0, lean: o.lean || 0 });
  // i viandanti: la vecchia con il bastone (brocca posata a terra) e un ragazzo con la brocca in mano; k = arrivo, step = passo avanti della vecchia, joy = brocche piene
  function travelers(c, t, s, k, step = 0, joy = 0) {
    const a0 = eout(clamp(k * 1.4)), a1 = eout(clamp(k * 1.4 - 0.3));
    if (a1 > 0) { const x = lerp(-120, 152, a1), arm = lerp(106, -34, joy) + Math.sin(t * 2.2) * 4 * joy; fig(c, t, x, GY, 0.6, { kind: 'tunic', top: 'cap', face: 1, walk: a1 < 1 ? 1 : 0, phase: s * 6, arm, head: -joy * 10, seed: 4 });
      const ex = x + 0.6 * (24 + Math.cos(arm * D) * 116), ey = GY + 0.6 * (-250 + Math.sin(arm * D) * 116); jug(c, ex + 4, ey + 52, 0.62, joy); }
    if (a0 > 0) { const x = lerp(-60, 268 + step * 14, a0); fig(c, t, x, GY, 0.86, { kind: 'robe', top: 'hood', face: 1, walk: a0 < 1 || (step > 0 && step < 1) ? 1 : 0, phase: s * 5, arm: lerp(60, lerp(4, 34, joy), step), hold: 'staff', lean: 5 - step * 3, head: -joy * 8, seed: 3 });
      if (a0 >= 1) jug(c, 368 + step * 10, GY, 0.7, joy); }
  }
  // il ruscello che dalla vasca scende verso la valle (k = quanto è arrivato lontano) e l'erba che gli cresce accanto
  function stream(c, t, k) {
    if (k <= 0) return; const x1 = lerp(600, -300, k);
    c.lineCap = 'round'; c.beginPath(); for (let x = 604; x >= x1; x -= 14) { const y = 1268 + Math.sin(x * 0.03 + t * 2.4) * 2.5; if (x === 604) c.moveTo(x, y); else c.lineTo(x, y); }
    c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.55); c.lineWidth = 20; c.stroke(); c.strokeStyle = C(AQ[0], AQ[1], AQ[2], 0.9); c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 9; i++) { const u = (t * 0.22 + i / 9) % 1, x = lerp(600, -300, u); if (x < x1) continue; glow(c, x, 1268, 30, AQ, 0.5); c.fillStyle = C(255, 255, 250, 0.9); c.beginPath(); c.arc(x, 1268, 3, 0, TAU); c.fill(); }
  }
  function grass(c, t, k, st) {
    if (k <= 0) return; GR.forEach((g, i) => { const reach = clamp((st * 900 - (600 - g.x)) / 120), h = g.h * k * reach; if (h < 1) return; const x = g.x + Math.sin(t * 1.4 + g.p) * 4;
      c.strokeStyle = C(86, 168, 124, 0.95); c.lineWidth = 3; for (const dx of [-7, 0, 8]) { c.beginPath(); c.moveTo(g.x + dx * 0.4, 1254); c.quadraticCurveTo(g.x + dx * 0.4, 1254 - h * 0.6, x + dx, 1254 - h * (dx ? 0.78 : 1)); c.stroke(); }
      if (g.f && h > 22) { glow(c, x, 1252 - h, 20, AQ, 0.4); c.fillStyle = C(255, 244, 214, 0.95); c.beginPath(); c.arc(x, 1252 - h, 5, 0, TAU); c.fill(); } });
  }
  const hand = (x, arm, L = 116) => [x + 0.95 * (24 + Math.cos(arm * D) * L), GY + 0.95 * (-250 + Math.sin(arm * D) * L)];
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), come = eout(prog(s, 0.3, 3.2)), x = lerp(150, WX, come), reach = ease(prog(s, l1 - 0.3, l1 + 1.4));
      const z = 1.0 + ease(prog(s, 0, d)) * 0.06; c.translate(620, 1100); c.scale(z, z); c.translate(-620, -1100);
      land(c, t, { dusk: 1 - ease(prog(s, 0, d)) * 0.4, dx: s * 5 }); rock(c, t, { flow: 1 });
      girl(c, t, { x, walk: come < 1 ? 1 : 0, phase: s * 6, arm: lerp(62, 12, reach) + Math.sin(s * 1.5) * 4, head: reach * 8, warm: 0.3 * reach });
      basin(c, t, { bright: 1, sing: 0.35 + 0.65 * reach });
    },
    p2(c, t, s, d) {
      const z = 1.2 + ease(prog(s, 0, d)) * 0.14, t0 = d * 0.3, t1 = d * 0.74, n = clamp((s - t0) / (t1 - t0)) * 5, done = ease(prog(s, t1, t1 + 1.4));
      c.translate(660, 1080); c.scale(z, z); c.translate(-660, -1080);
      land(c, t, { moonX: 470, moonY: 620 }); const placed = Math.floor(n), fr = n - placed;
      rock(c, t, { flow: clamp(1 - Math.pow(n / 5, 1.5)), stones: placed });
      const arm = done > 0 ? lerp(-8, 58, done) : -12 + Math.sin(fr * Math.PI) * 26 * (s > t0 ? 1 : 0);
      girl(c, t, { x: 556, arm, armLen: 136, head: lerp(Math.sin(s * 2.4) * 4, 14, done), lean: 2 });
      if (s > t0 && placed < 5) { const st = STN[placed], [hx, hy] = hand(556, 10, 136), u = ease(fr); stone(c, st, lerp(hx, st.x, u), lerp(hy, st.y, u) - Math.sin(u * Math.PI) * 26, 1, (1 - u) * 1.2); }
      basin(c, t, { bright: 1 - 0.75 * clamp(n / 5), sing: clamp(1 - n / 3) * 0.6 });
      c.fillStyle = C(4, 5, 14, 0.24 * done); c.fillRect(-400, -200, W + 900, 2600);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), dim = ease(prog(s, 0.2, 3.0)), turn = prog(s, l1 + 1.2, l1 + 1.6), fear = ease(prog(s, l2 - 0.2, l2 + 1.2));
      land(c, t, { dx: s * 4 }); rock(c, t, { stones: 5 });
      girl(c, t, { face: turn >= 1 ? -1 : 1, arm: turn >= 1 ? lerp(64, 152, fear) : lerp(40, 66, dim), head: turn >= 1 ? fear * 10 : dim * 14, lean: turn >= 1 ? -fear * 3 : 0 });
      basin(c, t, { bright: 0.25 * (1 - dim) });
      travelers(c, t, s, prog(s, l1 - 0.3, l1 + 3.4));
      c.fillStyle = C(4, 5, 14, 0.16 * dim); c.fillRect(-400, -200, W + 900, 2600);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), step = ease(prog(s, 0.5, 2.2)), go = ease(prog(s, l1 - 1.3, l1 + 0.2)), take = ease(prog(s, l1 + 0.3, l1 + 1.5)), sing = ease(prog(s, l2 - 0.1, l2 + 1.6)), back = ease(prog(s, l2 + 0.8, l2 + 2.4));
      const fall = prog(s, l1 + 1.5, l1 + 2.6), tumble = prog(s, l2 - 0.5, l2 + 0.9);
      land(c, t, { dx: s * 4, day: 0.14 * sing }); rock(c, t, { flow: sing, stones: 0 });
      const gx = lerp(lerp(WX, 556, go), 530, back), turned = prog(s, l1 - 1.6, l1 - 1.3) >= 1;
      // le pietre: la prima viene tolta dalla mano, le altre rotolano giù quando l'acqua torna
      STN.forEach((st, i) => { if (i === 2) return; const u = clamp(tumble * 1.4 - i * 0.08), a = 1 - prog(u, 0.75, 1); stone(c, st, st.x + u * (60 + i * 26) * (i % 2 ? 1 : 0.5), lerp(st.y, 1236, u * u), a, u * 3); });
      girl(c, t, { x: gx, face: turned ? 1 : -1, walk: (go > 0 && go < 1) || (back > 0 && back < 1) ? 1 : 0, phase: s * 6, arm: !turned ? lerp(152, 70, step) : lerp(lerp(40, -8, take), -40, back), armLen: turned ? 136 : undefined, head: turned ? -sing * 10 : lerp(10, 0, step), warm: sing * 0.7 });
      const s2 = STN[2], [hx, hy] = hand(556, 4, 136);
      if (fall < 1) { const u = ease(prog(s, l1 + 0.6, l1 + 1.5)); stone(c, s2, lerp(s2.x, hx - 30, u) - fall * 70, lerp(lerp(s2.y, hy, u), 1236, fall * fall), 1, fall * 3); }
      if (sing > 0) glow(c, 720, 1000, 520, AQ, 0.22 * sing);
      basin(c, t, { bright: sing, sing });
      travelers(c, t, s, 1, step, sing);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), day = ease(prog(s, 0, 2.6)), st = ease(prog(s, 0.4, 4.4)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        land(c, t, { day: 0.14 + 0.86 * day, green: st, dx: s * 3 }); rock(c, t, { flow: 1, day });
        stream(c, t, st);
        girl(c, t, { x: 530, face: -1, arm: 52 + Math.sin(s * 1.8) * 9, head: -8, warm: 0.5 * day });
        basin(c, t, { bright: 1, sing: 1 }); travelers(c, t, s, 1, 1, 1); grass(c, t, ease(prog(s, 1.4, l1 + 2.2)), st);
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la valle verde vista da più lontano, la sorgente che canta, le gocce di luce che salgono
  function finale(c, t, s) {
    const z = 1.16 - ease(prog(s, 0, 9)) * 0.26, up = ease(prog(s, 0.4, 3.2)) * 215;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    land(c, t, { day: 1, green: 1 }); rock(c, t, { flow: 1, day: 1 }); stream(c, t, 1);
    girl(c, t, { x: 530, face: -1, arm: 52 + Math.sin(t * 1.8) * 9, head: -10, warm: 0.6 });
    basin(c, t, { bright: 1, sing: 1 }); travelers(c, t, s, 1, 1, 1); grass(c, t, 1, 1);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, AQ, 0.5 * al); c.fillStyle = C(255, 255, 248, 0.9 * al); c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); }
  }
  // motivo: la roccia con la fessura; b la costruisce (la crepa scende a poco a poco), lit ne fa scendere l'acqua di luce nella pozza; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const yb = y - 40 * s, P = [[-212, 0], [-236, -120], [-172, -250], [-192, -330], [-92, -408], [30, -430], [132, -360], [202, -240], [182, -130], [230, 0]].map(([px, py]) => [x + px * s, yb + py * s]);
    const K = [[14, -340], [-12, -282], [10, -226], [-10, -170], [4, -118]].map(([px, py]) => [x + px * s, yb + py * s]);
    const shape = () => { path(c, P); c.closePath(); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3; shape(); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) glow(c, x, yb - 180 * s, 620 * s, AQ, 0.34 * lit);
    c.save(); c.globalAlpha *= clamp(b * 1.5); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = C(Math.round(lerp(14, 26, lit)), Math.round(lerp(14, 44, lit)), Math.round(lerp(34, 52, lit))); shape(); c.fill(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.lineWidth = 3.5; shape(); c.stroke();
    c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.22); c.lineWidth = 2; path(c, [P[2], [x - 60 * s, yb - 210 * s], [x + 90 * s, yb - 250 * s], P[7]]); c.stroke(); path(c, [P[1], [x - 80 * s, yb - 90 * s], [x + 70 * s, yb - 70 * s], P[8]]); c.stroke();
    const n = clamp(b * 1.3) * (K.length - 1); c.strokeStyle = C(2, 2, 8); c.lineWidth = 12 * s; c.beginPath(); c.moveTo(K[0][0], K[0][1]);
    for (let i = 1; i < K.length; i++) { const f = clamp(n - (i - 1)); if (f <= 0) break; c.lineTo(lerp(K[i - 1][0], K[i][0], f), lerp(K[i - 1][1], K[i][1], f)); } c.stroke();
    if (lit > 0) { c.strokeStyle = C(AQ[0], AQ[1], AQ[2], 0.95 * lit); c.lineWidth = 4.5 * s; path(c, K); c.stroke(); }
    c.restore();
    if (lit > 0) {
      const x0 = K[4][0], y0 = K[4][1], y1 = yb + 4 * s; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16, px = x0 + Math.sin(u * 7 - t * 5) * 5 * s - u * 6 * s, py = lerp(y0, y1, u); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.55 * lit); c.lineWidth = 22 * s * lit; c.stroke(); c.strokeStyle = C(AQ[0], AQ[1], AQ[2], 0.95 * lit); c.lineWidth = 9 * s * lit; c.stroke();
      c.fillStyle = C(AQ[0], AQ[1], AQ[2], 0.85 * lit); c.beginPath(); c.ellipse(x, yb + 8 * s, 170 * s * lit, 16 * s, 0, 0, TAU); c.fill();
      for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; c.strokeStyle = C(255, 255, 250, 0.7 * lit * (1 - u)); c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, yb + 8 * s, (20 + u * 190) * s, (3 + u * 18) * s, 0, 0, TAU); c.stroke(); }
      for (let i = 0; i < 12; i++) { const u = (t * 0.15 + i / 12) % 1, a = i * 2.4 + t * 0.8, px = x + Math.cos(a) * (60 + u * 250) * s, py = yb - u * 520 * s, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 34 * s, AQ, 0.6 * al); c.fillStyle = C(255, 255, 248, 0.95 * al); c.beginPath(); c.arc(px, py, 5 * s, 0, TAU); c.fill(); }
    }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
