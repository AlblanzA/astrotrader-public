"""Recitazione: storia.json -> outdir/scene_raw/<scena>.wav con Qwen3-TTS VoiceDesign (Apache 2.0, locale, CPU).
Ogni scena riceve il suo paragrafo e una regia: descrizione fissa della voce (`voce_desc`) + indicazione di scena (`regia[scena]`).
uso (ambiente con qwen-tts): recita.py storia.json outdir"""
import sys, os, json, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(os.cpu_count() or 2)
story = json.load(open(sys.argv[1])); od = sys.argv[2] + '/scene_raw'; os.makedirs(od, exist_ok=True)
LANGS = {'en': 'English', 'it': 'Italian', 'es': 'Spanish', 'pt': 'Portuguese', 'fr': 'French', 'ru': 'Russian', 'zh': 'Chinese', 'ja': 'Japanese'}
if story['lang'] not in LANGS: print('nessuna guida recitata per', story['lang']); sys.exit(0)
LANG = LANGS[story['lang']]
m = None
for sc in story['scenes']:
    out = f"{od}/{sc['id']}.wav"
    if os.path.exists(out): print('già fatta', sc['id'], flush=True); continue
    if m is None: m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.bfloat16)
    text = ' '.join(c.strip() for line in sc['lines'] for c in line.split('|'))
    torch.manual_seed(story.get('semi', {}).get(sc['id'], story.get('seed', 7)))   # `semi`: seme diverso per una scena letta male; t0 = time.time()
    w, sr = m.generate_voice_design(text=text, language=LANG, instruct=story['voce_desc'] + ' ' + story['regia'][sc['id']])
    sf.write(out + '.tmp.wav', w[0], sr); os.replace(out + '.tmp.wav', out)
    print(sc['id'], 'durata', round(len(w[0]) / sr, 1), 'calcolo', round(time.time() - t0), flush=True)
