# Le saint ou la fête du jour

Sur l'accueil, sous le nom de la célébration, un bloc « Le saint du jour » (ou « La fête du jour », « Les saints du jour ») donne une courte notice, avec une image choisie sur Wikimedia Commons et créditée dessous. Le crédit s'affiche en français (« École russe · domaine public ») : l'IA qui choisit l'image écrit l'auteur en français, et le site traduit la licence, ainsi que l'auteur des notices qui n'ont pas ce crédit, d'après les formules courantes de Commons (`netlify/serveur/credits.js`). Une licence CC garde son nom officiel, et son auteur la forme donnée par Commons. Quand plusieurs saints sont fêtés, chacun a sa notice et son image, et leurs noms se touchent en tête du bloc pour passer de l'un à l'autre. La tâche programmée du soir l'écrit pour le lendemain, après la méditation et indépendamment d'elle : une méditation en pause ou arrêtée n'empêche pas la notice. Comme la méditation (`documentation/meditation.md`), elle a trois plumes, chacune seulement quand la précédente ne l'a pas fait : la tâche sur l'abonnement d'Emmanuel (vers 20 h 35), la même tâche sur le compte d'un collaborateur en relais (20 h 53), puis l'API à partir de 22 h. Emmanuel les a autorisées à envoyer la notice au coffre sans attendre son accord. Le robot du coffre refuse une seconde notice pour le même jour : la première arrivée reste.

## Quels jours ont une notice

Le calendrier du site (`contenu/liturgie/AAAA.json`) donne pour chaque jour sa célébration (`n`), son rang (`r` : S solennité, F fête, M mémoire, D dimanche, W férie) et ses autres célébrations (`x` : nom, rang, couleur, mémoire facultative).

- Un jour de rang S, F ou M a une notice pour sa célébration principale.
- Un jour qui a des célébrations dans `x` a une notice pour chacune ; quand le jour lui-même est une férie ou un dimanche, la première de `x` devient la principale.
- Un dimanche ou une férie sans rien dans `x` n'a pas de notice.

Le genre est « fete » quand la célébration principale est une fête du Seigneur, de la Vierge Marie, ou une célébration qui n'est pas celle d'une personne (Tous les Saints, la Dédicace du Latran, les fidèles défunts) ; il est « saint » sinon.

## Ce que fait la tâche

La tâche suit la consigne commune aux deux comptes, `documentation/tache-du-soir.md`, qui envoie ici pour la notice.

1. **Le jour.** La date du lendemain à La Réunion (fuseau `Indian/Reunion`), et sa célébration dans le calendrier du site. Sans notice ce jour-là, la tâche s'arrête ici. Sinon, elle regarde si la notice est déjà dans le coffre : elle pousse une branche `demande/saint-verif-AAAA-MM-JJ` qui porte `demande/demande.json`, `{"espece": "saint", "titres": ["AAAA-MM-JJ"]}`, et attend que le robot dépose `recu/fiches.json`. Si la notice y est (le fichier est dans `recu/`), une autre plume l'a déjà écrite : la tâche s'arrête.

2. **L'écriture.** Pour chaque célébration du jour, la principale en premier, une notice de cinq ou six phrases, lisible en une minute par quelqu'un qui découvre le saint ou la fête :
   - pour un saint : qui il était (époque, pays, état de vie), ce qui a marqué sa vie, sa mort s'il est martyr, pourquoi l'Église le propose en exemple, et ce qui le fait reconnaître sur les images (ses attributs) ;
   - pour une fête : l'événement célébré, ce que l'Église y croit, et d'où vient la fête.
   Le texte suit les règles d'écriture d'Emmanuel (`ia/instructions.md`) et celles du contenu du site (`CLAUDE.md`) : doctrine catholique, versets cités mot pour mot depuis la Chérubin, mot d'une langue ancienne présenté avec sa langue, sa translittération en italique et sa traduction, typographie française. Ce qui relève de la tradition se dit comme tel (« selon la tradition »), distinct de ce que l'histoire établit.

3. **La vérification.** La tâche confie les notices à un seul agent, du même modèle qu'elle, qui vérifie chaque fait (dates, lieux, personnes, ce que dit l'Écriture, ce qui est histoire et ce qui est tradition) et relève ce qui est faux ou incertain. La tâche corrige d'après ses remarques.

