import urllib.request
for n,x in (('07','Pendant la célébration du baptême'),('13','tant qu’il ne se repose en Toi'),('14','Saint Jean Chrysostome la développe')):
    try:
        t=urllib.request.urlopen(urllib.request.Request(f'https://lumenveritatis.net/parcours/essais/essais-{n}.html',headers={'User-Agent':'Mozilla/5.0'})).read().decode()
        print('ESSAI',n,x in t,len(t))
    except Exception as e: print('ESSAI',n,e)
