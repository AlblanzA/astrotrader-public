"""Reel «approfondimento» (60-100 s): pagine a stile poster (pergamena + oro) con testo che compare man mano, nella zona sicura 78%.
uso: reel_deep.py spec.json out.mp4   (spec: vedi demos/*.json)"""
import sys, os, json, math, subprocess, wave
import numpy as np, cv2, cairocffi as cairo
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', '..', 'ig', 'fonts')
OUT = sys.argv[2]
LANG = sys.argv[3] if len(sys.argv) > 3 else 'it'
UI = json.load(open(os.path.join(HERE, 'deep', 'ui.json'))); LANGS = UI['langs']; LI = LANGS.index(LANG)
def U(k, sub=None):
    o = UI[k] if sub is None else UI[k][sub]; return o[LI]
def resolve(m):
    def tx(o):
        if isinstance(o, str): return o
        assert isinstance(o, list) and len(o) == 9, ('traduzione incompleta', o)
        return o[LI]
    out = []
    for s_ in m['slides']:
        k = s_['kind']
        if k == 'cover':
            out.append(dict(kind='cover', badge=s_['badge'], category=U('cat', s_['cat']), accent=UI['accent'][s_['cat']], title=tx(s_['title']), sub=' · '.join(U('trad', t) for t in s_['trad'])))
        elif k == 'close':
            out.append(dict(kind='close', badge=s_['badge'], q=tx(s_['q']), sub=tx(s_['sub']), cta=U('cta'), link='astrotraderpro.com'))
        else:
            d = dict(kind=k, tag=U('tag', s_['tag']) if s_['tag'] in UI['tag'] else tx(s_['tag']))
            if k == 'table': d['head'] = tx(s_['head']); d['rows'] = [[U('tag', r[0]), tx(r[1])] for r in s_['rows']]
            else:
                d['head'] = tx(s_['head']); d['paras'] = [[tx(p['lead']), tx(p['text'])] if isinstance(p, dict) else tx(p) for p in s_['paras']]
            d['note'] = tx(s_['note']); out.append(d)
    return dict(badge_small=m['badge_small'], slides=out)
spec = resolve(json.load(open(sys.argv[1])))
W, H, FPS = 1080, 1920, 30
CW, CH = 842, 1498                      # pagina nella zona sicura
CX0, CY0 = (W - CW) // 2, 215
M = 58; TW = CW - 2 * M
CJK = LANG in ('ja', 'zh')
GOLD = (176, 128, 36); GOLD_L = (214, 176, 80); INK = (46, 36, 24); INK2 = (96, 80, 58)

FT, FB, FI, BOLD = 'T', 'B', 'I', 'BD'
_NS = '/usr/share/fonts/opentype/noto/NotoSerifCJK-%s.ttc'; _NSa = '/usr/share/fonts/opentype/noto/NotoSansCJK-%s.ttc'
def _noto(w, idx):
    p = _NS % w
    return (p if os.path.exists(p) else _NSa % w, idx)
_FF = '/usr/share/fonts/truetype/freefont/FreeSerif%s.ttf'
FONTMAP = {
  'latin': {'T': (os.path.join(FONTS, 'Gloock-Regular.ttf'), 0), 'B': (os.path.join(FONTS, 'CrimsonPro-Regular.ttf'), 0), 'I': (os.path.join(FONTS, 'CrimsonPro-Italic.ttf'), 0), 'BD': (os.path.join(FONTS, 'CrimsonText-Bold.ttf'), 0)},
  'ru': {'T': _noto('Bold', 0), 'B': _noto('Regular', 0), 'I': _noto('Regular', 0), 'BD': _noto('Bold', 0)},
  'ja': {'T': _noto('Bold', 0), 'B': _noto('Regular', 0), 'I': _noto('Regular', 0), 'BD': _noto('Bold', 0)},
  'zh': {'T': _noto('Bold', 2), 'B': _noto('Regular', 2), 'I': _noto('Regular', 2), 'BD': _noto('Bold', 2)},
  'hi': {'T': (_FF % 'Bold', 0), 'B': (_FF % '', 0), 'I': (_FF % '', 0), 'BD': (_FF % 'Bold', 0)},
}
FKEY = LANG if LANG in FONTMAP else 'latin'
FSC = {'ru': 0.9, 'ja': 0.95, 'zh': 0.95, 'hi': 0.97}.get(LANG, 1.0)
RATE = {'hi': 4.8, 'ru': 3.9, 'zh': 5.4, 'ja': 6.3}.get(LANG, 3.8)
def F(role, sz):
    p, i = FONTMAP[FKEY][role]; return ImageFont.truetype(p, max(10, int(sz * FSC)), index=i)

