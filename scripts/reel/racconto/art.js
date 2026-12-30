/* Teatro d'ombre — motore grafico dei reel-racconto AstroTrader Pro.
   Tutto disegnato su Canvas (glifi compresi, mai Unicode), colori solo rgba(), funzione pura del tempo t. */
(function () {
  const W = 1080, H = 1920, TL = window.TL, X = 0.8; // X = durata dissolvenza fra scene
  const C = (r, g, b, a = 1) => `rgba(${r},${g},${b},${a})`;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const eout = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const TAU = Math.PI * 2, D = Math.PI / 180;
  function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const INK = [7, 8, 20], GOLD = [222, 182, 92], AMBER = [255, 178, 92], CREAM = [246, 234, 208];
  const sc = {}; TL.scenes.forEach((s) => (sc[s.id] = s));
  const cap = (id, i) => sc[id].caps[i].start - sc[id].start; // inizio della riga i, in secondi di scena

  const cv = document.getElementById('stage'), main = cv.getContext('2d');
  const off = document.createElement('canvas'); off.width = W; off.height = H; const octx = off.getContext('2d');
  const off2 = document.createElement('canvas'); off2.width = W; off2.height = H; const o2 = off2.getContext('2d');

  // ---------- materiali precalcolati (seminati, deterministici) ----------
  const R0 = rng(11);
  const STARS = Array.from({ length: 260 }, () => ({ x: R0() * W, y: R0() * 1500, r: 0.6 + R0() * R0() * 2.6, f: 0.4 + R0() * 1.6, p: R0() * TAU, a: 0.35 + R0() * 0.65 }));
  const R1 = rng(23);
  const SNOW = Array.from({ length: 340 }, () => ({ x: R1() * W, y: R1() * H, v: 60 + R1() * 150, r: 1.2 + R1() * 3.4, p: R1() * TAU, d: 0.4 + R1() * 0.6 }));
  const R2 = rng(5);
  const EMB = Array.from({ length: 70 }, () => ({ x: R2(), y: R2(), v: 0.05 + R2() * 0.12, r: 1.5 + R2() * 3, p: R2() * TAU }));
  function ridge(seed, n, rough) { const r = rng(seed); const a = []; let y = 0; for (let i = 0; i <= n; i++) { y += (r() - 0.5) * rough; y *= 0.86; a.push(y + Math.sin(i * 0.55 + seed) * rough * 0.55); } return a; }
  const RIDGES = [ridge(3, 40, 90), ridge(8, 40, 70), ridge(15, 40, 50)];
  const R3 = rng(41);
  const VILLAGE = Array.from({ length: 11 }, (_, i) => ({ x: -260 + i * 150 + R3() * 50, y: (R3() - 0.5) * 60 + Math.sin(i * 0.9) * 46, w: 86 + R3() * 44, h: 70 + R3() * 50, roof: 44 + R3() * 34, on: 0.08 + (i * 0.37 % 1) * 0.8 }));
  const grain = document.createElement('canvas'); grain.width = grain.height = 270;
  (function () { const g = grain.getContext('2d'), r = rng(99), im = g.createImageData(270, 270); for (let i = 0; i < im.data.length; i += 4) { const v = 110 + r() * 145; im.data[i] = v; im.data[i + 1] = v * 0.96; im.data[i + 2] = v * 0.88; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); })();

  // ---------- primitive ----------
  function sky(c, a, b, d) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(-200, -200, W + 400, H + 400); }
  function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, C(col[0], col[1], col[2], a)); g.addColorStop(0.35, C(col[0], col[1], col[2], a * 0.38)); g.addColorStop(1, C(col[0], col[1], col[2], 0)); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  function stars(c, t, a = 1, dx = 0) { for (const s of STARS) { const tw = 0.55 + 0.45 * Math.sin(t * s.f + s.p); const x = ((s.x + dx * (0.3 + s.r * 0.1)) % W + W) % W; c.fillStyle = C(255, 244, 222, a * s.a * tw); c.beginPath(); c.arc(x, s.y, s.r, 0, TAU); c.fill(); if (s.r > 2.4) glow(c, x, s.y, 16, CREAM, 0.22 * a * tw); } }
  function moon(c, x, y, r, a = 1) { glow(c, x, y, r * 4.2, [255, 226, 180], 0.2 * a); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, C(255, 246, 224, a)); g.addColorStop(1, C(236, 206, 150, a)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = C(190, 150, 96, 0.16 * a); for (const [dx, dy, rr] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.3], [0.1, -0.45, 0.13]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr * r, 0, TAU); c.fill(); } }
  function snow(c, t, k = 1, wind = 20, a = 0.85) { const n = Math.floor(SNOW.length * clamp(k, 0, 1)); for (let i = 0; i < n; i++) { const s = SNOW[i]; const y = ((s.y + s.v * t * (1 + Math.abs(wind) / 160)) % H + H) % H; const x = ((s.x + wind * t * s.d + Math.sin(t * 0.9 + s.p) * 18) % W + W) % W; c.fillStyle = C(236, 240, 255, a * s.d); if (Math.abs(wind) > 120) { const an = Math.atan2(s.v * 1.6, wind), L = 6 + s.r * 6 * s.d; c.strokeStyle = C(236, 240, 255, a * s.d * s.d * 0.42); c.lineWidth = 0.7 + s.r * 0.45; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(an) * L, y - Math.sin(an) * L); c.stroke(); } else { c.beginPath(); c.arc(x, y, s.r, 0, TAU); c.fill(); } }
    for (let i = 0; i < 9 * k; i++) { const s = SNOW[i * 7 + 3]; const y = ((s.y + s.v * 1.7 * t) % (H + 200) + H + 200) % (H + 200) - 100, x = ((s.x * 1.3 + wind * 1.4 * t + Math.sin(t * 0.6 + s.p) * 40) % (W + 200) + W + 200) % (W + 200) - 100; glow(c, x, y, 26 + s.r * 9, [226, 232, 255], 0.16 * a); } }
  function embers(c, t, x0, y0, w, h, a = 1) { for (const e of EMB) { const u = ((e.y + e.v * t) % 1 + 1) % 1; const x = x0 + (e.x - 0.5) * w * (0.5 + u) + Math.sin(t * 1.3 + e.p) * 20, y = y0 - u * h; const al = a * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + e.p)); c.fillStyle = C(255, 196, 120, al); c.beginPath(); c.arc(x, y, e.r * (1 - u * 0.5), 0, TAU); c.fill(); if (e.r > 3.4) glow(c, x, y, 14, AMBER, 0.25 * al); } }
  function mountains(c, baseY, dx, cols) { RIDGES.forEach((rd, i) => { const y0 = baseY + i * 120, step = (W + 400) / (rd.length - 1), ox = -200 + dx * (0.2 + i * 0.25); c.fillStyle = cols[i]; c.beginPath(); c.moveTo(-10, H); for (let k = 0; k < rd.length; k++) c.lineTo(ox + k * step, y0 + rd[k] * (1.5 - i * 0.3)); c.lineTo(W + 10, H); c.closePath(); c.fill(); }); }
  function pine(c, x, y, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - h); for (let i = 0; i < 4; i++) { const yy = y - h + (i + 1) * h / 4.4, ww = (i + 1.2) * h / 13; c.lineTo(x + ww, yy); c.lineTo(x + ww * 0.45, yy - h * 0.035); } c.lineTo(x + h * 0.03, y - h * 0.08); c.lineTo(x + h * 0.03, y); c.lineTo(x - h * 0.03, y); c.lineTo(x - h * 0.03, y - h * 0.08); for (let i = 3; i >= 0; i--) { const yy = y - h + (i + 1) * h / 4.4, ww = (i + 1.2) * h / 13; c.lineTo(x - ww * 0.45, yy - h * 0.035); c.lineTo(x - ww, yy); } c.closePath(); c.fill(); }
  function archWin(c, x, y, w, h) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.closePath(); }
  function smoke(c, t, x, y, a, s = 1) { for (let i = 0; i < 7; i++) { const u = ((t * 0.16 + i / 7) % 1 + 1) % 1; const q = Math.min(s, 1.5); c.fillStyle = C(170, 180, 214, a * 0.085 * (1 - u)); c.beginPath(); c.arc(x + Math.sin(u * 5 + i) * 14 * q + u * 60 * q, y - u * 230 * q, (8 + u * 26) * q, 0, TAU); c.fill(); } }
  // casa: x,y = centro della base; lit 0..1 accende la finestra
  function house(c, t, x, y, s, lit, col, o = {}) {
    const w = (o.w || 100) * s, h = (o.h || 80) * s, rf = (o.roof || 50) * s;
    c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h); c.lineTo(x - w / 2 - 10 * s, y - h); c.lineTo(x, y - h - rf); c.lineTo(x + w / 2 + 10 * s, y - h); c.lineTo(x + w / 2, y - h); c.lineTo(x + w / 2, y); c.closePath(); c.fill();
    c.fillRect(x + w * 0.2, y - h - rf * 0.95, 14 * s, rf * 0.7);
    c.fillStyle = C(236, 240, 255, 0.16); c.beginPath(); c.moveTo(x - w / 2 - 10 * s, y - h); c.lineTo(x, y - h - rf); c.lineTo(x + w / 2 + 10 * s, y - h); c.lineTo(x + w / 2 + 2 * s, y - h); c.lineTo(x, y - h - rf + 10 * s); c.lineTo(x - w / 2 - 2 * s, y - h); c.closePath(); c.fill();
    const wy = y - h * 0.3, ww = w * 0.24, wh = h * 0.46, fl = 0.86 + 0.14 * Math.sin(t * 7 + x);
    archWin(c, x - w * 0.14, wy, ww, wh); c.fillStyle = lit > 0 ? C(255, lerp(150, 196, lit), lerp(70, 110, lit), lit * fl) : C(52, 70, 118, 0.55); c.fill();
    if (lit > 0.02) { glow(c, x - w * 0.14, wy - wh / 2, 70 * s * lit, AMBER, 0.5 * lit * fl); smoke(c, t + x, x + w * 0.2 + 7 * s, y - h - rf * 0.95, lit, s); }
    if (o.door) { archWin(c, x + w * 0.24, y, w * 0.2, h * 0.6); c.fillStyle = C(3, 4, 12, 0.9); c.fill(); }
  }
  // glifi (stesse geometrie del motore reel_deep.py, casella 100x100) con disegno progressivo k 0..1
  const GL = {
    saturno: (c) => { c.moveTo(34, 8); c.lineTo(34, 60); c.moveTo(22, 22); c.lineTo(46, 22); c.moveTo(34, 46); c.bezierCurveTo(52, 34, 74, 42, 70, 62); c.bezierCurveTo(68, 74, 58, 82, 50, 92); },
    ariete: (c) => { c.moveTo(50, 90); c.lineTo(50, 40); c.bezierCurveTo(50, 10, 20, 10, 20, 36); c.moveTo(50, 40); c.bezierCurveTo(50, 10, 80, 10, 80, 36); },
    toro: (c) => { c.moveTo(72, 64); c.arc(50, 64, 22, 0, TAU); c.moveTo(22, 14); c.bezierCurveTo(30, 44, 70, 44, 78, 14); },
    gemelli: (c) => { c.moveTo(36, 22); c.lineTo(36, 78); c.moveTo(64, 22); c.lineTo(64, 78); c.moveTo(20, 14); c.quadraticCurveTo(50, 28, 80, 14); c.moveTo(20, 86); c.quadraticCurveTo(50, 72, 80, 86); },
    cancro: (c) => { c.moveTo(40, 38); c.arc(30, 38, 10, 0, TAU); c.moveTo(80, 62); c.arc(70, 62, 10, 0, TAU); c.moveTo(20, 36); c.bezierCurveTo(26, 14, 62, 12, 84, 30); c.moveTo(80, 64); c.bezierCurveTo(74, 86, 38, 88, 16, 70); },
    leone: (c) => { c.moveTo(44, 60); c.arc(32, 60, 12, 0, TAU); c.moveTo(42, 54); c.bezierCurveTo(36, 16, 80, 14, 76, 46); c.bezierCurveTo(74, 64, 62, 74, 70, 86); c.bezierCurveTo(74, 92, 82, 90, 86, 82); },
    vergine: (c) => { c.moveTo(16, 22); c.lineTo(16, 80); c.moveTo(16, 34); c.bezierCurveTo(22, 18, 38, 18, 38, 34); c.lineTo(38, 80); c.moveTo(38, 34); c.bezierCurveTo(44, 18, 60, 18, 60, 34); c.lineTo(60, 72); c.bezierCurveTo(60, 88, 74, 92, 84, 82); c.moveTo(60, 50); c.bezierCurveTo(84, 42, 88, 68, 58, 90); },
    bilancia: (c) => { c.moveTo(14, 84); c.lineTo(86, 84); c.moveTo(14, 66); c.lineTo(34, 66); c.bezierCurveTo(24, 28, 76, 28, 66, 66); c.lineTo(86, 66); },
    scorpione: (c) => { c.moveTo(14, 22); c.lineTo(14, 78); c.moveTo(14, 34); c.bezierCurveTo(20, 18, 36, 18, 36, 34); c.lineTo(36, 78); c.moveTo(36, 34); c.bezierCurveTo(42, 18, 58, 18, 58, 34); c.lineTo(58, 70); c.bezierCurveTo(58, 86, 74, 88, 86, 72); c.moveTo(72, 70); c.lineTo(86, 72); c.lineTo(88, 86); },
    sagittario: (c) => { c.moveTo(20, 82); c.lineTo(80, 20); c.moveTo(50, 20); c.lineTo(80, 20); c.lineTo(80, 50); c.moveTo(30, 46); c.lineTo(56, 72); },
    capricorno: (c) => { c.moveTo(14, 24); c.lineTo(30, 64); c.lineTo(42, 26); c.bezierCurveTo(52, 50, 56, 70, 50, 84); c.moveTo(80, 74); c.arc(67, 74, 13, 0, TAU); c.moveTo(50, 84); c.bezierCurveTo(50, 62, 76, 56, 80, 72); },
    acquario: (c) => { for (const y of [40, 66]) { c.moveTo(12, y); c.lineTo(28, y - 13); c.lineTo(44, y); c.lineTo(58, y - 13); c.lineTo(74, y); c.lineTo(88, y - 13); } },
    pesci: (c) => { c.moveTo(24, 14); c.bezierCurveTo(42, 34, 42, 66, 24, 86); c.moveTo(76, 14); c.bezierCurveTo(58, 34, 58, 66, 76, 86); c.moveTo(22, 50); c.lineTo(78, 50); },
  };
  const SIGNS = ['ariete', 'toro', 'gemelli', 'cancro', 'leone', 'vergine', 'bilancia', 'scorpione', 'sagittario', 'capricorno', 'acquario', 'pesci'];
  function glyph(c, name, cx, cy, size, col, a = 1, k = 1, lw = 7) {
    if (a <= 0 || k <= 0) return; const s = size / 100; c.save(); c.translate(cx - 50 * s, cy - 50 * s); c.scale(s, s);
    c.strokeStyle = C(col[0], col[1], col[2], a); c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
    if (k < 1) { c.setLineDash([420 * k, 900]); }
    c.beginPath(); GL[name](c); c.stroke(); c.restore();
  }
  // ruota del tema: fascia zodiacale che gira, 12 case fisse, casa evidenziata. reveal 0..1 la traccia, hi 0..1 accende la casa
  function houseAng(n) { return [(180 - (n - 1) * 30) * D, (180 - n * 30) * D]; }
  function housePos(cx, cy, R, n, f = 0.5) { const a = (180 - (n - 0.5) * 30) * D; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; }
  function wheel(c, t, cx, cy, R, o) {
    const rv = o.reveal === undefined ? 1 : o.reveal, a = (o.alpha === undefined ? 1 : o.alpha), hi = o.hi || 0, n = o.house || 4, rot = t * 0.05 + (o.rot || 0);
    if (a <= 0) return; c.save(); c.lineCap = 'round';
    glow(c, cx, cy, R * 1.5, [90, 110, 210], 0.14 * a);
    const r1 = R, r2 = R * 0.84, r3 = R * 0.8, r4 = R * 0.3;
    const ring = (r, lw, al) => { c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], al * a); c.lineWidth = lw; c.beginPath(); c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * eout(rv)); c.stroke(); };
    ring(r1, 3.4, 0.95); ring(r1 + 12, 1.2, 0.5); ring(r2, 2, 0.8); ring(r3, 1.2, 0.45); ring(r4, 2, 0.7);
    const sA = clamp(rv * 1.6 - 0.5) * a;
    // fascia dei segni (gira)
    for (let i = 0; i < 12; i++) { const ang = rot + i * 30 * D; c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.7 * sA); c.lineWidth = 2; c.beginPath(); c.moveTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2); c.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); c.stroke(); const am = ang - 15 * D, rm = (r1 + r2) / 2; glyph(c, SIGNS[i], cx + Math.cos(am) * rm, cy + Math.sin(am) * rm, R * 0.105, CREAM, 0.9 * sA, 1, 8); }
    for (let i = 0; i < 72; i++) { const ang = rot + i * 5 * D; c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.4 * sA); c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + Math.cos(ang) * (r1 + 4), cy + Math.sin(ang) * (r1 + 4)); c.lineTo(cx + Math.cos(ang) * (r1 + 12), cy + Math.sin(ang) * (r1 + 12)); c.stroke(); }
    // casa evidenziata
    if (hi > 0) { const [a0, a1] = houseAng(n); const g = c.createRadialGradient(cx, cy, r4, cx, cy, r3); g.addColorStop(0, C(255, 170, 80, 0.12 * hi * a)); g.addColorStop(1, C(255, 178, 92, 0.5 * hi * a)); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r3, a1, a0); c.arc(cx, cy, r4, a0, a1, true); c.closePath(); c.fill(); const [hx, hy] = housePos(cx, cy, R, n, 0.56); glow(c, hx, hy, R * 0.5, AMBER, 0.3 * hi * a * (0.85 + 0.15 * Math.sin(t * 2.2))); }
    // cuspidi e numeri delle case (fisse)
    c.font = `${Math.round(R * 0.075)}px Gloock`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const ang = (180 - (i - 1) * 30) * D, ax = (i - 1) % 3 === 0; c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], (ax ? 0.9 : 0.42) * sA); c.lineWidth = ax ? 2.6 : 1.3; c.beginPath(); c.moveTo(cx + Math.cos(ang) * r4, cy + Math.sin(ang) * r4); c.lineTo(cx + Math.cos(ang) * r3, cy + Math.sin(ang) * r3); c.stroke(); const [nx, ny] = housePos(cx, cy, R, i, 0.37); c.fillStyle = i === n && hi > 0 ? C(255, 226, 170, sA) : C(CREAM[0], CREAM[1], CREAM[2], 0.5 * sA); c.fillText(String(i), nx, ny); }
    c.restore();
  }
  // ---------- figure d'ombra (piedi in 0,0, altezza ~380) ----------
  function cut(c, col, a) { c.strokeStyle = C(col[0], col[1], col[2], a); c.fillStyle = C(col[0], col[1], col[2], a); }
  function mason(c, t, x, y, s, o = {}) {
    const f = o.face || 1, sit = o.sit || 0, arm = o.arm === undefined ? 60 * D : o.arm, warm = o.warm || 0, br = Math.sin(t * 1.4) * 0.012;
    c.save(); c.translate(x, y); c.scale(s * f, s * (1 + br)); c.rotate((o.lean || 0) * D);
    const hh = lerp(1, 0.58, sit); c.save(); c.scale(lerp(1, 1.22, sit), hh);
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(-62, -268); c.bezierCurveTo(-40, -294, 40, -294, 62, -268); c.bezierCurveTo(74, -180, 96, -70, 90, 0); c.lineTo(-88, 0); c.bezierCurveTo(-92, -90, -76, -190, -62, -268); c.closePath(); c.fill();
    c.strokeStyle = C(255, 190, 120, 0.2 + 0.5 * warm); c.lineWidth = 3; c.stroke();
    cut(c, AMBER, 0.55 + 0.4 * warm); c.lineWidth = 4; c.beginPath(); c.moveTo(-76, -150); c.quadraticCurveTo(0, -136, 82, -150); c.stroke();
    for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-66 + i * 23, -22, 4, 0, TAU); c.fill(); }
    for (let i = 0; i < 3; i++) { const yy = -236 + i * 30; c.beginPath(); c.moveTo(0, yy - 8); c.lineTo(7, yy); c.lineTo(0, yy + 8); c.lineTo(-7, yy); c.closePath(); c.fill(); }
    c.restore();
    const hy = -322 * hh - (1 - hh) * 26; c.save(); c.translate(6, hy); c.rotate((o.head || 0) * D);
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-14, 28); c.lineTo(42, 8); c.lineTo(26, 66); c.closePath(); c.fill();           // barba
    c.beginPath(); c.moveTo(36, -10); c.lineTo(54, 4); c.lineTo(36, 10); c.closePath(); c.fill();             // naso
    c.beginPath(); c.moveTo(-44, -14); c.bezierCurveTo(-40, -58, 34, -62, 44, -22); c.lineTo(64, -18); c.lineTo(64, -10); c.lineTo(-44, -10); c.closePath(); c.fill(); // berretto
    cut(c, AMBER, 0.5 + 0.4 * warm); c.lineWidth = 3; c.beginPath(); c.moveTo(-40, -16); c.lineTo(46, -16); c.stroke();
    c.restore();
    if (!o.noarm) { const sx = 30, sy = -250 * hh, ex = sx + Math.cos(arm) * 118, ey = sy + Math.sin(arm) * 118; c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 27; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.stroke();
      if (o.hammer) { const ha = arm + 62 * D, hx = ex + Math.cos(ha) * 96, hy2 = ey + Math.sin(ha) * 96; c.lineWidth = 9; c.beginPath(); c.moveTo(ex, ey); c.lineTo(hx, hy2); c.stroke(); c.save(); c.translate(hx, hy2); c.rotate(ha); c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(-14, -30, 30, 60); c.restore(); }
      if (o.stone) { c.fillStyle = C(34, 38, 66); c.strokeStyle = C(255, 190, 120, 0.4); c.lineWidth = 2; c.beginPath(); c.rect(ex - 6, ey - 26, 62, 42); c.fill(); c.stroke(); } }
    c.restore();
  }
  function child(c, t, x, y, s, o = {}) {
    const f = o.face || -1, sit = o.sit || 0, la = o.lantern === undefined ? 1 : o.lantern, br = Math.sin(t * 1.9 + 1) * 0.014;
    c.save(); c.translate(x, y); c.scale(s * -f, s * (1 + br)); c.rotate((o.lean || 0) * D);
    const hh = lerp(1, 0.64, sit); c.save(); c.scale(lerp(1, 1.18, sit), hh);
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(4, -256); c.bezierCurveTo(-34, -246, -46, -200, -40, -168); c.bezierCurveTo(-50, -110, -62, -50, -64, 0); c.lineTo(64, 0); c.bezierCurveTo(60, -60, 52, -120, 42, -170); c.bezierCurveTo(48, -210, 36, -250, 4, -256); c.closePath(); c.fill();
    c.strokeStyle = C(255, 190, 120, 0.25 + 0.4 * (o.warm || 0)); c.lineWidth = 3; c.stroke();
    c.beginPath(); c.moveTo(8, -256); c.lineTo(40, -274); c.lineTo(30, -236); c.closePath(); c.fill();           // punta del cappuccio
    c.beginPath(); c.moveTo(-40, -206); c.lineTo(-56, -194); c.lineTo(-40, -186); c.closePath(); c.fill();        // naso
    cut(c, AMBER, 0.6 + 0.3 * (o.warm || 0)); for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-50 + i * 20, -18, 3.4, 0, TAU); c.fill(); }
    c.lineWidth = 3.4; c.beginPath(); c.moveTo(-42, -168); c.quadraticCurveTo(0, -156, 42, -170); c.stroke();
    c.restore();
    if (la > 0) { const sy = -150 * hh; c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineCap = 'round'; c.lineWidth = 16; c.beginPath(); c.moveTo(-20, sy); c.lineTo(-74, sy - 22); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(-64, sy - 6); c.lineTo(-116, sy - 96); c.stroke();
      const sw = Math.sin(t * 2.1) * 5, lx = -116 + sw, ly = sy - 96; c.lineWidth = 3; c.beginPath(); c.moveTo(-116, ly); c.lineTo(lx, ly + 26); c.stroke();
      const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3); glow(c, lx, ly + 52, 250 * la * fl, AMBER, 0.5 * la); c.fillStyle = C(255, 206, 130, la); c.beginPath(); c.roundRect(lx - 17, ly + 26, 34, 50, 8); c.fill(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(lx, ly + 26); c.lineTo(lx, ly + 76); c.stroke(); glow(c, lx, ly + 52, 50, [255, 240, 200], 0.8 * la * fl); }
    c.restore();
  }
  function flame(c, t, x, y, s, a = 1) {
    if (a <= 0) return; const layers = [[1, [255, 120, 50], 0], [0.72, [255, 176, 70], 1.7], [0.42, [255, 236, 170], 3.1]];
    glow(c, x, y - 70 * s, 420 * s, [255, 150, 70], 0.42 * a * (0.9 + 0.1 * Math.sin(t * 11)));
    for (const [k, col, ph] of layers) for (let j = -1; j <= 1; j++) { const w = (44 - Math.abs(j) * 12) * s * k, h = (190 - Math.abs(j) * 60) * s * k * (0.86 + 0.14 * Math.sin(t * 8.2 + j * 2 + ph)), ox = j * 40 * s * k + Math.sin(t * 6.1 + j + ph) * 7 * s, tip = Math.sin(t * 4.7 + j * 1.9 + ph) * 22 * s * k; c.fillStyle = C(col[0], col[1], col[2], a * 0.92); c.beginPath(); c.moveTo(x + ox - w, y); c.bezierCurveTo(x + ox - w * 1.2, y - h * 0.5, x + ox - w * 0.2 + tip, y - h * 0.7, x + ox + tip, y - h); c.bezierCurveTo(x + ox + w * 0.2 + tip * 0.4, y - h * 0.7, x + ox + w * 1.2, y - h * 0.5, x + ox + w, y); c.closePath(); c.fill(); }
  }
  // focolare ad arco in pietra: built 0..1 = conci posati, fire 0..1
  function hearth(c, t, x, y, s, built, fire, o = {}) {
    const w = 190 * s, h = 250 * s, th = 62 * s, N = 9, warm = o.warm || 0;
    const stoneCol = (i) => C(lerp(30, 86, warm) + (i % 3) * 5, lerp(34, 56, warm) + (i % 2) * 4, lerp(62, 48, warm));
    c.lineWidth = 2.2; c.strokeStyle = C(255, 200, 130, 0.25 + 0.45 * warm);
    const blocks = []; for (let i = 0; i < 4; i++) { blocks.push(['L', i]); blocks.push(['R', i]); } for (let i = 0; i < N; i++) blocks.push(['A', i]);
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 16, 9, 15, 10, 14, 11, 13, 12]; // chiave di volta per ultima
    const total = order.length;
    order.forEach((bi, k) => { const u = clamp(built * total - k); if (u <= 0) return; const [kind, i] = blocks[bi]; const drop = (1 - eout(u)) * -70 * s; c.save(); c.globalAlpha = clamp(u * 2); c.translate(0, drop); c.fillStyle = stoneCol(bi); c.beginPath();
      if (kind === 'A') { const a0 = Math.PI + (i / N) * Math.PI, a1 = Math.PI + ((i + 1) / N) * Math.PI, g = 0.012; c.arc(x, y - h, w, a0 + g, a1 - g); c.arc(x, y - h, w + th, a1 - g, a0 + g, true); }
      else { const bx = kind === 'L' ? x - w - th : x + w, by = y - (i + 1) * h / 4; c.rect(bx + 2, by + 2, th - 4, h / 4 - 4); }
      c.closePath(); c.fill(); c.stroke(); c.restore(); });
    c.fillStyle = C(2, 3, 9, (o.open === false ? 0 : 0.92) * clamp(built * 3)); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.arc(x, y - h, w, Math.PI, 0); c.lineTo(x + w, y); c.closePath(); c.fill();
    if (fire > 0) { const g = c.createRadialGradient(x, y - 40 * s, 10, x, y - 60 * s, w * 1.5); g.addColorStop(0, C(255, 150, 60, 0.75 * fire)); g.addColorStop(1, C(120, 30, 10, 0)); c.save(); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.arc(x, y - h, w, Math.PI, 0); c.lineTo(x + w, y); c.closePath(); c.clip(); c.fillStyle = g; c.fillRect(x - w, y - h - w, w * 2, h + w); c.restore(); c.fillStyle = C(INK[0], INK[1], INK[2]); for (const [dx, an] of [[-50, -0.25], [0, 0.12], [50, 0.3]]) { c.save(); c.translate(x + dx * s, y - 14 * s); c.rotate(an); c.fillRect(-70 * s, -11 * s, 140 * s, 22 * s); c.restore(); } flame(c, t, x, y - 22 * s, s * 1.05 * fire, fire); }
  }
  function outline(c, t, x, y, s, k, a) { if (k <= 0 || a <= 0) return; const w = 190 * s, h = 250 * s; c.save(); c.setLineDash([14, 18]); c.lineDashOffset = -t * 30; c.strokeStyle = C(255, 214, 140, 0.75 * a); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.arc(x, y - h, w, Math.PI, Math.PI + Math.PI * clamp(k)); if (k >= 1) c.lineTo(x + w, y); c.stroke(); c.restore(); }
  function interior(c, t, warm, o = {}) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C(lerp(10, 58, warm), lerp(13, 26, warm), lerp(34, 18, warm))); g.addColorStop(0.7, C(lerp(18, 142, warm), lerp(24, 70, warm), lerp(56, 34, warm))); g.addColorStop(1, C(lerp(6, 30, warm), lerp(7, 12, warm), lerp(18, 10, warm))); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = C(lerp(120, 255, warm), lerp(140, 190, warm), lerp(210, 120, warm), 0.09 + 0.05 * warm); c.lineWidth = 2;
    for (let r = 0; r < 12; r++) { const y = 150 + r * 100; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let k = -1; k < 7; k++) { const x = k * 190 + (r % 2) * 95; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 100); c.stroke(); } }
    // finestra con la neve
    const wx = o.winX || 210, wy = 760; archWin(c, wx, wy, 170, 300); c.fillStyle = C(22, 32, 74); c.fill(); c.save(); archWin(c, wx, wy, 170, 300); c.clip(); for (let i = 0; i < 60; i++) { const s = SNOW[i]; const y = ((s.y * 0.2 + s.v * t * 0.6) % 320) + wy - 310, x = wx - 90 + ((s.x + t * 24) % 180); c.fillStyle = C(230, 236, 255, 0.7 * s.d); c.beginPath(); c.arc(x, y, s.r * 0.8, 0, TAU); c.fill(); } c.restore(); archWin(c, wx, wy, 170, 300); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 12; c.stroke(); c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy - 300); c.moveTo(wx - 85, wy - 130); c.lineTo(wx + 85, wy - 130); c.lineWidth = 7; c.stroke();
    // pavimento
    const fy = 1250; const fg = c.createLinearGradient(0, fy, 0, H); fg.addColorStop(0, C(lerp(8, 40, warm), lerp(9, 16, warm), lerp(22, 12, warm))); fg.addColorStop(1, C(3, 3, 9)); c.fillStyle = fg; c.fillRect(0, fy, W, H - fy); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.3 + 0.3 * warm); c.lineWidth = 3; c.beginPath(); c.moveTo(0, fy); c.lineTo(W, fy); c.stroke();
  }
  // radici d'oro che crescono sotto l'Imum Coeli
  const ROOTS = (function () { const r = rng(77), segs = []; function grow(x, y, a, len, w, d, t0) { if (d > 5 || len < 16) return; const n = 5; let px = x, py = y, t = t0; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.5; const nx = px + Math.cos(a) * len / n, ny = py + Math.sin(a) * len / n; segs.push([px, py, nx, ny, w * (1 - i / n * 0.3), t, t + 0.05]); px = nx; py = ny; t += 0.05; } const k = d < 2 ? 3 : 2; for (let j = 0; j < k; j++) grow(px, py, a + (j - (k - 1) / 2) * (0.75 + r() * 0.3), len * (0.66 + r() * 0.14), w * 0.62, d + 1, t); } grow(0, 0, Math.PI / 2, 150, 9, 0, 0); const mx = Math.max(...segs.map((s) => s[6])); segs.forEach((s) => { s[5] /= mx; s[6] /= mx; }); return segs; })();
  function roots(c, x, y, s, k, a = 1) { if (k <= 0 || a <= 0) return; c.lineCap = 'round'; for (const [x0, y0, x1, y1, w, t0, t1] of ROOTS) { const u = clamp((k - t0) / (t1 - t0)); if (u <= 0) continue; c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], a * (0.45 + 0.5 * w / 9)); c.lineWidth = Math.max(1.1, w * s * 0.8); c.beginPath(); c.moveTo(x + x0 * s, y + y0 * s); c.lineTo(x + lerp(x0, x1, u) * s, y + lerp(y0, y1, u) * s); c.stroke(); } }
  function nightSky(c, t, dx = 0, a = 1) { sky(c, C(6, 8, 26), C(16, 22, 62), C(30, 34, 86)); stars(c, t, a, dx); }

  // ---------- scene (s = secondi dall'inizio della scena, d = durata) ----------
  const WC = [540, 850, 400];
  const S = {
    hook(c, t, s, d) {
      nightSky(c, t, -s * 6);
      const zoom = ease(prog(s, d - 1.6, d + 0.3)); const [hx, hy] = housePos(WC[0], WC[1], WC[2], 4, 0.56);
      c.save(); const z = 1 + zoom * 3.2; c.translate(lerp(WC[0], 540, zoom), lerp(WC[1], 860, zoom)); c.scale(z, z); c.translate(-lerp(WC[0], hx, zoom), -lerp(WC[1], hy, zoom));
      const hi = ease(prog(s, cap('hook', 0) + 0.9, cap('hook', 0) + 2.0));
      wheel(c, t, WC[0], WC[1], WC[2], { reveal: prog(s, -0.2, 1.5), hi, house: 4 });
      const k = prog(s, 0.25, 1.5), mv = ease(prog(s, cap('hook', 0) + 0.8, cap('hook', 0) + 2.1));
      glyph(c, 'saturno', lerp(WC[0], hx, mv), lerp(WC[1], hy, mv), lerp(170, 92, mv), [255, 226, 160], 1, k, lerp(6, 8, mv));
      c.restore();
    },
    valley(c, t, s, d) {
      const pan = s * 16; nightSky(c, t, -pan * 0.4); moon(c, 230, 400, 92);
      mountains(c, 760, -pan * 0.5, [C(26, 32, 82), C(18, 22, 60), C(11, 13, 38)]);
      for (let i = 0; i < 9; i++) pine(c, ((i * 163 + 60 - pan * 0.7) % 1300 + 1300) % 1300 - 110, 1100 + Math.sin(i * 2.1) * 40, 120 + (i % 3) * 36, C(9, 11, 30));
      // il villaggio: le finestre si accendono a ogni colpo di martello
      const beat = 1.05; VILLAGE.forEach((v, i) => { const on = ease(prog(s, 0.4 + v.on * (d - 3.2), 0.4 + v.on * (d - 3.2) + 0.5)); house(c, t, v.x * 1.25 - pan + 240, 1130 + v.y, 1.38, on, C(8, 10, 27), v); });
      c.fillStyle = C(5, 6, 16); c.beginPath(); c.moveTo(0, H); c.lineTo(0, 1250); c.bezierCurveTo(300, 1200, 760, 1290, W, 1230); c.lineTo(W, H); c.closePath(); c.fill();
      const ph = (s % beat) / beat, strike = ph < 0.72 ? ease(ph / 0.72) * -1 : -1 + eout((ph - 0.72) / 0.1) * 1.25; const arm = (-38 + strike * 62) * D;
      hearth(c, t, 730, 1262, 0.62, clamp(0.3 + s / d * 0.75), 0, { open: false, warm: 0.2 });
      mason(c, t, 400, 1262, 0.92, { arm: arm - 10 * D, hammer: true, lean: 2 });
      if (ph > 0.8 && ph < 0.98) { const u = (ph - 0.8) / 0.18; for (let i = 0; i < 7; i++) { const an = -Math.PI / 2 + (i - 3) * 0.4; c.fillStyle = C(255, 214, 150, 1 - u); c.beginPath(); c.arc(588 + Math.cos(an) * u * 70, 1010 + Math.sin(an) * u * 70, 4 * (1 - u) + 1, 0, TAU); c.fill(); } glow(c, 588, 1010, 90, AMBER, 0.5 * (1 - u)); }
      snow(c, t, 0.45, 18, 0.7);
    },
    dark(c, t, s, d) {
      const z = 1 + ease(prog(s, 0, d)) * 0.34; nightSky(c, t, -s * 4); moon(c, 820, 330, 70, 0.9);
      c.save(); c.translate(540, 980); c.scale(z, z); c.translate(-540, -980);
      mountains(c, 700, 60, [C(26, 32, 82), C(18, 22, 60), C(11, 13, 38)]);
      // la valle accesa, lontana
      for (let i = 0; i < 26; i++) { const r = rng(300 + i), x = r() * W, y = 930 + r() * 250, fl = 0.7 + 0.3 * Math.sin(t * 3 + i); glow(c, x, y, 26 + r() * 22, AMBER, 0.55 * fl); c.fillStyle = C(255, 210, 140, 0.9 * fl); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
      c.fillStyle = C(6, 7, 19); c.beginPath(); c.moveTo(-200, H); c.lineTo(-200, 1330); c.bezierCurveTo(200, 1100, 420, 1010, 560, 1010); c.bezierCurveTo(760, 1010, 980, 1180, 1300, 1310); c.lineTo(1300, H); c.closePath(); c.fill();
      pine(c, 250, 1160, 190, C(6, 7, 19)); pine(c, 880, 1150, 150, C(6, 7, 19));
      house(c, t, 560, 1016, 2.5, 0, C(9, 11, 28), { w: 116, h: 92, roof: 62, door: true });
      // l'uomo alla finestra, in controluce freddo
      const hs = ease(prog(s, cap('dark', 2) - 0.6, cap('dark', 2) + 0.6)); if (hs > 0) { c.save(); archWin(c, 560 - 116 * 2.5 * 0.14, 1016 - 92 * 2.5 * 0.3, 116 * 2.5 * 0.24, 92 * 2.5 * 0.46); c.clip(); c.globalAlpha = hs; mason(c, t, 519, 1012, 0.3, { noarm: true }); c.restore(); }
      c.restore(); snow(c, t, 0.55, 26, 0.75);
    },
    storm(c, t, s, d) {
      sky(c, C(8, 10, 28), C(16, 20, 54), C(12, 14, 40));
      // muro della casa in primo piano
      c.fillStyle = C(9, 11, 28); c.fillRect(140, 380, 800, 900); c.beginPath(); c.moveTo(80, 390); c.lineTo(540, 120); c.lineTo(1000, 390); c.closePath(); c.fill();
      c.strokeStyle = C(150, 170, 230, 0.1); c.lineWidth = 2; for (let r = 0; r < 9; r++) { const y = 400 + r * 98; c.beginPath(); c.moveTo(140, y); c.lineTo(940, y); c.stroke(); for (let k = 0; k < 5; k++) { const x = 140 + k * 180 + (r % 2) * 90; if (x < 940) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 98); c.stroke(); } } }
      c.fillStyle = C(236, 240, 255, 0.2); c.beginPath(); c.moveTo(80, 390); c.lineTo(540, 120); c.lineTo(1000, 390); c.lineTo(972, 390); c.lineTo(540, 150); c.lineTo(108, 390); c.closePath(); c.fill();
      archWin(c, 300, 800, 130, 210); c.fillStyle = C(40, 56, 104, 0.6); c.fill();
      // porta: si apre dopo i colpi
      const tK = cap('storm', 2) - 1.25, open = ease(prog(s, tK + 0.85, tK + 1.9)); const dx = 640, dw = 250, dh = 520, dy = 1280;
      archWin(c, dx, dy, dw, dh); c.fillStyle = C(3, 4, 11); c.fill();
      if (open > 0) { c.save(); archWin(c, dx, dy, dw, dh); c.clip(); const g = c.createLinearGradient(0, dy - dh, 0, dy); g.addColorStop(0, C(20, 30, 70, open)); g.addColorStop(1, C(10, 14, 36, open)); c.fillStyle = g; c.fillRect(dx - dw / 2, dy - dh, dw, dh); c.globalAlpha = open; mason(c, t, dx + 10, dy, 1.02, { face: -1, noarm: true, head: -4 }); c.restore(); }
      c.save(); c.translate(dx - dw / 2, 0); c.scale(1 - open * 0.86, 1); c.translate(-(dx - dw / 2), 0); archWin(c, dx, dy, dw, dh); c.fillStyle = C(14, 17, 40); c.fill(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.4); c.lineWidth = 3; c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(dx - dw / 2 + i * dw / 4, dy); c.lineTo(dx - dw / 2 + i * dw / 4, dy - dh + 70); c.stroke(); } c.restore();
      archWin(c, dx, dy, dw + 26, dh + 16); c.strokeStyle = C(5, 6, 15); c.lineWidth = 22; c.stroke();
      c.fillStyle = C(5, 6, 16); c.fillRect(0, 1280, W, 700); c.fillStyle = C(236, 240, 255, 0.1); c.fillRect(0, 1280, W, 10);
      // la bambina arriva con la lanterna
      const walk = eout(prog(s, 0.2, tK + 0.1)), cx = lerp(-160, 372, walk), bob = Math.abs(Math.sin(s * 5.2)) * 8 * (1 - walk);
      child(c, t, cx, 1284 - bob, 0.98, { face: 1, lean: (1 - walk) * 5 });
      const kn = tK; for (let i = 0; i < 3; i++) { const u = prog(s, kn + i * 0.28, kn + i * 0.28 + 0.26); if (u > 0 && u < 1) { c.strokeStyle = C(255, 226, 170, (1 - u) * 0.9); c.lineWidth = 4; c.beginPath(); c.arc(dx - 60, 1020, 14 + u * 70, 0, TAU); c.stroke(); } }
      snow(c, t, 0.8, 230, 0.85); snow(c, t * 1.3 + 9, 0.35, 300, 0.5);
    },
    talk(c, t, s, d) {
      interior(c, t, 0, { winX: 180 });
      const gl = ease(prog(s, cap('talk', 3) - 0.3, cap('talk', 3) + 1.6));
      if (gl > 0) { outline(c, t, 540, 1250, 1, gl * 1.02, 1); glow(c, 540, 1040, 330 * gl, AMBER, 0.2 * gl); }
      const sp1 = prog(s, cap('talk', 0), cap('talk', 1)) > 0 && s < cap('talk', 2) ? 1 : 0, sp2 = s > cap('talk', 2) ? 1 : 0;
      mason(c, t, 250, 1252, 1.0, { noarm: false, arm: (82 - sp1 * 20 * Math.abs(Math.sin(s * 3))) * D, head: sp1 * Math.sin(s * 4) * 3 + 4, lean: 1 });
      child(c, t, 850, 1254, 1.02, { face: -1, lean: sp2 * Math.sin(s * 3) * 1.5, warm: 0.4 });
      const sh = c.createLinearGradient(0, 1250, 0, 1420); sh.addColorStop(0, C(0, 0, 0, 0.35)); sh.addColorStop(1, C(0, 0, 0, 0)); c.fillStyle = sh; c.fillRect(0, 1250, W, 170);
    },
    roots(c, t, s, d) { S._teach(c, t, s, d, 0); },
    trad(c, t, s, d) { S._teach(c, t, s + (sc.trad.start - sc.roots.start), d, 1); },
    _teach(c, t, s, d, part) {
      nightSky(c, t, -s * 5);
      const up = ease(prog(s, sc.trad.start - sc.roots.start - 0.2, sc.trad.start - sc.roots.start + 1.2));
      const cx = 540, cy = lerp(800, 620, up), R = lerp(370, 300, up);
      const ic = ease(prog(s, cap('roots', 1) - 0.2, cap('roots', 1) + 1.1)), rt = prog(s, cap('roots', 2), cap('roots', 2) + 5.5);
      roots(c, cx, cy + R + 14, lerp(1.0, 0.86, up), rt, lerp(1, 0.22, up));
      wheel(c, t, cx, cy, R, { reveal: prog(s, -0.5, 0.9), hi: ic, house: 4 });
      if (ic > 0) { c.strokeStyle = C(255, 226, 170, ic); c.lineWidth = 4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy + R * ic); c.stroke(); glow(c, cx, cy + R, 60 + 20 * Math.sin(t * 3), AMBER, 0.7 * ic); c.fillStyle = C(255, 236, 190, ic); c.beginPath(); c.arc(cx, cy + R, 9, 0, TAU); c.fill(); c.font = '40px Gloock'; c.textAlign = 'center'; c.fillStyle = C(255, 236, 190, ic * (1 - up)); c.fillText('IC', cx - 46, cy + R + 46); }
      const gk = prog(s, cap('roots', 5) - 0.1, cap('roots', 5) + 1.3); const [hx, hy] = housePos(cx, cy, R, 4, 0.58); glyph(c, 'saturno', hx, hy, R * 0.25, [255, 232, 176], 1, gk, 8); if (gk > 0) glow(c, hx, hy, R * 0.3, AMBER, 0.3 * gk);
    },
    inner(c, t, s, d) {
      nightSky(c, t, -s * 5 - 80);
      const cx = 540, cy = 560, gk = prog(s, -0.2, 1.1);
      glow(c, cx, cy, 380, [110, 120, 230], 0.16); glow(c, cx, cy, 240, AMBER, 0.14 + 0.05 * Math.sin(t * 1.7));
      // anello di Saturno che ruota, in filigrana
      c.save(); c.translate(cx, cy); c.rotate(-18 * D + Math.sin(t * 0.3) * 0.05); for (let i = 0; i < 3; i++) { c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], (0.6 - i * 0.16) * gk); c.lineWidth = 2.4 - i * 0.5; c.setLineDash(i === 1 ? [6, 12] : []); c.lineDashOffset = -t * 26; c.beginPath(); c.ellipse(0, 0, 250 + i * 26, 64 + i * 9, 0, 0, TAU); c.stroke(); } c.setLineDash([]); for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.256; c.fillStyle = C(255, 236, 190, 0.9 * gk); c.beginPath(); c.arc(Math.cos(a) * 276, Math.sin(a) * 73, 4.5, 0, TAU); c.fill(); } c.restore();
      glyph(c, 'saturno', cx, cy, 250, [255, 228, 164], 1, gk, 6.5);
      // «con le tue mani»: l'arco si costruisce, pietra su pietra
      const b = prog(s, cap('inner', 4), d - 0.4), ol = prog(s, cap('inner', 0) + 0.4, cap('inner', 0) + 2.2);
      outline(c, t, 540, 1410, 0.6, ol * 1.02, 1 - clamp(b * 1.3));
      hearth(c, t, 540, 1410, 0.6, b, 0, { warm: 0.25 });
    },
    lesson(c, t, s, d) {
      nightSky(c, t, -s * 5 - 160);
      const f = ease(prog(s, cap('lesson', 2) - 0.2, cap('lesson', 2) + 1.2));
      glow(c, 540, 1260, 660, AMBER, 0.1 + 0.2 * f);
      hearth(c, t, 540, 1410, 0.6, 1, f, { warm: 0.25 + 0.6 * f });
      embers(c, t, 540, 1270, 240, 800, f);
      glyph(c, 'saturno', 540, 360, 120, [255, 228, 164], 0.95, 1, 7);
    },
    fire(c, t, s, d) {
      const tF = cap('fire', 3), tE = cap('fire', 5) - 0.5, f = ease(prog(s, tF - 0.2, tF + 1.6)), ex = ease(prog(s, tE, tE + 1.1));
      if (ex < 1) {
        interior(c, t, f * 0.9, { winX: 180 });
        const bl = prog(s, cap('fire', 1) - 0.3, tF - 0.5), place = 0.5 - 0.5 * Math.cos(bl * Math.PI * 6), sit = ease(prog(s, tF + 0.2, tF + 1.8));
        hearth(c, t, 540, 1250, 1.0, bl, f, { warm: f });
        if (f > 0) embers(c, t, 540, 1150, 200, 700, f * 0.8);
        mason(c, t, lerp(250, 232, sit), 1252, 1.0, { arm: lerp(70, -40, place) * D * (1 - sit) + sit * 70 * D, stone: bl > 0 && bl < 1 && place < 0.8, sit, warm: f, head: sit * 6 });
        child(c, t, lerp(850, 842, sit), 1254, 1.02, { face: -1, sit, warm: f, lantern: 1 - f });
        const sh = c.createLinearGradient(0, 1250, 0, 1420); sh.addColorStop(0, C(0, 0, 0, 0.35)); sh.addColorStop(1, C(0, 0, 0, 0)); c.fillStyle = sh; c.fillRect(0, 1250, W, 170);
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); S._ext(o2, t, t - (sc.fire.start + tE)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { S._ext(c, t, t - (sc.fire.start + cap('fire', 5) - 0.5)); },
    // esterno finale: la casa che era buia ora è accesa; la camera si allontana e il cielo-ruota appare
    _ext(c, t, s) {
      const z = 1.34 - ease(prog(s, 0, 9)) * 0.4; nightSky(c, t, -s * 5);
      const wa = ease(prog(s, 2.2, 5)); if (wa > 0) wheel(c, t, 540, 560, 430, { alpha: 0.34 * wa, hi: 0.7, house: 4 });
      moon(c, 820, 330, 70, 0.9);
      c.save(); c.translate(540, 980); c.scale(z, z); c.translate(-540, -980);
      mountains(c, 700, 60, [C(26, 32, 82), C(18, 22, 60), C(11, 13, 38)]);
      for (let i = 0; i < 26; i++) { const r = rng(300 + i), x = r() * W, y = 930 + r() * 250, fl = 0.7 + 0.3 * Math.sin(t * 3 + i); glow(c, x, y, 26 + r() * 22, AMBER, 0.55 * fl); c.fillStyle = C(255, 210, 140, 0.9 * fl); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); }
      c.fillStyle = C(6, 7, 19); c.beginPath(); c.moveTo(-400, H + 300); c.lineTo(-400, 1400); c.bezierCurveTo(200, 1100, 420, 1010, 560, 1010); c.bezierCurveTo(760, 1010, 980, 1180, 1500, 1380); c.lineTo(1500, H + 300); c.closePath(); c.fill();
      pine(c, 250, 1160, 190, C(6, 7, 19)); pine(c, 880, 1150, 150, C(6, 7, 19));
      glow(c, 520, 950, 420, AMBER, 0.2);
      house(c, t, 560, 1016, 2.5, 1, C(9, 11, 28), { w: 116, h: 92, roof: 62, door: true });
      c.restore(); snow(c, t, 0.35, 14, 0.7);
    },
  };

  // ---------- finitura comune: cornice, grana, vignetta, velo per i sottotitoli ----------
  function finish(c, t) {
    const sg = c.createLinearGradient(0, 1380, 0, H); sg.addColorStop(0, C(4, 5, 14, 0)); sg.addColorStop(0.2, C(4, 5, 14, 0.7)); sg.addColorStop(1, C(3, 4, 11, 0.95)); c.fillStyle = sg; c.fillRect(0, 1380, W, H - 1380);
    const v = c.createRadialGradient(540, 860, 520, 540, 960, 1180); v.addColorStop(0, C(0, 0, 0, 0)); v.addColorStop(1, C(0, 0, 0, 0.62)); c.fillStyle = v; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.085; c.globalCompositeOperation = 'overlay'; const fr = Math.floor(t * 12); c.translate(-((fr * 97) % 270), -((fr * 53) % 270)); c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, W + 270, H + 270); c.restore();
    const a = 0.5 * ease(prog(t, 0.2, 1.6)); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], a); c.lineWidth = 2; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 1; c.strokeRect(46, 46, W - 92, H - 92);
    c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2], a * 1.4); for (const [x, y] of [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]]) { c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 12, y); c.lineTo(x, y + 12); c.lineTo(x - 12, y); c.closePath(); c.fill(); }
  }
  const order = TL.scenes.map((s) => s.id), STAGE = { valley: 1, dark: 1, storm: 1, talk: 1, fire: 1, cta: 1 };
  function scene(c, sc_, t) { c.save(); if (STAGE[sc_.id]) { c.translate(540, 60); c.scale(1.12, 1.12); c.translate(-540, -60); } S[sc_.id](c, t, t - sc_.start, sc_.end - sc_.start); c.restore(); }
  function draw(t) {
    let i = 0; while (i < order.length - 1 && t >= TL.scenes[i + 1].start) i++;
    const A = TL.scenes[i]; main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.clearRect(0, 0, W, H);
    scene(main, A, t);
    const B = TL.scenes[i + 1]; const hard = B && ((A.id === 'roots' && B.id === 'trad') || (A.id === 'fire' && B.id === 'cta'));
    if (B && !hard && t > A.end - X) { const k = ease((t - (A.end - X)) / X); octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = 1; octx.clearRect(0, 0, W, H); scene(octx, B, t); main.save(); main.globalAlpha = k; main.drawImage(off, 0, 0); main.restore(); }
    finish(main, t);
    const fo = prog(t, TL.total - 0.7, TL.total); if (fo > 0) { main.fillStyle = C(3, 4, 11, fo); main.fillRect(0, 0, W, H); }
  }
  window.__draw = draw;
})();
