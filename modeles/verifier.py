import sys,os,subprocess
g=sys.argv[1];D='/home/claude/abreges/modeles/';t=open(D+g+'.lecon.html').read()
s='<fichier sujet="Modèles">\n<cours titre="Modèles" sous-titre="'+g+'">\n<introduction><p>Modèle.</p></introduction>\n'+t+'\n</cours>\n</fichier>\n'
open('/tmp/mod-'+g+'.html','w').write(s)
r=subprocess.run(['python3','/home/claude/abreges/assembler.py','modele-'+g],env={**os.environ,'SRC':'/tmp/mod-'+g+'.html','VERIF':'1'});sys.exit(r.returncode)
