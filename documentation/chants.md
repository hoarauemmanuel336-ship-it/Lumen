# La Bibliothèque des chants

Cette fiche dit ce qu’est la Bibliothèque des chants, comment se fait une page de chant, et donne la liste des chants et le cercle d’interprètes arrêtés par Emmanuel le 9 décembre 2026. Elle se lit avant de faire ou de corriger une page de chant.

## Le principe

La bibliothèque réunit les chants de l’Église : la musique sacrée au sens propre, celle que l’Église chante dans sa liturgie depuis des siècles, et les compositeurs qui l’ont prolongée jusqu’à aujourd’hui dans le même esprit. Elle fait le tour complet du répertoire, tout ce qui compte vraiment, et s’adresse autant aux débutants qu’aux connaisseurs.

Chaque chant a sa page :

- le **texte original et sa traduction française côte à côte**, ligne à ligne : une traduction fidèle et belle à lire ;
- une **courte présentation** qui fait comprendre le chant : ce qu’il est, d’où il vient, ce que dit son texte, ce que fait la musique ;
- **quelques versions** du chant, dans des fenêtres YouTube ;
- l’**étiquette « Incontournable »** pour un chant que tout catholique gagne à connaître. Sur la future page d’ensemble, on pourra n’afficher qu’eux.

Le contenu suit les règles du site (`CLAUDE.md`, « Le contenu ») : lecture catholique, versets cités mot pour mot depuis la Chérubin (`contenu/bible.json`), en italique entre guillemets, la référence en gras après, au format « Jean 19:34 » ; un mot de la langue d’origine se donne avec sa langue, en translittération et en italique, avec le mot français qui le traduit ; typographie française. Tout texte qui parle du chant (la présentation, la remarque sur le texte, la ligne sous chaque vidéo) passe toujours par la skill humaniser, en tout dernier, après la relecture et ses corrections (Emmanuel : « n’oublie pas de toujours faire passer humaniser dessus »).

## Les règles arrêtées

1. **Une page par œuvre.** Une messe, un requiem ou un cycle de motets forme une seule page avec tout son texte ; le mouvement célèbre (le Pie Jesu de Fauré, le Lacrimosa de Mozart) est mis en avant dans la présentation.
2. **Une page par mise en musique.** L’Ave verum existe en grégorien, chez Byrd et chez Mozart : chaque version a sa page, et chacune renvoie aux autres.
3. **Hors de la liste** : les œuvres protestantes sans usage dans la liturgie catholique (Passions de Bach, Messie de Haendel, Requiem allemand de Brahms) et les chants de Noël profanes. Les cantiques français anciens y entrent, en tête du bloc 4. Douce nuit reste parmi eux ; sa présentation dira qu’il vient d’Autriche.
4. **L’Orient chrétien** garde son bloc, le septième.
5. **Le rangement** : des blocs, puis des sections dans chaque bloc, dans l’ordre où l’on découvre le répertoire ; dans chaque section, les incontournables en tête.
6. **Un texte protégé** (droits d’auteur) : la page porte la présentation et les versions, sans les paroles. La fabrication refuse une fiche qui donnerait les paroles d’un chant marqué « protégé ».
7. **Les versions** se prennent dans le cercle d’interprètes ci-dessous : quand un interprète du cercle a enregistré l’œuvre, c’est sa version qu’on prend, même si une autre passe pour la référence. Hors du cercle, seulement les cas à part listés plus bas ; un nouveau cas se signale à Emmanuel.

## Où vivent les pages

- `contenu/chants.json` : le catalogue, tiré de la liste ci-dessous. Pour chaque bloc, son numéro et son titre ; pour chaque section, son titre et ses chants ; pour chaque chant, son adresse (`adresse`, qui donne `/chants/adresse.html`), son titre, son compositeur ou son origine (`auteur`), sa ligne de présentation (`ligne`), `incontournable`, `texte` (« libre » ou « protégé »), les versions retenues (`versions`) et, s’il y a lieu, l’interprète hors cercle (`horsCercle`). Quand le titre revient, l’adresse porte le compositeur (`ave-maria-schubert`) ou, au bloc 1, « gregorien » (`ave-maria-gregorien`). Un chant ajouté ou corrigé dans la liste l’est aussi dans le catalogue.
- `contenu/chants/adresse.json` : la fiche d’un chant dont la page est faite. Seuls les chants qui ont leur fiche ont une page.
- `pages/chant.html` : le modèle commun de toutes les pages. Une page fixe, sans la barre du site, comme la Liturgie des Heures.
- `fabrication/chants.js` : appelé par `fabrication/build-bi.js`, il remplit le modèle pour chaque fiche, écrit `site/chants/adresse.html` et ajoute la page au plan du site. Il fait échouer la fabrication au moindre défaut d’une fiche (chant absent du catalogue, traduction qui n’a pas autant de lignes que l’original, paroles d’un texte protégé, identifiant YouTube invalide).

La page prend dans le catalogue le titre, l’auteur, l’étiquette, le bloc et la section (le surtitre « Bibliothèque des chants · bloc · section »), et la liste « Du même répertoire » (les autres chants de sa section), où les chants dont la page est faite deviennent des liens et les autres portent « À venir ».

## La fiche d’un chant

```json
{
  "adresse": "anima-christi",
  "description": "Une phrase pour les moteurs de recherche.",
  "presentation": ["Un paragraphe.", "Un autre."],
  "langue": "Latin",
  "lang": "la",
  "source": "Texte latin : prière du XIVe siècle. Traduction : Lumen Veritatis. Vidéos : YouTube.",
  "original": ["Une ligne par ligne chantée."],
  "traduction": ["La même ligne en français."],
  "noteTexte": "Une remarque sur le texte, facultative.",
  "versions": [
    { "youtube": "Jq1KwHUd8gk", "interprete": "Coro della Diocesi di Roma, Marco Frisina", "detail": "L’enregistrement d’origine, album *Pane di vita nuova* (2000)" }
  ]
}
```

- Les textes acceptent `*italique*` et `**gras**`, rien d’autre. Un verset s’écrit `*« texte »* **Livre 1:2**`.
- `langue` nomme la colonne de l’original (« Latin », « Grec », « Slavon »…) et `lang` donne son code (`la`, `grc`, `cu`…) ; sans eux, c’est le latin.
- `original` et `traduction` ont autant de lignes, alignées une à une. Pour un texte protégé, ni l’un ni l’autre.
- Le texte est donné une fois, tel que l’Église le prie ; quand la musique répète ou reprend un refrain, `noteTexte` le dit.
- `source` est facultatif ; sans lui, le pied dit « Texte latin : texte traditionnel. Traduction : Lumen Veritatis. Vidéos : YouTube. »
- `versions` : deux à quatre vidéos, la version d’origine ou de référence en premier. Chaque vidéo se vérifie avant le dépôt dans le navigateur intégré de l’application Claude, l’espace de travail de l’IA ne joignant pas YouTube : sa page YouTube dit si elle est lisible et intégrable (`playableInEmbed`), et la vidéo se lance pour de bon dans une page de lumenveritatis.net, car YouTube refuse de jouer une vidéo intégrée hors d’un site (erreur 153). Beaucoup de pistes de disque publiées automatiquement (« Provided to YouTube ») sont introuvables à La Réunion ou interdites hors de YouTube ; une captation de liturgie ou de concert est souvent plus sûre. La vérification dit aussi que la vidéo est bien de l’interprète annoncé. Les vidéos posées côte à côte ont le coin coupé de 12 px des diagrammes, une vidéo seule sur sa ligne a des angles droits. Sur la page, une vidéo ne se charge chez YouTube que quand on la lance (`youtube-nocookie.com`) : avant, seule son image s’affiche, servie par YouTube (`i.ytimg.com`).

## Faire une page

1. Écrire la fiche dans `contenu/chants/` : la présentation, le texte et sa traduction (une traduction déjà validée par Emmanuel se reprend telle quelle), les versions.
2. **La relecture.** L’IA confie la fiche à un seul agent, qui tourne sur le même modèle qu’elle et ne modifie rien. Il lit tout ce que l’IA a écrit sur la page (la présentation, la remarque, les légendes des vidéos, la description, et la ligne du chant dans le catalogue) ; la traduction déjà validée par Emmanuel reste hors de sa relecture. Il vérifie sur le web, source à l’appui, chaque fait (dates, noms, attributions, enregistrements, citations), chaque verset mot pour mot dans la Bible du site, le texte original, la conformité à la doctrine catholique et les règles d’écriture du site. Il relève aussi les explications fausses ou imprécises, ce qui manque pour comprendre le chant, ce qui en dit plus que la découverte ne demande et ce qui reste trop vague. Il rend une liste classée du plus grave au moins grave, avec pour chaque point la correction proposée et sa source.
3. L’IA corrige elle-même la fiche d’après cette liste, en jugeant chaque point.
4. **Humaniser, en tout dernier.** Une fois la relecture faite et les corrections apportées, tout ce qui parle du chant (la présentation, la remarque sur le texte, les lignes des vidéos, la description) passe par la skill humaniser, sans exception et sans rien changer à ce qu’il dit. C’est la dernière main sur le texte : une correction faite après humaniser oblige à le repasser.
5. Fabriquer le site (`node fabrication/build-bi.js`) et vérifier que la page se fabrique sans défaut.
6. Envoyer à Emmanuel ce que la relecture a fait corriger, et attendre son « dépose-le » avant tout dépôt sur GitHub.

Les captures d’écran ne servent qu’aux changements d’apparence ou d’usage (Emmanuel : « les captures, c’est juste quand il y a un changement d’UI/UX ») : une modification du modèle `pages/chant.html`, de la fabrication des pages ou de la future page d’ensemble. Elles se prennent alors dans Playwright, sur ordinateur et sur téléphone, avant le « dépose-le ». Une nouvelle fiche ou une correction de texte, qui garde le modèle tel quel, n’en demande pas.

La page d’essai est celle de l’Anima Christi (`contenu/chants/anima-christi.json`). Elle n’est encore reliée à aucune autre page du site : la page d’ensemble de la bibliothèque, et sa place dans le site, viendront ensuite.

## Le cercle d’interprètes

Vingt-six interprètes qu’on retrouve de page en page : dix-neuf chœurs et ensembles, puis sept interprètes pour les œuvres qui demandent d’autres voix (musique médiévale, solistes, grand orchestre). Quand l’un d’eux a enregistré une œuvre, c’est sa version que prend la page. Le nom court est celui qu’emploient les tableaux.

