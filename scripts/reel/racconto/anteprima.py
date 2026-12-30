"""Anteprima muta per chi scrive: storia.json -> outdir/timeline.json + mix.wav di silenzio, con tempi stimati dal testo
(niente voce, pochi secondi). Serve a guardare i fotogrammi di una parabola nuova prima di mandarla in fabbrica.
uso: anteprima.py storia.json outdir ; poi costruisci.py storia.json outdir progetto ; npx hyperframes snapshot --at ..."""
import sys, os, json, re, wave
story = json.load(open(sys.argv[1])); od = sys.argv[2]; os.makedirs(od, exist_ok=True)
CPS = 9.0 if story['lang'] in ('zh', 'ja') else 13.5          # caratteri al secondo della voce interpretata
HEAD, TAIL, FRASE, OUTRO = 0.2, 0.22, 0.75, 2.8; t = 0.3; scenes = []
for sc in story['scenes']:
    s0 = t; t += HEAD; v0 = t; caps = []
    for li, line in enumerate(sc['lines']):
        for c in [x.strip() for x in line.split('|')]:
            d = max(0.6, len(re.sub(r'\s', '', c)) / CPS); caps.append(dict(text=c, line=li, start=round(t, 3), end=round(t + d, 3))); t += d
        if li < len(sc['lines']) - 1: caps[-1]['end'] = round(t + FRASE, 3); t += FRASE
    v1 = t; t += TAIL
    scenes.append(dict(id=sc['id'], start=round(s0, 3), end=round(t, 3), v0=round(v0, 3), v1=round(v1, 3), caps=caps,
                       lines=[min(c['start'] for c in caps if c['line'] == li) for li in sorted(set(c['line'] for c in caps))]))
scenes[-1]['end'] = round(scenes[-1]['end'] + OUTRO, 3); tot = scenes[-1]['end']
json.dump(dict(total=tot, copertura=0, anteprima=True, scenes=scenes), open(od + '/timeline.json', 'w'), indent=1, ensure_ascii=False)
with wave.open(od + '/mix.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes(b'\0\0' * int(tot * 48000))
print('anteprima', tot, 's |', ' '.join(f"{s['id']}@{(s['start'] + s['end']) / 2:.1f}" for s in scenes))