4. **Humaniser, en tout dernier.** La tâche relit les notices avec la skill humaniser (`ia/humaniser.md`), sans changer ce qu'elles disent.

5. **Les images.** Pour chaque notice, la tâche pousse une branche `demande/saint-AAAA-MM-JJ-N` (N, le rang de la notice) qui porte `demande/demande.json` :
   `{"espece": "images-saint", "recherches": ["…", "…"], "nombre": 8}`
   avec deux à quatre recherches pour Wikimedia Commons (le nom du saint en anglais et en latin ou en français, avec « icon », « painting » ou le nom d'un peintre connu pour l'avoir représenté ; pour une fête attachée à un lieu, l'une des recherches porte sur ce lieu). Le robot dépose sur la même branche les images candidates, réduites, dans `recu/images/`, et leur fiche dans `recu/images.json` : titre Commons, auteur, licence, description, catégories. Il ne garde que les images de licence libre. La tâche regarde chaque image et lit sa fiche, puis choisit celle qui représente bien ce saint ou cette fête, dont la fiche confirme le sujet, nette et lisible en petit. L'œuvre d'art sacré (icône, peinture, fresque, vitrail, sculpture) passe en premier. Pour une fête attachée à un lieu, une photographie de ce lieu se choisit quand aucune œuvre trouvée ne convient, ou quand elle montre nettement mieux ce que l'on célèbre. Quand aucune ne convient, la notice part sans image. Les demandes des différentes notices peuvent partir ensemble.
   Avec l'image, la tâche écrit son crédit : l'auteur de l'œuvre en français, comme il se lira sous l'image : un nom propre reste tel quel, sous sa forme française quand elle est d'usage ; une école, un atelier, une attribution ou un auteur inconnu se traduisent ; les restes techniques de la fiche se retirent.

6. **L'envoi.** La tâche écrit `envoi/AAAA-MM-JJ.json` :
   `{"date": "AAAA-MM-JJ", "genre": "saint", "notices": [{"nom": "…", "texte": "…", "image": "File:…", "credit": "…"}]}`
   (la principale en premier ; `image` et `credit` absents d'une notice sans image ; `credit`, l'auteur de l'œuvre en français, absent quand la fiche n'en donne pas ; paragraphes séparés par une ligne vide, *italique* entre astérisques), et `envoi/envoi.json` : `{"entrees": [{"fichier": "AAAA-MM-JJ.json", "espece": "saint"}]}`. Elle pousse une branche `envoi/saint-AAAA-MM-JJ`. Le robot vérifie les notices, télécharge l'image de chacune chez Commons, y joint l'auteur, la licence et la page de l'image, range le tout dans `saints/` du coffre (`AAAA-MM-JJ.json`, `AAAA-MM-JJ-1.jpg`, `-2`…), puis supprime la branche. Une notice déjà rangée pour ce jour se remplace.

7. **Le ménage.** La tâche laisse ses branches `demande/…` au robot du ménage (`documentation/donnees.md`, « Supprimer des branches ») : une session de Claude ne peut pas supprimer de branche.

## Quand la tâche ne l'a pas écrite

L'API prend le relais tout seul. Chaque heure, l'horloge des méditations (`netlify/functions/meditation-horloge.mjs`) regarde si la notice d'aujourd'hui manque, et, à partir de 22 h, celle du lendemain, alors que le jour en a une d'après le calendrier ; si oui, elle lance `netlify/functions/saint-fabrique.mjs`, qui écrit la notice par l'API Claude en suivant les mêmes étapes que la tâche : l'écriture (la même consigne), la vérification des faits par un second agent, la correction, la relecture avec humaniser (`ia/humaniser.md`), puis, pour chaque notice, la recherche de ses images sur Wikimedia Commons (licence libre, JPEG ou PNG, au moins 400 points de côté), que Claude regarde pour choisir celle qui représente bien le saint ou la fête, ou aucune. L'image choisie, avec son auteur, sa licence et sa page lus chez Commons, se range dans `saints/` comme celle du robot. Des crédits Claude épuisés ne comptent pas comme un essai ; une panne imprévue se retente trois fois par jour (`saints/essais/AAAA-MM-JJ.json`). La pause des méditations ne touche pas aux notices.

## Ce que fait le site

`netlify/edge-functions/saint.js` sert la notice et son image à l'accueil (`/api/saint/AAAA-MM-JJ`, `/api/saint/AAAA-MM-JJ-1.jpg`…), un an en arrière et sept jours en avant. L'horloge des méditations efface les notices de plus d'un an, avec leurs images.

## Les vies des saints (la page « Saints »)

La page « Saints » (`/saints.html`) donne le saint du jour et la liste des vies ; chaque vie a sa propre page (`/saints/<nom>.html`). Emmanuel la veut « simplement faite pour être lue » : un texte qui se lit de haut en bas, rangé en parties, avec un sommaire et des images, sans vidéo, sans carte, sans rubriques à ouvrir. La notice du soir, plus haut dans cette fiche, reste ce qu'elle est : un texte court, pour un jour.

**La présentation de la liste** a été choisie par Emmanuel parmi trois maquettes. Sur ordinateur, le saint du jour est à gauche, avec une grande image, et à sa droite commencent les saints d'une seule époque à la fois ; dessous, la liste prend toute la largeur, sur deux colonnes, pour ne pas laisser de vide à gauche (Emmanuel). Ils se suivent du plus ancien au plus récent, chacun avec sa qualité et le jour de sa fête, sans année devant le nom (Emmanuel : « supprime les numéros »). Le saint du jour ne bouge pas quand la souris passe sur la liste (Emmanuel a refusé qu'un nom survolé le remplace). La page n'a pas de titre à l'écran, la barre du haut disant déjà « Saints » (Emmanuel : « supprime juste « les saints » »). Sur page étroite et téléphone, le saint du jour vient d'abord, puis l'époque, que l'on change avec ‹ et ›. La page s'ouvre sur l'époque du saint fêté ce jour-là ou de la prochaine fête, et retrouve pendant la visite celle qu'on a choisie. Un saint se cherche par la loupe de la barre du haut, depuis toutes les pages (`commun/saints.js`) : Emmanuel n'a pas voulu d'une seconde recherche sur la page. La loupe lit les noms à `/saints/noms.json`, fait par la fabrication et rangé dans le coffre, si bien qu'une vie nouvelle s'y trouve aussitôt ; elle admet une lettre fautive dans un mot assez long. Seules les vies écrites paraissent : une époque encore vide n'est pas proposée, et une vie à écrire n'est pas annoncée.

