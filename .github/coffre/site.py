"""Le robot du site (.github/workflows/site.yml) : après la fabrication,
il range dans le coffre ce que le site y lit à chaque visite, compressé
(gzip, type application/gzip, comme les cours) :
· site/audios/<nom>.json → audios/<nom>.json, le texte de chaque audio
  (un texte que le site n'a plus s'efface du coffre) ;
· site/nouveautes.html → pages/nouveautes.html ;
· site/donnees-etude.json → etude/donnees.json, en dernier, pour qu'Étude
  ne voie un audio nouveau qu'une fois son texte rangé.
fichiers.js les sert à leur adresse habituelle."""
import gzip, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from coffre import envoie, liste, efface


def range_gz(chemin, cle):
    with open(chemin, 'rb') as f:
        brut = f.read()
    with tempfile.NamedTemporaryFile(delete=False) as t:
        t.write(gzip.compress(brut, 9, mtime=0))
    envoie(t.name, cle, 'application/gzip')
    os.unlink(t.name)
    print(f'{chemin} → {cle} ({len(brut)} octets)')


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
    if os.path.exists('site/nouveautes.html'):
        range_gz('site/nouveautes.html', 'pages/nouveautes.html')
    range_gz('site/donnees-etude.json', 'etude/donnees.json')


main()
