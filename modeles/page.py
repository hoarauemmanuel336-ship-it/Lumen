import re,subprocess,os
os.chdir('/home/claude/abreges')
G=[
('1-recit','15-la-royaute',[1,2],'Raconter une histoire','La royauté : Samuel et Saül',
 "La version en ligne commente une histoire qu'elle suppose connue. On y apprend que Samuel « avait été prévenu » sans savoir de quoi, la mort du prêtre Éli n'est pas racontée, et Saül tombe sans qu'on l'ait vu régner.",
 "Le modèle raconte d'abord, dans l'ordre, en présentant chaque personne et chaque lieu. L'explication vient après la scène. Ce que l'on sait du livre et de ses dates passe à la fin, quand on connaît l'histoire."),
('2-texte','17-isaie',[6],'Lire un texte de la Bible','Isaïe : le Serviteur souffrant',
 "La version en ligne explique un poème qu'elle ne fait presque pas lire.",
 "Le modèle dit à qui le prophète parle, fait lire le texte strophe après strophe, et l'explique au fur et à mesure. Il ne passe à Jésus qu'une fois le poème compris pour lui-même."),
('3-auteur','24-les-cappadociens',[2],"Rencontrer un Père de l'Église",'Les Cappadociens : Basile',
 "La version en ligne serre trois sujets en une leçon : les pauvres, l'empereur et les moines. On retient des noms plus qu'un homme.",
 "Le modèle suit Basile dans l'ordre de sa vie. Chaque leçon montre une situation, ce qu'il en a dit, puis pourquoi il l'a dit."),
('4-doctrine','45-le-dogme-christologique',[1],'Comprendre une vérité de foi','Jésus, vrai Dieu et vrai homme',
 "La version en ligne définit la personne et la nature avant qu'on se soit posé la question, puis aligne six erreurs dans un tableau.",
 "Le modèle part d'une scène de l'Évangile qui pose la question. Les mots de l'Église arrivent au moment où l'on en a besoin, et chaque erreur est présentée avec ce qu'elle voulait protéger."),
('5-philosophie','07-l-etre-et-ses-principes',[5],'Suivre un raisonnement',"L'âme, forme du corps",
 "La version en ligne traite en une seule leçon l'âme, l'immortalité, l'individu et les anges. Les conclusions y sont, mais il manque des étapes pour y arriver.",
 "Le modèle part d'une expérience que chacun peut faire, avance d'un pas par paragraphe, et répond aux objections que le lecteur a vraiment en tête."),
('6-morale','79-l-acte-moral',[4],'Juger un acte','Ne pas savoir, être forcé, avoir peur',
 "La version en ligne était déjà l'une des bonnes. Mais les règles y arrivaient avant le premier cas.",
 "Le modèle suit un seul cas du début à la fin, une fausse lettre signée par trois personnes. On juge d'abord, puis on découvre la règle et sa raison."),
('7-liturgie','68-le-bapteme',[3],'Assister à une célébration',"Le baptême : de la porte à l'autel",
 "La version en ligne explique les gestes du baptême à quelqu'un qui les aurait déjà vus.",
 "Le modèle y fait assister, pas à pas : le geste, son sens, le récit de la Bible d'où il vient, ce que Dieu y donne. Le chemin de l'adulte a sa propre leçon."),
('8-vie-de-l-eglise','98-les-sacrements-le-mariage-les-sanctions-et-les-proces',[7],"Comprendre une règle de l'Église",'La nullité du mariage',
 "La version en ligne traite trois situations à la suite, et la personne présentée au début disparaît en route.",
 "Le modèle suit chaque fois une personne, de sa question jusqu'à la réponse qu'elle reçoit. La règle vient avec ce qu'elle protège."),
('9-controverse','105-face-aux-protestants',[2],'Répondre à une objection',"L'Écriture seule",
 "La version en ligne est juste et loyale, mais elle répond avant qu'on ait compris pourquoi des chrétiens sérieux pensent autrement.",
 "Le modèle donne d'abord à l'autre toute la force de ses raisons, lit les versets dans leur contexte, puis pose la question à laquelle le principe ne répond pas."),
]
out='<fichier sujet="Neuf modèles de leçons">\n'
for i,(g,nom,L,t,st,av,ap) in enumerate(G):
    neuf=open(f'modeles/{g}.lecon.html',encoding='utf8').read().strip()
    anc=re.findall(r'<lecon .*?</lecon>',open(f'ancrage/avant/{nom}.source.html',encoding='utf8').read(),re.S)
    vieux=[]
    for k in L:
        x=re.sub(r'<a href="#[^"]*">(.*?)</a>',r'\1',anc[k-1],flags=re.S)
        vieux.append(re.sub(r'<lecon titre="([^"]*)" desc="[^"]*"',lambda m:f'<lecon titre="En ligne aujourd\'hui. {m[1]}" desc="La version actuelle, pour comparer."',x))
    neuf=re.sub(r'<a href="#[^"]*">(.*?)</a>',r'\1',neuf,flags=re.S)
    intro=f'<p>{av}</p>\n<p>{ap}</p>'
    if i==0: intro="<p>Chaque cours de ce fichier correspond à un genre de leçon. Les premières leçons sont le modèle ; la dernière, ou les deux dernières, donnent la version en ligne aujourd'hui, pour comparer. Le <a href=\"#code-l\">code du cours</a> présente les encadrés.</p>\n"+intro
    out+=f'<cours titre="{t}" sous-titre="{st}">\n<introduction>\n{intro}\n</introduction>\n\n{neuf}\n\n'+'\n\n'.join(vieux)+'\n</cours>\n\n'
out+='</fichier>\n'
open('/tmp/modeles-page.source.html','w',encoding='utf8').write(out)
r=subprocess.run(['python3','assembler.py','Neuf modeles de lecons'],env={**os.environ,'SRC':'/tmp/modeles-page.source.html'},capture_output=True,text=True); print(r.stdout[-1500:],r.stderr[-800:])
