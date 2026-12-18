# Diagrammes et vidéos du parcours

Cette fiche dit comment le parcours « La foi catholique » se double de diagrammes et de vidéos, et donne le découpage arrêté par Emmanuel le 29 novembre 2026. Elle se lit avant de faire un diagramme ou une vidéo pour Étude.

## Le principe

Les cours sont la fondation : ils suivent le parcours sujet par sujet et disent tout, en entier et en profondeur.

Les diagrammes et les vidéos vont par paire : chaque diagramme a sa vidéo, et chaque vidéo son diagramme, sur le même ensemble. Ils suivent le parcours de façon globale : ils donnent la vue d'ensemble d'un ensemble de cours, ses grandes lignes et ce qui les relie, et laissent le détail aux cours.

Une paire couvre un ensemble qu'on embrasse d'un regard. Un thème construit autour d'une seule idée tient en une paire. Un thème fait d'éléments distincts (des livres, des personnes, des époques) se partage en plusieurs paires, chacune réunissant les éléments qui vont naturellement ensemble. Chaque thème a au moins une paire. Comme pour les cours, chaque diagramme et chaque vidéo prend la longueur que demande l'ensemble qu'il couvre.

Le contenu d'une paire vient des cours qu'elle couvre : ils en sont la source, et le cours et sa vue d'ensemble disent toujours la même chose.

Faire un diagramme ou une vidéo, c'est aussi relire de près les cours qu'il couvre. Toute erreur que l'IA y trouve en chemin, sur le fond, une citation, une référence, un nom ou une date, se corrige dans le cours lui-même, dans le même travail que le diagramme ou la vidéo. Le cours se reprend dans le coffre par une branche `demande/…`, se corrige, passe la relecture de fond des agents comme tout contenu du site, puis repart au coffre par une branche `envoi/…` avec son sommaire à jour (`documentation/donnees.md`), dans le même envoi que le diagramme quand il y en a un. Quand le même point paraît dans un diagramme ou une vidéo déjà faits, il s'y corrige aussi. L'IA montre à Emmanuel chaque correction du cours en avant / après, avec le texte réel en entier.

Les erreurs qu'une modification des Bibles fait naître dans une paire, et la façon de les chercher, sont décrites dans `etude-accord-bibles.md`.

Les diagrammes se font avec la skill diagrammes-interactifs, les vidéos avec la skill video-animee.

## Où ils vivent

Sur le site, les paires se rangent dans l'onglet « Vues d'ensemble » du parcours d'Étude : le même parcours que l'onglet « Cours », avec les mêmes blocs, mais d'autres contenus. Comme dans l'onglet « Cours », ni « + » ni explication ne s'y déplient, et les thèmes ne s'y déplient pas : un thème dont une vue est faite porte une caméra, qui ouvre la page de ses vues, où chacune propose son diagramme et sa vidéo. Le catalogue `parcours/diagrammes.json` reprend le découpage ci-dessous : pour chaque bloc, un texte de présentation (`"texte"`) ; pour chaque thème, un texte de présentation (`"texte"`) et ses paires, chacune avec son titre, une ligne qui dit ce qu'elle couvre (`"desc"`), le fichier de son diagramme (`"diagramme"`) et celui de sa vidéo (`"video"`), vides tant qu'ils ne sont pas faits ; une paire à faire s'affiche « à venir ». Les textes de présentation, que le site n'affiche plus, disent simplement, pour un débutant, ce que les vues font découvrir.

Un diagramme fait se nomme d'après son thème (`94-la-priere.html` pour la paire unique du thème 94 ; pour un thème à plusieurs paires, le numéro du thème suivi du sujet de la paire). Il s'inscrit à sa paire dans le catalogue, puis s'envoie au coffre avec l'espèce « diagramme » (`documentation/donnees.md`), dans le même mouvement que le dépôt du catalogue.

## Faire un diagramme

Un diagramme se fait avec la skill diagrammes-interactifs d'Emmanuel, à partir du cours de son thème : le cours se reprend dans le coffre par une branche `demande/…` (`documentation/donnees.md`), et le diagramme en donne la vue d'ensemble. Il suit les règles du contenu du site (`CLAUDE.md`) : doctrine catholique, versets cités depuis la Chérubin (`contenu/bible.json`), en italique entre guillemets, la référence en gras après, typographie française. Ses textes passent par la skill humaniser, puis un seul agent relit le fond, et l'IA corrige elle-même. Avant tout envoi, Emmanuel voit des captures, sur ordinateur et sur téléphone, et donne son « dépose-le ».

### Relire avant de déposer

