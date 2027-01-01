/* Parabola di Venere in Toro — «La vasaia e il tornio».
   Scene proprie: p1 il cortile della vasaia nel pomeriggio d'oro, il forno a cupola acceso, il tornio che gira e un vaso che cresce sotto le mani;
   p2 lei porta ogni vaso alla scansia dietro il cancello chiuso, e la scansia si riempie; p3 di notte il vaso più bello: lo stringe con tutte e due le mani e il vaso cede;
   p4 resta a mani vuote, poi ricomincia a mani aperte e il vaso sale da solo; all'alba lo porta al cancello e lo apre;
   p5 i vicini portano via i vasi, lei beve da una delle poche ciotole rimaste; cta il cortile da lontano con le case della collina che si accendono.
   Motivo: il vaso sul tornio fra due mani aperte che non lo toccano, e che si accende. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, cap, sky, glow, stars, moon, embers, flame, smoke, chart, fig, o2, off2 } = A;
  const R = rng(214), GY = 1250, KX = 282, WX = 548, WY = GY - 112, PX = 724, RX = 1130, GX = 1400;
  const LT = [255, 226, 170], TRIM = [240, 176, 128], PALE = [232, 255, 236];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[7, 9, 30], [20, 24, 70], [52, 50, 108]], gold: [[38, 38, 96], [146, 88, 112], [246, 166, 98]], dawn: [[46, 58, 122], [168, 126, 150], [255, 204, 150]] };
  const far = (x) => GY - 318 - 70 * Math.sin(x * 0.0036 + 1.2) - 26 * Math.sin(x * 0.0093 + 0.4);
  const near = (x) => GY - 186 - 44 * Math.sin(x * 0.0052 + 3.1) - 14 * Math.sin(x * 0.015);
  const HOMES = [[640, 1.1], [858, 0.9]], TREES = [[-150, 150], [452, 120], [1690, 170], [1762, 125]];
  const LIGHTS = Array.from({ length: 26 }, () => ({ x: -150 + R() * 1950, f: 0.12 + R() * 0.8, p: R() * TAU }));
  const POTS = Array.from({ length: 16 }, (_, i) => ({ x: RX - 111 + (i % 4) * 74, y: GY - 26 - Math.floor(i / 4) * 106, kind: [0, 1, 2, 0, 1, 0, 2, 1][(i * 3 + 1) % 8], w: 21 + R() * 7, h: 48 + R() * 26, r: (i * 5) % 16 }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  // cielo, stelle e luna: fuori dalla trasformazione di camera
  function backdrop(c, t, o = {}) {
    const g = o.gold || 0, dw = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.gold[i], g), SKY.dawn[i], dw));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - g * 0.7 - dw * 0.8) * 0.8 + 0.15, -(o.dx || 0) * 0.04);
    moon(c, 800 - (o.dx || 0) * 0.03, 330, 50, 0.9 * clamp(1 - dw * 1.25) * clamp(1 - g * 1.6));
    if (g > 0) glow(c, 170, GY - 120, 760, [255, 170, 100], 0.36 * g);
    if (dw > 0) glow(c, 930, GY - 110, 800, [255, 210, 156], 0.36 * dw);
    return col;
  }
  // la camera: cx = punto del mondo al centro dello schermo, z = ingrandimento attorno al suolo
  function cam(c, cx, z = 1, py = GY, sy = GY) { c.translate(540, sy); c.scale(z, z); c.translate(-cx, -py); }
  function home(c, t, x, y, s, lit, i) {
    const w = 50 * s, h = 36 * s; c.fillStyle = K([22, 22, 54]); c.fillRect(x - w / 2, y - h, w, h + 8); c.beginPath(); c.moveTo(x - w / 2 - 7 * s, y - h); c.lineTo(x, y - h - 26 * s); c.lineTo(x + w / 2 + 7 * s, y - h); c.closePath(); c.fill();
    if (lit > 0) glow(c, x, y - h + 17 * s, 54 * s, ACC, 0.6 * lit * (0.8 + 0.2 * Math.sin(t * 2.1 + i * 1.7)));
    c.fillStyle = K(mix([70, 70, 124], mix(LT, ACC, 0.45), lit), 0.5 + 0.5 * lit); c.fillRect(x - 6 * s, y - h + 9 * s, 12 * s, 15 * s);
  }
  function cyp(c, x, y, h) { c.fillStyle = K([16, 18, 46]); c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.17, y - h * 0.6, x + h * 0.13, y - h * 0.1, x, y); c.bezierCurveTo(x - h * 0.13, y - h * 0.1, x - h * 0.17, y - h * 0.6, x, y - h); c.fill(); }
  // il vaso: profilo da tornio. h, w = altezza e mezza larghezza; kind 0 vaso, 1 ciotola, 2 brocca; pinch = stretto al centro; slump = afflosciato; lit = acceso; ghost = solo contorno
  function jar(c, t, x, y, o = {}) {
    const kind = o.kind || 0, pinch = o.pinch || 0, sl = o.slump || 0, lit = o.lit || 0, a = o.a === undefined ? 1 : o.a, wob = o.wob || 0, k = o.k || 1;
    const h = (o.h || 100) * (1 - 0.64 * sl), w = (o.w || 40) * (1 + 0.22 * sl), N = 22;
    const rad = (u) => { let r; if (kind === 1) r = lerp(0.42, 1, Math.sin(u * Math.PI / 2)); else if (kind === 2) r = u < 0.5 ? lerp(0.55, 1, Math.sin(u / 0.5 * Math.PI / 2)) : u < 0.8 ? lerp(1, 0.5, ease((u - 0.5) / 0.3)) : lerp(0.5, 0.64, (u - 0.8) / 0.2); else r = u < 0.4 ? lerp(0.5, 1, Math.sin(u / 0.4 * Math.PI / 2)) : u < 0.84 ? lerp(1, 0.4, ease((u - 0.4) / 0.44)) : lerp(0.4, 0.58, (u - 0.84) / 0.16);
      r *= 1 - 0.52 * pinch * Math.exp(-Math.pow((u - 0.52) / 0.17, 2)); return lerp(r, Math.sqrt(Math.max(0, 1 - u * u)) * (1 + 0.08 * Math.sin(u * 9)), sl) * w; };
    const mid = (u) => x + sl * 9 * Math.sin(u * 2.6) + Math.sin(t * 10 + u * 5) * wob * u;
    const path = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N; if (i) c.lineTo(mid(u) - rad(u), y - u * h); else c.moveTo(mid(u) - rad(u), y); } for (let i = N; i >= 0; i--) { const u = i / N; c.lineTo(mid(u) + rad(u), y - u * h); } c.closePath(); };
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.ghost) { path(); c.stroke(); return; }
    if (lit > 0) glow(c, x, y - h * 0.55, h * 1.5 + 70 * k, ACC, 0.36 * lit * a);
    path(); c.fillStyle = K(mix(mix([92, 58, 58], [150, 90, 66], o.warm || 0), ACC, 0.62 * lit), a); c.fill();
    c.strokeStyle = K(mix([255, 190, 120], PALE, lit), (0.5 + 0.4 * lit) * a); c.lineWidth = 2.5 * k; c.stroke();
    const ba = (1 - sl) * a; if (ba > 0.02) {
      for (const u of kind === 1 ? [0.55] : [0.3, 0.62]) { c.strokeStyle = K(mix(TRIM, PALE, lit), (0.45 + 0.45 * lit) * ba); c.lineWidth = 3 * k; c.beginPath(); c.moveTo(mid(u) - rad(u), y - u * h); c.quadraticCurveTo(mid(u), y - u * h + rad(u) * 0.24, mid(u) + rad(u), y - u * h); c.stroke();
        if (o.spin) for (let j = 0; j < 3; j++) { const q = t * 6 + j * 2.1 + u * 3, sn = Math.sin(q); if (sn > 0) { c.fillStyle = K(PALE, 0.8 * sn * ba); c.beginPath(); c.arc(mid(u) + Math.cos(q) * rad(u) * 0.92, y - u * h + sn * rad(u) * 0.2, 2.6 * k, 0, TAU); c.fill(); } } }
      c.fillStyle = K([12, 11, 26], 0.85 * ba); c.beginPath(); c.ellipse(mid(1), y - h, rad(1) * 0.86, Math.max(2, rad(1) * 0.2), 0, 0, TAU); c.fill();
      if (kind === 2) { c.strokeStyle = K(mix([92, 58, 58], ACC, 0.62 * lit), a); c.lineWidth = 6 * k; c.beginPath(); c.arc(x + w * 0.92, y - h * 0.56, h * 0.2, -1.25, 1.25); c.stroke(); }
    }
  }
  // il forno a cupola con la bocca ad arco e il comignolo
  function kiln(c, t, fire) {
    const w = 124, h = 292, mx = KX + 8, body = () => { c.beginPath(); c.moveTo(KX - w, GY); c.bezierCurveTo(KX - w - 8, GY - h * 0.78, KX - w * 0.55, GY - h, KX, GY - h); c.bezierCurveTo(KX + w * 0.55, GY - h, KX + w + 8, GY - h * 0.78, KX + w, GY); c.closePath(); };
    smoke(c, t, KX, GY - h - 40, 1.6 + 2.2 * fire, 1.15);
    c.fillStyle = K([30, 26, 52]); c.fillRect(KX - 24, GY - h - 34, 48, 50); c.strokeStyle = K(LT, 0.28); c.lineWidth = 2; c.strokeRect(KX - 28, GY - h - 38, 56, 10);
    body(); c.fillStyle = K(mix([50, 40, 74], [126, 68, 62], 0.5 * fire)); c.fill(); c.save(); body(); c.clip();
    c.strokeStyle = K([255, 190, 130], 0.13 + 0.1 * fire); c.lineWidth = 2; for (let j = 0; j < 8; j++) { const y = GY - 18 - j * 36; c.beginPath(); c.moveTo(KX - w - 10, y); c.lineTo(KX + w + 10, y); c.stroke(); for (let i = -4; i <= 4; i++) { const x = KX + i * 44 + (j % 2) * 22; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 36); c.stroke(); } }
    glow(c, mx, GY - 70, 230, [255, 150, 70], 0.4 * fire); c.restore(); body(); c.strokeStyle = K([255, 190, 120], 0.32 + 0.2 * fire); c.lineWidth = 3; c.stroke();
    const arch = () => { c.beginPath(); c.moveTo(mx - 52, GY); c.lineTo(mx - 52, GY - 72); c.arc(mx, GY - 72, 52, Math.PI, 0); c.lineTo(mx + 52, GY); c.closePath(); };
    arch(); c.fillStyle = K([8, 7, 20]); c.fill(); c.save(); arch(); c.clip(); glow(c, mx, GY - 30, 150, [255, 140, 60], 0.75 * fire); c.restore();
    flame(c, t, mx, GY - 4, 0.44 * (0.6 + 0.4 * fire), fire); arch(); c.strokeStyle = K(mix([120, 90, 90], LT, fire), 0.75); c.lineWidth = 6; c.stroke();
    if (fire > 0) { c.save(); c.translate(mx, GY + 26); c.scale(1, 0.16); glow(c, 0, 0, 430, [255, 150, 70], 0.5 * fire); c.restore(); embers(c, t, KX, GY - h - 60, 70, 240, 0.5 * fire); }
  }
  // la scansia dei vasi: n = quanti vasi ci sono, lit = quanto brillano
  function rack(c, t, n, lit) {
    c.lineCap = 'round'; for (const d of [-1, 1]) { c.strokeStyle = K([24, 21, 46]); c.lineWidth = 14; c.beginPath(); c.moveTo(RX + d * 152, GY); c.lineTo(RX + d * 152, GY - 446); c.stroke(); c.strokeStyle = K([255, 190, 120], 0.25); c.lineWidth = 2; c.beginPath(); c.moveTo(RX + d * 152 - 6, GY); c.lineTo(RX + d * 152 - 6, GY - 446); c.stroke(); }
    for (let r = 0; r < 5; r++) { const y = r < 4 ? GY - 20 - r * 106 : GY - 446; c.fillStyle = K([30, 26, 54]); c.fillRect(RX - 166, y, 332, 12); c.fillStyle = K([255, 196, 130], 0.3); c.fillRect(RX - 166, y, 332, 2.5); }
    for (const p of POTS) { const u = eout(clamp(n - p.r)); if (u <= 0) continue; jar(c, t, p.x, p.y + 6, { kind: p.kind, h: p.h * u, w: p.w * (0.6 + 0.4 * u), a: clamp(u * 2), lit: lit * (0.75 + 0.25 * Math.sin(t * 1.6 + p.r)) }); }
  }
  // il cancello nel muro: open 0 chiuso con la sbarra, 1 aperto con la luce che entra
  function gate(c, t, open) {
    const w = 64, h = 236, lw = 2 * w * (1 - 0.8 * ease(open));
    if (open > 0) { glow(c, GX, GY - 130, 330, [255, 222, 170], 0.5 * open); const lg = c.createLinearGradient(0, GY, 0, GY + 110); lg.addColorStop(0, K([255, 226, 180], 0.22 * open)); lg.addColorStop(1, K([255, 226, 180], 0)); c.fillStyle = lg; c.beginPath(); c.moveTo(GX - w, GY); c.lineTo(GX + w, GY); c.lineTo(GX + w + 70, GY + 110); c.lineTo(GX - w - 70, GY + 110); c.closePath(); c.fill(); }
    c.fillStyle = K([52, 40, 58]); c.fillRect(GX - w, GY - h + 10, lw, h - 10); c.strokeStyle = K([255, 190, 120], 0.3); c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(GX - w + lw * i / 4, GY - h + 10); c.lineTo(GX - w + lw * i / 4, GY); c.stroke(); }
    if (open < 1) { c.fillStyle = K([22, 18, 38], 1 - open); c.fillRect(GX - w - 6, GY - 132, 2 * w + 12, 16); c.fillStyle = K([255, 196, 130], 0.4 * (1 - open)); c.fillRect(GX - w - 6, GY - 132, 2 * w + 12, 2.5); }
    c.fillStyle = K([26, 23, 50]); c.fillRect(GX - w - 28, GY - h, 28, h); c.fillRect(GX + w, GY - h, 28, h); c.strokeStyle = K([26, 23, 50]); c.lineWidth = 22; c.beginPath(); c.arc(GX, GY - h, w + 14, Math.PI, 0); c.stroke();
    c.strokeStyle = K([255, 196, 130], 0.3 + 0.3 * open); c.lineWidth = 2.5; c.beginPath(); c.arc(GX, GY - h, w + 25, Math.PI, 0); c.stroke();
  }
  // il cortile: colline con le case, cipressi, muro con il cancello, suolo, forno e scansia
  function land(c, t, col, cx, o = {}) {
    const x0 = cx - 1700, x1 = cx + 1700, sh = (cx - 540) * 0.3, fire = o.fire === undefined ? 1 : o.fire, homes = o.homes || 0;
    c.fillStyle = K(mix([52, 54, 112], col[2], 0.32)); c.beginPath(); c.moveTo(x0, GY + 4); for (let x = x0; x <= x1; x += 30) c.lineTo(x, far(x - sh)); c.lineTo(x1, GY + 4); c.closePath(); c.fill();
    c.strokeStyle = K([206, 208, 250], 0.26); c.lineWidth = 3; c.beginPath(); for (let x = x0; x <= x1; x += 30) { if (x === x0) c.moveTo(x, far(x - sh)); else c.lineTo(x, far(x - sh)); } c.stroke();
    (o.hs || HOMES).forEach(([hx, hs], i) => home(c, t, hx, far(hx - sh) + 4, hs, clamp(homes * 3 - i), i));
    if (homes > 0) LIGHTS.forEach((l, i) => { const y = lerp(far(l.x - sh), GY - 122, l.f), a = clamp(homes * 30 - i - 2); if (a <= 0 || y > near(l.x) - 8) return; glow(c, l.x, y, 26, ACC, 0.55 * a * (0.75 + 0.25 * Math.sin(t * 2 + l.p))); c.fillStyle = K(PALE, 0.9 * a); c.beginPath(); c.arc(l.x, y, 2.6, 0, TAU); c.fill(); });
    c.fillStyle = K(mix([30, 31, 74], col[2], 0.15)); c.beginPath(); c.moveTo(x0, GY + 4); for (let x = x0; x <= x1; x += 30) c.lineTo(x, near(x)); c.lineTo(x1, GY + 4); c.closePath(); c.fill();
    for (const [x, h] of TREES) cyp(c, x, near(x) + 14, h);
    const wc = mix([42, 38, 84], col[2], 0.12); for (const [a, b] of [[x0, GX - 64], [GX + 64, x1]]) { c.fillStyle = K(wc); c.fillRect(a, GY - 122, b - a, 124); c.fillStyle = K([255, 206, 150], 0.22); c.fillRect(a, GY - 122, b - a, 3); }
    c.strokeStyle = K([12, 12, 34], 0.45); c.lineWidth = 2; for (let x = Math.ceil(x0 / 96) * 96; x < x1; x += 96) { if (Math.abs(x - GX) < 100) continue; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + (j % 2) * 48, GY - 120 + j * 40); c.lineTo(x + (j % 2) * 48, GY - 80 + j * 40); c.stroke(); } }
    c.fillStyle = K([12, 10, 24]); c.fillRect(x0, GY, x1 - x0, 1900); c.fillStyle = K([255, 200, 130], 0.13); c.fillRect(x0, GY, x1 - x0, 3);
    gate(c, t, o.gate || 0); kiln(c, t, fire); rack(c, t, o.pots === undefined ? 16 : o.pots, o.potLit || 0);
  }
  // il tornio: volano in basso, albero, piatto in alto con i segni che girano
  function wheel(c, t, ang) {
    c.lineCap = 'round'; c.fillStyle = K([26, 22, 48]); c.beginPath(); c.ellipse(WX, GY - 20, 74, 13, 0, 0, TAU); c.fill(); c.strokeStyle = K(LT, 0.3); c.lineWidth = 2; c.stroke();
    c.fillStyle = K([20, 18, 40]); c.fillRect(WX - 8, WY, 16, GY - 20 - WY);
    c.strokeStyle = K([24, 21, 46]); c.lineWidth = 12; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(WX + d * 86, GY); c.lineTo(WX + d * 60, WY + 28); c.stroke(); } c.beginPath(); c.moveTo(WX - 62, WY + 30); c.lineTo(WX + 62, WY + 30); c.stroke();
    c.fillStyle = K([46, 40, 74]); c.beginPath(); c.ellipse(WX, WY, 66, 12, 0, 0, TAU); c.fill(); c.strokeStyle = K(LT, 0.6); c.lineWidth = 2.5; c.stroke();
    for (const [cy, rx, ry] of [[WY, 59, 9.5], [GY - 20, 67, 11]]) for (let i = 0; i < 4; i++) { const q = ang + i * TAU / 4, sn = Math.sin(q); if (sn < -0.15) continue; c.fillStyle = K(LT, 0.35 + 0.55 * sn); c.beginPath(); c.arc(WX + Math.cos(q) * rx, cy + sn * ry, 3.4, 0, TAU); c.fill(); }
  }
  // la vasaia: fig più il secondo braccio (arm2, lungo len2)
  const PS = 0.95;
  function potter(c, t, x, o = {}) {
    const f = o.face || 1, hh = lerp(1, 0.6, o.sit || 0), bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0;
    if (o.arm2 !== undefined) { const L = o.len2 || 124, ex = -10 + Math.cos(o.arm2 * D) * L, ey = -246 * hh + Math.sin(o.arm2 * D) * L; c.save(); c.translate(x, GY + 2 - bob * PS); c.scale(PS * f, PS); c.rotate((o.lean || 0) * D); c.lineCap = 'round'; c.strokeStyle = K(INK); c.lineWidth = 24; c.beginPath(); c.moveTo(-10, -246 * hh); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = K([255, 190, 120], 0.3 + 0.3 * (o.warm || 0)); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-10, -258 * hh); c.lineTo(ex, ey - 12); c.stroke(); c.restore(); }
    fig(c, t, x, GY + 2, PS, Object.assign({ kind: 'robe', top: 'scarf', trim: TRIM }, o));
  }
  const hand = (x, f, arm, o = {}) => { const hh = lerp(1, 0.6, o.sit || 0), px = 24 + Math.cos(arm * D) * (o.len || 116), py = -250 * hh + Math.sin(arm * D) * (o.len || 116), a = (o.lean || 0) * D; return [x + f * PS * (px * Math.cos(a) - py * Math.sin(a)), GY + 2 - (o.bob || 0) * PS + PS * (px * Math.sin(a) + py * Math.cos(a))]; };
  // la vasaia seduta al tornio. hk = altezza del vaso (0..1), open = mani scostate, grip = stretta, down = braccia abbandonate
  function atWheel(c, t, o = {}) {
    const hk = o.hk || 0, open = o.open || 0, grip = o.grip || 0, down = o.down || 0, sw = Math.sin(t * 1.7) * (1 - grip) * (1 - down);
    const arm = lerp(lerp(8, -5, hk) + sw * 3, 60, down), arm2 = lerp(lerp(-8, -34, hk) - sw * 3, 52, down);
    potter(c, t, PX - 12 * grip, { face: -1, sit: 1, warm: o.warm === undefined ? 0.4 : o.warm, head: lerp(-4 + sw * 2, 17, down) + 7 * grip, arm, armLen: lerp(lerp(112, 94, open), 136, grip) * lerp(1, 0.86, down), arm2, len2: lerp(lerp(lerp(140, 158, hk), lerp(124, 142, hk), open), 186, grip) * lerp(1, 0.6, down) });
  }
  const spinTo = (s, a, b) => { const u = prog(s, a, b); return s < a ? s : a + (b - a) * (u - u * u / 2); };
  // gli anelli di luce che salgono attorno al vaso
  function rings(c, t, x, y, h, w, a, k = 1) { if (a <= 0) return; for (let i = 0; i < 3; i++) { const u = (t * 0.42 + i / 3) % 1; c.strokeStyle = K(mix(ACC, PALE, 0.4), 0.75 * a * Math.sin(u * Math.PI)); c.lineWidth = 3 * k; c.beginPath(); c.ellipse(x, y - u * h * 1.12, w + (26 + 16 * u) * k, (9 + 5 * u) * k, 0, 0, TAU); c.stroke(); } }
  // un vicino che porta via un vaso (sparisce oltre il cancello)
  function carrier(c, t, x, s, o = {}) {
    const al = 1 - prog(x, GX - 52, GX - 8); if (al <= 0) return; c.save(); c.globalAlpha *= al;
    const ph = s * 7.2 + (o.seed || 0), mv = o.still ? 0 : 1; fig(c, t, x, GY + 2, 0.88, Object.assign({ face: 1, arm: 12, walk: mv, phase: ph, warm: 0.45 }, o));
    jar(c, t, x + 0.88 * 146, GY + 2 - 0.88 * (196 + (mv ? Math.abs(Math.sin(ph)) * 7 : 0)), { kind: o.pot || 0, h: 58, w: 24, lit: 0.9, a: al }); c.restore();
  }
  // seconda inquadratura: la scansia e il cancello. st: x della vasaia, walk, gate, pots, potLit, dawn, drink, carry
  function yard(c, t, s, st) {
    const cx = st.cx || 1125, col = backdrop(c, t, { dawn: st.dawn, dx: cx - 540 }); c.save(); cam(c, cx, st.z || 1);
    land(c, t, col, cx, { fire: 0.5, gate: st.gate, pots: st.pots, potLit: st.potLit || 0, hs: [[720, 1.0]] }); wheel(c, t, 0);
    if (st.out) for (const o of st.out) carrier(c, t, o.x, s, o);
    const dk = st.drink || 0, arm = st.carry ? 8 : lerp(34 + Math.sin(t * 1.3) * 4, -62, dk), len = st.carry ? 116 : lerp(116, 74, dk), ph = s * 7.2;
    potter(c, t, st.x, { face: 1, warm: 0.5, arm, armLen: len, arm2: st.carry ? 24 : 58, len2: st.carry ? 128 : 108, walk: st.walk ? 1 : 0, phase: ph, head: -4 - 9 * dk });
    const [hx, hy] = hand(st.x, 1, arm, { len, bob: st.walk ? Math.abs(Math.sin(ph)) * 7 : 0 });
    if (st.carry) jar(c, t, hx + 8, hy + 52, { h: 112, w: 34, lit: 1 }); else jar(c, t, hx + lerp(6, 2, dk), hy + 16, { kind: 1, h: 30, w: 21, lit: 0.55 + 0.45 * dk });
    c.restore();
  }
  const scenes = {
    p1(c, t, s, d) {
      const k = ease(prog(s, 0, d)), hk = ease(prog(s, 0.5, d * 0.8));
      const col = backdrop(c, t, { gold: 1 - 0.25 * k }); cam(c, 480, 1 + 0.04 * k);
      land(c, t, col, 480, { pots: 3 }); wheel(c, t, s * 5);
      jar(c, t, WX, WY - 3, { h: lerp(34, 128, hk), w: lerp(36, 44, hk), warm: 0.8, wob: 1.2, spin: 1 });
      atWheel(c, t, { hk: hk * 0.72, warm: 0.6 });
    },
    p2(c, t, s, d) {
      const tW = Math.min(3.4, d * 0.42), go = ease(prog(s, 0.7, tW)), x = lerp(PX, 895, go), walking = s > 0.7 && s < tW, up = ease(prog(s, 0, 0.7));
      const put = prog(s, tW + 0.15, tW + 0.5), n = 3 + put + 12 * ease(prog(s, tW + 0.6, d - 0.5)), cx = lerp(480, 1125, ease(prog(s, 0.5, tW + 0.5)));
      const col = backdrop(c, t, { gold: 1 - ease(prog(s, 0.3, d * 0.8)), dx: cx - 540 }); cam(c, cx, 1);
      land(c, t, col, cx, { pots: n, fire: 1 - 0.5 * ease(prog(s, 1, d)), hs: [[lerp(640, 720, ease(prog(s, 0.5, tW + 0.5))), 1.05]] }); wheel(c, t, spinTo(s, 0, 1.4));
      const f = s < 0.45 ? -1 : 1, ph = s * 7.2, arm = put < 1 ? lerp(-12, 14, up) : -26 + Math.sin(s * 1.5) * 24;
      potter(c, t, x, { face: f, sit: 1 - up, warm: 0.4, arm, arm2: 50, len2: 100, walk: walking ? 1 : 0, phase: ph, head: put >= 1 ? -6 + Math.sin(s * 1.5) * 5 : -2 });
      if (put < 1) { const [hx, hy] = hand(x, f, arm, { sit: 1 - up, bob: walking ? Math.abs(Math.sin(ph)) * 7 : 0 }); jar(c, t, hx + f * 6, hy + 34, { h: 78, w: 28, warm: 0.5, a: 1 - put }); }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), tC = cap('p3', sc.p3.caps.length - 1) + 0.25, hk = ease(prog(s, 0.2, Math.max(2.4, l1 - 0.4))), grip = ease(prog(s, l1 + 0.1, l1 + 1.3)), fall = ease(prog(s, tC, tC + 0.55)), after = ease(prog(s, tC + 0.25, tC + 1.2));
      const col = backdrop(c, t, {}); cam(c, 512, 1.05 + 0.04 * ease(prog(s, 0, d)));
      land(c, t, col, 512, { fire: 0.55 }); wheel(c, t, spinTo(s * 5, tC * 5, tC * 5 + 5));
      const h = lerp(46, 176, hk), w = lerp(38, 46, hk), lit = 0.8 * hk * (1 - fall);
      rings(c, t, WX, WY - 3, h, w, hk * (1 - grip));
      jar(c, t, WX, WY - 3, { h, w, lit, pinch: grip * (1 - fall), slump: fall, wob: (1.2 + 5 * grip) * (1 - fall), spin: 1 - fall });
      atWheel(c, t, { hk, grip: grip * (1 - after), down: after, warm: 0.3 + 0.3 * lit });
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), ex = ease(prog(s, l3 - 0.5, l3 + 0.4));
      if (ex < 1) { const re = ease(prog(s, l1 + 0.1, l1 + 1.5)), up = ease(prog(s, l1 + 0.1, l1 + 1.2)), rise = ease(prog(s, l2 - 0.2, l2 + 2.3));
        const col = backdrop(c, t, { dawn: 0.25 * rise }); c.save(); cam(c, 512, 1.09);
        land(c, t, col, 512, { fire: 0.55 + 0.3 * rise }); wheel(c, t, Math.max(0, s - l1) * 5 * ease(prog(s, l1, l1 + 1.2)));
        const h = lerp(lerp(176, 62, re), 182, rise), w = lerp(46, 48, rise);
        rings(c, t, WX, WY - 3, h, w, rise);
        jar(c, t, WX, WY - 3, { h, w, slump: 1 - re, lit: rise, wob: 1.1 * up, spin: up });
        atWheel(c, t, { hk: lerp(0.12, 1, rise), open: up, down: 1 - up, warm: 0.3 + 0.4 * rise }); c.restore(); }
      if (ex > 0) { const sB = s - (l3 - 0.5), dB = d - (l3 - 0.5), tW = Math.max(1.8, dB * 0.56), x = lerp(800, 1122, ease(prog(sB, 0.1, tW)));
        o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H);
        yard(o2, t, sB, { x, walk: sB > 0.1 && sB < tW, carry: 1, gate: ease(prog(sB, tW - 0.5, tW + 0.9)), pots: 16, dawn: 0.6 + 0.25 * prog(sB, 0, dB), z: 1 + 0.03 * ease(prog(sB, 0, dB)) });
        c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const dk = ease(prog(s, l1 + 0.4, l1 + 1.3)) * (1 - ease(prog(s, l1 + 2.5, l1 + 3.3)));
        yard(c, t, s, { x: 790, gate: 1, pots: lerp(16, 5, ease(prog(s, 0.2, Math.max(2.2, l1 - 0.2)))), potLit: ease(prog(s, l1 - 0.6, l1 + 0.8)), dawn: 0.85, drink: dk, z: 1 + 0.03 * ease(prog(s, 0, d)),
          out: [{ x: lerp(1236, GX, prog(s, 0.2, 2.0)), kind: 'tunic', top: 'cap', pot: 2, seed: 0 }, { x: lerp(1034, GX, prog(s, 1.5, 4.9)), kind: 'robe', top: 'hood', pot: 0, seed: 2, still: s < 1.5 }] }); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il cortile da lontano al mattino, la vasaia di nuovo al tornio a mani aperte, il cancello aperto, le case della collina che si accendono una a una
  function finale(c, t, s) {
    const z = 0.655 - ease(prog(s, 0, 9)) * 0.035, up = ease(prog(s, 0.4, 3.2)) * 215;
    const col = backdrop(c, t, { dawn: 0.85, dx: 285 });
    c.save(); cam(c, 825, z, 1010, 1010 - up); land(c, t, col, 825, { fire: 0.8, gate: 1, pots: 5, potLit: 1, homes: prog(s, 0.5, 5.5), hs: [[722, 1.1], [900, 0.9]] }); wheel(c, t, s * 5);
    rings(c, t, WX, WY - 3, 170, 46, 1); jar(c, t, WX, WY - 3, { h: 170, w: 46, lit: 1, wob: 1, spin: 1 }); atWheel(c, t, { hk: 0.95, open: 1, warm: 0.7 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1000 - u * 900, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K(PALE, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: il vaso sul tornio fra due mani aperte; b fa crescere il vaso e avvicina le mani, lit lo accende con gli anelli di luce, ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, by = y - 18 * k, jw = 66 * k, hc = y - 122 * k;
    const disc = () => { c.beginPath(); c.ellipse(x, by + 5 * k, 126 * k, 22 * k, 0, 0, TAU); };
    const palm = (d, off) => { const q = (px, py) => [x + d * (px * k + off), y + py * k]; c.beginPath(); c.moveTo(...q(138, -58)); c.bezierCurveTo(...q(92, -104), ...q(98, -168), ...q(110, -200)); c.bezierCurveTo(...q(118, -212), ...q(134, -210), ...q(138, -196)); c.bezierCurveTo(...q(160, -170), ...q(178, -118), ...q(170, -58)); c.closePath(); };
    const thumb = (d, off) => { c.beginPath(); c.moveTo(x + d * (126 * k + off), y - 78 * k); c.lineTo(x + d * (96 * k + off), y - 124 * k); };
    const fingers = (d, off) => { c.beginPath(); for (let i = 1; i <= 3; i++) { c.moveTo(x + d * ((108 + i * 8.5) * k + off), y - (206 - i) * k); c.lineTo(x + d * ((112 + i * 13) * k + off), y - 146 * k); } };
    const fore = (d, off) => { c.beginPath(); c.moveTo(x + d * (154 * k + off), y - 62 * k); c.lineTo(x + d * (214 * k + off), y + 14 * k); };
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; c.lineCap = 'round'; disc(); c.stroke(); jar(c, t, x, by, { h: 214 * k, w: jw, ghost: 1 }); for (const d of [-1, 1]) { palm(d, 0); c.stroke(); } c.restore(); }
    if (b <= 0) return;
    const gr = ease(prog(b, 0.08, 0.8)), ha = ease(prog(b, 0.45, 0.95)), jh = lerp(64, 214, gr) * k;
    c.save(); c.globalAlpha *= clamp(b * 3);
    glow(c, x, hc, 300 * k, ACC, 0.1 * (1 - lit)); if (lit > 0) glow(c, x, hc, 500 * k, ACC, 0.3 * lit);
    disc(); c.fillStyle = K([34, 30, 58]); c.fill(); c.strokeStyle = K(LT, 0.6); c.lineWidth = 3; c.stroke();
    for (let i = 0; i < 5; i++) { const q = t * 2.6 + i * TAU / 5, sn = Math.sin(q); if (sn < -0.15) continue; c.fillStyle = K(LT, 0.35 + 0.55 * sn); c.beginPath(); c.arc(x + Math.cos(q) * 112 * k, by + 5 * k + sn * 18 * k, 4 * k, 0, TAU); c.fill(); }
    rings(c, t, x, by, jh, jw, lit, 1.5 * k);
    jar(c, t, x, by, { h: jh, w: lerp(54 * k, jw, gr), lit, warm: 0.5, k: 1.5 * k, wob: 1.4 * k * (1 - lit * 0.5), spin: 1 });
    if (ha > 0) { c.save(); c.globalAlpha *= ha; const off = (1 - ha) * 70 * k; c.lineCap = 'round'; c.lineJoin = 'round';
      for (const d of [-1, 1]) { c.strokeStyle = K(INK); c.lineWidth = 40 * k; fore(d, off); c.stroke(); c.fillStyle = K(INK); palm(d, off); c.fill(); const ed = K([255, 196, 130], 0.55 + 0.4 * lit); c.strokeStyle = ed; c.lineWidth = 3; c.stroke(); c.strokeStyle = ed; c.lineWidth = 27 * k; thumb(d, off); c.stroke(); c.strokeStyle = K(INK); c.lineWidth = 21 * k; thumb(d, off); c.stroke(); c.strokeStyle = K([255, 196, 130], 0.4 + 0.3 * lit); c.lineWidth = 2; fingers(d, off); c.stroke();
        if (lit > 0) glow(c, x + d * 96 * k, y - 124 * k, 60 * k, PALE, 0.28 * lit * (0.7 + 0.3 * Math.sin(t * 3 + d))); }
      c.restore(); }
    c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
