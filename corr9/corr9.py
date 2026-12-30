# Erreurs des cours et diagrammes trouvées en vérifiant l'appui des encadrés des 173 initiations (30 déc.). Repart des versions en ligne.
import glob,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def N(x):
    x=x.replace("'","’").replace('« ','«\u202f').replace(' »','\u202f»').replace(' :','\u00a0:')
    for c in ';!?': x=x.replace(' '+c,'\u202f'+c)
    return x
L=[
('c','105-','On accorde que les deux traditions passent par des rites qui opèrent vraiment. On distingue ce qu’ils opèrent :','On accorde que les deux traditions passent par des rites, et que chacune croit que les siens agissent vraiment. On distingue ce qu’elles en attendent :'),
('c','13-','Vers 520, Zorobabel refuse','Avant 520, Zorobabel refuse'),
('c','13-','<repere titre="Vers 520">Zorobabel refuse l’aide','<repere titre="Avant 520">Zorobabel refuse l’aide'),
('c','13-','<td>Vers 520</td><td>Zorobabel refuse l’aide','<td>Avant 520</td><td>Zorobabel refuse l’aide'),
('c','14-','Abraham accueille en plein jour, sous sa tente, un lieu de paix','Abraham accueille en plein jour, sous un arbre près de sa tente, un lieu de paix'),
('c','17-','celui de toute l’Église, qui se reconnaît tout entière pécheresse et appelée au retour.','celui de toute l’Église, dont les membres se reconnaissent tous pécheurs et appelés au retour.'),
('c','20-','l’union de tous les membres de l’Église, ceux qui sont en chemin sur la terre et ceux qui sont parvenus auprès de Dieu, dans le Christ ; elle fait','l’union dans le Christ de tous les membres de l’Église : ceux qui sont en chemin sur la terre, les défunts qui achèvent leur purification et ceux qui sont parvenus auprès de Dieu ; elle fait'),
('c','20-','L’union de tous les membres de l’Église, sur la terre et auprès de Dieu, dans le Christ ;','L’union dans le Christ de tous les membres de l’Église, sur la terre, au purgatoire et auprès de Dieu ;'),
('c','30-','où tous les sujets d’un roi étaient baptisés','où presque tous les sujets d’un roi étaient baptisés'),
('d','30-','où tous les sujets d’un roi étaient baptisés','où presque tous les sujets d’un roi étaient baptisés'),
('c','47-','Saint Thomas More, chancelier d’Angleterre, servit loyalement son roi Henri VIII pendant des années. Quand le roi exigea de lui un serment','Saint Thomas More servit loyalement son roi Henri VIII pendant des années, et fut son chancelier jusqu’en 1532. Quand le roi exigea ensuite de lui un serment'),
('c','49-','c’est-à-dire la veille du repas pascal,','c’est-à-dire quelques heures avant le repas pascal du soir,'),
('c','49-','alors que saint Jean place la mort de Jésus la veille de ce repas, à l’heure des agneaux.','alors que saint Jean place la mort de Jésus l’après-midi qui précède ce repas, à l’heure des agneaux.'),
('c','49-','Jean place la mort de Jésus la veille de ce repas. C’est','Jean place la mort de Jésus l’après-midi qui précède ce repas. C’est'),
('c','49-','Le prêtre m’a pardonné, puis m’a demandé de dire trois Je vous salue Marie. Si je suis pardonnée','Le prêtre m’a demandé de dire trois Je vous salue Marie, puis il m’a donné l’absolution. Si je suis pardonnée'),
('c','52-','Selon l’enseignement commun, Dieu donne au pécheur croyant','Selon l’enseignement le plus commun des théologiens, Dieu donne au pécheur croyant'),
('c','55-','Marcellin tranche contre les donatistes, et des lois impériales les frappent.','Marcellin tranche contre les donatistes, et de nouvelles lois impériales les frappent.'),
('c','55-','Augustin, d’abord opposé à toute contrainte, a fini par approuver l’intervention du pouvoir impérial.','Augustin, d’abord opposé à toute contrainte, avait fini, dès 408, par approuver l’intervention du pouvoir impérial.'),
('c','63-','comme Raphaël pour Tobie et l’ange','comme Raphaël pour Tobit et Sara, et l’ange'),
('d','63-','comme Raphaël celles de Tobie.','comme Raphaël celles de Tobit et de Sara.'),
('c','71-','Le pardon et l’appel à une vie nouvelle sont donnés dans la même phrase.','Le pardon et l’appel à une vie nouvelle sont donnés dans la même réponse.'),
('c','97-','Les pénitents ne doivent pas porter d’armes offensives, sauf pour défendre l’Église ou leur patrie. Ils','Les pénitents ne doivent pas porter d’armes offensives ; en 1289, le pape Nicolas IV admettra une exception pour défendre l’Église ou leur patrie. Ils'),
('c','97-','ils ne portent pas d’armes offensives, sauf pour défendre l’Église ou leur patrie, et ne prêtent pas','ils ne portent pas d’armes offensives et ne prêtent pas'),
]
T={};J=[]
for k,p,a,b in L:
    d={'d':'diagrammes','c':'cours'}[k]; f=glob.glob(f'enligne/{d}/{p}*'); assert len(f)==1,(p,f); f=f[0]
    s=T.setdefault(f,open(f).read()); n=0
    for v in (a,N(a)):
        if v in s: n=s.count(v); T[f]=s.replace(v,N(b)); break
    print(n,p,k,a[:70]); J.append(dict(fichier=os.path.basename(f),sorte=d,avant=a,apres=b,n=n))
json.dump(J,open('journal.json','w'),ensure_ascii=False,indent=1)
for f,s in T.items():
    if s!=open(f).read(): open(f.replace('enligne','poses'),'w').write(s)