| Nom court | Ensemble | Ce qu’il couvre |
| --- | --- | --- |
| Solesmes | Moines de l’abbaye de Solesmes | Le grégorien, la référence |
| Silos | Moines de Santo Domingo de Silos | Le grégorien, seconde voix |
| Hilliard | The Hilliard Ensemble | Moyen Âge, Josquin, Pärt |
| Tallis Scholars | The Tallis Scholars (Peter Phillips) | La Renaissance, Pärt |
| The Sixteen | The Sixteen (Harry Christophers) | De Palestrina à MacMillan |
| Sixtine | Chœur de la chapelle Sixtine | Palestrina, Allegri |
| Westminster | Chœur de la cathédrale de Westminster | Renaissance, XXe siècle |
| King’s | Chœur du King’s College de Cambridge | Toutes les époques |
| Arts Florissants | Les Arts Florissants (William Christie) | Le baroque français |
| Gardiner | Monteverdi Choir (John Eliot Gardiner) | Bach, Haydn, Mozart |
| Herreweghe | Collegium Vocale Gent (Philippe Herreweghe) | Bach, Fauré, Bruckner |
| Notre-Dame | Maîtrise Notre-Dame de Paris | Le répertoire français |
| Croix de Bois | Les Petits Chanteurs à la Croix de Bois | Les cantiques français |
| Voces8 | Voces8 | Les XXe et XXIe siècles |
| Estonie | Chœur philharmonique de chambre d’Estonie | Pärt, Rachmaninov |
| Taizé | Communauté de Taizé | Les chants de Taizé |
| Frisina | Coro della Diocesi di Roma (Marco Frisina) | Les chants de Frisina |
| Chœur byzantin | Chœur byzantin de Grèce (L. Angelopoulos) | Le chant byzantin |
| Sretenski | Chœur du monastère Sretenski de Moscou | Le chant liturgique russe |

### Pour les œuvres qui demandent d’autres voix

| Nom court | Interprète | Ce qu’il couvre |
| --- | --- | --- |
| Sequentia | Sequentia (Benjamin Bagby, Barbara Thornton) | Hildegarde de Bingen |
| Hogwood | Academy of Ancient Music (Christopher Hogwood), avec Emma Kirkby et James Bowman | Pergolesi, Vivaldi, Mozart |
| Harnoncourt | Concentus Musicus Wien et Arnold Schoenberg Chor (Nikolaus Harnoncourt) | Haydn, Schubert |
| Rattle | Simon Rattle (City of Birmingham Symphony Orchestra, Berliner Philharmoniker) | Elgar, Szymanowski, Janáček, Stravinsky |
| Prêtre | Georges Prêtre (Orchestre national de France, Chœur de Radio France) | Poulenc, Gounod |
| Pappano | Antonio Pappano (Académie Sainte-Cécile de Rome) | Rossini, Puccini |
| Alagna | Roberto Alagna (album Credo, airs sacrés, 2007) | Les Ave Maria de Schubert et de Gounod, le Panis angelicus, Minuit, chrétiens |

### Les cas à part

Seize interprètes restent hors du cercle, chacun pour une ou deux pages qu’aucun interprète du cercle n’a enregistrées ; cinq chants attendent encore une version.

| Interprète | Chants | Pourquoi |
| --- | --- | --- |
| Ensemble Organum (Marcel Pérès) | Congaudeant catholici | La référence du Codex Calixtinus |
| Jordi Savall et Hespèrion XX | Llibre Vermell de Montserrat | Des chants de pèlerins, hors du répertoire du cercle |
| Gabrieli Consort (Paul McCreesh) | O magnum mysterium de Gabrieli, Missa Salisburgensis de Biber | Les grandes œuvres à plusieurs chœurs de Venise et de Salzbourg, leur spécialité |
| Collegium 1704 (Václav Luks) | Miserere et Missa Dei Filii de Zelenka | Le spécialiste de Zelenka |
| Emma Kirkby avec London Baroque | Salve Regina de Haendel | La soprano du cercle, avec un autre ensemble |
| The King’s Consort (Robert King) | Requiem de Michael Haydn | La seule grande version |
| Colin Davis et le London Symphony Orchestra | Grande Messe des morts et Te Deum de Berlioz | Les versions de référence ; aucun interprète du cercle n’en a fait |
| Riccardo Muti | Requiem de Cherubini | Même raison |
| Dresdner Kreuzchor (Martin Flämig) | Oratorio de Noël de Saint-Saëns | Une œuvre peu enregistrée |
| Chœur de Christ Church, Oxford (Simon Preston) | Messe en ré de Dvořák | Même raison |
| Chœur de la Radio suisse (Diego Fasoli) | Via Crucis de Liszt | Même raison |
| Eugen Jochum | Te Deum de Bruckner | La version de référence |
| Antoni Wit et la Philharmonie de Varsovie | Passion selon saint Luc de Penderecki | Même raison |
| Los Angeles Master Chorale | Lux aeterna de Lauridsen | Le chœur qui l’a créée |
| Inessa Galante (album Debut, 1995) | Ave Maria dit « de Caccini » | La voix qui l’a fait connaître ; aucun album lyrique ne réunit les quatre airs |
| Les pèlerinages de Lourdes | Ave Maria de Lourdes | Le cantique s’y chante chaque soir |
| Versions à chercher | Messe royale de Du Mont, Deutsche Messe de Schubert, Trois petites liturgies de Messiaen, les deux Patarag arméniens | Pas encore de version de référence repérée |

## La liste des chants

La liste compte 336 chants, dont 53 incontournables et 13 textes protégés. Le grégorien porte la plupart des incontournables, ce qui reflète sa place dans la liturgie.

| Bloc | Chants | Incontournables |
| --- | --- | --- |
| 1 · Le chant grégorien et les hymnes latines | 106 | 38 |
| 2 · Du Moyen Âge à la Renaissance | 51 | 2 |
| 3 · Le baroque et le classicisme | 41 | 2 |
| 4 · Le XIXe siècle et les cantiques français | 53 | 10 |
| 5 · Le XXe siècle | 31 | 0 |
| 6 · Aujourd’hui | 39 | 1 |
| 7 · L’Orient chrétien | 15 | 0 |

Chaque tableau donne le titre du chant, son compositeur ou son origine, une ligne qui dit ce qu’il est, l’étiquette « incontournable », l’état du texte (libre ou protégé) et les versions retenues dans le cercle (« à vérifier » quand l’enregistrement reste à confirmer sur YouTube). La colonne « Hors cercle » n’est remplie que pour les cas à part.

### Bloc 1 · Le chant grégorien et les hymnes latines

Le chant propre de la liturgie romaine, celui à qui le concile Vatican II donne « la première place » (Sacrosanctum Concilium 116). On y entre par la messe, puis par les chants qui accompagnent l’eucharistie et la Vierge, avant de suivre l’année liturgique de l’Avent à la Toussaint, la prière des Heures et la liturgie des défunts. Une dernière section réunit des hymnes latines plus tardives, nées hors du grégorien mais chantées dans toute l’Église. Tous les textes sont libres.

#### La messe

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Messe des Anges (Messe VIII « de Angelis ») | Grégorien, XVe-XVIe siècle | L’ordinaire chanté le plus connu : Kyrie, Gloria, Sanctus, Agnus Dei | oui | libre | Solesmes, Silos (à vérifier) |
| Credo III | Grégorien, XVIIe siècle | La mélodie du Credo la plus chantée dans les paroisses | oui | libre | Solesmes, Silos (à vérifier) |
| Pater noster | Chant romain | Le Notre Père chanté de la messe | oui | libre | Solesmes, Silos |
| Messe I « Lux et origo » | Grégorien, Xe siècle | L’ordinaire du temps pascal | non | libre | Solesmes |
| Messe II « Kyrie fons bonitatis » | Grégorien | L’ordinaire des solennités | non | libre | Solesmes |
| Messe IV « Cunctipotens Genitor Deus » | Grégorien | L’ordinaire des fêtes des apôtres | non | libre | Solesmes |
| Messe IX « Cum jubilo » | Grégorien | L’ordinaire des fêtes de la Vierge | non | libre | Solesmes |
| Messe XI « Orbis factor » | Grégorien | L’ordinaire des dimanches du temps ordinaire | non | libre | Solesmes |
| Messe XVII | Grégorien | L’ordinaire des dimanches de l’Avent et du Carême | non | libre | Solesmes |
| Messe XVIII « Deus Genitor alme » | Grégorien | L’ordinaire le plus dépouillé, pour les jours de semaine de l’Avent et du Carême | non | libre | Solesmes |
| Credo I | Grégorien, XIe siècle | La plus ancienne mélodie du Credo, toute simple | non | libre | Solesmes |
| Asperges me | Grégorien | Le chant de l’aspersion d’eau bénite avant la messe du dimanche | non | libre | Solesmes, Silos |
| Vidi aquam | Grégorien | L’aspersion du temps pascal : l’eau sortie du côté droit du Temple | non | libre | Solesmes |

#### L’eucharistie

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Adoro te devote | Attribué à saint Thomas d’Aquin, XIIIe siècle | L’hymne d’adoration du Christ caché dans l’hostie | oui | libre | Solesmes, Silos |
| Tantum ergo | Saint Thomas d’Aquin, 1264 | Les deux dernières strophes du Pange lingua, chantées au salut du Saint-Sacrement | oui | libre | Solesmes, Silos |
| Pange lingua | Saint Thomas d’Aquin, 1264 | L’hymne du Jeudi saint et de la Fête-Dieu | oui | libre | Solesmes, Silos |
| O salutaris hostia | Saint Thomas d’Aquin, 1264 | Strophe d’une hymne de la Fête-Dieu, chantée à l’exposition du Saint-Sacrement | oui | libre | Solesmes, Silos |
| Ave verum corpus | Grégorien, XIVe siècle | Salut au vrai corps du Christ, né de la Vierge et immolé sur la croix | oui | libre | Solesmes, Silos |
| Lauda Sion | Saint Thomas d’Aquin, 1264 | La séquence de la Fête-Dieu, toute la doctrine de l’eucharistie en vers | non | libre | Solesmes |
| Sacris solemniis | Saint Thomas d’Aquin, 1264 | L’hymne des matines de la Fête-Dieu, dont la strophe Panis angelicus | non | libre | Solesmes |
| O sacrum convivium | Saint Thomas d’Aquin, 1264 | L’antienne de la Fête-Dieu sur le banquet sacré | non | libre | Solesmes |

