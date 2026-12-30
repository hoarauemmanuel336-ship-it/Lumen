# Erreurs des cours et des diagrammes trouvées pendant la refonte des 173 initiations (30 déc.). Part de « depart/ » : les versions en ligne, avec les corrections de corr9 déjà posées.
import glob,json,os,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)))
V=lambda s:s.replace('\u00a0',' ').replace('\u202f',' ').replace('’',"'")
def N(x):
    x=x.replace("'","’").replace('« ','«\u202f').replace(' »','\u202f»').replace(' :','\u00a0:')
    for c in ';!?': x=x.replace(' '+c,'\u202f'+c)
    return x
L=[ # sorte, début du nom, avant, après, nombre attendu
('c','01-','(<i>Catéchisme</i> 2125) (<i>Catéchisme</i> 2125)','(<i>Catéchisme</i> 2125)',1),
('d','05-les-sym',"dans le sud de la Gaule, plus d'un siècle après lui.","dans le sud de la Gaule, entre le milieu du Ve siècle et le début du VIe, bien après sa mort.",1),
('c','06-',"Les rayons de lumière se courbent en passant de l'eau à l'air","Les rayons de lumière changent de direction en passant de l'eau à l'air",1),
('c','10-',"Il décout l'étoffe","Il découd l'étoffe",1),
('c','104-',"Il annonce le retour du Christ pour 1843, puis pour le 22 octobre 1844. Rien ne se passe : ses fidèles appellent ce jour","Il annonce le retour du Christ pour 1843, et ses disciples l'attendent ensuite le 22 octobre 1844. Rien ne se passe : ils appellent ce jour",1),
('c','104-',"jour où le Christ devait revenir selon ses calculs et où rien ne s'est produit","jour où ils attendaient le retour du Christ et où rien ne s'est produit",1),
('c','105-la-con',"n'a pour elle aucun témoin, qu'elle apparaît six siècles après les faits, et qu'elle suppose","n'a pour elle aucun témoin, que le Coran l'affirme six siècles après les faits, qu'avant lui elle ne se lit que dans des écrits gnostiques, qui la tiraient de leur doctrine, et qu'elle suppose",1),
('c','105-la-con',"n'a pour elle aucun témoin ; elle apparaît six siècles après les faits ;","n'a pour elle aucun témoin ; le Coran l'affirme six siècles après les faits, et avant lui elle ne se lit que dans des écrits gnostiques, qui la tiraient de leur doctrine ;",1),
('c','105-la-con',"il réfute des thèses sans nommer leur auteur, et parle de Pélage avec respect.","il réfute des thèses sans attaquer Pélage, qu'il nomme avec respect à propos de ses notes sur saint Paul.",1),
('c','105-la-con',"et les croisés prirent la ville d'assaut le 13 avril 1204.","et les croisés donnèrent l'assaut le 12 avril 1204 ; le lendemain, la ville était à eux.",1),
('c','105-la-con',"et les croisés prirent la ville le 13 avril 1204.","et les croisés donnèrent l'assaut le 12 avril 1204 ; le lendemain, la ville était à eux.",1),
('d','105-face-aux-orth',"Le 13 avril 1204, ils prennent la ville et la pillent trois jours.","Le 12 avril 1204, ils donnent l'assaut ; la ville prise, ils la pillent trois jours.",1),
('c','105-la-con',"Au pied de la croix, il nomme parmi les femmes présentes « ","Parmi les femmes qui regardaient la croix de loin, il nomme « ",1),
('c','105-la-con',"Marc 15:40 nomme au pied de la croix « ","Marc 15:40 nomme, parmi les femmes qui regardaient la croix de loin, « ",1),
('c','105-la-con',"Mais regarde Marc 15:40 : au pied de la croix, il y a “","Mais regarde Marc 15:40 : parmi les femmes qui regardaient la croix de loin, il y a “",1),
('d','105-face-aux-prot',"; au pied de la croix, Marc nomme <i>","; parmi les femmes qui regardaient la croix de loin, Marc nomme <i>",1),
('c','14-',"les Israélites jusqu'à l'entrée, pour y apporter leurs offrandes","les Israélites en état de pureté, pour y apporter leurs offrandes",1),
('d','14-de-l',"Les Israélites s'avancent jusqu'à l'entrée pour apporter leurs offrandes.","Les Israélites y entrent, en état de pureté, pour apporter leurs offrandes.",1),
('c','14-',"il dialogue, il vient manger sous la tente.","il dialogue, il vient manger sous un arbre, près de sa tente.",1),
('c','14-',"apparaît, vient même sous la tente à Mamré.","apparaît, vient même manger près de sa tente, à Mamré.",1),
('c','14-',"Laban conduit à Jacob sa fille aînée, Léa, voilée et dans l'obscurité.","Laban conduit à Jacob, dans l'obscurité, sa fille aînée, Léa.",1),
('c','15-',"Esther ne demande pas que Dieu agisse à sa place : elle demande du courage et des paroles justes, puis elle se lève et entre chez le roi.","Esther demande à Dieu de tourner le cœur du roi contre l'ennemi, et elle lui demande aussi du courage et des paroles justes ; puis elle se lève et entre chez le roi.",1),
('c','17-',"il pardonne à la capitale ennemie, et sa pitié","il pardonne à la grande ville ennemie, et sa pitié",1),
('c','17-',"Ninive, la capitale assyrienne, quand elle se convertit","Ninive, la grande ville assyrienne, quand elle se convertit",1),
('c','17-',"dans les rues de Ninive, capitale de l'Assyrie, et à l'est","dans les rues de Ninive, la grande ville de l'Assyrie, et à l'est",1),
('c','17-',"La conversion de toute la capitale de l'Assyrie, roi compris","La conversion de toute la grande ville de l'Assyrie, roi compris",1),
('c','18-',"Joseph, lui, ne le sait pas.","Le récit ne dit pas encore ce que Joseph en sait.",1),
('d','19-les-epitres-aux',"et en revient humilié : un membre de la communauté l'a offensé.","et en revient humilié. Au cours de cette crise, un membre de la communauté l'offense gravement, lui ou l'un de ses envoyés.",1),
('c','19-',"chez un couple de chrétiens, Aquila et Priscille","chez un couple juif, Aquila et Priscille",1),
('c','19-',"renvoie au jugement du Magistère la question de l'ordination de femmes au diaconat.","renvoie au jugement du Magistère la question de l'ordination de femmes au diaconat. Une commission d'étude voulue par le pape François a donné à son tour, en décembre 2025, un avis défavorable à cette admission, sans prononcer de jugement définitif.",1),
('c','20-',"vers 155, déclara au proconsul que les chrétiens","vers 155, refusa de jurer par le génie de l'empereur ; il déclara au proconsul que les chrétiens",1),
('c','20-',"(<i>Martyre de Polycarpe</i> 10, 2), puis il refusa de jurer par le génie de l'empereur et fut livré au bûcher ;","(<i>Martyre de Polycarpe</i> 10), et fut livré au bûcher ;",1),
('d','24-ath','<div class="fpo-k">de retour</div>','<div class="fpo-k">aussitôt après</div>',1),
('d','24-ath',"<p>Rentré chez lui, Eusèbe écrit à son Église","<p>Aussitôt après le concile, Eusèbe écrit à son Église",1),
('c','24-',"Les « maîtres du dehors » sont les professeurs païens.","Les « maîtres du dehors » sont les professeurs des écoles, qui enseignaient les lettres grecques.",1),
('c','24-',"aux « maîtres du dehors », les professeurs païens.","aux « maîtres du dehors », les professeurs des écoles de lettres.",1),
('c','28-',"Athanase, né vers 295, était diacre","Athanase, né vers 298, était diacre",1),
('c','28-','<repere titre="Vers 295">Naissance d\'Athanase.','<repere titre="Vers 298">Naissance d\'Athanase.',1),
('c','31-',"approuvé en 1540, ne nomme les luthériens qu'en passant, parmi ceux vers qui le pape pourra les envoyer, à côté des Turcs et des peuples du Nouveau Monde.","approuvé en 1540, ne nomme pas les luthériens ; il parle seulement des hérétiques, en passant, parmi ceux vers qui le pape pourra les envoyer, à côté des Turcs et des peuples des Indes.",1),
('c','31-',"enfermé dans un réduit sans fenêtre.","enfermé dans un réduit presque sans jour.",1),
('c','32-',"Dans les mois qui suivent, les bâtiments sont abattus","Dans les deux années qui suivent, les bâtiments sont abattus",1),
('c','32-',"Hors de la ville, il rejoint la voiture du comte Spaur, ministre de Bavière, et de son épouse, et gagne le lendemain Gaète","Un peu plus loin dans Rome, il monte dans la voiture du comte Spaur, ministre de Bavière, dont l'épouse les rejoint hors de la ville, et il gagne le lendemain Gaète",1),
('c','38-',"l'échanson et le panetier ; l'échanson, rétabli dans sa charge, promet de parler de lui, et l'oublie.","l'échanson et le panetier. Il demande à l'échanson de parler de lui à Pharaon ; l'échanson, rétabli dans sa charge, l'oublie.",1),
('d','39-',"mais c'est eux qui se sont rendus mauvais par eux-mêmes » (CEC 391)","mais c'est eux qui se sont rendus mauvais » (CEC 391)",1),
('c','45-',"exilé en Égypte, où il meurt vers 451.","exilé en Égypte, où il meurt vers 450.",1),
('c','45-',"d'après le grec <i>mia physis</i>, « une seule nature ».","d'après le grec <i>monos</i>, « seul », et <i>physis</i>, « nature ».",1),
('d','47-les-par',"qui porte un nom, meurt de faim à sa porte.","qui porte un nom, meurt à sa porte, affamé et couvert de plaies.",1),
('d','49-le-sac',"En 2012, le pape Benoît XVI a demandé de traduire fidèlement le latin <i>pro multis</i> du Canon romain, car « pour tous » était déjà une interprétation.","En 2006, Rome a demandé de traduire fidèlement le latin <i>pro multis</i> du Canon romain, et Benoît XVI l'a expliqué dans une lettre de 2012 : « pour tous » était déjà une interprétation.",1),
('d','50-',"une lumière venue du ciel le jette à terre, et une voix lui dit","une lumière venue du ciel l'enveloppe, il tombe à terre, et une voix lui dit",1),
('c','50-',"Pierre, qui avait juré de mourir avec lui, le renie","Pierre, qui avait promis de mourir avec lui, le renie",1),
('c','50-',"Il avait juré qu'il suivrait Jésus jusqu'à la prison et à la mort.","Il avait promis de suivre Jésus jusqu'à la prison et à la mort.",1),
('c','50-',"Pierre avait juré qu'il donnerait sa vie pour son Maître ;","Pierre avait promis de donner sa vie pour son Maître ;",1),
('d','52-ce',"Selon l'enseignement commun, Dieu donne au pécheur croyant","Selon l'enseignement le plus commun des théologiens, Dieu donne au pécheur croyant",1),
('c','56-',"certains sont crucifiés, d'autres livrés aux bêtes ou brûlés comme des torches","certains, couverts de peaux de bêtes, sont déchirés par des chiens, d'autres sont crucifiés ou brûlés comme des torches",1),
('c','63-',"Il touche le lépreux, que la Loi interdisait de toucher :","Il touche le lépreux, que la Loi tenait à l'écart comme impur :",1),
('d','75-',"Job l'espérait déjà : <i>","Job dit de Dieu : <i>",1),
('d','75-',"<b>Job 19:27</b>. C'est l'âme, subsistant","<b>Job 19:27</b>. On discute pour savoir s'il pensait à la résurrection ; des Pères de l'Église l'y ont entendue. C'est l'âme, subsistant",1),
('c','76-',"Quand Moïse, sur la montagne, demande à voir sa gloire","Quand Moïse demande à voir sa gloire",1),
('c','81-',"Dieu m'y veuille mettre ; et si j'y suis, Dieu m'y veuille garder","Dieu m'y veuille mettre ; si j'y suis, Dieu m'y veuille garder",1),
('c','88-',"À sa sortie, il alla demander pardon","Après sa sortie, il alla demander pardon",1),
('c','89-',"sauf permission de l'évêque dans des circonstances graves et exceptionnelles. Le défunt garde ainsi","sauf permission de l'évêque dans des circonstances graves et exceptionnelles. En 2023, Rome a précisé que l'autorité de l'Église peut examiner la demande d'une famille qui voudrait garder une très petite part des cendres dans un lieu important pour l'histoire du défunt, si ce geste n'exprime rien de contraire à la foi et si les cendres reposent par ailleurs dans un lieu sacré. Le défunt garde ainsi",1),
('c','97-',"En 1591, dépouillé de ses charges, calomnié, malade, il reste paisible","En juillet 1591, dépouillé de ses charges, il reste paisible",1),
('c','98-',"Pendant la Passion, Jésus confie à Pierre","Au cours du dernier repas, Jésus confie à Pierre",1),
('d','77-',"la fuite dans les montagnes de Judée","la fuite de ceux de Judée dans les montagnes",1),
]
T={};J=[];mal=0
for k,p,a,b,att in L:
    d={'d':'diagrammes','c':'cours'}[k]; f=glob.glob(f'depart/{d}/{p}*'); f=[g for g in f if len(f)==1 or a in V(T.get(g) or open(g).read())] or f; assert f,p; f=f[0]
    s=T.setdefault(f,open(f).read()); v=V(s); assert len(v)==len(s); n=v.count(a)
    if n!=att: print('!!',n,p,a[:80]); mal+=1; continue
    i=v.find(a); vieux=s[i:i+len(a)]; typo='’' in s[max(0,i-3000):i+3000] and "'" not in __import__('re').sub(r'<[^>]*>','',s[max(0,i-600):i+600])
    T[f]=s[:i]+(N(b) if typo or '\u202f' in vieux else b)+s[i+len(a):]; J.append(dict(fichier=os.path.basename(f),sorte=d,avant=a,apres=b))
print(len(J),'corrections,',mal,'à revoir'); json.dump(J,open('journal.json','w'),ensure_ascii=False,indent=1)
shutil.rmtree('poses',ignore_errors=True); os.makedirs('poses/cours'); os.makedirs('poses/diagrammes'); n=0
for d in('cours','diagrammes'):
    for g in glob.glob(f'depart/{d}/*'):
        s=T.get(g) or open(g).read()
        if s!=open(g.replace('depart','enligne')).read(): open(g.replace('depart','poses'),'w').write(s); n+=1
print(n,'fichiers changés par rapport au site')
