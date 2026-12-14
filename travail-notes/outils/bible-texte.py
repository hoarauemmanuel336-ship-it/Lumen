#!/usr/bin/env python3
"""Écrit la Bible du site (contenu/bible.json, contenu/bible-seraphin.json) en texte, une ligne par verset,
dans /home/claude/bible-site/cherubin/ et seraphin/ : c'est la Bible que lisent les agents des notes
(la skill « bible » n'est pas à jour). Usage : python3 bible-texte.py depuis n'importe où."""
import json, os
DEPOT = '/home/claude/lumen'
for nm, p in [('cherubin', 'contenu/bible.json'), ('seraphin', 'contenu/bible-seraphin.json')]:
    b = json.load(open(f'{DEPOT}/{p}')); d = f'/home/claude/bible-site/{nm}'; os.makedirs(d, exist_ok=True)
    data = {l['slug']: l for l in b['data']}
    for i, li in enumerate(b['livres'], 1):
        l = data[li['slug']]
        with open(f"{d}/{i:02d}-{l['slug']}.txt", 'w') as f:
            for c in l['chapitres']:
                tit = {t['v']: t['titre'] for t in c.get('titres', [])}
                for v in c['versets']:
                    if v['v'] in tit: f.write(f"## {tit[v['v']]}\n")
                    f.write(f"{l['nom']} {c['n']}:{v['v']} {v['t']}\n")
