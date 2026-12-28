#!/usr/bin/env python3
"""verifclair.py NOM : vérifie clair/NOM.json (« avant » unique) et essaie les réécritures sur une copie (versets, structure).
verifclair.py NOM --poser [--sauf 3,7] : pose dans l'abrégé (réservé à l'IA principale)."""
import json,re,sys,os,subprocess
D='/home/claude/abreges/'; nom=sys.argv[1]; J=json.load(open(D+f'clair/{nom}.json',encoding='utf8')); F=D+f'clair/{nom}.verif.json'
if os.path.exists(F):   # la relecture : amender (n° de la réécriture), retirer, ajouter
    V=json.load(open(F,encoding='utf8')); R={x['i'] for x in V.get('retirer',[])}
    for x in V.get('amender',[]): J[x['i']-1]['apres']=x['apres']
    J=[c for i,c in enumerate(J,1) if i not in R]+V.get('ajouter',[])
P=D+nom+'.source.html'
t=open(P,encoding='utf8').read(); m0=len(re.sub('<[^>]+>',' ',t).split()); bad=0; sauf=set()
if '--sauf' in sys.argv: sauf={int(x) for x in sys.argv[sys.argv.index('--sauf')+1].split(',')}
def motif(a): return re.sub(r'(?:\\ |\\\n|\s)+',r'\\s+',re.escape(a.strip())).replace('’',"'").replace("\\'","'").replace("'","['’]")
for i,c in enumerate(J,1):
    for q in('ou','avant','apres','obstacle'):
        if q not in c: print(i,'champ manquant',q); bad+=1
    if i in sauf: continue
    n=len(re.findall(motif(c['avant']),t)); v=c.get('n',1)
    if n!=v: print(f'{i} : « avant » trouvé {n} fois au lieu de {v} : {c["avant"][:90]}'); bad+=1; continue
    t=re.sub(motif(c['avant']),lambda m:c['apres'].strip(),t)
if '--poser' in sys.argv:
    if bad: sys.exit('rien posé')
    open(P,'w',encoding='utf8').write(t); print('posé',nom,len(J)-len(sauf)); sys.exit()
T=f'/tmp/clair-{nom}.html'; open(T,'w',encoding='utf8').write(t)
r=subprocess.run(['python3',D+'assembler.py',nom],env={**os.environ,'SRC':T,'VERIF':'1'},capture_output=True,text=True); print(r.stdout,r.stderr)
print(len(J),'réécritures,',bad+(r.returncode!=0),'à revoir ;',m0,'→',len(re.sub('<[^>]+>',' ',t).split()),'mots')
