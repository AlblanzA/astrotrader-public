/* Parabola di Venere in Sagittario — «L'arciera e la primavera».
   Scene proprie: p1 le colline aperte di primavera con la strada e i villaggi lontani: l'arciera tende l'arco, la freccia traccia un arco di luce nel cielo, lei cammina fin dove è caduta e tira di nuovo;
   p2 il villaggio della casa con la finestrella tonda: la gente la saluta, lei alza la mano («torno a primavera») e riparte, un altro villaggio, le stagioni cambiano colore;
   poi la stessa casa: autunno, neve, di nuovo primavera, e l'uomo lega un nastro alla freccia rimasta accanto alla porta;
   p3 il lungo cammino (giorno, tramonto, notte, alba, le stagioni che girano, una freccia dopo l'altra), poi la freccia cade in un villaggio che lei conosce: accanto alla porta la vecchia freccia con i nastri;
   p4 bussa, la porta si apre con la luce dentro, l'uomo sulla soglia; la sera sono seduti davanti a casa e lei racconta: archi di luce e piccole terre nel cielo;
   p5 cammina ancora dietro le sue frecce, poi si volta e tira l'ultima verso casa; sulla strada sono in due; cta la casa con la porta accesa, i nastri al vento e la freccia che torna.
   Motivo: la freccia piantata in terra con i nastri al vento, e una freccia di luce che le torna accanto. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, snow, smoke, archWin, house, chart, fig, o2, off2 } = A;
  let LUM = 0;   // quanta luce c'è nell'ultimo mondo disegnato: la casa schiarisce con il giorno
  const R = rng(1209), GY = 1250, FY = GY + 2, AX = 240, AS = 0.78, MS = 0.8, AIM = -58, AL = 140, SXH = 3000;
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const LT = [255, 226, 170], WARM = [255, 190, 120], PALE = [244, 234, 255], BOW = [255, 220, 156], TRIM = mix(ACC, PALE, 0.35), CORE = [255, 248, 230];
  const hash = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
  const tri = (x, a, b, e) => (x < b ? ease(prog(x, a, b)) : 1 - ease(prog(x, b, e)));
  const SKY = { night: [[7, 9, 30], [18, 24, 70], [44, 50, 108]], day: [[30, 64, 146], [104, 146, 196], [240, 212, 170]], dusk: [[40, 34, 98], [170, 96, 118], [252, 170, 104]], dawn: [[48, 58, 120], [170, 130, 150], [255, 206, 156]] };
  // colori di giorno dei tre piani di colline e del primo piano: primavera, estate, autunno, inverno
  const SEAS = [[[84, 128, 132], [58, 112, 96], [36, 88, 70], [16, 40, 36]], [[136, 134, 112], [132, 116, 70], [108, 90, 44], [46, 38, 22]], [[134, 108, 110], [134, 84, 62], [108, 58, 42], [46, 26, 22]], [[140, 152, 186], [128, 144, 184], [108, 126, 170], [52, 62, 96]]];
  const NIGHT = [[30, 36, 86], [22, 26, 68], [14, 17, 48], [8, 9, 24]], CAN = [[232, 176, 214], [40, 84, 58], [214, 116, 50], [120, 130, 170]];
  const seas = (se) => { const q = ((se % 4) + 4) % 4, i = Math.floor(q), k = ease(q - i); return [0, 1, 2, 3].map((j) => mix(SEAS[i][j], SEAS[(i + 1) % 4][j], k)); };
  const sw = (se, i) => { const q = (((se - i) % 4) + 6) % 4 - 2; return clamp(1 - Math.abs(q)); };   // peso della stagione i (0 primavera … 3 inverno)
  const LAY = [{ b: 972, a: 24, f: 0.0031, g: 0.0079, p: 0.05, ph: 1.0 }, { b: 1048, a: 42, f: 0.0044, g: 0.0097, p: 0.14, ph: 2.3 }, { b: 1140, a: 50, f: 0.0037, g: 0.0113, p: 0.34, ph: 4.1 }];
  const hy = (L, x, sx) => { const u = x + sx * L.p; return L.b - L.a * (Math.sin(u * L.f + L.ph) + 0.45 * Math.sin(u * L.g + L.ph * 1.7)); };
  const CL = Array.from({ length: 5 }, () => ({ x: R() * 1700, y: 300 + R() * 520, w: 150 + R() * 170, h: 7 + R() * 9, v: 5 + R() * 9 }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  const LEAF = Array.from({ length: 26 }, () => ({ x: R() * 1300, y: R() * 1000, v: 50 + R() * 60, p: R() * TAU }));
  // cielo: la notte è la base; day, dusk, dawn = pesi. Sole solo di giorno, luna e stelle solo al buio
  function backdrop(c, t, o = {}) {
    const dy = o.day || 0, du = o.dusk || 0, dw = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(mix(SKY.night[i], SKY.day[i], dy), SKY.dusk[i], du), SKY.dawn[i], dw));
    sky(c, K(col[0]), K(col[1]), K(col[2])); const dark = clamp(1 - dy - du * 0.7 - dw * 0.85), sa = dy * (1 - du) * (1 - dw) * (o.sunA === undefined ? 1 : o.sunA);
    stars(c, t, dark * 0.85, -(o.sx || 0) * 0.02); if (!o.nomoon) moon(c, o.moonX || 236, o.moonY || 318, 46, 0.9 * clamp(dark * 1.5 - 0.35));
    if (sa > 0.02 && !o.nosun) { const x = o.sunX === undefined ? 830 : o.sunX, y = o.sunY === undefined ? 400 : o.sunY; glow(c, x, y, 520, [255, 214, 140], 0.34 * sa); glow(c, x, y, 150, [255, 236, 170], 0.5 * sa); c.fillStyle = C(255, 232, 158, 0.96 * sa); c.beginPath(); c.arc(x, y, 42, 0, TAU); c.fill(); c.strokeStyle = C(255, 226, 150, 0.5 * sa); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.12; c.moveTo(x + Math.cos(a) * 58, y + Math.sin(a) * 58); c.lineTo(x + Math.cos(a) * (76 + 8 * Math.sin(t * 2 + i)), y + Math.sin(a) * (76 + 8 * Math.sin(t * 2 + i))); } c.stroke(); }
    if (du > 0) glow(c, o.duskX || 900, 1040, 760, [255, 170, 100], 0.36 * du); if (dw > 0) glow(c, o.dawnX || 900, 1050, 800, [255, 210, 156], 0.36 * dw);
    const lumc = (col[1][0] + col[1][1] + col[1][2]) / 600;
    for (const q of CL) { const x = ((q.x - t * q.v - (o.sx || 0) * 0.03) % 1900 + 1900) % 1900 - 420; c.fillStyle = K(mix(col[1], [255, 246, 232], 0.35 + 0.3 * lumc), 0.08 + 0.2 * lumc); c.beginPath(); c.ellipse(x, q.y, q.w, q.h, 0, 0, TAU); c.fill(); }
    return col;
  }
  // i villaggi lontani sul crinale: casette con il tetto e la finestra che si accende
  function villages(c, t, L, sx, cc, lights) {
    const k0 = Math.floor((-560 + sx * L.p) / 470), k1 = Math.ceil((1660 + sx * L.p) / 470);
    for (let k = k0; k <= k1; k++) { const x0 = k * 470 + 200 * hash(k, 1) - sx * L.p, n = 3 + Math.floor(hash(k, 2) * 3);
      for (let j = 0; j < n; j++) { const hx = x0 + (j - (n - 1) / 2) * 38 + 8 * Math.sin(k + j * 3.1), w = 28 + 12 * hash(k, j + 3), h = 19 + 10 * hash(k + 7, j), rh = 15 + 6 * hash(k, j + 11), yb = hy(L, hx, sx) + 5;
        const rf = () => { c.beginPath(); c.moveTo(hx - w / 2 - 3, yb - h); c.lineTo(hx, yb - h - rh); c.lineTo(hx + w / 2 + 3, yb - h); };
        c.fillStyle = K(mix(cc, [12, 13, 34], 0.72)); c.fillRect(hx - w / 2, yb - h, w, h + 2); rf(); c.closePath(); c.fill(); rf(); c.strokeStyle = K([226, 228, 250], 0.32); c.lineWidth = 1.6; c.stroke();
        c.fillStyle = K(mix([92, 98, 150], LT, lights), 0.6 + 0.4 * lights); c.fillRect(hx - 4, yb - h * 0.72, 8, 9);
        if (lights > 0.2) glow(c, hx, yb - h * 0.5, 22, LT, 0.5 * lights * (0.8 + 0.2 * Math.sin(t * 2 + k + j))); } }
  }
  // la strada che scende dal crinale e si allarga venendo avanti
  function road(c, L, sx, lum, sp, x0, w0, w1, drop) {
    const k0 = Math.floor((-700 + sx * L.p - x0) / sp), k1 = Math.ceil((1800 + sx * L.p - x0) / sp);
    for (let k = k0; k <= k1; k++) { const xc = k * sp + x0 - sx * L.p, yc = hy(L, xc, sx) + 4, dr = drop || GY + 8 - yc, pts = [];
      for (let i = 0; i <= 12; i++) { const v = i / 12, x = xc + 64 * Math.sin(v * 3.4) * (dr / 150) + v * dr * 0.5; pts.push([x, Math.max(yc + v * dr, hy(L, x, sx) + 3), lerp(w0, w1, v * v)]); }
      c.fillStyle = K([240, 224, 186], 0.2 + 0.2 * lum); c.beginPath(); pts.forEach(([x, y, w], i) => (i ? c.lineTo(x - w / 2, y) : c.moveTo(x - w / 2, y))); for (let i = 12; i >= 0; i--) c.lineTo(pts[i][0] + pts[i][2] / 2, pts[i][1]); c.closePath(); c.fill(); }
  }
  // gli alberi tondi sulle colline vicine: in fiore, verdi, rossi, spogli
  function trees(c, t, L, sx, cc, lum, se) {
    const ws = [0, 1, 2, 3].map((i) => sw(se, i)), tint = [0, 1, 2].map((i) => ws[0] * CAN[0][i] + ws[1] * CAN[1][i] + ws[2] * CAN[2][i] + ws[3] * CAN[3][i]), dk = mix(cc, [8, 9, 24], 0.66);
    const k0 = Math.floor((-560 + sx * L.p) / 236), k1 = Math.ceil((1660 + sx * L.p) / 236); c.lineCap = 'round';
    for (let k = k0; k <= k1; k++) { if (hash(k, 5) < 0.42) continue; const x = k * 236 + 130 * hash(k, 2) - sx * L.p, y = hy(L, x, sx) + 4, r = 19 + 13 * hash(k, 3), sy = Math.sin(t * 0.9 + k) * 2.4;
      c.strokeStyle = K(dk); c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sy * 0.3, y - r * 1.8); c.stroke();
      if (ws[3] > 0.02) { c.globalAlpha = ws[3]; c.lineWidth = 3; c.beginPath(); for (const a of [-0.7, 0, 0.7]) { c.moveTo(x, y - r * 1.5); c.lineTo(x + Math.sin(a) * r * 1.1 + sy, y - r * 1.5 - Math.cos(a) * r * 1.1); } c.stroke(); c.globalAlpha = 1; }
      if (ws[3] < 0.98) { c.fillStyle = K(mix(dk, tint, 0.22 + 0.5 * lum), 1 - ws[3]); c.beginPath(); for (const [ax, ay, ar] of [[0, -2.1, 1], [-0.72, -1.62, 0.72], [0.72, -1.62, 0.72]]) { c.moveTo(x + sy + ax * r + ar * r, y + ay * r); c.arc(x + sy + ax * r, y + ay * r, ar * r, 0, TAU); } c.fill(); } }
  }
  // il mondo: cielo, tre piani di colline che scorrono (sx), villaggi, strada, alberi, primo piano con l'erba. se = stagione (0 primavera, 1 estate, 2 autunno, 3 inverno, 4 di nuovo primavera)
  function world(c, t, o = {}) {
    const col = backdrop(c, t, o), sx = o.sx || 0, se = o.se || 0, dy = o.day || 0, du = o.dusk || 0, dw = o.dawn || 0, lum = clamp(dy * (1 - 0.75 * du) * (1 - 0.6 * dw) + 0.4 * du + 0.5 * dw), S4 = seas(se), wi = sw(se, 3), sp = sw(se, 0); LUM = lum;
    const lights = o.lights === undefined ? clamp(1.15 - lum * 1.3) : o.lights;
    LAY.forEach((L, i) => { const cc = mix(mix(NIGHT[i], S4[i], lum), col[1], [0.42, 0.24, 0.1][i]);
      const crest = () => { for (let x = -560; x <= 1660; x += 20) c.lineTo(x, hy(L, x, sx)); };
      c.fillStyle = K(cc); c.beginPath(); c.moveTo(-560, 2900); crest(); c.lineTo(1660, 2900); c.closePath(); c.fill();
      c.strokeStyle = K(mix([214, 220, 250], [246, 248, 255], wi), 0.14 + 0.3 * wi); c.lineWidth = 2 + 1.5 * wi; c.beginPath(); c.moveTo(-560, hy(L, -560, sx)); crest(); c.stroke();
      if (i === 1) { road(c, L, sx, lum, 730, 250, 3, 13, 84); villages(c, t, L, sx, cc, lights); }
      if (i === 2) { road(c, L, sx, lum, 1150, 420, 9, 58, 0); trees(c, t, L, sx, cc, lum, se); } });
    const gc = mix(NIGHT[3], S4[3], lum); c.fillStyle = K(gc); c.fillRect(-560, GY, 2220, 1700);
    c.fillStyle = K(mix(WARM, [236, 240, 255], wi), 0.16 + 0.5 * wi); c.fillRect(-560, GY, 2220, 3 + 5 * wi);
    const k0 = Math.floor((-560 + sx) / 42), k1 = Math.ceil((1660 + sx) / 42); c.lineCap = 'round';
    for (let k = k0; k <= k1; k++) { const x = k * 42 + 20 * hash(k, 7) - sx, h = 8 + 12 * hash(k, 8), sy = Math.sin(t * 1.5 + k) * 3;
      c.strokeStyle = K(gc); c.lineWidth = 3; c.beginPath(); c.moveTo(x, GY + 2); c.lineTo(x + sy + 2, GY - h); c.moveTo(x + 6, GY + 2); c.lineTo(x + 9 + sy, GY - h * 0.7); c.stroke();
      if (sp > 0.05 && hash(k, 9) > 0.45) { c.fillStyle = K(hash(k, 10) > 0.5 ? PALE : mix(ACC, PALE, 0.3), 0.92 * sp); c.beginPath(); c.arc(x + sy + 2, GY - h - 2, 3.6, 0, TAU); c.fill(); } }
    return col;
  }
  function leaves(c, t, a) { if (a <= 0.02) return; for (const q of LEAF) { const y = ((q.y + q.v * t) % 1000) + 250, x = ((q.x + t * 40 + Math.sin(t * 1.3 + q.p) * 30) % 1300) - 110; c.fillStyle = C(230, 132, 60, 0.85 * a); c.beginPath(); c.ellipse(x, y, 7, 3.4, t * 2 + q.p, 0, TAU); c.fill(); } }
  // la casa di chi aspetta (x = lato sinistro del muro): tetto a punta con la finestrella tonda, finestra, comignolo, porta ad arco che si apre con la luce dentro
  const HW = 400, HH = 330, DO = 110, DW = 150, DH = 284;
  function home(c, t, x, o = {}) {
    const open = o.open || 0, win = o.win === undefined ? 1 : o.win, top = FY - HH, rx = x + HW / 2, rt = top - 160, dx = x + DO, fl = 0.86 + 0.14 * Math.sin(t * 7);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    const wall = mix([17, 18, 46], [92, 86, 128], LUM), rfc = mix([27, 27, 66], [52, 46, 92], LUM);
    c.fillStyle = K(mix(wall, [8, 9, 24], 0.3)); c.fillRect(x + HW - 112, rt + 44, 46, 120); smoke(c, t, x + HW - 89, rt + 44, 0.9 * win, 1.3);
    c.fillStyle = K(wall); c.fillRect(x, top, HW, HH + 2);
    const roof = () => { c.beginPath(); c.moveTo(x - 22, top); c.lineTo(rx, rt); c.lineTo(x + HW + 22, top); };
    roof(); c.closePath(); c.fillStyle = K(rfc); c.fill(); roof(); c.strokeStyle = K([214, 218, 250], 0.36); c.lineWidth = 4; c.stroke();
    glow(c, rx, top - 58, 80, LT, 0.35 * win * fl); c.fillStyle = K(mix([60, 66, 118], [255, 206, 130], win)); c.beginPath(); c.arc(rx, top - 58, 24, 0, TAU); c.fill(); c.strokeStyle = K(INK); c.lineWidth = 6; c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(rx - 24, top - 58); c.lineTo(rx + 24, top - 58); c.moveTo(rx, top - 82); c.lineTo(rx, top - 34); c.stroke();
    const wx = x + 292, wy = FY - 196; glow(c, wx, wy - 50, 130, LT, 0.4 * win * fl); archWin(c, wx, wy, 84, 104); c.fillStyle = K(mix([52, 70, 118], [255, 200, 124], win)); c.fill(); c.strokeStyle = K(INK); c.lineWidth = 7; c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy - 104); c.moveTo(wx - 42, wy - 50); c.lineTo(wx + 42, wy - 50); c.stroke();
    archWin(c, dx, FY, DW, DH); c.fillStyle = K([4, 5, 14]); c.fill();
    if (open > 0) { c.save(); archWin(c, dx, FY, DW, DH); c.clip(); const g = c.createLinearGradient(0, FY - DH, 0, FY); g.addColorStop(0, C(255, 214, 140, 0.95 * open)); g.addColorStop(1, C(240, 150, 80, 0.9 * open)); c.fillStyle = g; c.fillRect(dx - DW / 2, FY - DH, DW, DH); if (o.inside) { c.globalAlpha *= open; o.inside(c); } c.restore(); glow(c, dx, FY - DH * 0.5, 330, WARM, 0.34 * open * fl); }
    c.save(); c.translate(dx - DW / 2, 0); c.scale(1 - open * 0.86, 1); c.translate(-(dx - DW / 2), 0); archWin(c, dx, FY, DW, DH); c.fillStyle = K(mix([24, 24, 58], [70, 52, 70], LUM)); c.fill(); c.strokeStyle = K(GOLD, 0.45); c.lineWidth = 3; c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx - DW / 2 + i * DW / 4, FY); c.lineTo(dx - DW / 2 + i * DW / 4, FY - DH + 46); c.stroke(); } c.fillStyle = K(GOLD, 0.8); c.beginPath(); c.arc(dx + DW / 2 - 22, FY - DH * 0.45, 6, 0, TAU); c.fill(); c.restore();
    archWin(c, dx, FY, DW + 18, DH + 10); c.strokeStyle = K([8, 9, 24]); c.lineWidth = 14; c.stroke();
    if (open > 0) { c.fillStyle = C(255, 200, 130, 0.2 * open); c.beginPath(); c.moveTo(dx - DW / 2, FY); c.lineTo(dx + DW / 2, FY); c.lineTo(dx + DW / 2 + 60, FY + 60); c.lineTo(dx - DW / 2 - 150, FY + 60); c.closePath(); c.fill(); }
    c.restore();
  }
  // la freccia piantata in terra. (x, y) = dove entra nel terreno; grow = quanto è cresciuta, ribs = quanti nastri, lit = freccia di luce, flare = nastri accesi (flareN = accesi uno a uno)
  function stuck(c, t, x, y, s, o = {}) {
    const a = o.a === undefined ? 1 : o.a; if (a <= 0) return; const gr = o.grow === undefined ? 1 : o.grow, lit = o.lit || 0, LL = 190 * s, L = LL * gr, an = (o.lean === undefined ? -11 : o.lean) * D, ux = Math.sin(an), uy = -Math.cos(an), tx = x + ux * L, ty = y + uy * L;
    c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
    if (lit > 0) glow(c, x + ux * L * 0.4, y + uy * L * 0.4, 170 * s, ACC, 0.42 * lit * (0.8 + 0.2 * Math.sin(t * 3)));
    const shaft = () => { c.beginPath(); c.moveTo(x, y + 4 * s); c.lineTo(tx, ty); };
    c.strokeStyle = K(INK); c.lineWidth = 9 * s; shaft(); c.stroke(); c.strokeStyle = K(mix(WARM, CORE, lit), 0.6 + 0.4 * lit); c.lineWidth = (3 + 2 * lit) * s; shaft(); c.stroke();
    const fa = prog(gr, 0.8, 1); if (fa > 0) { c.strokeStyle = K(mix(PALE, CORE, lit), 0.9 * fa); c.lineWidth = 4 * s; c.beginPath(); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { const bx = x + ux * LL * (0.8 + i * 0.07), by = y + uy * LL * (0.8 + i * 0.07); c.moveTo(bx, by); c.lineTo(bx + (-uy * d * 15 + ux * 17) * s, by + (ux * d * 15 + uy * 17) * s); } c.stroke(); }
    const n = o.ribs || 0, bx = x + ux * LL * 0.6, by = y + uy * LL * 0.6;
    for (let j = 0; j < Math.ceil(n); j++) { const al = clamp(n - j), len = (100 + 46 * hash(j, 9)) * s, droop = (j - 3) * 2.3, fj = clamp(o.flareN !== undefined ? o.flareN - j : o.flare || 0), col = mix(mix(ACC, PALE, 0.1 + 0.45 * hash(j, 4)), CORE, 0.55 * fj);
      let ex = bx, ey = by; c.strokeStyle = K(col, 0.95 * al); c.lineWidth = 8 * s; c.beginPath(); c.moveTo(bx, by);
      for (let i = 1; i <= 10; i++) { ex = bx + (i * len) / 10; ey = by + (Math.sin(t * 5.2 - i * 0.75 + j * 1.9) * i * 1.5 + i * droop) * s; c.lineTo(ex, ey); } c.stroke();
      if (fj > 0) glow(c, ex, ey, 46 * s, mix(ACC, PALE, 0.4), 0.6 * fj * al); }
    if (n > 0) { c.fillStyle = K(PALE, 0.95 * clamp(n)); c.beginPath(); c.arc(bx, by, 6 * s, 0, TAU); c.fill(); }
    c.restore();
  }
  // l'arco di luce di una freccia: da p0 a p1 con altezza h; u = volo 0..1, la scia resta accesa (a la spegne)
  function shot(c, p0, p1, h, u, a = 1) {
    if (u <= 0 || a <= 0) return; const ue = clamp(u), P = (v) => [lerp(p0[0], p1[0], v), lerp(p0[1], p1[1], v) - 4 * h * v * (1 - v)], n = 40;
    c.save(); c.lineCap = 'butt';
    for (const [lw, col, al] of [[16, ACC, 0.2], [7, ACC, 0.36], [3.2, CORE, 0.92]]) for (let i = 0; i < n; i++) { const k = (i + 1) / n, q0 = P((ue * i) / n), q1 = P(ue * k); c.strokeStyle = K(col, al * a * (0.2 + 0.8 * k * k)); c.lineWidth = lw * (0.45 + 0.55 * k); c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.stroke(); }
    const [x, y] = P(ue); glow(c, x, y, 84, ACC, 0.7 * a); glow(c, x, y, 26, CORE, 0.95 * a);
    if (u < 1) { const [bx, by] = P(Math.max(0, ue - 0.04)); c.lineCap = 'round'; c.strokeStyle = K(CORE, a); c.lineWidth = 5; c.beginPath(); c.moveTo(bx, by); c.lineTo(x, y); c.stroke(); }
    c.restore();
  }
  const hOf = (p0, p1, k = 0.46) => Math.abs(p1[0] - p0[0]) * k + (p1[1] - p0[1]) / 4;
  const tipOf = (x, y, s, f = 1, aim = AIM) => [x + f * s * (24 + Math.cos(aim * D) * (AL + 164)), y + s * (-250 + Math.sin(aim * D) * (AL + 164))];
  // l'arciera: tunica corta, crocchia, faretra sulla schiena. pull definito = arco in mano (aim = dove punta, nock = freccia di luce incoccata); altrimenti l'arco è a tracolla
  function archer(c, t, x, y, s, o = {}) {
    const f = o.face || 1, hh = lerp(1, 0.6, o.sit || 0), bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0, inHand = o.pull !== undefined, aim = o.aim === undefined ? AIM : o.aim, a = aim * D;
    const loc = (fn) => { c.save(); c.translate(x, y - bob * s); c.scale(s * f, s); c.rotate((o.lean || 0) * D); c.lineCap = 'round'; c.lineJoin = 'round'; fn(); c.restore(); };
    loc(() => {
      c.save(); c.translate(-40, -214 * hh); c.rotate(-0.36); c.fillStyle = K(INK); c.beginPath(); c.roundRect(-15, -104, 30, 118, 8); c.fill(); c.strokeStyle = K(WARM, 0.4); c.lineWidth = 2.5; c.stroke();
      c.lineWidth = 4; for (let i = -1; i <= 1; i++) { c.strokeStyle = K(i ? PALE : TRIM, 0.85); c.beginPath(); c.moveTo(i * 8, -104); c.lineTo(i * 12, -130 - (i ? 0 : 9)); c.stroke(); } c.restore();
      if (!inHand && !o.nobow) { const p = () => { c.beginPath(); c.moveTo(-84, -338 * hh); c.quadraticCurveTo(-156, -190 * hh, -62, -56 * hh); }; c.strokeStyle = K(INK); c.lineWidth = 11; p(); c.stroke(); c.strokeStyle = K(BOW, 0.92); c.lineWidth = 5.5; p(); c.stroke(); c.strokeStyle = K(LT, 0.55); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-84, -338 * hh); c.lineTo(-62, -56 * hh); c.stroke(); } });
    fig(c, t, x, y, s, Object.assign({ kind: 'tunic', top: 'bun', trim: TRIM, warm: 0.4 }, o, inHand ? { arm: aim, armLen: AL } : {}));
    if (inHand) loc(() => {
      const dx = Math.cos(a), dy = Math.sin(a), hx = 24 + dx * AL, hy2 = -250 * hh + dy * AL, bx = hx - dx * 36, by = hy2 - dy * 36, px = -dy * 112, py = dx * 112, nx = hx - dx * (36 + 92 * o.pull), ny = hy2 - dy * (36 + 92 * o.pull);
      if (o.nock) { c.strokeStyle = K(INK); c.lineWidth = 22; c.beginPath(); c.moveTo(-8, -246 * hh); c.lineTo(nx, ny); c.stroke(); c.strokeStyle = K(WARM, 0.4); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-8, -258 * hh); c.lineTo(nx, ny - 12); c.stroke(); }
      const limb = () => { c.beginPath(); c.moveTo(bx + px, by + py); c.quadraticCurveTo(hx + dx * 36, hy2 + dy * 36, bx - px, by - py); };
      c.strokeStyle = K(INK); c.lineWidth = 11; limb(); c.stroke(); c.strokeStyle = K(BOW, 0.95); c.lineWidth = 5.5; limb(); c.stroke();
      c.strokeStyle = K(LT, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(bx + px, by + py); c.lineTo(nx, ny); c.lineTo(bx - px, by - py); c.stroke();
      if (o.nock) { const ex = nx + dx * 200, ey = ny + dy * 200, ln = () => { c.beginPath(); c.moveTo(nx, ny); c.lineTo(ex, ey); }; glow(c, ex, ey, 64, ACC, 0.6); c.strokeStyle = K(ACC, 0.5); c.lineWidth = 12; ln(); c.stroke(); c.strokeStyle = K(CORE); c.lineWidth = 4.5; ln(); c.stroke(); glow(c, ex, ey, 22, CORE, 0.9); } });
  }
  const man = (c, t, x, o = {}) => fig(c, t, x, FY, MS, Object.assign({ kind: 'robe', top: 'bare', beard: 1, face: -1, trim: LT, warm: 0.5 }, o));
  // il villaggio della casa: l'uomo e il bambino che salutano, la freccia rimasta accanto alla porta
  function homeVillage(c, t, s, x) {
    home(c, t, x, { win: 1, open: 1, inside: (cc) => man(cc, t, x + DO, { face: 1, arm: -44 + Math.sin(t * 5.2) * 14, head: -6, warm: 0.8 }) }); stuck(c, t, x + 270, FY, 1, { lit: 0.5 });
    fig(c, t, x + 204, FY, 0.46, { kind: 'tunic', top: 'cap', face: 1, arm: -50 + Math.sin(t * 7 + 1) * 16, head: -10, walk: 1, phase: t * 6, seed: 2 });
  }
  // la stessa casa mentre le stagioni passano: lui guarda la strada, e quando torna la primavera lega un nastro alla freccia
  function waiting(c, t, sB, dB) {
    const k = prog(sB, 0.2, Math.max(1.8, dB - 0.4)), se = lerp(2.2, 4, ease(k)), wi = sw(se, 3), tie = ease(prog(k, 0.78, 0.98));
    world(c, t, { day: 1, se, sx: 0, sunX: 800 }); home(c, t, 140, { win: 1, open: 1 });
    stuck(c, t, 410, FY, 1, { ribs: tie, flare: tie * (0.6 + 0.4 * Math.sin(t * 3)) });
    man(c, t, 338, { face: 1, arm: lerp(54, 8, ease(prog(k, 0.66, 0.86))), head: lerp(-9, 2, ease(prog(k, 0.66, 0.86))) });
    leaves(c, t, sw(se, 2)); if (wi > 0.02) snow(c, t, wi * 0.5, 22, 0.8 * wi);
  }
  // la sera davanti a casa: seduti sulla panca, la porta aperta, e le terre che lei racconta si accendono nel cielo
  const LANDS = [[170, 704], [404, 590], [640, 668]];
  function land(c, x, y, i, a) {
    if (a <= 0) return; glow(c, x, y - 12, 90, ACC, 0.3 * a); c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = K(LT, 0.95 * a); c.lineWidth = 3.4; c.beginPath();
    if (i === 0) { c.moveTo(x - 56, y + 8); c.quadraticCurveTo(x - 26, y - 26, x + 2, y + 2); c.quadraticCurveTo(x + 30, y - 18, x + 56, y + 8); c.moveTo(x - 26, y - 12); c.lineTo(x - 26, y - 34); c.moveTo(x - 15, y - 44); c.arc(x - 26, y - 44, 11, 0, TAU); }
    if (i === 1) { for (const [hx, w, h] of [[-36, 26, 20], [0, 30, 28], [36, 24, 18]]) { c.moveTo(x + hx - w / 2, y + 8); c.lineTo(x + hx - w / 2, y + 8 - h); c.lineTo(x + hx, y - h - 8); c.lineTo(x + hx + w / 2, y + 8 - h); c.lineTo(x + hx + w / 2, y + 8); } c.moveTo(x - 56, y + 8); c.lineTo(x + 56, y + 8); }
    if (i === 2) { c.moveTo(x - 58, y + 8); c.lineTo(x - 22, y - 40); c.lineTo(x + 2, y - 8); c.lineTo(x + 24, y - 30); c.lineTo(x + 58, y + 8); c.moveTo(x - 32, y - 26); c.lineTo(x - 22, y - 18); c.lineTo(x - 12, y - 26); }
    c.stroke(); c.restore();
  }
  function evening(c, t, sB, dB) {
    const gap = Math.max(0.8, (dB - 1.4) / 3), ges = -34 + Math.sin(t * 1.7) * 15;
    world(c, t, { dusk: 0.24, se: 0, sx: SXH, lights: 1 }); home(c, t, 540, { open: 1, win: 1 });
    c.lineCap = 'round'; const bw = () => { c.beginPath(); c.moveTo(748, FY - 6); c.quadraticCurveTo(706, FY - 112, 770, FY - 222); }; c.strokeStyle = K(INK); c.lineWidth = 10; bw(); c.stroke(); c.strokeStyle = K(BOW, 0.9); c.lineWidth = 5; bw(); c.stroke(); c.strokeStyle = K(LT, 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(748, FY - 6); c.lineTo(770, FY - 222); c.stroke();
    stuck(c, t, 810, FY, 1, { ribs: 7, flare: 0.35 + 0.25 * Math.sin(t * 2) }); stuck(c, t, 868, FY, 1, { lit: 1 });
    c.fillStyle = K(INK); c.fillRect(206, FY - 60, 380, 16); c.fillRect(222, FY - 46, 14, 46); c.fillRect(556, FY - 46, 14, 46); c.fillStyle = K(WARM, 0.3); c.fillRect(206, FY - 60, 380, 3);
    const hx = 296 + 0.82 * (24 + Math.cos(ges * D) * 116), hy2 = FY + 0.82 * (-150 + Math.sin(ges * D) * 116);
    LANDS.forEach(([x, y], i) => { const u = prog(sB, 0.5 + i * gap, 0.5 + i * gap + 0.9); shot(c, [hx, hy2], [x, y + 16], 40 + i * 14, u, 0.8); land(c, x, y, i, ease(prog(u, 0.85, 1.25))); });
    archer(c, t, 296, FY, 0.82, { sit: 1, nobow: 1, arm: ges, head: -9, warm: 0.6 });
    man(c, t, 492, { sit: 1, arm: 56, head: -7 + Math.sin(t * 0.8) * 3, warm: 0.75 });
  }
  // in due sulla strada, al mattino
  function duo(c, t, sB) {
    const sx = 5200 + sB * 250, ax = lerp(1240, 850, ease(prog(sB, 0, 4.5)));
    world(c, t, { day: 1, dawn: 0.3, se: 1, sx, sunX: 850, sunY: 470 }); shot(c, [ax - 900, 980], [ax - 14, FY - 90], 330, 1, 0.55); stuck(c, t, ax, FY, 1, { lit: 1 });
    man(c, t, 330, { face: 1, walk: 1, phase: sB * 6.4, arm: 20, hold: 'staff', head: -4 });
    archer(c, t, 560, FY, AS, { pull: 0, aim: 40 + Math.sin(sB * 6.4) * 6, walk: 1, phase: sB * 6.4 + 1.2, head: -4 });
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), rel = 1.5, w0 = 2.5, w1 = Math.max(w0 + 1.8, l1 - 0.8), rel2 = l1 + 0.35, SX = 1150, wk = ease(prog(s, w0, w1)), sx = wk * SX, walking = s > w0 && s < w1 ? 1 : 0;
      world(c, t, { day: 1, se: 0.85 * wk, sx });
      const p0 = tipOf(AX, FY, AS), q1 = [928, hy(LAY[1], 928, 0) + 4], q2 = [936, hy(LAY[1], 936, SX) + 4], off = -sx * LAY[1].p;
      shot(c, [p0[0] + off, p0[1]], [q1[0] + off, q1[1]], hOf(p0, q1), prog(s, rel, rel + 1.15), 1 - ease(prog(s, rel + 1.5, rel + 3.0)));
      const px = AX + 200 + SX - sx; if (px < 1200) stuck(c, t, px, FY, 1, { lit: 1, a: 1 - ease(prog(s, l1 - 0.6, l1 - 0.25)) });
      shot(c, p0, q2, hOf(p0, q2), prog(s, rel2, rel2 + 1.1), 1);
      const again = s > l1 - 0.5 && s < rel2, low = ease(prog(s, rel + 0.45, rel + 1.0)) * (1 - ease(prog(s, l1 - 0.9, l1 - 0.5)));
      archer(c, t, AX, FY, AS, { pull: s < rel ? ease(prog(s, 0.35, rel - 0.1)) : again ? ease(prog(s, l1 - 0.45, rel2 - 0.05)) : 0, nock: s < rel || again, aim: lerp(AIM, 42, low) + walking * Math.sin(s * 7) * 6, walk: walking, phase: s * 7, head: lerp(-14, 0, low) });
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), l2 = lin('p2', 2), tg = lerp(l1, l2, 0.42), t1 = Math.max(tg + 1.2, l2 - 0.5), go = ease(prog(s, tg, t1)), ex = ease(prog(s, l2 - 0.6, l2 + 0.4)), walking = s > tg && s < t1 ? 1 : 0;
      if (ex < 1) { const sx = go * 900, se = 0.1 + go * 1.9, say = ease(prog(s, l1 + 0.1, l1 + 0.7)), vx = 900 - sx;
        world(c, t, { day: 1, se, sx, sunX: 800 }); leaves(c, t, sw(se, 2)); homeVillage(c, t, s, 140 - sx);
        if (vx < 500) { house(c, t, 872 + vx, FY, 1.7, 0.7, K(mix([16, 17, 44], [86, 80, 122], LUM)), { door: true });
          fig(c, t, 812 + vx, FY, 0.74, { kind: 'gown', top: 'scarf', face: -1, arm: -46 + Math.sin(t * 5.6) * 14, head: -6, seed: 4 });
          fig(c, t, 926 + vx, FY, 0.7, { kind: 'tunic', top: 'hat', face: -1, arm: -40 + Math.sin(t * 6.3 + 2) * 15, head: -6, seed: 6 }); }
        archer(c, t, 620, FY, AS, s < tg ? { face: -1, arm: lerp(-38 + Math.sin(t * 6) * 14, -66, say), head: -4 } : { walk: walking, phase: s * 7, arm: go > 0.55 ? -74 + Math.sin(t * 6) * 12 : 52, head: -3 }); }
      if (ex > 0) { const sB = s - (l2 - 0.6), dB = d - (l2 - 0.6); if (ex < 1) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); waiting(o2, t, sB, dB); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); } else waiting(c, t, sB, dB); }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), tm = l1 + 0.1, q = prog(s, 0, tm), rel = l1 + 0.95, a0 = rel + 0.45, a1 = Math.max(a0 + 1.6, l2 - 0.6), arr = ease(prog(s, a0, a1)), ox = (1 - arr) * 1000;
      const M = (x) => { const u = prog(x, tm - 0.5, tm); return 430 * Math.min(x, tm - 0.5) + 215 * (u - u * u / 2); }, sx = SXH - 1000 - M(tm) + M(s) + arr * 1000;
      const late = ease(prog(s, tm, a1)), fin = ease(prog(s, l2, d)), dy = s < tm ? clamp(1 - ease(prog(q, 0.14, 0.28)) + ease(prog(q, 0.76, 0.9))) : 1, du = s < tm ? tri(q, 0.14, 0.3, 0.44) : 0.5 * late + 0.3 * fin, dw = s < tm ? tri(q, 0.6, 0.74, 0.9) : 0;
      const se = 0.85 + q * 7.15, z = 1 + 0.07 * fin, T = 1.5, n = Math.floor(s / T), q2 = s / T - n, inM = (n + 1) * T <= tm - 0.2, shoot = s > l1 + 0.15 && s < rel;
      c.save(); c.translate(640, GY); c.scale(z, z); c.translate(-640, -GY);
      world(c, t, { day: dy, dusk: du, dawn: dw, se, sx, sunX: q < 0.5 ? lerp(830, 250, prog(q, 0, 0.3)) : lerp(1000, 830, prog(q, 0.74, 1)), sunY: s > tm ? 400 + 640 * ease(prog(s, tm + 0.6, a1 + 0.8)) : q < 0.5 ? 400 + 520 * Math.pow(prog(q, 0, 0.3), 2) : lerp(900, 400, eout(prog(q, 0.74, 1))), duskX: s < tm ? 250 : 900 });
      leaves(c, t, s < tm ? sw(se, 2) : 0); const wi = s < tm ? sw(se, 3) : 0; if (wi > 0.02) snow(c, t, wi * 0.8, 40, 0.7 * wi);
      const p0 = tipOf(AX, FY, AS), far = [1210, GY - 150];
      if (inM) shot(c, p0, far, hOf(p0, far), prog(q2, 0.42, 0.95), 1 - prog(q2, 0.84, 1));
      shot(c, p0, far, hOf(p0, far), prog(s, rel, rel + 1.0), 1 - prog(s, rel + 1.1, rel + 1.9));
      if (ox < 700) { home(c, t, 540 + ox, { win: 1 }); stuck(c, t, 810 + ox, FY, 1, { ribs: 7, flareN: prog(s, l2 + 0.4, Math.max(l2 + 2.4, d - 0.9)) * 7.6 }); stuck(c, t, 868 + ox, FY, 1, { lit: 1 }); }
      const walking = s < tm - 0.1 || (s > a0 && s < a1) ? 1 : 0, low = ease(prog(s, rel + 0.3, rel + 0.8)), seen = ease(prog(s, a1 - 0.2, a1 + 0.6));
      archer(c, t, AX, FY, AS, { pull: inM ? (q2 < 0.42 ? ease(q2 / 0.42) : 0) : shoot ? ease(prog(s, l1 + 0.15, rel - 0.05)) : 0, nock: (inM && q2 < 0.42) || shoot, aim: lerp(AIM, 42, low) + (walking && low > 0.5 ? Math.sin(s * 7) * 6 : 0), walk: walking, phase: s * 7, head: lerp(-10, 0, low) - 9 * seen, lean: -2 * seen });
      c.restore();
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), ex = ease(prog(s, l3 - 0.5, l3 + 0.7));
      if (ex < 1) { const k = prog(s, 0, l3), step = ease(prog(s, 0.1, 1.1)), x = lerp(AX, 436, step), kn = 1.35, op0 = Math.max(kn + 0.9, l1 - 0.9), open = ease(prog(s, op0, op0 + 0.8)), say1 = ease(prog(s, l1, l1 + 0.6)), say2 = ease(prog(s, l2, l2 + 0.8)), z = 1.07 + 0.02 * k;
        const knock = s > kn && s < kn + 0.84 ? Math.sin(((s - kn) / 0.28) * TAU) * 9 : 0, up = ease(prog(s, kn - 0.45, kn - 0.05)) * (1 - ease(prog(s, kn + 0.9, kn + 1.4)));
        const him = (cc) => man(cc, t, lerp(650, 642, say2), { arm: lerp(62, 36, say2) + Math.sin(t * 2) * 3, head: lerp(2, -7, say2), warm: 0.8 });
        c.save(); c.translate(640, GY); c.scale(z, z); c.translate(-640, -GY);
        world(c, t, { day: 1 - 0.55 * k, dusk: 0.8, se: 0, sx: SXH, lights: 0.5 + 0.5 * k, nosun: 1 });
        home(c, t, 540, { open, win: 1, inside: say2 > 0 ? null : him });
        stuck(c, t, 810, FY, 1, { ribs: 7, flare: say2 * (0.75 + 0.25 * Math.sin(t * 3)) }); stuck(c, t, 868, FY, 1, { lit: 1 });
        if (say2 > 0) him(c);
        for (let i = 0; i < 3; i++) { const u = prog(s, kn + i * 0.28, kn + i * 0.28 + 0.34); if (u > 0 && u < 1) { c.strokeStyle = K(LT, (1 - u) * 0.9); c.lineWidth = 4; c.beginPath(); c.arc(566, FY - 226, 12 + u * 62, 0, TAU); c.stroke(); } }
        archer(c, t, x, FY, AS, { walk: s > 0.1 && s < 1.1 ? 1 : 0, phase: s * 7, arm: lerp(lerp(58, -8, up) + knock, 58 - 8 * Math.sin(t * 2.2), say1 * (1 - up)), head: lerp(0, 11, say1) - 17 * say2, warm: 0.4 + 0.4 * open });
        c.restore(); }
      if (ex > 0) { const sB = s - (l3 - 0.5), dB = d - (l3 - 0.5); if (ex < 1) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); evening(o2, t, sB, dB); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); } else evening(c, t, sB, dB); }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), l3 = lin('p5', -1), exB = ease(prog(s, l2 - 0.5, l2 + 0.4)), exF = ease(prog(s, l3 - 0.5, l3 + 0.7));
      const buf = (fn, a) => { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); fn(o2); c.save(); c.globalAlpha = a; c.drawImage(off2, 0, 0); c.restore(); };
      if (exB < 1) { const dim = ease(prog(s, 0.15, 1.5)), wE = Math.max(1.7, l1 - 0.9), wk = ease(prog(s, 0.2, wE)), sx = 7000 + wk * 520, x = lerp(AX, 664, wk), walking = s > 0.2 && s < wE ? 1 : 0, dk = ease(prog(s, l1 - 1.0, l1 + 1.2)), rel = l1 + 0.9;
        const turned = s > l1 - 0.25, f = turned ? -1 : 1, ax = 812 + 520 - wk * 520, shoot = s > l1 - 0.1 && s < rel, hxF = 176 + (520 - wk * 520) * LAY[2].p, hyF = hy(LAY[2], hxF, sx) + 4, u = prog(s, rel, rel + 1.25), got = ease(prog(u, 0.95, 1.3));
        world(c, t, { day: dim, dusk: 0.75 * dk * dim, se: 1.2, sx, nomoon: 1, sunA: prog(dim, 0.55, 1), sunX: 250, sunY: 420 + 660 * dk, duskX: 220, lights: 0.2 + 0.8 * dk });
        if (got > 0) glow(c, hxF, hyF - 30, 150, WARM, 0.5 * got * (0.8 + 0.2 * Math.sin(t * 3))); house(c, t, hxF, hyF, 0.56, 0.35 + 0.65 * Math.max(dk, got), K([14, 15, 38]), { door: true });
        shot(c, [ax - 940, 990], [ax - 14, FY - 90], 320, 1, 0.5 * dim * (1 - ease(prog(s, l1 - 0.7, l1 - 0.2)))); stuck(c, t, ax, FY, 1, { lit: 1, a: dim * (1 - ease(prog(s, l1 - 0.7, l1 - 0.3))) });
        const p0 = tipOf(x, FY, AS, -1), q = [hxF + 26, hyF - 6]; shot(c, p0, q, hOf(p0, q, 0.5), u, 1);
        archer(c, t, x, FY, AS, { face: f, pull: shoot ? ease(prog(s, l1 - 0.05, rel - 0.05)) : 0, nock: shoot, aim: turned ? AIM : 42 + walking * Math.sin(s * 7) * 6, walk: walking, phase: s * 7, head: turned ? -12 : -2 }); }
      if (exB > 0 && exF < 1) { const sB = s - (l2 - 0.5); if (exB < 1) buf((cc) => duo(cc, t, sB), exB); else duo(c, t, sB); }
      if (exF > 0) buf((cc) => finale(cc, t, t - (sc.p5.start + l3 - 0.5)), exF);
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', -1) - 0.5)); },
  };
  // finale: la sera di primavera, la casa con la porta accesa e i nastri al vento; in fondo alla strada sono in due, e lei tira l'ultima freccia verso casa
  function finale(c, t, s) {
    const z = 0.74 - ease(prog(s, 0, 9)) * 0.04, up = ease(prog(s, 0.4, 3.2)) * 215, T = 5.2, n = Math.floor((s + 4) / T), q = (s + 4) / T - n, rel = 0.26, u = prog(q, rel, rel + 0.26), axF = 800;
    backdrop(c, t, { day: 0.25, dusk: 0.75, nosun: 1, nomoon: 1 }); c.save(); c.translate(540, GY - up); c.scale(z, z); c.translate(-540, -GY);
    world(c, t, { day: 0.25, dusk: 0.75, se: 0, sx: SXH, lights: 1, duskX: 980, nosun: 1 }); home(c, t, 60, { open: 1, win: 1 });
    stuck(c, t, 330, FY, 1, { ribs: 7, flare: 0.5 + 0.3 * Math.sin(t * 2) }); stuck(c, t, 388, FY, 1, { lit: 1 });
    const p0 = tipOf(axF, FY, AS, -1), p1 = [446, FY - 60]; shot(c, p0, p1, hOf(p0, p1, 0.62), u, 1 - ease(prog(q, 0.74, 0.96))); stuck(c, t, 446, FY, 1, { lit: 1, a: ease(prog(u, 0.96, 1)) * (1 - ease(prog(q, 0.8, 0.98))) });
    archer(c, t, axF, FY, AS, { face: -1, pull: q < rel ? ease(prog(q, 0.04, rel - 0.02)) : 0, nock: q > 0.02 && q < rel, aim: AIM, head: -12 });
    man(c, t, 1010, { arm: 22, hold: 'staff', head: -8, warm: 0.5 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const v = (t * m.v / 900 + m.p) % 1, y = 1000 - v * 900, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(v * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K(PALE, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: la freccia piantata nel dosso, con i nastri al vento; b la fa crescere e lega i nastri uno a uno, lit accende i nastri e fa tornare accanto una freccia di luce, ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, gy = y - 30 * k, ax = x - 70 * k, sA = 1.2 * k, L = 190 * sA, an = -11 * D, tx = ax + Math.sin(an) * L, ty = gy - Math.cos(an) * L, bx = ax + Math.sin(an) * L * 0.6, by = gy - Math.cos(an) * L * 0.6;
    const mound = () => { c.beginPath(); c.moveTo(x - 270 * k, y + 22 * k); c.quadraticCurveTo(x - 30 * k, y - 82 * k, x + 270 * k, y + 22 * k); };
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, gy); c.lineTo(tx, ty); for (let j = 0; j < 3; j++) { c.moveTo(bx, by); c.quadraticCurveTo(bx + 90 * k, by + (j - 1) * 30 * k - 24 * k, bx + 170 * k, by + (j - 1) * 44 * k + Math.sin(t * 2 + j) * 8 * k); } c.stroke(); mound(); c.stroke(); c.restore(); }
    if (b <= 0) return;
    c.save(); c.globalAlpha *= clamp(b * 3);
    glow(c, ax + 60 * k, gy - 130 * k, 300 * k, ACC, 0.1 * (1 - lit)); if (lit > 0) glow(c, x, gy - 110 * k, 480 * k, ACC, 0.24 * lit);
    mound(); c.fillStyle = K([16, 15, 38]); c.fill(); mound(); c.strokeStyle = K(LT, 0.4); c.lineWidth = 3; c.stroke();
    stuck(c, t, ax, gy, sA, { grow: ease(prog(b, 0.04, 0.42)), ribs: prog(b, 0.4, 0.98) * 7, flare: lit * (0.75 + 0.25 * Math.sin(t * 3)) });
    if (lit > 0) { const nx = ax + 96 * k, p0 = [x - 330 * k, y - 170 * k], p1 = [nx - 18 * k, gy - 90 * k], u = prog(lit, 0.05, 0.9); shot(c, p0, p1, 44 * k, u, 1 - 0.5 * prog(lit, 0.9, 1)); stuck(c, t, nx, gy + 2 * k, sA * 0.94, { lit: 1, a: prog(lit, 0.86, 1) }); }
    c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