**Le saint du jour**, c'est la vie du saint quand sa fête tombe ce jour-là ; sinon la notice du jour (`/api/saint/`) ; sinon la prochaine fête parmi les vies du site (`pages/saints.js`).

**Un fichier par vie**, `contenu/saints/<nom>.md` : un en-tête, puis le texte en paragraphes, *italique* entre astérisques, versets sous la forme `*« … »* **Livre c:v**`. L'en-tête porte `nom`, `aussi` (facultatif : les autres noms sous lesquels on cherche ce saint, « Thérèse de Lisieux »), `qualite`, `dates`, `fete` (MM-JJ), `periode` (la clé de l'époque où la vie se range, dans `fabrication/saints.js`), `annee` (celle de la mort, qui donne l'ordre), `resume` (une ou deux phrases pour le bloc du saint du jour et les moteurs de recherche), `legende`, `image_auteur` (« - » quand la légende nomme déjà l'auteur), `image_licence`, `image_source`. Deux images : `<nom>.jpg` (720 points de large au plus) et `<nom>-vignette.jpg` (208 × 256, cadrée sur le visage).

**Où vit chaque chose** (Emmanuel : « le contenu des saints doit être sur R2 »). Le site ne garde que deux gabarits (`gabarits/saints.html`, `gabarits/saint.html`) ; le serveur (`netlify/edge-functions/vies.js`) y pose, à chaque visite, le contenu lu dans le coffre. Ce contenu, la liste et une vie par fichier, est rangé dans `vies/` par le robot du site à chaque dépôt sur `main` : une vie nouvelle ou corrigée paraît sans que Netlify reconstruise le site. Le dépôt garde le texte d'origine (`contenu/saints/<nom>.md`), qui fait référence et porte l'historique. Les images vivent seulement dans le coffre (`vies/images/`) ; le dépôt n'en garde que l'inventaire (`contenu/saints/images.json`). Aucune page n'appelle une image d'un autre site. (Le dossier `saints/` du coffre est autre chose : la notice du jour.)

**Ajouter des images.** On les range dans `contenu/saints/images/` (dossier local, que git ignore), puis `node fabrication/images-saints.js <dossier vide>` met l'inventaire à jour et prépare l'envoi : on pousse ce dossier seul sur une branche `envoi/…`, et le robot les range dans le coffre. Elles partent avant le dépôt de la vie qui les montre.

