#!/usr/bin/env python3
"""Genera la biblioteca /<lang>/learn/ dagli stessi master dei reel di approfondimento.

Sorgente: scripts/reel/deep/masters/*.json (testi in 9 lingue, ordine di ui.json "langs").
Uscita:   <lang>/learn/index.html, <lang>/learn/<slug>/index.html, sitemap-learn.xml.

Le pagine sono HTML statico (niente JS), pensate per essere lette e citate dai motori
di ricerca e dalle AI (Perplexity, Gemini, Claude, Grok, ChatGPT).
Uso:  python3 scripts/gen-learn.py            (dalla radice del repo)
"""
import datetime
import glob
import html
import json
import os
import re
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEEP = os.path.join(ROOT, 'scripts', 'reel', 'deep')
SITE = 'https://astrotraderpro.com'
APP = 'https://astrotraderpro.astrotraderproapp.workers.dev/'
TODAY = datetime.date.today().isoformat()

UI = json.load(open(os.path.join(DEEP, 'ui.json'), encoding='utf-8'))
LANGS = UI['langs']  # en it es pt fr ru zh ja hi
LANG_NAMES = {'en': 'English', 'it': 'Italiano', 'es': 'Español', 'pt': 'Português', 'fr': 'Français',
              'ru': 'Русский', 'zh': '中文', 'ja': '日本語', 'hi': 'हिन्दी'}
HTML_LANG = {'zh': 'zh-Hant'}

