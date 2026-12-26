#!/usr/bin/env python3
"""Controlla i master: python3 validate.py deep/*.json  (array di 9, chiavi tag, lunghezze, durata stimata)"""
import sys, json, os, glob
HERE = os.path.dirname(os.path.abspath(__file__)); UI = json.load(open(os.path.join(HERE, 'ui.json')))
LG = UI['langs']; bad = 0
def arrs(o, path, errs, out):
    if isinstance(o, dict): [arrs(v, path + '.' + k, errs, out) for k, v in o.items() if k not in ('badge_small', 'badge', 'trad', 'hashtags', 'id', 'cat')]
    elif isinstance(o, list) and o and all(isinstance(x, str) for x in o):
        if len(o) != 9: errs.append(f'{path}: {len(o)} stringhe invece di 9')
        elif any(not x.strip() for x in o): errs.append(f'{path}: stringa vuota')
        else: out.append((path, o))
    elif isinstance(o, list): [arrs(v, f'{path}[{i}]', errs, out) for i, v in enumerate(o)]
files = [x for a in sys.argv[1:] for x in (glob.glob(a) or [a])]
for f in files:
    if os.path.basename(f) in ('ui.json',): continue
    m = json.load(open(f)); errs = []; out = []; arrs(m, os.path.basename(f), errs, out)
    sl = m['slides']
    if sl[0]['kind'] != 'cover' or sl[-1]['kind'] != 'close': errs.append('prima slide cover e ultima close')
    if sl[0].get('cat') not in UI['cat']: errs.append('cover.cat non valido: ' + str(sl[0].get('cat')))
    for s in sl:
        if s['kind'] in ('page', 'table') and not (s['tag'] in UI['tag'] or isinstance(s['tag'], list)): errs.append('tag sconosciuto ' + str(s['tag']))
    if not any(w in ' '.join(x for _, o in out for x in [o[0]]).lower() for w in ('',)): pass
    for p, o in out:
        for i, x in enumerate(o):
            if 'school' in x.lower() or 'scuol' in x.lower(): errs.append(f'{p}[{LG[i]}]: usare «traditions/tradizioni», non «schools/scuole»')
            if '\u2640' <= x[:1] <= '\u2653' or any('\u2600' <= c <= '\u26ff' for c in x): errs.append(f'{p}[{LG[i]}]: simbolo Unicode astrologico (vietato)')
    # durata stimata (en): parole/3.8 + 1.8 per slide + 12
    wen = sum(len(o[0].split()) for _, o in out); est = 12 + 1.8 * len(sl) + wen / 3.8
    if est > 112: errs.append(f'durata stimata EN {est:.0f}s: troppo lungo (max ~105 s), accorciare')
    print(('KO ' if errs else 'OK ') + f, f'~{est:.0f}s'); [print('   -', e) for e in errs]; bad += bool(errs)
sys.exit(1 if bad else 0)
