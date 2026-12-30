"""Controlli sul file finale: formato, durata, tracce, volume, silenzi, parole ritrovate nella voce (in tutto e scena per scena).
Esce con 1 se qualcosa non va.
uso: controlla.py video.mp4 timeline.json | controlla.py --deboli timeline.json (elenco delle scene da rileggere)"""
import sys, json, subprocess, re, os
SOGLIA = {'hi': 0.5, 'ja': 0.7, 'zh': 0.7}   # whisper scrive le lingue senza spazi con omofoni (金星/近世) e l'hindi con grafie sue: lì la soglia è più bassa
def deboli(tl, margine):
    if tl.get('lang') == 'hi': return []   # in hindi whisper small si perde in ripetizioni e salta scene intere: la misura per scena non vale
    so = SOGLIA.get(tl.get('lang'), 0.85) - margine
    return [(s['id'], s['cop']) for s in tl['scenes'] if s['id'] != 'cta' and s.get('n', 0) >= 6 and s.get('cop', 1) < so]   # l'invito finale resta fuori: whisper taglia spesso le ultime parole
if sys.argv[1] == '--deboli':   # scene da far rileggere: fabbrica.sh le rigenera con un altro seme
    print(' '.join(i for i, _ in deboli(json.load(open(sys.argv[2])), 0.12))); sys.exit(0)
f, tl = sys.argv[1], json.load(open(sys.argv[2])); bad = []
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', f], capture_output=True, text=True, check=True).stdout)
dur = float(pr['format']['duration']); kinds = sorted(s['codec_type'] for s in pr['streams']); v = [s for s in pr['streams'] if s['codec_type'] == 'video'][0]; size = os.path.getsize(f)
if not 60 <= dur <= 150: bad.append(f'durata {dur:.1f} s fuori da 60-150')
if kinds != ['audio', 'video']: bad.append(f'tracce {kinds}')
if (v['width'], v['height']) != (1080, 1920): bad.append(f"formato {v['width']}x{v['height']}")
if not 1e6 < size < 90e6: bad.append(f'peso {size} B')
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128,silencedetect=n=-45dB:d=1.8', '-f', 'null', '-'], capture_output=True, text=True).stderr
lufs = float(re.findall(r'^\s+I:\s+(-?[0-9.]+) LUFS', e, re.M)[-1]); sil = len(re.findall('silence_end', e))
if not -17 <= lufs <= -13: bad.append(f'volume {lufs} LUFS')
if sil: bad.append(f'{sil} silenzi oltre 1,8 s')
cop = tl.get('copertura', 0)
soglia = SOGLIA.get(tl.get('lang'), 0.85)
if cop < soglia: bad.append(f'parole ritrovate nella voce {cop:.0%} (sotto {soglia:.0%})')
for i, c in deboli(tl, 0.2): bad.append(f'scena {i} letta male ({c:.0%})')
incerte = [f'{i} {c:.0%}' for i, c in deboli(tl, 0.12)]
if incerte: print('SCENE INCERTE: ' + ', '.join(incerte))
print(f'durata {dur:.1f} s | {v["width"]}x{v["height"]} | {size/1e6:.1f} MB | {lufs} LUFS | silenzi lunghi {sil} | parole ritrovate {cop:.0%}')
if bad: print('NON SUPERATO: ' + '; '.join(bad)); sys.exit(1)
print('controlli superati')