# Testi dell'interfaccia della biblioteca (forme impersonali, mai prima persona plurale)
T = {
    'library': {'en': 'Astrology library', 'it': 'Biblioteca di astrologia', 'es': 'Biblioteca de astrología',
                'pt': 'Biblioteca de astrologia', 'fr': "Bibliothèque d'astrologie", 'ru': 'Библиотека астрологии',
                'zh': '占星學資料庫', 'ja': '占星術ライブラリー', 'hi': 'ज्योतिष पुस्तकालय'},
    'intro': {
        'en': 'Every planet, sign, house and angle of the chart read through the different astrological traditions: Mesopotamia, Hellenistic Greece, India (Jyotish), China and modern astrology. Free to read; your own natal chart is free to calculate in the app.',
        'it': "Ogni pianeta, segno, casa e angolo del tema letto secondo le diverse tradizioni astrologiche: Mesopotamia, Grecia ellenistica, India (Jyotish), Cina e astrologia moderna. Lettura libera; il tuo tema natale si calcola gratis nell'app.",
        'es': 'Cada planeta, signo, casa y ángulo de la carta leído según las distintas tradiciones astrológicas: Mesopotamia, Grecia helenística, India (Jyotish), China y astrología moderna. Lectura libre; tu carta natal se calcula gratis en la app.',
        'pt': 'Cada planeta, signo, casa e ângulo do mapa lido segundo as diferentes tradições astrológicas: Mesopotâmia, Grécia helenística, Índia (Jyotish), China e astrologia moderna. Leitura livre; o seu mapa natal é calculado grátis no app.',
        'fr': "Chaque planète, signe, maison et angle du thème lu selon les différentes traditions astrologiques : Mésopotamie, Grèce hellénistique, Inde (Jyotish), Chine et astrologie moderne. Lecture libre ; ton thème natal se calcule gratuitement dans l'app.",
        'ru': 'Каждая планета, знак, дом и угол карты в прочтении разных астрологических традиций: Месопотамия, эллинистическая Греция, Индия (джйотиш), Китай и современная астрология. Читать можно свободно; натальную карту можно бесплатно рассчитать в приложении.',
        'zh': '依照不同占星傳統解讀星盤中的每一顆行星、星座、宮位與軸點：美索不達米亞、希臘化時期的希臘、印度（吠陀占星）、中國與現代占星。可自由閱讀；個人本命盤可在應用程式中免費計算。',
        'ja': 'ホロスコープのすべての天体・サイン・ハウス・アングルを、さまざまな占星術の伝統から読み解きます：メソポタミア、ヘレニズム期ギリシャ、インド（ジョーティシュ）、中国、現代占星術。自由にお読みいただけます。ご自身の出生図はアプリで無料で計算できます。',
        'hi': 'कुंडली का हर ग्रह, राशि, भाव और कोण विभिन्न ज्योतिषीय परंपराओं के अनुसार: मेसोपोटामिया, हेलेनिस्टिक ग्रीस, भारत (ज्योतिष), चीन और आधुनिक ज्योतिष। पढ़ना निःशुल्क है; अपनी जन्म कुंडली ऐप में मुफ़्त में बनाई जा सकती है।'},
    'open': {'en': 'Open AstroTrader Pro', 'it': 'Apri AstroTrader Pro', 'es': 'Abrir AstroTrader Pro',
             'pt': 'Abrir AstroTrader Pro', 'fr': 'Ouvrir AstroTrader Pro', 'ru': 'Открыть AstroTrader Pro',
             'zh': '開啟 AstroTrader Pro', 'ja': 'AstroTrader Pro を開く', 'hi': 'AstroTrader Pro खोलें'},
    'onpage': {'en': 'On this page', 'it': 'In questa pagina', 'es': 'En esta página', 'pt': 'Nesta página',
               'fr': 'Sur cette page', 'ru': 'На этой странице', 'zh': '本頁內容', 'ja': 'このページの内容',
               'hi': 'इस पृष्ठ पर'},
    'traditions': {'en': 'Traditions', 'it': 'Tradizioni', 'es': 'Tradiciones', 'pt': 'Tradições',
                   'fr': 'Traditions', 'ru': 'Традиции', 'zh': '傳統', 'ja': '伝統', 'hi': 'परंपराएँ'},
    'updated': {'en': 'Updated', 'it': 'Aggiornato', 'es': 'Actualizado', 'pt': 'Atualizado', 'fr': 'Mis à jour',
                'ru': 'Обновлено', 'zh': '更新於', 'ja': '更新日', 'hi': 'अद्यतन'},
    'related': {'en': 'Related readings', 'it': 'Letture collegate', 'es': 'Lecturas relacionadas',
                'pt': 'Leituras relacionadas', 'fr': 'Lectures liées', 'ru': 'Связанные материалы',
                'zh': '相關解讀', 'ja': '関連する解説', 'hi': 'संबंधित पाठ'},
    'chartq': {'en': 'Where is it in your chart?', 'it': 'Dove si trova nel tuo tema?',
               'es': '¿Dónde está en tu carta?', 'pt': 'Onde está no seu mapa?', 'fr': 'Où se trouve-t-il dans ton thème ?',
               'ru': 'Где это в вашей карте?', 'zh': '它在你的星盤哪裡？', 'ja': 'あなたの出生図ではどこに？',
               'hi': 'आपकी कुंडली में यह कहाँ है?'},
    'chartp': {'en': 'Calculate your natal chart in a few seconds, without registration: planets, houses, aspects and current transits, in 13 languages.',
               'it': 'Calcola il tuo tema natale in pochi secondi, senza registrazione: pianeti, case, aspetti e transiti in corso, in 13 lingue.',
               'es': 'Calcula tu carta natal en pocos segundos, sin registro: planetas, casas, aspectos y tránsitos actuales, en 13 idiomas.',
               'pt': 'Calcule seu mapa natal em poucos segundos, sem cadastro: planetas, casas, aspectos e trânsitos atuais, em 13 idiomas.',
               'fr': "Calcule ton thème natal en quelques secondes, sans inscription : planètes, maisons, aspects et transits en cours, en 13 langues.",
               'ru': 'Рассчитайте натальную карту за несколько секунд, без регистрации: планеты, дома, аспекты и текущие транзиты, на 13 языках.',
               'zh': '幾秒內免費計算你的本命盤，無需註冊：行星、宮位、相位與當前行運，提供13種語言。',
               'ja': '登録不要、数秒で出生図を計算：天体、ハウス、アスペクト、現在のトランジット。13言語対応。',
               'hi': 'कुछ ही सेकंड में, बिना पंजीकरण, अपनी जन्म कुंडली बनाएँ: ग्रह, भाव, दृष्टियाँ और वर्तमान गोचर, 13 भाषाओं में।'},
    'note': {'en': 'Symbolic and educational reading of the astrological traditions; not a prediction and not advice.',
             'it': 'Lettura simbolica e divulgativa delle tradizioni astrologiche; non è una previsione né un consiglio.',
             'es': 'Lectura simbólica y divulgativa de las tradiciones astrológicas; no es una predicción ni un consejo.',
             'pt': 'Leitura simbólica e educativa das tradições astrológicas; não é uma previsão nem um conselho.',
             'fr': 'Lecture symbolique et pédagogique des traditions astrologiques ; ni prédiction ni conseil.',
             'ru': 'Символическое и просветительское прочтение астрологических традиций; не прогноз и не совет.',
             'zh': '對占星傳統的象徵性與知識性解讀，並非預測或建議。',
             'ja': '占星術の伝統にもとづく象徴的・教養的な解説であり、予測や助言ではありません。',
             'hi': 'ज्योतिषीय परंपराओं का प्रतीकात्मक और शैक्षिक पाठ; यह न भविष्यवाणी है, न सलाह।'},
}

