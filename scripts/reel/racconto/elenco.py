"""Elenco dei lavori della fabbrica: [{"id","lingua","gruppo"}] per ogni copione richiesto che non è già nella sua Release.
Richieste: variabili TEMI e LINGUE (avvio a mano) oppure i file richieste/*.json ({"temi": [...], "lingue": [...]}).
Senza richieste: tutti i copioni presenti. `RIFAI=1` rifà anche i video già caricati."""
import os, json, glob, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.environ.get('GITHUB_REPOSITORY', '')
tutti = sorted(os.path.basename(f)[:-5].rsplit('.', 1) for f in glob.glob(HERE + '/storie/*.json'))
temi = [x for x in os.environ.get('TEMI', '').split(',') if x]; lingue = [x for x in os.environ.get('LINGUE', '').split(',') if x]; rifai = os.environ.get('RIFAI') == '1'
voci = json.load(open(HERE + '/voci.json')); pronte = {l for l, x in voci.items() if isinstance(x, dict) and x.get('produzione')}
voluti = set()
if temi or lingue: voluti = {(i, l) for i, l in map(tuple, tutti) if (not temi or i in temi) and (not lingue or l in lingue)}
else:
    rich = [json.load(open(f)) for f in sorted(glob.glob(HERE + '/richieste/*.json'))]
    for r in rich:
        rifai = rifai or bool(r.get('rifai'))
        voluti |= {(i, l) for i, l in map(tuple, tutti) if (not r.get('temi') or i in r['temi']) and (l in r['lingue'] if r.get('lingue') else l in pronte)}
    if not rich: voluti = {(i, l) for i, l in map(tuple, tutti) if l in pronte}
fatti = {}
def gia(gruppo):
    if gruppo not in fatti:
        try: fatti[gruppo] = {a['name'] for a in json.loads(subprocess.run(['gh', 'release', 'view', 'reelf1-' + gruppo, '-R', REPO, '--json', 'assets'], capture_output=True, text=True, check=True).stdout)['assets']}
        except Exception: fatti[gruppo] = set()
    return fatti[gruppo]
lavori = [dict(id=i, lingua=l, gruppo=i.split('-')[0], rifai=rifai) for i, l in sorted(voluti) if os.path.exists(f'{HERE}/parabole/{i}.js') and (rifai or f'{i}-{l}.mp4' not in gia(i.split('-')[0]))]
print('lavori=' + json.dumps(lavori))
