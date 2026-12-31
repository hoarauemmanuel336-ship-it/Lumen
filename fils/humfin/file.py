"""file.py etat|init|prendre [entiere|changements]|fini NOM|rouvrir NOM : le dernier passage par humaniser. Une initiation n'est donnée que si elle est « relu » dans fils/file.json. ENTIERE : une à la fois ; CHANGEMENTS : jusqu'à 10."""
import json,os,sys,fcntl,subprocess
from collections import Counter
A='/home/claude/abreges/';D=A+'fils/humfin/';F=D+'file.json'
L=open(D+'verrou','w');fcntl.flock(L,fcntl.LOCK_EX)
R=json.load(open(A+'fils/file.json'));E=set(open(D+'entieres.txt').read().split())
d=json.load(open(F)) if os.path.exists(F) else {k:'ouvert' for k in R}
a=sys.argv[1]; x=sys.argv[2] if len(sys.argv)>2 else None
if a=='prendre':
    libre=[k for k in d if d[k]=='ouvert' and R[k]=='relu']
    e=[k for k in libre if k in E]; c=[k for k in libre if k not in E]
    p=(e[:1] if x!='changements' else []) or (c[:10] if x!='entiere' else [])
    for k in p: d[k]='en cours'; print('ENTIERE' if k in E else 'CHANGEMENTS',k)
    if not p: print('RIEN')
elif a in('fini','rouvrir'): assert x in d; d[x]={'fini':'passé','rouvrir':'ouvert'}[a]
elif a=='etat': print(dict(Counter(d.values()))); print('en cours :',' '.join(k for k in d if d[k]=='en cours'))
json.dump(d,open(F+'.n','w'),ensure_ascii=False,indent=0); os.replace(F+'.n',F); fcntl.flock(L,fcntl.LOCK_UN)
if a in('prendre','fini'):
    try: subprocess.run(['bash',A+'sauver-tout.sh'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=60)
    except Exception: pass
