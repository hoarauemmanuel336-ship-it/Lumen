"""Mesure d'une page de vidéo selon CLAUDE.md, « Rapidité et fluidité » :
téléphone simulé (4G à 9 Mbit/s, 150 ms, processeur ralenti 4 fois) et ordinateur,
la page seule ou dans Étude. Premier affichage, contenu principal, sauts de mise en
page, temps bloqué, poids et requêtes, console ; puis la voix, chaque bouton, et le
rond d'attente comparé à la voix elle-même.
Usage : mesure-video.py adresse dossier_captures nom [etude]"""
import asyncio, sys, time, os, json
from playwright.async_api import async_playwright
URL, OUT, NOM = sys.argv[1], sys.argv[2], sys.argv[3]; ETUDE = len(sys.argv) > 4
os.makedirs(OUT, exist_ok=True)
INIT = """window.__m={fcp:null,lcp:null,cls:0,lt:[]};
try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.name==='first-contentful-paint')__m.fcp=e.startTime}).observe({type:'paint',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:'layout-shift',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lt.push(e.duration)}).observe({type:'longtask',buffered:true});}catch(e){}"""
EXTERNE = ('gstatic.com', 'googleapis.com', 'firebase', 'google.com')

async def essai(pw, nom, opts, cpu):
    b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=user-gesture-required'])
    ctx = await b.new_context(**opts); await ctx.add_init_script(INIT); p = await ctx.new_page()
    cons, ext = [], []
    def note(texte, url=''):
        (ext if any(h in (url or texte) for h in EXTERNE) else cons).append(texte[:200])
    p.on('pageerror', lambda e: note('ERREUR ' + str(e)))
    p.on('console', lambda m: note(f"{m.type}: {m.text} [{m.location.get('url', '')}]", m.location.get('url', '')) if m.type in ('error', 'warning') and not m.location.get('url', '').endswith('favicon.ico') else None)
    p.on('response', lambda r: note(f'{r.status} {r.url}', r.url) if r.status >= 400 and not r.url.endswith('favicon.ico') else None)
    p.on('requestfailed', lambda r: note(f'échec {r.url} ({r.failure})', r.url) if not (r.url.endswith('.mp3') and 'ABORTED' in (r.failure or '')) else None)
    cdp = await ctx.new_cdp_session(p); await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 9e6 / 8, 'uploadThroughput': 9e6 / 8})
    if cpu > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': cpu})
    poids = {'n': 0, 'octets': 0}; urls = {}
    cdp.on('Network.responseReceived', lambda e: urls.__setitem__(e['requestId'], e['response']['url']))
    def fini(e):
        poids['n'] += 1; poids['octets'] += e['encodedDataLength']
    cdp.on('Network.loadingFinished', fini)
    t0 = time.time(); await p.goto(URL, wait_until='commit')
    async def cadre():
        if not ETUDE: return p.main_frame
        for _ in range(300):
            for f in p.frames:
                if '/parcours/videos/94-la-priere' in f.url: return f
            await p.wait_for_timeout(100)
        raise RuntimeError('cadre de la vidéo absent')
    f = await cadre()
    await f.wait_for_function("document.querySelector('#temps') && /0:00 \\/ 25:24/.test(document.querySelector('#temps').textContent) && document.querySelector('#grand-lire button')", timeout=90000)
    t_pret = time.time() - t0
    await p.wait_for_timeout(5500)   # laisse le temps aux avertissements de préchargement inutilisé
    m = await p.evaluate('__m'); mf = await f.evaluate('window.__m') if ETUDE else None
    avant = dict(poids)
    await p.screenshot(path=f'{OUT}/{nom}-1-ouverture.png')
    res = {'page prête (s)': round(t_pret, 2),
           'premier affichage (s)': round((m['fcp'] or 0) / 1000, 2),
           'contenu principal (s)': round((m['lcp'] or 0) / 1000, 2),
           'sauts de mise en page': round(m['cls'], 3),
           'temps bloqué (ms)': round(sum(max(0, d - 50) for d in m['lt'])),
           'requêtes avant lecture': avant['n'], 'poids avant lecture (Ko)': round(avant['octets'] / 1024)}
    if mf: res['vidéo dans le cadre'] = {'premier affichage (s)': round((mf['fcp'] or 0) / 1000, 2), 'sauts': round(mf['cls'], 3)}
    tape = (lambda s, **k: f.tap(s, **k)) if opts.get('has_touch') else (lambda s, **k: f.click(s, **k))
    t1 = time.time(); await tape('#grand-lire button')
    await f.wait_for_function("(()=>{const v=document.querySelector('#voix');return v && !v.paused && v.currentTime>0.3})()", timeout=60000)
    res['voix partie après le toucher (s)'] = round(time.time() - t1, 2)
    # le rond suit la voix : on l'observe pendant la lecture, puis après un saut
    SUIVI = """async (ms)=>{const v=document.querySelector('#voix'),L=document.querySelector('#lecteur'),out=[];let ct=v.currentTime;
      for(let i=0;i<ms/100;i++){await new Promise(r=>setTimeout(r,100));const n=v.currentTime;
        out.push({rond:L.classList.contains('attend'),avance:n>ct+0.01,ct:n});ct=n;}return out}"""
    def bilan(s):
        faux = sum(1 for x in s if x['rond'] and x['avance']); vrai = sum(1 for x in s if x['rond'] and not x['avance'])
        arret = sum(1 for x in s if not x['avance'])
        return f'rond pendant que la voix avance : {faux}/{len(s)} ; rond voix arrêtée : {vrai} ; voix arrêtée : {arret}'
    res['rond pendant la lecture'] = bilan(await f.evaluate(SUIVI, 3000))
    await p.screenshot(path=f'{OUT}/{nom}-2-lecture.png')
    cur = lambda: f.evaluate("FILM.versFilm(document.querySelector('#voix').currentTime)")
    async def barre():
        await p.mouse.move(100, 100); await p.mouse.move(130, 140); await f.wait_for_timeout(250)
    async def bouton(sel):
        await barre(); await tape(sel); await f.wait_for_timeout(800)
    a = await cur(); await bouton('#b-suiv'); b1 = await cur(); res['partie suivante'] = f'{a:.1f} → {b1:.1f}'
    res['rond après le saut'] = bilan(await f.evaluate(SUIVI, 4000))
    await bouton('#b-prec'); b2 = await cur(); res['partie précédente'] = f'{b1:.1f} → {b2:.1f}'
    vis = "getComputedStyle(document.querySelector('#soustitres')).visibility+'/'+getComputedStyle(document.querySelector('#soustitres')).display"
    s0 = await f.evaluate(vis); await bouton('#b-st'); s1 = await f.evaluate(vis); await bouton('#b-st')
    res['sous-titres'] = f'{s0} → {s1} → rétablis {await f.evaluate(vis)}'
    await bouton('#b-lire'); pz = await f.evaluate("document.querySelector('#voix').paused")
    rp = await f.evaluate("document.querySelector('#lecteur').classList.contains('attend')")
    await bouton('#b-lire'); pz2 = await f.evaluate("document.querySelector('#voix').paused")
    res['pause puis lecture'] = f'en pause {pz} (rond {rp}), relancée {not pz2}'
    await barre(); box = await f.locator('#ligne').bounding_box()
    if opts.get('has_touch'): await f.tap('#ligne', position={'x': box['width'] * 0.75, 'y': box['height'] / 2})
    else: await p.mouse.click(box['x'] + box['width'] * 0.75, box['y'] + box['height'] / 2)
    res['rond après un déplacement dans la ligne'] = bilan(await f.evaluate(SUIVI, 5000))
    res['ligne à 75 %'] = f'{await cur():.1f} s (attendu ≈ {0.75 * 1524:.0f})'
    await p.screenshot(path=f'{OUT}/{nom}-3-deplacement.png')
    await bouton('#b-plein'); await p.wait_for_timeout(800)
    res['plein écran'] = await f.evaluate("!!document.fullscreenElement || document.documentElement.classList.contains('plein') || document.querySelector('#lecteur').classList.contains('plein')")
    await p.screenshot(path=f'{OUT}/{nom}-4-plein-ecran.png')
    res['console'] = cons or 'rien'
    if ext: res['services extérieurs bloqués par cet espace'] = len(ext)
    print(json.dumps({nom: res}, ensure_ascii=False, indent=1)); await b.close()

async def main():
    async with async_playwright() as pw:
        await essai(pw, NOM + '-telephone', {**pw.devices['iPhone 13']}, 4)
        await essai(pw, NOM + '-ordinateur', {'viewport': {'width': 1440, 'height': 900}}, 1)
asyncio.run(main())
