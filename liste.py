#!/usr/bin/env python3
"""liste.py : la page avant / après de toutes les corrections des cours et des diagrammes, d'après les fichiers en ligne et les fichiers corrigés."""
import json,re,glob,os,difflib,html,collections,base64
D='/home/claude/abreges/'; J=json.load(open(D+'poses/journal.json'))+[]
cat=json.load(open('/home/claude/lumen/parcours/diagrammes.json'))
N=lambda s:re.sub(r'[\s\u00a0\u202f]+',' ',re.sub(r'<[^>]+>','',html.unescape(s)).replace("’","'").replace('&nbsp;',' ')).strip()
K=lambda s:re.sub(r'\s','',N(s)).lower()
def phrases(t): return [p for p in re.split(r'(?<=[.!?;:»])\s+(?=[A-ZÉÈÀÂÊÎÔÛÇ«“(])',t) if p]
par=collections.defaultdict(list)
for x in J:
    c=x['cible']; f='cours:'+c[6:] if c.startswith('cours:') else 'diag:'+(c[10:] if c.startswith('diagramme:') else x['paire']); par[f].append(x)
def paires(a,b):
    A=a.split('\n');B=b.split('\n')
    if len(A)==len(B): P=[(x,y,i) for i,(x,y) in enumerate(zip(A,B)) if x!=y]
    else:
        P=[]
        for op,i,j,k,l in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
            if op!='equal': P.append(('\n'.join(A[i:j]),'\n'.join(B[k:l]),i))
    return P
def lieu(a,i):
    t='\n'.join(a.split('\n')[:i+1]); c=re.findall(r'<cours\b[^>]*titre="([^"]*)"',t); l=re.findall(r'<lecon\b[^>]*titre="([^"]*)"',t[t.rfind('<cours'):] if c else t)
    return (f"Cours {len(c)}, « {html.unescape(c[-1])} »" if c else 'Diagramme')+(f", leçon {len(l)}" if l and '<bilan' not in t[t.rfind('<cours'):] else ', bilan' if l else ', ouverture' if c else '')
def reduit(x,y):
    a,b=phrases(N(x)),phrases(N(y)); r=[]
    for op,i,j,k,l in difflib.SequenceMatcher(None,[K(p) for p in a],[K(p) for p in b],autojunk=False).get_opcodes():
        if op!='equal': r.append((' '.join(a[i:j]),' '.join(b[k:l])))
    return r
def marque(a,b):
    A,B=re.findall(r'\S+\s*',a),re.findall(r'\S+\s*',b); oa=ob=''
    for op,i,j,k,l in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes():
        p,q=html.escape(''.join(A[i:j])),html.escape(''.join(B[k:l]))
        if op=='equal': oa+=p;ob+=q
        else: oa+=f'<s>{p}</s>' if p else '';ob+=f'<b>{q}</b>' if q else ''
    return oa,ob
def raisons(x,y,L):
    kx,ky=K(x),K(y); R=[]
    for c in L:
        a,b=K(c['avant']),K(c['apres'])
        if (a and a in kx) or (b and len(b)>12 and b in ky):
            r=re.sub(r"\s*\(?(Relevé|Relevée|Erreur|Erreurs|Point)[^.;:]*(rédacteur|relecteur)[^.;:)]*[.;:)]?\s*",' ',c['raison']).strip()
            r=re.sub(r"\s*\([^()]*(rédacteur|relecteur)[^()]*\)",'',r); r=' '.join(p for p in re.split(r'(?<=[.;])\s+',r) if not re.search('rédacteur|relecteur',p)).rstrip(' ;')
            if r and r[-1] not in '.»)?!': r+='.'
            if r and r not in R: R.append(r)
    return R[:3]
