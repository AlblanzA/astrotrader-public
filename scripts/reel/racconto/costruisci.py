"""storia.json + timeline.json -> progetto HyperFrames. uso: costruisci.py storia.json outdir progetto
Il nucleo grafico (nucleo.js) nasce da ../engine/art.js (primitive della demo) + nucleo_gen.js; la parabola è parabole/<id>.js."""
import sys, json, html, shutil, os
HERE = os.path.dirname(os.path.abspath(__file__))
story = json.load(open(sys.argv[1])); od = sys.argv[2]; prj = sys.argv[3]
TL = json.load(open(od + '/timeline.json')); T = TL['total']; S = {s['id']: s for s in TL['scenes']}; L = story['labels']
lin = lambda i, k: S[i]['lines'][k]
els = []; tw = []
def el(cls, start, end, inner, id_, style='', y=14):
    els.append(f'<div id="{id_}" class="clip {cls}" data-start="{start:.3f}" data-duration="{end - start:.3f}" data-track-index="2" style="{style}">{inner}</div>')
    tw.append(f'tl.fromTo("#{id_}",{{opacity:0,y:{y}}},{{opacity:1,y:0,duration:0.32,ease:"power2.out"}},{start:.3f});')
    tw.append(f'tl.to("#{id_}",{{opacity:0,duration:0.26,ease:"power1.in"}},{end - 0.27:.3f});')
E_ = html.escape; n = 0
for sc in TL['scenes']:
    if sc['id'] in ('lesson', 'cta'): continue
    for i, c in enumerate(sc['caps']):
        nxt = sc['caps'][i + 1]['start'] if i + 1 < len(sc['caps']) else c['end'] + 0.3
        els.append(f'<div id="c{n}" class="clip cap" data-track-kind="captions" data-start="{c["start"]:.3f}" data-duration="{nxt - c["start"]:.3f}" data-track-index="1"><span>{E_(c["text"])}</span></div>')
        tw.append(f'tl.fromTo("#c{n}",{{opacity:0,y:10}},{{opacity:1,y:0,duration:0.16,ease:"power2.out"}},{c["start"]:.3f});'); n += 1
