"""Mesure ciblée : d'où viennent les sauts de mise en page (accueil, offices) et
ce que pèse Étude, sur téléphone simulé, site en ligne."""
import asyncio, json
from playwright.async_api import async_playwright
S = 'https://lumenveritatis.net'
OBS = """window.__ls=[];new PerformanceObserver(l=>{for(const e of l.getEntries()){if(e.hadRecentInput)continue;
 const src=(e.sources||[]).map(s=>{const n=s.node;let d='?';if(n&&n.nodeType===1){d=n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+(n.className&&typeof n.className=='string'?'.'+n.className.trim().split(/\\s+/).slice(0,3).join('.'):'')}else if(n){d='texte:'+(n.textContent||'').slice(0,40)}
 return {d, avant:[Math.round(s.previousRect.y),Math.round(s.previousRect.height)], apres:[Math.round(s.currentRect.y),Math.round(s.currentRect.height)]}});
 __ls.push({t:Math.round(e.startTime),v:+e.value.toFixed(3),src})}}).observe({type:'layout-shift',buffered:true});"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for page in ['/', '/heures.html', '/heures.html#vepres']:
            for dev in ['Pixel 7', None]:
                ctx = await b.new_context(**(p.devices[dev] if dev else {'viewport': {'width': 1366, 'height': 850}})); await ctx.add_init_script(OBS)
                pg = await ctx.new_page(); cdp = await ctx.new_cdp_session(pg); await cdp.send('Network.enable')
                if dev:
                    await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
                    await cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 9e6/8, 'uploadThroughput': 1.5e6/8})
                await pg.goto(S + page, wait_until='load'); await asyncio.sleep(6)
                ls = await pg.evaluate('__ls')
                print('SAUTS ' + json.dumps({'page': page, 'tel': bool(dev), 'total': round(sum(x['v'] for x in ls), 3), 'sauts': [x for x in ls if x['v'] >= 0.01]}, ensure_ascii=False), flush=True)
                await ctx.close()
        ctx = await b.new_context(**p.devices['Pixel 7']); pg = await ctx.new_page()
        await pg.goto(S + '/etude', wait_until='load'); await asyncio.sleep(5)
        info = await pg.evaluate("""()=>{const r={page:document.querySelectorAll('*').length, cadres:[]};for(const f of document.querySelectorAll('iframe')){try{const d=f.contentDocument;r.cadres.push({src:(f.src||'').slice(-60),elements:d.querySelectorAll('*').length,polices:[...d.fonts].length,styles:d.styleSheets.length})}catch(e){r.cadres.push({src:f.src,erreur:String(e)})}};return r}""")
        print('ETUDE ' + json.dumps(info, ensure_ascii=False))
        await b.close()
asyncio.run(main())
