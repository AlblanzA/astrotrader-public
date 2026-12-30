"""Timbro unico: outdir/scene_raw/*.wav -> outdir/scene/*.wav con la conversione di voce di Chatterbox (MIT, locale, CPU).
Tiene ritmo, pause e intonazione della recitazione e porta tutte le scene sullo stesso timbro.
uso (ambiente con chatterbox-tts): timbro.py timbro.wav outdir [da=scene_raw] [a=scene]"""
import sys, os, glob, time, warnings, torch, torchaudio as ta
warnings.simplefilter('ignore')
from chatterbox.vc import ChatterboxVC
torch.set_num_threads(os.cpu_count() or 2)
def _locale(repo):
    """cartella dello snapshot già scaricato, se c'è: così il caricamento non fa chiamate di rete"""
    import glob, os
    d = sorted(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--' + repo.replace('/', '--') + '/snapshots/*')))
    return d[-1] if d else None
target, od = sys.argv[1], sys.argv[2]; DA = sys.argv[3] if len(sys.argv) > 3 else 'scene_raw'; A = sys.argv[4] if len(sys.argv) > 4 else 'scene'
os.makedirs(f'{od}/{A}', exist_ok=True); m = None
for f in sorted(glob.glob(f'{od}/{DA}/*.wav')):
    out = f'{od}/{A}/' + os.path.basename(f)
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(f): continue
    if m is None: d = _locale('ResembleAI/chatterbox'); m = ChatterboxVC.from_local(d, 'cpu') if d and os.path.exists(d + '/s3gen.safetensors') else ChatterboxVC.from_pretrained('cpu')
    t0 = time.time(); w = m.generate(f, target_voice_path=target); ta.save(out + '.tmp.wav', w, m.sr); os.replace(out + '.tmp.wav', out)
    print('timbro', os.path.basename(f), round(w.shape[-1] / m.sr, 1), 'calcolo', round(time.time() - t0), flush=True)
