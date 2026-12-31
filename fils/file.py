"""file.py etat|init|prendre [NOM]|fini NOM|prendre-relire|relu NOM|rouvrir NOM|rerelire NOM : la file des fils laissés ouverts (états : ouvert, en cours, fait, en relecture, relu)"""
import json,glob,os,sys,fcntl
from collections import Counter
D='/home/claude/abreges/fils/';F=D+'file.json'
L=open(D+'verrou','w');fcntl.flock(L,fcntl.LOCK_EX)
d=json.load(open(F)) if os.path.exists(F) else {}
a=sys.argv[1]; x=sys.argv[2] if len(sys.argv)>2 else None
if x and a!='init': assert x in d,'nom inconnu : '+x
def pr(de,vers):
    n=x or next((k for k in d if d[k]==de),None)
    if n: d[n]=vers
    print(n or 'RIEN')
if a=='init' and not d: d={os.path.basename(f)[:-12]:'ouvert' for f in sorted(glob.glob('/home/claude/abreges/*.source.html'))}
if a=='prendre': pr('ouvert','en cours')
if a=='prendre-relire': pr('fait','en relecture')
if a=='fini': d[x]='fait'
if a=='relu': d[x]='relu'
if a=='rouvrir': d[x]='ouvert'
if a=='rerelire': d[x]='fait'
if a=='pose': d[x]='posé'
if a=='etat':
    import signal; signal.signal(signal.SIGPIPE,signal.SIG_DFL)
    print(dict(Counter(d.values())))
    for e in('en cours','en relecture'): print(e,':',' '.join(k for k in d if d[k]==e))
json.dump(d,open(F+'.n','w'),ensure_ascii=False,indent=0); os.replace(F+'.n',F)
# chaque pas de la file sauvegarde le travail sur GitHub (Emmanuel : « au fur et à mesure »)
if a in('prendre','fini','prendre-relire','relu'):
    import subprocess; fcntl.flock(L,fcntl.LOCK_UN)
    try: subprocess.run(['bash','/home/claude/abreges/sauver-tout.sh'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=60)
    except Exception: pass