**Essayer.** `node fabrication/build-bi.js`, puis `node fabrication/essai-saints.js`, qui assemble les pages dans `site/` comme le fait le serveur.

**La place de lecture.** Une vie se rouvre là où on l'avait quittée, d'un appareil à l'autre, et repart du début après quatorze jours, comme un cours, sans bouton « Reprendre » (Emmanuel) ; lue jusqu'au bout, elle se rouvre au début (`pages/saint-place.js`).

**La structure de la page** s'inspire des pages de Grokipedia, qu'Emmanuel a données en exemple, avec les couleurs et les polices du site. Sur ordinateur, le texte et ses images forment un bloc au milieu de la page, entre deux marges égales, le texte passant autour des images et dessous (Emmanuel : « le tout doit être centré »). Le sommaire est à gauche et suit la lecture : il ne montre que les parties (Emmanuel : « les sections sont en trop »), et la partie en cours est en crème dans un cadre gris, sans filet ni trait (Emmanuel), et sans titre au-dessus. La fiche du saint est à droite, sous son image. Les images des sections se posent au bord droit du texte, chacune avec sa légende et son crédit. Sur ordinateur, il reste à gauche même quand la fenêtre est moins large (Emmanuel : « sur pc c'est censé être comme Grokipedia »). Sur téléphone et tablette, la page n'a pas de sommaire, pas même sous le nom du saint (Emmanuel) : une ligne sous la barre du haut porte « Sommaire », puis le nom de la partie en cours, et la toucher l'ouvre ; sur téléphone, les images prennent la largeur. Dans le fichier de la vie :

- `## Titre` ouvre une partie, `### Titre` une section. À l'écran, la coupure entre deux sections se voit d'un coup d'œil (Emmanuel : « c'est juste une police plus grosse » ne suffit pas) : les titres sont centrés, sans filet (Emmanuel a choisi cette forme, « le chapitre », parmi trois maquettes). Une partie s'ouvre comme un chapitre de livre : un grand chiffre romain, que la page pose elle-même, le titre, puis ses années, écrites entre parenthèses au bout du titre et montrées sans parenthèses ; une section a son titre en italique crème. Les premiers paragraphes, avant la première partie, servent d'introduction et n'ont pas de titre. Un titre nomme ce que la section raconte, en quelques mots ; les dates d'une période se mettent entre parenthèses.
- `fiche: Libellé | valeur`, dans l'en-tête, une ligne par renseignement (naissance, mort, œuvre, canonisation, fête, ce qui le fait reconnaître sur les images…). À l'écran, l'étiquette est au-dessus de sa valeur ; la naissance et la mort passent en tête, côte à côte, quand elles sont courtes.
- `![fichier.jpg | légende | auteur | licence | page Commons]`, seul sur sa ligne, juste sous le titre de la section, pose une image (640 points de large au plus, nommée `<nom>-<sujet>.jpg` ; auteur « - » quand la légende le nomme déjà ou qu'il est inconnu).

Une vie courte peut n'avoir ni parties ni fiche : la page se compose alors sans sommaire.

La fabrication pose la typographie française, et s'arrête si un champ ou une image manque, ou si un verset n'est pas mot pour mot celui de la Chérubin.

**La méthode.** Emmanuel a refusé un premier essai, des vies de six minutes où les faits s'enchaînaient (« c'est un gros résumé »), puis validé la vie de sainte Thérèse de l'Enfant-Jésus (« c'est le bon résultat »). `contenu/saints/therese-de-l-enfant-jesus.md` est donc le modèle : on la lit en entier avant d'en écrire une autre, pour en prendre la façon de raconter, et l'on compose la nouvelle vie d'après ce que son saint a de propre.

1. **Réunir les sources.** On part des textes eux-mêmes, en entier : ce que le saint a écrit ou dicté, puis ce qu'ont rapporté ceux qui l'ont connu et ses premiers biographes. Le robot du dépôt relais-images les rapporte (son `README.md`, « adresses » : le PDF ou le texte d'une édition libre, sur n'importe quel site), et l'on y cherche les scènes, les détails et les paroles. L'espace de travail de l'IA ne joint pas ces sites lui-même.

