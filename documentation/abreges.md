# Les abrégés d'Étude

Un abrégé est un cours court, au format des cours, qui donne l'essentiel de tous les cours que couvre une paire diagramme-vidéo (Emmanuel : « une version “abrégé” des cours, qui reprend les paires diagramme/vidéo »). Il y en a un par paire du catalogue `parcours/diagrammes.json`. Cette fiche se lit avant d'en écrire un, avec `cours.md`, dont les règles valent ici aussi.

## Ce qu'est un abrégé

- **Le format des cours, tel quel** (Emmanuel : « ça doit avoir le format des cours normal ») : la skill cours-html et son moteur, avec l'ouverture, les leçons, leurs encadrés, L'essentiel, les mots clés, les exercices corrigés, l'autoévaluation, le bilan, les fiches et le glossaire. Le sous-titre finit par « en abrégé ».
- **Pas de figure sur mesure** : les cours n'en ont presque jamais. Un tableau, des cartes, une liste ou des repères suffisent ; une zone libre ne sert que si une idée ne se comprend pas autrement.
- **La longueur que demande la paire**, sans nombre de mots ni de leçons fixé d'avance (Emmanuel : « ce n'est pas notre façon de faire »). Elle reste nettement plus courte que les cours couverts : c'est le choix du contenu qui abrège. S'il ressemble à un cours, il y reste trop de détails.
- **Ce qu'il garde** : les grandes lignes, les définitions, les versets clés, ce qui relie les idées, les difficultés que tout lecteur rencontre. **Ce qu'il laisse aux cours** : l'histoire détaillée d'une question, les débats de spécialistes, les cas secondaires.
- **Les leçons suivent la matière de la paire**, et non la liste des cours : plusieurs cours se fondent en une leçon.
- **Trois objectifs par leçon en général, et un exercice pour chacun**, puis quelques exercices de bilan qui croisent les leçons.

## Où ils vivent

Le fichier assemblé vit dans le coffre, dans `abreges/`, et se sert à `/parcours/abreges/` ; le catalogue `parcours/diagrammes.json` le nomme à sa paire (`"abrege": "<fichier>.html"`). Il s'envoie et se reprend par le robot, espèce « abrege » (`donnees.md`). Dans Étude, il s'ouvre par le premier bouton de la page des vues d'un thème (« Abrégé », « Diagramme », « Vidéo », « Audio »), en plein écran comme un cours, à l'adresse `#ab/<fichier>`, avec sa propre mémoire de lecture ; un petit livre, dans l'onglet « Vues d'ensemble », dit quels blocs et quels thèmes en ont un.

## La méthode

1. Lire le plan de tous les cours de la paire (connecteur Lumen, `plan_cours`), puis le texte entier des leçons sur les points délicats (`lire_lecons`). L'abrégé dit la même chose que les cours.
2. Écrire le contenu, les versets pris mot pour mot dans la Chérubin et comparés par un script au texte de la Bible.
3. Vérifier par une recherche ce que le Magistère a pu dire récemment, quand le sujet s'y prête.
4. Assembler, regarder les pages sur ordinateur et sur téléphone.
5. Faire relire le fond par un agent qui n'a pas écrit le texte et qui compare l'abrégé à ses cours, puis corriger soi-même, partout où l'erreur paraît (« Une erreur trouvée se corrige partout »).
6. Passer la skill humaniser en tout dernier, sur toute la prose, puis assembler de nouveau et recomparer les versets.

## Une erreur trouvée se corrige partout

Écrire et relire un abrégé, c'est aussi relire les cours qu'il résume. Une erreur trouvée en chemin, par l'IA ou par un relecteur (un fait, une citation, une référence, un nom, une date, une explication fausse), se corrige partout où elle paraît (Emmanuel : « dans le cours de base, le diagramme si présent, et dans l'audio qu'on corrigera plus tard »). L'IA la vérifie d'abord à la source, puis la cherche dans chacun :

