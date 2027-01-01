/* Parabola di Venere in Bilancia — «La mugnaia e i due vicini».
   Scene proprie: p1 il mulino a vento nella pianura, la grande bilancia davanti alla porta, i due vicini che portano i sacchi e litigano;
   p2 la mano della mugnaia che tiene pari il giogo (il peso vero resta un'ombra tratteggiata); p3 la sera, il vento che cade, le pale ferme,
   i due vicini di spalle ai due lati; p4 il giorno di vento, la mano che si ritira, la bilancia che pende, un vicino che se ne va;
   p5 la stagione dopo, il grano alto, il vicino che torna con i sacchi; cta la pianura da più lontano con la bilancia accesa.
   Motivo: la bilancia a due piatti che trova l'equilibrio e si accende. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, chart, fig, o2, off2 } = A;
  const R = rng(707), GY = 1250, LT = [255, 226, 170], MX = 800, HUBY = 660, BX = 380, PIV = 850, BL = 170, CH = 200, TT = -0.15;
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[8, 10, 30], [22, 26, 70], [50, 48, 100]], day: [[62, 104, 172], [160, 182, 214], [255, 226, 180]], dusk: [[30, 26, 76], [116, 74, 120], [236, 146, 106]] };
  const WIND = Array.from({ length: 14 }, () => ({ y: 330 + R() * 820, v: 260 + R() * 300, p: R() * 1600, l: 90 + R() * 150 }));
  const WHEAT = Array.from({ length: 70 }, (_, i) => ({ x: -60 + i * 18 + R() * 10, h: 44 + R() * 40, p: R() * TAU }));
  const UP = Array.from({ length: 22 }, () => ({ x: 80 + R() * 920, v: 30 + R() * 50, p: R() }));
  // la pianura: cielo (day giorno, dusk sera), orizzonte basso con i campi, strisce di vento, grano alto (wheat)
  function land(c, t, o = {}) {
    const day = o.day || 0, dusk = o.dusk || 0, wind = o.wind === undefined ? 1 : o.wind;
    const col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.day[i], day));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - day - dusk * 0.6));
    if (day < 0.5 && dusk < 0.9) moon(c, 210, 330, 62, 0.9 * (1 - day * 2) * (1 - dusk));
    if (day > 0) glow(c, 180, 1150, 760, [255, 224, 170], 0.42 * day);
    if (dusk > 0) glow(c, 150, 1220, 680, [255, 160, 104], 0.4 * dusk);
    const fc = mix(mix([12, 15, 42], [40, 30, 66], dusk), [60, 88, 96], day); c.fillStyle = K(fc);
    c.beginPath(); c.moveTo(-240, GY); c.lineTo(-240, 1196); c.quadraticCurveTo(300, 1176, 700, 1190); c.quadraticCurveTo(1000, 1198, W + 240, 1184); c.lineTo(W + 240, GY); c.closePath(); c.fill();
    if (wind > 0) { c.lineCap = 'round'; for (const w of WIND) { const x = ((w.p + t * w.v) % 1700) - 300; const g = c.createLinearGradient(x, 0, x + w.l, 0); g.addColorStop(0, C(255, 244, 226, 0)); g.addColorStop(0.5, C(255, 244, 226, 0.3 * wind)); g.addColorStop(1, C(255, 244, 226, 0)); c.strokeStyle = g; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, w.y); c.quadraticCurveTo(x + w.l * 0.5, w.y - 10, x + w.l, w.y); c.stroke(); } }
    if (o.wheat > 0) for (const w of WHEAT) { const h = w.h * o.wheat, sx = w.x + Math.sin(t * 2.2 + w.p) * 9 * (0.3 + wind); c.strokeStyle = K([236, 196, 110], 0.8); c.lineWidth = 2.6; c.beginPath(); c.moveTo(w.x, GY + 2); c.quadraticCurveTo(w.x, GY - h * 0.6, sx, GY - h); c.stroke(); c.fillStyle = K([250, 214, 128], 0.95); c.beginPath(); c.ellipse(sx, GY - h - 7, 4, 10, 0.2, 0, TAU); c.fill(); }
  }
  function ground(c, o = {}) { const gc = mix(mix([5, 6, 16], [10, 8, 22], o.dusk || 0), [18, 22, 30], o.day || 0); c.fillStyle = K(gc); c.fillRect(-240, GY, W + 480, 900); c.fillStyle = C(255, 206, 140, 0.16); c.fillRect(-240, GY, W + 480, 3); }
  // il mulino: torre di pietra con la porta accesa, cappello e quattro pale a graticcio che girano (ang in radianti)
  function mill(c, t, ang, o = {}) {
    const day = o.day || 0, dusk = o.dusk || 0, x = MX, tc = mix(mix([18, 20, 50], [44, 34, 74], dusk), [62, 66, 108], day);
    c.fillStyle = K(tc); c.beginPath(); c.moveTo(x - 130, GY); c.lineTo(x - 74, 730); c.lineTo(x + 74, 730); c.lineTo(x + 130, GY); c.closePath(); c.fill();
    c.strokeStyle = K(LT, 0.16); c.lineWidth = 2; for (let i = 1; i < 6; i++) { const yy = 730 + i * 86, ww = 74 + 56 * (yy - 730) / 520; c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x + ww, yy); c.stroke(); }
    c.fillStyle = K(mix([10, 11, 30], [34, 30, 58], Math.max(day, dusk))); c.beginPath(); c.moveTo(x - 92, 734); c.quadraticCurveTo(x - 80, 610, x, 604); c.quadraticCurveTo(x + 80, 610, x + 92, 734); c.closePath(); c.fill();
    glow(c, x, GY - 70, 190, LT, 0.26); c.fillStyle = K([255, 214, 150], 0.82); c.beginPath(); c.moveTo(x - 38, GY); c.lineTo(x - 38, GY - 96); c.arc(x, GY - 96, 38, Math.PI, 0); c.lineTo(x + 38, GY); c.closePath(); c.fill();
    c.fillStyle = K([255, 220, 160], 0.75); c.beginPath(); c.arc(x, 900, 17, Math.PI, 0); c.lineTo(x + 17, 930); c.lineTo(x - 17, 930); c.closePath(); c.fill();
    c.save(); c.translate(x - 6, HUBY); c.rotate(ang); c.lineCap = 'round';
    for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); c.strokeStyle = K(INK); c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -270); c.stroke();
      c.fillStyle = K(mix([34, 36, 70], [236, 226, 214], day * 0.55 + dusk * 0.2), 0.9); c.fillRect(6, -266, 62, 196);
      c.strokeStyle = K(INK, 0.9); c.lineWidth = 3; for (let i = 0; i <= 5; i++) { c.beginPath(); c.moveTo(6, -266 + i * 39.2); c.lineTo(68, -266 + i * 39.2); c.stroke(); } c.beginPath(); c.moveTo(37, -266); c.lineTo(37, -70); c.moveTo(68, -266); c.lineTo(68, -70); c.stroke(); }
    c.fillStyle = K(INK); c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fill(); c.fillStyle = K(GOLD, 0.9); c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.restore();
  }
  // un sacco di grano legato in cima
  function sack(c, x, y, s, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= clamp(a); c.fillStyle = K([58, 50, 66]); c.strokeStyle = K(LT, 0.6); c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x - 30 * s, y); c.bezierCurveTo(x - 46 * s, y - 30 * s, x - 34 * s, y - 62 * s, x - 10 * s, y - 70 * s); c.lineTo(x - 16 * s, y - 86 * s); c.lineTo(x + 16 * s, y - 86 * s); c.lineTo(x + 10 * s, y - 70 * s); c.bezierCurveTo(x + 34 * s, y - 62 * s, x + 46 * s, y - 30 * s, x + 30 * s, y); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = K(ACC, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 12 * s, y - 70 * s); c.lineTo(x + 12 * s, y - 70 * s); c.stroke(); c.restore();
  }
  const panPos = (tilt, k) => [BX + k * Math.cos(tilt) * BL, PIV + k * Math.sin(tilt) * BL + CH];
  // la grande bilancia: palo, giogo che pende di tilt (positivo = piatto destro giù), catene e piatti; L e Rr = sacchi sui piatti; ghost = il peso vero tratteggiato; lit = accesa
  function scales(c, t, tilt, o = {}) {
    const lit = o.lit || 0; c.lineCap = 'round';
    if (lit > 0) glow(c, BX, PIV + 60, 420, LT, 0.3 * lit);
    c.strokeStyle = K(INK); c.lineWidth = 18; c.beginPath(); c.moveTo(BX, GY); c.lineTo(BX, PIV - 6); c.stroke(); c.lineWidth = 12; c.beginPath(); c.moveTo(BX - 70, GY - 2); c.lineTo(BX + 70, GY - 2); c.moveTo(BX - 52, GY); c.lineTo(BX, GY - 80); c.lineTo(BX + 52, GY); c.stroke();
    c.strokeStyle = K(GOLD, 0.5); c.lineWidth = 2.5; c.beginPath(); c.moveTo(BX - 5, GY - 6); c.lineTo(BX - 5, PIV); c.stroke();
    const draw = (tl, col, al, dash) => {
      const dx = Math.cos(tl) * BL, dy = Math.sin(tl) * BL; if (dash) c.setLineDash([12, 10]);
      c.strokeStyle = K(col, al); c.lineWidth = dash ? 5 : 9; c.beginPath(); c.moveTo(BX - dx, PIV - dy); c.lineTo(BX + dx, PIV + dy); c.stroke();
      for (const k of [-1, 1]) { const px = BX + k * dx, py = PIV + k * dy; c.lineWidth = dash ? 2 : 2.4; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 66, py + CH); c.moveTo(px, py); c.lineTo(px + 66, py + CH); c.stroke(); c.lineWidth = dash ? 4 : 7; c.beginPath(); c.moveTo(px - 74, py + CH); c.quadraticCurveTo(px, py + CH + 30, px + 74, py + CH); c.stroke(); }
      c.setLineDash([]);
    };
    if (o.ghost > 0) draw(o.ghostTilt === undefined ? TT : o.ghostTilt, ACC, 0.85 * o.ghost * (0.75 + 0.25 * Math.sin(t * 4)), true);
    draw(tilt, mix(GOLD, [255, 236, 190], lit), 0.95, false);
    for (const k of [-1, 1]) { const [px, py] = panPos(tilt, k), n = k < 0 ? (o.L || 0) : (o.Rr || 0); sack(c, px - 18, py + 6, 0.92, n); sack(c, px + 26, py + 8, k < 0 ? 1.08 : 0.8, n); }
    c.fillStyle = K(INK); c.beginPath(); c.arc(BX, PIV, 15, 0, TAU); c.fill(); c.fillStyle = K(mix(GOLD, [255, 240, 200], lit)); c.beginPath(); c.arc(BX, PIV, 7, 0, TAU); c.fill();
    c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 4; c.beginPath(); c.moveTo(BX, PIV); c.lineTo(BX - Math.sin(tilt) * 70, PIV - Math.cos(tilt) * 70); c.stroke();
  }
  const MIL = 724, NA = 148, NB = 914, SM = 0.84;
  const miller = (c, t, o = {}) => fig(c, t, o.x || MIL, GY, SM, { kind: 'gown', top: 'scarf', face: o.face || -1, arm: o.arm === undefined ? 40 : o.arm, head: o.head || 0, trim: ACC, warm: o.warm || 0, lean: o.lean || 0 });
  // i due vicini: A a sinistra (berretto), B a destra (cappuccio); carry = sacco in spalla
  function neigh(c, t, i, x, o = {}) {
    const f = o.face || (i ? -1 : 1), s = i ? 0.86 : 0.8;
    if (o.carry > 0) sack(c, x - f * 26, GY - 236 * s - (o.walk ? Math.abs(Math.sin(o.phase || 0)) * 6 : 0), 0.8, o.carry);
    fig(c, t, x, GY, s, { kind: i ? 'robe' : 'tunic', top: i ? 'hood' : 'cap', face: f, arm: o.arm === undefined ? 50 : o.arm, head: o.head || 0, walk: o.walk || 0, phase: o.phase || 0, lean: o.lean || 0, seed: i + 2 });
  }
  const spin = (t, k = 1) => t * 0.9 * k;
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), come = eout(prog(s, 0.5, 3.0)), put = ease(prog(s, 3.0, 3.9)), q = ease(prog(s, l1 + 0.6, l1 + 1.6)), w = Math.max(0, s - 3.5);
      const tilt = put > 0 ? TT + 0.2 * Math.cos(w * 4.2) * Math.exp(-w * 0.7) : Math.sin(s * 1.3) * 0.03;
      land(c, t, { day: 1 }); mill(c, t, spin(t), { day: 1 }); ground(c, { day: 1 });
      scales(c, t, tilt, { L: put, Rr: put });
      miller(c, t, { arm: 44 + Math.sin(s * 1.4) * 5, head: q * 8 });
      const xa = lerp(-130, NA, come), xb = lerp(1230, NB, come);
      neigh(c, t, 0, xa, { carry: 1 - put, walk: come < 1 ? 1 : 0, phase: s * 6, arm: q > 0 ? lerp(50, -18 + Math.sin(s * 9) * 24, q) : lerp(-40, 50, put), head: -q * 8 + q * Math.sin(s * 7) * 5 });
      neigh(c, t, 1, xb, { carry: 1 - put, walk: come < 1 ? 1 : 0, phase: s * 5.4, arm: q > 0 ? lerp(50, -14 + Math.sin(s * 8 + 2) * 26, q) : lerp(-40, 50, put), head: -q * 8 + q * Math.sin(s * 6 + 1) * 5 });
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), z = 1.18 + ease(prog(s, 0, d)) * 0.12, hold = ease(prog(s, 0.5, 1.8)), gh = ease(prog(s, l1 - 0.2, l1 + 1.0));
      c.translate(470, 1090); c.scale(z, z); c.translate(-470, -1090);
      const tilt = TT * (1 - hold) + (hold >= 1 ? Math.sin(s * 9) * 0.006 : 0);
      land(c, t, { day: 1 }); mill(c, t, spin(t), { day: 1 }); ground(c, { day: 1 });
      scales(c, t, tilt, { L: 1, Rr: 1, ghost: gh });
      miller(c, t, { arm: lerp(44, 14, hold), head: lerp(0, 12, gh), lean: -hold * 3 });
      hand(c, MIL, lerp(44, 14, hold), hold);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), dusk = ease(prog(s, 0, 2.6)), go = ease(prog(s, 0.8, 4.0)), dark = ease(prog(s, l1 - 0.3, d)), stop = prog(s, 0, l1 + 1.5);
      land(c, t, { day: 1 - dusk, dusk, wind: 1 - stop }); mill(c, t, 0.9 * (Math.min(s, l1 + 1.5) - Math.pow(Math.min(s, l1 + 1.5), 2) / (2 * (l1 + 1.5))), { day: 1 - dusk, dusk }); ground(c, { day: 1 - dusk, dusk });
      scales(c, t, 0, {});
      miller(c, t, { arm: lerp(44, 66, dark), head: dark * 16 });
      neigh(c, t, 0, lerp(NA + 90, 150, go), { face: -1, walk: go < 1 ? 1 : 0, phase: s * 5, carry: 1, arm: -40, head: 10, lean: 3 });
      neigh(c, t, 1, lerp(NB - 40, 912, go), { face: 1, walk: go < 1 ? 1 : 0, phase: s * 4.6, carry: 1, arm: -40, head: 10, lean: 3 });
      c.fillStyle = C(4, 5, 14, 0.34 * dark); c.fillRect(-300, 0, W + 600, 2200);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), rel = ease(prog(s, 1.6, 2.6)), w = Math.max(0, s - 2.0), say = ease(prog(s, l1, l1 + 0.9)), leave = ease(prog(s, l2 - 0.4, l2 + 2.3));
      const tilt = rel * (TT + 0.16 * Math.cos(w * 4.6) * Math.exp(-w * 0.6));
      land(c, t, { day: 1, wind: 1.5 }); mill(c, t, spin(t, 1.6), { day: 1 }); ground(c, { day: 1 });
      scales(c, t, tilt, { L: 1, Rr: 1 });
      const [px, py] = panPos(tilt, -1); if (say > 0) glow(c, px, py - 30, 150, LT, 0.4 * say * (0.8 + 0.2 * Math.sin(t * 3)));
      const mx = MIL, ma = lerp(lerp(14, 44, rel), -30, say);
      miller(c, t, { x: mx, arm: ma, head: -say * 6, lean: lerp(-3, 0, rel), warm: say * 0.5 }); if (rel < 1) hand(c, mx, ma, 1 - rel);
      neigh(c, t, 0, NA, { arm: lerp(56, 30, say), head: lerp(4, -8, say) });
      neigh(c, t, 1, lerp(NB, 1240, leave), { face: leave > 0 ? 1 : -1, arm: 60, head: lerp(4, 16, say), walk: leave > 0 && leave < 1 ? 1 : 0, phase: s * 4.4, lean: leave > 0 ? 4 : 0 });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) season(c, t, { back: eout(prog(s, 0.5, 3.2)), put: ease(prog(s, 3.2, 4.1)), w: Math.max(0, s - 3.7), lit: ease(prog(s, l1, l1 + 1.6)), ph: s });
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // la mano della mugnaia sul piatto: una piccola luce dove preme
  function hand(c, x, arm, a) { if (a <= 0) return; const hx = x - (24 + Math.cos(arm * D) * 116) * SM, hy = GY + (-250 + Math.sin(arm * D) * 116) * SM; glow(c, hx, hy, 46, ACC, 0.6 * a); c.fillStyle = K([255, 240, 214], 0.9 * a); c.beginPath(); c.arc(hx, hy, 6, 0, TAU); c.fill(); }
  // la stagione dopo: il grano alto, il vicino che torna con il sacco, la bilancia che pesa il vero e si accende
  function season(c, t, o) {
    const back = o.back, put = o.put, w = o.w, tilt = put > 0 ? -0.02 + 0.18 * Math.cos(w * 4.2) * Math.exp(-w * 0.7) : -0.12 + Math.sin(t * 1.3) * 0.01;
    land(c, t, { day: 1, wheat: 1 }); mill(c, t, spin(t), { day: 1 }); ground(c, { day: 1 });
    scales(c, t, tilt, { L: 1, Rr: put, lit: o.lit });
    miller(c, t, { arm: 52 + Math.sin(t * 1.6) * 4, head: -o.lit * 10, warm: 0.5 * o.lit });
    neigh(c, t, 0, NA, { arm: lerp(56, 20, o.lit), head: -o.lit * 6 });
    neigh(c, t, 1, lerp(1260, NB, back), { carry: 1 - put, walk: back < 1 ? 1 : 0, phase: o.ph * 5.4, arm: lerp(-40, lerp(50, 16, o.lit), put), head: -o.lit * 8 });
  }
  // finale: la pianura vista da più lontano, le pale che girano, la bilancia accesa in equilibrio, i tre insieme
  function finale(c, t, s) {
    const z = 1.1 - ease(prog(s, 0, 9)) * 0.2, up = ease(prog(s, 0.4, 3.2)) * 210;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    season(c, t, { back: 1, put: 1, w: 40, lit: 1, ph: 0 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K([244, 240, 255], 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: la bilancia a due piatti; b la costruisce (palo, giogo, piatti), lit le fa trovare l'equilibrio e la accende; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const yb = y - 60 * s, top = yb - 380 * s, L = 170 * s, ch = 190 * s, tilt = lerp(0.24 + Math.sin(t * 1.1) * 0.02, Math.sin(t * 2.4) * 0.03 * (1 - lit), lit);
    const shape = (tl, parts) => { const dx = Math.cos(tl) * L, dy = Math.sin(tl) * L; c.beginPath();
      if (parts > 0) { c.moveTo(x - 80 * s, yb); c.lineTo(x + 80 * s, yb); c.moveTo(x, yb); c.lineTo(x, top); }
      if (parts > 1) { c.moveTo(x - dx, top - dy); c.lineTo(x + dx, top + dy); }
      if (parts > 2) for (const k of [-1, 1]) { const px = x + k * dx, py = top + k * dy; c.moveTo(px, py); c.lineTo(px - 62 * s, py + ch); c.moveTo(px, py); c.lineTo(px + 62 * s, py + ch); c.moveTo(px - 72 * s, py + ch); c.quadraticCurveTo(px, py + ch + 44 * s, px + 72 * s, py + ch); } };
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; shape(0.24, 3); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) glow(c, x, top + 150 * s, 560 * s, [255, 220, 160], 0.5 * lit);
    c.save(); c.globalAlpha *= clamp(b * 1.5);
    c.strokeStyle = K(mix(GOLD, [255, 240, 204], lit), 0.95); c.lineWidth = 9 * s + 2; shape(tilt, b < 0.3 ? 1 : b < 0.6 ? 2 : 3); c.stroke();
    c.fillStyle = K(mix(GOLD, [255, 244, 214], lit)); c.beginPath(); c.arc(x, top, 13 * s, 0, TAU); c.fill();
    if (b >= 0.6) for (const k of [-1, 1]) { const px = x + k * Math.cos(tilt) * L, py = top + k * Math.sin(tilt) * L + ch; glow(c, px, py - 10 * s, 90 * s, k < 0 ? ACC : LT, 0.3 + 0.5 * lit); c.fillStyle = K(k < 0 ? ACC : LT, 0.95); c.beginPath(); c.arc(px, py - 6 * s, (k < 0 ? 24 : 24) * s, 0, TAU); c.fill(); }
    c.restore();
    if (lit > 0) for (let i = 0; i < 12; i++) { const u = (t * 0.16 + i / 12) % 1, a = i * 2.4 + t * 0.7, px = x + Math.cos(a) * (60 + u * 240) * s, py = top + 120 * s - u * 520 * s, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 30 * s, LT, 0.55 * al); c.fillStyle = K([255, 244, 220], 0.95 * al); c.beginPath(); c.arc(px, py, 4.4 * s, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
