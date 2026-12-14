#!/usr/bin/env python3
"""Reporte dans les final-N.json la relecture des notes créées au dernier passage (nouvelles-<lettre>.json).
Usage : python3 appliquer-nouvelles.py /tmp/opus/v3/nouvelles-B.json
Chaque note relue remplace le texte et les sources de la note dans final-N.json et y reçoit "relue_par_autre": true ;
une note supprimée passe de « notes » à « supprimees » avec la remarque du relecteur comme raison."""
import json, sys

V3 = '/home/claude/lumen/travail-notes/unites'


def ecrire(p, d):
    with open(p, 'w') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)


for chemin in sys.argv[1:]:
    lot = json.load(open(chemin))
    for x in lot['notes']:
        p = f"{V3}/final-{x['unite']}.json"
        F = json.load(open(p))
        cle = (x['livre'], x['ref'])
        idx = [i for i, n in enumerate(F['notes']) if (n['livre'], n['ref']) == cle]
        if not idx:
            print('introuvable :', x['unite'], *cle)
            continue
        i = idx[0]
        if x['action'] == 'supprimer':
            F['notes'].pop(i)
            F['supprimees'].append({'livre': x['livre'], 'ref': x['ref'], 'raison': x.get('remarque', '')})
            print('supprimée :', x['unite'], *cle)
        else:
            F['notes'][i]['texte'] = x['texte']
            if x.get('sources'):
                F['notes'][i]['sources'] = x['sources']
            F['notes'][i]['relue_par_autre'] = True
            print('mise à jour :', x['unite'], *cle, x.get('verdict'))
        ecrire(p, F)