Avant d'être déposés, les diagrammes et les textes des vidéos sont relus sur le fond. La relecture de fond se confie à des agents qui n'ont pas écrit le texte, découpée selon l'ampleur du travail : un agent par cours, par groupe de cours, par thème ou pour l'ensemble, selon ce qui est le plus juste ; l'IA principale corrige ensuite elle-même d'après leurs rapports (voir CLAUDE.md, « Façon de travailler avec Emmanuel »).

### Écrire une vue d'ensemble

Une vue d'ensemble sert à découvrir le thème, pas à l'enseigner en entier : le cours s'en charge. Chaque explication présente son élément comme à quelqu'un qui le rencontre pour la première fois : elle part de ce qu'il connaît déjà, dit ce qu'est la chose et pourquoi elle compte, et la relie aux autres éléments de la carte, en quelques phrases simples, un court paragraphe. Les numéros du Catéchisme, les dates secondaires et les mots de la langue d'origine ne reviennent que lorsqu'ils font eux-mêmes partie de la découverte ; un verset ne vient que s'il éclaire vraiment l'élément. Un élément de figure porte un paragraphe, et au plus un volet quand un aspect mérite d'être découvert à part. La carte, elle, reste complète : tout le thème y trouve sa place. Exemple, pour Moïse dans le diagramme de la prière : « Dieu parle à Moïse face à face, comme à un ami. Sa prière naît d'un appel, se nourrit de cette intimité et devient intercession pour un peuple qui s'est détourné. En lui, on voit déjà ce que fera le Christ : se tenir entre Dieu et les hommes. »

### Regarder la figure à la place de celui qui la découvre

Après chaque assemblage, l'IA regarde chaque figure sur capture, comme quelqu'un qui ne connaît pas le sujet et n'a encore rien touché. Ce qu'il comprend sans cliquer doit être juste : qui fait quoi, d'où part une flèche et où elle arrive, ce que désigne chaque libellé, dans quel ordre la figure se lit. Une flèche part de l'élément qui agit et arrive à celui qui reçoit ; un libellé se tient contre ce qu'il nomme. C'est la même exigence que la consigne des méditations, se mettre à la place de l'auditeur, appliquée à ce qu'on voit (Emmanuel, à propos de « il appelle le premier » et « l'homme répond » dans le diagramme de la prière : « c'est visuellement confus »).

## Le découpage

Environ 173 paires pour les 105 thèmes. Chaque ligne donne le thème, le nombre de paires, puis l'ensemble couvert par chacune (séparées par « · »).

### La Révélation et sa transmission (5)
- La Révélation (1)
- La transmission de la Révélation (1)
- L'autorité de l'enseignement (1)
- La foi (1)
- Les Symboles de foi (1)

### La philosophie au service de la foi (8)
- La connaissance et la logique (2) : la connaissance (vérité, connaissance sensible, intelligence, réalisme) · la logique (concept, jugement, raisonnement, démonstration, sophismes)
- L'être et ses principes (1)
- La personne humaine (1)
- Dieu connu par la raison (1)
- Les philosophes et la foi (3) : l'Antiquité, de Socrate à Plotin · le Moyen Âge, des Pères à Ockham · les Temps modernes, de la seconde scolastique au personnalisme

### L'Écriture sainte (38)
- Inspiration, vérité et canon (2) : l'inspiration, la vérité et le canon · le texte, les langues et les versions
- Interpréter l'Écriture (1)
- L'histoire d'Israël (2) : des patriarches à la monarchie unie · des deux royaumes au temps de Jésus
- Le Pentateuque (2) : la Genèse · de l'Exode au Deutéronome, avec la formation du Pentateuque
- Les livres historiques (3) : la conquête et les Juges (Josué, Juges, Ruth) · la royauté (Samuel, Rois, Chroniques) · après l'exil (Esdras et Néhémie, Tobie, Judith, Esther, Maccabées)
- Les livres sapientiaux et poétiques (2) : les Psaumes · les livres de sagesse (Job, Proverbes, Qohélet, Cantique, Sagesse, Siracide)
- Les prophètes (8) : le prophétisme · Isaïe · Jérémie, les Lamentations et Baruch · Ézéchiel · Daniel · les petits prophètes du temps assyrien (Amos, Osée, Michée, Jonas) · ceux du temps babylonien (Sophonie, Nahum, Habacuc, Abdias) · ceux d'après l'exil (Joël, Aggée, Zacharie, Malachie)
- Les Évangiles (5) : la formation et l'historicité des Évangiles · Matthieu · Marc · Luc · Jean
- Les Actes et saint Paul (7) : les Actes · la vie et les voyages de Paul · Romains et Galates · les épîtres aux Corinthiens · les lettres de captivité (Éphésiens, Philippiens, Colossiens, Philémon) · les Thessaloniciens et les pastorales · la théologie de Paul
- Hébreux, les épîtres catholiques et l'Apocalypse (3) : Hébreux · les épîtres catholiques · l'Apocalypse
- Les grands thèmes de l'Écriture (3) : le dessein de Dieu (alliances, élection, Messie, Royaume) · le culte (Temple, Pâque, sacrifice) · la Parole et l'unité des deux Testaments

