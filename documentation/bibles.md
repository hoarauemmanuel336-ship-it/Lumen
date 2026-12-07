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
- **Ce que la Septante a en plus de l'hébreu** entre dans les deux Bibles : mots et membres de phrase comme versets entiers. Un verset entier garde la numérotation lettrée des éditions de la Septante (35a, 35b…), à la suite du verset hébreu qu'il suit (décision du 23 septembre). Seuls entrent les vrais ajouts, qui apportent quelque chose que l'hébreu n'a pas. Ce qui ne fait que répéter un autre passage (un doublet, un résumé, une liste reprise ailleurs) ou qui vient d'une autre édition du livre (les blocs grecs des livres des Rois et des Chroniques, l'ordre grec de Jérémie et de la fin de l'Exode) reste hors du texte, et pourra revenir dans les notes (décision du 7 décembre, Emmanuel : « fais ce qui est le mieux »). Ainsi la phrase que la Septante place en tête de Deutéronome 6:4, qui reprend Deutéronome 4:45, n'entre pas : le verset s'ouvre sur « Écoute, Israël ».
- **La Vulgate n'est pas une référence**, ni pour la Chérubin ni pour la Séraphin (décision du 20 septembre). La règle qui faisait prévaloir la leçon latine sur une variante est révoquée ; exemple donné par Emmanuel : Joël 2:23, où « le docteur de justice » vient de la Vulgate et non de l'hébreu. Seule la Vulgate est écartée : l'hébreu et le grec restent les références, et une leçon écartée à tort pour ce motif doit être rétablie (précision du 23 septembre ; exemple : Marc 1:1 garde « Fils de Dieu »).
- **L'hébreu suivi** est celui du codex de Leningrad, avec ses voyelles. Une lecture des mêmes consonnes avec d'autres voyelles, ou la forme écrite que les massorètes font lire autrement, peut être suivie quand la Septante la confirme et que la foi est engagée (Psaume 110:3, Isaïe 63:9, Ézéchiel 42:16). Une faute de copie évidente se corrige d'après des manuscrits hébreux ou les versions anciennes, et la leçon reçue va en note (Jérémie 27:1 « Sédécias », 2 Chroniques 22:2 et 22:6, 2 Maccabées 11:5) ; une conjecture d'éditeur que nul manuscrit ne porte ne se suit pas (1 Maccabées 6:37, 2 Pierre 3:10). Décisions du 7 décembre.
- **Chaque livre garde son texte propre** : un passage parallèle ne sert pas à corriger un autre livre (Samuel et Chroniques, Rois, Isaïe et Jérémie, Psaume 18 et 2 Samuel 22) ; mais là où l'original des deux est le même, les deux se traduisent mot pour mot de la même façon (décision du 7 décembre).
- **Les versets lettrés de la Septante** (décision du 7 décembre) : restent dans la Chérubin ceux d'Esther, de Daniel, des Proverbes, et les vrais ajouts de Josué 15:59a, 19:47a, 19:48a, 21:42a-d, 24:30a, 24:33a-b, 1 Samuel 30:28a, 1 Rois 8:53a, Job 2:9a-d, 19:4a, 36:28a-b et 42:17a-e. Sortent, parce qu'ils reprennent un autre passage ou une autre édition : Exode 39:32a (la fin grecque de l'Exode) ; 2 Samuel 5:16a ; 1 Rois 2:35a-o, 2:46a-l, 5:14a-b, 6:1a-d, 6:36a, 9:9a, 10:22a-c, 10:26a, 12:24a-z, 16:28a-h ; 2 Rois 1:18a-d ; 2 Chroniques 35:19a-d, 36:2a-c, 36:4a, 36:5a-d. Ils pourront revenir dans les notes.
- **Les titres des Psaumes** suivent l'hébreu seul ; les précisions que la Septante y ajoute (jour de la semaine, auteur) n'entrent pas (décision du 7 décembre).
- **Jérémie** suit l'hébreu seul : la Septante de ce livre est une autre édition, plus courte, et ses ajouts n'entrent pas (décision du 7 décembre).
- **Siracide** : le grec de Rahlfs, avec les versets de la forme grecque longue que la Bible de l'Église a reçus (1:5, 1:7, 1:21…) ; ce qui ne vient que du latin n'entre pas (décision du 7 décembre).
- **Nouveau Testament** : le grec du texte des éditions critiques, Nestle-Aland (28e édition), lu sur la SBLGNT et son apparat. Une leçon qu'aucun manuscrit grec ne porte ne se suit pas (2 Pierre 3:10).
- **Le lexique de traduction** (`documentation/bibles-lexique.md`) fixe les rendus communs de la Chérubin : noms de Dieu, mots clés, formules, mesures, noms propres, typographie. Il a été établi pendant la reprise de toute la Chérubin (décembre) et s'applique à tout le texte.
- **Le texte original sous les yeux.** Toute traduction, retraduction ou correction se fait avec le texte original ouvert à côté, verset par verset : l'hébreu ou l'araméen, le grec de la Septante, le grec du Nouveau Testament, selon le cas. L'IA rapatrie ce texte d'une source libre avant de commencer et ne traduit jamais de mémoire (Emmanuel : « ne travaille pas de mémoire »). Pour Tobie et Judith : la Septante éditée par Rahlfs (1935).
- **Tobie et Judith** se traduisent sur le grec, et non sur la Vulgate ; Tobie dans sa forme longue, celle du Codex Sinaiticus, confirmée par les fragments de Qumrân ; là où le Sinaiticus a une lacune (Tobie 4:7-19, 13:8-11, la fin de 11:19), la forme courte la comble, comme dans les grandes Bibles (décision du 6 décembre). Les notes, surlignages et signets posés dans ces deux livres sont convertis vers la nouvelle numérotation.
- **Esther** : les six passages grecs se lisent à leur place dans le récit, et non regroupés à la fin du livre comme dans la Vulgate (décision du 6 décembre). Ils suivent la numérotation de la Bible liturgique, qui est celle de l'édition grecque de Rahlfs : une lettre à la suite du verset hébreu qui les précède (1:1a à 1:1r avant 1:1, 3:13a à 3:13g, 4:17a à 4:17z, 5:1a à 5:2b, 8:12a à 8:12x, 10:3a à 10:3l). En 5:1-2, le grec remplace l'hébreu, comme dans la Bible liturgique. Ces passages se traduisent sur le grec. Le roi s'y appelle Artaxerxès dans la Séraphin, comme dans le grec, et Assuérus dans la Chérubin, pour que le lecteur reconnaisse le même roi que dans le reste du livre.
- **Le prologue du Siracide**, écrit par le petit-fils de Ben Sira quand il a traduit le livre en grec, entre dans les deux Bibles, traduit sur le grec (décision du 6 décembre). Il se lit en tête du chapitre 1, avant le verset 1, sous le titre « Prologue du traducteur », avec les 36 lignes de l'édition de Rahlfs numérotées en petit. Ce n'est pas un verset : ni note, ni surlignage, ni signet ne s'y posent.
- **Les courtes additions absentes des plus anciens manuscrits du Nouveau Testament** sont retirées du texte, comme dans la Bible liturgique : le numéro du verset est sauté (décision du 6 décembre). Sont retirés Matthieu 17:21, 18:11, 23:14 ; Marc 7:16, 9:44, 9:46, 11:26, 15:28 ; Luc 17:36, 23:17 ; Jean 5:3b-4 ; Actes 8:37, 15:34, 24:6b-8a, 28:29 ; Romains 16:24. Le texte suivi est celui des éditions critiques du grec (Nestle-Aland, 28e édition). Les trois grands passages que l'Église lit comme Écriture restent dans le texte : la finale de Marc (16:9-20), la femme adultère (Jean 7:53 à 8:11) et la sueur de sang (Luc 22:43-44). La louange finale du Notre Père (Matthieu 6:13) et la phrase sur les trois témoins dans le ciel (1 Jean 5:7-8) restent absentes. Quand le site aura des notes, chaque passage retiré y reviendra.
- **Qumrân et la Septante** : quand un manuscrit de Qumrân et la Septante s'accordent contre l'hébreu du Moyen Âge (le texte massorétique), les deux Bibles suivent leur leçon, plus ancienne (décision du 7 décembre). Exemples : Deutéronome 32:8 « fils de Dieu », 1 Samuel 1:24 « un taureau de trois ans » ; Isaïe 53:11 « il verra la lumière », Psaume 145:13 et Deutéronome 32:43 suivent déjà cette règle. Une leçon que Qumrân est seul à donner n'entre pas dans le texte : le paragraphe sur Nahash qu'un manuscrit place après 1 Samuel 10:27 reste hors du texte, et pourra revenir dans une note. Chaque cas se traite à part, les trois textes sous les yeux : l'hébreu massorétique (codex de Leningrad), la Septante (Rahlfs, et l'ancienne Septante pour Daniel) et les manuscrits bibliques de Qumrân (édition d'Abegg). Seules comptent les lettres lisibles sur les rouleaux, jamais ce que les éditeurs modernes ont reconstitué ; les phylactères et les extraits liturgiques ne comptent pas. Le relevé du 7 décembre a changé, petits écarts compris : Exode 1:1, 1:5, 2:6, 3:16, 4:6, 10:15, 12:3, 23:8, 32:11 ; Lévitique 17:11, 22:5, 26:24 ; Nombres 22:32, 23:3, 31:48 ; Deutéronome 7:15, 7:23, 11:8, 31:1, 32:8, 33:8 ; Josué 10:11 ; 1 Samuel 1:23, 1:24, 2:17, 2:20, 2:21, 2:22, 2:28, 2:33, 5:10, 6:3, 6:4, 6:20, 10:26, 11:8, 17:4, 20:30, 21:1, 22:10, 23:14 ; 2 Samuel 5:9, 22:33, 24:17 ; Psaumes 33:1, 104:1, 130:6 ; Ecclésiaste 7:19 ; Isaïe 37:9, 37:20, 41:11, 49:24, 51:23, 52:6, 52:8 ; Daniel 2:40, 5:7, 8:3, 8:4 ; Zacharie 3:9. Le fils de Saül garde le nom d'Ishboshet en 2 Samuel 4, même là où Qumrân et la Septante l'appellent Mefibosheth, pour qu'on ne le confonde pas avec le fils de Jonathan. Jérémie, dont un manuscrit de Qumrân suit la forme courte de la Septante, reste hors de cette règle : c'est une autre édition du livre entier, qui demandera sa propre décision.
- **Psaumes** : la numérotation reste celle de l'hébreu, titres comptés comme verset 1. Le titre de chaque psaume donne entre parenthèses le numéro de la Bible grecque, celui que la liturgie annonce souvent, là où il diffère : « Psaume 51 (50) », « Psaume 116 (114-115) » (décision du 6 décembre). La recherche et les numéros des versets suivent l'hébreu.

### Les choix de traduction

- **Le nom divin** (*YHWH*) : « Yahvé » dans la Séraphin (et non « Yahweh », correction du 20 septembre) ; « le Seigneur » dans la Chérubin.
- **Les mesures, les monnaies et les mois** : convertis en équivalents modernes dans la Chérubin ; gardés tels que dans l'original dans la Séraphin (décision du 19 septembre).
- **« Satan »** s'écrit sans article dans la Séraphin, même là où l'hébreu a l'article, par exemple en Job 1 et 2 ou en Zacharie 3 (décision du 27 septembre).
- **« Je suis »** (grec *egō eimi*) : Marc 14:62 se rend « Je le suis », sans majuscule ; Exode 3:14 garde la majuscule : « “Je Suis” m'a envoyé ». Les deux Bibles s'alignent (décisions du 18 octobre).
- **Le commandement** se rend « Tu ne commettras pas de meurtre » dans les deux Bibles ; le rendre par « tuer » est pour Emmanuel une erreur (décision du 26 octobre).
- **Les « entrailles »** au sens de tendresse ou de cœur, devenues obscures en français, se rendent par le sens : Colossiens 3:12 « d'une tendre compassion », Luc 1:78 « la tendresse et la miséricorde ». La même règle vaut pour toutes les tournures rendues mot à mot qui deviennent obscures en français, à chercher partout (décision du 13 novembre).
- **Passages souvent mal traduits**, à rendre avec justesse : Psaume 23:6 « me poursuit » plutôt que « m'accompagne », et les rendus fautifs connus comme « mâcher ma chair » ou « tes Créateurs ».
- **La précision théologique passe avant l'aisance** dans la Chérubin (décision du 7 décembre ; Emmanuel : « je veux être précis théologiquement »). Quand un mot de l'original porte un sens théologique, comme une image qui relie un passage à un autre ou une notion de doctrine, la Chérubin le garde, même si une tournure plus courante se lirait mieux. Exemple : Jean 1:14 « il a dressé sa tente parmi nous » (grec *eskḗnōsen*), qui relie l'Incarnation à la tente de la rencontre, que la gloire de Dieu remplissait au désert, et à la Sagesse qui dresse sa tente en Jacob (Siracide 24:8) ; « il a habité parmi nous » perdait ce lien.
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
- **Daniel** : les passages grecs sont à leur place, en 3:24-90 (le chapitre 3 a 100 versets, numérotation catholique), au chapitre 13 (Suzanne) et au chapitre 14 (Bel et le dragon).
- **Baruch** : le chapitre 6 est la Lettre de Jérémie.
- **Siracide** : traduit du grec.
- **Psaumes** : pas de Psaume 151, que la Bible grecque ajoute mais que l'Église catholique ne compte pas parmi les Écritures.
- **Jérémie** : ordre et longueur de l'hébreu (les oracles contre les nations aux chapitres 46 à 51).
- **Malachie et Joël** : divisions hébraïques (3 et 4 chapitres).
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

**Décision.** Tranchée le 6 décembre : chaque passage à sa place, avec la numérotation de la Bible liturgique (section 2). La Bible liturgique en ligne (AELF) numérote comme l'édition de Rahlfs ; les références du lectionnaire suivent parfois un découpage latin plus fin (par exemple « Est 4, 17n.p-r.aa.bb »). Le travail est fait.

### C. Le prologue du Siracide

**L'enjeu.** Le petit-fils de Ben Sira, qui a traduit le livre en grec, l'a ouvert par un prologue où il présente l'œuvre et les difficultés de la traduction. Ce prologue fait partie du livre dans les Bibles grecques.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB le donnent, avant le chapitre 1, sans numéro de chapitre.

**Les choix.** L'ajouter, dans les deux Bibles ; ne pas l'ajouter.

**Recommandation.** L'ajouter. Il faudra choisir comment le montrer sur le site, car il n'a pas de numéro de chapitre.

**Décision.** Tranchée le 6 décembre : le prologue est ajouté, en tête du chapitre 1 (section 2). Le travail est fait.

### D. Les passages absents des plus anciens manuscrits du Nouveau Testament

**L'enjeu.** Le Nouveau Testament nous est parvenu par des milliers de manuscrits. Certains passages manquent dans les plus anciens (IVᵉ siècle et avant) et sont considérés par la plupart des spécialistes comme ajoutés plus tard. Leur statut n'est pas le même pour tous : le Concile de Trente a reçu les livres « avec toutes leurs parties », et l'Église tient pour Écriture la finale longue de Marc (16:9-20), la femme adultère (Jean 7:53 à 8:11) et la sueur de sang (Luc 22:43-44), qui sont lus dans la liturgie. Les autres versets de la liste du point 3 sont de courtes additions, souvent reprises d'un passage parallèle.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB gardent dans le texte les trois grands passages, avec une note. Elles retirent du texte les courtes additions et les donnent en note.

**Les choix.** Tout garder dans le texte, comme aujourd'hui ; garder les trois grands passages et retirer les courtes additions (le numéro de verset restant vide, ou renvoyant à une note) ; tout garder, en marquant les courtes additions d'un signe discret.

**Recommandation.** Garder les trois grands passages dans le texte, et décider pour les courtes additions quand le site aura des notes (question I). D'ici là, les garder telles quelles évite des versets vides.

**Décision.** Tranchée le 6 décembre : les courtes additions sont retirées du texte, comme dans la Bible liturgique, et les trois grands passages restent (section 2). Le travail est fait.

### E. La numérotation des Psaumes

**L'enjeu.** La Bible hébraïque et la Bible grecque (suivie par la Vulgate et par la liturgie) ne découpent pas les Psaumes de la même façon : de 10 à 147, les numéros sont souvent décalés d'un. Les titres des psaumes comptent aussi, dans l'hébreu, comme premier verset.

**Ce que font les grandes Bibles.** La Bible de Jérusalem et la TOB suivent la numérotation hébraïque et donnent la grecque entre parenthèses. Le livre des Heures et le lectionnaire suivent la grecque, avec l'hébraïque entre parenthèses.

**Les choix.** Garder la numérotation hébraïque seule ; ajouter la grecque entre parenthèses dans le titre de chaque psaume (« Psaume 23 (22) »).

**Recommandation.** Ajouter la numérotation grecque entre parenthèses dans le titre des psaumes, pour que le lecteur retrouve aussitôt le psaume qu'il prie à l'office.

**Décision.** Tranchée le 6 décembre : le numéro grec entre parenthèses dans le titre (section 2). Le travail est fait.

### F. Quand suivre Qumrân ou la Septante plutôt que l'hébreu médiéval

**L'enjeu.** Le texte hébreu que nous lisons vient de copies du Moyen Âge. Les manuscrits de Qumrân, mille ans plus anciens, et la Septante donnent parfois une leçon différente et plus ancienne. Exemple : en Deutéronome 32:8, l'hébreu médiéval dit que Dieu a fixé les frontières des peuples « d'après le nombre des fils d'Israël », mais un manuscrit de Qumrân et la Septante disent « des fils de Dieu », ce qui s'accorde mieux avec la suite.

**Ce que font les grandes Bibles.** La Bible de Jérusalem suit souvent Qumrân et la Septante dans ces cas-là, en Deutéronome 32:8 notamment.

**Les choix.** Suivre l'hébreu médiéval partout, sauf ajouts de la Septante ; préférer la leçon la plus ancienne quand Qumrân et la Septante s'accordent contre l'hébreu médiéval.

**Recommandation.** Préférer la leçon de Qumrân quand elle rejoint la Septante, ce qui reste dans la règle « l'hébreu d'abord », puisque Qumrân est de l'hébreu. Ces cas sont peu nombreux et se traiteraient un par un.

**Décision.** Tranchée le 7 décembre : la leçon de Qumrân quand la Septante la confirme (section 2). Le relevé est fait et appliqué : soixante versets changent, petits écarts compris.

### G. Les précisions entre parenthèses dans la Chérubin

**L'enjeu.** La Chérubin rapproche les mois de notre calendrier et donne parfois l'année d'un événement, entre parenthèses, dans le texte même. Cela aide le lecteur, mais mêle au texte biblique des mots qui n'y sont pas, et la date d'un événement relève de l'explication plus que de la traduction.

**Ce que font les grandes Bibles.** Les Bibles à équivalence dynamique convertissent souvent les mesures et les dates dans le texte ; les Bibles d'étude mettent ces précisions en note.

**Les choix.** Garder les parenthèses ; garder la conversion des mois et retirer les années ; tout mettre en note quand le site en aura.

**Recommandation.** Garder la conversion des mois, qui suit la décision de convertir les mesures et les mois, et retirer les années ajoutées, qui sont du commentaire.

**Décision.** Tranchée le 7 décembre : en attendant les notes, les précisions restent entre parenthèses, mois comme années ; dans 1-2 Maccabées, l'année de l'ère des Séleucides reste dans le texte, en toutes lettres, suivie de sa conversion entre parenthèses (« en l'an cent quarante-trois (vers 169 avant Jésus-Christ) »). Quand le site aura des notes, toutes ces précisions y passeront. Aucune nouvelle explication n'entre dans le texte.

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
