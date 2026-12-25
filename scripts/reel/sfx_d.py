"""Colonna sonora reel D: ambient + whoosh/colpo al gancio, nota di campana crescente per ogni voce, accordo sul riepilogo, scintillio finale. uso: sfx_d.py out.wav pianeta"""
import numpy as np, wave, sys, subprocess, os, tempfile
SR = 44100; out = sys.argv[1]; PL = sys.argv[2]
HERE0 = os.path.dirname(os.path.abspath(__file__)); SG = __import__('json').load(open(os.path.join(HERE0, 'signs.json')))
T_S0, DS = 3.0, 1.9; T_A = T_S0 + 12 * DS; T_B = T_A + 3.4; DUR = T_B + 4.2 + 0.6
HERE = os.path.dirname(os.path.abspath(__file__))
tmp = tempfile.mktemp(suffix='.wav'); subprocess.check_call([sys.executable, '-I', os.path.join(HERE, 'ambient.py'), tmp, str(DUR)])
w = wave.open(tmp); base = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(np.float32) / 32767; w.close()
N = int(SR * DUR); base = base[:N] if len(base) >= N else np.vstack([base, np.zeros((N - len(base), 2), np.float32)])
mix = base * 0.62
rng = np.random.default_rng(11)
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def put(sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); L = min(len(sig), N - i)
    if L <= 0: return
    mix[i:i + L, 0] += sig[:L] * g * (1 - max(pan, 0)); mix[i:i + L, 1] += sig[:L] * g * (1 + min(pan, 0))
def bell(n, dur=3.2, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    return amp * sum(a * np.sin(2 * np.pi * hz(n) * m * t) * np.exp(-t * d) for m, a, d in [(1, 1, 1.3), (2.76, 0.35, 2.4), (5.4, 0.14, 3.8)]) * np.minimum(t / 0.004, 1)
def whoosh(dur=0.9):
    t = np.arange(int(dur * SR)) / SR; f = 180 * (2200 / 180) ** (t / dur)
    ch = np.sin(2 * np.pi * np.cumsum(f) / SR); nz = rng.standard_normal(len(t)); k = 40; nz = np.convolve(nz, np.ones(k) / k, 'same')
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return (0.5 * ch + 1.6 * nz) * env * 0.22
def thump(f0=62, dur=1.2):
    t = np.arange(int(dur * SR)) / SR; return np.sin(2 * np.pi * (f0 + 60 * np.exp(-t * 14)) * t) * np.exp(-t * 3.2) * 0.9
put(whoosh(), 0.0); put(thump(), 0.55, 0.8); put(bell(81, 4, 0.16), 0.6)
put(whoosh(0.5), T_S0 - 0.4, 0.8); put(thump(55), T_S0 - 0.05, 0.7)
SC = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 98]
DGp = {int(k): v for k, v in SG['dg'].get(PL, {}).items()}
for k in range(12):
    t0 = T_S0 + k * DS + 0.03; st = DGp.get(k)
    put(bell(SC[k] - 12, 2.2, 0.15), t0, 1.0, -0.3 + 0.055 * k); put(bell(SC[k], 1.6, 0.07), t0, 1.0, 0.25 - 0.04 * k)
    if st in ('dom', 'exalt'):
        for j, n in enumerate((SC[k] + 4, SC[k] + 7, SC[k] + 12)): put(bell(n, 1.5, 0.05), t0 + 0.05 + 0.06 * j)
    elif st in ('det', 'fall'): put(thump(48 + k, 0.8), t0, 0.35)
put(whoosh(0.5), T_A - 0.35, 0.8)
for j, n in enumerate([84, 88, 91, 96, 100]): put(bell(n, 2.5, 0.07), T_A + j * 0.09, 1.0, 0.3 * (-1) ** j)
put(thump(58), T_A, 0.6)
put(whoosh(0.5), T_B - 0.35, 0.8)
for k, n in enumerate([76, 79, 83]): put(bell(n, 1.6, 0.14), T_B + 0.5 + 0.5 * k + 0.05, 1.0, -0.2 + 0.2 * k)
put(thump(58), T_B + 2.2, 0.8); put(bell(84, 3.5, 0.15), T_B + 2.2); put(bell(91, 3.5, 0.10), T_B + 2.25)
for j, n in enumerate([88, 91, 96, 100]): put(bell(n, 2.5, 0.08), T_B + 4.0 + j * 0.1, 1.0, 0.3 * (-1) ** j)
mix *= np.clip(np.minimum(np.arange(N) / (SR * 0.01), (N - np.arange(N)) / (SR * 0.35)), 0, 1)[:, None]
mix = np.tanh(mix * 1.15); mix /= np.max(np.abs(mix)) / 0.92
wv = wave.open(out, 'wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((mix * 32767).astype('<i2').tobytes()); wv.close()
