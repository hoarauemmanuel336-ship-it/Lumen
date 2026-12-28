import json,glob,re
C='/home/claude/abreges/cours/'; O='/home/claude/corr/cours/'; J=[]
F={x.split('/')[-1][:2]:x for x in glob.glob(C+'*.html')}
T={k:open(v,encoding='utf8').read() for k,v in F.items()}
def r(k,ou,a,b,n=1,quoi=''):
    p=re.sub(r'(?:\\ | |\xa0|\u202f)+','[ \xa0\u202f]+',re.escape(a)); c=len(re.findall(p,T[k]))
    if c!=n: raise SystemExit((k,ou,c,a[:90]))
    T[k]=re.sub(p,lambda m:b,T[k]); J.append(dict(ou='Cours, thème '+k+', '+ou,avant=a,apres=b,raison=quoi))
q="l’article sur la peine de mort a été ajouté en 1210, comme le dit déjà la leçon"
r('86','cours 8, leçon 4','En 1208, Innocent III a fait signer aux vaudois revenus à l’Église une profession de foi qui affirme que le pouvoir séculier peut','En 1208, Innocent III a fait signer aux vaudois revenus à l’Église une profession de foi. Dans sa forme reprise en 1210, elle affirme que le pouvoir séculier peut',1,q)
r('86','cours 8, leçon 4','<li>Elle affirme que le pouvoir séculier peut exercer','<li>Dans sa forme reprise en 1210, elle affirme que le pouvoir séculier peut exercer',1,q)
r('86','cours 8, leçon 4','Pourquoi, en 1208, un pape a fait reconnaître','Pourquoi Innocent III a fait reconnaître',1,q)
r('86','cours 8, leçon 4','et leur fait signer une profession de foi.</repere>','et leur fait signer une profession de foi, complétée en 1210 par un article sur la peine de mort.</repere>',1,q)
r('86','cours 8, leçon 4','Je sais restituer l’article de 1208 sur le pouvoir séculier','Je sais restituer l’article de cette profession sur le pouvoir séculier',1,q)
r('86','cours 8, bilan','La profession de foi des vaudois (1208) :','La profession de foi des vaudois (1208-1210) :',1,q)
q='la bulle « ordonnait » la torture, comme le disent la leçon elle-même et le diagramme'
r('86','cours 6, leçon 10','la torture autorisée contre les hérétiques','la torture ordonnée contre les hérétiques',1,q)
r('86','cours 6, leçon 10','(1252) l’autorisa contre les hérétiques','(1252) l’ordonna contre les hérétiques',1,q)
r('86','cours 8, leçon 7','« Très rares, sinon pratiquement inexistants » ne veut pas dire','« Assez rares, sinon même pratiquement inexistants » ne veut pas dire',1,'les guillemets portaient un résumé et non le texte officiel')
r('86','cours 6, leçon 13','<li>Les cendres ne se gardent pas à la maison, ne se partagent pas, ne se dispersent pas et ne deviennent pas des objets.</li>','<li>En règle générale, les cendres ne se gardent pas à la maison et ne se partagent pas ; elles ne se dispersent pas et ne deviennent pas des objets. Depuis 2023, l’autorité de l’Église peut permettre à une famille d’en garder une petite part dans un lieu significatif.</li>',1,'le résumé oubliait la précision de 2023, donnée dans la leçon')
q='en Ruth 2:12, Boaz demande à Dieu de récompenser Ruth, déjà venue s’abriter sous ses ailes'
r('15','cours 4','Boaz avait prié pour que Dieu protège Ruth ; elle lui fait comprendre qu’il peut être l’instrument de cette protection.','Boaz avait prié pour que Dieu récompense Ruth, venue s’abriter près de lui ; elle lui fait comprendre qu’il peut être l’instrument de cette récompense.',1,q)
r('15','cours 4 (corrigé)','Boaz a prié pour que Dieu protège Ruth ; Ruth lui demande de devenir lui-même l’instrument de cette protection, en l’épousant.','Boaz a prié pour que Dieu récompense Ruth, venue s’abriter sous ses ailes ; Ruth lui demande de devenir lui-même l’instrument de cette récompense, en l’épousant.',1,q)
r('15','cours 4','Boaz demande à Dieu de protéger Ruth, et c’est Boaz','Boaz demande à Dieu de récompenser Ruth, et c’est Boaz',1,q)
r('15','cours 4','l’aile de son manteau, celle qu’il avait souhaitée pour elle en priant le Dieu « sous les ailes de qui » elle s’était abritée.','l’aile de son manteau, après avoir prié pour elle le Dieu « sous les ailes de qui » elle s’était abritée.',1,q)
q='Ruth était comptée parmi les histoires irrégulières, alors que le cours 4 enseigne qu’elle est sans faute'
r('15','cours 2, leçon 16','Toutes ont une histoire irrégulière, et plusieurs sont étrangères à Israël.','Trois d’entre elles ont une histoire irrégulière, et plusieurs sont étrangères à Israël ; Ruth, elle, est sans reproche.',1,q)
r('15','cours 2, leçon 16 (corrigé)','Elles ont en commun une histoire irrégulière, et plusieurs sont étrangères : Rahab','Trois ont une histoire irrégulière, Ruth étant sans reproche, et plusieurs sont étrangères : Rahab',1,q)
q='la note du document romain dit que la part « pourrait » dépasser 80 %'
r('87','cours 2, leçon 6','la grande majorité des embryons produits meurent, plus de 80 % même dans les centres les plus avancés, et que','la grande majorité des embryons produits meurent, une part qui pourrait dépasser 80 % même dans les centres les plus avancés, et que',1,q)
r('87','cours 2, leçon 6','la grande majorité des embryons produits meurent, plus de 80 % selon <i>Dignitas personae</i>, ce qui','la grande majorité des embryons produits meurent, une part qui pourrait dépasser 80 % selon <i>Dignitas personae</i>, ce qui',1,q)
r('87','cours 2, leçon 11','« un enfant est toujours un don et jamais l’objet d’un contrat »','« un enfant est toujours un cadeau et jamais l’objet d’un contrat »',2,'le texte français du pape François dit « cadeau »')
r('87','cours 7, leçon 2','et remplace « ordinaires et extraordinaires » par « proportionnés et disproportionnés ».','et rapporte que certains préfèrent parler de moyens « proportionnés et disproportionnés » plutôt qu’« ordinaires et extraordinaires ».',1,'le document garde l’ancien vocabulaire et signale seulement une préférence')
q='chiffre trop fort : environ 99,6 % quand on compte toutes les différences'
r('87','cours 5, leçon 1','ont environ 99,9 % de leur ADN en commun','ont plus de 99 % de leur ADN en commun',1,q)
r('87','cours 5, leçon 1','partagent plus de 99,9 % de leur ADN','partagent plus de 99 % de leur ADN',3,q)
q='aucun texte cité ne montre l’Église faisant cette demande'
r('87','cours 6','Le débat reste ouvert entre les spécialistes, et l’Église demande qu’il se poursuive.','Le débat reste ouvert entre les spécialistes.',1,q)
r('87','cours 6','l’Église maintient son jugement prudent et demande que le débat se poursuive.','l’Église n’est pas revenue sur son jugement prudent, et le débat se poursuit entre spécialistes.',1,q)
r('90','cours 3, leçon 5','sauf ce qu’un prêtre apprend en confession, qui reste couvert par le secret du sacrement.','sauf ce qu’un clerc apprend dans son ministère au for interne, c’est-à-dire quand une conscience s’ouvre à lui : d’abord en confession, où le secret du sacrement est absolu, et aussi dans la direction spirituelle.',1,'le texte de 2023 excepte tout le « for interne », et non la seule confession')
q='Genèse 1:22 bénit les poissons et les oiseaux, non tous les animaux'
r('89','cours 4, leçon 5','<li>Les animaux sont des créatures de Dieu, qu’il a vues bonnes et bénies avant même la création de l’homme.</li>','<li>Les animaux sont des créatures de Dieu, qu’il a vues bonnes avant même la création de l’homme ; il a béni les poissons et les oiseaux.</li>',1,q)
r('89','cours 4, leçon 5 (titre)','<partie titre="Des créatures voulues et bénies">','<partie titre="Des créatures voulues et bonnes">',1,q)
r('89','cours 4, leçon 5 (objectif et « Je sais »)','des créatures voulues et bénies par Dieu','des créatures voulues par Dieu et bonnes à ses yeux',2,q)
q='la définition de la leçon ajoute « ou un bien aussi essentiel que la vie », que le résumé oubliait'
r('89','cours 1','d’une personne dont la vie est menacée de façon urgente et évidente, sans autre moyen','d’une personne dont la vie, ou un bien aussi essentiel que la vie, est menacée de façon urgente et évidente, sans autre moyen',1,q)
r('89','cours 1','quand la vie est en danger de façon urgente','quand la vie, ou un bien aussi essentiel, est en danger de façon urgente',1,q)
q='le cours 4 dit que la mère seule et ses enfants forment une vraie famille'
r('85','cours 1, leçon 4','Une mère seule et son enfant vivent un vrai lien familial, celui de la mère et de l’enfant, même si la famille n’a pas sa forme complète.','Une mère seule et ses enfants forment eux aussi une vraie famille, même si elle n’a pas sa forme complète, et on la soutient d’autant plus.',1,q)
r('85','cours 1, leçon 4 (corrigé)','La mère seule et son enfant vivent un vrai lien familial, celui de la mère et de l’enfant, mais la famille n’a pas sa forme complète,','La mère seule et son enfant forment une vraie famille, mais elle n’a pas sa forme complète,',1,q)
r('85','cours 5, leçon 10','Il refuse, en acceptant d’en porter les conséquences, et continue de faire ce que le bien commun demande','Il refuse, même si ce refus lui coûte, continue de faire ce que le bien commun demande, et peut défendre ses droits par des moyens justes',1,'la leçon dit « le plus souvent », et le citoyen garde le droit de se défendre')
q='la note de 2002 nomme aussi la justice sociale et la paix'
r('85','cours 5, leçon 7','la liberté d’éducation des parents, la liberté religieuse, entre autres.','la liberté d’éducation des parents, la liberté religieuse, une économie au service de la personne, la justice sociale et la paix, entre autres.',1,q)
r('85','cours 5, leçon 7','la liberté d’éducation, la liberté religieuse, entre autres.','la liberté d’éducation, la liberté religieuse, la justice sociale et la paix, entre autres.',1,q)
r('84','cours 2','saint Charles Borromée resta dans sa ville quand beaucoup de notables l’avaient fuie.','saint Charles Borromée, qui était à Lodi, revint aussitôt dans sa ville et y resta, quand beaucoup de notables la fuyaient.',1,'il était absent aux premiers cas et revint ; le diagramme le dit déjà')
r('88','cours 8, leçon 10','offensent la dignité du mariage, affaiblissent l’idée même de la famille et le sens de la fidélité.','offensent la dignité du mariage, détruisent l’idée même de la famille et affaiblissent le sens de la fidélité.',1,'le Catéchisme, cité dans la leçon, dit « détruisent »')
r('88','cours 7','Un enseignement que l’Église ne propose pas comme définitif n’est pas irréformable, mais il demande l’assentiment religieux des fidèles.','Même quand l’Église n’a pas défini solennellement un enseignement, il demande l’assentiment religieux des fidèles.',1,'la phrase tranchait un débat que la précédente laisse ouvert')
q='deux versets plus haut, la même loi punit la jeune fille qui n’a pas crié en ville : il fallait le dire'
r('88','cours 3, leçon 6','Le texte du Deutéronome le dit déjà : «','Le texte du Deutéronome le dit déjà de la jeune fille agressée dans les champs : «',1,q)
m=re.search(r'Deutéronome 22:26</b>\. (La faute morale suppose le consentement de la volonté[ \xa0\u202f]*; là)',T['88']); a=m[0]
r('88','cours 3, leçon 6',a,'Deutéronome 22:26</b>. Juste avant, la même loi punit celle qui n’a pas crié en ville, parce qu’elle prenait ce silence pour un accord. On sait aujourd’hui que la peur paralyse, et l’Église tient fermement ce qui suit. '+m[1],1,q)
for k,v in T.items(): open(O+F[k].split('/')[-1],'w',encoding='utf8').write(v)
json.dump(J,open('/home/claude/corr/journal.json','w'),ensure_ascii=False,indent=1); print(len(J),'corrections')
