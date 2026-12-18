"""Capture des images du film à des instants donnés.
Usage : capture.py dossier_sortie t1 t2 … | capture.py dossier_sortie --de A --a B --pas P  [--portrait] [--page film.html]"""
import asyncio,sys,os
from playwright.async_api import async_playwright
a=sys.argv[1:]; out=a[0]; a=a[1:]
page='/home/claude/v94/film/film.html'
if '--page' in a: i=a.index('--page'); page=a[i+1]; del a[i:i+2]
portrait='--portrait' in a; a=[x for x in a if x!='--portrait']
if '--de' in a:
    de=float(a[a.index('--de')+1]); fin=float(a[a.index('--a')+1]); pas=float(a[a.index('--pas')+1]); T=[];x=de
    while x<=fin+1e-6: T.append(round(x,2)); x+=pas
else: T=[float(x) for x in a]
os.makedirs(out,exist_ok=True)
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        vp={'width':390,'height':844} if portrait else {'width':1280,'height':720}
        p=await b.new_page(viewport=vp,device_scale_factor=2 if portrait else 1.5)
        err=[]; p.on('pageerror',lambda e:err.append(str(e))); p.on('console',lambda m: err.append(m.text) if m.type=='error' else None)
        await p.goto('file://'+page); await p.wait_for_timeout(1200)
        await p.evaluate('FILM.polices || document.fonts.ready')
        # l'image seule : le grand bouton d'ouverture du lecteur ne doit pas la couvrir
        await p.evaluate("document.getElementById('lecteur').classList.add('parti')")
        for t in T:
            await p.evaluate(f'FILM.montre({t})'); await p.wait_for_timeout(60)
            await p.screenshot(path=f'{out}/{t:08.2f}.png', full_page=False) if portrait else await p.locator('#lecteur').screenshot(path=f'{out}/{t:08.2f}.png')
        if err: print('ERREURS',err[:8])
        await b.close()
asyncio.run(main())
