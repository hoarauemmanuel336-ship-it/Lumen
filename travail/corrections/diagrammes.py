import json,re,glob
D='/home/claude/dem-d/recu/'; O='/home/claude/corr/diagrammes/'; J=json.load(open('/home/claude/corr/journal.json')); T={}
def r(f,a,b,q,n=1):
    if f not in T: T[f]=open(D+f,encoding='utf8').read()
    p=re.sub(r'(?:\\ | |\xa0|\u202f)+','(?:[ \\\\xa0\\\\u202f\\\\n]|&nbsp;|&#8239;)+',re.escape(a)).replace("’","(?:’|')"); c=len(re.findall(p,T[f]))
    if c!=n: print('!!',f,c,a[:80]); return
    T[f]=re.sub(p,lambda m:b,T[f]); J.append(dict(ou='Diagramme « '+f[:-5]+' »',avant=a,apres=b,raison=q))
r('15-la-conquete-et-les-juges.html','Boaz devient lui-même la protection qu’il souhaitait pour elle.','Boaz devient lui-même la réponse à sa prière.','en Ruth 2:12, Boaz demande à Dieu de récompenser Ruth, déjà venue s’abriter sous ses ailes')
r('89-les-septieme-et-dixieme-commandements.html','d’une personne dont la vie est menacée de façon urgente et évidente','d’une personne dont la vie, ou un bien aussi essentiel que la vie, est menacée de façon urgente et évidente','la définition du cours ajoute « ou un bien aussi essentiel »')
r('85-le-quatrieme-commandement.html','L’Église a toujours refusé qu’un particulier tue un tyran de sa propre initiative.','Le concile de Constance a condamné en 1415 la thèse selon laquelle n’importe quel sujet peut tuer un tyran de sa propre initiative.','« a toujours refusé » allait plus loin que le cours')
r('84-le-decalogue-et-les-commandements-envers-dieu.html','la prière en son nom et une fête, le 3 janvier','la prière en son nom et une mémoire facultative, le 3 janvier','le 3 janvier est une mémoire facultative')
r('88-les-sixieme-et-neuvieme-commandements.html','puisque chaque cellule du corps est masculine ou féminine','puisque presque chaque cellule du corps en porte la marque','« chaque cellule » était trop absolu')
r('88-les-sixieme-et-neuvieme-commandements.html','Elle garde la joie liée à la personne aimée.','Cette modération garde la joie liée à la personne aimée.','« Elle » ne renvoyait à rien')
r('86-le-cinquieme-commandement-la-vie-humaine.html','C’est la condamnation la plus solennelle du concile Vatican II','C’est la seule condamnation solennelle du concile Vatican II','deux formules différentes dans le même diagramme ; le cours dit « la seule »')
r('86-le-cinquieme-commandement-la-vie-humaine.html','on ne les disperse pas et l’on n’en fait pas des objets ou des bijoux.','on ne les disperse pas et l’on n’en fait pas des objets ou des bijoux. Depuis 2023, l’autorité de l’Église peut permettre à une famille d’en garder une petite part dans un lieu significatif.','la précision de 2023 manquait')
r('87-la-bioethique.html','environ 99,9 % de','plus de 99 % de','chiffre trop fort')
for f,t in T.items(): open(O+f,'w',encoding='utf8').write(t)
json.dump(J,open('/home/claude/corr/journal.json','w'),ensure_ascii=False,indent=1); print(len(J))
