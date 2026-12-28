#!/usr/bin/env python3
"""verifcorr.py NOM : vérifie corr/NOM.json (chaque « avant » existe bien, n fois, dans sa cible).
verifcorr.py NOM --poser [--sauf 3,7] : pose dans l'abrégé les corrections de cible « abrege » (réservé à l'IA principale)."""
import json,re,sys,os,glob
D='/home/claude/abreges/'; nom=sys.argv[1]; k=nom.split('-')[0]; J=json.load(open(D+f'corr/{nom}.json',encoding='utf8')); T={}
def chemin(c):
    if c=='abrege': return D+nom+'.source.html'
    if c.startswith('cours:'): return D+f'contenus/{c[6:]}.html'
    if c=='diagramme': return D+f'diagrammes/{nom}.html'
    if c=='audio':
        g=glob.glob('/home/claude/lumen/contenu/audios-textes/'+{'105-la-synthese':'106-la-synthese'}.get(nom,nom)+'*.txt'); return g[0] if g else None
    raise SystemExit('cible inconnue : '+c)
def motif(a):
    p=re.sub(r'(?:\\ |\\\n|\s)+',r'(?:\\s|&nbsp;|&#8239;|&#160;)+',re.escape(a)); return p.replace("’","'").replace("\\'","'").replace("'","(?:’|')")
poser='--poser' in sys.argv; sauf=set()
if '--sauf' in sys.argv: sauf={int(x) for x in sys.argv[sys.argv.index('--sauf')+1].split(',')}
bad=0
for i,c in enumerate(J,1):
    for q in('cible','ou','avant','apres','raison'):
        if q not in c: print(i,'champ manquant',q); bad+=1
    p=chemin(c['cible'])
    if not p or not os.path.exists(p): print(i,'fichier absent pour',c['cible']); bad+=1; continue
    if p not in T: T[p]=open(p,encoding='utf8').read()
    n=len(re.findall(motif(c['avant']),T[p])); v=c.get('n',1)
    if poser and (i in sauf or c['cible']!='abrege'): continue
    if n!=v: print(f'{i} [{c["cible"]}] trouvé {n} fois au lieu de {v} : {c["avant"][:90]}'); bad+=1
    elif poser: T[p]=re.sub(motif(c['avant']),lambda m:c['apres'],T[p])
if poser:
    p=chemin('abrege'); open(p,'w',encoding='utf8').write(T[p]) if p in T else None
print(len(J),'corrections,',bad,'à revoir'); sys.exit(1 if bad else 0)
