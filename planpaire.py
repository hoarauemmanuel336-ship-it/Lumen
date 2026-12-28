#!/usr/bin/env python3
"""planpaire.py NOM ["1 2 3"] : écrit cours/NN/plan-NOM.txt (tous les cours du thème si rien n'est dit)."""
import re,sys
n=sys.argv[1]; k=n.split('-')[0]; D=f'/home/claude/abreges/cours/{k}/'
P=[p for p in re.split(r'\n(?=##### COURS )',open(D+'plan.txt',encoding='utf8').read()) if p.startswith('#####')]
c=[int(x) for x in sys.argv[2].split()] if len(sys.argv)>2 else range(1,len(P)+1)
o='\n\n'.join(P[i-1] for i in c); open(D+f'plan-{n}.txt','w',encoding='utf8').write(o); print(n,len(o.split()))
