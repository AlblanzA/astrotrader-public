"""Pronuncia nella lingua: storia.json -> outdir/scene/<scena>.wav con Chatterbox Multilingual (MIT, locale, CPU).
Rilegge il testo nella lingua della storia prendendo voce, tono e ritmo da un riferimento:
outdir/scene_guida/<scena>.wav (la guida recitata già portata sul timbro madrelingua) oppure, se manca, il timbro della lingua.
uso (ambiente con chatterbox-tts): pronuncia.py storia.json outdir timbro.wav"""
import sys, os, json, time, warnings, torch, torchaudio as ta
warnings.simplefilter('ignore')
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(os.cpu_count() or 2)
story = json.load(open(sys.argv[1])); od = sys.argv[2]; timbro = sys.argv[3]; os.makedirs(od + '/scene', exist_ok=True)
def _locale(repo):
    """cartella dello snapshot già scaricato, se c'è: così il caricamento non fa chiamate di rete"""
    import glob, os
    d = sorted(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--' + repo.replace('/', '--') + '/snapshots/*')))
    return d[-1] if d else None
P = story.get('pronuncia', {}); m = None
for sc in story['scenes']:
    out = f"{od}/scene/{sc['id']}.wav"
    if os.path.exists(out): continue
    if m is None: d = _locale('ResembleAI/chatterbox'); m = ChatterboxMultilingualTTS.from_local(d, 'cpu') if d and os.path.exists(d + '/t3_mtl23ls_v2.safetensors') else ChatterboxMultilingualTTS.from_pretrained(device='cpu'); print('pronuncia: modello caricato', flush=True)
    guida = f"{od}/scene_guida/{sc['id']}.wav"; ref = guida if os.path.exists(guida) else timbro
    text = ' '.join(c.strip() for line in sc['lines'] for c in line.split('|'))
    p = {**dict(ex=0.6, cfg=0.3, temp=0.8), **P.get('tutte', {}), **P.get(sc['id'], {})}
    torch.manual_seed(story.get('semi', {}).get(sc['id'], story.get('seed', 7))); t0 = time.time()
    w = m.generate(text, language_id=story['lang'], audio_prompt_path=ref, exaggeration=p['ex'], cfg_weight=p['cfg'], temperature=p['temp'])
    ta.save(out + '.tmp.wav', w, m.sr); os.replace(out + '.tmp.wav', out)
    print('pronuncia', sc['id'], 'durata', round(w.shape[-1] / m.sr, 1), 'calcolo', round(time.time() - t0), 'guida' if ref == guida else 'timbro', flush=True)
