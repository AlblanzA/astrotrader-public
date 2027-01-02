"""Video appena troppo lungo: la voce si accelera quanto basta (al massimo dell'8%, non si sente) e si rimisura tutto; oltre, ci si ferma prima del render.
uso: stringi.py outdir  -> esce con 0 se la durata va già bene, 3 se ha accorciato le scene (da rilanciare voce.py), 1 se è troppo lungo"""
import sys, os, re, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); od = sys.argv[1]; tl = json.load(open(od + '/timeline.json'))
src = open(HERE + '/controlla.py').read(); DURATA = eval(re.search(r'^DURATA = (\{.*?\})', src, re.M).group(1))   # un solo posto per i limiti
lim = DURATA.get(tl['lang'], 170); tot = tl['total']; voce = sum(s['v1'] - s['v0'] for s in tl['scenes'])
if tot <= lim - 0.3: sys.exit(0)
f = voce / (voce - (tot - lim + 1.5))
if not 1 < f <= 1.08: print(f'NON SUPERATO: durata {tot:.1f} s, limite {lim}: troppo lungo per la sola velocità (servirebbe x{f:.3f}), va accorciato il copione'); sys.exit(1)
for s in tl['scenes']:
    w = f"{od}/scene/{s['id']}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-af', f'atempo={f:.4f}', '-c:a', 'pcm_f32le', w + '.tmp.wav'], check=True); os.replace(w + '.tmp.wav', w)
print(f'durata {tot:.1f} s oltre il limite di {lim}: voce accelerata x{f:.3f}'); sys.exit(3)
