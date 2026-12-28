import json,glob,re,html,os,collections,sys
def nt(s):
    s=html.unescape(re.sub('<[^>]+>','',s)); return ' '.join(s.replace('’',"'").replace('\u202f',' ').replace('\xa0',' ').split())
T={};J=collections.defaultdict(list); r=collections.Counter()
for f in glob.glob('corr/*.json'):
    for x in json.load(open(f)):
        if str(x.get('cible','')).startswith('cours:'): J[x['cible'][6:]].append((nt(x['avant']),nt(x['apres']),x.get('raison','')))
os.makedirs('corrections-par-cours',exist_ok=True)
for n,L in J.items(): open(f'corrections-par-cours/{n}.txt','w').write('\n\n'.join(f'FAUX : {x}\nJUSTE : {y}\nRAISON : {z}' for x,y,z in L))
for n,L in J.items():
    t=nt(' '.join(open(g).read().replace(' .','.').replace(' ,',',') for g in glob.glob(f'cours/{n}/[0-9]*.txt')))
    for av,ap,_ in L: r['ancien' if av in t and ap not in t else 'corrigé' if ap in t else 'indét']+=1
print(r,len(J))
