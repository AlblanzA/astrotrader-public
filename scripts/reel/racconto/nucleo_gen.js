
  /* ===================== NUCLEO DELLA SERIE =====================
     Parte comune a tutti i racconti: ruota con casa o segno evidenziato, glifi dei pianeti, scene di insegnamento
     (gancio, luogo, tradizioni, interiore, lezione), figura d'ombra generica, cornice e dissolvenze.
     Ogni racconto è un modulo a parte (parabole/<id>.js) che registra le proprie scene p1..p5 e cta, più il «motivo»
     (l'oggetto simbolo della parabola) usato nelle scene interiore e lezione. */
  const P = window.SPEC || {}, ACC = P.accent || AMBER;
  const lin = (id, i) => { const L = sc[id].lines; return L[i < 0 ? Math.max(0, L.length + i) : Math.min(L.length - 1, i)] - sc[id].start; };
  Object.assign(GL, {
    venere: (c) => { c.moveTo(72, 36); c.arc(50, 36, 22, 0, TAU); c.moveTo(50, 58); c.lineTo(50, 92); c.moveTo(32, 76); c.lineTo(68, 76); },
    marte: (c) => { c.moveTo(65, 59); c.arc(43, 59, 22, 0, TAU); c.moveTo(59, 43); c.lineTo(82, 20); c.moveTo(60, 20); c.lineTo(82, 20); c.lineTo(82, 42); },
    mercurio: (c) => { c.moveTo(65, 52); c.arc(50, 52, 15, 0, TAU); c.moveTo(50, 67); c.lineTo(50, 93); c.moveTo(37, 81); c.lineTo(63, 81); c.moveTo(63, 25); c.arc(50, 25, 13, 0, Math.PI); },
    sole: (c) => { c.moveTo(84, 50); c.arc(50, 50, 34, 0, TAU); c.moveTo(54.5, 50); c.arc(50, 50, 4.5, 0, TAU); },
    luna: (c) => { c.moveTo(46, 14); c.arc(46, 50, 36, -Math.PI / 2, Math.PI / 2); c.bezierCurveTo(72, 78, 72, 22, 46, 14); },
    giove: (c) => { c.moveTo(20, 30); c.bezierCurveTo(26, 6, 60, 10, 55, 36); c.bezierCurveTo(52, 50, 36, 58, 18, 62); c.lineTo(84, 62); c.moveTo(64, 30); c.lineTo(64, 94); },
    urano: (c) => { c.moveTo(28, 14); c.lineTo(28, 60); c.moveTo(72, 14); c.lineTo(72, 60); c.moveTo(28, 38); c.lineTo(72, 38); c.moveTo(50, 38); c.lineTo(50, 68); c.moveTo(61, 80); c.arc(50, 80, 11, 0, TAU); },
    nettuno: (c) => { c.moveTo(78, 36); c.arc(50, 36, 28, 0, Math.PI); c.moveTo(22, 8); c.lineTo(22, 36); c.moveTo(78, 8); c.lineTo(78, 36); c.moveTo(50, 10); c.lineTo(50, 94); c.moveTo(34, 76); c.lineTo(66, 76); c.moveTo(12, 18); c.lineTo(22, 8); c.lineTo(32, 18); c.moveTo(68, 18); c.lineTo(78, 8); c.lineTo(88, 18); c.moveTo(40, 20); c.lineTo(50, 10); c.lineTo(60, 20); },
    plutone: (c) => { c.moveTo(78, 34); c.arc(50, 34, 28, 0, Math.PI); c.moveTo(59, 30); c.arc(50, 30, 9, 0, TAU); c.moveTo(50, 62); c.lineTo(50, 94); c.moveTo(34, 80); c.lineTo(66, 80); },
    chirone: (c) => { c.moveTo(42, 8); c.lineTo(42, 66); c.moveTo(42, 40); c.lineTo(76, 10); c.moveTo(42, 40); c.lineTo(76, 68); c.moveTo(56, 80); c.arc(42, 80, 14, 0, TAU); },
  });
  const HI = P.house || 0, SI = P.sign ? SIGNS.indexOf(P.sign) : -1, AX = { 1: 'AC', 4: 'IC', 7: 'DC', 10: 'MC' };
  const signAng = (s) => 62 * D + s * 0.03;                 // dove sta il segno evidenziato (gira piano)
  function focusPos(cx, cy, R, s, f = 0.56) { if (HI) return housePos(cx, cy, R, HI, f); const a = signAng(s); return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; }
  function chart(c, t, s, cx, cy, R, o = {}) {
    const a = o.alpha === undefined ? 1 : o.alpha, hi = o.hi || 0;
    if (HI) { wheel(c, t, cx, cy, R, { reveal: o.reveal, hi, house: HI, alpha: a }); return; }
    const rot = signAng(s) - SI * 30 * D + 15 * D;
    if (hi > 0 && a > 0) { const a0 = rot + (SI - 1) * 30 * D, a1 = rot + SI * 30 * D, r1 = R, r2 = R * 0.84, r3 = R * 0.8, r4 = R * 0.3; c.fillStyle = C(255, 178, 92, 0.5 * hi * a); c.beginPath(); c.arc(cx, cy, r1, a0, a1); c.arc(cx, cy, r2, a1, a0, true); c.closePath(); c.fill(); const g = c.createRadialGradient(cx, cy, r4, cx, cy, r3); g.addColorStop(0, C(255, 170, 80, 0.06 * hi * a)); g.addColorStop(1, C(255, 178, 92, 0.3 * hi * a)); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r3, a0, a1); c.arc(cx, cy, r4, a1, a0, true); c.closePath(); c.fill(); const am = signAng(s); glow(c, cx + Math.cos(am) * R * 0.7, cy + Math.sin(am) * R * 0.7, R * 0.5, AMBER, 0.26 * hi * a * (0.85 + 0.15 * Math.sin(t * 2.2))); }
    wheel(c, 0, cx, cy, R, { reveal: o.reveal, hi: 0, house: 0, rot, alpha: a });
  }
  // figura d'ombra generica (piedi in 0,0; guarda a destra; face:-1 la specchia). kind: robe | gown | tunic
  function fig(c, t, x, y, s, o = {}) {
    const f = o.face || 1, sit = o.sit || 0, warm = o.warm || 0, br = Math.sin(t * 1.5 + (o.seed || 0)) * 0.012, kind = o.kind || 'robe';
    const bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0;
    c.save(); c.translate(x, y - bob * s); c.scale(s * f, s * (1 + br)); c.rotate((o.lean || 0) * D); c.lineJoin = 'round'; c.lineCap = 'round';
    const hh = lerp(1, 0.6, sit); c.save(); c.scale(lerp(1, 1.2, sit), hh);
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath();
    if (kind === 'gown') { c.moveTo(-40, -270); c.bezierCurveTo(-20, -292, 30, -292, 44, -270); c.bezierCurveTo(52, -210, 30, -176, 42, -150); c.bezierCurveTo(88, -92, 106, -34, 112, 0); c.lineTo(-112, 0); c.bezierCurveTo(-106, -40, -82, -100, -44, -150); c.bezierCurveTo(-34, -180, -50, -214, -40, -270); }
    else if (kind === 'tunic') { const sw = o.walk ? Math.sin(o.phase || 0) * 22 * o.walk : 0; c.moveTo(-46, -268); c.bezierCurveTo(-30, -290, 30, -290, 46, -268); c.lineTo(62, -112); c.lineTo(40, -112); c.lineTo(34 + sw, 0); c.lineTo(6 + sw, 0); c.lineTo(4, -112); c.lineTo(-4, -112); c.lineTo(-6 - sw, 0); c.lineTo(-34 - sw, 0); c.lineTo(-40, -112); c.lineTo(-62, -112); }
    else { c.moveTo(-62, -268); c.bezierCurveTo(-40, -294, 40, -294, 62, -268); c.bezierCurveTo(74, -180, 96, -70, 90, 0); c.lineTo(-88, 0); c.bezierCurveTo(-92, -90, -76, -190, -62, -268); }
    c.closePath(); c.fill(); c.strokeStyle = C(255, 190, 120, 0.22 + 0.5 * warm); c.lineWidth = 3; c.stroke();
    const col = o.trim || AMBER; c.strokeStyle = C(col[0], col[1], col[2], 0.6 + 0.35 * warm); c.fillStyle = C(col[0], col[1], col[2], 0.6 + 0.35 * warm); c.lineWidth = 4;
    if (kind === 'gown') { c.beginPath(); c.moveTo(-44, -152); c.quadraticCurveTo(0, -138, 42, -152); c.stroke(); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-88 + i * 22, -20, 4, 0, TAU); c.fill(); } c.lineWidth = 3; c.beginPath(); c.arc(4, -262, 22, 0.5, Math.PI - 0.5); c.stroke(); }
    else if (kind === 'tunic') { c.beginPath(); c.moveTo(-52, -172); c.lineTo(52, -172); c.stroke(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-40 + i * 20, -126, 3.6, 0, TAU); c.fill(); } }
    else { c.beginPath(); c.moveTo(-76, -150); c.quadraticCurveTo(0, -136, 82, -150); c.stroke(); for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-66 + i * 23, -22, 4, 0, TAU); c.fill(); } }
    c.restore();
    c.save(); c.translate(6, -322 * hh - (1 - hh) * 26); c.rotate((o.head || 0) * D); c.fillStyle = C(INK[0], INK[1], INK[2]);
    c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.beginPath(); c.moveTo(32, -10); c.lineTo(50, 4); c.lineTo(32, 10); c.closePath(); c.fill();
    const top = o.top || 'bare';
    if (top === 'bun') { c.beginPath(); c.arc(-32, -30, 22, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-38, 0); c.quadraticCurveTo(-48, 40, -30, 56); c.lineTo(-10, 30); c.closePath(); c.fill(); }
    if (top === 'hat') { c.beginPath(); c.ellipse(0, -24, 78, 13, -0.05, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-40, -26); c.bezierCurveTo(-34, -74, 32, -78, 40, -28); c.closePath(); c.fill(); }
    if (top === 'cap') { c.beginPath(); c.moveTo(-44, -14); c.bezierCurveTo(-40, -58, 34, -62, 44, -22); c.lineTo(64, -18); c.lineTo(64, -10); c.lineTo(-44, -10); c.closePath(); c.fill(); }
    if (top === 'hood') { c.beginPath(); c.moveTo(-46, 30); c.bezierCurveTo(-58, -40, -10, -66, 24, -46); c.lineTo(46, -64); c.lineTo(36, -30); c.bezierCurveTo(20, -42, -20, -40, -30, 30); c.closePath(); c.fill(); }
    if (top === 'scarf') { c.beginPath(); c.moveTo(-42, 26); c.bezierCurveTo(-56, -30, -20, -56, 22, -40); c.bezierCurveTo(-6, -30, -22, 0, -20, 40); c.closePath(); c.fill(); }
    if (o.beard) { c.beginPath(); c.moveTo(-8, 26); c.lineTo(44, 10); c.lineTo(30, 64); c.closePath(); c.fill(); }
    if (top !== 'bare') { c.strokeStyle = C(col[0], col[1], col[2], 0.5 + 0.4 * warm); c.lineWidth = 3; c.beginPath(); c.moveTo(-36, -16); c.lineTo(top === 'hat' ? 40 : 34, -18); c.stroke(); }
    c.restore();
    if (o.arm !== undefined) { const sx = 24, sy = -250 * hh, L = o.armLen || 116, ex = sx + Math.cos(o.arm * D) * L, ey = sy + Math.sin(o.arm * D) * L;
      if (o.hold === 'staff') { c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 9; c.beginPath(); c.moveTo(ex + 4, ey - 150); c.lineTo(ex - 8, 0); c.stroke(); c.strokeStyle = C(255, 190, 120, 0.35); c.lineWidth = 2; c.beginPath(); c.moveTo(ex + 8, ey - 150); c.lineTo(ex - 4, 0); c.stroke(); }
      c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = o.armW || 26; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      if (o.hold === 'can') { c.save(); c.translate(ex, ey); c.rotate((o.tilt || 0) * D); c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(-6, -6); c.lineTo(62, -6); c.lineTo(54, 58); c.lineTo(2, 58); c.closePath(); c.fill(); c.strokeStyle = C(255, 190, 120, 0.5); c.lineWidth = 2.5; c.stroke(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 10; c.beginPath(); c.moveTo(58, 30); c.lineTo(112, -4); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(28, -8, 26, Math.PI, 0); c.stroke(); c.restore(); }
      if (o.hold === 'lantern') { const sw = Math.sin(t * 2.1) * 5, la = o.light === undefined ? 1 : o.light, fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 3; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + sw, ey + 30); c.stroke(); glow(c, ex + sw, ey + 56, 240 * la * fl, AMBER, 0.5 * la); c.fillStyle = C(255, 206, 130, la); c.beginPath(); c.roundRect(ex + sw - 17, ey + 30, 34, 50, 8); c.fill(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 4; c.stroke(); glow(c, ex + sw, ey + 56, 50, [255, 240, 200], 0.8 * la * fl); }
      if (o.hold === 'stone') { c.fillStyle = C(34, 38, 66); c.strokeStyle = C(255, 190, 120, 0.4); c.lineWidth = 2; c.beginPath(); c.rect(ex - 6, ey - 26, 62, 42); c.fill(); c.stroke(); } }
    c.restore();
  }
  const WC = [540, 850, 400], S = {}, STORY = { stage: {}, motif: () => {} };
  S.hook = function (c, t, s, d) {
    nightSky(c, t, -s * 6);
    const zoom = ease(prog(s, d - 1.6, d + 0.3)), [hx, hy] = focusPos(WC[0], WC[1], WC[2], s);
    c.save(); const z = 1 + zoom * 3.2; c.translate(lerp(WC[0], 540, zoom), lerp(WC[1], 860, zoom)); c.scale(z, z); c.translate(-lerp(WC[0], hx, zoom), -lerp(WC[1], hy, zoom));
    const t0 = lin('hook', 0), hi = ease(prog(s, t0 + 0.9, t0 + 2.0));
    chart(c, t, s, WC[0], WC[1], WC[2], { reveal: prog(s, -0.2, 1.5), hi });
    const k = prog(s, 0.25, 1.5), mv = ease(prog(s, t0 + 0.8, t0 + 2.1));
    glyph(c, P.planet, lerp(WC[0], hx, mv), lerp(WC[1], hy, mv), lerp(170, 92, mv), [255, 226, 160], 1, k, lerp(6, 8, mv));
    c.restore();
  };
  S._teach = function (c, t, s, d) {
    nightSky(c, t, -s * 5);
    const t0 = sc.trad.start - sc.place.start, up = ease(prog(s, t0 - 0.2, t0 + 1.2));
    const cx = 540, cy = lerp(800, 620, up), R = lerp(370, 300, up), l0 = lin('place', 0);
    const ic = ease(prog(s, l0 + 0.9, l0 + 2.0));
    if (HI === 4) roots(c, cx, cy + R + 14, lerp(1.0, 0.86, up), prog(s, lin('place', 1), lin('place', 1) + 5.5), lerp(1, 0.22, up));
    chart(c, t, s, cx, cy, R, { reveal: prog(s, -0.5, 0.9), hi: ic });
    const [hx, hy] = focusPos(cx, cy, R, s, 0.58);
    if (HI && AX[HI] && ic > 0) { const an = (180 - (HI - 1) * 30) * D, ax = cx + Math.cos(an) * R, ay = cy + Math.sin(an) * R; c.strokeStyle = C(255, 226, 170, ic); c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an) * R * ic, cy + Math.sin(an) * R * ic); c.stroke(); glow(c, ax, ay, 60 + 20 * Math.sin(t * 3), AMBER, 0.7 * ic); c.fillStyle = C(255, 236, 190, ic); c.beginPath(); c.arc(ax, ay, 9, 0, TAU); c.fill(); c.font = '40px Gloock'; c.textAlign = 'center'; c.fillStyle = C(255, 236, 190, ic * (1 - up)); c.fillText(AX[HI], ax + Math.cos(an) * 52 - Math.sin(an) * 46, ay + Math.sin(an) * 52 + Math.cos(an) * 10); }
    else if (ic > 0) for (let i = 0; i < 2; i++) { const u = ((s * 0.5 + i / 2) % 1); c.strokeStyle = C(255, 226, 170, 0.5 * ic * (1 - u)); c.lineWidth = 3; c.beginPath(); c.arc(hx, hy, R * (0.1 + u * 0.28), 0, TAU); c.stroke(); }
    if (SI >= 0) glyph(c, P.sign, cx, cy, R * 0.36, CREAM, 0.95, prog(s, l0 + 0.9, l0 + 2.4), 6.5);
    const gk = prog(s, lin('place', 2) - 0.1, lin('place', 2) + 1.3); glyph(c, P.planet, hx, hy, R * 0.25, [255, 232, 176], 1, gk, 8); if (gk > 0) glow(c, hx, hy, R * 0.3, AMBER, 0.3 * gk);
  };
  S.place = function (c, t, s, d) { S._teach(c, t, s, d); };
  S.trad = function (c, t, s, d) { S._teach(c, t, s + (sc.trad.start - sc.place.start), d); };
  S.inner = function (c, t, s, d) {
    nightSky(c, t, -s * 5 - 80);
    const cx = 540, cy = 560, gk = prog(s, -0.2, 1.1);
    glow(c, cx, cy, 380, [110, 120, 230], 0.16); glow(c, cx, cy, 240, ACC, 0.13 + 0.05 * Math.sin(t * 1.7));
    c.save(); c.translate(cx, cy); c.rotate(-18 * D + Math.sin(t * 0.3) * 0.05); for (let i = 0; i < 3; i++) { c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], (0.6 - i * 0.16) * gk); c.lineWidth = 2.4 - i * 0.5; c.setLineDash(i === 1 ? [6, 12] : []); c.lineDashOffset = -t * 26; c.beginPath(); c.ellipse(0, 0, 250 + i * 26, 64 + i * 9, 0, 0, TAU); c.stroke(); } c.setLineDash([]); for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.256; c.fillStyle = C(255, 236, 190, 0.9 * gk); c.beginPath(); c.arc(Math.cos(a) * 276, Math.sin(a) * 73, 4.5, 0, TAU); c.fill(); } c.restore();
    glyph(c, P.planet, cx, cy, 250, [255, 228, 164], 1, gk, 6.5);
    if (SI >= 0) { const a = t * 0.5; glyph(c, P.sign, cx + Math.cos(a) * 276 * Math.cos(-18 * D) - Math.sin(a) * 73 * Math.sin(-18 * D), cy + Math.cos(a) * 276 * Math.sin(-18 * D) + Math.sin(a) * 73 * Math.cos(-18 * D) - 44, 62, CREAM, 0.9 * gk, 1, 8); }
    const b = prog(s, lin('inner', 2), d - 0.4), ol = prog(s, lin('inner', 0) + 0.4, lin('inner', 0) + 2.2);
    STORY.motif(c, t, 540, 1410, 0.6, b, 0, ol * (1 - clamp(b * 1.3)));
  };
  S.lesson = function (c, t, s, d) {
    nightSky(c, t, -s * 5 - 160);
    const f = ease(prog(s, lin('lesson', 1) - 0.2, lin('lesson', 1) + 1.2));
    glow(c, 540, 1260, 660, ACC, 0.08 + 0.16 * f); STORY.motif(c, t, 540, 1410, 0.6, 1, f, 0);
    glyph(c, P.planet, 540, 360, 120, [255, 228, 164], 0.95, 1, 7);
  };
  function finish(c, t) {
    const sg = c.createLinearGradient(0, 1380, 0, H); sg.addColorStop(0, C(4, 5, 14, 0)); sg.addColorStop(0.2, C(4, 5, 14, 0.7)); sg.addColorStop(1, C(3, 4, 11, 0.95)); c.fillStyle = sg; c.fillRect(0, 1380, W, H - 1380);
    const v = c.createRadialGradient(540, 860, 520, 540, 960, 1180); v.addColorStop(0, C(0, 0, 0, 0)); v.addColorStop(1, C(0, 0, 0, 0.62)); c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.085; c.globalCompositeOperation = 'overlay'; const fr = Math.floor(t * 12); c.translate(-((fr * 97) % 270), -((fr * 53) % 270)); c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, W + 270, H + 270); c.restore();
    const a = 0.5 * ease(prog(t, 0.2, 1.6)); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], a); c.lineWidth = 2; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 1; c.strokeRect(46, 46, W - 92, H - 92);
    c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2], a * 1.4); for (const [x, y] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]]) { c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 12, y); c.lineTo(x, y + 12); c.lineTo(x - 12, y); c.closePath(); c.fill(); }
  }
  function scene(c, sc_, t) { c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; if (STORY.stage[sc_.id]) { c.translate(540, 60); c.scale(1.12, 1.12); c.translate(-540, -60); } S[sc_.id](c, t, t - sc_.start, sc_.end - sc_.start); c.restore(); }
  const order = TL.scenes.map((s) => s.id), HARD = { 'place>trad': 1, 'p5>cta': 1 };
  function draw(t) {
    let i = 0; while (i < order.length - 1 && t >= TL.scenes[i + 1].start) i++;
    const A = TL.scenes[i], B = TL.scenes[i + 1]; main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.clearRect(0, 0, W, H);
    scene(main, A, t);
    if (B && !HARD[A.id + '>' + B.id] && t > A.end - X) { const k = ease((t - (A.end - X)) / X); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.clearRect(0, 0, W, H); scene(octx, B, t); main.save(); main.globalAlpha = k; main.drawImage(off, 0, 0); main.restore(); }
    finish(main, t);
    const fo = prog(t, TL.total - 0.7, TL.total); if (fo > 0) { main.fillStyle = C(3, 4, 11, fo); main.fillRect(0, 0, W, H); }
  }
  const API = { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, CREAM, ACC, P, sc, cap, lin, sky, glow, stars, moon, snow, embers, mountains, pine, archWin, smoke, house, glyph, wheel, chart, nightSky, flame, hearth, outline, interior, fig, STARS, SNOW, off2, o2, S };
  window.ATP = { story(fn) { const m = fn(API); Object.assign(S, m.scenes); (m.stage || []).forEach((k) => (STORY.stage[k] = 1)); if (m.motif) STORY.motif = m.motif; } };
  window.__draw = draw;
})();
