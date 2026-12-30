"""storia.json + outdir(timeline.json, vo.wav) -> bed.wav, mix_raw.wav. Musica ed effetti sintetizzati (nessun campione esterno).
Effetti dichiarati nella storia (campo sfx): crickets, birds, water, wind, oars, steps, stones, knock, fire, song, reply, rise."""
import sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
story = json.load(open(sys.argv[1])); d = sys.argv[2]; TL = json.load(open(d + '/timeline.json')); SR = 44100; DUR = TL['total']; N = int(SR * DUR)
t = np.arange(N) / SR; rng = np.random.default_rng(7 + sum(map(ord, story['id'])))
S = {s['id']: s for s in TL['scenes']}
def at(a): sc, li = a; L = S[sc]['lines']; return L[li] if li >= 0 else S[sc]['end'] if li == -1 else L[li]
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def env(a, b, f=2.2): return np.clip(np.minimum((t - a + f / 2) / f, (b + f / 2 - t) / f), 0, 1) ** 1.4
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype='band', fs=SR, output='sos'), x)
def lp(x, hi): return sosfilt(butter(2, hi, btype='low', fs=SR, output='sos'), x)
def put(buf, ts, x, g=1.0):
    i0 = int(ts * SR)
    if i0 >= N or i0 < 0: return
    n = min(len(x), N - i0); buf[i0:i0 + n] += x[:n] * g
tR = next((at(e['at']) for e in story.get('sfx', []) if e['k'] == 'rise'), S['p5']['lines'][min(1, len(S['p5']['lines']) - 1)])
CH = {'Dm9': ([50, 57, 60, 64, 65], 38), 'F9': ([53, 57, 60, 64, 67], 41), 'Bb7': ([46, 53, 57, 62, 65], 34), 'Gm9': ([43, 50, 53, 57, 58], 31), 'D9': ([50, 57, 62, 66, 69], 38), 'A4': ([45, 52, 57, 62, 64], 33)}
PLAN = {'hook': 'Dm9', 'p1': 'F9', 'p2': 'Dm9', 'p3': 'Gm9', 'p4': 'Bb7', 'place': 'Dm9', 'trad': 'F9', 'inner': 'Gm9', 'lesson': 'A4'}
segs = [(S[i]['start'], S[i]['end'], c) for i, c in PLAN.items() if i in S] + [(S['p5']['start'], tR, 'Bb7'), (tR, DUR, 'D9')]
pad = np.zeros(N); sub = np.zeros(N)
for a, b, c in segs:
    e = env(a, b); notes, root = CH[c]
    for n in notes:
        for det in (-0.11, 0, 0.13): pad += e * np.sin(2 * np.pi * hz(n) * 2 ** (det / 12) * t + rng.uniform(0, 6.28)) * 0.045 * (1 + 0.18 * np.sin(2 * np.pi * 0.09 * t + n))
    sub += e * np.sin(2 * np.pi * hz(root) * t) * 0.13
def bell(buf, ts, note, g=0.05, L=5.0):
    n = int(L * SR); tt = np.arange(n) / SR
    put(buf, ts, sum(a * np.sin(2 * np.pi * hz(note) * m * tt) * np.exp(-tt * dd) for m, a, dd in [(1, 1, 0.9), (2.76, 0.32, 1.7), (5.4, 0.1, 2.8)]), g)
bells = np.zeros(N); minor = [74, 77, 79, 81, 84, 86]; major = [74, 78, 81, 83, 86, 90]; k = 0
for sc in TL['scenes']:
    for c in sc['caps'][::2]: bell(bells, c['start'] + 0.05, (major if c['start'] >= tR else minor)[(k * 5 + 2) % 6], 0.034); k += 1
