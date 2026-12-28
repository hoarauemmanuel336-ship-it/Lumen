#!/usr/bin/env python3
"""rafraichir.py : refait cours/NN/*.txt, les plans et diagrammes/*.txt à partir des versions corrigées (poses/), sans changer les noms ni la répartition des paires."""
import re,glob,os,html,sys
SEULS=set(sys.argv[1:])
D='/home/claude/abreges/'
at=lambda s,a:html.unescape((re.search(a+r'="([^"]*)"',s) or [0,''])[1])
nu=lambda s:re.sub(r'[ \t]+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
pl=lambda s:re.sub(r'\s+',' ',nu(s))
def ecrire(f,t):
    open(f+'.neuf','w',encoding='utf8').write(t); os.replace(f+'.neuf',f)
for src in sorted(glob.glob(D+'poses/contenus/*.html')):
    k=os.path.basename(src)[:-5]
    if SEULS and k not in SEULS: continue
    if not os.path.isdir(D+'cours/'+k): print('sans dossier',k); continue
    t=open(src,encoding='utf8').read(); P=[]
    for i,c in enumerate(re.findall(r'<cours .*?</cours>',t,flags=re.S),1):
        x=c
        for b,a in(('lecon','titre'),('commencer','question'),('partie','titre'),('definition','terme'),('mot','terme'),('repere','titre'),('carte','titre'),('exercice','nom')):
            x=re.sub(rf'<{b} [^>]*>',lambda m:f'\n[{b}] '+at(m[0],a)+'\n',x)
        x=re.sub(r'<(attention|retenir|exemple|essentiel|corrige|bilan|verifie|autoevaluation|exercices|objectifs|prerequis)[^>]*>',lambda m:f'\n[{m[1]}] ',x)
        x=re.sub(r'<style.*?</style>','',x,flags=re.S); x=re.sub(r'</t[dh]>',' | ',x)
        x='\n'.join(l.strip() for l in nu(x).split('\n') if l.strip()); ti=at(c[:600],'titre')
        f=f'{D}cours/{k}/{i:02}.txt'; assert os.path.exists(f),f
        ecrire(f,ti+'\n'+x+'\n')
        P.append(f'\n##### COURS {i} : {ti}   (texte entier : {k}/{i:02}.txt)')
        for j,l in enumerate(re.findall(r'<lecon .*?</lecon>',c,flags=re.S),1):
            P.append(f"\n--- {i}.{j} {at(l[:900],'titre')}\nQuestion : {at((re.search('<commencer[^>]*>',l) or [''])[0],'question')}\nParties : "+' | '.join(at(m,'titre') for m in re.findall(r'<partie [^>]*>',l)))
            for b,q in(('retenir','À retenir'),('attention','Attention')): P+= [f'{q} : {pl(m)}' for m in re.findall(rf'<{b}>(.*?)</{b}>',l,flags=re.S)]
            P.append('Essentiel : '+pl((re.search(r'<essentiel>(.*?)</essentiel>',l,flags=re.S) or ['',''])[1]))
    plan='\n'.join(P); ecrire(f'{D}cours/{k}/plan.txt',plan)
    bl=[p for p in re.split(r'\n(?=##### COURS )',plan) if p.startswith('#####')]
    for pp in glob.glob(f'{D}cours/{k}/plan-*.txt'):
        n=[int(z) for z in re.findall(r'^##### COURS (\d+) ',open(pp,encoding='utf8').read(),flags=re.M)]
        if n: ecrire(pp,'\n\n'.join(bl[z-1] for z in n))
        else: print('plan sans cours',pp)
for p in ([] if SEULS else glob.glob(D+'poses/diagrammes/*.html')):
    t=re.sub(r'<(style|script).*?</\1>','',open(p,encoding='utf8').read(),flags=re.S)
    x='\n'.join(l.strip() for l in nu(re.sub(r'</?(p|div|h\d|li|section|button|br|tr)[^>]*>','\n',t)).split('\n') if l.strip())
    ecrire(D+'diagrammes/'+os.path.basename(p)[:-5]+'.txt',x)
print('refait')
