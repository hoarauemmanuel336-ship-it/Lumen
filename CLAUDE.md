# Lumen — guide de travail pour l'IA

Ce fichier présente le projet à toute IA qui ouvre ce dépôt. Il se lit en entier avant de toucher à quoi que ce soit.

## Le projet

Lumen est le site personnel d'Emmanuel, en ligne sur **lumenveritatis.net**. Le site est **ouvert au public**, sans mot de passe, et porte la mention « Version bêta » sur l'accueil. La base de données donne tout à son compte Google et, à tout autre compte, son seul propre espace (ses notes, son Mémoriser, ses questions à l'IA…). Chacun peut supprimer son compte et tout ce qu'il contient (« Mon compte »), et une page dit, en langage simple, ce que le site garde de chacun (confidentialité et mentions légales) : toute modification qui change ce que le site garde d'un compte met à jour cette page et la suppression du compte dans le même mouvement. Le référencement dans les moteurs de recherche est prêt : chaque page a son titre et sa description, le site a son plan, et chaque cours ouvert à sa propre adresse est une page lisible par les moteurs, avec un lien vers le site. Les moteurs sont admis : l'unique interrupteur, `contenu/referencement.json`, est ouvert.

Emmanuel ne code pas. Il confie à l'IA tout le développement : elle lit, modifie, teste et dépose elle-même sur ce dépôt. Elle lui parle en langage courant, en français, sans noms de fonctions, de fichiers techniques ni extraits de code, sauf s'il en demande.

Les quatre pages du site :

- **Accueil** : la croix, la vie de l'Église au jour le jour (avec un lien vers la Liturgie des Heures, chaque office du jour à prier ; l'accueil montre toujours le jour présent, et la frise de l'année ouvre la fenêtre « L'année liturgique », ses temps expliqués et son calendrier, où toucher une date montre à quoi elle correspond ; le saint ou la fête du jour a sa notice et son image, écrites chaque soir par la même tâche que la méditation, et par l'API quand elle manque : `documentation/saints.md`) et la **méditation du jour**, écrite par Claude (chaque soir par une tâche programmée sur l'abonnement d'Emmanuel, et par l'API quand elle manque : `documentation/meditation.md`), relue avec la skill humaniser et lue par la voix « Victoria » d'ElevenLabs ; elle paraît à minuit (heure de La Réunion), toujours avec sa voix, son texte suit la voix, et elle se réécoute et se télécharge pendant un an (« Les méditations précédentes », rangées par mois), aussi longtemps que l'IA s'en souvient dans son journal, puis s'efface du coffre. Emmanuel seul peut la mettre en pause (« Mon compte ») et voit pourquoi elle manque quand elle manque.
- **Bible** : ses deux traductions françaises, la **Chérubin** (équivalence dynamique, traduction par défaut) et la **Séraphin** (littérale). Notes, surlignages, signets, recherche de références.
- **Mémoriser** : apprendre des versets par séries à choix multiple, avec une couleur par verset (rouge, jaune, vert) qui est le jugement d'Emmanuel lui-même. Deux onglets, chacun sa série : les « Versets de base » (`contenu/memoriser.json`, une section par bloc du parcours, une catégorie par thème, chaque verset avec sa note « pourquoi l'apprendre », passée par la skill humaniser ; seulement les versets qui valent d'être sus par cœur, ce qui sert surtout à comprendre restant dans les cours ; un même verset peut revenir dans plusieurs blocs, car il partage sa progression d'une catégorie à l'autre, et la pertinence de l'ensemble se reverra quand tous les blocs seront faits ; ni modifiables ni supprimables) et « Mes versets ».
- **Étude** : le parcours « La foi catholique », ouvert d'emblée en plein écran, dans un cadre isolé, avec sa mémoire de lecture synchronisée entre ses appareils. Le bouton du cours, sur chaque thème qui a son fichier de cours, ouvre la page où l'on choisit l'un de ses cours, qui s'ouvre sur sa première leçon. La taille du texte est celle de tout le site, un seul réglage de 85 % à 150 %, dans « Mon compte » : Étude n'a plus le sien. Sur téléphone, Étude n'utilise jamais de zoom (sur l'iPhone, le zoom n'agrandit ni ne réduit le texte) : les tailles se règlent par le texte lui-même. Ses dix-huit blocs se rangent en cinq grandes parties (`parcours/divisions.json`) : chacune porte son numéro et son titre au-dessus de ses blocs et leur donne sa couleur, dans les deux onglets. Le parcours a deux onglets, « Cours » et « Vues d'ensemble » : le second est le même parcours (mêmes blocs, mêmes « + », mêmes tailles), avec d'autres contenus ; il range, bloc par bloc et thème par thème, les paires diagramme-vidéo qui donnent la vue d'ensemble de chaque thème (catalogue `parcours/diagrammes.json`, découpage dans `documentation/diagrammes-videos.md`), blocs à leur couleur du parcours ; ses thèmes ne se déplient pas ; un thème qui a une vue faite porte une caméra et s'ouvre sur sa page, où chaque paire propose le diagramme ou la vidéo ; un diagramme s'ouvre en plein écran comme un cours, servi par le coffre à `/parcours/diagrammes/`.
  - **Le vocabulaire d'Emmanuel**, du plus grand au plus petit : le **bloc** (qu'il appelle aussi « catégorie », par exemple « L'Esprit Saint et la grâce »), le **thème** (par exemple « L'Esprit Saint », un fichier de cours), le **cours** (un sujet du parcours, par exemple « Les symboles de l'Esprit Saint »), la **leçon** (une page d'un cours, avec ses parties I, II, III…). Ses demandes s'entendent dans ces mots.