fx = np.zeros(N); wet_only = np.zeros(N)
def voice(notes, dur, vib=5.2, harm=(1, 0.35, 0.12), octave=0):
    out = []
    for n in notes:
        m = int(dur * SR); tt = np.arange(m) / SR; f = hz(n + 12 * octave) * (1 + 0.006 * np.sin(2 * np.pi * vib * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(a * np.sin(ph * (i + 1)) for i, a in enumerate(harm))
        out.append(x * np.clip(np.minimum(tt / 0.09, (dur - tt) / 0.16), 0, 1) ** 1.2)
    return np.concatenate(out)
for e in story.get('sfx', []):
    kd = e['k']; g = e.get('g', 0.5)
    if 'from' in e: a, b = at(e['from']), at(e['to']); ev = env(a, b, 1.6)
    if kd == 'crickets':
        ch = np.zeros(N)
        for ts in np.arange(a, b, 0.07):
            if rng.random() < 0.085:
                f = rng.choice([4100, 4400, 4750]); m = int(0.26 * SR); tt = np.arange(m) / SR
                put(ch, ts, np.sin(2 * np.pi * f * tt) * (np.sin(2 * np.pi * 34 * tt) > 0.2) * np.exp(-tt * 9), rng.uniform(0.3, 1))
        fx += ch * ev * 0.02 * g
    elif kd == 'birds':
        ch = np.zeros(N)
        for ts in np.arange(a, b, 0.11):
            if rng.random() < 0.1:
                m = int(rng.uniform(0.07, 0.16) * SR); tt = np.arange(m) / SR; f0 = rng.uniform(2300, 3600); f = f0 + rng.uniform(-900, 1200) * tt / tt[-1]
                put(ch, ts, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) ** 2, rng.uniform(0.3, 1))
        fx += ch * ev * 0.03 * g
    elif kd == 'water': fx += bp(rng.standard_normal(N), 220, 1100) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * t) * np.sin(2 * np.pi * 0.113 * t + 1)) ** 2 * ev * 0.11 * g
    elif kd == 'wind': fx += bp(rng.standard_normal(N), 180, 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.23 * t + 1) * np.sin(2 * np.pi * 0.071 * t)) * ev * 0.22 * g
    elif kd == 'oars':
        for ts in np.arange(a + 0.6, b - 0.4, 1.96): m = int(0.5 * SR); tt = np.arange(m) / SR; put(fx, ts, bp(rng.standard_normal(m), 500, 3200) * np.sin(np.pi * tt / 0.5) ** 3, 0.07 * g)
    elif kd == 'fire': fx += lp(rng.standard_normal(N), 420) * ev * 0.08 * g
    elif kd in ('steps', 'stones', 'knock'):
        t0 = at(e['at']) + e.get('delay', 0.5); n = e.get('n', 3); gap = {'steps': 0.52, 'stones': e.get('gap', 0.75), 'knock': 0.28}[kd]
        for j in range(n):
            m = int(0.35 * SR); tt = np.arange(m) / SR
            x = np.sin(2 * np.pi * (84 if kd != 'knock' else 96) * tt) * np.exp(-tt * (30 if kd == 'steps' else 20)) + lp(rng.standard_normal(m), 900 if kd == 'steps' else 1800) * np.exp(-tt * (55 if kd != 'stones' else 26)) * (0.5 if kd != 'stones' else 0.9)
            put(fx, t0 + j * gap, x, (0.16 if kd == 'steps' else 0.3) * g)
    elif kd in ('song', 'reply'):
        mel = [62, 65, 69, 67, 65, 62]; x = voice(mel, 0.52, harm=(1, 0.3, 0.1) if kd == 'song' else (1, 0.5, 0.25, 0.1), octave=0 if kd == 'song' else 1)
        put(fx if kd == 'song' else wet_only, at(e['at']) + e.get('delay', 0), x, (0.11 if kd == 'song' else 0.07) * g)
for j, n in enumerate([62, 66, 69, 74, 78, 81]): bell(bells, tR + 0.3 + j * 0.16, n + 12, 0.05, 6.0)     # arpeggio in maggiore: la svolta
z0 = S['hook']['end'] - 1.5; fx += bp(rng.standard_normal(N), 300, 2400) * np.clip(np.minimum((t - z0) / 1.2, (z0 + 1.9 - t) / 0.7), 0, 1) ** 2 * 0.07
dry = pad + sub + bells + fx; src = dry + wet_only * 2.2; wet = np.zeros(N)
for dl, g in [(0.083, 0.5), (0.131, 0.42), (0.197, 0.35), (0.287, 0.3), (0.413, 0.25), (0.571, 0.2), (0.797, 0.15)]:
    kk = int(dl * SR); wet[kk:] += src[:-kk] * g
bed = dry + wet_only * 0.5 + 0.85 * wet
bed *= np.clip(np.minimum(t / 1.5, (DUR - t) / 1.2), 0, 1); bed /= np.abs(bed).max() / 0.8
vo, sr = sf.read(d + '/vo.wav'); vo = resample_poly(vo, SR, sr)[:N]; vo = np.pad(vo, (0, N - len(vo))); vo /= np.abs(vo).max() / 0.92
act = np.clip(lp((np.abs(vo) > 0.02).astype(float), 3.0) * 1.6, 0, 1)
bedm = bed * (0.62 - 0.30 * act); st = np.stack([vo + bedm, vo + np.roll(bedm, int(0.011 * SR))], 1); st /= np.abs(st).max() / 0.95
sf.write(d + '/bed.wav', np.stack([bed, np.roll(bed, int(0.011 * SR))], 1) * 0.6, SR); sf.write(d + '/mix_raw.wav', st, SR)
print('musica ok', round(DUR, 2), 'svolta a', round(tR, 2))
