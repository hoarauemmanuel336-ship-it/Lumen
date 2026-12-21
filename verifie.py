import urllib.request, json, gzip, time, re
from playwright.sync_api import sync_playwright
S='https://lumenveritatis.net'
for u in ['/donnees-etude.json','/audios/07-l-etre-et-ses-principes.json','/nouveautes.html','/etude.html']:
    q=urllib.request.Request(S+u,headers={'accept-encoding':'gzip','user-agent':'Mozilla/5.0 verif-lumen'})
    t=time.time(); r=urllib.request.urlopen(q,timeout=30); b=r.read(); d=round((time.time()-t)*1000)
    if r.headers.get('content-encoding')=='gzip': b=gzip.decompress(b)
    info={'url':u,'statut':r.status,'ms':d,'type':r.headers.get('content-type'),'gzip':r.headers.get('content-encoding'),'cache':r.headers.get('cache-control'),'etag':r.headers.get('etag'),'xfo':r.headers.get('x-frame-options'),'octets':len(b)}
    if u=='/donnees-etude.json':
        x=json.loads(b); info['t']=x['t']
        info['audio07']=[p.get('audio',{}).get('fichier') for bl in x['diagrammes']['blocs'] for th in bl['themes'] for p in th['paires'] if th['n']=='07']
    if u=='/etude.html':
        m=re.search(rb'DONNEES_T=(\d+)',b); info['DONNEES_T']=m and int(m.group(1))
    if u=='/nouveautes.html': info['21 dec']='21 décembre 2026' in b.decode()
    print(json.dumps(info,ensure_ascii=False))
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(); err=[]
    pg.on('pageerror',lambda e: err.append(str(e)[:150]))
    pg.goto(S+'/etude.html#vt/07',wait_until='load'); pg.wait_for_timeout(5000)
    print('page des vues 07 :',pg.evaluate("()=>{const d=document.querySelector('.et-vtp');return d?[...d.querySelectorAll('.et-vp-b')].map(x=>x.textContent.trim()+(x.classList.contains('off')?' (à venir)':'')).join(' | '):'absente'}"))
    print('copie gardée :',pg.evaluate("()=>{try{return JSON.parse(localStorage.getItem('lv_etude_donnees')).t}catch(e){return null}}"))
    print('erreurs :',err)
    br.close()