# ---------- glifi disegnati (cairo, mai Unicode) ----------
def glyph(ctx, name, cx, cy, size, rgb, lw=7):
    s = size / 100.0
    ctx.save(); ctx.translate(cx - 50 * s, cy - 50 * s); ctx.scale(s, s)
    ctx.set_source_rgb(*[c / 255 for c in rgb]); ctx.set_line_width(lw); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    def line(*p):
        ctx.move_to(p[0], p[1])
        for i in range(2, len(p), 2): ctx.line_to(p[i], p[i + 1])
        ctx.stroke()
    if name == 'venere':
        ctx.arc(50, 36, 22, 0, 2 * math.pi); ctx.stroke(); line(50, 58, 50, 92); line(32, 76, 68, 76)
    elif name == 'marte':
        ctx.arc(43, 59, 22, 0, 2 * math.pi); ctx.stroke(); line(59, 43, 82, 20); line(60, 20, 82, 20, 82, 42)
    elif name == 'mercurio':
        ctx.arc(50, 52, 15, 0, 2 * math.pi); ctx.stroke(); line(50, 67, 50, 93); line(37, 81, 63, 81)
        ctx.arc(50, 25, 13, 0, math.pi); ctx.stroke()
    elif name == 'saturno':
        line(34, 8, 34, 60); line(22, 22, 46, 22)
        ctx.move_to(34, 46); ctx.curve_to(52, 34, 74, 42, 70, 62); ctx.curve_to(68, 74, 58, 82, 50, 92); ctx.stroke()
    elif name == 'sole':
        ctx.arc(50, 50, 34, 0, 2 * math.pi); ctx.stroke(); ctx.arc(50, 50, 4.5, 0, 2 * math.pi); ctx.fill()
    elif name == 'luna':
        ctx.arc(46, 50, 36, -math.pi / 2, math.pi / 2); ctx.curve_to(72, 78, 72, 22, 46, 14); ctx.stroke()
    elif name == 'giove':
        ctx.move_to(20, 30); ctx.curve_to(26, 6, 60, 10, 55, 36); ctx.curve_to(52, 50, 36, 58, 18, 62); ctx.stroke()
        line(18, 62, 84, 62); line(64, 30, 64, 94)
    elif name == 'urano':
        line(28, 14, 28, 60); line(72, 14, 72, 60); line(28, 38, 72, 38); line(50, 38, 50, 68)
        ctx.arc(50, 80, 11, 0, 2 * math.pi); ctx.stroke()
    elif name == 'nettuno':
        ctx.arc(50, 36, 28, 0, math.pi); ctx.stroke(); line(22, 8, 22, 36); line(78, 8, 78, 36); line(50, 10, 50, 94); line(34, 76, 66, 76)
        line(12, 18, 22, 8, 32, 18); line(68, 18, 78, 8, 88, 18); line(40, 20, 50, 10, 60, 20)
    elif name == 'plutone':
        ctx.arc(50, 34, 28, 0, math.pi); ctx.stroke(); ctx.arc(50, 30, 9, 0, 2 * math.pi); ctx.stroke(); line(50, 62, 50, 94); line(34, 80, 66, 80)
    elif name == 'chirone':
        line(42, 8, 42, 66); line(42, 40, 76, 10); line(42, 40, 76, 68); ctx.arc(42, 80, 14, 0, 2 * math.pi); ctx.stroke()
    elif name == 'nodo-nord':
        ctx.arc(50, 56, 28, math.pi, 2 * math.pi); ctx.stroke(); line(22, 56, 22, 74); line(78, 56, 78, 74)
        ctx.arc(22, 82, 7, 0, 2 * math.pi); ctx.stroke(); ctx.arc(78, 82, 7, 0, 2 * math.pi); ctx.stroke()
    elif name == 'nodo-sud':
        ctx.arc(50, 44, 28, 0, math.pi); ctx.stroke(); line(22, 44, 22, 26); line(78, 44, 78, 26)
        ctx.arc(22, 18, 7, 0, 2 * math.pi); ctx.stroke(); ctx.arc(78, 18, 7, 0, 2 * math.pi); ctx.stroke()
    elif name == 'fortuna':
        ctx.arc(50, 50, 36, 0, 2 * math.pi); ctx.stroke(); line(25, 25, 75, 75); line(75, 25, 25, 75)
    elif name == 'retro':       # R con coda barrata
        ctx.select_font_face('serif', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(78)
        ctx.move_to(22, 70); ctx.show_text('R'); line(58, 66, 82, 94); line(82, 66, 58, 94)
    ctx.restore()

def surface(w, h):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); return s, cairo.Context(s)
def to_np(s):
    a = np.frombuffer(s.get_data(), np.uint8).reshape(s.get_height(), s.get_width(), 4).copy(); return a[:, :, [2, 1, 0, 3]]  # BGRA premult -> RGBA

