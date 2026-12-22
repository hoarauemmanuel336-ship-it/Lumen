"""Le robot de la sauvegarde (.github/workflows/sauvegarde.yml) : chaque nuit,
il garde l'état du coffre R2, pour qu'un fichier écrasé ou effacé par erreur se
retrouve tel qu'il était.
· sauvegardes/fichiers/<empreinte>-<taille> : chaque contenu, une seule fois,
  copié par le coffre lui-même (rien ne transite). Un fichier qui ne change
  pas n'occupe donc qu'une copie, quel que soit le nombre de jours gardés.
· sauvegardes/listes/<AAAA-MM-JJ>.json : quel contenu portait chaque clé ce
  jour-là. C'est elle que lit restaure.py. Une liste écrite ne change plus :
  une seconde sauvegarde du même jour (avant une restauration) porte aussi
  son heure, <AAAA-MM-JJ>T<HHMM>.json.
On garde chaque jour pendant trente jours, puis le premier de chaque mois
pendant un an ; un contenu qu'aucune liste gardée ne nomme s'efface.
Le robot s'arrête sans rien effacer, et GitHub prévient Emmanuel par courriel :
· quand le coffre a perdu plus d'un cinquième de ses fichiers depuis la
  dernière liste (sauf si la variable ACCEPTE_LA_BAISSE vaut « oui ») ;
· quand la place prise approcherait la limite gratuite (PLAFOND).
La base de données a sa propre sauvegarde (base.py).
Le mode d'emploi est dans documentation/donnees.md, « Les sauvegardes »."""
import concurrent.futures, datetime, json, os, re, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from coffre import aws, envoie, recoit, efface, COFFRE

RANG = 'sauvegardes/'
PLAFOND = 9_500_000_000   # la limite gratuite du coffre est de 10 Go
JOURS, MOIS = 30, 12


def inventaire():
    """tout le coffre : clé → (nom du contenu, taille)"""
    d = json.loads(aws('s3api', 'list-objects-v2', '--bucket', COFFRE, '--output', 'json', capture=True) or '{}')
    out = {}
    for o in d.get('Contents') or []:
        out[o['Key']] = (re.sub(r'[^A-Za-z0-9-]', '', o['ETag']) + '-' + str(o['Size']), o['Size'])
    return out


def listes_gardees(jours, aujourdhui):
    """parmi les jours des listes, ceux que l'on garde"""
    garde = set()
    for j in jours:
        d = datetime.date.fromisoformat(j[:10])
        age = (aujourdhui - d).days
        if age < JOURS:
            garde.add(j)
        elif age < 31 * MOIS and j == min(x for x in jours if x[:7] == j[:7]):
            garde.add(j)
    return garde


def lit_liste(jour):
    with tempfile.TemporaryDirectory() as t:
        recoit(f'{RANG}listes/{jour}.json', f'{t}/l.json')
        with open(f'{t}/l.json', encoding='utf-8') as f:
            return json.load(f)['fichiers']


def main():
    maintenant = datetime.datetime.now(datetime.timezone.utc)
    aujourdhui = maintenant.date()
    tout = inventaire()
    vivants = {k: v for k, v in tout.items() if not k.startswith(RANG)}
    if not vivants:
        sys.exit('Le coffre paraît vide : aucune sauvegarde faite, rien n’est effacé.')
    copies = {k[len(RANG + 'fichiers/'):] for k in tout if k.startswith(RANG + 'fichiers/')}
    jours = sorted(m.group(1) for k in tout if (m := re.fullmatch(re.escape(RANG) + r'listes/(\d{4}-\d\d-\d\d(?:T\d{4})?)\.json', k)))

    # une chute brutale : on garde tout, et on prévient
    if jours:
        avant = len(lit_liste(jours[-1]))
        if len(vivants) < avant * 0.8 and os.environ.get('ACCEPTE_LA_BAISSE') != 'oui':
            sys.exit(f'Le coffre n’a plus que {len(vivants)} fichiers, contre {avant} le {jours[-1]} : '
                     'rien n’est effacé des sauvegardes. À vérifier avant tout.')

    # un même contenu peut porter plusieurs clés : une copie suffit
    a_copier = {}
    for cle, (nom, taille) in vivants.items():
        if nom not in copies:
            a_copier.setdefault(nom, (cle, taille))
    place = sum(t for _, t in tout.values())
    ajout = sum(t for _, t in a_copier.values())
    print(f'Coffre : {len(vivants)} fichiers, {sum(t for _, t in vivants.values()) / 1e6:.0f} Mo ; '
          f'sauvegardes comprises, {place / 1e6:.0f} Mo ; à copier : {len(a_copier)} fichiers, {ajout / 1e6:.0f} Mo')
    if place + ajout > PLAFOND:
        sys.exit(f'La sauvegarde porterait le coffre à {(place + ajout) / 1e9:.1f} Go, près de sa limite gratuite : rien n’est copié.')

    def copie(x):
        nom, (cle, _) = x
        # l'outil encode lui-même les accents et les espaces de la clé
        aws('s3api', 'copy-object', '--bucket', COFFRE, '--copy-source', f'{COFFRE}/{cle}', '--key', f'{RANG}fichiers/{nom}')
    with concurrent.futures.ThreadPoolExecutor(12) as ex:
        list(ex.map(copie, a_copier.items()))

    # la liste s'écrit une fois toutes les copies faites : une liste ne nomme
    # jamais un contenu absent
    nom = aujourdhui.isoformat()
    if nom in jours:
        nom += maintenant.strftime('T%H%M')
    with tempfile.NamedTemporaryFile('w', delete=False, encoding='utf-8', suffix='.json') as t:
        json.dump({'jour': nom, 'fichiers': {k: v[0] for k, v in sorted(vivants.items())}}, t, ensure_ascii=False)
    envoie(t.name, f'{RANG}listes/{nom}.json', 'application/json')

    # le ménage
    tous = sorted(set(jours) | {nom})
    garde = listes_gardees(tous, aujourdhui)
    nommes = set()
    for j in garde:
        nommes |= set(lit_liste(j).values())
    for j in tous:
        if j not in garde:
            efface(f'{RANG}listes/{j}.json')
            print(f'liste du {j} retirée')
    vieux = copies - nommes
    with concurrent.futures.ThreadPoolExecutor(12) as ex:
        list(ex.map(lambda n: efface(f'{RANG}fichiers/{n}'), vieux))
    print(f'{len(garde)} listes gardées, du {min(garde)} au {max(garde)} ; {len(vieux)} vieux contenus retirés')


if __name__ == '__main__':
    main()
