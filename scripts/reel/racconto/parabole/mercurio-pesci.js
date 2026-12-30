/* Parabola di Mercurio in Pesci — «Il ragazzo del lago e la nebbia».
   Scene proprie: p1 il lago e la barca dei messaggi, p2 il ritorno in silenzio, p3 la nebbia sul pontile,
   p4 il canto in mezzo al lago, p5 le barche che tornano, cta il lago quieto. Motivo: una barca con il lume. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, CREAM, ACC, sc, lin, sky, glow, stars, moon, glyph, chart, nightSky, fig, o2, off2 } = A;
  const AQ = ACC, HZ = 960, R = rng(1907);
  const LIGHTS = Array.from({ length: 16 }, () => ({ x: 560 + R() * 520, y: HZ - 8 - R() * 54, p: R() * TAU }));
  const FOG = Array.from({ length: 16 }, () => ({ x: R() * (W + 600), y: 620 + R() * 800, r: 260 + R() * 260, v: 10 + R() * 22, q: 0.3 + R() * 0.25 }));
  function farShore(c, t, a) {
    c.fillStyle = C(11, 14, 40); c.beginPath(); c.moveTo(-200, HZ); c.bezierCurveTo(60, HZ - 70, 260, HZ - 20, 420, HZ - 30); c.bezierCurveTo(620, HZ - 120, 900, HZ - 60, W + 200, HZ - 90); c.lineTo(W + 200, HZ + 4); c.lineTo(-200, HZ + 4); c.closePath(); c.fill();
    for (const l of LIGHTS) { const fl = 0.7 + 0.3 * Math.sin(t * 2.6 + l.p); glow(c, l.x, l.y, 22, AMBER, 0.6 * fl * a); c.fillStyle = C(255, 214, 150, 0.95 * fl * a); c.beginPath(); c.arc(l.x, l.y, 2.4, 0, TAU); c.fill(); }
  }
  function water(c, t, o = {}) {
    const g = c.createLinearGradient(0, HZ, 0, H); g.addColorStop(0, C(16, 26, 70)); g.addColorStop(0.5, C(8, 12, 36)); g.addColorStop(1, C(4, 6, 18)); c.fillStyle = g; c.fillRect(-300, HZ, W + 600, H - HZ + 300);
    if (o.moonX !== undefined) for (let i = 0; i < 18; i++) { const y = HZ + 12 + i * 21, w = (50 + i * 10) * (0.6 + 0.4 * Math.sin(t * 1.4 + i * 1.3)); c.fillStyle = C(255, 236, 190, Math.max(0, 0.34 - i * 0.017) * (o.moonA === undefined ? 1 : o.moonA)); c.fillRect(o.moonX - w / 2 + Math.sin(t * 0.9 + i) * 8, y, w, 4); }
    c.lineCap = 'round'; for (let r = 0; r < 9; r++) { const y = HZ + 26 + r * r * 5.2 + r * 22, amp = 3 + r * 1.1, wl = 90 + r * 26; c.strokeStyle = C(150, 196, 240, 0.1 + r * 0.013); c.lineWidth = 1.6 + r * 0.25; c.beginPath(); for (let x = -80; x <= W + 80; x += 20) { const yy = y + Math.sin(x / wl + t * (0.9 + r * 0.07) + r * 1.7) * amp; if (x === -80) c.moveTo(x, yy); else c.lineTo(x, yy); } c.stroke(); }
  }
  function pier(c, t, x0, x1, y) { c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 12; c.lineCap = 'butt'; for (let x = x1 - 26; x > x0; x -= 96) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 150); c.stroke(); c.strokeStyle = C(INK[0], INK[1], INK[2], 0.35); c.beginPath(); c.moveTo(x + Math.sin(t * 1.2 + x) * 3, y + 150); c.lineTo(x + Math.sin(t * 1.2 + x + 1) * 6, y + 250); c.stroke(); c.strokeStyle = C(INK[0], INK[1], INK[2]); } c.fillStyle = C(INK[0], INK[1], INK[2]); c.fillRect(x0, y, x1 - x0, 20); c.fillStyle = C(255, 200, 130, 0.3); c.fillRect(x0, y, x1 - x0, 3); }
  function lamp(c, t, x, y, la, s = 1) { const fl = 0.86 + 0.14 * Math.sin(t * 9 + x) * Math.sin(t * 5.3); glow(c, x, y, 200 * s * la * fl, AMBER, 0.5 * la); c.fillStyle = C(255, 210, 134, la); c.beginPath(); c.roundRect(x - 13 * s, y - 20 * s, 26 * s, 40 * s, 6 * s); c.fill(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 3.5 * s; c.stroke(); glow(c, x, y, 44 * s, [255, 240, 200], 0.8 * la * fl); }
  // barca: x,y = centro della chiglia sul pelo dell'acqua
  function boat(c, t, x, y, s, o = {}) {
    const a = o.alpha === undefined ? 1 : o.alpha; if (a <= 0) return; const bob = Math.sin(t * 1.3 + x * 0.01) * 5 * s, rot = Math.sin(t * 1.1 + x * 0.013) * 0.04, f = o.face || 1, ph = o.phase || 0, ro = o.row || 0;
    c.save(); c.globalAlpha *= a; c.translate(x, y + bob); c.rotate(rot); c.scale(s * f, s); c.lineCap = 'round'; c.lineJoin = 'round';
    if (o.boy !== false) fig(c, t, -16, 14, 0.56, { kind: 'tunic', top: 'cap', arm: 34 + Math.sin(ph) * 20 * ro, armLen: 120, head: o.head || 0, lean: Math.sin(ph) * 5 * ro });
    c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(-196, -76); c.lineTo(196, -76); c.quadraticCurveTo(178, -8, 112, 0); c.lineTo(-112, 0); c.quadraticCurveTo(-178, -8, -196, -76); c.closePath(); c.fill(); c.strokeStyle = C(255, 190, 120, 0.4); c.lineWidth = 3; c.stroke();
    c.strokeStyle = C(255, 190, 120, 0.6); c.lineWidth = 3.5; c.beginPath(); c.moveTo(-160, -50); c.quadraticCurveTo(0, -34, 160, -50); c.stroke(); for (let i = -2; i <= 2; i++) { c.fillStyle = C(255, 190, 120, 0.6); c.beginPath(); c.arc(i * 52, -22, 4, 0, TAU); c.fill(); }
    if (o.boy !== false) { const an = (64 + Math.sin(ph) * 26 * ro) * D, px = 40, py = -74, ex = px + Math.cos(an) * 200, ey = py + Math.sin(an) * 200; c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 9; c.beginPath(); c.moveTo(px - Math.cos(an) * 60, py - Math.sin(an) * 60); c.lineTo(ex, ey); c.stroke(); c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.ellipse(ex, ey, 30, 11, an, 0, TAU); c.fill(); c.strokeStyle = C(255, 190, 120, 0.3); c.lineWidth = 2; c.stroke(); }
    if (o.lamp) { c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 6; c.beginPath(); c.moveTo(168, -76); c.lineTo(168, -176); c.stroke(); lamp(c, t, 168, -196, o.lamp); }
    c.restore();
    c.fillStyle = C(150, 196, 240, 0.18 * a); c.beginPath(); c.ellipse(x, y + 6, 230 * s, 9 * s, 0, 0, TAU); c.fill();
  }
  function fog(c, t, k) { if (k <= 0) return; c.fillStyle = C(96, 112, 150, 0.34 * k); c.fillRect(-300, 0, W + 600, H + 300); for (const f of FOG) { const x = ((f.x - t * f.v) % (W + 600) + W + 600) % (W + 600) - 300; c.save(); c.translate(x, f.y + Math.sin(t * 0.2 + f.x) * 14); c.scale(1.9, f.q * 2); glow(c, 0, 0, f.r, [176, 192, 222], 0.2 * k); c.restore(); } }
  function rings(c, x, y, u, col, a = 1, R0 = 300) { if (a <= 0) return; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const uu = ((u + i / 3) % 1 + 1) % 1, r = 24 + uu * R0; c.strokeStyle = C(col[0], col[1], col[2], 0.85 * a * (1 - uu)); c.lineWidth = 4 * (1 - uu) + 1; c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, Math.PI * 0.12, Math.PI * 0.88); c.stroke(); } }
  function scribble(c, t, x, y, k, a) { if (k <= 0 || a <= 0) return; c.strokeStyle = C(255, 220, 150, 0.85 * a); c.lineWidth = 3.2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const n = Math.floor(160 * clamp(k)); for (let i = 0; i <= n; i++) { const u = i / 160, px = x + u * 170 + Math.sin(u * 38 + t * 0.6) * 40 * u, py = y - u * 120 + Math.cos(u * 31) * 44 * u; if (i === 0) c.moveTo(px, py); else c.lineTo(px, py); } c.stroke(); }
  function fish(c, t, x, y, u) { if (u <= 0 || u >= 1) return; const px = x + u * 150, py = y - Math.sin(u * Math.PI) * 110, an = Math.atan2(-Math.cos(u * Math.PI) * 110 * Math.PI, 150); c.save(); c.translate(px, py); c.rotate(an); c.fillStyle = C(170, 210, 236, 0.9); c.beginPath(); c.ellipse(0, 0, 30, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-26, 0); c.lineTo(-48, -14); c.lineTo(-48, 14); c.closePath(); c.fill(); c.restore(); for (const [xx, uu] of [[x, u], [x + 150, u - 0.85]]) if (uu > 0 && uu < 0.5) { c.strokeStyle = C(190, 220, 250, 0.7 * (1 - uu * 2)); c.lineWidth = 2.5; c.beginPath(); c.ellipse(xx, y + 4, 10 + uu * 90, 3 + uu * 16, 0, 0, TAU); c.stroke(); } }
  function lake(c, t, s, o = {}) { nightSky(c, t, -s * 4); if (o.moon !== 0) moon(c, 250, 330, 84, 0.95 * (o.moon === undefined ? 1 : o.moon)); farShore(c, t, o.lights === undefined ? 1 : o.lights); water(c, t, { moonX: 250, moonA: o.moon === undefined ? 1 : o.moon }); }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), bx = lerp(360, 840, prog(s, 0, d)), tangle = prog(s, l1 + 0.2, l1 + 2.4), laugh = prog(s, l1 + 1.6, l1 + 2.2);
      lake(c, t, s);
      pier(c, t, -300, 300, 1080);
      fig(c, t, 110, 1082, 0.6, { kind: 'robe', top: 'hat', lean: Math.sin(s * 9) * 4 * laugh, head: -8 * laugh }); fig(c, t, 210, 1082, 0.56, { kind: 'gown', top: 'scarf', lean: Math.sin(s * 9 + 1) * 4 * laugh, head: -8 * laugh });
      fish(c, t, 620, 1260, prog(s, 2.2, 3.4));
      boat(c, t, bx, 1160, 1.12, { row: 1, phase: s * 3.2 });
      scribble(c, t, bx + 14, 955, tangle, 1 - prog(s, d - 0.9, d - 0.2));
    },
    p2(c, t, s, d) {
      const z = 1.36, bx = lerp(760, 420, prog(s, 0, d));
      c.translate(540, 1080); c.scale(z, z); c.translate(-540, -1080);
      lake(c, t, s);
      fish(c, t, 250, 1250, prog(s, 2.6, 3.8)); fish(c, t, 700, 1300, prog(s, 0.4, 1.5));
      boat(c, t, bx, 1160, 1.12, { row: 1, phase: s * 2.6, face: -1, head: 10 });
      for (let i = 0; i < 5; i++) { const u = ((s * 0.5 + i / 5) % 1); c.strokeStyle = C(150, 196, 240, 0.3 * (1 - u)); c.lineWidth = 2; c.beginPath(); c.ellipse(bx + 150 + u * 170, 1166 + i * 3, 20 + u * 30, 4, 0, 0, TAU); c.stroke(); }
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), k = ease(prog(s, 0.2, 4.6)) * 0.92, go = ease(prog(s, l2 - 0.2, d + 0.6));
      lake(c, t, s, { moon: 1 - k * 0.8, lights: 1 - k });
      pier(c, t, -300, 380, 1080);
      fig(c, t, 250, 1082, 0.92, { kind: 'gown', top: 'scarf', arm: 30, hold: 'lantern', head: -4 });
      boat(c, t, 760, 1230, 0.9, { boy: false }); boat(c, t, 420, 1300, 1.0, { boy: false, face: -1 });
      boat(c, t, lerp(560, 1010, go), lerp(1160, 1120, go), lerp(1.08, 0.82, go), { row: go > 0.02 ? 1 : 0, phase: s * 3.4, lamp: 1, alpha: 1 - go * 0.55 });
      fog(c, t, k);
      const far = prog(s, l1 - 0.3, l1 + 0.8) * (0.6 + 0.4 * Math.sin(t * 3.2)); glow(c, 930, 936, 90, AMBER, 0.6 * far); c.fillStyle = C(255, 224, 160, far); c.beginPath(); c.arc(930, 936, 4, 0, TAU); c.fill();
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), sing = prog(s, l1 + 1.4, l1 + 2.2), ans = ease(prog(s, l2 + 0.8, l2 + 2.2)), row0 = 1 - prog(s, 0.6, 2.2);
      const bx = lerp(380, 450, ease(prog(s, 0, 3))) + ans * prog(s, l2 + 1.5, d) * 130;
      nightSky(c, t, -s * 3, 0.3); water(c, t, {});
      if (ans > 0) { glow(c, 960, 800, 260 * ans, AMBER, 0.5 * ans); c.fillStyle = C(255, 226, 164, ans); c.beginPath(); c.arc(960, 800, 6, 0, TAU); c.fill(); }
      boat(c, t, bx, 1180, 1.3, { row: Math.max(row0, ans * prog(s, l2 + 1.5, l2 + 2.2)), phase: s * 3.0, lamp: 1, head: -8 * sing });
      fog(c, t, 1 - ans * 0.45);
      rings(c, bx - 12, 950, s * 0.42, [255, 222, 150], sing, 330);
      rings(c, 960, 800, s * 0.42 + 0.5, AQ, ans, 300);
      glow(c, bx + 218, 925, 150, AMBER, 0.35);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), ex = ease(prog(s, l1 - 0.5, l1 + 0.7));
      if (ex < 1) {
        const k = lerp(0.8, 0.45, prog(s, 0, l1));
        lake(c, t, s, { moon: 0.4, lights: 0.2 });
        pier(c, t, -300, 400, 1080);
        fig(c, t, 330, 1082, 0.66, { kind: 'tunic', top: 'cap', head: -12, arm: -20, armLen: 100 });
        for (let i = 0; i < 3; i++) { const u = eout(prog(s, 0.4 + i * 1.3, 5.2 + i * 1.3)); boat(c, t, lerp(1300, 640 + i * 150, u), 1170 + i * 60, 0.82 + i * 0.1, { row: u < 0.97 ? 1 : 0, phase: s * 3 + i, face: -1, lamp: 1 }); }
        fog(c, t, k);
        rings(c, 350, 890, s * 0.4, [255, 222, 150], 1, 420);
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l1 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 1) - 0.5)); },
  };
  // finale: il lago quieto, le barche a casa, i cerchi sull'acqua
  function finale(c, t, s) {
    const z = 1.22 - ease(prog(s, 0, 9)) * 0.28, up = ease(prog(s, 0.4, 3.4)) * 250;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    lake(c, t, s, { lights: 0.8 });
    pier(c, t, -400, 400, 1080);
    fig(c, t, 330, 1082, 0.66, { kind: 'tunic', top: 'cap', head: -10 });
    boat(c, t, 620, 1160, 0.84, { boy: false, face: -1, lamp: 1 }); boat(c, t, 830, 1230, 0.94, { boy: false, face: -1, lamp: 1 }); boat(c, t, 500, 1262, 1.0, { boy: false, lamp: 1 });
    for (let i = 0; i < 4; i++) { const u = ((s * 0.22 + i / 4) % 1), x = [700, 240, 900, 480][i], y = [1380, 1340, 1320, 1430][i]; c.strokeStyle = C(170, 214, 240, 0.5 * (1 - u)); c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, 20 + u * 150, 5 + u * 30, 0, 0, TAU); c.stroke(); }
    fog(c, t, 0.22);
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 600, 500, 400, { alpha: 0.26 * wa, hi: 0.7 });
    rings(c, 360, 700 - up * 0.6, s * 0.3, [255, 222, 150], 0.7, 520);
  }
  // motivo: una barca con il lume (b = compare, lit = lume acceso e cerchi del canto, ghost = sagoma tratteggiata)
  function motif(c, t, x, y, s, b, lit, ghost) {
    const k = s / 0.6;
    if (ghost > 0) { c.save(); c.translate(x, y - 30 * k); c.setLineDash([14, 18]); c.lineDashOffset = -t * 30; c.strokeStyle = C(255, 214, 140, 0.75 * ghost); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-196 * k, -76 * k); c.lineTo(196 * k, -76 * k); c.quadraticCurveTo(178 * k, -8 * k, 112 * k, 0); c.lineTo(-112 * k, 0); c.quadraticCurveTo(-178 * k, -8 * k, -196 * k, -76 * k); c.stroke(); c.restore(); }
    if (b <= 0) return;
    c.lineCap = 'round'; for (let r = 0; r < 4; r++) { const yy = y - 26 * k + r * 16 * k; c.strokeStyle = C(150, 196, 240, (0.5 - r * 0.09) * clamp(b * 3 - r * 0.5)); c.lineWidth = 2.6; c.beginPath(); for (let px = -300 * k; px <= 300 * k; px += 16) { const py = yy + Math.sin(px / (60 * k) + t * 1.2 + r) * 5 * k; if (px === -300 * k) c.moveTo(x + px, py); else c.lineTo(x + px, py); } c.stroke(); }
    boat(c, t, x, y - 30 * k, k, { boy: true, lamp: lit > 0 ? lit : 0.0001, alpha: clamp(b * 1.6 - 0.2), head: -8 * lit });
    if (lit > 0) { glow(c, x, y - 150 * k, 420 * k, AQ, 0.2 * lit); rings(c, x - 12 * k, y - 240 * k, t * 0.4, [255, 222, 150], lit, 300 * k); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
