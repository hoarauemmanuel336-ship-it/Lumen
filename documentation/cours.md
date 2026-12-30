# Écrire les cours du parcours

Cette fiche réunit ce qu'une IA doit savoir pour écrire, pour le site, les cours du parcours « La foi catholique ». Elle vient s'ajouter à la skill cours-html d'Emmanuel, qui dit comment un cours se compose, et aux règles de contenu du guide (`CLAUDE.md`, « Le contenu ») : doctrine catholique, versets de la Chérubin, mots de la langue d'origine, typographie française.

Pour reprendre un cours déjà écrit (relecture d'un thème, ou accord après une modification des Bibles), la fiche `etude-accord-bibles.md` dit les erreurs à chercher.

## La commande

- Le parcours compte dix-huit blocs, cent six thèmes et neuf cent cinquante-deux sujets. **Un fichier de cours par thème**, qui réunit **un cours par sujet**, dans l'ordre du parcours.
- Un thème aux cours nombreux peut les ranger en sections : chaque sujet porte alors, dans le parcours, `section="…"`, et la page du choix des cours montre ces sections repliées, chacune avec son nom et le nombre de ses cours (c'est le cas de « La controverse », rangée par interlocuteur, et des thèmes les plus longs : les prophètes, les livres historiques, le ministère public, les Actes et saint Paul, les premiers témoins, les philosophes, les maîtres spirituels, les vertus). Un cours qui présente tout le thème, en tête, ou qui en fait la synthèse, à la fin, reste sans section : il s'affiche comme une simple carte, toujours visible, entre les sections. Les sections ne changent ni l'ordre ni le numéro des cours, et une section ne réunit que des cours qui se suivent.
- C'est Emmanuel qui choisit le bloc suivant ; les blocs s'écrivent donc dans le désordre.
- Pour chaque sujet, la liste « ce que tu y apprends » du parcours est la commande : elle est définitive et complète, et le cours la traite tout entière.
- Les cours vouvoient le lecteur, du début à la fin (consignes, exercices, autoévaluation, bilan compris). Les versets cités gardent le texte de la Bible tel qu'il est. Les paroles que le lecteur ou un corrigé adresse à un ami ou à un proche (ami, parent, enfant) se disent au « tu » : entre proches, on se tutoie. La réplique qu'on prête à un ami ou à un proche qui parle au lecteur est au « tu » elle aussi. Restent au « vous » un interlocuteur qui n'est pas un proche et les vrais pluriels (« votre Église » au sens de l'Église des catholiques).
- Le texte de chaque cours passe par la skill humaniser en tout dernier, après la relecture de fond et ses corrections.
- Les cours ne parlent ni de copier ni d'enregistrer (le site n'a pas ces boutons), et leurs introductions ne disent pas qu'ils sont faits « pour les débutants et les avancés ».

## Les sujets du parcours : la règle du parcours complet

Quand un sujet entre dans le parcours ou change, sa liste « ce que vous y apprendrez » suit la règle du parcours complet, celle de la skill parcours-etude (Emmanuel : « garde bien sur github cette règle du parcours complet ») :

- **Une matière par point.** Chaque point nomme une seule matière : une notion, une distinction, un texte, une œuvre ou une figure, qui forme à elle seule une partie du cours.
- **Les séries se déploient.** Une matière qui rassemble une série d'éléments se déploie en ses éléments, chacun avec son point ; une série étendue reçoit son propre sujet, ou son propre thème.
- **Une liste complète.** La liste porte tout ce que la maîtrise du sujet demande, du premier mot à définir jusqu'à la dernière notion, dans l'ordre où le cours le traitera : les notions et leurs termes exacts, le sens des mots d'origine quand il éclaire la notion, les distinctions, les textes et les auteurs qui font référence, les erreurs que la notion écarte, et la raison d'être de chacune. Un lecteur qui a étudié tous les points d'un sujet le connaît en entier.
- **Une profondeur égale.** Chaque sujet garde la profondeur qu'il aurait dans un parcours qui lui serait consacré.

L'IA montre la liste à Emmanuel, pour qu'il en ait un aperçu, puis écrit le cours.

## Les renvois et les liens

