"""L'année liturgique pour les explications « Dimanches » et « Semaine » de
l'accueil : les dimanches et solennités avec leur Évangile, et le parcours
de la première lecture en semaine au Temps ordinaire.

Pour l'année liturgique en cours et la suivante (chacune nommée par
l'année civile où elle s'achève : celle qui va de l'Avent 2026 à l'Avent
2027 est 2027), le script prend dans le calendrier du dépôt
(contenu/liturgie/) chaque dimanche et chaque solennité, et chaque jour de
semaine du Temps ordinaire, et demande à l'AELF la messe du jour (la
« messe du jour » quand une fête en a plusieurs, la messe de la Passion aux
Rameaux) : l'Évangile des premiers, la première lecture des seconds.
L'AELF ne publie que quelques mois à l'avance : le script garde ce qui
manque pour la semaine suivante (.github/workflows/dimanches.yml) et range
l'année dans le coffre, dimanches/AAAA.json :
  {"annee": 2027, "cycle": "B", "debut": "2026-11-29", "fin": "2027-11-27",
   "jours": [{"d": "2026-11-29", "n": "Premier dimanche de l’Avent", "ev": "Mc 13, 33-37"}, …],
   "semaine": [{"d": "2027-01-11", "l1": "He 1, 1-6"}, …],
   "parcours": [{"livre": "He", "du": "2027-01-11", "au": "2027-02-06", "ref": "He 1, 1-6"}, …],
   "complet": false}
"ev" ou "l1" manque tant que l'AELF n'a pas publié le jour ; "parcours"
regroupe les jours qui lisent le même livre, et "complet" dit si tous les
jours de semaine sont connus."""
import datetime, json, os, re, sys, tempfile, time, urllib.request
from coffre import envoie, existe, recoit

AELF = 'https://api.aelf.org/v1/messes/{}/france'


def avent(an):
    """premier dimanche de l'Avent de l'année civile an"""
    noel = datetime.date(an, 12, 25)
    dimanche = noel - datetime.timedelta(days=(noel.isoweekday() % 7) or 7)
    return dimanche - datetime.timedelta(weeks=3)


def calendrier(an):
    f = f'contenu/liturgie/{an}.json'
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}


def propre(ref):
    return re.sub(r'\s+', ' ', ref).strip()


def messe(jour):
    """(Évangile, première lecture) de la messe du jour, ou None"""
    q = urllib.request.Request(AELF.format(jour), headers={'User-Agent': 'Lumen (lumenveritatis.net)', 'Accept': 'application/json'})
    d = json.load(urllib.request.urlopen(q, timeout=30))
    messes = d.get('messes') or []
    if not messes:
        return None
    # la messe du jour (Noël, Pâques, Pentecôte), sinon la première qui n'est
    # ni une veille ni une procession (la messe de la Passion aux Rameaux)
    m = next((m for m in messes if re.search(r'du jour', m.get('nom') or '', re.I)), None) or \
        next((m for m in messes if not re.search(r'veille|vigile|veillée|procession', m.get('nom') or '', re.I)), messes[0])
    lectures = [l for l in m.get('lectures') or [] if l.get('ref')]
    # le premier de chaque sorte ; les suivants sont une forme brève ou un autre choix
    ev = next((propre(l['ref']) for l in lectures if str(l.get('type', '')).startswith('evangile')), None)
    l1 = next((propre(l['ref']) for l in lectures if str(l.get('type', '')).startswith('lecture_1')), None)
    return ev, l1


def livre(ref):
    m = re.match(r'([1-3]?\s?[A-Za-zÀ-ÿ]+)', ref or '')
    return m.group(1).replace(' ', '') if m else ''


def parcours(semaine):
    """les jours qui lisent le même livre, réunis ; un jour isolé entre deux
    jours du même livre (une mémoire qui a ses propres lectures) ne coupe pas"""
    l = [(j['d'], livre(j['l1']), j['l1']) for j in semaine if j.get('l1')]
    l = [x for i, x in enumerate(l) if not (0 < i < len(l) - 1 and x[1] != l[i - 1][1] and l[i - 1][1] == l[i + 1][1])]
    p = []
    for d, b, r in l:
        if p and p[-1]['livre'] == b and (datetime.date.fromisoformat(d) - datetime.date.fromisoformat(p[-1]['au'])).days <= 10:
            p[-1]['au'] = d
        else:
            p.append({'livre': b, 'du': d, 'au': d, 'ref': r})
    return p


aujourdhui = datetime.date.today()
actuelle = aujourdhui.year + (1 if aujourdhui >= avent(aujourdhui.year) else 0)
for annee in (actuelle, actuelle + 1):
    debut, fin = avent(annee - 1), avent(annee) - datetime.timedelta(days=1)
    cal = {**calendrier(annee - 1), **calendrier(annee)}
    cle = f'dimanches/{annee}.json'
    ancien = {}
    if existe(cle):
        with tempfile.NamedTemporaryFile(suffix='.json') as t:
            recoit(cle, t.name)
            ancien = json.load(open(t.name, encoding='utf-8'))
    garde = {j['d']: j for j in ancien.get('jours', []) + ancien.get('semaine', [])}
    jours, semaine, nouveaux = [], [], 0
    d = debut
    while d <= fin:
        k = d.isoformat()
        c = cal.get(k)
        dimanche = d.isoweekday() == 7
        # les dimanches et les solennités, sans les jours de semaine de
        # l'octave de Pâques, qui en ont le rang mais rempliraient la liste
        octave = c and c.get('oc') and c.get('s') == 'PA'
        fete = c and (dimanche or (c.get('r') == 'S' and not octave))
        # les jours de semaine du Temps ordinaire sans fête propre : ceux dont
        # la première lecture suit le cycle des années paires et impaires
        # (sans Marie, Mère de l'Église, le lundi de Pentecôte, qui a ses
        # propres lectures au seuil d'un livre, là où rien ne la distingue)
        ferie = c and not dimanche and c.get('s') == 'TO' and c.get('r') in ('W', 'M') and 'Mère de l' not in c.get('n', '')
        if fete or ferie:
            sorte = 'ev' if fete else 'l1'
            j = {'d': k, 'n': c.get('n', '')} if fete else {'d': k}
            val = (garde.get(k) or {}).get(sorte)
            if not val:
                try:
                    r = messe(k)
                    val = r and (r[0] if fete else r[1])
                    if val:
                        nouveaux += 1
                except Exception:
                    val = None
                time.sleep(0.3)
            if val:
                j[sorte] = val
            (jours if fete else semaine).append(j)
        d += datetime.timedelta(days=1)
    manque = sum(1 for j in jours if 'ev' not in j) + sum(1 for j in semaine if 'l1' not in j)
    if not nouveaux and ancien.get('semaine') is not None:
        print(f'{annee} : rien de nouveau ({manque} jours pas encore publiés)')
        continue
    if not any('ev' in j for j in jours):
        print(f'{annee} : pas encore publiée par l’AELF')
        continue
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as t:
        json.dump({'annee': annee, 'cycle': 'CAB'[annee % 3], 'debut': debut.isoformat(), 'fin': fin.isoformat(),
                   'jours': jours, 'semaine': semaine, 'parcours': parcours(semaine),
                   'complet': all('l1' in j for j in semaine)}, t, ensure_ascii=False)
    envoie(t.name, cle, 'application/json; charset=utf-8')
    print(f'{annee} : {len(jours)} dimanches et solennités, {len(semaine)} jours de semaine, {nouveaux} ajoutés, {manque} encore à venir')
sys.exit(0)
