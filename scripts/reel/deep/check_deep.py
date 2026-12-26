#!/usr/bin/env python3
"""Controlli di qualità sui master (oltre a validate.py): script per lingua, lessico operativo, glifi, struttura, id."""
import json, glob, re, sys, collections, os
HERE=os.path.dirname(os.path.abspath(__file__)); UI=json.load(open(os.path.join(HERE,'ui.json'))); LG=UI['langs']
GL={'sole','luna','mercurio','venere','marte','giove','saturno','urano','nettuno','plutone','chirone','nodo-nord','nodo-sud','fortuna','horizon','retro'}
def walk(o,p,out):
    if isinstance(o,dict): [walk(v,p+'.'+k,out) for k,v in o.items() if k not in('badge','badge_small','trad','hashtags','id','cat','kind')]
    elif isinstance(o,list) and o and all(isinstance(x,str) for x in o) and len(o)==9: out.append((p,o))
    elif isinstance(o,list): [walk(v,p+f'[{i}]',out) for i,v in enumerate(o)]
def script(x,l):
    if l=='ru': return bool(re.search('[\u0400-\u04ff]',x))
    if l=='zh': return bool(re.search('[\u4e00-\u9fff]',x)) and not re.search('[\u3040-\u30ff]',x)
    if l=='ja': return bool(re.search('[\u3040-\u30ff]',x)) or len(x)<=14
    if l=='hi': return bool(re.search('[\u0900-\u097f]',x))
    return not re.search('[\u0400-\u04ff\u4e00-\u9fff\u3040-\u30ff\u0900-\u097f]',x)
BAD=re.compile(r'\b(go long|going long|long position|short position|go short|buy|sell|bullish|bearish|rialzist\w*|ribassist\w*|comprare|vendere|trading signal|segnale operativo|bitcoin|forex)\b',re.I)
MARK=re.compile(r'[\u2609-\u2653\u2641\u2642\u26b3-\u26b7\u260a-\u260d]')
issues=[]; cnt=collections.Counter()
for f in sorted(glob.glob(sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'masters','*.json'))):
    m=json.load(open(f)); fid=os.path.basename(f)[:-5]; cv=m['slides'][0]; cnt[cv['cat']]+=1
    if m.get('id')!=fid: issues.append((fid,'id: '+str(m.get('id'))))
    for b in cv['badge']+m['badge_small']+m['slides'][-1]['badge']:
        if b not in GL and not b.startswith('num:'): issues.append((fid,'glifo '+b))
    out=[]; walk(m,fid,out)
    for p,o in out:
        for i,x in enumerate(o):
            if not script(x,LG[i]): issues.append((fid,f'script {LG[i]} {p}: {x[:50]}'))
            if BAD.search(x) and LG[i] in ('en','it','es','pt','fr'): issues.append((fid,f'lessico {LG[i]} {p}: {BAD.search(x).group(0)}'))
            if MARK.search(x): issues.append((fid,f'unicode astro {p}'))
    k=''.join(s['kind'][0] for s in m['slides'])
    if k[0]!='c' or k[-1]!='c' or k[-2]!='t' or k.count('p')<3: issues.append((fid,'struttura '+k))
print(dict(cnt),'problemi:',len(issues))
for i in issues: print(i)