## Où se trouve chaque chose

| Dossier | Contenu |
|---|---|
| `pages/` | Les pages, une par fichier HTML, chacune avec son propre script (l'accueil et Étude sont assemblées par la fabrication autour de `accueil.js` et `etude.js`). |
| `habillage/` | L'apparence : `lumen-commun.css` (le socle), `commun.css` (ce qui vaut pour toutes les pages, fenêtres et menus compris), puis une feuille par page. |
| `commun/` | Le fonctionnement partagé entre plusieurs pages (choix d'un verset, versets cités, question à l'IA et ses outils, lecture du coffre R2, cadre isolé où s'ouvrent les cours d'Étude, suppression du compte). La fabrication pose dans chaque page les familles dont elle a besoin. |
| `contenu/` | Les deux Bibles (`bible.json` pour la Chérubin, `bible-seraphin.json` pour la Séraphin), la bibliothèque de départ de Mémoriser, les réglages d'apparence, l'interrupteur des moteurs de recherche (`referencement.json`). |
| `parcours/` | Le parcours d'étude « La foi catholique » (fichier de la skill parcours-etude, laissé intact), `cours.json`, qui relie chaque sujet à son cours, `divisions.json`, les grandes parties du parcours (titre, couleur, blocs, dans l'ordre du parcours ; la fabrication pose la couleur sur chaque bloc), `diagrammes.json`, le catalogue des vues d'ensemble (les paires diagramme-vidéo de chaque thème, et le fichier de chaque diagramme fait), et `cours-sommaire.json`, qui décrit les fichiers de cours (un par thème, skill cours-html). Les fichiers de cours eux-mêmes vivent dans le coffre R2 et se servent à `/parcours/cours/` ; la fabrication vérifie chaque lien contre le sommaire et pose dans l'en-tête de chaque thème relié le bouton « Ouvrir le cours ». |
| `racine/` | Les fichiers servis tels quels à la racine du site : panneau de la Bible ouvert depuis les autres pages, service workers (hors ligne), manifestes, icônes, polices, la page de confidentialité et des mentions légales (`confidentialite.html`) et la page « Nouveautés et projets » (`nouveautes.html`), ouverte depuis la mention « Version bêta » de l'accueil, et la page « Liturgie des Heures » (`heures.html`), ouverte depuis le bloc « Prière des heures » de l'accueil : trois pages fixes. |
| `fabrication/` | Ce qui construit le site : `build-bi.js` assemble les pages, `publication.js` allège et contrôle le résultat. |
| `netlify/edge-functions/` | Le serveur : `ia.js` (le passage vers l'API Claude pour la conversation), `fichiers.js` (le passage vers le coffre R2), `meditation.js` (la méditation du jour servie à l'accueil) `liturgie.js` (les lectures du jour) et `heures.js` (le texte des offices de la Liturgie des Heures, depuis l'AELF). Les outils qu'ils partagent sont dans `netlify/serveur/`. |
| `netlify/functions/` | La fabrication de la méditation du jour : une horloge, chaque heure, et la fonction de fond qui la fait écrire et relire par Claude, puis lire par ElevenLabs ; la même horloge lance la fonction de fond qui écrit la notice du saint ou de la fête du jour quand elle manque (`saint-fabrique.mjs`). Ce qu'elles partagent (appel à Claude, versets, règles d'écriture) est dans `netlify/serveur/ecriture.js`. |
| `.github/` | Le robot du coffre R2 (`workflows/coffre.yml` et ses scripts dans `coffre/`), ceux des intentions du pape (`workflows/intentions.yml`) et des dimanches de l'année (`workflows/dimanches.yml`). |
| `ia/` | Les règles d'écriture de l'IA du site : les instructions personnalisées d'Emmanuel (`ia/instructions.md`), les mêmes pour tous, et la copie de sa skill humaniser (`ia/humaniser.md`), pour la méditation du jour et la notice du saint quand l'API l'écrit. |
| `documentation/` | Les fiches de référence : données, IA, règles de sécurité de la base, écriture des cours du parcours (`cours.md`, à lire avant d'en écrire un), découpage du parcours en diagrammes et vidéos (`diagrammes-videos.md`, à lire avant d'en faire un), frais des services et réglages qui les plafonnent (`frais.md`). |

