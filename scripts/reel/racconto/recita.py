"""Recitazione: storia.json -> outdir/scene_raw/<scena>.wav con Qwen3-TTS VoiceDesign (Apache 2.0, locale, CPU).
Ogni scena riceve il suo paragrafo e una regia: descrizione fissa della voce (`voce_desc`) + indicazione di scena (`regia[scena]`).
uso (ambiente con qwen-tts): recita.py storia.json outdir"""
import sys, os, json, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(os.cpu_count() or 2)
def _bf16():
    """bf16 è veloce solo sui processori che lo calcolano davvero (avx512_bf16 o amx_bf16); sugli altri è emulato e una scena passa da un minuto a un'ora"""
    v = os.environ.get('ATP_DTYPE', '')
    if v: return v == 'bf16'
    try: f = open('/proc/cpuinfo').read(); return 'avx512_bf16' in f or 'amx_bf16' in f
    except Exception: return False
DT = torch.bfloat16 if _bf16() else torch.float32
print('recita: calcolo in', 'bf16' if DT == torch.bfloat16 else 'float32 (questo processore non ha bf16)', flush=True)
story = json.load(open(sys.argv[1])); od = sys.argv[2] + '/scene_raw'; os.makedirs(od, exist_ok=True)
LANGS = {'en': 'English', 'it': 'Italian', 'es': 'Spanish', 'pt': 'Portuguese', 'fr': 'French', 'ru': 'Russian', 'zh': 'Chinese', 'ja': 'Japanese'}
if story['lang'] not in LANGS: print('nessuna guida recitata per', story['lang']); sys.exit(0)
LANG = LANGS[story['lang']]
def _locale(repo):
    """cartella dello snapshot già scaricato, se c'è: così il caricamento non fa chiamate di rete"""
    import glob, os
    d = sorted(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--' + repo.replace('/', '--') + '/snapshots/*')))
    return d[-1] if d else None
m = None
for sc in story['scenes']:
    out = f"{od}/{sc['id']}.wav"
    if os.path.exists(out): print('già fatta', sc['id'], flush=True); continue
    if m is None: m = Qwen3TTSModel.from_pretrained(_locale('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign') or 'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=DT)
    text = ' '.join(c.strip() for line in sc['lines'] for c in line.split('|'))
    torch.manual_seed(story.get('semi', {}).get(sc['id'], story.get('seed', 7)) + 101 * int(os.environ.get('ATP_GIRO', '0'))); t0 = time.time()   # `semi`: seme diverso per una scena letta male
    w, sr = m.generate_voice_design(text=text, language=LANG, instruct=story['voce_desc'] + ' ' + story['regia'][sc['id']])
    sf.write(out + '.tmp.wav', w[0], sr); os.replace(out + '.tmp.wav', out)
    print('recita', sc['id'], 'durata', round(len(w[0]) / sr, 1), 'calcolo', round(time.time() - t0), flush=True)
