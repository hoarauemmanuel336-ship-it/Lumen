#!/bin/bash
# demander.sh NOM "01 02 03" : demande au coffre les cours et diagrammes de ces thèmes (branches demande/abreges-NOM-cours et -diagramme)
cd /home/claude/lumen; git fetch -q origin main
for e in cours diagramme; do W=/home/claude/dem-$1-$e; git worktree add -q -b demande/abreges-$1-$e $W FETCH_HEAD || exit 1; cd $W; mkdir -p demande
python3 - $e "$2" <<'P'
import json,sys
e,T=sys.argv[1],set(sys.argv[2].split())
if e=='cours': t=[k for k in json.load(open('parcours/cours-sommaire.json')) if k.split('-')[0] in T]
else: t=[p['diagramme'] for b in json.load(open('parcours/diagrammes.json'))['blocs'] for th in b['themes'] if th['n'] in T for p in th['paires'] if p.get('diagramme')]
print(e,len(t)); json.dump({'espece':e,'titres':t},open('demande/demande.json','w'),ensure_ascii=False)
P
git add -f demande; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "[skip netlify] Demande pour les abrégés ($1, $e)"; git push -q origin HEAD 2>&1 | grep -iE "error|reject"; cd /home/claude/lumen; done
