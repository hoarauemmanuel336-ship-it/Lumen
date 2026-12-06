# Écrire les cours du parcours

Cette fiche réunit ce qu'une IA doit savoir pour écrire, pour le site, les cours du parcours « La foi catholique ». Elle vient s'ajouter à la skill cours-html d'Emmanuel, qui dit comment un cours se compose, et aux règles de contenu du guide (`CLAUDE.md`, « Le contenu ») : doctrine catholique, versets de la Chérubin, mots de la langue d'origine, typographie française.

## La commande

- Le parcours compte dix-huit blocs, cent cinq thèmes et neuf cent trente-deux sujets. **Un fichier de cours par thème**, qui réunit **un cours par sujet**, dans l'ordre du parcours.
- C'est Emmanuel qui choisit le bloc suivant ; les blocs s'écrivent donc dans le désordre.
- Pour chaque sujet, la liste « ce que tu y apprends » du parcours est la commande : elle est définitive et complète, et le cours la traite tout entière.
- Les cours vouvoient le lecteur, du début à la fin (consignes, exercices, autoévaluation, bilan compris). Les versets cités gardent le texte de la Bible tel qu'il est.
- Le texte de chaque cours passe par la skill humaniser.
- Les cours ne parlent ni de copier ni d'enregistrer (le site n'a pas ces boutons), et leurs introductions ne disent pas qu'ils sont faits « pour les débutants et les avancés ».

## Les renvois et les liens

Chaque passage d'un cours se lit par lui-même : une notion qu'il emploie s'y définit en une phrase, une démonstration sur laquelle il s'appuie s'y rappelle en ses propres termes (Emmanuel : retirer « tout les liens/renvoie à d'autres cours/leçon (sauf pour les pré requis) »). Les liens vers une autre leçon ou un autre cours se tiennent dans les `<prerequis>`, qui nomment les leçons et les cours sur lesquels la leçon s'appuie :

- vers un endroit du même fichier : `#ancre` ;
- vers un autre fichier de cours déjà écrit : `fichier.html#ancre` (l'ancre `ouverture-{lettre}` ouvre un cours à son début) ;
- vers un sujet dont le cours n'est pas encore écrit : `#sujet:{clé du sujet}`, la clé étant celle du parcours (par exemple `revelation.dei-verbum`). Le site ouvre le cours dès qu'il existe et, en attendant, dit qu'il n'est pas encore écrit.

Le texte des leçons, les introductions, les tableaux et les cartes ne portent ni lien ni renvoi vers un autre cours ou une autre leçon, et l'introduction d'un cours le présente par lui-même, sans le situer parmi les autres. Les exercices et leurs corrigés restent tels qu'ils ont été écrits. Quand un nouveau cours s'écrit, seuls ses propres prérequis pointent vers les cours déjà faits : les cours existants ne sont pas rouverts pour y poser des liens.

## Les versets de base de Mémoriser

Chaque bloc écrit reçoit sa section dans `contenu/memoriser.json` : une catégorie par thème, avec seulement les versets qui valent d'être sus par cœur, chacun avec sa note « pourquoi l'apprendre », passée par la skill humaniser. Pas de nombre fixe par thème ; ce qui sert surtout à comprendre reste dans les cours. Un même verset peut revenir dans plusieurs blocs.

## Mettre un cours en ligne

1. Inscrire chaque sujet traité dans `parcours/cours.json` (clé du sujet → `fichier.html#ouverture-{lettre}`).
2. Refaire le sommaire avec `node fabrication/cours-sommaire.js` suivi des fichiers.
3. Envoyer les fichiers au coffre par le robot, espèce « cours » (mode d'emploi dans `donnees.md`). Le robot découpe lui-même chaque fichier en un morceau par cours (`fabrication/cours-decoupe.js`), pour qu'Étude ne télécharge que le cours ouvert : on écrit et on envoie toujours le fichier du thème entier.
4. Déposer `cours.json`, le sommaire et `memoriser.json` sur `main`.

Comme tout ce qui change ce que voient les lecteurs, l'envoi et le dépôt attendent le « dépose-le » d'Emmanuel, ou celui de l'ami qui l'aide à écrire les cours depuis son propre compte ; un changement de contenu ne demande pas de captures d'écran.
