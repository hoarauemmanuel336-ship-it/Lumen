"""Copie en texte simple les pages du site du Vatican nommées dans
textes-eglise/demande.json. « pages » : adresses à prendre telles quelles.
« sommaires » : pages dont on suit les liens ; « garder » dit lesquels sont
des textes à prendre, « suivre » lesquels sont d'autres sommaires.
Une page déjà copiée ne se redemande pas. Seul www.vatican.va est lu."""
import json, re, os, time, threading, urllib.request, urllib.parse, collections
from concurrent.futures import ThreadPoolExecutor
from bs4 import BeautifulSoup

D = 'textes-eglise'
T = f'{D}/textes'
os.makedirs(T, exist_ok=True)
dem = json.load(open(f'{D}/demande.json'))
idx_f = f'{D}/index.json'
idx = json.load(open(idx_f)) if os.path.exists(idx_f) else {}
journal = []
verrou = threading.Lock()

def dire(s):
    with verrou:
        journal.append(s)
    print(s, flush=True)

def adresse(u, base=None):
    if base: u = urllib.parse.urljoin(base, u)
    u = urllib.parse.urldefrag(u)[0].replace('http://', 'https://')
    p = urllib.parse.urlsplit(u)
    if p.netloc in ('vatican.va', 'w2.vatican.va'): u = u.replace(p.netloc, 'www.vatican.va', 1)
    return u

def permis(u):
    return urllib.parse.urlsplit(u).netloc == 'www.vatican.va'

def lire(u):
    if not permis(u): raise ValueError('hors du site du Vatican')
    err = None
    for i in range(4):
        try:
            r = urllib.request.Request(urllib.parse.quote(u, safe=':/?&=%#~'), headers={'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36', 'Accept-Language': 'fr,en;q=0.7'})
            with urllib.request.urlopen(r, timeout=40) as f:
                b = f.read(); time.sleep(0.2)
            return b
        except urllib.error.HTTPError as e:
            err = e
            if e.code in (404, 410): break
        except Exception as e:
            err = e
        time.sleep(2 * (i + 1))
    raise err

def soupe(b):
    return BeautifulSoup(b, 'lxml')

BLOCS = ['p', 'div', 'br', 'li', 'tr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'td', 'dd', 'dt', 'hr']
def texte(s):
    for x in s(['script', 'style', 'noscript', 'nav', 'form', 'header', 'footer']): x.decompose()
    corps = None
    for sel in ('div.documento', 'div.testo', 'div#corpo', '.vaticanrichtext', 'main'):
        c = s.select(sel)
        if c:
            c = max(c, key=lambda e: len(e.get_text()))
            if len(c.get_text()) > 1500: corps = c; break
    corps = corps or s.body or s
    for x in corps.find_all(BLOCS):
        x.insert_before('\x01'); x.insert_after('\x01')
    t = corps.get_text()
    t = re.sub(r'[ \t\r\n\xa0]+', ' ', t)
    return '\n'.join(l for l in (l.strip() for l in t.split('\x01')) if l)

def nom(u):
    p = urllib.parse.urlsplit(u).path
    m = re.match(r'/archive/(FRA\d+)/(.*)\.HTM$', p, re.I)
    if m: return f'{m.group(1)}{m.group(2)}'
    m = re.match(r'/content/([^/]+)/([a-z_]+)/([^/]+)/(?:\d+/)?documents/(.*)\.html?$', p)
    if m: return f'{m.group(1)}-{m.group(4)}'
    return re.sub(r'[^\w.-]+', '_', os.path.splitext(p.strip('/').split('/')[-1])[0])

pages = collections.OrderedDict()
def voir(s0):
    garder, suivre = re.compile(s0['garder'], re.I), s0.get('suivre') and re.compile(s0['suivre'], re.I)
    vus, file, pris = set(), [(adresse(u), 0) for u in s0['depart']], 0
    while file:
        u, n = file.pop(0)
        if u in vus or len(vus) > 80: continue
        vus.add(u)
        try: b = lire(u)
        except Exception as e:
            dire(f'SOMMAIRE ÉCHOUÉ {u} : {e}'); continue
        liens = [adresse(a['href'], u) for a in soupe(b).find_all('a', href=True)]
        g = 0
        for l in liens:
            if not permis(l): continue
            if garder.search(l):
                if l not in pages: pages[l] = s0.get('groupe', ''); g += 1
            elif suivre and n < s0.get('profondeur', 2) and suivre.search(l): file.append((l, n + 1))
        pris += g
        dire(f'sommaire {u} : {len(liens)} liens, {g} textes nouveaux')
        if not g and n == 0:
            for l in list(dict.fromkeys(l for l in liens if permis(l)))[:60]: dire(f'    lien {l}')

for u in dem.get('pages', []): pages[adresse(u)] = 'pages'
with ThreadPoolExecutor(6) as ex: list(ex.map(voir, dem.get('sommaires', [])))

faits = {v['url'] for v in idx.values() if os.path.exists(f'{T}/{v["fichier"]}')}
a_faire = [u for u in pages if u not in faits]
dire(f'{len(pages)} textes trouvés, {len(a_faire)} à prendre')

def prendre(u):
    try:
        s = soupe(lire(u))
        titre = re.sub(r'\s+', ' ', s.title.get_text() if s.title else '').strip()
        t = texte(s)
        f = nom(u) + '.txt'
        with verrou:
            open(f'{T}/{f}', 'w').write(f'{titre}\n{u}\n\n{t}\n')
            idx[f] = {'fichier': f, 'url': u, 'titre': titre, 'groupe': pages[u], 'signes': len(t)}
    except Exception as e:
        dire(f'ÉCHOUÉ {u} : {e}')
with ThreadPoolExecutor(6) as ex: list(ex.map(prendre, a_faire))
json.dump(dict(sorted(idx.items())), open(idx_f, 'w'), ensure_ascii=False, indent=1)
dire(f'{len(idx)} textes rangés')
open(f'{D}/journal.txt', 'w').write('\n'.join(journal) + '\n')