Chaque passage d'un cours se lit par lui-même : une notion qu'il emploie s'y définit en une phrase, une démonstration sur laquelle il s'appuie s'y rappelle en ses propres termes (Emmanuel : retirer « tout les liens/renvoie à d'autres cours/leçon (sauf pour les pré requis) »). Les liens vers une autre leçon ou un autre cours se tiennent dans les `<prerequis>`, qui nomment les leçons et les cours sur lesquels la leçon s'appuie :

- vers un endroit du même fichier : `#ancre` ;
- vers un autre fichier de cours déjà écrit : `fichier.html#ancre` (l'ancre `ouverture-{lettre}` ouvre un cours à son début) ;
- vers un sujet dont le cours n'est pas encore écrit : `#sujet:{clé du sujet}`, la clé étant celle du parcours (par exemple `revelation.dei-verbum`). Le site ouvre le cours dès qu'il existe et, en attendant, dit qu'il n'est pas encore écrit.

Le texte des leçons, les introductions, les tableaux et les cartes ne portent ni lien ni renvoi vers un autre cours ou une autre leçon, et l'introduction d'un cours le présente par lui-même, sans le situer parmi les autres. Les exercices et leurs corrigés restent tels qu'ils ont été écrits. Quand un nouveau cours s'écrit, seuls ses propres prérequis pointent vers les cours déjà faits : les cours existants ne sont pas rouverts pour y poser des liens.

## Les mots écrits comme dans la Chérubin

Les cours, les diagrammes, le parcours, les notes de la Bible, les vies des saints, les introductions et les notes de Mémoriser écrivent ces mots comme la Chérubin (Emmanuel, le 26 décembre) :

- « l’Alliance » pour celle que Dieu conclut, « la nouvelle Alliance », « l’ancienne Alliance », « l’arche de l’Alliance » ; « alliance » entre des hommes, pour le mariage, l’anneau et la politique, dans « faire alliance » et « d’alliance », et quand on définit le mot.
- « la Loi » pour celle de Moïse, « la Loi ancienne », « la Loi nouvelle » ; « loi » pour une règle particulière, la loi naturelle ou la loi civile.
- « les Apôtres » pour les Douze ; « apôtres » avec un nom qui suit (« les apôtres Pierre et Paul »), au sens large, et dans « les apôtres et les prophètes ».
- « Antiochus », « Séleucus », « Cadès » (« Qadesh » pour la ville de la bataille de Ramsès II).

Une citation entre guillemets (Bible, Catéchisme, concile, Père) garde l’écriture de sa source.

## Les versets de base de Mémoriser

Chaque bloc écrit reçoit sa section dans `contenu/memoriser.json` : une catégorie par thème, avec seulement les versets qui valent d'être sus par cœur, chacun avec sa note « pourquoi l'apprendre », passée par la skill humaniser. Pas de nombre fixe par thème ; ce qui sert surtout à comprendre reste dans les cours. Un même verset peut revenir dans plusieurs blocs.

Les versets viennent des cours et des essais (`contenu/essais/`), rangés ensemble, sans distinction : le même choix, la même coupe, les mêmes notes. Un verset cité par un essai va dans le thème du bloc dont il éclaire le mieux le sujet ; le nombre d'essais qui le citent n'est qu'un indice, et la plupart restent dans l'essai. Les noms de livres se comparent avec soin : Mémoriser écrit « Actes », les essais « Actes des Apôtres » et « Psaume ».

### Où commence et où finit un verset à apprendre

Un verset de Mémoriser se dit à voix haute, seul, sans ce qui l'entoure dans la Bible. Il commence et finit donc là où la parole tient debout à l'oreille, ce qui ne coïncide pas toujours avec les numéros de la Bible (Emmanuel : « ils sont faits pour être dits à voix haute »). Le verset entier est le point de départ ; il se recoupe quand l'écoute le demande.

- **La phrase se comprend seule.** Quand son début, son sujet ou sa fin est dans le verset voisin, on l'étend jusqu'à lui, en entier ou en partie. Quand elle s'ouvre sur un mot qui répond à un verset absent, elle commence après ce mot, sauf si ce mot porte la force du verset.
- **L'extrait reste facile à dire d'un trait.** Avant d'étendre un verset, on dit la version longue à voix haute et on la compare à la courte. Quand l'ajout l'alourdit (un dialogue à plusieurs répliques, une incise sur la situation de l'auteur) sans être nécessaire pour comprendre, le verset garde sa version courte et la note explique ce qui manque : qui parle, à qui, ce que dit le verset voisin.
- **Une parole à retenir.** Quand un verset réunit plusieurs paroles, ou une parole et un morceau de récit, on garde celle qui vaut d'être sue. La note « pourquoi l'apprendre » aide à la reconnaître : ce qu'elle explique reste dans le verset. Celui qui parle reste nommé quand son nom sert à la compréhension.
- **Les mots sont ceux de la Chérubin**, d'un seul tenant. Le sens, doctrine comprise, demeure celui du passage entier. L'extrait reçoit une majuscule au début, un point quand la phrase s'arrêtait sur une ponctuation d'attente, et des guillemets ouverts et refermés.
- **La référence dit les versets d'où viennent les mots** (« Matthieu 10:9-10 »), avec un seul nom par livre, celui qu'emploie déjà le fichier : deux versets de même référence et de même texte partagent leur couleur. Le même verset se coupe de la même façon dans tous ses thèmes, sauf quand leurs notes en expliquent des parties différentes.
- **L'identifiant du verset ne change jamais**, même quand sa référence change : la couleur et les coches des lecteurs y sont attachées.
- **La note suit la coupe.** Si elle cite un mot qui n'est plus dans l'extrait, elle dit où il se trouve ; si l'extrait s'est étendu, elle éclaire ce qui s'est ajouté.
- **`"libre": true`** sur un verset dit que son texte s'écarte à dessein de la lettre de la Bible (une élision défaite au début de l'extrait, par exemple) ; le signe ≠ reste alors éteint.

