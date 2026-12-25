"""Reel D «pianeta nei 12 segni» (~34 s): copertina, 12 segni (nome, dignita', parole chiave), domanda sul segno, invito al tema natale, finale in loop.
Contenuto nella zona sicura (78%) per i player 19,5:9.  uso: reel_d.py cover.jpg out.mp4 lang pianeta audio.wav [dir_card_con_d2..d13.jpg]"""
import sys, os, json, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
cover_path, out_mp4, lang, planet, audio = sys.argv[1:6]
BANDS_DIR = sys.argv[6] if len(sys.argv) > 6 else None
HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, 30
T_S0, DS = 3.0, 1.9
T_A = T_S0 + 12 * DS; T_B = T_A + 3.4; T_LOOP = T_B + 4.2; T_END = T_LOOP + 0.6
I = json.load(open(os.path.join(HERE, 'i18n.json'))); MN = json.load(open(os.path.join(HERE, 'meanings.json'))); SG = json.load(open(os.path.join(HERE, 'signs.json')))
P = I['planets'][planet][lang]; _t = I['text'][lang]
DG = {int(k): v for k, v in SG['dg'].get(planet, {}).items()}
card = Image.open(cover_path).convert('RGB')

def font(sz):
    if lang == 'ja': return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', sz, index=0)
    if lang == 'zh': return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', sz, index=2)
    if lang == 'hi': return ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerif.ttf', sz)
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', sz)
def wrap(d, txt, fo, maxw):
    words = list(txt) if lang in ('ja', 'zh') else txt.split(); lines = []; cur = ''
    for w_ in words:
        cand = (cur + w_) if lang in ('ja', 'zh') else (cur + ' ' + w_).strip()
        if d.textlength(cand, font=fo) <= maxw: cur = cand
        else: lines.append(cur); cur = w_
    lines.append(cur); return lines
def text_layer(items, width=W, height=760, maxw=W - 140):
    im = Image.new('RGB', (width, height), (0, 0, 0)); d = ImageDraw.Draw(im); y = 0
    for txt, sz, col, gap in items:
        fo = font(sz)
        for ln in wrap(d, txt, fo, maxw):
            d.text(((width - d.textlength(ln, font=fo)) / 2, y), ln, font=fo, fill=col); y += int(sz * 1.3)
        y += gap
    return np.array(im)
def trim(a_):
    nz = np.where(a_.max(axis=(1, 2)) > 0)[0]; return a_[:nz[-1] + 4] if len(nz) else a_

# sfondo: copertina sfocata e scurita
bgi = card.resize((int(1920 * 1080 / 1350), 1920)); l = (bgi.width - W) // 2
bgi = bgi.crop((l, 0, l + W, H)).filter(ImageFilter.GaussianBlur(40)); bgi = ImageEnhance.Brightness(bgi).enhance(0.55)
bgb = cv2.resize(np.array(bgi), (int(W * 1.08), int(H * 1.08)))
vig = np.ones((H, W, 1), np.float32); yy, xx = np.mgrid[0:H, 0:W]; r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
vig[:, :, 0] = np.clip(1.08 - 0.28 * r ** 2, 0.55, 1)
rng = np.random.default_rng(5)
stars = [(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0.6, 1.8), rng.uniform(0, 6.28), rng.uniform(0.6, 2.2), rng.uniform(4, 14)) for _ in range(70)]
def ease(x): x = min(max(x, 0), 1); return 1 - (1 - x) ** 3
def bgfr(t):
    ox = int(40 + 20 * math.sin(t * 0.25)); oy = int(80 + 40 * (t / T_END))
    f = np.clip(bgb[oy:oy + H, ox:ox + W].astype(np.float32) * vig, 0, 255).astype(np.uint8)
    for (sx, sy, r_, ph, sp, drift) in stars:
        tw = 0.5 + 0.5 * math.sin(t * sp + ph); yv = (sy - drift * t) % H
        c = int(40 + 170 * tw); cv2.circle(f, (int(sx), int(yv)), max(1, int(round(r_))), (c, c, int(c * 0.9)), -1, cv2.LINE_AA)
    return f
