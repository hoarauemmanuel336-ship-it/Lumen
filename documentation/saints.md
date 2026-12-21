# Le saint ou la fête du jour

Sur l'accueil, sous le nom de la célébration, un bloc « Le saint du jour » (ou « La fête du jour », « Les saints du jour ») donne une courte notice, avec une image choisie sur Wikimedia Commons et créditée dessous. Quand plusieurs saints sont fêtés, chacun a sa notice et son image, et leurs noms se touchent en tête du bloc pour passer de l'un à l'autre. La tâche programmée du soir l'écrit pour le lendemain, après la méditation et indépendamment d'elle : une méditation en pause ou arrêtée n'empêche pas la notice. Comme la méditation (`documentation/meditation.md`), elle a trois plumes, chacune seulement quand la précédente ne l'a pas fait : la tâche sur l'abonnement d'Emmanuel (vers 20 h 35), la même tâche sur le compte d'un collaborateur en relais (20 h 53), puis l'API à partir de 22 h. Emmanuel les a autorisées à envoyer la notice au coffre sans attendre son accord. Le robot du coffre refuse une seconde notice pour le même jour : la première arrivée reste.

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

6. **L'envoi.** La tâche écrit `envoi/AAAA-MM-JJ.json` :
   `{"date": "AAAA-MM-JJ", "genre": "saint", "notices": [{"nom": "…", "texte": "…", "image": "File:…"}]}`
   (la principale en premier ; `image` absent d'une notice sans image ; paragraphes séparés par une ligne vide, *italique* entre astérisques), et `envoi/envoi.json` : `{"entrees": [{"fichier": "AAAA-MM-JJ.json", "espece": "saint"}]}`. Elle pousse une branche `envoi/saint-AAAA-MM-JJ`. Le robot vérifie les notices, télécharge l'image de chacune chez Commons, y joint l'auteur, la licence et la page de l'image, range le tout dans `saints/` du coffre (`AAAA-MM-JJ.json`, `AAAA-MM-JJ-1.jpg`, `-2`…), puis supprime la branche. Une notice déjà rangée pour ce jour se remplace.

7. **Le ménage.** La tâche laisse ses branches `demande/…` au robot du ménage (`documentation/donnees.md`, « Supprimer des branches ») : une session de Claude ne peut pas supprimer de branche.

## Quand la tâche ne l'a pas écrite

L'API prend le relais tout seul. Chaque heure, l'horloge des méditations (`netlify/functions/meditation-horloge.mjs`) regarde si la notice d'aujourd'hui manque, et, à partir de 22 h, celle du lendemain, alors que le jour en a une d'après le calendrier ; si oui, elle lance `netlify/functions/saint-fabrique.mjs`, qui écrit la notice par l'API Claude en suivant les mêmes étapes que la tâche : l'écriture (la même consigne), la vérification des faits par un second agent, la correction, la relecture avec humaniser (`ia/humaniser.md`), puis, pour chaque notice, la recherche de ses images sur Wikimedia Commons (licence libre, JPEG ou PNG, au moins 400 points de côté), que Claude regarde pour choisir celle qui représente bien le saint ou la fête, ou aucune. L'image choisie, avec son auteur, sa licence et sa page lus chez Commons, se range dans `saints/` comme celle du robot. Des crédits Claude épuisés ne comptent pas comme un essai ; une panne imprévue se retente trois fois par jour (`saints/essais/AAAA-MM-JJ.json`). La pause des méditations ne touche pas aux notices.

## Ce que fait le site

`netlify/edge-functions/saint.js` sert la notice et son image à l'accueil (`/api/saint/AAAA-MM-JJ`, `/api/saint/AAAA-MM-JJ-1.jpg`…), un an en arrière et sept jours en avant. L'horloge des méditations efface les notices de plus d'un an, avec leurs images.

## Les vies des saints (la page « Saints »)

La page « Saints » (`/saints.html`) donne le saint du jour, puis la liste des vies, avec une recherche par nom ; chaque vie a sa propre page (`/saints/<nom>.html`). Emmanuel la veut « simplement faite pour être lue » : un texte d'un seul tenant et une image, sans vidéo, sans carte, sans rubriques à ouvrir. La notice du soir, plus haut dans cette fiche, reste ce qu'elle est : un texte court, pour un jour.

**En tête de page**, la vie du saint quand sa fête tombe ce jour-là ; sinon la notice du jour (`/api/saint/`) ; sinon la prochaine fête parmi les vies du site (`pages/saints.js`).

**Un fichier par vie**, `contenu/saints/<nom>.md` : un en-tête, puis le texte en paragraphes, *italique* entre astérisques, versets sous la forme `*« … »* **Livre c:v**`. L'en-tête porte `nom`, `qualite`, `dates`, `fete` (MM-JJ), `periode` (la clé de l'époque où la vie se range, dans `fabrication/saints.js`), `annee` (celle de la mort, qui donne l'ordre), `resume` (une ou deux phrases pour la liste et les moteurs de recherche), `legende`, `image_auteur` (« - » quand la légende nomme déjà l'auteur), `image_licence`, `image_source`. Deux images dans `contenu/saints/images/` : `<nom>.jpg` (720 points de large au plus) et `<nom>-vignette.jpg` (208 × 256, cadrée sur le visage). La fabrication pose la typographie française, et s'arrête si un champ ou une image manque, ou si un verset n'est pas mot pour mot celui de la Chérubin.

**L'écriture.**
- Une vraie vie, lue en cinq à dix minutes, plus courte quand on sait peu de choses du saint, plus longue quand sa vie le demande.
- Elle part de ce que le novice connaît et explique chaque terme quand il paraît. Ce que le saint a apporté à l'Église et ses propres paroles viennent dans le récit, à leur place ; la fin dit sa fête et ce qui le fait reconnaître sur les images.
- Ses paroles viennent de ses écrits ou de témoins, prises dans la source et traduites pour le site quand elles sont dans une autre langue ; une parole ou une prière qu'on lui attribue à tort se dit comme telle.
- Ce qui vient de la tradition se distingue de ce que l'histoire établit.

**Le travail, dans l'ordre** : lire les sources, écrire, faire relire le fond par des agents qui n'ont pas écrit (trois vies par agent convient), corriger, passer par la skill humaniser en tout dernier, choisir l'image (art sacré d'abord ; une vraie photographie du saint quand elle existe), fabriquer, déposer, annoncer dans les nouveautés. Les images se demandent au robot du dépôt relais-images (son `README.md`), avec des recherches de deux ou trois mots en anglais ou en français : les recherches longues ne trouvent rien.

**L'avancement** : les vies faites sont celles du dossier. Les autres saints du calendrier du site (`contenu/liturgie/`) suivent, puis ceux qui n'y sont pas et que les lecteurs cherchent.
