# Diagrammes et vidéos du parcours

Cette fiche dit comment le parcours « La foi catholique » se double de diagrammes et de vidéos, et donne le découpage arrêté par Emmanuel le 29 novembre 2026. Elle se lit avant de faire un diagramme ou une vidéo pour Étude.

## Le principe

Les cours sont la fondation : ils suivent le parcours sujet par sujet et disent tout, en entier et en profondeur.

Les diagrammes et les vidéos vont par paire : chaque diagramme a sa vidéo, et chaque vidéo son diagramme, sur le même ensemble. Ils suivent le parcours de façon globale : ils donnent la vue d'ensemble d'un ensemble de cours, ses grandes lignes et ce qui les relie, et laissent le détail aux cours.

Une paire couvre un ensemble qu'on embrasse d'un regard. Un thème construit autour d'une seule idée tient en une paire. Un thème fait d'éléments distincts (des livres, des personnes, des époques) se partage en plusieurs paires, chacune réunissant les éléments qui vont naturellement ensemble. Chaque thème a au moins une paire. Comme pour les cours, chaque diagramme et chaque vidéo prend la longueur que demande l'ensemble qu'il couvre.

Le contenu d'une paire vient des cours qu'elle couvre : ils en sont la source, et le cours et sa vue d'ensemble disent toujours la même chose.

Faire un diagramme ou une vidéo, c'est aussi relire de près les cours qu'il couvre. Toute erreur que l'IA y trouve en chemin, sur le fond, une citation, une référence, un nom ou une date, se corrige dans le cours lui-même, dans le même travail que le diagramme ou la vidéo. Le cours se reprend dans le coffre par une branche `demande/…`, se corrige, passe la relecture de fond des agents comme tout contenu du site, puis la skill humaniser en tout dernier, qui reprend chaque phrase corrigée, et repart au coffre par une branche `envoi/…` avec son sommaire à jour (`documentation/donnees.md`), dans le même envoi que le diagramme quand il y en a un. Quand le même point paraît dans un diagramme ou une vidéo déjà faits, il s'y corrige aussi, et la phrase corrigée passe de même par humaniser. L'IA montre à Emmanuel chaque correction du cours en avant / après, avec le texte réel en entier, l'« après » étant la version passée par humaniser.

Les erreurs qu'une modification des Bibles fait naître dans une paire, et la façon de les chercher, sont décrites dans `etude-accord-bibles.md`.

Les diagrammes se font avec la skill diagrammes-interactifs, les vidéos avec la skill video-animee.

## Où ils vivent

Sur le site, les paires se rangent dans l'onglet « Vues d'ensemble » du parcours d'Étude : le même parcours que l'onglet « Cours », avec les mêmes blocs, mais d'autres contenus. Comme dans l'onglet « Cours », ni « + » ni explication ne s'y déplient, et les thèmes ne s'y déplient pas : un thème dont une vue est faite porte une caméra, qui ouvre la page de ses vues, où chacune propose son diagramme et sa vidéo, et son audio quand il existe. Le catalogue `parcours/diagrammes.json` reprend le découpage ci-dessous : pour chaque bloc, un texte de présentation (`"texte"`) ; pour chaque thème, un texte de présentation (`"texte"`) et ses paires, chacune avec son titre, une ligne qui dit ce qu'elle couvre (`"desc"`), le fichier de son diagramme (`"diagramme"`) et celui de sa vidéo (`"video"`), vides tant qu'ils ne sont pas faits ; une paire à faire s'affiche « à venir ». Les textes de présentation, que le site n'affiche plus, disent simplement, pour un débutant, ce que les vues font découvrir.

Un diagramme fait se nomme d'après son thème (`94-la-priere.html` pour la paire unique du thème 94 ; pour un thème à plusieurs paires, le numéro du thème suivi du sujet de la paire). Il s'inscrit à sa paire dans le catalogue, puis s'envoie au coffre avec l'espèce « diagramme » (`documentation/donnees.md`), dans le même mouvement que le dépôt du catalogue.

Une vidéo faite se nomme comme le diagramme de sa paire. Elle s'inscrit à sa paire dans le catalogue (`"video"`), puis s'envoie au coffre avec l'espèce « video », dans son propre sous-dossier de l'envoi, dans le même mouvement que le dépôt du catalogue. Sur le site, elle s'ouvre en plein écran depuis la page des vues de son thème (`#vi/fichier`), servie par le coffre à `/parcours/videos/`, avec son propre lecteur ; sa voix n'est pas intégrée à la page, contrairement à ce que prévoit la skill video-animee : elle reste un MP3 à côté, du même nom, tel qu'ElevenLabs l'a rendu, et la page la nomme simplement (`<audio id="voix" preload="none" src="34-le-dieu-unique.mp3">`), pour que le lecteur réponde aussitôt (`documentation/donnees.md`, « Envoyer des vidéos ») ; le bandeau d'Étude (retour, Bible, IA) monte alors en haut de l'écran pour laisser libre la barre de lecture du film.

