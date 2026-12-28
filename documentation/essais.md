# Écrire les essais du parcours

Cette fiche dit ce qu'est un essai d'Étude, comment il s'écrit et comment il arrive sur le site. Elle vaut pour toute IA qui en écrit, en reprend ou en relit un. Elle s'ajoute aux règles de contenu du guide (`CLAUDE.md`, « Le contenu »).

## Ce qu'est un essai

Un essai est un texte suivi qui répond à **une question**, de 1 500 à 2 500 mots environ. Il explique, là où un cours enseigne point par point. Emmanuel a validé le ton du premier (« le résultat est très bon »), qui sert de modèle : « La foi, réponse à Dieu qui parle », en tête de `contenu/essais/01-la-revelation-et-sa-transmission.md`.

- **L'ouverture** rend la question réelle : une situation, un fait, une objection ou une scène de la Bible, en deux ou trois paragraphes (environ 170 mots). Elle paraît avec la question dans le cadre gris du début, et finit sur ce qui lance la recherche de la réponse.
- **Le corps** a quatre à six parties, chacune née de la précédente. Une partie longue peut avoir des intertitres.
- **La fin**, « Réponse à la question de départ », donne une réponse entière et nette, en un paragraphe, deux au plus, sans chute ni morale.
- L'objection la plus forte est posée dans les mots de celui qui la fait, et reçoit une vraie réponse.
- Une vérité définie, un enseignement de l'Église et une opinion de théologiens se distinguent quand la différence compte. Ce qui reste débattu ou inconnu se dit.
- Une autre religion se décrit de façon que ses fidèles instruits s'y reconnaissent.

## Le ton

Celui d'un maître qui explique posément à quelqu'un qu'il estime : clair, concret, chaleureux, jamais académique. L'essai dit « nous » pour ceux qui croient (Emmanuel : « pourquoi tu parles des chrétiens à la troisième personne ? »), sans « je » de témoignage ni « vous ». Un exemple concret, neuf, accompagne chaque idée difficile. Un sujet douloureux s'écrit pour quelqu'un qui en souffre peut-être.

## Les sources

Les leçons d'Étude d'abord, puis les textes de l'Église et une source vérifiée ; ce qui n'est pas sûr s'omet. Une erreur trouvée dans une leçon ne se suit pas : elle se signale et se corrige dans le cours. Les phrases sont neuves, et l'essai ne renvoie ni à un autre essai, ni à un cours. Les versets viennent mot pour mot de la Chérubin ; la fabrication compare chaque citation au texte de la Bible et signale celles qui ne lui correspondent plus. Après une correction de la Chérubin, les essais signalés se reprennent dans le même travail.

## La relecture

Un agent qui n'a pas écrit l'essai le relit sur le fond et le corrige ; la skill humaniser passe en tout dernier.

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

Un verset s'écrit `*« texte »* **Jean 20:25**`. Ni liste, ni tableau, ni autre gras. La fabrication s'arrête si un essai n'a pas cette forme ou si une question est posée deux fois.

## Sur le site

- La question paraît dans l'onglet « Essais », le titre dans le sommaire et en tête de l'essai. Le sommaire se déplie sur les parties et la réponse, sans les intertitres.
- Les essais se numérotent d'un bout à l'autre du parcours, dans l'ordre des fichiers. Un essai nouveau se met de préférence à la fin de son bloc ; tous ceux qui le suivent changent alors de numéro, et une lecture en cours dans un de ces essais se rouvre sur le voisin.
- Chaque bloc a une page, `/parcours/essais/essais-NN.html`, et chaque essai son ancre (`#e16`) ; dans Étude, l'adresse est `/etude.html#c/essais-03.html/e16`. Les moteurs de recherche connaissent les dix-huit pages.
- Le lecteur (`fabrication/essais/`) est celui des cours, réduit à ce qu'un essai emploie : une retouche des cours qui vaut pour les essais s'y reporte. Étude lui ajoute ce qu'elle ajoute aux cours.
- Une correction d'un essai ou de son lecteur paraît sans reconstruction du site : le robot du site range les pages dans le coffre à chaque dépôt.
