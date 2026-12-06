# Charte des Bibles du site

Cette charte dit comment sont faites la Chérubin et la Séraphin, les deux traductions françaises de la Bible propres à Lumen. Elle sert à deux choses. Toute IA qui touche au texte d'une des deux Bibles la lit en entier avant de commencer, pour ne défaire aucune décision prise. Emmanuel s'en sert pour réfléchir avec l'IA aux choix qui restent à faire : chaque question ouverte y est expliquée en langage courant, avec ce que font les grandes Bibles, les choix possibles et une recommandation.

Une décision n'entre dans la partie « Décisions prises » que quand Emmanuel l'a prise lui-même. Quand il tranche une question ouverte, elle passe dans cette partie, avec la date et, si elle change le texte, la correction est faite dans les deux Bibles quand il le demande.

## 1. Les deux traductions

### La Chérubin

Traduction à **équivalence dynamique** : elle rend le sens dans un français clair et courant, pour produire sur le lecteur d'aujourd'hui l'effet que le texte produisait sur ses premiers lecteurs. Elle peut changer la tournure d'une phrase ou expliciter une image. C'est la traduction ouverte par défaut sur le site, celle des citations dans les cours, les méditations et les introductions. Fichier : `contenu/bible.json`.

### La Séraphin

Traduction **littérale soignée** (décision du 19 septembre) : elle garde l'ordre des mots, les images et les tournures de l'original, dans un français qui se lit sans buter, proche de l'Osty ou de la TOB. Elle n'est ni une littérale stricte à la manière de Darby, ni un calque à la manière de Chouraqui. Elle a été menée sur toute la Bible d'affilée, sans livre pilote. Son nom est « Séraphin », en écho à la Chérubin ; on ne l'appelle pas « la littérale ». Fichier : `contenu/bible-seraphin.json`.

## 2. Décisions prises

### Le canon

Les 73 livres de la Bible catholique : 46 pour l'Ancien Testament, 27 pour le Nouveau, dans l'ordre des Bibles catholiques et par grands ensembles (voir l'index des fichiers). Les livres deutérocanoniques et les passages grecs d'Esther et de Daniel en font pleinement partie.

### Les textes de base

- **Ancien Testament** : l'hébreu (et l'araméen) est prioritaire. La Septante peut servir quand c'est justifié ; Emmanuel n'a jamais demandé de l'écarter, et il la tient pour inspirée (décisions du 20 et du 23 septembre).
- **Ce que la Septante a en plus de l'hébreu** entre dans les deux Bibles : mots et membres de phrase comme versets entiers. Un verset entier garde la numérotation lettrée des éditions de la Septante (35a, 35b…), à la suite du verset hébreu qu'il suit (décision du 23 septembre).
- **La Vulgate n'est pas une référence**, ni pour la Chérubin ni pour la Séraphin (décision du 20 septembre). La règle qui faisait prévaloir la leçon latine sur une variante est révoquée ; exemple donné par Emmanuel : Joël 2:23, où « le docteur de justice » vient de la Vulgate et non de l'hébreu. Seule la Vulgate est écartée : l'hébreu et le grec restent les références, et une leçon écartée à tort pour ce motif doit être rétablie (précision du 23 septembre ; exemple : Marc 1:1 garde « Fils de Dieu »).
- **Nouveau Testament** : le grec.
- **Le texte original sous les yeux.** Toute traduction, retraduction ou correction se fait avec le texte original ouvert à côté, verset par verset : l'hébreu ou l'araméen, le grec de la Septante, le grec du Nouveau Testament, selon le cas. L'IA rapatrie ce texte d'une source libre avant de commencer et ne traduit jamais de mémoire (Emmanuel : « ne travaille pas de mémoire »). Pour Tobie et Judith : la Septante éditée par Rahlfs (1935).
- **Tobie et Judith** se traduisent sur le grec, et non sur la Vulgate ; Tobie dans sa forme longue, celle du Codex Sinaiticus, confirmée par les fragments de Qumrân ; là où le Sinaiticus a une lacune (Tobie 4:7-19, 13:8-11, la fin de 11:19), la forme courte la comble, comme dans les grandes Bibles (décision du 6 décembre). Les notes, surlignages et signets posés dans ces deux livres sont convertis vers la nouvelle numérotation.

