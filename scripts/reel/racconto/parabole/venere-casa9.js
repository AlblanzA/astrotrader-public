/* Parabola di Venere in casa 9 — «La donna delle mappe».
   Scene proprie: p1 il valico di giorno, la capanna di pietra, il palo indicatore, il tavolo con la mappa che si apre in aria mentre i viandanti raccontano;
   p2 la notte al lume, la città lontana disegnata ogni volta più splendida; p3 il mattino, la mappa arrotolata, i tornanti che scendono per giorni e notti;
   p4 la città vera: panni stesi, pane sul davanzale, un bambino con il cerchio, e la gente che sogna le montagne; p5 la strada vera tracciata sulla mappa;
   cta il monte, i tornanti accesi e la stella della sera sopra la città. Motivo: il rotolo della mappa con la strada tratteggiata che si accende fino a una stella. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, smoke, house, pine, archWin, chart, fig, o2, off2 } = A;
  const R = rng(909), GY = 1250, LT = [255, 232, 178], PAPER = [232, 212, 168];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const SKY = { night: [[6, 8, 26], [16, 20, 58], [40, 36, 84]], dusk: [[30, 24, 70], [118, 70, 112], [240, 156, 108]], day: [[58, 108, 168], [146, 184, 204], [250, 226, 184]] };
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const path = (c, P) => { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  const plen = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
  const trace = (c, P, k) => { if (k <= 0) return; const L = plen(P); c.setLineDash([L * clamp(k), L + 20]); path(c, P); c.stroke(); c.setLineDash([]); };
  const CLOUD = Array.from({ length: 5 }, (_, i) => ({ x: R() * 1500, y: 300 + i * 90 + R() * 50, w: 150 + R() * 170, v: 6 + R() * 10 }));
  const SPK = Array.from({ length: 16 }, () => ({ v: 0.16 + R() * 0.16, p: R(), q: R() * TAU, w: R() }));
  const TW = Array.from({ length: 14 }, () => ({ x: -250 + R() * 500, y: -170 + R() * 200, p: R() * TAU, f: 1.5 + R() * 2.5 }));
  const UP = Array.from({ length: 22 }, () => ({ x: 80 + R() * 920, v: 30 + R() * 50, p: R() }));
  const CLO = [[0.1, 'sheet', 0], [0.27, 'shirt', 1], [0.44, 'sock', 2], [0.52, 'sock', 0], [0.66, 'sheet', 2], [0.86, 'shirt', 0]];
  // i tornanti: dal valico (in alto a destra) alla pianura e alla città (in basso a sinistra)
  const ZIG = [[950, 548], [640, 640], [930, 740], [560, 832], [890, 930], [480, 1020], [770, 1110], [390, 1178], [262, 1226], [236, 1206], [214, 1190]];
  const ZL = ZIG.map((_, i) => plen(ZIG.slice(0, i + 1)));
  function zig(k) { const L = clamp(k) * ZL[ZL.length - 1]; let i = 1; while (i < ZL.length - 1 && ZL[i] < L) i++; const f = clamp((L - ZL[i - 1]) / (ZL[i] - ZL[i - 1])); return [lerp(ZIG[i - 1][0], ZIG[i][0], f), lerp(ZIG[i - 1][1], ZIG[i][1], f), ZIG[i][0] >= ZIG[i - 1][0] ? 1 : -1]; }
  const zpart = (k) => { const P = []; for (let i = 0; i <= 90; i++) { const u = i / 90 * clamp(k); P.push(zig(u)); } return P; };

  function heaven(c, t, o = {}) {
    const day = clamp(o.day || 0), dusk = clamp(o.dusk || 0), col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.day[i], day));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - day * 1.2 - dusk * 0.6), -(o.dx || 0));
    if (o.moon && day < 0.9) moon(c, o.moon[0], o.moon[1], o.moon[2] || 60, 0.95 * (1 - day) * (1 - dusk * 0.5));
    if (o.sun && day > 0.05) { glow(c, o.sun[0], o.sun[1], 460, [255, 236, 190], 0.5 * day); c.fillStyle = C(255, 252, 232, day); c.beginPath(); c.arc(o.sun[0], o.sun[1], 38, 0, TAU); c.fill(); }
    if (day > 0.05) for (const m of CLOUD) { const x = ((m.x + t * m.v) % 1500) - 250; c.fillStyle = C(255, 250, 240, 0.2 * day); for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x + (i - 1) * m.w * 0.36, m.y + (i === 1 ? -10 : 0), m.w * 0.36, 17 + (i === 1 ? 8 : 0), 0, 0, TAU); c.fill(); } }
  }
  // la città vista da lontano: cupole, una torre, finestre (lit le accende)
  function cityFar(c, t, x, y, s, col, lit = 0) {
    c.fillStyle = K(col); c.fillRect(x - 76 * s, y - 16 * s, 152 * s, 17 * s); c.fillRect(x - 60 * s, y - 30 * s, 34 * s, 16 * s); c.fillRect(x + 14 * s, y - 26 * s, 44 * s, 12 * s);
    c.beginPath(); c.arc(x - 6 * s, y - 16 * s, 24 * s, Math.PI, 0); c.fill(); c.beginPath(); c.arc(x + 38 * s, y - 26 * s, 13 * s, Math.PI, 0); c.fill();
    c.beginPath(); c.moveTo(x - 52 * s, y - 30 * s); c.lineTo(x - 52 * s, y - 62 * s); c.lineTo(x - 46 * s, y - 76 * s); c.lineTo(x - 40 * s, y - 62 * s); c.lineTo(x - 40 * s, y - 30 * s); c.closePath(); c.fill();
    c.fillRect(x - 7.5 * s, y - 50 * s, 3 * s, 12 * s);
    if (lit > 0) for (let i = 0; i < 7; i++) { const wx = x - 64 * s + i * 21 * s, tw = 0.6 + 0.4 * Math.sin(t * 2.3 + i * 1.7); c.fillStyle = C(255, 214, 140, 0.95 * lit * tw); c.fillRect(wx, y - 11 * s - (i % 3) * 5 * s, 5 * s, 6 * s); }
  }
  // ---------- il valico: la pianura lontana fra due pendii, il palo indicatore, la capanna di pietra, il tavolo ----------
  function pass(c, t, o = {}) {
    const day = o.day || 0, dusk = o.dusk || 0, lamp = o.lamp || 0, call = o.call || 0;
    heaven(c, t, { day, dusk, dx: o.dx, moon: o.moon, sun: o.sun });
    const f1 = mix(mix([22, 26, 66], [92, 66, 110], dusk), [128, 164, 192], day); c.fillStyle = K(f1);
    path(c, [[60, 1100], [170, 1024], [250, 1052], [345, 992], [430, 1046], [520, 1004], [615, 1058], [700, 1020], [860, 1100]]); c.closePath(); c.fill();
    const pl = mix(mix([16, 20, 52], [74, 54, 88], dusk), [108, 146, 142], day); c.fillStyle = K(pl); c.fillRect(-260, 1088, W + 520, 170);
    glow(c, 318, 1092, 320, [255, 240, 204], 0.1 + 0.2 * day + 0.12 * dusk);
    // la strada che attraversa la pianura fino alla città
    c.lineCap = 'round'; let px = 0, py = 0; for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(318, 380, u * u) + Math.sin(u * 8.5) * lerp(3, 30, u), y = lerp(1096, 1252, u); if (i) { c.strokeStyle = C(255, 236, 196, 0.3 + 0.3 * day); c.lineWidth = lerp(1.5, 11, u); c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); } px = x; py = y; }
    cityFar(c, t, 318, 1092, 0.62, mix(mix([34, 36, 84], [60, 40, 80], dusk), [70, 96, 122], day), 1 - day);
    const gl = 0.5 + 0.5 * Math.sin(t * 2.1); glow(c, 314, 1068, 60 + 50 * call + 10 * gl, ACC, (0.25 + 0.45 * call) * (0.7 + 0.3 * gl)); glow(c, 314, 1068, 20, [255, 250, 230], 0.5 + 0.3 * call);
    // i due pendii
    const sl = mix(mix([13, 14, 38], [34, 24, 48], dusk), [40, 54, 76], day); c.fillStyle = K(sl);
    path(c, [[-260, 1250], [-260, 520], [-70, 640], [20, 800], [96, 1000], [160, 1250]]); c.closePath(); c.fill();
    path(c, [[1400, 1250], [1400, 430], [1180, 540], [1030, 700], [920, 880], [800, 1040], [730, 1250]]); c.closePath(); c.fill();
    c.strokeStyle = C(255, 214, 160, 0.16 + 0.14 * day); c.lineWidth = 3; c.lineJoin = 'round'; path(c, [[-70, 640], [20, 800], [96, 1000], [160, 1250]]); c.stroke(); path(c, [[1180, 540], [1030, 700], [920, 880], [800, 1040], [730, 1250]]); c.stroke();
    const gc = mix(mix([8, 8, 18], [20, 15, 22], dusk), [24, 26, 32], day); c.fillStyle = K(gc); c.fillRect(-260, GY, W + 520, 900); c.fillStyle = C(255, 206, 140, 0.16 + 0.1 * day); c.fillRect(-260, GY, W + 520, 3);
    // il palo indicatore
    c.fillStyle = K(INK); c.fillRect(144, 1000, 12, 250); c.strokeStyle = C(255, 204, 150, 0.4); c.lineWidth = 2;
    for (const [y, f] of [[1016, -1], [1066, 1]]) { c.fillStyle = K(INK); c.beginPath(); c.moveTo(150 - f * 14, y); c.lineTo(150 + f * 58, y); c.lineTo(150 + f * 80, y + 17); c.lineTo(150 + f * 58, y + 34); c.lineTo(150 - f * 14, y + 34); c.closePath(); c.fill(); c.stroke(); }
    // la capanna di pietra
    const hc = mix([19, 18, 40], [48, 46, 64], day), fl = 0.84 + 0.16 * Math.sin(t * 7.3) * Math.sin(t * 4.1);
    smoke(c, t, 1002, 1000, 0.5 + 0.5 * lamp, 0.9);
    c.fillStyle = K(hc); path(c, [[846, 1250], [846, 1056], [824, 1056], [836, 1030], [1080, 1004], [1080, 1250]]); c.closePath(); c.fill(); c.fillRect(988, 990, 30, 40);
    c.strokeStyle = C(255, 204, 150, 0.34 + 0.12 * day); c.lineWidth = 3; path(c, [[846, 1250], [846, 1056], [824, 1056], [836, 1030], [1080, 1004]]); c.stroke();
    c.strokeStyle = C(255, 204, 150, 0.1 + 0.06 * day); c.lineWidth = 2; for (const [x, y, w] of [[858, 1090, 60], [930, 1124, 70], [870, 1160, 50], [960, 1196, 66], [880, 1224, 44], [950, 1068, 52]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
    archWin(c, 900, 1250, 62, 128); c.fillStyle = C(3, 4, 12); c.fill();
    c.fillStyle = lamp > 0 ? C(255, 200, 116, 0.95 * lamp * fl) : C(44, 60, 106, 0.7); c.fillRect(968, 1094, 42, 48); c.strokeStyle = K(INK); c.lineWidth = 4; c.strokeRect(968, 1094, 42, 48); if (lamp > 0) glow(c, 989, 1118, 130, [255, 190, 110], 0.4 * lamp * fl);
    // il tavolo con il foglio (e il lume, di notte)
    if (lamp > 0) glow(c, 792, 1080, 330, [255, 196, 120], 0.34 * lamp * fl);
    c.fillStyle = K(INK); c.fillRect(642, 1104, 178, 11); c.fillRect(658, 1115, 9, 135); c.fillRect(796, 1115, 9, 135); c.strokeStyle = C(255, 204, 150, 0.45); c.lineWidth = 2; c.strokeRect(642, 1104, 178, 11);
    if (!o.noPaper) { c.fillStyle = K(PAPER, 0.92); c.fillRect(662, 1098, 104, 6); }
    c.fillStyle = K(INK); c.fillRect(782, 1092, 22, 12); if (lamp > 0) { c.fillStyle = C(255, 226, 160, 0.95 * lamp); c.beginPath(); c.ellipse(793, 1082 - 3 * fl, 6, 12 + 4 * fl, 0, 0, TAU); c.fill(); glow(c, 793, 1080, 46, [255, 244, 210], 0.8 * lamp * fl); }
  }
  // ---------- la mappa aperta in aria (il foglio che lei sta disegnando): open la srotola, body ne disegna il contenuto ----------
  function sheet(c, cx, cy, w, h, open, a, body) {
    if (open <= 0.02 || a <= 0) return; const hw = Math.max(10, w / 2 * open);
    c.save(); c.globalAlpha *= clamp(a); glow(c, cx, cy, w * 0.75, LT, 0.1 * open);
    c.fillStyle = C(30, 23, 40, 0.93); c.fillRect(cx - hw, cy - h / 2, hw * 2, h); c.strokeStyle = K(GOLD, 0.75); c.lineWidth = 2.5; c.strokeRect(cx - hw, cy - h / 2, hw * 2, h);
    c.save(); c.beginPath(); c.rect(cx - hw, cy - h / 2, hw * 2, h); c.clip(); c.translate(cx, cy); c.lineCap = 'round'; c.lineJoin = 'round'; body(); c.restore();
    for (const k of [-1, 1]) { const x = cx + k * hw; c.fillStyle = C(24, 19, 36); c.beginPath(); c.roundRect(x - 11, cy - h / 2 - 18, 22, h + 36, 9); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 2.5; c.stroke(); c.fillStyle = K(GOLD, 0.9); c.beginPath(); c.arc(x, cy - h / 2 - 20, 7, 0, TAU); c.arc(x, cy + h / 2 + 20, 7, 0, TAU); c.fill(); }
    c.restore();
  }
  const COAST = [[-262, -150], [-228, -112], [-246, -66], [-206, -30], [-232, 14], [-196, 52], [-224, 96], [-188, 150]];
  const RIVER = [[118, 84], [62, 100], [12, 72], [-58, 104], [-126, 84], [-204, 112]];
  const PEAKS = [[150, 34, 30], [204, 14, 36], [256, 40, 28], [178, -50, 24], [236, -40, 22], [118, -20, 20]];
  const ROAD = [[204, 80], [154, 116], [92, 66], [30, 112], [-40, 62], [-98, 92], [-140, 44]];
  // la mappa delle terre: lands = quanto è disegnata, cityA = il segno della città, ideal = quanto è ancora sognata, road = la strada vera
  function lands(c, t, o = {}) {
    const k = clamp(o.lands === undefined ? 1 : o.lands), ca = o.cityA || 0, id = o.ideal || 0, rd = clamp(o.road || 0);
    c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3; trace(c, COAST, k * 2.2);
    c.strokeStyle = K(GOLD, 0.4); c.lineWidth = 2; for (let i = 0; i < 4; i++) { const a = clamp(k * 3 - 0.6 - i * 0.2), y = -110 + i * 62, x = -282 + (i % 2) * 14 + Math.sin(t * 1.4 + i) * 3; if (a > 0) { c.globalAlpha *= a; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 8, x + 16, y); c.quadraticCurveTo(x + 24, y + 8, x + 32, y); c.stroke(); c.globalAlpha /= a; } }
    c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3; PEAKS.forEach(([x, y, r], i) => trace(c, [[x - r, y + r * 0.8], [x, y - r * 0.8], [x + r, y + r * 0.8]], k * 5 - 1 - i * 0.45));
    c.strokeStyle = K(ACC, 0.8); c.lineWidth = 2.5; trace(c, RIVER, k * 2.4 - 1.1);
    const ia = clamp(k * 3 - 1.8); if (ia > 0) { c.strokeStyle = K(GOLD, 0.8 * ia); c.lineWidth = 2.5; c.beginPath(); c.ellipse(-92, -112, 38, 20, -0.2, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(-20, -136, 14, 9, 0.3, 0, TAU); c.stroke(); }
    const ra = clamp(k * 3 - 2); if (ra > 0) { const x = 60, y = -118, an = Math.sin(t * 0.9) * 0.35; c.strokeStyle = K(GOLD, 0.7 * ra); c.lineWidth = 2; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; c.beginPath(); c.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); c.lineTo(x + Math.cos(a) * 38, y + Math.sin(a) * 38); c.stroke(); } c.fillStyle = K(LT, 0.95 * ra); c.beginPath(); c.moveTo(x + Math.sin(an) * 26, y - Math.cos(an) * 26); c.lineTo(x + Math.cos(an) * 6, y + Math.sin(an) * 6); c.lineTo(x - Math.sin(an) * 12, y + Math.cos(an) * 12); c.lineTo(x - Math.cos(an) * 6, y - Math.sin(an) * 6); c.closePath(); c.fill(); }
    // la capanna del valico, segnata sulla mappa
    const ha = clamp(k * 5 - 3.6); if (ha > 0) { c.strokeStyle = K(LT, 0.95 * ha); c.lineWidth = 2.5; path(c, [[196, 92], [196, 78], [206, 68], [216, 78], [216, 92], [196, 92]]); c.stroke(); }
    if (ca > 0) {
      const x = -150, y = 40; if (id > 0) for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 9 + Math.sin(t * 0.6) * 0.05; c.strokeStyle = K(LT, 0.4 * id * ca); c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * 44, y - 20 + Math.sin(a) * 44); c.lineTo(x + Math.cos(a) * (70 + 26 * Math.sin(t * 2 + i)), y - 20 + Math.sin(a) * (70 + 26 * Math.sin(t * 2 + i))); c.stroke(); }
      c.strokeStyle = K(LT, 0.95 * ca); c.lineWidth = 2.5; c.fillStyle = K(ACC, 0.22 * ca); const hk = lerp(1, 3.2, id);
      for (const [dx, w, h, ty] of [[-30, 14, 12, 1], [-12, 20, 12, 2], [12, 12, 14, 1], [28, 16, 9, 0]]) { const hh = h * (ty ? hk : 1); c.beginPath(); c.rect(x + dx - w / 2, y - hh, w, hh); c.fill(); c.stroke(); c.beginPath(); if (ty === 2) c.arc(x + dx, y - hh, w / 2, Math.PI, 0); else { c.moveTo(x + dx - w / 2, y - hh); c.lineTo(x + dx, y - hh - 9 - 8 * id * ty); c.lineTo(x + dx + w / 2, y - hh); } c.stroke(); }
      c.beginPath(); c.moveTo(x - 46, y); c.lineTo(x + 44, y); c.stroke();
    }
    if (rd > 0) {
      const L = plen(ROAD); c.strokeStyle = K(GOLD, 0.5); c.lineWidth = 3; c.setLineDash([11, 11]); c.beginPath(); let acc = 0; c.moveTo(ROAD[0][0], ROAD[0][1]); let tip = ROAD[0];
      for (let i = 1; i < ROAD.length; i++) { const sl = Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]), f = clamp((rd * L - acc) / sl); if (f <= 0) break; tip = [lerp(ROAD[i - 1][0], ROAD[i][0], f), lerp(ROAD[i - 1][1], ROAD[i][1], f)]; c.lineTo(tip[0], tip[1]); acc += sl; }
      c.stroke(); c.strokeStyle = K(LT, 0.95); c.lineWidth = 4.5; c.lineDashOffset = -t * 18; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
      glow(c, tip[0], tip[1], 46, LT, 0.7); c.fillStyle = C(255, 252, 236, 0.95); c.beginPath(); c.arc(tip[0], tip[1], 5, 0, TAU); c.fill();
      const sa = clamp(rd * 6 - 5); if (sa > 0) star(c, t, -150, -34, 22 * sa, sa);
    }
  }
  function star(c, t, x, y, r, a) { if (a <= 0 || r <= 0.5) return; const p = 0.85 + 0.15 * Math.sin(t * 3.1); glow(c, x, y, r * 5, LT, 0.6 * a * p); glow(c, x, y, r * 2.2, [255, 255, 244], 0.8 * a); c.fillStyle = C(255, 252, 236, a); c.beginPath(); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 - Math.PI / 2, rr = i % 2 ? r * 0.3 : r * p; c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.closePath(); c.fill(); }
  // la città disegnata: k0 la traccia, k la rende sempre più splendida (torri che crescono, raggi, bandiere, stelle)
  const BLD = [[-208, 58, 50, 78, 0], [-130, 74, 66, 150, 2], [-40, 50, 60, 236, 1], [48, 96, 76, 178, 2], [150, 48, 54, 206, 1], [222, 58, 44, 92, 0]];
  function dreamCity(c, t, k0, k) {
    const by = 140, e = ease(k);
    if (k > 0) { for (let i = 0; i < 13; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 13 + Math.sin(t * 0.5) * 0.04, r0 = 120, r1 = 150 + (190 + 30 * Math.sin(t * 1.7 + i * 2)) * e; c.strokeStyle = K(LT, 0.34 * e); c.lineWidth = 2.5; c.beginPath(); c.moveTo(Math.cos(a) * r0, by - 70 + Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, by - 70 + Math.sin(a) * r1); c.stroke(); } glow(c, 0, by - 110, 300, ACC, 0.3 * e); }
    const col = mix(GOLD, [255, 240, 196], e); c.strokeStyle = K(col, 0.95); c.lineWidth = 3;
    c.beginPath(); c.moveTo(-270 * clamp(k0 * 3), by); c.lineTo(270 * clamp(k0 * 3), by); c.stroke();
    // torri in più, che compaiono con il sogno
    [[-86, 22, 262, 0.25], [104, 22, 244, 0.5], [0, 18, 286, 0.72]].forEach(([x, w, h, th]) => { const a = ease(prog(k, th, th + 0.25)); if (a <= 0) return; const hh = h * a; c.fillStyle = K(ACC, 0.14 * a); c.beginPath(); c.moveTo(x - w / 2, by); c.lineTo(x - w / 2, by - hh); c.lineTo(x, by - hh - 30 * a); c.lineTo(x + w / 2, by - hh); c.lineTo(x + w / 2, by); c.fill(); c.stroke(); const fw = Math.sin(t * 3 + x) * 4; c.fillStyle = K(ACC, 0.9 * a); c.beginPath(); c.moveTo(x, by - hh - 30 * a); c.lineTo(x, by - hh - 56 * a); c.lineTo(x + 24 * a, by - hh - 48 * a + fw); c.lineTo(x, by - hh - 40 * a); c.fill(); c.beginPath(); c.moveTo(x, by - hh - 30 * a); c.lineTo(x, by - hh - 56 * a); c.stroke(); });
    BLD.forEach(([x, w, h0, h1, ty], i) => { const a = ease(clamp(k0 * 5 - i * 0.6)); if (a <= 0) return; const h = lerp(h0, h1, e) * a; c.fillStyle = K(ACC, 0.12 + 0.2 * e); c.beginPath(); c.rect(x - w / 2, by - h, w, h); c.fill(); c.stroke();
      c.beginPath(); if (ty === 2) { c.arc(x, by - h, w / 2, Math.PI, 0); c.moveTo(x, by - h - w / 2); c.lineTo(x, by - h - w / 2 - 14 - 20 * e); } else if (ty === 1) { c.moveTo(x - w / 2, by - h); c.lineTo(x, by - h - 34 - 26 * e); c.lineTo(x + w / 2, by - h); } else { c.moveTo(x - w / 2 - 6, by - h); c.lineTo(x, by - h - 26); c.lineTo(x + w / 2 + 6, by - h); } c.stroke();
      c.fillStyle = K(LT, 0.5 + 0.45 * e); const n = Math.max(1, Math.floor(h / 46)); for (let j = 0; j < n; j++) { c.beginPath(); c.arc(x, by - 24 - j * 44, 4, 0, TAU); c.fill(); } });
    if (k > 0) for (const m of TW) { const a = e * (0.5 + 0.5 * Math.sin(t * m.f + m.p)); star(c, t, m.x, m.y, 9 * a, 0.9 * a); }
  }
  // le scintille che salgono dal foglio sul tavolo alla mappa aperta
  function rise(c, t, x0, y0, x1, y1, a) { if (a <= 0) return; for (const m of SPK) { const u = (t * m.v + m.p) % 1, x = lerp(x0, x1 + (m.w - 0.5) * 240, u) + Math.sin(t * 1.6 + m.q) * 12, y = lerp(y0, y1, u), al = a * Math.sin(u * Math.PI); glow(c, x, y, 22, LT, 0.5 * al); c.fillStyle = C(255, 250, 232, 0.9 * al); c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fill(); } }
  // la donna delle mappe (veste lunga, fazzoletto in testa); roll = il rotolo della mappa portato sulla schiena
  const hand = (x, f, arm, L = 128, s = 0.95, y = GY) => [x + f * s * (24 + Math.cos(arm * D) * L), y + s * (-250 + Math.sin(arm * D) * L)];
  function tube(c, x, y, s, f) { c.lineCap = 'round'; c.strokeStyle = K(INK); c.lineWidth = 24 * s; c.beginPath(); c.moveTo(x - f * 92 * s, y - 318 * s); c.lineTo(x - f * 22 * s, y - 148 * s); c.stroke(); c.strokeStyle = K(PAPER, 0.95); c.lineWidth = 15 * s; c.stroke(); c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 17 * s; for (const u of [0.04, 0.96]) { c.beginPath(); c.moveTo(x - f * lerp(92, 22, u) * s, y - lerp(318, 148, u) * s); c.lineTo(x - f * lerp(92, 22, u + 0.02) * s, y - lerp(318, 148, u + 0.02) * s); c.stroke(); } }
  function woman(c, t, o = {}) {
    const x = o.x, f = o.face || 1, s = o.s || 0.95, y = o.y || GY;
    fig(c, t, x, y, s, { kind: 'robe', top: 'scarf', face: f, arm: o.arm === undefined ? 60 : o.arm, armLen: o.armLen || 128, head: o.head || 0, trim: ACC, warm: o.warm || 0, walk: o.walk || 0, phase: o.phase || 0, lean: o.lean || 0, hold: o.hold, seed: 1 });
    if (o.roll) tube(c, x, y, s, f);
    if (o.quill) { const [hx, hy] = hand(x, f, o.arm, o.armLen || 128, s, y); c.lineCap = 'round'; c.strokeStyle = C(252, 244, 222, 0.95); c.lineWidth = 3; c.beginPath(); c.moveTo(hx + f * 12, hy + 40); c.lineTo(hx - f * 12, hy - 44); c.stroke(); c.fillStyle = C(252, 244, 222, 0.9); c.beginPath(); c.ellipse(hx - f * 9, hy - 34, 8, 26, -f * 0.27, 0, TAU); c.fill(); glow(c, hx + f * 12, hy + 40, 26, LT, 0.6); }
  }
  // ---------- il monte dei tornanti: il valico in alto, la strada che scende, la pianura e la città con la sua stella ----------
  function mountain(c, t, o = {}) {
    const day = clamp(o.day || 0), dusk = clamp(o.dusk || 0), lit = o.lit || 0;
    heaven(c, t, { day, dusk, dx: o.dx, moon: o.moon, sun: o.sun });
    const fr = mix(mix([18, 22, 58], [84, 58, 104], dusk), [124, 160, 190], day); c.fillStyle = K(fr); path(c, [[-260, 1190], [-120, 1100], [-20, 1136], [60, 1090], [150, 1140], [300, 1080], [420, 1120], [560, 1190]]); c.closePath(); c.fill();
    const pl = mix(mix([14, 18, 48], [66, 48, 82], dusk), [104, 142, 138], day); c.fillStyle = K(pl); c.fillRect(-260, 1180, W + 520, 80);
    glow(c, 190, 1180, 300, [255, 236, 200], 0.1 + 0.16 * day + 0.2 * dusk);
    cityFar(c, t, 190, 1182, 0.9, mix(mix([30, 32, 78], [40, 28, 62], dusk), [64, 90, 116], day), clamp(1 - day * 1.4));
    const mc = mix(mix([13, 14, 38], [30, 22, 46], dusk), [42, 56, 78], day); c.fillStyle = K(mc);
    const SIL = [[190, 1260], [218, 1232], [272, 1150], [356, 1000], [420, 860], [482, 700], [560, 600], [680, 524], [820, 502], [912, 548], [996, 548], [1070, 440], [1200, 330], [1500, 300], [1500, 1260]];
    path(c, SIL); c.closePath(); c.fill(); c.strokeStyle = C(255, 214, 160, 0.2 + 0.14 * day); c.lineWidth = 3; c.lineJoin = 'round'; path(c, SIL.slice(1, 13)); c.stroke();
    c.strokeStyle = C(255, 214, 160, 0.07 + 0.05 * day); c.lineWidth = 2; for (const P of [[[1070, 440], [1040, 640], [1080, 860], [1040, 1100]], [[820, 502], [780, 600]], [[560, 600], [590, 720]], [[356, 1000], [400, 1090]]]) { path(c, P); c.stroke(); }
    const pc = K(mix(mix([8, 9, 24], [18, 13, 28], dusk), [24, 36, 48], day)); for (const [x, y, h] of [[730, 700, 70], [800, 850, 84], [670, 950, 76], [950, 1020, 90], [580, 1120, 84], [990, 840, 70], [860, 1190, 96], [990, 1210, 80], [500, 1216, 70]]) pine(c, x, y, h, pc);
    // la strada: chiara di giorno; lit la accende a tratti, dal valico in giù
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = C(255, 236, 200, 0.2 + 0.32 * day); c.lineWidth = 7; path(c, ZIG); c.stroke();
    if (lit > 0) { const P = zpart(lit); c.strokeStyle = K(ACC, 0.5); c.lineWidth = 12; c.setLineDash([16, 18]); c.lineDashOffset = -t * 22; path(c, P); c.stroke(); c.strokeStyle = K(LT, 0.98); c.lineWidth = 5; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
      for (let i = 0; i < 6; i++) { const u = (t * 0.045 + i / 6) % 1, [x, y] = zig(i % 2 ? 1 - u : u); if ((i % 2 ? 1 - u : u) > lit) continue; glow(c, x, y - 6, 40, [255, 226, 160], 0.7); c.fillStyle = C(255, 250, 232, 0.95); c.beginPath(); c.arc(x, y - 6, 4.2, 0, TAU); c.fill(); } }
    // la capanna e il palo, piccoli, sul valico
    house(c, t, 968, 550, 0.46, clamp(o.win || 0), K(mix([20, 19, 44], [50, 50, 70], day)), { w: 96, h: 66, roof: 34 });
    c.fillStyle = K(INK); c.fillRect(916, 508, 4, 42); c.fillRect(906, 512, 24, 8);
    const gc = mix(mix([8, 8, 18], [16, 12, 20], dusk), [22, 26, 30], day); c.fillStyle = K(gc); c.fillRect(-260, 1252, W + 520, 900); c.fillStyle = C(255, 206, 140, 0.14); c.fillRect(-260, 1252, W + 520, 3);
    if (o.star > 0) star(c, t, 186, 1066, 26 * o.star, o.star);
  }
  // ---------- la città vera: case con le cupole, una casa con la finestra e il pane, il filo dei panni, le montagne lontane ----------
  function shirt(c, x, y, kind, ci, sw) {
    const col = [[244, 234, 212], ACC, [170, 200, 232]][ci]; c.save(); c.translate(x, y); c.rotate(sw); c.fillStyle = K(col, 0.9); c.strokeStyle = C(255, 250, 236, 0.6); c.lineWidth = 2; c.beginPath();
    if (kind === 'sheet') { c.moveTo(-34, 0); c.lineTo(34, 0); c.lineTo(32 + sw * 60, 96); c.quadraticCurveTo(0 + sw * 60, 104, -32 + sw * 60, 96); }
    else if (kind === 'shirt') { c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(52, 30); c.lineTo(34, 38); c.lineTo(26, 24); c.lineTo(26 + sw * 40, 82); c.lineTo(-26 + sw * 40, 82); c.lineTo(-26, 24); c.lineTo(-34, 38); c.lineTo(-52, 30); }
    else { c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(9 + sw * 20, 40); c.lineTo(24 + sw * 20, 50); c.lineTo(20 + sw * 20, 60); c.lineTo(-9 + sw * 20, 56); }
    c.closePath(); c.fill(); c.stroke(); c.fillStyle = K(INK); c.fillRect(-3, -6, 6, 13); c.restore();
  }
  function town(c, t, o = {}) {
    const dr = o.dream || 0;
    heaven(c, t, { day: 1, sun: [190, 280] });
    // le montagne da cui lei è venuta, lontane sull'orizzonte
    const MT = [[540, 1140], [640, 1000], [700, 1040], [780, 900], [840, 968], [872, 948], [930, 840], [1010, 960], [1090, 880], [1300, 1140]];
    c.fillStyle = C(112, 146, 186); path(c, MT); c.closePath(); c.fill(); c.fillStyle = C(236, 242, 252, 0.6); path(c, [[758, 936], [780, 900], [800, 924], [786, 930], [776, 920]]); c.closePath(); c.fill(); path(c, [[908, 880], [930, 840], [956, 880], [940, 872], [926, 886]]); c.closePath(); c.fill();
    if (dr > 0) { glow(c, 880, 930, 420, ACC, 0.3 * dr * (0.85 + 0.15 * Math.sin(t * 2))); c.strokeStyle = K(LT, 0.95 * dr); c.lineWidth = 4; c.lineJoin = 'round'; path(c, MT); c.stroke(); for (const m of SPK) { const u = (t * m.v * 0.8 + m.p) % 1, x = lerp(150 + m.w * 380, 700 + m.w * 300, u), y = lerp(880, 900, u) - Math.sin(u * Math.PI) * (150 + m.w * 120), al = dr * Math.sin(u * Math.PI); glow(c, x, y, 24, LT, 0.55 * al); c.fillStyle = C(255, 252, 236, 0.95 * al); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); } }
    c.fillStyle = C(110, 146, 140); c.fillRect(-260, 1136, W + 520, 120);
    // le case della città, in secondo piano
    c.fillStyle = C(62, 70, 102); for (const [x, w, h] of [[250, 110, 250], [352, 130, 330], [476, 90, 210], [560, 76, 150]]) c.fillRect(x, GY - h, w, h);
    c.beginPath(); c.arc(417, GY - 330, 58, Math.PI, 0); c.fill(); c.fillRect(414, GY - 412, 6, 28); c.beginPath(); c.arc(521, GY - 210, 36, Math.PI, 0); c.fill();
    c.beginPath(); c.moveTo(270, GY - 250); c.lineTo(270, GY - 372); c.lineTo(291, GY - 410); c.lineTo(312, GY - 372); c.lineTo(312, GY - 250); c.fill();
    c.fillStyle = C(24, 28, 52, 0.75); for (const [x, y] of [[286, 900], [286, 1020], [380, 1010], [430, 1010], [380, 1090], [430, 1090], [504, 1100], [584, 1140], [330, 1110]]) c.fillRect(x, y, 14, 24);
    smoke(c, t, 600, GY - 160, 0.9, 0.8);
    // la casa in primo piano: porta, finestra, il pane sul davanzale
    c.fillStyle = C(34, 34, 56); path(c, [[-260, GY], [-260, 830], [236, 830], [236, GY]]); c.closePath(); c.fill(); c.fillStyle = C(46, 42, 62); path(c, [[-260, 830], [-260, 800], [262, 800], [250, 830]]); c.closePath(); c.fill();
    c.strokeStyle = C(255, 214, 160, 0.4); c.lineWidth = 3; path(c, [[236, GY], [236, 830], [250, 830], [262, 800], [-260, 800]]); c.stroke();
    c.fillStyle = C(255, 206, 130, 0.5); c.fillRect(104, 980, 84, 92); c.strokeStyle = K(INK); c.lineWidth = 5; c.strokeRect(104, 980, 84, 92); c.beginPath(); c.moveTo(146, 980); c.lineTo(146, 1072); c.stroke(); c.fillStyle = K(INK); c.fillRect(92, 1072, 108, 10);
    for (const [x, r] of [[126, 17], [164, 15]]) { c.fillStyle = C(226, 168, 96); c.beginPath(); c.ellipse(x, 1064, r, r * 0.62, 0, 0, TAU); c.fill(); c.strokeStyle = C(120, 76, 40, 0.9); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 6, 1060); c.lineTo(x + 6, 1064); c.stroke(); }
    for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; c.strokeStyle = C(255, 250, 240, 0.4 * (1 - u)); c.lineWidth = 2.5; c.beginPath(); c.moveTo(146 + Math.sin(u * 6 + i) * 6, 1046 - u * 60); c.quadraticCurveTo(152 + Math.sin(u * 6 + i) * 8, 1036 - u * 60, 146 + Math.sin(u * 6 + i + 1) * 6, 1026 - u * 60); c.stroke(); }
    c.fillStyle = C(26, 28, 34); c.fillRect(-260, GY, W + 520, 900); c.fillStyle = C(255, 206, 140, 0.26); c.fillRect(-260, GY, W + 520, 3);
    // il filo dei panni, dal muro al palo
    const x0 = 236, y0 = 880, x1 = 656, y1 = 884, sag = 34; c.fillStyle = K(INK); c.fillRect(650, 868, 12, GY - 868); c.fillRect(628, 874, 56, 9);
    c.strokeStyle = C(250, 240, 220, 0.85); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke();
    CLO.forEach(([u, kind, ci], i) => { if (u > (o.hung === undefined ? 1 : o.hung)) return; const x = lerp(x0, x1, u), y = lerp(y0, y1, u) + sag * 4 * u * (1 - u) * 0.5 * 2, sw = Math.sin(t * 1.7 + i * 1.3) * 0.07 + Math.sin(t * 0.6 + i) * 0.04; shirt(c, x, y, kind, ci, sw); });
    // il ceppo di pietra dove lei poserà la mappa
    c.fillStyle = C(40, 40, 58); c.fillRect(690, 1160, 120, 90); c.strokeStyle = C(255, 214, 160, 0.4); c.lineWidth = 3; c.strokeRect(690, 1160, 120, 90);
  }
  // il bambino che corre dietro al cerchio (stop lo ferma a guardare la straniera)
  function child(c, t, stop = 0) {
    const run = 1 - stop, x = lerp(500 + Math.sin(t * 0.85) * 80, 548, stop), f = stop > 0.5 ? 1 : (Math.cos(t * 0.85) >= 0 ? 1 : -1), hx = x + f * 62, r = 30;
    c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 4; c.beginPath(); c.arc(hx, GY - r, r, 0, TAU); c.stroke(); const a = (hx / r) * run + stop * 0.4; c.lineWidth = 2; c.beginPath(); c.moveTo(hx + Math.cos(a) * r, GY - r + Math.sin(a) * r); c.lineTo(hx - Math.cos(a) * r, GY - r - Math.sin(a) * r); c.stroke();
    fig(c, t, x, GY, 0.5, { kind: 'tunic', top: 'bare', face: f, walk: run, phase: t * 9, arm: lerp(40, -30, stop), armLen: 100, head: -stop * 14, seed: 6 });
  }
  const lady = (c, t, o = {}) => fig(c, t, 398, GY, 0.9, { kind: 'gown', top: 'bun', face: 1, arm: o.arm, armLen: 124, head: o.head || 0, trim: [244, 234, 212], warm: o.warm || 0, seed: 2 });
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), z = 1.0 + ease(prog(s, 0, d)) * 0.05; c.translate(540, 1050); c.scale(z, z); c.translate(-540, -1050);
      const open = ease(prog(s, 0.3, 1.7)), come = eout(prog(s, l1 - 0.7, l1 + 2.2)), pasx = -150 + (s - 0.8) * 190, tell = ease(prog(s, l1 + 1.6, l1 + 2.6));
      pass(c, t, { day: 1, sun: [900, 270], dx: s * 4 });
      sheet(c, 500, 606, 600, 330, open, 1, () => lands(c, t, { lands: prog(s, 1.0, Math.max(l1 + 3, d - 0.6)) }));
      rise(c, t, 712, 1096, 500, 786, open * 0.9);
      // i viandanti che salgono dalla pianura: uno racconta, l'altro lo raggiunge
      if (pasx > -160 && pasx < 1240) fig(c, t, pasx, GY, 0.7, { kind: 'robe', top: 'hood', face: 1, walk: 1, phase: s * 6, arm: 74, hold: 'staff', seed: 5 });
      if (come > 0) fig(c, t, lerp(-120, 428, come), GY, 0.88, { kind: 'tunic', top: 'hat', beard: 1, face: 1, walk: come < 1 ? 1 : 0, phase: s * 6, arm: lerp(70, -128 + Math.sin(s * 2.6) * 10, tell), armLen: 120, head: tell * 6, seed: 4 });
      if (tell > 0) for (let i = 0; i < 5; i++) { const u = (t * 0.4 + i / 5) % 1, x = lerp(470, 480, u), y = lerp(930, 790, u) - Math.sin(u * Math.PI) * 50, al = tell * Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.6 * al); c.fillStyle = C(255, 250, 232, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
      woman(c, t, { x: 566, arm: 22 + Math.sin(s * 3.1) * 7, quill: 1, head: tell > 0 ? -8 * tell : 6 + Math.sin(s * 1.1) * 3, face: 1 });
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), z = 1.04 + ease(prog(s, 0, d)) * 0.07; c.translate(600, 1000); c.scale(z, z); c.translate(-600, -1000);
      const k0 = prog(s, 0.3, Math.max(1.6, l1 - 0.3)), k = prog(s, l1 - 0.2, d - 0.5), call = ease(prog(s, 0.4, 2.4));
      pass(c, t, { lamp: 1, moon: [lerp(870, 930, prog(s, 0, d)), 330 - prog(s, 0, d) * 30, 50], dx: s * 5, call });
      sheet(c, 520, 592, 640, 380, 1, 1, () => dreamCity(c, t, k0, k));
      rise(c, t, 712, 1096, 520, 800, 1);
      woman(c, t, { x: 556, arm: 20 + Math.sin(s * 3.4) * 8, quill: 1, head: -6 - 6 * ease(k) + Math.sin(s * 0.9) * 3, warm: 0.75 });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.5));
      if (ex < 1) {
        const day = 0.3 + 0.7 * ease(prog(s, 0, 3.2)), look = ease(prog(s, 0.3, 1.6)), shut = ease(prog(s, l1 - 0.3, l1 + 0.8)), take = ease(prog(s, l1 + 0.7, l1 + 1.2)), go = prog(s, l1 + 1.3, l2 + 0.5);
        pass(c, t, { day, dusk: 1 - day, sun: [900, 270], dx: s * 4, call: look * (1 - go), noPaper: 1 });
        sheet(c, lerp(520, 640, shut), lerp(592, lerp(700, 1040, take), shut), 640, lerp(380, 150, shut), 1 - shut * 0.97, 1 - take, () => dreamCity(c, t, 1, 1));
        const x = lerp(556, 250, ease(go)), turned = take >= 1;
        woman(c, t, { x, face: turned ? -1 : 1, arm: turned ? 70 : lerp(lerp(60, -6, look * (1 - shut)), 24, shut), head: turned ? -4 : -8 * look, roll: turned, walk: go > 0 && go < 1 ? 1 : 0, phase: s * 6.5, warm: 0.3 * (1 - day) });
      }
      if (ex > 0) {
        o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); o2.save(); o2.translate(540, 60); o2.scale(1.12, 1.12); o2.translate(-540, -60); o2.translate(540, 1250); o2.scale(0.96, 0.96); o2.translate(-540, -1250);
        const u = prog(s, l2 - 0.5, d + 0.4), day = 0.5 + 0.5 * Math.cos(clamp((u - 0.12) / 0.8) * TAU), k = lerp(0.03, 0.97, u), [x, y, f] = zig(k);
        mountain(o2, t, { day, dusk: 1 - Math.abs(2 * day - 1), moon: [300, 330 + 1000 * Math.pow(day, 1.4), 46], dx: s * 8, win: 1 - day });
        glow(o2, x, y - 50, 90, LT, 0.25 + 0.3 * (1 - day)); woman(o2, t, { x, y, s: 0.3, face: f, arm: 70, roll: 1, walk: 1, phase: s * 8 });
        o2.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore();
      }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), come = eout(prog(s, 0.2, 2.8)), ask = ease(prog(s, l1 - 0.3, l1 + 0.7)), dr = ease(prog(s, l2 - 0.1, l2 + 1.5));
      const z = 1.0 + ease(prog(s, 0, d)) * 0.04; c.translate(900, 1050); c.scale(z, z); c.translate(-900, -1050);
      town(c, t, { dream: dr });
      child(c, t, ease(prog(s, l1 - 0.6, l1 + 0.2)));
      lady(c, t, { arm: lerp(-78 + Math.sin(s * 2.2) * 6, lerp(-6, -34, dr), ask), head: lerp(-12, lerp(0, -10, dr), ask), warm: 0.3 * dr });
      woman(c, t, { x: lerp(1150, 880, come), face: -1, arm: lerp(70, 52, ask), roll: 1, walk: come < 1 ? 1 : 0, phase: s * 6.5, head: dr > 0 ? 0 : -6 * come });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const veil = 0.78 * (1 - ease(prog(s, -0.2, 1.1)));
        const open = ease(prog(s, 0.5, Math.max(1.8, l1 - 0.2))), rd = prog(s, l1 - 0.1, Math.max(l1 + 2.2, l2 - 0.9));
        town(c, t, { dream: 0.35 });
        child(c, t, 1);
        lady(c, t, { arm: 46, head: -8, warm: 0.3 });
        if (open > 0.05) { c.fillStyle = K(PAPER, 0.92); c.fillRect(702, 1154, 96 * open, 6); }
        sheet(c, 520, 600, 600, 330, open, 1, () => lands(c, t, { lands: 1, cityA: 1, ideal: 1 - ease(prog(rd, 0.1, 0.8)), road: rd }));
        rise(c, t, 750, 1150, 520, 780, open * 0.9);
        woman(c, t, { x: 880, face: -1, arm: lerp(60, 26 + Math.sin(s * 3.2) * 7 * (rd > 0 && rd < 1 ? 1 : 0.3), open), quill: open > 0.6, roll: open < 0.05, head: 6 * open, warm: 0.4 * ease(rd) });
        if (veil > 0) { c.fillStyle = C(4, 5, 14, veil); c.fillRect(-400, -200, W + 800, 2600); }   // la scena entra dal buio: la richiesta della lezione non resta mai su fondo chiaro
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); o2.save(); o2.translate(540, 60); o2.scale(1.12, 1.12); o2.translate(-540, -60); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); o2.restore(); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la sera, il monte con i tornanti accesi dal valico fino alla città, la stella sopra le cupole, i lumi dei viandanti che vanno e vengono
  function finale(c, t, s) {
    const z = 0.97 - ease(prog(s, 0, 9)) * 0.04, up = ease(prog(s, 0.3, 3.0)) * 236;
    c.save(); c.translate(540, 1000 - up); c.scale(z, z); c.translate(-540, -1000);
    mountain(c, t, { dusk: 1, lit: ease(prog(s, 0.4, 4.6)), win: 1, star: ease(prog(s, 2.6, 4.8)), dx: s * 3 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 940, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI) * 0.8; glow(c, x, y, 24, LT, 0.4 * al); c.fillStyle = C(255, 252, 236, 0.85 * al); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  }
  // motivo: il rotolo della mappa; b lo srotola e traccia la strada tratteggiata, lit la accende fino alla stella sull'orizzonte; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    s *= 1.1;
    const yb = y - 34 * s, hw0 = 286 * s, top = yb - 384 * s, hh = 384 * s, q = ([px, py]) => [x + px * s, yb + py * s];
    const RD = [[-176, -64], [-56, -104], [-136, -152], [24, -184], [-22, -218], [150, -246]].map(q), [sx, sy] = q([176, -318]);
    const part = (k) => { const L = plen(RD); c.beginPath(); let acc = 0; c.moveTo(RD[0][0], RD[0][1]); for (let i = 1; i < RD.length; i++) { const sl = Math.hypot(RD[i][0] - RD[i - 1][0], RD[i][1] - RD[i - 1][1]), f = clamp((k * L - acc) / sl); if (f <= 0) break; c.lineTo(lerp(RD[i - 1][0], RD[i][0], f), lerp(RD[i - 1][1], RD[i][1], f)); acc += sl; } };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; c.strokeRect(x - hw0, top, hw0 * 2, hh); for (const k of [-1, 1]) c.strokeRect(x + k * hw0 - 13 * s, top - 22 * s, 26 * s, hh + 44 * s); c.setLineDash([]); }
    if (b <= 0) return;
    const op = ease(clamp(b * 2.4)), hw = Math.max(10 * s, hw0 * op), rk = clamp(b * 1.7 - 0.6);
    if (lit > 0) glow(c, x, top + hh * 0.4, 660 * s, LT, 0.3 * lit);
    c.save(); c.globalAlpha *= clamp(b * 4); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = C(Math.round(lerp(22, 48, lit)), Math.round(lerp(17, 34, lit)), Math.round(lerp(36, 52, lit))); c.fillRect(x - hw, top, hw * 2, hh); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3; c.strokeRect(x - hw, top, hw * 2, hh);
    c.save(); c.beginPath(); c.rect(x - hw, top, hw * 2, hh); c.clip();
    // le montagne da cui si parte, l'orizzonte, la città con le cupole
    c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3.5; for (const [px, py, r] of [[-224, -56, 44], [-160, -40, 32], [-108, -46, 26]]) { path(c, [q([px - r, py + r * 0.8]), q([px, py - r * 0.8]), q([px + r, py + r * 0.8])]); c.stroke(); }
    c.strokeStyle = K(GOLD, 0.5); c.lineWidth = 2; path(c, [q([-262, -246]), q([262, -246])]); c.stroke();
    const [ux, uy] = q([176, -246]); c.fillStyle = K(GOLD, 0.9); c.fillRect(ux - 62 * s, uy - 14 * s, 124 * s, 14 * s); c.beginPath(); c.arc(ux - 6 * s, uy - 14 * s, 26 * s, Math.PI, 0); c.fill(); c.beginPath(); c.arc(ux + 38 * s, uy - 14 * s, 15 * s, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(ux - 54 * s, uy - 10 * s); c.lineTo(ux - 54 * s, uy - 46 * s); c.lineTo(ux - 46 * s, uy - 62 * s); c.lineTo(ux - 38 * s, uy - 46 * s); c.lineTo(ux - 38 * s, uy - 10 * s); c.fill();
    if (rk > 0) { c.strokeStyle = K(GOLD, 0.8); c.lineWidth = 5 * s + 1; c.setLineDash([16 * s + 3, 14 * s + 3]); part(rk); c.stroke(); c.setLineDash([]); }
    if (lit > 0) { c.setLineDash([16 * s + 3, 14 * s + 3]); c.lineDashOffset = -t * 16; part(clamp(lit * 1.5)); c.strokeStyle = K(ACC, 0.6 * lit); c.lineWidth = 15 * s; c.stroke(); c.strokeStyle = C(255, 248, 226, 0.98 * lit); c.lineWidth = 7 * s + 1; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; }
    c.restore();
    for (const k of [-1, 1]) { const rx = x + k * hw; c.fillStyle = C(30, 23, 42); c.beginPath(); c.roundRect(rx - 13 * s, top - 22 * s, 26 * s, hh + 44 * s, 9 * s); c.fill(); c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 3; c.stroke(); c.fillStyle = K(GOLD, 0.95); c.beginPath(); c.arc(rx, top - 26 * s, 9 * s, 0, TAU); c.arc(rx, yb + 26 * s, 9 * s, 0, TAU); c.fill(); }
    c.restore();
    if (lit > 0) { const sa = ease(clamp(lit * 1.6 - 0.5)); star(c, t, sx, sy, 40 * s * sa, sa);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.25, r0 = 52 * s, r1 = (82 + 24 * Math.sin(t * 2.2 + i)) * s; c.strokeStyle = K(LT, 0.5 * sa); c.lineWidth = 2; c.beginPath(); c.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); c.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); c.stroke(); }
      for (let i = 0; i < 12; i++) { const u = (t * 0.15 + i / 12) % 1, a = i * 2.4 + t * 0.8, px = x + Math.cos(a) * (60 + u * 250) * s, py = yb - 60 * s - u * 400 * s, al = lit * Math.sin(u * Math.PI); glow(c, px, py, 30 * s, LT, 0.5 * al); c.fillStyle = C(255, 252, 236, 0.9 * al); c.beginPath(); c.arc(px, py, 4.5 * s, 0, TAU); c.fill(); } }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