#### La Vierge Marie

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Salve Regina | Grégorien, XIe siècle | L’antienne à la Vierge du temps ordinaire, qui clôt les complies | oui | libre | Solesmes, Silos |
| Ave Maria | Grégorien | La salutation de l’ange et d’Élisabeth, suivie de la prière de l’Église | oui | libre | Solesmes, Silos |
| Regina caeli | Grégorien, XIIe siècle | L’antienne à la Vierge du temps pascal | oui | libre | Solesmes, Silos |
| Alma Redemptoris Mater | Attribué à Hermann Contract, XIe siècle | L’antienne à la Vierge de l’Avent jusqu’à la Chandeleur | oui | libre | Solesmes, Silos |
| Ave Regina caelorum | Grégorien, XIIe siècle | L’antienne à la Vierge du Carême | oui | libre | Solesmes, Silos |
| Ave maris stella | Grégorien, IXe siècle | L’hymne des vêpres de la Vierge : « Salut, étoile de la mer » | oui | libre | Solesmes, Silos |
| Magnificat | Grégorien, tons psalmodiques | Le cantique de Marie (Luc 1:46-55), chanté chaque soir aux vêpres | oui | libre | Solesmes, Silos |
| Sub tuum praesidium | Grégorien, texte du IIIe siècle | La plus ancienne prière à la Vierge que l’on connaisse | oui | libre | Solesmes |
| Litanies de la Vierge (litanies de Lorette) | Sanctuaire de Lorette, approuvées en 1587 | La longue suite des titres de Marie, de « Sainte Mère de Dieu » à « Reine de la paix » | non | libre | Solesmes (à vérifier) |
| Salve sancta parens | Grégorien, texte de Sedulius (Ve siècle) | L’introït des messes de la Vierge | non | libre | Solesmes |
| Salve Mater misericordiae | Grégorien, Moyen Âge | Hymne populaire à la Mère de miséricorde | non | libre | Solesmes |
| Inviolata | Grégorien, XIe siècle | Prose à la Vierge restée intacte | non | libre | Solesmes |
| Tota pulchra es | Grégorien, IVe siècle pour le texte | L’antienne de l’Immaculée Conception | non | libre | Solesmes |

#### L’Avent

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Rorate caeli | Grégorien, texte d’Isaïe | La prose de l’Avent : « Cieux, répandez d’en haut votre rosée » | oui | libre | Solesmes, Silos |
| Les grandes antiennes « Ô » | Grégorien, VIIe-VIIIe siècle | Les sept antiennes du 17 au 23 décembre, chacune un nom du Messie | oui | libre | Solesmes |
| Ad te levavi | Grégorien | L’introït du premier dimanche de l’Avent, premier chant de l’année liturgique | non | libre | Solesmes |
| Gaudete | Grégorien | L’introït du troisième dimanche de l’Avent : « Réjouissez-vous » | non | libre | Solesmes |
| Conditor alme siderum | Grégorien, VIIe siècle | L’hymne des vêpres de l’Avent | non | libre | Solesmes |

#### Noël et l’Épiphanie

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Puer natus est | Grégorien | L’introït de la messe du jour de Noël | oui | libre | Solesmes, Silos |
| Dominus dixit ad me | Grégorien | L’introït de la messe de la nuit de Noël | non | libre | Solesmes |
| Viderunt omnes | Grégorien | Le graduel de Noël : « Toute la terre a vu le salut de notre Dieu » | non | libre | Solesmes |
| Hodie Christus natus est | Grégorien | L’antienne du Magnificat de Noël | non | libre | Solesmes |
| Christe Redemptor omnium | Grégorien, VIe siècle | L’hymne des vêpres de Noël | non | libre | Solesmes |
| A solis ortus cardine | Sedulius, Ve siècle | L’hymne de Noël qui suit la vie du Christ lettre par lettre | non | libre | Solesmes |
| O admirabile commercium | Grégorien | L’antienne du 1er janvier sur l’échange admirable entre Dieu et l’homme | non | libre | Solesmes |
| Ecce advenit | Grégorien | L’introït de l’Épiphanie : « Voici que vient le Seigneur souverain » | non | libre | Solesmes |

#### Le Carême

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Attende Domine | Liturgie mozarabe, Xe siècle | Le chant de pénitence du Carême : « Écoute, Seigneur, et prends pitié » | oui | libre | Solesmes, Silos |
| Parce Domine | Grégorien, texte du prophète Joël | « Épargne, Seigneur, épargne ton peuple » | oui | libre | Solesmes |
| Stabat Mater | Attribué à Jacopone da Todi, XIIIe siècle | La séquence de Notre-Dame des Douleurs, Marie debout au pied de la croix | oui | libre | Solesmes |
| Audi benigne Conditor | Attribué à saint Grégoire le Grand, VIe siècle | L’hymne des vêpres du Carême | non | libre | Solesmes |
| Media vita | Grégorien, XIe siècle | L’antienne du Carême : « Au milieu de la vie, nous sommes dans la mort » | non | libre | Solesmes |
| Laetare Jerusalem | Grégorien | L’introït du quatrième dimanche du Carême, dimanche de la joie | non | libre | Solesmes |

#### La Semaine sainte

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Ubi caritas | Attribué à Paulin d’Aquilée, vers 800 | Le chant du lavement des pieds le Jeudi saint : « Où sont la charité et l’amour, Dieu est là » | oui | libre | Solesmes, Silos |
| Christus factus est | Grégorien, texte de saint Paul | Le Christ obéissant jusqu’à la mort de la croix (Philippiens 2:8-9) | oui | libre | Solesmes, Silos |
| Hosanna filio David | Grégorien | L’antienne qui ouvre la procession des Rameaux | non | libre | Solesmes |
| Pueri Hebraeorum | Grégorien | Les antiennes des enfants d’Israël qui accueillent Jésus avec des rameaux | non | libre | Solesmes |
| Gloria, laus et honor | Théodulphe d’Orléans, IXe siècle | L’hymne de la procession des Rameaux | non | libre | Solesmes |
| Les Lamentations de Jérémie | Grégorien | Les lectures chantées des offices de Ténèbres | non | libre | Solesmes (à vérifier) |
| Vexilla regis | Venance Fortunat, 569 | L’hymne de la Passion : « Les étendards du Roi s’avancent » | non | libre | Solesmes |
| Ecce lignum crucis | Grégorien | Le chant qui dévoile la croix le Vendredi saint : « Voici le bois de la croix » | non | libre | Solesmes |
| Crux fidelis (Pange lingua gloriosi proelium) | Venance Fortunat, 569 | L’hymne de la vénération de la croix le Vendredi saint | non | libre | Solesmes |
| Popule meus (les Impropères) | Grégorien | Les reproches du Christ à son peuple, le Vendredi saint | non | libre | Solesmes |

#### Pâques

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Exsultet | Grégorien, VIIe siècle | L’annonce de Pâques, chantée devant le cierge pascal pendant la Vigile | oui | libre | Solesmes |
| Alléluia de la Vigile pascale | Grégorien | Le triple alléluia qui retentit à nouveau après le Carême | oui | libre | Solesmes |
| Victimae paschali laudes | Attribué à Wipo de Bourgogne, XIe siècle | La séquence de Pâques, dialogue avec Marie-Madeleine | oui | libre | Solesmes, Silos |
| Haec dies | Grégorien | Le graduel de Pâques : « Voici le jour que fit le Seigneur » | oui | libre | Solesmes, Silos |
| O filii et filiae | Jean Tisserand, XVe siècle | L’hymne populaire de l’octave de Pâques, avec ses alléluias | oui | libre | Solesmes |
| Resurrexi | Grégorien | L’introït du jour de Pâques, le Christ ressuscité qui parle à son Père | non | libre | Solesmes |
| Terra tremuit | Grégorien | L’offertoire de Pâques : « La terre trembla, puis se tut » | non | libre | Solesmes |
| Pascha nostrum | Grégorien | La communion de Pâques : « Le Christ, notre Pâque, a été immolé » | non | libre | Solesmes |
| Ad cenam Agni providi | Grégorien, VIe siècle | L’hymne des vêpres du temps pascal | non | libre | Solesmes |

#### L’Ascension et la Pentecôte

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Veni Creator Spiritus | Attribué à Raban Maur, IXe siècle | L’hymne à l’Esprit Saint, chantée aux ordinations, aux conclaves, à la Pentecôte | oui | libre | Solesmes, Silos |
| Veni Sancte Spiritus | Attribué à Étienne Langton, XIIIe siècle | La séquence de la Pentecôte, dite « séquence d’or » | oui | libre | Solesmes, Silos |
| Viri Galilaei | Grégorien | L’introït de l’Ascension : « Hommes de Galilée, pourquoi restez-vous à regarder le ciel ? » | non | libre | Solesmes |
| Spiritus Domini | Grégorien | L’introït de la Pentecôte : « L’Esprit du Seigneur remplit l’univers » | non | libre | Solesmes |

#### Les fêtes du Seigneur et des saints

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Lumen ad revelationem gentium | Grégorien | Le chant de la procession aux cierges de la Chandeleur | non | libre | Solesmes |
| Benedicta sit | Grégorien | L’introït de la Sainte Trinité | non | libre | Solesmes |
| O lux beata Trinitas | Attribué à saint Ambroise, IVe siècle | L’hymne des vêpres de la Trinité | non | libre | Solesmes |
| Cibavit eos | Grégorien | L’introït de la Fête-Dieu : « Il les a nourris de la fleur du froment » | non | libre | Solesmes |
| Ut queant laxis | Paul Diacre, VIIIe siècle | L’hymne de saint Jean-Baptiste, dont les syllabes ont donné leur nom aux notes | non | libre | Solesmes |
| Tu es Petrus | Grégorien | L’alléluia de la fête de saint Pierre et saint Paul : « Tu es Pierre » | non | libre | Solesmes |
| Signum magnum | Grégorien | L’introït de l’Assomption : « Un grand signe parut dans le ciel » | non | libre | Solesmes |
| Gaudeamus omnes | Grégorien | L’introït de la Toussaint : « Réjouissons-nous tous dans le Seigneur » | non | libre | Solesmes |
| Te Joseph celebrent | Hymne du XVIIe siècle | L’hymne de saint Joseph | non | libre | Solesmes (à vérifier) |
| Dignus est Agnus | Grégorien | L’introït du Christ Roi : « L’Agneau immolé est digne de recevoir la puissance » | non | libre | Solesmes |
| Terribilis est locus iste | Grégorien | L’introït de la dédicace d’une église : « Ce lieu est redoutable » | non | libre | Solesmes |