### Les Pères de l'Église (12)
- La patristique (1)
- Les premiers témoins (3) : les Pères apostoliques, de la Didachè à la Lettre à Diognète · les apologistes et la gnose (apologistes grecs, Justin, gnosticisme, Irénée, Hippolyte) · l'Afrique et Alexandrie (Tertullien, Cyprien, apologistes latins, Clément, Origène)
- Les Pères d'Orient (4) : Athanase, Eusèbe, Cyrille de Jérusalem et Éphrem · les Cappadociens (Basile, Grégoire de Nazianze, Grégoire de Nysse) · Jean Chrysostome et Cyrille d'Alexandrie · le Pseudo-Denys, Maxime le Confesseur et Jean Damascène
- Les Pères d'Occident (2) : Hilaire, Ambroise, Jérôme, Léon le Grand et Pierre Chrysologue · Boèce, Cassiodore, Grégoire le Grand, Isidore et Bède
- Saint Augustin (2) : la vie, les Confessions et le philosophe · les combats et les grandes œuvres

### L'histoire de l'Église (15)
- L'Église des premiers siècles (2) : de la communauté de Jérusalem aux martyrs · l'Empire chrétien et la naissance du monachisme
- Les conciles de l'Église indivise (2) : de Nicée I à Chalcédoine · de Constantinople II à Nicée II
- Le haut Moyen Âge (2) : la conversion des peuples et l'islam · la papauté, les Carolingiens, Cluny et le schisme de 1054
- Le Moyen Âge central et tardif (3) : la papauté, les croisades et les conciles du Latran, de Lyon et de Vienne · le renouveau religieux (Cîteaux, ordres mendiants, universités, hérésies, Inquisition, mystique) · la crise (Avignon, Grand Schisme, Constance, Bâle-Ferrare-Florence)
- La Réforme et le concile de Trente (2) : les Réformes protestantes · Trente et la Réforme catholique
- L'Église à l'époque moderne (2) : les missions, la querelle des rites, le jansénisme et le gallicanisme · des Lumières à Vatican I
- L'Église contemporaine (2) : de Léon XIII à Pie XII · Vatican II et après

### Dieu un et trine (5)
- Le Dieu unique (1)
- La Trinité révélée (1)
- Le dogme trinitaire (2) : l'histoire du dogme, son vocabulaire, le Filioque et les erreurs · les processions, les relations et les Personnes
- La Trinité à l'œuvre (1)

### La création et l'homme (5)
- La création (1)
- Les anges et les démons (1)
- L'homme, image de Dieu (1)
- Le péché originel (1)
- Le mystère du mal (1)

### Jésus-Christ (11)
- Jésus dans l'histoire et ses titres (1)
- L'Incarnation (1)
- Le dogme christologique (1)
- Les mystères de l'enfance et de la vie cachée (1)
- Le ministère public (3) : les débuts et le Royaume (baptême, tentations, annonce du Royaume, Sermon sur la montagne) · les paraboles et les miracles · les disciples et la montée vers Jérusalem (controverses, les Douze, Pierre, Transfiguration, entrée à Jérusalem)
- La Passion (1)
- La Rédemption (2) : le sacrifice de la Croix et le salut · le triple office du Christ et notre participation à la Croix
- La Résurrection et la gloire (1)

### L'Esprit Saint et la grâce (5)
- L'Esprit Saint (2) : l'Esprit dans l'histoire du salut · les dons, les fruits et les charismes
- La grâce (2) : ce qu'est la grâce et ses formes · les grandes controverses (De auxiliis, pélagianisme, jansénisme, prédestination)
- La justification et le mérite (1)

### L'Église et la Vierge Marie (9)
- Le mystère de l'Église (1)
- Les notes de l'Église (1)
- La constitution hiérarchique de l'Église (1)
- Laïcs et vie consacrée (1)
- L'Église et le salut (1)
- La communion des saints et le culte des saints (1)
- Marie, Mère de Dieu (1)
- Immaculée Conception et Assomption (1)
- Marie dans l'Église (1)

### Les fins dernières (3)
- La mort et le jugement particulier (1)
- Le ciel, le purgatoire et l'enfer (1)
- La fin des temps (1)

