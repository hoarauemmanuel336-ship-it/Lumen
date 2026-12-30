# Écrire les essais du parcours

Cette fiche dit ce qu'est un essai d'Étude, comment il s'écrit et comment il arrive sur le site. Elle vaut pour toute IA qui en écrit, en reprend ou en relit un, et se lit en entier avant de commencer. Elle s'ajoute aux règles de contenu du guide (`CLAUDE.md`, « Le contenu »).

Les 238 premiers essais ont été écrits avec cette méthode, et Emmanuel en a validé le résultat (« le résultat est très bon », « c'est excellent »). Un essai nouveau doit pouvoir se glisser parmi eux sans que le lecteur s'en aperçoive.

## Ce qu'est un essai

Un essai est un texte suivi qui répond à **une question**, en 2 000 à 2 700 mots environ, versets compris. Il explique, là où un cours enseigne point par point : il prend dans les cours ce qui sert la réponse et laisse le reste. Un essai qui résume les cours l'un après l'autre est à refaire.

- **L'ouverture** rend la question réelle, en deux ou trois paragraphes (environ 170 mots). Elle paraît avec la question dans le cadre gris du début, et finit sur ce qui lance la recherche de la réponse.
- **Le corps** a cinq parties le plus souvent, de quatre à six, chacune née de la précédente. Une partie longue peut avoir des intertitres.
- **La fin**, « Réponse à la question de départ », donne une réponse entière et nette (environ 140 mots), en un paragraphe, deux au plus. Qui ne lirait qu'elle saurait ce que l'essai répond. Elle s'arrête là, sans chute ni morale.

## Lire d'abord

Le premier texte proposé à Emmanuel a été refusé : « c'est pas le style des cours, c'est pas le bon ton ». Le ton s'attrape en lisant, mieux que par une règle. Avant d'écrire, l'IA lit en entier dans `contenu/essais/` :

1. le modèle, « Comment pouvons-nous tenir pour certain ce que nous n'avons jamais vu ? », en tête du premier fichier ;
2. l'essai qui ressemble le plus à celui qu'elle va écrire :

| Genre de question | Essai à lire |
|---|---|
| une notion de la foi | « Que veut dire croire en un seul Dieu ? » |
| un point difficile, encore discuté | « Jésus savait-il qu'il était Dieu ? » |
| un livre ou un récit de la Bible | « Pourquoi les prophètes menacent-ils autant ? », « Que s'est-il passé à Noël ? » |
| l'histoire, avec les fautes des chrétiens | « La foi a-t-elle causé des guerres ? » |
| la morale, un enseignement contesté | « Pourquoi l'Église refuse-t-elle la contraception ? » |
| un sujet qui fait souffrir | « Que dit l'Église de ceux qui se sont donné la mort ? » |
| une autre religion, une autre confession | « Que répondre à un ami musulman ? » |

3. les ouvertures des autres essais du bloc, pour ne pas traiter leur sujet ni reprendre leurs scènes.

Leurs phrases et leurs exemples ne se reprennent pas.

## Choisir la question

- Elle se pose dans les mots de quelqu'un qui se la pose vraiment, et tient en une ligne : « Peut-on être sauvé hors de l'Église ? » plutôt que « L'axiome *extra Ecclesiam nulla salus* ».
- Une question réunit plusieurs cours, quatre en moyenne, parfois d'un seul thème, parfois de deux. Un cours sert dans l'essai où il éclaire le plus ; ailleurs, on ne fait que l'effleurer. Un cours qui n'est qu'un outil de théologien n'a pas besoin d'essai.
- Le découpage des essais est à lui. Il ne suit pas les paires diagramme-vidéo, trop larges ou trop techniques pour faire une question.
- Une question nouvelle se compare aux 238 autres (`grep -h '^\*\*' contenu/essais/*.md`).

## L'ouverture

Elle part de quelque chose qui a eu lieu ou qui pourrait arriver au lecteur, jamais d'une définition ni d'une phrase sur l'importance du sujet. Les 238 ouvertures varient entre :

- une scène de la Bible, racontée avec ses détails : Saul qui garde les manteaux de ceux qui lapident Étienne, pour « Sommes-nous responsables du mal que font les autres ? » ;
- un fait d'histoire daté : Lisbonne, le 1er novembre 1755, pour « Si Dieu est bon, pourquoi le mal existe-t-il ? » ;
- une situation d'aujourd'hui : un incroyant à la messe de son ami, pour « Jésus est-il vraiment présent dans l'eucharistie ? » ;
- une objection dite à voix haute, ou un verset qui embarrasse : « le frère de Jacques, de José, de Jude et de Simon », pour « Marie est-elle restée vierge ? ».

Le deuxième paragraphe tire la question de la scène et montre pourquoi elle est sérieuse, souvent en donnant les deux réponses trop rapides que l'essai va dépasser. Deux essais ne s'ouvrent pas sur la même scène.

## Le corps

- Avant d'écrire, l'IA pose le fil : ce que chaque partie établit, et la question qu'elle laisse à la suivante. Si deux parties peuvent s'échanger, le fil manque.
- Chaque idée difficile a son exemple concret, simple et neuf, pris dans la vie ordinaire (une famille, un métier, un voyage). L'IA dit où la comparaison s'arrête quand elle pourrait tromper.
- **L'objection la plus forte** est posée dans les mots de celui qui la fait. L'essai lui accorde d'abord ce qu'elle a de vrai, puis lui répond vraiment.
- Un mot technique est expliqué là où il paraît, dans la même phrase si possible.
- Une vérité définie, un enseignement de l'Église et une opinion de théologiens se distinguent quand la différence compte. Ce qui reste débattu ou inconnu se dit.
- Les fautes des chrétiens se racontent sans les cacher ni les grossir. Une autre religion se décrit de façon que ses fidèles instruits s'y reconnaissent.
- L'essai se suffit : il ne renvoie ni à un autre essai, ni à un cours, ni à un passage « vu plus haut ».

## Le ton

Celui d'un maître qui explique posément à quelqu'un qu'il estime : clair, concret, chaleureux, jamais académique. Des phrases plutôt courtes, des mots simples.

- « Nous » pour ceux qui croient (Emmanuel : « pourquoi tu parles des chrétiens à la troisième personne ? »). Ni « je » de témoignage, ni souvenir inventé, ni « vous » adressé au lecteur.
- Un sujet douloureux s'écrit pour quelqu'un qui en souffre peut-être et qui lit seul : l'enseignement de l'Église dit clairement, avec douceur, et la personne distinguée de l'acte. L'essai qui touche au suicide invite dès l'ouverture celui qui y pense à en parler tout de suite à un proche, à un médecin ou aux secours, et ne donne aucun détail de méthode.
- Les tics s'évitent dès l'écriture : « pas X, mais Y » pour l'effet, triades, phrases qui répètent l'idée en fin de paragraphe, « la vraie question est », « au fond », « crucial », « enjeu », annonces du plan.

## Les sources

1. Les leçons d'Étude d'abord, par le connecteur de Lumen : les plans des cours (`plan_cours`), puis en entier les quatre à huit leçons qui servent la réponse (`lire_lecons`).
2. Les textes de l'Église (vatican.va, le Catéchisme) et une source vérifiée pour ce que les leçons ne disent pas, et pour l'actualité (une loi, un document récent du pape).
3. Ce qui n'est pas sûr s'omet. Rien ne se cite de mémoire : ni une date, ni un numéro de Catéchisme, ni un verset.
4. Les numéros d'une encyclique sont ceux de vatican.va. Des éditions françaises en ont d'autres : *Quadragesimo anno* 71, 79 et 113 à 120 y deviennent 77, 86 à 88 et 122 à 127, ce qui n'est pas une erreur de l'essai.

Les phrases sont neuves. Une erreur trouvée dans une leçon ne se suit pas : elle se signale à Emmanuel et se corrige dans le cours.

Les versets viennent mot pour mot de la Chérubin, dix à vingt par essai, chacun utile. On peut n'en citer qu'une partie, d'un seul tenant, sans points de suspension. Un mot d'origine se présente ainsi : le mot grec *hypakoè*, traduit par « obéissance ».

## La relecture

Un agent qui n'a pas écrit l'essai le relit phrase par phrase, comme un théologien exigeant et comme un novice, puis le corrige au plus juste, en gardant sa voix. Il contrôle à la source la doctrine, les dates, les noms, les citations et les numéros, et rouvre chaque verset dans son contexte. Le rédacteur lui laisse la liste de ce qu'il n'a pas pu vérifier.

Voici ce que la relecture a le plus souvent repris :

- **trop affirmer** : de celui qui s'est donné la mort, on lisait qu'il « n'en était souvent pas pleinement responsable », et il fallait « peut n'en avoir pas été pleinement responsable » (Catéchisme 2282) ; de Matthieu et de Luc, « ils ne se sont pas copiés », et il fallait « la plupart des spécialistes pensent qu'aucun des deux n'a copié l'autre » ;
- **le mauvais degré d'autorité** : une opinion donnée pour la foi, ou une doctrine de l'Église pour un simple avis ;
- **un mot de doctrine imprécis** : « péché grave » là où c'est le péché mortel qui fait perdre la grâce ; « à Bethléem » pour l'Incarnation, qui commence à la conception ;
- **un récit biblique arrangé** : un détail que le texte ne donne pas, un verset coupé avant ce qui le nuance ;
- **une condition oubliée** : une règle de l'Église donnée sans ses exceptions ;
- **une phrase qu'un novice prendrait de travers** : la pénitence promise aux croisés lue comme un permis de tuer ;
- **un exemple ou une scène déjà employés** dans un autre essai (`grep` dans `contenu/essais/`). Reviennent trop facilement : le chirurgien, l'orchestre et la partition, le violon, le guide de montagne, l'album de famille, Zachée, Natan devant David, la tour de Siloé, Joseph et ses frères.

La skill humaniser, ouverte et appliquée, passe en tout dernier. Elle ne touche ni aux faits, ni aux nuances de doctrine, ni aux versets.

## Le travail, dans l'ordre

1. Lire cette fiche, le modèle et l'essai le plus proche.
2. Fixer la question et les cours qu'elle réunit, lire leurs plans, puis les leçons utiles.
3. Poser le fil des parties et choisir l'ouverture.
4. Écrire, en gardant à part la liste des points à vérifier.
5. Lancer `node fabrication/essais/controle.js --corrige CHEMIN` : il compare les versets à la Chérubin, remet la typographie et signale la longueur, la forme, les renvois et une ouverture déjà prise. Il vaut pour un brouillon comme pour un fichier du site.
6. Faire relire et corriger par un agent.
7. Passer par humaniser, puis relancer le contrôle.
8. Ranger l'essai dans son bloc, fabriquer le site (`node fabrication/build-bi.js`), montrer le texte à Emmanuel et attendre son accord pour le déposer. Un grand verset qu'il cite et que Mémoriser n'a pas encore s'y ajoute dans le même travail (`cours.md`, « Les versets de base de Mémoriser »).

**Pour une série**, les étapes 2 à 7 se répartissent entre des agents, par lots de trois essais, chaque étape étant confiée à un autre agent que la précédente. Chacun reçoit cette fiche et, pour chaque essai, sa question, ses cours et les questions voisines du même bloc, afin que les sujets ne se recouvrent pas. Un journal commun note les scènes et les exemples déjà pris. Chaque agent garde ses brouillons dans un dossier à lui. L'IA principale tranche les répétitions entre essais et lit l'ensemble avant de le montrer.

## Quand un cours ou la Bible change

- Après une correction de la Chérubin, la fabrication signale les citations qui ne lui correspondent plus : elles se reprennent dans le même travail.
- Après une correction de fond dans des cours, l'IA cherche dans les essais ce qui dit encore l'ancienne version (la date, le nom, la nuance), et corrige au plus juste. Une correction qui ne touche que la forme du cours ne concerne pas les essais.

## La forme du fichier

Un fichier par bloc du parcours, `contenu/essais/NN-nom-du-bloc.md`, où `NN` est le rang du bloc. Les essais s'y suivent, chacun sous cette forme, un paragraphe par ligne et une ligne vide entre deux paragraphes :

```
# Titre court (un thème ou une affirmation, pas la question)

**La question ?**

L'ouverture…

## I. Première partie

### Un intertitre, au besoin

…

## Réponse à la question de départ

…
```

Un verset s'écrit `*« texte »* **Jean 20:25**`, un document entre parenthèses : (Catéchisme 150), (Dei Verbum 5), (Somme théologique II-II, question 2, article 9). Ni liste, ni tableau, ni autre gras, ni tiret long. La fabrication s'arrête si un essai n'a pas cette forme ou si une question est posée deux fois.

## Sur le site

- La question paraît dans l'onglet « Essais », le titre dans le sommaire et en tête de l'essai. Le sommaire se déplie sur les parties et la réponse, sans les intertitres.
- Les essais se numérotent d'un bout à l'autre du parcours, dans l'ordre des fichiers. Un essai nouveau se met de préférence à la fin de son bloc ; tous ceux qui le suivent changent alors de numéro, et une lecture en cours dans un de ces essais se rouvre sur le voisin.
- Chaque bloc a une page, `/parcours/essais/essais-NN.html`, et chaque essai son ancre (`#e16`) ; dans Étude, l'adresse est `/etude.html#c/essais-03.html/e16`. Les moteurs de recherche connaissent les dix-huit pages.
- Le lecteur (`fabrication/essais/`) est celui des cours, réduit à ce qu'un essai emploie : une retouche des cours qui vaut pour les essais s'y reporte. Étude lui ajoute ce qu'elle ajoute aux cours.
- Une correction d'un essai ou de son lecteur paraît sans reconstruction du site : le robot du site range les pages dans le coffre à chaque dépôt.