### Les choix de traduction

- **Le nom divin** (*YHWH*) : « Yahvé » dans la Séraphin (et non « Yahweh », correction du 20 septembre) ; « le Seigneur » dans la Chérubin.
- **Les mesures, les monnaies et les mois** : convertis en équivalents modernes dans la Chérubin ; gardés tels que dans l'original dans la Séraphin (décision du 19 septembre).
- **« Satan »** s'écrit sans article dans la Séraphin, même là où l'hébreu a l'article, par exemple en Job 1 et 2 ou en Zacharie 3 (décision du 27 septembre).
- **« Je suis »** (grec *egō eimi*) : Marc 14:62 se rend « Je le suis », sans majuscule ; Exode 3:14 garde la majuscule : « “Je Suis” m'a envoyé ». Les deux Bibles s'alignent (décisions du 18 octobre).
- **Le commandement** se rend « Tu ne commettras pas de meurtre » dans les deux Bibles ; le rendre par « tuer » est pour Emmanuel une erreur (décision du 26 octobre).
- **Les « entrailles »** au sens de tendresse ou de cœur, devenues obscures en français, se rendent par le sens : Colossiens 3:12 « d'une tendre compassion », Luc 1:78 « la tendresse et la miséricorde ». La même règle vaut pour toutes les tournures rendues mot à mot qui deviennent obscures en français, à chercher partout (décision du 13 novembre).
- **Passages souvent mal traduits**, à rendre avec justesse : Psaume 23:6 « me poursuit » plutôt que « m'accompagne », et les rendus fautifs connus comme « mâcher ma chair » ou « tes Créateurs ».
- **Le contresens théologique** compte comme un contresens. Exemple : Romains 12:2 rendu autrefois « renouvelez votre intelligence », comme s'il n'y avait pas de grâce.
- **Les noms propres** : un nom écrit de deux façons ne s'harmonise que si l'original a lui-même la même forme.

### La façon de travailler

- Une correction se fait dans le fichier de la traduction concernée ; l'autre traduction s'aligne quand Emmanuel le demande.
- Après toute modification du texte, la skill « bible » d'Emmanuel, qui contient les deux Bibles en texte intégral, lui est relivrée à jour.
- Toute modification du texte s'inscrit aussi dans le rapport des répercussions (`documentation/bibles-repercussions.md`) : chaque endroit du site à corriger en conséquence (citations des cours, des diagrammes et des introductions, Mémoriser, notes des lecteurs, skill « bible ») y a sa ligne, cochée quand c'est corrigé et déposé ; le fichier disparaît quand tout est corrigé.
- Pour une relecture de la Bible, on en parle d'abord : la tâche ne se lance que quand Emmanuel le dit.
- « Passer la Bible au crible », c'est lire 100 % du texte, tous les livres, sans survoler, corriger directement, puis livrer un rapport à la fin.
- Critères de relecture : texte abîmé ou tronqué, contresens (théologique compris), passages souvent mal traduits, français fautif ou devenu obscur, incohérences internes (titres de sections compris), noms propres, typographie.

## 3. État constaté du texte (6 décembre)

Relevé fait en préparant les introductions des livres. Ce sont des constats, pas des décisions.

