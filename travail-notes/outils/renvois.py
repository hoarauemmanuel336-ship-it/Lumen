#!/usr/bin/env python3
"""Vérifie que chaque suppression qui renvoie à une autre note (« idée portée par Livre c:v ») vise une note
qui existe encore dans l'état le plus avancé de son unité (final-N, sinon relu-N, sinon ecrit-N).
Usage : python3 renvois.py  → liste des renvois cassés."""
import json, glob, re, os, sys
sys.path.insert(0, '/home/claude/outils')
from controle import REF_RE, NOM2SLUG

U = '/home/claude/lumen/travail-notes/unites'


def etat_unite(n):
    for k in ('final', 'relu', 'ecrit'):
        p = f'{U}/{k}-{n}.json'
        if os.path.exists(p):
            return k, json.load(open(p))
    return None, None


notes, supp = set(), []
for n in range(1, 54):
    k, d = etat_unite(n)
    if d is None:
        continue
    if k == 'final':
        for x in d['notes']:
            notes.add((x['livre'], x['ref']))
        for x in d['supprimees']:
            supp.append((n, x['livre'], x['ref'], x.get('raison', '')))
    else:
        for x in d['decisions']:
            if x['action'] == 'supprimer':
                supp.append((n, x['livre'], x['ref'], x.get('raison', '')))
            else:
                notes.add((x['livre'], x['ref']))

casses = 0
for n, livre, ref, raison in supp:
    for m in REF_RE.finditer(raison):
        cible = (NOM2SLUG[m.group(1)], f'{int(m.group(2))}:{int(m.group(3))}')
        # un renvoi à une plage (Livre 3:5-7) est satisfait si l'un des versets a sa note
        fin = int(m.group(4)) if m.group(4) and not m.group(5) else int(m.group(3))
        ok = any((cible[0], f'{int(m.group(2))}:{v}') in notes for v in range(int(m.group(3)), fin + 1))
        if not ok:
            casses += 1
            print(f'unité {n}  {livre} {ref}  renvoie à {m.group(0)} : pas de note')
print(f'-- {casses} renvoi(s) sans note visée, sur {len(supp)} suppressions')
