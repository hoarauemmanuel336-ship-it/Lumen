#!/usr/bin/env python3
"""matiere.py COURS.html | DIAGRAMME.html… : prépare la matière des rédacteurs (cours/NN/plan.txt, 01.txt… ; diagrammes/NOM.txt)."""
import re,sys,glob,subprocess,os,html,shutil
D='/home/claude/abreges/'; S=glob.glob('/root/.claude/skills/synced/*/cours-html')[0]
at=lambda s,a:html.unescape((re.search(a+r'="([^"]*)"',s) or [0,''])[1])
nu=lambda s:re.sub(r'[ \t]+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()
pl=lambda s:re.sub(r'\s+',' ',nu(s))
def cours(p):
    n=os.path.basename(p); k=n.split('-')[0]; os.makedirs(D+'cours/'+k,exist_ok=True); shutil.copy(p,D+'cours/'+n); os.makedirs(D+'contenus',exist_ok=True); tmp=D+f'contenus/{k}.html'
    subprocess.run(['python3',S+'/moteur/assembler.py','--extraire',p,tmp],check=True,capture_output=True)
    t=open(tmp,encoding='utf8').read(); P=[]; tot=0
    for i,c in enumerate(re.findall(r'<cours .*?</cours>',t,flags=re.S),1):
        x=c
        for b,a in(('lecon','titre'),('commencer','question'),('partie','titre'),('definition','terme'),('mot','terme'),('repere','titre'),('carte','titre'),('exercice','nom')):
            x=re.sub(rf'<{b} [^>]*>',lambda m:f'\n[{b}] '+at(m[0],a)+'\n',x)
        x=re.sub(r'<(attention|retenir|exemple|essentiel|corrige|bilan|verifie|autoevaluation|exercices|objectifs|prerequis)[^>]*>',lambda m:f'\n[{m[1]}] ',x)
        x=re.sub(r'<style.*?</style>','',x,flags=re.S); x=re.sub(r'</t[dh]>',' | ',x)
        x='\n'.join(l.strip() for l in nu(x).split('\n') if l.strip())
        ti=at(c[:600],'titre'); open(f'{D}cours/{k}/{i:02}.txt','w',encoding='utf8').write(ti+'\n'+x+'\n'); tot+=len(x.split())
        P.append(f'\n##### COURS {i} : {ti}   (texte entier : {k}/{i:02}.txt)')
        for j,l in enumerate(re.findall(r'<lecon .*?</lecon>',c,flags=re.S),1):
            P.append(f"\n--- {i}.{j} {at(l[:900],'titre')}\nQuestion : {at((re.search('<commencer[^>]*>',l) or [''])[0],'question')}\nParties : "+' | '.join(at(m,'titre') for m in re.findall(r'<partie [^>]*>',l)))
            for b,q in(('retenir','À retenir'),('attention','Attention')): P+= [f'{q} : {pl(m)}' for m in re.findall(rf'<{b}>(.*?)</{b}>',l,flags=re.S)]
            P.append('Essentiel : '+pl((re.search(r'<essentiel>(.*?)</essentiel>',l,flags=re.S) or ['',''])[1]))
    open(f'{D}cours/{k}/plan.txt','w',encoding='utf8').write('\n'.join(P)); print(k,i,'cours',tot,'mots ; plan',len(' '.join(P).split()))
def dia(p):
    n=os.path.basename(p); shutil.copy(p,D+'diagrammes/'+n); t=open(p,encoding='utf8').read()
    t=re.sub(r'<(style|script).*?</\1>','',t,flags=re.S); x='\n'.join(l.strip() for l in nu(re.sub(r'</?(p|div|h\d|li|section|button|br|tr)[^>]*>','\n',t)).split('\n') if l.strip())
    open(D+'diagrammes/'+n[:-5]+'.txt','w',encoding='utf8').write(x); print(n,len(x.split()))
for p in sys.argv[1:]: (dia if '/recu/' in p and 'diagramme' in p else cours)(p)
