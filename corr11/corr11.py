# corr11 : erreurs des cours trouvées pendant le passage des fils (31 déc. 2026). usage : corr11.py DOSSIER, où DOSSIER contient les versions EN LIGNE des trois cours, reprises au coffre (demander.sh fils "32 55 68").
# Sources : Kulturkampf 1871-1887, cours 33/01 et DHM (lois de paix de 1886 et 1887, Léon XIII le 23 mai 1887). Père Hood : la vidéo vue en avril 2020, la réponse de Rome en août (National Catholic Register, NCR/CNS, août 2020). Irénée : même cours, plus haut.
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__))
L=[('32-l-eglise-a-l-epoque-moderne',"la lutte menée par Bismarck contre l’Église catholique en Allemagne dans les années 1870.","la lutte menée par Bismarck contre l’Église catholique en Allemagne, de 1871 à 1887."),
('32-l-eglise-a-l-epoque-moderne',"lutte menée de 1871 à la fin des années 1870 par l’État prussien","lutte menée de 1871 à 1887 par l’État prussien"),
('32-l-eglise-a-l-epoque-moderne',"lutte menée dans les années 1870 par l’État prussien","lutte menée de 1871 à 1887 par l’État prussien"),
('55-les-notes-de-l-eglise',"voulut excommunier les Asiates, et Irénée l’en dissuada.","voulut excommunier les Asiates, et Irénée lui écrivit pour l’en dissuader."),
('68-le-bapteme',"Il regarde la vidéo de son propre baptême, célébré en 1990 dans une paroisse de la banlieue de Detroit, et entend le diacre dire « nous te baptisons ». Il n’a donc jamais été baptisé.","Quelques mois plus tôt, il avait regardé la vidéo de son propre baptême, célébré en 1990 dans une paroisse de la banlieue de Detroit, et entendu le diacre dire « nous te baptisons ». Il comprend qu’il n’a jamais été baptisé.")]
V=lambda s:s.replace('\u00a0',' ').replace('\u202f',' '); T={}; J=[]
def N(x): return x.replace('« ','«\u202f').replace(' »','\u202f»')
for f,a,b in L:
    s=T.setdefault(f,open(f'{D}/{f}.html',encoding='utf8').read()); v=V(s); n=v.count(a); assert n==1,(f,n,a); i=v.find(a)
    T[f]=s[:i]+N(b)+s[i+len(a):]; J.append(dict(fichier=f,avant=a,apres=b))
os.makedirs(H+'/poses/cours',exist_ok=True)
for f,s in T.items(): open(f'{H}/poses/cours/{f}.html','w',encoding='utf8').write(s)
json.dump(J,open(H+'/journal.json','w'),ensure_ascii=False,indent=1); print(len(J),'corrections,',len(T),'cours')
