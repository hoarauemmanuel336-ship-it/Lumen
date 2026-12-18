"""Dessine les têtes de C.personne en grand, pour les juger. Usage : tetes.py sortie.png"""
import asyncio, sys, base64
from playwright.async_api import async_playwright
JS = """() => { const cv=document.createElement('canvas'); cv.width=1800; cv.height=900; const c=cv.getContext('2d');
 c.fillStyle='#000'; c.fillRect(0,0,1800,900);
 const cas=[['debout',{tetiere:'cheveux'}],['debout',{tetiere:'cheveux',barbe:true}],['orant',{tetiere:'longs',barbe:true,jesus:true}],
            ['debout',{tetiere:'longs'}],['debout',{tetiere:'voile'}],['debout',{tetiere:'voile',barbe:true}],['debout',{tetiere:'nu'}],['debout',{tetiere:'cheveux',enfant:true}]];
 const tmp=document.createElement('canvas').getContext('2d');
 cas.forEach(([p,o],i)=>{ const r=C.personne(tmp,0,0,1400,p,o); const cx=225+(i%4)*450, cy=i<4?225:675;
   c.save(); c.beginPath(); c.rect(cx-225,cy-225,450,450); c.clip(); C.personne(c,cx-r.tete[0],cy-r.tete[1]+40,1400,p,o); c.restore(); });
 return cv.toDataURL('image/png'); }"""
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        p=await b.new_page(); await p.goto('file:///home/claude/v94/film/film.html'); await p.wait_for_function('!!(window.C && window.C.personne)')
        d=await p.evaluate(JS); open(sys.argv[1],'wb').write(base64.b64decode(d.split(',')[1])); await b.close()
asyncio.run(main())