- **Versets lettrés tirés de la Septante**, les mêmes dans les deux Bibles : Exode 39:32a ; Josué 15:59a, 19:47a, 19:48a, 21:42d, 24:30a, 24:33a-b ; 1 Samuel 30:28a ; 2 Samuel 5:16a ; 1 Rois 2:35a-o, 2:46a-l, 5:14a-b, 6:1a-d, 6:36a, 8:53a, 9:9a, 10:22a-c, 10:26a, 12:24a-z, 16:28a-h ; 2 Rois 1:18a-d ; 2 Chroniques 35:19a-d, 36:2a-c, 36:4a, 36:5a-d ; Job 2:9a-d, 19:4a, 36:28a-b, 42:17a-e ; Proverbes, à 31 endroits, de 3:16a à 28:17a. Ils sont écrits à l'intérieur du verset hébreu qu'ils suivent.
- **Ajouts de la Septante à l'intérieur d'un verset** : par exemple Genèse 4:8 (« Allons aux champs ») et 1 Samuel 10:1.
- **Esther** : le texte hébreu de 1:1 à 10:3, puis les passages grecs regroupés de 10:4 à 16:24, à la manière de la Vulgate (question ouverte B).
- **Daniel** : les passages grecs sont à leur place, en 3:24-90 (le chapitre 3 a 100 versets, numérotation catholique), au chapitre 13 (Suzanne) et au chapitre 14 (Bel et le dragon).
- **Baruch** : le chapitre 6 est la Lettre de Jérémie.
- **Siracide** : traduit du grec ; le prologue du traducteur n'y figure pas (question ouverte C).
- **Psaumes** : numérotation hébraïque, titres comptés comme verset 1 ; pas de Psaume 151 (question ouverte E).
- **Jérémie** : ordre et longueur de l'hébreu (les oracles contre les nations aux chapitres 46 à 51).
- **Malachie et Joël** : divisions hébraïques (3 et 4 chapitres).
- **Nouveau Testament** : les deux Bibles gardent dans le texte des passages absents des plus anciens manuscrits : Matthieu 17:21, 18:11, 23:14 ; Marc 7:16, 9:44, 9:46, 11:26, 15:28, 16:9-20 ; Luc 17:36, 22:43-44, 23:17 ; Jean 5:3b-4, 7:53 à 8:11 ; Actes 8:37, 15:34, 24:6b-8, 28:29 ; Romains 16:24. Elles n'ont pas la louange finale du Notre Père en Matthieu 6:13 ni la phrase sur les trois témoins dans le ciel en 1 Jean 5:7-8 (le « comma johannique », absent des manuscrits grecs anciens) (question ouverte D).
- **Deutéronome 32:8** : « d'après le nombre des fils d'Israël », selon l'hébreu des copies médiévales (question ouverte F).
- **Précisions entre parenthèses dans la Chérubin** : environ 120 dates rapprochées de notre calendrier, comme « (vers octobre-novembre) », et quelques années (« vers 167 avant Jésus-Christ » en 1 Maccabées 1:54). La Séraphin n'en a pas (question ouverte G).
- **Typographie** : les deux Bibles écrivent l'apostrophe droite (') et non l'apostrophe courbe (’) que demandent les règles du site ; les espaces insécables devant la ponctuation double sont en place (question ouverte H).

## 4. Questions ouvertes

Rangées par ordre d'importance. Pour chacune : ce qui est en jeu, ce que font les grandes Bibles, les choix possibles, et la recommandation de l'IA. La décision revient à Emmanuel.

### A. Tobie et Judith : quitter la Vulgate

**L'enjeu.** Les deux livres ne nous sont parvenus complets qu'en grec. Saint Jérôme les a traduits en latin vite et librement, d'après un texte araméen aujourd'hui perdu ; sa Vulgate est plus courte et parfois différente. La Chérubin et la Séraphin suivent aujourd'hui ce latin, contre la décision prise. Tobie existe de plus en grec sous deux formes : une forme courte, et une forme longue, plus ancienne selon la plupart des spécialistes, confirmée par des fragments araméens et hébreux trouvés à Qumrân.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB traduisent le grec, et pour Tobie la forme longue.

**Les choix.** Retraduire les deux livres sur le grec (Tobie dans sa forme longue ou courte) ; ou garder la Vulgate pour ces deux livres, en exception à la règle.

**Recommandation.** Retraduire les deux livres sur le grec, Tobie dans sa forme longue, dans les deux Bibles. C'est la seule solution cohérente avec la décision de ne pas suivre la Vulgate. La numérotation des versets changera : notes, surlignages et signets posés dans ces deux livres devront être convertis.