def unpremul(a):
    out = a.copy(); al = a[:, :, 3:4].astype(np.float32)
    nz = al > 0; rgb = a[:, :, :3].astype(np.float32); rgb = np.where(nz, rgb * 255 / np.maximum(al, 1), 0)
    out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8); return out

def ring_badge(glyphs, r, with_fill=True):
    """cerchio dorato con uno o due glifi; restituisce RGBA (2r+8)"""
    n = 2 * r + 16; s, c = surface(n, n)
    c.set_source_rgba(1, 1, 1, 0.0); c.paint()
    if with_fill:
        c.set_source_rgba(1, 0.98, 0.93, 0.55); c.arc(n / 2, n / 2, r, 0, 2 * math.pi); c.fill()
    c.set_source_rgb(*[v / 255 for v in GOLD]); c.set_line_width(4); c.arc(n / 2, n / 2, r, 0, 2 * math.pi); c.stroke()
    c.set_line_width(1.6); c.arc(n / 2, n / 2, r - 9, 0, 2 * math.pi); c.stroke()
    k = len(glyphs)
    for i, g in enumerate(glyphs):
        gx = n / 2 + (i - (k - 1) / 2) * r * 0.9
        if g.startswith('num:'):
            c.select_font_face('serif', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); c.set_font_size(r * 0.95)
            ext = c.text_extents(g[4:]); c.move_to(gx - ext[2] / 2 - ext[0], n / 2 + ext[3] / 2); c.set_source_rgb(*[v / 255 for v in GOLD]); c.show_text(g[4:])
        elif g == 'horizon':
            horizon(c, n / 2 + r * 0.06, n / 2, r * 0.52)
        else:
            glyph(c, g, gx, n / 2, r * (1.05 if k == 1 else 0.85), GOLD, lw=6.5 if k == 1 else 8)
    return unpremul(to_np(s))