#### La louange, les litanies et la prière des Heures

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Te Deum | Attribué à Nicétas de Rémésiana, IVe siècle | La grande hymne d’action de grâce : « À toi Dieu, notre louange » | oui | libre | Solesmes, Silos |
| Litanies des saints | Chant romain, haut Moyen Âge | L’appel à toute l’Église du ciel, chanté à la Vigile pascale, aux baptêmes et aux ordinations | oui | libre | Solesmes, Sixtine (à vérifier) |
| Christus vincit (Laudes regiae) | Acclamations carolingiennes, VIIIe siècle | « Le Christ vainc, le Christ règne, le Christ commande » | non | libre | Solesmes |
| Benedictus | Grégorien | Le cantique de Zacharie (Luc 1:68-79), chanté chaque matin aux laudes | non | libre | Solesmes |
| Lucis Creator optime | Grégorien, VIe siècle | L’hymne des vêpres du dimanche, sur la création de la lumière | non | libre | Solesmes |
| Te lucis ante terminum | Grégorien, VIIe siècle | L’hymne des complies, la prière du soir | non | libre | Solesmes |
| Nunc dimittis | Grégorien | Le cantique de Syméon (Luc 2:29-32), chanté chaque soir aux complies | non | libre | Solesmes |
| Iesu dulcis memoria | Attribué à saint Bernard, XIIe siècle | L’hymne au doux nom de Jésus | non | libre | Solesmes |

#### Les défunts

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Requiem aeternam | Grégorien | L’introït de la messe des défunts : « Donne-leur le repos éternel » | oui | libre | Solesmes, Silos |
| Dies irae | Attribué à Thomas de Celano, XIIIe siècle | La séquence du jugement dernier | oui | libre | Solesmes |
| In paradisum | Grégorien | Le chant qui accompagne le défunt à la sortie de l’église : « Que les anges te conduisent au paradis » | oui | libre | Solesmes, Silos |
| Subvenite | Grégorien | Le répons qui accueille le défunt : « Venez à son aide, saints de Dieu » | non | libre | Solesmes |
| Lux aeterna | Grégorien | La communion de la messe des défunts : « Que la lumière éternelle les illumine » | non | libre | Solesmes |
| Libera me | Grégorien | Le répons de l’absoute, après la messe des funérailles | non | libre | Solesmes |

#### Les hymnes latines plus tardives

Des hymnes et des chants latins nés après le Moyen Âge, ou en marge du grégorien, sur des mélodies populaires, mais entrés dans le chant de toute l’Église.

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions |
| --- | --- | --- | --- | --- | --- |
| Veni, veni Emmanuel | Mélodie française du XVe siècle, texte latin du XVIIIe | L’hymne de l’Avent tirée des antiennes « Ô » | oui | libre | Solesmes (à vérifier), King’s |
| Adeste fideles | John Francis Wade, vers 1743 | L’hymne latine de Noël, « Venez, fidèles » | oui | libre | King’s, Westminster |
| In dulci jubilo | Chant médiéval allemand, XIVe siècle | Le chant de Noël mi-latin, mi-allemand, attribué au mystique Henri Suso | non | libre | King’s (à vérifier) |
| Personent hodie | Piae Cantiones, 1582 | Chant latin de Noël d’un recueil finlandais : « Que résonnent aujourd’hui les voix des enfants » | non | libre | King’s (à vérifier) |
| Gaudete | Piae Cantiones, 1582 | « Réjouissez-vous, le Christ est né de la Vierge Marie » | non | libre | King’s (à vérifier) |

### Bloc 2 · Du Moyen Âge à la Renaissance : l’âge d’or de la polyphonie

Le grégorien se met à plusieurs voix : d’abord à Notre-Dame de Paris, puis dans les Flandres, en Italie, en Espagne et en Angleterre. Les sections suivent ce chemin, et le concile de Trente en est le centre : Palestrina y montre qu’une polyphonie peut rester au service du texte.

#### Le Moyen Âge

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Congaudeant catholici | Codex Calixtinus, XIIe siècle | L’un des premiers chants à trois voix, pour les pèlerins de Compostelle | non | libre |  | Ensemble Organum (à vérifier) |
| Ave generosa | Hildegarde de Bingen, XIIe siècle | Hymne à la Vierge d’une abbesse docteur de l’Église, à une seule voix | non | libre | Sequentia |  |
| O viridissima virga | Hildegarde de Bingen, XIIe siècle | Chant à la Vierge, « rameau tout verdoyant » | non | libre | Sequentia |  |
| Columba aspexit | Hildegarde de Bingen, XIIe siècle | Séquence pour saint Maximin : la colombe qui regarde par la fenêtre | non | libre | Sequentia |  |
| Viderunt omnes | Pérotin, vers 1198 | L’organum à quatre voix de Noël, écrit pour Notre-Dame de Paris | non | libre | Hilliard |  |
| Sederunt principes | Pérotin, 1199 | L’organum à quatre voix de la Saint-Étienne | non | libre | Hilliard |  |
| Messe de Notre-Dame | Guillaume de Machaut, vers 1360 | La première messe entière écrite par un seul compositeur | non | libre | Hilliard |  |
| Llibre Vermell de Montserrat | Manuscrit de Montserrat, 1399 | Les chants des pèlerins de Notre-Dame de Montserrat, dont O Virgo splendens et Stella splendens | non | libre |  | Jordi Savall et Hespèrion XX |
| Quam pulchra es | John Dunstable, vers 1430 | Motet sur le Cantique des cantiques, à la douceur toute anglaise | non | libre | Hilliard (à vérifier) |  |

#### Dufay, Josquin et les Franco-Flamands

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Nuper rosarum flores | Guillaume Dufay, 1436 | Motet pour la consécration du dôme de Florence | non | libre | Hilliard (à vérifier) |  |
| Ave Regina caelorum | Guillaume Dufay, 1464 | L’antienne mariale où Dufay glisse une prière pour lui-même, chantée à sa mort | non | libre | Hilliard (à vérifier) |  |
| Requiem | Johannes Ockeghem, XVe siècle | Le plus ancien requiem polyphonique conservé | non | libre | Hilliard (à vérifier) |  |
| Ave Maria… virgo serena | Josquin des Prez, vers 1485 | Le motet qui fit de Josquin le maître de son temps, voix entremêlées en canon | non | libre | Tallis Scholars, Hilliard |  |
| Missa L’homme armé super voces musicales | Josquin des Prez, vers 1490 | Une messe bâtie sur la chanson de l’homme armé, qu’on chantait dans toute l’Europe | non | libre | Tallis Scholars |  |
| Miserere mei, Deus | Josquin des Prez, vers 1503 | Le psaume 50 sur un refrain obstiné, écrit pour le duc de Ferrare | non | libre | Hilliard (à vérifier) |  |
| Missa Pange lingua | Josquin des Prez, vers 1515 | Une messe entière bâtie sur la mélodie de l’hymne de saint Thomas | non | libre | Tallis Scholars |  |
| Psaumes de la pénitence | Roland de Lassus, vers 1560 | Les sept psaumes de pénitence, écrits pour le duc de Bavière | non | libre | Herreweghe (à vérifier) |  |
| Tristis est anima mea | Roland de Lassus | Répons du Jeudi saint : « Mon âme est triste à en mourir » | non | libre | The Sixteen, King’s (à vérifier) |  |
| Lagrime di San Pietro | Roland de Lassus, 1594 | Le dernier chef-d’œuvre de Lassus : les larmes de Pierre après son reniement | non | libre | Herreweghe |  |

#### L’Italie : Palestrina, Allegri, Gesualdo

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Miserere | Gregorio Allegri, vers 1638 | Le psaume 50 chanté à la Sixtine pendant la Semaine sainte, longtemps gardé secret, avec son contre-ut célèbre | oui | libre | Tallis Scholars, The Sixteen, King’s, Sixtine |  |
| Missa Papae Marcelli | Giovanni Pierluigi da Palestrina, 1567 | La messe qui passe pour avoir convaincu le concile de Trente de garder la polyphonie | oui | libre | Tallis Scholars, Westminster, Sixtine, The Sixteen |  |
| Sicut cervus | Palestrina, 1584 | « Comme le cerf soupire après les eaux vives », motet sur le psaume 41 | non | libre | Tallis Scholars, The Sixteen, King’s |  |
| Super flumina Babylonis | Palestrina, 1581 | « Au bord des fleuves de Babylone », le psaume de l’exil | non | libre | The Sixteen, King’s (à vérifier) |  |
| Exsultate Deo | Palestrina, 1584 | Motet de jubilation sur le psaume 80 | non | libre | The Sixteen, King’s (à vérifier) |  |
| Tu es Petrus | Palestrina, 1573 | « Tu es Pierre », le motet de la fête des apôtres Pierre et Paul | non | libre | Sixtine, Westminster (à vérifier) |  |
| Stabat Mater à huit voix | Palestrina, vers 1590 | La séquence de Notre-Dame des Douleurs pour deux chœurs | non | libre | King’s, Tallis Scholars |  |
| Missa Assumpta est Maria | Palestrina, fin du XVIe siècle | Messe lumineuse pour l’Assomption, sur son propre motet | non | libre | Tallis Scholars |  |
| Répons des Ténèbres | Carlo Gesualdo, 1611 | Les répons de la Semaine sainte d’un prince torturé, aux harmonies déchirées | non | libre | Hilliard |  |

#### L’Espagne et le Portugal

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| O magnum mysterium | Tomás Luis de Victoria, 1572 | Motet de Noël : le grand mystère du Seigneur couché dans une mangeoire | non | libre | Westminster, Tallis Scholars, The Sixteen |  |
| Missa O quam gloriosum | Tomás Luis de Victoria, 1583 | Messe de la Toussaint, sur son propre motet | non | libre | Westminster, Tallis Scholars (à vérifier) |  |
| Répons des Ténèbres | Tomás Luis de Victoria, 1585 | Les répons des offices de la nuit du Jeudi au Samedi saint, dont O vos omnes | non | libre | Westminster, The Sixteen (à vérifier) |  |
| Officium defunctorum (Requiem à six voix) | Tomás Luis de Victoria, 1605 | Le requiem écrit pour les funérailles de l’impératrice Marie, sommet de la Renaissance espagnole | non | libre | Tallis Scholars, Westminster, The Sixteen |  |
| Parce mihi, Domine | Cristóbal de Morales, XVIe siècle | Leçon de l’office des morts : « Épargne-moi, Seigneur » | non | libre | Hilliard |  |
| Ave virgo sanctissima | Francisco Guerrero, vers 1570 | Motet marial en canon, le plus célèbre de Guerrero | non | libre | The Sixteen, Westminster (à vérifier) |  |
| Versa est in luctum | Alonso Lobo, 1602 | Motet funèbre : « Ma harpe s’est changée en deuil » | non | libre | Tallis Scholars |  |
| Requiem | Manuel Cardoso, 1625 | Le requiem portugais à six voix, d’une gravité lumineuse | non | libre | Tallis Scholars |  |

