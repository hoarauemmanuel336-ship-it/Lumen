"""Inventaire des personnages du film : à chaque instant (pas de 1 s), chaque appel de
C.personne visible, avec sa taille à l'écran. Sortie JSON."""
import asyncio, sys, json
from playwright.async_api import async_playwright
JS = """() => { const cv=document.createElement('canvas'); cv.width=1920; cv.height=1080; const c=cv.getContext('2d');
 const orig=C.personne; let liste=null;
 C.personne=function(g,x,y,h,pose,o={}){ const r=orig.apply(this,arguments); if(liste&&r&&!(o&&o._couche)&&g===c){ const m=g.getTransform(), k=Math.hypot(m.a,m.b);
   const p=m.transformPoint(new DOMPoint(r.tete[0],r.tete[1])); const a=(o.alpha==null?1:o.alpha)*g.globalAlpha;
   liste.push({x:Math.round(p.x),y:Math.round(p.y),h:Math.round(h*k),a:+a.toFixed(2),pose:typeof pose==='string'?pose:'mixte',tet:o.tetiere||'',barbe:!!o.barbe,jesus:!!o.jesus,enfant:!!o.enfant,moderne:o.habit==='moderne'}); } return r; };
 const out=[]; for(let t=0;t<1524;t+=1){ liste=[]; c.setTransform(1,0,0,1,0,0); FILM.rendu(c,t); out.push({t,f:liste.filter(f=>f.a>0.3&&f.x>-50&&f.x<1970&&f.y>-50&&f.y<1000)}); }
 C.personne=orig; return out; }"""
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        p=await b.new_page(); await p.goto('file:///home/claude/v94/film/film.html'); await p.wait_for_function('!!(window.FILM && window.C)'); await p.wait_for_timeout(1500)
        d=await p.evaluate(JS); json.dump(d,open(sys.argv[1],'w')); await b.close()
asyncio.run(main())
