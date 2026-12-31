/* Parabola di Venere in casa 7 — «La voce dall'altra parte».
   Scene proprie: p1 la gola fra due rupi al tramonto, la donna che chiama e l'eco che risponde; p2 l'eco come un riflesso di luce sull'altra rupe, che fa tutto ciò che fa lei;
   p3 la risposta diversa, lo straniero sull'altra rupe, le due voci che si scontrano; p4 lei si volta, lui posa un'asse sul vuoto, lei ne posa una;
   p5 asse dopo asse il ponte si chiude e i due si incontrano a metà, con il sole che tramonta dietro; cta la gola da lontano con il ponte acceso.
   Motivo: un ponte ad arco fra due pile, che cresce dalle due parti e si accende nel punto dove le metà si toccano. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, ACC, sc, lin, sky, glow, stars, chart, fig, o2, off2 } = A;
  const R = rng(707), TY = 1085, EL = 352, ER = 728, MID = 540, MY = 826, HIS = [255, 204, 120], FS = 0.8;
  const MOTES = Array.from({ length: 24 }, () => ({ x: 130 + R() * 820, v: 26 + R() * 44, p: R(), w: R() * TAU }));
  const JAG = Array.from({ length: 9 }, () => R());
  const SKY = [[[40, 34, 92], [150, 92, 120], [250, 178, 112]], [[26, 20, 70], [124, 52, 92], [236, 112, 78]], [[8, 10, 34], [28, 30, 82], [84, 62, 112]]];
  const mix = (a, b, k) => [0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], clamp(k))));
  const ridgeY = (x) => 1172 - 44 * Math.sin(x * 0.006 + 1) - 20 * Math.sin(x * 0.017);
  // la gola: cielo (k 0 sera dorata, 1 tramonto rosso, 2 crepuscolo), sole che scende nel varco, crinale lontano, fiume, le due rupi
  function land(c, t, o = {}) {
    const k = o.k || 0, a = k <= 1 ? SKY[0] : SKY[1], b = k <= 1 ? SKY[1] : SKY[2], u = k <= 1 ? k : k - 1, col = [0, 1, 2].map((i) => mix(a[i], b[i], u));
    sky(c, C(col[0][0], col[0][1], col[0][2]), C(col[1][0], col[1][1], col[1][2]), C(col[2][0], col[2][1], col[2][2])); stars(c, t, clamp(k - 0.9), 0);
    const sy = o.sun === undefined ? 900 : o.sun, sa = clamp(1.2 - k * 0.3);
    glow(c, MID, sy, 560, [255, 186, 120], 0.4 * sa); glow(c, MID, sy, 200, [255, 226, 170], 0.5 * sa);
    c.fillStyle = C(255, Math.round(lerp(234, 170, clamp(k))), Math.round(lerp(178, 104, clamp(k))), sa); c.beginPath(); c.arc(MID, sy, 78, 0, TAU); c.fill();
    const fc = mix(mix([78, 52, 100], [60, 30, 72], k), [16, 18, 48], k - 1); c.fillStyle = C(fc[0], fc[1], fc[2]);
    c.beginPath(); c.moveTo(-400, 2500); for (let x = -400; x <= W + 400; x += 30) c.lineTo(x, ridgeY(x)); c.lineTo(W + 400, 2500); c.closePath(); c.fill();
    for (let i = 0; i < 5; i++) { const yy = 1262 + i * 40, w = 50 + i * 26 + Math.sin(t * 1.3 + i) * 14; c.fillStyle = C(255, 206, 150, 0.3 * sa); c.fillRect(MID - w / 2 + Math.sin(t * 0.8 + i * 2) * 12, yy, w, 4); }
    const cc = mix(mix([22, 17, 46], [17, 10, 34], k), [6, 7, 20], k - 1);
    for (const g of [-1, 1]) {
      const e = g < 0 ? EL : ER; c.fillStyle = C(cc[0], cc[1], cc[2]); c.beginPath(); c.moveTo(MID + g * 1100, TY); c.lineTo(e, TY);
      for (let i = 0; i < JAG.length; i++) c.lineTo(e - g * (8 + JAG[(i + (g > 0 ? 4 : 0)) % 9] * 30 + i * 5), TY + 36 + i * 90);
      c.lineTo(MID + g * 1100, 2500); c.closePath(); c.fill();
      c.strokeStyle = C(255, 198, 132, 0.12 + 0.3 * sa); c.lineWidth = 3; c.beginPath(); c.moveTo(MID + g * 1100, TY); c.lineTo(e, TY); c.stroke();
    }
    for (const m of MOTES) { const v = (t * m.v / 700 + m.p) % 1, x = m.x + Math.sin(t * 0.6 + m.w) * 30, y = 1240 - v * 760, al = Math.sin(v * Math.PI) * 0.5; c.fillStyle = C(255, 232, 196, al); c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }
  }
  // una voce: archi di luce che partono da (x0, y0) e attraversano la gola; jag = voce che stride
  function call(c, t, x0, y0, dir, col, a, o = {}) {
    if (a <= 0) return; const reach = o.reach || 430, n = o.n || 4, ang = dir > 0 ? 0 : Math.PI; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const u = (t * (o.sp || 0.42) + i / n) % 1, r = 36 + u * reach, al = a * Math.sin(u * Math.PI), wob = o.jag ? Math.sin(t * 23 + i * 3) * 0.14 * o.jag : 0;
      c.strokeStyle = C(col[0], col[1], col[2], 0.9 * al); c.lineWidth = 7 - u * 3.5; c.beginPath(); c.arc(x0, y0, r, ang - 0.4 + wob, ang + 0.4 + wob); c.stroke();
      glow(c, x0 + dir * r, y0, 30, col, 0.5 * al);
    }
  }
  // le due voci che si scontrano a metà della gola
  function clash(c, t, a) {
    if (a <= 0) return; glow(c, MID, MY, 150, [255, 240, 214], 0.3 * a * (0.6 + 0.4 * Math.sin(t * 17)));
    c.strokeStyle = C(255, 244, 220, 0.9 * a); c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + Math.floor(t * 8) * 0.7, r0 = 16 + (i % 2) * 10, r1 = 46 + ((i * 37 + Math.floor(t * 8) * 13) % 44); c.beginPath(); c.moveTo(MID + Math.cos(an) * r0, MY + Math.sin(an) * r0); c.lineTo(MID + Math.cos(an) * r1, MY + Math.sin(an) * r1); c.stroke(); }
  }
  // le due note che girano una intorno all'altra sopra il punto d'incontro
  function duet(c, t, x, y, a, r = 46) {
    if (a <= 0) return;
    [[ACC, 0], [HIS, Math.PI]].forEach(([col, ph]) => { for (let j = 5; j >= 0; j--) { const an = t * 1.7 + ph - j * 0.16, px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * 0.5 - Math.sin(t * 0.8) * 8, al = a * (1 - j / 6); glow(c, px, py, 34 - j * 3, col, 0.55 * al); if (!j) { c.fillStyle = C(255, 246, 226, 0.95 * a); c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill(); } } });
  }
  // il ponte: kl e kr dicono quanto è cresciuta ciascuna metà (1 = fino al centro); rope = le corde, lit = il punto d'incontro acceso
  function bridge(c, t, kl, kr, o = {}) {
    const lit = o.lit || 0, rope = o.rope || 0;
    const half = (x0, x1) => {
      const d = Math.sign(x1 - x0), n = Math.floor(Math.abs(x1 - x0) / 27 + 0.02); if (n <= 0) return; const xe = x0 + d * n * 27;
      c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 5; c.beginPath(); c.moveTo(x0, TY + 12); c.quadraticCurveTo((x0 + xe) / 2, TY + 12 + Math.abs(xe - x0) * 0.14, xe, TY + 9); c.stroke();
      for (let i = 0; i < n; i++) { const x = Math.min(x0 + d * i * 27, x0 + d * (i * 27 + 24)); c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(x, TY - 4, 24, 13); c.fillStyle = C(255, 210, 146, 0.6 + 0.35 * lit); c.fillRect(x, TY - 5, 24, 2.6); }
      if (n * 27 < MID - EL - 6) glow(c, xe, TY, 70, [255, 220, 160], 0.6);
    };
    half(EL - 8, lerp(EL - 8, MID, clamp(kl))); half(ER + 8, lerp(ER + 8, MID, clamp(kr)));
    if (rope > 0) {
      c.strokeStyle = C(INK[0], INK[1], INK[2], rope); c.lineWidth = 9; c.lineCap = 'round'; for (const x of [EL - 20, ER + 20]) { c.beginPath(); c.moveTo(x, TY); c.lineTo(x, TY - 96 * rope); c.stroke(); }
      c.lineWidth = 3.5; c.beginPath(); c.moveTo(EL - 20, TY - 94); c.quadraticCurveTo(MID, TY - 94 + 84 + Math.sin(t * 1.1) * 4, ER + 20, TY - 94); c.stroke();
      c.strokeStyle = C(255, 210, 146, 0.4 * rope); c.lineWidth = 1.6; c.beginPath(); c.moveTo(EL - 20, TY - 96); c.quadraticCurveTo(MID, TY - 96 + 84 + Math.sin(t * 1.1) * 4, ER + 20, TY - 96); c.stroke();
    }
    if (lit > 0) { glow(c, MID, TY - 4, 190, [255, 224, 170], 0.5 * lit * (0.85 + 0.15 * Math.sin(t * 2.4))); c.fillStyle = C(255, 244, 214, 0.95 * lit); c.beginPath(); c.arc(MID, TY - 4, 7, 0, TAU); c.fill(); }
  }
  const woman = (c, t, x, o = {}) => fig(c, t, x, TY, FS, { kind: 'gown', top: 'bun', face: o.face || 1, arm: o.arm === undefined ? 30 : o.arm, head: o.head || 0, lean: o.lean || 0, walk: o.walk || 0, phase: o.phase || 0, trim: ACC, warm: o.warm || 0 });
  const man = (c, t, x, o = {}) => fig(c, t, x, TY, FS, { kind: 'tunic', top: 'cap', beard: 1, face: -1, arm: o.arm === undefined ? 34 : o.arm, head: o.head || 0, lean: o.lean || 0, walk: o.walk || 0, phase: o.phase || 0, trim: HIS, warm: o.warm || 0, seed: 4 });
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), up = ease(prog(s, 1.0, 2.0)), back = ease(prog(s, l1 + 0.6, l1 + 1.8)), out = ease(prog(s, 1.5, 2.4)) * (1 - back), echo = ease(prog(s, l1 - 0.4, l1 + 0.8));
      land(c, t, { k: 0.25 * prog(s, 0, d), sun: lerp(850, 900, prog(s, 0, d)) });
      woman(c, t, 250, { arm: lerp(lerp(34, -34, up), 12, back), head: lerp(-up * 6, -10, back), warm: 0.5 * echo });
      call(c, t, 296, MY, 1, ACC, out); call(c, t, ER + 40, MY, -1, ACC, echo * 0.85, { sp: 0.36 });
    },
    p2(c, t, s, d) {
      const g = ease(prog(s, 0.2, 1.8)), wave = -18 + Math.sin(s * 2.1) * 26, nod = Math.sin(s * 2.1 + 0.6) * 7 - 4;
      c.translate(540, 960); c.scale(1.05, 1.05); c.translate(-540, -960);
      land(c, t, { k: 0.25 + 0.3 * prog(s, 0, d), sun: lerp(900, 950, prog(s, 0, d)) });
      woman(c, t, 250, { arm: wave, head: nod, warm: 0.5 });
      if (g > 0) { glow(c, 830, TY - 170, 260, ACC, 0.3 * g * (0.8 + 0.2 * Math.sin(t * 2.6))); c.save(); c.globalAlpha = 0.6 * g; fig(c, t, 830, TY, FS, { kind: 'gown', top: 'bun', face: -1, arm: wave, head: nod, trim: ACC, warm: 1 }); c.restore(); }
      call(c, t, 296, MY, 1, ACC, 0.7, { reach: 440 }); call(c, t, 784, MY, -1, ACC, 0.7 * g, { reach: 440 });
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), gh = 1 - ease(prog(s, 0, 1.0)), his = ease(prog(s, 0.3, 1.3)), come = eout(prog(s, l1 - 0.3, l1 + 2.0)), fight = ease(prog(s, l2 - 0.2, l2 + 0.8));
      const mx = lerp(1130, 830, come), jolt = ease(prog(s, 0.4, 1.0));
      land(c, t, { k: 0.55 + 0.45 * prog(s, 0, d), sun: lerp(950, 1020, prog(s, 0, d)) });
      if (gh > 0) { glow(c, 830, TY - 170, 260, ACC, 0.3 * gh); c.save(); c.globalAlpha = 0.6 * gh; fig(c, t, 830, TY, FS, { kind: 'gown', top: 'bun', face: -1, arm: -18, trim: ACC, warm: 1 }); c.restore(); }
      woman(c, t, 250, { arm: lerp(lerp(-18, 40, jolt), -46 + Math.sin(s * 7) * 8, fight), head: lerp(-jolt * 12, Math.sin(s * 6) * 6, fight) });
      if (come > 0) man(c, t, mx, { walk: come < 1 ? 1 : 0, phase: s * 6, arm: lerp(34, -46 + Math.sin(s * 7 + 2) * 8, fight), head: fight * Math.sin(s * 6 + 1.4) * 6 });
      call(c, t, lerp(ER + 90, 784, come), MY, -1, HIS, his, { jag: fight }); call(c, t, 296, MY, 1, ACC, fight, { jag: 1 }); clash(c, t, fight);
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), away = ease(prog(s, 0.5, 1.5)) * (1 - ease(prog(s, l2 - 0.5, l2 + 0.3))), kr = ease(prog(s, l1 + 0.4, l1 + 2.0)), kl = ease(prog(s, l2 + 0.3, l2 + 1.1)), stepR = ease(prog(s, l1 - 0.3, l1 + 0.8)), stepL = ease(prog(s, l2 - 0.4, l2 + 0.4));
      land(c, t, { k: 1 + 0.3 * prog(s, 0, d), sun: lerp(1020, 1080, prog(s, 0, d)) });
      call(c, t, 84, MY + 10, 1, ACC, 0.4 * away, { reach: 150, n: 3, sp: 0.3 });
      bridge(c, t, 0.36 * kl, 0.36 * kr);
      woman(c, t, lerp(250, 292, stepL), { face: away > 0.5 ? -1 : 1, arm: lerp(lerp(30, 62, away), lerp(30, 52, kl) , stepL), head: away * 16, lean: stepL * 7 * (1 - kl * 0.4), walk: stepL > 0 && stepL < 1 ? 1 : 0, phase: s * 6, warm: 0.4 * kl });
      man(c, t, lerp(830, 792, stepR), { arm: lerp(34, 54, stepR), lean: stepR * 7 * (1 - kr * 0.4), walk: stepR > 0 && stepR < 1 ? 1 : 0, phase: s * 6, warm: 0.4 * kr });
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), grow = prog(s, 0.2, l1 - 1.0), k = lerp(0.36, 1, ease(grow)), wk = ease(prog(s, 0.8, l1 - 0.3)), met = ease(prog(s, l1 - 0.5, l1 + 0.7)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        land(c, t, { k: 1.3 + 0.4 * prog(s, 0, d), sun: lerp(1080, 1150, prog(s, 0, d)) });
        bridge(c, t, k, k, { lit: met, rope: met });
        woman(c, t, lerp(292, 446, wk), { arm: lerp(40, -6, met), head: -met * 6, walk: wk > 0 && wk < 1 ? 1 : 0, phase: s * 6, warm: 0.6 * met });
        man(c, t, lerp(792, 634, wk), { arm: lerp(44, -6, met), head: -met * 6, walk: wk > 0 && wk < 1 ? 1 : 0, phase: s * 6 + 1, warm: 0.6 * met });
        duet(c, t, MID, MY - 40, met);
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: la gola vista da più lontano, il ponte acceso, i due a metà e le due note che salgono insieme
  function finale(c, t, s) {
    const z = 1.12 - ease(prog(s, 0, 9)) * 0.24, up = ease(prog(s, 0.4, 3.2)) * 250;
    c.save(); c.translate(540, 1000 - up); c.scale(z, z); c.translate(-540, -1000);
    land(c, t, { k: 1.72, sun: 1152 }); bridge(c, t, 1, 1, { lit: 1, rope: 1 });
    woman(c, t, 446, { arm: -6 + Math.sin(t * 1.6) * 4, head: -6, warm: 0.6 }); man(c, t, 634, { arm: -6 + Math.sin(t * 1.6 + 1) * 4, head: -6, warm: 0.6 });
    duet(c, t, MID, MY - 40 - ease(prog(s, 1, 8)) * 150, 1, 46 + ease(prog(s, 1, 8)) * 30);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 430, 380, { alpha: 0.2 * wa, hi: 0.6 });
  }
  // motivo: due pile e un ponte ad arco; b lo fa crescere dalle due parti fino al centro, lit accende il punto d'incontro e le due note; ghost = contorno tratteggiato
  function motif(c, t, x, y, s, b, lit, ghost) {
    const w = 270 * s, yb = y - 60 * s, ph = 250 * s, pw = 62 * s, rise = 130 * s, x0 = x - w + pw, sp = 2 * (w - pw), yd = yb - ph * 0.72;
    const arch = (k0, k1) => { c.beginPath(); for (let i = 0; i <= 20; i++) { const u = lerp(k0, k1, i / 20), px = x0 + u * sp, py = yd - Math.sin(u * Math.PI) * rise; if (i) c.lineTo(px, py); else c.moveTo(px, py); } };
    const piers = () => { c.beginPath(); c.rect(x - w, yb - ph, pw, ph); c.rect(x + w - pw, yb - ph, pw, ph); };
    if (ghost > 0) { c.setLineDash([14, 12]); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.6 * ghost); c.lineWidth = 3; piers(); c.stroke(); arch(0, 1); c.stroke(); c.setLineDash([]); }
    if (b <= 0) return;
    if (lit > 0) { glow(c, x, yd - rise, ph * 1.5, [255, 214, 150], 0.5 * lit); glow(c, x, yb - 8 * s, 150 * s, [255, 196, 130], 0.5 * lit); c.fillStyle = C(255, 214, 150, 0.9 * lit); c.beginPath(); c.arc(x, yb, 58 * s, Math.PI, 0); c.fill(); }
    c.save(); c.globalAlpha *= clamp(b * 1.5); c.lineCap = 'round';
    c.fillStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.5); c.fillRect(x - w * 1.14, yb, w * 2.28, 5 * s);
    c.fillStyle = C(Math.round(lerp(12, 70, lit)), Math.round(lerp(13, 46, lit)), Math.round(lerp(34, 40, lit))); piers(); c.fill(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.9); c.lineWidth = 3.5; piers(); c.stroke();
    const k = clamp((b - 0.12) / 0.8) * 0.5;
    if (k > 0) for (const [k0, k1] of [[0, k], [1, 1 - k]]) { c.strokeStyle = C(Math.round(lerp(26, 96, lit)), Math.round(lerp(24, 62, lit)), Math.round(lerp(52, 48, lit))); c.lineWidth = 26 * s; arch(k0, k1); c.stroke(); c.strokeStyle = C(GOLD[0], GOLD[1], GOLD[2], 0.95); c.lineWidth = 3.5; c.save(); c.translate(0, -12 * s); arch(k0, k1); c.stroke(); c.restore(); c.strokeStyle = C(ACC[0], ACC[1], ACC[2], 0.5 + 0.4 * lit); c.lineWidth = 2.5; c.save(); c.translate(0, 13 * s); arch(k0, k1); c.stroke(); c.restore(); }
    if (k > 0 && k < 0.5) for (const u of [k, 1 - k]) glow(c, x0 + u * sp, yd - Math.sin(u * Math.PI) * rise, 60 * s, [255, 224, 170], 0.6);
    c.restore();
    if (lit > 0) { const ky = yd - rise; c.fillStyle = C(255, 246, 220, 0.95 * lit); c.beginPath(); c.arc(x, ky, 9 * s, 0, TAU); c.fill(); duet(c, t, x, ky - 96 * s, lit, 70 * s); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
