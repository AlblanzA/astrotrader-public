/* Parabola di Venere in Leone — «La danzatrice e il fuoco».
   Scene proprie: p1 l'accampamento fra le dune al tramonto, il grande fuoco e la danzatrice con i bracciali d'oro davanti al cerchio;
   p2 un altro si alza a danzare e lei volta le spalle; p3 oltre il cerchio, nel buio, una ragazza timida danza da sola;
   p4 la danzatrice prende un tizzone dal fuoco, esce dal cerchio, alza la luce davanti alla ragazza, pianta la fiaccola nella sabbia e si siede a guardare;
   p5 la notte delle molte fiaccole attorno al fuoco, verso l'alba; cta l'accampamento da lontano con il cerchio di piccole fiamme.
   Motivo: la fiaccola tenuta in alto da un braccio con i bracciali, che accende attorno un cerchio di piccole fiamme. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, moon, embers, flame, chart, fig, o2, off2 } = A;
  const R = rng(508), GY = 1250, FX = 400, HOME = 680, GIRL = 1400, PLANT = 1245, LT = [255, 226, 170], COOL = [150, 170, 255];
  const K = (col, a = 1) => C(col[0], col[1], col[2], a);
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const SKY = { night: [[7, 8, 28], [22, 22, 68], [58, 46, 104]], dusk: [[32, 24, 74], [128, 66, 104], [244, 142, 84]], dawn: [[44, 52, 116], [178, 118, 138], [255, 198, 142]] };
  const far = (x) => GY - 176 - 84 * Math.sin(x * 0.0042 + 0.6) - 32 * Math.sin(x * 0.011 + 2);
  const near = (x) => GY - 44 - 30 * Math.sin(x * 0.0063 + 4) - 12 * Math.sin(x * 0.017);
  const TENTS = [[-820, 300, 240], [-330, 300, 250], [150, 310, 310], [800, 290, 300], [1075, 300, 250], [1790, 280, 230]];
  const UP = Array.from({ length: 22 }, () => ({ x: 90 + R() * 900, v: 30 + R() * 50, p: R() }));
  // gli spettatori del cerchio (seduti): due in primo piano ai lati, due più indietro oltre il fuoco
  const SPEC = [{ x: 190, y: GY + 2, s: 0.66, kind: 'robe', top: 'cap' }, { x: 292, y: GY - 22, s: 0.5, kind: 'gown', top: 'scarf' }, { x: 516, y: GY - 22, s: 0.5, kind: 'robe', top: 'hood' }, { x: 900, y: GY + 2, s: 0.62, kind: 'robe', top: 'bare', beard: 1 }];
  // le fiaccole piantate attorno al fuoco (scarto da FX, profondità): prima quelle dietro, poi quelle davanti
  const RING = [[-330, -44], [-165, -54], [150, -54], [268, -44], [300, 46], [95, 64], [-95, 64], [-340, 46]];
  // cielo, stelle e luna: fuori dalla trasformazione di camera (non si ingrandiscono)
  function backdrop(c, t, o = {}) {
    const dusk = o.dusk || 0, dawn = o.dawn || 0, col = [0, 1, 2].map((i) => mix(mix(SKY.night[i], SKY.dusk[i], dusk), SKY.dawn[i], dawn));
    sky(c, K(col[0]), K(col[1]), K(col[2])); stars(c, t, clamp(1 - dusk * 0.6 - dawn * 0.8) * 0.8 + 0.2, -(o.dx || 0) * 0.04);
    moon(c, 850 - (o.dx || 0) * 0.03, 330, 56, 0.9 * (1 - dawn * 0.75) * (1 - dusk * 0.45));
    if (dusk > 0) glow(c, 150, GY - 70, 720, [255, 160, 96], 0.34 * dusk);
    if (dawn > 0) glow(c, 920, GY - 90, 780, [255, 206, 150], 0.36 * dawn);
    return col;
  }
  // la camera: cx = punto del mondo che sta al centro dello schermo, z = ingrandimento attorno al suolo
  function cam(c, cx, z = 1, py = GY, sy = GY) { c.translate(540, sy); c.scale(z, z); c.translate(-cx, -py); }
  function tent(c, t, x, y, w, h, warm, i) {
    const col = mix([66, 54, 104], [150, 90, 80], 0.55 * warm);
    c.fillStyle = K(col); c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.15, y - h * 0.5, x - 7, y - h); c.lineTo(x + 7, y - h); c.quadraticCurveTo(x + w * 0.15, y - h * 0.5, x + w / 2, y); c.closePath(); c.fill();
    c.strokeStyle = K(ACC, 0.32 + 0.2 * warm); c.lineWidth = 3; for (const u of [-0.3, 0.3]) { c.beginPath(); c.moveTo(x + u * 14, y - h); c.quadraticCurveTo(x + u * w * 0.5, y - h * 0.5, x + u * w, y); c.stroke(); }
    c.fillStyle = K([8, 8, 22]); c.beginPath(); c.moveTo(x, y - h * 0.56); c.quadraticCurveTo(x - w * 0.03, y - h * 0.2, x - w * 0.1, y); c.lineTo(x + w * 0.1, y); c.quadraticCurveTo(x + w * 0.03, y - h * 0.2, x, y - h * 0.56); c.fill();
    c.fillStyle = K(LT, 0.28 + 0.1 * Math.sin(t * 2.3 + i)); c.beginPath(); c.moveTo(x, y - h * 0.4); c.lineTo(x - w * 0.05, y); c.lineTo(x + w * 0.05, y); c.closePath(); c.fill();
    const fw = Math.sin(t * 2.6 + i * 1.7) * 7; c.strokeStyle = K([20, 18, 40]); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - h + 4); c.lineTo(x, y - h - 40); c.stroke();
    c.fillStyle = K(ACC, 0.85); c.beginPath(); c.moveTo(x, y - h - 40); c.quadraticCurveTo(x + 20, y - h - 40 + fw, x + 42, y - h - 31 + fw); c.quadraticCurveTo(x + 20, y - h - 26 + fw * 0.5, x, y - h - 24); c.closePath(); c.fill();
  }
  // il deserto: dune lontane chiare di luna, dune vicine, tende, suolo con la pozza di luce del fuoco
  function desert(c, t, col, cx, o = {}) {
    const x0 = cx - 1700, x1 = cx + 1700, sh = (cx - 540) * 0.5, fire = o.fire === undefined ? 1 : o.fire;
    c.fillStyle = K(mix([58, 56, 116], col[2], 0.3)); c.beginPath(); c.moveTo(x0, GY + 4); for (let x = x0; x <= x1; x += 30) c.lineTo(x, far(x - sh)); c.lineTo(x1, GY + 4); c.closePath(); c.fill();
    c.strokeStyle = K([206, 208, 250], 0.3); c.lineWidth = 3; c.beginPath(); for (let x = x0; x <= x1; x += 30) { if (x === x0) c.moveTo(x, far(x - sh)); else c.lineTo(x, far(x - sh)); } c.stroke();
    c.fillStyle = K(mix([30, 27, 66], col[2], 0.14)); c.beginPath(); c.moveTo(x0, GY + 4); for (let x = x0; x <= x1; x += 30) c.lineTo(x, near(x)); c.lineTo(x1, GY + 4); c.closePath(); c.fill();
    TENTS.forEach(([x, w, h], i) => tent(c, t, x, near(x) + 16, w, h, fire * clamp(1 - Math.abs(x - FX) / 900), i));
    c.fillStyle = K([11, 9, 23]); c.fillRect(x0, GY, x1 - x0, 1900); c.fillStyle = K([255, 200, 130], 0.13); c.fillRect(x0, GY, x1 - x0, 3);
    if (fire > 0) { c.save(); c.translate(FX, GY + 34); c.scale(1, 0.15); glow(c, 0, 0, 640, [255, 150, 70], 0.55 * fire); c.restore(); }
  }
  function bonfire(c, t, a, s = 1) {
    c.lineCap = 'round'; for (const [x1, y1, x2, y2] of [[-96, 6, 58, -44], [96, 6, -58, -44], [-76, 0, 76, 0]]) { c.strokeStyle = K(INK); c.lineWidth = 22; c.beginPath(); c.moveTo(FX + x1, GY + y1); c.lineTo(FX + x2, GY + y2); c.stroke(); c.strokeStyle = K([255, 170, 90], 0.25 + 0.4 * a); c.lineWidth = 3; c.beginPath(); c.moveTo(FX + x1, GY + y1 - 8); c.lineTo(FX + x2, GY + y2 - 8); c.stroke(); }
    flame(c, t, FX, GY - 16, 1.1 * s, a); embers(c, t, FX, GY - 150, 170, 640, a);
    c.fillStyle = K([26, 22, 44]); for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(FX + i * 38, GY + 8 + (3 - Math.abs(i)) * 3, 19, 11, 0, 0, TAU); c.fill(); }
  }
  // la mano di una figura (stesse misure di fig)
  const hand = (x, y, s, f, arm, o = {}) => { const hh = lerp(1, 0.6, o.sit || 0), px = 24 + Math.cos(arm * D) * 116, py = -250 * hh + Math.sin(arm * D) * 116, a = (o.lean || 0) * D; return [x + f * s * (px * Math.cos(a) - py * Math.sin(a)), y - (o.bob || 0) * s + s * (px * Math.sin(a) + py * Math.cos(a))]; };
  // figura che danza: fig più il secondo braccio (arm2) e, per la danzatrice, i bracciali d'oro (gold) su tutte e due le braccia
  function mover(c, t, x, y, s, o = {}) {
    const f = o.face || 1, hh = lerp(1, 0.6, o.sit || 0), bob = o.walk ? Math.abs(Math.sin(o.phase || 0)) * 7 * o.walk : 0, gold = o.gold || 0;
    const T = () => { c.translate(x, y - bob * s); c.scale(s * f, s); c.rotate((o.lean || 0) * D); c.lineCap = 'round'; };
    const bang = (sx, ang, L) => { const ca = Math.cos(ang * D), sa = Math.sin(ang * D); for (const u of [0.62, 0.78]) { const px = sx + ca * L * u, py = -250 * hh + sa * L * u; c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 6; c.beginPath(); c.moveTo(px - sa * 14, py + ca * 14); c.lineTo(px + sa * 14, py - ca * 14); c.stroke(); glow(c, px, py, 30, GOLD, 0.55 * gold * (0.55 + 0.45 * Math.sin(t * 7 + u * 20 + sx))); } };
    if (o.arm2 !== undefined) { c.save(); T(); c.strokeStyle = K(INK); c.lineWidth = 24; c.beginPath(); c.moveTo(-14, -250 * hh); c.lineTo(-14 + Math.cos(o.arm2 * D) * 112, -250 * hh + Math.sin(o.arm2 * D) * 112); c.stroke(); c.strokeStyle = K([255, 190, 120], 0.22 + 0.4 * (o.warm || 0)); c.lineWidth = 2.5; c.beginPath(); c.moveTo(-14, -262 * hh); c.lineTo(-14 + Math.cos(o.arm2 * D) * 112, -262 * hh + Math.sin(o.arm2 * D) * 112); c.stroke(); if (gold) bang(-14, o.arm2, 112); c.restore(); }
    fig(c, t, x, y, s, o);
    if (gold && o.arm !== undefined) { c.save(); T(); bang(24, o.arm, 116); c.restore(); }
  }
  const dancer = (c, t, x, s, o = {}) => mover(c, t, x, GY + 2, s, Object.assign({ kind: 'gown', top: 'bun', trim: ACC, gold: 1 }, o));
  const girl = (c, t, x, s, o = {}) => mover(c, t, x, GY + 2, s, Object.assign({ kind: 'tunic', top: 'scarf', trim: LT }, o));
  // i gesti della danza: k = quanto si muove (0 ferma, 1 piena), sp = velocità
  const sway = (t, k, sp = 3.1, ph = 0) => ({ lean: Math.sin(t * sp + ph) * 6 * k, arm: lerp(40, -34 + Math.sin(t * sp + ph + 0.6) * 30, k), arm2: lerp(140, 208 + Math.sin(t * sp + ph + 0.6) * 26, k), walk: 0.8 * k, phase: t * sp + ph, head: -6 * k + Math.sin(t * sp * 0.5 + ph) * 5 * k });
  // il velo: un nastro di luce che segue la mano
  function veil(c, t, hx, hy, dir, a) { if (a <= 0) return; c.lineCap = 'round'; c.lineJoin = 'round'; for (let j = 0; j < 2; j++) { c.beginPath(); for (let i = 0; i <= 18; i++) { const px = hx + dir * i * 8 + Math.sin(t * 4.2 - i * 0.5 + j) * i * 1.3, py = hy + i * (5 + j * 3) + Math.cos(t * 3.4 - i * 0.45 + j * 2) * i * 1.6; if (i) c.lineTo(px, py); else c.moveTo(px, py); } const g = c.createLinearGradient(hx, hy, hx + dir * 150, hy + 110); g.addColorStop(0, K(j ? LT : ACC, 0.85 * a)); g.addColorStop(1, K(ACC, 0)); c.strokeStyle = g; c.lineWidth = 5 - j * 2; c.stroke(); } }
  // la fiaccola: bastone da (bx,by) lungo ang (gradi, -90 = in alto), testa fasciata e fiamma
  function torch(c, t, bx, by, ang, L, lit, s = 1) {
    const ca = Math.cos(ang * D), sa = Math.sin(ang * D), tx = bx + ca * L, ty = by + sa * L; c.lineCap = 'round';
    c.strokeStyle = K(INK); c.lineWidth = 9 * s; c.beginPath(); c.moveTo(bx, by); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = K([255, 196, 130], 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 3 * s, by); c.lineTo(tx - 3 * s, ty); c.stroke();
    c.strokeStyle = K(mix([44, 32, 40], [150, 70, 30], lit)); c.lineWidth = 17 * s; c.beginPath(); c.moveTo(tx - ca * 24 * s, ty - sa * 24 * s); c.lineTo(tx, ty); c.stroke();
    if (lit > 0) flame(c, t + bx * 0.013, tx, ty + 3 * s, 0.32 * s * (0.55 + 0.45 * lit), lit);
    return [tx, ty];
  }
  const planted = (c, t, x, y, lit, s = 1) => torch(c, t, x, y + 6, -90, 168 * s, lit, s);
  // gli spettatori seduti: look = dove guardano, clap = battono le mani, skip = chi si è alzato, warm = la luce del fuoco su di loro
  function crowd(c, t, o = {}) {
    SPEC.forEach((p, i) => { if (o.only !== undefined ? o.only !== i : o.skip === i) return; const lk = o.look === undefined ? FX + 200 : o.look, cl = o.clap || 0;
      fig(c, t, p.x, p.y, p.s, { kind: p.kind, top: p.top, beard: p.beard, face: lk > p.x ? 1 : -1, sit: 1, arm: 26 + cl * (Math.sin(t * 9 + i * 2) * 14 - 16), head: -5 + Math.sin(t * 0.9 + i * 1.9) * 4, warm: 0.5 * (o.warm === undefined ? 1 : o.warm), seed: i + 2 }); });
  }
  // la notte delle molte fiaccole (p5 e finale). n = quante fiaccole accese, stand = la danzatrice si alza e danza anche lei, big = il fuoco
  function feast(c, t, st) {
    const lit = (i) => clamp(st.n - i), fa = 1, big = 1 + 0.12 * (st.big || 0);
    for (let i = 0; i < 4; i++) planted(c, t, FX + RING[i][0], GY + RING[i][1], lit(i), 0.74);
    fig(c, t, FX - 110, GY - 22, 0.5, { kind: 'gown', top: 'scarf', face: 1, sit: 1, arm: 14 + Math.sin(t * 9) * 12, head: -6, warm: 0.5, seed: 3 });
    fig(c, t, FX + 116, GY - 22, 0.5, { kind: 'robe', top: 'hood', face: 1, sit: 1, arm: 14 + Math.sin(t * 9 + 2) * 12, head: -6, warm: 0.5, seed: 4 });
    bonfire(c, t, fa, big);
    fig(c, t, FX - 425, GY + 2, 0.62, { kind: 'robe', top: 'bare', beard: 1, face: 1, sit: 1, arm: 12 + Math.sin(t * 8.4 + 1) * 13, head: -6, warm: 0.5, seed: 5 });
    const m = sway(t, 1, 2.9, 1.3); mover(c, t, FX - 240, GY + 2, 0.72, Object.assign({ kind: 'robe', top: 'cap', face: 1, warm: 0.5 }, m, { walk: 0 }));
    const g = sway(t, 1, 3.3, 0.2), gf = Math.sin(t * 0.8) > -0.3 ? 1 : -1; girl(c, t, FX + 200, 0.78, Object.assign({ face: gf, warm: 0.6 }, g));
    const [hx, hy] = hand(FX + 200, GY + 2, 0.78, gf, g.arm, { lean: g.lean }); veil(c, t, hx, hy, -gf, 0.8);
    const up = st.stand || 0, d = sway(t, up, 3.0, 2.4), dx = FX + 405;
    dancer(c, t, dx, 0.8, Object.assign({ face: -1, warm: 0.6, sit: 1 - up }, up > 0.02 ? d : { arm: 8 + Math.sin(t * 8) * 13, head: -8 }));
    for (let i = 4; i < 8; i++) planted(c, t, FX + RING[i][0], GY + RING[i][1], lit(i), 0.9);
  }
  const scenes = {
    p1(c, t, s, d) {
      const k = ease(prog(s, 0, d)), fa = 0.2 + 0.8 * ease(prog(s, 0.2, 2.0)), amp = 0.25 + 0.75 * ease(prog(s, 0.6, 2.4));
      const col = backdrop(c, t, { dusk: 1 - 0.8 * k }); cam(c, 540, 1 + 0.04 * k);
      desert(c, t, col, 540, { fire: fa }); crowd(c, t, { only: 1, look: HOME, warm: fa }); crowd(c, t, { only: 2, look: HOME, warm: fa }); bonfire(c, t, fa);
      crowd(c, t, { only: 0, look: HOME, warm: fa }); crowd(c, t, { only: 3, look: HOME, warm: fa });
      const m = sway(t, amp), f = -1; dancer(c, t, HOME, 0.9, Object.assign({ face: f, warm: 0.7 * fa }, m));
      const [hx, hy] = hand(HOME, GY + 2, 0.9, f, m.arm, { lean: m.lean }); veil(c, t, hx, hy, 1, amp * fa);
    },
    p2(c, t, s, d) {
      const a = d * 0.36, rise = ease(prog(s, a - 0.5, a + 0.5)), go = ease(prog(s, a + 0.5, a + 1.5)), turn = ease(prog(s, a + 0.2, a + 1.3)), amp = 1 - ease(prog(s, 0.3, a - 0.2));
      const col = backdrop(c, t, {}); cam(c, 540, 1.04);
      desert(c, t, col, 540); crowd(c, t, { only: 1, look: lerp(HOME, 240, rise), clap: 1 - rise }); crowd(c, t, { only: 2, look: lerp(HOME, 240, rise), clap: 1 - rise }); bonfire(c, t, 1);
      // l'uomo con il berretto si alza dal cerchio e danza
      const mx = lerp(190, 236, go), mm = sway(t, go, 2.9, 1.3);
      mover(c, t, mx, GY + 2, 0.66 + 0.06 * rise, Object.assign({ kind: 'robe', top: 'cap', face: 1, warm: 0.5, sit: 1 - rise }, rise < 1 ? { arm: 26 } : mm, { walk: 0 }));
      crowd(c, t, { only: 3, look: lerp(HOME, 240, rise), clap: 1 - rise });
      // lei volta le spalle e guarda i propri bracciali
      const m = sway(t, amp), f = turn > 0.5 ? 1 : -1, x = lerp(HOME, HOME + 24, turn), arm = lerp(m.arm, -24 + Math.sin(s * 1.6) * 5, turn), arm2 = lerp(m.arm2, 118, turn);
      dancer(c, t, x, 0.9, { face: f, warm: 0.6, lean: m.lean * (1 - turn) - 3 * turn, arm, arm2, head: lerp(m.head, 12, turn), walk: turn > 0.05 && turn < 0.95 ? 1 : m.walk, phase: turn > 0.05 && turn < 0.95 ? s * 7 : m.phase, gold: 1 + turn * 0.6 });
      const [hx, hy] = hand(x, GY + 2, 0.9, f, arm, { lean: m.lean * (1 - turn) }); veil(c, t, hx, hy, 1, amp * (1 - turn));
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), pan = ease(prog(s, 0.5, Math.max(2.6, l1 - 0.3))), cx = 540 + 500 * pan, z = 1 - 0.16 * pan;
      const see = ease(prog(s, 1.4, 2.8)), amp = 1 - see, ga = ease(prog(s, 1.3, 3.0));
      const col = backdrop(c, t, { dx: cx - 540 }); cam(c, cx, z);
      desert(c, t, col, cx); crowd(c, t, { only: 1 }); crowd(c, t, { only: 2 }); bonfire(c, t, 1); crowd(c, t, { only: 0 }); crowd(c, t, { only: 3, look: 0 });
      const m = sway(t, amp), f = see > 0.5 ? 1 : -1;
      dancer(c, t, HOME, 0.9, { face: f, warm: 0.6, lean: m.lean, arm: lerp(m.arm, 34, see), arm2: lerp(m.arm2, 128, see), head: lerp(m.head, -8, see), walk: m.walk, phase: m.phase });
      const [hx, hy] = hand(HOME, GY + 2, 0.9, f, m.arm, { lean: m.lean }); veil(c, t, hx, hy, 1, amp);
      // la ragazza timida: danza piano, da sola, alla sola luce della luna
      if (ga > 0) { glow(c, GIRL, GY - 170, 300, COOL, 0.2 * ga); const g = sway(t, 0.62, 2.3, 0.7); c.save(); c.globalAlpha *= ga; girl(c, t, GIRL, 0.78, Object.assign({ face: Math.sin(t * 0.7) > 0 ? 1 : -1, trim: COOL }, g, { head: 8 + g.head })); c.restore(); }
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), l3 = lin('p4', 3), tA = l1 + 0.1, tB = l1 + 1.3, tC = l1 + 2.0, tD = Math.max(tC + 2.0, l2 - 0.5);
      const x = s < tC ? lerp(HOME, 548, ease(prog(s, tA, tB))) : lerp(548, 1090, ease(prog(s, tC, tD))), walking = (s > tA && s < tB) || (s > tC && s < tD), f = s < tA ? 1 : s < tC - 0.15 ? -1 : 1;
      const has = ease(prog(s, tB, tB + 0.45)), rise = ease(prog(s, tD - 0.3, tD + 0.7)), plant = ease(prog(s, l3, l3 + 0.9)), sit = ease(prog(s, l3 + 0.7, l3 + 1.8)), clap = ease(prog(s, l3 + 1.9, l3 + 2.5));
      const arm = lerp(lerp(lerp(lerp(40, 30, ease(prog(s, tA, tB))), -46, ease(prog(s, tB + 0.2, tC + 0.4))), -68, rise), lerp(24, 10 + Math.sin(s * 8) * 13, clap), plant);
      const cx = clamp(x + 155, 670, 1225), z = 1 + 0.1 * ease(prog(s, tD - 0.6, tD + 1.6));
      const near2 = ease(prog(s, tD - 1.0, tD + 0.2)), gd = ease(prog(s, Math.min(l3 - 0.3, l2 + 1.7), Math.min(l3 - 0.3, l2 + 1.7) + 1.3));
      const col = backdrop(c, t, { dx: cx - 540 }); cam(c, cx, z);
      desert(c, t, col, cx); crowd(c, t, { only: 1 }); crowd(c, t, { only: 2 }); bonfire(c, t, 1); crowd(c, t, { only: 0, look: x }); crowd(c, t, { only: 3, look: x });
      // la ragazza: ferma e a capo chino finché la luce non la raggiunge, poi danza
      const g = sway(t, gd, 2.9, 0.7); glow(c, GIRL, GY - 170, 300, COOL, 0.2 * (1 - near2));
      girl(c, t, GIRL, 0.78, Object.assign({ face: gd > 0.5 && Math.sin(t * 0.8) < -0.5 ? 1 : -1, warm: 0.8 * near2, trim: mix(COOL, LT, near2) }, g, { head: lerp(lerp(16, 0, ease(prog(s, l2 + 0.3, l2 + 1.3))), g.head, gd) }));
      if (gd > 0) { const [gx, gy] = hand(GIRL, GY + 2, 0.78, -1, g.arm, { lean: g.lean }); veil(c, t, gx, gy, 1, gd * 0.8); }
      // la danzatrice con il tizzone
      const o = { face: f, warm: 0.5 + 0.3 * has, arm, arm2: 128, walk: walking ? 1 : 0, phase: s * 7.4, sit, head: lerp(-4, -10, rise), gold: 1 };
      dancer(c, t, x, 0.9, o);
      const [hx, hy] = hand(x, GY + 2, 0.9, f, arm, { sit, bob: walking ? Math.abs(Math.sin(s * 7.4)) * 7 : 0 });
      if (has > 0) { const bx = lerp(hx - f * 6, PLANT, plant), by = lerp(hy + 30, GY + 6, plant), L = lerp(150, 168, plant), ang = lerp(f > 0 ? -82 : -98, -90, plant); const [tx, ty] = torch(c, t, bx, by, ang, L, has, 1); glow(c, tx, ty - 20, 520, ACC, 0.26 * has); }
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) { const col = backdrop(c, t, { dawn: 0.5 * ease(prog(s, 0.5, d)) }); c.save(); cam(c, FX, 0.84 + 0.03 * ease(prog(s, 0, d))); desert(c, t, col, FX); feast(c, t, { n: prog(s, 0.4, Math.max(2.4, l1 - 0.2)) * 8, big: ease(prog(s, l1, l1 + 1.6)) }); c.restore(); }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: l'accampamento visto da più lontano verso l'alba, il cerchio di fiaccole attorno al grande fuoco, tutti che danzano
  function finale(c, t, s) {
    const z = 0.86 - ease(prog(s, 0, 9)) * 0.16, up = ease(prog(s, 0.4, 3.2)) * 215;
    const col = backdrop(c, t, { dawn: 0.5 + 0.25 * ease(prog(s, 0, 8)) });
    c.save(); cam(c, FX, z, 1010, 1010 - up); desert(c, t, col, FX); feast(c, t, { n: 8, big: 1, stand: ease(prog(s, 0.8, 2.2)) }); c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    for (const m of UP) { const u = (t * m.v / 900 + m.p) % 1, y = 1000 - u * 900, x = m.x + Math.sin(t * 0.7 + m.p * TAU) * 46, al = Math.sin(u * Math.PI); glow(c, x, y, 26, ACC, 0.45 * al); c.fillStyle = K([255, 236, 206], 0.9 * al); c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); }
  }
  // motivo: la fiaccola tenuta in alto; b alza il braccio, fa crescere il bastone e fascia la testa; lit la accende e fa comparire attorno il cerchio di piccole fiamme; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6, ax = x - 74 * k, ay = y + 8 * k, hx = x - 8 * k, hy = y - 92 * k, tx = x + 14 * k, ty = y - 222 * k, ex = x + 2 * k, ey = y - 26 * k, rx = 204 * k, ry = 46 * k;
    const ux = (tx - hx) / Math.hypot(tx - hx, ty - hy), uy = (ty - hy) / Math.hypot(tx - hx, ty - hy);
    const P = (al, w) => [tx - ux * al * k - uy * w * k, ty - uy * al * k + ux * w * k];
    const ring = (i) => { const a = (i + 0.5) * TAU / 8; return [ex + Math.cos(a) * rx, ey + Math.sin(a) * ry, Math.sin(a)]; };
    const cup = (u = 1) => { const q = (al) => 52 - (52 - al) * u; c.beginPath(); c.moveTo(...P(52, -14)); c.lineTo(...P(q(0), -14 - 24 * u)); c.lineTo(...P(q(0), 14 + 24 * u)); c.lineTo(...P(52, 14)); c.closePath(); };
    const drop = () => { c.beginPath(); c.moveTo(tx - 30 * k, ty - 8 * k); c.bezierCurveTo(tx - 44 * k, ty - 56 * k, tx - 6 * k, ty - 62 * k, tx + 4 * k, ty - 104 * k); c.bezierCurveTo(tx + 12 * k, ty - 64 * k, tx + 46 * k, ty - 54 * k, tx + 32 * k, ty - 8 * k); c.closePath(); };
    if (ghost > 0) { c.save(); c.setLineDash([14, 12]); c.lineDashOffset = -t * 26; c.strokeStyle = K(GOLD, 0.65 * ghost); c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx, hy); c.lineTo(...P(52, 0)); c.stroke(); cup(); c.stroke(); drop(); c.stroke(); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, 0, TAU); c.stroke(); c.restore(); }
    if (b <= 0) return;
    const fl = (i) => { const [px, py, dp] = ring(i), a = clamp(lit * 9 - i); if (a > 0) flame(c, t + i * 1.7, px, py, (0.3 + 0.06 * dp) * k, a); };
    if (lit > 0) { glow(c, tx, ty - 40 * k, 480 * k, ACC, 0.36 * lit); for (let i = 4; i < 8; i++) fl(i); }
    c.save(); c.globalAlpha *= clamp(b * 3); c.lineCap = 'round'; c.lineJoin = 'round';
    const st = ease(prog(b, 0.1, 0.5)), wr = ease(prog(b, 0.45, 0.85)), [s0x, s0y] = [hx - ux * 44 * k, hy - uy * 44 * k], sx = lerp(hx, tx - ux * 40 * k, st), sy = lerp(hy, ty - uy * 40 * k, st);
    c.strokeStyle = K(INK); c.lineWidth = 19 * k; c.beginPath(); c.moveTo(s0x, s0y); c.lineTo(sx, sy); c.stroke(); c.strokeStyle = K([255, 196, 130], 0.6); c.lineWidth = 2.5; c.beginPath(); c.moveTo(s0x - 9 * k, s0y); c.lineTo(sx - 9 * k, sy); c.stroke();
    if (wr > 0) { cup(wr); c.fillStyle = K(mix([52, 38, 48], [176, 84, 34], lit)); c.fill(); c.strokeStyle = K(GOLD, 0.9); c.lineWidth = 3; c.stroke(); if (wr > 0.6) { c.beginPath(); c.moveTo(...P(30, -23)); c.lineTo(...P(30, 23)); c.stroke(); } }
    // il braccio che la tiene in alto, con i due bracciali
    if (b > 0.3) glow(c, hx, hy, 200 * k, ACC, 0.12 * (1 - lit)); c.strokeStyle = K(INK); c.lineWidth = 60 * k; c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx - 6 * k, hy + 12 * k); c.stroke(); c.fillStyle = K(INK); c.beginPath(); c.arc(hx, hy, 38 * k, 0, TAU); c.fill();
    c.strokeStyle = K([255, 190, 120], 0.5 + 0.4 * lit); c.lineWidth = 3; c.beginPath(); c.moveTo(ax - 26 * k, ay - 15 * k); c.lineTo(hx - 33 * k, hy + 2 * k); c.arc(hx, hy, 38 * k, Math.PI * 0.95, Math.PI * 1.95); c.stroke();
    c.strokeStyle = K([255, 190, 120], 0.3 + 0.3 * lit); c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(hx + 8 * k, hy - 12 * k + i * 15 * k, 20 * k, -0.9, 0.7); c.stroke(); }
    for (const u of [0.36, 0.56]) { const px = lerp(ax, hx - 6 * k, u), py = lerp(ay, hy + 12 * k, u); c.strokeStyle = K(GOLD, 0.95); c.lineWidth = 8 * k; c.beginPath(); c.moveTo(px - 25 * k, py - 19 * k); c.lineTo(px + 25 * k, py + 19 * k); c.stroke(); glow(c, px, py, 44 * k, GOLD, (0.2 + 0.5 * lit) * (0.6 + 0.4 * Math.sin(t * 5 + u * 20))); }
    c.restore();
    const sp = prog(b, 0.84, 1) * (1 - lit); if (sp > 0) { glow(c, tx, ty - 6 * k, 50 * k, ACC, 0.7 * sp * (0.7 + 0.3 * Math.sin(t * 6))); c.fillStyle = K([255, 226, 170], 0.9 * sp); c.beginPath(); c.arc(tx, ty - 6 * k, 5 * k, 0, TAU); c.fill(); }
    if (lit > 0) { flame(c, t, tx, ty + 4 * k, 0.56 * k * (0.5 + 0.5 * lit), lit); for (let i = 0; i < 4; i++) fl(i); embers(c, t, tx, ty - 50 * k, 80 * k, 200 * k, 0.7 * lit); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
