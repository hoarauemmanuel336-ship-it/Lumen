#!/usr/bin/env python3
"""reprendre.py NOM espece titre… : reprend au coffre par une branche demande/NOM, dans /home/claude/rep-NOM/recu"""
import sys,os,json,subprocess,time
nom,e,t=sys.argv[1],sys.argv[2],sys.argv[3:]; W='/home/claude/rep-'+nom; L='/home/claude/lumen'
sh=lambda *a:subprocess.run(a,check=True,capture_output=True)
sh('git','-C',L,'worktree','add','--detach','-f',W,'abreges'); os.makedirs(W+'/demande',exist_ok=True)
json.dump({'espece':e,'titres':t},open(W+'/demande/demande.json','w'),ensure_ascii=False); b='demande/'+nom
sh('git','-C',W,'checkout','-q','-b',b); sh('git','-C',W,'add','-f','demande'); sh('git','-C',W,'-c','user.name=Claude','-c','user.email=noreply@anthropic.com','commit','-qm','[skip netlify] Vérification au coffre : '+nom); sh('git','-C',W,'push','-q','origin',b)
h=subprocess.check_output(['git','-C',W,'rev-parse','HEAD'],text=True).strip()
for _ in range(60):
    time.sleep(8); subprocess.run(['git','-C',W,'fetch','-q','origin',b]); n=subprocess.check_output(['git','-C',W,'rev-parse','FETCH_HEAD'],text=True).strip()
    if n!=h: sh('git','-C',W,'reset','-q','--hard','FETCH_HEAD'); print(nom,len(os.listdir(W+'/recu')),'reçus'); print(open(W+'/recu/fiches.json').read()[:300]); break
else: print(nom,'pas de réponse')
