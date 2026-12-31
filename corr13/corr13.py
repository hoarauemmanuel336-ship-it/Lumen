# corr13 : trois petites suites ajoutées aux cours, demandées par Emmanuel (« fais les », 31 déc. 2026). usage : corr13.py DOSSIER (versions EN LIGNE de 26, 33, 57)
# Sources : Augustin, Sermon 356, 3 et 11 (trad. Hill, New City Press) ; Dreyfus, Cour de cassation, 12 juillet 1906 (ministère de la Justice, Élysée) ; frère Luc Dochier, Église d'Algérie, « Les 19 martyrs », et Avvenire (médecin, arrivé en 1946).
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__))
L=[('57-laics-et-vie-consacree',"étaient des trappistes de l’abbaye Notre-Dame de l’Atlas. ","étaient des trappistes de l’abbaye Notre-Dame de l’Atlas. L’un d’eux, frère Luc Dochier, médecin, arrivé en 1946, soignait les gens du village. "),
('33-l-eglise-contemporaine',"Les gouvernements de « défense républicaine », à partir de 1899, reprennent la lutte.","Les gouvernements de « défense républicaine », à partir de 1899, reprennent la lutte. Dreyfus n’est reconnu innocent par la Cour de cassation qu’en 1906."),
('26-saint-augustin',"donne le résultat de l’enquête. Augustin passe en revue ses clercs, presque un par un, et dit ce que chacun a fait de ses biens. ","donne le résultat de l’enquête : Augustin a trouvé ses clercs tels qu’il les voulait (<i>Sermon</i> 356, 3). Il les passe en revue, presque un par un, et dit ce que chacun a fait de ses biens. Quelques-uns ont encore un partage à régler avec leur famille. "),
('26-saint-augustin',"Puis l’évêque fixe la règle pour l’avenir.","Quant aux enfants de Januarius, ils se sont partagé l’argent à parts égales (<i>Sermon</i> 356, 11). Puis l’évêque fixe la règle pour l’avenir.")]
V=lambda s:s.replace('\u00a0',' ').replace('\u202f',' '); T={}; J=[]
def N(x):
    for c in ';!?%': x=x.replace(' '+c,'\u202f'+c)
    return x.replace(' :','\u00a0:').replace('« ','«\u202f').replace(' »','\u202f»')
for f,a,b in L:
    s=T.setdefault(f,open(f'{D}/{f}.html',encoding='utf8').read()); v=V(s); n=v.count(a); assert n==1,(f,n,a); i=v.find(a)
    T[f]=s[:i]+N(b)+s[i+len(a):]; J.append(dict(fichier=f,avant=a,apres=b))
os.makedirs(H+'/poses/cours',exist_ok=True)
for f,s in T.items(): open(f'{H}/poses/cours/{f}.html','w',encoding='utf8').write(s)
json.dump(J,open(H+'/journal.json','w'),ensure_ascii=False,indent=1); print(len(J),'ajouts,',len(T),'cours')