def horizon(c, cx, cy, R):
    c.set_source_rgb(*[v / 255 for v in GOLD]); c.set_line_width(3.2)
    c.arc(cx, cy, R, 0, 2 * math.pi); c.stroke()
    c.set_line_width(2.2); c.move_to(cx - R * 1.3, cy); c.line_to(cx + R * 1.3, cy); c.stroke()
    c.move_to(cx, cy - R * 1.3); c.line_to(cx, cy + R * 1.3); c.set_dash([6, 6]); c.stroke(); c.set_dash([])
    c.arc(cx - R, cy, R * 0.13, 0, 2 * math.pi); c.fill()          # Ascendente a est (sinistra)
    c.select_font_face('serif', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    def lab(t, x, y, sz):
        c.set_font_size(sz); e = c.text_extents(t); c.move_to(x - e[2] / 2 - e[0], y + e[3] / 2); c.show_text(t)
    lab('AC', cx - R * 1.3, cy - R * 0.32, R * 0.30); lab('DC', cx + R * 1.3, cy - R * 0.32, R * 0.30)
    lab('MC', cx, cy - R * 1.46, R * 0.30); lab('IC', cx, cy + R * 1.46, R * 0.30)

# ---------- sfondo + pagina (una volta sola) ----------
def make_base():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.clip(yy / H, 0, 1)[:, :, None]
    top = np.array([22, 18, 40], np.float32); bot = np.array([10, 9, 20], np.float32)
    bg = top * (1 - g) + bot * g
    r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)[:, :, None]
    bg = bg * np.clip(1.15 - 0.35 * r ** 2, 0.5, 1.1)
    rng = np.random.default_rng(11)
    for _ in range(160):
        x, y, rr, b = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(0.6, 1.9), rng.uniform(60, 200)
        cv2.circle(bg, (int(x), int(y)), max(1, int(round(rr))), (b, b, b * 0.9), -1, cv2.LINE_AA)
    bg = np.clip(bg, 0, 255).astype(np.uint8)
    # pagina pergamena
    s, c = surface(CW, CH)
    p = cairo.LinearGradient(0, 0, 0, CH); p.add_color_stop_rgb(0, 0.965, 0.935, 0.86); p.add_color_stop_rgb(1, 0.925, 0.875, 0.775)
    rad = 34; c.new_sub_path()
    c.arc(CW - rad, rad, rad, -math.pi / 2, 0); c.arc(CW - rad, CH - rad, rad, 0, math.pi / 2); c.arc(rad, CH - rad, rad, math.pi / 2, math.pi); c.arc(rad, rad, rad, math.pi, 1.5 * math.pi); c.close_path()
    c.set_source(p); c.fill_preserve(); c.set_source_rgba(*[v / 255 for v in GOLD], 0.9); c.set_line_width(3); c.stroke()
    c.set_source_rgba(*[v / 255 for v in GOLD], 0.45); c.set_line_width(1.3)
    c.rectangle(16, 16, CW - 32, CH - 32); c.stroke()
    # ruota zodiacale tenue
    wx, wy, wr = CW * 0.70, CH * 0.60, 330
    c.set_source_rgba(*[v / 255 for v in GOLD], 0.10); c.set_line_width(2)
    for k_ in (1.0, 0.82, 0.46): c.arc(wx, wy, wr * k_, 0, 2 * math.pi); c.stroke()
    for i in range(12):
        a_ = i * math.pi / 6; c.move_to(wx + wr * 0.46 * math.cos(a_), wy + wr * 0.46 * math.sin(a_)); c.line_to(wx + wr * math.cos(a_), wy + wr * math.sin(a_)); c.stroke()
    card = to_np(s)
    base = bg.copy()
    a = card[:, :, 3:4].astype(np.float32) / 255; rgb = card[:, :, :3].astype(np.float32)
    # cairo è premoltiplicato: rgb già * alpha -> composito corretto: out = rgb + bg*(1-a)
    roi = base[CY0:CY0 + CH, CX0:CX0 + CW].astype(np.float32)
    base[CY0:CY0 + CH, CX0:CX0 + CW] = np.clip(rgb + roi * (1 - a), 0, 255).astype(np.uint8)
    return base

# ---------- testo ----------
NOSTART = set('。、，．,.！？!?：；:;）)」』】〉》”’・ー…')
NOEND = set('「『（(【〈《“‘')
def wrap(d, txt, fo, maxw):
    words = list(txt) if CJK else txt.split(); lines = []; cur = ''
    for w_ in words:
        cand = (cur + w_) if CJK else (cur + ' ' + w_).strip()
        if d.textlength(cand, font=fo) <= maxw: cur = cand
        elif CJK and w_ in NOSTART: cur = cand
        elif CJK and cur and cur[-1] in NOEND: lines.append(cur[:-1]); cur = cur[-1] + w_
        else: lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines
_dm = ImageDraw.Draw(Image.new('RGB', (10, 10)))

def text_layer(lines, fo, col, w, lh, align='left', x0=0, bullet=False):
    h = lh * len(lines) + 8; im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, ln in enumerate(lines):
        x = x0 if align == 'left' else (w - d.textlength(ln, font=fo)) / 2
        d.text((x, i * lh), ln, font=fo, fill=col + (255,))
    return np.array(im)

def wcount(*xs): return sum((len(str(x)) / 1.55 if CJK else len(str(x).split())) for x in xs)

