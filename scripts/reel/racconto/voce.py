"""storia.json -> vo.wav + timeline.json. Voce Kokoro (locale, gratuita) oppure, con "engine": "recita", le scene già recitate
in outdir/scene/ (recita.py + timbro.py). Un paragrafo per scena: le pause sono quelle del parlato,
non intervalli fissi. I tempi di righe e sottotitoli vengono misurati sul parlato con whisper (hyperframes transcribe) e agganciati ai silenzi.
uso: voce.py storia.json outdir"""
import sys, os, json, re, difflib, subprocess, numpy as np, soundfile as sf
story = json.load(open(sys.argv[1])); od = sys.argv[2]; os.makedirs(od, exist_ok=True)
RECITA = story.get('engine') == 'recita'
SR = 24000; HEAD = story.get('head', 0.2); TAIL = story.get('tail', 0.22)
if not RECITA:
    from kokoro_onnx import Kokoro
    KD = os.environ.get('KOKORO_DIR', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models'))
    K = Kokoro(KD + '/kokoro-v1.0.onnx', KD + '/voices-v1.0.bin')
    LANG = {'en': 'en-us', 'it': 'it', 'es': 'es', 'fr': 'fr-fr', 'pt': 'pt-br', 'hi': 'hi', 'ja': 'ja', 'zh': 'cmn'}[story['lang']]
    V = story['voice']
    if isinstance(V, dict): V = sum(K.get_voice_style(n) * w for n, w in V.items()).astype(np.float32)
peso = (lambda c: max(1, len(K.tokenizer.phonemize(c, LANG)))) if not RECITA else (lambda c: max(1, len(re.sub(r"[\s\W]", '', c))))
def trim(a, thr=0.004):
    i = np.where(np.abs(a) > thr)[0]
    return a[max(0, i[0] - int(0.03 * SR)): i[-1] + int(0.1 * SR)] if len(i) else a
def _quiet(a, n):
    e = np.sqrt(np.array([np.mean(a[i:i + n] ** 2) for i in range(0, len(a) - n + 1, n)]) + 1e-12); return e, e < max(0.006, e.max() * 0.03)
def cap_pauses(a, mx):
    """accorcia a `mx` secondi i silenzi più lunghi, togliendone il centro con una dissolvenza di 8 ms"""
    n = int(0.01 * SR); e, q = _quiet(a, n); out = []; i = 0; pos = 0; f = int(0.008 * SR)
    while i < len(q):
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if 0 < i and j < len(q) and (j - i) * 0.01 > mx:
                keep = int(mx * SR / 2); c0 = i * n + keep; c1 = j * n - keep
                seg = a[pos:c0].copy(); seg[-f:] *= np.linspace(1, 0, f); out.append(seg); pos = c1
                head = a[pos:pos + f].copy() * np.linspace(0, 1, f); a = a.copy(); a[pos:pos + f] = head
            i = j
        else: i += 1
    out.append(a[pos:]); return np.concatenate(out)
def level(a, target=0.075):
    """stesso volume del parlato in ogni scena (anche in quelle sussurrate)"""
    n = int(0.01 * SR); e, q = _quiet(a, n); v = e[~q]; g = target / (np.sqrt(np.mean(v ** 2)) + 1e-9); a = a * min(g, 6.0)
    pk = np.abs(a).max(); return (a * (0.97 / pk) if pk > 0.97 else a).astype(np.float32)
buf = [np.zeros(int(0.3 * SR), np.float32)]; t = 0.3; scenes = []
for sc in story['scenes']:
    s0 = t; t += HEAD; buf.append(np.zeros(int(HEAD * SR), np.float32))
    chunks = [[c.strip() for c in line.split('|')] for line in sc['lines']]
    par = ' '.join(' '.join(cs) for cs in chunks)
    if RECITA:                                           # scena già recitata (recita.py) e portata sul timbro unico (timbro.py)
        a, sr = sf.read(f"{od}/scene/{sc['id']}.wav", dtype='float32'); assert sr == SR
        a = level(cap_pauses(trim(a), story.get('pause_max', 1.0)))
    else:
        a, sr = K.create(par, voice=V, speed=story.get('speed', 1.0), lang=LANG); assert sr == SR
        a = trim(a.astype(np.float32))
    d = len(a) / SR
    # stima iniziale: proporzionale ai fonemi (poi corretta da whisper)
    flat = [(li, c) for li, cs in enumerate(chunks) for c in cs]; w = [peso(c) for _, c in flat]; tot = sum(w); c0 = t; caps = []
    for (li, c), wi in zip(flat, w):
        dd = d * wi / tot; caps.append(dict(text=c, line=li, start=round(c0, 3), end=round(c0 + dd, 3), w=wi)); c0 += dd
    buf.append(a); t += d + TAIL; buf.append(np.zeros(int(TAIL * SR), np.float32))
    scenes.append(dict(id=sc['id'], start=round(s0, 3), end=round(t, 3), v0=round(s0 + HEAD, 3), v1=round(s0 + HEAD + d, 3), caps=caps))
ex = story.get('outro', 2.8); buf.append(np.zeros(int(ex * SR), np.float32)); scenes[-1]['end'] = round(scenes[-1]['end'] + ex, 3)
a = np.concatenate(buf); sf.write(od + '/vo.wav', a, SR)
if story.get('voice_fx'):
    os.replace(od + '/vo.wav', od + '/vo_dry.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', od + '/vo_dry.wav', '-af', story['voice_fx'], '-ar', str(SR), od + '/vo.wav'], check=True)