La coupe se juge en lisant chaque verset à voix haute avec sa note, puis se fait relire par un agent qui ne l'a pas décidée. Emmanuel reçoit un avant et un après en texte entier. Quand tous les versets se revoient, la lecture se partage entre plusieurs agents, un même verset reçoit la même coupe dans tous ses thèmes, et chaque extrait se compare mot à mot à la Chérubin avant le dépôt. Quand la Chérubin change, l'extrait reprend le nouveau texte en gardant sa coupe.

### La note « pourquoi l'apprendre »

La note dit ce que le verset apporte une fois su par cœur. Elle l'explique aussi, mais l'explication seule ne suffit pas (Emmanuel, devant une note qui ne donnait que le sens : « est-ce que ça dit vraiment pourquoi apprendre ? »).

- **Le ton du site, sobre et factuel.** La note s'ouvre sur un fait : qui parle, à qui, ce que le verset affirme, ce que l'Église en tire. Elle ne s'ouvre jamais sur une scène de la vie du lecteur ou une généralité. Emmanuel a refusé « Il arrive qu'on… », « Quand une faute pèse, ce verset dit vers qui se tourner », « En lisant l'Exode, on juge vite ce peuple… » : « on comprend mieux pourquoi apprendre mais c'est trop vulgarisé », « c'est moins pro ».
- **La raison d'apprendre, en une phrase ou une proposition**, le plus souvent à la fin. Elle est propre à ce verset et ne pourrait pas se coller sur un autre. Selon le verset, il sert à expliquer un point de foi, à répondre à une objection précise, à montrer d'où vient un dogme, une fête ou une pratique, à suivre la messe ou un office, à prier, à tenir dans l'épreuve, à reconnaître une image de l'Ancien Testament dans le Nouveau.
- **La raison est vraie.** Elle découle du verset lu dans son passage et de ce que l'Église en dit. Un verset n'est pas dit « prouver » ce qu'il suggère seulement, et la note n'ajoute ni référence ni fait qui n'ait été vérifié.
- **Les sources s'ouvrent en français.** Un numéro du Catéchisme, un concile, un Père de l'Église ou une encyclique se vérifie dans son texte français publié (vatican.va le plus souvent), et une phrase entre guillemets en reprend les mots exacts. Quand le français reste introuvable, la note dit l'idée sans guillemets (Emmanuel, à propos de textes contrôlés en anglais ou en italien : « il faudra corriger leur travail »).
- **La note parle du verset, jamais au lecteur** : ni « vous » ni « tu », ni conseil spirituel. L'usage du verset se dit à la troisième personne (« cette prière convient avant une décision »).
- **Les titres d'œuvres et de documents sont en italique**, entre astérisques (`*Dei Verbum*`, `*Confessions*`).
- **Une note qui dit déjà pourquoi reste comme elle est** (Actes 8:30-31 : « La réponse sert à qui demande pourquoi la Bible seule ne suffit pas »). Les autres gardent l'essentiel de leur texte : on y ajoute la raison, et l'on retire ce qui répète le verset.
- **Un verset présent dans plusieurs thèmes a dans chacun une raison propre au thème.**
- **Deux à quatre phrases**, entre 35 et 80 mots environ.
- **Les tournures varient.** « Le verset sert à », « permet de », « répond à qui » lassent dès qu'elles reviennent d'une note à l'autre : les notes d'un thème se relisent à la suite, et la raison s'y dit chaque fois autrement.
- **Humaniser passe en dernier**, sur le texte définitif.