def fichier(cle,o,f,L):
    a=open(o,encoding='utf8').read();b=open(f,encoding='utf8').read(); out=[]
    for x,y,i in paires(a,b):
        for p,q in reduit(x,y):
            if K(p)==K(q) and N(p)==N(q): continue
            out.append((lieu(a,i) if cle=='c' else 'Diagramme',p,q,raisons(x,y,L)))
    return out
G=collections.OrderedDict(); nb=0
FC={os.path.basename(f):f for f in glob.glob(D+'poses/cours/*.html')}
for b in cat['blocs']:
    for t in b['themes']:
        nums={p['diagramme'][:-5].split('-')[0] for p in t['paires']}; E=[]
        for nn in sorted(nums):
            for n,f in FC.items():
                if n.split('-')[0]!=nn or ('la-synthese' in n)!=(any('synthese' in p['diagramme'] for p in t['paires'])): continue
                o='/home/claude/dem-c/recu/'+n; o=o if os.path.exists(o) else D+'cours/'+n
                E+=fichier('c',o,f,par['cours:'+('106' if 'la-synthese' in n else nn)]); FC=dict(FC); 
        for p in t['paires']:
            n=p['diagramme']; f=D+'poses/diagrammes/'+n
            if not os.path.exists(f): continue
            o='/home/claude/dem-d/recu/'+n; o=o if os.path.exists(o) else D+'diagrammes/'+n
            E+=[('Diagramme « '+p['titre']+' »',)+e[1:] for e in fichier('d',o,f,par['diag:'+n[:-5]])]
        if E: G.setdefault(b.get('titre') or b.get('nom'),[]).append((t.get('titre') or t.get('nom'),E)); nb+=len(E)
mj=json.load(open('/home/claude/corr/journal.json')); 
css="body{background:#0a0a0a;color:#e8e8e8;font:17px/1.55 Georgia,serif;margin:0;padding:32px 20px}main{max-width:860px;margin:auto}h1{color:#d3ae6a;font-weight:500}details.b{border-top:1px solid #333;padding:14px 0}details.b>summary{font-size:23px;color:#d3ae6a;cursor:pointer}details.t{margin:10px 0 10px 14px}details.t>summary{cursor:pointer;font-size:18px}summary i{color:#8a8a8a;font-style:normal;font-size:15px}article{padding:14px 0;border-bottom:1px solid #222}.o{color:#d3ae6a;font-size:15px}p{margin:6px 0}.a{color:#9a9a9a}s{color:#c9a0a0;text-decoration-color:#a06060}b{color:#fff;font-weight:600}.r{font-style:italic;color:#b5b5b5;font-size:15px}"
H=[]
for b,T in G.items():
    n=sum(len(e) for _,e in T); H.append(f'<details class="b"><summary>{html.escape(b)} <i>· {n}</i></summary>')
    for t,E in T:
        H.append(f'<details class="t"><summary>{html.escape(t)} <i>· {len(E)}</i></summary>')
        for o,p,q,r in E:
            x,y=marque(p.replace("'",'’'),q.replace("'",'’')); H.append(f'<article><p class="o">{html.escape(o)}</p>'+(f'<p class="a">Avant : {x}</p>' if p else '')+(f'<p>{"Après" if p else "Ajout"} : {y}</p>' if q else '<p>Supprimé.</p>')+(f'<p class="r">{html.escape(" ".join(r).replace("'",'’'))}</p>' if r else '')+'</article>')
        H.append('</details>')
    H.append('</details>')
open('/home/claude/abreges/corrections-des-cours.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Corrections des cours et des diagrammes</title><style>'+css+f'</style><main><h1>Corrections des cours et des diagrammes</h1><p>{nb} passages corrigés, rangés par bloc et par thème. Tout est prêt, rien n’est en ligne.</p>'+'\n'.join(H)+'</main></html>')
print(nb,{b:sum(len(e) for _,e in T) for b,T in G.items()}); sr=sum(1 for T in G.values() for _,E in T for e in E if not e[3]); print('sans raison',sr)
