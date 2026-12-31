/* Parabola di Venere in casa 11 — «La vigna sulla collina».
   Scene proprie: p1 la collina a terrazze al tramonto, la donna che vendemmia da sola e porta il cesto fino al tino in cima;
   p2 le notti, la luna che passa due volte, lei che corre su e giù e i grappoli che cadono; p3 la stella della sera, lei ferma fra i filari,
   le luci e il canto dalla collina di fronte; p4 il lume alzato, i vicini che arrivano, i cesti che salgono di mano in mano fino al tino;
   p5 la tavolata sotto le lanterne e, l'autunno dopo, lei che attraversa la valle con il cesto; cta le due colline unite da un filo di lumi.
   Motivo: un grappolo d'uva i cui acini si accendono uno a uno. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(1107), GRAPE = [170, 116, 232], WARM = [255, 208, 136], G0 = 1260, FS = 0.5, SX = 250, SY = 470;
  const LV = [1260, 1070, 880, 690], WX = [270, 490, 700], ST = 70, VX = 875;
  const PATH = [[-80, G0], [200, G0], [270, 1070], [420, 1070], [490, 880], [630, 880], [700, 690], [790, 690]];
  const PL = PATH.map((p, i) => (i ? Math.hypot(p[0] - PATH[i - 1][0], p[1] - PATH[i - 1][1]) : 0)), PT = PL.reduce((a, b) => a + b, 0);
  const U = (i, k) => (PL.slice(1, i).reduce((a, b) => a + b, 0) + k * PL[i]) / PT;
  function along(u) { let l = clamp(u) * PT; for (let i = 1; i < PATH.length; i++) { if (l <= PL[i] || i === PATH.length - 1) { const k = clamp(l / PL[i]); return [lerp(PATH[i - 1][0], PATH[i][0], k), lerp(PATH[i - 1][1], PATH[i][1], k)]; } l -= PL[i]; } return PATH[0]; }
  const UW = U(3, 0.33), UTOP = U(7, 0.72), UN = [U(1, 0.875), U(3, 0.5), U(5, 0.5)];
  const VN = [[295, 1], [345, 1], [395, 1], [515, 2], [565, 2], [615, 2]], ROT = { 0: 0, 5: 1, 6: 2, 9: 3, 11: 4 };
  const fy = (x) => G0 - 300 * Math.exp(-Math.pow((x + 40) / 250, 2));
  const FLT = Array.from({ length: 12 }, (_, i) => { const x = -300 + i * 50 + R() * 24; return { x, y: fy(x) + 16 + R() * Math.max(6, (G0 - fy(x)) * 0.5), p: R() * TAU }; });
  const MOUND = Array.from({ length: 30 }, () => { const a = Math.PI + R() * Math.PI, r = Math.sqrt(R()); return [Math.cos(a) * r * 52, Math.sin(a) * r * 44]; }).sort((a, b) => b[1] - a[1]);
  const UP = Array.from({ length: 22 }, () => ({ x: 80 + R() * 920, v: 30 + R() * 50, p: R() }));
  const SKY = { night: [[6, 8, 26], [16, 22, 62], [34, 38, 92]], eve: [[10, 14, 46], [44, 44, 104], [168, 100, 116]], dusk: [[30, 26, 74], [120, 70, 112], [240, 156, 104]] };
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  // il paesaggio: cielo (dusk tramonto, eve ora blu), stella della sera, collina di fronte con i lumi dei vicini, collina a terrazze con le scale
  function land(c, t, o = {}) {
    const dusk = o.dusk || 0, eve = o.eve || 0, st = o.star || 0, nb = o.nb || 0;
    const col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.eve[i], eve), SKY.dusk[i], dusk));
    sky(c, C(col[0][0], col[0][1], col[0][2]), C(col[1][0], col[1][1], col[1][2]), C(col[2][0], col[2][1], col[2][2])); stars(c, t, clamp(1 - dusk - eve * 0.5), -(o.dx || 0));
    if (o.moon && o.moon[2] > 0) moon(c, o.moon[0], o.moon[1], 58, o.moon[2]);
    if (dusk > 0) glow(c, 160, 1240, 700, [255, 176, 110], 0.4 * dusk);
    if (eve > 0) glow(c, 140, 1250, 560, [255, 150, 120], 0.2 * eve);
    c.translate(o.pan || 0, 0);
    if (st > 0) { const tw = 0.85 + 0.15 * Math.sin(t * 3.1); glow(c, SX, SY, 170 * tw, [255, 232, 196], 0.45 * st); glow(c, SX, SY, 44, [255, 250, 235], 0.9 * st); c.strokeStyle = C(255, 246, 224, 0.8 * st); c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.2; c.moveTo(SX + Math.cos(a) * 12, SY + Math.sin(a) * 12); c.lineTo(SX + Math.cos(a) * 34 * tw, SY + Math.sin(a) * 34 * tw); } c.stroke(); c.fillStyle = C(255, 252, 240, st); c.beginPath(); c.arc(SX, SY, 7.5, 0, TAU); c.fill(); }
    const fc = mix(mix([22, 26, 66], [54, 46, 100], eve), [116, 72, 106], dusk);
    c.fillStyle = C(fc[0], fc[1], fc[2]); c.beginPath(); c.moveTo(-760, G0); for (let x = -760; x <= 560; x += 20) c.lineTo(x, fy(x)); c.lineTo(560, G0); c.closePath(); c.fill();
    if (nb > 0) for (const f of FLT) { const a = nb * (0.65 + 0.35 * Math.sin(t * 2.2 + f.p)), x = f.x + Math.sin(t * 0.8 + f.p) * 5; glow(c, x, f.y, 26, WARM, 0.55 * a); c.fillStyle = C(255, 236, 190, 0.95 * a); c.beginPath(); c.arc(x, f.y, 3.6, 0, TAU); c.fill(); }
    const hc = mix(mix([11, 13, 38], [18, 18, 50], eve), [32, 24, 54], dusk);
    c.fillStyle = C(hc[0], hc[1], hc[2]); c.beginPath(); c.moveTo(WX[0], G0); c.lineTo(WX[0], LV[1]); c.lineTo(WX[1], LV[1]); c.lineTo(WX[1], LV[2]); c.lineTo(WX[2], LV[2]); c.lineTo(WX[2], LV[3]); c.lineTo(W + 800, LV[3]); c.lineTo(W + 800, G0); c.closePath(); c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = C(hc[0] + 20, hc[1] + 18, hc[2] + 26); c.fillRect(WX[i], LV[i + 1], 24, LV[i] - LV[i + 1]);
      c.strokeStyle = C(255, 200, 140, 0.16); c.lineWidth = 2; c.beginPath(); for (let k = 1; k < 7; k++) { const yy = LV[i + 1] + k * 27; c.moveTo(WX[i], yy); c.lineTo(WX[i] + 24, yy); c.moveTo(WX[i] + (k % 2 ? 9 : 16), yy); c.lineTo(WX[i] + (k % 2 ? 9 : 16), yy - 27); } c.stroke();
      for (let k = 0; k < 5; k++) { c.fillStyle = C(hc[0] + 8, hc[1] + 8, hc[2] + 12); c.fillRect(WX[i] - ST + k * 14, LV[i] - (k + 1) * 38, ST - k * 14 + 1, 38); c.fillStyle = C(255, 200, 130, 0.22); c.fillRect(WX[i] - ST + k * 14, LV[i] - (k + 1) * 38, 14, 3); }
      c.fillStyle = C(255, 200, 130, 0.3); c.fillRect(WX[i], LV[i + 1] - 3, (i < 2 ? WX[i + 1] : W + 800) - WX[i], 4);
    }
    c.fillStyle = C(5, 6, 16); c.fillRect(-900, G0, W + 1800, 900); c.fillStyle = C(255, 200, 130, 0.16); c.fillRect(-900, G0, W + 1800, 3);
  }
  // il grappolo: a = presenza, lit = maturo e lucente (0 = grigio, caduto)
  function cluster(c, x, y, s, a, lit = 1) {
    if (a <= 0) return; if (lit > 0) glow(c, x, y + 12 * s, 36 * s, GRAPE, 0.42 * a * lit);
    c.fillStyle = C(Math.round(lerp(92, GRAPE[0], lit)), Math.round(lerp(92, GRAPE[1], lit)), Math.round(lerp(108, GRAPE[2], lit)), a);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - r; k++) { c.beginPath(); c.arc(x + (k - (3 - r) / 2) * 9 * s, y + r * 8 * s, 5 * s, 0, TAU); c.fill(); }
  }
  // i filari: st(i) dà lo stato del grappolo i = { a, lit, fall }; lamp = lanterne appese
  function vines(c, t, st, lamp = 0) {
    VN.forEach(([x, lv], j) => {
      const y = LV[lv];
      c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 50, x, y - 104); c.stroke();
      c.lineWidth = 4; c.beginPath(); c.moveTo(x - 30, y - 96); c.quadraticCurveTo(x, y - 114, x + 30, y - 96); c.stroke();
      for (let k = -1; k <= 1; k++) { const lx = x + k * 24, ly = y - 114 + Math.abs(k) * 10 + Math.sin(t * 1.3 + j + k) * 2; c.fillStyle = C(30, 64, 54); c.beginPath(); c.ellipse(lx, ly, 17, 11, k * 0.5, 0, TAU); c.fill(); c.strokeStyle = C(130, 196, 136, 0.5); c.lineWidth = 1.5; c.stroke(); }
      for (let k = 0; k < 2; k++) { const i = j * 2 + k, q = st(i), fall = q.fall || 0; cluster(c, x + (k ? 18 : -18) + (k ? 1 : -1) * fall * 8, lerp(y - 84, y - 26, fall * fall) + Math.sin(t * 1.6 + i) * 1.5 * (1 - fall), 1, q.a === undefined ? 1 : q.a, q.lit === undefined ? 1 : q.lit); }
      if (lamp > 0 && (j === 1 || j === 4)) lantern(c, t, x + 2, y - 150, lamp, j);
    });
    if (lamp > 0) lantern(c, t, 962, LV[3] - 150, lamp, 7);
  }
  function lantern(c, t, x, y, a, i = 0) { const sw = Math.sin(t * 1.7 + i) * 4, fl = 0.85 + 0.15 * Math.sin(t * 8 + i * 3) * Math.sin(t * 5.1 + i); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 16); c.lineTo(x + sw, y); c.stroke(); glow(c, x + sw, y + 14, 120 * fl, WARM, 0.4 * a); c.fillStyle = C(255, 214, 140, a); c.beginPath(); c.roundRect(x + sw - 9, y, 18, 27, 5); c.fill(); c.strokeStyle = C(INK[0], INK[1], INK[2], a); c.lineWidth = 2.5; c.stroke(); }
  // il tino in cima: lvl = quanta uva
  function vat(c, t, lvl) {
    const x = VX, y = LV[3]; glow(c, x, y - 110, 150, GRAPE, 0.3 * lvl);
    const n = Math.round(MOUND.length * clamp(lvl)); for (let i = 0; i < n; i++) { const m = MOUND[i]; c.fillStyle = C(GRAPE[0], GRAPE[1], GRAPE[2], 0.95); c.beginPath(); c.arc(x + m[0], y - 100 + m[1] * clamp(lvl * 1.3) + Math.sin(t * 1.4 + i) * 0.8, 8, 0, TAU); c.fill(); }
    c.fillStyle = C(20, 16, 36); c.beginPath(); c.moveTo(x - 64, y - 100); c.lineTo(x + 64, y - 100); c.lineTo(x + 52, y); c.lineTo(x - 52, y); c.closePath(); c.fill();
    c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.8); c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x - 61, y - 72); c.lineTo(x + 61, y - 72); c.moveTo(x - 55, y - 26); c.lineTo(x + 55, y - 26); c.stroke();
    c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.3); c.lineWidth = 1.5; c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(x + k * 24, y - 98); c.lineTo(x + k * 20, y - 2); } c.stroke();
  }
  // il cesto (y = fondo): full = quanto è pieno
  function basket(c, x, y, s, full, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a);
    if (full > 0.05) { glow(c, x, y - 28 * s, 34 * s, GRAPE, 0.4 * full); c.fillStyle = C(GRAPE[0], GRAPE[1], GRAPE[2], 0.95); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + (k - 2) * 8 * s, y - 25 * s - (k % 2) * 6 * s * full, 6.5 * s, 0, TAU); c.fill(); } }
    c.fillStyle = C(50, 36, 30); c.strokeStyle = C(WARM[0], WARM[1], WARM[2], 0.75); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 21 * s, y - 23 * s); c.lineTo(x + 21 * s, y - 23 * s); c.lineTo(x + 14 * s, y); c.lineTo(x - 14 * s, y); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 17 * s, y - 12 * s); c.lineTo(x + 17 * s, y - 12 * s); c.stroke(); c.beginPath(); c.arc(x, y - 23 * s, 19 * s, Math.PI, 0); c.stroke(); c.restore();
  }
  // nastri di canto da (x, y) verso (x + dx, y - dy)
  function song(c, t, x, y, dx, dy, a) {
    if (a <= 0) return; c.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const Pn = (u) => [x + u * dx, y - u * (dy + j * 46) + Math.sin(u * 8 - t * 2.6 + j * 2.1) * 26 * u];
      c.beginPath(); for (let i = 0; i <= 36; i++) { const [px, py] = Pn(i / 36); if (i) c.lineTo(px, py); else c.moveTo(px, py); }
      const g = c.createLinearGradient(x, y, x + dx, y - dy); g.addColorStop(0, C(255, 226, 170, 0)); g.addColorStop(0.25, C(255, 226, 170, 0.75 * a)); g.addColorStop(1, C(ACC[0], ACC[1], ACC[2], 0)); c.strokeStyle = g; c.lineWidth = 4.5 - j; c.stroke();
      for (let k = 0; k < 3; k++) { const u = (t * 0.22 + k / 3 + j * 0.13) % 1, [px, py] = Pn(u), al = a * Math.sin(u * Math.PI); glow(c, px, py, 24, WARM, 0.5 * al); c.fillStyle = C(255, 242, 212, 0.95 * al); c.beginPath(); c.arc(px, py, 3.2, 0, TAU); c.fill(); }
    }
  }
  const hand = (x, y, f, arm, s = FS) => [x + f * s * (24 + Math.cos(arm * D) * 116), y + s * (-250 + Math.sin(arm * D) * 116)];
  const woman = (c, t, x, y, o = {}) => fig(c, t, x, y, FS, Object.assign({ kind: 'gown', top: 'scarf', trim: ACC, face: 1 }, o));
  const NB = [{ kind: 'robe', top: 'cap', beard: 1, s: 0.5 }, { kind: 'tunic', top: 'bare', s: 0.42 }, { kind: 'robe', top: 'hood', s: 0.5 }];
  const neighbor = (c, t, i, x, y, o = {}) => fig(c, t, x, y, NB[i].s, Object.assign({ kind: NB[i].kind, top: NB[i].top, beard: NB[i].beard, face: 1, seed: i + 2 }, o));
  const allRipe = () => ({ a: 1 }), afterNights = (i) => (i === 2 || i === 3 ? { a: 0 } : ROT[i] !== undefined ? { a: 0.8, lit: 0, fall: 1 } : { a: 1 });
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), k = ease(prog(s, l1 + 0.3, d - 1.7)), tip = ease(prog(s, d - 1.6, d - 0.7)), z = 1 + 0.05 * ease(prog(s, 0, d));
      c.translate(540, 950); c.scale(z, z); c.translate(-540, -950);
      land(c, t, { dusk: 1 - 0.35 * ease(prog(s, 0, d)), dx: s * 5 });
      vines(c, t, (i) => ({ a: i === 2 ? 1 - ease(prog(s, 1.5, 2.1)) : i === 3 ? 1 - ease(prog(s, Math.max(2.6, l1 - 1.6), Math.max(3.2, l1 - 1.0))) : 1 }));
      vat(c, t, 0.06 + 0.12 * tip);
      const [x, y] = along(lerp(UW, UTOP, k)), walking = k > 0 && k < 1, arm = walking ? 48 : k >= 1 ? lerp(48, -28, Math.sin(tip * Math.PI)) : 22 + Math.sin(s * 3.2) * 14;
      woman(c, t, x, y, { arm, walk: walking ? 1 : 0, phase: s * 7 });
      const [hx, hy] = hand(x, y, 1, arm), full = 0.25 + 0.75 * ease(prog(s, 1.5, Math.max(3.2, l1 - 1.0)));
      if (k <= 0) basket(c, 400, LV[1], 0.9, full); else basket(c, hx + 4, hy + 32, 0.9, full * (1 - tip));
    },
    p2(c, t, s, d) {
      const z = 1.14, n = ease(prog(s, 0, 1.6)), mp = (s / d * 2) % 1, low = ease(prog(s, d - 1.9, d - 0.5));
      c.translate(560, 980); c.scale(z, z); c.translate(-560, -980);
      land(c, t, { eve: 0.9 * (1 - n), moon: [lerp(150, 990, mp), 430 - Math.sin(mp * Math.PI) * 130, Math.sin(mp * Math.PI) * n], dx: s * 16 });
      vines(c, t, (i) => { if (i === 2 || i === 3) return { a: 0 }; if (ROT[i] === undefined) return { a: 1 }; const t0 = d * (0.18 + 0.13 * ROT[i]), f = ease(prog(s, t0, t0 + 0.9)); return { a: 1 - 0.2 * f, lit: 1 - f, fall: f }; });
      vat(c, t, 0.18);
      const w = 0.5 - 0.5 * Math.cos(s * 1.5), dir = Math.sin(s * 1.5) >= 0 ? 1 : -1, [x, y] = along(lerp(U(3, 0.25), UTOP, lerp(w, 0.12, low)));
      woman(c, t, x, y, { face: low > 0.6 ? 1 : dir, arm: lerp(48, 74, low), walk: 1 - low, phase: s * 11, head: low * 14, lean: (1 - low) * 5 });
      const [hx, hy] = hand(x, y, low > 0.6 ? 1 : dir, lerp(48, 74, low)); basket(c, hx, hy + 32, 0.9, 0.5 + 0.5 * Math.sin(s * 1.5 + 1));
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), z = 1.07 + 0.05 * ease(prog(s, 0, d)), nb = ease(prog(s, l1 - 0.2, l1 + 1.8)), hear = ease(prog(s, l1 + 0.8, l1 + 2.2));
      c.translate(330, 1010); c.scale(z, z); c.translate(-330, -1010);
      land(c, t, { eve: 0.85, star: ease(prog(s, 0.2, 2.2)), nb, dx: s * 4 });
      vines(c, t, afterNights); vat(c, t, 0.18);
      woman(c, t, 350, LV[1], { face: -1, arm: lerp(80, 62, hear), head: lerp(18, -8, hear), lean: lerp(-5, 0, hear) });
      basket(c, 408, LV[1], 0.9, 0.15);
      song(c, t, 120, fy(120) - 10, 170, 80, nb * (0.6 + 0.4 * ease(prog(s, l2, l2 + 1.2))));
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), up = ease(prog(s, 0.3, 1.5)), come = prog(s, l1 - 0.6, l1 + 2.6), wk = ease(prog(s, l1 + 0.4, l1 + 2.7)), c0 = Math.max(l2 - 0.2, l1 + 2.8), q = Math.max(0, (s - c0) * 1.1), z = 1 + 0.03 * ease(prog(s, 0, d));
      c.translate(540, 950); c.scale(z, z); c.translate(-540, -950);
      const lamp = ease(prog(s, l1 + 0.5, l1 + 1.8));
      land(c, t, { eve: 0.6 * (1 - ease(prog(s, 0, d))), star: 1, nb: 1 - ease(clamp(come * 1.4)), dx: s * 5 });
      vines(c, t, (i) => { const b = afterNights(i); if (b.a === 1) { let n = 0; for (let j = 0; j < i; j++) if (afterNights(j).a === 1) n++; return { a: 1 - ease(prog(q, 0.6 + n * 0.75, 1.2 + n * 0.75)) }; } return b.lit === 0 ? { a: 0.8 * (1 - ease(prog(q, 1, 3))), lit: 0, fall: 1 } : b; }, lamp);
      vat(c, t, 0.18 + 0.82 * clamp((q - 4.6) / 6.4));
      const P = NB.map((nbr, i) => { const a = ease(clamp(come * 1.6 - i * 0.25)), [x, y] = along(lerp(0, UN[i], a)); return { x, y, a }; });
      const [wx, wy] = along(lerp(U(3, 0.46), UTOP, wk)), top = wk >= 1;
      const ph = (i) => (q > 0 ? (((q - i) / 0.8) % 1 + 1) % 1 : 1), armOf = (i) => lerp(50, -38, Math.sin(Math.PI * Math.min(1, ph(i) * 1.6)));
      P.forEach((p, i) => { if (p.a > 0) neighbor(c, t, i, p.x, p.y, { walk: p.a < 1 ? 1 : 0, phase: s * (6 + i), arm: p.a < 1 ? 46 : armOf(i + 1), warm: 0.3 * lamp }); });
      if (wk <= 0) woman(c, t, wx, wy, { face: -1, hold: 'lantern', arm: lerp(70, -58, up) + Math.sin(s * 2.2) * 6 * up, head: -8 * up, light: 0.9 });
      else woman(c, t, wx, wy, { face: top ? -1 : 1, walk: top ? 0 : 1, phase: s * 7, arm: top ? armOf(4) : 46, warm: 0.4 });
      if (q > 0 && top) {
        const HP = [[102, G0 - 14]].concat(P.map((p, i) => { const h = hand(p.x, p.y, 1, 0, NB[i].s); return [h[0] + 6, h[1] + 30]; }), [[hand(wx, wy, -1, 0)[0] - 4, hand(wx, wy, -1, 0)[1] + 30], [VX, LV[3] - 118]]);
        for (let j = 0; j < 9; j++) { const qj = q - j * 0.8; if (qj < 0 || qj >= 5) continue; const sg = Math.floor(qj), fr = ease(qj - sg), a = HP[sg], b = HP[sg + 1]; basket(c, lerp(a[0], b[0], fr), lerp(a[1], b[1], fr) - Math.sin(fr * Math.PI) * 70, 0.9, sg === 4 ? 1 - fr : 1, sg === 4 ? 1 - fr * fr : sg === 0 ? Math.min(1, fr * 3) : 1); }
        const sa = ease(prog(q, 0.5, 2)); P.forEach((p, i) => song(c, t, p.x + 20, p.y - 380 * NB[i].s, 150, 120, sa * 0.8));
      }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const aut = ease(prog(s, l1 - 0.4, l1 + 1.0)), go = ease(prog(s, l1 + 0.3, l2 + 0.6)); c.save();
        land(c, t, { eve: 0.25 + 0.2 * aut, dusk: 0.55 * aut, star: 1, nb: 1, dx: s * 5, pan: 312 - 60 * ease(prog(s, 0, l2)) });
        vines(c, t, () => ({ a: aut }), 1 - aut); vat(c, t, 1 - aut * 0.9);
        if (aut < 1) { c.save(); c.globalAlpha = 1 - aut; feast(c, t, s); c.restore(); }
        if (aut > 0) { c.save(); c.globalAlpha = aut; const x = lerp(170, -110, go); woman(c, t, x, G0, { face: -1, walk: go < 1 ? 1 : 0, phase: s * 6.5, arm: 50, warm: 0.3 }); const [hx, hy] = hand(x, G0, -1, 50); basket(c, hx - 4, hy + 32, 0.9, 1); c.restore(); }
        c.restore();
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // la tavolata in fondo alla valle: lanterne su un filo, i vicini e la donna con le coppe alzate
  function feast(c, t, s) {
    const x0 = -160, x1 = 180, ty = G0 - 84;
    c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 6; c.beginPath(); c.moveTo(x0 - 26, G0); c.lineTo(x0 - 26, G0 - 330); c.moveTo(x1 + 26, G0); c.lineTo(x1 + 26, G0 - 330); c.stroke();
    c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 - 26, G0 - 326); c.quadraticCurveTo((x0 + x1) / 2, G0 - 250, x1 + 26, G0 - 326); c.stroke();
    for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, lx = lerp(x0 - 26, x1 + 26, u), ly = G0 - 326 + 152 * u * (1 - u); lantern(c, t, lx, ly + 14, 1, i); }
    const seat = [[-122, 0], [-38, 2], [38, 1]];
    seat.forEach(([x, i], k) => neighbor(c, t, i, x, G0, { face: k === 2 ? -1 : 1, arm: -24 + Math.sin(t * 1.8 + k * 1.7) * 16, warm: 0.5, head: -6 }));
    woman(c, t, 126, G0, { face: -1, arm: -26 + Math.sin(t * 1.8 + 4) * 16, warm: 0.6, head: -6 });
    seat.concat([[126, 3]]).forEach(([x, i], k) => { const f = k >= 2 ? -1 : 1, sz = i === 3 ? FS : NB[i].s, arm = -24 + Math.sin(t * 1.8 + (k === 3 ? 4 : k * 1.7)) * 16 - (k === 3 ? 2 : 0), h = hand(x, G0, f, arm, sz); glow(c, h[0], h[1] - 10, 30, WARM, 0.5); c.fillStyle = C(255, 222, 160); c.beginPath(); c.moveTo(h[0] - 9, h[1] - 20); c.lineTo(h[0] + 9, h[1] - 20); c.lineTo(h[0] + 5, h[1] - 2); c.lineTo(h[0] - 5, h[1] - 2); c.closePath(); c.fill(); });
    c.fillStyle = C(26, 20, 34); c.fillRect(x0, ty, x1 - x0, 16); c.fillRect(x0 + 16, ty, 12, 84); c.fillRect(x1 - 28, ty, 12, 84); c.fillStyle = C(255, 206, 136, 0.5); c.fillRect(x0 - 6, ty - 3, x1 - x0 + 12, 4);
    for (let i = 0; i < 4; i++) cluster(c, x0 + 50 + i * 82, ty - 30, 1.1, 1, 1);
    c.fillStyle = C(40, 30, 44); c.strokeStyle = C(WARM[0], WARM[1], WARM[2], 0.7); c.lineWidth = 2; for (const jx of [x0 + 92, x1 - 74]) { c.beginPath(); c.moveTo(jx - 8, ty - 46); c.lineTo(jx + 8, ty - 46); c.quadraticCurveTo(jx + 22, ty - 20, jx + 14, ty - 3); c.lineTo(jx - 14, ty - 3); c.quadraticCurveTo(jx - 22, ty - 20, jx - 8, ty - 46); c.closePath(); c.fill(); c.stroke(); }
    song(c, t, -60, G0 - 300, 240, 150, 0.8);
  }
  // finale: le due colline da più lontano, i filari di nuovo carichi, un filo di lumi che attraversa la valle
  function finale(c, t, s) {
    const z = 1.04 - ease(prog(s, 0, 9)) * 0.12, up = ease(prog(s, 0.4, 3.2)) * 210;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    land(c, t, { eve: 0.3, star: 1, nb: 1, pan: 28 });
    vines(c, t, allRipe, 1); vat(c, t, 0.5);
    const a0 = [-20, fy(-20) - 6], a1 = [WX[2] + 10, LV[3] - 4], n = 11, k = ease(prog(s, 0.6, 4.2));
    const pt = (u) => [lerp(a0[0], a1[0], u), lerp(a0[1], a1[1], u) + 150 * 4 * u * (1 - u) * 0.5];
    c.strokeStyle = C(WARM[0], WARM[1], WARM[2], 0.5); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 40; i++) { const [px, py] = pt(i / 40 * k); if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke();
    for (let i = 1; i < n; i++) { const u = i / n; if (u > k) break; const [px, py] = pt(u), tw = 0.75 + 0.25 * Math.sin(t * 2.4 + i * 1.9); glow(c, px, py + 10, 46, WARM, 0.6 * tw); c.fillStyle = C(255, 226, 160, 0.95); c.beginPath(); c.roundRect(px - 6, py + 2, 12, 17, 4); c.fill(); }
    NB.forEach((nbr, i) => { const [x, y] = along(UN[i]); neighbor(c, t, i, x, y, { face: i === 0 ? -1 : 1, arm: -30 + Math.sin(t * 2 + i * 1.4) * 16, warm: 0.5 }); });
    const [wx, wy] = along(UTOP); woman(c, t, wx, wy, { face: -1, arm: -34 + Math.sin(t * 2 + 3) * 16, warm: 0.6, head: -8 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, WARM, 0.45 * al); c.fillStyle = C(255, 240, 206, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: un grappolo d'uva; b lo compone acino dopo acino, lit accende gli acini uno a uno; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const r = 46 * s, dx = 92 * s, dy = 76 * s, y0 = y - 380 * s, B = [];
    for (let row = 0; row < 5; row++) for (let k = 0; k < 5 - row; k++) B.push([x + (k - (4 - row) / 2) * dx, y0 + row * dy]);
    const stem = (a) => { c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], a); c.lineWidth = 5 * s + 1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y0 - r * 0.7); c.quadraticCurveTo(x + 8 * s, y0 - 80 * s, x - 30 * s, y0 - 118 * s); c.stroke(); c.fillStyle = C(40, 84, 66, a); c.beginPath(); c.ellipse(x + 62 * s, y0 - 76 * s, 58 * s, 32 * s, -0.5, 0, TAU); c.fill(); c.strokeStyle = C(140, 204, 140, 0.7 * a); c.lineWidth = 2; c.stroke(); };
    if (ghost > 0) { c.setLineDash([12, 10]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3; for (const p of B) { c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.stroke(); } c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) glow(c, x, y0 + dy * 1.6, 520 * s, [255, 214, 160], 0.4 * lit);
    stem(clamp(b * 3));
    B.forEach((p, i) => {
      const a = clamp(b * 1.25 * B.length - i); if (a <= 0) return; const L = clamp(lit * 1.5 * B.length - (B.length - 1 - i) * 1.2), pu = 1 + 0.04 * Math.sin(t * 2.2 + i) * L;
      if (L > 0) glow(c, p[0], p[1], r * 2.3, GRAPE, 0.5 * L);
      c.fillStyle = C(Math.round(lerp(34, 200, L)), Math.round(lerp(26, 150, L)), Math.round(lerp(66, 246, L)), a); c.beginPath(); c.arc(p[0], p[1], r * pu, 0, TAU); c.fill();
      c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.85 * a); c.lineWidth = 3; c.stroke();
      c.fillStyle = C(255, 244, 226, (0.16 + 0.6 * L) * a); c.beginPath(); c.arc(p[0] - r * 0.3, p[1] - r * 0.32, r * 0.24, 0, TAU); c.fill();
    });
    if (lit > 0) for (let i = 0; i < 12; i++) { const u = (t * 0.17 + i / 12) % 1, a = i * 2.4 + t * 0.8, px = x + Math.cos(a) * (60 + u * 200) * s, py = y0 + dy * 2 - u * 520 * s, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 30 * s, WARM, 0.55 * al); c.fillStyle = C(255, 240, 206, 0.95 * al); c.beginPath(); c.arc(px, py, 4.5 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
