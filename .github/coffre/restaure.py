"""Rendre au coffre R2 un fichier, ou tout un rangement, tel qu'une sauvegarde
l'a gardé. Lancé par une branche « restaure/… » qui porte
restaure/demande.json :
  {"jour": "AAAA-MM-JJ", "cles": ["cours/64-la-messe.html", "diagrammes/"], "faire": false}
Une clé qui finit par « / » vaut tout le rangement. « faire » à false montre
seulement ce qui changerait ; à true, le robot remet chaque fichier absent ou
différent. Il n'efface jamais un fichier apparu depuis. L'état d'avant la
restauration est gardé par une sauvegarde faite juste avant (le workflow la
lance), si bien qu'une restauration se défait comme elle s'est faite.
Le mode d'emploi est dans documentation/donnees.md, « Les sauvegardes »."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from coffre import aws, COFFRE
from sauvegarde import RANG, inventaire, lit_liste


def main():
    with open('restaure/demande.json', encoding='utf-8') as f:
        d = json.load(f)
    jour, cles = str(d.get('jour') or ''), d.get('cles') or []
    tout = inventaire()
    if not re.fullmatch(r'\d{4}-\d\d-\d\d(T\d{4})?', jour) or f'{RANG}listes/{jour}.json' not in tout:
        dispo = sorted(k[len(RANG + 'listes/'):-5] for k in tout if k.startswith(RANG + 'listes/'))
        sys.exit(f'Pas de sauvegarde du « {jour} ». Jours gardés : {", ".join(dispo) or "aucun"}')
    if not cles or any(not isinstance(c, str) or not c or c.startswith(RANG) for c in cles):
        sys.exit('« cles » nomme les fichiers ou les rangements à rendre.')
    liste = lit_liste(jour)
    voulus = [k for k in liste if any(k.startswith(c) if c.endswith('/') else k == c for c in cles)]
    absentes = [c for c in cles if not c.endswith('/') and c not in liste]
    if absentes:
        print('Absents de cette sauvegarde : ' + ', '.join(absentes))
    changes = [k for k in voulus if k not in tout or tout[k][0] != liste[k]]
    print(f'{len(voulus)} fichiers demandés, {len(changes)} à rendre')
    for k in changes:
        print(('  absent   ' if k not in tout else '  différent ') + k)
    if d.get('faire') is not True:
        print('Essai seulement : rien n’a changé (« faire » n’est pas à true).')
        return
    for k in changes:
        aws('s3api', 'copy-object', '--bucket', COFFRE, '--copy-source', f'{COFFRE}/{RANG}fichiers/{liste[k]}', '--key', k)
    print('Rendus.')


main()
