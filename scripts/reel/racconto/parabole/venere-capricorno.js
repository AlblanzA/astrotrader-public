/* Parabola di Venere in Capricorno — «L'orologiaia e il lampionaio».
   Scene proprie: p1 la piazza al crepuscolo, la torre dell'orologio con il pendolo, la campana e il balcone della manovella; batte l'ora e il lampionaio accende i lampioni uno a uno;
   p2 di notte, ai piedi della torre, lei aggiusta il piolo della scala e riempie d'olio la lanterna di lui; p3 sera d'inverno: l'ora batte, i lampioni restano spenti,
   e dall'alto lo sguardo corre fino alla porta del paese, dove lui se ne va con il fagotto in spalla; p4 lei scende, l'orologio si ferma per la prima volta, lo raggiunge alla porta,
   lui si volta e posa il fagotto, e i lampioni si accendono uno a uno; p5 sera d'oro: lei glielo dice ai piedi della torre, poi sale a caricare l'orologio mentre lui accende la piazza;
   cta la piazza da lontano con tutti i lampioni accesi, le finestre dei portici che si accendono e la ruota in trasparenza.
   Motivo: il grande quadrante le cui due lancette si incontrano in alto e si accendono. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, CREAM, ACC, sc, lin, sky, glow, stars, moon, snow, archWin, chart, fig, o2, off2 } = A;
  const R = rng(1310), GY = 1250, TX = 230, TW = 160, TOP = GY - 1050, BAL = GY - 420, CY = GY - 790, CR = 112, BELL = GY - 975, GX = 1900, WX0 = 1640, SS = 0.8, BS = 0.66;
  const LAMPS = [800, 970, 1140, 1310], LH = 360, KX = TX + 100, KY = BAL - 150;
  const LT = [255, 222, 160], PALE = [226, 238, 255], HERS = [170, 206, 244], HIS = [255, 196, 120], SNOWC = [230, 236, 255];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[7, 9, 30], [20, 24, 70], [52, 50, 108]], dusk: [[30, 30, 88], [104, 70, 124], [232, 150, 110]], winter: [[12, 16, 42], [34, 42, 84], [82, 88, 130]], gold: [[40, 38, 98], [150, 92, 112], [248, 172, 104]] };
  const HOUSES = Array.from({ length: 30 }, (_, i) => ({ x: -1500 + i * 136 + R() * 40, w: 104 + R() * 50, h: 60 + R() * 90, rf: 36 + R() * 30, o: R() * 12, p: R() * 6 }));
  const UP = Array.from({ length: 20 }, () => ({ x: 80 + R() * 920, v: 28 + R() * 46, p: R() }));
  // cielo, stelle e luna: fuori dalla trasformazione di camera
  function backdrop(c, t, o = {}) {
    const du = o.dusk || 0, go = o.gold || 0, wi = o.winter || 0, col = [0, 1, 2].map((i) => mix(mix(mix(SKY.night[i], SKY.dusk[i], du), SKY.gold[i], go), SKY.winter[i], wi));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - du * 0.6 - go * 0.7 - wi * 0.5) * 0.8 + 0.15, -(o.dx || 0) * 0.04);
    moon(c, 830 - (o.dx || 0) * 0.03, 300, 46, 0.9 * clamp(1 - go * 1.2) * clamp(1 - du * 0.7) * clamp(1 - wi * 0.6));
    if (du > 0) glow(c, 900, GY - 80, 760, [255, 160, 110], 0.3 * du);
    if (go > 0) glow(c, 870, GY - 100, 800, [255, 190, 120], 0.36 * go);
    return col;
  }
  // la camera: cx = punto del mondo al centro dello schermo, z = ingrandimento attorno al suolo
  function cam(c, cx, z = 1, py = GY, sy = GY) { c.translate(540, sy); c.scale(z, z); c.translate(-cx, -py); }
  // il quadrante: min e hr in gradi dal dodici, in senso orario. rev traccia il cerchio, ticks = quante tacche, hands = opacità delle lancette, lit lo accende, ghost = solo contorno
  function dial(c, t, x, y, r, o = {}) {
    const lit = o.lit || 0, a = o.a === undefined ? 1 : o.a, k = r / 112, rev = o.rev === undefined ? 1 : o.rev, nt = o.ticks === undefined ? 12 : o.ticks, ha = o.hands === undefined ? 1 : o.hands;
    const an = (g) => (g - 90) * D, tip = (g, len) => [x + Math.cos(an(g)) * len, y + Math.sin(an(g)) * len];
    const hand = (g, len) => { const [ex, ey] = tip(g, len), [bx, by] = tip(g + 180, 15 * k); c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); };
    c.lineCap = 'round';
    if (o.ghost) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); hand(o.min, r * 0.78); c.stroke(); hand(o.hr, r * 0.54); c.stroke(); return; }
    if (a <= 0) return;
    if (lit > 0) glow(c, x, y, r * 2.2, ACC, 0.36 * lit * a);
    if (rev >= 1) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = K(mix([15, 17, 42], ACC, 0.2 + 0.32 * lit), a); c.fill(); }
    c.strokeStyle = K(mix(GOLD, PALE, 0.7 * lit), 0.95 * a); c.lineWidth = 6 * k; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(rev)); c.stroke();
    if (rev >= 1) { c.strokeStyle = K(mix(GOLD, PALE, lit), 0.4 * a); c.lineWidth = 1.6 * k; c.beginPath(); c.arc(x, y, r * 0.93, 0, TAU); c.stroke(); }
    for (let i = 0; i < 12; i++) { const u = clamp(nt - i); if (u <= 0) break; const q = i % 3 === 0, [x0, y0] = tip(i * 30, r * (q ? 0.72 : 0.8)), [x1, y1] = tip(i * 30, r * 0.88); c.strokeStyle = K(mix(CREAM, PALE, lit), (0.55 + 0.4 * lit) * u * a); c.lineWidth = (q ? 5 : 2.6) * k; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    if (ha > 0) { const hc = mix(CREAM, [255, 246, 220], lit);
      if (lit > 0) for (const [g, len] of [[o.min, r * 0.78], [o.hr, r * 0.54]]) { const [ex, ey] = tip(g, len); glow(c, ex, ey, 60 * k, LT, 0.5 * lit * ha * a); }
      c.strokeStyle = K(hc, ha * a); c.lineWidth = 10 * k; hand(o.hr, r * 0.54); c.stroke(); c.lineWidth = 6.5 * k; hand(o.min, r * 0.78); c.stroke();
      c.fillStyle = K(mix(GOLD, LT, lit), ha * a); c.beginPath(); c.arc(x, y, 9 * k, 0, TAU); c.fill(); }
  }
  // un lampione della piazza: lit 0 spento (vetro freddo), 1 acceso con la pozza di luce a terra
  function lamp(c, t, x, lit, i = 0) {
    const y = GY, hy = y - LH, fl = 0.88 + 0.12 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 4.3 + i);
    if (lit > 0) { glow(c, x, hy - 28, 270, LT, 0.5 * lit * fl); c.save(); c.translate(x, y + 10); c.scale(1, 0.13); glow(c, 0, 0, 250, LT, 0.42 * lit); c.restore(); }
    c.lineCap = 'round'; c.strokeStyle = K([15, 15, 38]); c.lineWidth = 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x, hy); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(x - 24, hy + 40); c.lineTo(x + 24, hy + 40); c.stroke();
    c.fillStyle = K([15, 15, 38]); c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x - 9, y - 34); c.lineTo(x + 9, y - 34); c.lineTo(x + 18, y); c.closePath(); c.fill();
    c.strokeStyle = K(LT, 0.22 + 0.3 * lit); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y - 36); c.lineTo(x - 4, hy + 2); c.stroke();
    c.beginPath(); c.moveTo(x - 15, hy); c.lineTo(x + 15, hy); c.lineTo(x + 25, hy - 56); c.lineTo(x - 25, hy - 56); c.closePath(); c.fillStyle = K(mix([26, 30, 66], [255, 226, 160], lit)); c.fill(); c.strokeStyle = K(mix([120, 136, 190], [60, 44, 30], lit), 0.9); c.lineWidth = 3.5; c.stroke();
    c.fillStyle = K([15, 15, 38]); c.beginPath(); c.moveTo(x - 32, hy - 56); c.lineTo(x, hy - 82); c.lineTo(x + 32, hy - 56); c.closePath(); c.fill(); c.beginPath(); c.arc(x, hy - 84, 6, 0, TAU); c.fill();
    if (lit > 0) glow(c, x, hy - 28, 48, [255, 244, 210], 0.85 * lit * fl);
  }
  // la scala di lui appoggiata alla torre: fix 0 = un piolo penzola, 1 = aggiustato
  function ladder(c, t, fix, spark) {
    const bx = 480, tx = 420, ty = GY - 330, hw = 28, n = 7; c.lineCap = 'round';
    const seg = (x0, y0, x1, y1) => { c.strokeStyle = K([28, 25, 56]); c.lineWidth = 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = K(LT, 0.32); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0 - 2, y0 - 2); c.lineTo(x1 - 2, y1 - 2); c.stroke(); };
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(bx, tx, u), y = lerp(GY, ty, u); if (i === 3 && fix < 1) { const a = (1 - fix) * 1.1; seg(x - hw, y, x - hw + Math.cos(a) * 2 * hw, y + Math.sin(a) * 2 * hw); } else seg(x - hw, y, x + hw, y); }
    for (const d of [-1, 1]) seg(bx + d * hw, GY, tx + d * hw, ty);
    if (spark > 0) glow(c, lerp(bx, tx, 0.5) + 10, lerp(GY, ty, 0.5), 50, LT, 0.6 * spark);
  }
  // la lanterna di lui, lasciata a terra: lit = quanto olio ha
  function handLamp(c, t, x, lit) {
    const fl = 0.85 + 0.15 * Math.sin(t * 8) * Math.sin(t * 5.1); if (lit > 0) glow(c, x, GY - 36, 210 * lit * fl, LT, 0.5 * lit);
    c.strokeStyle = K([15, 15, 38]); c.lineWidth = 4; c.beginPath(); c.arc(x, GY - 66, 14, Math.PI, 0); c.stroke();
    c.fillStyle = K(mix([30, 34, 70], [255, 214, 140], lit)); c.beginPath(); c.roundRect(x - 17, GY - 62, 34, 50, 7); c.fill(); c.strokeStyle = K([15, 15, 38]); c.lineWidth = 4; c.stroke(); c.fillStyle = K([15, 15, 38]); c.fillRect(x - 22, GY - 12, 44, 12);
    c.strokeStyle = K(PALE, 0.3 * (1 - lit)); c.lineWidth = 1.6; c.strokeRect(x - 12, GY - 56, 24, 38); if (lit > 0) glow(c, x, GY - 36, 40, [255, 240, 200], 0.8 * lit * fl);
  }
  // portici in fondo alla piazza, tetti, muro con la porta del paese, selciato. win = finestre accese, winter = neve, gate = lanterne della porta
  function town(c, t, col, cx, o = {}) {
    const x0 = cx - 2100, x1 = cx + 2100, sh = (cx - 540) * 0.2, top = GY - 270, win = o.win || 0, wi = o.winter || 0;
    const far = mix([44, 42, 100], col[2], 0.3), ac = mix([54, 50, 114], col[2], 0.24), inr = mix([37, 35, 88], col[2], 0.12);
    HOUSES.forEach((h, i) => { const x = h.x + sh * 1.8, y = top + 6, on = clamp(win * 14 - h.o); c.fillStyle = K(far); c.fillRect(x - h.w / 2, y - h.h, h.w, h.h + 4); c.beginPath(); c.moveTo(x - h.w / 2 - 8, y - h.h); c.lineTo(x, y - h.h - h.rf); c.lineTo(x + h.w / 2 + 8, y - h.h); c.closePath(); c.fill(); c.fillRect(x + h.w * 0.2, y - h.h - h.rf * 0.9, 12, h.rf * 0.7);
      if (wi > 0) { c.strokeStyle = K(SNOWC, 0.4 * wi); c.lineWidth = 3; c.beginPath(); c.moveTo(x - h.w / 2 - 8, y - h.h); c.lineTo(x, y - h.h - h.rf); c.lineTo(x + h.w / 2 + 8, y - h.h); c.stroke(); }
      if (h.h > 74) { if (on > 0) glow(c, x - h.w * 0.16, y - h.h * 0.62, 34, LT, 0.5 * on * (0.8 + 0.2 * Math.sin(t * 2 + h.p))); c.fillStyle = K(mix([92, 96, 156], LT, on), 0.4 + 0.55 * on); c.fillRect(x - h.w * 0.16 - 7, y - h.h * 0.62 - 10, 14, 20); } });
    c.fillStyle = K(ac); c.fillRect(x0, top, x1 - x0, 274); c.fillStyle = K(mix(LT, SNOWC, wi), 0.2 + 0.3 * wi); c.fillRect(x0, top - 2 - 3 * wi, x1 - x0, 4 + 3 * wi); c.fillStyle = K(LT, 0.1); c.fillRect(x0, top + 70, x1 - x0, 2);
    for (let x = Math.ceil(x0 / 130) * 130; x < x1; x += 130) { const ax = x + sh, i = Math.round(x / 130), on = clamp(win * 16 - ((i * 7 + 40) % 13)); archWin(c, ax, GY, 86, 178); c.fillStyle = K(inr); c.fill(); c.strokeStyle = K(LT, 0.13); c.lineWidth = 2; c.stroke();
      if (on > 0) glow(c, ax, top + 36, 40, LT, 0.5 * on * (0.8 + 0.2 * Math.sin(t * 2.3 + i))); c.fillStyle = K(mix([94, 98, 158], LT, on), 0.42 + 0.55 * on); c.fillRect(ax - 9, top + 22, 18, 28); }
    // il muro e la porta del paese
    const wc = mix([34, 32, 82], col[2], 0.13), wh = 330, gw = 72, gh = 252;
    c.fillStyle = K(wc); c.fillRect(WX0, GY - wh, x1 - WX0, wh + 2); for (let x = WX0; x < x1; x += 64) c.fillRect(x, GY - wh - 30, 38, 32);
    c.fillStyle = K(mix(LT, SNOWC, wi), 0.2 + 0.35 * wi); for (let x = WX0; x < x1; x += 64) c.fillRect(x, GY - wh - 30 - 2 * wi, 38, 3 + 3 * wi);
    c.strokeStyle = K([12, 12, 34], 0.4); c.lineWidth = 2; for (let x = WX0 + 48; x < x1; x += 96) for (let j = 0; j < 6; j++) { const bx = x + (j % 2) * 48; if (Math.abs(bx - GX) < 110) continue; c.beginPath(); c.moveTo(bx, GY - wh + 14 + j * 52); c.lineTo(bx, GY - wh + 54 + j * 52); c.stroke(); }
    c.save(); archWin(c, GX, GY, gw * 2, gh); c.clip(); const g = c.createLinearGradient(0, GY - gh, 0, GY); g.addColorStop(0, K(mix(col[1], [96, 108, 180], 0.4))); g.addColorStop(1, K(mix(col[2], [150, 156, 214], 0.4))); c.fillStyle = g; c.fillRect(GX - gw, GY - gh, gw * 2, gh);
    c.fillStyle = K([30, 30, 74]); c.beginPath(); c.ellipse(GX - 30, GY - 40, 130, 50, 0, 0, TAU); c.fill(); c.fillStyle = K([17, 16, 40]); c.beginPath(); c.moveTo(GX - gw, GY); c.lineTo(GX + 2, GY - 76); c.lineTo(GX + 18, GY - 76); c.lineTo(GX + gw, GY); c.closePath(); c.fill();
    for (let i = 0; i < 4; i++) { const sx = GX - 50 + i * 34, sy = GY - gh + 44 + (i * 37) % 70; c.fillStyle = K(CREAM, 0.5 + 0.4 * Math.sin(t * 1.6 + i * 2)); c.beginPath(); c.arc(sx, sy, 2, 0, TAU); c.fill(); } c.restore();
    archWin(c, GX, GY, gw * 2 + 22, gh + 12); c.strokeStyle = K([19, 18, 46]); c.lineWidth = 22; c.stroke(); c.strokeStyle = K(LT, 0.3); c.lineWidth = 2.5; c.beginPath(); c.arc(GX, GY - gh + gw - 12, gw + 23, Math.PI, 0); c.stroke();
    const gl = o.gate || 0; for (const d of [-1, 1]) { const lx = GX + d * 128, ly = GY - 236; if (gl > 0) glow(c, lx, ly, 150, LT, 0.5 * gl * (0.88 + 0.12 * Math.sin(t * 6 + d))); c.fillStyle = K([15, 15, 38]); c.fillRect(lx - 3, ly - 40, 6, 24); c.fillRect(lx - 14, ly - 44, 28, 6); c.fillStyle = K(mix([26, 30, 66], [255, 226, 160], gl)); c.beginPath(); c.roundRect(lx - 12, ly - 18, 24, 34, 5); c.fill(); c.strokeStyle = K(mix([120, 136, 190], [60, 44, 30], gl), 0.9); c.lineWidth = 3; c.stroke(); }
    c.fillStyle = K([11, 10, 25]); c.fillRect(x0, GY, x1 - x0, 1900); c.fillStyle = K(mix(LT, SNOWC, wi), 0.13 + 0.2 * wi); c.fillRect(x0, GY, x1 - x0, 3);
  }
  // la torre: campana, quadrante, nicchia illuminata del balcone, finestra del pendolo con l'ingranaggio, porta. ph = tempo dell'orologio, amp = ampiezza del pendolo, ring = la campana suona
  function tower(c, t, col, o = {}) {
    const x = TX, w = TW, wi = o.winter || 0, ring = o.ring || 0, ph = o.ph === undefined ? t : o.ph, amp = o.amp === undefined ? 1 : o.amp, door = o.door || 0;
    c.fillStyle = K([16, 16, 42]); c.beginPath(); c.moveTo(x - w - 20, TOP); c.lineTo(x, TOP - 92); c.lineTo(x + w + 20, TOP); c.closePath(); c.fill();
    c.strokeStyle = K(mix(LT, SNOWC, wi), 0.3 + 0.4 * wi); c.lineWidth = 3 + 2 * wi; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - w - 20, TOP); c.lineTo(x, TOP - 92); c.lineTo(x + w + 20, TOP); c.stroke();
    c.fillStyle = K(mix([29, 28, 68], col[2], 0.1)); c.fillRect(x - w, TOP, 2 * w, GY - TOP);
    c.save(); c.beginPath(); c.rect(x - w, TOP, 2 * w, GY - TOP); c.clip(); c.strokeStyle = K([255, 196, 140], 0.07); c.lineWidth = 2; for (let j = 0; j < 24; j++) { const y = GY - 20 - j * 46; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); for (let i = -2; i <= 2; i++) { const bx = x + i * 80 + (j % 2) * 40; c.beginPath(); c.moveTo(bx, y); c.lineTo(bx, y - 46); c.stroke(); } } c.restore();
    c.strokeStyle = K(LT, 0.2); c.lineWidth = 2.5; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * w, TOP); c.lineTo(x + d * w, GY); c.stroke(); }
    // la cella della campana
    archWin(c, x, GY - 915, 112, 122); c.fillStyle = K([7, 7, 21]); c.fill(); if (ring > 0) glow(c, x, BELL, 170, LT, 0.26 * ring);
    c.save(); archWin(c, x, GY - 915, 112, 122); c.clip(); c.translate(x, GY - 1030); c.rotate(Math.sin(ph * 6.4) * 0.36 * ring); c.beginPath(); c.moveTo(-9, 4); c.bezierCurveTo(-13, 40, -30, 52, -38, 80); c.lineTo(38, 80); c.bezierCurveTo(30, 52, 13, 40, 9, 4); c.closePath(); c.fillStyle = K(mix([116, 94, 62], [236, 196, 116], 0.7 * ring)); c.fill(); c.strokeStyle = K(LT, 0.6); c.lineWidth = 2.5; c.stroke(); c.fillStyle = K([60, 48, 36]); c.beginPath(); c.arc(-Math.sin(ph * 6.4) * 14 * ring, 88, 7, 0, TAU); c.fill(); c.restore();
    archWin(c, x, GY - 915, 112, 122); c.strokeStyle = K(LT, 0.28); c.lineWidth = 3; c.stroke();
    if (ring > 0) { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; c.strokeStyle = K(LT, 0.6 * ring * (1 - u)); c.lineWidth = 4; for (const a0 of [0, Math.PI]) { c.beginPath(); c.arc(x, BELL, 110 + u * 250, a0 - 0.42, a0 + 0.42); c.stroke(); } } }
    dial(c, t, x, CY, CR, o.clock || { min: 0, hr: 210 });
    // la nicchia illuminata dietro il balcone
    const ni = o.niche === undefined ? 0.7 : o.niche; archWin(c, x, BAL, 156, 238); c.fillStyle = K(mix([40, 36, 70], [168, 118, 86], ni)); c.fill(); c.save(); archWin(c, x, BAL, 156, 238); c.clip(); glow(c, x, BAL - 90, 190, [255, 200, 130], 0.4 * ni); c.restore(); archWin(c, x, BAL, 156, 238); c.strokeStyle = K([18, 17, 44]); c.lineWidth = 9; c.stroke();
    // la finestra del pendolo
    archWin(c, x, GY - 215, 104, 184); c.fillStyle = K([8, 8, 24]); c.fill(); c.save(); archWin(c, x, GY - 215, 104, 184); c.clip();
    const ga = ph * 1.3; c.strokeStyle = K(GOLD, 0.75); c.lineWidth = 3.5; c.beginPath(); c.arc(x, GY - 362, 20, 0, TAU); c.stroke(); c.lineWidth = 5; for (let i = 0; i < 8; i++) { const q = ga + i * TAU / 8; c.beginPath(); c.moveTo(x + Math.cos(q) * 20, GY - 362 + Math.sin(q) * 20); c.lineTo(x + Math.cos(q) * 29, GY - 362 + Math.sin(q) * 29); c.stroke(); }
    const pa = Math.sin(ph * 2.7) * 0.3 * amp, px = x + Math.sin(pa) * 118, py = GY - 356 + Math.cos(pa) * 118; c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, GY - 356); c.lineTo(px, py); c.stroke(); glow(c, px, py, 46, LT, 0.4); c.fillStyle = K(mix(GOLD, LT, 0.45)); c.beginPath(); c.arc(px, py, 15, 0, TAU); c.fill(); c.restore();
    archWin(c, x, GY - 215, 104, 184); c.strokeStyle = K(LT, 0.3); c.lineWidth = 3; c.stroke();
    // la porta ai piedi della torre
    archWin(c, x, GY, 104, 180); c.fillStyle = K(mix([9, 9, 24], [230, 170, 110], 0.8 * door)); c.fill(); if (door > 0) glow(c, x, GY - 80, 200, [255, 200, 130], 0.3 * door);
    c.strokeStyle = K(LT, 0.13 * (1 - door)); c.lineWidth = 2; for (const d of [-26, 0, 26]) { c.beginPath(); c.moveTo(x + d, GY); c.lineTo(x + d, GY - 150); c.stroke(); } archWin(c, x, GY, 104, 180); c.strokeStyle = K([18, 17, 44]); c.lineWidth = 9; c.stroke(); c.strokeStyle = K(LT, 0.22); c.lineWidth = 2; c.stroke();
    // la manovella che carica l'orologio
    const ka = o.crank || 0; c.lineCap = 'round'; c.strokeStyle = K([18, 17, 44]); c.lineWidth = 9; c.beginPath(); c.moveTo(KX, BAL); c.lineTo(KX, KY); c.stroke(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 4; c.beginPath(); c.arc(KX, KY, 27, 0, TAU); c.stroke(); c.lineWidth = 3; for (let i = 0; i < 3; i++) { const q = ka + i * TAU / 6; c.beginPath(); c.moveTo(KX - Math.cos(q) * 27, KY - Math.sin(q) * 27); c.lineTo(KX + Math.cos(q) * 27, KY + Math.sin(q) * 27); c.stroke(); }
    c.fillStyle = K(CREAM); c.beginPath(); c.arc(KX + Math.cos(ka) * 22, KY + Math.sin(ka) * 22, 6, 0, TAU); c.fill();
  }
  // il parapetto del balcone: davanti a lei
  function rail(c, wi = 0) {
    c.fillStyle = K([19, 18, 46]); c.fillRect(TX - 192, BAL, 384, 16); c.beginPath(); c.moveTo(TX - 160, BAL + 16); c.lineTo(TX - 160, BAL + 62); c.lineTo(TX - 192, BAL + 16); c.closePath(); c.fill(); c.beginPath(); c.moveTo(TX + 160, BAL + 16); c.lineTo(TX + 160, BAL + 62); c.lineTo(TX + 192, BAL + 16); c.closePath(); c.fill();
    for (let i = 0; i < 13; i++) c.fillRect(TX - 186 + i * 30.4, BAL - 54, 7, 54); c.fillRect(TX - 192, BAL - 62, 384, 9); c.fillStyle = K(mix(LT, SNOWC, wi), 0.3 + 0.4 * wi); c.fillRect(TX - 192, BAL - 62 - 2 * wi, 384, 2.5 + 2 * wi);
  }
  // lei sul balcone. work 1 = gira la manovella, 0 = braccio sul parapetto
  function keeper(c, t, o = {}) {
    const work = o.work === undefined ? 1 : o.work, ka = o.crank || 0, x = TX - 8, sx = x + BS * 24, sy = BAL - BS * 250, hx = KX + Math.cos(ka) * 22, hy = KY + Math.sin(ka) * 22;
    const arm = lerp(48, Math.atan2(hy - sy, hx - sx) / D, work), len = lerp(104, Math.hypot(hx - sx, hy - sy) / BS, work);
    c.save(); c.globalAlpha *= o.a === undefined ? 1 : o.a; if (o.heart) glow(c, x + 6, BAL - 150, 120 + 14 * Math.sin(t * 2.4), HIS, 0.34 * o.heart);
    fig(c, t, x, BAL, BS, { kind: 'gown', top: 'bun', trim: HERS, face: 1, arm, armLen: len, armW: 22, head: o.head || 0, lean: o.lean || 0, warm: o.warm === undefined ? 0.5 : o.warm }); c.restore();
  }
  const handOf = (x, s, f, arm, L = 116, bob = 0) => [x + f * s * (24 + Math.cos(arm * D) * L), GY + 2 - bob * s + s * (-250 + Math.sin(arm * D) * L)];
  // lei a terra
  function woman(c, t, x, o = {}) { fig(c, t, x, GY + 2, SS, Object.assign({ kind: 'gown', top: 'bun', trim: HERS, warm: 0.45 }, o)); }
  // il lampionaio con la pertica dalla fiammella: reach 1 = la alza verso il lampione in lx
  function lighter(c, t, x, o = {}) {
    const f = o.face || 1, rc = o.reach || 0, arm = lerp(60, -48, rc), bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0, [hx, hy] = handOf(x, SS, f, arm, 116, bob);
    const tx = lerp(hx - f * 6, (o.lx || 0) - f * 14, rc), ty = lerp(hy - 196, GY - LH - 14, rc), L = Math.hypot(tx - hx, ty - hy) || 1, bx = hx - (tx - hx) / L * 62, by = hy - (ty - hy) / L * 62, fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5.7);
    fig(c, t, x, GY + 2, SS, { kind: 'tunic', top: 'cap', trim: HIS, face: f, arm, walk: o.walk || 0, phase: o.phase || 0, head: o.head || 0, warm: o.warm === undefined ? 0.45 : o.warm });
    c.lineCap = 'round'; c.strokeStyle = K([24, 21, 46]); c.lineWidth = 6; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = K(LT, 0.4); c.lineWidth = 1.6; c.beginPath(); c.moveTo(bx - 2, by); c.lineTo(tx - 2, ty); c.stroke();
    glow(c, tx, ty - 6, 50, LT, 0.7 * fl); c.fillStyle = K([255, 240, 200]); c.beginPath(); c.ellipse(tx, ty - 8, 4.5, 9, 0, 0, TAU); c.fill();
  }
  // il fagotto: drop 0 = sul bastone in spalla, 1 = posato a terra dietro di lui
  function bundle(c, x, f, drop, bob = 0) {
    const k = ease(drop), q = (px, py) => [x + f * SS * px, GY + 2 + SS * py - bob * SS * (1 - k)];
    const [ax, ay] = q(lerp(62, -76, k), lerp(-262, -8, k)), [bx, by] = q(lerp(-96, -200, k), lerp(-318, -8, k)), [sx, sy] = q(lerp(-110, -214, k), lerp(-300, -36, k));
    c.lineCap = 'round'; c.strokeStyle = K([26, 23, 50]); c.lineWidth = 6.5; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.strokeStyle = K(LT, 0.35); c.lineWidth = 1.6; c.beginPath(); c.moveTo(ax, ay - 3); c.lineTo(bx, by - 3); c.stroke();
    c.fillStyle = K([40, 35, 70]); c.beginPath(); c.ellipse(sx, sy, 33, 30, 0, 0, TAU); c.fill(); c.strokeStyle = K(HIS, 0.55); c.lineWidth = 2.5; c.stroke(); c.beginPath(); c.moveTo(sx - 9, sy - 27); c.lineTo(sx, sy - 44); c.lineTo(sx + 9, sy - 27); c.stroke();
  }
  // lui con il fagotto: drop lo fa posare, f continuo per voltarsi
  function leaver(c, t, x, f, o = {}) {
    const k = ease(o.drop || 0), bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0;
    if (Math.abs(f) > 0.05) bundle(c, x, f, o.drop || 0, bob);
    fig(c, t, x, GY + 2, SS, { kind: 'tunic', top: 'cap', trim: HIS, face: f, arm: lerp(-16, 66, k), armLen: lerp(46, 112, k), walk: o.walk || 0, phase: o.phase || 0, head: o.head || 0, lean: o.lean || 0, warm: o.warm === undefined ? 0.3 : o.warm });
  }
  // la piazza intera. st: clock{min,hr,lit}, ph, amp, ring, door, crank, lamps[4], win, winter, gate, up{...} = lei sul balcone, tools{fix,spark,oil} = scala e lanterna ai piedi della torre
  function piazza(c, t, col, cx, st = {}) {
    town(c, t, col, cx, st); tower(c, t, col, st); if (st.up) keeper(c, t, Object.assign({ crank: st.crank || 0 }, st.up)); rail(c, st.winter || 0);
    if (st.tools) { ladder(c, t, st.tools.fix, st.tools.spark || 0); handLamp(c, t, 734, st.tools.oil); }
    const L = st.lamps || [0, 0, 0, 0]; LAMPS.forEach((x, i) => lamp(c, t, x, L[i] || 0, i));
  }
  const bell = (s, tH, len = 2.2) => ease(prog(s, tH, tH + 0.25)) * (1 - ease(prog(s, tH + len, tH + len + 1)));
  // seconda inquadratura di p4: la porta del paese. s = secondi di scena
  function atGate(c, t, s) {
    const l1 = lin('p4', 1), l2 = lin('p4', 2), l4 = lin('p4', 3), l3 = lerp(l2, l4, 0.66), tA = lerp(l1, l2, 0.3), tT = lerp(l1, l2, 0.42);
    const x = lerp(1215, 1500, eout(prog(s, l1 - 0.6, tA))), run = s < tA ? 1 : 0, hf = lerp(1, -1, ease(prog(s, tT, tT + 0.6))), drop = prog(s, l2 + 0.3, l2 + 1.3), warm = ease(prog(s, l3 - 0.1, l3 + 1.0)), back = ease(prog(s, l4 - 0.3, l4 + 1.9));
    const cx = lerp(1640, 1470, back), z = lerp(1.05, 0.8, back), on = (i) => prog(s, l4 + 0.15 + i * 0.42, l4 + 0.45 + i * 0.42), wi = lerp(0.6, 0.3, back);
    const col = backdrop(c, t, { winter: wi, dx: cx - 540 }); c.save(); cam(c, cx, z);
    piazza(c, t, col, cx, { winter: 1, lamps: [on(3), on(2), on(1), on(0)], gate: on(0), clock: { min: 40, hr: 215, lit: 0.1 }, amp: 0, ph: 0, niche: 0.5, win: 0.25 * back });
    if (warm > 0) glow(c, 1650, GY - 215, 170 + 24 * Math.sin(t * 2.2), mix(LT, ACC, 0.35), 0.5 * warm);
    const speak = s > l2 && s < l3 ? 1 : 0;
    leaver(c, t, 1770, hf, { drop, head: lerp(14, -4, ease(prog(s, tT, tT + 0.8))) + speak * Math.sin(s * 4) * 3, warm: 0.3 + 0.5 * warm });
    const reach = ease(prog(s, tA, tA + 0.5));
    woman(c, t, x, { face: 1, walk: run, phase: s * 10, lean: 7 * run * (1 - reach), arm: lerp(58, lerp(-4, 22, ease(prog(s, l2, l2 + 1))), reach) + Math.sin(s * 2.1) * 3 * reach, armLen: lerp(108, 92, reach), head: -4 * reach, warm: 0.4 + 0.5 * warm });
    c.restore();
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), l2 = lerp(l1, d, 0.74), tH = l1 + 0.5, u = clamp((d - tH - 0.6) / 4.8, 0.5, 1), T = (k) => tH + 0.3 + k * u;
      const r1 = ease(prog(s, T(0), T(0.7))) * (1 - ease(prog(s, T(0.95), T(1.3)))), turn = ease(prog(s, T(1.25), T(1.65))), r2 = ease(prog(s, T(1.6), T(2.2))) * (1 - ease(prog(s, T(2.5), T(2.9)))), wk = prog(s, T(2.9), T(4.0)), r3 = ease(prog(s, T(4.0), T(4.6)));
      const on = [prog(s, T(4.5), T(4.8)), prog(s, T(2.1), T(2.4)), prog(s, T(0.6), T(0.9)), 0], k = ease(prog(s, 0, d)), fond = ease(prog(s, l2 - 0.4, l2 + 0.5));
      const col = backdrop(c, t, { dusk: 1 - 0.5 * k, dx: 66 }); cam(c, 606, 0.765 + 0.015 * k);
      piazza(c, t, col, 606, { lamps: on, clock: { min: lerp(-42, 0, ease(prog(s, 0, tH))) + 3 * prog(s, tH, d), hr: 208, lit: 0.35 }, ring: bell(s, tH), crank: s * 2.4 * (1 - fond) + 1, up: { work: 1 - fond, head: lerp(-3, 13, fond), lean: 5 * fond, warm: 0.4 + 0.4 * fond, heart: fond }, win: 0.12 });
      lighter(c, t, lerp(1055, 885, ease(wk)), { face: lerp(1, -1, turn), reach: Math.max(r1, r2, r3), lx: s < T(1.45) ? 1140 : s < T(3.4) ? 970 : 800, walk: wk > 0 && wk < 1 ? 1 : 0, phase: s * 7.2, head: -5 });
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1) - 0.5, l2 = lerp(l1, d, 0.7), mid = lerp(l1, l2, 0.45), pre = ease(prog(s, l1, l1 + 0.5)), mend = prog(s, l1 + 0.4, mid - 0.3), turn = ease(prog(s, mid - 0.2, mid + 0.3));
      const pour = ease(prog(s, mid + 0.35, mid + 0.9)) * (1 - ease(prog(s, l2 - 0.8, l2 - 0.3))), oil = ease(prog(s, mid + 0.8, l2 - 0.4)), rest = ease(prog(s, l2 - 0.3, l2 + 0.5)), busy = mend > 0 && mend < 1 ? 1 : 0, k = ease(prog(s, 0, d));
      const col = backdrop(c, t, { dx: 15 }); cam(c, 555, 1 + 0.03 * k);
      piazza(c, t, col, 555, { clock: { min: 150 + s * 0.8, hr: 15, lit: 0.25 }, niche: 0.35, tools: { fix: ease(prog(mend, 0.35, 0.95)), spark: busy * Math.max(0, Math.sin(s * 9)) + (1 - busy) * (1 - prog(s, mid - 0.3, mid + 0.5)) * (mend >= 1 ? 1 : 0), oil: 0.1 + 0.9 * oil } });
      const f = lerp(-1, 1, turn), arm = lerp(lerp(lerp(60, -4 + busy * Math.sin(s * 9) * 7, pre), 30, turn), 60, rest), len = lerp(lerp(lerp(108, 118, pre), 100, turn), 108, rest);
      woman(c, t, 600, { face: f, arm, armLen: len, head: lerp(lerp(4, 8, turn), -2, rest), warm: 0.35 + 0.35 * oil });
      const ja = clamp(turn * 2 - 1) * (1 - rest); if (ja > 0) { const [hx, hy] = handOf(600, SS, f, arm, len), tilt = lerp(-0.15, 0.55, pour), tx = hx + (46 * Math.cos(tilt) + 10 * Math.sin(tilt)) * f, ty = hy + 46 * Math.sin(tilt) - 10 * Math.cos(tilt);
        c.save(); c.globalAlpha *= ja; if (pour > 0.75) { c.strokeStyle = K(LT, 0.85); c.lineWidth = 3.5; c.lineCap = 'round'; c.setLineDash([16, 7]); c.lineDashOffset = -t * 90; c.beginPath(); c.moveTo(tx, ty); c.lineTo(734, GY - 70); c.stroke(); c.setLineDash([]); }
        c.translate(hx, hy); c.scale(f, 1); c.rotate(tilt); c.fillStyle = K([64, 54, 86]); c.beginPath(); c.roundRect(-14, -6, 30, 42, 6); c.fill(); c.strokeStyle = K(HERS, 0.6); c.lineWidth = 2.5; c.stroke(); c.strokeStyle = K([64, 54, 86]); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 6); c.lineTo(46, -10); c.stroke(); c.restore(); }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lerp(l1, d, 0.6), pan = ease(prog(s, l1 - 0.4, l1 + 2.1)), cx = lerp(606, 1640, pan), z = lerp(0.77, 1.03, pan), look = ease(prog(s, 1.4, 2.6));
      const col = backdrop(c, t, { winter: 1, dx: cx - 540 }); c.save(); cam(c, cx, z);
      piazza(c, t, col, cx, { winter: 1, clock: { min: lerp(-6, 0, prog(s, 0, 0.5)) + s * 0.6, hr: 208, lit: 0.25 }, ring: bell(s, 0.5, 1.8), niche: 0.5, up: { work: 0, head: lerp(0, 9, look), lean: 8 * look, warm: 0.3 } });
      const stop = ease(prog(s, l2 - 0.2, l2 + 0.7));
      leaver(c, t, lerp(1540, 1768, ease(prog(s, l1 - 0.3, l2 + 0.3))), 1, { walk: 1 - stop, phase: s * 4.6, head: lerp(8, 17, stop), lean: 2 });
      c.restore(); snow(c, t, 0.55, 26, 0.75);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), ex = ease(prog(s, l1 - 0.7, l1 + 0.2));
      if (ex < 1) { const tS = Math.max(2.2, l1 * 0.62), tk = Math.min(s, tS), stop = ease(prog(s, tS, tS + 1.3)), down = prog(s, 0.45, 1.45), out = prog(s, 1.45, 1.75), run = prog(s, 1.5, Math.max(3.2, l1 + 0.2));
        const col = backdrop(c, t, { winter: 0.7 }); c.save(); cam(c, 545, 1 + 0.03 * ease(prog(s, 0, l1)));
        piazza(c, t, col, 545, { winter: 1, clock: { min: 6 + Math.floor(tk * 2) * 4, hr: 210, lit: 0.45 * (1 - stop) }, ph: tk + (1 - stop) * 0, amp: 1 - stop, niche: 0.5, door: ease(out) * (1 - ease(prog(s, 2.5, 3.4))), up: s < 0.75 ? { work: 0, lean: 8, head: 9, a: 1 - prog(s, 0.4, 0.75), warm: 0.3 } : null });
        if (down > 0 && down < 1) glow(c, TX, lerp(BAL - 120, GY - 90, down), 90, [255, 214, 150], 0.5 * Math.sin(down * Math.PI));
        if (stop > 0) { c.save(); c.setLineDash([10, 12]); c.lineDashOffset = -t * 14; c.strokeStyle = K(PALE, 0.5 * stop); c.lineWidth = 3; c.beginPath(); c.arc(TX, CY, CR + 22, 0, TAU); c.stroke(); c.restore(); }
        if (out > 0) { c.save(); c.globalAlpha *= out; woman(c, t, lerp(245, 690, run), { face: 1, walk: 1, phase: s * 10.5, lean: 8, arm: 34 + Math.sin(s * 10.5) * 16, armLen: 104, warm: 0.4 }); c.restore(); }
        c.restore(); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); atGate(o2, t, s); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
      snow(c, t, 0.5 - 0.22 * ease(prog(s, lin('p4', 2), d)), 22, 0.7);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const Wn = Math.max(2.6, l2 - 0.5 - l1), T = (k) => l1 + k * Wn, tH = l1 + 0.1, k = ease(prog(s, 0, d));
        const r0 = ease(prog(s, T(0.02), T(0.14))) * (1 - ease(prog(s, T(0.22), T(0.3)))), w1 = prog(s, T(0.3), T(0.5)), r1 = ease(prog(s, T(0.5), T(0.6))) * (1 - ease(prog(s, T(0.66), T(0.73)))), w2 = prog(s, T(0.73), T(0.9)), r2 = ease(prog(s, T(0.9), T(1.0)));
        const on = [prog(s, T(0.13), T(0.2)), prog(s, T(0.58), T(0.66)), prog(s, T(0.98), T(1.06)), 0], hf = lerp(-1, 1, ease(prog(s, l1 - 0.45, l1)));
        const go = prog(s, T(0.12), T(0.5)), upA = prog(s, T(0.58), T(0.74)), say = (i) => prog(s, l1 * (0.18 + i * 0.4), l1 * (0.44 + i * 0.4)), heard = Math.max(Math.sin(say(0) * Math.PI) * prog(say(0), 0.6, 1), Math.sin(say(1) * Math.PI) * prog(say(1), 0.6, 1)), told = ease(prog(s, l1 * 0.18, l1 * 0.4));
        const col = backdrop(c, t, { gold: 1 - 0.3 * k, dx: 66 }); c.save(); cam(c, 606, 0.765 + 0.015 * k);
        piazza(c, t, col, 606, { lamps: on, clock: { min: lerp(-30, 0, ease(prog(s, 0, tH))) + 3 * prog(s, tH, d), hr: 208, lit: 0.4 + 0.3 * upA }, ring: bell(s, tH, 1.8), crank: s * 2.4 * upA, niche: 0.75, win: 0.2, up: upA > 0 ? { a: upA, work: 1, warm: 0.7 } : null });
        const hx = 715 + 170 * ease(w1) + 170 * ease(w2);
        lighter(c, t, hx, { face: hf, reach: Math.max(r0, r1, r2), lx: s < T(0.4) ? 800 : s < T(0.8) ? 970 : 1140, walk: (w1 > 0 && w1 < 1) || (w2 > 0 && w2 < 1) ? 1 : 0, phase: s * 7.2, head: -3, warm: 0.5 + 0.4 * told });
        if (go < 1) { const wf = lerp(1, -1, ease(prog(s, T(0.06), T(0.14)))), tell = told * (1 - ease(prog(s, l1 - 0.3, l1 + 0.2))); c.save(); c.globalAlpha *= 1 - prog(go, 0.82, 1);
          woman(c, t, lerp(520, 240, go), { face: wf, walk: go > 0 ? 1 : 0, phase: s * 7, arm: lerp(58, 16, tell), armLen: lerp(108, 70, tell), head: -4 * tell, warm: 0.55 + 0.3 * told }); c.restore(); }
        for (let i = 0; i < 2; i++) { const q = say(i); if (q <= 0 || q >= 1) continue; const ox = lerp(572, 662, ease(q)), oy = GY - 258 - Math.sin(q * Math.PI) * 26, al = Math.sin(q * Math.PI); glow(c, ox, oy, 60, mix(ACC, PALE, 0.4), 0.8 * al); c.fillStyle = K(PALE, al); c.beginPath(); c.arc(ox, oy, 6, 0, TAU); c.fill(); }
        if (heard > 0) glow(c, 700, GY - 200, 130, HIS, 0.4 * heard);
        c.restore();
        // la lezione sfuma sopra l'inizio di p5: il quadro parte scuro, così il testo non resta su fondo chiaro
        const dm = 1 - ease(prog(s, -0.4, 1.5)); if (dm > 0) { c.fillStyle = C(4, 5, 14, 0.78 * dm); c.fillRect(0, 0, W, H); } }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la piazza da lontano nella sera d'oro, tutti i lampioni accesi, le finestre che si accendono una a una, lei alla manovella e lui sotto, le lancette insieme in alto
  function finale(c, t, s) {
    const k = ease(prog(s, 0, 3.6)), z = lerp(0.78, 0.52, k) - 0.03 * ease(prog(s, 3, 11)), cx = lerp(606, 730, k), sy = lerp(GY, 1105, k), meet = ease(prog(s, 0.6, 3.2));
    const col = backdrop(c, t, { gold: lerp(0.7, 0.42, ease(prog(s, 0, 7))), dx: cx - 540 });
    c.save(); cam(c, cx, z, GY, sy);
    piazza(c, t, col, cx, { lamps: [1, 1, 1, ease(prog(s, 0.4, 1.4))], gate: 1, win: 0.2 + 0.8 * prog(s, 0.8, 7), clock: { min: lerp(3, 368, meet), hr: lerp(208, 352, meet), lit: 0.5 + 0.5 * meet }, crank: t * 2.4, niche: 0.8, up: { work: 1, warm: 0.7 } });
    lighter(c, t, 1055, { face: lerp(1, -1, ease(prog(s, 0.3, 1.0))), head: -9 * ease(prog(s, 0.8, 1.8)), warm: 0.8 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 900, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI) * k; glow(c, x, y, 26, mix(ACC, LT, 0.5), 0.4 * al); c.fillStyle = K(PALE, 0.85 * al); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  }
  // motivo: il grande quadrante; b traccia il cerchio, posa le tacche e fa comparire le due lancette lontane; lit le porta a incontrarsi in alto e le accende; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, cy = y - 124 * k, r = 106 * k;
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; dial(c, t, x, cy, r, { ghost: 1, min: 8, hr: 352 }); c.restore(); }
    if (b <= 0) return;
    const tick = Math.sin(t * 2.6) * 2.2 * (1 - lit), min = lerp(120, 368, ease(lit)) + tick, hr = lerp(240, 352, ease(lit)) - tick * 0.4;
    c.save(); c.globalAlpha *= clamp(b * 4);
    glow(c, x, cy, r * 1.9, ACC, 0.12 * (1 - lit));
    dial(c, t, x, cy, r, { rev: ease(prog(b, 0, 0.42)) * 1.0001, ticks: 12 * prog(b, 0.3, 0.78), hands: ease(prog(b, 0.7, 0.98)), min, hr, lit });
    const qa = t * 0.9; c.fillStyle = K(mix(GOLD, PALE, lit), 0.9 * prog(b, 0.42, 0.6)); c.beginPath(); c.arc(x + Math.cos(qa) * (r + 13 * k), cy + Math.sin(qa) * (r + 13 * k), 4.5 * k, 0, TAU); c.fill();
    if (lit > 0) { const ty = cy - r * 0.78; glow(c, x, ty, 84 * k, [255, 240, 200], 0.55 * lit * (0.85 + 0.15 * Math.sin(t * 3))); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.36 + Math.sin(t * 0.8) * 0.05, u = (t * 0.5 + i * 0.31) % 1; c.strokeStyle = K(mix(LT, PALE, 0.4), 0.7 * lit * Math.sin(u * Math.PI)); c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x + Math.cos(a) * (r + (12 + 8 * u) * k), cy + Math.sin(a) * (r + (12 + 8 * u) * k)); c.lineTo(x + Math.cos(a) * (r + (24 + 16 * u) * k), cy + Math.sin(a) * (r + (24 + 16 * u) * k)); c.stroke(); } }
    c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
