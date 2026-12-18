"""Fait fonctionner le lecteur du film et vérifie, par mesures et captures, que
l'image suit l'audio, que chaque commande fait ce qu'elle doit et que les
sous-titres disent la phrase de la voix. Usage : verifie-lecteur.py page.html sortie/"""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
page_html, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
R = []
def ok(nom, cond, detail=''): R.append((nom, bool(cond), detail)); print(('OK  ' if cond else 'NON ') + nom, detail)
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        p = await b.new_page(viewport={'width': 1280, 'height': 720})
        err = []; p.on('pageerror', lambda e: err.append(str(e)))
        await p.goto('file://' + page_html); await p.wait_for_timeout(1500)
        await p.evaluate('FILM.polices')
        async def clic(sel, pg=None):
            pg = pg or p
            # la barre s'efface pendant la lecture : on bouge la souris pour la faire revenir, comme un spectateur
            await pg.mouse.move(640, 600); await pg.mouse.move(642, 640); await pg.wait_for_timeout(250)
            await pg.click(sel)
        cur = lambda: p.evaluate('FILM.versFilm ? FILM.versFilm(document.querySelector("#voix").currentTime) : document.querySelector("#voix").currentTime')
        # 1. lecture : le temps avance
        await clic('#b-lire'); await p.wait_for_timeout(2500); t1 = await cur(); await p.wait_for_timeout(2000); t2 = await cur()
        ok('la lecture avance', t2 - t1 > 1.5, f'{t1:.2f} → {t2:.2f}')
        # 2. l'image suit l'audio : image jouée = image calculée pour l'instant de l'audio
        for T in (300, 640, 1000):
            await p.evaluate(f'FILM.montre({T}); document.querySelector("#b-lire")'); await p.wait_for_timeout(1800)
            await clic('#b-lire'); await p.wait_for_timeout(400)
            ta = await cur(); a = await p.evaluate('document.querySelector("#toile").toDataURL("image/png")')
            await p.evaluate(f'FILM.montre({ta})'); await p.wait_for_timeout(200)
            bb = await p.evaluate('document.querySelector("#toile").toDataURL("image/png")')
            # le retour à un instant de l'audio mp3 tombe à quelques millièmes près : on compare les pixels
            import base64, io
            from PIL import Image, ImageChops, ImageStat
            ia, ib = [Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('L') for x in (a, bb)]
            ecart = ImageStat.Stat(ImageChops.difference(ia, ib)).mean[0]
            ok(f'image = instant de l\'audio ({T} s)', ecart < 1.5, f'audio à {ta:.2f} s, écart moyen {ecart:.2f}')
            await clic('#b-lire'); await p.wait_for_timeout(300)
        await clic('#b-lire'); await p.wait_for_timeout(300)
        # 3. commandes de partie
        parts = await p.evaluate('FILM.PARTIES.map(x=>x.t)')
        await p.evaluate('FILM.montre(300)'); await clic('#b-suiv'); await p.wait_for_timeout(300)
        ok('partie suivante', abs(await cur() - parts[3]) < 0.3, f'{await cur():.2f} (attendu {parts[3]})')
        await clic('#b-prec'); await p.wait_for_timeout(300)
        ok('partie précédente (au début de la partie)', abs(await cur() - parts[3]) < 0.3 or abs(await cur() - parts[2]) < 0.3, f'{await cur():.2f}')
        # 4. sous-titres
        await clic('#b-st'); s1 = await p.evaluate('document.querySelector("#lecteur").classList.contains("sans-st")')
        await clic('#b-st'); s2 = await p.evaluate('document.querySelector("#lecteur").classList.contains("sans-st")')
        ok('masquer puis afficher les sous-titres', s1 and not s2)
        M = await p.evaluate('FILM.MOTS')
        import re
        for T in (10, 250, 705, 1100):
            await p.evaluate(f'FILM.montre({T})'); await p.wait_for_timeout(150)
            st = await p.evaluate('document.querySelector("#soustitres").textContent')
            dit = [w['m'] for w in M if w['t'] <= T and re.search(r'\w', w['m'])]
            mot = re.sub(r'[^\w’\'-]', '', dit[-1]) if dit else ''
            ok(f'sous-titre à {T} s contient le mot dit', mot and mot in st.replace('\u00a0', ' '), f'« {mot} » dans « {st[:70]}… »')
        # 5. ligne de progression
        box = await p.locator('#ligne').bounding_box()
        await p.mouse.click(box['x'] + box['width'] * 0.5, box['y'] + box['height'] / 2); await p.wait_for_timeout(300)
        duree = await p.evaluate('FILM.FIN'); ok('clic au milieu de la ligne', abs(await cur() - duree * 0.5) < duree * 0.02, f'{await cur():.1f} / {duree}')
        # 6. fin : le temps continue après la voix, titre de fin et crédits
        await p.evaluate('FILM.montre(FILM.DUREE - 3)'); await clic('#b-lire'); await p.wait_for_timeout(9000)
        txt = await p.evaluate('document.querySelector("#temps").textContent')
        await p.screenshot(path=f'{out}/fin.png'); dv = await p.evaluate('FILM.DUREE'); mm, ss = txt.split('/')[0].strip().split(':'); fin = int(mm) * 60 + int(ss); ok('la fin se joue après la voix', fin > dv + 3, f'{txt} (voix finie à {dv:.1f} s, le film continue : {fin} s)')
        await clic('#b-lire')
        # 7. fluidité : images par seconde pendant la lecture d'un passage chargé
        for T in (90, 520, 1070):
            await p.evaluate(f'FILM.montre({T}); document.querySelector("#b-lire")'); await clic('#b-lire'); await p.wait_for_timeout(500)
            n = await p.evaluate('new Promise(r=>{let n=0;const t0=performance.now();(function f(){n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else r(n/3);})();})')
            await clic('#b-lire'); ok(f'fluidité à {T} s', n >= 24, f'{n:.0f} images/s (navigateur sans écran, sans carte graphique)')
        # 8. téléphone tenu droit
        q = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
        await q.goto('file://' + page_html); await q.wait_for_timeout(1500); await q.evaluate('FILM.polices')
        for T in (130, 350, 712, 1105):
            await q.evaluate(f'FILM.montre({T})'); await q.wait_for_timeout(200); await q.screenshot(path=f'{out}/portrait-{T}.png')
        ok('erreurs de script', not err, '; '.join(err[:3]))
        await b.close()
    json.dump(R, open(f'{out}/resultats.json', 'w'), ensure_ascii=False, indent=1)
asyncio.run(main())
