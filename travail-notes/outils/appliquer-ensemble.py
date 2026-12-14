#!/usr/bin/env python3
"""Reporte dans les final-N.json les décisions de la vérification d'ensemble (ensemble-<lettre>.json).
Usage : python3 appliquer-ensemble.py /tmp/opus/v3/ensemble-A.json [...]
- rien : ne change rien ;
- raison : remplace la raison de la suppression ;
- retablir : retire la note des suppressions et l'ajoute aux notes (origine « ensemble ») ;
- modifier : remplace le texte (et les sources) de la note ;
- supprimer : retire la note et l'ajoute aux suppressions avec sa raison.
Une note rétablie ou modifiée reçoit "a_relire": true, pour la relecture par un autre agent.
L'unité est retrouvée d'après le livre et la référence si le numéro donné ne la contient pas.
Une même note touchée par deux fichiers est signalée et la seconde décision est écartée."""
import json, sys, glob, re

U = '/home/claude/lumen/travail-notes/unites'
F = {int(re.findall(r'\d+', p.split('/')[-1])[0]): json.load(open(p)) for p in glob.glob(f'{U}/final-*.json')}


def trouver(livre, ref):
    for n, d in F.items():
        if any((x['livre'], x['ref']) == (livre, ref) for x in d['notes'] + d['supprimees']):
            return n
    # sinon l'unité qui contient déjà des notes de ce chapitre
    c = ref.split(':')[0]
    for n, d in F.items():
        if any(x['livre'] == livre and x['ref'].split(':')[0] == c for x in d['notes'] + d['supprimees']):
            return n
    return None


vus = {}
for chemin in sys.argv[1:]:
    lettre = chemin.split('-')[-1].split('.')[0]
    for x in json.load(open(chemin))['decisions']:
        a = x['action']
        if a == 'rien':
            continue
        cle = (x['livre'], x['ref'])
        if cle in vus:
            print(f'CONFLIT {cle} : déjà touchée par {vus[cle]}, décision de {lettre} écartée')
            continue
        vus[cle] = lettre
        n = trouver(*cle)
        if n is None:
            print('unité introuvable :', cle)
            continue
        d = F[n]
        notes = {(y['livre'], y['ref']): y for y in d['notes']}
        supp = {(y['livre'], y['ref']): y for y in d['supprimees']}
        if a == 'raison':
            if cle in supp:
                supp[cle]['raison'] = x['raison']
            else:
                print('raison sans suppression :', cle)
        elif a == 'retablir':
            d['supprimees'] = [y for y in d['supprimees'] if (y['livre'], y['ref']) != cle]
            if cle in notes:
                print('déjà une note :', cle)
            d['notes'].append({'livre': x['livre'], 'ref': x['ref'], 'texte': x['texte'], 'origine': 'ensemble',
                               'sources': x.get('sources', []), 'a_relire': True})
        elif a == 'modifier':
            if cle not in notes:
                print('modifier sans note :', cle)
                continue
            notes[cle]['texte'] = x['texte']
            if x.get('sources'):
                notes[cle]['sources'] = x['sources']
            notes[cle]['a_relire'] = True
        elif a == 'supprimer':
            if cle not in notes:
                print('supprimer sans note :', cle)
                continue
            d['notes'] = [y for y in d['notes'] if (y['livre'], y['ref']) != cle]
            d['supprimees'].append({'livre': x['livre'], 'ref': x['ref'], 'raison': x['raison']})
        print(f'{lettre} {a:9} unité {n} {cle[0]} {cle[1]}')

for n, d in F.items():
    with open(f'{U}/final-{n}.json', 'w') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
