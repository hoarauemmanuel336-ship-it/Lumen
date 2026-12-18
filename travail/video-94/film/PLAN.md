# Vidéo 94 · La prière · plan du film

Film en motion design (skill video-animee), 25 min 12 s de voix, puis le titre de fin.
Image 1920 × 1080 ; les animations vivent dans y = 0 à 880 ; dessous, la bande des sous-titres et la barre de lecture.
Blanc et crème (#d3ae6a) sur noir pur.

## Les cinq mains

| Main | Parties | De … à (s) | Fichier |
|---|---|---|---|
| 1 | Introduction ; Une rencontre | 0 → 299,0 | parties/10-intro-rencontre.js |
| 2 | L’école d’Israël | 299,08 → 484,3 | parties/20-ecole-israel.js |
| 3 | Jésus prie | 484,32 → 740,3 | parties/30-jesus-prie.js |
| 4 | Ce que la prière dit à Dieu ; Les manières de prier | 740,32 → 1116,5 | parties/40-formes-manieres.js |
| 5 | Le Notre Père ; Le combat de la prière ; Synthèse | 1116,56 → 1511,8, puis le titre de fin (1515 → 1524) | parties/50-notre-pere-combat-synthese.js |

Chaque partie du développement s’ouvre sur son titre (cadre.js : titre posé seul sur le noir, de t−0,25 à t+2,4 s, puis fondu de 0,7 s). Les scènes d’une partie commencent donc vers t+2,4 s, sur le noir, et la partie se referme en s’éteignant vers le noir avant le titre suivant. L’introduction s’ouvre directement sur la voix (pas de titre) ; la synthèse a son titre.

Les instants des parties :
| Partie | Titre à (s) | Première parole (s) |
|---|---|---|
| Introduction | (pas de titre) | 0,06 |
| Une rencontre | 80,18 | 80,48 |
| L’école d’Israël | 299,08 | 299,38 |
| Jésus prie | 484,32 | 484,62 |
| Ce que la prière dit à Dieu | 740,32 | 740,62 |
| Les manières de prier | 863,64 | 863,94 |
| Le Notre Père | 1116,56 | 1116,86 |
| Le combat de la prière | 1309,34 | 1309,64 |
| Synthèse | 1451,08 | 1451,38 |

Le titre couvre la première phrase de chaque partie ; les scènes commencent à t + 2,4 s environ. La voix se tait à 1511,8 s.

## Ce qui reparaît (commun.js, à reprendre tel quel)

- **C.source** : Dieu, montré seulement par la lumière. Elle cherche l’homme la première (ses rayons vont vers lui), elle est le Père vers qui monte la prière.
- **C.personne** : la personne qui prie, de profil, articulée, sans traits du visage, dans toutes les attitudes (C.POSES : debout, orant, jointes, genoux, genouxOrant, prosterne, assis, poitrine, marche ; C.pose(a, b, u) passe de l’une à l’autre, pour animer un geste). Options : habit 'robe' (temps bibliques) ou 'moderne' (aujourd’hui), tetiere 'voile' | 'cheveux' | 'longs' | 'nu', barbe, baton, jesus (le Christ : une lumière douce derrière lui).
  · Les priants d’aujourd’hui (introduction, « Les manières de prier », « Le combat », synthèse) sont en habit moderne ; les figures de la Bible en robe.
  · Jésus : robe, cheveux 'longs', barbe, option jesus. Marie : robe, voile. Abraham, Moïse, David, Élie : robe, barbe, voile d’homme ('voile').
- **C.coeur** : le cœur, fond de la personne, lieu où Dieu et l’homme se rencontrent. Il se tient dans la poitrine de la personne (C.personne renvoie le point `coeur`), ou seul, en grand.
- **C.puits** et **C.eau** : le puits de Samarie et l’eau vive (crème). L’eau vive revient comme l’image de la prière qu’on puise : « Le Christ est la source, et l’Esprit Saint est l’eau vive qui en coule ».
- **C.calice** : le calice et l’hostie, la messe. « La fraction du pain » (Jésus prie), la messe qui réunit les cinq formes, le tabernacle (Les manières de prier), le pain de l’eucharistie et la communion (Le Notre Père).
- **C.croix** : la Croix (Jésus prie, et partout où la voix parle de la croix).
- **C.buisson** : le buisson de l’Horeb (L’école d’Israël).
- **C.chemin** : les sept étapes du film (C.ETAPES). L’introduction le construit à mesure que la voix annonce les étapes ; la synthèse le reprend, chaque station se rallumant à son tour avec son emblème.
- **C.carte** : le Proche-Orient ancien (Natural Earth, Pleiades), si une scène a besoin de situer un lieu (Samarie, Sodome, Horeb, Carmel, Jérusalem, Thessalonique).

Les fils qui courent d’une partie à l’autre :
- La demande du disciple, « Seigneur, apprends-nous à prier » (Luc 11:1), ouvre le film (introduction) et le referme (synthèse) : la même citation, posée de la même façon, avec la même référence.
- Le mot « Père » : l’Esprit le fait dire (Une rencontre), Jésus le dit dans toutes ses prières (Jésus prie), il ouvre le Notre Père, il clôt le film. Il s’écrit toujours de la même façon : en Inter, en crème, avec sa lueur.
- La source et la personne : le dialogue de Dieu qui appelle et de l’homme qui répond. Dans « Une rencontre », les deux soifs se rejoignent dans le cœur ; ce face-à-face revient tout le film (Abraham, Moïse, Jésus et son Père, la personne d’aujourd’hui).
- L’eau vive : du puits de Samarie (Une rencontre) aux quatre points d’eau (Les manières de prier).
- Le calice : de la fraction du pain (Jésus prie) à la messe (Ce que la prière dit à Dieu), au tabernacle, au pain du Notre Père.

## Les couleurs

- Crème : ce que la voix met en avant à cet instant (le mot dit, la forme dont on parle) ; l’eau vive ; le mot « Père » ; la lumière du Christ (option jesus) ; le feu du buisson.
- Blanc : tout le reste du dessin ; la lumière de Dieu (C.source) est blanche.
- Blanc atténué : le second terme d’une opposition (par exemple, dans les deux soifs, la soif de Dieu en crème, celle de l’homme en blanc atténué ; ou un élément déjà passé, quand un nouveau prend la crème).
- Aucune autre couleur.

## Les passages d’une partie à l’autre

Chaque partie s’ouvre sur son titre, posé sur le noir, et la partie précédente s’éteint vers le noir avant ce titre. Chaque main reçoit le noir et rend le noir : sa première scène naît du noir après le titre, sa dernière s’éteint avant le titre suivant. Au sein d’une main, les parties s’enchaînent de la même façon.

## Ce que chaque partie fait voir (direction ; chaque main l’affine)

**Introduction (main 1).** Des personnes d’aujourd’hui, en quelques gestes simples : un merci après une bonne nouvelle, un appel au secours dans une salle d’attente, un signe de croix avant de dormir ; puis beaucoup de priants, à l’église ou dans une chambre. « C’est dans la prière que la foi devient vivante » : le Catéchisme et ses quatre parties (ce qu’on croit, comment on le célèbre, comment on le vit, la prière en dernier, comme un aboutissement : la quatrième partie s’allume et les trois autres y prennent vie). « Prier s’apprend » : Jésus en prière, un disciple qui s’approche ; la citation de Luc 11:1. Le chemin des sept étapes se construit à mesure que la voix les annonce, et reste entier jusqu’à la fin du passage.

**Une rencontre (main 1).** Deux définitions : Jean Damascène (VIIIe siècle, moine de Palestine) et Thérèse de Lisieux (1897), chacune en citation avec son nom ; l’élévation de l’âme vers Dieu ; l’élan du cœur, le regard vers le ciel, dans l’épreuve comme dans la joie. « C’est du côté de Dieu que la prière commence » : la source. Le puits de Samarie, en plein midi : Jésus assis, la femme qui vient puiser ; « Donne-moi à boire » ; Jean 4:10 ; l’eau vive. Les deux soifs : celle de Dieu (crème) et celle de l’homme (blanc atténué) qui se rejoignent. Le cœur, fond de la personne ; « on peut prier de tout son cœur sans rien ressentir ». L’Esprit Saint, maître intérieur (Romains 8:26) : la main du maître qui guide celle de l’élève. « Père », Abba (Galates 4:6), l’enfant adopté. Le mouvement de la prière : vers le Père, par le Fils, dans l’Esprit ; prier Jésus (son nom : « le Seigneur sauve »), « Viens » à l’Esprit, prier avec Marie. L’humilité : le mendiant qui tend la main. La demande : la moisson et les semailles (le paysan sème ; Dieu donne la moisson).

**L’école d’Israël (main 2).** Abraham entend l’appel et part (Genèse 12:1, 12:4) ; il plaide pour Sodome, de cinquante justes jusqu’à dix (Genèse 18:27). Jacob lutte jusqu’à l’aurore au bord du torrent, blessé à la hanche, et ne lâche pas prise (Genèse 32:27) ; Israël ; il a vu Dieu face à face. Moïse au buisson ardent : « Moïse ! Moïse ! » « Me voici. » Le veau d’or : Moïse entre Dieu et son peuple (Exode 32:32). La tente de la rencontre : « face à face, comme un homme parle avec son ami » (Exode 33:11). David : la louange, le retour après la faute (Psaume 51:12). Le Temple de Salomon. Élie à l’Horeb : ni le vent, ni le tremblement de terre, ni le feu, mais le murmure d’une brise légère (1 Rois 19:12). Les Psaumes : cent cinquante prières, louange, appel au secours, plainte, merci.

**Jésus prie (main 3).** Jésus apprend à prier auprès de sa mère et de son peuple ; sa relation unique : le Fils qui parle au Père (la source). Bien avant l’aube, dans un endroit désert (Marc 1:35). Les moments décisifs : le baptême (le ciel s’ouvre), la nuit avant de choisir les Douze, la Transfiguration (son visage change) : une figure qui s’enrichit et reste. Le dernier repas : « que tous soient un » (Jean 17:21). Gethsémani (Luc 22:42) : la peur, puis l’abandon. La croix : le pardon (Luc 23:34), le cri du psaume (Matthieu 27:46) et la confiance qui l’achève, la remise de l’esprit (Luc 23:46). L’enseignement : la chambre et la porte fermée (Matthieu 6:6) ; l’ami réveillé la nuit et le pain ; « combien plus le Père du ciel donnera-t-il l’Esprit Saint » (Luc 11:13) ; la veuve et le juge ; le pharisien et le collecteur d’impôts (Luc 18:13). Marie : l’Annonciation (Luc 1:38), le Magnificat (Luc 1:46-47). L’Église naissante : les apôtres avec Marie avant la Pentecôte ; Actes 2:42 ; la fraction du pain (le calice).

**Ce que la prière dit à Dieu (main 4).** Les cinq formes, chacune liée à une situation de l’homme : bénédiction et adoration (la créature devant son Créateur, la prosternation), demande (le pauvre et le pécheur : d’abord le pardon, puis le Règne), intercession (pour un autre, jusqu’à ceux qui font du mal), action de grâce (le merci), louange (Psaume 150:6). Une figure qui s’enrichit et reste entière ; puis les cinq se rassemblent dans la messe (le calice), où toutes deviennent la prière du Christ qui s’offre au Père.

**Les manières de prier (main 4).** La source et l’eau vive ; les quatre points d’eau : la Parole, la liturgie, la foi-l’espérance-la charité, le jour présent. Les trois manières : la prière vocale (le corps qui se tient debout, s’agenouille, se prosterne ; le chant), la méditation (Luc 2:19 ; Marie qui garde et médite), l’oraison (Thérèse d’Avila ; le paysan d’Ars : « Je l’avise et il m’avise ») ; elles s’appellent l’une l’autre ; le recueillement du cœur. La lectio divina : l’échelle de Guigues à quatre barreaux (lire, méditer, prier, contempler), sa citation, puis l’action (Benoît XVI, 2010). Les temps (matin, soir, repas, dimanche, l’année) et les lieux (l’église et le tabernacle, le coin de prière, le monastère, le sanctuaire et le pèlerin).

**Le Notre Père (main 5).** Le texte de Matthieu 6:9-13 en citation, puis la forme dite à la messe. Tertullien. La structure : l’adresse, trois demandes tournées vers Dieu, quatre vers nos besoins ; une figure qui se construit et reste entière tout le passage, chaque demande s’éclairant quand la voix l’explique. La louange finale ajoutée par l’Église, et l’Amen. Augustin, Thomas d’Aquin ; le baptême, la messe avant la communion, le matin et le soir.

**Le combat de la prière (main 5).** Le combat, et ses trois armes : humilité, confiance, persévérance. Les difficultés : la distraction (l’esprit qui s’échappe, le retour doux), la sécheresse (le cœur sans goût mais fidèle), l’acédie, le manque de foi (Marc 9:24), l’impression de ne pas être exaucé ; le désir qui grandit. La persévérance : 1 Thessaloniciens 5:17 ; la vie qui devient prière ; 1 Jean 4:20.

**Synthèse (main 5).** Le chemin des sept étapes revient ; chaque station se rallume avec son emblème quand la voix la reprend (le cœur, le buisson, Jésus en prière, le calice, la personne en oraison, « Notre Père », la personne qui persévère). Puis « Seigneur, apprends-nous à prier » (Luc 11:1) comme dans l’introduction, et le mot « Père », seul, qui demeure.
