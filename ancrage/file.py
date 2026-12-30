import json,glob,os,sys,fcntl
D='/home/claude/abreges/ancrage/';F=D+'file.json'
L=open(D+'verrou','w');fcntl.flock(L,fcntl.LOCK_EX)
d=json.load(open(F)) if os.path.exists(F) else {}
a=sys.argv[1]
if a=='init': d={os.path.basename(f)[:-12]:'ouvert' for f in sorted(glob.glob(D+'avant/*.source.html'))}
if a=='prendre':
    n=next((k for k in d if d[k]=='ouvert'),None)
    if n: d[n]='en cours'
    print(n or 'RIEN')
if a=='fini': d[sys.argv[2]]='fait'
if a=='prendre-relire':
    l=[k for k in d if d[k]=='fait'][:3]
    for k in l: d[k]='en relecture'
    print('\n'.join(l) or 'RIEN')
if a=='relu': d[sys.argv[2]]='relu'
if a=='rouvrir': d[sys.argv[2]]='ouvert'
if a=='etat':
    from collections import Counter; print(Counter(d.values())); print([k for k in d if d[k]=='en cours'])
json.dump(d,open(F,'w'),ensure_ascii=False,indent=0)
