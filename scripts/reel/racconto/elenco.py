"""Elenco dei lavori della fabbrica: [{"id","lingua","gruppo"}] per ogni copione richiesto che non è già nella sua Release.
Richieste: variabili TEMI e LINGUE (avvio a mano) oppure i file richieste/*.json ({"temi": [...], "lingue": [...]}).
Da un push contano solo le richieste toccate da quel push; avviato a mano senza richieste: tutti i copioni presenti. `RIFAI=1` rifà anche i video già caricati."""
import os, sys, json, glob, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.environ.get('GITHUB_REPOSITORY', '')
tutti = sorted(os.path.basename(f)[:-5].rsplit('.', 1) for f in glob.glob(HERE + '/storie/*.json'))
temi = [x for x in os.environ.get('TEMI', '').split(',') if x]; lingue = [x for x in os.environ.get('LINGUE', '').split(',') if x]; rifai = os.environ.get('RIFAI') == '1'
voci = json.load(open(HERE + '/voci.json')); pronte = {l for l, x in voci.items() if isinstance(x, dict) and x.get('produzione')}
voluti = set(); da_rifare = set()
if temi or lingue: voluti = {(i, l) for i, l in map(tuple, tutti) if (not temi or i in temi) and (not lingue or l in lingue)}
else:
    file = sorted(glob.glob(HERE + '/richieste/*.json')); rich = None; prima, dopo = os.environ.get('PRIMA', ''), os.environ.get('DOPO', '')
    if prima.strip('0') and dopo:   # partito da un push: valgono solo le richieste aggiunte o cambiate in quel push (le altre sono già in un altro giro)
        try:
            nomi = {os.path.basename(x) for x in subprocess.run(['gh', 'api', f'repos/{REPO}/compare/{prima}...{dopo}', '--jq', '.files[] | select(.status != "removed") | .filename'], capture_output=True, text=True, check=True).stdout.split('\n') if '/racconto/richieste/' in x}
            rich = [f for f in file if os.path.basename(f) in nomi]
        except Exception as e: print('confronto non riuscito, uso tutta la cartella:', e, file=sys.stderr)
    da_push = rich is not None
    for r in (json.load(open(f)) for f in (rich if da_push else file)):
        v = {(i, l) for i, l in map(tuple, tutti) if (not r.get('temi') or i in r['temi']) and (l in r['lingue'] if r.get('lingue') else l in pronte)}
        voluti |= v
        if r.get('rifai'): da_rifare |= v
    if not file and not da_push: voluti = {(i, l) for i, l in map(tuple, tutti) if l in pronte}   # avvio a mano senza richieste: tutto ciò che manca
fatti = {}
def gia(gruppo):
    if gruppo not in fatti:
        try: fatti[gruppo] = {a['name'] for a in json.loads(subprocess.run(['gh', 'release', 'view', 'reelf1-' + gruppo, '-R', REPO, '--json', 'assets'], capture_output=True, text=True, check=True).stdout)['assets']}
        except Exception: fatti[gruppo] = set()
    return fatti[gruppo]
lavori = [dict(id=i, lingua=l, gruppo=i.split('-')[0], rifai=rifai or (i, l) in da_rifare) for i, l in sorted(voluti) if os.path.exists(f'{HERE}/parabole/{i}.js') and (rifai or (i, l) in da_rifare or f'{i}-{l}.mp4' not in gia(i.split('-')[0]))]
print('lavori=' + json.dumps(lavori))
