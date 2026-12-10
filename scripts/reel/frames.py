import sys, os, numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageEnhance
card_path, out, lang = sys.argv[1], sys.argv[2], sys.argv[3]  # + argv[4] = pianeta
os.makedirs(out, exist_ok=True)
W,H=1080,1920
card=Image.open(card_path).convert('RGB')
import json
I=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'i18n.json')))
planet=sys.argv[4]
_t=I['text'][lang]
CLOSE={lang:(_t['q'].replace('{P}',I['planets'][planet][lang]),_t['c'],_t['n'],_t['d'])}
def sep_rows(im):
    a=np.array(im.convert('L')).astype(int)
    out=[]
    for y in range(540,1120):
        seg=a[y,100:1000]; nb=(a[y-4,100:1000]+a[y+4,100:1000])/2
        if np.mean(seg-nb>2.5)>0.97:
            if not out or y-out[-1][-1]>6: out.append([y])
            else: out[-1].append(y)
    return [int(np.mean(g)) for g in out]
seps=sep_rows(card)
if len(seps)<5: seps=[int(600+i*(1052-600)/5) for i in range(1,6)]; print('seps fallback')
# background: blurred, darkened, cover
bg=card.resize((W,int(W*1920/1080*0+H*card.height/ card.height)))
bg=card.resize((int(H*card.width/card.height),H)).crop((0,0,W,H)) if card.width/card.height*H>=W else card.resize((W,int(W*card.height/card.width)))
bg=card.resize((int(1920*1080/1350),1920))
l=(bg.width-W)//2; bg=bg.crop((l,0,l+W,H)).filter(ImageFilter.GaussianBlur(40))
bg=ImageEnhance.Brightness(bg).enhance(0.6)
Y0=(H-card.height)//2
a=np.array(card)
def covered(below):
    """copia della card con tutto sotto `below` sostituito dal gradiente di sfondo (colonna x=55)"""
    c=a.copy()
    gcol=c[:,55:56,:]
    c[below:,32:1048,:]=np.repeat(gcol[below:],1016,axis=1)
    return Image.fromarray(c)
def compose(cardimg, name, shift=0):
    f=bg.copy(); f.paste(cardimg,(0,Y0+shift)); f.save(f'{out}/{name}.png')
# 1 hook: portrait ampio + titolo
f=bg.copy()
por=card.crop((800,55,1025,305)); por=por.resize((560,int(560*250/225)),Image.LANCZOS)
f.paste(por,((W-560)//2,330))
title=card.crop((50,325,1030,545)); f.paste(title,(50,330+por.height+70))
f.save(f'{out}/s1.png')
# 2-6: tratti progressivi
for k in range(1,6):
    compose(covered(seps[k-1]+3),f's{k+1}')
# 7: riga conclusiva (senza domanda/footer)
last_line_bottom=1160
compose(covered(1170),'s7')
# 8: card intera
compose(card,'s8')
# 9: chiusura
t=CLOSE[lang]
f=bg.copy(); d=ImageDraw.Draw(f)
por2=card.crop((800,55,1025,305)).resize((380,422),Image.LANCZOS); f.paste(por2,((W-380)//2,300))
def font(sz,serif=True):
    if lang=='ja': return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',sz,index=0)
    if lang=='zh': return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',sz,index=2)
    if lang=='hi': return ImageFont.truetype('/usr/share/fonts/truetype/freefont/FreeSerif.ttf',sz)
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',sz)
def center(txt,y,sz,col):
    fo=font(sz); 
    # wrap
    words=list(txt) if lang in ('ja','zh') else txt.split(); lines=[]; cur=''
    for w in words:
        cand=(cur+w) if lang in ('ja','zh') else (cur+' '+w).strip()
        if d.textlength(cand,font=fo)<=W-160: cur=cand
        else: lines.append(cur); cur=w
    lines.append(cur)
    for ln in lines:
        d.text(((W-d.textlength(ln,font=fo))/2,y),ln,font=fo,fill=col); y+=int(sz*1.3)
    return y
y=center(t[0],820,60,(245,240,225)); y=center(t[1],y+30,44,(214,176,80)); y=center(t[2],y+120,40,(214,176,80)); center(t[3],y+60,28,(170,175,200))
f.save(f'{out}/s9.png')
print('ok',seps)
