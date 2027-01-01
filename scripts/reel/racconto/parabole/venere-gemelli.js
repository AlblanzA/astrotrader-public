/* Parabola di Venere in Gemelli — «La burattinaia e il silenzio».
   Scene proprie: p1 la piazza al crepuscolo, il carro-teatro con le bandierine e le due marionette che si lanciano battute di luce, la gente che arriva e ride;
   p2 le battute sempre più fitte, senza un respiro, e la paura: la gente che sbiadisce come se se ne andasse;
   p3 da vicino: una marionetta fa una domanda (una luce più grande che resta sospesa fra le due), nessuna battuta arriva, le due restano ferme faccia a faccia;
   p4 la piazza trattiene il fiato, nessuno si muove; poi una marionetta va dall'altra e le appoggia la testa, la luce sospesa si accende e la gente si avvicina;
   p5 lo spettacolo di dopo, con le pause fra una battuta e l'altra in cui la luce torna e la gente si sporge; cta il carro sulla strada all'alba, verso la stella del mattino.
   Motivo: le due marionette appese a una sola croce di legno, faccia a faccia, con la luce che si accende nel vuoto fra loro. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, flame, chart, fig, o2, off2 } = A;
  const R = rng(613), GY = 1250, CX = 355, FL = GY - 200, WT = GY - 420, BAR = GY - 480, HOV = GY - 408, LT = [255, 232, 180], COOL = [150, 178, 255], SKIN = [255, 238, 208];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[8, 9, 30], [24, 24, 72], [62, 50, 112]], dusk: [[34, 28, 84], [122, 72, 120], [240, 152, 104]], dawn: [[46, 56, 122], [172, 126, 152], [255, 208, 152]] };
  const HOUSES = Array.from({ length: 18 }, (_, i) => ({ x: -760 + i * 150 + R() * 40, w: 112 + R() * 56, h: 84 + R() * 82, rf: 40 + R() * 30, p: R() * 6 }));
  const TRAIL = Array.from({ length: 16 }, () => ({ p: R(), y: R(), v: 0.05 + R() * 0.05, k: R() > 0.5 ? 1 : 0 }));
  // il pubblico: un bambino seduto davanti, un uomo con il berretto, una donna con il fazzoletto (mv = di quanto si avvicinano)
  const AUD = [{ x: 658, s: 0.5, kind: 'robe', top: 'bare', sit: 1, mv: 12 }, { x: 775, s: 0.64, kind: 'robe', top: 'cap', beard: 1, mv: 24 }, { x: 908, s: 0.56, kind: 'gown', top: 'scarf', mv: 24 }];
  // cielo, stelle e luna: fuori dalla trasformazione di camera
  function backdrop(c, t, o = {}) {
    const dusk = o.dusk || 0, dawn = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.dawn[i], dawn));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - dusk * 0.6 - dawn * 0.8) * 0.8 + 0.2, -(o.dx || 0) * 0.04);
    moon(c, 850 - (o.dx || 0) * 0.02, 210, 50, 0.9 * (1 - dawn * 0.8) * (1 - dusk * 0.4));
    if (dusk > 0) glow(c, 860, GY - 60, 760, [255, 160, 100], 0.32 * dusk);
    if (dawn > 0) glow(c, 900, GY - 120, 820, [255, 210, 150], 0.36 * dawn);
    return col;
  }
  function cam(c, cx, z = 1, py = GY, sy = GY) { c.translate(540, sy); c.scale(z, z); c.translate(-cx, -py); }
  // la piazza: case lontane con le finestre accese, il campanile, il selciato e la pozza di luce sotto il carro
  function town(c, t, col, cx, o = {}) {
    const x0 = cx - 1500, x1 = cx + 1500, base = GY - 96, sh = (cx - 540) * 0.4, hc = mix([50, 46, 106], col[2], 0.28);
    c.fillStyle = K(hc); c.fillRect(900 + sh, base - 330, 62, 334); c.beginPath(); c.moveTo(892 + sh, base - 330); c.lineTo(931 + sh, base - 410); c.lineTo(970 + sh, base - 330); c.closePath(); c.fill();
    c.fillStyle = K(LT, 0.5 + 0.2 * Math.sin(t * 1.3)); c.fillRect(922 + sh, base - 300, 18, 30);
    HOUSES.forEach((h, i) => { const x = h.x + sh; c.fillStyle = K(hc); c.fillRect(x - h.w / 2, base - h.h, h.w, h.h + 4); c.beginPath(); c.moveTo(x - h.w / 2 - 8, base - h.h); c.lineTo(x, base - h.h - h.rf); c.lineTo(x + h.w / 2 + 8, base - h.h); c.closePath(); c.fill();
      c.fillStyle = K(LT, 0.42 + 0.22 * Math.sin(t * 1.7 + h.p)); c.fillRect(x - h.w * 0.24, base - h.h * 0.66, 15, 22); if (i % 2) c.fillRect(x + h.w * 0.12, base - h.h * 0.66, 15, 22); });
    c.fillStyle = K(mix([36, 32, 80], col[2], 0.16)); c.fillRect(x0, base, x1 - x0, 100);
    c.fillStyle = K([11, 9, 23]); c.fillRect(x0, GY, x1 - x0, 1900); c.fillStyle = K(LT, 0.13); c.fillRect(x0, GY, x1 - x0, 3);
    const lit = o.lit === undefined ? 1 : o.lit; if (lit > 0) { c.save(); c.translate(CX, GY + 30); c.scale(1, 0.15); glow(c, 0, 0, 560, [255, 196, 120], 0.5 * lit); c.restore(); }
  }
  function cartWheel(c, x, y, r, spin) {
    c.lineCap = 'round'; c.strokeStyle = K([46, 38, 78]); c.lineWidth = 7; for (let i = 0; i < 8; i++) { const a = spin + i * TAU / 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); }
    c.lineWidth = 14; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = K(LT, 0.34); c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, r + 7, 0, TAU); c.stroke();
    c.fillStyle = K([46, 38, 78]); c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill(); c.fillStyle = K(ACC, 0.85); c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill();
  }
  // il carro-teatro, parte dietro: montanti, tetto ad arco con la balza, lanterna appesa, bandierine verso le case
  function cartBack(c, t, x, o = {}) {
    const lit = o.lit === undefined ? 1 : o.lit, top = GY - 690;
    c.save(); c.translate(x, 0); c.lineCap = 'round';
    if (o.flags) { c.strokeStyle = K(LT, 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(250, top); c.quadraticCurveTo(480, top + 60, 780, top - 170); c.stroke();
      for (let i = 1; i < 10; i++) { const u = i / 10.4, fx = (1 - u) * (1 - u) * 250 + 2 * u * (1 - u) * 480 + u * u * 780, fy = (1 - u) * (1 - u) * top + 2 * u * (1 - u) * (top + 60) + u * u * (top - 170), w = Math.sin(t * 3.1 + i * 1.3) * 7; c.fillStyle = K([ACC, COOL, LT][i % 3], 0.88); c.beginPath(); c.moveTo(fx - 15, fy); c.lineTo(fx + 15, fy - 3); c.lineTo(fx + w, fy + 40); c.closePath(); c.fill(); } }
    c.strokeStyle = K([38, 32, 70]); c.lineWidth = 12; for (const u of [-222, 222]) { c.beginPath(); c.moveTo(u, FL); c.lineTo(u, top); c.stroke(); }
    c.strokeStyle = K(LT, 0.22); c.lineWidth = 2; for (const u of [-222, 222]) { c.beginPath(); c.moveTo(u + 7, FL); c.lineTo(u + 7, top); c.stroke(); }
    c.fillStyle = K([70, 50, 104]); c.beginPath(); c.moveTo(-250, top); c.quadraticCurveTo(0, top - 150, 250, top); c.lineTo(250, top + 30); for (let i = 0; i < 8; i++) c.quadraticCurveTo(250 - (i + 0.5) * 62.5, top + 64, 250 - (i + 1) * 62.5, top + 30); c.closePath(); c.fill();
    c.strokeStyle = K(ACC, 0.8); c.lineWidth = 3.5; c.beginPath(); c.moveTo(-250, top); c.quadraticCurveTo(0, top - 150, 250, top); c.stroke();
    c.lineWidth = 2; c.strokeStyle = K(ACC, 0.45); c.beginPath(); c.moveTo(250, top + 30); for (let i = 0; i < 8; i++) c.quadraticCurveTo(250 - (i + 0.5) * 62.5, top + 64, 250 - (i + 1) * 62.5, top + 30); c.stroke();
    const sw = Math.sin(t * 1.7) * 5, ly = top + 86; c.strokeStyle = K([38, 32, 70]); c.lineWidth = 3; c.beginPath(); c.moveTo(150, top + 40); c.lineTo(150 + sw, ly); c.stroke();
    glow(c, 150 + sw, ly + 22, 250, LT, 0.34 * lit * (0.88 + 0.12 * Math.sin(t * 8) * Math.sin(t * 5.1))); c.fillStyle = K([255, 226, 160], 0.35 + 0.65 * lit); c.beginPath(); c.roundRect(136 + sw, ly, 28, 42, 7); c.fill(); c.strokeStyle = K([38, 32, 70]); c.lineWidth = 3.5; c.stroke();
    c.restore();
  }
  // parte davanti: parapetto dipinto (il fondale delle marionette), pianale, ruote, lumini della ribalta, stanghe
  function cartFront(c, t, x, o = {}) {
    const lit = o.lit === undefined ? 1 : o.lit;
    c.save(); c.translate(x, 0); c.lineCap = 'round';
    const g = c.createLinearGradient(0, WT, 0, FL); g.addColorStop(0, K([30, 25, 66])); g.addColorStop(1, K(mix([30, 25, 66], [128, 92, 84], 0.6 * lit)));
    c.fillStyle = g; c.fillRect(-214, WT, 428, FL - WT); c.strokeStyle = K(ACC, 0.8); c.lineWidth = 4; c.strokeRect(-214, WT, 428, FL - WT); c.strokeStyle = K(ACC, 0.36); c.lineWidth = 2; c.strokeRect(-200, WT + 14, 400, FL - WT - 28);
    if (o.shaft) { c.strokeStyle = K([46, 38, 78]); c.lineWidth = 10; c.beginPath(); c.moveTo(236, FL + 12); c.lineTo(o.shaft[0] - x, o.shaft[1]); c.stroke(); c.strokeStyle = K(LT, 0.3); c.lineWidth = 2; c.beginPath(); c.moveTo(236, FL + 6); c.lineTo(o.shaft[0] - x, o.shaft[1] - 6); c.stroke(); }
    for (const u of [-150, 150]) cartWheel(c, u, GY - 90, 84, o.spin || 0);
    c.fillStyle = K([52, 40, 80]); c.fillRect(-240, FL, 480, 24); c.fillStyle = K(LT, 0.5); c.fillRect(-240, FL, 480, 3);
    if (lit > 0) for (const u of [-196, 0, 196]) { c.fillStyle = K([52, 40, 80]); c.fillRect(u - 9, FL - 8, 18, 9); flame(c, t + u, u, FL - 8, 0.1, lit); }
    c.restore();
  }
  // una marionetta (piedi in 0,0; guarda a destra; face:-1 la specchia). Restituisce la cima della testa, la mano e la bocca.
  function puppet(c, t, x, y, s, o = {}) {
    const f = o.face || 1, col = o.col || ACC, a = (o.lean || 0) * D, bob = o.bob || 0, kick = o.kick || 0, arm = (o.arm === undefined ? 62 : o.arm) * D, arm2 = (o.arm2 === undefined ? 112 : o.arm2) * D;
    const dk = mix(col, [26, 22, 58], 0.5);
    c.save(); c.translate(x, y - bob); c.scale(s * f, s); c.rotate(a); c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.glow > 0) glow(c, 0, -110, 170, col, 0.3 * o.glow);
    c.strokeStyle = K(dk); c.lineWidth = 9; c.beginPath(); c.moveTo(-4, -128); c.lineTo(-4 + Math.cos(arm2) * 54, -128 + Math.sin(arm2) * 54); c.stroke();
    for (const [hx, fx] of [[-10, -14 - kick], [10, 14 + kick]]) { c.strokeStyle = K(dk); c.lineWidth = 11; c.beginPath(); c.moveTo(hx, -66); c.lineTo((hx + fx) / 2 + 5, -33); c.lineTo(fx, -5); c.stroke(); c.strokeStyle = K(SKIN); c.lineWidth = 9; c.beginPath(); c.moveTo(fx - 2, -4); c.lineTo(fx + 13, -4); c.stroke(); }
    c.fillStyle = K(col); c.beginPath(); c.moveTo(-19, -138); c.lineTo(19, -138); c.lineTo(33, -62); c.quadraticCurveTo(0, -50, -33, -62); c.closePath(); c.fill();
    c.strokeStyle = K(dk); c.lineWidth = 3; c.beginPath(); c.moveTo(-25, -104); c.lineTo(25, -104); c.stroke(); c.fillStyle = K(dk); for (const yy of [-123, -88, -73]) { c.beginPath(); c.arc(2, yy, 3.2, 0, TAU); c.fill(); }
    c.save(); c.translate(0, -160); c.rotate((o.head || 0) * D);
    c.fillStyle = K(SKIN); c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.beginPath(); c.moveTo(19, -8); c.lineTo(35, 3); c.lineTo(19, 9); c.closePath(); c.fill();
    c.fillStyle = K([34, 26, 56]); c.beginPath(); c.arc(9, -4, 3, 0, TAU); c.fill();
    c.fillStyle = K(col);
    if (o.hat === 'bun') { c.beginPath(); c.arc(0, 0, 25.5, -0.55, Math.PI + 0.25, true); c.closePath(); c.fill(); c.beginPath(); c.arc(-23, -21, 12, 0, TAU); c.fill(); }
    else { c.beginPath(); c.moveTo(23, -12); c.quadraticCurveTo(6, -38, -38, -52); c.quadraticCurveTo(-20, -24, -25, -2); c.quadraticCurveTo(0, -20, 23, -12); c.closePath(); c.fill(); c.fillStyle = K(SKIN); c.beginPath(); c.arc(-39, -53, 5.5, 0, TAU); c.fill(); }
    c.restore();
    const ex = 4 + Math.cos(arm) * 54, ey = -128 + Math.sin(arm) * 54;
    c.strokeStyle = K(mix(col, SKIN, 0.3)); c.lineWidth = 9; c.beginPath(); c.moveTo(4, -128); c.lineTo(ex, ey); c.stroke(); c.fillStyle = K(SKIN); c.beginPath(); c.arc(ex, ey, 6.5, 0, TAU); c.fill();
    c.restore();
    const pt = (px, py) => [x + f * s * (px * Math.cos(a) - py * Math.sin(a)), y - bob + s * (px * Math.sin(a) + py * Math.cos(a))];
    return { top: pt(0, -184), hand: pt(ex, ey), mouth: pt(34, -150) };
  }
  // la croce di legno con i fili fino alla marionetta
  function bar(c, bx, by, tilt, p, a = 1) {
    const dx = Math.cos(tilt) * 34, dy = Math.sin(tilt) * 34; c.lineCap = 'round';
    c.strokeStyle = K(LT, 0.5 * a); c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx - dx * 0.5, by - dy * 0.5); c.lineTo(p.top[0], p.top[1]); c.moveTo(bx + (p.hand[0] > bx ? dx : -dx), by + (p.hand[0] > bx ? dy : -dy)); c.lineTo(p.hand[0], p.hand[1]); c.stroke();
    c.strokeStyle = K([96, 72, 70], a); c.lineWidth = 8; c.beginPath(); c.moveTo(bx - dx, by - dy); c.lineTo(bx + dx, by + dy); c.stroke(); c.strokeStyle = K(LT, 0.5 * a); c.lineWidth = 2; c.beginPath(); c.moveTo(bx - dx, by - dy - 4); c.lineTo(bx + dx, by + dy - 4); c.stroke();
  }
  // chi parla: a turno, con attacco e chiusura morbidi
  function talk(s, turn, k = 1) { const ph = ((s / turn) % 2 + 2) % 2, e = (u) => clamp(Math.min(u, 1 - u) * 6); return { spA: ph < 1 ? e(ph) * k : 0, spB: ph >= 1 ? e(ph - 1) * k : 0 }; }
  // le battute: piccole luci lanciate ad arco da una marionetta all'altra (T = ogni quanto, F = durata del volo)
  function words(c, s, gate, T, F, ma, mb, turn, hgt) {
    const j1 = Math.floor(s / T); for (let j = j1; j > j1 - Math.ceil(F / T) - 1; j--) { const tj = j * T, u = (s - tj) / F; if (j < 0 || u < 0 || u > 1 || !gate(tj)) continue;
      const sp = Math.floor(tj / turn) % 2, a = sp ? mb : ma, b = sp ? ma : mb, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * hgt * (0.6 + 0.4 * ((j * 37) % 10) / 10), al = Math.pow(Math.sin(u * Math.PI), 0.6);
      glow(c, x, y, 46, sp ? COOL : ACC, 0.85 * al); c.fillStyle = K([255, 246, 218], al); c.beginPath(); c.arc(x, y, 6.2, 0, TAU); c.fill(); }
  }
  // la luce sospesa (la domanda, e poi il silenzio): un punto con quattro raggi che respira
  function qlight(c, t, x, y, a, k = 1) {
    if (a <= 0) return; const p = 0.82 + 0.18 * Math.sin(t * 2.6); glow(c, x, y, 120 * k, ACC, 0.55 * a * p); glow(c, x, y, 34 * k, [255, 248, 224], 0.9 * a);
    c.strokeStyle = K([255, 246, 214], 0.85 * a); c.lineWidth = 2.4; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const an = t * 0.5 + i * TAU / 4, r1 = 11 * k, r2 = (24 + 7 * Math.sin(t * 2.6 + i)) * k; c.beginPath(); c.moveTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); c.lineTo(x + Math.cos(an) * r2, y + Math.sin(an) * r2); c.stroke(); }
    c.fillStyle = K([255, 250, 232], a); c.beginPath(); c.arc(x, y, 6.5 * k, 0, TAU); c.fill();
  }
  // lo spettacolo: carro, burattinaia dietro il parapetto con le due croci, le due marionette davanti
  function show(c, t, st = {}) {
    const x = st.x === undefined ? CX : st.x, sA = st.spA || 0, sB = st.spB || 0, xa = x - 80, xb = st.xb === undefined ? x + 80 : st.xb, lit = st.lit === undefined ? 1 : st.lit, q = st.rate || 9, hold = st.hold === undefined ? 1 : st.hold;
    cartBack(c, t, x, { lit, flags: st.flags });
    if (hold) fig(c, t, x, GY - 260, 0.95, { kind: 'robe', top: 'hat', trim: ACC, face: st.pf || 1, head: st.ph || 0, warm: 0.45 * lit });
    cartFront(c, t, x, { lit, spin: st.spin, shaft: st.shaft });
    const bA = Math.abs(Math.sin(t * q)) * 8 * sA, bB = Math.abs(Math.sin(t * q + 1.3)) * 8 * sB, sw = Math.sin(t * 1.3) * 1.5, sw2 = Math.sin(t * 1.3 + 1.1) * 1.5, rest = hold ? 0 : 30;
    const ba = [xa + Math.sin(t * q * 0.5) * 4 * sA, BAR - bA * 0.6 + rest, Math.sin(t * q) * 0.2 * sA + 0.03 * Math.sin(t * 1.1)], bb = [xb + Math.sin(t * q * 0.5 + 2) * 4 * sB, BAR - bB * 0.6 + rest, Math.sin(t * q + 1.3) * 0.2 * sB - 0.03 * Math.sin(t * 1.2)];
    if (hold) { c.lineCap = 'round'; for (const [sx, b] of [[x - 26, ba], [x + 34, bb]]) { c.strokeStyle = K(INK); c.lineWidth = 22; c.beginPath(); c.moveTo(sx, GY - 492); c.lineTo(b[0], b[1] - 6); c.stroke(); c.strokeStyle = K([255, 190, 120], 0.3 + 0.2 * lit); c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx, GY - 504); c.lineTo(b[0], b[1] - 18); c.stroke(); } }
    const pa = puppet(c, t, xa, FL - 4, 1.12, { face: 1, col: ACC, hat: 'cap', bob: bA, lean: sw + (st.leanA || 0), head: (st.headA || 0) - 8 * sA + 5 * sB * Math.sin(t * 2.3), arm: lerp(st.armA === undefined ? 62 : st.armA, -28 + Math.sin(t * q * 0.8) * 26, sA), kick: Math.sin(t * q) * 6 * sA, glow: st.glow });
    const pb = puppet(c, t, xb, FL - 4, 1.12, { face: -1, col: COOL, hat: 'bun', bob: bB, lean: sw2 + (st.leanB || 0), head: (st.headB || 0) - 8 * sB + 5 * sA * Math.sin(t * 2.1 + 1), arm: lerp(62, -28 + Math.sin(t * q * 0.8 + 2) * 26, sB), kick: Math.sin(t * q + 1) * 6 * sB + (st.kickB || 0), glow: st.glow });
    bar(c, ba[0], ba[1], ba[2], pa); bar(c, bb[0], bb[1], bb[2], pb);
    if (hold) { c.fillStyle = K(INK); for (const b of [ba, bb]) { c.beginPath(); c.arc(b[0], b[1] - 6, 14, 0, TAU); c.fill(); } }
    return { pa, pb, mid: [(pa.mouth[0] + pb.mouth[0]) / 2, HOV] };
  }
  // il pubblico. come = arrivano, laugh = ridono, near = si avvicinano, rise = il bambino si alza, alpha = sbiadiscono
  function crowd(c, t, o = {}) {
    const al = o.alpha === undefined ? 1 : o.alpha, near = o.near || 0, come = o.come === undefined ? 1 : o.come, la = o.laugh || 0;
    AUD.forEach((p, i) => { const cm = i ? clamp(come * 1.5 - (i - 1) * 0.5) : 1, a = al * clamp(cm * 2.2); if (a <= 0) return;
      const x = p.x - p.mv * near + (1 - ease(cm)) * 46 + (o.dx || 0), sit = (p.sit || 0) * (1 - (o.rise || 0));
      c.save(); c.globalAlpha *= a;
      fig(c, t, x, GY + 2, p.s, { kind: p.kind, top: p.top, beard: p.beard, face: -1, sit, lean: 3.5 * near, head: -9 + Math.sin(t * 0.8 + i * 2) * 2.5 * (1 - (o.still || 0)), walk: cm < 1 ? 1 : la * 0.6, phase: cm < 1 ? t * 7 + i : t * 11 + i * 2, warm: 0.35 + 0.25 * near, seed: i + 3, arm: p.sit && sit > 0.5 ? 18 + la * (Math.sin(t * 10) * 14 - 12) : undefined });
      c.restore(); });
  }
  const scenes = {
    p1(c, t, s, d) {
      const k = ease(prog(s, 0, d)), l1 = lin('p1', 1), tk = talk(s, 1.5), laugh = ease(prog(s, l1 + 0.8, l1 + 1.8));
      const col = backdrop(c, t, { dusk: 1 - 0.55 * k }); cam(c, 540, 0.97 + 0.02 * k);
      town(c, t, col, 540);
      const r = show(c, t, Object.assign({ flags: 1, pf: tk.spB > tk.spA ? 1 : -1, ph: 9 }, tk));
      words(c, s, () => true, 0.3, 0.85, r.pa.mouth, r.pb.mouth, 1.5, 84);
      crowd(c, t, { come: ease(prog(s, 0.2, 3.0)), laugh });
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), fear = ease(prog(s, l1 - 0.4, l1 + 1.2)), tk = talk(s, 0.7);
      const col = backdrop(c, t, { dusk: 0.45 - 0.33 * ease(prog(s, 0, d)) }); cam(c, 540, 0.99);
      town(c, t, col, 540);
      const r = show(c, t, Object.assign({ flags: 1, rate: 15, pf: fear > 0.5 ? 1 : tk.spB > tk.spA ? 1 : -1, ph: lerp(9, -3, fear) }, tk));
      words(c, s, () => true, 0.17, 0.5, r.pa.mouth, r.pb.mouth, 0.7, 104);
      crowd(c, t, { alpha: 1 - 0.84 * fear, dx: 16 * fear, laugh: 0.6 * (1 - fear) });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), tq = Math.max(1.4, l1 - 2.7), on = 1 - ease(prog(s, tq - 0.6, tq - 0.1)), tk = talk(s, 1.1, on), ask = ease(prog(s, tq, tq + 0.7)), fade = ease(prog(s, l1 + 0.3, l1 + 3.0));
      const col = backdrop(c, t, { dusk: 0.12 }); cam(c, CX, 1.42, 900, 800);
      town(c, t, col, CX);
      const r = show(c, t, Object.assign({ flags: 1, pf: 1, ph: lerp(9, 17, fade), armA: lerp(lerp(62, -6, ask), 44, fade), headB: 7 * fade, headA: 3 * fade }, tk));
      words(c, s, (tj) => tj < tq - 0.7, 0.3, 0.85, r.pa.mouth, r.pb.mouth, 1.1, 84);
      if (ask > 0) { const u = ease(prog(s, tq, tq + 1.5)); qlight(c, t, lerp(r.pa.mouth[0], r.mid[0], u), lerp(r.pa.mouth[1], HOV, u) - Math.sin(u * Math.PI) * 26, ask * (1 - 0.55 * fade), 1); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), w = clamp(ease(prog(s, 0.2, 2.0)) - ease(prog(s, l2 - 0.5, l2 + 0.9)) + ease(prog(s, l3 - 0.7, l3 + 0.5)));
      const step = ease(prog(s, l2 + 0.3, l2 + 1.9)), le = ease(prog(s, l2 + 1.6, l2 + 2.9)), near = ease(prog(s, l3 + 0.2, l3 + 1.3)), walking = step > 0.02 && step < 0.98;
      const col = backdrop(c, t, { dusk: 0.1 }); cam(c, lerp(CX, 540, w), lerp(1.42, 0.99, w), lerp(900, GY, w), lerp(800, GY, w));
      town(c, t, col, lerp(CX, 540, w));
      if (le > 0) glow(c, CX - 24, GY - 330, 460, ACC, 0.2 * le);
      const r = show(c, t, { flags: 1, pf: 1, ph: lerp(17, 10, le), xb: lerp(CX + 80, CX + 32, step), kickB: walking ? Math.sin(s * 9) * 9 : 0, leanB: 11 * le, headB: lerp(7, 0, step) + 12 * le, headA: 3 + 5 * le, armA: 44, glow: le });
      qlight(c, t, r.mid[0], lerp(HOV, HOV - 40, le), lerp(0.45, 0.9, le), 1 + 0.1 * le);
      crowd(c, t, { alpha: ease(prog(w, 0.5, 0.95)), still: 1 - near, near, rise: near });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const u = s < l1 ? 1 : ((s - l1) / 3.2) % 1, pz = s < l1 ? 0 : clamp(Math.min(u, 0.58 - u) * 7), tk = talk(s, 1.5, 1 - pz);
        const col = backdrop(c, t, { dusk: 0.1 }); c.save(); cam(c, 540, 0.99); town(c, t, col, 540);
        const r = show(c, t, Object.assign({ flags: 1, pf: tk.spB > tk.spA ? 1 : -1, ph: 9, headA: 6 * pz, headB: 6 * pz, glow: pz }, tk));
        words(c, s, (tj) => tj < l1 - 0.3 || ((tj - l1) / 3.2) % 1 >= 0.58, 0.5, 0.95, r.pa.mouth, r.pb.mouth, 1.5, 84);
        qlight(c, t, r.mid[0], HOV - 20, pz, 1.1); crowd(c, t, { near: 0.35 + 0.65 * pz, laugh: 0.7 * (1 - pz), rise: 1 }); c.restore(); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il carro sulla strada all'alba, la burattinaia lo tira verso la stella del mattino, le due marionette viaggiano vicine con la luce fra loro
  function finale(c, t, s) {
    const z = 0.9 - ease(prog(s, 0, 9)) * 0.1, up = ease(prog(s, 0.4, 3.2)) * 215, off = s * 90, X0 = 410, col = backdrop(c, t, { dawn: 0.55 + 0.25 * ease(prog(s, 0, 8)) });
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    const sx = 872, sy = 600 - up * 0.5; glow(c, sx, sy, 150, [255, 240, 200], 0.5 * (0.85 + 0.15 * Math.sin(t * 2.2))); c.strokeStyle = K([255, 248, 226], 0.9); c.lineWidth = 2.5; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const an = i * TAU / 4, r2 = 26 + 6 * Math.sin(t * 2.2 + i); c.beginPath(); c.moveTo(sx + Math.cos(an) * 8, sy + Math.sin(an) * 8); c.lineTo(sx + Math.cos(an) * r2, sy + Math.sin(an) * r2); c.stroke(); } c.fillStyle = K([255, 250, 234]); c.beginPath(); c.arc(sx, sy, 6, 0, TAU); c.fill();
    c.save(); cam(c, 520, z, 1010, 1010 - up);
    const x0 = -900, x1 = 1900, far = (x) => GY - 170 - 70 * Math.sin((x + off * 0.25) * 0.0042 + 0.6) - 26 * Math.sin((x + off * 0.25) * 0.011 + 2), near = (x) => GY - 52 - 30 * Math.sin((x + off * 0.6) * 0.0063 + 4) - 10 * Math.sin((x + off * 0.6) * 0.017);
    c.fillStyle = K(mix([62, 60, 124], col[2], 0.34)); c.beginPath(); c.moveTo(x0, GY + 4); for (let x = x0; x <= x1; x += 30) c.lineTo(x, far(x)); c.lineTo(x1, GY + 4); c.closePath(); c.fill();
    const vx = 40 - off * 0.25, vy = far(vx) + 6; c.fillStyle = K(mix([50, 46, 106], col[2], 0.3)); for (const [dx, w, h] of [[-70, 44, 38], [-24, 40, 52], [22, 30, 96], [60, 46, 34]]) { c.fillRect(vx + dx, vy - h, w, h + 8); c.beginPath(); c.moveTo(vx + dx - 4, vy - h); c.lineTo(vx + dx + w / 2, vy - h - 20); c.lineTo(vx + dx + w + 4, vy - h); c.closePath(); c.fill(); }
    c.fillStyle = K(mix([34, 31, 76], col[2], 0.16)); c.beginPath(); c.moveTo(x0, GY + 4); for (let x = x0; x <= x1; x += 30) c.lineTo(x, near(x)); c.lineTo(x1, GY + 4); c.closePath(); c.fill();
    for (let i = 0; i < 7; i++) { const x = (((i * 400 - off * 0.6) % 2800) + 2800) % 2800 - 900, h = 96 + (i % 3) * 22, yb = near(x) + 8; c.fillStyle = K(mix([30, 27, 68], col[2], 0.14)); c.beginPath(); c.ellipse(x, yb - h / 2, 15, h / 2, 0, 0, TAU); c.fill(); }
    c.fillStyle = K([11, 9, 23]); c.fillRect(x0, GY, x1 - x0, 1900); c.fillStyle = K(LT, 0.16); c.fillRect(x0, GY, x1 - x0, 3);
    for (const m of TRAIL) { const u = (t * m.v + m.p) % 1, x = X0 - 40 - u * 560, y = GY - 330 - m.y * 160 - Math.sin(u * 4 + m.p * 9) * 26 - u * 90, al = Math.sin(u * Math.PI); glow(c, x, y, 24, m.k ? COOL : ACC, 0.5 * al); c.fillStyle = K([255, 246, 218], 0.9 * al); c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); }
    const px = X0 + 372, ph = s * 6.4, hy = GY + 2 - 0.95 * 192 - Math.abs(Math.sin(ph)) * 6;
    const r = show(c, t, { x: X0, hold: 0, lit: 1, spin: off / 84, shaft: [px - 70, hy], xb: X0 + 32, leanB: 11, headB: 12, headA: 8, armA: 44, glow: 0.6 });
    qlight(c, t, r.mid[0], HOV - 40, 0.85, 1);
    fig(c, t, px, GY + 2, 0.95, { kind: 'robe', top: 'hat', trim: ACC, face: 1, walk: 1, phase: ph, arm: 150, armLen: 112, head: -5, lean: 4, warm: 0.5 });
    c.restore();
  }
  // motivo: due marionette appese a una sola croce, faccia a faccia; b fa comparire la croce, scendere i fili e arrivare le due figure; lit accende la luce nel vuoto fra loro; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, by = y - 266 * k, gap = 86 * k, ps = 0.98 * k, my = y - 150 * k;
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - 150 * k, by); c.lineTo(x + 150 * k, by);
      for (const u of [-1, 1]) { const px = x + u * gap; c.moveTo(px, by); c.lineTo(px, y - 184 * ps); c.moveTo(px + 24 * ps, y - 160 * ps); c.arc(px, y - 160 * ps, 24 * ps, 0, TAU); c.moveTo(px - 19 * ps, y - 136 * ps); c.lineTo(px + 19 * ps, y - 136 * ps); c.lineTo(px + 33 * ps, y - 60 * ps); c.lineTo(px - 33 * ps, y - 60 * ps); c.closePath(); c.moveTo(px - 12 * ps, y - 60 * ps); c.lineTo(px - 14 * ps, y); c.moveTo(px + 12 * ps, y - 60 * ps); c.lineTo(px + 14 * ps, y); }
      c.moveTo(x + 20 * k, my); c.arc(x, my, 20 * k, 0, TAU); c.stroke(); c.restore(); }
    if (b <= 0) return;
    const ba = clamp(b * 3), st = ease(prog(b, 0.1, 0.5)), pu = ease(prog(b, 0.4, 0.95)), sw = Math.sin(t * 1.3) * 1.6;
    if (lit > 0) glow(c, x, my, 430 * k, ACC, 0.34 * lit);
    c.save(); c.globalAlpha *= pu;
    const pa = puppet(c, t, x - gap, y - (1 - pu) * 16 * k, ps, { face: 1, col: ACC, hat: 'cap', lean: sw + 5 * lit, head: 8 * lit, arm: lerp(62, 26, lit), glow: lit });
    const pb = puppet(c, t, x + gap, y - (1 - pu) * 16 * k, ps, { face: -1, col: COOL, hat: 'bun', lean: Math.sin(t * 1.3 + 1.1) * 1.6 + 5 * lit, head: 8 * lit, arm: lerp(62, 26, lit), glow: lit });
    c.restore();
    c.save(); c.globalAlpha *= ba; c.lineCap = 'round';
    c.strokeStyle = K(LT, 0.6); c.lineWidth = 1.8; c.beginPath(); for (const [p, u] of [[pa, -1], [pb, 1]]) { const tx = x + u * gap, ex = x + u * 138 * k; c.moveTo(tx, by); c.lineTo(lerp(tx, p.top[0], st), lerp(by, p.top[1], st)); c.moveTo(ex, by); c.lineTo(lerp(ex, p.hand[0], st), lerp(by, p.hand[1], st)); } c.stroke();
    c.strokeStyle = K([104, 78, 72]); c.lineWidth = 11 * k; c.beginPath(); c.moveTo(x - 150 * k, by); c.lineTo(x + 150 * k, by); c.stroke(); c.strokeStyle = K(LT, 0.6); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 150 * k, by - 5 * k); c.lineTo(x + 150 * k, by - 5 * k); c.stroke();
    c.fillStyle = K(GOLD); c.beginPath(); c.arc(x, by, 10 * k, 0, TAU); c.fill();
    c.restore();
    const sp = prog(b, 0.84, 1) * (1 - lit); if (sp > 0) { glow(c, x, my, 46 * k, ACC, 0.6 * sp * (0.7 + 0.3 * Math.sin(t * 6))); c.fillStyle = K([255, 236, 190], 0.85 * sp); c.beginPath(); c.arc(x, my, 4 * k, 0, TAU); c.fill(); }
    if (lit > 0) qlight(c, t, x, my - 14 * k * lit, lit, 1.5 * k);
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