Trois exemples validés par Emmanuel :

> **Jean 10:17-18.** Judas a livré Jésus, Pilate l’a condamné, des soldats l’ont cloué, et leur faute est réelle. Jésus fait pourtant de cette mort un don, avec une souveraine liberté, par amour pour son Père et pour les hommes (Catéchisme 609). Le verset écarte ainsi l’idée qu’il l’aurait seulement subie, et il annonce déjà la Résurrection.

> **Matthieu 26:39.** Maxime le Confesseur consacre un opuscule entier à cette prière de Gethsémani. Il y montre deux volontés dans le Christ, la divine et l’humaine, et la volonté humaine qui s’accorde librement à celle du Père ; le concile de Constantinople III l’a défini en 681. Connaître le verset permet d’expliquer ce dogme avec les mots mêmes de Jésus.

> **Psaumes 70:2.** Jean Cassien recommande ce cri du psaume comme prière de toute heure, et la Liturgie des Heures ouvre encore la plupart de ses offices par lui. Il s’apprend d’abord pour être prié : il est assez bref pour se redire au travail, dans la fatigue ou dans la tentation.

Quand beaucoup de notes se revoient, plusieurs agents se les partagent par thèmes entiers, avec cette règle et ces exemples ; d'autres, qui n'ont pas écrit, relisent le fond, puis contrôlent chaque citation dans son texte français ; l'IA principale relit ensuite toutes les notes à la suite pour que l'ensemble garde une seule voix.

## Mettre un cours en ligne

Avant la mise en ligne, le cours est relu sur le fond. La relecture de fond se confie à des agents qui n'ont pas écrit le texte, découpée selon l'ampleur du travail : un agent par cours, par groupe de cours, par thème ou pour l'ensemble, selon ce qui est le plus juste ; l'IA principale corrige ensuite elle-même d'après leurs rapports (voir CLAUDE.md, « Façon de travailler avec Emmanuel »).

1. Inscrire chaque sujet traité dans `parcours/cours.json` (clé du sujet → `fichier.html#ouverture-{lettre}`).
2. Refaire le sommaire avec `node fabrication/cours-sommaire.js` suivi des fichiers.
3. Envoyer les fichiers au coffre par le robot, espèce « cours » (mode d'emploi dans `donnees.md`). Le robot découpe lui-même chaque fichier en un morceau par cours (`fabrication/cours-decoupe.js`), pour qu'Étude ne télécharge que le cours ouvert : on écrit et on envoie toujours le fichier du thème entier.
4. Déposer `cours.json`, le sommaire et `memoriser.json` sur `main`.

Comme tout ce qui change ce que voient les lecteurs, l'envoi et le dépôt attendent le « dépose-le » d'Emmanuel, ou celui de l'ami qui l'aide à écrire les cours depuis son propre compte ; un changement de contenu ne demande pas de captures d'écran.

## Les couleurs

Étude affiche les cours en noir et crème : la couleur de chaque leçon et ses dégradés deviennent crème à l'ouverture (`pages/etude.js`, « LES COURS EN NOIR ET CRÈME »), le fichier restant tel quel. La règle, la même pour le parcours, les diagrammes et les vidéos, est écrite dans `documentation/diagrammes-videos.md`, « Les couleurs ».
