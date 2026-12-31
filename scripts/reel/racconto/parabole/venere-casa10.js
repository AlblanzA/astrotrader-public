/* Parabola di Venere in casa 10 — «La suonatrice d'arpa».
   Scene proprie: p1 mezzogiorno, la città dei tetti, la terrazza più alta in cima alla scalinata, la piazza che ascolta e lancia corone di fiori;
   p2 le richieste della folla salgono all'arpa e le corde perdono il loro colore una a una; p3 la sera di pioggia, la piazza si svuota, le corone appassiscono;
   p4 la notte, lei suona per nessuno: le corde si accendono, le onde di luce passano sopra i tetti, la finestra del bambino e poi le altre;
   p5 l'alba con la stella del mattino, tutte le finestre accese, la gente che torna ad ascoltare; cta la città intera vista da lontano.
   Motivo: l'arpa le cui corde si accendono una a una e mandano onde di luce sopra i tetti. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, smoke, chart, fig, o2, off2 } = A;
  const R = rng(1010), LT = [255, 246, 228], WARM = [255, 200, 118], TY = 790, GY = 1250, HX = 716, HPX = 834, HS = 0.62, NS = 9;
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const PAL = {
    night: { sky: [[6, 8, 26], [20, 22, 60], [46, 40, 86]], far: [34, 36, 82], mid: [22, 23, 58], near: [13, 13, 36], tow: [17, 16, 44], gnd: [8, 8, 20] },
    day: { sky: [[50, 104, 164], [146, 188, 206], [250, 228, 182]], far: [96, 116, 150], mid: [62, 76, 112], near: [36, 44, 78], tow: [44, 50, 86], gnd: [26, 30, 54] },
    dusk: { sky: [[26, 28, 54], [66, 62, 96], [124, 100, 118]], far: [58, 58, 90], mid: [40, 40, 70], near: [22, 22, 46], tow: [28, 28, 56], gnd: [12, 12, 26] },
    dawn: { sky: [[36, 46, 108], [150, 108, 150], [255, 192, 142]], far: [84, 68, 112], mid: [54, 44, 84], near: [28, 24, 54], tow: [34, 29, 62], gnd: [14, 12, 28] },
  };
  function pal(o) { const out = {}; for (const k of ['far', 'mid', 'near', 'tow', 'gnd']) out[k] = mix(mix(mix(PAL.night[k], PAL.day[k], o.day || 0), PAL.dusk[k], o.dusk || 0), PAL.dawn[k], o.dawn || 0);
    out.sky = [0, 1, 2].map((i) => mix(mix(mix(PAL.night.sky[i], PAL.day.sky[i], o.day || 0), PAL.dusk.sky[i], o.dusk || 0), PAL.dawn.sky[i], o.dawn || 0)); return out; }
  // ---------- la città: tre file di case dietro la piazza, la casa del bambino, la torre con la terrazza e la scalinata ----------
  const ROWS = [{ by: 990, n: 9, w: 60, h: 46, rf: 26, k: 'far', ws: 0.62 }, { by: 1066, n: 7, w: 84, h: 62, rf: 34, k: 'mid', ws: 0.8 }, { by: 1150, n: 5, w: 116, h: 88, rf: 46, k: 'near', ws: 1 }];
  const HOUSES = [], WINS = [];
  ROWS.forEach((r, ri) => { for (let i = 0; i < r.n; i++) { const x = 70 + (i + 0.5) * (560 / r.n) + (R() - 0.5) * 18, w = r.w * (0.86 + R() * 0.3), h = r.h * (0.8 + R() * 0.5), hs = { x, by: r.by, w, h, rf: r.rf * (0.8 + R() * 0.4), ch: R() < 0.5 ? -1 : 1, k: r.k, ws: r.ws, row: ri, wins: [], sm: R() < 0.4 };
    const nw = w > 70 && R() < 0.6 ? 2 : 1; for (let j = 0; j < nw; j++) { const wn = { x: x + (nw === 1 ? (R() - 0.5) * w * 0.3 : (j - 0.5) * w * 0.44), y: r.by - h * 0.5, w: 15 * r.ws, h: 21 * r.ws }; hs.wins.push(wn); WINS.push(wn); } HOUSES.push(hs); } });
  const KID = { x: 150, y: 1016, w: 56, h: 72 };
  // le finestre si accendono a partire da quella del bambino, fino alle più lontane; quelle coperte dalla scalinata o dalla casa del bambino non contano
  const seen = (w) => w.x < 578 - (w.y - TY) / 38.4 * 20 && !(w.x < 276 && w.y > 900), VIS = WINS.filter(seen).sort((a, b) => Math.hypot(a.x - KID.x, a.y - KID.y) - Math.hypot(b.x - KID.x, b.y - KID.y));
  WINS.forEach((w) => (w.ord = 2)); VIS.forEach((w, i) => (w.ord = (i + 0.5) / VIS.length));
  const RAIN = Array.from({ length: 150 }, () => ({ x: R() * 1400, y: R() * 1500, v: 760 + R() * 420, l: 22 + R() * 30, a: 0.25 + R() * 0.5 }));
  const CLOUD = Array.from({ length: 9 }, (_, i) => ({ x: i * 150 + R() * 60, y: 170 + R() * 190, rx: 170 + R() * 130, ry: 44 + R() * 36, v: 8 + R() * 10 }));
  const CROWD = [{ x: 160, s: 0.34, kind: 'robe', top: 'hat', b: 1 }, { x: 252, s: 0.34, kind: 'tunic', top: 'bare', b: 1 }, { x: 330, s: 0.33, kind: 'gown', top: 'scarf', b: 1 },
    { x: 128, s: 0.4, kind: 'tunic', top: 'cap' }, { x: 192, s: 0.4, kind: 'gown', top: 'bun' }, { x: 258, s: 0.42, kind: 'robe', top: 'hood', beard: 1 }, { x: 318, s: 0.38, kind: 'tunic', top: 'cap' }, { x: 366, s: 0.4, kind: 'robe', top: 'scarf' }];
  const PILE = [[610, TY - 9], [944, TY - 9], [636, TY - 9], [968, TY - 9], [622, TY - 24], [956, TY - 24], [926, TY - 9], [600, TY - 9]];
  const THROW = PILE.map((p, i) => ({ x0: 120 + ((i * 97) % 230), to: p, r: (R() - 0.5) * 8 }));
  function win(c, t, w, lit, o = {}) {
    const fl = 0.88 + 0.12 * Math.sin(t * 5 + w.x); c.beginPath(); c.rect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h);
    c.fillStyle = lit > 0.02 ? C(Math.round(lerp(40, 255, lit)), Math.round(lerp(52, 204, lit)), Math.round(lerp(96, 118, lit)), 0.96) : C(30, 40, 82, o.dark === undefined ? 0.75 : o.dark); c.fill();
    if (lit > 0.02) { c.strokeStyle = C(255, 236, 190, 0.7 * lit); c.lineWidth = 1.5; c.stroke(); glow(c, w.x, w.y, w.w * 3.2 * lit, WARM, 0.5 * lit * fl); }
  }
  function hs(c, t, h, p, lit, rim) {
    const col = p[h.k], x0 = h.x - h.w / 2, top = h.by - h.h; c.fillStyle = C(col[0], col[1], col[2]);
    c.fillRect(x0, top, h.w, h.h + 110); c.fillRect(h.x + h.ch * h.w * 0.24 - 6 * h.ws, top - h.rf * 0.95, 12 * h.ws, h.rf * 0.8);
    const rc = mix(col, [150, 96, 96], 0.16); c.fillStyle = C(rc[0], rc[1], rc[2]); c.beginPath(); c.moveTo(x0 - 7 * h.ws, top); c.lineTo(h.x, top - h.rf); c.lineTo(x0 + h.w + 7 * h.ws, top); c.closePath(); c.fill();
    c.strokeStyle = C(255, 214, 160, rim); c.lineWidth = 2; c.beginPath(); c.moveTo(x0 - 7 * h.ws, top); c.lineTo(h.x, top - h.rf); c.lineTo(x0 + h.w + 7 * h.ws, top); c.stroke();
    for (const w of h.wins) win(c, t, w, lit(w));
  }
  function rain(c, t, k) {
    if (k <= 0) return; c.lineCap = 'round'; const n = Math.floor(RAIN.length * clamp(k));
    for (let i = 0; i < n; i++) { const r = RAIN[i], y = ((r.y + r.v * t) % 1500) - 80, x = ((r.x - r.v * 0.2 * t) % 1400 + 1400) % 1400 - 160; c.strokeStyle = C(196, 210, 244, r.a * 0.55 * k); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - r.l * 0.2, y + r.l); c.stroke(); }
    for (let i = 0; i < 9; i++) { const u = (t * 0.9 + i * 0.37) % 1, x = 90 + ((i * 173) % 470), y = GY + 12 + (i % 3) * 11; c.strokeStyle = C(200, 214, 246, 0.42 * k * (1 - u)); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 5 + u * 24, 1.5 + u * 5, 0, 0, TAU); c.stroke(); }
  }
  // o: day/dusk/dawn (0..1, altrimenti notte), win = quante finestre accese (0..1, dalle più vicine all'arpa alle più lontane), kid = finestra del bambino, rain, cloud, starA
  function city(c, t, o = {}) {
    const p = pal(o), day = o.day || 0, dusk = o.dusk || 0, dawn = o.dawn || 0, wn = o.win || 0, nightK = clamp(1 - day - dusk - dawn * 0.8), rim = 0.2 + 0.14 * nightK;
    sky(c, C(p.sky[0][0], p.sky[0][1], p.sky[0][2]), C(p.sky[1][0], p.sky[1][1], p.sky[1][2]), C(p.sky[2][0], p.sky[2][1], p.sky[2][2]));
    stars(c, t, nightK * (1 - (o.cloud || 0) * 0.8), -t * 2);
    if (day > 0.02) { const sx = 312, sy = 316; glow(c, sx, sy, 520, [255, 240, 200], 0.42 * day); c.fillStyle = C(255, 248, 226, day); c.beginPath(); c.arc(sx, sy, 50, 0, TAU); c.fill();
      for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + t * 0.12, r0 = 70 + 6 * Math.sin(t * 1.7 + i), r1 = 104 + 12 * Math.sin(t * 1.3 + i * 2); c.strokeStyle = C(255, 244, 210, 0.5 * day); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx + Math.cos(an) * r0, sy + Math.sin(an) * r0); c.lineTo(sx + Math.cos(an) * r1, sy + Math.sin(an) * r1); c.stroke(); } }
    if (o.moon) moon(c, 300, 350, 54, 0.95 * o.moon);
    if (dawn > 0.02) { glow(c, 240, 1060, 700, [255, 190, 130], 0.4 * dawn); morningStar(c, t, 318, 400, 1, dawn * (o.starA === undefined ? 1 : o.starA)); }
    if (o.cloud) for (const k of CLOUD) { const x = ((k.x + t * k.v) % 1500) - 200; c.fillStyle = C(30, 32, 56, 0.5 * o.cloud); c.beginPath(); c.ellipse(x, k.y, k.rx, k.ry, 0, 0, TAU); c.fill(); }
    const lit = (w) => clamp((wn * 1.1 - w.ord) * 9);
    for (const h of HOUSES) { hs(c, t, h, p, lit, rim * (0.6 + 0.2 * h.row)); if (h.sm && day > 0.3) smoke(c, t + h.x, h.x + h.ch * h.w * 0.24, h.by - h.h - h.rf * 0.95, 1.6 * day, 0.6 * h.ws); }
    // la piazza
    c.fillStyle = C(p.gnd[0], p.gnd[1], p.gnd[2]); c.fillRect(-300, GY, W + 600, 900); c.fillStyle = C(255, 210, 150, 0.14 + 0.1 * day); c.fillRect(-300, GY, W + 600, 3);
    c.strokeStyle = C(255, 210, 150, 0.07 + 0.05 * day); c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-300, GY + 22 + i * 24); c.lineTo(W + 300, GY + 22 + i * 24); c.stroke(); }
    // la casa del bambino
    const nc = p.near; c.fillStyle = C(nc[0], nc[1], nc[2]); c.fillRect(56, 940, 190, 312); c.fillRect(196, 880, 20, 60);
    const rc = mix(nc, [150, 96, 96], 0.18); c.fillStyle = C(rc[0], rc[1], rc[2]); c.beginPath(); c.moveTo(40, 942); c.lineTo(150, 868); c.lineTo(262, 942); c.closePath(); c.fill();
    c.strokeStyle = C(255, 214, 160, rim + 0.12); c.lineWidth = 2.5; c.beginPath(); c.moveTo(40, 942); c.lineTo(150, 868); c.lineTo(262, 942); c.stroke(); c.beginPath(); c.moveTo(246, 942); c.lineTo(246, GY); c.stroke();
    kidWin(c, t, o.kid || 0, o.kidUp === undefined ? o.kid || 0 : o.kidUp);
    // la torre con la terrazza più alta e la scalinata
    const tc = p.tow, sc2 = mix(tc, [200, 170, 150], 0.14);
    c.fillStyle = C(tc[0], tc[1], tc[2]); c.fillRect(590, TY, 700, 900);
    c.fillStyle = C(sc2[0], sc2[1], sc2[2]); c.beginPath(); c.moveTo(592, TY); for (let j = 0; j < 12; j++) { const x = 590 - j * 20, y = TY + j * 38.4; c.lineTo(x, y); c.lineTo(x - 20, y); c.lineTo(x - 20, y + 38.4); } c.lineTo(350, GY + 2); c.lineTo(592, GY + 2); c.closePath(); c.fill();
    c.strokeStyle = C(255, 220, 170, rim + 0.22); c.lineWidth = 2.5; for (let j = 0; j < 12; j++) { const x = 590 - j * 20, y = TY + j * 38.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 20, y); c.stroke(); }
    c.strokeStyle = C(255, 220, 170, rim * 0.6); c.lineWidth = 1.5; for (let j = 0; j < 12; j++) { const x = 570 - j * 20, y = TY + j * 38.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 38.4); c.stroke(); }
    c.fillStyle = C(tc[0], tc[1], tc[2]); c.fillRect(590, TY, 700, 900);
    c.strokeStyle = C(255, 220, 170, rim + 0.3); c.lineWidth = 3.5; c.beginPath(); c.moveTo(590, TY); c.lineTo(1300, TY); c.stroke(); c.lineWidth = 2; c.strokeStyle = C(255, 220, 170, rim); c.beginPath(); c.moveTo(590, TY + 12); c.lineTo(1300, TY + 12); c.stroke();
    for (const [ax, ay] of [[690, 990], [850, 990], [690, 1150], [850, 1150]]) { c.beginPath(); c.moveTo(ax - 22, ay + 34); c.lineTo(ax - 22, ay - 16); c.arc(ax, ay - 16, 22, Math.PI, 0); c.lineTo(ax + 22, ay + 34); c.closePath(); c.fillStyle = C(Math.round(tc[0] * 0.55), Math.round(tc[1] * 0.55), Math.round(tc[2] * 0.7)); c.fill(); c.strokeStyle = C(255, 220, 170, rim * 0.8); c.lineWidth = 1.5; c.stroke(); }
    // la balaustra dietro la suonatrice
    c.strokeStyle = C(255, 220, 170, rim + 0.12); c.lineWidth = 3; c.beginPath(); c.moveTo(596, TY - 46); c.lineTo(1300, TY - 46); c.stroke(); c.lineWidth = 2; for (let x = 604; x < 1060; x += 26) { c.beginPath(); c.moveTo(x, TY - 46); c.lineTo(x, TY); c.stroke(); }
  }
  function kidWin(c, t, lit, up) {
    const w = KID; c.fillStyle = C(6, 7, 18); c.fillRect(w.x - w.w / 2 - 5, w.y - w.h / 2 - 5, w.w + 10, w.h + 10); win(c, t, w, lit, { dark: 0.9 });
    if (up > 0.01) { c.save(); c.beginPath(); c.rect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); c.clip(); const y = w.y + w.h / 2 + lerp(40, 0, ease(up)), sw = Math.sin(t * 1.6) * 2;
      c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.arc(w.x + 4 + sw, y - 34, 14, 0, TAU); c.fill(); c.beginPath(); c.moveTo(w.x - 16, y); c.quadraticCurveTo(w.x + 4 + sw, y - 34, w.x + 24, y); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(w.x + 16 + sw, y - 36); c.lineTo(w.x + 24 + sw, y - 31); c.lineTo(w.x + 16 + sw, y - 28); c.closePath(); c.fill(); c.restore(); }
    c.strokeStyle = C(255, 220, 170, 0.3 + 0.5 * lit); c.lineWidth = 2; c.strokeRect(w.x - w.w / 2, w.y - w.h / 2, w.w, w.h); c.fillStyle = C(255, 220, 170, 0.25 + 0.4 * lit); c.fillRect(w.x - w.w / 2 - 8, w.y + w.h / 2, w.w + 16, 5);
    for (const sx of [-1, 1]) { c.fillStyle = C(22, 22, 50, 0.95); c.fillRect(w.x + sx * (w.w / 2 + 3) + (sx < 0 ? -16 : 0), w.y - w.h / 2, 16, w.h); c.strokeStyle = C(255, 220, 170, 0.28); c.lineWidth = 1.5; c.strokeRect(w.x + sx * (w.w / 2 + 3) + (sx < 0 ? -16 : 0), w.y - w.h / 2, 16, w.h); }
  }
  function morningStar(c, t, x, y, s, a) {
    if (a <= 0) return; const tw = 0.86 + 0.14 * Math.sin(t * 3.1); glow(c, x, y, 190 * s * tw, [255, 244, 220], 0.5 * a); glow(c, x, y, 70 * s, ACC, 0.3 * a);
    c.strokeStyle = C(255, 250, 236, 0.9 * a); c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const an = i * Math.PI / 4 + 0.0, L = (i % 2 ? 22 : 52) * s * tw; c.lineWidth = i % 2 ? 1.6 : 2.6; c.beginPath(); c.moveTo(x - Math.cos(an) * L, y - Math.sin(an) * L); c.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); c.stroke(); }
    c.fillStyle = C(255, 252, 240, a); c.beginPath(); c.arc(x, y, 7 * s, 0, TAU); c.fill();
  }
  // ---------- l'arpa (piede in 0,0, alta circa 415): lv(i) = corda accesa del suo colore, du(i) = corda pizzicata senza colore ----------
  const strX = (i) => -84 + i * (160 / (NS - 1)), yTop = (x) => { const u = (x + 112) / 212; return lerp(-352, -412, u) + Math.sin(u * TAU) * 16; }, yBot = (x) => lerp(-326, -10, (x + 110) / 194);
  function harpFrame(c, lw) {
    c.lineWidth = lw + 24; c.beginPath(); c.moveTo(-108, -326); c.lineTo(84, -12); c.stroke();
    c.lineWidth = lw + 9; c.beginPath(); c.moveTo(98, 0); c.quadraticCurveTo(114, -200, 100, -410); c.stroke();
    c.lineWidth = lw + 13; c.beginPath(); for (let i = 0; i <= 14; i++) { const px = -112 + i * 15.15; if (i) c.lineTo(px, yTop(px)); else c.moveTo(px, yTop(px)); } c.stroke();
    c.lineWidth = lw + 11; c.beginPath(); c.moveTo(62, 0); c.lineTo(122, 0); c.stroke(); c.beginPath(); c.arc(104, -418, 9 + lw * 0.5, 0, TAU); c.fill();
  }
  function harp(c, t, x, y, s, o = {}) {
    const lv = o.lv || (() => 0), du = o.du || (() => 0), fr = o.frame || INK, n = o.n === undefined ? NS : o.n;
    c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= o.a === undefined ? 1 : o.a; c.lineCap = 'round'; c.lineJoin = 'round';
    const rm = o.rimCol || [255, 206, 150]; c.strokeStyle = C(rm[0], rm[1], rm[2], o.rim === undefined ? 0.6 : o.rim); c.fillStyle = c.strokeStyle; harpFrame(c, 6);
    c.strokeStyle = C(fr[0], fr[1], fr[2]); c.fillStyle = c.strokeStyle; harpFrame(c, 0);
    let sum = 0;
    for (let i = 0; i < NS; i++) { const a = clamp(n - i); if (a <= 0) break; const px = strX(i), y0 = yTop(px) + 6, y1 = yBot(px) - 10, L = clamp(lv(i)), G = clamp(du(i)), vib = Math.sin(t * 23 + i * 1.9) * (4 * L + 2.5 * G); sum += L;
      c.beginPath(); c.moveTo(px, y0); c.quadraticCurveTo(px + vib * 2, (y0 + y1) / 2, px, y1); c.strokeStyle = C(255, 214, 166, (0.36 + 0.4 * G) * a); c.lineWidth = 2.4; c.stroke();
      if (L > 0.01) { c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.8 * L); c.lineWidth = 10; c.stroke(); c.strokeStyle = C(LT[0], LT[1], LT[2], L); c.lineWidth = 3.4; c.stroke(); } }
    c.restore();
    if (sum > 0.01) { glow(c, x, y - 210 * s, 330 * s, ACC, 0.34 * sum / NS); glow(c, x, y - 210 * s, 150 * s, LT, 0.3 * sum / NS); }
  }
  // onde di luce che partono dall'arpa e passano sopra i tetti; flat = onde spente, senza colore
  function waves(c, t, x, y, k, o = {}) {
    if (k <= 0) return; const n = o.n || 4, Rm = o.R || 640, col = o.col || ACC, a0 = o.a0 === undefined ? Math.PI * 0.72 : o.a0, a1 = o.a1 === undefined ? TAU + 0.12 : o.a1; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const u = (t * (o.v || 0.2) + i / n) % 1, r = 50 + u * Rm, al = k * Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u);
      c.beginPath(); c.ellipse(x, y, r, r * (o.ry || 0.82), 0, a0, a1); if (o.flat) { c.setLineDash([10, 16]); c.strokeStyle = C(214, 200, 180, 0.4 * al); c.lineWidth = 3; c.stroke(); c.setLineDash([]); continue; }
      c.strokeStyle = C(col[0], col[1], col[2], 0.42 * al); c.lineWidth = 12; c.stroke(); c.strokeStyle = C(LT[0], LT[1], LT[2], 0.75 * al); c.lineWidth = 3; c.stroke(); }
  }
  // corona di fiori: wilt la appassisce, sq la schiaccia (posata a terra)
  function crown(c, x, y, r, a = 1, rot = 0, wilt = 0, sq = 1) {
    if (a <= 0) return; c.save(); c.translate(x, y); c.scale(1, sq); c.rotate(rot); c.globalAlpha *= clamp(a);
    const g = mix([120, 196, 132], [70, 76, 92], wilt); c.strokeStyle = C(g[0], g[1], g[2], 0.95); c.lineWidth = r * 0.24; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8, col = mix(i % 2 ? [255, 238, 204] : [255, 150, 176], [96, 96, 116], wilt); c.fillStyle = C(col[0], col[1], col[2]); c.beginPath(); c.arc(Math.cos(an) * r, Math.sin(an) * r, r * 0.27, 0, TAU); c.fill(); }
    c.restore();
  }
  // le corone lanciate dalla piazza: n = quante sono partite (anche frazioni), wilt = appassite
  function crowns(c, n, wilt = 0) {
    THROW.forEach((th, i) => { const u = clamp(n - i); if (u <= 0) return; const e = ease(u), x = lerp(th.x0, th.to[0], e), y = lerp(1130, th.to[1], e) - Math.sin(e * Math.PI) * 250;
      if (u < 1) crown(c, x, y, 20, clamp(u * 6), u * 7 + i, 0, lerp(1, 0.42, prog(u, 0.8, 1))); else crown(c, th.to[0], th.to[1], 20, 1, i * 0.8, wilt, lerp(0.42, 0.3, wilt)); });
  }
  // la folla: k = presenza (0 fuori a sinistra, 1 in piazza), cheer = braccia alzate, ask = dito puntato verso l'arpa, quiet = in ascolto
  function crowd(c, t, s, k, o = {}) {
    CROWD.forEach((p, i) => { const a = eout(clamp(k * 1.5 - i * 0.06)); if (a <= 0.001) return; const x = lerp(p.x - 420 - i * 20, p.x, a), moving = a < 0.995, ch = o.cheer || 0, ask = o.ask || 0;
      const arm = lerp(lerp(74, -62 + Math.sin(t * 5 + i * 1.7) * 16, ch), -40 + Math.sin(t * 2.4 + i) * 5, ask), fc = o.leave ? -1 : 1;
      fig(c, t, x, GY - (p.b ? 16 : 0), p.s, { kind: p.kind, top: p.top, beard: p.beard, face: fc, arm, armLen: 110, walk: moving ? 1 : 0, phase: s * 6 + i, head: -(ch * 12 + ask * 10 + (o.quiet || 0) * 14), seed: i * 2.1, warm: (o.warm || 0) }); });
  }
  // la suonatrice: play = quanto suona (0 mani ferme lungo i fianchi)
  function player(c, t, o = {}) {
    const pl = o.play === undefined ? 1 : o.play, arm = lerp(72, -4 + Math.sin(t * 3.4) * 15, pl);
    fig(c, t, HX, TY, HS, { kind: 'gown', top: 'bun', face: 1, arm, armLen: 128, head: lerp(o.bow || 0, Math.sin(t * 1.1) * 4 - (o.up || 0), pl), trim: ACC, warm: o.warm || 0, lean: 2 * pl });
  }
  const own = (t, k = 1) => (i) => k * (0.55 + 0.45 * Math.sin(t * 2.6 - i * 0.8));
  const HC = [HPX, TY - 150], teachUp = (s) => { const t0 = sc.trad.start - sc.place.start; return ease(prog(s, t0 - 0.2, t0 + 1.2)); };
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), z = 1.07 - ease(prog(s, 0, d)) * 0.07, n = prog(s, l1 + 0.4, d + 2.4) * 4.6, ch = ease(prog(s, l1 - 0.6, l1 + 0.8));
      c.translate(620, 900); c.scale(z, z); c.translate(-620, -900);
      city(c, t, { day: 1 }); waves(c, t, HC[0], HC[1], 0.7);
      crowns(c, Math.min(n, Math.floor(n) + 1)); harp(c, t, HPX, TY, HS, { lv: own(t) }); player(c, t, { warm: 0.3 });
      crowd(c, t, s, prog(s, -1.2, 2.2), { cheer: ch });
    },
    p2(c, t, s, d) {
      const z = 1.0 + ease(prog(s, 0, d)) * 0.05, t0 = d * 0.22, t1 = d * 0.86, q = clamp((s - t0) / (t1 - t0)) * NS, aft = ease(prog(s, 0, d));
      c.translate(560, 900); c.scale(z, z); c.translate(-560, -900);
      city(c, t, { day: 1 - 0.3 * aft, dusk: 0.16 * aft }); const gone = clamp(q / NS);
      waves(c, t, HC[0], HC[1], 0.7 * (1 - gone)); waves(c, t, HC[0], HC[1], 0.8 * gone, { flat: 1, n: 3 });
      crowns(c, 4.6 + prog(s, 0.2, d) * 3.4);
      harp(c, t, HPX, TY, HS, { lv: (i) => own(t)(i) * clamp(NS - 1 - i - q + 1), du: (i) => clamp(q - (NS - 1 - i)) * (0.5 + 0.5 * Math.sin(t * 6 + i)) });
      player(c, t, { bow: 0, up: -8 * gone });
      // le richieste: salgono dalla piazza e spengono una corda alla volta (dalla più lunga)
      for (let j = 0; j < NS; j++) { const u = q - j + 1; if (u <= 0 || u >= 1) continue; const i = NS - 1 - j, e = ease(u), x0 = 150 + ((j * 83) % 200), tx = HPX + strX(i) * HS, ty = TY - 150, x = lerp(x0, tx, e), y = lerp(1110, ty, e) - Math.sin(e * Math.PI) * 170;
        c.save(); c.translate(x, y); c.rotate(u * 5); c.fillStyle = C(226, 206, 170, 0.95 * Math.sin(Math.min(1, u * 4) * Math.PI / 2)); c.fillRect(-13, -13, 26, 26); c.strokeStyle = C(60, 50, 60, 0.85); c.lineWidth = 2.5; c.strokeRect(-13, -13, 26, 26); c.restore(); }
      crowd(c, t, s, 1, { ask: 1 });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), stop = ease(prog(s, 0.6, 2.8)), rn = ease(prog(s, l1 - 0.6, l1 + 1.4)), dk = ease(prog(s, 0, l1 + 1));
      const z = 1.05 + ease(prog(s, 0, d)) * 0.05; c.translate(600, 900); c.scale(z, z); c.translate(-600, -900);
      city(c, t, { day: 0.7 * (1 - dk), dusk: 0.16 + 0.84 * dk, cloud: dk });
      waves(c, t, HC[0], HC[1], 0.6 * (1 - stop), { flat: 1, n: 3 });
      crowns(c, 8, ease(prog(s, l1, l2 + 1.5)));
      harp(c, t, HPX, TY, HS, { du: (i) => (1 - stop) * (0.5 + 0.5 * Math.sin(t * 6 + i)), rim: 0.5 }); player(c, t, { play: 1 - stop, bow: 16 });
      crowd(c, t, s, 1 - prog(s, l1 + 0.2, l1 + 4.4), { leave: s > l1 + 0.2 });
      rain(c, t, rn); c.fillStyle = C(4, 5, 14, 0.2 * ease(prog(s, l2 - 0.4, l2 + 1.6))); c.fillRect(-400, -200, W + 900, 2600);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), z = lerp(1.26, 1.0, ease(prog(s, l1 - 2.2, l1 + 0.6))), pl = ease(prog(s, 0.5, 2.0)), n = prog(s, 0.9, l1 - 0.3) * NS;
      c.translate(800, 700); c.scale(z, z); c.translate(-800, -700);
      const wn = prog(s, l2 - 0.3, d) * 0.5, kid = ease(prog(s, l1 - 0.1, l1 + 0.8));
      city(c, t, { moon: ease(prog(s, 0.2, 2.6)), cloud: 1 - ease(prog(s, 0, 2.6)), win: wn, kid, kidUp: prog(s, l1 + 0.7, l1 + 1.9) });
      rain(c, t, 1 - prog(s, 0, 1.6));
      const lit = clamp(n / NS); waves(c, t, HC[0], HC[1], 0.95 * lit, { R: 760 });
      crowns(c, 8, 1); harp(c, t, HPX, TY, HS, { lv: (i) => clamp(n - i) * (0.72 + 0.28 * Math.sin(t * 2.6 - i * 0.8)) }); player(c, t, { play: pl, bow: 16, warm: 0.6 * lit });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), dw = ease(prog(s, 0.2, l1 + 1.2)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const z = 1.0 + ease(prog(s, 0, d)) * 0.04; c.save(); c.translate(500, 900); c.scale(z, z); c.translate(-500, -900);
        city(c, t, { dawn: dw, moon: 1 - dw, win: 0.5 + 0.7 * prog(s, 0, l1 - 0.6), kid: 1, starA: prog(s, l1 - 0.6, l1 + 0.8) });
        waves(c, t, HC[0], HC[1], 0.95, { R: 760 }); crowns(c, 8, 1);
        harp(c, t, HPX, TY, HS, { lv: own(t, 1) }); player(c, t, { warm: 0.7 });
        crowd(c, t, s, prog(s, l1 - 1.4, l1 + 2.6), { quiet: 1, warm: 0.3 }); c.restore(); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
    // casa 10: la sigla «MC» del nucleo cade in cima alla ruota, sotto le parole chiave; qui la ruota scende di poco finché la sigla è visibile (il nucleo non cambia)
    place(c, t, s, d) { c.save(); c.translate(0, 80 * (1 - teachUp(s))); A.S._teach(c, t, s, d); c.restore(); },
    trad(c, t, s, d) { const s2 = s + (sc.trad.start - sc.place.start); c.save(); c.translate(0, 80 * (1 - teachUp(s2))); A.S._teach(c, t, s2, d); c.restore(); },
  };
  // ---------- finale: la città intera vista da lontano, una collina di tetti con la terrazza in cima ----------
  const FH = [], FT = [540, 600];
  for (let r = 0; r < 6; r++) { const n = 9 - r, span = 900 - r * 118, by = 1100 - r * 76, sz = 1 - r * 0.085; for (let i = 0; i < n; i++) { const x = 540 + ((i + 0.5) / n - 0.5) * span + (R() - 0.5) * 22, w = (84 + R() * 26) * sz, h = (58 + R() * 30) * sz; FH.push({ x, by, w, h, rf: (34 + R() * 14) * sz, ch: R() < 0.5 ? -1 : 1, r, ws: sz, wx: (R() - 0.5) * w * 0.3, two: R() < 0.45, dist: 0 }); } }
  FH.forEach((h) => (h.dist = Math.hypot(h.x - FT[0], h.by - h.h * 0.5 - FT[1]))); const FMAX = Math.max(...FH.map((h) => h.dist));
  const FG = Array.from({ length: 6 }, (_, i) => ({ x: 30 + i * 205 + (R() - 0.5) * 40, w: 200 + R() * 70, h: 70 + R() * 60, rf: 70 + R() * 30 }));
  function finale(c, t, s) {
    const z = 1.14 - ease(prog(s, 0, 9)) * 0.14, wn = prog(s, -0.2, 3.4), p = pal({ dawn: 1 });
    sky(c, C(p.sky[0][0], p.sky[0][1], p.sky[0][2]), C(p.sky[1][0], p.sky[1][1], p.sky[1][2]), C(p.sky[2][0], p.sky[2][1], p.sky[2][2])); stars(c, t, 0.35, -t * 2);
    c.save(); c.translate(540, 760); c.scale(z, z); c.translate(-540, -760);
    glow(c, 540, 1000, 900, [255, 190, 130], 0.34); morningStar(c, t, 318, 330, 1.1, 1);
    // la collina sotto le case
    c.fillStyle = C(30, 26, 58); c.beginPath(); c.moveTo(-200, 1140); c.bezierCurveTo(160, 1060, 330, 640, 540, 600); c.bezierCurveTo(750, 640, 920, 1060, 1280, 1140); c.lineTo(1280, 1500); c.lineTo(-200, 1500); c.closePath(); c.fill();
    // la terrazza in cima con la scalinata, la suonatrice e l'arpa accesa
    c.fillStyle = C(40, 34, 70); c.fillRect(FT[0] - 74, FT[1], 148, 80); c.strokeStyle = C(255, 224, 176, 0.7); c.lineWidth = 2.5; c.beginPath(); c.moveTo(FT[0] - 80, FT[1]); c.lineTo(FT[0] + 80, FT[1]); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = C(255, 224, 176, 0.4); for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo(FT[0] - 74 - j * 9, FT[1] + j * 11); c.lineTo(FT[0] - 83 - j * 9, FT[1] + j * 11); c.lineTo(FT[0] - 83 - j * 9, FT[1] + j * 11 + 11); c.stroke(); }
    waves(c, t, FT[0] + 22, FT[1] - 50, 0.9, { R: 780, n: 5, ry: 0.86, a0: Math.PI * 0.5, a1: TAU + Math.PI * 0.5, v: 0.14 });
    for (let r = 5; r >= 0; r--) for (const h of FH) { if (h.r !== r) continue; const col = mix([70, 56, 100], [30, 25, 58], 1 - r / 6), x0 = h.x - h.w / 2, top = h.by - h.h, lit = clamp((wn * 1.15 - h.dist / FMAX) * 6);
      c.fillStyle = C(col[0], col[1], col[2]); c.fillRect(x0, top, h.w, h.h + 90); c.fillRect(h.x + h.ch * h.w * 0.24 - 5, top - h.rf * 0.9, 10 * h.ws, h.rf * 0.7);
      const rc = mix(col, [170, 100, 104], 0.22); c.fillStyle = C(rc[0], rc[1], rc[2]); c.beginPath(); c.moveTo(x0 - 6, top); c.lineTo(h.x, top - h.rf); c.lineTo(x0 + h.w + 6, top); c.closePath(); c.fill();
      c.strokeStyle = C(255, 214, 170, 0.34); c.lineWidth = 2; c.beginPath(); c.moveTo(x0 - 6, top); c.lineTo(h.x, top - h.rf); c.lineTo(x0 + h.w + 6, top); c.stroke();
      const ww = 14 * h.ws, wh = 20 * h.ws; if (h.two) { win(c, t, { x: h.x - h.w * 0.22, y: top + h.h * 0.5, w: ww, h: wh }, lit); win(c, t, { x: h.x + h.w * 0.22, y: top + h.h * 0.5, w: ww, h: wh }, lit); } else win(c, t, { x: h.x + h.wx, y: top + h.h * 0.5, w: ww, h: wh }, lit); }
    harp(c, t, FT[0] + 26, FT[1], 0.24, { lv: own(t, 1), rim: 0.9 }); fig(c, t, FT[0] - 18, FT[1], 0.22, { kind: 'gown', top: 'bun', face: 1, arm: -4 + Math.sin(t * 3.4) * 15, armLen: 128, trim: ACC, warm: 0.8 });
    glow(c, FT[0] + 22, FT[1] - 50, 200, LT, 0.3 + 0.08 * Math.sin(t * 2.2));
    // i tetti vicini in primo piano, in ombra
    for (const g of FG) { c.fillStyle = C(10, 9, 26); c.fillRect(g.x - g.w / 2, 1200 - g.h, g.w, 700); c.fillRect(g.x + g.w * 0.2, 1200 - g.h - g.rf * 0.9, 26, g.rf); c.beginPath(); c.moveTo(g.x - g.w / 2 - 14, 1200 - g.h); c.lineTo(g.x, 1200 - g.h - g.rf); c.lineTo(g.x + g.w / 2 + 14, 1200 - g.h); c.closePath(); c.fill();
      c.strokeStyle = C(255, 206, 160, 0.2); c.lineWidth = 2.5; c.beginPath(); c.moveTo(g.x - g.w / 2 - 14, 1200 - g.h); c.lineTo(g.x, 1200 - g.h - g.rf); c.lineTo(g.x + g.w / 2 + 14, 1200 - g.h); c.stroke(); }
    c.fillStyle = C(10, 9, 26); c.fillRect(-300, 1200, W + 600, 900);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
  }
  // motivo: l'arpa fra i tetti; b la costruisce (le corde compaiono una a una), lit le accende una a una e manda le onde di luce; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const yb = y - 30 * s, hx = x - 6 * s;
    if (ghost > 0) { c.save(); c.translate(hx, yb); c.scale(s, s); c.setLineDash([14, 12]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-122, -330); c.lineTo(72, 0); c.lineTo(110, 0); c.quadraticCurveTo(126, -200, 110, -424); for (let i = 14; i >= 0; i--) { const px = -112 + i * 15.15; c.lineTo(px, yTop(px) - 10); } c.closePath(); c.stroke(); c.setLineDash([]); c.restore(); }
    if (b <= 0) return; const a = clamp(b * 1.5);
    if (lit > 0) waves(c, t, hx, yb - 190 * s, 0.9 * lit, { R: 360 * s, n: 3, ry: 0.6, a0: Math.PI, a1: TAU, v: 0.22 });
    // i tetti ai lati
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    for (const [dx, w, h, rf] of [[-392, 96, 60, 40], [-284, 110, 88, 46], [-178, 88, 50, 36], [226, 92, 56, 38], [330, 112, 92, 46], [434, 90, 62, 40]]) { const px = x + dx * s, top = yb - h * s;
      c.fillStyle = C(16, 15, 40); c.beginPath(); c.moveTo(px - w * s / 2, yb); c.lineTo(px - w * s / 2, top); c.lineTo(px - (w / 2 + 8) * s, top); c.lineTo(px, top - rf * s); c.lineTo(px + (w / 2 + 8) * s, top); c.lineTo(px + w * s / 2, top); c.lineTo(px + w * s / 2, yb); c.closePath(); c.fill(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.75); c.lineWidth = 2.4; c.stroke();
      const lk = clamp(lit * 2.4 - Math.abs(dx) / 330); win(c, t, { x: px, y: top + h * s * 0.5, w: 20 * s, h: 28 * s }, lk); }
    c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 470 * s, yb); c.lineTo(x + 500 * s, yb); c.stroke(); c.restore();
    harp(c, t, hx, yb, s, { a, n: clamp(b * 1.25) * NS, frame: [mix([18, 16, 42], [60, 34, 62], lit)][0], rimCol: GOLD, rim: 0.95, lv: (i) => clamp(lit * (NS + 2) - i) * (0.78 + 0.22 * Math.sin(t * 2.6 - i * 0.8)) });
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
