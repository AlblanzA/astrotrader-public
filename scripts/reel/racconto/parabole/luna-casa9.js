/* Parabola della Luna in casa 9 — «La donna con la porta».
   Scene proprie: p1 la steppa al tramonto, lei che cammina con una porta sulle spalle, e la casa dell'infanzia che svanisce lasciando in piedi solo la porta; p2 la porta aperta in mezzo all'erba, con altra erba
   dall'altra parte; p3 il lungo cammino davanti a templi, mare e città, poi la notte di vento con la porta a fare da riparo; p4 qualcuno bussa, la porta si apre, il ragazzo entra e si siede al fuoco;
   p5 il cammino e la porta aperta con gli ospiti attorno al fuoco; cta la stessa scena da più lontano con la luna sopra la porta. Motivo: la porta in piedi da sola che si apre e lascia uscire la luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, ACC, sc, lin, sky, glow, stars, moon, chart, fig, flame, embers, archWin } = A;
  const R = rng(9909), GY = 1250, WARM = [255, 196, 120], PALE = [226, 234, 255], DK = [22, 92, 78];
  const K = (c, a = 1) => C(c[0], c[1], c[2], a), mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const wrap = (x, m, o = 0) => ((x % m) + m) % m - o;
  const PAL = { // cielo alto, medio, basso; monti, colline, terreno, fili d'erba
    dusk: [[40, 28, 84], [150, 74, 120], [255, 168, 112], [112, 66, 118], [70, 42, 88], [38, 24, 56], [214, 138, 96]],
    day: [[64, 120, 178], [158, 200, 206], [252, 232, 190], [124, 158, 172], [96, 142, 118], [58, 92, 76], [212, 222, 140]],
    dawn: [[84, 96, 168], [214, 156, 178], [255, 220, 170], [140, 118, 164], [104, 88, 130], [60, 52, 84], [246, 196, 146]],
    sea: [[46, 104, 168], [130, 190, 214], [236, 236, 214], [86, 146, 178], [60, 112, 146], [64, 82, 92], [206, 214, 158]],
    city: [[30, 24, 82], [112, 60, 130], [248, 142, 118], [84, 52, 112], [56, 38, 88], [34, 24, 56], [206, 128, 108]],
    night: [[6, 9, 32], [20, 32, 78], [58, 76, 130], [36, 48, 94], [25, 34, 72], [17, 23, 50], [98, 124, 150]],
    storm: [[10, 12, 30], [28, 34, 62], [56, 64, 96], [34, 40, 66], [25, 30, 52], [17, 20, 40], [86, 100, 124]],
  };
  const TUFT = Array.from({ length: 150 }, () => ({ x: R() * 1900, y: Math.pow(R(), 1.4), h: 22 + R() * 46, b: (R() - 0.5) * 18, p: R() * TAU }));
  const ridge = (x) => 860 - 70 * Math.abs(Math.sin(x * 0.0036 + 0.6)) - 40 * Math.abs(Math.sin(x * 0.0091 + 2)) - 12 * Math.sin(x * 0.031), hill = (x) => 1010 - 46 * Math.sin(x * 0.0044 + 1) - 20 * Math.sin(x * 0.0107 + 3);
  const TX = Array.from({ length: 12 }, () => ({ x: R() * 1900, y: 180 + R() * 420, w: 120 + R() * 220, v: 8 + R() * 14 }));
  function grass(c, t, q, dx, y0, y1, par, wind, a, seed) { c.lineCap = 'round'; for (let i = seed; i < TUFT.length; i += 2) { const e = TUFT[i], y = lerp(y0, y1, e.y), k = lerp(0.7, 1.35, e.y), x = wrap(e.x - dx * par, 1900, 400), h = e.h * k, sw = (Math.sin(t * (1.5 + wind) + e.p + x * 0.006) * 9 + wind * 20) * k; c.strokeStyle = K(mix(q[5], q[6], 0.35 + 0.5 * (1 - e.y)), a); c.lineWidth = 2.6 * k; for (const j of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + j * 5 * k, y); c.quadraticCurveTo(x + j * 7 * k, y - h * 0.6, x + j * 13 * k + e.b + sw, y - h * (1 - Math.abs(j) * 0.2)); c.stroke(); } } }
  // la terra: due tavolozze mescolate, dx scorrimento
  function land(c, t, a, b, k, o = {}) {
    const q = PAL[a].map((v, i) => mix(v, PAL[b][i], k)), dx = o.dx || 0, wind = o.wind || 0; const g = c.createLinearGradient(0, -100, 0, 1010); g.addColorStop(0, K(q[0])); g.addColorStop(0.55, K(q[1])); g.addColorStop(1, K(q[2])); c.fillStyle = g; c.fillRect(-700, -900, W + 1400, 1920);
    if (o.stars > 0) stars(c, t, o.stars, -dx * 0.04); if (o.sun) { glow(c, o.sun[0], o.sun[1], 560, [255, 214, 150], o.sun[2] || 0.5); c.fillStyle = C(255, 248, 224); c.beginPath(); c.arc(o.sun[0], o.sun[1], 66, 0, TAU); c.fill(); } if (o.mo) moon(c, o.mo[0], o.mo[1], o.mo[2], 1);
    if (o.mist !== 0) for (const e of TX) { const x = wrap(e.x + t * e.v - dx * 0.06, 1900, 400); c.fillStyle = K(mix(q[2], [255, 255, 255], 0.3), 0.13); c.beginPath(); c.ellipse(x, e.y, e.w, 13, 0, 0, TAU); c.ellipse(x + e.w * 0.4, e.y + 16, e.w * 0.7, 9, 0, 0, TAU); c.fill(); }
    const lay = (f, col, par, y) => { c.fillStyle = K(col); c.beginPath(); c.moveTo(-700, y); for (let x = -700; x <= W + 700; x += 18) c.lineTo(x, f(x + dx * par)); c.lineTo(W + 700, y); c.closePath(); c.fill(); };
    lay(ridge, q[3], 0.1, 1300); if (o.mid) o.mid(q); lay(hill, q[4], 0.28, 1400); if (o.front) o.front(q);
    const gg = c.createLinearGradient(0, GY - 90, 0, 1420); gg.addColorStop(0, K(mix(q[5], q[6], 0.26))); gg.addColorStop(0.4, K(q[5])); gg.addColorStop(1, K(mix(q[5], [4, 5, 14], 0.6))); c.fillStyle = gg; c.beginPath(); c.moveTo(-700, 2300); for (let x = -700; x <= W + 700; x += 20) c.lineTo(x, GY - 78 + 8 * Math.sin((x + dx * 0.8) * 0.009)); c.lineTo(W + 700, 2300); c.closePath(); c.fill();
    grass(c, t, q, dx, GY - 62, GY - 6, 0.9, wind, 0.85, 0); return q;
  }
  // l'erba davanti, che copre i piedi
  const fore = (c, t, a, b, k, dx, wind = 0) => grass(c, t, PAL[a].map((v, i) => mix(v, PAL[b][i], k)), dx, GY + 22, GY + 80, 1, wind, 0.95, 1);
  /* la porta: x,y = centro della base; op = quanto è aperta (0..1); thru = disegna ciò che si vede dall'altra parte; fr = luce del fuoco; sh = tremito */
  const DW = 92, DH = 356;
  const shape = (c, w, h) => { c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, -h + w * 0.62); c.quadraticCurveTo(-w, -h, 0, -h); c.quadraticCurveTo(w, -h, w, -h + w * 0.62); c.lineTo(w, 0); c.closePath(); };
  const cres = (c, r) => { c.beginPath(); c.arc(0, 0, r, -Math.PI * 0.5, Math.PI * 0.5); c.quadraticCurveTo(r * 0.82, 0, 0, -r); c.closePath(); };
  function leaf(c, t, fr, star) { // l'anta, in coordinate -DW..DW, 0..-DH
    const g = c.createLinearGradient(0, -DH, 0, 0); g.addColorStop(0, K(mix(DK, ACC, 0.42 + 0.3 * fr))); g.addColorStop(1, K(mix(DK, ACC, 0.14 + 0.4 * fr))); shape(c, DW, DH); c.fillStyle = g; c.fill(); c.strokeStyle = K(mix([8, 40, 38], [20, 70, 60], fr), 0.9); c.lineWidth = 3; for (const k of [-46, 0, 46]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, -DH + 22); c.stroke(); }
    c.fillStyle = C(16, 20, 40, 0.9); for (const y of [-60, -236]) c.fillRect(-DW + 2, y, DW * 1.5, 13); c.save(); c.translate(-9, -286); cres(c, 27); c.fillStyle = K(mix([250, 226, 168], [255, 240, 200], fr), 0.95); c.fill(); c.restore(); glow(c, 4, -286, 62, [255, 226, 160], 0.35 + 0.3 * star);
    c.fillStyle = K(GOLD); c.beginPath(); c.arc(66, -160, 8.5, 0, TAU); c.fill();
  }
  function door(c, t, x, y, s, o = {}) {
    const op = o.op || 0, fr = o.fr || 0; c.save(); c.translate(x + (o.sh || 0), y); c.scale(s, s); c.rotate((o.rot || 0) * D); c.lineJoin = 'round';
    if (op > 0.01 && !o.noframe) { c.save(); shape(c, DW, DH); c.clip(); if (o.thru) o.thru(); else { c.fillStyle = C(20, 30, 70); c.fillRect(-DW, -DH, 2 * DW, DH); } c.restore(); }
    if (op <= 0.01) leaf(c, t, fr, 0); else { const a = op * 1.32, cs = Math.max(0.04, Math.cos(a)), sk = Math.sin(a) * 0.16; c.save(); c.transform(cs, sk, 0, 1, -DW + DW * cs, DW * sk); leaf(c, t, fr, 0); c.fillStyle = C(5, 7, 20, 0.3 * op); shape(c, DW, DH); c.fill(); c.restore(); }
    if (!o.noframe) { c.strokeStyle = K(mix([30, 24, 46], [122, 78, 58], fr)); c.lineWidth = 19; c.beginPath(); c.moveTo(-DW - 7, 6); c.lineTo(-DW - 7, -DH + DW * 0.58); c.quadraticCurveTo(-DW - 7, -DH - 8, 0, -DH - 8); c.quadraticCurveTo(DW + 7, -DH - 8, DW + 7, -DH + DW * 0.58); c.lineTo(DW + 7, 6); c.stroke(); c.strokeStyle = K(WARM, 0.3 + 0.5 * fr); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-DW - 16, 6); c.lineTo(-DW - 16, -DH + DW * 0.55); c.quadraticCurveTo(-DW - 16, -DH - 18, 0, -DH - 18); c.quadraticCurveTo(DW + 16, -DH - 18, DW + 16, -DH + DW * 0.55); c.lineTo(DW + 16, 6); c.stroke(); c.fillStyle = K(mix([30, 24, 46], [122, 78, 58], fr)); c.fillRect(-DW - 22, 0, 2 * DW + 44, 12); }
    c.restore();
  }
  // lei: con la porta sulle spalle (load 0..1) o senza
  function her(c, t, x, y, s, o = {}) {
    const f = o.face || 1, ld = o.load || 0; if (ld > 0) { const bob = (o.walk || 0) * Math.abs(Math.sin(o.phase || 0)) * 7 * s; c.save(); c.translate(x, 0); c.scale(f, 1); c.translate(-x, 0); c.globalAlpha *= clamp(ld * 2); door(c, t, x - 66 * s, y - 46 * s - bob, 0.94 * s, { rot: -9 + Math.sin((o.phase || 0) * 1) * 1.2 * (o.walk || 0), fr: o.fr || 0.1 }); c.restore(); }
    fig(c, t, x, y, s, { kind: 'gown', top: 'scarf', trim: ACC, face: f, arm: o.arm === undefined ? 40 : o.arm, armLen: o.armLen, lean: o.lean === undefined ? ld * 7 : o.lean, head: o.head || 0, walk: o.walk || 0, phase: o.phase || 0, warm: o.warm || 0.35, sit: o.sit || 0, seed: 1 });
    if (ld > 0) { c.save(); c.translate(x, y); c.scale(s * f, s); c.rotate(7 * D); c.strokeStyle = K([196, 148, 96], 0.95 * ld); c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-34, -268); c.quadraticCurveTo(22, -262, 26, -214); c.quadraticCurveTo(18, -176, -34, -166); c.stroke(); c.restore(); }
  }
  function camp(c, t, x, y, s, a) { if (a <= 0) return; c.fillStyle = C(20, 14, 26); for (const [dx, r] of [[-62, 0.3], [0, -0.1], [58, -0.35]]) { c.save(); c.translate(x + dx * s * 0.5, y - 8 * s); c.rotate(r); c.fillRect(-58 * s, -9 * s, 116 * s, 18 * s); c.restore(); } glow(c, x, y - 40 * s, 560 * s, WARM, 0.34 * a * (0.92 + 0.08 * Math.sin(t * 9))); flame(c, t, x, y - 8 * s, 0.62 * s * a, a); embers(c, t, x, y - 60 * s, 150 * s, 420 * s, a); }
  const cam = (c, px, py, z, ty = py) => { c.translate(540, ty); c.scale(z, z); c.translate(-px, -py); };
  const veil = (c, a) => { if (a > 0) { c.fillStyle = C(8, 8, 24, a); c.fillRect(-1200, -1200, W + 2400, 4600); } };
  // ciò che si vede dall'altra parte della porta: la stessa terra, in coordinate della porta
  const beyond = (c, t, p, mo) => () => { const q = PAL[p], g = c.createLinearGradient(0, -DH, 0, 0); g.addColorStop(0, K(mix(q[1], [255, 255, 255], 0.12))); g.addColorStop(0.62, K(q[2])); g.addColorStop(0.621, K(mix(q[4], q[6], 0.25))); g.addColorStop(1, K(q[5])); c.fillStyle = g; c.fillRect(-DW, -DH, 2 * DW, DH); if (mo) { for (let i = 0; i < 12; i++) { c.fillStyle = K(PALE, 0.5 + 0.4 * Math.sin(t * 2 + i)); c.beginPath(); c.arc(-80 + (i * 47) % 160, -330 + (i * 61) % 180, 2, 0, TAU); c.fill(); } } c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = -88 + (i * 37) % 178, y = -118 + (i * 53) % 118, h = 16 + y * -0.02 + (i % 4) * 8; c.strokeStyle = K(mix(q[5], q[6], 0.7), 0.9); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - h * 0.6, x + 8 + Math.sin(t * 1.8 + i) * 6, y - h); c.stroke(); } };
  const rain = (c, t, a) => { if (a <= 0) return; c.strokeStyle = C(180, 200, 240, 0.34 * a); c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < 110; i++) { const u = (t * 1.5 + i * 0.617) % 1, x = (i * 97 + u * -260) % 1400 - 60, y = -80 + u * 1420; c.moveTo(x, y); c.lineTo(x - 16, y + 46); } c.stroke(); };
  // i paesi attraversati in p3
  function temple(c, x, y, s, q) { const a = mix(q[4], [255, 232, 206], 0.34), b = mix(q[4], [20, 14, 50], 0.35); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = K(a); c.beginPath(); c.moveTo(-250, -250); c.lineTo(0, -352); c.lineTo(250, -250); c.closePath(); c.fill(); c.fillRect(-250, -250, 500, 26); c.fillStyle = K(b); c.fillRect(-214, -224, 428, 200); c.fillStyle = K(a); for (let i = 0; i < 6; i++) c.fillRect(-226 + i * 84, -226, 32, 206); for (let i = 0; i < 3; i++) c.fillRect(-250 - i * 20, -24 + i * 16, 500 + i * 40, 18); glow(c, 0, -110, 130, WARM, 0.5); c.fillStyle = K(WARM, 0.8); archWin(c, 0, -24, 50, 120); c.fill(); c.restore(); }
  function stupa(c, x, y, s, q) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = K(mix(q[4], [255, 220, 200], 0.2)); c.beginPath(); c.moveTo(-90, 0); c.bezierCurveTo(-96, -110, -40, -140, -10, -150); c.lineTo(0, -240); c.lineTo(10, -150); c.bezierCurveTo(40, -140, 96, -110, 90, 0); c.closePath(); c.fill(); c.fillRect(-116, -14, 232, 20); c.restore(); }
  function sea(c, t, x0, x1, q) { const g = c.createLinearGradient(0, 940, 0, 1180); g.addColorStop(0, C(126, 194, 212)); g.addColorStop(1, C(30, 92, 138)); c.fillStyle = g; c.save(); c.beginPath(); c.moveTo(x0, 1180); c.bezierCurveTo(x0 + 40, 1010, x0 + 130, 944, x0 + 330, 944); c.lineTo(x1 - 330, 944); c.bezierCurveTo(x1 - 130, 944, x1 - 40, 1010, x1, 1180); c.closePath(); c.fill(); c.clip(); for (let i = 0; i < 9; i++) { const y = 956 + i * i * 2.6; c.strokeStyle = C(240, 250, 255, 0.22 + i * 0.05); c.lineWidth = 1.5 + i * 0.4; c.beginPath(); for (let x = x0; x <= x1; x += 14) c.lineTo(x, y + Math.sin(x * 0.03 + t * 1.6 + i * 2) * (2 + i * 0.8)); c.stroke(); } c.restore(); for (const [k, s] of [[0.36, 1], [0.64, 0.7]]) { const x = lerp(x0, x1, k) + Math.sin(t * 0.4 + k * 9) * 20, y = 985 + s * 20; c.fillStyle = C(20, 34, 62); c.beginPath(); c.moveTo(x - 44 * s, y - 10 * s); c.lineTo(x + 44 * s, y - 10 * s); c.lineTo(x + 28 * s, y + 8 * s); c.lineTo(x - 30 * s, y + 8 * s); c.fill(); c.fillStyle = C(255, 240, 220, 0.95); c.beginPath(); c.moveTo(x, y - 110 * s); c.quadraticCurveTo(x + 52 * s, y - 50 * s, x + 4 * s, y - 16 * s); c.closePath(); c.fill(); } }
  const TOW = Array.from({ length: 15 }, (_, i) => ({ x: i * 62 + R() * 18, w: 50 + R() * 30, h: 120 + R() * 190, k: i % 4, p: R() }));
  function city(c, t, x0, q) { for (const e of TOW) { const x = x0 + e.x, y = 1120, col = mix(q[4], [18, 12, 44], 0.3 + 0.3 * e.p); c.fillStyle = K(col); c.fillRect(x - e.w / 2, y - e.h, e.w, e.h); if (e.k === 0) { c.beginPath(); c.moveTo(x - e.w / 2, y - e.h); c.bezierCurveTo(x - e.w * 0.72, y - e.h - 46, x - 8, y - e.h - 52, x, y - e.h - 92); c.bezierCurveTo(x + 8, y - e.h - 52, x + e.w * 0.72, y - e.h - 46, x + e.w / 2, y - e.h); c.fill(); } if (e.k === 1) { c.beginPath(); c.moveTo(x - e.w / 2 - 6, y - e.h); c.lineTo(x, y - e.h - 84); c.lineTo(x + e.w / 2 + 6, y - e.h); c.fill(); } if (e.k === 2) { c.beginPath(); c.arc(x, y - e.h, e.w / 2, Math.PI, 0); c.fill(); } for (let j = 0; j < 4; j++) for (const k of [-1, 1]) if ((j * 3 + k + Math.floor(e.p * 9)) % 3) { c.fillStyle = K(WARM, 0.75 + 0.2 * Math.sin(t * 2 + j + e.x)); c.fillRect(x + k * e.w * 0.22 - 5, y - e.h + 26 + j * 36, 10, 16); } } }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), cut = l1 - 0.2; if (s < cut) { const dx = s * 120, ph = s * 5.4; cam(c, 540, GY, lerp(1.0, 1.16, ease(prog(s, 0, cut))), GY); land(c, t, 'dusk', 'dusk', 0, { dx, sun: [770 - dx * 0.03, 800] }); her(c, t, lerp(330, 590, eout(prog(s, -0.5, 4))), GY + 12, 0.9, { load: 1, walk: 1, phase: ph, arm: 46, head: -4 }); fore(c, t, 'dusk', 'dusk', 0, dx); veil(c, ease(prog(s, cut - 0.5, cut))); }
      else { // la casa dell'infanzia, costruita attorno alla porta; poi svanisce e resta la porta
        const q = s - cut, L = d - cut, fade = ease(prog(q, L * 0.56, L * 0.92)), lead = ease(prog(q, 0.3, L * 0.4)), a = 1 - fade; cam(c, 540, 1060, lerp(1.06, 1.2, ease(q / L)), 1060); land(c, t, 'night', 'dusk', 0.25, { stars: 0.9, mo: [250, 360, 74] });
        c.save(); c.globalAlpha *= a; glow(c, 540, 1040, 560, WARM, 0.3); const wall = mix([44, 34, 62], [126, 84, 66], 0.55); c.fillStyle = K(wall); c.fillRect(272, 836, 536, GY - 826); c.fillStyle = C(32, 22, 46); c.beginPath(); c.moveTo(222, 846); c.lineTo(540, 606); c.lineTo(858, 846); c.closePath(); c.fill(); c.fillRect(690, 634, 44, 120); c.strokeStyle = K(WARM, 0.4); c.lineWidth = 3; c.beginPath(); c.moveTo(222, 846); c.lineTo(540, 606); c.lineTo(858, 846); c.stroke();
        for (let i = 0; i < 6; i++) { const u = (t * 0.16 + i / 6) % 1; c.fillStyle = C(190, 190, 220, 0.14 * (1 - u)); c.beginPath(); c.arc(712 + Math.sin(u * 5 + i) * 18 + u * 50, 630 - u * 200, 12 + u * 28, 0, TAU); c.fill(); } for (const x of [348, 732]) { archWin(c, x, 1080, 84, 132); c.fillStyle = K([255, 206, 130]); c.fill(); glow(c, x, 1020, 150, WARM, 0.5); c.strokeStyle = C(32, 22, 46); c.lineWidth = 7; c.stroke(); c.beginPath(); c.moveTo(x, 1080); c.lineTo(x, 948); c.moveTo(x - 42, 1024); c.lineTo(x + 42, 1024); c.stroke(); } c.restore();
        if (fade > 0 && fade < 1) for (let i = 0; i < 60; i++) { const x = 250 + (i * 83) % 580, y = 640 + (i * 131) % 600, u = clamp(fade * 1.7 - (i % 10) * 0.07); c.fillStyle = K(WARM, Math.sin(u * Math.PI)); c.beginPath(); c.arc(x + Math.sin(i + t) * 14, y - u * 190, 4, 0, TAU); c.fill(); }
        door(c, t, 540, GY + 2, 0.84, { fr: 0.35 }); fig(c, t, 772, GY + 16, 0.84, { kind: 'robe', top: 'bun', trim: WARM, face: -1, arm: lerp(60, 6, lead), warm: 0.7 }); fig(c, t, 346, GY + 22, 0.5, { kind: 'gown', top: 'scarf', trim: ACC, arm: lerp(50, -24, lead), head: -14, warm: 0.7 }); if (fade > 0) { c.save(); c.globalAlpha *= fade; c.restore(); }
        fore(c, t, 'night', 'dusk', 0.25, 0); veil(c, 1 - ease(prog(q, 0, 0.5))); }
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), up = ease(prog(s, 0.2, 1.3)), op = ease(prog(s, l1 * 0.36, l1 * 0.36 + 1.3)) * (1 - ease(prog(s, l1 - 0.1, l1 + 0.7))), go = s > l1 + 1.15, gg = Math.max(0, s - l1 - 1.15), zo = ease(prog(s, l1 * 0.36, l1 * 0.8)) * (1 - ease(prog(s, l1, l1 + 1)));
      const dx = gg * 110; cam(c, lerp(540, 590, zo), lerp(GY, 1120, zo), lerp(1.0, 1.34, zo), lerp(GY, 1060, zo)); land(c, t, 'day', 'day', 0, { dx, sun: [330, 520, 0.3] });
      if (!go) { door(c, t, 640, GY + 2, 0.88, { op, rot: (1 - up) * -62, fr: 0.25, thru: beyond(c, t, 'day') }); her(c, t, lerp(470, 424, up), GY + 14, 0.86, { arm: lerp(-20, lerp(6, 34, op), up), head: op > 0.5 ? 10 * ease(prog(s, l1 * 0.72, l1)) - 2 : -4, lean: op * 5 }); }
      else her(c, t, lerp(470, 640, ease(gg / 2.6)), GY + 14, 0.88, { load: 1, walk: 1, phase: gg * 5.6, arm: 46 });
      fore(c, t, 'day', 'day', 0, dx);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), cut = l1 - 0.3;
      if (s < cut) { const u = s / cut, X = lerp(0, 3000, u), k1 = ease(prog(u, 0.24, 0.42)), k2 = ease(prog(u, 0.56, 0.76)), pa = u < 0.5 ? 'dawn' : 'sea', pb = u < 0.5 ? 'sea' : 'city', k = u < 0.5 ? k1 : k2, sx = 1500 - X;
        cam(c, 540, GY, 1.04, GY); land(c, t, pa, pb, k, { dx: X * 0.55, sun: u < 0.5 ? [840 - 120 * u, lerp(640, 420, u * 2)] : undefined, stars: k2 * 0.5, mid: (q) => { if (sx < W + 700 && sx + 1250 > -700) { sea(c, t, sx, sx + 1250, q); } }, front: (q) => { temple(c, 470 - X * 0.9, 1176, 1.0, q); stupa(c, 850 - X * 0.9, 1172, 0.9, q); stupa(c, 160 - X * 0.9, 1172, 0.7, q); city(c, t, 3080 - X, q); } });
        her(c, t, 560 + Math.sin(s * 0.8) * 14, GY + 14, 0.86, { load: 1, walk: 1, phase: s * 6.4, arm: 46 }); fore(c, t, pa, pb, k, X * 0.55); veil(c, Math.max(1 - ease(prog(s, 0, 0.3)), ease(prog(s, cut - 0.45, cut)))); }
      else { const q = s - cut, fi = ease(prog(q, 1.8, 3.2)); cam(c, lerp(560, 540, ease(q / 5)), 1120, lerp(1.04, 1.2, ease(prog(q, 0, 5))), 1090); night(c, t, { storm: 1, fire: fi, sit: ease(prog(q, 1.2, 2.2)), head: 8 + 6 * fi }); veil(c, 1 - ease(prog(q, 0, 0.5))); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), kn = [0.45, 0.73, 1.01].reduce((a, k) => a + (s > k ? Math.exp(-(s - k) * 9) : 0), 0), stand = ease(prog(s, l1 + 0.3, l1 + 1.5)), op = ease(prog(s, l2 + 0.1, l2 + 1.3)), inn = ease(prog(s, l2 + 1.2, l2 + 2.9)), seat = ease(prog(s, l2 + 2.9, l2 + 3.7)), calm = ease(prog(s, l2, l2 + 4)), go = ease(prog(s, l1 + 1.3, l2 - 0.1)), ret = ease(prog(s, l2 + 1.0, l2 + 2.7)), zo = ease(prog(s, 0, 1.2)) * (1 - ease(prog(s, l2 + 1.4, l2 + 3.4)));
      cam(c, 540, lerp(1120, 1100, zo), lerp(1.16, 1.22, zo), lerp(1070, 1040, zo)); night(c, t, { storm: 1 - calm, fire: 1, hx: go * (1 - ret), mv: (go > 0.02 && go < 0.98) || (ret > 0.02 && ret < 0.98) ? 1 : 0, hf: ret > 0.02 && ret < 0.98 ? -1 : 1, sit: 1 - stand * (1 - ease(prog(s, l2 + 3.2, l2 + 4.2))), head: s < l1 ? lerp(14, -14, ease(prog(s, 0.5, 1))) : -4, sh: kn * 5 * Math.sin(s * 70), kn, op, boy: inn, seat, turned: ease(prog(s, 0.6, 1.1)) * (1 - ease(prog(s, l2 + 2.2, l2 + 3.2))), glowd: op, bo: s > l2 });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), cut = l1 - 0.3;
      if (s < cut) { const dx = 700 + s * 150; cam(c, 540, GY, 1.1, GY); land(c, t, 'dawn', 'day', 0.35, { dx, sun: [800, 560] }); her(c, t, 540 + s * 16, GY + 14, 0.9, { load: 1, walk: 1, phase: s * 5.8, arm: 40, head: -8, warm: 0.6 }); fore(c, t, 'dawn', 'day', 0.35, dx); veil(c, ease(prog(s, cut - 0.4, cut))); }
      else { home(c, t, s - cut); veil(c, 1 - ease(prog(s, cut, cut + 0.5))); }
    },
    cta(c, t, s, d) { home(c, t, t - (sc.p5.start + lin('p5', 1) - 0.3)); },
  };
  // la notte della porta chiusa: porta a destra, fuoco al centro, lei a sinistra del fuoco
  const DX = 752, FX = 446;
  function night(c, t, o) {
    const st = o.storm || 0; land(c, t, 'night', 'storm', st, { wind: 1.4 * st, stars: 0.95 * (1 - st), mist: 1, mo: st < 0.6 ? [330, lerp(430, 330, 1 - st), 70] : undefined }); if (o.fire > 0) glow(c, FX, 1160, 640, WARM, 0.2 * o.fire);
    const boyIn = o.boy || 0, B = (x, y, s, face, e = {}) => fig(c, t, x, y, s, { kind: 'tunic', top: 'cap', trim: WARM, face, warm: 0.7, arm: 36, seed: 4, ...e });
    door(c, t, DX, GY - 6, 0.86, { op: o.op, fr: 0.25 + 0.55 * (o.fire || 0), sh: o.sh, thru: () => { beyond(c, t, 'night', 1)(); glow(c, 0, -150, 150, PALE, 0.3); if (boyIn < 0.5) fig(c, t, 6, lerp(-26, -2, boyIn * 2), lerp(0.56, 0.64, boyIn * 2), { kind: 'tunic', top: 'cap', trim: WARM, face: -1, arm: 40, warm: 0.9, walk: boyIn > 0.02 ? 1 : 0, phase: t * 6 }); } });
    if (o.kn > 0.02) for (let i = 0; i < 3; i++) { c.strokeStyle = C(255, 232, 180, 0.75 * o.kn * (1 - i * 0.25)); c.lineWidth = 5; c.beginPath(); c.arc(DX, 1090, 44 + i * 30 + (1 - o.kn) * 40, 0, TAU); c.stroke(); }
    if (boyIn >= 0.5) { const k = (boyIn - 0.5) * 2, x = lerp(DX, 610, k), se = o.seat || 0; if (se < 1) { c.save(); c.globalAlpha *= 1 - se; B(x, lerp(GY - 6, GY + 20, k), lerp(0.56, 0.6, k), -1, { walk: k < 1 ? 1 : 0, phase: t * 6, arm: 38 }); c.restore(); }
      if (se > 0) { const sy = GY - 22, bs = 0.62; c.save(); c.globalAlpha *= se; c.fillStyle = C(40, 27, 36); c.beginPath(); c.roundRect(558, sy, 112, 34, 16); c.fill(); c.strokeStyle = K(WARM, 0.5); c.lineWidth = 2; c.stroke(); c.save(); c.beginPath(); c.rect(400, sy - 400, 400, 404); c.clip(); B(618, sy + 122 * bs, bs, -1, { arm: 22 + Math.sin(t * 1.5) * 4, head: -6, warm: 0.9 }); c.restore(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 15; for (const j of [0, 12]) { c.beginPath(); c.moveTo(622, sy - 6); c.lineTo(576 - j, sy - 4); c.lineTo(570 - j, GY + 22); c.lineTo(560 - j, GY + 22); c.stroke(); } c.restore(); } }
    const tu = o.turned || 0, sit = o.sit === undefined ? 1 : o.sit, hx = o.hx || 0;
    her(c, t, lerp(286, 578, hx), GY + lerp(16, 2, hx), 0.86, { face: o.hf || 1, sit: sit * 0.9, walk: o.mv || 0, phase: t * 6, arm: lerp(lerp(40, 4, hx), lerp(22, -6, tu), sit), head: o.head, warm: 0.3 + 0.5 * (o.fire || 0), lean: 0 }); camp(c, t, FX, GY + 14, 0.94, o.fire || 0);
    fore(c, t, 'night', 'storm', st, 0, 1.4 * st); rain(c, t, 0.9 * st);
  }
  // la casa che è ovunque: porta aperta, fuoco, ospiti che arrivano uno dopo l'altro; poi la luna sopra la porta
  function home(c, t, s) {
    const L = lin('p5', 2) - lin('p5', 1) + 0.3, end = sc.p5.end, up = 205 * ease(prog(t, end - 1.5, end + 1.2)), bk = ease(prog(t, end - 2, end + 8)), op = ease(prog(s, 0.9, 2.1)), fi = ease(prog(s, L * 0.36, L * 0.36 + 1)), mo = ease(prog(s, 1.0, L + 1.2)), DX2 = 540;
    c.save(); cam(c, 540, 1000, lerp(1.0, 0.94, bk), 1000 - up); land(c, t, 'dusk', 'night', 0.35 + 0.6 * mo, { stars: 0.3 + 0.7 * mo, mo: [540, lerp(900, 540, mo), 104] });
    const wa = ease(prog(t, end - 0.5, end + 2)); if (wa > 0) chart(c, t, s, 540, 540, 300, { alpha: 0.26 * wa, hi: 0.6 });
    if (op > 0) { c.save(); c.globalAlpha *= op * (0.35 + 0.4 * fi); const g = c.createLinearGradient(0, GY - 30, 0, GY + 190); g.addColorStop(0, K([255, 224, 160], 0.75)); g.addColorStop(1, K([255, 190, 110], 0)); c.fillStyle = g; c.beginPath(); c.moveTo(DX2 - 74, GY - 30); c.lineTo(DX2 + 74, GY - 30); c.lineTo(DX2 + 250, GY + 190); c.lineTo(DX2 - 250, GY + 190); c.closePath(); c.fill(); c.restore(); }
    const G = [['tunic', 'cap', 0.58, WARM, 686, -1, 0.42], ['robe', 'hood', 0.8, [186, 160, 255], 822, -1, 0.62], ['gown', 'bun', 0.76, [255, 150, 150], 380, 1, 0.82]], q = (i) => prog(s, L * G[i][6], L * G[i][6] + 2.2);
    door(c, t, DX2, GY - 30, 0.9, { op, fr: 0.3 + 0.6 * fi, thru: () => { beyond(c, t, 'night', 1)(); glow(c, 0, -160, 190, [255, 226, 170], 0.5 * fi); G.forEach((e, i) => { const k = q(i); if (k > 0 && k < 0.4) fig(c, t, 0, lerp(-30, 0, k / 0.4), e[2] * lerp(0.9, 1.05, k / 0.4), { kind: e[0], top: e[1], trim: e[3], face: e[5], arm: 40, walk: 1, phase: t * 6, warm: 0.9 }); }); } });
    G.forEach((e, i) => { const k = ease(clamp((q(i) - 0.4) / 0.6)); if (q(i) >= 0.4) fig(c, t, lerp(DX2, e[4], k), lerp(GY - 28, GY + 14, k), e[2], { kind: e[0], top: e[1], trim: e[3], face: k < 1 ? -e[5] : e[5], arm: k < 1 ? 40 : 14 + Math.sin(t * 1.5 + i) * 8, walk: k < 1 ? 1 : 0, phase: t * 6, warm: 0.5 + 0.5 * fi, head: -4, seed: i + 3 }); });
    her(c, t, 218, GY + 16, 0.86, { arm: lerp(20, 44 + Math.sin(t * 1.6) * 6, op), head: -6, warm: 0.4 + 0.5 * fi, lean: 0 }); camp(c, t, 556, GY + 44, 0.62, fi); fore(c, t, 'dusk', 'night', 0.35 + 0.6 * mo, 0);
    for (let i = 0; i < 20; i++) { const u = (t * 0.05 + i / 20) % 1, x = 120 + (i * 173) % 840 + Math.sin(t * 0.7 + i) * 24, y = 1180 - u * 700; c.fillStyle = K(WARM, 0.75 * fi * Math.sin(u * Math.PI)); c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill(); } c.restore();
  }
  // motivo: la porta in piedi da sola; b la costruisce dal basso, lit la apre e lascia uscire la luce della luna
  function motif(c, t, x, y, s, b, lit, ghost) {
    const yb = y - 20 * s, k = 1.28 * s; if (ghost > 0) { c.save(); c.translate(x, yb); c.scale(k, k); c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3 / k; shape(c, DW + 12, DH + 12); c.stroke(); c.translate(-9, -286); cres(c, 27); c.stroke(); c.restore(); c.setLineDash([]); }
    if (b <= 0) return; if (lit > 0) { glow(c, x, yb - 220 * s, 640 * s, [255, 226, 170], 0.42 * lit); c.save(); const g = c.createLinearGradient(0, yb, 0, yb + 120 * s); g.addColorStop(0, K([255, 228, 170], 0.75 * lit)); g.addColorStop(1, K([255, 200, 130], 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x - DW * k, yb); c.lineTo(x + DW * k, yb); c.lineTo(x + DW * k * 2.4, yb + 120 * s); c.lineTo(x - DW * k * 2.4, yb + 120 * s); c.closePath(); c.fill(); c.restore(); }
    c.save(); c.globalAlpha *= clamp(b * 1.8); const top = yb - 400 * k * ease(clamp(b * 1.15)); c.beginPath(); c.rect(x - 500, top, 1000, yb - top + 60); c.clip();
    door(c, t, x, yb, k, { op: lit * 0.9, fr: 0.25 + 0.65 * lit, thru: () => { const g = c.createLinearGradient(0, -DH, 0, 0); g.addColorStop(0, C(40, 56, 122)); g.addColorStop(0.6, C(150, 130, 170)); g.addColorStop(1, C(255, 214, 150)); c.fillStyle = g; c.fillRect(-DW, -DH, 2 * DW, DH); c.fillStyle = C(255, 246, 220); c.beginPath(); c.arc(10, -232, 46, 0, TAU); c.fill(); glow(c, 10, -232, 190, [255, 236, 190], 0.75); c.fillStyle = C(60, 74, 104); c.beginPath(); c.moveTo(-DW, 0); c.lineTo(-DW, -86); c.quadraticCurveTo(-30, -128, 20, -92); c.quadraticCurveTo(60, -70, DW, -104); c.lineTo(DW, 0); c.closePath(); c.fill(); c.fillStyle = C(255, 222, 160, 0.9); c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(40, -50, 6, -98); c.lineTo(14, -98); c.quadraticCurveTo(66, -50, 34, 0); c.closePath(); c.fill(); } }); c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
