import re,sys,html
for a in sys.argv[1:]:
    k,q=a.split('::'); n,i=k.split('/'); t=open(f'poses/contenus/{n}.html',encoding='utf8').read() if __import__('os').path.exists(f'poses/contenus/{n}.html') else open(f'contenus/{n}.html').read()
    C=re.findall(r'<cours .*?</cours>',t,re.S)[int(i)-1]; print('##',a)
    L=re.split(r'(?=<lecon )',C)
    for j,l in enumerate(L):
        x=re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',l))).replace('’',"'")
        for m in list(re.finditer(q,x,re.I))[:4]: print(f'   L{j} …'+x[max(0,m.start()-190):m.end()+150]+'…')