### L'audio d'une vue

Une vue peut avoir son audio : la voix seule, celle que lirait la vidéo, que l'on écoute sans écran (Emmanuel : « mettre uniquement les audio pour l'instant », en attendant que les vidéos soient assez bonnes, et garder la possibilité de ne faire que l'audio). Il se fait avec la première partie de la skill video-animee, le texte et sa voix : le texte se comprend en entier sans l'image. Chaque audio est aussi la voix de la vidéo qui viendra plus tard sur la même vue (Emmanuel : « les audios serviront pour les futures vidéos ») : son texte s'écrit comme celui d'un film, en pensant déjà aux images que chaque idée appellera, avec des parties qui seront celles du film, et sa voix se garde telle qu'ElevenLabs l'a rendue, pour que la vidéo la reprenne sans rien refaire. L'audio s'inscrit à sa paire dans le catalogue, à côté du diagramme et de la vidéo :

`"audio": { "fichier": "94-la-priere.mp3", "duree": 1511.84, "empreinte": "1a2b3c4d5e6f", "parties": [[0, "Introduction"], [80.18, "Une rencontre"], …] }`

- **Le fichier** se nomme comme le diagramme de sa paire, en `.mp3` : c'est la voix même de la vidéo, si bien qu'une vidéo faite plus tard la reprend telle quelle.
- **La durée** est celle du MP3, en secondes (`ffprobe`) ; le robot d'envoi la recompte trame par trame et refuse la voix si elle diffère de plus de 0,1 s.
- **L'empreinte** (facultative, mais à poser pour tout audio nouveau ou refait) : les 12 premiers caractères hexadécimaux, en minuscules, du SHA-256 du MP3 (`sha256sum fichier.mp3 | cut -c1-12`). La page d'écoute lit alors la voix à une adresse qui la porte (`/parcours/videos/<fichier>?v=<empreinte>`, le serveur ne regardant que le chemin) : une voix refaite n'est jamais servie depuis une copie ancienne, et la voix gardée sur un appareil se reconnaît à jour d'un simple coup d'œil à son empreinte, sans être décodée. La fabrication vérifie sa forme, le robot d'envoi la recalcule sur le fichier envoyé et refuse le lot si elle diffère. Sans empreinte, la page juge la voix gardée à sa durée, ce qui laisse passer un petit passage refait.
- **Les parties** sont celles du texte (l'introduction, chaque partie du développement, la synthèse), chacune à l'instant de la voix où elle commence, mesuré par l'alignement des mots (robot `relais-images`, skill video-animee) : un peu avant le premier mot de la partie, dans le silence qui la précède. La première est à 0, et elles se suivent dans l'ordre. Quand une vidéo a recalé sa voix dans le temps, les instants se prennent dans la voix jouée, non dans le film.

**La voix.** L'IA la produit elle-même dans le Studio d'ElevenLabs, par un navigateur connecté au compte d'Emmanuel : le texte de la voix s'importe dans un projet nouveau par l'adresse d'une page GitHub où chaque paragraphe reste un paragraphe, la voix et le modèle des autres audios se posent sur tous les paragraphes, et le dictionnaire commun se branche dans l'onglet des prononciations, où un projet nouveau ne le reçoit pas de lui-même. L'IA lance la génération sans attendre d'accord et dit ensuite à Emmanuel ce qu'elle a coûté en crédits (Emmanuel : « arrête de me demander l'autorisation à chaque fois »). Le robot « Voix du Studio » du dépôt relais-images va ensuite chercher la voix chez ElevenLabs, avec le secret `ELEVENLABS_API_KEY` de ce dépôt : il rend le MP3 tel qu'ElevenLabs l'a produit et un SRT fait des instants qu'ElevenLabs donne pour chaque lettre (mode d'emploi : README de relais-images). L'IA donne les deux fichiers à Emmanuel dans la conversation, qui les range sur son disque, et le SRT sert de contrôle à l'alignement des mots : chaque mot mesuré tombe dans le sous-titre qui le porte. Un passage régénéré dans le Studio se récupère de même, le robot prenant toujours la version la plus récente.

Les audios se font dans le même ordre que les vidéos (« L'ordre des vidéos », plus bas) : l'audio d'une vue est la voix de sa future vidéo.

La voix s'envoie au coffre avec l'espèce « video », dans videos/, telle qu'ElevenLabs l'a rendue, comme la voix d'une vidéo, et s'y range sans compression, pour que le serveur la serve par morceaux : le robot la laisse entrer seule quand le catalogue la nomme comme audio. Avant de l'envoyer, il la lit trame par trame : une balise ou des octets étrangers au milieu (un fichier fait de morceaux collés), une trame coupée, ou un débit, une fréquence ou un nombre de canaux qui change en cours de route refusent le lot, avec l'instant où cela arrive, car un navigateur lit mal un tel fichier (la voix saute ou s'arrête, sa durée est fausse et le texte se décale). L'en-tête Info ou Xing qu'ElevenLabs met en tête est admis. Sur le site, la page des vues du thème montre alors un bouton « Audio », qui ouvre la page d'écoute (`#au/fichier`, `pages/etude.js`, « LES AUDIOS ») : le lecteur de la méditation du jour, les sauts d'une partie à l'autre, la piste marquée à chaque partie, la liste des parties, la reprise là où l'on s'était arrêté sur l'appareil, et un seul bouton de téléchargement qui propose deux choix : télécharger le fichier, ou garder l'audio dans le site pour l'écouter hors ligne ; un audio gardé se lit toujours depuis l'appareil, même avec une connexion, et se retire du même bouton ; au premier « Garder », le site demande au navigateur de ne pas l'effacer quand la place manque, la place se vérifie avant le téléchargement, et une voix arrivée incomplète ne se garde pas. Quand la voix se fait attendre, un anneau tourne autour du rond de lecture ; quand elle ne vient pas, le message « La voix n'a pas pu se charger. Toucher pour réessayer. » la recharge à la même place, et une voix gardée sur l'appareil prend aussitôt le relais si elle existe. Quitter la page arrête la voix et retire ses commandes de l'écran verrouillé. La fabrication vérifie le fichier, la durée, l'empreinte et les parties.

**Le texte qui suit la voix.** Sous le lecteur, une seule ligne montre la phrase que dit la voix, comme un sous-titre, et le mot dit s'allume ; une citation de la Bible y est en italique et sa référence en gras après elle, comme partout sur le site. Ce texte est `contenu/audios/<nom>.json`, que fait `node fabrication/audio-texte.js <texte lu par ElevenLabs> <instants du robot d'alignement> <nom>` : chaque mot avec l'instant où la voix le commence. Le texte tel qu'il s'affiche est écrit dans `contenu/audios-textes/<nom>.txt` : le texte de la voix, chaque citation biblique entre astérisques (`*« … »*`), sa référence en gras après elle (`**Luc 11:1**`), que la voix ne dit pas. Chaque audio nouveau reçoit les deux fichiers, et ils se refont dès que sa voix change (un passage régénéré, une prise refaite), après un nouvel alignement.

**Un passage régénéré.** La voix se reprend toujours entière : dans le Studio, une fois le passage régénéré, le robot « Voix du Studio » de relais-images récupère la voix complète du projet, telle qu'ElevenLabs la rend, sans montage ni raccord ni réencodage (« La voix », plus haut). Sur cette voix nouvelle se refont, dans l'ordre : l'alignement des mots, le texte qui suit la voix (`contenu/audios/<nom>.json`, avec `contenu/audios-textes/<nom>.txt` s'il a changé), les parties, l'empreinte et la durée au catalogue. La voix part au coffre et le catalogue se dépose dans le même mouvement ; ce dépôt ne reconstruit pas le site, le robot du site rangeant le catalogue et le texte dans le coffre, où Étude les lit (`documentation/donnees.md`, « Le robot du site »). Un audio déjà gardé sur un appareil se reconnaît alors à son empreinte, qui n'est plus celle du catalogue (à sa durée pour un audio sans empreinte) : avec une connexion, la page lit la nouvelle voix et la garde de nouveau avec son texte, puis le dit (`pages/etude.js`, « LES AUDIOS ») ; sans connexion, l'ancienne voix se lit encore avec son ancien texte. Quand une vidéo existe déjà sur cette voix, ses instants (`F.VOIX_T`, l'instant de chaque mot dans la voix jouée) se remesurent sur la voix nouvelle et la page de la vidéo repart au coffre avec elle : le film reste calé sans être réécrit (« Le lecteur des vidéos du site »).

**Le plein écran.** Un bouton, à côté du téléchargement, met la page d'écoute en plein écran : sur le noir, la phrase entière que dit la voix, en grand au milieu de l'écran, sur autant de lignes qu'il lui faut, immobile jusqu'à la phrase suivante, le mot dit allumé, et le lecteur en bas ; une phrase très longue se partage à une virgule (Emmanuel : « un focus sur les sous-titres en gros plan »). Le même bouton, Échap ou la sortie du plein écran du navigateur ramènent la page ; sur l'iPhone, la page couvre elle-même l'écran, et la barre du navigateur se range d'un glissement du doigt vers le haut, le texte et le lecteur restant fixes (l'iPhone ne laisse que le doigt la ranger). Le bouton est là dès l'ouverture de la page : la fabrication marque au catalogue l'audio qui a son texte. Sur la piste, au survol ou pendant qu'on la glisse, une bulle dit le nom de la partie quand le pointeur est sur l'un des traits qui marquent les parties, et ailleurs le temps de l'endroit visé ; le lecteur des vidéos fait de même. Pendant la lecture, le lecteur s'efface après trois secondes sans geste, curseur compris, et revient au moindre mouvement de la souris, au toucher ou à une touche ; effacé, il ne se touche pas, si bien que le premier toucher le fait seulement revenir ; à l'arrêt, il reste visible (Emmanuel : « le hud doit s'effacer quand on ne touche rien »). La phrase « L'écoute reprend à… » s'efface dès que l'écoute repart. Une ligne ne commence jamais par une référence ni par une ponctuation qui ferme : la référence reste avec sa citation. La page d'écoute se lit aussi bien le téléphone tenu à l'horizontale, plein écran compris.

**La piste.** Son point se saisit et se glisse, à la souris comme au doigt, et toucher la piste ailleurs y mène ; la voix ne saute qu'au lâcher. Sur écran tactile, le point est plus gros, à la taille du doigt.

**Les références ne se disent pas.** La voix lit les citations de la Bible sans leur référence (Emmanuel : « je ne veux plus que l'IA lise les références ») ; la référence paraît seulement à l'écran, en gras après la citation, dans le texte affiché.

**Les positions erronées qui font partie du sujet.** La skill video-animee laisse entrer une erreur dans le texte quand le sujet ne se comprend pas sans elle. Dans les vues du parcours, c'est le cas d'une hérésie à laquelle un concile a répondu, d'une théorie dont une découverte est partie, d'un débat qui a donné sa forme à une doctrine. Elle s'y présente comme un fait de l'histoire, avec ceux qui l'ont tenue, ce qu'elle affirmait et ce qui l'a fait écarter, et la vérité qui lui répond garde la plus grande place.

### Le lecteur des vidéos du site

Toute vidéo du site prend le lecteur de référence, rangé dans `documentation/video-lecteur/` : `lecteur.js` remplace le lecteur que la skill video-animee fait écrire, et `lecteur-ajout.css` s'ajoute à la fin de la feuille de style de la page. Ce lecteur pose lui-même ses pièces (grand bouton, signe d'attente, message d'erreur, avis de reprise) : la page n'a rien d'autre à prévoir. Il fait, en plus de ce que demande la skill :

- **À l'ouverture**, une image du film et un grand bouton de lecture, au lieu du noir où le film commence. L'instant de cette image se règle par `F.AFFICHE` (en secondes), posé avec `F.DUREE` et `F.FIN` ; il montre le titre du film sans rien qui le recouvre. Sans lui, le lecteur prend le titre de la première partie.
- **La voix ne se télécharge qu'à la lecture** (`preload="none"`), par morceaux ; on peut se déplacer dans le film avant que le son soit là. C'est le MP3 à côté de la page, rangé sans compression et contrôlé trame par trame par le robot d'envoi (« L'audio d'une vue ») ; quand sa voix est refaite, `F.VOIX_T` se remesure.
- **Un signe d'attente** quand la voix devrait avancer et n'avance plus depuis un instant, et le message « La voix n'a pas pu se charger. Toucher pour réessayer » quand elle ne vient pas, qui la recharge à la même place.
- **Le lecteur suit la voix** quand elle s'arrête ou repart sans lui (un appel, des écouteurs retirés, les commandes du téléphone) : son bouton et son état restent justes ; à la fin de la voix, le film continue sur son générique.
- **En glissant sur la piste**, l'image et le temps suivent le doigt, et la voix ne se déplace qu'au lâcher.
- **Le plein écran sur iPhone** : Safari et les autres navigateurs de l'iPhone ne le donnent qu'à leurs propres vidéos ; la page remplit alors elle-même l'écran, et un glissement du doigt range la barre du navigateur, que le code ne peut pas ranger seul.
- **L'écran reste allumé** pendant la lecture, et l'écran verrouillé montre le titre et les commandes du film.
- **Sur écran tactile**, toucher l'image quand la barre est cachée la fait revenir sans arrêter le film ; les boutons ont la taille du doigt, et la barre se tient hors de l'encoche et de la barre d'accueil de l'iPhone.
- **Les sous-titres montent** au-dessus de la barre quand elle paraît.
- **Les sous-titres écrivent les citations comme le reste du site** : chaque citation de la Bible en italique, sa référence en gras après elle. Ils se font sur le texte affiché de l'audio de la vue, que la page nomme par `F.TEXTE_URL = '/audios/<nom>.json'` (posé avec `F.DUREE`) : le texte affiché se fait donc avant la vidéo, comme pour l'audio (« L'audio d'une vue »). La voix ne dit pas la référence : elle prend l'instant du dernier mot de la citation, et rien ne se décale. Sans ce texte, les sous-titres prennent les mots de la voix, sans style.
- **La reprise** : on retrouve le film là où on l'avait laissé sur cet appareil, avec « Revenir au début » pendant quelques secondes ; un film vu jusqu'au bout repart du début.

Les polices de la page n'y restent pas intégrées : `node fabrication/video-polices.js` les range avec celles des cours (`racine/polices-cours/`, déposées avec le reste), et la page n'en garde que l'adresse ; elle s'allège des deux tiers et l'appareil garde les polices pour toutes les vidéos. La page est la même à l'image près.

Avant l'envoi, l'IA essaie la page sur un téléphone simulé à 8 Mbit/s : le lecteur répond en quelques secondes, la voix part peu après le premier toucher, chaque bouton agit, et la page n'écrit aucune erreur. Elle le fait aussi dans Étude (`/etude.html#vi/fichier`).

### Les vidéos en trois dimensions

Depuis « La prière » (thème 94), une vidéo peut se composer de figures en volume : des sculptures de lumière sur fond noir, blanches et crème, que le navigateur dessine lui-même et que la caméra contourne. Elles se fabriquent avec l'atelier 3D rangé dans relais-images (`outils/atelier-3d/`, son README dit comment préparer la machine, fabriquer une figure, composer et regarder le film). Les figures et les lieux déjà faits s'y gardent : une vidéo nouvelle commence par choisir parmi eux, et ne fabrique que ce qui lui manque.

- **Le Christ a un seul visage**, le même dans toutes les vidéos : traits du Proche-Orient, yeux bien ouverts, digne et beau (Emmanuel). Les autres figures de la Bible ont aussi les traits de leur terre. Avant de composer avec une figure du Christ nouvelle, l'IA la regarde seule, de près et de loin, et la montre à Emmanuel.
- **Dieu ne se montre que par la lumière** : elle paraît, grandit, descend, rejoint.
- **La page reste légère** : chaque forme pèse d'une centaine à trois centaines de kilo-octets et se range à la fin de la page, dans l'ordre où le film l'emploie ; la page se lit pendant que la suite arrive.
- **Travailler à plusieurs** : une seule main tient le moteur, le cadre, la lumière et le visage du Christ ; des agents peuvent composer chacun une partie du film ou préparer un lot d'objets, dans un fichier qui n'est qu'à eux, avec le plan commun. Chaque partie rendue se regarde aussitôt dans le film entier. La relecture se confie toujours à des agents qui n'ont pas composé ce qu'ils relisent. La méthode est dans la skill video-animee (« Écriture à plusieurs mains ») et dans le README de l'atelier.

## Faire un diagramme

Un diagramme se fait avec la skill diagrammes-interactifs d'Emmanuel, à partir du cours de son thème : le cours se reprend dans le coffre par une branche `demande/…` (`documentation/donnees.md`), et le diagramme en donne la vue d'ensemble. Il suit les règles du contenu du site (`CLAUDE.md`) : doctrine catholique, versets cités depuis la Chérubin (`contenu/bible.json`), en italique entre guillemets, la référence en gras après, typographie française. Ses textes sont relus sur le fond par des agents (« Relire avant de déposer »), l'IA corrige elle-même, puis ils passent par la skill humaniser en tout dernier. Avant tout envoi, Emmanuel voit des captures, sur ordinateur et sur téléphone, et donne son « dépose-le ».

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

## L'ordre des vidéos

Les vidéos se font dans l'ordre ci-dessous, arrêté avec Emmanuel le 18 décembre 2026. Les 173 vidéos ont été rangées deux fois : une fois selon ce que le grand public appréciera le plus, une fois selon les sujets les plus difficiles à comprendre. La liste alterne entre les deux : une vidéo « grand public », puis une vidéo « difficile », et ainsi de suite jusqu'à la dernière. Quand une vidéo a besoin d'une autre pour être comprise (la grâce avant ses controverses, la Genèse avant l'Exode, l'Incarnation avant le dogme christologique…), la seconde vient d'abord, à la place que la première aurait prise. La synthèse de toute la foi ferme la liste.

Cet ordre vaut par défaut. Quand Emmanuel, ou l'ami qui l'aide, demande une vidéo sur un sujet précis, elle se fait aussitôt, hors de l'ordre ; une fois faite, elle compte comme faite dans la liste. La vidéo suivante est toujours la première de la liste qui n'a pas encore son fichier dans le catalogue (`parcours/diagrammes.json`, champ `"video"`).

1. La Passion (thème 48, grand public)
2. Ce qu’est la grâce et ses formes (La grâce, thème 52, difficile)
3. Les anges et les démons (thème 39, grand public)
4. Les grandes controverses (La grâce, thème 52, difficile)
5. La Résurrection et la gloire (thème 50, grand public)
6. La Trinité révélée (thème 35, difficile)
7. Le ciel, le purgatoire et l’enfer (thème 64, grand public)
8. Les processions, les relations et les Personnes (Le dogme trinitaire, thème 36, difficile)
9. Les débuts et le Royaume (Le ministère public, thème 47, grand public)
10. L’être et ses principes (thème 07, difficile)
11. Les paraboles et les miracles (Le ministère public, thème 47, grand public)
12. L’eucharistie (thème 73, difficile)
13. La prière (thème 94, grand public)
14. Le sacrifice de la Croix et le salut (La Rédemption, thème 49, difficile)
15. La papauté, les croisades et les conciles du Latran, de Lyon et de Vienne (Le Moyen Âge central et tardif, thème 30, grand public)
16. Romains et Galates (Les Actes et saint Paul, thème 19, difficile)
17. La mort et le jugement particulier (thème 63, grand public)
18. L’Incarnation (thème 44, difficile)
19. L’hindouisme réunionnais (Le dialogue interreligieux, thème 104, grand public)
20. Le dogme christologique (thème 45, difficile)
21. La Genèse (Le Pentateuque, thème 14, grand public)
22. De Nicée I à Chalcédoine (Les conciles de l’Église indivise, thème 28, difficile)
23. Marie, Mère de Dieu (thème 60, grand public)
24. De Constantinople II à Nicée II (Les conciles de l’Église indivise, thème 28, difficile)
25. La messe (thème 67, grand public)
26. L’histoire du dogme, son vocabulaire, le Filioque et les erreurs (Le dogme trinitaire, thème 36, difficile)
27. La fin des temps (thème 65, grand public)
28. La justification et le mérite (thème 53, difficile)
29. L’Apocalypse (Hébreux, les épîtres catholiques et l’Apocalypse, thème 20, grand public)
30. Le Pseudo-Denys, Maxime le Confesseur et Jean Damascène (Les Pères d’Orient, thème 24, difficile)
31. Des patriarches à la monarchie unie (L’histoire d’Israël, thème 13, grand public)
32. Le mystère du mal (thème 42, difficile)
33. La vie et les voyages de Paul (Les Actes et saint Paul, thème 19, grand public)
34. Dieu connu par la raison (thème 09, difficile)
35. De la communauté de Jérusalem aux martyrs (L’Église des premiers siècles, thème 27, grand public)
36. Le Dieu unique (thème 34, difficile)
37. Les mystères de l’enfance et de la vie cachée (thème 46, grand public)
38. L’Église et le salut (thème 58, difficile)
39. Marie dans l’Église (thème 62, grand public)
40. Interpréter l’Écriture (thème 12, difficile)
41. Le Moyen Âge (Les grands maîtres spirituels, thème 97, grand public)
42. L’acte moral (thème 79, difficile)
43. Le renouveau religieux (Le Moyen Âge central et tardif, thème 30, grand public)
44. La logique (La connaissance et la logique, thème 06, difficile)
45. Jésus dans l’histoire et ses titres (thème 43, grand public)
46. La théologie de Paul (Les Actes et saint Paul, thème 19, difficile)
47. La Semaine sainte et le Triduum pascal (Le temps liturgique, thème 68, grand public)
48. Hébreux (Hébreux, les épîtres catholiques et l’Apocalypse, thème 20, difficile)
49. La pénitence (thème 74, grand public)
50. Le triple office du Christ et notre participation à la Croix (La Rédemption, thème 49, difficile)
51. Le mariage (thème 77, grand public)
52. Le mystère célébré (Qu’est-ce que la liturgie, thème 66, difficile)
53. Le péché (thème 83, grand public)
54. La loi (thème 80, difficile)
55. Les Témoins de Jéhovah (Le dialogue interreligieux, thème 104, grand public)
56. La connaissance (La connaissance et la logique, thème 06, difficile)
57. De l’Exode au Deutéronome, avec la formation du Pentateuque (Le Pentateuque, thème 14, grand public)
58. Le péché originel (thème 41, difficile)
59. La vie, les Confessions et le philosophe (Saint Augustin, thème 26, grand public)
60. La bioéthique (thème 87, difficile)
61. Les Réformes protestantes (La Réforme et le concile de Trente, thème 31, grand public)
62. Face aux protestants (La controverse, thème 105, difficile)
63. La formation et l’historicité des Évangiles (Les Évangiles, thème 18, grand public)
64. La conscience (thème 81, difficile)
65. Immaculée Conception et Assomption (thème 61, grand public)
66. Les combats et les grandes œuvres (Saint Augustin, thème 26, difficile)
67. L’apologétique (thème 102, grand public)
68. Les sacrements en général (thème 70, difficile)
69. Face à l’islam (La controverse, thème 105, grand public)
70. Les étapes de la vie spirituelle (thème 96, difficile)
71. Face à l’athéisme (La controverse, thème 105, grand public)
72. Face aux orthodoxes (La controverse, thème 105, difficile)
73. La conquête et les Juges (Les livres historiques, thème 15, grand public)
74. L’autorité de l’enseignement (thème 03, difficile)
75. La royauté (Les livres historiques, thème 15, grand public)
76. La personne humaine (thème 08, difficile)
77. Les Psaumes (Les livres sapientiaux et poétiques, thème 16, grand public)
78. L’inspiration, la vérité et le canon (Inspiration, vérité et canon, thème 11, difficile)
79. Les Actes (Les Actes et saint Paul, thème 19, grand public)
80. La Parole et l’unité des deux Testaments (Les grands thèmes de l’Écriture, thème 21, difficile)
81. L’Empire chrétien et la naissance du monachisme (L’Église des premiers siècles, thème 27, grand public)
82. La Trinité à l’œuvre (thème 37, difficile)
83. La conversion des peuples et l’islam (Le haut Moyen Âge, thème 29, grand public)
84. Le mystère de l’Église (thème 54, difficile)
85. Les disciples et la montée vers Jérusalem (Le ministère public, thème 47, grand public)
86. La transmission de la Révélation (thème 02, difficile)
87. L’année liturgique (Le temps liturgique, thème 68, grand public)
88. Le Moyen Âge, des Pères à Ockham (Les philosophes et la foi, thème 10, difficile)
89. Le Décalogue et les commandements envers Dieu (thème 84, grand public)
90. Les Temps modernes, de la seconde scolastique au personnalisme (Les philosophes et la foi, thème 10, difficile)
91. Des deux royaumes au temps de Jésus (L’histoire d’Israël, thème 13, grand public)
92. Daniel (Les prophètes, thème 17, difficile)
93. Le baptême (thème 71, grand public)
94. Jean (Les Évangiles, thème 18, difficile)
95. Les sixième et neuvième commandements (thème 88, grand public)
96. Vatican II et après (L’Église contemporaine, thème 33, difficile)
97. Le désert, l’Orient et saint Benoît (Les grands maîtres spirituels, thème 97, grand public)
98. Face à l’hindouisme (La controverse, thème 105, difficile)
99. La création (thème 38, grand public)
100. La fin de l’homme (thème 78, difficile)
101. La communion des saints et le culte des saints (thème 59, grand public)
102. La communauté politique, la liberté religieuse, la culture, la communauté internationale, les migrations, l’écologie et la paix (Les domaines de la vie sociale, thème 93, difficile)
103. Le cinquième commandement : la vie humaine (thème 86, grand public)
104. La foi (thème 04, difficile)
105. L’ascèse et le combat spirituel (thème 95, grand public)
106. L’Antiquité, de Socrate à Plotin (Les philosophes et la foi, thème 10, difficile)
107. De saint Ignace au XXe siècle (Les grands maîtres spirituels, thème 97, grand public)
108. Ézéchiel (Les prophètes, thème 17, difficile)
109. Face aux Témoins de Jéhovah (La controverse, thème 105, grand public)
110. Le culte (Les grands thèmes de l’Écriture, thème 21, difficile)
111. Le quatrième commandement (thème 85, grand public)
112. Les apologistes et la gnose (Les premiers témoins, thème 23, difficile)
113. Matthieu (Les Évangiles, thème 18, grand public)
114. Les missions, la querelle des rites, le jansénisme et le gallicanisme (L’Église à l’époque moderne, thème 32, difficile)
115. Marc (Les Évangiles, thème 18, grand public)
116. Les vertus cardinales et leurs annexes (Les vertus, thème 82, difficile)
117. Luc (Les Évangiles, thème 18, grand public)
118. La famille, le travail, l’économie et les idéologies (Les domaines de la vie sociale, thème 93, difficile)
119. La constitution hiérarchique de l’Église (thème 56, grand public)
120. Le dessein de Dieu (Les grands thèmes de l’Écriture, thème 21, difficile)
121. Les signes de la célébration (Qu’est-ce que la liturgie, thème 66, grand public)
122. Jean Chrysostome et Cyrille d’Alexandrie (Les Pères d’Orient, thème 24, difficile)
123. Les rites, les sacramentaux et la piété (thème 69, grand public)
124. Les principes de la doctrine sociale (thème 91, difficile)
125. L’onction des malades (thème 75, grand public)
126. Le droit, ses codes, les fidèles et la structure de l’Église (Le droit canonique, thème 98, difficile)
127. Le texte, les langues et les versions (Inspiration, vérité et canon, thème 11, grand public)
128. Les sacrements, le mariage, les sanctions et les procès (Le droit canonique, thème 98, difficile)
129. Après l’exil (Les livres historiques, thème 15, grand public)
130. La Révélation (thème 01, difficile)
131. La papauté, les Carolingiens, Cluny et le schisme de 1054 (Le haut Moyen Âge, thème 29, grand public)
132. L’Afrique et Alexandrie (Les premiers témoins, thème 23, difficile)
133. De Léon XIII à Pie XII (L’Église contemporaine, thème 33, grand public)
134. Les Cappadociens (Les Pères d’Orient, thème 24, difficile)
135. Isaïe (Les prophètes, thème 17, grand public)
136. Trente et la Réforme catholique (La Réforme et le concile de Trente, thème 31, difficile)
137. Des Lumières à Vatican I (L’Église à l’époque moderne, thème 32, grand public)
138. L’homme, image de Dieu (thème 40, difficile)
139. L’Esprit dans l’histoire du salut (L’Esprit Saint, thème 51, grand public)
140. Les dons, les fruits et les charismes (L’Esprit Saint, thème 51, difficile)
141. La confirmation (thème 72, grand public)
142. Les vertus théologales (Les vertus, thème 82, difficile)
143. Le dialogue interreligieux (thème 104, grand public)
144. Les livres de sagesse (Les livres sapientiaux et poétiques, thème 16, difficile)
145. Laïcs et vie consacrée (thème 57, grand public)
146. Les épîtres aux Corinthiens (Les Actes et saint Paul, thème 19, difficile)
147. Le huitième commandement (thème 90, grand public)
148. La crise (Le Moyen Âge central et tardif, thème 30, difficile)
149. Le prophétisme (Les prophètes, thème 17, grand public)
150. L’ordre (thème 76, difficile)
151. Jérémie, les Lamentations et Baruch (Les prophètes, thème 17, grand public)
152. L’œcuménisme (thème 103, difficile)
153. Les petits prophètes du temps assyrien (Les prophètes, thème 17, grand public)
154. Athanase, Eusèbe, Cyrille de Jérusalem et Éphrem (Les Pères d’Orient, thème 24, difficile)
155. La Liturgie des Heures (Le temps liturgique, thème 68, grand public)
156. Les notes de l’Église (thème 55, difficile)
157. Les septième et dixième commandements (thème 89, grand public)
158. La controverse (thème 105, difficile)
159. Les Symboles de foi (thème 05, grand public)
160. Ceux du temps babylonien (Les prophètes, thème 17, difficile)
161. La mission (thème 101, grand public)
162. Ceux d’après l’exil (Les prophètes, thème 17, difficile)
163. Les Pères apostoliques, de la Didachè à la Lettre à Diognète (Les premiers témoins, thème 23, grand public)
164. Les lettres de captivité (Les Actes et saint Paul, thème 19, difficile)
165. La patristique (thème 22, grand public)
166. Les Thessaloniciens et les pastorales (Les Actes et saint Paul, thème 19, difficile)
167. La catéchèse (thème 99, grand public)
168. Les grands textes de la doctrine sociale (thème 92, difficile)
169. Les épîtres catholiques (Hébreux, les épîtres catholiques et l’Apocalypse, thème 20, grand public)
170. Hilaire, Ambroise, Jérôme, Léon le Grand et Pierre Chrysologue (Les Pères d’Occident, thème 25, difficile)
171. Boèce, Cassiodore, Grégoire le Grand, Isidore et Bède (Les Pères d’Occident, thème 25, grand public)
172. La théologie pastorale (thème 100, difficile)
173. La synthèse (thème 106, à la fin)

## Les couleurs

La règle est la même pour tout Étude : le parcours, les cours, les diagrammes et les vidéos (Emmanuel : « que ça soit parcours, diagramme, cours, garde-les pour l'avenir ; la règle doit être la même pour les vidéos »).

1. **Noir et crème d'abord.** Le fond est noir, l'accent est la crème forte du site (`#d3ae6a`, celle des éléments crème moyens et grands ; dans Étude, les titres des sections d'un diagramme restent blancs), le texte est blanc à diverses opacités. Une couleur qui sert seulement à décorer ou à repérer (couleur d'un bloc, d'une section, d'une leçon, d'une personne dans une frise, d'une case déjà nommée) devient crème.
2. **Deux choses à opposer** (vrai et faux, retenu et refusé, avant et après, la mer et la terre) : l'une reste crème, l'autre passe en blanc atténué. Pas de couleur vive.
3. **Une couleur ne reste que si elle porte un sens** sans lequel le dessin ne se comprend plus : une légende de trois teintes ou plus, ou des couleurs qui ont une signification propre (les couleurs liturgiques, les métaux de la statue de Daniel). Ce cas reste rare.

Le parcours, les cours et les diagrammes déjà faits suivent cette règle à l'affichage, sans que leurs fichiers soient touchés : Étude les recolore quand il les ouvre (`pages/etude.js`). Les couleurs que garde un diagramme, ou qu'il change en blanc atténué, sont inscrites, avec leur raison, dans `parcours/couleurs-diagrammes.json` ; un diagramme nouveau qui a besoin d'une couleur s'y inscrit. Un diagramme absent de cette liste passe entièrement en crème.

**Les vidéos** suivent la même règle dès leur fabrication : noir et crème, une couleur seulement quand elle porte un sens (point 3), et une opposition de deux choses en crème et blanc atténué (point 2). Une vidéo ne se recolore pas après coup comme une page : la règle s'applique quand on la fait.
