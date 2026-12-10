#!/usr/bin/env python3
"""Render carosello «<pianeta> nei 12 segni»: 00 riepilogo, 01-12 segni, 13 scheda finale. Uso: render_S.py --planets sole --langs en,it"""
import asyncio, io, os, sys, importlib.util
from PIL import Image, ImageCms
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/gen')
SRGB = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
HERE='/home/claude/gen'; OUT=HERE+'/out/segni'
src=open(HERE+'/render_serie.py').read()
CHECK=src[src.index("CHECK_JS = r'''")+15:src.index("'''",src.index("CHECK_JS = r'''")+15)]
def opt(k,d): return sys.argv[sys.argv.index(k)+1].split(',') if k in sys.argv else d
PL=opt('--planets',['sole']); LG=opt('--langs','en,it,es,pt,fr,ru,hi,ja,zh'.split(','))
def save(png,path):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    Image.open(io.BytesIO(png)).convert('RGB').save(path,'JPEG',quality=90,optimize=True,subsampling=0,icc_profile=SRGB)
async def main():
    bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1080,'height':1350})
        for pl in PL:
            for L in LG:
                for n in range(0,13):
                    await pg.goto(f'file://{HERE}/serieS.html#{pl}-{n}-{L}'); await pg.reload()
                    await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(500)
                    await pg.evaluate('window.fit&&window.fit()'); await pg.wait_for_timeout(100)
                    m=await pg.evaluate(CHECK,'.body li' if n else '.g')
                    if m['bad']: bad+=1; print('KO',pl,L,n,m['bad'][:4])
                    save(await pg.screenshot(),f'{OUT}/{pl}/{L}/{n+1:02d}.jpg')
                await pg.goto(f'file://{HERE}/endcard/endcardS.html?p={pl}&l={L}'); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(400)
                save(await pg.screenshot(),f'{OUT}/{pl}/{L}/14.jpg')
                print('ok',pl,L)
        await b.close()
    print('FAILS',bad); sys.exit(1 if bad else 0)
asyncio.run(main())
