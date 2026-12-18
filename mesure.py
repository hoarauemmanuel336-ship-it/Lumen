"""Mesure du site en ligne (lumenveritatis.net) depuis un robot GitHub :
téléphone (4G simulée, processeur ralenti) et ordinateur, à froid et à chaud,
avec le détail des requêtes les plus longues et le temps de réponse du serveur."""
import asyncio, json, time, urllib.request
from playwright.async_api import async_playwright
S = 'https://lumenveritatis.net'
OBS = """window.__p={lcp:0,cls:0,lt:0,ltn:0,ltmax:0};
new PerformanceObserver(l=>{for(const e of l.getEntries())__p.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__p.cls+=e.value}).observe({type:'layout-shift',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries()){__p.ltn++;__p.lt+=Math.max(0,e.duration-50);__p.ltmax=Math.max(__p.ltmax,e.duration)}}).observe({type:'longtask',buffered:true});"""
PAGES = ['/', '/bible', '/memoriser', '/etude', '/heures.html', '/nouveautes', '/parcours/videos/34-le-dieu-unique.html']
# ce que chaque page attend pour être « vraiment prête » (texte qui paraît une fois les données arrivées)
PRET = {'/': "document.querySelector('.med-titre, [class*=med] h3') || [...document.querySelectorAll('h3')].length", '/heures.html': "document.body.innerText.length>3000"}
async def mesure(p, b, page, mob, ctx=None, chaud=False):
    own = ctx is None
    if own:
        ctx = await b.new_context(**(p.devices['Pixel 7'] if mob else {'viewport':{'width':1366,'height':850}}))
        await ctx.add_init_script(OBS)
    pg = await ctx.new_page(); errs = []; reqs = {}
    pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
    pg.on('console', lambda m: m.type == 'error' and errs.append('console: ' + m.text[:150]))
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Network.enable')
    def debut(ev): reqs[ev['requestId']] = {'url': ev['request']['url'], 't0': ev['timestamp']}
    def rep(ev):
        r = reqs.get(ev['requestId'])
        if r: r['statut'] = ev['response']['status']; r['ttfb'] = round(ev['response'].get('timing', {}).get('receiveHeadersEnd', 0)); r['cache'] = ev['response'].get('fromDiskCache') or ev['response'].get('fromServiceWorker')
    def fin(ev):
        r = reqs.get(ev['requestId'])
        if r: r['o'] = ev.get('encodedDataLength', 0); r['ms'] = round((ev['timestamp'] - r['t0']) * 1000)
    cdp.on('Network.requestWillBeSent', debut); cdp.on('Network.responseReceived', rep); cdp.on('Network.loadingFinished', fin)
    if mob:
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 9e6/8, 'uploadThroughput': 1.5e6/8})
    t0 = time.time()
    await pg.goto(S + page, wait_until='load', timeout=90000)
    pret = None
    for _ in range(150):
        try:
            if page == '/':
                ok = await pg.evaluate("!document.querySelector('[class*=med] [role=status], .lv-roue') && !!document.querySelector('button[aria-label=\"Écouter\"], [class*=med] h3')")
            elif page == '/heures.html':
                ok = await pg.evaluate("document.body.innerText.length>3000")
            else: ok = True
        except Exception: ok = False
        if ok: pret = round((time.time() - t0) * 1000); break
        await asyncio.sleep(0.1)
    await asyncio.sleep(3)
    r = await pg.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];const fcp=(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0;
      const swap=[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules]}catch(e){return []}}).filter(r=>r instanceof CSSFontFaceRule&&/swap/.test(r.style.getPropertyValue('font-display'))).length;
      return {swap,ttfb:Math.round(n.responseStart),fcp:Math.round(fcp),lcp:Math.round(__p.lcp),dcl:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd),cls:+__p.cls.toFixed(3),bloque:Math.round(__p.lt),ltmax:Math.round(__p.ltmax)}}""")
    lst = [v for v in reqs.values() if 'ms' in v]
    r.update({'page': page, 'tel': mob, 'chaud': chaud, 'contenu_pret_ms': pret, 'requetes': len(lst), 'Ko': round(sum(v.get('o', 0) for v in lst) / 1024),
              'lentes': sorted([[v['ms'], v.get('statut'), round(v.get('o', 0) / 1024), v['url'].replace(S, '')[:90]] for v in lst], reverse=True)[:8],
              'echecs': [[v.get('statut'), v['url'][:90]] for v in reqs.values() if (v.get('statut') or 0) >= 400][:5], 'erreurs': errs[:4]})
    print('MESURE ' + json.dumps(r, ensure_ascii=False), flush=True)
    await pg.close()
    if own: await ctx.close()
async def main():
    # temps de réponse du serveur, sans navigateur
    for u in ['/', '/bible', '/etude', '/memoriser', '/api/liturgie', '/api/meditation', '/api/heures', '/lumen-app.js', '/parcours/videos/34-le-dieu-unique.html']:
        try:
            q = urllib.request.Request(S + u, headers={'accept-encoding': 'gzip, br', 'user-agent': 'Mozilla/5.0 mesure-lumen'})
            for essai in (1, 2):
                t = time.time(); rr = urllib.request.urlopen(q, timeout=40); n = len(rr.read()); d = round((time.time() - t) * 1000)
                print('SERVEUR ' + json.dumps({'url': u, 'essai': essai, 'ms': d, 'statut': rr.status, 'Ko': n // 1024, 'encodage': rr.headers.get('content-encoding'), 'cache': rr.headers.get('cache-control'), 'age': rr.headers.get('age'), 'netlify': rr.headers.get('cache-status')}, ensure_ascii=False), flush=True)
        except Exception as e: print('SERVEUR ' + json.dumps({'url': u, 'erreur': str(e)[:120]}), flush=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for mob in (True, False):
            for pg in PAGES: await mesure(p, b, pg, mob)
        ctx = await b.new_context(**p.devices['Pixel 7']); await ctx.add_init_script(OBS)
        for pg in ['/', '/', '/bible', '/etude', '/memoriser']: await mesure(p, b, pg, True, ctx, True)
        await b.close()
asyncio.run(main())
