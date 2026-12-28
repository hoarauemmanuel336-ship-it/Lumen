import json,sys
J=json.load(open(f'/home/claude/abreges/corr/{sys.argv[1]}.json',encoding='utf8')); q=sys.argv[2] if len(sys.argv)>2 else ''
for i,c in enumerate(J,1):
    if q and not c['cible'].startswith(q): continue
    a,b=c['avant'],c['apres']
    p=0
    while p<min(len(a),len(b)) and a[p]==b[p]: p+=1
    s=0
    while s<min(len(a),len(b))-p and a[-1-s]==b[-1-s]: s+=1
    if a[p:len(a)-s].lower()==b[p:len(b)-s].lower(): maj=globals().get('maj',0)+1; continue
    p=max(0,p-25); 
    print(f"{i} [{c['cible']}{'×'+str(c['n']) if c.get('n',1)>1 else ''}|{c.get('gravite','')[:3]}] {c['ou']}\n  - {a[p:len(a)-s]}\n  + {b[p:len(b)-s]}\n  ? {c['raison'][:170]}")

print('majuscules seules :',globals().get('maj',0))
