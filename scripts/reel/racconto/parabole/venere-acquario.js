/* Parabola di Venere in Acquario — «La donna della mongolfiera».
   Scene proprie: p1 il cielo limpido sopra la pianura dei villaggi, la mongolfiera che passa, la donna che saluta dalla cesta e lascia cadere semi di luce, la gente che saluta;
   p2 qualcuno la chiama dalla tavola apparecchiata davanti a casa: lei lascia cadere un sacco di zavorra, il bruciatore si accende e la mongolfiera sale, la casa resta giù;
   p3 al tramonto la collina con l'albero solo: l'uomo accende il lume e lo alza, la mongolfiera passa lontana e va oltre; poi la notte, lei guarda giù i tetti con i lumi accesi;
   p4 tira la corda e scende sulla collina, lancia la fune: lui la prende e la tiene lenta, senza tirare; all'alba sono seduti accanto al lume, la mongolfiera posata vicino;
   p5 di giorno vola ancora sopra i villaggi, la sera scende sulla stessa collina; cta la collina da lontano con i lumi dei villaggi.
   Motivo: la mongolfiera con la fune che scende lenta fino a una mano aperta, e il bruciatore che la accende dall'interno. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, flame, chart, fig, o2, off2 } = A;
  const R = rng(1107), HZ = 1005, HY = 1240, HC = 640, MX = 742, TX = 868, LBX = 360, WS = 0.62, MS = 0.72;
  const LT = [255, 226, 170], WARM = [255, 190, 120], PALE = [226, 248, 255];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[7, 9, 30], [18, 24, 70], [44, 50, 108]], day: [[28, 60, 146], [92, 146, 204], [226, 204, 170]], dusk: [[38, 36, 100], [164, 92, 124], [250, 166, 100]], dawn: [[46, 58, 122], [168, 126, 150], [255, 204, 150]] };
  const CL = Array.from({ length: 7 }, () => ({ x: R() * 1500, y: 170 + R() * 640, s: 0.7 + R() * 0.9, v: 8 + R() * 14, n: 3 + Math.floor(R() * 3), sd: R() * 10 }));
  const VILL = [[-2600, 0.22, 3], [-2050, 0.58, 4], [-1500, 0.34, 3], [-900, 0.74, 4], [-420, 0.2, 4], [150, 0.46, 3], [640, 0.66, 4], [1180, 0.28, 3], [1500, 0.84, 3], [1900, 0.4, 4], [2400, 0.6, 3], [2800, 0.26, 4]].map(([u, d, n], i) => ({ u, d, n, i, sd: R() * 100 })).sort((a, b) => a.d - b.d);
  const SPAN = 6000, SP = 330, DE = [0.04, 0.14, 0.25, 0.37, 0.5, 0.64, 0.8, 1, 1.25, 1.6];
  const DOTS = Array.from({ length: 54 }, () => ({ u: -3000 + R() * 6000, d: 0.05 + R() * 0.62, p: R() * TAU }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  const hash = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
  // cielo, stelle, luna: fuori dalla trasformazione di camera. day, dusk, dawn = pesi (la notte è la base)
  function backdrop(c, t, o = {}) {
    const dy = o.day || 0, du = o.dusk || 0, dw = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(mix(SKY.night[i], SKY.day[i], dy), SKY.dusk[i], du), SKY.dawn[i], dw));
    sky(c, K(col[0]), K(col[1]), K(col[2])); const dark = clamp(1 - dy - du * 0.7 - dw * 0.85);
    stars(c, t, dark * 0.85, -(o.dx || 0) * 0.04); moon(c, 846, 232, 42, 0.9 * clamp(dark * 1.5 - 0.35));
    if (du > 0) glow(c, 150, 1090, 780, [255, 170, 100], 0.34 * du * (1 - dy)); if (dw > 0) glow(c, 940, 1100, 820, [255, 210, 156], 0.36 * dw);
    return col;
  }
  // le nuvole che scorrono (a = quanto si vedono, dx = scorrimento, dy = discesa quando si sale)
  function clouds(c, t, col, o = {}) {
    const a = o.a === undefined ? 1 : o.a, dx = o.dx || 0, dy = o.dy || 0, lum = (col[1][0] + col[1][1] + col[1][2]) / 600;
    for (const q of CL) { const x = ((q.x - t * q.v - dx * (0.3 + q.s * 0.2)) % 1500 + 1500) % 1500 - 230, y = q.y + dy * (0.5 + q.s * 0.3);
      c.fillStyle = K(mix(col[1], [255, 250, 240], 0.3 + 0.4 * lum), (0.12 + 0.34 * lum) * a); c.beginPath();
      for (let j = 0; j < q.n; j++) { const r = (36 + 18 * Math.sin(q.sd + j * 2.1)) * q.s, cx = x + j * 48 * q.s, cy = y - r * 0.5; c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, TAU); }
      c.roundRect(x - 34 * q.s, y - 24 * q.s, ((q.n - 1) * 48 + 68) * q.s, 28 * q.s, 14 * q.s); c.fill(); }
  }
  // la camera: cx = punto del mondo al centro dello schermo, z = ingrandimento attorno a (cx, py), che va a finire in (540, sy)
  function cam(c, cx, z = 1, py = HY, sy = HY) { c.translate(540, sy); c.scale(z, z); c.translate(-cx, -py); }
  // un villaggio visto dall'alto e da lontano: casette con il tetto, la finestra che si accende; roofs = i tetti che si accendono uno a uno; folk = la gente che saluta
  function village(c, t, x, y, s, v, lights, o) {
    const rf = clamp((o.roofs || 0) * 14 - v.i);
    for (let j = 0; j < v.n; j++) { const hx = x + (j - (v.n - 1) / 2) * 168 * s + Math.sin(v.sd + j * 3.1) * 18 * s, w = (124 + 30 * Math.sin(v.sd * 2 + j)) * s, h = (80 + 20 * Math.sin(v.sd + j * 1.7)) * s, rh = (56 + 12 * Math.sin(v.sd * 3 + j)) * s, yb = y + Math.sin(v.sd + j * 2) * 6 * s;
      c.fillStyle = K([18, 19, 48]); c.fillRect(hx - w / 2, yb - h, w, h + 3 * s);
      const roof = () => { c.beginPath(); c.moveTo(hx - w / 2 - 10 * s, yb - h); c.lineTo(hx, yb - h - rh); c.lineTo(hx + w / 2 + 10 * s, yb - h); };
      roof(); c.closePath(); c.fillStyle = K(mix([28, 28, 66], ACC, 0.3 * rf)); c.fill(); roof(); c.strokeStyle = K(mix([214, 218, 250], PALE, rf), 0.3 + 0.6 * rf); c.lineWidth = Math.max(1.2, 3 * s) * (1 + 0.5 * rf); c.lineJoin = 'round'; c.stroke();
      if (lights > 0) glow(c, hx, yb - h * 0.45, 64 * s + 12, LT, 0.5 * lights * (0.8 + 0.2 * Math.sin(t * 2.1 + v.sd + j * 1.7)));
      c.fillStyle = K(mix([78, 84, 136], LT, lights), 0.55 + 0.45 * lights); c.fillRect(hx - 9 * s, yb - h * 0.64, 18 * s, 22 * s); }
    if (o.folk && v.d > 0.5 && v.d < 0.7) [[-1, 'cap', 'tunic', 0], [1, 'scarf', 'robe', 2.2]].forEach(([sd, top, kind, ph]) => { const fx = x + sd * (v.n * 84 + 64) * s; if (fx > 130 && fx < 950) fig(c, t, fx, y + 8 * s, 0.4 * s, { kind, top, face: fx < (o.look || 540) ? 1 : -1, arm: -40 + Math.sin(t * 6 + ph + v.i) * 15, head: -12, warm: 0.5, seed: ph }); });
  }
  // la pianura vista dall'alto: campi in prospettiva che scorrono (sx), villaggi, lumi. alt = quota (l'orizzonte scende e tutto rimpicciolisce)
  function plain(c, t, col, o = {}) {
    const alt = o.alt || 0, sx = o.sx || 0, lights = o.lights || 0, hz = HZ + 150 * alt, kq = 1 - 0.42 * alt, vp = 540;
    const py = (d) => hz + (8 + 430 * Math.pow(d, 1.7)) * kq, ps = (d) => (0.1 + 0.9 * d * d) * kq, px = (u, d) => vp + (u - sx) * ps(d);
    const g = c.createLinearGradient(0, hz, 0, hz + 500); g.addColorStop(0, K(mix([46, 54, 112], col[1], 0.42))); g.addColorStop(0.32, K(mix([26, 30, 74], col[1], 0.16))); g.addColorStop(1, K([10, 10, 26])); c.fillStyle = g; c.fillRect(-3000, hz, 7000, 2400);
    c.fillStyle = K(mix([52, 58, 118], col[1], 0.5)); c.beginPath(); c.moveTo(-3000, hz + 3); for (let x = -3000; x <= 4000; x += 40) c.lineTo(x, hz - 13 - 11 * Math.sin((x + sx * 0.05) * 0.006 + 1) - 6 * Math.sin((x + sx * 0.05) * 0.017)); c.lineTo(4000, hz + 3); c.closePath(); c.fill();
    const i0 = Math.round(sx / SP), fc = mix([120, 140, 206], col[1], 0.3);
    for (let j = 0; j < DE.length - 1; j++) { const d0 = DE[j], d1 = DE[j + 1], y0 = py(d0), y1 = py(d1), n = Math.ceil(1150 / (SP * ps(d0))) + 1;
      for (let i = i0 - n; i <= i0 + n; i++) { const h = hash(i, j); if (h < 0.48) continue; const xa = px(i * SP, d0), xb = px((i + 1) * SP, d0); if (xb < -700 || xa > W + 700) continue;
        c.fillStyle = K(fc, 0.04 + 0.1 * h); c.beginPath(); c.moveTo(xa, y0); c.lineTo(xb, y0); c.lineTo(px((i + 1) * SP, d1), y1); c.lineTo(px(i * SP, d1), y1); c.closePath(); c.fill(); } }
    c.lineWidth = 2; for (const d of DE) { c.strokeStyle = K([196, 204, 250], 0.05 + 0.07 * Math.min(1, d)); c.beginPath(); c.moveTo(-3000, py(d)); c.lineTo(4000, py(d)); c.stroke(); }
    c.strokeStyle = K([196, 204, 250], 0.08); for (let i = i0 - 34; i <= i0 + 34; i++) { c.beginPath(); DE.forEach((d, j) => { if (j) c.lineTo(px(i * SP, d), py(d)); else c.moveTo(px(i * SP, d), py(d)); }); c.stroke(); }
    if (lights > 0) for (const q of DOTS) { const u = ((q.u - sx) % SPAN + SPAN * 1.5) % SPAN - SPAN / 2, x = vp + u * ps(q.d), y = py(q.d); if (x < -700 || x > W + 700) continue; const a = lights * (0.7 + 0.3 * Math.sin(t * 2 + q.p)); glow(c, x, y, 16 + 14 * q.d, LT, 0.5 * a); c.fillStyle = K(LT, 0.9 * a); c.beginPath(); c.arc(x, y, 1.6 + 1.6 * q.d, 0, TAU); c.fill(); }
    for (const v of VILL) { const u = ((v.u - sx) % SPAN + SPAN * 1.5) % SPAN - SPAN / 2, s = ps(v.d), x = vp + u * s; if (x < -700 || x > W + 700) continue; village(c, t, x, py(v.d), s, v, lights, o); }
  }
  // la collina in primo piano, con l'albero solo
  const hillY = (x) => { const q = Math.max(0, Math.abs(x - HC) - 210); return HY + 0.0009 * q * q; };
  const CAN = [[-38, 10, 58], [0, -30, 66], [38, 8, 58], [-10, 22, 52], [22, 30, 48]];
  function hill(c, t, col, lampK = 0) {
    c.fillStyle = K(mix([13, 12, 30], col[1], 0.05)); c.beginPath(); c.moveTo(-1400, HY + 2400); for (let x = -1400; x <= 2700; x += 30) c.lineTo(x, hillY(x)); c.lineTo(2700, HY + 2400); c.closePath(); c.fill();
    c.strokeStyle = K(mix([200, 208, 250], WARM, 0.5 * lampK), 0.26); c.lineWidth = 3; c.beginPath(); for (let x = -1400; x <= 2700; x += 30) { if (x === -1400) c.moveTo(x, hillY(x)); else c.lineTo(x, hillY(x)); } c.stroke();
    c.lineCap = 'round'; c.strokeStyle = K([13, 12, 30]); c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = HC - 560 + i * 29 + 9 * Math.sin(i * 7.3), y = hillY(x), sw = Math.sin(t * 1.4 + i) * 3; c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x + sw + 3, y - 10 - 5 * Math.sin(i * 3.1)); c.stroke(); }
    const by = hillY(TX), sw = Math.sin(t * 0.9) * 3; c.strokeStyle = K([13, 12, 30]); c.lineWidth = 24; c.beginPath(); c.moveTo(TX + 6, by + 6); c.quadraticCurveTo(TX - 14, by - 150, TX - 2 + sw * 0.3, by - 320); c.stroke();
    c.lineWidth = 11; for (const [ax, ay, ex, ey] of [[-6, -236, -46, -330], [-2, -262, 42, -338]]) { c.beginPath(); c.moveTo(TX + ax, by + ay); c.lineTo(TX + ex + sw, by + ey); c.stroke(); }
    c.fillStyle = K(mix([15, 17, 42], col[1], 0.05)); c.beginPath(); for (const [dx, dy, r] of CAN) { c.moveTo(TX + dx + sw + r, by - 395 + dy); c.arc(TX + dx + sw, by - 395 + dy, r, 0, TAU); } c.fill();
    c.strokeStyle = K(mix([200, 208, 250], WARM, 0.6 * lampK), 0.22 + 0.16 * lampK); c.lineWidth = 2.5; for (const [dx, dy, r] of CAN.slice(0, 3)) { c.beginPath(); c.arc(TX + dx + sw, by - 395 + dy, r - 2, Math.PI * 1.1, Math.PI * 1.75); c.stroke(); }
  }
  // la collina lontana con il lume: un punto caldo sull'orizzonte
  function farHill(c, t, x, y, k, light) {
    c.fillStyle = K([14, 14, 36]); c.beginPath(); c.moveTo(x - 130 * k, y + 4); c.quadraticCurveTo(x, y - 74 * k, x + 130 * k, y + 4); c.closePath(); c.fill();
    c.strokeStyle = K([14, 14, 36]); c.lineWidth = 5 * k; c.beginPath(); c.moveTo(x + 26 * k, y - 30 * k); c.lineTo(x + 26 * k, y - 66 * k); c.stroke(); c.beginPath(); c.arc(x + 26 * k, y - 80 * k, 20 * k, 0, TAU); c.fill();
    if (light > 0) { const fl = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 4.3); glow(c, x - 12 * k, y - 46 * k, 92 * k, WARM, 0.6 * light * fl); c.fillStyle = K([255, 240, 204], light); c.beginPath(); c.arc(x - 12 * k, y - 46 * k, 4.2 * k, 0, TAU); c.fill(); }
  }
  // la mongolfiera. (x, y) = centro del fondo della cesta; k = scala. fire = bruciatore, lit = luce dall'interno, bags = sacchi di zavorra appesi,
  // build = costruzione (cesta, poi gli spicchi dal centro in fuori), who = chi sta nella cesta, ghost = solo contorno
  const BW = 78, BB = 62, RIM = -96, MO = -318, MW = 40, ER = 170, ECY = MO - 1.25 * ER, ETOP = ECY - ER, GORE = [1, 0.8, 0.56, 0.3, 0.1];
  const envPath = (c, f = 1) => { c.beginPath(); c.moveTo(-MW * f, MO); c.bezierCurveTo((-MW - 26) * f, MO - 74, -ER * f, ECY + 118, -ER * f, ECY); c.ellipse(0, ECY, ER * f, ER, 0, Math.PI, TAU); c.bezierCurveTo(ER * f, ECY + 118, (MW + 26) * f, MO - 74, MW * f, MO); c.closePath(); };
  const basketPath = (c) => { c.beginPath(); c.moveTo(-BW, RIM); c.lineTo(BW, RIM); c.lineTo(BB, -8); c.quadraticCurveTo(BB, 0, BB - 10, 0); c.lineTo(-BB + 10, 0); c.quadraticCurveTo(-BB, 0, -BB, -8); c.closePath(); };
  function balloon(c, t, x, y, k, o = {}) {
    const fire = o.fire || 0, lit = clamp(o.lit === undefined ? fire * 0.85 : o.lit), bl = o.build === undefined ? 1 : o.build, eb = ease(prog(bl, 0.18, 0.86)), ba = clamp(bl * 6);
    const tf = () => { c.translate(x, y); c.rotate((o.sway || 0) * D); c.scale(k, k); };
    if (o.ghost) { for (const fn of [() => envPath(c, 1), () => envPath(c, 0.56), () => envPath(c, 0.1), () => basketPath(c), () => { c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * BW, RIM); c.lineTo(d * MW, MO); } }]) { c.save(); tf(); fn(); c.restore(); c.stroke(); } return; }
    c.save(); tf(); c.lineJoin = 'round'; c.lineCap = 'round';
    if (lit > 0) glow(c, 0, ECY + 40, ER * 2.7, mix(ACC, LT, 0.3), 0.36 * lit * eb);
    if (eb > 0) { const wf = Math.max(0.1, ...GORE.filter((f, i) => eb * GORE.length > GORE.length - 1 - i));
      GORE.forEach((f, i) => { const a = clamp(eb * GORE.length - (GORE.length - 1 - i)); if (a <= 0) return; envPath(c, f); c.fillStyle = K(i % 2 ? mix([58, 54, 116], PALE, 0.62 * lit) : mix([30, 28, 68], ACC, 0.66 * lit), a); c.fill(); });
      c.save(); envPath(c, wf); c.clip(); if (lit > 0) glow(c, 0, MO + 30, ER * 2.3, [255, 206, 130], 0.6 * lit);
      const tr = K(mix(GOLD, [255, 250, 230], 0.5 * lit), 0.55 + 0.4 * lit); c.strokeStyle = tr; c.fillStyle = tr; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-ER, ECY + 36); c.quadraticCurveTo(0, ECY + 96, ER, ECY + 36); c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-ER, ECY + 58); c.quadraticCurveTo(0, ECY + 118, ER, ECY + 58); c.stroke();
      for (let i = -4; i <= 4; i++) { const u = i / 4.6; c.beginPath(); c.arc(u * ER * 0.95, ECY + 36 + 60 * (1 - u * u) - 24, 5, 0, TAU); c.fill(); } c.restore();
      envPath(c, wf); c.strokeStyle = K(mix(WARM, PALE, lit), 0.42 + 0.4 * lit); c.lineWidth = 3; c.stroke();
      c.fillStyle = K([16, 15, 36]); c.beginPath(); c.ellipse(0, ETOP + 3, 26 * wf, 7, 0, 0, TAU); c.fill(); }
    c.save(); c.globalAlpha *= ba;
    const ra = ease(prog(bl, 0.1, 0.4)); c.strokeStyle = K(mix([74, 68, 100], LT, 0.2 + 0.4 * lit), 0.95); c.lineWidth = 3; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * BW, RIM); c.lineTo(lerp(d * BW, d * MW, ra), lerp(RIM, MO, ra)); c.moveTo(d * BW * 0.4, RIM); c.lineTo(lerp(d * BW * 0.4, d * MW * 0.45, ra), lerp(RIM, MO, ra)); } c.stroke();
    if (o.cord) { c.strokeStyle = K(LT, 0.8 * o.cord); c.lineWidth = 2.5; c.beginPath(); c.moveTo(16, MO); c.lineTo(o.cx === undefined ? 30 : o.cx, o.cy === undefined ? RIM - 40 : o.cy); c.stroke(); }
    c.beginPath(); for (const d of [-1, 1]) { c.moveTo(d * 34, RIM); c.lineTo(d * 15, MO + 38); } c.stroke(); c.fillStyle = K([34, 30, 56]); c.fillRect(-19, MO + 26, 38, 13); c.strokeStyle = K(LT, 0.4); c.lineWidth = 2; c.strokeRect(-19, MO + 26, 38, 13);
    if (fire > 0) flame(c, t, 0, MO + 26, 0.3 * (0.55 + 0.45 * fire), fire);
    if (o.who) o.who(c);
    basketPath(c); c.fillStyle = K(mix([62, 46, 58], [140, 96, 70], 0.25 + 0.3 * lit)); c.fill(); c.save(); basketPath(c); c.clip(); c.strokeStyle = K(WARM, 0.2 + 0.12 * lit); c.lineWidth = 2;
    for (let j = 0; j < 6; j++) { const yy = RIM + 14 + j * 15; c.beginPath(); for (let i = -6; i <= 6; i++) { const xx = i * 14, y2 = yy + ((i + j) % 2 ? 3 : -3); if (i === -6) c.moveTo(xx, y2); else c.lineTo(xx, y2); } c.stroke(); } c.restore();
    basketPath(c); c.strokeStyle = K(WARM, 0.5 + 0.3 * lit); c.lineWidth = 2.5; c.stroke(); c.strokeStyle = K(mix([96, 72, 74], LT, 0.3 * lit)); c.lineWidth = 10; c.beginPath(); c.moveTo(-BW - 3, RIM); c.lineTo(BW + 3, RIM); c.stroke(); c.strokeStyle = K(LT, 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(-BW - 3, RIM - 4); c.lineTo(BW + 3, RIM - 4); c.stroke();
    const nb = o.bags === undefined ? 3 : o.bags; for (let i = 0; i < nb; i++) sack(c, [0, 44, -44][i], RIM + 44, 1);
    c.restore(); c.restore();
  }
  function sack(c, x, y, a) { c.strokeStyle = K(LT, 0.6 * a); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 38); c.lineTo(x, y - 18); c.stroke(); c.fillStyle = K([74, 62, 86], a); c.beginPath(); c.moveTo(x - 6, y - 19); c.bezierCurveTo(x - 20, y - 8, x - 18, y + 20, x, y + 20); c.bezierCurveTo(x + 18, y + 20, x + 20, y - 8, x + 6, y - 19); c.closePath(); c.fill(); c.strokeStyle = K(WARM, 0.55 * a); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(x - 7, y - 15); c.lineTo(x + 7, y - 15); c.stroke(); }
  // la donna (sciarpa al vento del colore della storia) e l'uomo (con il secondo braccio arm2, lungo len2)
  function lady(c, t, x, y, s, o = {}) {
    const f = o.face || 1, hh = lerp(1, 0.6, o.sit || 0), nx = x - f * 16 * s, ny = y - (286 * hh + 26 * (1 - hh)) * s, w = o.wind === undefined ? 1 : o.wind;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = K(ACC, 0.9); c.lineWidth = 9 * s; c.beginPath(); c.moveTo(nx + f * 26 * s, ny + 6 * s); c.lineTo(nx, ny);
    for (let i = 1; i <= 9; i++) c.lineTo(nx - f * i * 11 * s, ny + (Math.sin(t * 5.2 - i * 0.75) * i * 1.5 * w + i * lerp(7, 1.2, w)) * s); c.stroke();
    fig(c, t, x, y, s, Object.assign({ kind: 'robe', top: 'bun', trim: mix(ACC, PALE, 0.3), warm: 0.4 }, o));
  }
  function man(c, t, x, y, o = {}) {
    const f = o.face || -1, hh = lerp(1, 0.6, o.sit || 0);
    if (o.arm2 !== undefined) { const L = o.len2 || 120, ex = -10 + Math.cos(o.arm2 * D) * L, ey = -246 * hh + Math.sin(o.arm2 * D) * L; c.save(); c.translate(x, y); c.scale(MS * f, MS); c.lineCap = 'round'; c.strokeStyle = K(INK); c.lineWidth = 24; c.beginPath(); c.moveTo(-10, -246 * hh); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = K(WARM, 0.45); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-10, -258 * hh); c.lineTo(ex, ey - 12); c.stroke(); c.restore(); }
    fig(c, t, x, y, MS, Object.assign({ kind: 'tunic', top: 'bare', beard: 1, face: f, trim: LT, warm: 0.5 }, o));
  }
  const hand2 = (x, y, f, a, L = 120, hh = 1) => [x + f * MS * (-10 + Math.cos(a * D) * L), y + MS * (-246 * hh + Math.sin(a * D) * L)];
  // la fune: da (x0, y0) a (x1, y1) passando per due punti di controllo; gl = quanto brilla
  function rope(c, t, p, gl = 0, a = 1) {
    const path = () => { c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); };
    c.save(); c.lineCap = 'round'; if (gl > 0) { c.strokeStyle = K(ACC, 0.3 * gl * a); c.lineWidth = 16; path(); c.stroke(); }
    c.strokeStyle = K([16, 14, 32], a); c.lineWidth = 8; path(); c.stroke(); c.strokeStyle = K(mix(LT, PALE, gl), 0.92 * a); c.lineWidth = 4; c.setLineDash([11, 5]); c.lineDashOffset = -t * 4; path(); c.stroke(); c.restore();
  }
  // il lume posato a terra
  function lamp(c, t, x, y, a = 1) { const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); glow(c, x, y - 26, 210 * fl, WARM, 0.45 * a); c.strokeStyle = K(INK); c.lineWidth = 3; c.beginPath(); c.arc(x, y - 52, 11, Math.PI, TAU); c.stroke(); c.fillStyle = K([255, 206, 130], a); c.beginPath(); c.roundRect(x - 14, y - 50, 28, 44, 7); c.fill(); c.strokeStyle = K(INK); c.lineWidth = 4; c.stroke(); c.fillStyle = K(INK); c.fillRect(x - 17, y - 8, 34, 8); glow(c, x, y - 28, 44, [255, 240, 200], 0.8 * a * fl); }
  // i semi di luce che cadono dalla cesta
  function seeds(c, t, x, y, gy, n, a, spread) { if (a <= 0) return; for (let i = 0; i < n; i++) { const u = (t * 0.3 + i / n) % 1, q = hash(i, 3), px = x - u * spread * (0.3 + 0.7 * q) + Math.sin(t * 2 + i * 1.9) * 7, py = y + u * u * (gy - y), al = a * Math.pow(Math.sin(u * Math.PI), 0.6); glow(c, px, py, 24, ACC, 0.55 * al); c.fillStyle = K(PALE, 0.95 * al); c.beginPath(); c.arc(px, py, 3.4, 0, TAU); c.fill(); } }
  // la mongolfiera con la donna nella cesta
  function flying(c, t, x, y, o = {}) { balloon(c, t, x, y, o.k || 1, Object.assign({ who: (cc) => lady(cc, t, o.lx === undefined ? 2 : o.lx, -10, WS, o.lady || {}) }, o)); }
  // la scena sulla collina. st: dusk/dawn, lights (lumi dei villaggi), lamp (lume acceso), far (mongolfiera lontana), bx/by/fire (mongolfiera vicina),
  // lady/man (pose), rope {u lancio, slack, gl}, seated (seduti accanto al lume, all'alba), cx/z/sy (camera)
  function hillScene(c, t, s, st) {
    const col = backdrop(c, t, st), lampK = st.lamp === undefined ? 1 : st.lamp, m = st.man || {}, seated = st.seated || 0; clouds(c, t, col, { a: 0.6, dx: s * 12 });
    c.save(); cam(c, st.cx || 540, st.z || 1, HY, st.sy || HY);
    plain(c, t, col, { alt: 0.7, sx: 1300, lights: st.lights || 0 });
    if (st.far) flying(c, t, st.far.x, st.far.y, { k: st.far.k, fire: st.far.fire, sway: Math.sin(t * 0.8) * 1.5, bags: 2, lady: { head: 16, arm: 46 } });
    hill(c, t, col, lampK);
    if (seated) {
      const hx = MX - MS * (24 + Math.cos(58 * D) * 112), hy = HY + 2 + MS * (-250 + Math.sin(58 * D) * 112);
      balloon(c, t, st.bx, st.by, 1, { fire: st.fire || 0, lit: st.lit || 0, sway: Math.sin(t * 0.7) * 0.8, bags: 2 });
      rope(c, t, [st.bx + BW, st.by + RIM, st.bx + BW + 24, HY + 34, hx - 70, HY + 44, hx, hy], st.gl || 0);
      lady(c, t, 540, HY + 2, 0.68, { arm: 44 + Math.sin(t * 0.9) * 4, armLen: 104, head: -5 + Math.sin(t * 0.8) * 3, warm: 0.6, wind: 0.3 });
      lamp(c, t, 640, HY + 2, lampK);
      man(c, t, MX, HY + 2, { arm: 58, armLen: 112, head: -4 + Math.sin(t * 0.8 + 1) * 3, warm: 0.7 });
    } else {
      if (st.bx !== undefined) { const ld = st.lady || {}, a = ld.arm === undefined ? 40 : ld.arm;
        flying(c, t, st.bx, st.by, { fire: st.fire || 0, lit: st.lit, sway: st.sway || 0, bags: 2, cord: st.cord || 0, cx: 2 + WS * (24 + Math.cos(a * D) * 116), cy: -10 + WS * (-250 + Math.sin(a * D) * 116), lady: ld });
        if (st.rope) { const r = st.rope, x0 = st.bx + BW, y0 = st.by + RIM, [hx, hy] = hand2(MX, HY + 2, -1, m.arm2, m.len2 || 120), u = r.u, ex = lerp(x0, hx, u), ey = lerp(y0, hy, u) - Math.sin(u * Math.PI) * 130 * (1 - (r.slack || 0)), sag = lerp(-60 * Math.sin(u * Math.PI), 74 + Math.sin(t * 1.5) * 5, r.slack || 0);
          rope(c, t, [x0, y0, lerp(x0, ex, 0.3), lerp(y0, ey, 0.3) + sag, lerp(x0, ex, 0.7), lerp(y0, ey, 0.7) + sag, ex, ey], r.gl || 0); } }
      man(c, t, MX, HY + 2, Object.assign({ hold: 'lantern', light: lampK, arm: 24, warm: 0.3 + 0.4 * lampK }, m));
    }
    c.restore();
  }
  // il volo di giorno sopra i villaggi (p1 e inizio di p5)
  function flight(c, t, s, d, o = {}) {
    const k = ease(prog(s, 0, d)), bx = lerp(o.x0 || 400, o.x1 || 452, k), by = 842 + Math.sin(t * 1.1) * 10;
    const dim = o.dim === undefined ? 1 : o.dim, col = backdrop(c, t, { day: (1 - (o.dusk || 0) * 0.8) * dim, dusk: o.dusk || 0 }); clouds(c, t, col, { a: 1, dx: s * 30 });
    c.save(); cam(c, 540, 1 + 0.04 * k, 900, 900);
    plain(c, t, col, { sx: (o.sx || 300) + s * 64, folk: 1, look: bx, lights: 0.25 + 0.5 * (o.dusk || 0) });
    if (o.hill) farHill(c, t, o.hill, HZ + 4, 0.8, 1);
    seeds(c, t, bx - 40, by - 60, 1215, 6, ease(prog(s, 0.6, 1.8)), 210);
    flying(c, t, bx, by, { fire: 0.3 + 0.3 * Math.max(0, Math.sin(t * 0.9)), sway: Math.sin(t * 0.8) * 1.2, bags: o.bags === undefined ? 3 : o.bags, lady: { arm: -32 + Math.sin(t * 5) * 15, head: 10 } });
    c.restore();
  }
  // la notte in cui guarda giù: i tetti si accendono uno a uno, il lume della collina resta lontano alle sue spalle
  function lookDown(c, t, s, d) {
    const k = ease(prog(s, 0, d)), by = 858 + Math.sin(t * 1.0) * 8, col = backdrop(c, t, {}); clouds(c, t, col, { a: 0.7, dx: s * 20 });
    c.save(); cam(c, 540, 1 + 0.05 * k, 900, 900);
    plain(c, t, col, { alt: 0.2, sx: 2150 + s * 36, lights: 1, roofs: prog(s, 0.7, Math.max(2, d - 0.5)) });
    farHill(c, t, lerp(196, 170, k), HZ + 34, 0.8, 1);
    flying(c, t, 560, by, { fire: 0.14, lit: 0.12, sway: Math.sin(t * 0.8) * 1, bags: 2, lady: { head: lerp(2, 30, ease(prog(s, 0.2, 1.3))), lean: 3, arm: 54, warm: 0.25 } });
    c.restore();
  }
  // la discesa sulla collina e la fune: dn = discesa 0..1, thr = lancio 0..1, got = presa, say = la frase dell'uomo
  function landing(c, t, s, o) {
    const { dn, thr, got, say } = o, pull = o.pull || 0;
    hillScene(c, t, s, { dusk: o.dusk || 0, lights: 1, lamp: 1, bx: lerp(318, LBX, dn), by: lerp(HY - 430, HY - 4, dn) + Math.sin(t * 1.1) * 5 * (1 - dn) - 5 * got * (0.5 + 0.5 * Math.sin(t * 1.3)), fire: 0.42 * (1 - dn) + 0.12, sway: Math.sin(t * 0.9) * (1.5 - dn), cord: pull * (1 - prog(thr, 0, 0.2)),
      lady: { arm: thr > 0 ? lerp(-44, 16, ease(prog(thr, 0, 0.7))) + 10 * got : lerp(36, -44, pull), head: lerp(20, 6, dn), warm: 0.3 },
      man: { arm: lerp(-12, 26, ease(prog(thr, 0.2, 1))), head: lerp(-16, -3, dn), arm2: lerp(62, -20, ease(prog(thr, 0.25, 0.95))), len2: 120 },
      rope: thr > 0 ? { u: eout(thr), slack: got, gl: say * (0.6 + 0.4 * Math.sin(t * 2.4)) } : null, z: lerp(0.9, 1, dn) + 0.03 * got });
  }
  const scenes = {
    p1(c, t, s, d) { flight(c, t, s, d); },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), tS = lerp(l1, d, 0.6), rise = ease(prog(s, l1 + 0.5, Math.max(l1 + 2.4, tS + 0.4))), drop = prog(s, l1 + 0.1, l1 + 1.2), open = ease(prog(s, tS, tS + 0.8));
      const bx = 392 + 26 * rise, by = lerp(928, 806, rise) + Math.sin(t * 1.1) * 8, fire = 0.25 + 0.75 * ease(prog(s, l1 + 0.3, l1 + 0.8)) * (1 - 0.6 * ease(prog(s, tS, d)));
      const col = backdrop(c, t, { day: 1 - 0.15 * rise, dusk: 0.15 * rise }); clouds(c, t, col, { a: 1, dx: s * 26, dy: rise * 270 });
      plain(c, t, col, { alt: rise * 0.9, sx: 1650 + s * 40, lights: 0.25 });
      const ga = 1 - prog(rise, 0.55, 0.95); if (ga > 0) { c.save(); c.globalAlpha *= ga; c.translate(732, 1234 + rise * 430); c.scale(1 - 0.3 * rise, 1 - 0.3 * rise);   // la casa di chi la chiama, con la tavola apparecchiata
        c.fillStyle = K([16, 16, 40]); c.fillRect(-840, 0, 1700, 700); c.fillStyle = K([214, 218, 250], 0.16); c.fillRect(-840, 0, 1700, 3);
        glow(c, 92, -58, 170, LT, 0.5); c.fillStyle = K([18, 19, 48]); c.fillRect(20, -112, 190, 114); c.beginPath(); c.moveTo(4, -112); c.lineTo(115, -190); c.lineTo(226, -112); c.closePath(); c.fillStyle = K([28, 28, 66]); c.fill(); c.strokeStyle = K([214, 218, 250], 0.32); c.lineWidth = 3; c.beginPath(); c.moveTo(4, -112); c.lineTo(115, -190); c.lineTo(226, -112); c.stroke();
        c.fillStyle = K(LT, 0.92); c.beginPath(); c.moveTo(70, 0); c.lineTo(70, -66); c.arc(92, -66, 22, Math.PI, TAU); c.lineTo(114, 0); c.closePath(); c.fill(); c.fillRect(150, -84, 30, 32);
        c.fillStyle = K([14, 13, 32]); c.fillRect(-190, -52, 118, 9); c.fillRect(-180, -44, 7, 44); c.fillRect(-90, -44, 7, 44); c.fillRect(-218, -30, 22, 30); c.fillRect(-64, -30, 22, 30); c.strokeStyle = K(LT, 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(-190, -52); c.lineTo(-72, -52); c.stroke();
        glow(c, -131, -72, 60, LT, 0.7 * (0.85 + 0.15 * Math.sin(t * 8))); c.fillStyle = K([255, 240, 204]); c.beginPath(); c.ellipse(-131, -66, 4, 9, 0, 0, TAU); c.fill(); c.fillStyle = K(PALE, 0.6); c.beginPath(); c.ellipse(-160, -55, 12, 3, 0, 0, TAU); c.ellipse(-102, -55, 12, 3, 0, 0, TAU); c.fill();
        fig(c, t, -20, 2, 0.38, { kind: 'tunic', top: 'cap', face: -1, arm: lerp(-42 + Math.sin(t * 7) * 13, 38, ease(prog(s, l1 + 0.6, l1 + 1.6))), head: lerp(-10, -20, rise), warm: 0.5 }); c.restore(); }
      seeds(c, t, bx - 30, by - 60, 1500, 7, open, 330);
      if (drop > 0 && drop < 1) { c.save(); c.translate(bx, by); sack(c, -44 - drop * 12, RIM + 44 + drop * drop * 520, 1 - prog(drop, 0.8, 1)); c.restore(); }
      flying(c, t, bx, by, { fire, sway: Math.sin(t * 0.8) * 1.2 - 2 * Math.sin(drop * Math.PI), bags: drop > 0 ? 2 : 3, lady: { arm: lerp(lerp(44, 62, prog(s, l1 - 0.2, l1 + 0.3)), -36 + Math.sin(t * 3) * 6, open), head: lerp(lerp(20, 24, rise), -4, open), lean: 2 * (1 - open) } });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.5));
      if (ex < 1) { const u = prog(s, 0, l2 + 0.5), lampK = ease(prog(s, 0.5, 1.7)), up = ease(prog(s, l1 - 1.2, l1)) * (1 - ease(prog(s, l1 + 1.6, l2 + 0.3)));
        hillScene(c, t, s, { dusk: 1 - 0.6 * ease(u), lights: 0.6 * ease(u), lamp: lampK, far: { x: lerp(196, 600, u), y: lerp(612, 520, ease(u)) + Math.sin(t * 1.1) * 5, k: 0.42, fire: 0.3 + 0.3 * Math.max(0, Math.sin(t * 1.3)) },
          man: { arm: lerp(lerp(44, 22, lampK), -14, up), head: lerp(0, -16, ease(prog(s, 1.2, l1))), light: lampK }, z: 1 + 0.03 * u }); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); lookDown(o2, t, s - (l2 - 0.5), d - (l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), ex = ease(prog(s, l3 - 0.4, l3 + 0.8));
      if (ex < 1) landing(c, t, s, { pull: ease(prog(s, 0.1, 0.8)), dn: ease(prog(s, 0.6, Math.max(2.6, l1 - 0.3))), thr: prog(s, l1 + 0.25, l1 + 1.15), got: ease(prog(s, l1 + 1.15, l1 + 2.3)), say: ease(prog(s, l2, l2 + 0.9)) });
      if (ex > 0) { const k = ease(prog(s, l3 - 0.4, d)); o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H);
        hillScene(o2, t, s, { dawn: lerp(0.3, 1, k), lights: 1 - k, lamp: 1 - 0.4 * k, bx: LBX, by: HY - 4 - 3 * (0.5 + 0.5 * Math.sin(t * 1.3)), seated: 1, gl: 0.5 * (1 - k), z: 1.02 + 0.02 * k });
        c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex1 = ease(prog(s, l1 - 0.5, l1 + 0.5)), ex2 = ease(prog(s, l2 - 0.5, l2 + 0.7)), buf = (fn, a) => { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); fn(o2); c.save(); c.globalAlpha = a; c.drawImage(off2, 0, 0); c.restore(); };
      const sB = s - (l1 - 0.5), dB = l2 + 0.7 - (l1 - 0.5), eve = (cc) => landing(cc, t, sB, { dusk: 0.75, pull: ease(prog(sB, 0, 0.5)), dn: ease(prog(sB, 0.1, dB * 0.6)), thr: prog(sB, dB * 0.6, dB * 0.6 + 0.8), got: ease(prog(sB, dB * 0.6 + 0.8, dB)), say: 0 });
      if (ex1 < 1) flight(c, t, s, l1 + 0.5, { dim: lerp(0.25, 1, ease(prog(s, -0.6, 1.3))), x0: 430, x1: 470, sx: 3900, bags: 2, dusk: 0.5 * prog(s, 0, l1 + 0.5), hill: lerp(900, 800, prog(s, 0, l1 + 0.5)) });
      if (ex1 > 0 && ex2 < 1) { if (ex1 < 1) buf(eve, ex1); else eve(c); }
      if (ex2 > 0) buf((cc) => finale(cc, t, t - (sc.p5.start + l2 - 0.5)), ex2);
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la collina da lontano, la sera: la mongolfiera posata accanto all'albero, i due seduti vicino al lume, i lumi dei villaggi nella pianura
  function finale(c, t, s) {
    const z = 0.66 - ease(prog(s, 0, 9)) * 0.04, up = ease(prog(s, 0.4, 3.2)) * 225;
    hillScene(c, t, s, { dusk: 0.3, lights: 1, lamp: 1, bx: LBX, by: HY - 4 - 3 * (0.5 + 0.5 * Math.sin(t * 1.3)), fire: 0.25 + 0.2 * Math.max(0, Math.sin(t * 0.9)), lit: 0.75, seated: 1, gl: 0.6, cx: HC, z, sy: HY - up });
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1000 - u * 900, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K(PALE, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: la mongolfiera sopra il dosso, con la fune lenta fino a una mano aperta; b la costruisce (cesta, spicchi, fune, mano), lit accende il bruciatore e il pallone, ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, m = 0.38 * k, bx = x - 84 * k, by = y - 40 * k - Math.sin(t * 1.3) * 4 * k * clamp(b + ghost), hx = x + 112 * k, hy = y - 40 * k;
    const mound = () => { c.beginPath(); c.moveTo(x - 270 * k, y + 22 * k); c.quadraticCurveTo(x - 40 * k, y - 14 * k, x + 270 * k, y + 22 * k); };
    const line = () => { c.beginPath(); c.moveTo(bx + BW * m, by + RIM * m); c.bezierCurveTo(bx + (BW + 40) * m, y + 30 * k, hx - 70 * k, hy + 66 * k, hx + 8 * k, hy - 8 * k); c.quadraticCurveTo(hx + 30 * k, hy - 20 * k, hx + 40 * k, hy + 2 * k); };
    const q = (px, py) => [hx + px * k, hy + py * k], FING = [[-4, -4, -62, -26], [-6, 6, -70, -8], [-4, 16, -64, 10], [2, 24, -48, 26]];
    const palm = () => { c.beginPath(); c.ellipse(hx + 30 * k, hy + 10 * k, 40 * k, 22 * k, 0.32, 0, TAU); };
    const digits = () => { c.beginPath(); for (const [ax, ay, ex, ey] of FING) { c.moveTo(...q(ax, ay)); c.lineTo(...q(ex, ey)); } c.moveTo(...q(34, -4)); c.lineTo(...q(30, -40)); };
    const fore = () => { c.beginPath(); c.moveTo(...q(56, 22)); c.lineTo(...q(150, 66)); };
    const hand = (edge) => { c.strokeStyle = edge; c.lineWidth = 42 * k; fore(); c.stroke(); c.lineWidth = 19 * k; digits(); c.stroke(); c.lineWidth = 6; palm(); c.stroke(); c.strokeStyle = K(INK); c.fillStyle = K(INK); c.lineWidth = 36 * k; fore(); c.stroke(); c.lineWidth = 13 * k; digits(); c.stroke(); palm(); c.fill(); };
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; c.lineCap = 'round'; balloon(c, t, bx, by, m, { ghost: 1 }); line(); c.stroke(); palm(); c.stroke(); digits(); c.stroke(); c.restore(); }
    if (b <= 0) return;
    const ra = ease(prog(b, 0.55, 0.92)), ha = ease(prog(b, 0.62, 0.98));
    c.save(); c.globalAlpha *= clamp(b * 3); c.lineCap = 'round'; c.lineJoin = 'round';
    glow(c, bx, by - 170 * k, 300 * k, ACC, 0.1 * (1 - lit)); if (lit > 0) glow(c, x, y - 150 * k, 520 * k, ACC, 0.26 * lit);
    mound(); c.fillStyle = K([16, 15, 38]); c.fill(); mound(); c.strokeStyle = K(LT, 0.4); c.lineWidth = 3; c.stroke();
    balloon(c, t, bx, by, m, { build: prog(b, 0, 0.78), fire: lit, lit, bags: 0, sway: Math.sin(t * 0.9) * 1.5 });
    if (ha > 0) { c.save(); c.globalAlpha *= ha; hand(K(WARM, 0.6 + 0.35 * lit)); if (lit > 0) glow(c, hx + 10 * k, hy - 6 * k, 90 * k, PALE, 0.4 * lit * (0.7 + 0.3 * Math.sin(t * 3))); c.restore(); }
    if (ra > 0) { c.save(); c.setLineDash([ra * 420 * k, 999]); c.strokeStyle = K([16, 14, 32]); c.lineWidth = 8 * k; line(); c.stroke(); c.strokeStyle = K(mix(LT, PALE, lit), 0.95); c.lineWidth = 4 * k; line(); c.stroke(); c.restore(); }
    c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
