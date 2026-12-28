#!/usr/bin/env python3
"""assemblecours.py : assemble chaque cours corrigé (poses/contenus/NN.html changé) en poses/cours/<nom d'origine>.html et vérifie qu'il ne diffère de l'original que par ses corrections."""
import glob,os,re,subprocess,sys,filecmp
from concurrent.futures import ThreadPoolExecutor
D='/home/claude/abreges/'; A='/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/cours-html/moteur/assembler.py'
os.makedirs(D+'poses/cours',exist_ok=True); [os.remove(f) for f in glob.glob(D+'poses/cours/*')]
def greffe(o,s):
    'le fichier en ligne garde son moteur : seul son contenu change'
    a=open(o,encoding='utf8').read(); b=open(s,encoding='utf8').read(); rx=re.compile(r'(<template id="contenu">)(.*?)(</template>)',re.S)
    assert len(rx.findall(a))==1==len(rx.findall(b)); c=rx.search(b)[2]; open(s,'w',encoding='utf8').write(rx.sub(lambda m:m[1]+c+m[3],a))
def un(f):
    nn=os.path.basename(f)[:-5]
    if filecmp.cmp(f,D+f'contenus/{nn}.html',False): return nn,'inchangé'
    o=[x for x in glob.glob(D+f'cours/{nn}-*.html')]
    if nn=='106': o=glob.glob(D+'cours/*la-synthese.html')
    if nn=='105': o=glob.glob(D+'cours/105-la-controverse.html')
    if len(o)!=1: return nn,'ORIGINAL ?',o
    if nn=='15': o=['/home/claude/dem-c/recu/15-les-livres-historiques.html']
    s=D+'poses/cours/'+os.path.basename(o[0]); r=subprocess.run(['python3',A,f,s],capture_output=True,text=True)
    if r.returncode: return nn,'ÉCHEC',r.stderr[-300:]
    greffe(o[0],s)
    a=open(o[0],encoding='utf8').read(); b=open(s,encoding='utf8').read()
    ka,kb=[set(re.findall(r'\bcle="([^"]+)"',x)) for x in(a,b)]; la,lb=[x.count('\n') for x in(a,b)]
    return nn,os.path.basename(s),len(b)-len(a),'clés ok' if ka==kb else ('CLÉS',len(ka-kb),len(kb-ka))
for f in sorted(glob.glob('/home/claude/corr/fini/*.html')):
    n=os.path.basename(f)
    if n[:2]=='15': continue
    o='/home/claude/dem-c/recu/'+n; s=D+'poses/cours/'+n; import shutil; shutil.copy(f,s); greffe(o,s)
    a,b=open(o,encoding='utf8').read(),open(s,encoding='utf8').read(); print(n,len(b)-len(a),set(re.findall(r'\bcle="([^"]+)"',a))==set(re.findall(r'\bcle="([^"]+)"',b)))
with ThreadPoolExecutor(2) as ex: R=list(ex.map(un,sorted(glob.glob(D+'poses/contenus/*.html'))))
print(len(R),'contenus ;',sum(len(r)>3 for r in R),'assemblés'); [print(r) for r in R if len(r)<4 or 'ok' not in str(r[3]) or abs(r[2])>8000]
