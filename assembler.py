#!/usr/bin/env python3
"""python3 /home/claude/abreges/assembler.py NOM   (NOM.source.html -> NOM.html)
Vérifie chaque {Référence|texte} mot pour mot contre la Chérubin, contrôle la structure, assemble."""
import re,sys,glob,subprocess,os
os.chdir('/home/claude/abreges'); nom=sys.argv[1]
S=glob.glob('/root/.claude/skills/synced/*/cours-html')[0]; B={}
# La Chérubin de relais-images (accordée au site) passe avant la copie du compte, qui peut avoir du retard. Un verset en vers tient sur plusieurs lignes.
CH=glob.glob('/home/claude/relais-images/ia/skills/bible/cherubin/*.txt') or glob.glob('/root/.claude/skills/synced/*/bible/cherubin/*.txt')
for f in CH:
    cur=None; V={}
    for l in open(f,encoding='utf8'):
        l=l.strip()
        if l.startswith('##'): cur=None; continue
        m=re.match(r'((?:\d )?[A-ZÉ][^\d]*? \d+:\d+\w*) (.*)',l)
        if m: cur=m[1]; V[cur]=m[2]
        elif cur and l: V[cur]+=' '+l
    for k,t in V.items(): B[k]=B[k.replace('Psaumes ','Psaume ')]=B[k.replace('Actes des Apôtres ','Actes ')]=t
def norm(s):  # les guillemets changent de niveau à l'intérieur d'une citation (« » devient “ ”) : on compare sans eux
    s=re.sub(r'[«»“”‘]','',s.replace("'", '’').replace('\u00a0',' ').replace('\u202f',' ')); s=re.sub(r'’(?![A-Za-zÀ-ÿŒœ])','',s)
    return re.sub(r' ([.,])',r'\1',re.sub(r'\s+',' ',s)).strip()
s=open(os.environ.get('SRC') or nom+'.source.html',encoding='utf8').read(); err=[]; n=0
def texte(r):
    m=re.match(r'(.+ \d+:)(\d+)(?:-(\d+))?$',r); 
    if not m: return None
    a=int(m[2]); b=int(m[3] or a); v=[B.get(m[1]+str(i)) for i in range(a,b+1)]
    return None if None in v else ' '.join(v)
def c(m):
    global n; n+=1; t=texte(m[1])
    if t is None: err.append('référence inconnue : '+m[1])
    elif re.search('[«»]',m[2]): err.append(f'{m[1]} : dans une citation, les paroles rapportées prennent “ ” et non « »')
    elif norm(m[2]) not in norm(t): err.append(f'VERSET FAUX {m[1]} : {m[2]}\n   Chérubin : {t}')
    return f'<i>« {m[2]} »</i> <b>{m[1]}</b>'
out=re.sub(r'\{([^|{}]+)\|([^}]*)\}',c,s)
for i,l in enumerate(re.findall(r'<lecon .*?</lecon>',out,flags=re.S),1):
    o=len(re.findall('<li>',re.search('<objectifs>.*?</objectifs>',l,flags=re.S)[0])); j=l.count('<je-sais'); e=l.count('<exercice ')
    if o!=j: err.append(f'leçon {i} : {o} objectifs, {j} « Je sais »')
    for x in re.findall(r'<je-sais exercices="([^"]*)"',l):
        if any(int(k)>e or int(k)<1 for k in x.split()): err.append(f'leçon {i} : exercice {x} absent')
if '—' in out or '–' in out: err.append('tiret long dans le texte')
if '<libre' in out: err.append('zone libre : à éviter')
if err: print('\n'.join(err)); sys.exit(1)
if os.environ.get('VERIF'): print(n,'versets justes, structure bonne'); sys.exit(0)
tmp='/tmp/'+nom+'.contenu.html'; open(tmp,'w',encoding='utf8').write(out)
r=subprocess.run(['python3',S+'/moteur/assembler.py',tmp,nom+'.html'],capture_output=True,text=True); print(r.stdout,r.stderr)
corps=' '.join(re.findall(r'<partie.*?</partie>',out,flags=re.S)); print(n,'versets justes ;',len(re.sub('<[^>]+>',' ',corps).split()),'mots de corps ;',len(re.sub('<[^>]+>',' ',out).split()),'en tout'); sys.exit(r.returncode)
