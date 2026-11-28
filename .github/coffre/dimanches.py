"""Les dimanches et solennités de l'année liturgique, avec leur Évangile,
pour l'explication « Dimanches » de l'accueil.

Pour l'année liturgique en cours et la suivante (chacune nommée par
l'année civile où elle s'achève : celle qui va de l'Avent 2026 à l'Avent
2027 est 2027), le script prend dans le calendrier du dépôt
(contenu/liturgie/) chaque dimanche et chaque solennité, et demande à
l'AELF l'Évangile de la messe du jour (la « messe du jour » quand une fête
en a plusieurs, la messe de la Passion aux Rameaux). L'AELF ne publie que quelques mois
à l'avance : le script garde ce qui manque pour la semaine suivante
(.github/workflows/dimanches.yml) et range l'année dans le coffre,
dimanches/AAAA.json :
  {"annee": 2027, "cycle": "B", "debut": "2026-11-29", "fin": "2027-11-27",
   "jours": [{"d": "2026-11-29", "n": "1er dimanche de l'Avent", "ev": "Mc 13, 33-37"}, …]}
"ev" manque tant que l'AELF n'a pas publié le jour."""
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


def evangile(jour):
    q = urllib.request.Request(AELF.format(jour), headers={'User-Agent': 'Lumen (lumenveritatis.net)', 'Accept': 'application/json'})
    d = json.load(urllib.request.urlopen(q, timeout=30))
    messes = d.get('messes') or []
    if not messes:
        return None
    # la messe du jour (Noël, Pâques, Pentecôte), sinon la première qui n'est
    # ni une veille ni une procession (la messe de la Passion aux Rameaux)
    messe = next((m for m in messes if re.search(r'du jour', m.get('nom') or '', re.I)), None) or \
        next((m for m in messes if not re.search(r'veille|vigile|veillée|procession', m.get('nom') or '', re.I)), messes[0])
    # le premier Évangile ; les suivants sont sa forme brève ou un autre choix
    evs = [l for l in messe.get('lectures') or [] if str(l.get('type', '')).startswith('evangile') and l.get('ref')]
    return re.sub(r'\s+', ' ', evs[0]['ref']).strip() if evs else None


aujourdhui = datetime.date.today()
actuelle = aujourdhui.year + (1 if aujourdhui >= avent(aujourdhui.year) else 0)
for annee in (actuelle, actuelle + 1):
    debut, fin = avent(annee - 1), avent(annee) - datetime.timedelta(days=1)
    cal = {**calendrier(annee - 1), **calendrier(annee)}
    cle = f'dimanches/{annee}.json'
    garde = {}
    if existe(cle):
        with tempfile.NamedTemporaryFile(suffix='.json') as t:
            recoit(cle, t.name)
            garde = {j['d']: j for j in json.load(open(t.name, encoding='utf-8')).get('jours', [])}
    jours, nouveaux = [], 0
    d = debut
    while d <= fin:
        k = d.isoformat()
        c = cal.get(k)
        # les dimanches et les solennités, sans les jours de semaine de
        # l'octave de Pâques, qui en ont le rang mais rempliraient la liste
        octave = c and c.get('oc') and c.get('s') == 'PA'
        if c and (d.isoweekday() == 7 or (c.get('r') == 'S' and not octave)):
            j = {'d': k, 'n': c.get('n', '')}
            ev = (garde.get(k) or {}).get('ev')
            if not ev:
                try:
                    ev = evangile(k)
                    if ev:
                        nouveaux += 1
                except Exception:
                    ev = None
                time.sleep(0.3)
            if ev:
                j['ev'] = ev
            jours.append(j)
        d += datetime.timedelta(days=1)
    manque = sum(1 for j in jours if 'ev' not in j)
    if not nouveaux and garde:
        print(f'{annee} : rien de nouveau ({manque} Évangiles pas encore publiés)')
        continue
    if not any('ev' in j for j in jours):
        print(f'{annee} : pas encore publiée par l’AELF')
        continue
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as t:
        json.dump({'annee': annee, 'cycle': 'CAB'[annee % 3], 'debut': debut.isoformat(), 'fin': fin.isoformat(), 'jours': jours},
                  t, ensure_ascii=False)
    envoie(t.name, cle, 'application/json; charset=utf-8')
    print(f'{annee} : {len(jours)} jours, {nouveaux} Évangiles ajoutés, {manque} encore à venir')
sys.exit(0)