### La liturgie et les sacrements (15)
- Qu'est-ce que la liturgie (2) : le mystère célébré · les signes de la célébration (symboles, gestes, chant, lieux, art, objets, vêtements)
- La messe (1)
- Le temps liturgique (3) : l'année liturgique · la Semaine sainte et le Triduum pascal · la Liturgie des Heures
- Les rites, les sacramentaux et la piété (1)
- Les sacrements en général (1)
- Le baptême (1)
- La confirmation (1)
- L'eucharistie (1)
- La pénitence (1)
- L'onction des malades (1)
- L'ordre (1)
- Le mariage (1)

### La morale fondamentale (7)
- La fin de l'homme (1)
- L'acte moral (1)
- La loi (1)
- La conscience (1)
- Les vertus (2) : les vertus cardinales et leurs annexes · les vertus théologales
- Le péché (1)

### La morale appliquée (7)
- Le Décalogue et les commandements envers Dieu (1)
- Le quatrième commandement (1)
- Le cinquième commandement : la vie humaine (1)
- La bioéthique (1)
- Les sixième et neuvième commandements (1)
- Les septième et dixième commandements (1)
- Le huitième commandement (1)

### La doctrine sociale de l'Église (4)
- Les principes de la doctrine sociale (1)
- Les grands textes de la doctrine sociale (1)
- Les domaines de la vie sociale (2) : la famille, le travail, l'économie et les idéologies · la communauté politique, la liberté religieuse, la culture, la communauté internationale, les migrations, l'écologie et la paix

### La vie spirituelle (6)
- La prière (1)
- L'ascèse et le combat spirituel (1)
- Les étapes de la vie spirituelle (1)
- Les grands maîtres spirituels (3) : le désert, l’Orient et saint Benoît · le Moyen Âge (Bernard, François d'Assise, les mystiques, l’Imitation) · de saint Ignace au XXe siècle

### La vie de l'Église (5)
- Le droit canonique (2) : le droit, ses codes, les fidèles et la structure de l'Église · les sacrements, le mariage, les sanctions et les procès
- La catéchèse (1)
- La théologie pastorale (1)
- La mission (1)

### Dialogue et synthèse (13)
- L'apologétique (1)
- L'œcuménisme (1)
- Le dialogue interreligieux (3) : le regard de l'Église sur les autres religions · les Témoins de Jéhovah · l'hindouisme réunionnais (ces deux vues viennent des cours « Les Témoins de Jéhovah » et « L'hindouisme réunionnais » du thème)
- La controverse (7) : ce qu'est la controverse, sa méthode et ses grands maîtres · face aux orthodoxes · face aux protestants · face à l'islam · face à l'hindouisme · face aux Témoins de Jéhovah · face à l'athéisme (chaque vue vient des cours de controverse du thème : l'examen de l'interlocuteur, distinct des vues descriptives du dialogue interreligieux)
- La synthèse (1)

## Les couleurs

La règle est la même pour tout Étude : le parcours, les cours, les diagrammes et les vidéos (Emmanuel : « que ça soit parcours, diagramme, cours, garde-les pour l'avenir ; la règle doit être la même pour les vidéos »).

1. **Noir et crème d'abord.** Le fond est noir, l'accent est la crème forte du site (`#d3ae6a`, celle des éléments crème moyens et grands ; dans Étude, les titres des sections d'un diagramme restent blancs), le texte est blanc à diverses opacités. Une couleur qui sert seulement à décorer ou à repérer (couleur d'un bloc, d'une section, d'une leçon, d'une personne dans une frise, d'une case déjà nommée) devient crème.
2. **Deux choses à opposer** (vrai et faux, retenu et refusé, avant et après, la mer et la terre) : l'une reste crème, l'autre passe en blanc atténué. Pas de couleur vive.
3. **Une couleur ne reste que si elle porte un sens** sans lequel le dessin ne se comprend plus : une légende de trois teintes ou plus, ou des couleurs qui ont une signification propre (les couleurs liturgiques, les métaux de la statue de Daniel). Ce cas reste rare.

Le parcours, les cours et les diagrammes déjà faits suivent cette règle à l'affichage, sans que leurs fichiers soient touchés : Étude les recolore quand il les ouvre (`pages/etude.js`). Les couleurs que garde un diagramme, ou qu'il change en blanc atténué, sont inscrites, avec leur raison, dans `parcours/couleurs-diagrammes.json` ; un diagramme nouveau qui a besoin d'une couleur s'y inscrit. Un diagramme absent de cette liste passe entièrement en crème.

**Les vidéos** suivent la même règle dès leur fabrication : noir et crème, une couleur seulement quand elle porte un sens (point 3), et une opposition de deux choses en crème et blanc atténué (point 2). Une vidéo ne se recolore pas après coup comme une page : la règle s'applique quand on la fait.
