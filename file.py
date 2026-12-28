#!/usr/bin/env python3
"""file.py prendre completer|relire|humaniser ; file.py fini completer|relire|humaniser NOM ; file.py etat ; file.py ouvrir NOM… (réservé à l'IA principale)"""
import json,sys,fcntl
P='/home/claude/abreges/manque/file.json'; a=sys.argv[1:]
with open(P+'.verrou','w') as v:
    fcntl.flock(v,fcntl.LOCK_EX)
    try: F=json.load(open(P))
    except FileNotFoundError: F={}
    # états : ouvert -> completer… -> complete -> relire… -> relu
    AV={'completer':('ouvert','completer…','complete'),'relire':('complete','relire…','relu'),'humaniser':('relu','humaniser…','humanise')}
    if a[0]=='ouvrir':
        for n in a[1:]: F.setdefault(n,'ouvert')
    elif a[0]=='prendre':
        n=next((n for n,e in F.items() if e==AV[a[1]][0]),None)
        if n: F[n]=AV[a[1]][1]
        print(n or 'RIEN')
    elif a[0]=='fini':
        if F.get(a[2])!=AV[a[1]][1]: sys.exit(f'{a[2]} est « {F.get(a[2])} »')
        F[a[2]]=AV[a[1]][2]; print('noté')
    else:
        for e in sorted(set(F.values())): print(e,sum(x==e for x in F.values()), ' '.join(n for n,x in F.items() if x==e) if e.endswith('…') else '')
    json.dump(F,open(P,'w'),ensure_ascii=False,indent=0)
