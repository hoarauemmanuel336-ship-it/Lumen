# Consigne commune : bloc « L’Église et la Vierge Marie »

Vous écrivez **un cours** du parcours d'étude « La foi catholique » du site Lumen (lumenveritatis.net), site catholique d'Emmanuel. Soixante et un cours s'écrivent, par vagues, un par rédacteur ; cette consigne est la même pour tous. Lisez-la en entier avant d'écrire.

## 1. À lire avant d'écrire (en entier)

1. La skill cours-html : `/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/cours-html/SKILL.md`. Elle dit comment un cours se compose et donne le format du contenu. Suivez-la à la lettre, sauf sur les points que cette consigne règle autrement (assemblage, relecture : voir § 9).
2. La skill humaniser : `/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/humaniser/SKILL.md`.
3. La skill bible : `/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/bible/SKILL.md`. Le texte de la Chérubin est dans le dossier `cherubin/` à côté.
4. Le guide du site, section « Le contenu » : `/home/claude/lumen/CLAUDE.md`, et la fiche `/home/claude/lumen/documentation/cours.md`.
5. Le modèle `/home/claude/eglise/modele.html` : une introduction, une leçon et le début d'un bilan tirés d'un cours déjà en ligne. C'est la profondeur, la densité et le ton attendus. Trois différences : le modèle tutoie, vous vouvoyez ; le modèle cite parfois un verset par sa seule référence, vous donnez toujours son texte ; le modèle porte encore des liens et des renvois vers d'autres leçons (« (leçon 2) »), écrits avant la règle du § 7 : vous n'en faites pas.
6. Votre commande (le fichier que le message de lancement vous donne, dans `/home/claude/eglise/commandes/`), puis le plan du bloc (§ 3) et la liste des sujets (`/home/claude/eglise/sujets-et-liens.md`) pour savoir ce que les autres cours traitent.

## 2. Le bloc