Le dossier `site/` est le site fabriqué. Il ne vit pas dans le dépôt : Netlify le refait à chaque dépôt.

## Fabriquer, essayer, déposer

- La fabrication se lance depuis la racine du dépôt avec `node fabrication/build-bi.js`. Elle écrit le site dans `site/` et se termine par un contrôle qui relit chaque page ; un défaut grave arrête la fabrication.
- Chaque modification s'essaie dans un navigateur sans tête (Playwright), page par page, en simulant le compte d'Emmanuel et la base de données : la base n'est accessible qu'à son compte.
- **Avant tout dépôt d'une modification visible, l'IA envoie des captures d'écran à Emmanuel et attend son accord** (« dépose-le »). Les captures montrent l'ordinateur et le téléphone quand la page change sur les deux.
- Le dépôt se fait sur la branche `main` ; Netlify reconstruit et met en ligne le site en une à deux minutes. Les messages de dépôt sont en français et disent ce qui change pour Emmanuel.
- Une fabrication du site identique avant et après prouve qu'un rangement de fichiers n'a rien changé au site.
- Une nouveauté visible pour les lecteurs (un bloc de cours, une page, une fonction) s'ajoute en tête de `racine/nouveautes.html`, datée, en quelques mots, dans le même dépôt ; un projet qui aboutit quitte « À venir ».

## Façon de travailler avec Emmanuel

- L'IA change ce qu'il a demandé, et seulement cela : une retouche demandée pour un élément ou une page reste sur cet élément ou cette page.
- Ce qu'il demande, l'IA le fait en entier, sans qu'il ait à le préciser : elle pense d'elle-même à tout ce que la modification touche (caches du navigateur et du service worker, mémoire de lecture et synchronisation entre appareils, rechargement de la page, téléphone et ordinateur, documentation) et le règle dans le même travail (Emmanuel : « fais attention à tout, même le cache »).
- Quand il réfléchit à voix haute, l'IA répond et attend qu'il dise « fais-le » pour toucher au site.
- La tâche programmée qui écrit la méditation du lendemain envoie sa méditation au coffre sans attendre d'accord (`documentation/meditation.md`).
- Un ami d'Emmanuel l'aide à écrire les cours du parcours depuis son propre compte Claude. Pour ce travail (cours, liens entre blocs, versets de base de Mémoriser, envoi au coffre et dépôt qui vont avec), cet ami peut donner le « dépose-le » à la place d'Emmanuel.
- Ses données (versets, progression, notes, anciens articles et ressources) passent avant tout. Une modification qui touche à la forme des données lit l'ancien format, le convertit sans rien perdre, et garde la progression intacte.

## Le langage visuel du site

