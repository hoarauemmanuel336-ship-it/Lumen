#!/usr/bin/env python3
"""verifpose.py corr/zz-controle-X.json : chaque « avant » existe bien (n fois) dans les copies corrigées poses/."""
import json,sys,re
from importlib.machinery import SourceFileLoader
D='/home/claude/abreges/poses/'
def motif(a):
    p=re.sub(r'(?:\\ |\\\n|\s|\\\u00a0|\\\u202f)+',r'(?:\\s|&nbsp;|&#8239;|&#160;)+',re.escape(a)); return p.replace("’","'").replace("\\'","'").replace("'","(?:’|')")
bad=0; J=json.load(open(sys.argv[1],encoding='utf8'))
for i,c in enumerate(J,1):
    q=c['cible']; r=D+('contenus/'+q[6:] if q.startswith('cours:') else 'diagrammes/'+q[10:])+'.html'
    n=len(re.findall(motif(c['avant']),open(r,encoding='utf8').read()))
    if n!=c.get('n',1): bad+=1; print(i,q,'trouvé',n,'fois :',c['avant'][:90])
print(len(J),'corrections,',bad,'à revoir')
