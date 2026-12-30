import json,urllib.request
t=urllib.request.urlopen(urllib.request.Request('https://lumenveritatis.net/memoriser.html',headers={'User-Agent':'Mozilla/5.0'})).read().decode()
n=json.load(open('notes.json',encoding='utf-8'))
ok=sum(1 for x in n if x in t or json.dumps(x,ensure_ascii=False)[1:-1] in t)
print('NOTES EN LIGNE :',ok,'/',len(n),'poids',len(t))