Le bloc « L’Église et la Vierge Marie » expose ce que la foi catholique croit de l'Église (son mystère, ses notes, sa constitution hiérarchique, les laïcs et la vie consacrée, l'Église et le salut, la communion et le culte des saints) et de la Vierge Marie (Mère de Dieu, Immaculée Conception et Assomption, Marie dans l'Église). Un thème = un fichier ; un sujet = un cours dans ce fichier.

**Ce qu'est un cours de doctrine ici.** Il expose ce que l'Église croit et enseigne, en montrant d'où cela vient : l'Écriture d'abord (citée depuis la Chérubin, § 5), puis les Pères, les conciles et le Magistère, enfin la réflexion des théologiens qui fait comprendre. Les textes de référence sont surtout *Lumen gentium* (en particulier le chapitre VIII pour Marie), *Unitatis redintegratio*, *Dei Verbum*, *Ad gentes*, *Perfectae caritatis*, *Apostolicam actuositatem*, *Pastor aeternus* (Vatican I), *Mystici Corporis* (Pie XII), *Ineffabilis Deus* (Pie IX, 1854), *Munificentissimus Deus* (Pie XII, 1950), *Marialis cultus* (Paul VI), *Redemptoris Mater* et *Rosarium Virginis Mariae* (Jean-Paul II), *Dominus Iesus* (2000), la note doctrinale du Dicastère pour la doctrine de la foi sur les titres mariaux (*Mater populi fidelis*, 2025 ; vérifiez-la en ligne avant d’en parler) si votre sujet la touche, le Code de droit canonique, et le Catéchisme de l'Église catholique (n. 748-975 pour l'Église et Marie). Citez-les exactement (vérification sur vatican.va) ou paraphrasez sans guillemets.

**Le degré d'autorité de chaque affirmation.** Distinguez toujours ce qui est de foi définie (par exemple la maternité divine, Éphèse 431 ; la virginité perpétuelle ; l'Immaculée Conception, 1854 ; l'Assomption, 1950 ; la primauté et l'infaillibilité du pape, 1870), ce qui est enseigné par le Magistère ordinaire, ce qui est une opinion théologique commune, et ce qui reste débattu entre théologiens catholiques (par exemple la manière dont l'Église « subsiste » dans l'Église catholique, la médiation de Marie, la question de la mort de Marie avant son Assomption, le caractère surnaturel d'une apparition). Les apparitions reconnues relèvent de la révélation privée : dites ce que la reconnaissance de l'Église signifie et ne signifie pas (CEC 67 ; normes du Dicastère pour la doctrine de la foi de 2024 pour le discernement des phénomènes surnaturels, à vérifier en ligne avant d'en parler).

**Les autres confessions chrétiennes** (orthodoxes, protestants, anglicans) se présentent d'abord comme elles se comprennent elles-mêmes, honnêtement et sans caricature, puis se jugent selon la doctrine catholique, avec le respect que demande *Unitatis redintegratio*. Les objections protestantes (sur l'Église, les saints, Marie) reçoivent leur forme la plus forte avant la réponse catholique.

**Partage de la matière avec les autres blocs**, pour éviter les redites :
- l'histoire de l'Église (conciles, papes, schismes, Réforme, Vatican I et II) est racontée dans « L’histoire de l’Église » (écrit) : ici, elle se rappelle d'une phrase, dite en ses propres termes, et le cours expose la doctrine ;
- la Révélation, la Tradition et le Magistère comme tels (infaillibilité, degrés d'assentiment) sont dans « La Révélation et sa transmission » (écrit) ; les sacrements (dont l'ordre, le baptême, le mariage) dans « La liturgie et les sacrements » (écrit) ; la grâce dans « L’Esprit Saint et la grâce » (écrit) ; les fins dernières et le purgatoire dans « Les fins dernières » (écrit) ; l'Incarnation et le Christ dans « Jésus-Christ » (écrit) ; les Pères comme auteurs dans « Les Pères de l’Église » (écrit) ; la vie spirituelle et la prière dans « La vie spirituelle » (écrit) ; le droit canonique et la mission dans « La vie de l’Église » (écrit) : ce qui vient de ces cours se rappelle en une phrase, sans lien ni renvoi dans le texte ; un cours dont votre leçon dépend vraiment se nomme dans ses `<prerequis>` ;
- dans ce bloc, chaque notion a son cours : un autre cours qui la croise la rappelle d'une phrase, sans la refaire et sans y renvoyer.

Un élément qui figure dans la commande d'un autre sujet se rappelle d'une phrase, sans être développé et sans renvoi. Ce que votre commande contient, vous le traitez à fond, même s'il touche à un autre sujet. La liste des sujets sert à savoir ce que les autres cours traitent, et à écrire les liens de vos `<prerequis>`.

## 3. Plan du bloc : fichiers, cours et lettres

Les lettres sont fixées : écrivez-les dans l'attribut `lettre` de votre `<cours>`.

**Fichier `54-le-mystere-de-l-eglise.html`** (thème « Le mystère de l’Église »)
l Le mot Église et le dessein de Dieu · i Les images bibliques de l’Église · e L’Église visible et spirituelle · s L’Église, sacrement et communion · p L’Église particulière et l’Église universelle · h L’ecclésiologie dans l’histoire · c La constitution Lumen gentium

**Fichier `55-les-notes-de-l-eglise.html`** (thème « Les notes de l’Église »)
l Les notes de l’Église · u L’unité de l’Église · s La sainteté de l’Église · c La catholicité de l’Église · a L’apostolicité de l’Église · e « Subsiste dans » et les éléments hors de l’Église

**Fichier `56-la-constitution-hierarchique-de-l-eglise.html`** (thème « La constitution hiérarchique de l’Église »)
l Les Douze et la succession apostolique · p La primauté de Pierre · j Le pape et sa juridiction · c Le collège des évêques et la collégialité · e L’évêque · r Les prêtres · d Les diacres · t Les trois charges

**Fichier `57-laics-et-vie-consacree.html`** (thème « Laïcs et vie consacrée »)
l Les fidèles du Christ et leurs états de vie · s Sacerdoce commun et sacerdoce ministériel · v La vocation des laïcs · c Les conseils évangéliques · f Les formes de vie consacrée · g Les grands ordres religieux

**Fichier `58-l-eglise-et-le-salut.html`** (thème « L’Église et le salut »)
l « Hors de l’Église, point de salut » · a L’appartenance à l’Église · e L’Église, sacrement universel du salut · d La déclaration Dominus Iesus · s Le salut de ceux qui ignorent l’Évangile · f La lettre de 1949 et l’affaire Feeney · n La nécessité de la mission

**Fichier `59-la-communion-des-saints-et-le-culte-des-saints.html`** (thème « La communion des saints et le culte des saints »)
l La communion des saints · d Latrie, dulie, hyperdulie · i L’intercession des saints · c La canonisation · s Les images saintes · r Les reliques · o Les objections protestantes sur les saints

**Fichier `60-marie-mere-de-dieu.html`** (thème « Marie, Mère de Dieu »)
l Marie dans l’Écriture · a L’Annonciation · t La Théotokos, Mère de Dieu · v La virginité perpétuelle · f Les « frères de Jésus »

**Fichier `61-immaculee-conception-et-assomption.html`** (thème « Immaculée Conception et Assomption »)
l Marie, nouvelle Ève · i L’Immaculée Conception · h L’histoire du dogme de l’Immaculée Conception · s La sainteté de Marie · a L’Assomption · d La Dormition

**Fichier `62-marie-dans-l-eglise.html`** (thème « Marie dans l’Église »)
l Marie, Mère et figure de l’Église · c Coopération au salut et médiation maternelle · i L’intercession et la royauté de Marie · m Le culte marial · r Le Rosaire · y Les mystères du Rosaire · g Les grandes prières mariales · a Les apparitions mariales reconnues · v Le chapitre VIII de Lumen gentium

Le titre de votre `<cours>` est le titre du sujet tel qu'il figure ci-dessus (sans balise dans l'attribut). Le sous-titre, bref, dit ce que le cours fait comprendre (voyez le modèle).

## 4. La commande

La liste de votre sujet est la commande : **elle est définitive et complète, et le cours la traite tout entière**, chaque élément, dans un ordre d'apprentissage. Rien n'en est omis ; vous pouvez ajouter ce qui est nécessaire pour la comprendre. Un élément qui annonce « un tout » suivi de ses parties (par exemple « Ses trois niveaux… : un tout qui va des principes à l'action », puis chaque niveau) se traite comme un ensemble dont chaque partie reçoit sa place.

Taille attendue, comme les cours déjà en ligne : **8 à 12 leçons** selon la matière ; chaque leçon de l'ordre de 15 à 20 Ko de contenu, avec 3 à 5 parties, des encadrés, 1 à 3 « Vérifie », L'essentiel (5 à 8 phrases), 4 à 7 mots clés, **5 à 7 exercices** de niveaux 1 à 3 avec corrigés développés, et l'autoévaluation (une affirmation par objectif). Le bilan compte 5 à 7 exercices qui croisent plusieurs leçons.

## 5. Règles de fond

- **Doctrine catholique.** Lecture selon la doctrine et la théologie de l'Église catholique. Sur une question d'interprétation, donnez la lecture la plus juste, fondée sur les Pères, la tradition et le Magistère. Distinguez ce que l'Église enseigne comme principe permanent de ce qui relève d'un jugement lié aux circonstances ou d'une opinion de théologiens.
- **Exactitude.** Dates, numéros de paragraphes, noms, chiffres et citations doivent être justes. Une citation d'un document du Magistère se donne mot pour mot ; si vous n'êtes pas sûr de son libellé exact, vérifiez-le (WebSearch puis WebFetch, de préférence sur vatican.va) ou paraphrasez sans guillemets. Les faits récents (par exemple tout ce qui touche à Léon XIV, élu en 2025, à François ou aux événements des dernières années) se vérifient toujours en ligne avant d'en dire quoi que ce soit. Chaque date, chaque nom, chaque numéro de document du Magistère et chaque extrait se vérifie ; quand les sources ou les interprétations varient, dites-le. N'inventez jamais une citation, un numéro ou une date.
- **Versets bibliques** : toujours depuis la Chérubin, jamais de mémoire. Cherchez la ligne exacte (`grep "^Matthieu 25:40 " …/cherubin/47-matthieu.txt`) et recopiez le texte mot pour mot. Format : `« <i>texte du verset</i> » <b>Matthieu 25:40</b>` ; le nom du livre sous sa forme standard (1 Corinthiens, Siracide…) tel qu'il figure dans la Chérubin ; des versets qui se suivent forment une seule citation avec une seule référence (`<b>Genèse 3:17-19</b>`) ; une citation partielle est permise si elle reste mot pour mot, avec « … » pour une coupure. À l'intérieur d'une citation, les paroles rapportées prennent les guillemets anglais “ ” (la Chérubin met « » : remplacez-les par “ ” dans la citation). **Aucun verset invoqué sans son texte** : pas de référence nue entre parenthèses, même dans un corrigé ou une liste.
- **Pas d'annonce ni de rappel de place** : un cours n'annonce pas « comme le montrera la leçon 3 », « nous y reviendrons », « on le verra plus loin », et ne signale pas qu'un texte « a déjà été cité » ou « est présenté ailleurs ». Un passage dit ce qu'il a à dire ; s'il a besoin d'une notion exposée ailleurs, il la définit lui-même en une phrase (§ 7).
- **Aucun renvoi implicite** : pas de « au verset précédent », « comme dit plus haut », « dans le passage évoqué » ; écrivez le texte auquel vous pensez.
- **Mots de la langue d'origine** (grec, hébreu, araméen, latin) : nommez la langue, donnez le mot translittéré en italique et le mot français qui le traduit. Exemple : le latin *subsidium*, « aide, renfort ».

## 6. Règles de forme

- **Vouvoiement du lecteur, du début à la fin** : introduction, consignes, Vérifie, exercices, corrigés, autoévaluation (« Je sais… » reste à la première personne), bilan. Jamais de « tu ». Les versets gardent leur texte.
- Les cours ne parlent **ni de copier ni d'enregistrer** ; l'introduction ne dit pas qu'ils sont faits « pour les débutants et les avancés », et elle ne présente pas la manière dont la progression se garde.
- Typographie française : guillemets « » (écrivez-les vous-même, avec des espaces ordinaires), « : ; ! ? » précédés d'une espace (l'assemblage les rend insécables et courbe les apostrophes). **Aucun tiret cadratin ni demi-cadratin** (— –) : virgules, parenthèses ou deux-points. Pas d'émoji. Les flèches, si besoin, sont →.
- Le gras reste rare ; l'italique pour les titres d'œuvres et les mots étrangers.
- Style : clair, simple à comprendre, naturel, concret, chaleureux et sobre ; jamais académique ni grandiloquent. Une idée par paragraphe, des paragraphes courts.

## 7. Introduction, renvois et liens

Règle du site (documentation/cours.md, « Les renvois et les liens » ; Emmanuel : retirer « tout les liens/renvoie à d'autres cours/leçon (sauf pour les pré requis) »).

**Chaque passage se lit par lui-même.** Une notion qu'il emploie s'y définit en une phrase ; une démonstration sur laquelle il s'appuie s'y rappelle en ses propres termes. Le texte des leçons (« Pour commencer », parties, encadrés, Vérifie, L'essentiel), l'introduction, les tableaux et les cartes ne portent **aucun lien ni renvoi** vers une autre leçon ou un autre cours : ni `<a href>`, ni « voyez la leçon 3 », ni « le cours sur la Théotokos l'expose », ni colonne « Leçon » dans un tableau. Les exercices et leurs corrigés suivent la skill (ils peuvent faire revenir des notions des leçons précédentes). Les affirmations « Je sais… » gardent leurs liens vers les exercices de leur leçon.

**Introduction.** Elle présente le cours par lui-même, sans le situer parmi les autres : ce qu'il couvre, et comment ses leçons s'enchaînent en nommant ce que chacune apporte.
- Le **premier cours de chaque fichier** (lettre l) présente en plus la construction commune des leçons (objectifs, « Pour commencer », parties, L'essentiel, mots clés, exercices de trois niveaux, autoévaluation), avec un lien vers son propre `<a href="#code-l">code du cours</a>`. Il ne présente pas les autres cours du fichier.
- Les **autres cours** ne disent pas comment ils répondent aux autres cours, et ne renvoient pas à l'ouverture du premier cours.

**Les seuls liens vers une autre leçon ou un autre cours sont dans les `<prerequis>`**, qui nomment les leçons et les cours sur lesquels la leçon s'appuie :
- dans votre propre cours : `#x3` (leçon 3 de votre cours de lettre x) ;
- vers un autre cours **du même fichier** : seulement `#ouverture-y` ;
- vers un cours d'un autre fichier du bloc : `60-marie-mere-de-dieu.html#ouverture-t`, etc. ;
- vers un sujet d'un autre bloc : la forme donnée dans `/home/claude/eglise/sujets-et-liens.md` (`fichier.html#ouverture-x` s'il est écrit, `#sujet:clé` sinon).
Les cours existants ne sont pas rouverts pour y poser des liens.

**Pas de renvoi déguisé.** Retirer un renvoi ne veut pas dire le remplacer par une phrase qui signale qu'un sujet est traité ailleurs. Sont interdits : « X appartient à un autre domaine ; ici, il suffit de savoir que… », « ce point relève d'un autre cours », « sans entrer dans le détail, retenons que… », « cela dépasse notre propos », « ce n'est pas le sujet de cette leçon ». Le lecteur ne doit sentir aucune frontière entre les cours : la phrase dit simplement ce qui est vrai et utile ici, comme si le cours était seul au monde. Mauvais : « La grâce sanctifiante relève de la théologie de la grâce ; ici, il suffit de savoir qu'elle rend l'âme sainte. » Bon : « La grâce sanctifiante est le don stable par lequel Dieu rend l'âme sainte et la fait vivre de sa vie. »

Avant de livrer, lancez `python3 /home/claude/eglise/outils/renvois.py /home/claude/eglise/redaction/{code}.html` : il liste les liens et les renvois probables hors des prérequis, des « Je sais… » et des exercices. Retirez chaque vrai renvoi en récrivant la phrase pour qu'elle dise elle-même ce dont elle a besoin (passage par la skill humaniser).

## 8. Mots clés

Chaque mot clé de vos leçons reçoit sa définition complète (`<mot terme="…">définition</mot>`) dans la leçon qui l'explique ; une leçon suivante du même cours qui le reprend écrit `<mot terme="…"/>`. Ne comptez pas sur les autres cours pour définir vos mots.

## 9. Méthode de travail et livraison

1. Lisez tout ce que dit le § 1. Dressez la carte du sujet et le plan des leçons (question centrale, obstacles du novice).
2. **Reprise.** Si votre dossier `parts/{votre code}/` contient déjà des fichiers (un rédacteur précédent a été interrompu), lisez-les d'abord : gardez les leçons complètes, refaites seulement la dernière si elle est inachevée, et continuez à partir de là. Écrivez aussi, dès que votre plan est fait, le fichier `parts/{votre code}/plan.md` (titres et contenu prévu de chaque leçon), et tenez-le à jour, pour qu'un autre rédacteur puisse reprendre le travail à l'identique.
3. Écrivez **une leçon par fichier**, et enregistrez chaque leçon dès qu'elle est finie (le travail est sauvegardé régulièrement : ce qui n'est pas encore écrit sur le disque serait perdu en cas d'interruption) dans `/home/claude/eglise/redaction/parts/{votre code}/` (par exemple `68-03-c/00-ouverture.html` pour la balise `<cours …>` et l'introduction, `01.html`, `02.html`…, puis `99-bilan.html` avec le bilan et `</cours>`). Cela évite les fichiers trop longs à écrire d'un coup.
4. Réunissez-les dans l'ordre en un seul fichier : `/home/claude/eglise/redaction/{votre code}.html`. Il contient **seulement** `<cours lettre="x" titre="…" sous-titre="…"> … </cours>`, sans `<fichier>` ni `<progression>` : l'assemblage se fait plus tard pour tout le fichier.
5. Lancez le contrôle : `python3 /home/claude/eglise/outils/verifier.py /home/claude/eglise/redaction/{votre code}.html`. Il compare chaque verset à la Chérubin et repère le tutoiement, les tirets, les références nues, les mots à éviter et les balises mal fermées. Corrigez tout ce qu'il signale (un faux signalement de tutoiement, par exemple le mot « te » dans une citation non biblique, peut rester).
6. Faites passer **tout le texte** par la skill humaniser, en mode fichier, leçon par leçon : seule la prose change, balises et attributs de structure restent intacts, aucun fait n'est ajouté ni perdu. Visez particulièrement : les contrastes « pas X, mais Y », les chutes d'une ligne, les triades forcées, les mots fétiches, le gras décoratif.
7. Relancez le contrôle, et `outils/renvois.py` (§ 7), jusqu'à ce qu'ils ne signalent plus rien de réel.
8. Pour finir, **testez l'assemblage** de votre cours seul : écrivez un petit fichier `/tmp/{votre code}-essai.html` contenant `<fichier sujet="Essai">` + votre cours + `</fichier>`, puis `python3 /root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/cours-html/moteur/assembler.py /tmp/{votre code}-essai.html /tmp/{votre code}-essai-sortie.html` ; il doit réussir. Ne gardez pas ce fichier d'essai dans `redaction/`.

Ne touchez à rien dans `/home/claude/lumen/` : vous ne faites qu'y lire. N'écrivez que dans `/home/claude/eglise/redaction/`.

**Vos points de doute** (une date, une citation que vous n'avez pas pu vérifier, une affirmation de mémoire) s'écrivent, avant de finir, dans le fichier `/home/claude/eglise/doutes.md`, à la suite de ce qui s'y trouve, sous un titre `## {votre code}`, une ligne par point. Le relecteur les vérifiera.

**Votre rapport complet** (ce que vous avez fait, vos choix, ce qui reste incertain) s'écrit dans `/home/claude/eglise/rapports/{votre code}-ecriture.md` : il est sauvegardé avec le travail.

**Votre réponse finale tient en cinq lignes au plus**, sans le texte du cours : le chemin du fichier, le nombre de leçons et d'exercices, ce que le contrôle signale encore.

## 10. Vérifier en ligne

La recherche web (WebSearch) est partagée par tous les rédacteurs et s'épuise vite. Quand elle ne répond plus, vérifiez en ouvrant directement les pages officielles avec WebFetch (vatican.va pour le Magistère, le Catéchisme et les textes conciliaires ; newadvent.org pour la Catholic Encyclopedia et les œuvres des Pères en traduction anglaise (rubrique Fathers) ; newadvent.org pour les Pères et la Somme en anglais, corpusthomisticum.org pour saint Thomas en latin, papalencyclicals.net pour les anciens documents pontificaux ; papalencyclicals.net pour les textes des conciles et des papes ; la Chérubin locale pour la Bible). La Catholic Encyclopedia date de 1907-1914 : elle sert pour les faits anciens, pas pour l'état actuel de la recherche ni pour les chiffres discutés. Ce que vous ne pouvez pas vérifier se paraphrase sans guillemets ou se retire.
