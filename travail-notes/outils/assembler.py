#!/usr/bin/env python3
"""Assemble les final-N.json (N = 1 à 53) dans contenu/notes/<livre>.json.
Forme : { "c:v": "note" }, clés dans l'ordre du livre, ensure_ascii=False, indent=1, sans saut de ligne final.
Un livre sans aucune note garde un fichier vide « {} ». S'arrête si une unité manque ou si une même
référence reçoit deux notes."""
import json, os, sys

DEPOT = '/home/claude/lumen'
U = f'{DEPOT}/travail-notes/unites'

b = json.load(open(f'{DEPOT}/contenu/bible.json'))
slugs = [l['slug'] for l in b['livres']]
par_livre = {s: {} for s in slugs}

manque = [n for n in range(1, 54) if not os.path.exists(f'{U}/final-{n}.json')]
if manque:
    sys.exit(f'unités sans dernier passage : {manque}')

for n in range(1, 54):
    for x in json.load(open(f'{U}/final-{n}.json'))['notes']:
        if x['livre'] not in par_livre:
            sys.exit(f'unité {n} : livre inconnu {x["livre"]}')
        if x['ref'] in par_livre[x['livre']]:
            sys.exit(f'unité {n} : {x["livre"]} {x["ref"]} a deux notes')
        par_livre[x['livre']][x['ref']] = x['texte']


def cle(r):
    c, v = r.split(':')
    return (int(c), int(v))


total = 0
for s in slugs:
    d = {r: par_livre[s][r] for r in sorted(par_livre[s], key=cle)}
    total += len(d)
    with open(f'{DEPOT}/contenu/notes/{s}.json', 'w') as f:
        f.write(json.dumps(d, ensure_ascii=False, indent=1))
print(f'{total} notes dans {sum(1 for s in slugs if par_livre[s])} livres')