**Décision.** Tranchée le 6 décembre : les deux livres sont retraduits sur le grec, Tobie dans sa forme longue, dans les deux Bibles (section 2). La retraduction est faite.

### B. Esther : où placer les passages grecs

**L'enjeu.** Le grec d'Esther ajoute six passages au texte hébreu : le songe de Mardochée, les deux édits du roi, les prières de Mardochée et d'Esther, l'explication du songe. Saint Jérôme les a sortis du récit et regroupés à la fin du livre (10:4 à 16:24), ce que font aujourd'hui les deux Bibles du site. Lu ainsi, le livre raconte la fin de l'histoire avant les prières qui en font le cœur.

**Ce que font les grandes Bibles.** La Bible de Jérusalem remet chaque passage à sa place dans le récit, marqué d'une lettre (A à F). La TOB donne deux traductions complètes, celle de l'hébreu et celle du grec. Les lectures de la messe (AELF) suivent l'ordre du récit, avec une numérotation comme « Esther 4:17k ».

**Les choix.** Garder le regroupement à la fin ; remettre les passages à leur place, avec la numérotation lettrée de la liturgie ; donner deux livres d'Esther, hébreu et grec.

**Recommandation.** Remettre chaque passage à sa place dans le récit, avec la numérotation de la liturgie, qui est celle que le lecteur retrouve à la messe. Notes, surlignages et signets des chapitres 10 à 16 devront être convertis.

### C. Le prologue du Siracide

**L'enjeu.** Le petit-fils de Ben Sira, qui a traduit le livre en grec, l'a ouvert par un prologue où il présente l'œuvre et les difficultés de la traduction. Ce prologue fait partie du livre dans les Bibles grecques.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB le donnent, avant le chapitre 1, sans numéro de chapitre.

**Les choix.** L'ajouter, dans les deux Bibles ; ne pas l'ajouter.

**Recommandation.** L'ajouter. Il faudra choisir comment le montrer sur le site, car il n'a pas de numéro de chapitre.

### D. Les passages absents des plus anciens manuscrits du Nouveau Testament

**L'enjeu.** Le Nouveau Testament nous est parvenu par des milliers de manuscrits. Certains passages manquent dans les plus anciens (IVᵉ siècle et avant) et sont considérés par la plupart des spécialistes comme ajoutés plus tard. Leur statut n'est pas le même pour tous : le Concile de Trente a reçu les livres « avec toutes leurs parties », et l'Église tient pour Écriture la finale longue de Marc (16:9-20), la femme adultère (Jean 7:53 à 8:11) et la sueur de sang (Luc 22:43-44), qui sont lus dans la liturgie. Les autres versets de la liste du point 3 sont de courtes additions, souvent reprises d'un passage parallèle.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB gardent dans le texte les trois grands passages, avec une note. Elles retirent du texte les courtes additions et les donnent en note.

**Les choix.** Tout garder dans le texte, comme aujourd'hui ; garder les trois grands passages et retirer les courtes additions (le numéro de verset restant vide, ou renvoyant à une note) ; tout garder, en marquant les courtes additions d'un signe discret.

**Recommandation.** Garder les trois grands passages dans le texte, et décider pour les courtes additions quand le site aura des notes (question I). D'ici là, les garder telles quelles évite des versets vides.

### E. La numérotation des Psaumes

**L'enjeu.** La Bible hébraïque et la Bible grecque (suivie par la Vulgate et par la liturgie) ne découpent pas les Psaumes de la même façon : de 10 à 147, les numéros sont souvent décalés d'un. Les titres des psaumes comptent aussi, dans l'hébreu, comme premier verset.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB suivent la numérotation hébraïque et donnent la grecque entre parenthèses. Le livre des Heures et le lectionnaire suivent la grecque, avec l'hébraïque entre parenthèses.