- **L'abrégé**, aussitôt.
- **Le cours de base** : repris au coffre par une branche `demande/…`, corrigé, passé par humaniser, puis renvoyé par une branche `envoi/…` avec son sommaire à jour (`donnees.md`).
- **Le diagramme de la paire**, quand l'erreur y est : même chemin, dans le même envoi.
- **L'audio de la paire**, quand il existe et que l'erreur y est : rien ne se touche maintenant, ni la voix ni son texte. La phrase s'inscrit dans `audios-a-corriger.md`, dans sa forme (« Aujourd'hui », « Corrigé », « Raison »), sous la première liste si la voix doit changer, sous la seconde si seul le texte affiché change, et le compte entre parenthèses se met à jour.
- **Mémoriser et les notes de la Bible**, si la même erreur s'y trouve.

Emmanuel reçoit, avec chaque bloc, la liste de ces corrections en avant et après, avec leur raison.

Sur le suicide, l'avortement et les sujets douloureux, l'abrégé dit l'enseignement de l'Église, puis la miséricorde et l'espérance ; la partie sur le suicide s'ouvre sur un mot pour le lecteur en détresse et ne nomme aucun moyen.

## Les envoyer au coffre sans rien écraser

Un abrégé porte le même nom de fichier que le diagramme de sa paire, et parfois que son audio (Emmanuel : « fais attention à quand tu upload que ça ne fasse rien supprimer »). Le robot range chaque espèce dans son propre dossier ; l'envoi suit pourtant ces étapes :

1. reprendre au coffre et mettre de côté la version en ligne de chaque cours et de chaque diagramme que l'envoi remplace ;
2. ranger les fichiers par espèce dans la branche d'envoi (`envoi/abreges/`, `envoi/cours/`, `envoi/diagrammes/`) ;
3. envoyer d'abord un seul abrégé, puis vérifier par une branche `demande/…` que son diagramme et son audio du même nom sont intacts ;
4. envoyer le reste, puis revérifier.

Un cours corrigé garde le moteur du fichier en ligne : seul son contenu change (la partie `<template id="contenu">`), et les clés de ses affirmations restent les mêmes, si bien que les coches des lecteurs ne bougent pas.

## Lire une source à la lettre

L'outil de recherche résume les pages : une citation ne s'appuie jamais sur lui seul. Le navigateur en ligne de Claude lit les pages entières de vatican.va, de press.vatican.va et de jw.org, que l'espace de travail ne joint pas : tout texte récent du Magistère et toute parole prêtée à un autre se contrôlent là avant d'entrer dans un abrégé ou un cours.

## Où ils en sont

Une case se coche quand l'abrégé est relu, passé par humaniser et en ligne.

### La Révélation et sa transmission (5)

- [ ] 01.1 La Révélation
- [ ] 02.1 La transmission de la Révélation
- [ ] 03.1 L’autorité de l’enseignement
- [ ] 04.1 La foi
- [ ] 05.1 Les Symboles de foi

### La philosophie au service de la foi (8)

- [ ] 06.1 La connaissance
- [ ] 06.2 La logique
- [ ] 07.1 L’être et ses principes
- [ ] 08.1 La personne humaine
- [ ] 09.1 Dieu connu par la raison
- [ ] 10.1 L’Antiquité, de Socrate à Plotin
- [ ] 10.2 Le Moyen Âge, des Pères à Ockham
- [ ] 10.3 Les Temps modernes, de la seconde scolastique au personnalisme

### L’Écriture sainte (38)

- [ ] 11.1 L’inspiration, la vérité et le canon
- [ ] 11.2 Le texte, les langues et les versions
- [ ] 12.1 Interpréter l’Écriture
- [ ] 13.1 Des patriarches à la monarchie unie
- [ ] 13.2 Des deux royaumes au temps de Jésus
- [ ] 14.1 La Genèse
- [ ] 14.2 De l’Exode au Deutéronome, avec la formation du Pentateuque
- [ ] 15.1 La conquête et les Juges
- [ ] 15.2 La royauté
- [ ] 15.3 Après l’exil
- [ ] 16.1 Les Psaumes
- [ ] 16.2 Les livres de sagesse
- [ ] 17.1 Le prophétisme
- [ ] 17.2 Isaïe
- [ ] 17.3 Jérémie, les Lamentations et Baruch
- [ ] 17.4 Ézéchiel
- [ ] 17.5 Daniel
- [ ] 17.6 Les petits prophètes du temps assyrien
- [ ] 17.7 Ceux du temps babylonien
- [ ] 17.8 Ceux d’après l’exil
- [ ] 18.1 La formation et l’historicité des Évangiles
- [ ] 18.2 Matthieu
- [ ] 18.3 Marc
- [ ] 18.4 Luc
- [ ] 18.5 Jean
- [ ] 19.1 Les Actes
- [ ] 19.2 La vie et les voyages de Paul
- [ ] 19.3 Romains et Galates
- [ ] 19.4 Les épîtres aux Corinthiens
- [ ] 19.5 Les lettres de captivité
- [ ] 19.6 Les Thessaloniciens et les pastorales
- [ ] 19.7 La théologie de Paul
- [ ] 20.1 Hébreux
- [ ] 20.2 Les épîtres catholiques
- [ ] 20.3 L’Apocalypse
- [ ] 21.1 Le dessein de Dieu
- [ ] 21.2 Le culte
- [ ] 21.3 La Parole et l’unité des deux Testaments

