#!/usr/bin/env python3
"""Miniature e manifesto dei reel di approfondimento (serie E) per la biblioteca /learn/.

Legge le Release `reele1-<gruppo>` del repo, e per ogni video <master>-<lingua>.mp4 che non ha
ancora una miniatura ne estrae un fotogramma (secondo 2, la copertina) senza scaricare il file intero.
Scrive assets/reel-thumbs/<master>-<lingua>.jpg e assets/reel-thumbs/manifest.json
({"<master>-<lingua>": {"url", "thumb", "duration", "date"}}), che scripts/gen-learn.py usa
per mettere il video in pagina con VideoObject e la sitemap video.

Uso: GH_TOKEN=... python3 scripts/reel-thumbs.py   (ripetibile: salta ciò che c'è già)
"""
import datetime
import json
import os
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.environ.get('GITHUB_REPOSITORY', 'AlblanzA/astrotrader-public')
OUT = os.path.join(ROOT, 'assets', 'reel-thumbs')
MAN = os.path.join(OUT, 'manifest.json')
LIMIT = int(os.environ.get('THUMB_LIMIT', '4000'))


def api(path):
    req = urllib.request.Request(f'https://api.github.com/repos/{REPO}/{path}',
                                 headers={'Accept': 'application/vnd.github+json'})
    tok = os.environ.get('GH_TOKEN') or os.environ.get('GITHUB_TOKEN')
    if tok:
        req.add_header('Authorization', f'Bearer {tok}')
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def releases():
    page, out = 1, []
    while True:
        rs = api(f'releases?per_page=100&page={page}')
        out += rs
        if len(rs) < 100:
            return out
        page += 1


def main():
    os.makedirs(OUT, exist_ok=True)
    man = json.load(open(MAN, encoding='utf-8')) if os.path.exists(MAN) else {}
    todo = []
    for rel in releases():
        if not rel['tag_name'].startswith('reele1-'):
            continue
        for a in rel.get('assets', []):
            n = a['name']
            if not n.endswith('.mp4'):
                continue
            key = n[:-4]
            if key in man and os.path.exists(os.path.join(OUT, key + '.jpg')):
                continue
            todo.append((key, a['browser_download_url'], a.get('updated_at') or a.get('created_at')))
    print(f'video nuovi da indicizzare: {len(todo)}')
    done = 0
    for key, url, ts in todo[:LIMIT]:
        jpg = os.path.join(OUT, key + '.jpg')
        try:
            subprocess.run(['ffmpeg', '-v', 'error', '-ss', '2', '-i', url, '-frames:v', '1',
                            '-vf', 'scale=480:-2', '-q:v', '5', '-y', jpg], check=True, timeout=120)
            dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', url],
                                 capture_output=True, text=True, timeout=120).stdout.strip()
            man[key] = {'url': url, 'thumb': f'https://astrotraderpro.com/assets/reel-thumbs/{key}.jpg',
                        'duration': round(float(dur or 0)), 'date': (ts or datetime.datetime.utcnow().isoformat())[:10]}
            done += 1
        except Exception as e:  # un video difettoso non ferma gli altri
            print('  salto', key, e, file=sys.stderr)
        if done and done % 100 == 0:
            json.dump(man, open(MAN, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
            print(f'  {done}…')
    json.dump(man, open(MAN, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print(f'miniature create: {done}; video nel manifesto: {len(man)}')


if __name__ == '__main__':
    main()