#### L’Angleterre catholique : Tallis et Byrd

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Missa Gloria tibi Trinitas | John Taverner, vers 1520 | La grande messe festive de la Renaissance anglaise | non | libre | Tallis Scholars, The Sixteen |  |
| Media vita | John Sheppard, vers 1550 | L’antienne de Carême déployée en vingt minutes de polyphonie | non | libre | Tallis Scholars, The Sixteen |  |
| Spem in alium | Thomas Tallis, vers 1570 | Le motet à quarante voix indépendantes, édifice sonore unique | non | libre | Tallis Scholars, The Sixteen, King’s |  |
| Lamentations de Jérémie | Thomas Tallis, vers 1565 | Les lamentations sur Jérusalem en ruines, chantées pendant la Semaine sainte | non | libre | Tallis Scholars, King’s (à vérifier) |  |
| O nata lux | Thomas Tallis, 1575 | Hymne de la Transfiguration : « Ô lumière née de la lumière » | non | libre | Tallis Scholars, King’s |  |
| Miserere nostri | Thomas Tallis, 1575 | Un court canon à sept voix : « Aie pitié de nous, Seigneur » | non | libre | Tallis Scholars, The Sixteen (à vérifier) |  |
| Salvator mundi | Thomas Tallis, 1575 | « Sauveur du monde, sauve-nous », antienne de l’Exaltation de la croix | non | libre | Tallis Scholars, King’s (à vérifier) |  |
| Ave verum corpus | William Byrd, 1605 | Le motet eucharistique d’un catholique fidèle sous la persécution | non | libre | Tallis Scholars, The Sixteen, King’s, Westminster |  |
| Messe à trois voix | William Byrd, vers 1593 | La plus intime des trois messes, pour une poignée de chanteurs cachés | non | libre | Tallis Scholars, Westminster (à vérifier) |  |
| Messe à quatre voix | William Byrd, vers 1592 | Messe écrite pour être chantée en secret dans les maisons catholiques | non | libre | Tallis Scholars, Westminster, King’s |  |
| Messe à cinq voix | William Byrd, vers 1595 | La plus ample des trois messes clandestines | non | libre | Tallis Scholars, Westminster |  |
| Ne irascaris, Domine | William Byrd, 1589 | « Ne t’irrite pas, Seigneur » : la désolation de Jérusalem, image de l’Angleterre catholique | non | libre | The Sixteen, King’s (à vérifier) |  |
| Vigilate | William Byrd, 1589 | « Veillez, car vous ne savez pas quand le maître viendra » | non | libre | The Sixteen, Tallis Scholars (à vérifier) |  |
| Laudibus in sanctis | William Byrd, 1591 | Le psaume 150 en motet dansant | non | libre | The Sixteen, King’s (à vérifier) |  |
| Infelix ego | William Byrd, 1591 | La méditation de Savonarole sur le Miserere, écrite en prison | non | libre | The Sixteen (à vérifier) |  |

### Bloc 3 · Le baroque et le classicisme

Les voix s’accompagnent d’instruments, les solistes apparaissent, la prière de l’Église prend les couleurs du théâtre sans quitter ses textes. On commence par l’Italie, on passe par la France de Louis XIV, puis par Bach, Haendel et l’Europe centrale, et l’on finit avec Haydn, Mozart et Beethoven, qui écrivent pour l’autel.

#### L’Italie baroque

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| O magnum mysterium | Giovanni Gabrieli, 1587 | Le répons de Noël sous les coupoles de Saint-Marc de Venise | non | libre |  | Gabrieli Consort (Paul McCreesh, à vérifier) |
| Vespro della Beata Vergine | Claudio Monteverdi, 1610 | Les vêpres de la Vierge, où l’ancien et le nouveau style se rencontrent | non | libre | Gardiner, The Sixteen |  |
| Selva morale e spirituale | Claudio Monteverdi, 1641 | Le grand recueil sacré de sa vieillesse, dont le Beatus vir et le Gloria à sept voix | non | libre | The Sixteen, Arts Florissants |  |
| Stabat Mater à dix voix | Domenico Scarlatti, vers 1715 | La séquence de Notre-Dame des Douleurs en polyphonie ancienne | non | libre | Gardiner (à vérifier) |  |
| Gloria RV 589 | Antonio Vivaldi, vers 1715 | Le Gloria de la messe, lumineux et dansant | non | libre | King’s, Gardiner (à vérifier) |  |
| Magnificat RV 610 | Antonio Vivaldi, vers 1715 | Le cantique de Marie, ramassé et contrasté | non | libre | King’s (à vérifier) |  |
| Stabat Mater RV 621 | Antonio Vivaldi, 1712 | La séquence pour une voix d’alto, écrite pour Brescia | non | libre | Hogwood |  |
| Nisi Dominus RV 608 | Antonio Vivaldi | Le psaume 126 des vêpres pour alto, avec son Cum dederit suspendu | non | libre | Hogwood |  |
| Crucifixus à huit voix | Antonio Lotti, vers 1717 | Le « Crucifié pour nous » du Credo, dissonances qui se dénouent une à une | non | libre | King’s, Voces8 (à vérifier) |  |
| Stabat Mater | Giovanni Battista Pergolesi, 1736 | La séquence de Notre-Dame des Douleurs pour deux voix, écrite à vingt-six ans, peu avant sa mort | non | libre | Hogwood |  |

#### La France de Louis XIV

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Miserere | Jean-Baptiste Lully, 1663 | Le premier grand motet de la chapelle royale | non | libre | Arts Florissants (à vérifier) |  |
| Messe royale du premier ton | Henry Du Mont, 1669 | Le plain-chant baroque que les paroisses de France ont chanté pendant trois siècles | non | libre |  | Peu enregistrée : version à chercher |
| De profundis | Michel-Richard de Lalande, 1689 | Le psaume des morts, l’un des sommets du grand motet de Versailles | non | libre | Arts Florissants (à vérifier) |  |
| Te Deum H. 146 | Marc-Antoine Charpentier, vers 1690 | Le Te Deum dont le prélude est devenu l’indicatif de l’Eurovision | non | libre | Arts Florissants |  |
| Messe de minuit pour Noël | Marc-Antoine Charpentier, vers 1690 | Une messe tissée sur les noëls populaires français | non | libre | Arts Florissants (à vérifier) |  |
| Messe des morts | Jean Gilles, vers 1700 | Le requiem provençal joué aux funérailles de Rameau et de Louis XV | non | libre | Herreweghe (à vérifier) |  |
| Leçons de Ténèbres | François Couperin, 1714 | Les Lamentations de Jérémie pour une et deux voix, chantées pendant la Semaine sainte | non | libre | Arts Florissants (à vérifier) |  |
| Requiem | André Campra, vers 1723 | Messe des morts d’une douceur lumineuse | non | libre | Herreweghe |  |

#### Bach, Haendel et l’Europe centrale

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Missa Salisburgensis | Heinrich Ignaz Franz Biber, 1682 | Messe à cinquante-trois voix et instruments pour la cathédrale de Salzbourg | non | libre |  | Gabrieli Consort (Paul McCreesh) |
| Dixit Dominus | Georg Friedrich Haendel, 1707 | Le psaume 109 des vêpres, écrit à Rome à vingt-deux ans | non | libre | Gardiner, The Sixteen |  |
| Salve Regina HWV 241 | Georg Friedrich Haendel, 1707 | L’antienne mariale pour soprano, écrite à Rome | non | libre |  | Emma Kirkby avec London Baroque |
| Magnificat BWV 243 | Jean-Sébastien Bach, 1733 | Le cantique de Marie en douze mouvements | non | libre | Gardiner, Herreweghe |  |
| Miserere ZWV 57 | Jan Dismas Zelenka, 1738 | Le psaume 50 pour la cour catholique de Dresde | non | libre |  | Collegium 1704 (Václav Luks, à vérifier) |
| Missa Dei Filii | Jan Dismas Zelenka, vers 1740 | L’une des dernières messes de Zelenka, pour la cour de Dresde | non | libre |  | Collegium 1704 (Václav Luks) |
| Messe en si mineur | Jean-Sébastien Bach, 1749 | L’ordinaire latin de la messe, testament musical d’un luthérien | non | libre | Gardiner, Herreweghe |  |

#### Haydn, Mozart et Beethoven

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Ave verum corpus K. 618 | Wolfgang Amadeus Mozart, 1791 | Quarante-six mesures pour la Fête-Dieu, écrites six mois avant sa mort | oui | libre | King’s, Gardiner (à vérifier) |  |
| Requiem K. 626 | Wolfgang Amadeus Mozart, 1791 | La messe des défunts laissée inachevée à sa mort, avec son Lacrimosa | oui | libre | Gardiner, Herreweghe |  |
| Stabat Mater | Joseph Haydn, 1767 | La première grande œuvre sacrée de Haydn | non | libre | Harnoncourt |  |
| Requiem | Michael Haydn, 1771 | Le requiem de Salzbourg que Mozart connaissait et dont il s’est souvenu | non | libre |  | The King’s Consort (Robert King) |
| Exsultate, jubilate K. 165 | Wolfgang Amadeus Mozart, 1773 | Motet pour soprano chanté à la messe, qui s’achève sur un Alléluia virtuose | non | libre | Hogwood |  |
| Petite messe d’orgue (Missa Sancti Joannis de Deo) | Joseph Haydn, vers 1775 | Messe brève pour les Frères de la Charité, avec son Benedictus pour orgue et soprano | non | libre | King’s (à vérifier) |  |
| Messe du couronnement K. 317 | Wolfgang Amadeus Mozart, 1779 | Messe festive pour Salzbourg, avec un Agnus Dei pour soprano | non | libre | Gardiner |  |
| Vêpres solennelles d’un confesseur K. 339 | Wolfgang Amadeus Mozart, 1780 | Les vêpres de Salzbourg, dont le Laudate Dominum pour soprano et chœur | non | libre | King’s, Gardiner (à vérifier) |  |
| Grande messe en ut mineur K. 427 | Wolfgang Amadeus Mozart, 1783 | La messe inachevée écrite en action de grâce pour son mariage, avec son Et incarnatus est | non | libre | Gardiner, Herreweghe (à vérifier) |  |
| Les Sept Dernières Paroles du Christ en croix | Joseph Haydn, 1796 | Méditation sur les paroles du Christ en croix, écrite pour le Vendredi saint de Cadix | non | libre | Harnoncourt |  |
| Missa in tempore belli (Paukenmesse) | Joseph Haydn, 1796 | La « messe pour le temps de guerre », avec ses timbales dans l’Agnus Dei | non | libre | Gardiner |  |
| Messe Nelson (Missa in angustiis) | Joseph Haydn, 1798 | « Messe pour les temps d’angoisse », la plus dramatique de ses messes | non | libre | Gardiner |  |
| Schöpfungsmesse | Joseph Haydn, 1801 | La « messe de la Création », qui cite son oratorio | non | libre | Gardiner |  |
| Harmoniemesse | Joseph Haydn, 1802 | La dernière messe de Haydn, avec ses vents | non | libre | Gardiner |  |
| Messe en ut | Ludwig van Beethoven, 1807 | La première messe de Beethoven, écrite pour le prince Esterházy | non | libre | Gardiner |  |
| Missa solemnis | Ludwig van Beethoven, 1823 | « Venue du cœur, qu’elle aille au cœur » : la grande messe de Beethoven | non | libre | Gardiner, Herreweghe |  |