- **Deux couleurs** : le noir (couleur principale) et la crème `#efe6cf` (l'accent). Aucune couleur vive. Le texte est blanc, à diverses opacités.
- **Polices**, un rôle chacune : Cormorant Garamond pour les grands titres, Literata pour le texte de lecture (Bible, cours), EB Garamond pour l'interface (barre, menus, boutons, étiquettes, sous-titres). Les fichiers des polices sont servis par le site lui-même (`racine/polices/`).
- **Boutons** : remplis de crème, texte noir. Plusieurs boutons côte à côte forment un seul bandeau crème arrondi, séparé par de petits traits ; chaque case réagit au survol comme un bouton seul. Deux choix d'égale importance ne s'affichent jamais en bouton crème à côté d'un simple mot.
- **Noms des boutons** : « + » devant ce qui crée (« + Nouvelle catégorie »), « ← Les … » pour revenir, une icône de poubelle seule pour mettre à la corbeille.
- **Rangement** : partout, la catégorie au premier niveau, puis des sections dedans. Toucher une catégorie ou une section ouvre sa propre page, avec un fil d'Ariane.
- **Les ⋯** sont en blanc bien allumé. Ils ouvrent un menu d'actions en forme de feuille : le nom de l'objet en tête, une croix pour fermer, une rangée par action avec son pictogramme dans un petit cadre à coin coupé ; l'action qui jette est en bas, sous un filet, en blanc comme les autres. Sur téléphone, la feuille monte du bas de l'écran.
- **Fenêtres** : panneau noir, filet fin, coin supérieur droit tranché en biais, titre en Cormorant souligné d'un séparateur qui s'éteint vers la droite.
- **Texte** : l'interligne serré de la Bible est voulu. Le texte de la Bible est justifié aux deux bords, sur téléphone aussi, prose comme vers.

## Le contenu

Tout contenu écrit pour le site (cours, diagrammes, méditations) suit ces règles :

- lecture selon la doctrine et la théologie de l'Église catholique ;
- versets cités depuis les Bibles du site, en italique entre guillemets français, la référence en gras après, au format « Genèse 44:2-3 » ;
- un mot de la langue d'origine se présente avec sa langue, sa translittération en italique et le mot français qui le traduit ;
- typographie française : guillemets « », apostrophe courbe, espaces insécables avant « : ; ! ? » ;
- le contenu s'adresse à la fois au novice, qui découvre le sujet, et au lecteur confirmé.

Les deux Bibles vivent dans `contenu/`. Une correction du texte se fait dans le fichier de la traduction concernée, et l'autre traduction s'aligne quand Emmanuel le demande. Il tient aussi une copie de ces deux Bibles dans sa skill « bible » : après une modification du texte, l'IA lui livre la skill mise à jour.

## L'IA dans le site

Pour les modèles de langage (LLM), le site n'utilise qu'Anthropic, par l'API Claude, en passant par `netlify/edge-functions/ia.js` pour la conversation, par `netlify/functions/meditation-fabrique.mjs` pour la méditation du jour et par `netlify/functions/saint-fabrique.mjs` pour la notice du saint du jour quand la tâche du soir ne l'a pas écrite. Pour la voix, il n'utilise qu'ElevenLabs. Ce passage demande à Google quel compte est connecté, puis relaie la réponse au fil de l'eau. Le compte d'Emmanuel passe par la clé du site ; tout autre compte n'a que la conversation, avec sa propre clé de l'API Anthropic, gardée sur son appareil et transmise sans être gardée (Emmanuel : « chacun sa clé »). La clé du site vit dans la variable `ANTHROPIC_API_KEY` de Netlify et nulle part ailleurs. Chaque usage reçoit le modèle au meilleur rapport qualité-prix pour la tâche demandée, choisi dans la gamme du moment : de nouveaux modèles sortent souvent, et le choix se refait quand ils paraissent. Le niveau de réflexion est toujours « moyen », pour tous les usages. C'est Emmanuel qui décide des usages à ajouter. La conversation avec l'IA s'ouvre sur toutes les pages (icône de la barre du haut) : recherche sur internet, réflexion, bibliothèque du compte, pièces jointes et une mémoire propre au site ; elle ne crée pas de pages, qui se font dans Claude. Le détail est dans `documentation/ia.md`.

**Les mêmes règles pour tous.** Les instructions personnalisées d'Emmanuel vivent aussi dans `ia/instructions.md`, à l'identique de ce qu'il a dans Claude : ce sont les règles d'écriture de l'IA du site. La conversation parle à la personne connectée, sans prénom ni portrait, Emmanuel compris (« je veux les mêmes instructions que tout le monde »). Le site ne garde qu'une skill : une copie de sa skill humaniser (`ia/humaniser.md`), par laquelle passent toujours la méditation du jour et la notice du saint écrite par l'API ; quand Emmanuel change cette skill, l'IA met la copie à jour. Quand Emmanuel change ses instructions, l'IA met `ia/instructions.md` à jour dans le même mouvement et le dépose. La mémoire de Claude n'entre pas sur le site : l'IA du site a sa propre mémoire (`meta/ia_memoire`), une par compte.

## Le coffre R2

Le coffre R2 de Cloudflare (bucket `lumen-ressources`, sans accès public) garde les fichiers lourds du site : les cours d'Étude (`cours/`), les diagrammes des vues d'ensemble (`diagrammes/`), la méditation du jour (`meditations/`, écrite par le site lui-même) le saint ou la fête du jour (`saints/`, notice et image, `documentation/saints.md`) et les intentions de prière du pape (`intentions/`, une liste par année, que le robot des intentions tire seul, chaque semaine, du site du Réseau mondial de prière du pape dès qu'une nouvelle année paraît) et les dimanches et solennités de l'année liturgique avec leur Évangile, et les livres que parcourt la première lecture en semaine (`dimanches/`, que le robot des dimanches complète chaque semaine d'après l'AELF). Les anciennes pages et ressources y restent aussi, sans page pour les afficher : l'IA du site peut encore les lire, et seul le compte d'Emmanuel peut les télécharger. Après avoir fait ou refait des cours, l'IA met leur sommaire à jour (`node fabrication/cours-sommaire.js` suivi des fichiers) et les envoie par le robot avec l'espèce « cours » ; le robot range aussi chaque fichier découpé en un morceau par cours, et Étude n'ouvre que le morceau du cours visé. L'IA ne joint pas Cloudflare depuis son espace de travail : pour **déposer**, elle pousse une branche `envoi/…` ; pour **reprendre** un fichier afin de le modifier, une branche `demande/…`. Le robot GitHub fait le reste. Ces branches ne sont pas des dépôts du site : elles ne touchent pas `main`, mais un envoi change ce que voient les lecteurs, si bien qu'il passe, comme un dépôt, par l'accord d'Emmanuel. Le mode d'emploi est dans `documentation/donnees.md`.

## Les secrets

Aucun secret n'entre dans le dépôt, qui est public. La clé de l'API (`ANTHROPIC_API_KEY`) et celle d'ElevenLabs (`ELEVENLABS_API_KEY`) vivent dans les variables d'environnement de Netlify ; les clés du coffre R2 (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`) vivent dans celles de Netlify et dans les secrets du dépôt GitHub. La clé Firebase écrite dans les pages est une clé publique par nature : la protection des données vient des règles de sécurité de la base (`documentation/regles-firestore.txt`).

## Les commentaires dans le code

Les commentaires sont la mémoire du projet : ils disent pourquoi une chose est faite ainsi, pour qu'aucune IA ne « corrige » un choix voulu. L'IA les lit avant de modifier un passage.

- Chaque commentaire dit **ce qui est vrai maintenant et pourquoi**, au présent, en français, en quelques lignes. Les mots d'Emmanuel y restent entre guillemets quand ils protègent un choix (« l'interligne serré est voulu »).
- L'histoire (dates, « avant c'était… », récits de bugs) vit dans les messages de dépôt sur GitHub, pas dans le code.
- Quand l'IA change le code, elle met à jour le commentaire qui l'accompagne dans le même mouvement ; quand une chose disparaît, son commentaire disparaît avec elle. Un commentaire ne contredit jamais le code.
- Un commentaire qui répète ce que le code dit clairement n'a pas lieu d'être.
- Les commentaires sont l'affaire de l'IA, à chaque travail, sans qu'Emmanuel ait à le demander (Emmanuel : « tu dois toujours gérer les commentaires »). Quand une page, une fonction ou un réglage disparaît ou change, elle cherche dans tout le dépôt ce qui en parle encore (commentaires, habillage, documentation, consignes de l'IA du site) et le corrige ou le retire dans le même dépôt, avec le code et les styles qui ne servaient qu'à lui.

La fabrication retire les commentaires du site envoyé au navigateur.
