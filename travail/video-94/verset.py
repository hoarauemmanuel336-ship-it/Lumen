import json,sys,re
b=json.load(open('/home/claude/lumen/contenu/bible.json'))
L={x['nom']:x for x in b['data']}
def get(ref):
    m=re.match(r'(.+) (\d+):(\d+)(?:-(\d+))?$',ref); nom,c,v1,v2=m.group(1),int(m.group(2)),int(m.group(3)),m.group(4)
    v2=int(v2) if v2 else v1
    ch=[x for x in L[nom]['chapitres'] if x['n']==c][0]
    return ' '.join(x['t'] for x in ch['versets'] if v1<=x['v']<=v2)
for r in sys.argv[1:]: print(f'{r}: {get(r)}\n')