MANIFEST_PATH = os.path.join(ROOT, 'assets', 'reel-thumbs', 'manifest.json')
VIDEOS = json.load(open(MANIFEST_PATH, encoding='utf-8')) if os.path.exists(MANIFEST_PATH) else {}
VIDEO_MAP = {}  # path della pagina -> dati del video, per la sitemap video

CAT_ORDER = ['planet', 'angles', 'node', 'lot', 'retro', 'sign', 'house']


def iso_dt(d):
    # Google richiede data, ora e fuso in uploadDate (Search Console, VideoObject).
    return d if 'T' in d else d + 'T12:00:00+01:00'


def slugify(s):
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def e(s):
    return html.escape(s, quote=True)


def L(arr, i):
    """Testo nella lingua i, con ricaduta sull'inglese se manca."""
    if isinstance(arr, list):
        v = arr[i] if i < len(arr) else ''
        return v or arr[0]
    return arr


def ui(group, key, i):
    v = UI[group][key]
    return L(v, i)


def load():
    items = []
    for f in sorted(glob.glob(os.path.join(DEEP, 'masters', '*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        cover = d['slides'][0]
        if cover.get('kind') != 'cover':
            continue
        fid = os.path.basename(f)[:-5]
        items.append({'id': fid, 'slug': slugify(cover['title'][0]), 'cat': cover.get('cat', 'planet'),
                      'badge': (cover.get('badge') or [fid.split('-')[0]])[0], 'cover': cover, 'slides': d['slides']})
    seen = {}
    for it in items:  # slug unici
        if it['slug'] in seen:
            it['slug'] += '-' + slugify(it['id'])
        seen[it['slug']] = 1
    return items


STYLE = None


def style():
    global STYLE
    if STYLE is None:
        s = open(os.path.join(ROOT, 'en', 'world', 'italy', 'index.html'), encoding='utf-8').read()
        m = re.search(r'<style>.*?</style>', s, re.S)
        STYLE = m.group(0) if m else '<style>body{font-family:sans-serif;max-width:760px;margin:auto;padding:20px}</style>'
    return STYLE


def head(lang, i, title, desc, path, ld, alt_paths):
    alts = ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}/{l}/{alt_paths}">' for l in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="{SITE}/en/{alt_paths}">'
    return (f'<!DOCTYPE html><html lang="{HTML_LANG.get(lang, lang)}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title>'
            f'<meta name="description" content="{e(desc)}"><link rel="canonical" href="{SITE}/{path}">{alts}'
            f'<meta property="og:type" content="article"><meta property="og:title" content="{e(title)}">'
            f'<meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{SITE}/{path}">'
            f'<meta property="og:site_name" content="AstroTrader Pro"><meta property="og:image" content="{SITE}/assets/og-banner.png">'
            f'<meta name="twitter:card" content="summary_large_image">'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>{style()}</head>')


def topbar(lang, i, sub):
    opts = ''.join(f'<option value="{l}"{" selected" if l == lang else ""}>{LANG_NAMES[l]}</option>' for l in LANGS)
    return (f'<div class="topbar"><a class="brand" href="{SITE}/">AstroTrader Pro</a><span class="sp"></span>'
            f'<select class="langsel" aria-label="Language" onchange="location.href=\'{SITE}/\'+this.value+\'/learn/{sub}\'">{opts}</select>'
            f'<a class="openapp" href="{APP}" rel="noopener">{e(T["open"][lang])}</a></div>')


def first_text(slides, i):
    for sl in slides:
        for p in sl.get('paras', []):
            if isinstance(p, list):
                return L(p, i)
    return ''


def desc_of(it, i):
    t = ' '.join(L(p, i) for sl in it['slides'][1:3] for p in sl.get('paras', []) if isinstance(p, list))
    t = re.sub(r'\s+', ' ', t).strip()
    return (t[:152].rsplit(' ', 1)[0] + '…') if len(t) > 155 else t


def para_html(p, i):
    if isinstance(p, dict):
        return f'<p><b>{e(L(p["lead"], i))}</b> {e(L(p["text"], i))}</p>'
    return f'<p>{e(L(p, i))}</p>'


def page(it, items_by_badge, items_by_sign, lang, i):
    title = L(it['cover']['title'], i)
    path = f'{lang}/learn/{it["slug"]}/'
    trads = ', '.join(ui('trad', t, i) for t in it['cover'].get('trad', []) if t in UI['trad'])
    desc = desc_of(it, i)
    lib = T['library'][lang]
    body_slides = [s for s in it['slides'] if s.get('kind') in ('page', 'table')]
    toc = ''.join(f'<li><a href="#s{n}">{e(L(s["head"], i))}</a></li>' for n, s in enumerate(body_slides, 1))
    parts = []
    for n, s in enumerate(body_slides, 1):
        tag = s.get('tag')
        label = ui('tag', tag, i) if tag in UI['tag'] else ''
        parts.append(f'<h2 id="s{n}">{e(L(s["head"], i))}</h2>')
        if label:
            parts.append(f'<p class="sub">{e(label)}</p>')
        if s['kind'] == 'page':
            parts.extend(para_html(p, i) for p in s.get('paras', []))
        else:
            rows = ''.join(f'<tr><td>{e(ui("tag", r[0], i) if r[0] in UI["tag"] else r[0])}</td><td>{e(L(r[1], i))}</td></tr>'
                           for r in s.get('rows', []))
            parts.append(f'<table><tbody>{rows}</tbody></table>')
        if s.get('note'):
            parts.append(f'<p class="note">{e(L(s["note"], i))}</p>')
    # letture collegate: stesso corpo celeste + stesso segno/casa con altri corpi
    rel = [x for x in items_by_badge.get(it['badge'], []) if x is not it][:24]
    key = it['id'].split('-', 1)[1] if '-' in it['id'] else None
    rel += [x for x in items_by_sign.get(key, []) if x is not it and x not in rel][:12]
    rel_html = ' · '.join(f'<a href="{SITE}/{lang}/learn/{x["slug"]}/">{e(L(x["cover"]["title"], i))}</a>' for x in rel)
    vid = VIDEOS.get(f'{it["id"]}-{lang}')
    video_html = ''
    if vid:
        VIDEO_MAP[path] = dict(vid, title=title, desc=desc)
        video_html = (f'<figure style="margin:0 0 26px;text-align:center"><video controls preload="none" playsinline '
                      f'poster="{e(vid["thumb"])}" style="width:100%;max-width:360px;aspect-ratio:9/16;border-radius:12px;'
                      f'background:#000" src="{e(vid["url"])}"></video>'
                      f'<figcaption class="sub" style="margin-top:8px">{e(title)} — {e(L(UI["stmt"], i))}</figcaption></figure>')
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "headline": title, "description": desc, "inLanguage": lang,
         "url": f"{SITE}/{path}", "mainEntityOfPage": f"{SITE}/{path}", "dateModified": TODAY,
         "image": f"{SITE}/assets/og-banner.png", "about": title,
         "author": {"@type": "Person", "@id": f"{SITE}/#founder", "name": "Alberto Nicola Lanzafame"},
         "publisher": {"@type": "Organization", "@id": f"{SITE}/#org", "name": "AstroTrader Pro",
                       "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/icon-512.png"}},
         "isPartOf": {"@type": "CollectionPage", "name": lib, "url": f"{SITE}/{lang}/learn/"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "AstroTrader Pro", "item": f"{SITE}/"},
            {"@type": "ListItem", "position": 2, "name": lib, "item": f"{SITE}/{lang}/learn/"},
            {"@type": "ListItem", "position": 3, "name": title, "item": f"{SITE}/{path}"}]}]}
    if vid:
        ld["@graph"].append({"@type": "VideoObject", "name": title, "description": desc, "inLanguage": lang,
                             "thumbnailUrl": vid['thumb'], "uploadDate": iso_dt(vid['date']), "duration": f"PT{vid['duration']}S",
                             "contentUrl": vid['url'], "embedUrl": f"{SITE}/{path}",
                             "publisher": {"@type": "Organization", "@id": f"{SITE}/#org", "name": "AstroTrader Pro",
                                           "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/icon-512.png"}}})
    out = [head(lang, i, f'{title} — {L(UI["stmt"], i)} | AstroTrader Pro', desc, path, ld, f'learn/{it["slug"]}/'),
           '<body><div class="wrap">', topbar(lang, i, it['slug'] + '/'),
           f'<article><nav class="crumb"><a href="{SITE}/">AstroTrader Pro</a> › <a href="{SITE}/{lang}/learn/">{e(lib)}</a> › {e(title)}</nav>',
           f'<h1>{e(title)}</h1>',
           f'<p class="sub">{e(ui("cat", it["cat"], i))} · {e(L(UI["stmt"], i))} — {e(T["updated"][lang])} {TODAY}</p>',
           video_html,
           f'<dl class="facts"><div><dt>{e(T["traditions"][lang])}</dt><dd>{e(trads)}</dd></div></dl>' if trads else '',
           f'<nav class="toc"><p>{e(T["onpage"][lang])}</p><ol>{toc}</ol></nav>',
           *parts,
           f'<h2 id="chart">{e(T["chartq"][lang])}</h2><p>{e(T["chartp"][lang])}</p>',
           f'<p><a class="openapp" href="{APP}" rel="noopener">{e(L(UI["cta"], i))} →</a></p>',
           f'<p class="note">{e(T["note"][lang])}</p>',
           f'<h2>{e(T["related"][lang])}</h2><p class="rel">{rel_html}</p>' if rel_html else '',
           f'</article><p class="sub" style="margin-top:40px">AstroTrader Pro™ · <a href="{SITE}/{lang}/learn/">{e(lib)}</a> · '
           f'<a href="{SITE}/faq/">FAQ</a> · <a href="{SITE}/privacy.html">Privacy</a></p></div></body></html>']
    return ''.join(out)


