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
    # la barre du haut dessinée dans la page
    try:
        def fcours():
            e=pg.query_selector('iframe.res-plein.lv-dp-actif'); return e.content_frame() if e else None
        EB="""()=>{const b=[...document.querySelectorAll('.lv-barre-p')].find(x=>x.classList.contains('on'))||document.querySelector('.lv-barre-p');if(!b)return null;const R=b.shadowRoot,q=s=>R.querySelector(s),B=q('#barre'),r=b.getBoundingClientRect(),cs=getComputedStyle(b),p=q('.bh-page'),sm=q('.bh-som'),pg=q('.lv-pg');
        return [b.className,b.hasAttribute('data-lv-rangee'),Math.round(r.top),Math.round(r.height),cs.visibility,cs.opacity,cs.position,Math.round(B.getBoundingClientRect().height),getComputedStyle(B).backgroundColor,p.textContent,getComputedStyle(p).color,getComputedStyle(p).fontFamily.slice(0,20),getComputedStyle(p).fontSize,getComputedStyle(sm).fontFamily.slice(0,15),getComputedStyle(sm).fontSize,Math.round(sm.getBoundingClientRect().left),Math.round(sm.getBoundingClientRect().height),pg?Math.round(pg.getBoundingClientRect().left+pg.getBoundingClientRect().width/2):null,document.fonts.check('500 12px "LV Barre Garamond"'),document.fonts.check('700 11px "LV Barre Mono"'),Math.round(scrollY),document.querySelectorAll('.lv-barre-p').length]}"""
        REC="""()=>{window.__s=[];const b=[...document.querySelectorAll('.lv-barre-p')].find(x=>x.classList.contains('on')),R=b.shadowRoot,p=R.querySelector('.lv-pg'),sv=p.querySelector('svg'),tx=R.querySelector('.bh-page'),t0=performance.now();
        function ang(){const m=getComputedStyle(sv).transform;if(m==='none')return 0;const v=m.match(/-?[\\d.e-]+/g).map(Number);return Math.round(Math.atan2(v[1],v[0])*180/Math.PI);}
        function f(){const r=p.getBoundingClientRect();window.__s.push([Math.round(performance.now()-t0),Math.round((r.top+r.height/2)*10)/10,ang(),getComputedStyle(tx).opacity.slice(0,4),Math.round(b.getBoundingClientRect().height)]);if(performance.now()-t0<700)requestAnimationFrame(f);}requestAnimationFrame(f);}"""
        def trace():
            s=pg.evaluate('window.__s'); ys=[x[1] for x in s]; an=[x[2] for x in s]
            return {'y':[ys[0],ys[-1],min(ys),max(ys)],'angle':[an[0],an[-1],min(an),max(an)],'fondu':[x[3] for x in s][::4][:9],'haut':[x[4] for x in s][::5][:8],'images':len(s)}
        dit('BARRE au repos',pg.evaluate(EB))
        C=fcours(); dit('BARRE du cours (invisible)',C.evaluate("(()=>{const b=document.querySelector('#barre'),p=b.querySelector('.bh-page'),s=b.querySelector('.bh-som');return [getComputedStyle(b).visibility,b.offsetHeight,getComputedStyle(p).fontSize,getComputedStyle(p).color,getComputedStyle(s).fontSize,Math.round(s.getBoundingClientRect().left),Math.round(s.getBoundingClientRect().height)]})()"))
        pg.evaluate("window.scrollTo(0,1800)"); pg.wait_for_timeout(1200); dit('BARRE après défilement',pg.evaluate(EB))
        pg.screenshot(path='barre-'+nom+'.png',clip={'x':0,'y':0,'width':390,'height':160})
        pg.touchscreen.tap(330,26); pg.wait_for_timeout(1200)
        dit('BARRE sommaire ouvert par la barre', C.evaluate("document.querySelector('#som').classList.contains('on')"), pg.evaluate(EB)[:6], pg.evaluate("document.documentElement.className"))
        C.evaluate("()=>{const a=[...document.querySelectorAll('#som .sl:not([hidden]) > .se.lv-l')][1];a.click();}"); pg.wait_for_timeout(2500)
        dit('BARRE leçon 2',pg.evaluate(EB))
        pg.evaluate("window.scrollTo(0,1500)"); pg.wait_for_timeout(1000)
        pg.evaluate(REC); pg.touchscreen.tap(26,26); pg.wait_for_timeout(1500); dit('BARRE ranger',trace()); dit('BARRE rangée',pg.evaluate(EB),pg.evaluate("localStorage.getItem('lv_barre_cours')"),fcours().evaluate("[document.documentElement.hasAttribute('data-lv-rangee'),document.querySelector('#barre').offsetHeight]"))
        pg.screenshot(path='barre-rangee-'+nom+'.png',clip={'x':0,'y':0,'width':390,'height':160})
        pg.evaluate(REC); pg.touchscreen.tap(195,12); pg.wait_for_timeout(1500); dit('BARRE sortir',trace()); dit('BARRE ressortie',pg.evaluate(EB))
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
