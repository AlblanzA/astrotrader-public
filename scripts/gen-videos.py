#!/usr/bin/env python3
"""Pagina /en/videos/ con i video ufficiali dell'app (registrazioni dello schermo),
VideoObject per ogni video e sitemap-videos.xml con estensione video.
Video in promo/videos/, copie anche su YouTube @astrotraderpro."""
import json, re, html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://astrotraderpro.com'
DATE = '2026-12-26'
VIDEOS = [
    ('teaser', 'AstroTrader Pro in 20 seconds', 'The sky moving live on the wheel, a natal chart computed in seconds and astrology for 176 nations, recorded directly from the app.', 'https://www.youtube.com/shorts/tacdUZX4AB8', 'PT19S'),
    ('sky', 'The sky, live: planets and Moon on the wheel', 'Press play in the daily chart and the planets and the Moon move across the wheel at normal speed, computed in real time with VSOP87.', 'https://www.youtube.com/shorts/ELibdcJcE5Y', 'PT27S'),
    ('natal', 'A free natal chart in seconds, no sign-up', 'Date, time and city: the wheel is drawn with houses, planets, aspects and the transits of the day, followed by the reading (money archetype, elements, Sun, Moon and Ascendant).', 'https://www.youtube.com/shorts/K2mftGqyBfE', 'PT25S'),
    ('world', 'Astrology for every nation', 'Tap a zodiac sign and its countries light up on the globe; open a country to read its ruling sign, the quality of its sky and the collective themes to watch. Interpretation of collective themes, not financial advice.', 'https://www.youtube.com/shorts/ckIGVjm93s4', 'PT20S'),
    ('sky-fast', 'The sky in fast-forward', 'The same live sky at higher speed: the planets and the Moon racing across the wheel.', 'https://www.youtube.com/shorts/FI6e548ub7w', 'PT23S'),
    ('overview', 'App tour: natal chart, live sky and world astrology', 'A one-minute tour of AstroTrader Pro: natal chart, the wheel drawn live, the interpretation, the sky of the moment and the astrology of 176 nations. Interpretation of collective themes, not financial advice.', 'https://youtu.be/YfIxKXkycwM', 'PT56S'),
]

def style():
    s = (ROOT / 'en/learn/index.html').read_text(encoding='utf-8')
    m = re.search(r'<style>.*?</style>', s, re.S)
    return m.group(0) if m else ''

url = f'{SITE}/en/videos/'
graph = []
cards = []
for vid, title, desc, yt, dur in VIDEOS:
    mp4 = f'{SITE}/promo/videos/astrotraderpro-{vid}.mp4'
    jpg = f'{SITE}/promo/videos/astrotraderpro-{vid}.jpg'
    graph.append({'@type': 'VideoObject', '@id': f'{url}#{vid}', 'name': f'{title} | AstroTrader Pro', 'description': desc,
                  'thumbnailUrl': jpg, 'uploadDate': DATE + 'T12:00:00+01:00', 'duration': dur, 'contentUrl': mp4, 'url': f'{url}#{vid}',
                  'sameAs': yt, 'inLanguage': 'en', 'publisher': {'@id': f'{SITE}/#org'}, 'about': {'@id': f'{SITE}/#app'}})
    cards.append(f'<section id="{vid}" class="card"><h2>{html.escape(title)}</h2>'
                 f'<video controls preload="none" playsinline poster="{jpg}" src="{mp4}" style="width:100%;max-width:{"720" if vid == "overview" else "360"}px;border-radius:12px;display:block;margin:12px auto"></video>'
                 f'<p>{html.escape(desc)}</p><p><a href="{yt}" rel="noopener">Watch on YouTube</a></p></section>')
graph.append({'@type': 'CollectionPage', '@id': url, 'url': url, 'name': 'AstroTrader Pro videos', 'inLanguage': 'en',
              'description': 'Screen recordings of the AstroTrader Pro app: live sky, natal chart, world astrology.',
              'dateModified': DATE, 'publisher': {'@id': f'{SITE}/#org'},
              'hasPart': [{'@id': f'{url}#{v[0]}'} for v in VIDEOS]})
graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
    {'@type': 'ListItem', 'position': 1, 'name': 'AstroTrader Pro', 'item': f'{SITE}/'},
    {'@type': 'ListItem', 'position': 2, 'name': 'Videos', 'item': url}]})

desc = 'Official videos of AstroTrader Pro recorded from the app: the live sky moving on the wheel, a free natal chart in seconds, astrology for every nation, and a one-minute tour.'
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AstroTrader Pro videos — live sky, natal chart, world astrology</title><meta name="description" content="{desc}">
<link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:title" content="AstroTrader Pro videos">
<meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/promo/videos/astrotraderpro-overview.jpg">
<meta property="og:video" content="{SITE}/promo/videos/astrotraderpro-overview.mp4"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False)}</script>
{style()}</head><body><main class="wrap">
<nav><a href="/">AstroTrader Pro</a> › Videos</nav>
<h1>AstroTrader Pro videos</h1><p>{desc} Also on <a href="https://www.youtube.com/@astrotraderpro" rel="noopener">YouTube @astrotraderpro</a>.</p>
{''.join(cards)}
<p><a href="/">Free natal chart: astrotraderpro.com</a> · <a href="/en/learn/">Astrology library</a> · <a href="https://play.google.com/store/apps/details?id=com.lanzafamea.astrotraderpro" rel="noopener">Android app</a></p>
</main></body></html>
'''
out = ROOT / 'en/videos/index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding='utf-8')

sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
      f'  <url><loc>{url}</loc><lastmod>{DATE}</lastmod>']
for vid, title, d, yt, dur in VIDEOS:
    secs = int(re.sub(r'\D', '', dur))
    sm.append(f'    <video:video><video:thumbnail_loc>{SITE}/promo/videos/astrotraderpro-{vid}.jpg</video:thumbnail_loc>'
              f'<video:title>{html.escape(title)}</video:title><video:description>{html.escape(d)}</video:description>'
              f'<video:content_loc>{SITE}/promo/videos/astrotraderpro-{vid}.mp4</video:content_loc><video:duration>{secs}</video:duration>'
              f'<video:publication_date>{DATE}</video:publication_date></video:video>')
sm += ['  </url>', '</urlset>', '']
(ROOT / 'sitemap-videos.xml').write_text('\n'.join(sm), encoding='utf-8')
print('ok', out, len(VIDEOS))
