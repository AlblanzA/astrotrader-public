/* Parabola della Luna in casa 2 — «La donna del sale».
   Scene proprie: p1 le saline di notte, lei rastrella e il mucchio cresce; p2 la veglia accanto ai mucchi sempre più alti, la luna attraversa il cielo e lei non dorme;
   p3 la pioggia: corre da un mucchio all'altro e il sale si scioglie e torna al mare; p4 l'alba: i vicini arrivano con la pentola, lei mangia e si addormenta al tavolo;
   p5 e cta la luna cala e torna, i mucchi ricrescono, lei dorme sull'amaca e la luna sta dentro la scodella. Motivo: la scodella con la luna dentro. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, chart, fig } = A;
  const R = rng(2202), GY = 1250, HZ = 905, PALE = [226, 236, 255], WARM = [255, 206, 140];
  const K = (c, a = 1) => C(c[0], c[1], c[2], a), mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[6, 9, 30], [18, 28, 72], [54, 72, 124]], rain: [[10, 13, 28], [26, 34, 58], [52, 62, 88]], dawn: [[52, 74, 132], [170, 142, 164], [255, 206, 158]] };
  const HX = [565, 715, 865], DROPS = Array.from({ length: 150 }, () => ({ x: R() * 1300, y: R(), v: 0.9 + R() * 0.7, l: 26 + R() * 30 }));
  const SP = Array.from({ length: 26 }, () => ({ u: R() * 2 - 1, v: R(), p: R() * TAU })), VIL = Array.from({ length: 9 }, (_, i) => ({ x: 70 + i * 34 + R() * 12, h: 18 + R() * 24, w: 26 + R() * 12 }));
  // luna con fase: ph da 0 (nuova) a 1 (piena)
  function lune(c, x, y, r, ph, a = 1) {
    if (a <= 0) return; glow(c, x, y, r * 4.4, PALE, 0.26 * a * (0.25 + 0.75 * ph)); c.fillStyle = C(150, 168, 214, 0.16 * a); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const k = 1 - 2 * ph; c.fillStyle = C(246, 240, 222, a); c.beginPath(); c.arc(x, y, r, -Math.PI / 2, Math.PI / 2); c.ellipse(x, y, Math.max(0.5, Math.abs(k) * r), r, 0, Math.PI / 2, -Math.PI / 2, k > 0); c.closePath(); c.fill();
    if (ph > 0.7) { c.fillStyle = C(206, 204, 206, 0.34 * a * (ph - 0.7) / 0.3); for (const [u, v, q] of [[-0.3, -0.2, 0.2], [0.25, 0.1, 0.26], [-0.1, 0.42, 0.15]]) { c.beginPath(); c.arc(x + u * r, y + v * r, q * r, 0, TAU); c.fill(); } }
  }
  // le saline: cielo, mare, villaggio lontano, vasche in prospettiva che riflettono il cielo e la luna
  function pans(c, t, o = {}) {
    const ra = o.rain || 0, da = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.rain[i], ra), SKY.dawn[i], da)), mx = o.mx === undefined ? 300 : o.mx, my = o.my || 380, ma = (o.ma === undefined ? 1 : o.ma) * (1 - ra) * (1 - da), ph = o.ph === undefined ? 1 : o.ph;
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - ra - da), o.dx || 0); lune(c, mx, my, 70, ph, ma);
    if (da > 0) { glow(c, 760, HZ, 620, [255, 214, 150], 0.5 * da); c.fillStyle = C(255, 236, 196, 0.95 * da); c.beginPath(); c.arc(760, lerp(HZ + 60, HZ - 34, da), 48, Math.PI, 0); c.fill(); }
    if (ra > 0) for (let i = 0; i < 6; i++) { c.fillStyle = C(20, 26, 46, 0.5 * ra); c.beginPath(); c.ellipse(((i * 260 + t * 22) % 1500) - 200, 250 + (i % 3) * 90, 300, 74, 0, 0, TAU); c.fill(); }
    const sea = mix(col[1], [8, 12, 34], 0.35); c.fillStyle = K(sea); c.fillRect(-300, HZ, W + 600, 60);
    c.fillStyle = K(mix(col[2], [14, 16, 40], 0.62)); for (const v of VIL) { c.fillRect(v.x, HZ - v.h, v.w, v.h + 2); c.beginPath(); c.moveTo(v.x - 4, HZ - v.h); c.lineTo(v.x + v.w / 2, HZ - v.h - 15); c.lineTo(v.x + v.w + 4, HZ - v.h); c.fill(); }
    c.fillStyle = C(255, 210, 140, 0.8 * (1 - da)); VIL.forEach((v, i) => { if (i % 2) c.fillRect(v.x + v.w / 2 - 3, HZ - v.h + 7, 6, 8); });
    const bank = mix(mix([24, 27, 54], [120, 104, 118], da), [22, 26, 42], ra); c.fillStyle = K(bank); c.fillRect(-300, HZ + 26, W + 600, 1200);
    const rows = [[HZ + 36, HZ + 62], [HZ + 74, HZ + 118], [HZ + 134, HZ + 204], [HZ + 224, HZ + 306]], px = (x, y) => 540 + (x - 540) * (y - HZ + 40) / 300;
    rows.forEach(([y0, y1], r) => { for (let k = -6; k < 7; k++) { const xa = 540 + k * 330 + 16, xb = xa + 298; if (px(xb, y1) < -200 || px(xa, y1) > W + 200) continue;
      c.beginPath(); c.moveTo(px(xa, y0), y0); c.lineTo(px(xb, y0), y0); c.lineTo(px(xb, y1), y1); c.lineTo(px(xa, y1), y1); c.closePath(); c.fillStyle = K(mix(col[2], col[1], 0.25 + r * 0.2), 0.92); c.fill(); c.strokeStyle = K(PALE, 0.3); c.lineWidth = 1.5; c.stroke(); } });
    if (ma > 0) for (let i = 0; i < 26; i++) { const y = HZ + 12 + i * 11.5, w = (10 + i * 2.3) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7)); c.fillStyle = C(246, 240, 222, 0.5 * ma * ph * (1 - i / 34)); c.fillRect(mx - w + Math.sin(t * 1.4 + i) * 6, y, w * 2, 3.4); }
    if (ra > 0) for (let i = 0; i < 24; i++) { const u = (t * 1.3 + i * 0.37) % 1, y = HZ + 50 + (i * 53) % 250; c.strokeStyle = K(PALE, 0.5 * ra * (1 - u)); c.lineWidth = 1.6; c.beginPath(); c.ellipse((i * 197) % 1080, y, 22 * u, 6 * u, 0, 0, TAU); c.stroke(); }
    c.fillStyle = K(mix(mix([12, 14, 34], [74, 62, 82], da), [12, 15, 28], ra)); c.beginPath(); c.moveTo(-300, 1226); c.quadraticCurveTo(540, 1206, W + 300, 1226); c.lineTo(W + 300, 2200); c.lineTo(-300, 2200); c.fill();
  }
  // un mucchio di sale: h altezza, melt quanto si è sciolto
  function heap(c, t, x, h, o = {}) {
    if (h < 3) return; const da = o.dawn || 0, w = 74 + h * 0.16, top = mix(PALE, [255, 240, 224], da), low = mix([112, 130, 186], [214, 170, 172], da), g = c.createLinearGradient(x - w, GY - h, x + w, GY); g.addColorStop(0, K(top)); g.addColorStop(0.5, K(mix(top, low, 0.35))); g.addColorStop(1, K(low));
    if (!o.dim) glow(c, x, GY - h * 0.5, h * 0.9 + 50, PALE, 0.16);
    c.fillStyle = g; c.beginPath(); c.moveTo(x - w, GY + 4); c.quadraticCurveTo(x - w * 0.42, GY - h * 0.5, x - 13, GY - h + 8); c.quadraticCurveTo(x, GY - h - 7, x + 13, GY - h + 8); c.quadraticCurveTo(x + w * 0.42, GY - h * 0.5, x + w, GY + 4); c.closePath(); c.fill();
    for (const p of SP) { const a = Math.pow(0.5 + 0.5 * Math.sin(t * 1.9 + p.p + x), 5); if (a < 0.12) continue; const q = x + p.u * w * (1 - p.v) * 0.7, y = GY - p.v * h * 0.9 - 5; c.fillStyle = C(255, 255, 255, 0.95 * a); c.beginPath(); c.arc(q, y, 2.6, 0, TAU); c.fill(); }
  }
  const hand = (x, s, f, arm, sit = 0) => { const hh = lerp(1, 0.6, sit); return [x + (24 + Math.cos(arm * D) * 116) * s * f, GY + (-250 * hh + Math.sin(arm * D) * 116) * s]; };
  const woman = (c, t, x, o = {}) => fig(c, t, x, GY, 0.96, Object.assign({ kind: 'gown', top: 'scarf', trim: ACC }, o));
  function rain(c, t, k) { if (k <= 0) return; c.strokeStyle = C(190, 208, 246, 0.42 * k); c.lineWidth = 2; c.beginPath(); for (const d of DROPS) { const y = ((d.y + t * d.v) % 1) * 1500 - 120, x = d.x - 100 - (y + 120) * 0.13; c.moveTo(x, y); c.lineTo(x - d.l * 0.13, y + d.l); } c.stroke(); }
  // la scodella: fill quanto è piena, m = la luna che ci sta dentro
  function bowl(c, t, x, y, w, o = {}) {
    const h = w * 0.52, f = o.fill || 0, m = o.m || 0; if (m > 0) glow(c, x, y - h, w * 1.9, PALE, 0.42 * m); c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - w, y - h); c.bezierCurveTo(x - w * 0.92, y - h * 0.3, x - w * 0.5, y - h * 0.1, x - w * 0.3, y - h * 0.08); c.lineTo(x - w * 0.34, y); c.lineTo(x + w * 0.34, y); c.lineTo(x + w * 0.3, y - h * 0.08); c.bezierCurveTo(x + w * 0.5, y - h * 0.1, x + w * 0.92, y - h * 0.3, x + w, y - h); c.closePath();
    c.fillStyle = K(mix([30, 32, 66], [104, 84, 84], m * 0.7)); c.fill(); c.strokeStyle = K(GOLD, 0.85); c.lineWidth = Math.max(1.5, w * 0.022); c.stroke();
    c.beginPath(); c.ellipse(x, y - h, w, w * 0.2, 0, 0, TAU); c.fillStyle = C(9, 12, 32); c.fill(); if (f > 0) { c.fillStyle = K(o.soup || [44, 62, 124], f); c.beginPath(); c.ellipse(x, y - h + w * 0.02, w * 0.93, w * 0.165, 0, 0, TAU); c.fill(); }
    if (m > 0) { const q = 1 + 0.03 * Math.sin(t * 2.4); c.fillStyle = C(250, 244, 224, m); c.beginPath(); c.ellipse(x, y - h + w * 0.02, w * 0.5 * q, w * 0.1 * q, 0, 0, TAU); c.fill(); for (let i = 0; i < 2; i++) { const u = (t * 0.35 + i / 2) % 1; c.strokeStyle = K(PALE, 0.6 * m * (1 - u)); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - h + w * 0.02, w * (0.5 + 0.4 * u), w * (0.1 + 0.06 * u), 0, 0, TAU); c.stroke(); } }
    c.strokeStyle = K(GOLD, 0.95); c.lineWidth = Math.max(1.5, w * 0.024); c.beginPath(); c.ellipse(x, y - h, w, w * 0.2, 0, 0, TAU); c.stroke();
  }
  function steam(c, t, x, y, a, s = 1) { if (a <= 0) return; c.lineCap = 'round'; for (let j = 0; j < 3; j++) { c.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16, px = x + (j - 1) * 16 * s + Math.sin(u * 6 - t * 2.4 + j * 2) * 9 * s * u, py = y - u * 92 * s; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.strokeStyle = C(255, 244, 226, 0.34 * a); c.lineWidth = 6 * s; c.stroke(); } }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), g = ease(prog(s, 0.4, d)), wk = Math.sin(s * 1.9), a = 46 + wk * 9, x = 330 + wk * 26, [hx, hy] = hand(x, 0.96, 1, a);
      pans(c, t, { mx: 270, my: 400, dx: -s * 5 }); heap(c, t, HX[1], 30 + 130 * g); heap(c, t, HX[2], 190 + 30 * g); heap(c, t, HX[0], 20 + 150 * g);
      c.lineCap = 'round'; c.strokeStyle = C(44, 40, 66); c.lineWidth = 9; c.beginPath(); c.moveTo(hx - 70, hy - 84); c.lineTo(hx + 78, GY - 8); c.stroke(); c.strokeStyle = C(255, 214, 160, 0.4); c.lineWidth = 2; c.stroke(); c.strokeStyle = C(44, 40, 66); c.lineWidth = 12; c.beginPath(); c.moveTo(hx + 66, GY - 24); c.lineTo(hx + 90, GY + 2); c.stroke();
      for (let i = 0; i < 9; i++) { const u = (s * 0.55 + i / 9) % 1; c.fillStyle = C(240, 246, 255, 0.9 * Math.sin(u * Math.PI)); c.beginPath(); c.arc(hx + 84 + u * (HX[0] - hx - 110), GY - 6 - Math.sin(u * Math.PI) * (26 + (i % 3) * 16), 3.4, 0, TAU); c.fill(); }
      woman(c, t, x, { arm: a, lean: 7 + wk * 3, head: 6 });
      // il ricordo: una tavola vuota, appena accennata sopra di lei
      const m = ease(prog(s, l1 + 0.2, l1 + 1.3)) * (1 - ease(prog(s, l1 + 3.4, l1 + 4.5)));
      if (m > 0) { const X = 700, Y = 640; glow(c, X, Y, 250, [150, 170, 230], 0.22 * m); c.strokeStyle = K(PALE, 0.75 * m); c.lineWidth = 3.5; c.setLineDash([12, 9]); c.lineDashOffset = -t * 14; c.beginPath(); c.moveTo(X - 130, Y); c.lineTo(X + 130, Y); c.moveTo(X - 104, Y); c.lineTo(X - 104, Y + 92); c.moveTo(X + 104, Y); c.lineTo(X + 104, Y + 92); c.stroke(); c.beginPath(); c.ellipse(X, Y - 10, 46, 9, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    },
    p2(c, t, s, d) {
      const u = prog(s, 0, d), g = ease(u), nod = Math.pow(Math.max(0, Math.sin(s * 0.95)), 8);
      const z = 1 + 0.1 * g; c.translate(440, GY); c.scale(z, z); c.translate(-440, -GY);
      pans(c, t, { mx: lerp(190, 900, u), my: 480 - Math.sin(u * Math.PI) * 180, dx: -s * 26 });
      HX.forEach((x, i) => heap(c, t, x, [170, 200, 220][i] + g * [190, 210, 170][i]));
      c.fillStyle = C(20, 20, 44); c.fillRect(262, GY - 46, 116, 46);
      woman(c, t, 320, { sit: 1, arm: 12 + nod * 14, hold: 'lantern', light: 0.9 - nod * 0.3, head: nod * 20 - 3, warm: 0.5 });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), ra = ease(prog(s, -0.2, 1.4)), run = s < l1 + 2.6, ph = s * 1.15, xr = 540 + Math.sin(ph) * 290, f = Math.cos(ph) >= 0 ? 1 : -1, down = ease(prog(s, l1 + 2.4, l1 + 3.9)), x = lerp(xr, 400, ease(prog(s, l1 + 1.8, l1 + 2.9)));
      pans(c, t, { rain: ra });
      const hs = HX.map((_, i) => { const m = ease(prog(s, l1 - 1.6 + i * 1.1, l1 + 1.6 + i * 1.1)); return [360, 410, 390][i] * (1 - 0.14 * prog(s, 0, l1)) * (1 - m * 0.97); });
      HX.forEach((q, i) => { const m = 1 - hs[i] / 400; if (m > 0.12) { c.lineCap = 'round'; for (let j = 0; j < 3; j++) { c.strokeStyle = K(PALE, 0.5 * Math.min(1, m * 1.4)); c.lineWidth = 7 - j * 1.5; c.setLineDash([26, 18]); c.lineDashOffset = -t * 60 - j * 9; c.beginPath(); c.moveTo(q - 40 + j * 40, GY - 2); c.quadraticCurveTo(q - 70 + j * 60, 1215, q - 120 + j * 110, 1160); c.stroke(); } c.setLineDash([]); } heap(c, t, q, hs[i], { dim: 1 }); });
      woman(c, t, x, { face: down > 0.1 ? 1 : f, walk: run ? 1 : 0, phase: s * 8, arm: lerp(-14 + Math.sin(s * 7) * 12, 70, down), sit: down * 0.75, head: down * 26, lean: run ? 6 : 0 });
      rain(c, t, ra);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), da = ease(prog(s, -0.6, 2.4)), come = eout(prog(s, 0.2, 3.0)), eat = prog(s, l2 - 0.2, l2 + 2.4), sl = ease(prog(s, l2 + 2.2, l2 + 3.8)), T0 = 402, T1 = 690, TY = GY - 128;
      const z = lerp(1.0, 1.08, ease(prog(s, 0, d))); c.translate(560, GY); c.scale(z, z); c.translate(-560, -GY);
      pans(c, t, { dawn: da, rain: 1 - da }); HX.forEach((x, i) => heap(c, t, x + 20, 12 + i * 3, { dawn: da, dim: 1 }));
      const bite = eat > 0 && eat < 1 ? Math.pow(Math.sin(eat * Math.PI * 3), 2) : 0;
      c.fillStyle = C(34, 28, 48); c.fillRect(270, GY - 44, 110, 44);
      woman(c, t, 326, { sit: 1, arm: lerp(20, -30, bite) + sl * 6, armLen: 104 - bite * 44, head: lerp(8, 34, sl), lean: sl * 15, warm: 0.3 + 0.5 * ease(prog(s, l1, l1 + 2)) });
      [['robe', 'hood', 0.84, 742, 'staff'], ['robe', 'cap', 0.9, 838], ['tunic', 'bare', 0.55, 912]].forEach(([kind, top, q, x, h], i) => fig(c, t, lerp(1240 + i * 80, x, clamp(come * 1.1 - i * 0.04)), GY, q, { kind, top, face: -1, hold: h, arm: i === 0 ? 50 : 40 - 20 * Math.max(0, Math.sin(s * 1.3 + i)) * (1 - sl), walk: come < 0.97 ? 1 : 0, phase: s * 6 + i, seed: i * 2, trim: WARM, warm: 0.4, head: i === 0 ? -4 + Math.sin(s * 1.5) * 3 : 6 * sl }));
      const ta = ease(prog(s, 0.9, 2.4)); c.save(); c.globalAlpha = ta;
      c.fillStyle = C(46, 34, 50); c.fillRect(T0 + 18, TY, 16, 128); c.fillRect(T1 - 34, TY, 16, 128); c.fillStyle = C(214, 196, 206); c.beginPath(); c.moveTo(T0, TY - 8); c.lineTo(T1, TY - 8); c.lineTo(T1, TY + 34); for (let i = 0; i <= 8; i++) c.lineTo(lerp(T1, T0, i / 8), TY + (i % 2 ? 46 : 32)); c.closePath(); c.fill(); c.fillStyle = C(ACC[0], ACC[1], ACC[2], 0.7); c.fillRect(T0, TY + 14, T1 - T0, 4);
      c.fillStyle = C(40, 34, 54); c.beginPath(); c.roundRect(584, TY - 74, 84, 68, 12); c.fill(); c.strokeStyle = K(WARM, 0.8); c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(578, TY - 74); c.lineTo(674, TY - 74); c.stroke();
      glow(c, 470, TY - 30, 130, WARM, 0.5 * ease(prog(s, l1, l1 + 1.6))); bowl(c, t, 470, TY - 8, 42, { fill: 1, soup: [236, 168, 92] }); steam(c, t, 626, TY - 82, 1); steam(c, t, 470, TY - 36, 1 - sl * 0.5, 0.7); c.restore();
    },
    p5(c, t, s, d) { rest(c, t, s); },
    cta(c, t, s, d) { rest(c, t, t - sc.p5.start); },
  };
  // la luna cala e torna, il sale ricresce, lei dorme sull'amaca; la scodella sullo sgabello tiene dentro la luna
  function rest(c, t, s) {
    const l1 = lin('p5', 1), full = ease(prog(s, 1.3, l1 + 0.4)), ph = s < 1.3 ? 1 - ease(prog(s, -0.4, 1.3)) * 0.97 : 0.03 + 0.97 * full, g = ease(prog(s, 0.8, l1 + 1.2)), z = lerp(1.06, 0.965, ease(prog(s, 0, 12))), up = 190 * ease(prog(t, sc.p5.end - 1.6, sc.p5.end + 1.2));
    c.save(); c.translate(540, GY - up); c.scale(z, z); c.translate(-540, -GY);
    pans(c, t, { mx: 560, my: 500, ph, dx: -s * 14 }); const ch = ease(prog(s, l1 + 2.5, l1 + 5)); if (ch > 0) chart(c, t, s, 560, 500, 320, { alpha: 0.2 * ch, hi: 0.6 });
    heap(c, t, 730, 20 + 220 * g); heap(c, t, 830, 20 + 270 * g); heap(c, t, 925, 20 + 200 * g);
    const P0 = 150, P1 = 510, sw = Math.sin(t * 1.1) * 12, top = GY - 214; c.lineCap = 'round'; c.strokeStyle = C(22, 20, 44); c.lineWidth = 15; c.beginPath(); c.moveTo(P0, GY + 4); c.lineTo(P0 - 8, top - 26); c.moveTo(P1, GY + 4); c.lineTo(P1 + 8, top - 26); c.stroke(); c.strokeStyle = C(255, 214, 160, 0.3); c.lineWidth = 2; c.stroke();
    const yb = GY - 84, mx = (P0 + P1) / 2 + sw;
    c.fillStyle = K(INK); c.beginPath(); c.arc(mx - 118, yb - 52, 34, 0, TAU); c.fill(); c.beginPath(); c.moveTo(mx - 150, yb - 40); c.quadraticCurveTo(mx - 132, yb - 100, mx - 92, yb - 76); c.lineTo(mx - 96, yb - 34); c.fill();
    const br = Math.sin(t * 1.3) * 4; c.beginPath(); c.moveTo(mx - 104, yb - 20); c.quadraticCurveTo(mx - 50, yb - 66 - br, mx + 20, yb - 52 - br); c.quadraticCurveTo(mx + 90, yb - 58, mx + 128, yb - 52); c.lineTo(mx + 120, yb); c.lineTo(mx - 90, yb + 10); c.fillStyle = K(mix([40, 44, 92], ACC, 0.3)); c.fill(); c.strokeStyle = K(PALE, 0.35); c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(P0 - 4, top); c.quadraticCurveTo(mx - 90, yb + 42, mx, yb + 40); c.quadraticCurveTo(mx + 90, yb + 42, P1 + 4, top); c.quadraticCurveTo(mx + 100, yb - 8, mx, yb - 6); c.quadraticCurveTo(mx - 100, yb - 8, P0 - 4, top); c.fillStyle = C(126, 92, 96); c.fill(); c.strokeStyle = K(WARM, 0.6); c.lineWidth = 2.5; c.stroke();
    c.fillStyle = C(22, 20, 44); c.fillRect(546, GY - 62, 84, 10); c.fillRect(556, GY - 54, 9, 56); c.fillRect(610, GY - 54, 9, 56); bowl(c, t, 588, GY - 62, 42, { fill: 1, m: ease(prog(s, l1, l1 + 1.8)) * ph });
    c.restore();
  }
  function motif(c, t, x, y, s, b, lit, ghost) {
    const w = 290 * s, yy = y - 40 * s;
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = K(GOLD, 0.6 * ghost); c.lineWidth = 3; c.beginPath(); c.ellipse(x, yy - w * 0.52, w, w * 0.2, 0, 0, TAU); c.moveTo(x - w, yy - w * 0.52); c.bezierCurveTo(x - w * 0.9, yy - w * 0.1, x - w * 0.4, yy, x, yy); c.bezierCurveTo(x + w * 0.4, yy, x + w * 0.9, yy - w * 0.1, x + w, yy - w * 0.52); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return; c.save(); c.globalAlpha *= clamp(b * 1.5); bowl(c, t, x, yy, w, { fill: clamp(b * 1.3), m: lit }); steam(c, t, x, yy - w * 0.6, lit * 0.9, 1.2); c.restore();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