def add(f, sub, x, y, alpha):
    if alpha <= 0.003: return
    h, w = sub.shape[:2]; x0, y0 = max(x, 0), max(y, 0); x1, y1 = min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0: return
    roi = f[y0:y1, x0:x1]; cv2.addWeighted(roi, 1, sub[y0 - y:y1 - y, x0 - x:x1 - x], float(alpha), 0, roi)
def paste(f, sub, x, y, alpha, mask=None):
    h, w = sub.shape[:2]; x0, y0 = max(x, 0), max(y, 0); x1, y1 = min(x + w, W), min(y + h, H)
    if x1 <= x0 or y1 <= y0 or alpha <= 0.003: return
    roi = f[y0:y1, x0:x1].astype(np.float32); s = sub[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32)
    a_ = alpha * (mask[y0 - y:y1 - y, x0 - x:x1 - x, None] if mask is not None else 1.0)
    f[y0:y1, x0:x1] = np.clip(roi * (1 - a_) + s * a_, 0, 255).astype(np.uint8)

# copertina (gancio)
CW, CH = 960, 1200
cv_ = np.array(card.resize((CW, CH), Image.LANCZOS))
cm = np.zeros((CH, CW), np.float32); cv2.rectangle(cm, (0, 0), (CW - 1, CH - 1), 1.0, -1, cv2.LINE_AA)
_rm = Image.new('L', (CW, CH), 0); ImageDraw.Draw(_rm).rounded_rectangle((0, 0, CW - 1, CH - 1), 38, fill=255); cm = np.array(_rm).astype(np.float32) / 255
_g = np.zeros((1300, 1300), np.float32); cv2.circle(_g, (650, 650), 450, 1.0, -1); _g = cv2.GaussianBlur(_g, (0, 0), 140)
GLOW = np.dstack([_g * 214, _g * 176, _g * 80]).astype(np.uint8)
def hook(t):
    f = bgfr(t); z = 1.0 + 0.045 * min(t / T_S0, 1); w_ = int(CW * z); h_ = int(CH * z)
    img = cv2.resize(cv_, (w_, h_), interpolation=cv2.INTER_LINEAR); m = cv2.resize(cm, (w_, h_))
    cx, cy = W // 2, 880; e = ease(t / 0.35)
    add(f, GLOW, cx - GLOW.shape[1] // 2, cy - GLOW.shape[0] // 2, (0.14 + 0.06 * math.sin(t * 5)) * 2.0)
    paste(f, img, cx - w_ // 2, cy - h_ // 2 + int(40 * (1 - e)), e, m)
    return f

# segni
COL = {'dom': (232, 196, 96), 'exalt': (255, 225, 140), 'det': (170, 140, 205), 'fall': (150, 150, 190)}
def phrase(k):
    S = SG['names'][k][lang]
    if lang == 'ru': return f"{P} {SG['ru_in'][k]}"
    if lang == 'zh': return f"{P}在{S}"
    if lang == 'ja': return f"{S}の{P}"
    if lang == 'hi': return f"{S} में {P}"
    if lang in ('es', 'fr'): return f"{P} en {S}"
    if lang == 'pt': return f"{P} em {S}"
    return f"{P} in {S}"
PKW = MN['planets'][planet][lang]
def sign_layer(k):
    im = Image.new('RGB', (W, 760), (0, 0, 0)); d = ImageDraw.Draw(im); y = 0
    fo = font(98)
    for ln in wrap(d, phrase(k), fo, W - 100):
        d.text(((W - d.textlength(ln, font=fo)) / 2, y), ln, font=fo, fill=(250, 246, 232)); y += 128
    y += 8
    st = DG.get(k)
    if st:
        lab = SG['dig'][st][lang]; f2 = font(54); wlab = d.textlength(lab, font=f2); col = COL[st]
        d.rounded_rectangle(((W - wlab) / 2 - 36, y, (W + wlab) / 2 + 36, y + 92), 46, outline=col, width=3, fill=(30, 26, 20) if st in ('dom', 'exalt') else (24, 22, 36))
        d.text(((W - wlab) / 2, y + 14), lab, font=f2, fill=col); y += 128
    else: y += 16
    f3 = font(62)
    for ln in wrap(d, SG['kw'][k][lang], f3, W - 120):
        d.text(((W - d.textlength(ln, font=f3)) / 2, y), ln, font=f3, fill=(222, 184, 86)); y += 84
    y += 22; f4 = font(44)
    for ln in wrap(d, f"{P} = {PKW}", f4, W - 140):
        d.text(((W - d.textlength(ln, font=f4)) / 2, y), ln, font=f4, fill=(168, 176, 210)); y += 58
    return np.array(im)
SIGNL = [sign_layer(k) for k in range(12)]
def band(k):
    if not BANDS_DIR: return None
    p = os.path.join(BANDS_DIR, f'd{k + 2}.jpg')
    if not os.path.exists(p): return None
    a_ = np.array(Image.open(p).convert('RGB'))[110:520, :, :]
    m = np.ones((a_.shape[0], 1), np.float32); n = 90; m[-n:, 0] = np.linspace(1, 0, n) ** 1.5; m[:40, 0] = np.linspace(0, 1, 40)
    return (a_.astype(np.float32) * m[:, :, None] * 0.85).astype(np.uint8)
BANDS = [band(k) for k in range(12)]

def dots(f, k_cur, alpha):
    for k in range(12):
        x = 150 + k * 71; on = k == k_cur; done = k < k_cur
        col = (222, 184, 86) if on else ((150, 126, 62) if done else (70, 72, 92))
        cv2.circle(f, (x, 1500), 12 if on else 7, tuple(int(c * (0.35 + 0.65 * alpha)) for c in col), -1, cv2.LINE_AA)

# finale
Q = _t and SG['ui']['q'][lang].replace('{P}', P); CC = SG['ui']['c'][lang]
PANEL_A = trim(text_layer([(Q, 62, (250, 246, 232), 30), (CC, 50, (222, 184, 86), 0)], height=520))
PANEL_B_T = trim(text_layer([(MN['ui']['find'][lang], 52, (222, 184, 86), 0)], height=200))
def step_layer(txt, k):
    im = np.zeros((96, 900, 3), np.uint8); cv2.circle(im, (48, 48), 38, (222, 184, 86), 3, cv2.LINE_AA)
    pil = Image.fromarray(im); d_ = ImageDraw.Draw(pil); fo = font(44); d_.text((48 - d_.textlength(str(k), font=fo) / 2, 22), str(k), font=fo, fill=(222, 184, 86))
    d_.text((120, 24), txt, font=font(46), fill=(240, 238, 228)); return np.array(pil)
STEPS = [step_layer(MN['ui']['s%d' % k][lang], k) for k in (1, 2, 3)]
def btn_layer():
    txt = MN['ui']['btn'][lang]; fo = font(42); tmp = ImageDraw.Draw(Image.new('RGB', (10, 10))); lines = wrap(tmp, txt, fo, 800); hh = 40 + 58 * len(lines)
    pil = Image.new('RGB', (940, hh), (0, 0, 0)); d_ = ImageDraw.Draw(pil); d_.rounded_rectangle((0, 0, 939, hh - 1), 36, fill=(222, 184, 86)); y_ = 20
    for ln in lines: d_.text(((940 - d_.textlength(ln, font=fo)) / 2, y_), ln, font=fo, fill=(22, 24, 48)); y_ += 58
    return np.array(pil)
BTN = btn_layer()
FREE = trim(text_layer([(MN['ui']['free'][lang], 38, (214, 220, 245), 12), ('astrotraderpro.com', 50, (222, 184, 86), 14), (MN['ui']['link'][lang], 34, (150, 156, 184), 0)], height=300))
DISC = text_layer([(_t['d'], 28, (150, 156, 184), 0)], height=80)
arr = np.zeros((130, 120, 3), np.uint8)
cv2.fillPoly(arr, [np.array([[60, 125], [8, 60], [42, 60], [42, 4], [78, 4], [78, 60], [112, 60]])], (222, 184, 86), cv2.LINE_AA)

def inner(t):
    if t < T_S0 - 0.2: return hook(t)
    f = bgfr(t)
    if t < T_S0 + 0.25:
        x = (t - (T_S0 - 0.2)) / 0.45; return cv2.addWeighted(hook(min(t, T_S0)), 1 - ease(x), f, ease(x), 0)
    if t < T_A:
        k = min(int((t - T_S0) / DS), 11); u = t - T_S0 - k * DS
        a_ = ease(u / 0.25) * (1 - ease((u - (DS - 0.18)) / 0.18)); dy = int(34 * (1 - ease(u / 0.32)))
        if BANDS[k] is not None: add(f, BANDS[k], 0, 250 - int(10 * u), a_ * 0.9)
        add(f, SIGNL[k], 0, 690 + dy, a_); dots(f, k, a_)
        return f
    if t < T_B:
        e = ease((t - T_A) / 0.4); fo = 1 - ease((t - (T_B - 0.3)) / 0.3)
        add(f, PANEL_A, (W - PANEL_A.shape[1]) // 2, 560 + int(24 * (1 - e)), e * fo)
        bob = int(12 * math.sin((t - T_A) * 7)); add(f, arr, (W - 120) // 2, 560 + PANEL_A.shape[0] + 50 + bob, e * fo)
        add(f, DISC, 0, 1560, e * 0.9 * fo); return f
    e = ease((t - T_B) / 0.4)
    add(f, PANEL_B_T, (W - PANEL_B_T.shape[1]) // 2, 480 + int(20 * (1 - e)), e)
    for k in range(3):
        ek = ease((t - (T_B + 0.5 + 0.5 * k)) / 0.35); add(f, STEPS[k], 90, 680 + k * 120 + int(24 * (1 - ek)), ek)
    eb = ease((t - (T_B + 2.2)) / 0.4); pul = 1 + 0.025 * math.sin((t - T_B) * 7) * (1 if eb > 0.99 else 0)
    bs = cv2.resize(BTN, (int(BTN.shape[1] * pul * (0.9 + 0.1 * eb)), int(BTN.shape[0] * pul * (0.9 + 0.1 * eb))))
    add(f, bs, (W - bs.shape[1]) // 2, 1100 + (BTN.shape[0] - bs.shape[0]) // 2, eb)
    add(f, FREE, (W - FREE.shape[1]) // 2, 1100 + BTN.shape[0] + 40, ease((t - (T_B + 2.6)) / 0.4)); return f
F0 = None
def frame0(t):
    f = inner(t)
    if t > T_LOOP:
        x = ease((t - T_LOOP) / (T_END - T_LOOP)); f = cv2.addWeighted(f, 1 - x, F0, x, 0)
    return f
SAFE = 0.78; SW, SH = int(W * SAFE), int(H * SAFE); SX, SY = (W - SW) // 2, 215
def frame(t):
    f = frame0(t); B = bgfr(t)
    D = f.astype(np.int16) - B.astype(np.int16)
    Ds = cv2.resize(D, (SW, SH), interpolation=cv2.INTER_AREA)
    out = B.astype(np.int16); out[SY:SY + SH, SX:SX + SW] += Ds
    return np.clip(out, 0, 255).astype(np.uint8)
F0 = hook(0.0)
n = int(T_END * FPS)
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', audio,
                      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-t', str(T_END), '-movflags', '+faststart', out_mp4], stdin=subprocess.PIPE)
for i in range(n): p.stdin.write(np.ascontiguousarray(frame(i / FPS)).tobytes())
p.stdin.close(); p.wait(); print('ok', T_END)
