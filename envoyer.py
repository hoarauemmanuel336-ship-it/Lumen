#!/usr/bin/env python3
"""envoyer.py NOM espece:motif… : prépare et pousse une branche envoi/NOM (jamais main), un sous-dossier par espèce."""
import sys,os,glob,json,shutil,subprocess
D='/home/claude/abreges/'; L='/home/claude/lumen'; nom=sys.argv[1]; W='/home/claude/env-'+nom
sh=lambda *a,**k:subprocess.run(a,check=True,**k)
sh('git','-C',L,'worktree','add','--detach','-f',W,'site-initiations'); E=[]
SRC={'abrege':('abreges',lambda n:D+n),'cours':('cours',lambda n:D+'poses/cours/'+n),'diagramme':('diagrammes',lambda n:D+'poses/diagrammes/'+n)}
LISTE=json.load(open(D+'envois.json'))
for x in sys.argv[2:]:
    e,lot=x.split(':'); d,src=SRC[e]; os.makedirs(f'{W}/envoi/{d}',exist_ok=True)
    for n in (LISTE[e][lot] if lot in LISTE[e] else [lot]):
        shutil.copy(src(n),f'{W}/envoi/{d}/{n}'); E.append({'fichier':f'{d}/{n}','espece':e})
json.dump({'entrees':E},open(W+'/envoi/envoi.json','w'),ensure_ascii=False,indent=1)
sh('git','-C',W,'checkout','-q','-b','envoi/'+nom); sh('git','-C',W,'add','-f','envoi')
sh('git','-C',W,'-c','user.name=Claude','-c','user.email=noreply@anthropic.com','commit','-qm',f'[skip netlify] Envoi au coffre : {nom} ({len(E)} fichiers)')
sh('git','-C',W,'push','-q','origin','envoi/'+nom); print(nom,len(E),'fichiers poussés')
