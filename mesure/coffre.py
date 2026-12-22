import sys,json,collections,hashlib,gzip,tempfile,os,concurrent.futures
sys.path.insert(0,'.github/coffre')
from coffre import aws,recoit,COFFRE
d=json.loads(aws('s3api','list-objects-v2','--bucket',COFFRE,'--output','json',capture=True))
c=collections.Counter();n=collections.Counter()
for o in d['Contents']: k=o['Key'].split('/')[0];c[k]+=o['Size'];n[k]+=1
for k,v in c.most_common(): print(f'{k:16}{n[k]:7} fichiers {v/1e6:9.1f} Mo')
print('TOTAL',sum(n.values()),f'{sum(c.values())/1e6:.0f} Mo')
s=json.load(open('parcours/cours-sommaire.json'))
def f(x):
    t=tempfile.mktemp();recoit('cours/'+x,t);b=open(t,'rb').read();os.unlink(t)
    if b[:2]==b'\x1f\x8b': b=gzip.decompress(b)
    return x,hashlib.sha256(b).hexdigest()==s[x]['empreinte']
with concurrent.futures.ThreadPoolExecutor(8) as ex: r=list(ex.map(f,s))
print('COURS conformes au sommaire :',sum(o for _,o in r),'sur',len(r),[x for x,o in r if not o])