def index(items, lang, i):
    lib = T['library'][lang]
    path = f'{lang}/learn/'
    groups = []
    for cat in CAT_ORDER:
        xs = [x for x in items if x['cat'] == cat]
        if not xs:
            continue
        links = ' · '.join(f'<a href="{SITE}/{lang}/learn/{x["slug"]}/">{e(L(x["cover"]["title"], i))}</a>' for x in xs)
        groups.append(f'<h2 id="{cat}">{e(ui("cat", cat, i))} <span class="sub">({len(xs)})</span></h2><p class="rel">{links}</p>')
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": lib, "inLanguage": lang,
          "url": f"{SITE}/{path}", "description": T['intro'][lang], "dateModified": TODAY,
          "publisher": {"@type": "Organization", "@id": f"{SITE}/#org", "name": "AstroTrader Pro"},
          "mainEntity": {"@type": "ItemList", "numberOfItems": len(items),
                         "itemListElement": [{"@type": "ListItem", "position": n, "url": f"{SITE}/{lang}/learn/{x['slug']}/",
                                              "name": L(x['cover']['title'], i)} for n, x in enumerate(items, 1)]}}
    return ''.join([head(lang, i, f'{lib} — {L(UI["stmt"], i)} | AstroTrader Pro', T['intro'][lang], path, ld, 'learn/'),
                    '<body><div class="wrap">', topbar(lang, i, ''),
                    f'<article><nav class="crumb"><a href="{SITE}/">AstroTrader Pro</a> › {e(lib)}</nav><h1>{e(lib)}</h1>',
                    f'<p class="lead">{e(T["intro"][lang])}</p>',
                    f'<p><a class="openapp" href="{APP}" rel="noopener">{e(L(UI["cta"], i))} →</a></p>',
                    *groups, f'<p class="note">{e(T["note"][lang])}</p></article></div></body></html>'])


