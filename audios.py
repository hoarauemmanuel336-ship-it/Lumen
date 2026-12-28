#!/usr/bin/env python3
"""audios.py : inscrit les corrections « audio » des corr/*.json dans documentation/audios-a-corriger.md (branche abreges), sans doublon. Se relance à volonté."""
import json,glob,os,re
D='/home/claude/abreges/'; DOC='/home/claude/lumen/documentation/audios-a-corriger.md'; TX='/home/claude/lumen/contenu/audios-textes/'
md=open(DOC,encoding='utf8').read()
N=lambda s:re.sub(r'[\s\u00a0\u202f]+',' ',s.replace("’","'")).strip()
def ty(s): 
    s=s.replace("'","’"); s=re.sub(r'« ?','« ',s); s=re.sub(r' ?»',' »',s); return re.sub(r' (?=[;:!?])',' ',s)
def motif(a): return re.sub(r'(?:\\ |\s|\\\u00a0|\\\u202f)+',r'\\s+',re.escape(a)).replace("’","'").replace("\\'","'").replace("'","(?:’|')")
i=md.index('## À corriger dans le texte seulement'); A,B=md[:i],md[i:]
def ajoute(bloc,nom,txt):
    t=f'### `{nom}`\n'
    if t in bloc:
        j=bloc.index(t)+len(t); k=bloc.find('\n### ',j); k=len(bloc) if k<0 else k
        return bloc[:k].rstrip('\n')+'\n\n'+txt+'\n'+bloc[k:]
    return bloc.rstrip('\n')+'\n\n'+t+'\n'+txt+'\n\n'
nv=nt=0
for f in sorted(glob.glob(D+'corr/*.json')):
    nom=os.path.basename(f)[:-5]; nom={'105-la-synthese':'106-la-synthese'}.get(nom,nom)
    for x in json.load(open(f,encoding='utf8')):
        if x['cible']!='audio': continue
        a,b=N(x['avant']),N(x['apres'])
        if a in N(A+B): continue
        T=open(TX+nom+'.txt',encoding='utf8').read(); m=re.search(motif(x['avant']),T); assert m,(nom,a)
        r=re.sub(r"\s*(?:Relevé|Erreur(?: \d)?) (?:par le|du) rédacteur,? confirmée?\s*[.:]?\s*",' ',x['raison']).strip()
        e=f'- [ ] Aujourd\'hui : {re.sub(r"\s+"," ",m.group(0))}\n  - Corrigé : {ty(b)}\n  - Raison : {ty(r)}'
        if a.lower()==b.lower() or a.startswith('**Psaumes'): B=ajoute(B,nom+'.txt',e); nt+=1
        else: A=ajoute(A,nom+'.txt',e); nv+=1
md=A.rstrip('\n')+'\n\n'+B
va=len(re.findall(r'^- \[ \]',A,re.M)); vb=len(re.findall(r'^- \[ \]',B,re.M))
md=re.sub(r'(voix) \(\d+\)',rf'\1 ({va})',md,count=1); md=re.sub(r'(texte seulement) \(\d+\)',rf'\1 ({vb})',md,count=1)
open(DOC,'w',encoding='utf8').write(md); print('ajoutées : voix',nv,', texte',nt,'; totaux',va,vb)