def build_slide(sl, idx, n):
    """-> dict(groups=[(rgba, x, y)], dur, words) ; coordinate relative alla pagina"""
    kind = sl['kind']; groups = []; y = 0
    if kind == 'cover':
        acc = tuple(sl.get('accent', [62, 52, 120]))
        # fascia di categoria a colore pieno (leggibile in miniatura)
        s_, c = surface(CW, 330); rad = 34
        c.new_sub_path(); c.arc(CW - rad, rad, rad, -math.pi / 2, 0); c.line_to(CW, 330); c.line_to(0, 330); c.arc(rad, rad, rad, math.pi, 1.5 * math.pi); c.close_path()
        c.set_source_rgb(*[v / 255 for v in acc]); c.fill()
        band = unpremul(to_np(s_)); cat = sl['category'].upper()
        fc = F(BOLD, 78); cl = wrap(_dm, cat, fc, TW - 10)
        ct = text_layer(cl, fc, (252, 246, 228), CW, 90, 'center')
        cy = 100 + (330 - 100 - 90 * len(cl)) // 2
        groups.append([(band, 0, 0), (ct, 0, cy)])
        badge = ring_badge(sl['badge'], 170, True); bx = (CW - badge.shape[1]) // 2
        groups.append([(badge, bx, 390)])
        y = 390 + badge.shape[0] + 40
        ft = F(FT, 112); _w = sl['title'].split(); _tt = ' '.join(_w[:-2] + ['~'.join(_w[-2:])]) if len(_w) > 2 and len(_w[-1]) <= 2 else sl['title']; tl = [l.replace('~', ' ') for l in wrap(_dm, _tt, ft, TW)]
        t = text_layer(tl, ft, INK, CW, 124, 'center'); groups.append([(t, 0, y)]); y += 124 * len(tl) + 20
        fs = F(BOLD, 46); sl_ = wrap(_dm, U('stmt'), fs, TW - 20)
        groups.append([(text_layer(sl_, fs, GOLD, CW, 58, 'center'), 0, y)]); y += 58 * len(sl_) + 18
        f2 = F(FB, 40); l2 = wrap(_dm, sl['sub'], f2, TW - 20)
        groups.append([(text_layer(l2, f2, INK2, CW, 50, 'center'), 0, y)])
        hint = text_layer([U('hint')], F(FB, 32), INK2, CW, 40, 'center'); groups.append([(hint, 0, CH - 150)])
        return dict(groups=groups, dur=5.0, words=[1] * len(groups), cover=True)
    if kind == 'close':
        badge = ring_badge(sl['badge'], 120, True); groups.append([(badge, (CW - badge.shape[1]) // 2, 190)])
        y = 190 + badge.shape[0] + 40
        fq = F(FT, 70); ql = wrap(_dm, sl['q'], fq, TW)
        groups.append([(text_layer(ql, fq, INK, CW, 84, 'center'), 0, y)]); y += 84 * len(ql) + 24
        fs = F(FI, 46); sll = wrap(_dm, sl['sub'], fs, TW)
        groups.append([(text_layer(sll, fs, GOLD, CW, 58, 'center'), 0, y)]); y += 58 * len(sll) + 80
        # bottone
        s, c = surface(CW, 190)
        bw, bh = 640, 112; bx0 = (CW - bw) / 2; by0 = 20
        c.new_sub_path(); rr = bh / 2; c.arc(bx0 + bw - rr, by0 + rr, rr, -math.pi / 2, math.pi / 2); c.arc(bx0 + rr, by0 + rr, rr, math.pi / 2, 1.5 * math.pi); c.close_path()
        c.set_source_rgb(*[v / 255 for v in GOLD]); c.fill()
        b = unpremul(to_np(s)); im = Image.fromarray(b); d = ImageDraw.Draw(im)
        fb = F(FB, 40); tx = sl['cta']; d.text(((CW - d.textlength(tx, font=fb)) / 2, by0 + 30), tx, font=fb, fill=(255, 250, 235, 255))
        fl = F(FI, 32); d.text(((CW - d.textlength(sl['link'], font=fl)) / 2, by0 + bh + 26), sl['link'], font=fl, fill=INK2 + (255,))
        groups.append([(np.array(im), 0, y)])
        return dict(groups=groups, dur=7.0, words=[1, 1, 1, 1][:len(groups)])
    # page / table
    tag = text_layer([sl['tag'].upper()], F(BOLD, 36), GOLD, CW, 44, 'left', M); groups.append([(tag, 0, 100)])
    ft = F(FT, 74); hl = wrap(_dm, sl['head'], ft, TW)
    head = text_layer(hl, ft, INK, CW, 86, 'left', M); y = 162 + (10 if LANG == 'hi' else 0); groups.append([(head, 0, y)]); y += 86 * len(hl) + 14
    rule = np.zeros((6, CW, 4), np.uint8); rule[2:4, M:M + 170, :] = list(GOLD) + [255]; groups[-1].append((rule, 0, y)); y += 50
    wl = [wcount(sl['tag'], sl['head'])]
    AV = CH - 380 - y          # altezza disponibile per il corpo

    def body_layout(sz):
        fb_, fi_ = F(FB, sz), F(FI, sz); lh = int(sz * 1.3); gap = int(sz * 0.62); out = []; yy = 0
        if kind == 'table':
            c1 = 250
            for lab, txt in sl['rows']:
                tl_ = wrap(_dm, txt, fb_, TW - c1 - 10); hh = max(1, len(tl_)) * lh
                a1 = text_layer([lab.upper()], F(FB, int(sz * 0.62)), GOLD, CW, 40, 'left', M)
                a2 = text_layer(tl_, fb_, INK, CW, lh, 'left', M + c1)
                sep = np.zeros((4, CW, 4), np.uint8); sep[1:3, M:CW - M, :] = list(GOLD) + [70]
                out.append(([(a1, 0, yy + int(sz * 0.2)), (a2, 0, yy), (sep, 0, yy + hh + 12)], wcount(lab, txt))); yy += hh + gap + 14
        else:
            for p in sl['paras']:
                if isinstance(p, list):
                    lead, txt = p; lead_l = wrap(_dm, lead, fi_, TW - 44); body = wrap(_dm, txt, fb_, TW - 44)
                    la = text_layer(lead_l, fi_, GOLD, CW, lh, 'left', M + 44); ba = text_layer(body, fb_, INK, CW, lh, 'left', M + 44)
                    grp = [(la, 0, yy), (ba, 0, yy + lh * len(lead_l))]; hh = lh * (len(lead_l) + len(body))
                else:
                    body = wrap(_dm, p, fb_, TW - 44); hh = lh * len(body)
                    grp = [(text_layer(body, fb_, INK, CW, lh, 'left', M + 44), 0, yy)]
                dia = np.zeros((40, 40, 4), np.uint8); cv2.fillConvexPoly(dia, np.array([[20, 6], [30, 20], [20, 34], [10, 20]]), list(GOLD) + [255]); grp.append((dia, M - 6, yy + int(sz * 0.25)))
                out.append((grp, wcount(p if not isinstance(p, list) else ' '.join(p)))); yy += hh + gap
        return out, yy - gap
    for sz in (60, 56, 52, 48, 44, 40):
        out, hh = body_layout(sz)
        if hh <= AV: break
    if hh > AV: print('WARN overflow', kind, sl['head'][:30], hh, AV)
    if sz < 46: print('INFO small', sz, kind, sl['head'][:30])
    off = y + max(0, int((AV - hh) * 0.25))
    for grp, w_ in out:
        groups.append([(l, x, yy + off) for (l, x, yy) in grp]); wl.append(w_)
    # nota + badge + piè di pagina
    sep = np.zeros((6, CW, 4), np.uint8); sep[2:4, M:CW - M, :] = list(GOLD) + [110]; fixed = [(sep, 0, CH - 345)]
    if sl.get('note'):
        fn = F(FI, 44); nl = wrap(_dm, sl['note'], fn, 520)
        if len(nl) > 3: print('WARN nota lunga', sl['note'][:30])
        nt = text_layer(nl, fn, GOLD, CW, 54, 'left', M); fixed.append((nt, 0, CH - 300 + (2 - min(len(nl), 3)) * 14))
    badge = ring_badge(sl.get('badge_small', spec['badge_small']), 62, True); fixed.append((badge, CW - M - badge.shape[1] + 8, CH - 335))
    groups.append(fixed); wl.append(wcount(sl.get('note', '')))
    total = sum(wl)
    return dict(groups=groups, dur=max(4.2, 1.8 + total / RATE), words=wl, y_end=y)

# ---------- tempi ----------
slides = [build_slide(sl, i, len(spec['slides'])) for i, sl in enumerate(spec['slides'])]
starts = []; t_ = 0.0
for s_ in slides: starts.append(t_); t_ += s_['dur']
TOT = t_ + 0.8
print('slide', len(slides), 'durata', round(TOT, 1), 's', [round(s_['dur'], 1) for s_ in slides])
if os.environ.get('LAYOUT_ONLY'): sys.exit(0)

base = make_base()
foot = text_layer([U('foot')], F(FB, 28), INK2, CW, 36, 'center')
def ease(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3

def blend(f, layer, x, y, alpha):
    if alpha <= 0.004: return
    h, w = layer.shape[:2]; X0, Y0 = CX0 + x, CY0 + y
    x0, y0 = max(X0, 0), max(Y0, 0); x1, y1 = min(X0 + w, W), min(Y0 + h, H)
    if x1 <= x0 or y1 <= y0: return
    sub = layer[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0]
    a = sub[:, :, 3:4].astype(np.float32) / 255 * alpha
    roi = f[y0:y1, x0:x1].astype(np.float32)
    rgb = sub[:, :, :3].astype(np.float32)
    # PIL layers sono straight alpha; i layer cairo (badge) sono premoltiplicati: li convertiamo una volta in build (vedi sotto)
    f[y0:y1, x0:x1] = np.clip(roi * (1 - a) + rgb * a, 0, 255).astype(np.uint8)

def frame(t):
    f = base.copy()
    # indice slide
    i = max(k for k in range(len(starts)) if starts[k] <= t) if t < t_ else len(slides) - 1
    s_ = slides[i]; lt = t - starts[i]; dur = s_['dur']
    # progresso (segmenti)
    n = len(slides); sw = (TW - (n - 1) * 8) / n
    for k in range(n):
        x0 = CX0 + M + int(k * (sw + 8)); x1 = x0 + int(sw)
        fill = 1.0 if k < i else (min(lt / dur, 1.0) if k == i else 0.0)
        cv2.rectangle(f, (x0, CY0 + 56), (x1, CY0 + 60), (206, 190, 160), -1)
        if fill > 0: cv2.rectangle(f, (x0, CY0 + 56), (x0 + int((x1 - x0) * fill), CY0 + 60), GOLD, -1)
    blend(f, foot, 0, CH - 78, 1.0)
    cum = np.cumsum([0] + s_['words'])[:-1]; tot_w = max(1, sum(s_['words']))
    fade_out = 1.0 - ease((lt - (dur - 0.35)) / 0.35) if i < len(slides) - 1 else 1.0
    for gi, g in enumerate(s_['groups']):
        last = gi == len(s_['groups']) - 1 and s_['groups'][gi][0][1] == 0 and s_['groups'][gi][0][2] == CH - 345
        if last: t0 = 0.2
        else: t0 = 0.15 + (cum[gi] / tot_w) * dur * 0.55
        e = 1.0 if s_.get('cover') and i == 0 else ease((lt - t0) / 0.5)
        for (lay, x, y) in g:
            blend(f, lay, x, y + int(18 * (1 - e)), e * fade_out)
    return f

# ---------- audio ----------
SR = 44100
def make_audio(path):
    subprocess.run([sys.executable, os.path.join(HERE, 'ambient.py'), path + '.amb.wav', str(TOT + 1)], check=True)
    w = wave.open(path + '.amb.wav'); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(np.float32) / 32767; w.close()
    n = int(TOT * SR); a = a[:n]
    if len(a) < n: a = np.pad(a, ((0, n - len(a)), (0, 0)))
    SCL = [76, 79, 81, 84, 88, 91, 93, 96]
    for k, st in enumerate(starts):
        note = SCL[k % len(SCL)]; fr = 440 * 2 ** ((note - 69) / 12); i0 = int((st + 0.02) * SR); L = int(2.6 * SR); tt = np.arange(L) / SR
        b = sum(amp * np.sin(2 * np.pi * fr * m * tt) * np.exp(-tt * d) for m, amp, d in [(1, 1, 1.6), (2.76, 0.3, 2.6), (5.4, 0.1, 4)]) * 0.085
        e = min(i0 + L, n); a[i0:e, 0] += b[:e - i0]; a[i0:e, 1] += b[:e - i0] * 0.9
    a *= np.clip(np.minimum(np.arange(n) / SR / 1.0, (n / SR - np.arange(n) / SR) / 2.0), 0, 1)[:, None]
    a /= max(0.01, np.abs(a).max()) / 0.85
    w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype('<i2').tobytes()); w.close()
    os.remove(path + '.amb.wav')

if os.environ.get('STILLS'):      # solo fotogrammi di prova
    for tt_ in os.environ['STILLS'].split(','):
        Image.fromarray(frame(float(tt_))).save(f'{OUT}-{tt_}.png')
    sys.exit(0)
wav = OUT + '.wav'; make_audio(wav)
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav,
       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', OUT]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for k in range(int(TOT * FPS)):
    p.stdin.write(frame(k / FPS).tobytes())
p.stdin.close(); p.wait(); os.remove(wav)
print('ok', OUT, round(TOT, 1))