### Les Pères de l’Église (12)

- [ ] 22.1 La patristique
- [ ] 23.1 Les Pères apostoliques, de la Didachè à la Lettre à Diognète
- [ ] 23.2 Les apologistes et la gnose
- [ ] 23.3 L’Afrique et Alexandrie
- [ ] 24.1 Athanase, Eusèbe, Cyrille de Jérusalem et Éphrem
- [ ] 24.2 Les Cappadociens
- [ ] 24.3 Jean Chrysostome et Cyrille d’Alexandrie
- [ ] 24.4 Le Pseudo-Denys, Maxime le Confesseur et Jean Damascène
- [ ] 25.1 Hilaire, Ambroise, Jérôme, Léon le Grand et Pierre Chrysologue
- [ ] 25.2 Boèce, Cassiodore, Grégoire le Grand, Isidore et Bède
- [ ] 26.1 La vie, les Confessions et le philosophe
- [ ] 26.2 Les combats et les grandes œuvres

### L’histoire de l’Église (15)

- [ ] 27.1 De la communauté de Jérusalem aux martyrs
- [ ] 27.2 L’Empire chrétien et la naissance du monachisme
- [ ] 28.1 De Nicée I à Chalcédoine
- [ ] 28.2 De Constantinople II à Nicée II
- [ ] 29.1 La conversion des peuples et l’islam
- [ ] 29.2 La papauté, les Carolingiens, Cluny et le schisme de 1054
- [ ] 30.1 La papauté, les croisades et les conciles du Latran, de Lyon et de Vienne
- [ ] 30.2 Le renouveau religieux
- [ ] 30.3 La crise
- [ ] 31.1 Les Réformes protestantes
- [ ] 31.2 Trente et la Réforme catholique
- [ ] 32.1 Les missions, la querelle des rites, le jansénisme et le gallicanisme
- [ ] 32.2 Des Lumières à Vatican I
- [ ] 33.1 De Léon XIII à Pie XII
- [ ] 33.2 Vatican II et après

### Dieu un et trine (5)

- [ ] 34.1 Le Dieu unique
- [ ] 35.1 La Trinité révélée
- [ ] 36.1 L’histoire du dogme, son vocabulaire, le Filioque et les erreurs
- [ ] 36.2 Les processions, les relations et les Personnes
- [ ] 37.1 La Trinité à l’œuvre

### La création et l’homme (5)

- [ ] 38.1 La création
- [ ] 39.1 Les anges et les démons
- [ ] 40.1 L’homme, image de Dieu
- [ ] 41.1 Le péché originel
- [ ] 42.1 Le mystère du mal

### Jésus-Christ (11)

- [ ] 43.1 Jésus dans l’histoire et ses titres
- [ ] 44.1 L’Incarnation
- [ ] 45.1 Le dogme christologique
- [ ] 46.1 Les mystères de l’enfance et de la vie cachée
- [ ] 47.1 Les débuts et le Royaume
- [ ] 47.2 Les paraboles et les miracles
- [ ] 47.3 Les disciples et la montée vers Jérusalem
- [ ] 48.1 La Passion
- [ ] 49.1 Le sacrifice de la Croix et le salut
- [ ] 49.2 Le triple office du Christ et notre participation à la Croix
- [ ] 50.1 La Résurrection et la gloire

### L’Esprit Saint et la grâce (5)

