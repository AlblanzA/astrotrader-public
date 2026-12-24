"""Reel v3: ~25 s, gancio in movimento, elenco con ingressi animati, finale che chiude il loop.
uso: reel3.py card.jpg out.mp4 lang pianeta audio.wav"""
import sys, os, json, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
card_path, out_mp4, lang, planet, audio, HOUSE = sys.argv[1:7]
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
T_HOOK, T_ROW0, T_ROW, T_SUM, T_NAT, T_CTA, T_LOOP, T_END = 2.6, 2.6, 3.0, 17.8, 21.4, 26.6, 30.1, 30.6
I = json.load(open(os.path.join(HERE, 'i18n.json')))
_t = I['text'][lang]
MN = json.load(open(os.path.join(HERE, 'meanings.json')))
Q = _t['q'].replace('{P}', I['planets'][planet][lang]); C = _t['c']; N = _t['n']; D = _t['d']
card = Image.open(card_path).convert('RGB'); a = np.array(card)

def sep_rows(im):
    g = np.array(im.convert('L')).astype(int); out = []
    for y in range(540, 1120):
        seg = g[y, 100:1000]; nb = (g[y-4, 100:1000] + g[y+4, 100:1000]) / 2
        if np.mean(seg - nb > 2.5) > 0.97:
            if not out or y - out[-1][-1] > 6: out.append([y])
            else: out[-1].append(y)
    return [int(np.mean(x)) for x in out]
seps = sep_rows(card)
if len(seps) < 5: seps = [int(600 + i * (1052 - 600) / 5) for i in range(1, 6)]; print('seps fallback')

# stima dello sfondo della card (sfumatura) per estrarre solo testo/figure e ricomporli sul nostro sfondo
c0 = a[:, 20:40].mean(axis=1); c1 = a[:, 1040:1060].mean(axis=1)
xs = np.linspace(0, 1, 1080)[None, :, None]
est = (c0[:, None, :] * (1 - xs) + c1[:, None, :] * xs)
sub_full = np.clip(a.astype(np.float32) - est - 5, 0, 255).astype(np.uint8)
def crop_sub(x0, y0, x1, y1, s):
    r = sub_full[y0:y1, x0:x1]
    return cv2.resize(r, (int(r.shape[1] * s), int(r.shape[0] * s)), interpolation=cv2.INTER_LANCZOS4)

# sfondo: card sfocata e scurita, un po' piu' grande per la deriva lenta
bgi = card.resize((int(1920 * 1080 / 1350), 1920)); l = (bgi.width - W) // 2
bgi = bgi.crop((l, 0, l + W, H)).filter(ImageFilter.GaussianBlur(40))
bgi = ImageEnhance.Brightness(bgi).enhance(0.55)
bgb = cv2.resize(np.array(bgi), (int(W * 1.08), int(H * 1.08)))
vig = np.ones((H, W, 1), np.float32)
yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
vig[:, :, 0] = np.clip(1.08 - 0.28 * r ** 2, 0.55, 1)
rng = np.random.default_rng(3)
stars = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0.6, 1.8), rng.uniform(0, 6.28), rng.uniform(0.6, 2.2), rng.uniform(4, 14)) for _ in range(70)]

