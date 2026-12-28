"""Le robot du site (.github/workflows/site.yml) : après la fabrication,
il range dans le coffre ce que le site y lit à chaque visite, compressé
(gzip, type application/gzip, comme les cours) :
· site/audios/<nom>.json → audios/<nom>.json, le texte de chaque audio
  (un texte que le site n'a plus s'efface du coffre) ;
· site/parcours/essais/ → essais/ : les essais d'Étude, une page par bloc ;
· site/nouveautes.html → pages/nouveautes.html ;
· site/vies/ → vies/ : la liste des saints, une vie par fichier et leur plan
  pour les moteurs (une vie que le site n'a plus s'efface du coffre ; les
  images, elles, entrent par le robot d'envoi, dans vies/images/) ;
· site/donnees-etude.json → etude/donnees.json, en dernier, pour qu'Étude
  ne voie un audio ou un essai nouveau qu'une fois sa page rangée.
fichiers.js les sert à leur adresse habituelle."""
import gzip, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from coffre import aws, envoie, liste, efface, COFFRE


def range_gz(chemin, cle):
    with open(chemin, 'rb') as f:
        brut = f.read()
    with tempfile.NamedTemporaryFile(delete=False) as t:
        t.write(gzip.compress(brut, 9, mtime=0))
    envoie(t.name, cle, 'application/gzip')
    os.unlink(t.name)
    print(f'{chemin} → {cle} ({len(brut)} octets)')


def range_vies():
    """toutes les vies en un seul envoi : elles seront des centaines"""
    if not os.path.exists('site/vies/liste.json'):
        return
    noms = sorted(os.listdir('site/vies'))
    with tempfile.TemporaryDirectory() as d:
        # la liste part après les vies qu'elle nomme
        for lot in ([n for n in noms if n.startswith('v-')], [n for n in noms if not n.startswith('v-')]):
            dossier = tempfile.mkdtemp(dir=d)
            for n in lot:
                with open(f'site/vies/{n}', 'rb') as f, open(os.path.join(dossier, n), 'wb') as t:
                    t.write(gzip.compress(f.read(), 9, mtime=0))
            aws('s3', 'cp', dossier, f's3://{COFFRE}/vies/', '--recursive', '--content-type', 'application/gzip', '--only-show-errors')
    print(f'{len(noms)} fichiers des saints → vies/')
    for cle in liste('vies/'):
        if cle.split('/', 1)[1] not in noms:
            efface(cle)
            print(f'{cle} retiré')


def main():
    if not os.path.exists('site/donnees-etude.json'):
        sys.exit('La fabrication n’a pas écrit site/donnees-etude.json.')
    textes = sorted(f for f in os.listdir('site/audios') if f.endswith('.json')) if os.path.isdir('site/audios') else []
    for f in textes:
        range_gz(f'site/audios/{f}', f'audios/{f}')
    # un texte retiré du site ne reste pas servi depuis le coffre
    for cle in liste('audios/'):
        if cle.split('/', 1)[1] not in textes:
            efface(cle)
            print(f'{cle} retiré')
    # avant les données d'Étude, qui portent l'empreinte de chaque page
    if os.path.isdir('site/parcours/essais'):
        for f in sorted(os.listdir('site/parcours/essais')):
            range_gz(f'site/parcours/essais/{f}', f'essais/{f}')
    range_vies()
    if os.path.exists('site/nouveautes.html'):
        range_gz('site/nouveautes.html', 'pages/nouveautes.html')
    range_gz('site/donnees-etude.json', 'etude/donnees.json')


main()