- [ ] 51.1 L’Esprit dans l’histoire du salut
- [ ] 51.2 Les dons, les fruits et les charismes
- [ ] 52.1 Ce qu’est la grâce et ses formes
- [ ] 52.2 Les grandes controverses
- [ ] 53.1 La justification et le mérite

### L’Église et la Vierge Marie (9)

- [ ] 54.1 Le mystère de l’Église
- [ ] 55.1 Les notes de l’Église
- [ ] 56.1 La constitution hiérarchique de l’Église
- [ ] 57.1 Laïcs et vie consacrée
- [ ] 58.1 L’Église et le salut
- [ ] 59.1 La communion des saints et le culte des saints
- [ ] 60.1 Marie, Mère de Dieu
- [ ] 61.1 Immaculée Conception et Assomption
- [ ] 62.1 Marie dans l’Église

### Les fins dernières (3)

- [ ] 63.1 La mort et le jugement particulier
- [ ] 64.1 Le ciel, le purgatoire et l’enfer
- [ ] 65.1 La fin des temps

### La liturgie et les sacrements (15)

- [ ] 66.1 Le mystère célébré
- [ ] 66.2 Les signes de la célébration
- [ ] 67.1 La messe
- [ ] 68.1 L’année liturgique
- [ ] 68.2 La Semaine sainte et le Triduum pascal
- [ ] 68.3 La Liturgie des Heures
- [ ] 69.1 Les rites, les sacramentaux et la piété
- [ ] 70.1 Les sacrements en général
- [ ] 71.1 Le baptême
- [ ] 72.1 La confirmation
- [ ] 73.1 L’eucharistie
- [ ] 74.1 La pénitence
- [ ] 75.1 L’onction des malades
- [ ] 76.1 L’ordre
- [ ] 77.1 Le mariage

### La morale fondamentale (7)

- [ ] 78.1 La fin de l’homme
- [ ] 79.1 L’acte moral
- [ ] 80.1 La loi
- [ ] 81.1 La conscience
- [ ] 82.1 Les vertus cardinales et leurs annexes
- [ ] 82.2 Les vertus théologales
- [ ] 83.1 Le péché

### La morale appliquée (7)

- [ ] 84.1 Le Décalogue et les commandements envers Dieu
- [ ] 85.1 Le quatrième commandement
- [ ] 86.1 Le cinquième commandement : la vie humaine
- [ ] 87.1 La bioéthique
- [ ] 88.1 Les sixième et neuvième commandements
- [ ] 89.1 Les septième et dixième commandements
- [ ] 90.1 Le huitième commandement

### La doctrine sociale de l’Église (4)

- [ ] 91.1 Les principes de la doctrine sociale
- [ ] 92.1 Les grands textes de la doctrine sociale
- [ ] 93.1 La famille, le travail, l’économie et les idéologies
- [ ] 93.2 La communauté politique, la liberté religieuse, la culture, la communauté internationale, les migrations, l’écologie et la paix

### La vie spirituelle (6)

- [ ] 94.1 La prière
- [ ] 95.1 L’ascèse et le combat spirituel
- [ ] 96.1 Les étapes de la vie spirituelle
- [ ] 97.1 Le désert, l’Orient et saint Benoît
- [ ] 97.2 Le Moyen Âge
- [ ] 97.3 De saint Ignace au XXe siècle

### La vie de l’Église (5)

- [ ] 98.1 Le droit, ses codes, les fidèles et la structure de l’Église
- [ ] 98.2 Les sacrements, le mariage, les sanctions et les procès
- [ ] 99.1 La catéchèse
- [ ] 100.1 La théologie pastorale
- [ ] 101.1 La mission

### Dialogue et synthèse (13)

- [ ] 102.1 L’apologétique
- [ ] 103.1 L’œcuménisme
- [ ] 104.1 Le dialogue interreligieux
- [ ] 104.2 Les Témoins de Jéhovah
- [ ] 104.3 L’hindouisme réunionnais
- [ ] 105.1 La controverse
- [ ] 105.2 Face aux orthodoxes
- [ ] 105.3 Face aux protestants
- [ ] 105.4 Face à l’islam
- [ ] 105.5 Face à l’hindouisme
- [ ] 105.6 Face aux Témoins de Jéhovah
- [ ] 105.7 Face à l’athéisme
- [ ] 106.1 La synthèse