### Bloc 4 · Le XIXe siècle et les cantiques français

Le siècle des grandes mélodies de prière, que tout le monde a entendues à un mariage, à un enterrement ou à la messe de minuit. Le bloc s’ouvre sur les cantiques français, nés pour la plupart entre le XVIe et le XVIIIe siècle et répandus dans toutes les paroisses au XIXe ; suivent les mélodies de prière, les requiem, les messes et les grandes œuvres, puis Bruckner, qui renoue avec la polyphonie ancienne.

#### Les cantiques français

Les cantiques qu’on chante dans les paroisses depuis des générations, en français, sur des airs simples que tout le monde reprend. Ils suivent l’année : l’Avent, Noël, puis la Vierge et la vie chrétienne.

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Venez, divin Messie | Abbé Simon-Joseph Pellegrin (mort en 1745), sur un air de Noël plus ancien | Le cantique de l’Avent : l’appel au Sauveur promis | oui | libre | Croix de Bois, Notre-Dame (à vérifier) |  |
| Les anges dans nos campagnes | Noël populaire français, XVIIIe siècle | Le chant des anges aux bergers, avec son refrain « Gloria in excelsis Deo » | oui | libre | Croix de Bois, Notre-Dame (à vérifier) |  |
| Il est né, le divin Enfant | Noël populaire français | Le Noël joyeux des crèches et des messes de la Nativité | oui | libre | Croix de Bois, Notre-Dame (à vérifier) |  |
| Minuit, chrétiens | Adolphe Adam, paroles de Placide Cappeau, 1847 | Le cantique de la messe de minuit en France | oui | libre | Croix de Bois, Notre-Dame (à vérifier), Alagna |  |
| Douce nuit (Stille Nacht) | Franz Xaver Gruber, paroles de Joseph Mohr, 1818 | Le chant né dans une église d’Autriche, chanté en France sous le titre Douce nuit | oui | libre | Croix de Bois, King’s (à vérifier) |  |
| Ave Maria de Lourdes | Abbé Jean Gaignet, 1873, sur un air populaire | Le cantique des processions aux flambeaux de Lourdes, né d’un pèlerinage vendéen | oui | libre |  | Les pèlerinages de Lourdes, où il se chante chaque soir |
| Noël nouvelet | Noël populaire français, XVe siècle | « Noël nouvelet, Noël chantons ici » : la Nativité racontée sur un air ancien | non | libre | Croix de Bois (à vérifier) |  |
| Entre le bœuf et l’âne gris | Noël populaire français, XVIe siècle | La berceuse de la crèche | non | libre | Croix de Bois (à vérifier) |  |
| Çà, bergers, assemblons-nous | Noël populaire français | L’appel des bergers à aller voir l’Enfant | non | libre | Croix de Bois (à vérifier) |  |
| Dans cette étable | Paroles d’Esprit Fléchier, XVIIe siècle | La grandeur de Dieu cachée dans l’étable | non | libre | Croix de Bois (à vérifier) |  |
| D’où viens-tu, bergère ? | Noël populaire | Dialogue avec une bergère qui revient de la crèche | non | libre | Croix de Bois (à vérifier) |  |
| C’est le mois de Marie | Louis Lambillotte, publié en 1867 | Le cantique du mois de mai, consacré à la Vierge | non | libre | Croix de Bois (à vérifier) |  |
| Laudate Mariam | Cantique traditionnel | « Ô Vierge Marie, entends près de Dieu ton peuple qui prie », avec son refrain latin | non | libre | Croix de Bois (à vérifier) |  |
| Chez nous soyez Reine | Musique du chanoine P. Huet (mort en 1948), paroles du chanoine Le Guerrier | Le cantique de consécration à Marie, Reine du foyer et du pays | non | protégé (paroles du chanoine Le Guerrier, à confirmer) | Croix de Bois (à vérifier) |  |
| Je mets ma confiance | Cantique traditionnel | La prière confiante à la Vierge, pour toute la vie et pour l’heure de la mort | non | libre | Croix de Bois (à vérifier) |  |
| J’irai la voir un jour | Cantique traditionnel | L’espérance de voir Marie au ciel : « Au ciel, au ciel, au ciel » | non | libre | Croix de Bois (à vérifier) |  |
| Le ciel a visité la terre | Charles Gounod, 1870 | Le cantique d’action de grâce après la communion | non | libre | Croix de Bois, Notre-Dame (à vérifier) |  |
| Je suis chrétien | Cantique du XIXe siècle | « Je suis chrétien, voilà ma gloire » : la fierté du baptisé | non | libre | Croix de Bois (à vérifier) |  |

#### Les grandes mélodies de prière

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Ave Maria | Franz Schubert, 1825 | Un lied sur un poème de Walter Scott, devenu la prière mariale la plus chantée au monde, le plus souvent sur les paroles latines | oui | libre | Alagna |  |
| Ave Maria | Charles Gounod sur un prélude de Bach, 1859 | La salutation angélique posée sur le premier prélude du Clavier bien tempéré | oui | libre | Alagna |  |
| Panis angelicus | César Franck, 1872 | Strophe de saint Thomas d’Aquin sur le pain des anges, chantée à la communion | oui | libre | Notre-Dame, King’s (à vérifier), Alagna |  |
| Cantique de Jean Racine | Gabriel Fauré, 1865 | Une hymne latine des matines traduite par Racine, mise en musique par Fauré à dix-neuf ans | non | libre | King’s, Notre-Dame |  |

#### Les requiem

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Requiem op. 48 | Gabriel Fauré, 1887-1900 | Un requiem de paix plutôt que de terreur, avec son Pie Jesu et son In paradisum | oui | libre | Herreweghe, Gardiner, King’s |  |
| Requiem en ut mineur | Luigi Cherubini, 1816 | Le requiem écrit à la mémoire de Louis XVI, que Beethoven admirait | non | libre |  | Riccardo Muti (à vérifier) |
| Grande Messe des morts | Hector Berlioz, 1837 | Le requiem monumental, avec ses quatre fanfares du Jugement dernier | non | libre |  | Colin Davis et le London Symphony Orchestra |
| Messa da Requiem | Giuseppe Verdi, 1874 | La messe des défunts à la manière d’un opéra, avec son Dies irae fracassant | non | libre | Gardiner |  |

#### Les messes et les grandes œuvres

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Messe en sol D. 167 | Franz Schubert, 1815 | Messe de jeunesse, simple et chantante, écrite en moins d’une semaine | non | libre | King’s (à vérifier) |  |
| Deutsche Messe D. 872 | Franz Schubert, 1827 | La messe allemande, cantiques pour l’assemblée sur des textes de Johann Philipp Neumann | non | libre |  | Version à chercher |
| Messe en mi bémol D. 950 | Franz Schubert, 1828 | La dernière messe de Schubert, écrite l’année de sa mort | non | libre | Harnoncourt (à vérifier) |  |
| Stabat Mater | Gioachino Rossini, 1841 | La séquence de Notre-Dame des Douleurs par le maître de l’opéra italien | non | libre | Pappano |  |
| Te Deum | Hector Berlioz, 1849 | L’hymne d’action de grâce pour deux chœurs, chœur d’enfants et grand orgue | non | libre |  | Colin Davis (à vérifier) |
| Messe solennelle de sainte Cécile | Charles Gounod, 1855 | La messe qui fit connaître Gounod, pour la fête de la patronne des musiciens | non | libre | Prêtre |  |
| Oratorio de Noël | Camille Saint-Saëns, 1858 | Le récit de Noël sur les textes de la liturgie, écrit pour la Madeleine | non | libre |  | Dresdner Kreuzchor (Martin Flämig) |
| Petite messe solennelle | Gioachino Rossini, 1863 | La messe de sa vieillesse, pour douze chanteurs, deux pianos et harmonium | non | libre | Pappano |  |
| Stabat Mater | Antonín Dvořák, 1877 | La séquence de Notre-Dame des Douleurs, écrite dans le deuil de ses trois enfants | non | libre | Herreweghe |  |
| Messe pour deux chœurs et deux orgues | Charles-Marie Widor, 1878 | Messe écrite pour Saint-Sulpice, où dialoguent le grand orgue et l’orgue de chœur | non | libre | Westminster |  |
| Cantus Missae op. 109 | Josef Rheinberger, 1878 | Messe a cappella pour double chœur, dédiée au pape Léon XIII | non | libre | Westminster (à vérifier) |  |
| Via Crucis | Franz Liszt, 1879 | Le chemin de croix en quatorze stations, pour chœur et orgue | non | libre |  | Chœur de la Radio suisse (Diego Fasoli) |
| Messa di Gloria | Giacomo Puccini, 1880 | La messe de jeunesse de Puccini, avant ses opéras | non | libre | Pappano |  |
| Messe basse | Gabriel Fauré, 1881 | La petite messe pour voix de femmes, née d’un séjour à Villerville | non | libre | Notre-Dame, King’s (à vérifier) |  |
| Messe en ré | Antonín Dvořák, 1887 | Messe écrite pour la chapelle d’un ami architecte | non | libre |  | Chœur de Christ Church, Oxford (Simon Preston) |
| Quattro pezzi sacri | Giuseppe Verdi, 1898 | Les quatre pièces sacrées de sa vieillesse : Ave Maria, Stabat Mater, Laudi alla Vergine Maria, Te Deum | non | libre | Gardiner (à vérifier) |  |

