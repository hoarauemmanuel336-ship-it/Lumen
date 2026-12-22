# Les données de Lumen

Les données vivent dans la base Firestore du projet Firebase « lumen-veritatis ». Les règles de sécurité (`regles-firestore.txt`) ouvrent tout au compte d'Emmanuel, et à tout autre compte connecté, à l'adresse confirmée, son seul propre espace. Ce qui appartient à un compte se range sous `users/{son identifiant}/`.

Les fichiers lourds (cours d'Étude, diagrammes et vidéos, anciennes ressources) vivent dans le **coffre R2** (voir plus bas). Dans Firestore (conversations), un contenu lourd se découpe encore en **tranches** de moins d'un mégaoctet, rangées dans une sous-collection `tranches` sous sa fiche, parce que Firestore refuse un document de plus d'un mégaoctet.

## Bible

| Chemin | Contenu |
|---|---|
| `users/{uid}/bibleNotes/{id}` | Notes, surlignages et signets, une fiche chacun ; les fiches `lv-…` portent les réglages de la page. Notes, surlignages et signets se classent selon la traduction (Chérubin ou Séraphin). |

Le texte des deux Bibles ne vient pas de la base : il est découpé par livre à la fabrication, à partir de `contenu/bible.json` et `contenu/bible-seraphin.json`.

## Mémoriser

| Chemin | Contenu |
|---|---|
| `config/memoriser` | Une bibliothèque de départ en ligne, que la page ne lit que si celle qu'elle embarque est vide. La bibliothèque qui fait foi est `contenu/memoriser.json`, embarquée par la fabrication : les **versets de base**, une catégorie par thème du parcours, rangée dans la section de son bloc (`bloc`), chaque verset portant sa note « pourquoi l'apprendre » (`note`, où `*mot*` s'affiche en italique). Une catégorie ne garde que les versets qui valent d'être sus par cœur : ce qui sert surtout à comprendre reste dans les cours. Un même verset peut figurer dans plusieurs blocs : sa progression est partagée entre ses catégories. Ils ne se modifient ni ne se suppriment ; leur progression est rangée comme celle des autres versets. |
| `users/{uid}/categories/{id}` | Les catégories créées par Emmanuel, avec leurs versets ; un verset vaut `{id, fr: {text, ref}}`. |
| `users/{uid}/meta/progress` | La progression : la couleur et l'historique de chaque verset, par identifiant de verset. |
| `users/{uid}/meta/prefs` | Ce qui entre dans les séries, à deux niveaux (`v: 2`) : les versets décochés (`offV`) et les catégories éteintes (`offC`). Éteindre une catégorie garde les coches de ses versets. `connues` liste les catégories déjà vues, pour qu'une catégorie nouvelle arrive éteinte ; `selCats` garde les catégories entièrement prises. |
| `users/{uid}/meta/baseEdits` | Ses retouches sur les catégories de la bibliothèque de départ. |
| `users/{uid}/meta/sections` | Les sections qui regroupent les catégories. |
| `users/{uid}/meta/trash` | La corbeille. |

La progression est rangée par identifiant de verset : un verset garde sa progression quand il change de catégorie, et un même verset présent dans plusieurs catégories partage la sienne.

## Anciens articles

La page Articles n'existe plus. Les anciennes données de la page d'avant restent dans le compte, sans page pour les afficher : `art_pages`, `art_code`, `art_medias`, `art_lecture`, `art_qc`, `art_avant`, `meta/art_rubriques` et `meta/art_rubriques_ia_avant`. L'IA du site lit encore ces anciens articles.

## Ressources

La page Ressources n'existe plus : ses données restent dans le compte et dans le coffre, et l'IA du site les lit encore. Même organisation que les anciens articles, avec ses propres noms : `ressources`, `res_code`, `res_medias`, `res_lecture`, `res_qc`, `res_avant`, `meta/res_rubriques` et `meta/res_rubriques_ia_avant`. Une ressource porte en plus une espèce (code, image, PDF, lien) et une marque (livre, diagramme, cours, parcours…) : `marque` est celle qui s'affiche, `marqueIA` dit qu'elle vient de l'IA au dépôt du fichier (elle peut alors la revoir au dépôt suivant), et `marqueDevinee` garde, pour les fiches plus anciennes, la marque qui leur avait été trouvée.

## Étude

| Chemin | Contenu |
|---|---|
| `users/{uid}/etude_lecture/{id}` | La mémoire de lecture du parcours (`parcours`) et de chaque fichier de cours (`c_` suivi du nom du fichier) : l'état du contenu (`etat` : page, sections ouvertes, réglages), la place de lecture (`pos`), la progression (`prog` : sujets du parcours, « Je sais… » cochés d'un cours) et, pour un fichier de cours, la page et la place de chacun de ses cours (`places` : lettre du cours → page et place, pour rouvrir un cours choisi dans la liste là où on l'avait quitté), chacun avec son heure (`etatMaj`, `posMaj`, `progMaj`, `placesMaj`). `_reglages` garde la taille du texte commune au parcours et aux cours (`taille`, en crans depuis le plus grand). Les mêmes valeurs vivent dans le stockage de l'appareil, rangées sous le compte connecté (`lv_etu_<uid>_…`, et `lv_etu_v_…` pour qui n'est pas connecté), pour que deux personnes sur un même navigateur ne partagent pas leur progression ; à l'ouverture, la plus récente l'emporte. |

## Anciens commentaires bibliques

Le site n'a plus de commentaires bibliques. Leurs données restent dans la base, sans page pour les écrire ni pour les afficher : `users/{uid}/commentaires/{id}` (les commentaires) et `users/{uid}/medias/{id}` (leurs images), puis leurs copies affichées autrefois dans la Bible, `public_commentaires/{id}` et `public_medias/{id}`.

## La conversation avec l'IA

| Chemin | Contenu |
|---|---|
| `users/{uid}/questions/{id}` | Une conversation avec l'IA (sur un passage, sur toute une page, ou libre) : le passage (et l'endroit où la page est rangée, pour la relire), la conversation telle que l'IA la relit (pour la continuer), les questions et réponses affichées (avec la réflexion, les étapes, les sources, les pages créées, les pièces jointes), les dates. Gardée après chaque réponse ; « Mes questions » la rouvre. Au-delà de 900 000 octets, les messages et les échanges complets partent en tranches sous `msgs/m`, et la fiche garde un résumé de chaque échange (`msgsN` le signale). |
| `users/{uid}/qa_pieces/{id}` | Les images et PDF joints à une conversation, en tranches au-delà d'un mégaoctet ; la conversation n'en garde que l'identifiant. |
| `users/{uid}/meta/ia_memoire` | La mémoire de l'IA du site : une liste de lignes, tenue par l'IA et corrigée par Emmanuel. Sans lien avec la mémoire de Claude. |
| `users/{uid}/ia_textes/{a_id ou r_id}` | Le texte lisible d'un article (`a_`) ou d'une ressource (`r_`), tiré de sa page et gardé avec la date de la page, pour que l'IA cherche dans la bibliothèque sans relire chaque page. |

## Le coffre R2

Le coffre est le bucket `lumen-ressources` de Cloudflare R2, sans accès public. Ses clés vivent dans les variables secrètes de Netlify et dans les secrets du dépôt GitHub (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ENDPOINT`), nulle part ailleurs.

| Rangement | Contenu |
|---|---|
| `cours/{fichier}.html` | Les fichiers de cours d'Étude, rangés compressés (gzip) par le robot et servis à `/parcours/cours/{fichier}.html`, l'adresse qu'ils avaient sur le site. Le dépôt garde leur sommaire (`parcours/cours-sommaire.json` : poids, empreinte, cours réunis). À côté de chaque fichier, ses morceaux, un par cours (`{fichier sans .html}.{lettre}.html`), faits par le robot (`fabrication/cours-decoupe.js`) : le cours entier, le squelette des autres cours du thème (pour le sommaire, les comptes d'acquis et le glossaire), et les polices remplacées par leur adresse sur le site. Étude n'ouvre que le morceau du cours visé, et le fichier entier quand le morceau manque ; un cours que l'appareil n'a pas encore s'ouvre d'abord avec sa seule leçon d'arrivée entière (`/parcours/cours/{morceau}?lecon={leçon}`, allégé par le serveur, `netlify/serveur/lecon.js`), puis le morceau entier se télécharge et prend le relais dès qu'on quitte la leçon ; les moteurs de recherche ne retiennent que le fichier entier. |
| `diagrammes/{fichier}.html`, `videos/{fichier}.html` | Les diagrammes et les vidéos des vues d'ensemble d'Étude, rangés compressés (gzip) par le robot et servis à `/parcours/diagrammes/{fichier}.html` et `/parcours/videos/{fichier}.html`. Une vidéo est une page entière : son film, sa voix et son lecteur. Le catalogue `parcours/diagrammes.json` nomme chaque fichier à sa paire. |
| `meditations/…` | La méditation du jour : `{AAAA-MM-JJ}.json` (titre, sujet, résumé, texte affiché, texte préparé pour la voix, voix faite ou non, durée, moment où la voix dit chaque mot affiché), `{AAAA-MM-JJ}.mp3` (sa voix), `journal.json` (les méditations parues avec leur résumé, que l'IA lit pour ne pas se répéter, et la durée de chacune), `etat.json` (où en est la fabrique : faite, en pause, crédits épuisés, panne, avec les crédits ElevenLabs), `reglages.json` (la pause) et `essais/{AAAA-MM-JJ}.json` (les pannes du jour, trois pour le texte et trois pour la voix au plus). Écrite par les fonctions de `netlify/functions/`, servie à l'accueil par `/api/meditation` (`netlify/edge-functions/meditation.js`), derrière la porte, pour la dernière année et seulement avec sa voix ; l'état et la pause ne répondent qu'au compte d'Emmanuel. Au-delà d'un an, l'horloge efface la méditation, sa voix et ses essais, et `journal.json` l'oublie au même moment. |
| `saints/…` | Le saint ou la fête du jour : `{AAAA-MM-JJ}.json` (genre, et une notice par saint ou fête du jour, avec pour son image le fichier, l'auteur, la licence et la page sur Commons) et `{AAAA-MM-JJ}-1.jpg`, `-2`… (l'image de chaque notice, ou `.png`). Écrite chaque soir par la tâche de Claude (`documentation/saints.md`), rangée par le robot (espèce « saint », qui télécharge l'image chez Commons), servie à l'accueil par `/api/saint/` (`netlify/edge-functions/saint.js`). Au-delà d'un an, l'horloge l'efface. |
| `vies/…` | Les vies des saints de la page « Saints » : `liste.json` (la liste, par époque), `v-{nom}.json` (chaque vie mise en forme), `plan.xml` (leurs adresses, pour les moteurs) et `images/{nom}-{empreinte}.jpg`. Les vies et la liste sont rangées par le robot du site à chaque dépôt sur `main`, d'après `contenu/saints/` ; les images entrent par une branche `envoi/…` (espèce « image-vie », dossier préparé par `fabrication/images-saints.js`). Servies à `/saints` par `netlify/edge-functions/vies.js`, qui prend la copie du site si le coffre ne répond pas (`documentation/saints.md`). |
| `intentions/…` | Les intentions de prière du pape : `{AAAA}.json` (pour chaque mois, l'intitulé et la phrase entière, en français). Le robot des intentions (`.github/workflows/intentions.yml`, chaque lundi) cherche sur popesprayer.va la liste de l'année en cours et de la suivante quand le coffre ne l'a pas, et la range ; servie à l'accueil par `/api/intentions/` (`netlify/edge-functions/intentions.js`). |
| `dimanches/…` | Les dimanches et solennités d'une année liturgique : `{AAAA}.json`, l'année qui s'achève en AAAA (son cycle A, B ou C, ses dates, pour chaque dimanche ou solennité son nom et la référence de son Évangile, et le parcours de la première lecture en semaine au Temps ordinaire, livre par livre). Le robot des dimanches (`.github/workflows/dimanches.yml`, chaque lundi) complète d'après l'AELF l'année en cours et la suivante, au fil de ce que l'AELF publie ; servie à l'explication « Dimanches » de l'accueil par `/api/dimanches/` (`netlify/edge-functions/dimanches.js`). |
| `etude/donnees.json`, `audios/{nom}.json`, `pages/nouveautes.html` | Ce que le robot du site range à chaque dépôt sur `main`, compressé (gzip) : les données d'Étude (le catalogue des vues d'ensemble et ce qu'Étude sait des fichiers de cours, tirés de `parcours/diagrammes.json` et `parcours/cours-sommaire.json`), le texte qui suit la voix de chaque audio (`contenu/audios/`) et la page des nouveautés. Ils se servent à `/donnees-etude.json`, `/audios/{nom}.json` et `/nouveautes.html` ; sans eux, le site sert la copie de sa dernière fabrication. |
| `res_code/…`, `art_code/…`, `res_avant/…`, `art_avant/…`, `res_medias/…`, `art_medias/…`, `arrivees/…`, `a-ranger/…`, `index/…` | Les anciennes pages, copies et fichiers joints des ressources et des articles de la page d'avant, sans page pour les afficher. L'IA du site lit encore leurs pages. |

| `sauvegardes/…` | Les sauvegardes du coffre et de la base de données (plus bas, « Les sauvegardes »). Le site ne les sert à personne. |

Le navigateur lit le coffre par `/fichiers/{clé}`, `/parcours/cours/{fichier}`, `/parcours/diagrammes/{fichier}`, `/parcours/videos/{fichier}`, `/donnees-etude.json`, `/audios/{nom}.json` et `/nouveautes.html` : c'est `netlify/edge-functions/fichiers.js`. `/fichiers/` ne répond qu'au compte d'Emmanuel, d'après le jeton de connexion joint à la demande (ce sont ses anciennes ressources, qui ne deviendront pas publiques) ; les cours et les articles sont ouverts à tous. `/api/fichiers` (adresse d'envoi signée, copie, effacement, liste, écriture d'une petite liste) ne répond qu'au compte d'Emmanuel.

### Le robot du coffre

L'espace de travail de Claude ne joint pas Cloudflare : il passe par GitHub, et le robot `.github/workflows/coffre.yml` fait le lien.

- **Envoyer des cours d'Étude.** Claude pousse une branche `envoi/{nom}` qui porte un dossier `envoi/` : les fichiers et `envoi/envoi.json`, de la forme `{"entrees": [{"fichier": "…", "espece": "cours"}]}`. La branche porte aussi `parcours/cours-sommaire.json` à jour (refait par `node fabrication/cours-sommaire.js` et les fichiers) : le robot vérifie chaque fichier contre lui (même empreinte, mêmes cours), refuse tout le lot au moindre écart, sinon met les fichiers, compressés, droit dans `cours/`, avec leurs morceaux, puis supprime la branche. Une entrée `{"espece": "decoupe"}`, sans fichier, redécoupe tous les cours du sommaire déjà rangés dans le coffre : elle sert après un changement du découpage. Le sommaire entre ensuite dans `main` avec le dépôt.
- **Envoyer des diagrammes.** Même branche `envoi/…`, avec `"espece": "diagramme"` pour chaque fichier. La branche porte le catalogue des vues d'ensemble à jour (`parcours/diagrammes.json`), où chaque fichier envoyé est nommé à sa paire (`"diagramme"`) : le robot refuse tout le lot si l'un ne l'est pas, sinon range les fichiers, compressés, dans `diagrammes/`. Un diagramme porte souvent le même nom que le fichier de cours de son thème : quand un même envoi porte des diagrammes et des cours, chaque espèce a son sous-dossier (`envoi/diagrammes/…` et `envoi/cours/…`, le chemin écrit dans `"fichier"`), car un seul fichier nommé deux fois rangerait le cours à la place du diagramme ; le robot refuse un lot qui nomme deux fois le même fichier. Le catalogue entre ensuite dans `main` avec le dépôt, et le diagramme paraît dans l'onglet « Vues d'ensemble » d'Étude.
- **Envoyer la méditation préparée.** La tâche programmée du soir pousse une branche `envoi/meditation-…` avec `"espece": "meditation"` ; le robot range le fichier tel quel dans `meditations/`, s'il n'y est pas déjà. Elle lit le journal par une branche `demande/…` d'espèce « meditation ». Le détail est dans `documentation/meditation.md`. Une entrée `{"espece": "meditation-efface", "jours": ["AAAA-MM-JJ", …]}` efface du coffre les méditations de ces jours, leur voix et leurs essais compris, et les retire du journal, quand Emmanuel le demande ; une entrée `{"espece": "meditation-reglages", "pause": false}` remet les méditations en route (ou les met en pause avec `true`).
- **Le saint ou la fête du jour.** La tâche du soir cherche les images par une branche `demande/…` d'espèce « images-saint » (`{"espece": "images-saint", "recherches": ["…"], "nombre": 8}`) : le robot interroge Wikimedia Commons et dépose dans `recu/images/` les images de licence libre, réduites, et leur fiche dans `recu/images.json`. Elle regarde d'abord si la notice du jour existe par une branche `demande/…` d'espèce « saint » (`{"espece": "saint", "titres": ["AAAA-MM-JJ"]}`), et envoie la notice par une branche `envoi/saint-…` d'espèce « saint », que le robot refuse si le jour a déjà la sienne (`"remplacer": true` la refait, quand Emmanuel le demande). Le détail est dans `documentation/saints.md`.
- **Envoyer des vidéos.** Même branche `envoi/…`, avec `"espece": "video"` pour chaque fichier : la page de la vidéo, qui porte son film et son lecteur, et sa voix, un MP3 du même nom (`34-le-dieu-unique.html` et `34-le-dieu-unique.mp3`), telle qu'ElevenLabs l'a rendue, jamais réencodée. La voix ne s'intègre pas dans la page : une page de près de 40 Mo laissait le lecteur figé sur 0:00 tant qu'elle n'était pas toute arrivée (une quarantaine de secondes sur un téléphone). Le robot range la voix à côté de la page, sans compression (la page, elle, est compressée), et le serveur la sert par morceaux : la lecture part aussitôt et l'on avance dans le film sans tout charger. Avant tout envoi, le robot lit la voix trame par trame et refuse le lot, en disant à quel instant, si une balise ou des octets étrangers s'y trouvent au milieu, si une trame est coupée, ou si le débit, la fréquence ou le nombre de canaux changent en cours de route (un fichier fait de morceaux collés, que les navigateurs lisent mal) ; l'en-tête Info ou Xing d'ElevenLabs, en tête, est admis. Le lecteur de la page est celui de référence (`documentation/diagrammes-videos.md`, « Le lecteur des vidéos du site »). Le catalogue à jour, que porte la branche, nomme le fichier à sa paire (`"video"`) ; le robot refuse tout le lot sinon, puis range les fichiers, compressés, dans `videos/`. Une vidéo porte souvent le même nom que le diagramme de sa paire : quand un même envoi porte les deux, chacun a son sous-dossier (`envoi/videos/…`, `envoi/diagrammes/…`). Le catalogue entre ensuite dans `main` avec le dépôt, et le bouton « Vidéo » de la paire s'allume dans Étude.
- **Envoyer un audio seul.** Même branche, même espèce « video », avec le seul MP3 de la voix : le robot le laisse entrer sans page quand le catalogue que porte la branche le nomme comme l'audio d'une vue (`"audio": { "fichier": … }`, `documentation/diagrammes-videos.md`, « L'audio d'une vue »). Il la contrôle trame par trame comme la voix d'une vidéo, la range sans compression, et refuse aussi le lot si sa durée, recomptée sur les trames, diffère de plus de 0,1 s de la `duree` du catalogue, ou si le catalogue donne une `empreinte` (les 12 premiers caractères hexadécimaux du SHA-256 du MP3, `sha256sum fichier.mp3 | cut -c1-12`) qui n'est pas celle du fichier envoyé : le message dit les deux valeurs. Une voix refaite reçoit sa nouvelle empreinte dans le même catalogue. Le catalogue entre ensuite dans `main`, et le bouton « Audio » de la paire s'allume dans Étude.
- **Les bilans de la tâche du soir.** Chaque tâche du soir laisse son bilan par une branche `envoi/…` qui porte une entrée d'espèce « bilan », sans fichier (`{"espece": "bilan", "jour": "AAAA-MM-JJ", "qui": "emmanuel" ou "relais", "meditation": "…", "saint": "…"}`), rangée dans `meditations/bilans/AAAA-MM-JJ-qui.json` ; l'API y laisse les siens (`-api-meditation`, `-api-saint`). Une branche `demande/…` d'espèce « bilan » (`{"espece": "bilan", "titres": ["AAAA-MM-JJ"]}`) les rend tous pour ce jour. Le détail est dans `documentation/tache-du-soir.md`.
- **Le robot du site.** À chaque dépôt sur `main`, `.github/workflows/site.yml` fabrique le site comme Netlify (une fabrication en défaut n'envoie rien) et range dans le coffre ce que le site y lit : le texte de chaque audio, la page des nouveautés, puis les données d'Étude, en dernier, pour qu'un audio nouveau n'y paraisse qu'avec son texte (`.github/coffre/site.py`). Les données portent l'heure du dépôt d'où elles viennent : Étude prend, de la page, de sa copie gardée sur l'appareil et du coffre, la plus récente (`pages/etude.js`, « LES DONNÉES D'ÉTUDE »). Un dépôt qui ne change que ces fichiers ne reconstruit pas le site (`fabrication/sans-reconstruire.js`). L'ordre reste celui d'avant : l'envoi au coffre des fichiers (cours, diagrammes, voix), puis le dépôt du catalogue et du sommaire, une fois le robot du coffre passé. Après le dépôt, l'IA vérifie que le robot du site a réussi (`gh run list -b main -w "Site dans le coffre"`).
- **Reprendre pour modifier.** Claude pousse une branche `demande/{nom}` qui porte `demande/demande.json`, de la forme `{"espece": "cours", "titres": ["…"]}` : un titre nomme un fichier ou un cours qu'il contient. Avec `"espece": "diagramme"`, un titre nomme un diagramme inscrit au catalogue des vues d'ensemble, pour le corriger avec son cours ; avec `"espece": "video"`, une vidéo inscrite au catalogue, pour la corriger (sa voix arrive avec elle), ou la voix d'une vue qui n'a que son audio, nommée par son fichier en `.mp3` (`48-la-passion.mp3`), pour en remplacer un passage régénéré. Le robot dépose sur la même branche, dans `recu/`, chaque fichier trouvé, décompressé, et `recu/fiches.json` (fichiers trouvés, introuvables). Claude modifie le fichier et le renvoie par une branche `envoi/…`. La branche de demande reste : une session de Claude ne peut pas supprimer de branche, et les vieilles demandes partent au ménage (ci-dessous).

### Supprimer des branches : le robot du ménage

Une session de Claude peut pousser des branches, mais pas en supprimer : le passage vers GitHub refuse la suppression (erreur 403), et il ne faut pas chercher à le contourner. Les branches de demande s'accumulent donc. Le robot `.github/workflows/menage.yml`, le même dans ce dépôt et dans relais-images, les supprime de son côté.

1. Dresser la liste : les branches, leur date (celle de leur dernier dépôt) et leur rôle. Une demande au coffre ne sert plus une fois son fichier lu ; celles des trois derniers jours restent, parce qu'une autre session peut encore s'en servir.
2. Montrer la liste et obtenir l'accord d'Emmanuel avant de lancer.
3. Pousser, depuis `main`, une branche `menage/{nom}` qui ajoute `menage/liste.txt`, une branche par ligne.

Le robot supprime chaque branche de la liste, écrit un bilan (supprimées, gardées, non supprimées) et efface sa propre branche. Il ne touche jamais à `main`, aux branches `sauvegarde/…`, `travail/…` et `notes/…`, ni à une branche protégée, même si la liste les nomme. Le bilan se lit dans l'onglet Actions du dépôt.

## Les sauvegardes

Chaque nuit, le robot de la sauvegarde (`.github/workflows/sauvegarde.yml`) garde deux choses dans le rangement `sauvegardes/` du coffre :

- **Le coffre** (`.github/coffre/sauvegarde.py`). `sauvegardes/fichiers/` porte chaque contenu une seule fois, et `sauvegardes/listes/{AAAA-MM-JJ}.json` dit quel contenu portait chaque clé ce jour-là : un fichier qui ne change pas n'occupe qu'une copie. Les trente derniers jours restent, puis le premier de chaque mois pendant un an.
- **La base de données** (`.github/coffre/base.py`). Tous les documents, dans `sauvegardes/base/{AAAA-MM-JJ}.json.gz`, pendant trente jours. La page de confidentialité le dit : un compte supprimé disparaît des sauvegardes trente jours plus tard, et une restauration ne se fait jamais que pour un compte nommé.

Le robot s'arrête sans rien effacer, et GitHub prévient par courriel, quand le coffre a perdu plus d'un cinquième de ses fichiers, quand la place approche les 10 Go gratuits, ou quand la base demanderait plus de 25 000 lectures (l'offre gratuite en donne 50 000 par jour, partagées avec les lecteurs).

**Rendre un fichier du coffre.** Une restauration change ce que voient les lecteurs : elle demande l'accord d'Emmanuel. L'IA pousse, depuis `main`, une branche `restaure/{nom}` qui porte `restaure/demande.json`, de la forme `{"jour": "AAAA-MM-JJ", "cles": ["cours/64-la-messe.html", "diagrammes/"], "faire": false}` (une clé qui finit par « / » vaut tout le rangement). Le robot garde d'abord l'état présent, puis dit ce qui changerait ; la même demande avec `"faire": true` le fait. Il n'efface rien de ce qui est apparu depuis. Un cours rendu doit rester celui que décrit `parcours/cours-sommaire.json`.

**Rendre les données d'un compte.** `python3 .github/coffre/base.py rend AAAA-MM-JJ {identifiant du compte} [bibleNotes/]`, lancé par un robot écrit pour l'occasion, avec `ESSAI=oui` d'abord, qui compte sans rien changer. Jamais sans la demande du titulaire du compte ou d'Emmanuel.

**La clé de la base.** Le robot ouvre la base avec le secret `FIREBASE_COMPTE` du dépôt. Tant qu'il manque, il ne garde que le coffre et le signale. Emmanuel le pose lui-même, une fois, sans que la clé passe par une conversation :

1. Console Firebase, projet « lumen-veritatis », roue dentée, « Paramètres du projet », onglet « Comptes de service », « Générer une nouvelle clé privée » : un fichier se télécharge.
2. GitHub, dépôt Lumen, « Settings », « Secrets and variables », « Actions », « New repository secret » : nom `FIREBASE_COMPTE`, valeur : tout le contenu du fichier.
3. Supprimer le fichier de l'ordinateur : il ouvre toute la base à qui le possède.

**Ce que ces sauvegardes ne couvrent pas.** Elles vivent dans le même compte Cloudflare que le coffre : elles protègent d'une erreur ou d'un écrasement, pas de la perte de ce compte.

## Supprimer un compte

Dans « Mon compte », sous « Déconnexion », « Supprimer mon compte » (`commun/compte.js`) efface pour de bon, après que la personne a confirmé son identité (son mot de passe, ou Google) :

- tout `users/{son identifiant}/`, collection par collection (`bibleNotes`, `categories`, `meta`, `etude_lecture`, `questions` avec `msgs` et `tranches`, `qa_pieces`, `ia_textes`, et les anciennes `art_pages`, `ressources`, `articles`, `res_code`, `art_code`, `commentaires`, `medias`) ; la base est vidée deux fois, à une seconde et demie d'écart, car une page ouverte qui écoute la base pourrait y renvoyer ce qu'elle gardait ;
- ce que l'appareil gardait pour ce compte (Étude, Bible), l'endroit où l'on s'était arrêté dans les audios d'Étude et les audios gardés pour l'écoute hors ligne ;
- le compte lui-même, chez Firebase.

Quand une nouvelle collection apparaît sous `users/{uid}/`, elle s'ajoute à la liste du fichier, et à la page de confidentialité si elle garde une donnée d'une autre sorte. Le compte d'Emmanuel ne voit pas ce lien : le serveur le reconnaît.

La page de confidentialité et des mentions légales (`racine/confidentialite.html`) dit, en langage simple, ce que le site garde et comment l'effacer ; un lien y mène sous « Créer un compte » et dans « Mon compte ».

## Les corbeilles

Mémoriser et les questions à l'IA ont chacun leur corbeille. Ce qui y tombe se remet ou se supprime pour de bon ; au bout de trente jours, cela part de soi-même, au premier passage sur la page. Une conversation à la corbeille porte la date de sa mise au rebut dans `jete`.

## Données anciennes

- `users/{uid}/articles` : les articles de l'ancien éditeur, que la page n'affiche plus ; Emmanuel les supprimera lui-même.
- `users/{uid}/meta/menage_public` : la trace du ménage fait une fois pour toutes dans les anciennes copies publiques des articles et des ressources.
