/* Parabola di Venere in casa 12 — «La giardiniera e il muro senza cancello».
   Scene proprie: p1 il giardino di notte, p2 la rosa, p3 il viandante fuori dal muro, p4 il dialogo attraverso il muro,
   p5 il cancello e l'alba, cta la stella del mattino. Motivo: un tratto di muro che diventa cancello. */
ATP.story((A) => {
  const { W, H, C, clamp, lerp, ease, eout, prog, TAU, D, rng, INK, GOLD, AMBER, CREAM, ACC, sc, lin, sky, glow, stars, moon, glyph, chart, nightSky, hearth, outline, fig, o2, off2 } = A;
  const ROSE = ACC, LEAF = [20, 56, 56], R = rng(1201);
  const BEDS = Array.from({ length: 9 }, (_, i) => ({ x: 70 + i * 120 + R() * 40, h: 150 + R() * 170, sway: (R() - 0.5) * 70, d: R(), sz: 0.8 + R() * 0.5 }));
  const FLY = Array.from({ length: 18 }, () => ({ x: R() * W, y: 720 + R() * 500, a: 30 + R() * 70, f: 0.3 + R() * 0.5, p: R() * TAU }));
  const PET = Array.from({ length: 26 }, () => ({ x: R() * W, y: R() * H, v: 30 + R() * 50, p: R() * TAU, r: 5 + R() * 6 }));
  function rose(c, t, x, y, o) {
    const g = ease(o.grow); if (g <= 0) return; const tipx = x + o.sway * g + Math.sin(t * 0.9 + x) * 5, tipy = y - o.h * g; c.lineCap = 'round';
    c.strokeStyle = C(LEAF[0], LEAF[1], LEAF[2]); c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - o.sway * 0.4, y - o.h * 0.5 * g, tipx, tipy); c.stroke();
    c.strokeStyle = C(130, 200, 180, 0.3); c.lineWidth = 1.6; c.stroke();
    for (let i = 1; i <= 3; i++) { const u = i / 4; if (g < u + 0.1) continue; const px = lerp(x, tipx, u) - o.sway * 0.2 * Math.sin(u * Math.PI), py = lerp(y, tipy, u), sd = i % 2 ? 1 : -1; c.fillStyle = C(LEAF[0], LEAF[1], LEAF[2]); c.beginPath(); c.ellipse(px + sd * 22, py - 4, 24, 10, -sd * 0.5 + Math.sin(t + i) * 0.06, 0, TAU); c.fill(); }
    if (g > 0.8) { const b = ease(o.bloom || 0), r = 32 * (o.sz || 1) * (0.34 + 0.66 * b); glow(c, tipx, tipy, r * 3.4, ROSE, 0.34 * b + 0.05);
      for (let k = 0; k < 3; k++) { const rr = r * (1 - k * 0.28), q = (0.56 + 0.22 * k) * (0.42 + 0.58 * b); c.fillStyle = C(Math.round(ROSE[0] * q), Math.round(ROSE[1] * q), Math.round(ROSE[2] * q)); for (let j = 0; j < 5; j++) { const an = j * TAU / 5 + k * 0.63 + Math.sin(t * 0.5 + x) * 0.05; c.beginPath(); c.arc(tipx + Math.cos(an) * rr * 0.45, tipy + Math.sin(an) * rr * 0.45, rr * 0.6, 0, TAU); c.fill(); } }
      c.strokeStyle = C(255, 232, 206, 0.65 * b); c.lineWidth = 2; c.beginPath(); c.arc(tipx, tipy, r * 0.2, 0, 4.4); c.stroke(); }
  }
  function wall(c, x0, x1, top, base) {
    c.fillStyle = C(16, 18, 46); c.fillRect(x0, top, x1 - x0, base - top); c.strokeStyle = C(150, 170, 230, 0.11); c.lineWidth = 2; const bh = 70;
    for (let r = 0; top + r * bh < base; r++) { const y = top + r * bh; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); for (let x = x0 - 160 + (r % 2) * 80; x < x1; x += 160) if (x > x0) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(base, y + bh)); c.stroke(); } }
    c.fillStyle = C(9, 11, 30); c.fillRect(x0 - 8, top - 24, x1 - x0 + 16, 28); c.strokeStyle = C(255, 200, 130, 0.32); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 - 8, top - 24); c.lineTo(x1 + 8, top - 24); c.stroke();
  }
  function fireflies(c, t, a, x0 = 0, x1 = W) { for (const f of FLY) { if (f.x < x0 || f.x > x1) continue; const x = f.x + Math.sin(t * f.f + f.p) * f.a, y = f.y + Math.cos(t * f.f * 1.3 + f.p) * f.a * 0.6, bl = 0.5 + 0.5 * Math.sin(t * 2.2 + f.p * 3); glow(c, x, y, 24, [220, 255, 170], 0.5 * bl * a); c.fillStyle = C(240, 255, 200, 0.9 * bl * a); c.beginPath(); c.arc(x, y, 2.6, 0, TAU); c.fill(); } }
  function scent(c, t, x0, y0, cx, cy, x1, y1, k) { if (k <= 0) return; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const o = (i - 2) * 26, w = Math.sin(t * 0.8 + i) * 22; c.setLineDash([120, 90]); c.lineDashOffset = -t * 60 - i * 70; c.strokeStyle = i % 2 ? C(ROSE[0], ROSE[1], ROSE[2], 0.42 * k) : C(255, 220, 150, 0.46 * k); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x0 + o, y0); c.quadraticCurveTo(cx + w, cy + o, x1 + o * 0.5, y1 + o * 0.6); c.stroke(); } c.setLineDash([]); }
  function ground(c, col = C(5, 6, 16)) { c.fillStyle = col; c.fillRect(-200, 1250, W + 400, 900); c.fillStyle = C(255, 200, 130, 0.12); c.fillRect(-200, 1250, W + 400, 3); }
  function dawnSky(c, t, k, dx) { sky(c, C(lerp(6, 44, k), lerp(8, 54, k), lerp(26, 118, k)), C(lerp(16, 204, k), lerp(22, 124, k), lerp(62, 136, k)), C(lerp(30, 255, k), lerp(34, 204, k), lerp(86, 150, k))); stars(c, t, 1 - k * 0.9, dx); }
  function can(c, x, y) { c.fillStyle = C(INK[0], INK[1], INK[2]); c.beginPath(); c.moveTo(x - 30, y - 62); c.lineTo(x + 34, y - 62); c.lineTo(x + 28, y); c.lineTo(x - 24, y); c.closePath(); c.fill(); c.strokeStyle = C(255, 190, 120, 0.45); c.lineWidth = 2.5; c.stroke(); c.strokeStyle = C(INK[0], INK[1], INK[2]); c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 30, y - 30); c.lineTo(x + 78, y - 66); c.stroke(); }
  function birds(c, t, a) { if (a <= 0) return; c.strokeStyle = C(30, 24, 50, 0.8 * a); c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = ((t * (60 + i * 14) + i * 260) % (W + 200)) - 100, y = 380 + i * 46 + Math.sin(t * 1.4 + i) * 16, f = Math.sin(t * 7 + i) * 9; c.beginPath(); c.moveTo(x - 16, y - f); c.lineTo(x, y); c.lineTo(x + 16, y - f); c.stroke(); } }
  // interno del giardino con il muro; open 0..1 apre il cancello, dawn 0..1 porta l'alba
  function garden(c, t, s, o) {
    const dawn = o.dawn || 0, open = o.open || 0, pan = o.pan || 0;
    dawnSky(c, t, dawn, -pan * 0.3); if (dawn < 0.9) moon(c, 840, 360, 84, 0.95 * (1 - dawn));
    if (dawn > 0) { glow(c, 540, 1100, 900, [255, 190, 140], 0.3 * dawn); birds(c, t, dawn); }
    wall(c, -200, W + 200, 700, 1250);
    if (open > 0) { const w = 138, h = 250; c.save(); c.beginPath(); c.moveTo(540 - w, 1250); c.lineTo(540 - w, 1250 - h); c.arc(540, 1250 - h, w, Math.PI, 0); c.lineTo(540 + w, 1250); c.closePath(); c.clip(); c.globalAlpha = clamp(open * 1.5 - 0.2);
      const g = c.createLinearGradient(0, 860, 0, 1250); g.addColorStop(0, C(lerp(14, 150, dawn), lerp(18, 110, dawn), lerp(54, 150, dawn))); g.addColorStop(1, C(lerp(26, 255, dawn), lerp(30, 206, dawn), lerp(80, 150, dawn))); c.fillStyle = g; c.fillRect(380, 840, 320, 420);
      c.fillStyle = C(5, 6, 16); c.beginPath(); c.moveTo(380, 1250); c.quadraticCurveTo(540, 1180, 700, 1250); c.closePath(); c.fill();
      if (o.guest > 0) { c.globalAlpha = o.guest; fig(c, t, 540, 1246, 0.74, { kind: 'robe', top: 'hat', arm: 62, hold: 'staff', beard: true, face: -1 }); }
      c.restore(); hearth(c, t, 540, 1250, 0.726, open, 0, { open: false, warm: 0.2 + 0.7 * dawn }); if (dawn > 0) glow(c, 540, 1080, 380, [255, 206, 150], 0.5 * dawn * open); }
    ground(c, C(lerp(5, 30, dawn), lerp(6, 22, dawn), lerp(16, 40, dawn)));
    BEDS.forEach((b) => { if (Math.abs(b.x - pan - 540) < 170 && open > 0) return; rose(c, t, b.x - pan, 1250, { h: b.h, sway: b.sway, sz: b.sz, grow: o.grow === undefined ? 1 : prog(o.grow, b.d * 0.6, b.d * 0.6 + 0.4), bloom: o.bloom === undefined ? 1 : prog(o.bloom, b.d * 0.6, b.d * 0.6 + 0.4) }); });
    fireflies(c, t, 1 - dawn);
  }
  const scenes = {
    p1(c, t, s, d) {
      const l1 = lin('p1', 1), pan = s * 9;
      garden(c, t, s, { pan, grow: prog(s, 0.1, 5.5), bloom: prog(s, l1 - 0.4, l1 + 3.2) });
      const gx = lerp(210, 470, ease(prog(s, 0, d))), pour = 0.5 + 0.5 * Math.sin(s * 1.5);
      fig(c, t, gx, 1252, 1.0, { kind: 'gown', top: 'bun', arm: 16 + pour * 12, hold: 'can', tilt: 8 + pour * 24, trim: ROSE, lean: pour * 2 });
      for (let i = 0; i < 7; i++) { const u = ((s * 1.3 + i / 7) % 1), x = gx + 246 + i * 3, y = 1040 + pour * 30 + u * (200 - pour * 30); c.fillStyle = C(190, 226, 255, 0.8 * pour * (1 - u)); c.beginPath(); c.ellipse(x + u * 14, y, 3, 7, 0, 0, TAU); c.fill(); }
    },
    p2(c, t, s, d) {
      const l1 = lin('p2', 1), z = 1 + ease(prog(s, 0, d)) * 0.32, cl = ease(prog(s, l1, l1 + 1.6));
      c.translate(600, 1040); c.scale(z, z); c.translate(-600, -1040);
      garden(c, t, s, { pan: 80 });
      rose(c, t, 720, 1250, { h: 330, sway: -30, sz: 1.5, grow: 1, bloom: 1 - cl * 0.55 });
      can(c, 330, 1250);
      fig(c, t, 500, 1252, 1.0, { kind: 'gown', top: 'bun', arm: lerp(-18, 40, cl), trim: ROSE, head: cl * 14, lean: -cl * 2 });
      const a = s * 1.7; c.fillStyle = C(246, 234, 208, 0.85); for (const k of [-1, 1]) { c.beginPath(); c.ellipse(720 + Math.cos(a) * 90 + k * 7, 880 + Math.sin(a * 1.3) * 50, 9, 5 + 3 * Math.sin(s * 22), k * 0.6, 0, TAU); c.fill(); }
      c.fillStyle = C(4, 5, 14, 0.3 * cl); c.fillRect(-300, 0, W + 600, 2200);
    },
    p3(c, t, s, d) {
      const l1 = lin('p3', 1), l2 = lin('p3', 2), walk = eout(prog(s, 0, l1 - 0.5)), going = 1 - prog(walk, 0.92, 1);
      nightSky(c, t, -s * 5); moon(c, 250, 360, 84, 0.95);
      glow(c, 800, 640, 520, ROSE, 0.22 + 0.04 * Math.sin(t * 1.3));
      for (let i = 0; i < 6; i++) rose(c, t, 610 + i * 92, 700, { h: 60 + (i % 3) * 22, sway: (i % 2 ? 18 : -14), sz: 0.9, grow: 1, bloom: 1 });
      wall(c, 540, W + 200, 660, 1250);
      c.fillStyle = C(5, 6, 16); c.fillRect(-200, 1250, W + 400, 900); c.setLineDash([26, 30]); c.strokeStyle = C(255, 200, 130, 0.14); c.lineWidth = 6; c.beginPath(); c.moveTo(-100, 1330); c.quadraticCurveTo(300, 1290, 1200, 1340); c.stroke(); c.setLineDash([]);
      const sm = ease(prog(s, l1 - 0.9, l1 + 0.4));
      scent(c, t, 700, 640, 420, 520, lerp(-60, 300, walk) + 50, 930, prog(s, 1.2, l1));
      fig(c, t, lerp(-160, 300, walk), 1252, 1.0, { kind: 'robe', top: 'hat', beard: true, arm: 62 + going * Math.sin(s * 6) * 8, hold: 'staff', walk: going, phase: s * 6, lean: going * 3, head: -sm * 16 });
      if (s > l2) glow(c, 330, 930, 200, ROSE, 0.2 * prog(s, l2, l2 + 1));
    },
    p4(c, t, s, d) {
      const l1 = lin('p4', 1), l2 = lin('p4', 2), ask = prog(s, 1.4, 2.2) * (1 - prog(s, l1 - 0.4, l1)), k2 = ease(prog(s, l2, l2 + 1.4));
      nightSky(c, t, -s * 5); moon(c, 540, 330, 78, 0.95);
      glow(c, 860, 1000, 460, ROSE, 0.16 + 0.1 * k2);
      ground(c);
      for (const [x, h, sw] of [[700, 150, -20], [940, 300, 30], [1010, 210, -16]]) rose(c, t, x, 1250, { h, sway: sw, sz: 1.1, grow: 1, bloom: 1 });
      scent(c, t, 900, 980, 540, 380 - 60 * k2, 330, 940, 0.55 + 0.45 * k2);
      wall(c, 486, 594, 620, 1250);
      fig(c, t, 290, 1252, 1.0, { kind: 'robe', top: 'hat', beard: true, arm: 62, hold: 'staff', head: -10 + Math.sin(s * 3) * 2 * (s > l1 ? 1 : 0) });
      fig(c, t, 800, 1252, 1.0, { kind: 'gown', top: 'bun', face: -1, arm: lerp(lerp(84, 20, ask), -34, k2), trim: ROSE, head: lerp(8, -8, k2) + ask * Math.sin(s * 5) * 3, lean: -k2 * 2 });
      fireflies(c, t, 1, 600, W); if (k2 > 0) glow(c, 320, 920, 260, ROSE, 0.26 * k2);
    },
    p5(c, t, s, d) {
      const l1 = lin('p5', 1), l2 = lin('p5', 2), open = prog(s, 0.9, l1 - 0.3), dawn = ease(prog(s, l1 - 1.6, l1 + 1.2)), ex = ease(prog(s, l2 - 0.5, l2 + 0.7));
      if (ex < 1) {
        const guest = ease(prog(s, l1 + 1.0, l1 + 2.2)), cyc = (open * 5) % 1, lift = open > 0 && open < 1 ? Math.sin(cyc * Math.PI) : 0, back = ease(prog(s, l1 - 0.2, l1 + 1.0));
        garden(c, t, s, { pan: 0, open, dawn, guest });
        const n = Math.floor(open * 5 + 0.001); for (let i = 0; i < n; i++) { c.fillStyle = C(30, 34, 64); c.strokeStyle = C(255, 200, 130, 0.35); c.lineWidth = 2; c.beginPath(); c.rect(210 + (i % 3) * 58 - (i > 2 ? -28 : 0), 1210 - Math.floor(i / 3) * 42, 54, 38); c.fill(); c.stroke(); }
        fig(c, t, lerp(360, 250, back), 1252, 1.0, { kind: 'gown', top: 'bun', arm: lerp(lerp(40, -30, lift), 70, back), hold: lift > 0.2 && cyc > 0.35 ? 'stone' : null, trim: ROSE, lean: lift * 3, head: -back * 6, warm: dawn * 0.6 });
      }
      if (ex > 0) { o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H); finale(o2, t, t - (sc.p5.start + l2 - 0.5)); c.save(); c.globalAlpha = ex; c.drawImage(off2, 0, 0); c.restore(); }
    },
    cta(c, t, s, d) { finale(c, t, t - (sc.p5.start + lin('p5', 2) - 0.5)); },
  };
  // finale: il giardino all'alba con il cancello aperto e la stella del mattino
  function finale(c, t, s) {
    const z = 1.3 - ease(prog(s, 0, 9)) * 0.36, up = ease(prog(s, 0.4, 3.2)) * 200;
    c.save(); c.translate(540, 1010 - up); c.scale(z, z); c.translate(-540, -1010);
    garden(c, t, s, { pan: 0, open: 1, dawn: 1, guest: 1 });
    fig(c, t, 250, 1252, 1.0, { kind: 'gown', top: 'bun', arm: 70, trim: ROSE, warm: 0.6 });
    c.restore();
    const wa = ease(prog(s, 2.0, 4.6)); if (wa > 0) chart(c, t, s, 540, 470, 400, { alpha: 0.2 * wa, hi: 0.6 });
    const tw = 0.8 + 0.2 * Math.sin(t * 3); glow(c, 540, 330, 150 * tw, [255, 244, 220], 0.4); c.strokeStyle = C(255, 250, 235, 0.9); c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + t * 0.1, r1 = (i % 2 ? 26 : 46) * tw; c.beginPath(); c.moveTo(540 + Math.cos(an) * 10, 330 + Math.sin(an) * 10); c.lineTo(540 + Math.cos(an) * r1, 330 + Math.sin(an) * r1); c.stroke(); } c.fillStyle = C(255, 252, 240); c.beginPath(); c.arc(540, 330, 8, 0, TAU); c.fill();
    for (const p of PET) { const y = ((p.y + p.v * t) % (H * 0.7)) + 100, x = ((p.x + Math.sin(t * 0.7 + p.p) * 60 + t * 16) % W + W) % W; c.fillStyle = C(ROSE[0], ROSE[1], ROSE[2], 0.6); c.beginPath(); c.ellipse(x, y, p.r, p.r * 0.5, t + p.p, 0, TAU); c.fill(); }
  }
  // motivo: un tratto di muro che diventa cancello (b = costruzione, lit = alba, ghost = contorno tratteggiato)
  function motif(c, t, x, y, s, b, lit, ghost) {
    if (ghost > 0) outline(c, t, x, y, s, 1.02, ghost);
    if (b <= 0) return; const w = 190 * s, h = 250 * s;
    c.save(); c.globalAlpha = clamp(b * 2.2); wall(c, x - 400 * s, x + 400 * s, y - 470 * s, y); c.restore();
    c.save(); c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h); c.arc(x, y - h, w, Math.PI, 0); c.lineTo(x + w, y); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, y - h - w, 0, y); g.addColorStop(0, C(lerp(3, 150, lit), lerp(4, 110, lit), lerp(12, 150, lit), clamp(b * 1.6 - 0.25))); g.addColorStop(1, C(lerp(3, 255, lit), lerp(4, 206, lit), lerp(12, 150, lit), clamp(b * 1.6 - 0.25))); c.fillStyle = g; c.fillRect(x - w, y - h - w, w * 2, h + w); c.restore();
    hearth(c, t, x, y, s, b, 0, { open: false, warm: 0.25 + 0.6 * lit });
    if (lit > 0) { glow(c, x, y - 200 * s, 520 * s, [255, 206, 150], 0.45 * lit); for (const k of [-1, 1]) rose(c, t, x + k * 330 * s, y, { h: 260 * s, sway: -k * 30 * s, sz: 0.9, grow: 1, bloom: lit }); const tw = 0.8 + 0.2 * Math.sin(t * 3); glow(c, x, y - 640 * s, 120 * tw, [255, 244, 220], 0.7 * lit); c.fillStyle = C(255, 252, 240, lit); c.beginPath(); c.arc(x, y - 640 * s, 6, 0, TAU); c.fill(); }
  }
  return { stage: ['p1', 'p2', 'p3', 'p4', 'p5', 'cta'], scenes, motif };
});
