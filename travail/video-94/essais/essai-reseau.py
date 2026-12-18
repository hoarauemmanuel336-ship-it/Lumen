"""Essai du lecteur sur une connexion limitée (8 Mbit/s), en téléphone et en ordinateur.
Usage : essai-reseau.py adresse dossier_captures"""
import asyncio, sys, time, os
from playwright.async_api import async_playwright
URL, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
async def essai(pw, nom, opts):
    b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=user-gesture-required'])
    ctx = await b.new_context(**opts); p = await ctx.new_page()
    err = []; p.on('pageerror', lambda e: err.append(str(e))); p.on('response', lambda r: err.append(f'{r.status} {r.url}') if r.status >= 400 else None); p.on('console', lambda m: err.append(m.text) if m.type == 'error' else None)
    cdp = await ctx.new_cdp_session(p)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 40, 'downloadThroughput': 8e6 / 8, 'uploadThroughput': 2e6 / 8})
    t0 = time.time(); await p.goto(URL, wait_until='commit')
    await p.wait_for_function("document.querySelector('#temps') && /0:00 \\/ 25:24/.test(document.querySelector('#temps').textContent) && document.querySelector('#grand-lire button')", timeout=60000)
    t_pret = time.time() - t0
    await p.wait_for_timeout(400); await p.screenshot(path=f'{OUT}/{nom}-1-ouverture.png')
    t1 = time.time()
    if opts.get('has_touch'): await p.tap('#grand-lire button')
    else: await p.click('#grand-lire button')
    await p.wait_for_function("(()=>{const v=document.querySelector('#voix');return v && !v.paused && v.currentTime>0.3})()", timeout=60000)
    t_voix = time.time() - t1
    await p.wait_for_timeout(2500); await p.screenshot(path=f'{OUT}/{nom}-2-lecture.png')
    res = {'prêt (s)': round(t_pret, 2), 'voix partie après le toucher (s)': round(t_voix, 2)}
    cur = lambda: p.evaluate("FILM.versFilm(document.querySelector('#voix').currentTime)")
    # chaque bouton agit (la barre revient au moindre mouvement)
    async def montre_barre():
        if opts.get('has_touch'): await p.tap('#toile') if False else None
        await p.mouse.move(100, 100); await p.mouse.move(120, 130); await p.wait_for_timeout(200)
    async def bouton(sel):
        await montre_barre(); 
        if opts.get('has_touch'): await p.tap(sel)
        else: await p.click(sel)
        await p.wait_for_timeout(700)
    a = await cur(); await bouton('#b-suiv'); b1 = await cur(); res['partie suivante'] = f'{a:.1f} → {b1:.1f}'
    await bouton('#b-prec'); b2 = await cur(); res['partie précédente'] = f'{b1:.1f} → {b2:.1f}'
    st0 = await p.evaluate("getComputedStyle(document.querySelector('#soustitres')).display + '/' + getComputedStyle(document.querySelector('#soustitres')).visibility")
    await bouton('#b-st'); st1 = await p.evaluate("getComputedStyle(document.querySelector('#soustitres')).display + '/' + getComputedStyle(document.querySelector('#soustitres')).visibility")
    await bouton('#b-st'); res['sous-titres'] = f'{st0} → {st1} → rétablis'
    await bouton('#b-lire'); pz = await p.evaluate("document.querySelector('#voix').paused"); await bouton('#b-lire'); pz2 = await p.evaluate("document.querySelector('#voix').paused")
    res['pause puis lecture'] = f'{pz} puis {not pz2}'
    await montre_barre(); box = await p.locator('#ligne').bounding_box()
    if opts.get('has_touch'): await p.tap('#ligne', position={'x': box['width'] * 0.75, 'y': box['height'] / 2})
    else: await p.mouse.click(box['x'] + box['width'] * 0.75, box['y'] + box['height'] / 2)
    await p.wait_for_timeout(2500); res['ligne à 75 %'] = f'{await cur():.1f} s (attendu ≈ {0.75 * 1524:.0f})'
    await p.screenshot(path=f'{OUT}/{nom}-3-deplacement.png')
    await bouton('#b-plein'); await p.wait_for_timeout(800)
    res['plein écran'] = await p.evaluate("!!document.fullscreenElement || document.documentElement.classList.contains('plein')")
    await p.screenshot(path=f'{OUT}/{nom}-4-plein-ecran.png')
    res['erreurs de la page'] = err or 'aucune'
    print(nom, res); await b.close()
async def main():
    async with async_playwright() as pw:
        await essai(pw, 'telephone', {**pw.devices['iPhone 13']})
        await essai(pw, 'ordinateur', {'viewport': {'width': 1440, 'height': 900}})
asyncio.run(main())