**Les choix.** Garder la numérotation hébraïque seule ; ajouter la grecque entre parenthèses dans le titre de chaque psaume (« Psaume 23 (22) »).

**Recommandation.** Ajouter la numérotation grecque entre parenthèses dans le titre des psaumes, pour que le lecteur retrouve aussitôt le psaume qu'il prie à l'office.

### F. Quand suivre Qumrân ou la Septante plutôt que l'hébreu médiéval

**L'enjeu.** Le texte hébreu que nous lisons vient de copies du Moyen Âge. Les manuscrits de Qumrân, mille ans plus anciens, et la Septante donnent parfois une leçon différente et plus ancienne. Exemple : en Deutéronome 32:8, l'hébreu médiéval dit que Dieu a fixé les frontières des peuples « d'après le nombre des fils d'Israël », mais un manuscrit de Qumrân et la Septante disent « des fils de Dieu », ce qui s'accorde mieux avec la suite.

**Ce que font les grandes Bibles.** La Bible de Jérusalem suit souvent Qumrân et la Septante dans ces cas-là, en Deutéronome 32:8 notamment.

**Les choix.** Suivre l'hébreu médiéval partout, sauf ajouts de la Septante ; préférer la leçon la plus ancienne quand Qumrân et la Septante s'accordent contre l'hébreu médiéval.

**Recommandation.** Préférer la leçon de Qumrân quand elle rejoint la Septante, ce qui reste dans la règle « l'hébreu d'abord », puisque Qumrân est de l'hébreu. Ces cas sont peu nombreux et se traiteraient un par un.

### G. Les précisions entre parenthèses dans la Chérubin

**L'enjeu.** La Chérubin rapproche les mois de notre calendrier et donne parfois l'année d'un événement, entre parenthèses, dans le texte même. Cela aide le lecteur, mais mêle au texte biblique des mots qui n'y sont pas, et la date d'un événement relève de l'explication plus que de la traduction.

**Ce que font les grandes Bibles.** Les Bibles à équivalence dynamique convertissent souvent les mesures et les dates dans le texte ; les Bibles d'étude mettent ces précisions en note.

**Les choix.** Garder les parenthèses ; garder la conversion des mois et retirer les années ; tout mettre en note quand le site en aura.

**Recommandation.** Garder la conversion des mois, qui suit la décision de convertir les mesures et les mois, et retirer les années ajoutées, qui sont du commentaire.

### H. La typographie du texte

**L'enjeu.** Les deux Bibles écrivent l'apostrophe droite, alors que tout le reste du site suit la typographie française, avec l'apostrophe courbe. Les citations des cours, des méditations et des introductions prennent l'apostrophe courbe, ce qui fait deux écritures d'un même verset.

**Les choix.** Passer les deux Bibles à l'apostrophe courbe ; les laisser telles quelles.

**Recommandation.** Passer à l'apostrophe courbe dans les deux Bibles, en vérifiant que la recherche et Mémoriser retrouvent les versets de la même façon (un verset de Mémoriser comparé à celui de la Bible ne doit pas paraître différent).

### I. Des notes au bas du texte

**L'enjeu.** Les Bibles d'étude expliquent en note un mot difficile, une variante des manuscrits, un renvoi à un passage parallèle. Le site n'a pas de notes de traduction. Plusieurs des questions ci-dessus (D, G) se règlent plus simplement avec des notes.

**Les choix.** Pas de notes ; des notes courtes de traduction et de manuscrits ; des notes d'étude plus complètes.

**Recommandation.** Commencer par des notes courtes, limitées aux variantes des manuscrits et aux choix de traduction, ce qui est le minimum pour une Bible sérieuse. C'est une question d'interface autant que de texte, à préparer avec captures.

### J. La partie « Le texte » des introductions

Les introductions des livres (`contenu/introductions/`) s'arrêtent pour l'instant à « La place dans la Bible ». La partie sur le texte (langue d'origine, manuscrits, choix des deux Bibles) s'écrira quand les questions ci-dessus seront tranchées et le texte fixé, d'après cette charte.