def ease(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def add(frame, sub, x, y, alpha):
    if alpha <= 0.003: return
    h, w = sub.shape[:2]; x0, y0 = max(x, 0), max(y, 0); x1, y1 = min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    roi = frame[y0:y1, x0:x1]; s = sub[y0 - y:y1 - y, x0 - x:x1 - x]
    cv2.addWeighted(roi, 1, s, float(alpha), 0, roi)
def rect(frame, x, y, w, h, col, alpha):
    y0, y1 = max(y, 0), min(y + h, H); x0, x1 = max(x, 0), min(x + w, W)
    if y1 <= y0 or alpha <= 0.003: return
    roi = frame[y0:y1, x0:x1]; cv2.addWeighted(roi, 1, np.full_like(roi, col), float(alpha), 0, roi)

# elementi
S = 1.12
ROWS = []; top = 553
for k in range(5):
    y0 = top if k == 0 else seps[k - 1] + 3; y1 = seps[k] - 3
    ROWS.append(crop_sub(66, y0, 1014, y1, S))
SUMM = crop_sub(66, seps[4] + 4, 1014, 1168, S)
GAP = 24; y_start = 800
tot = sum(r.shape[0] for r in ROWS) + GAP * 4 + 40 + SUMM.shape[0]
if y_start + tot > 1610:
    f = (1610 - y_start) / tot; ROWS = [cv2.resize(r, (int(r.shape[1] * f), int(r.shape[0] * f))) for r in ROWS]; SUMM = cv2.resize(SUMM, (int(SUMM.shape[1] * f), int(SUMM.shape[0] * f)))
ypos = []; y = y_start
for r in ROWS: ypos.append(y); y += r.shape[0] + GAP
Y_SUM = y + 26
HEADER = crop_sub(40, 40, 1040, 560, 1.07)
POR0 = crop_sub(800, 55, 1025, 305, 1.0)
_m = np.zeros(POR0.shape[:2], np.float32); _m[22:-22, 22:-22] = 1; _m = cv2.GaussianBlur(_m, (0, 0), 9)
POR0 = (POR0.astype(np.float32) * _m[:, :, None]).astype(np.uint8)
TIT0 = crop_sub(50, 325, 1030, 545, 1.0)

def font(sz):
    if lang == 'ja': return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', sz, index=0)
    if lang == 'zh': return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', sz, index=2)
    if lang == 'hi': return ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerif.ttf', sz)
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', sz)
def text_layer(items, width=W, height=760):
    im = Image.new('RGB', (width, height), (0, 0, 0)); d = ImageDraw.Draw(im); y = 0
    for txt, sz, col, gap in items:
        fo = font(sz); words = list(txt) if lang in ('ja', 'zh') else txt.split(); lines = []; cur = ''
        for w_ in words:
            cand = (cur + w_) if lang in ('ja', 'zh') else (cur + ' ' + w_).strip()
            if d.textlength(cand, font=fo) <= W - 100: cur = cand
            else: lines.append(cur); cur = w_
        lines.append(cur)
        for ln in lines:
            d.text(((width - d.textlength(ln, font=fo)) / 2, y), ln, font=fo, fill=col); y += int(sz * 1.3)
        y += gap
    return np.array(im)
def trim(a_):
    nz = np.where(a_.max(axis=(1, 2)) > 0)[0]; return a_[:nz[-1] + 4] if len(nz) else a_
KICK = trim(text_layer([(MN['planets'][planet][lang] and (I['planets'][planet][lang] + ' = ' + MN['planets'][planet][lang]), 40, (222, 184, 86), 14),
                        (_t['h'].replace('{N}', HOUSE) + ' = ' + MN['houses'][HOUSE][lang], 40, (214, 220, 245), 0)], height=300))
NAT_T = trim(text_layer([(Q, 54, (250, 246, 232), 16), (MN['ui']['find'][lang], 46, (222, 184, 86), 0)], height=420))
def step_layer(txt, k):
    im = np.zeros((96, 900, 3), np.uint8); cv2.circle(im, (48, 48), 38, (222, 184, 86), 3, cv2.LINE_AA)
    pil = Image.fromarray(im); d_ = ImageDraw.Draw(pil); fo = font(44); d_.text((48 - d_.textlength(str(k), font=fo) / 2, 22), str(k), font=fo, fill=(222, 184, 86))
    d_.text((120, 24), txt, font=font(46), fill=(240, 238, 228)); return np.array(pil)
STEPS = [step_layer(MN['ui']['s%d' % k][lang], k) for k in (1, 2, 3)]
def btn_layer():
    txt = MN['ui']['btn'][lang]; fo = font(42); tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    words = list(txt) if lang in ('ja', 'zh') else txt.split(); lines = []; cur = ''
    for w_ in words:
        cand = (cur + w_) if lang in ('ja', 'zh') else (cur + ' ' + w_).strip()
        if tmp.textlength(cand, font=fo) <= 800: cur = cand
        else: lines.append(cur); cur = w_
    lines.append(cur); hh = 40 + 58 * len(lines)
    pil = Image.new('RGB', (940, hh), (0, 0, 0)); d_ = ImageDraw.Draw(pil); d_.rounded_rectangle((0, 0, 939, hh - 1), 36, fill=(222, 184, 86))
    y_ = 20
    for ln in lines: d_.text(((940 - d_.textlength(ln, font=fo)) / 2, y_), ln, font=fo, fill=(22, 24, 48)); y_ += 58
    return np.array(pil)
BTN = btn_layer()
FREE = trim(text_layer([(MN['ui']['free'][lang], 38, (214, 220, 245), 12), (N.split('：')[-1].split(': ')[-1].strip(), 46, (222, 184, 86), 14), (MN['ui']['link'][lang], 34, (150, 156, 184), 0)], height=300))
CTA = trim(text_layer([(C, 58, (250, 246, 232), 0)], height=300))
DISC = text_layer([(D, 28, (150, 156, 184), 0)], height=80)
# freccia disegnata (non Unicode)
arr = np.zeros((130, 120, 3), np.uint8)
cv2.fillPoly(arr, [np.array([[60, 125], [8, 60], [42, 60], [42, 4], [78, 4], [78, 60], [112, 60]])], (222, 184, 86), cv2.LINE_AA)

_g = np.zeros((900, 900), np.float32); cv2.circle(_g, (450, 450), 300, 1.0, -1); _g = cv2.GaussianBlur(_g, (0, 0), 120)
GLOW = np.dstack([_g * 214, _g * 176, _g * 80]).astype(np.uint8)
def hook(t):
    f = bgfr(t); z = 1.0 + 0.07 * min(t / T_HOOK, 1)
    pw = int(560 * z); por = cv2.resize(POR0, (pw, int(pw * POR0.shape[0] / POR0.shape[1])), interpolation=cv2.INTER_LINEAR)
    pulse = 0.12 + 0.06 * math.sin(t * 5)
    gy = 330 + por.shape[0] // 2; add(f, GLOW, W // 2 - GLOW.shape[1] // 2, gy - GLOW.shape[0] // 2, pulse * 2.2)
    add(f, por, (W - pw) // 2, 330 - (por.shape[0] - int(560 * POR0.shape[0] / POR0.shape[1])) // 2, 1.0)
    e = ease(t / 0.5); add(f, TIT0, 50, int(1022 + 30 * (1 - e)), 1.0)
    add(f, KICK, (W - KICK.shape[1]) // 2, 1340, ease((t - 0.6) / 0.5))
    return f
def bgfr(t):
    ox = int(40 + 20 * math.sin(t * 0.25)); oy = int(80 + 40 * (t / T_END))
    f = bgb[oy:oy + H, ox:ox + W].astype(np.float32) * vig
    f = np.clip(f, 0, 255).astype(np.uint8)
    for (sx, sy, r, ph, sp, drift) in stars:
        tw = 0.5 + 0.5 * math.sin(t * sp + ph); yv = (sy - drift * t) % H
        c = int(40 + 170 * tw); cv2.circle(f, (int(sx), int(yv)), max(1, int(round(r))), (c, c, int(c * 0.9)), -1, cv2.LINE_AA)
    return f
def stack(t):
    f = bgfr(t); e = ease(t - T_HOOK + 0.3) if False else ease((t - T_ROW0 + 0.4) / 0.5)
    add(f, HEADER, 5, 175, e)
    n_vis = 0
    for k in range(5):
        ts = T_ROW0 + k * T_ROW
        if t < ts: continue
        e = ease((t - ts) / 0.38); dim = 1.0
        nxt = T_SUM if k == 4 else T_ROW0 + (k + 1) * T_ROW
        if t > nxt: dim = 1 - 0.45 * ease((t - nxt) / 0.35)
        if t > T_SUM + 0.4: dim = min(dim, 0.55)
        yk = ypos[k] + int(46 * (1 - e)); h_ = ROWS[k].shape[0]
        if dim >= 0.99 or t < nxt:
            glow = 0.10 + 0.05 * math.sin(t * 6)
            rect(f, 0, yk - 4, W, h_ + 8, (214, 176, 80), glow * 0.7 * e); rect(f, 0, yk, 9, h_, (222, 184, 86), 0.85 * e)
        add(f, ROWS[k], 9, yk, e * dim)
    if t >= T_SUM:
        e = ease((t - T_SUM) / 0.45); ys = Y_SUM + int(40 * (1 - e))
        rect(f, 40, ys - 14, W - 80, 3, (222, 184, 86), 0.6 * e); add(f, SUMM, 9, ys, e)
    if t >= T_NAT - 0.1:
        e = ease((t - T_NAT + 0.1) / 0.45); f = (f.astype(np.float32) * (1 - 0.94 * e)).astype(np.uint8)
        if t < T_CTA:
            fo = 1 - ease((t - (T_CTA - 0.3)) / 0.3)
            add(f, NAT_T, (W - NAT_T.shape[1]) // 2, 430 + int(20 * (1 - e)), e * fo)
            for k in range(3):
                ek = ease((t - (T_NAT + 0.7 + 0.55 * k)) / 0.35); add(f, STEPS[k], 90, 760 + k * 120 + int(24 * (1 - ek)), ek * fo)
            eb = ease((t - (T_NAT + 2.6)) / 0.4); pul = 1 + 0.025 * math.sin((t - T_NAT) * 7) * (1 if eb > 0.99 else 0)
            bs = cv2.resize(BTN, (int(BTN.shape[1] * pul * (0.9 + 0.1 * eb)), int(BTN.shape[0] * pul * (0.9 + 0.1 * eb))))
            add(f, bs, (W - bs.shape[1]) // 2, 1180 + (BTN.shape[0] - bs.shape[0]) // 2, eb * fo)
            add(f, FREE, (W - FREE.shape[1]) // 2, 1180 + BTN.shape[0] + 40, ease((t - (T_NAT + 3.0)) / 0.4) * fo)
    if t >= T_CTA - 0.1:
        e = ease((t - T_CTA + 0.1) / 0.45)
        if t < T_CTA + 0.3: f = (f.astype(np.float32) * (1 - 0.0)).astype(np.uint8)
        z = 0.94 + 0.06 * e; ch = CTA.shape[0]
        cs = cv2.resize(CTA, (int(CTA.shape[1] * z), int(ch * z))); add(f, cs, (W - cs.shape[1]) // 2, 700 + (ch - cs.shape[0]) // 2, e)
        bob = int(12 * math.sin((t - T_CTA) * 7)); add(f, arr, (W - 120) // 2, 700 + ch + 40 + bob, e)
        add(f, DISC, 0, 1560, e * 0.9)
    return f
SAFE = 0.78            # zona sicura: i player (FB iPhone alti 19,5:9) tagliano ~9% per lato e coprono alto/basso
SW, SH = int(W * SAFE), int(H * SAFE); SX, SY = (W - SW) // 2, 215
def frame(t):
    f = frame0(t)
    d = 1.0
    if t >= T_NAT - 0.1: d = 1 - 0.94 * ease((t - T_NAT + 0.1) / 0.45)
    B = (bgfr(t).astype(np.float32) * d).astype(np.uint8)
    D = cv2.subtract(f, B)                      # solo il contenuto (testi, ritratto, bagliori)
    Ds = cv2.resize(D, (SW, SH), interpolation=cv2.INTER_AREA)
    out = B.copy(); roi = out[SY:SY + SH, SX:SX + SW]; cv2.add(roi, Ds, roi)
    return out
def frame0(t):
    if t < T_HOOK - 0.2: f = hook(t)
    elif t < T_HOOK + 0.2:
        x = (t - (T_HOOK - 0.2)) / 0.4; f = cv2.addWeighted(hook(min(t, T_HOOK)), 1 - x, stack(t), x, 0)
    else: f = stack(t)
    if t > T_LOOP:
        x = ease((t - T_LOOP) / (T_END - T_LOOP)); f = cv2.addWeighted(f, 1 - x, F0, x, 0)
    return f
F0 = None
F0 = hook(0.0)
n = int(T_END * FPS)
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', audio,
                      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', str(T_END), '-movflags', '+faststart', out_mp4], stdin=subprocess.PIPE)
for i in range(n): p.stdin.write(np.ascontiguousarray(frame(i / FPS)).tobytes())
p.stdin.close(); p.wait(); print('ok', seps)