def main():
    items = load()
    items.sort(key=lambda x: (CAT_ORDER.index(x['cat']) if x['cat'] in CAT_ORDER else 99, x['id']))
    by_badge, by_sign = {}, {}
    for x in items:
        by_badge.setdefault(x['badge'], []).append(x)
        if '-' in x['id']:
            by_sign.setdefault(x['id'].split('-', 1)[1], []).append(x)
    n = 0
    for i, lang in enumerate(LANGS):
        os.makedirs(os.path.join(ROOT, lang, 'learn'), exist_ok=True)
        open(os.path.join(ROOT, lang, 'learn', 'index.html'), 'w', encoding='utf-8').write(index(items, lang, i))
        for it in items:
            d = os.path.join(ROOT, lang, 'learn', it['slug'])
            os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(it, by_badge, by_sign, lang, i))
            n += 1
    # sitemap
    urls = []
    for sub in [''] + [x['slug'] + '/' for x in items]:
        alts = ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}/{l}/learn/{sub}"/>' for l in LANGS)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/en/learn/{sub}"/>'
        for l in LANGS:
            v = VIDEO_MAP.get(f'{l}/learn/{sub}')
            vx = ''
            if v:
                vx = (f'<video:video><video:thumbnail_loc>{e(v["thumb"])}</video:thumbnail_loc><video:title>{e(v["title"])}</video:title>'
                      f'<video:description>{e(v["desc"])}</video:description><video:content_loc>{e(v["url"])}</video:content_loc>'
                      f'<video:duration>{v["duration"]}</video:duration><video:publication_date>{v["date"]}</video:publication_date></video:video>')
            urls.append(f'<url><loc>{SITE}/{l}/learn/{sub}</loc><lastmod>{TODAY}</lastmod>{alts}{vx}</url>')
    open(os.path.join(ROOT, 'sitemap-learn.xml'), 'w', encoding='utf-8').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n' + '\n'.join(urls) + '\n</urlset>\n')
    print(f'{len(items)} argomenti, {n} pagine, {len(urls)} URL in sitemap-learn.xml, {len(VIDEO_MAP)} con video')


if __name__ == '__main__':
    main()
