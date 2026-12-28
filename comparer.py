#!/usr/bin/env python3
"""comparer.py NOM : ce que le dernier passage a changé depuis le dernier dépôt local (versets, nombres, structure, phrases)."""
import re,subprocess,sys,difflib,collections
n=sys.argv[1]; f=n+'.source.html'; h=subprocess.run(['git','log','-1','--format=%h','--grep=Corrigé '+n],capture_output=True,text=True,cwd='/home/claude/abreges').stdout.strip() or 'HEAD'; a=subprocess.run(['git','show',h+':'+f],capture_output=True,text=True,cwd='/home/claude/abreges').stdout; b=open('/home/claude/abreges/'+f,encoding='utf8').read()
C=collections.Counter
def d(nom,x,y):
    x,y=C(x),C(y); p,q=x-y,y-x
    if p or q: print(nom,': partis',dict(p),'| venus',dict(q))
d('versets',re.findall(r'\{[^}]*\}',a),re.findall(r'\{[^}]*\}',b)); sv=lambda s:re.sub(r'\{[^}]*\}','',s)
d('nombres',re.findall(r'\d+',sv(a)),re.findall(r'\d+',sv(b)))
d('balises',re.findall(r'<(\w[\w-]*)',a),re.findall(r'<(\w[\w-]*)',b))
if '-l' in sys.argv:
    A,B=[re.split(r'(?<=[.!?»}>])\s+|\n',s) for s in(a,b)]
    for l in difflib.unified_diff(A,B,lineterm='',n=0):
        if l[:1] in '+-' and l[:3] not in('+++','---') and len(l)>3: print(l)
