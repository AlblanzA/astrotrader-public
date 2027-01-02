"""Pronuncia nella lingua: storia.json -> outdir/scene/<scena>.wav con Chatterbox Multilingual (MIT, locale, CPU).
Rilegge il testo nella lingua della storia prendendo voce, tono e ritmo da un riferimento:
outdir/scene_guida/<scena>.wav (la guida recitata già portata sul timbro madrelingua) oppure, se manca, il timbro della lingua.
uso (ambiente con chatterbox-tts): pronuncia.py storia.json outdir timbro.wav"""
import sys, os, json, math, time, warnings, torch, torchaudio as ta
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
    if m is None:
        d = _locale('ResembleAI/chatterbox')
        if d:   # il tokenizer cerca la tabella Cangjie (cinese) in rete: gliela diamo dalla cartella già scaricata
            import chatterbox.models.tokenizers.tokenizer as _tk
            _rete = _tk.hf_hub_download
            _tk.hf_hub_download = lambda repo_id=None, filename=None, **k: os.path.join(d, filename) if os.path.exists(os.path.join(d, filename)) else _rete(repo_id=repo_id, filename=filename, **k)
        m = ChatterboxMultilingualTTS.from_local(d, 'cpu') if d and os.path.exists(d + '/t3_mtl23ls_v2.safetensors') else ChatterboxMultilingualTTS.from_pretrained(device='cpu'); print('pronuncia: modello caricato', flush=True)
    guida = f"{od}/scene_guida/{sc['id']}.wav"; ref = guida if os.path.exists(guida) else timbro
    text = ' '.join(c.strip() for line in sc['lines'] for c in line.split('|'))
    p = {**dict(ex=0.6, cfg=0.3, temp=0.8), **P.get('tutte', {}), **P.get(sc['id'], {})}
    seme = story.get('semi', {}).get(sc['id'], story.get('seed', 7)) + 101 * int(os.environ.get('ATP_GIRO', '0')); t0 = time.time()   # ATP_GIRO: rilettura di una scena riuscita male
    attesa = ta.info(guida).num_frames / ta.info(guida).sample_rate if ref == guida else None   # la guida dice quanto deve durare la scena
    alto = 1.7 if attesa is None or attesa < 8 else 1.35   # oltre: il lettore ha aggiunto una coda inventata o si è incantato (il massimo del modello è 40 s)
    scelta = None
    for giro in range(6):   # una lettura troncata o che non finisce più si riconosce dalla durata: si riprova con un altro seme
        torch.manual_seed(seme + 17 * giro)
        w = m.generate(text, language_id=story['lang'], audio_prompt_path=ref, exaggeration=p['ex'], cfg_weight=p['cfg'], temperature=p['temp'])
        d = w.shape[-1] / m.sr
        incantata = d >= 39.5   # 40 s è il massimo del modello: la lettura non si è fermata da sola, qualunque sia la guida
        if not incantata and (attesa is None or 0.55 * attesa <= d <= alto * attesa): scelta = (0, w); break
        scarto = abs(math.log(max(d, 0.1) / (attesa or 20))) + incantata
        if scelta is None or scarto < scelta[0]: scelta = (scarto, w)   # se non riesce mai si tiene la lettura più vicina alla guida, non l'ultima
        print('pronuncia', sc['id'], f'durata {d:.1f} fuori misura (guida {attesa or 0:.1f}): riprovo', flush=True)
    w = scelta[1]
    ta.save(out + '.tmp.wav', w, m.sr); os.replace(out + '.tmp.wav', out)
    print('pronuncia', sc['id'], 'durata', round(w.shape[-1] / m.sr, 1), 'calcolo', round(time.time() - t0), 'guida' if ref == guida else 'timbro', flush=True)