2. **Raconter.** Une vie se lit comme un récit, du début à la fin. Le texte s'écrit d'abord d'un trait ; les titres se posent ensuite, là où le récit change de lieu, d'époque ou de sujet, et le texte se lit aussi bien sans eux.
   - Les moments qui ont compté deviennent des scènes : le lieu, les gens, ce qui se dit, ce que le saint a ressenti ou compris. Entre deux scènes, quelques phrases font avancer le temps.
   - Le saint parle avec ses propres mots, cités exactement, et le récit les amène.
   - Ce qu'il a compris de Dieu et apporté à l'Église s'explique dans le récit, à l'endroit où il le découvre, avec le temps qu'il faut pour qu'un novice le saisisse.
   - Le texte part de ce que le novice connaît et explique chaque mot de la foi, chaque usage et chaque époque au moment où ils paraissent.
   - Les faiblesses, les échecs et les épreuves y ont leur place, dits avec justesse.
   - La fin raconte ce qui a suivi la mort, puis la fête du saint et ce qui le fait reconnaître sur les images.
   - Le ton est sobre, au présent, en phrases simples. L'émotion vient des faits.

3. **Trouver la longueur.** Elle vient de ce que l'on sait. Une vie bien connue prend le temps d'être racontée : celle de sainte Thérèse se lit en vingt-cinq minutes environ. Un saint dont il reste peu de choses a une vie courte, où l'on dit franchement ce que l'on ignore.

4. **Dire d'où vient ce que l'on raconte.** Ce que l'histoire établit se raconte comme un fait ; ce qui vient de la tradition ou d'un récit tardif se présente comme tel. Les paroles d'une autre langue sont traduites pour le site depuis l'original. Une parole ou une prière qu'on attribue au saint à tort se signale.

5. **Faire relire le fond.** Un agent par vie, qui ne l'a pas écrite, reçoit les sources sur place. Il compare chaque citation mot à mot à l'original, contrôle les faits, les dates, l'ordre des événements et la doctrine, et relève ce qu'un novice comprendrait de travers. Les titres, la fiche, les images et leurs légendes se relisent avec le récit : ils doivent donc être posés avant. L'IA principale corrige ensuite elle-même, puis relit l'ensemble.

6. **Humaniser**, en tout dernier, avec la skill d'Emmanuel, ouverte et appliquée.

7. **Les images.** L'image de tête, puis d'autres au fil des sections : le saint à différents âges, les gens et les lieux du récit, les objets, les œuvres qui montrent une scène. Une vraie photographie du saint quand elle existe, l'art sacré sinon. Chaque légende dit exactement ce que l'on voit et sa date quand elle est connue ; une marge ou une légende imprimée dans l'image se rogne. Les recherches d'images se font en deux ou trois mots, en anglais ou en français : les longues ne trouvent rien.

8. **Fabriquer et déposer.** La fabrication vérifie la vie, la nouveauté s'annonce dans `racine/nouveautes.html`, et les dépôts se groupent. Une vie est un contenu : elle se dépose sans captures.

**Écrire beaucoup de vies à la suite.** Les cent dix-huit dernières ont été faites par lots de dix, plusieurs agents travaillant en même temps, chacun sur une seule tâche :
- un repérage dit où sont les textes d'origine et les images ; un robot GitHub, sur une branche temporaire de ce dépôt qui ne touche pas au site, rapporte les textes en entier (archive.org, Wikisource, Commons), et une seconde liste complète la première d'après ce qui est arrivé ;
- un agent écrit la vie, uniquement d'après les passages reçus, et tient à côté une feuille de preuves, un renvoi par paragraphe ;
- un autre agent, qui ne l'a pas écrite, la compare à ces passages, choisit les images et propose ses corrections, « avant » puis « après », que l'on applique ensuite ;
- une dernière passe répare les raccords, puis ouvre la skill humaniser.
Les images ne viennent que de Commons, avec une licence libre et des droits clairs : une œuvre récente dont l'auteur est inconnu s'écarte. Leurs crédits se nettoient de tout texte parasite (adresses, messages des photographes). Les dépôts se groupent en un seul, et les branches temporaires s'effacent ensuite (le robot du ménage).

**L'avancement.** Les vies faites sont celles du dossier `contenu/saints/`, toutes au niveau du modèle. Le plan accepté par Emmanuel, environ deux cent trente vies, est achevé (deux cent trente sont faites). Une vie de plus s'ajoute quand Emmanuel la demande.