# --- silenzi (energia a finestre di 10 ms)
n = int(0.01 * SR); e = np.sqrt(np.array([np.mean(a[i:i + n] ** 2) for i in range(0, len(a) - n, n)])); quiet = e < 0.012
sil = []; i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) * 0.01 >= 0.14: sil.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1
# --- parole riconosciute
model = ['--model', 'base.en'] if story['lang'] == 'en' else ['--model', 'small', '--language', story['lang']]
def trascrivi(f):
    p = subprocess.run(['npx', '--yes', 'hyperframes@0.10.81', 'transcribe', f, *model, '--json'], capture_output=True, text=True); r = []
    for line in (p.stderr + '\n' + p.stdout).splitlines():
        line = line.strip()
        if line.startswith('{') and '"words"' in line:
            try: r += json.loads(line).get('words', [])
            except Exception: pass
    return list({(w['start'], w['text']): w for w in r}.values())
ws = trascrivi(od + '/vo.wav')
seen = set(); ws = sorted([w for w in ws if not ((w['start'], w['text']) in seen or seen.add((w['start'], w['text'])))], key=lambda w: w['start'])
norm = lambda s: re.sub(r"[^\w']", '', s.lower())
allc = [c for s in scenes for c in s['caps']]
cw = [(norm(w), ci, k) for ci, c in enumerate(allc) for k, w in enumerate(c['text'].split())]
hit = {}
if len(ws) > 20:
    sm = difflib.SequenceMatcher(None, [x[0] for x in cw], [norm(w['text']) for w in ws], autojunk=False)
    for b in sm.get_matching_blocks():
        for d_ in range(b.size):
            _, ci, k = cw[b.a + d_]
            if k == 0: hit[ci] = ws[b.b + d_]['start']
rec = ' '.join(w['text'] for w in ws); open(od + '/trascrizione.txt', 'w').write(rec)
CJK = story['lang'] in ('zh', 'ja')
def _lettura():
    """Prima del confronto: il cinese si porta ai caratteri semplificati (whisper scrive semplificato anche se il copione è tradizionale),
    il giapponese alla lettura in hiragana (whisper sceglie kanji diversi per lo stesso suono). Senza le due librerie si confronta com'è."""
    try:
        if story['lang'] == 'zh':
            import zhconv; return lambda t: zhconv.convert(t, 'zh-cn')
        if story['lang'] == 'ja':
            import pykakasi; kk = pykakasi.kakasi(); return lambda t: ''.join(x['hira'] for x in kk.convert(t))
        if story['lang'] == 'ru':   # whisper scrive «во вне» per «в Овне» e «Авен» per «Овен»: stessa pronuncia, parole diverse
            return lambda t: re.sub(r'\bав(ен|на|не|ном|ну)\b', r'ов\1', re.sub(r'\bво\s+вне\b', 'в овне', t.lower()))
    except Exception as e: print('ATTENZIONE: confronto senza lettura unificata:', e)
    return lambda t: t
LETT = _lettura()
tok = lambda testo: [x for x in (norm(y) for y in (list(LETT(testo)) if CJK else testo.split())) if x]
TS_ = [tok(('' if CJK else ' ').join(c['text'] for c in s['caps'])) for s in scenes]
A_ = [x for t in TS_ for x in t]; B_ = tok(('' if CJK else ' ').join(w['text'] for w in ws))
copertura = sum(b.size for b in difflib.SequenceMatcher(None, A_, B_, autojunk=False).get_matching_blocks()) / max(1, len(A_))
# la stessa misura scena per scena, sull'allineamento di tutto il testo (i tempi di whisper non servono): parole del copione ritrovate
# e parole dette fra la scena prima e quella dopo che stanno nel copione. Una coda inventata dal lettore abbassa il secondo rapporto.
pair = {}
for b in difflib.SequenceMatcher(None, A_, B_, autojunk=False).get_matching_blocks():
    for d_ in range(b.size): pair[b.a + d_] = b.b + d_
