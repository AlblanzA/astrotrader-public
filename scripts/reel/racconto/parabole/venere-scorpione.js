/* Parabola di Venere in Scorpione — «La pescatrice di perle».
   Mondo: il mare visto in sezione. In superficie è giorno, con la barca (che si vede anche da sotto, con la chiglia nell'acqua); scendendo il blu si fa sempre più scuro, fino al fondale con la grande conchiglia.
   Scene proprie: p1 la donna si tuffa dalla prua e scende lungo la fune, l'uomo in barca gliela tiene;
   p2 a ogni braccio di discesa tira la fune (un'onda di luce sale fino alla barca) e lui risponde con uno strappo (un'onda di luce scende): ogni volta;
   p3 a metà strada gli strappi si fanno deboli, il fiato finisce in una nuvola di bolle e lei risale; la camera scende nel buio fino alla conchiglia chiusa;
   p4 lascia stare la fune e scende in silenzio fino al fondo, la conchiglia si apre da sola e illumina il fondale, lei prende la perla, tira una volta sola e la fune la riporta su;
   p5 scende ancora nel buio, con la fune lenta e senza strappi, e la conchiglia si apre; cta la barca al tramonto vista in sezione, lei che porge la perla, la conchiglia aperta sul fondo.
   Motivo: la conchiglia che si chiude sulla perla e poi si apre da dentro, con la perla di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, glow, stars, chart, fig, o2, off2 } = A;
  const R = rng(818), SB = 2800, BX = 640, RXT = BX - 178, DS = 0.58, MS = 0.56, SX = 650, CAMB = SB - 1040, YB = SB - 160;
  const LT = [255, 226, 170], WARM = [255, 190, 120], PEARL = [255, 238, 228], AQUA = [150, 214, 240], NIGHT = [2, 3, 10];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const hash = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
  // il colore dell'acqua a ogni profondità (Y = 0 in superficie, SB sul fondo)
  const DEEP = [[0, [50, 124, 182]], [420, [26, 76, 146]], [1100, [12, 34, 94]], [1900, [6, 16, 52]], [SB, [4, 9, 30]]];
  function colAt(Y) { Y = clamp(Y, 0, SB); for (let i = 1; i < DEEP.length; i++) if (Y <= DEEP[i][0]) return mix(DEEP[i - 1][1], DEEP[i][1], (Y - DEEP[i - 1][0]) / (DEEP[i][0] - DEEP[i - 1][0])); return DEEP[DEEP.length - 1][1]; }
  const SNOWP = Array.from({ length: 64 }, () => ({ x: R() * 1300 - 110, y: R() * 1700, r: 1 + R() * 2.2, p: R() * TAU, par: 0.75 + R() * 0.5 }));
  const FISH = Array.from({ length: 9 }, (_, i) => ({ Y: 170 + R() * 1500, x: R() * 1500, v: 26 + R() * 40, s: 0.6 + R() * 0.7, dir: i % 2 ? 1 : -1, p: R() * TAU }));
  const WEED = Array.from({ length: 11 }, (_, i) => ({ x: 70 + i * 96 + R() * 40, h: 70 + R() * 130, p: R() * TAU }));
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  // cielo e acqua. camY = profondità che sta in cima allo schermo (negativa: si vede il cielo). dusk = tramonto, dim = luce generale, dk = profondità «compressa» (finale)
  function water(c, t, camY, o = {}) {
    const dusk = o.dusk || 0, dim = o.dim === undefined ? 1 : o.dim, dk = o.dk || 1, ys = -camY;
    const dcol = (Y) => mix(NIGHT, mix(colAt(Y * dk), [44, 40, 96], dusk * 0.4 * clamp(1 - Y * dk / 900)), dim);
    if (ys > -60) {
      const g = c.createLinearGradient(0, ys - 620, 0, ys); g.addColorStop(0, K(mix(NIGHT, mix([58, 122, 196], [30, 30, 84], dusk), dim))); g.addColorStop(1, K(mix(NIGHT, mix([176, 212, 232], [236, 150, 112], dusk), dim))); c.fillStyle = g; c.fillRect(-300, -400, W + 600, ys + 400);
      if (dusk > 0) stars(c, t, 0.7 * dusk * dim);
      const sy = ys - lerp(214, 46, dusk); glow(c, 236, sy, lerp(330, 520, dusk), mix([255, 244, 206], [255, 170, 100], dusk), 0.5 * dim); c.fillStyle = K(mix(NIGHT, mix([255, 253, 244], [255, 240, 208], dusk), dim)); c.beginPath(); c.arc(236, sy, 34, 0, TAU); c.fill();
    }
    const y0 = Math.max(ys, -300), g = c.createLinearGradient(0, y0, 0, y0 + 1800); for (let i = 0; i <= 9; i++) g.addColorStop(i / 9, K(dcol(camY + y0 + i * 200))); c.fillStyle = g; c.fillRect(-300, y0, W + 600, 2600);
    const ra = clamp(1 - (camY * dk + 300) / 1500) * dim * (1 - 0.5 * dusk);   // i raggi di luce che scendono dalla superficie
    if (ra > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g2 = c.createLinearGradient(0, ys, 0, ys + 1000); g2.addColorStop(0, K([190, 230, 255], 0.16 * ra)); g2.addColorStop(1, K([190, 230, 255], 0)); c.fillStyle = g2;
      for (let i = 0; i < 6; i++) { const x0 = -80 + i * 210 + Math.sin(t * 0.35 + i * 1.7) * 36, w = 50 + 30 * Math.sin(i * 2.3 + t * 0.5); c.beginPath(); c.moveTo(x0, ys); c.lineTo(x0 + w, ys); c.lineTo(x0 + w + 300, ys + 1000); c.lineTo(x0 + 170, ys + 1000); c.closePath(); c.fill(); } c.restore(); }
  }
  // la linea della superficie, con le onde
  function surface(c, t, ys, dusk = 0, dim = 1) {
    if (ys < -40) return; const wy = (x) => ys + Math.sin(x * 0.021 + t * 1.5) * 5 + Math.sin(x * 0.05 - t * 1.1) * 2.5;
    const g = c.createLinearGradient(0, ys, 0, ys + 70); g.addColorStop(0, K(mix([200, 236, 255], [255, 200, 160], dusk), 0.3 * dim)); g.addColorStop(1, K([200, 236, 255], 0)); c.fillStyle = g; c.beginPath(); c.moveTo(-300, ys + 70); for (let x = -300; x <= W + 300; x += 24) c.lineTo(x, wy(x)); c.lineTo(W + 300, ys + 70); c.closePath(); c.fill();
    c.strokeStyle = K(mix([226, 244, 255], [255, 220, 180], dusk), 0.8 * dim); c.lineWidth = 3; c.beginPath(); for (let x = -300; x <= W + 300; x += 24) { if (x === -300) c.moveTo(x, wy(x)); else c.lineTo(x, wy(x)); } c.stroke();
  }
  // il pulviscolo che scorre quando la camera scende, i pesci, le bolle
  function drift(c, t, camY, ys, a = 1) { for (const p of SNOWP) { const y = ((p.y - camY * p.par - t * 7) % 1700 + 1700) % 1700 - 200; if (y < ys + 12) continue; c.fillStyle = K([206, 232, 255], (0.14 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.3 + p.p))) * a); c.beginPath(); c.arc(p.x + Math.sin(t * 0.6 + p.p) * 14, y, p.r, 0, TAU); c.fill(); } }
  function fishes(c, t, camY, a = 1) { for (const f of FISH) { const y = f.Y - camY + Math.sin(t * 0.9 + f.p) * 10; if (y < -60 || y > 1400) continue; const x = ((f.x + f.dir * t * f.v) % 1500 + 1500) % 1500 - 210, L = 30 * f.s, wg = Math.sin(t * 7 + f.p) * 5 * f.s;
    c.fillStyle = K(mix(colAt(f.Y), NIGHT, 0.62), a); c.beginPath(); c.ellipse(x, y, L, L * 0.36, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - f.dir * L * 0.8, y); c.lineTo(x - f.dir * L * 1.6, y - L * 0.42 + wg); c.lineTo(x - f.dir * L * 1.6, y + L * 0.42 + wg); c.closePath(); c.fill();
    c.strokeStyle = K(AQUA, 0.24 * a); c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, L, L * 0.36, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); } }
  function bubbles(c, t, x, y, n, a, o = {}) { if (a <= 0) return; const rise = o.rise || 300, sp = o.spread || 40, rate = o.rate || 0.5, top = o.top === undefined ? -999 : o.top;
    for (let i = 0; i < n; i++) { const u = (t * rate * (0.8 + 0.4 * hash(i, 2)) + hash(i, 5)) % 1, px = x + (hash(i, 7) - 0.5) * sp * (0.4 + u) + Math.sin(t * 3 + i * 1.9) * 7 * u, py = y - u * rise, r = (o.r || 5) * (0.5 + hash(i, 9)) * (0.6 + 0.6 * u), al = a * Math.pow(1 - u, 0.7); if (py < top + r + 4) continue;
      c.strokeStyle = K([224, 242, 255], 0.8 * al); c.lineWidth = 1.8; c.beginPath(); c.arc(px, py, r, 0, TAU); c.stroke(); c.fillStyle = K([224, 242, 255], 0.14 * al); c.fill(); } }
  // il fondale: rocce lontane, alghe che ondeggiano, sabbia. lit = quanto lo illumina la conchiglia
  const bedY = (x) => SB - 22 * Math.sin(x * 0.006 + 1.2) - 10 * Math.sin(x * 0.019);
  function seabed(c, t, camY, lit = 0) {
    const y0 = SB - camY; if (y0 > 1500) return;
    glow(c, SX, y0 - 120, 620, [70, 100, 190], 0.1); if (lit > 0) glow(c, SX, y0 - 90, 780, mix(ACC, PEARL, 0.5), 0.2 * lit);
    c.fillStyle = K(mix([7, 12, 38], [44, 32, 70], lit * 0.6)); c.beginPath(); c.moveTo(-300, y0 + 40); for (let x = -300; x <= W + 300; x += 40) c.lineTo(x, y0 - 50 - 60 * Math.abs(Math.sin(x * 0.0041 + 2)) - 26 * Math.sin(x * 0.013)); c.lineTo(W + 300, y0 + 40); c.closePath(); c.fill();
    c.lineCap = 'round'; for (const w of WEED) { if (Math.abs(w.x - SX) < 250 || (w.x > 236 && w.x < 440)) continue; const by = bedY(w.x) - camY, sw = Math.sin(t * 1.1 + w.p) * 16; c.beginPath(); c.moveTo(w.x, by + 6); c.bezierCurveTo(w.x - 14, by - w.h * 0.4, w.x + 18 + sw * 0.5, by - w.h * 0.7, w.x + sw, by - w.h); c.strokeStyle = K(mix([12, 46, 66], [104, 74, 112], lit * 0.5)); c.lineWidth = 9; c.stroke(); c.strokeStyle = K(AQUA, 0.18 + 0.2 * lit); c.lineWidth = 2; c.stroke(); }
    const g = c.createLinearGradient(0, y0 - 30, 0, y0 + 260); g.addColorStop(0, K(mix([10, 14, 36], [62, 42, 72], lit * 0.7))); g.addColorStop(1, K([4, 6, 18])); c.fillStyle = g; c.beginPath(); c.moveTo(-300, y0 + 900); for (let x = -300; x <= W + 300; x += 30) c.lineTo(x, bedY(x) - camY); c.lineTo(W + 300, y0 + 900); c.closePath(); c.fill();
    c.strokeStyle = K(mix(AQUA, PEARL, lit), 0.26 + 0.4 * lit); c.lineWidth = 3; c.beginPath(); for (let x = -300; x <= W + 300; x += 30) { if (x === -300) c.moveTo(x, bedY(x) - camY); else c.lineTo(x, bedY(x) - camY); } c.stroke();
  }
  // la perla di luce
  function pearl(c, t, x, y, r, a = 1, lit = 1) { if (a <= 0) return; glow(c, x, y, r * 5, PEARL, 0.5 * a * lit * (0.85 + 0.15 * Math.sin(t * 3))); glow(c, x, y, r * 2.4, ACC, 0.35 * a * lit); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, K([255, 255, 250], a)); g.addColorStop(1, K(mix(PEARL, ACC, 0.3), a)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  // la conchiglia. (x, y) = punto più basso della valva di sotto, k = scala. open = quanto è aperta la valva di sopra, lit = la luce che esce da dentro,
  // pearl = la perla c'è, plit = luce della perla da sola, lid = quanto si vede la valva di sopra, seam = filo di luce quando è chiusa
  const SW = 210, SD = 70, SH = 190;
  const lidPath = (c, x, yr, k, f) => { const n = 9; c.beginPath(); c.moveTo(x - SW * k, yr); for (let i = 0; i < n; i++) { const a1 = Math.PI + (i + 1) * Math.PI / n, am = a1 - Math.PI / n / 2; c.quadraticCurveTo(x + Math.cos(am) * SW * 1.1 * k, yr + Math.sin(am) * SH * 1.1 * f * k, x + Math.cos(a1) * SW * k, yr + Math.sin(a1) * SH * f * k); } c.closePath(); };
  const bowlPath = (c, x, y, k) => { const yr = y - SD * k; c.beginPath(); c.moveTo(x - SW * k, yr); c.bezierCurveTo(x - SW * 0.86 * k, y + SD * 0.32 * k, x + SW * 0.86 * k, y + SD * 0.32 * k, x + SW * k, yr); c.quadraticCurveTo(x, yr + 34 * k, x - SW * k, yr); c.closePath(); };
  function shell(c, t, x, y, k, o = {}) {
    const open = clamp(o.open || 0), lit = clamp(o.lit || 0), f = lerp(0.34, 1, ease(open)), yr = y - SD * k, al = o.a === undefined ? 1 : o.a, pr = o.pearl === undefined ? 1 : o.pearl, lid = o.lid === undefined ? 1 : o.lid;
    if (al <= 0) return; c.save(); c.globalAlpha *= al; c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.seam) glow(c, x, yr, 150 * k, ACC, 0.3 * o.seam * (0.6 + 0.4 * Math.sin(t * 2.2)));
    if (lit > 0) { glow(c, x, yr - 20 * k, 520 * k, mix(ACC, PEARL, 0.45), 0.34 * lit);
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.3 + Math.sin(t * 0.7 + i * 1.3) * 0.05, L = (220 + 34 * Math.sin(t * 1.9 + i * 2.1)) * k * ease(open), g = c.createLinearGradient(x, yr, x + Math.cos(a) * L, yr + Math.sin(a) * L); if (L < 40 * k) continue; g.addColorStop(0, K(PEARL, 0.3 * lit)); g.addColorStop(1, K(PEARL, 0)); c.strokeStyle = g; c.lineWidth = 12 * k; c.beginPath(); c.moveTo(x + Math.cos(a) * 30 * k, yr + Math.sin(a) * 30 * k); c.lineTo(x + Math.cos(a) * L, yr + Math.sin(a) * L); c.stroke(); } c.restore(); }
    if (lid > 0) { c.save(); c.globalAlpha *= lid;
      lidPath(c, x, yr, k, f); const lg = c.createRadialGradient(x, yr, 10 * k, x, yr, SW * 1.1 * k); lg.addColorStop(0, K(mix([36, 28, 60], PEARL, 0.8 * lit * open))); lg.addColorStop(1, K(mix([26, 22, 50], ACC, 0.5 * lit * open))); c.fillStyle = lg; c.fill();
      c.save(); lidPath(c, x, yr, k, f); c.clip(); c.strokeStyle = K(mix(WARM, PEARL, lit), 0.3 + 0.3 * lit); c.lineWidth = Math.max(1.2, 2.5 * k); c.beginPath(); for (let i = 1; i < 9; i++) { const a = Math.PI + i * Math.PI / 9; c.moveTo(x, yr); c.lineTo(x + Math.cos(a) * SW * k, yr + Math.sin(a) * SH * f * k); } c.stroke(); c.restore();
      lidPath(c, x, yr, k, f); c.strokeStyle = K(mix(WARM, PEARL, lit), 0.6 + 0.35 * lit); c.lineWidth = Math.max(1.5, 3 * k); c.stroke(); c.restore(); }
    if (pr > 0 && (open > 0.08 || lid < 1)) pearl(c, t, x, yr - 6 * k, 36 * k, pr * (lid < 1 ? 1 : clamp(open * 3)), Math.max(lit, o.plit || 0));
    bowlPath(c, x, y, k); c.fillStyle = K(mix([24, 19, 46], ACC, 0.32 * lit)); c.fill();
    c.save(); bowlPath(c, x, y, k); c.clip(); c.strokeStyle = K(mix(WARM, PEARL, lit), 0.26 + 0.3 * lit); c.lineWidth = Math.max(1.2, 2.5 * k); c.beginPath(); for (let i = -4; i <= 4; i++) { c.moveTo(x + i * 9 * k, y + 12 * k); c.lineTo(x + i * 54 * k, yr); } c.stroke(); c.restore();
    bowlPath(c, x, y, k); c.strokeStyle = K(mix(WARM, PEARL, lit), 0.6 + 0.35 * lit); c.lineWidth = Math.max(1.5, 3 * k); c.stroke();
    c.restore();
  }
  // la pescatrice. (x, y) = la vita, s = scala, rot = gradi (0 in piedi, ±180 a testa in giù), a1 e a2 = le braccia (−90 = tese oltre la testa), kick = le gambe che battono, lit = luce sul contorno
  function diver(c, t, x, y, s, o = {}) {
    const f = o.face || 1, kick = o.kick === undefined ? 1 : o.kick, ph = t * (o.rate || 5) + (o.seed || 0), a1 = (o.a1 === undefined ? -92 : o.a1) * D, a2 = (o.a2 === undefined ? -84 : o.a2) * D, L1 = o.L1 || 122, L2 = o.L2 || 118, lit = o.lit || 0;
    c.save(); c.translate(x, y); c.rotate((o.rot || 0) * D); c.scale(s * f, s); c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = K(ACC, 0.95); c.lineWidth = 10; c.beginPath(); c.moveTo(-24, 4); for (let i = 1; i <= 8; i++) c.lineTo(-27 - i * 2 + Math.sin(ph * 0.7 - i * 0.8) * i * 2.2, 4 + i * 21); c.stroke();
    const legs = () => { c.beginPath(); for (const [hx, q] of [[-11, Math.PI], [11, 0]]) { const a = Math.sin(ph + q) * 0.3 * kick, b = 0.3 * kick * (0.5 + 0.5 * Math.sin(ph + q + 1.2)), kx = hx + Math.sin(a) * 92, ky = 46 + Math.cos(a) * 92; c.moveTo(hx, 46); c.lineTo(kx, ky); c.lineTo(kx + Math.sin(a - b) * 84, ky + Math.cos(a - b) * 84); } };
    const arms = () => { c.beginPath(); c.moveTo(-2, -98); c.lineTo(-2 + Math.cos(a2) * L2, -98 + Math.sin(a2) * L2); c.moveTo(4, -98); c.lineTo(4 + Math.cos(a1) * L1, -98 + Math.sin(a1) * L1); };
    const body = () => { c.beginPath(); c.moveTo(-32, -106); c.quadraticCurveTo(0, -126, 32, -106); c.lineTo(25, -4); c.lineTo(46, 76); c.quadraticCurveTo(0, 92, -46, 76); c.lineTo(-25, -4); c.closePath(); };
    const head = (g) => { c.beginPath(); c.arc(4, -152, 31 + g, 0, TAU); c.moveTo(-22 + 17 + g, -177); c.arc(-22, -177, 17 + g, 0, TAU); c.moveTo(30, -164 - g); c.lineTo(50 + g, -148); c.lineTo(30, -140 + g); c.closePath(); };
    const rim = K(mix(AQUA, PEARL, lit), 0.6 + 0.35 * lit);
    c.strokeStyle = rim; c.fillStyle = rim; c.lineWidth = 34; legs(); c.stroke(); c.lineWidth = 30; arms(); c.stroke(); c.lineWidth = 10; body(); c.stroke(); head(5); c.fill();
    c.strokeStyle = K(INK); c.fillStyle = K(INK); c.lineWidth = 24; legs(); c.stroke(); c.lineWidth = 20; arms(); c.stroke(); body(); c.fill(); head(0); c.fill();
    c.strokeStyle = K(ACC, 0.95); c.lineWidth = 6; c.beginPath(); c.moveTo(-25, -3); c.quadraticCurveTo(0, 6, 25, -3); c.stroke();
    c.fillStyle = K(mix(ACC, PEARL, 0.4), 0.9); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-36 + i * 18, 68 + (2 - Math.abs(i - 2)) * 3, 3.6, 0, TAU); c.fill(); }
    c.restore();
  }
  const dpt = (x, y, s, rot, lx, ly) => { const r = rot * D; return [x + (lx * Math.cos(r) - ly * Math.sin(r)) * s, y + (lx * Math.sin(r) + ly * Math.cos(r)) * s]; };
  const dhand = (x, y, rot, a, L = 122) => dpt(x, y, DS, rot, 4 + Math.cos(a * D) * L, -98 + Math.sin(a * D) * L);
  // la barca: dondola sulla superficie (ys = y della superficie sullo schermo). top = il punto della falchetta da cui scende la fune, in coordinate di profondità
  function boatPose(t) { const bob = Math.sin(t * 1.2) * 4, tilt = Math.sin(t * 0.9 + 1) * 0.9 * D; return { bob, tilt, top: [RXT, bob - 48 - 178 * Math.sin(tilt)] }; }
  function cord(c, pts, a = 1) { const path = () => { c.beginPath(); pts.forEach((p, i) => { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); }; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = K([8, 10, 26], 0.9 * a); c.lineWidth = 7; path(); c.stroke(); c.strokeStyle = K(LT, 0.88 * a); c.lineWidth = 3.4; c.setLineDash([11, 5]); path(); c.stroke(); c.restore(); }
  function boat(c, t, ys, o = {}) {
    const { bob, tilt } = boatPose(t), arm = o.arm === undefined ? 55 : o.arm, L = o.armLen || 130, mx = o.mx === undefined ? 30 : o.mx, dusk = o.dusk || 0;
    c.save(); c.translate(BX, ys + bob); c.rotate(tilt); c.lineCap = 'round'; c.lineJoin = 'round';
    const hx = mx - MS * (24 + Math.cos(arm * D) * L), hy = -12 + MS * (-250 + Math.sin(arm * D) * L);
    if (!o.noRope) cord(c, [[hx, hy], [-178, -48]]);
    fig(c, t, mx, -12, MS, { kind: 'tunic', top: 'cap', beard: 1, face: -1, arm, armLen: L, head: o.head || 0, trim: LT, warm: 0.5 + 0.4 * (o.warm || 0) });
    if (o.hand) glow(c, hx, hy, 90, o.handCol || LT, 0.7 * o.hand);
    const hull = () => { c.beginPath(); c.moveTo(-214, -66); c.quadraticCurveTo(-176, 40, -96, 46); c.lineTo(104, 46); c.quadraticCurveTo(176, 42, 198, -54); c.lineTo(180, -46); c.lineTo(-190, -46); c.closePath(); };
    hull(); c.fillStyle = K(mix([34, 24, 42], [64, 36, 42], dusk * 0.5)); c.fill();
    c.save(); hull(); c.clip(); c.strokeStyle = K(WARM, 0.24); c.lineWidth = 2; c.beginPath(); for (const y of [-24, -2, 22]) { c.moveTo(-230, y); c.lineTo(220, y); } c.stroke(); c.fillStyle = K(mix(colAt(0), NIGHT, 0.3 + 0.4 * dusk), 0.55); c.fillRect(-240, -bob, 480, 90); c.restore();
    hull(); c.strokeStyle = K(WARM, 0.55); c.lineWidth = 3; c.stroke(); c.strokeStyle = K(mix([110, 80, 76], LT, 0.3)); c.lineWidth = 8; c.beginPath(); c.moveTo(-198, -48); c.lineTo(186, -48); c.stroke(); c.strokeStyle = K(LT, 0.55); c.lineWidth = 2; c.beginPath(); c.moveTo(-198, -52); c.lineTo(186, -52); c.stroke();
    if (o.slack) cord(c, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [150 + Math.sin(i * 0.9 + t * 0.8) * 16 * (i / 8) + i * 3, -48 + i * 46]), 1);
    c.restore();
  }
  // la fune nell'acqua, dalla barca fino a lei (hx, hY in coordinate di profondità). slack = quanto ondeggia; pulses = [profondità, colore, forza]: gli strappi, onde di luce che la percorrono
  function rope(c, t, camY, hx, hY, o = {}) {
    const slack = o.slack === undefined ? 0.5 : o.slack, top = o.top || [RXT, -48], pulses = o.pulses || [], Y0 = Math.abs(hY - top[1]) < 1700 && top[1] > camY - 80 ? top[1] : camY - 80, n = Math.max(6, Math.ceil(Math.abs(hY - Y0) / 30));
    const X = (Y) => { const u = clamp((Y - top[1]) / ((hY - top[1]) || 1)); let x = lerp(top[0], hx, u * u * (3 - 2 * u)) + Math.sin(Y * 0.0052 - t * 1.1) * 26 * slack * Math.sin(u * Math.PI) * clamp(Math.abs(hY - top[1]) / 400); for (const p of pulses) x += Math.exp(-Math.pow((Y - p[0]) / 44, 2)) * 20 * p[2] * Math.sin(u * Math.PI); return x; };
    const pts = []; for (let i = 0; i <= n; i++) { const Y = lerp(Y0, hY, i / n); pts.push([X(Y), Y - camY]); } cord(c, pts);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const p of pulses) { if (p[2] <= 0) continue; const lo = Math.min(Y0, hY), hi = Math.max(Y0, hY), x = X(p[0]), y = p[0] - camY;
      c.strokeStyle = K(p[1], 0.95 * p[2]); c.lineWidth = 7; c.beginPath(); for (let j = -5; j <= 5; j++) { const Y = clamp(p[0] + j * 13, lo, hi); if (j === -5) c.moveTo(X(Y), Y - camY); else c.lineTo(X(Y), Y - camY); } c.stroke();
      glow(c, x, y, 110, p[1], 0.75 * p[2]); c.fillStyle = K([255, 250, 240], 0.95 * p[2]); c.beginPath(); c.arc(x, y, 6.5, 0, TAU); c.fill(); } c.restore();
  }
  const fadeIO = (u) => (u <= 0 || u >= 1 ? 0 : Math.min(1, u * 7, (1 - u) * 7));
  // il mondo attorno: acqua, pesci, barca e superficie se si vedono, fondale se si vede
  function world(c, t, camY, o = {}) {
    const ys = -camY, dim = o.dim === undefined ? 1 : o.dim; water(c, t, camY, o); fishes(c, t, camY, dim);
    if (ys > -140) { boat(c, t, ys, o.boat || {}); surface(c, t, ys, o.dusk || 0, dim); }
    seabed(c, t, camY, o.lit || 0);
  }
  // il buio attorno a lei, che cresce scendendo
  function dark(c, x, y, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 230, x, y, 1000); g.addColorStop(0, K(NIGHT, 0)); g.addColorStop(1, K(NIGHT, a)); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 900); }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), tJ = 1.0, u = prog(s, tJ, tJ + 0.9), dn = ease(prog(s, tJ + 0.8, Math.max(tJ + 2.4, l1))), tu = ease(prog(s, Math.max(tJ + 2.5, l1 + 0.1), Math.max(tJ + 3.6, l1 + 1.2))), camY = lerp(-375, -285, ease(prog(s, 0, d))), ys = -camY, bp = boatPose(t), Y0 = -46 - 218 * DS, hl = ease(prog(s, l1, l1 + 0.8));
      let x, Y, rot, a1 = -92, a2 = -84, kick = 1;
      if (u <= 0) { const up = ease(prog(s, 0.15, 0.85)); x = BX - 166; Y = bp.bob + Y0; rot = 0; a1 = lerp(72, -92, up); a2 = lerp(104, -84, up); kick = 0; }
      else if (u < 1) { x = lerp(BX - 166, 340, eout(u)); Y = Y0 - 160 * u + (300 - Y0) * u * u; rot = lerp(0, -165, ease(u)); kick = 0.2; }
      else { x = lerp(340, 436, dn); Y = lerp(140, 430, dn); rot = lerp(lerp(-165, -180, prog(s, tJ + 0.9, tJ + 1.6)), -367, tu); a1 = lerp(-92, -86, tu); a2 = lerp(-84, 96, tu); kick = lerp(1, 0.45, tu); }
      world(c, t, camY, { boat: { arm: 50 + Math.sin(s * 2.4) * 9 * (u >= 1 ? 1 : 0), head: lerp(0, 12, dn), hand: 0.6 * hl, warm: hl } });
      for (let i = 0; i < 2; i++) { const gx = ((t * 34 + i * 420) % 1300) - 110, gy = ys - 236 - i * 20, fl = Math.sin(t * 6 + i * 2) * 7; c.strokeStyle = K([24, 40, 84], 0.75); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(gx - 16, gy - 4 + fl); c.quadraticCurveTo(gx - 6, gy - 6, gx, gy); c.quadraticCurveTo(gx + 6, gy - 6, gx + 16, gy - 4 + fl); c.stroke(); }
      { const [hx, hY] = dhand(x, Y, -7, -86); rope(c, t, camY, lerp(x + (u >= 1 ? 16 : 0), hx, tu), lerp(Y, hY, tu), { top: bp.top, slack: 0.6 - 0.25 * tu }); if (tu > 0.5) cord(c, [[hx, hY - camY], [x - 8, Y - camY]], tu * 2 - 1); }
      const sp = prog(s, tJ + 0.66, tJ + 1.9); if (sp > 0 && sp < 1) { c.lineWidth = 3; for (let i = 0; i < 3; i++) { const rx = (24 + i * 40) * eout(sp) + 10; c.strokeStyle = K([232, 246, 255], 0.8 * (1 - sp)); c.beginPath(); c.ellipse(344, ys, rx, rx * 0.16, 0, 0, TAU); c.stroke(); }
        for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.26, v = 150 + 60 * hash(i, 1), px = 344 + Math.cos(an) * v * sp * 1.4, py = ys + Math.sin(an) * v * sp * 1.6 + 260 * sp * sp; if (py > ys) continue; c.fillStyle = K([232, 246, 255], 0.9 * (1 - sp)); c.beginPath(); c.arc(px, py, 4 - 2 * sp, 0, TAU); c.fill(); } }
      diver(c, t, x, Y - camY, DS, { rot, a1, a2, kick, seed: 1 });
      bubbles(c, t, x + 6, Y - camY - 10, 9, ease(prog(s, tJ + 0.9, tJ + 1.3)) * (1 - 0.55 * prog(s, tJ + 2.4, tJ + 3.8)), { rise: 250, spread: 70, top: ys });
      drift(c, t, camY, ys);
    },
    p2(c, t, s, d) {
      const N = 3, T0 = 0.5, Lc = (d - T0 - 0.2) / N, k = clamp(Math.floor((s - T0) / Lc), 0, N - 1), q = clamp((s - T0 - k * Lc) / Lc), camY = lerp(-285, -262, ease(prog(s, 0, d))), ys = -camY, bp = boatPose(t);
      const Y = 430 + 112 * (k + ease(prog(q, 0.8, 1))), x = 436 + Math.sin(t * 0.8) * 4, rot = -7 + Math.sin(t * 1.1) * 2, pull = Math.sin(Math.PI * prog(q, 0, 0.17)), a1 = lerp(-86, -56, pull), [hx, hY] = dhand(x, Y, rot, a1);
      const u1 = prog(q, 0.06, 0.4), u2 = prog(q, 0.46, 0.78), mj = Math.sin(Math.PI * prog(q, 0.39, 0.55)), got = Math.sin(Math.PI * prog(q, 0.74, 0.9));
      world(c, t, camY, { boat: { arm: 55 - 16 * mj, head: 14, hand: Math.max(fadeIO(prog(q, 0.34, 0.52)), 0), handCol: u2 > 0 ? LT : ACC } });
      rope(c, t, camY, hx, hY, { top: bp.top, slack: 0.35, pulses: [[lerp(hY - 20, bp.top[1] + 10, u1), ACC, fadeIO(u1)], [lerp(bp.top[1] + 10, hY - 20, u2), LT, fadeIO(u2)]] });
      cord(c, [[hx, hY - camY], [x - 8, Y - camY]]);
      if (got > 0) glow(c, hx, hY - camY, 80, LT, 0.6 * got);
      diver(c, t, x, Y - camY, DS, { rot, a1, a2: 96 + Math.sin(t * 2) * 8, kick: 0.45 + 0.5 * prog(q, 0.78, 1), rate: 3.4, seed: 2 });
      bubbles(c, t, x + 22, Y - camY - 84, 5, 0.8, { rise: 190, spread: 30, rate: 0.6, top: ys });
      drift(c, t, camY, ys);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), tB = Math.max(1.5, l1 * 0.46), tU = Math.max(2.2, l1 * 0.66), pan = ease(prog(s, l1 - 0.5, Math.min(Math.max(l1 + 1.4, d - 0.9), l1 + 2.8))), camY = lerp(lerp(272, 820, ease(prog(s, -0.4, 1.7))), CAMB, pan), up = Math.pow(prog(s, tU, l1 + 0.7), 1.7);
      const Y = 1300 + 50 * ease(prog(s, 0, tB)) - 980 * up, x = 436 + Math.sin(t * 0.8) * 4, rot = -7 + Math.sin(t * 1.1) * 2 + 7 * clamp(up * 4), weak = 1 - 0.75 * prog(s, 0, tB), gasp = ease(prog(s, tB - 0.2, tB + 0.3)) * (1 - ease(prog(s, tU - 0.2, tU + 0.4)));
      const q = (s - 0.15) / (tB / 2) % 1, on = s > 0.15 && s < tB ? 1 : 0, pull = on * Math.sin(Math.PI * prog(q, 0, 0.2)), a1 = lerp(lerp(-86, -56, pull), -58, gasp), [hx, hY] = dhand(x, Y, rot, lerp(-86, -56, pull)), u1 = prog(q, 0.06, 0.45), u2 = prog(q, 0.5, 0.9), topY = camY - 60;
      world(c, t, camY, {}); shell(c, t, SX, bedY(SX) - camY + 8, 1, { open: 0, seam: 0.7 * pan, a: clamp((1430 - (SB - camY)) / 170) });
      if (Y > camY - 260) { rope(c, t, camY, gasp > 0.5 || up > 0 ? x - 8 : hx, gasp > 0.5 || up > 0 ? Y : hY, { slack: 0.5, pulses: on ? [[lerp(hY - 20, topY, u1), ACC, fadeIO(u1) * weak], [lerp(topY, hY - 20, u2), LT, fadeIO(u2) * weak]] : [] });
        if (!(gasp > 0.5 || up > 0)) cord(c, [[hx, hY - camY], [x - 8, Y - camY]]);
        diver(c, t, x, Y - camY, DS, { rot, L1: lerp(122, 66, gasp * (1 - clamp(up * 5))), a1: up > 0 ? lerp(a1, -92, clamp(up * 5)) : a1, a2: up > 0 ? lerp(96, -84, clamp(up * 5)) : 96 + Math.sin(t * 2) * 8, kick: 0.45 + 0.6 * clamp(up * 5), rate: lerp(3.4, 7, clamp(up * 5)), seed: 2 });
        bubbles(c, t, x + 22, Y - camY - 84, 5, 0.8 * (1 - gasp), { rise: 190, spread: 30, rate: 0.6 });
        bubbles(c, t, x + 24, Y - camY - 80, 18, ease(prog(s, tB, tB + 0.35)) * (1 - prog(s, tB + 1.5, tB + 2.8)), { rise: 520, spread: 150, r: 9, rate: 0.75 }); }
      dark(c, 540, 700, 0.3 * (1 - pan)); drift(c, t, camY, -999);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), tA = Math.max(4, l1 - 0.7), go = ease(prog(s, 1.5, tA)), arr = ease(prog(s, tA - 0.5, tA + 0.8)), open = ease(prog(s, l1 + 0.15, l1 + 2.3));
      const reach = ease(prog(s, l2, l2 + 0.8)), tk = ease(prog(s, l2 + 0.75, l2 + 1.35)), tT = lerp(l2, l3, 0.66), pull = Math.sin(Math.PI * prog(s, tT, tT + 0.45)), u1 = prog(s, tT + 0.12, tT + 0.85), u2 = prog(s, l3 - 0.1, l3 + 0.5), taut = ease(prog(s, l3 + 0.2, l3 + 0.6)), rise = Math.pow(prog(s, l3 + 0.45, l3 + 3.6), 1.7);
      const Y = lerp(330, YB, go) - 1150 * rise, camY = clamp(Y - 640, -300, CAMB), ys = -camY, x = lerp(440, 340, go) + 64 * reach * (1 - rise), bp = boatPose(t);
      const rot = lerp(lerp(-7, -180, ease(prog(s, 0.8, 1.7))), 0, arr) + 12 * reach * (1 - taut), hold = prog(s, tT - 0.5, tT);
      const a1 = arr < 1 ? lerp(lerp(-86, -92, prog(s, 0.2, 0.9)), 30, arr) : lerp(lerp(30 - 24 * open, -8, reach), -46, tk), a2 = arr < 1 ? lerp(lerp(96, -84, ease(prog(s, 0.6, 1.5))), 100, arr) : lerp(100, lerp(-88, -58, pull), hold);
      const [h1x, h1Y] = dhand(x, Y, rot, a1, 130), sy = bedY(SX) - camY + 8, px = lerp(SX, h1x, tk), py = lerp(sy - SD - 6, h1Y - camY, tk), topY = camY - 60;
      world(c, t, camY, { lit: open, boat: { arm: 55, head: 12 } });
      shell(c, t, SX, sy, 1, { open, lit: open * (1 - 0.35 * tk), pearl: tk > 0 ? 0 : 1 });
      rope(c, t, camY, x - 8, Y, { top: bp.top, slack: lerp(0.5, 1, go) * (1 - taut), pulses: [[lerp(Y - 40, topY, u1), ACC, fadeIO(u1)], [lerp(topY, Y - 40, u2), LT, fadeIO(u2)]] });
      diver(c, t, x, Y - camY, DS, { rot, a1, a2, L1: 130, kick: rise > 0 ? 1 : lerp(0.25 + 0.75 * go * (1 - arr) + 0.2, 0.3, arr), rate: rise > 0 ? 6.5 : lerp(5, 2.4, arr), lit: 0.8 * open, seed: 3 });
      if (tk > 0) pearl(c, t, px, py, 18, 1, 1);
      bubbles(c, t, x + 10, Y - camY - 30, 6, 0.7 * (go > 0 && arr < 1 ? 1 : 0.5), { rise: 230, spread: 50, rate: 0.55, top: ys });
      dark(c, x, Y - camY, 0.62 * go * (1 - 0.75 * open)); drift(c, t, camY, ys);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const tA = Math.max(2.6, l1 + 0.8), go = ease(prog(s, -0.5, tA)), arr = ease(prog(s, tA - 0.6, tA + 0.7)), open = ease(prog(s, tA - 0.1, tA + 2.0)), camY = lerp(CAMB - 900, CAMB, go), Y = lerp(CAMB - 770, YB, go), x = lerp(420, 340, go), rot = lerp(-180, 0, arr);
        world(c, t, camY, { lit: open }); shell(c, t, SX, bedY(SX) - camY + 8, 1, { open, lit: open, seam: 0.5 * go * (1 - open), a: clamp((1430 - (SB - camY)) / 170) });
        rope(c, t, camY, x - 8, Y, { slack: 1.25 });
        diver(c, t, x, Y - camY, DS, { rot, a1: lerp(-92, 26 - 10 * Math.sin(t * 0.9), arr), a2: lerp(-84, 104, arr), kick: lerp(0.8, 0.28, arr), rate: lerp(3.6, 2.2, arr), lit: 0.8 * open, seed: 4 });
        bubbles(c, t, x + 10, Y - camY - 30, 5, 0.6, { rise: 220, spread: 46, rate: 0.45 });
        dark(c, x, Y - camY, 0.55 * (1 - 0.8 * open)); drift(c, t, camY, -999); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il mare in sezione al tramonto. In superficie la barca, lei nell'acqua aggrappata alla prua che porge la perla, la fune lenta che pende; sul fondo la conchiglia aperta, ancora accesa
  function finale(c, t, s) {
    const z = 1.1 - ease(prog(s, 0, 9)) * 0.1, ys = 610, by = 1110, bp = boatPose(t), wx = 392, wy = ys + 30 + bp.bob * 0.5 + Math.sin(t * 1.3) * 3;
    c.save(); c.translate(540, by); c.scale(z, z); c.translate(-540, -by);
    water(c, t, -ys, { dusk: 1, dk: 4.6 });
    glow(c, 540, by - 50, 520, mix(ACC, PEARL, 0.5), 0.16);
    c.fillStyle = K([8, 11, 30]); c.beginPath(); c.moveTo(-300, by + 900); for (let x = -300; x <= W + 300; x += 30) c.lineTo(x, by - 8 * Math.sin(x * 0.008 + 1) - 5 * Math.sin(x * 0.023)); c.lineTo(W + 300, by + 900); c.closePath(); c.fill();
    c.strokeStyle = K(mix(AQUA, PEARL, 0.5), 0.4); c.lineWidth = 2.5; c.beginPath(); for (let x = -300; x <= W + 300; x += 30) { const y = by - 8 * Math.sin(x * 0.008 + 1) - 5 * Math.sin(x * 0.023); if (x === -300) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
    for (const w of WEED) { if (Math.abs(w.x - 540) < 130) continue; const sw = Math.sin(t * 1.1 + w.p) * 7, h = w.h * 0.42; c.strokeStyle = K([16, 50, 72]); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(w.x, by); c.quadraticCurveTo(w.x - 8, by - h * 0.6, w.x + sw, by - h); c.stroke(); }
    shell(c, t, 540, by + 2, 0.42, { open: 1, lit: 0.85, pearl: 0 });
    boat(c, t, ys, { mx: -108, arm: 50, armLen: 150, head: 16, dusk: 1, noRope: 1, slack: 1, warm: 1 });
    surface(c, t, ys, 1);
    const a1 = -52, a2 = -62 + Math.sin(t * 1.1) * 3, [hx, hy] = dhand(wx, wy, 5, a2, 124);
    diver(c, t, wx, wy, DS, { rot: 5, a1, a2, L1: 114, L2: 124, kick: 0.45, rate: 2.3, lit: 0.7, seed: 5 });
    pearl(c, t, hx + 2, hy - 8, 15, 1, 1);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1080 - u * 960, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K(PEARL, 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: la conchiglia. b la costruisce (la valva di sotto, la perla, poi la valva di sopra che si chiude sulla perla); lit la apre da dentro e accende la perla; ghost = contorno tratteggiato della conchiglia aperta
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, yr = y - SD * k;
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; c.lineCap = 'round'; lidPath(c, x, yr, k, 1); c.stroke(); bowlPath(c, x, y, k); c.stroke(); c.beginPath(); c.arc(x, yr - 6 * k, 36 * k, 0, TAU); c.stroke(); c.restore(); }
    if (b <= 0) return;
    const shut = ease(prog(b, 0.55, 1)), pr = ease(prog(b, 0.3, 0.5)), lid = ease(prog(b, 0.42, 0.6));
    shell(c, t, x, y, k, { a: clamp(b * 4), open: Math.max(lit, 1 - shut), lit, pearl: lit > 0 ? 1 : pr, plit: 0.4 * (1 - shut), lid, seam: 0.5 * shut * (1 - lit) });
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
