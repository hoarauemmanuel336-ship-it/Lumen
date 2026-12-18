"""Mesure le coût de rendu de chaque image (navigateur sans carte graphique).
Usage : mesure.py page.html A B [pas]  → les instants les plus lents, en millisecondes.
Une image doit se rendre en moins de 30 ms ici : au-delà, le film saccade sur un appareil modeste."""
import asyncio,sys
from playwright.async_api import async_playwright
page,A,B=__import__('os').path.abspath(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]); pas=float(sys.argv[4]) if len(sys.argv)>4 else 2
async def m():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        p=await b.new_page(viewport={'width':1280,'height':720})
        await p.goto('file://'+page); await p.wait_for_timeout(1500)
        out=[]; T=A
        while T<=B:
            ms=await p.evaluate(f'''(()=>{{const c=document.querySelector("#toile").getContext("2d");FILM.rendu(c,{T});c.getImageData(0,0,1,1);const t0=performance.now();for(let i=0;i<3;i++){{FILM.rendu(c,{T}+i*0.04);c.getImageData(0,0,1,1);}}return (performance.now()-t0)/3;}})()''')
            out.append((round(ms,1),round(T,2))); T+=pas
        out.sort(reverse=True); print('les plus lents (ms, instant) :',out[:10])
        await b.close()
asyncio.run(m())
