/* Parabola di Venere in Pesci — «La guardiana del faro».
   Scene proprie: p1 la scogliera di notte con il faro, il fascio che gira sul mare e una barca che rientra verso il villaggio;
   p2 ai piedi del faro i vicini salgono con le lampade spente e scendono con le lampade accese: lei versa l'olio, il serbatoio della grande lampada cala,
   le finestre del villaggio si accendono una a una e il fascio arriva sempre meno lontano; p3 notte di tempesta: la fiamma si spegne, una barca è sballottata
   sul mare nero, lei rovescia la brocca vuota; p4 una fila di lumini sale la scala della scogliera, ognuno rende qualche goccia, la grande lampada si riaccende
   e il fascio ritrova la barca; p5 alba: prima riempie la grande lampada, poi la lampada di un bambino; cta la costa all'alba vista da lontano.
   Motivo: la grande lampada a olio che si costruisce, si riempie e si accende mandando due fasci di luce. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, GOLD, ACC, sc, lin, sky, glow, stars, moon, snow, archWin, smoke, house, chart, fig, o2, off2 } = A;
  const R = rng(2712), GY = 1250, HZ = 940, PL = 800, TX = 200, GAL = 470, G0 = GAL - 50, G1 = GAL - 150, LY = 374, FS = 0.3, KX = 425;
  const LT = [255, 226, 164], PALE = [226, 238, 255], OIL = [255, 200, 110], ROCK = [14, 16, 40], DARK = [10, 11, 28];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const BEAMC = mix(LT, ACC, 0.28);
  const SKY = { night: [[6, 9, 30], [16, 26, 72], [36, 52, 110]], storm: [[9, 11, 26], [28, 33, 64], [64, 72, 110]], dawn: [[22, 32, 88], [88, 92, 142], [232, 168, 140]] };
  const EDGE = [[470, 812], [484, 850], [468, 905], [492, 985], [476, 1060], [498, 1150], [486, 1250]];
  const CRACKS = Array.from({ length: 16 }, () => { const x = -60 + R() * 470, y = 840 + R() * 380; return [x, y, x + 30 + R() * 70, y + (R() - 0.3) * 50]; });
  const HS = [[578, 0.8, 0], [676, 0.7, 1], [772, 0.84, 2], [872, 0.72, 3], [966, 0.8, 4]].map(([x, s, i]) => ({ x, s, i, w: 92 + R() * 26, h: 70 + R() * 26, roof: 40 + R() * 22 }));
  const UP = Array.from({ length: 20 }, () => ({ x: 80 + R() * 920, v: 28 + R() * 46, p: R() }));
  // la scala a zig-zag sulla parete della scogliera, dal villaggio al pianoro del faro
  const PTH = [[452, 1250], [140, 1140], [452, 1030], [140, 920], [318, 800], [352, 800]], SEG = []; let PLEN = 0;
  for (let i = 0; i < PTH.length - 1; i++) { const l = Math.hypot(PTH[i + 1][0] - PTH[i][0], PTH[i + 1][1] - PTH[i][1]); SEG.push([PLEN, l]); PLEN += l; }
  function onPath(dd) { dd = clamp(dd, 0, PLEN - 0.01); let i = 0; while (i < SEG.length - 1 && dd > SEG[i][0] + SEG[i][1]) i++; const u = (dd - SEG[i][0]) / SEG[i][1]; return [lerp(PTH[i][0], PTH[i + 1][0], u), lerp(PTH[i][1], PTH[i + 1][1], u), PTH[i + 1][0] >= PTH[i][0] ? 1 : -1]; }
  // cielo, stelle, luna e nuvole: fuori dalla camera. storm = tempesta, dawn = alba, flash = lampo
  function backdrop(c, t, o = {}) {
    const st = o.storm || 0, dw = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.storm[i], st), SKY.dawn[i], dw));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - st * 0.85 - dw * 0.75), -(o.dx || 0));
    const ma = 0.9 * clamp(1 - st * 3) * clamp(1 - dw * 2.6); if (ma > 0) moon(c, o.moonX || 850, o.moonY || 230, 42, ma);
    if (dw > 0) glow(c, 880, 1040, 760, [255, 186, 140], 0.3 * dw);
    if (st > 0) for (let i = 0; i < 7; i++) { const x = ((i * 250 + t * (16 + i * 4)) % 1800) - 350, y = 130 + (i * 97) % 360; c.fillStyle = K([34, 38, 68], 0.3 * st); c.beginPath(); c.ellipse(x, y, 310, 64 + (i % 3) * 14, 0, 0, TAU); c.fill(); }
    if (o.flash > 0) { c.fillStyle = K([190, 206, 255], 0.3 * o.flash); c.fillRect(-200, -200, W + 400, H + 400); }
    return col;
  }
  // la camera: il punto (cx, cy) del mondo va al centro della scena, z = ingrandimento
  function cam(c, cx, cy, z) { c.translate(540, 700); c.scale(z, z); c.translate(-cx, -cy); }
  // l'onda della fascia j (0 = orizzonte, 5 = riva); amp la alza nella tempesta
  const wv = (x, t, j, amp) => HZ + 16 + j * 14 + j * j * 6 + (Math.sin(x * (0.016 - j * 0.0012) + t * (0.8 + j * 0.12) + j * 1.9) * (3 + j * 2.1) + Math.sin(x * 0.037 - t * 1.3 + j * 0.7) * (1 + j * 0.6)) * amp;
  // una barca con la vela e il lumino a prua: lit = quanto la prende il fascio, toss = quanto la sballotta il mare
  function boat(c, t, b, amp) {
    const k = 0.62 + b.j * 0.13, y = wv(b.x, t, b.j, amp) + 3, sl = (wv(b.x + 14, t, b.j, amp) - wv(b.x - 14, t, b.j, amp)) / 28, lit = b.lit || 0, la = b.lamp || 0;
    c.save(); c.translate(b.x, y); c.rotate(Math.atan(sl) * 0.8 + (b.toss || 0) * Math.sin(t * 2.3) * 0.17); c.scale(k * (b.face || -1), k);
    if (lit > 0) glow(c, 0, -30, 110, BEAMC, 0.3 * lit);
    c.strokeStyle = K(DARK); c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -10); c.lineTo(2, -86); c.stroke();
    c.fillStyle = K(mix([146, 160, 204], [255, 242, 214], lit), 0.92); c.beginPath(); c.moveTo(-3, -82); c.quadraticCurveTo(-40, -52, -36, -18); c.lineTo(-3, -18); c.closePath(); c.fill();
    c.fillStyle = K(DARK); c.beginPath(); c.moveTo(-42, -14); c.quadraticCurveTo(-32, 9, 0, 9); c.quadraticCurveTo(34, 9, 48, -17); c.closePath(); c.fill(); c.strokeStyle = K(mix(PALE, LT, lit), 0.5 + 0.4 * lit); c.lineWidth = 2.2; c.stroke();
    if (la > 0) { const fl = 0.8 + 0.2 * Math.sin(t * 8 + b.x) * Math.sin(t * 5.1); c.strokeStyle = K(DARK); c.lineWidth = 2.5; c.beginPath(); c.moveTo(40, -14); c.lineTo(40, -30); c.stroke(); glow(c, 40, -34, 52, LT, 0.6 * la * fl); c.fillStyle = K([255, 242, 206], la); c.beginPath(); c.arc(40, -34, 4, 0, TAU); c.fill(); }
    c.restore();
  }
  // la fiammella della grande lampada
  function flm(c, t, x, y, s, a) {
    const w = Math.sin(t * 9) * 2.2 * s, h = 36 * s; glow(c, x, y - h * 0.5, 64 * s, [255, 240, 200], 0.8 * a);
    c.fillStyle = K([255, 238, 196], a); c.beginPath(); c.moveTo(x - 9 * s, y); c.bezierCurveTo(x - 13 * s, y - h * 0.5, x - 2 * s + w, y - h * 0.8, x + w, y - h); c.bezierCurveTo(x + 3 * s + w, y - h * 0.7, x + 13 * s, y - h * 0.5, x + 9 * s, y); c.closePath(); c.fill();
    c.fillStyle = K(mix(ACC, [255, 255, 255], 0.3), 0.85 * a); c.beginPath(); c.ellipse(x, y - h * 0.22, 3.6 * s, 7 * s, 0, 0, TAU); c.fill();
  }
  // il faro: torre a fasce, porta, ballatoio, stanza di vetro con il serbatoio dell'olio (oil) e la fiamma (lit). up = lei sul ballatoio
  function tower(c, t, col, st) {
    const lit = st.lit === undefined ? 1 : st.lit, oil = st.oil === undefined ? 1 : st.oil, door = st.door === undefined ? 0.6 : st.door, fl = 0.88 + 0.12 * Math.sin(t * 8) * Math.sin(t * 5.3), bw = 72, tw = 46, body = mix([27, 29, 68], col[2], 0.1);
    const shape = () => { c.beginPath(); c.moveTo(TX - bw, PL); c.lineTo(TX - tw, GAL); c.lineTo(TX + tw, GAL); c.lineTo(TX + bw, PL); c.closePath(); };
    shape(); c.fillStyle = K(body); c.fill(); c.save(); shape(); c.clip(); c.fillStyle = K(mix(body, [86, 98, 160], 0.5)); for (const y of [PL - 166, PL - 300]) c.fillRect(TX - bw, y, 2 * bw, 58);
    const sh = c.createLinearGradient(TX - bw, 0, TX + bw, 0); sh.addColorStop(0, C(4, 5, 14, 0.5)); sh.addColorStop(0.6, C(4, 5, 14, 0)); sh.addColorStop(1, K(PALE, 0.1)); c.fillStyle = sh; c.fillRect(TX - bw, GAL, 2 * bw, PL - GAL); c.restore();
    c.strokeStyle = K(PALE, 0.24); c.lineWidth = 2.2; c.beginPath(); c.moveTo(TX + tw, GAL); c.lineTo(TX + bw, PL); c.stroke();
    for (const y of [PL - 196, PL - 318]) { archWin(c, TX + 6, y, 20, 38); c.fillStyle = K(mix([58, 72, 118], LT, 0.85 * door)); c.fill(); }
    archWin(c, TX, PL, 58, 106); c.fillStyle = K(mix([8, 8, 22], [236, 176, 112], door)); c.fill(); if (door > 0) glow(c, TX, PL - 50, 130, [255, 200, 130], 0.3 * door); archWin(c, TX, PL, 58, 106); c.strokeStyle = K(DARK); c.lineWidth = 6; c.stroke();
    // il tamburo e la stanza di vetro
    c.fillStyle = K(mix(DARK, body, 0.5)); c.fillRect(TX - 44, G0, 88, GAL - G0);
    if (lit > 0) glow(c, TX, LY, 330 * (0.45 + 0.55 * lit) * fl, LT, 0.5 * lit);
    c.fillStyle = K(mix([20, 27, 62], [255, 224, 158], 0.72 * lit)); c.fillRect(TX - 40, G1, 80, G0 - G1);
    const rx = TX - 26, ry = G0 - 28, rw = 52, rh = 24, lv = (rh - 4) * clamp(oil);
    c.fillStyle = K([9, 11, 28], 0.9); c.fillRect(rx, ry, rw, rh); if (lv > 0.3) { c.fillStyle = K(OIL, 0.95); c.fillRect(rx + 2, ry + rh - 2 - lv, rw - 4, lv); c.fillStyle = K(ACC, 0.9); c.fillRect(rx + 2, ry + rh - 2 - lv, rw - 4, 2); }
    c.strokeStyle = K(GOLD, 0.85); c.lineWidth = 2; c.strokeRect(rx, ry, rw, rh); c.fillStyle = K(GOLD, 0.85); c.fillRect(TX - 3, ry - 6, 6, 6);
    if (lit > 0.02) flm(c, t, TX, ry - 5, 0.55 + 0.75 * lit, clamp(lit * 2));
    if (st.smokeA > 0) smoke(c, t * 2.4, TX, ry - 8, 4 * st.smokeA, 0.5);
    c.strokeStyle = K(DARK); c.lineWidth = 4; for (const dx of [-40, -14, 14, 40]) { c.beginPath(); c.moveTo(TX + dx, G1); c.lineTo(TX + dx, G0); c.stroke(); }
    c.fillStyle = K(mix(DARK, body, 0.3)); c.beginPath(); c.moveTo(TX - 56, G1); c.quadraticCurveTo(TX - 30, G1 - 36, TX, G1 - 50); c.quadraticCurveTo(TX + 30, G1 - 36, TX + 56, G1); c.closePath(); c.fill(); c.strokeStyle = K(mix(PALE, LT, lit), 0.3 + 0.3 * lit); c.lineWidth = 2; c.stroke();
    c.fillStyle = K(mix(DARK, body, 0.3)); c.fillRect(TX - 2.5, G1 - 64, 5, 16); c.beginPath(); c.arc(TX, G1 - 66, 5.5, 0, TAU); c.fill();
    if (st.up) fig(c, t, TX + 62, GAL - 12, 0.22, Object.assign({ kind: 'gown', top: 'scarf', trim: ACC, face: -1, armW: 24, warm: 0.6 }, st.up));
    // il ballatoio con la ringhiera, davanti a lei
    c.fillStyle = K(mix(DARK, body, 0.6)); c.fillRect(TX - 88, GAL - 12, 176, 14); for (const f of [-1, 1]) { c.beginPath(); c.moveTo(TX + f * 84, GAL + 2); c.lineTo(TX + f * 50, GAL + 2); c.lineTo(TX + f * 50, GAL + 30); c.closePath(); c.fill(); }
    for (let i = 0; i < 9; i++) c.fillRect(TX - 86 + i * 21, GAL - 46, 4, 34); c.fillRect(TX - 88, GAL - 50, 176, 5); c.fillStyle = K(mix(PALE, LT, lit), 0.26 + 0.2 * lit); c.fillRect(TX - 88, GAL - 50, 176, 1.6);
    if (lit > 0) glow(c, TX, LY, 70, [255, 244, 210], 0.6 * lit * fl);
  }
  // il mondo intero: mare con le barche, fascio del faro, scogliera con la scala, faro, villaggio sul molo.
  // st: amp onde, storm, lit fiamma, oil serbatoio, reach = fin dove arriva il fascio, beam = sua forza, aim{x,y,k} = lo punta su un punto, win[5] finestre, boats[], up, door
  function world(c, t, col, st = {}) {
    const amp = st.amp || 1, storm = st.storm || 0, lit = st.lit === undefined ? 1 : st.lit, top = mix(mix([20, 36, 92], col[1], 0.35), [17, 21, 46], 0.6 * storm), bot = [7, 10, 30];
    const g = c.createLinearGradient(0, HZ, 0, GY + 40); g.addColorStop(0, K(top)); g.addColorStop(1, K(bot)); c.fillStyle = g; c.fillRect(-600, HZ, 2300, GY - HZ + 900);
    c.fillStyle = K(mix(PALE, col[2], 0.5), 0.22); c.fillRect(-600, HZ - 1, 2300, 2);
    for (let j = 0; j < 6; j++) {
      c.beginPath(); c.moveTo(-600, GY + 80); for (let x = -600; x <= 1700; x += 20) c.lineTo(x, wv(x, t, j, amp)); c.lineTo(1700, GY + 80); c.closePath(); c.fillStyle = K(mix(top, bot, (j + 1) / 6.4), 0.94); c.fill();
      c.beginPath(); for (let x = -600; x <= 1700; x += 20) { const y = wv(x, t, j, amp); if (x === -600) c.moveTo(x, y); else c.lineTo(x, y); } c.strokeStyle = K(PALE, 0.09 + 0.02 * j + 0.13 * storm); c.lineWidth = 1.4 + 0.3 * j + storm; c.stroke();
      for (const b of st.boats || []) if (b.j === j) boat(c, t, b, amp);
    }
    // il fascio: un cono dalla lampada fino alla chiazza di luce sull'acqua
    const reach = st.reach === undefined ? 1 : st.reach, ba = (st.beam === undefined ? 1 : st.beam) * clamp(lit * 1.6);
    if (reach > 0.01 && ba > 0.01) {
      const ph = st.phi === undefined ? t * 1.1 : st.phi; let px = 620 + 200 * reach * (1 + Math.cos(ph)), py = 1034 - 42 * Math.sin(ph) * (0.35 + 0.65 * reach); if (st.aim) { px = lerp(px, st.aim.x, st.aim.k); py = lerp(py, st.aim.y, st.aim.k); }
      const rw = 46 + 84 * reach, gr = c.createLinearGradient(TX, LY, px, py); gr.addColorStop(0, K(BEAMC, 0.44 * ba)); gr.addColorStop(1, K(BEAMC, 0.07 * ba));
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.beginPath(); c.moveTo(TX, LY - 7); c.lineTo(px + rw, py); c.lineTo(px - rw, py); c.lineTo(TX, LY + 7); c.closePath(); c.fill(); c.restore();
      c.save(); c.translate(px, py); c.scale(1, 0.24); glow(c, 0, 0, rw * 1.7, BEAMC, 0.6 * ba); c.restore();
      c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const u = (i * 0.37 + t * 0.21) % 1, gx = px + (u - 0.5) * rw * 2.2, gy = py + Math.sin(i * 2.4) * 12, al = Math.sin(u * Math.PI) * (0.5 + 0.5 * Math.sin(t * 5 + i * 1.7)); c.strokeStyle = K([255, 250, 232], 0.7 * ba * al); c.lineWidth = 2.4; c.beginPath(); c.moveTo(gx - 11, gy); c.lineTo(gx + 11, gy); c.stroke(); }
    }
    // la scogliera
    const rc = mix(ROCK, col[1], 0.08); c.fillStyle = K(rc); c.beginPath(); c.moveTo(-600, PL); c.lineTo(456, PL); for (const [x, y] of EDGE) c.lineTo(x, y); c.lineTo(486, GY + 900); c.lineTo(-600, GY + 900); c.closePath(); c.fill();
    c.save(); c.clip(); const fg = c.createLinearGradient(250, 0, 500, 0); fg.addColorStop(0, K(PALE, 0)); fg.addColorStop(1, K(PALE, 0.1)); c.fillStyle = fg; c.fillRect(250, PL, 260, GY - PL); c.strokeStyle = C(255, 255, 255, 0.04); c.lineWidth = 3; for (const [x0, y0, x1, y1] of CRACKS) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.restore();
    c.strokeStyle = K(PALE, 0.24); c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-600, PL); c.lineTo(456, PL); for (const [x, y] of EDGE) c.lineTo(x, y); c.stroke();
    c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const [x0, y0] = PTH[i], [x1, y1] = PTH[i + 1]; c.strokeStyle = K([38, 42, 88]); c.lineWidth = 11; c.beginPath(); c.moveTo(x0, y0 + 6); c.lineTo(x1, y1 + 6); c.stroke(); c.strokeStyle = K(PALE, 0.3); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, y0 + 1); c.lineTo(x1, y1 + 1); c.stroke();
      c.strokeStyle = K(DARK, 0.9); c.lineWidth = 2; for (let j = 1; j < 13; j++) { const u = j / 13, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 9); c.stroke(); } }
    tower(c, t, col, st);
    // il molo e le case del villaggio
    c.fillStyle = K([8, 9, 22]); c.fillRect(-600, GY, 2300, 900); c.fillStyle = K(PALE, 0.16); c.fillRect(486, GY, 1300, 2.5);
    const win = st.win || [0, 0, 0, 0, 0]; for (const h of HS) house(c, t, h.x, GY + 1, h.s, win[h.i] || 0, K([13, 14, 36]), { w: h.w, h: h.h, roof: h.roof, door: h.i % 2 === 0 });
  }
  // lei, la guardiana, sul pianoro accanto al faro; la brocca dell'olio in mano
  const handOf = (x, y, s, f, arm, L = 104) => [x + f * s * (24 + Math.cos(arm * D) * L), y + s * (-250 + Math.sin(arm * D) * L)];
  function keeper(c, t, o = {}) { fig(c, t, o.x === undefined ? KX : o.x, PL, FS, { kind: 'gown', top: 'scarf', trim: ACC, face: o.face || -1, arm: o.arm === undefined ? 52 : o.arm, armLen: 104, armW: 24, head: o.head || 0, lean: o.lean || 0, warm: o.warm === undefined ? 0.45 : o.warm }); }
  function jug(c, hx, hy, f, tilt) {
    c.save(); c.translate(hx, hy); c.scale(f * 0.64, 0.64); c.rotate(tilt); c.fillStyle = K([56, 66, 102]); c.beginPath(); c.moveTo(-8, -5); c.lineTo(8, -5); c.quadraticCurveTo(17, 10, 11, 25); c.lineTo(-11, 25); c.quadraticCurveTo(-17, 10, -8, -5); c.closePath(); c.fill(); c.strokeStyle = K(ACC, 0.85); c.lineWidth = 1.8; c.stroke();
    c.strokeStyle = K([56, 66, 102]); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(9, 2); c.lineTo(25, -10); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(-14, 9, 9, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.restore();
  }
  const spout = (hx, hy, f, tilt) => [hx + f * 0.64 * (25 * Math.cos(tilt) + 10 * Math.sin(tilt)), hy + 0.64 * (25 * Math.sin(tilt) - 10 * Math.cos(tilt))];
  // i vicini: berretto, cappuccio, bambino, crocchia, cappello (l'ultimo solo fra chi scende in p2). light = quanto olio ha la loro lampada
  const NB = [{ kind: 'tunic', top: 'cap', trim: [255, 196, 120], s: 0.3 }, { kind: 'robe', top: 'hood', trim: [244, 176, 170], s: 0.29 }, { kind: 'tunic', top: 'bare', trim: [255, 230, 170], s: 0.2 }, { kind: 'gown', top: 'bun', trim: [204, 194, 255], s: 0.28 }, { kind: 'robe', top: 'hat', trim: [255, 210, 150], s: 0.3, beard: 1 }];
  const lampOf = (i, x, y, f, arm) => { const s = NB[i].s; return [x + f * s * (24 + Math.cos(arm * D) * 96), y + s * (-250 + Math.sin(arm * D) * 96 + 50)]; };
  function nb(c, t, i, x, y, o = {}) {
    const n = NB[i], arm = o.arm === undefined ? 36 : o.arm, li = o.light === undefined ? 1 : o.light, f = o.face || 1;
    fig(c, t, x, y, n.s, { kind: n.kind, top: n.top, trim: n.trim, beard: n.beard, face: f, walk: o.walk || 0, phase: o.phase || 0, arm, armLen: 96, armW: 24, hold: 'lantern', light: li, head: o.head || 0, warm: o.warm === undefined ? 0.4 : o.warm, seed: i * 2 });
    if (li < 1) { const [lx, ly] = lampOf(i, x, y, f, arm); c.strokeStyle = K(PALE, 0.6 * (1 - li)); c.lineWidth = 1.5; c.strokeRect(lx - 17 * n.s, ly - 20 * n.s, 34 * n.s, 50 * n.s); }
  }
  // un filo d'olio di luce da un punto all'altro, e una goccia di luce che vola ad arco
  function pourLine(c, t, x0, y0, x1, y1, a) { if (a <= 0) return; c.save(); c.strokeStyle = K(LT, 0.9 * a); c.lineWidth = 2.6; c.lineCap = 'round'; c.setLineDash([9, 5]); c.lineDashOffset = -t * 70; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y1 - 6, x1, y1); c.stroke(); c.restore(); glow(c, x1, y1, 26, LT, 0.5 * a); }
  function drop(c, x0, y0, x1, y1, u, lift = 90) { if (u <= 0 || u >= 1) return; const e = ease(u), x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(e * Math.PI) * lift, al = Math.sin(u * Math.PI); glow(c, x, y, 34, mix(LT, ACC, 0.3), 0.8 * al); c.fillStyle = K([255, 246, 220], al); c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), k = ease(prog(s, 0.4, l1 + 1.4)), col = backdrop(c, t, { dx: s * 4 });
      cam(c, lerp(390, 540, k), lerp(560, 750, k), lerp(1.34, 1, k));
      const bx = lerp(1150, 650, ease(prog(s, l1 - 1.6, d + 0.8)));
      world(c, t, col, { win: [0.7, 0, 0, 0, 0], up: { arm: -58 + Math.sin(s * 1.7) * 9, head: -8 }, boats: [{ x: 930 - s * 7, j: 1, lamp: 0.8 }, { x: bx, j: 3, lamp: 1, lit: 0.4 }] });
    },
    p2(c, t, s, d) {
      const l3 = lin('p2', 3), T0 = 0.3, Wd = Math.max(1.8, (l3 - 0.5 - T0) / 3), back = ease(prog(s, l3 - 0.6, l3 + 1.5)), late = prog(s, l3, d), nights = ease(prog(s, l3 - 0.3, d));
      let given = 0; const vis = [], win = [0.7, 0, 0, 0, 0];
      for (let i = 0; i < 3; i++) { const a = T0 + i * Wd, pour = prog(s, a + 0.32 * Wd, a + 0.62 * Wd); given += ease(pour); win[i + 1] = ease(prog(s, a + 1.0 * Wd, a + 1.3 * Wd)); vis.push({ come: prog(s, a, a + 0.3 * Wd), pour, go: prog(s, a + 0.66 * Wd, a + 1.25 * Wd) }); }
      win[4] = ease(prog(late, 0.3, 0.55));
      const oil = clamp(1 - 0.22 * given - 0.24 * ease(late)), col = backdrop(c, t, { dx: s * 4 + nights * 240, moonX: 850 - nights * 170, moonY: 230 + nights * 90 });
      cam(c, lerp(330, 540, back), lerp(625, 750, back), lerp(1.7, 1, back));
      world(c, t, col, { oil, lit: 0.25 + 0.75 * oil, reach: 0.12 + 0.88 * oil, beam: 0.5 + 0.5 * oil, win, boats: [{ x: 940 + Math.sin(t * 0.3) * 18, j: 2, lamp: 1 }] });
      const pi = vis.findIndex((v) => v.pour > 0 && v.pour < 1), pv = pi >= 0 ? Math.sin(vis[pi].pour * Math.PI) : 0, pk = clamp(pv * 2.2), arm = lerp(52, 6, pk), tilt = lerp(-0.1, 0.95, pk);
      keeper(c, t, { arm, head: 5 * pk, warm: 0.5 }); const [hx, hy] = handOf(KX, PL, FS, -1, arm); jug(c, hx, hy, -1, tilt);
      vis.forEach((v, i) => {
        if (v.come <= 0 || v.go >= 1) return; const going = v.go > 0, dd = going ? lerp(PLEN - 12, PLEN - 215, v.go) : lerp(PLEN - 165, PLEN - 12, ease(v.come)), [x, y, dr] = onPath(dd), f = going ? -dr : dr, mine = i === pi ? pk : 0, arm2 = lerp(36, 10, mine);
        c.save(); c.globalAlpha *= going ? 1 - prog(v.go, 0.7, 1) : prog(v.come, 0, 0.25); nb(c, t, i, x, y, { face: f, walk: going || v.come < 1 ? 1 : 0, phase: s * 9, arm: arm2, light: ease(v.pour), head: -4 * mine, warm: 0.3 + 0.5 * ease(v.pour) }); c.restore();
        if (i === pi && pv > 0.45) { const [sx, sy] = spout(hx, hy, -1, tilt), [lx, ly] = lampOf(i, x, y, f, arm2); pourLine(c, t, sx, sy, lx, ly - 22 * NB[i].s, clamp((pv - 0.45) * 4)); }
      });
      if (back > 0) [[3, 300, 640], [4, 700, 1010]].forEach(([id, a, b], i) => { const dd = PLEN - lerp(a, b, late), [x, y, dr] = onPath(dd); c.save(); c.globalAlpha *= back * (1 - prog(late, 0.85, 1)); nb(c, t, id, x, y, { face: -dr, walk: 1, phase: s * 8 + i * 2 }); c.restore(); });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), out = ease(prog(s, Math.min(1, l1 * 0.35), l1 - 0.5)), lit = 0.34 * (1 - out) * (0.72 + 0.28 * Math.sin(s * 17) * Math.sin(s * 7.3)), pan = ease(prog(s, l1 - 0.7, l1 + 1.1)), push = ease(prog(s, l2 - 0.3, d));
      const ft = l1 + 1.0, flash = Math.max(0, 1 - Math.abs(s - ft) / 0.16) + 0.6 * Math.max(0, 1 - Math.abs(s - ft - 0.36) / 0.14), col = backdrop(c, t, { storm: 1, flash });
      c.save(); cam(c, lerp(330, 560, pan), lerp(540, lerp(820, 826, push), pan), lerp(1.5, lerp(1.42, 1.48, push), pan));
      world(c, t, col, { storm: 1, amp: 3, oil: 0.04 * (1 - out), lit, reach: 0.14 * (1 - out), beam: 1 - out, door: 0.3, win: [0.3, 0.5, 0.4, 0.5, 0.35], smokeA: out * (1 - prog(s, l1 - 0.5, l1 + 2)), boats: [{ x: 772 + Math.sin(s * 0.5) * 26, j: 3, lamp: 0.85, toss: 1, lit: 0.5 * flash }] });
      const turn = ease(prog(s, l1 - 0.7, l1 - 0.1)), giv = ease(prog(s, l2 - 0.2, l2 + 0.5)), fall = prog(s, l2 + 0.55, l2 + 1.25), down = ease(prog(s, l2 + 1.15, l2 + 2.0));
      const f = lerp(-1, 1, turn), arm = lerp(lerp(46, -4, giv), 64, down), tilt = lerp(lerp(0.1, 2.5, giv), 0.4, down);
      keeper(c, t, { face: f, arm, head: lerp(lerp(lerp(-14, -2, turn), 5, giv), 17, down), lean: 3 * turn * (1 - down), warm: 0.35 });
      if (Math.abs(f) > 0.08) { const [hx, hy] = handOf(KX, PL, FS, f, arm); jug(c, hx, hy, f, tilt); if (fall > 0 && fall < 1) { const dx = hx + 17 * f, dy = hy + 14 + fall * fall * 84; glow(c, dx, dy, 20, LT, 0.7 * (1 - fall)); c.fillStyle = K([255, 240, 200], 1 - fall * 0.6); c.beginPath(); c.arc(dx, dy, 3, 0, TAU); c.fill(); } }
      c.restore(); snow(c, t, 0.8, 250, 0.5);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), v = (PLEN - 442) / Math.max(2.5, l1 - 0.7), kb = ease(prog(s, l1 - 0.6, l1 + 0.8)), kw = ease(prog(s, l2 + 0.1, l2 + 2.0)), calm = ease(prog(s, l2, d)), amp = lerp(3, 1.5, calm);
      const Dw = Math.max(2.2, l2 - l1 - 0.2), wake = ease(prog(s, l2 - 0.15, l2 + 0.9)), far = ease(prog(s, l2 + 0.3, l2 + 1.9)), give = ease(prog(s, l1 - 0.3, l1 + 0.4)) * (1 - 0.6 * ease(prog(s, l2 + 0.2, l2 + 1.2)));
      const wk = [0, 2, 1, 3].map((id, k) => { const stop = PLEN - 12 - k * 70, dd = Math.min(stop, 430 - k * 150 + v * s); return { id, k, dd, on: dd < stop ? 1 : 0 }; });
      let fill = 0; const dr = []; wk.forEach((w) => { for (let n = 0; n < 2; n++) { const t0 = l1 + 0.1 + (w.k * 0.09 + n * 0.33) * Dw; dr.push([w, prog(s, t0, t0 + 0.3 * Dw)]); fill += ease(prog(s, t0 + 0.24 * Dw, t0 + 0.32 * Dw)); } });
      const bx = lerp(772, 610, ease(prog(s, l3 - 0.3, d + 0.9))), col = backdrop(c, t, { storm: 1 - 0.7 * calm });
      c.save(); cam(c, lerp(330, 540, kw), lerp(lerp(720, 600, kb), 750, kw), lerp(lerp(1.2, 1.42, kb), 1, kw));
      world(c, t, col, { storm: 1 - 0.7 * calm, amp, oil: 0.03 + 0.115 * fill, lit: wake, reach: far, door: 0.3 + 0.4 * wake, win: [0.5, 0.6, 0.5, 0.6, 0.5].map((x) => x + 0.4 * calm), aim: { x: bx, y: wv(bx, t, 3, amp) - 8, k: ease(prog(s, l2 + 0.9, l2 + 2.1)) }, boats: [{ x: bx, j: 3, lamp: 0.85, toss: 1 - calm, lit: ease(prog(s, l2 + 1.5, l2 + 2.3)) }] });
      const turn = ease(prog(s, 0.7, 1.4)), hope = ease(prog(s, 0.6, 2.2)), look = wake;
      keeper(c, t, { face: lerp(1, -1, turn), arm: lerp(lerp(64, 30, hope), -48, look), head: lerp(lerp(17, -2, hope), -15, look), warm: 0.35 + 0.5 * Math.max(hope * 0.6, wake) });
      const ps = wk.map((w) => { const [x, y, dir] = onPath(w.dd), arm = lerp(36, -24, give); return { w, x, y, dir, arm }; });
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; nb(c, t, p.w.id, p.x, p.y, { face: p.dir, walk: p.w.on, phase: s * 8 + p.w.k * 1.3, arm: p.arm, head: -8 * give, warm: 0.5 + 0.3 * wake }); }
      for (const [w, u] of dr) { const p = ps[w.k], [lx, ly] = lampOf(w.id, p.x, p.y, p.dir, p.arm); drop(c, lx, ly - 10, TX, G0 - 16, u, 70 + w.k * 12); }
      if (wake > 0 && wake < 1) glow(c, TX, LY, 520 * wake, LT, 0.5 * Math.sin(wake * Math.PI));
      c.restore(); const rain = 0.8 * (1 - ease(prog(s, l2 - 0.5, l3 + 0.5))); if (rain > 0.02) snow(c, t, rain, 250, 0.5);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const Dn = Math.max(2, l2 - 0.2 - l1), come = prog(s, 0.5, Math.max(1.7, l1 - 0.9)), fk = prog(s, l1 - 0.15, l1 + 0.46 * Dn), pour = prog(s, l1 + 0.5 * Dn, l1 + 0.95 * Dn), up = clamp(Math.sin(fk * Math.PI) * 1.8), pv = Math.sin(pour * Math.PI), pk = clamp(pv * 2.2), full = ease(prog(fk, 0.5, 1));
        const col = backdrop(c, t, { dawn: 0.75 }); c.save(); cam(c, 330, 625, 1.7 - 0.05 * ease(prog(s, 0, d)));
        world(c, t, col, { oil: 0.42 + 0.58 * full, lit: 0.5 + 0.5 * full, reach: 0.5 + 0.5 * full, win: [0.5, 0.5, 0.5, 0.5, 0.5], boats: [{ x: 900 - s * 8, j: 2, lamp: 0.6 }] });
        const arm = lerp(lerp(lerp(52, 26, come), -56, up), 6, pk), tilt = lerp(lerp(-0.1, 0.8, up), 0.95, pk);
        keeper(c, t, { arm, head: lerp(-12 * up, 5, pk), warm: 0.6 }); const [hx, hy] = handOf(KX, PL, FS, -1, arm); jug(c, hx, hy, -1, tilt);
        for (let i = 0; i < 3; i++) drop(c, hx - 18, hy - 8, TX, G0 - 16, prog(fk, 0.12 + i * 0.14, 0.62 + i * 0.14), 40);
        if (full > 0 && full < 1) glow(c, TX, LY, 300, LT, 0.4 * Math.sin(full * Math.PI));
        if (come > 0) { const [x, y, dr] = onPath(lerp(PLEN - 165, PLEN - 12, ease(come))), arm2 = lerp(36, 10, Math.max(pk, 0.5 * up)), joy = ease(prog(pour, 0.6, 1));
          c.save(); c.globalAlpha *= prog(come, 0, 0.25); nb(c, t, 2, x, y - Math.abs(Math.sin(s * 7)) * 5 * joy, { face: dr, walk: come < 1 ? 1 : 0, phase: s * 9, arm: lerp(arm2, -30, joy), light: ease(pour), head: -10 * Math.max(up, joy), warm: 0.4 + 0.5 * ease(pour) }); c.restore();
          if (pv > 0.45) { const [sx, sy] = spout(hx, hy, -1, tilt), [lx, ly] = lampOf(2, x, y, dr, arm2); pourLine(c, t, sx, sy, lx, ly - 22 * NB[2].s, clamp((pv - 0.45) * 4)); } }
        c.restore();
        // la lezione sfuma sopra l'inizio di p5: il quadro parte scuro, così il testo non resta su fondo chiaro
        const dm = 1 - ease(prog(s, -0.4, 1.5)); if (dm > 0) { c.fillStyle = C(4, 5, 14, 0.8 * dm); c.fillRect(-200, -200, W + 400, H + 400); }
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la costa all'alba da più lontano, il fascio che gira, le finestre accese, due barche, lei e il bambino sul pianoro
  function finale(c, t, s) {
    const k = ease(prog(s, 0, 3.4)), dw = lerp(0.75, 0.5, ease(prog(s, 0, 6))), col = backdrop(c, t, { dawn: dw });
    c.save(); cam(c, 540, lerp(750, 800, k), lerp(1, 0.88, k) - 0.02 * ease(prog(s, 3, 11)));
    world(c, t, col, { win: [1, 1, 1, 1, 1], door: 0.8, boats: [{ x: 990 - s * 11, j: 2, lamp: 0.8 }, { x: 640 + s * 9, j: 4, lamp: 0.8, face: 1 }] });
    keeper(c, t, { face: 1, arm: -30 + Math.sin(t * 2.2) * 14, head: -6, warm: 0.8 });
    nb(c, t, 2, 340, PL, { face: 1, arm: -20 + Math.sin(t * 2.6) * 8, head: -8, warm: 0.8 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1040 - u * 900, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI) * k; glow(c, x, y, 26, mix(ACC, LT, 0.5), 0.4 * al); c.fillStyle = K(PALE, 0.85 * al); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); }
  }
  // motivo: la grande lampada a olio. b la costruisce (piede, serbatoio, vetro) e la riempie d'olio; lit alza la fiamma e manda i due fasci; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, yb = y - 26 * k, X = (v) => x + v * k, Y = (v) => yb - v * k;
    const foot = () => { c.beginPath(); c.moveTo(X(-20), Y(34)); c.lineTo(X(-64), Y(0)); c.lineTo(X(64), Y(0)); c.lineTo(X(20), Y(34)); c.closePath(); };
    const bowl = () => { c.beginPath(); c.moveTo(X(-30), Y(98)); c.bezierCurveTo(X(-88), Y(94), X(-88), Y(40), X(-34), Y(34)); c.lineTo(X(34), Y(34)); c.bezierCurveTo(X(88), Y(40), X(88), Y(94), X(30), Y(98)); c.closePath(); };
    const glass = () => { c.beginPath(); c.moveTo(X(-26), Y(110)); c.bezierCurveTo(X(-68), Y(132), X(-60), Y(192), X(-24), Y(216)); c.lineTo(X(-20), Y(252)); c.lineTo(X(20), Y(252)); c.lineTo(X(24), Y(216)); c.bezierCurveTo(X(60), Y(192), X(68), Y(132), X(26), Y(110)); c.closePath(); };
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; foot(); c.stroke(); bowl(); c.stroke(); glass(); c.stroke(); c.restore(); }
    if (b <= 0) return;
    const a1 = ease(prog(b, 0, 0.2)), a2 = ease(prog(b, 0.14, 0.42)), a3 = ease(prog(b, 0.38, 0.7)), oil = ease(prog(b, 0.55, 0.98)), pilot = ease(prog(b, 0.85, 1)), fl = 0.9 + 0.1 * Math.sin(t * 8) * Math.sin(t * 5.3);
    if (lit > 0) { // i due fasci, come il faro che gira
      const sw = Math.sin(t * 1.1); c.save(); c.globalCompositeOperation = 'lighter';
      for (const f of [-1, 1]) { const L = 330 * k * (0.58 + 0.42 * f * sw), g = c.createLinearGradient(x, 0, x + f * L, 0); g.addColorStop(0, K(BEAMC, 0.5 * lit)); g.addColorStop(1, K(BEAMC, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x, Y(150)); c.lineTo(x + f * L, Y(150 + 46)); c.lineTo(x + f * L, Y(150 - 46)); c.lineTo(x, Y(140)); c.closePath(); c.fill(); }
      c.restore(); glow(c, x, Y(150), 270 * k, LT, 0.42 * lit * fl);
    }
    c.save(); c.lineJoin = 'round';
    c.globalAlpha *= a1; foot(); c.fillStyle = K([16, 18, 44]); c.fill(); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3.2 * k; c.stroke(); c.restore();
    c.save(); c.globalAlpha *= a2; bowl(); c.fillStyle = K([16, 18, 44]); c.fill();
    if (oil > 0) { c.save(); bowl(); c.clip(); const oy = Y(36 + 56 * oil); c.fillStyle = K(mix(OIL, [255, 232, 170], lit), 0.92); c.fillRect(X(-90), oy, 180 * k, Y(30) - oy); c.fillStyle = K(ACC, 0.95); c.fillRect(X(-90), oy + Math.sin(t * 2) * 1.2, 180 * k, 2.6 * k); c.restore(); }
    bowl(); c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 3.4 * k; c.stroke();
    c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3 * k; c.beginPath(); c.arc(X(96), Y(66), 17 * k, -Math.PI * 0.55, Math.PI * 0.55); c.stroke(); c.restore();
    c.save(); c.globalAlpha *= a3; c.fillStyle = K(GOLD, 0.95); c.fillRect(X(-30), Y(112), 60 * k, 14 * k);
    glass(); c.fillStyle = K(mix([26, 34, 74], [255, 226, 160], 0.55 * lit), 0.5 + 0.2 * lit); c.fill(); c.strokeStyle = K(mix(PALE, LT, lit), 0.85); c.lineWidth = 2.6 * k; c.stroke();
    c.strokeStyle = K([255, 255, 255], 0.3); c.lineWidth = 2 * k; c.beginPath(); c.moveTo(X(-40), Y(150)); c.quadraticCurveTo(X(-44), Y(176), X(-26), Y(198)); c.stroke(); c.restore();
    const fa = Math.max(pilot * 0.55, lit); if (fa > 0) flm(c, t, x, Y(114), (0.75 + 1.25 * lit) * k, clamp(fa * 1.6));
    const qa = t * 0.9; c.fillStyle = K(mix(GOLD, ACC, 0.5), 0.9 * prog(b, 0.42, 0.6)); c.beginPath(); c.arc(x + Math.cos(qa) * 118 * k, Y(126) + Math.sin(qa) * 30 * k, 4.2 * k, 0, TAU); c.fill();
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
