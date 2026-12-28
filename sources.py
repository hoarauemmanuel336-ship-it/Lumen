#!/usr/bin/env python3
"""sources.py : pose toutes les corrections « cours: » et « diagramme » des corr/*.json sur des COPIES (poses/contenus, poses/diagrammes) et dresse poses/journal.json ; dit ce qui ne se retrouve plus. Se relance à volonté : repart toujours des contenus d'origine."""
import json,re,glob,os,collections
D='/home/claude/abreges/'; P=D+'poses/'; [os.makedirs(P+x,exist_ok=True) for x in('contenus','diagrammes')]
from importlib.machinery import SourceFileLoader
def motif(a):
    p=re.sub(r'(?:\\ |\\\n|\s|\\\u00a0|\\\u202f)+',r'(?:\\s|&nbsp;|&#8239;|&#160;)+',re.escape(a)); return p.replace("’","'").replace("\\'","'").replace("'","(?:’|')")
def typo(s):  # typographie d'un diagramme (HTML déjà composé)
    def f(t):
        t=t.replace("'","’"); t=re.sub(r'«[ \u00a0\u202f]*','«\u202f',t); t=re.sub(r'[ \u00a0\u202f]*»','\u202f»',t)
        return re.sub(r'(?<=[^\s\u00a0\u202f]) (?=[;!?](?:\s|$|<))','\u202f',re.sub(r'(?<=\S) (?=:(?:\s|$|<))','\u00a0',t))
    return ''.join(x if x.startswith('<') else f(x) for x in re.split(r'(<[^>]*>)',s))
T={}; J=[]; pb=[]
ordre=sorted(glob.glob(D+'corr/*.json'),key=lambda f:(os.path.basename(f)!='22-la-patristique.json',f))
for f in ordre:
    nom=os.path.basename(f)[:-5]
    for i,c in enumerate(json.load(open(f,encoding='utf8')),1):
        q=c['cible']
        if q in('abrege','audio'): continue
        r=('contenus/'+q[6:] if q.startswith('cours:') else 'diagrammes/'+(q[10:] if q.startswith('diagramme:') else nom))+'.html'
        if r not in T: T[r]=open(D+r,encoding='utf8').read()
        b=c['apres'] if not q.startswith('diagramme') else typo(c['apres'])
        m=motif(c['avant']); n=len(re.findall(m,T[r])); v=c.get('n',1)
        if n!=v:
            deja=len(re.findall(motif(c['apres']),T[r])) if c['apres'] else 0
            pb.append((nom,i,q,n,v,'déjà fait' if deja and n==0 else '',c['avant'][:110])); 
            if not(n==0 and deja): continue
            continue
        T[r]=re.sub(m,lambda _:b,T[r]); J.append(dict(paire=nom,cible=q,ou=c['ou'],avant=c['avant'],apres=c['apres'],raison=c['raison'],gravite=c.get('gravite',''),n=v))
for r,t in T.items(): open(P+r,'w',encoding='utf8').write(t)
json.dump(J,open(P+'journal.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(len(J),'posées sur',len(T),'fichiers ;',len(pb),'non posées'); [print(*x,sep=' | ') for x in pb]
