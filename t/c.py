import json,re,urllib.request,gzip,html
from concurrent.futures import ThreadPoolExecutor
U='https://lumenveritatis.net/parcours/'
def get(u):
    r=urllib.request.Request(U+u,headers={'User-Agent':'Mozilla/5.0'})
    for k in range(3):
        try:
            x=urllib.request.urlopen(r,timeout=90);b=x.read()
            return (gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b).decode()
        except Exception as e: err=e
    return 'ERR '+str(err)
def mots(t): return len(re.sub(r'<[^>]+>',' ',html.unescape(t)).split())
def cours(s):
    i=s.find('<template id="contenu"');s=s[i:s.find('</template>',i)]
    o={}
    for m in re.finditer(r'<cours lettre="([^"]+)" titre="([^"]*)"(.*?)</cours>',s,re.S):
        b=m[3];L=[(l[1],mots(l[2])) for l in re.finditer(r'<le[cç]on[^>]*titre="([^"]*)"[^>]*>(.*?)</le[cç]on>',b,re.S)]
        o[m[1]]=dict(titre=m[2],mots=mots(b),lecons=L)
    return o
d=json.load(open('t/diagrammes.json'));P=[]
for b in d['blocs']:
    for t in b['themes']:
        for p in t['paires']: P.append((t['n'],t['titre'],p))
import glob
somm=json.load(open('t/somm.json'));F={k.split('-')[0]:k for k in somm}
with ThreadPoolExecutor(6) as ex:
    C=dict(zip(F,ex.map(lambda k:cours(get('cours/'+k)),F.values())))
    A=list(ex.map(lambda x:cours(get('abreges/'+x[2]['abrege'])),P))
out=[]
for (n,t,p),a in zip(P,A):
    c=C.get(n,{});x0=p.get('cours') or '';l=x0.replace(',',' ').split() if isinstance(x0,str) else x0
    cc=list(c.values()) if x0=='*' else [c[x] for x in l if x in c]
    out.append(dict(n=n,theme=t,titre=p['titre'],cours=p['cours'],ini=sum(x['mots'] for x in a.values()),demande=len(l),nc=len(cc),li=sum(len(x['lecons']) for x in a.values()),lc=sum(len(x['lecons']) for x in cc),app=sum(x['mots'] for x in cc),a=a if n in('104','105') else None,c=cc if n in('104','105') else None))
json.dump(out,open('resultats.txt','w'),ensure_ascii=False)