h = S['hook']; tr = S['trad']; inn = S['inner']; ls = S['lesson']; ct = S['cta']
el('title', h['start'] + 0.5, h['end'] - 1.5, f'<div class="t1">{E_(story["title"][0])}</div><div class="t2">{E_(story["title"][1])}</div>', 'ttl')
el('kick', lin('place', 0) + 0.7, lin('place', 2) - 0.2, f'<div class="k1">{E_(L["place"])}</div><div class="k2">{E_(L["placeKeys"])}</div>', 'k_place')
el('kick', lin('place', 2), tr['start'] + 0.2, f'<div class="k1">{E_(L["planet"])}</div><div class="k2">{E_(L["planetKeys"])}</div>', 'k_planet')
el('reg', lin('trad', 0), tr['end'] - 0.3, f'<div class="r1">{E_(L["t1"])}</div><div class="r2">{E_(L["t1Text"])}</div>', 'r_t1', 'top:990px')
el('reg', lin('trad', 1), tr['end'] - 0.3, f'<div class="r1">{E_(L["t2"])}</div><div class="r2">{E_(L["t2Text"])}</div>', 'r_t2', 'top:1170px')
el('reg', lin('inner', 0), lin('inner', 2) - 0.1, f'<div class="r1">{E_(L["psy"])}</div><div class="r2">{E_(L["psyText"])}</div>', 'r_psy', 'top:850px')
el('reg', lin('inner', 2), inn['end'] - 0.3, f'<div class="r1">{E_(L["eso"])}</div><div class="r2">{E_(L["esoText"])}</div>', 'r_eso', 'top:850px')
a = '<br>'.join(E_(c['text']) for c in ls['caps'] if c['line'] == 0); b = ' '.join(c['text'] for c in ls['caps'] if c['line'] == 1)
el('big', lin('lesson', 0), ls['end'] - 0.2, f'<div class="b1">{a}</div>', 'big1', 'bottom:1262px')   # ancorata in basso: una riga in più cresce verso l'alto e non tocca la richiesta
el('big', lin('lesson', 1), ls['end'] - 0.2, f'<div class="b2">{E_(b)}</div>', 'big2', 'top:770px', 24)
q2 = ' '.join(c['text'] for c in ct['caps'] if c['line'] == 1)
el('cta', ct['start'] + 0.3, T - 0.5, f'<div class="q">{E_(L["cta1"])}</div><div class="q2">{E_(q2)}</div>', 'cta1', 'top:1300px')
el('brand', ct['start'] + 1.6, T - 0.5, f'<div class="chip">{E_(L["cta2"])} · <b>{E_(L["link"])}</b></div><div class="bn">{E_(L["brand"])}</div>', 'cta2', 'top:1530px')
spec = {k: story[k] for k in ('planet', 'house', 'sign', 'accent') if k in story}
page = f'''<!doctype html>
<html lang="{story['lang']}" data-resolution="portrait">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="assets/gsap.min.js"></script>
<style>
@font-face {{ font-family: "Gloock"; src: url("assets/fonts/Gloock-Regular.ttf"); }}
@font-face {{ font-family: "Crimson Pro"; src: url("assets/fonts/CrimsonPro-Regular.ttf"); }}
@font-face {{ font-family: "Crimson Pro"; font-style: italic; src: url("assets/fonts/CrimsonPro-Italic.ttf"); }}
@font-face {{ font-family: "Crimson Text"; font-weight: 700; src: url("assets/fonts/CrimsonText-Bold.ttf"); }}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
.cap, .r2, .b1, .b2, .q, .q2, .t2, .k2 {{ text-wrap: balance; }}
html, body {{ width: 1080px; height: 1920px; overflow: hidden; background: rgba(4,5,14,1); }}
#root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "Crimson Pro", serif; color: rgba(246,234,208,1); }}
#stage {{ position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }}
.clip {{ position: absolute; left: 0; width: 1080px; text-align: center; text-wrap: balance; }}
html[lang="ja"] .clip {{ word-break: auto-phrase; }}
html[lang="zh"] .clip, html[lang="ja"] .clip {{ line-break: strict; }}
.cap {{ top: 1478px; padding: 0 150px; font-size: 58px; line-height: 1.22; letter-spacing: 0.005em; text-shadow: 0 2px 18px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.8); }}
.title {{ top: 176px; }}
.t1 {{ font-family: "Gloock"; font-size: 132px; line-height: 1; color: rgba(236,198,112,1); text-shadow: 0 0 44px rgba(255,178,92,0.35); }}
.t2 {{ font-style: italic; font-size: 62px; margin-top: 10px; color: rgba(246,234,208,0.95); }}
.kick {{ top: 196px; }}
.k1 {{ font-family: "Gloock"; font-size: 84px; color: rgba(236,198,112,1); text-shadow: 0 0 36px rgba(255,178,92,0.3); }}
.k2 {{ font-style: italic; font-size: 50px; margin-top: 6px; color: rgba(246,234,208,0.92); }}
.reg {{ padding: 0 130px; }}
.r1 {{ font-family: "Crimson Text"; font-weight: 700; font-size: 34px; letter-spacing: 0.26em; text-transform: uppercase; color: rgba(236,198,112,1); }}
.r1::after {{ content: ""; display: block; width: 120px; height: 2px; margin: 14px auto 16px; background: rgba(236,198,112,0.7); }}
.r2 {{ font-style: italic; font-size: 60px; line-height: 1.14; text-shadow: 0 2px 22px rgba(0,0,0,0.95), 0 0 30px rgba(4,5,14,0.9); }}
.big {{ padding: 0 120px; }}
.b1 {{ font-size: 68px; line-height: 1.16; font-style: italic; text-shadow: 0 2px 22px rgba(0,0,0,0.9); }}
.b2 {{ font-family: "Gloock"; font-size: 96px; line-height: 1.08; color: rgba(240,204,120,1); text-shadow: 0 0 50px rgba(255,160,70,0.55); }}
.cta {{ padding: 0 130px; }}
.q {{ font-family: "Gloock"; font-size: 64px; line-height: 1.1; color: rgba(240,204,120,1); text-shadow: 0 2px 26px rgba(0,0,0,0.95); }}
.q2 {{ font-style: italic; font-size: 46px; margin-top: 12px; text-shadow: 0 2px 20px rgba(0,0,0,0.95); }}
.chip {{ display: inline-block; padding: 14px 34px; border: 2px solid rgba(236,198,112,0.8); border-radius: 60px; font-size: 40px; background: rgba(6,7,18,0.6); }}
.chip b {{ font-family: "Crimson Text"; font-weight: 700; color: rgba(240,204,120,1); }}
.bn {{ font-family: "Gloock"; font-size: 40px; letter-spacing: 0.06em; margin-top: 16px; color: rgba(246,234,208,0.9); text-shadow: 0 2px 20px rgba(0,0,0,0.95); }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{T:.3f}" data-width="1080" data-height="1920" data-fps="30">
<canvas id="stage" class="clip" width="1080" height="1920" data-start="0" data-duration="{T:.3f}" data-track-index="0"></canvas>
{chr(10).join(els)}
<audio id="mix" src="assets/mix.wav" data-start="0" data-duration="{T:.3f}" data-track-index="3" data-volume="1"></audio>
</div>
<script>window.TL = {json.dumps(TL, ensure_ascii=False)}; window.SPEC = {json.dumps(spec)};</script>
<script src="assets/nucleo.js"></script>
<script src="assets/parabola.js"></script>
<script>
const tl = gsap.timeline({{ paused: true }});
const clock = {{ t: 0 }};
tl.to(clock, {{ t: {T:.3f}, duration: {T:.3f}, ease: "none", onUpdate: () => window.__draw(clock.t) }}, 0);
{chr(10).join(tw)}
window.__timelines = window.__timelines || {{}};
window.__timelines["main"] = tl;
tl.seek(0); window.__draw(0);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => window.__draw(clock.t));
</script>
</body>
</html>'''
os.makedirs(prj + '/assets/fonts', exist_ok=True)
base = open(next(p for p in (HERE + '/../engine/art.js', HERE + '/../art.js', HERE + '/art.js') if os.path.exists(p))).read()
cut = base.index("  // ---------- scene (s = secondi")
open(HERE + '/nucleo.js', 'w').write(base[:cut] + open(HERE + '/nucleo_gen.js').read())
open(prj + '/index.html', 'w').write(page)
shutil.copy(HERE + '/nucleo.js', prj + '/assets/nucleo.js'); shutil.copy(HERE + '/parabole/' + story['id'] + '.js', prj + '/assets/parabola.js')
if os.path.exists(od + '/mix.wav'): shutil.copy(od + '/mix.wav', prj + '/assets/mix.wav')
print('progetto', prj, T)