#### Bruckner et le motet

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Abendlied | Josef Rheinberger, 1855 | « Reste avec nous, car le soir approche », la prière des disciples d’Emmaüs | non | libre | Voces8, King’s (à vérifier) |  |
| Ave Maria | Anton Bruckner, 1861 | La salutation angélique à sept voix | non | libre | Herreweghe, King’s |  |
| Messe en mi mineur | Anton Bruckner, 1866 | Messe pour chœur et vents, écrite pour la nouvelle cathédrale de Linz | non | libre | Herreweghe |  |
| Messe en fa mineur | Anton Bruckner, 1868 | La plus grande des messes de Bruckner, presque une symphonie | non | libre | Herreweghe (à vérifier) |  |
| Locus iste | Anton Bruckner, 1869 | Le graduel de la dédicace d’une église : « Ce lieu a été fait par Dieu » | non | libre | Herreweghe, The Sixteen |  |
| Tota pulchra es | Anton Bruckner, 1878 | L’antienne de l’Immaculée Conception pour ténor, chœur et orgue | non | libre | Herreweghe, King’s (à vérifier) |  |
| Os justi | Anton Bruckner, 1879 | Le graduel des saints docteurs, écrit dans les anciens modes d’Église | non | libre | Herreweghe, Voces8 |  |
| Christus factus est | Anton Bruckner, 1884 | Le graduel du Jeudi saint, d’une intensité croissante | non | libre | Herreweghe |  |
| Te Deum | Anton Bruckner, 1884 | L’hymne d’action de grâce que Bruckner voulait voir jouer à la place du finale de sa Neuvième inachevée | non | libre |  | Eugen Jochum (à vérifier) |
| Virga Jesse | Anton Bruckner, 1885 | L’alléluia marial : « La tige de Jessé a fleuri » | non | libre | Herreweghe, King’s (à vérifier) |  |
| Vexilla regis | Anton Bruckner, 1892 | L’hymne de la Passion, son dernier motet | non | libre | Herreweghe, King’s (à vérifier) |  |

### Bloc 5 · Le XXe siècle

Le siècle revient aux sources : Duruflé bâtit ses œuvres sur les mélodies grégoriennes, Poulenc retrouve la foi à Rocamadour et l’écrit en musique, Stravinsky et Janáček repensent la messe. La France ouvre le bloc, le reste de l’Europe le complète.

#### La France

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Messe solennelle op. 16 | Louis Vierne, 1900 | Messe pour chœur et deux orgues, écrite pour Saint-Sulpice par le futur organiste de Notre-Dame | non | libre | Westminster, Notre-Dame |  |
| Pie Jesu | Lili Boulanger, 1918 | La dernière œuvre de la compositrice, dictée sur son lit de mort | non | libre | Gardiner (à vérifier) |  |
| Litanies à la Vierge noire | Francis Poulenc, 1936 | Les litanies de Notre-Dame de Rocamadour, écrites au retour du pèlerinage où il retrouva la foi | non | libre | The Sixteen |  |
| Messe en sol | Francis Poulenc, 1937 | Messe a cappella dédiée à la mémoire de son père | non | libre | The Sixteen |  |
| O sacrum convivium | Olivier Messiaen, 1937 | L’antienne de saint Thomas sur l’eucharistie, en accords suspendus | non | libre | King’s, Westminster (à vérifier) |  |
| Quatre motets pour un temps de pénitence | Francis Poulenc, 1939 | Quatre répons de la Semaine sainte, dont Tenebrae factae sunt | non | libre | The Sixteen |  |
| Salve Regina | Francis Poulenc, 1941 | L’antienne mariale, simple et tendre | non | libre | The Sixteen |  |
| Trois petites liturgies de la Présence divine | Olivier Messiaen, 1944 | Chant d’amour et de louange au Christ présent, avec ondes Martenot | non | protégé (texte de Messiaen) |  | Version à chercher |
| Requiem op. 9 | Maurice Duruflé, 1947 | Un requiem tissé sur le grégorien de la messe des défunts | non | libre | Westminster, King’s, Notre-Dame |  |
| Messe solennelle | Jean Langlais, 1949 | Messe pour chœur et deux orgues, écrite par l’organiste aveugle de Sainte-Clotilde | non | libre | Notre-Dame, Westminster (à vérifier) |  |
| Stabat Mater | Francis Poulenc, 1950 | La séquence de Notre-Dame des Douleurs, écrite pour un ami disparu et confiée à Notre-Dame de Rocamadour | non | libre | Prêtre |  |
| Quatre motets pour le temps de Noël | Francis Poulenc, 1952 | O magnum mysterium, Quem vidistis pastores, Videntes stellam, Hodie Christus natus est | non | libre | The Sixteen |  |
| Hymne à la Vierge | Pierre Villette, 1954 | « Ô toute belle, Vierge Marie », l’hymne d’un élève de Duruflé, très chantée par les chœurs | non | protégé (poème de Roland Bouhéret) | Voces8, King’s (à vérifier) |  |
| Gloria | Francis Poulenc, 1959 | Le Gloria joyeux et irrévérencieux, inspiré des anges qui tirent la langue des fresques | non | libre | Prêtre |  |
| Quatre motets sur des thèmes grégoriens | Maurice Duruflé, 1960 | Ubi caritas, Tota pulchra es, Tu es Petrus, Tantum ergo : quatre chants du bloc 1, habillés pour chœur | non | libre | Westminster, King’s |  |
| Messe « Cum jubilo » | Maurice Duruflé, 1966 | Messe pour baryton et chœur d’hommes, bâtie sur la messe IX grégorienne | non | libre | Westminster (à vérifier) |  |

#### L’Europe et au-delà

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| The Dream of Gerontius | Edward Elgar, 1900 | Le voyage d’une âme après la mort, sur le poème du cardinal Newman | non | libre | Rattle |  |
| Requiem | Ildebrando Pizzetti, 1922 | Requiem a cappella, entre grégorien et lyrisme italien | non | libre | Westminster |  |
| Messe en sol mineur | Ralph Vaughan Williams, 1922 | Messe a cappella dans l’esprit de la Renaissance anglaise, adoptée dès 1923 par la cathédrale de Westminster | non | libre | Westminster, King’s (à vérifier) |  |
| Messe pour double chœur | Frank Martin, 1926 | Messe a cappella longtemps gardée dans un tiroir, que Martin tenait pour une affaire entre Dieu et lui | non | libre | Westminster |  |
| Stabat Mater | Karol Szymanowski, 1926 | La séquence de Notre-Dame des Douleurs en polonais, colorée de chant populaire | non | libre | Rattle |  |
| Messe glagolitique | Leoš Janáček, 1926 | La messe en vieux slavon, éclatante, comme chantée en plein air | non | libre | Rattle |  |
| A Hymn to the Virgin | Benjamin Britten, 1930 | Poème médiéval anglais et latin à la Vierge, écrit à seize ans | non | libre | King’s |  |
| Symphonie de psaumes | Igor Stravinsky, 1930 | Trois psaumes latins « à la gloire de Dieu », pour chœur et orchestre sans violons | non | libre | Rattle (à vérifier) |  |
| A Ceremony of Carols | Benjamin Britten, 1942 | Chants de Noël médiévaux pour voix d’enfants et harpe, écrits en mer | non | libre | Westminster, King’s (à vérifier) |  |
| Messe | Igor Stravinsky, 1948 | Messe pour chœur et vents, écrite pour la liturgie, sobre et hiératique | non | libre | Westminster (à vérifier) |  |
| Missa brevis en ré | Benjamin Britten, 1959 | Messe brève écrite pour les garçons de la cathédrale de Westminster | non | libre | Westminster |  |
| Ave Maria (Angelus Domini) | Franz Biebl, composé avant 1959, publié en 1964 | L’Angélus psalmodié, avec l’Ave Maria en refrain à plusieurs voix | non | libre | Voces8 |  |
| Passion selon saint Luc | Krzysztof Penderecki, 1966 | La Passion en latin, entre cris et chant grégorien | non | libre |  | Antoni Wit et la Philharmonie de Varsovie (à vérifier) |
| Ave Maria dit « de Caccini » | Vladimir Vavilov, vers 1970 | Un Ave Maria très chanté, longtemps attribué à tort à un compositeur du XVIIe siècle ; ses seules paroles sont les mots « Ave Maria » | non | libre |  | Inessa Galante (album Debut, 1995), qui l’a fait connaître |
| Totus tuus | Henryk Górecki, 1987 | « Tout à toi », la devise de Jean-Paul II, pour sa troisième visite en Pologne | non | protégé (texte de Maria Bogusławska) | King’s, The Sixteen, Voces8 |  |

### Bloc 6 · Aujourd’hui

Des compositeurs vivants ou récents qui écrivent sur les textes de l’Église dans le même esprit. Pärt ouvre le bloc, parce que toute la musique sacrée d’aujourd’hui se situe par rapport à lui ; suivent la nouvelle polyphonie, puis Frisina et Taizé, qu’on chante dans les paroisses et aux JMJ.

#### Arvo Pärt

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Passio | Arvo Pärt, 1982 | La Passion selon saint Jean en latin, d’une lenteur hiératique | non | libre | Hilliard |  |
| Stabat Mater | Arvo Pärt, 1985 | La séquence de Notre-Dame des Douleurs pour trois voix et trio à cordes | non | libre | Hilliard |  |
| Te Deum | Arvo Pärt, 1985 | L’hymne d’action de grâce comme une lumière immobile | non | libre | Estonie |  |
| Magnificat | Arvo Pärt, 1989 | Le cantique de Marie dans le style « tintinnabuli », épuré comme une cloche | non | libre | Estonie, Tallis Scholars, King’s |  |
| Miserere | Arvo Pärt, 1989 | Le psaume 50 traversé par le Dies irae | non | libre | Hilliard |  |
| Berliner Messe | Arvo Pärt, 1990 | Messe écrite pour le Katholikentag de Berlin | non | libre | Estonie (à vérifier) |  |
| Bogoroditse Djevo | Arvo Pärt, 1990 | Le « Réjouis-toi, Vierge Mère de Dieu » en slavon, écrit pour le chœur de King’s | non | libre | King’s, Estonie, Voces8 |  |
| Nunc dimittis | Arvo Pärt, 2001 | Le cantique de Syméon, écrit pour la cathédrale d’Édimbourg | non | libre | Tallis Scholars, Estonie |  |
| Salve Regina | Arvo Pärt, 2001 | L’antienne mariale pour chœur et orgue, écrite pour la cathédrale d’Essen | non | libre | Estonie |  |
| Da pacem Domine | Arvo Pärt, 2004 | « Donne la paix, Seigneur », écrit au lendemain des attentats de Madrid | non | libre | Estonie |  |
| The Deer’s Cry | Arvo Pärt, 2007 | La « cuirasse » de saint Patrick : « Christ avec moi, Christ devant moi » | non | libre (traduction anglaise ancienne, à vérifier) | Tallis Scholars, Estonie (à vérifier) |  |