i0 = 0; fin = -1
for s, t_ in zip(scenes, TS_):
    n = len(t_); mb = [pair[i] for i in range(i0, i0 + n) if i in pair]; dopo = [pair[i] for i in range(i0 + n, len(A_)) if i in pair]
    detto = (dopo[0] if dopo else len(B_)) - (fin + 1)   # parole dette fra l'ultima della scena prima e la prima della scena dopo
    s['n'] = n; s['cop'] = round(min(len(mb) / max(1, n), len(mb) / max(1, detto)), 3) if len(B_) > 20 else 1.0
    if mb: fin = mb[-1]
    i0 += n
# whisper su un testo lungo a volte salta l'ultima frase o un pezzo in mezzo anche se la voce c'è: una scena che sembra letta male si riascolta da sola.
# Vale la misura migliore fra le due; una coda inventata resta visibile, perché anche qui contano le parole dette in più.
if story['lang'] != 'hi' and len(B_) > 20:
    for s, t_ in zip(scenes, TS_):
        if s['n'] < 6 or s['cop'] >= 0.78: continue
        try:
            f = f"{od}/sola.wav"; sf.write(f, np.concatenate([np.zeros(SR // 2, np.float32), a[int(s['v0'] * SR): int(s['v1'] * SR)], np.zeros(SR, np.float32)]), SR)
            D_ = tok(('' if CJK else ' ').join(w['text'] for w in sorted(trascrivi(f), key=lambda w: w['start'])))
            m_ = sum(b.size for b in difflib.SequenceMatcher(None, t_, D_, autojunk=False).get_matching_blocks()); c_ = round(min(m_ / len(t_), m_ / max(1, len(D_))), 3)
            if c_ > s['cop']: print(f"SCENE riascoltata da sola: {s['id']} {s['cop']:.2f} -> {c_:.2f}"); s['cop'] = c_
        except Exception as e: print('riascolto non riuscito', s['id'], e)
print('SCENE', ' '.join(f"{s['id']}:{s['cop']:.2f}" for s in scenes))
ci = 0; snapped = 0
def voiced_time(v0, v1, frac):
    """istante in cui si è consumata la frazione `frac` del parlato (silenzi esclusi) fra v0 e v1"""
    i0, i1 = int(v0 * 100), min(len(quiet), int(v1 * 100)); vo = ~quiet[i0:i1]; cum = np.cumsum(vo); tot = cum[-1] if len(cum) else 0
    if tot == 0: return v0
    return v0 + int(np.searchsorted(cum, frac * tot)) * 0.01
for s in scenes:
    cs = s['caps']; W_ = sum(c['w'] for c in cs); acc = 0
    for k, c in enumerate(cs):
        g = ci + k; est = voiced_time(s['v0'], s['v1'], acc / W_); acc += c['w']
        if k == 0: c['start'] = s['v0']
        elif c['line'] != cs[k - 1]['line']:              # inizio di frase: fine del silenzio più vicino alla stima
            near = [se for (ss, se) in sil if abs(se - est) < 0.7 and ss > cs[k - 1]['start'] + 0.25]
            if near: c['start'] = min(near, key=lambda x: abs(x - est)) - 0.03; snapped += 1
            else: c['start'] = est
        else: c['start'] = hit[g] - 0.05 if g in hit and abs(hit[g] - est) < 0.5 else est
        c['start'] = round(max(c['start'], cs[k - 1]['start'] + 0.3) if k else c['start'], 3)
    for k, c in enumerate(cs): c['end'] = round(cs[k + 1]['start'] if k + 1 < len(cs) else s['v1'], 3); c.pop('w', None)
    s['lines'] = [min(c['start'] for c in cs if c['line'] == li) for li in sorted(set(c['line'] for c in cs))]
    ci += len(cs)
pauses = [round(b - a_, 2) for a_, b in sil if 0.3 < a_ and b < len(a) / SR - ex - 0.2]
json.dump(dict(total=round(len(a) / SR, 3), lang=story['lang'], copertura=round(copertura, 3), scenes=scenes), open(od + '/timeline.json', 'w'), indent=1, ensure_ascii=False)
print('COPERTURA', round(copertura, 3))
print('TOTALE', round(len(a) / SR, 2), '| sottotitoli', len(allc), 'allineati', len(hit), 'agganciati ai silenzi', snapped)
print('pause (s):', pauses)
