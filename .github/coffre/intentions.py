"""Les intentions de prière du pape, pour l'accueil.

Chaque mois, le pape confie une intention de prière à toute l'Église ; son
Réseau mondial de prière publie la liste de l'année sur popesprayer.va, en
PDF, dans chaque langue, un an ou plus à l'avance. Ce script cherche la
liste française de l'année en cours et de la suivante quand le coffre ne
l'a pas encore, la lit, et la range dans intentions/AAAA.json :
  {"annee": 2027, "source": "<adresse du PDF>",
   "mois": {"01": ["pour …", "Prions pour …"], …}}
l'intitulé en minuscule initiale, sans point, puis la phrase entière.
Une liste se garde seulement si ses douze mois sont là. Tant qu'une année
n'est pas publiée, le script le dit et recommence la semaine suivante
(.github/workflows/intentions.yml) ; l'accueil n'affiche alors pas la
ligne de l'intention."""
import datetime, json, re, subprocess, sys, tempfile, unicodedata, urllib.request
from coffre import envoie, existe

PAGE = 'https://www.popesprayer.va/pray/'
MOIS = ['JANVIER', 'FEVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOUT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DECEMBRE']
SIGNATURE = re.compile(r'^(Léon|Leon|François|Francois|Vatican|Original|Pape)\b')
# coquilles relevées dans les documents officiels
CORRECTIONS = [('santé ides', 'santé des')]


def telecharge(u):
    q = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Lumen, lumenveritatis.net)'})
    return urllib.request.urlopen(q, timeout=60).read()


def sans_accent(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


def lit(octets):
    """les douze intentions d'un PDF français, ou None"""
    with tempfile.NamedTemporaryFile(suffix='.pdf') as f:
        f.write(octets)
        f.flush()
        texte = subprocess.run(['pdftotext', '-layout', f.name, '-'], capture_output=True, text=True).stdout
    mois, cur, buf = {}, None, []

    def clos():
        b = [x for x in buf if x]
        if cur is None or len(b) < 2:
            return
        titre = b[0].rstrip('. ').replace("'", '’')
        phrase = re.sub(r'\s+', ' ', ' '.join(b[1:])).replace("'", '’')
        for a, n in CORRECTIONS:
            phrase = phrase.replace(a, n)
        if 'rions' in phrase:
            mois['%02d' % cur] = [titre[0].lower() + titre[1:], phrase]

    for l in (x.strip() for x in texte.split('\n')):
        m = sans_accent(l).upper()
        if m in MOIS:
            clos()
            cur, buf = MOIS.index(m) + 1, []
        elif cur is not None:
            if SIGNATURE.match(l):
                break
            buf.append(l)
    clos()
    return mois if len(mois) == 12 else None


aujourdhui = datetime.date.today()
page = None
for an in (aujourdhui.year, aujourdhui.year + 1):
    cle = f'intentions/{an}.json'
    if existe(cle):
        print(f'{an} : déjà dans le coffre')
        continue
    if page is None:
        page = telecharge(PAGE).decode('utf-8', 'replace')
    # les PDF de l'année, la version française en tête (son nom commence
    # par FR ou FRA) ; si son nom change, les autres sont lus à leur tour et
    # seule une liste aux douze mois français se garde
    liens = []
    for u in re.findall(r'href=["\']([^"\']+\.pdf)', page, re.I):
        if str(an) in u.rsplit('/', 1)[-1] and u not in liens:
            liens.append(u)
    liens.sort(key=lambda u: not re.search(r'(^|[-_ ])FRA?[-_ .]', u.rsplit('/', 1)[-1], re.I))
    trouve = False
    for u in liens:
        try:
            mois = lit(telecharge(u))
        except Exception as e:
            print(f'{an} : {u} illisible ({e})')
            continue
        if mois:
            with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as t:
                json.dump({'annee': an, 'source': u, 'mois': mois}, t, ensure_ascii=False)
            envoie(t.name, cle, 'application/json; charset=utf-8')
            print(f'{an} : rangée depuis {u}')
            trouve = True
            break
        print(f'{an} : {u} ne donne pas douze intentions')
    if not trouve:
        print(f'{an} : liste française pas encore publiée ou pas lisible, nouvel essai la semaine prochaine')
sys.exit(0)