#### La nouvelle polyphonie

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Funeral Ikos | John Tavener, 1981 | Le chant des funérailles orthodoxes en anglais, par un compositeur anglais devenu orthodoxe | non | libre (traduction ancienne, à vérifier) | King’s |  |
| Song for Athene | John Tavener, 1993 | Le chant d’adieu entendu aux funérailles de la princesse Diana, sur un texte de mère Thekla | non | protégé (texte de mère Thekla) | King’s (à vérifier) |  |
| Seven Last Words from the Cross | James MacMillan, 1993 | Les sept dernières paroles du Christ, pour chœur et cordes | non | libre | The Sixteen (à vérifier) |  |
| O magnum mysterium | Morten Lauridsen, 1994 | Le répons de Noël, une « chanson paisible de joie intérieure », devenu l’un des motets les plus chantés au monde | non | libre | Voces8, The Sixteen |  |
| Lux aeterna | Morten Lauridsen, 1997 | Un requiem lumineux en cinq parties, tout entier sur le thème de la lumière | non | libre |  | Los Angeles Master Chorale |
| Tenebrae Responsories | James MacMillan, 2006 | Les répons des offices de Ténèbres, entre cri et grégorien | non | libre | The Sixteen (à vérifier) |  |
| O radiant dawn | James MacMillan, 2007 | L’antienne « Ô Orient » de l’Avent, dans sa traduction liturgique anglaise | non | protégé (traduction liturgique récente) | The Sixteen |  |
| Northern Lights | Ola Gjeilo, 2007 | « Tu es belle, mon amie », le Cantique des cantiques sous les aurores boréales | non | libre | Voces8 |  |
| Miserere | James MacMillan, 2009 | Le psaume 50, en hommage au Miserere d’Allegri | non | libre | The Sixteen |  |
| O salutaris hostia | Ēriks Ešenvalds, 2009 | L’hymne eucharistique pour deux sopranos et chœur, très chantée dans le monde | non | libre | Voces8 (à vérifier) |  |
| Serenity (O magnum mysterium) | Ola Gjeilo | Le répons de Noël avec violoncelle | non | libre | Voces8 (à vérifier) |  |
| Ubi caritas | Ola Gjeilo | Le chant du Jeudi saint, écrit dans le souvenir de Duruflé | non | libre | Voces8 (à vérifier) |  |

#### Marco Frisina

Prêtre et maître de chapelle du Latran, Marco Frisina (né en 1954) écrit pour les grandes liturgies du pape et les JMJ. Son chœur, entré dans le cercle, en donne les versions de référence. La traduction validée de l’Anima Christi ouvre la section.

> **Anima Christi : traduction validée, à reprendre telle quelle**\
Âme du Christ, sanctifie-moi.\
Corps du Christ, sauve-moi.\
Sang du Christ, enivre-moi.\
Eau du côté du Christ, lave-moi.\
Passion du Christ, fortifie-moi.\
Ô bon Jésus, exauce-moi.\
Dans tes plaies, cache-moi.\
Ne permets pas que je sois séparé de toi.\
De l’ennemi mauvais, défends-moi.\
À l’heure de ma mort, appelle-moi,\
et ordonne-moi de venir à toi,\
pour qu’avec tes saints je te loue\
dans les siècles des siècles. Amen.

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Anima Christi | Marco Frisina, sur une prière du XIVe siècle | La prière après la communion, chère à saint Ignace, chantée bien au-delà de Rome | oui | libre (traduction validée ci-dessus) | Frisina |  |
| Jesus Christ, You Are My Life | Marco Frisina, 2000 | L’hymne des JMJ de Rome, chantée en plusieurs langues | non | protégé | Frisina |  |
| Pane di vita nuova | Marco Frisina, 2000 | Hymne eucharistique : « Pain de vie nouvelle » | non | protégé | Frisina |  |
| Nostra gloria è la croce | Marco Frisina | « Notre gloire, c’est la croix », sur la parole de saint Paul | non | protégé | Frisina |  |
| Ti seguirò | Marco Frisina | « Je te suivrai, Seigneur » : le chant de l’appel et de la réponse | non | protégé | Frisina |  |

#### Taizé

Les chants de la communauté de Taizé, la plupart écrits par Jacques Berthier (1923-1994) : de courtes phrases répétées, faites pour être priées par tous. La communauté, entrée dans le cercle, en donne les versions de référence.

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Ubi caritas | Jacques Berthier | Le chant du Jeudi saint en refrain méditatif | non | libre | Taizé |  |
| Laudate omnes gentes | Jacques Berthier | « Louez le Seigneur, tous les peuples », le plus court des psaumes | non | libre | Taizé |  |
| Laudate Dominum | Jacques Berthier | Le même psaume en jubilation, avec ses alléluias | non | libre | Taizé |  |
| Nada te turbe | Jacques Berthier, paroles de sainte Thérèse d’Avila | « Que rien ne te trouble : Dieu seul suffit » | non | libre | Taizé |  |
| Veni Sancte Spiritus | Jacques Berthier | L’appel à l’Esprit Saint, en ostinato sous des versets chantés | non | libre | Taizé |  |
| Adoramus te, Domine | Jacques Berthier | « Nous t’adorons, Seigneur », chant d’adoration | non | libre | Taizé |  |
| Confitemini Domino | Jacques Berthier | « Rendez grâce au Seigneur, car il est bon » | non | libre | Taizé |  |
| Magnificat | Jacques Berthier | Le cantique de Marie en canon | non | libre | Taizé |  |
| Bless the Lord, my soul | Communauté de Taizé | « Bénis le Seigneur, ô mon âme », adaptation anglaise d’un psaume | non | protégé (adaptation de la communauté) | Taizé |  |
| Dans nos obscurités | Communauté de Taizé | « Dans nos obscurités, allume le feu qui ne s’éteint jamais » | non | protégé | Taizé |  |
| Mon âme se repose | Communauté de Taizé | « Mon âme se repose en paix sur Dieu seul » | non | protégé | Taizé |  |

### Bloc 7 · L’Orient chrétien

L’Église respire « avec ses deux poumons », disait Jean-Paul II. Ce bloc ouvre une fenêtre sur les liturgies d’Orient, que les Églises orientales catholiques chantent aussi : le chant byzantin grec, d’où tout part, puis son épanouissement slave et russe, et enfin la liturgie arménienne.

#### Le chant byzantin

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Phos hilaron | Hymne grecque, IIIe siècle | « Lumière joyeuse », la plus ancienne hymne chrétienne encore chantée, à l’allumage des lampes des vêpres | non | libre | Chœur byzantin (à vérifier) |  |
| Trisagion (Agios o Theos) | Liturgie byzantine, Ve siècle | « Dieu saint, Dieu fort, Dieu immortel, aie pitié de nous » | non | libre | Chœur byzantin |  |
| Hymne acathiste | Liturgie byzantine, VIe siècle | La grande hymne à la Mère de Dieu, chantée debout, dont le kontakion Ti Ypermacho | non | libre | Chœur byzantin (à vérifier) |  |
| Ho monogenes Huios | Attribuée à l’empereur Justinien, VIe siècle | L’hymne au Fils unique, chantée à chaque divine liturgie | non | libre | Chœur byzantin (à vérifier) |  |
| Hymne des Chérubins (Cheroubikon) | Liturgie byzantine, 574 | « Nous qui représentons mystiquement les chérubins » : le chant de l’entrée des dons | non | libre | Chœur byzantin |  |
| Axion estin | Liturgie byzantine, Xe siècle | « Il est digne en vérité de te dire bienheureuse », l’hymne à la Mère de Dieu du mont Athos | non | libre | Chœur byzantin (à vérifier) |  |
| Christos anesti | Tropaire byzantin | Le chant de Pâques de l’Orient : « Le Christ est ressuscité des morts, par sa mort il a vaincu la mort » | non | libre | Chœur byzantin |  |

#### La Russie et le monde slave

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Hymne des Chérubins n° 7 | Dmytro Bortnianski, fin du XVIIIe siècle | Le chant de l’entrée des dons par le compositeur ukrainien formé à Venise | non | libre | Sretenski (à vérifier) |  |
| Liturgie de saint Jean Chrysostome op. 41 | Piotr Ilitch Tchaïkovski, 1878 | La divine liturgie mise en musique, dont l’Hymne des Chérubins | non | libre | Sretenski (à vérifier) |  |
| Liturgie de saint Jean Chrysostome op. 31 | Sergueï Rachmaninov, 1910 | La première grande œuvre liturgique de Rachmaninov | non | libre | Estonie (à vérifier) |  |
| Spaseniye sodelal | Pavel Tchesnokov, 1912 | « Tu as opéré le salut au milieu de la terre », verset de communion tiré du psaume 73 | non | libre | Sretenski (à vérifier) |  |
| Vigile nocturne op. 37 (Vêpres) | Sergueï Rachmaninov, 1915 | La vigile de toute la nuit, dont le Bogoroditse Devo et le Nyne otpushchayeshi que Rachmaninov voulait à ses funérailles | non | libre | Estonie, Voces8, King’s (à vérifier) |  |
| Otche nash | Nikolaï Kedrov, début du XXe siècle | Le Notre Père en slavon, l’un des plus chantés de l’Église russe | non | libre | Sretenski (à vérifier) |  |

#### L’Église arménienne

| Chant | Compositeur ou origine | Ce que c’est | Incontournable | Texte | Versions | Hors cercle |
| --- | --- | --- | --- | --- | --- | --- |
| Patarag (Divine Liturgie) | Makar Yekmalian, 1892 | La liturgie arménienne harmonisée, chantée aujourd’hui dans les églises arméniennes du monde entier | non | libre |  | Version à chercher (chœur arménien) |
| Patarag (Divine Liturgie) | Komitas, 1915 | La liturgie arménienne par le prêtre-musicien qui a recueilli le chant de son peuple | non | libre |  | Version à chercher (chœur arménien) |
