import json, os, urllib.request
os.makedirs('recu', exist_ok=True)
out = {}
for d in ('2027-03-21', '2027-03-28', '2026-12-25', '2027-05-16', '2026-12-08', '2027-02-02', '2027-01-10'):
    q = urllib.request.Request(f'https://api.aelf.org/v1/messes/{d}/france', headers={'User-Agent': 'Lumen (lumenveritatis.net)'})
    j = json.load(urllib.request.urlopen(q, timeout=30))
    out[d] = [{'nom': m.get('nom'), 'lectures': [(l.get('type'), l.get('ref'), (l.get('titre') or '')[:60]) for l in m.get('lectures') or []]} for m in j.get('messes') or []]
json.dump(out, open('recu/structure.json', 'w'), ensure_ascii=False, indent=1)
