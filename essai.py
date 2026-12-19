import sys, subprocess, time, traceback
from playwright.sync_api import sync_playwright
S=subprocess.Popen([sys.executable,'serveur.py','8784','site']); time.sleep(1.5)
OUT=[]
def dit(*a):
    l=' '.join(str(x) for x in a); print(l, flush=True); OUT.append(l)
FORCE="(function(){var m=window.matchMedia.bind(window);window.matchMedia=function(q){if(/pointer:\\s*coarse/.test(q)&&!/not/.test(q))return {matches:true,media:q,addListener:function(){},removeListener:function(){},addEventListener:function(){},removeEventListener:function(){}};return m(q);};})();"
def etat(pg):
    fr=[]
    for f in pg.frames[1:]:
        try: fr.append(f.evaluate("[Math.round(scrollY),Math.round(pageYOffset),innerHeight,document.documentElement.scrollTop]"))
        except Exception as e: fr.append('x')
    return pg.evaluate("[Math.round(scrollY),document.documentElement.scrollHeight,innerHeight,document.documentElement.className]"), fr
def barre(fr): return fr.evaluate("()=>{const b=document.querySelector('#barre');if(!b)return null;const r=b.getBoundingClientRect();return [Math.round(r.top),getComputedStyle(b).opacity]}")
def essai(p,nom):
    dit('=====',nom)
    b=getattr(p,nom).launch()
    c=b.new_context(viewport={'width':390,'height':760},is_mobile=(nom!='firefox'),has_touch=True,device_scale_factor=2)
    pg=c.new_page(); pg.add_init_script(FORCE)
    pg.route('**/api/**',lambda r:r.fulfill(status=404))
    pg.on('pageerror',lambda e: dit('ERREUR PAGE',str(e)[:300]))
    pg.add_init_script("window.addEventListener('error',function(e){try{var q=function(x){return !!document.querySelector(x)};console.log('ERR@'+(q('header#barre')&&!q('#w')?'cadre-barre':q('#w')?'cadre-cours':q('.sec')?'cadre-diagramme':(window.top===window?'page':'cadre-autre'))+' '+e.message+' '+(e.filename||'').slice(-40)+':'+e.lineno);}catch(_){}});")
    pg.on('console',lambda m: dit('CONSOLE',m.text[:300]) if m.text.startswith('ERR@') else None)
    pg.goto('http://localhost:8784/etude.html'); pg.wait_for_timeout(6000)
    dit('ua',pg.evaluate('navigator.userAgent'))
    dit('parcours',etat(pg)); dit('cadres',[f.url[:60] for f in pg.frames])
    fr=pg.frames[-1]
    dit('proprietes', fr.evaluate("['innerHeight','pageYOffset','scrollY'].map(k=>{var d=Object.getOwnPropertyDescriptor(window,k);return k+':'+(d?(d.get?'get':'val')+(d.configurable?'/conf':'/fige'):'absent')}).join(' ')"), fr.evaluate("!!window.__lvVV"))
    try:
        pg.mouse.move(200,500); pg.mouse.wheel(0,500); pg.wait_for_timeout(1200); dit('molette sur le cadre',etat(pg))
    except Exception as e: dit('molette impossible ici')
    pg.evaluate("window.scrollTo(0,300)"); pg.wait_for_timeout(800); dit('page à 300',etat(pg))
    pg.evaluate("location.hash='#c/01-la-revelation.html'"); pg.wait_for_timeout(9000); dit('cours',etat(pg))
    fr=pg.frames[-1]
    for f in pg.frames[1:]:
        try:
            if f.evaluate("!!document.querySelector('#w')&&!!document.querySelector('#som')"): fr=f
        except Exception: pass
    pg.evaluate("window.scrollTo(0,2500)"); pg.wait_for_timeout(1500); dit('cours à 2500',etat(pg),'barre',barre(fr))
    dit('rect', fr.evaluate("()=>{const e=document.querySelector('#w')||document.body;const r=e.getBoundingClientRect();return [Math.round(r.top),Math.round(r.height)]}"), 'point', fr.evaluate("()=>{const e=document.elementFromPoint(195,300);return e&&e.tagName}"))
    fr.evaluate("()=>document.querySelector('#barre .bh-som').click()"); pg.wait_for_timeout(900)
    dit('sommaire', fr.evaluate("()=>{const s=document.querySelector('#som'),r=s.getBoundingClientRect();return [s.classList.contains('on'),Math.round(r.top),Math.round(r.height),innerHeight]}"), pg.evaluate("document.documentElement.className"))
    try:
        pg.mouse.move(350,500); pg.mouse.wheel(0,300); pg.wait_for_timeout(700)
    except Exception as e: pass
    dit('page figée (doit rester 2500)',pg.evaluate('Math.round(scrollY)'),pg.evaluate("getComputedStyle(document.documentElement).overflowY"))
    fr.evaluate("()=>{const a=[...document.querySelectorAll('#som .sl:not([hidden]) > .se.lv-l')][3];a.click();}"); pg.wait_for_timeout(2500)
    dit('leçon 4',etat(pg),'barre',barre(fr),fr.evaluate("document.querySelector('.bh-page').textContent"))
    pg.evaluate("window.scrollTo(0,3000)"); pg.wait_for_timeout(2500); dit('leçon 4 à 3000',etat(pg),'barre',barre(fr))
    pg.set_viewport_size({'width':390,'height':830}); pg.wait_for_timeout(1500); dit('fenêtre 830',etat(pg),'barre',barre(fr))
    pg.reload(); pg.wait_for_timeout(10000); dit('rechargé (place gardée ?)',etat(pg))
    # la barre du haut dessinée hors du cours
    try:
        def fb():
            for f in pg.frames[1:]:
                try:
                    if f.evaluate("!!document.querySelector('header#barre')&&!document.querySelector('#w')"): return f
                except Exception: pass
        def fcours():
            r=None
            for f in pg.frames[1:]:
                try:
                    if f.evaluate("!!document.querySelector('#w')&&!!document.querySelector('#som')"): r=f
                except Exception: pass
            return r
        def eb():
            B=fb(); C=fcours()
            return [pg.evaluate("(()=>{const b=document.querySelector('.lv-barre-f');if(!b)return null;const r=b.getBoundingClientRect(),s=getComputedStyle(b);return [b.className,Math.round(r.top),Math.round(r.height),s.visibility,s.opacity,s.position]})()"),
                    B and B.evaluate("(()=>{const b=document.querySelector('header#barre'),p=b.querySelector('.bh-page'),s=b.querySelector('.bh-som');return [Math.round(b.getBoundingClientRect().height),p.textContent,getComputedStyle(p).color,getComputedStyle(p).fontFamily.slice(0,14),document.fonts.check('500 12px \"EB Garamond\"'),document.fonts.check('700 11px \"JetBrains Mono\"'),getComputedStyle(document.body).backgroundColor,document.documentElement.hasAttribute('data-lv-rangee'),!!b.querySelector('.lv-pg'),Math.round(s.getBoundingClientRect().left)]})()"),
                    C and C.evaluate("(()=>{const b=document.querySelector('#barre');return [getComputedStyle(b).visibility,getComputedStyle(b).position,b.offsetHeight]})()")]
        dit('BARRE au repos',eb())
        pg.evaluate("window.scrollTo(0,1800)"); pg.wait_for_timeout(1200); dit('BARRE après défilement',eb(),pg.evaluate('Math.round(scrollY)'))
        pg.screenshot(path='barre-'+nom+'.png',clip={'x':0,'y':0,'width':390,'height':160})
        pg.touchscreen.tap(330,26); pg.wait_for_timeout(1200)
        C=fcours(); dit('BARRE sommaire ouvert par la barre', C.evaluate("document.querySelector('#som').classList.contains('on')"), eb()[0], pg.evaluate("document.documentElement.className"))
        C.evaluate("()=>{const a=[...document.querySelectorAll('#som .sl:not([hidden]) > .se.lv-l')][1];a.click();}"); pg.wait_for_timeout(2500)
        dit('BARRE leçon 2',eb())
        pg.evaluate("window.scrollTo(0,1500)"); pg.wait_for_timeout(1000)
        pg.touchscreen.tap(26,26); pg.wait_for_timeout(1500); dit('BARRE rangée',eb(),pg.evaluate('Math.round(scrollY)'),pg.evaluate("localStorage.getItem('lv_barre_cours')"))
        pg.screenshot(path='barre-rangee-'+nom+'.png',clip={'x':0,'y':0,'width':390,'height':160})
        pg.touchscreen.tap(195,12); pg.wait_for_timeout(1500); dit('BARRE ressortie',eb(),pg.evaluate('Math.round(scrollY)'))
    except Exception as e: dit('BARRE échec',traceback.format_exc()[-700:])
    dit('--- avant le retour')
    pg.go_back(); pg.wait_for_timeout(3000); dit('retour',etat(pg))
    pg.goto('http://localhost:8784/etude.html#d/01-la-revelation.html'); pg.wait_for_timeout(8000); dit('diagramme',etat(pg))
    fr=pg.frames[-1]
    fr.evaluate("()=>{[...document.querySelectorAll('.sec .sch')].slice(0,3).forEach(x=>x.click());}"); pg.wait_for_timeout(1800); dit('sections ouvertes',etat(pg))
    pg.evaluate("window.scrollTo(0,1100)"); pg.wait_for_timeout(1500)
    dit('titres collants', fr.evaluate("()=>[...document.querySelectorAll('.sec.ouv>.sch')].map(e=>[Math.round(e.getBoundingClientRect().top),getComputedStyle(e).opacity])"))
    b.close()
try:
    with sync_playwright() as p:
        for nom in sys.argv[1:]:
            try: essai(p,nom)
            except Exception as e: dit('ECHEC',nom,traceback.format_exc()[-900:])
finally:
    S.terminate(); open('resultats.txt','w',encoding='utf8').write('\n'.join(OUT)+'\n')
