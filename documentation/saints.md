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

2. **La méthode.** Emmanuel a refusé un premier essai, des vies de six minutes où les faits s'enchaînaient (« c'est un gros résumé »), puis validé la vie de sainte Thérèse de l'Enfant-Jésus (« c'est le bon résultat »). `contenu/saints/therese-de-l-enfant-jesus.md` est donc le modèle : on la lit en entier avant d'en écrire une autre, pour en prendre la façon de raconter, et l'on compose la nouvelle vie d'après ce que son saint a de propre.

1. **Réunir les sources.** On part des textes eux-mêmes, en entier : ce que le saint a écrit ou dicté, puis ce qu'ont rapporté ceux qui l'ont connu et ses premiers biographes. Le robot du dépôt relais-images les rapporte (son `README.md`, « adresses » : le PDF ou le texte d'une édition libre, sur n'importe quel site), et l'on y cherche les scènes, les détails et les paroles. L'espace de travail de l'IA ne joint pas ces sites lui-même.

2. **Raconter.** Une vie se lit comme un récit, du début à la fin, en un seul texte sans intertitres.
   - Les moments qui ont compté deviennent des scènes : le lieu, les gens, ce qui se dit, ce que le saint a ressenti ou compris. Entre deux scènes, quelques phrases font avancer le temps.
   - Le saint parle avec ses propres mots, cités exactement, et le récit les amène.
   - Ce qu'il a compris de Dieu et apporté à l'Église s'explique dans le récit, à l'endroit où il le découvre, avec le temps qu'il faut pour qu'un novice le saisisse.
   - Le texte part de ce que le novice connaît et explique chaque mot de la foi, chaque usage et chaque époque au moment où ils paraissent.
   - Les faiblesses, les échecs et les épreuves y ont leur place, dits avec justesse.
   - La fin raconte ce qui a suivi la mort, puis la fête du saint et ce qui le fait reconnaître sur les images.
   - Le ton est sobre, au présent, en phrases simples. L'émotion vient des faits.

3. **Trouver la longueur.** Elle vient de ce que l'on sait. Une vie bien connue prend le temps d'être racontée : celle de sainte Thérèse se lit en vingt-cinq minutes environ. Un saint dont il reste peu de choses a une vie courte, où l'on dit franchement ce que l'on ignore.

4. **Dire d'où vient ce que l'on raconte.** Ce que l'histoire établit se raconte comme un fait ; ce qui vient de la tradition ou d'un récit tardif se présente comme tel. Les paroles d'une autre langue sont traduites pour le site depuis l'original. Une parole ou une prière qu'on attribue au saint à tort se signale.

5. **Faire relire le fond.** Un agent par vie, qui ne l'a pas écrite, reçoit les sources sur place. Il compare chaque citation mot à mot à l'original, contrôle les faits, les dates, l'ordre des événements et la doctrine, et relève ce qu'un novice comprendrait de travers. L'IA principale corrige ensuite elle-même, puis relit l'ensemble.

6. **Humaniser**, en tout dernier, avec la skill d'Emmanuel, ouverte et appliquée.

7. **L'image.** L'art sacré d'abord ; une vraie photographie du saint quand elle existe. Les recherches d'images se font en deux ou trois mots, en anglais ou en français : les longues ne trouvent rien.

8. **Fabriquer et déposer.** La fabrication vérifie la vie, la nouveauté s'annonce dans `racine/nouveautes.html`, et les dépôts se groupent. Une vie est un contenu : elle se dépose sans captures.

**L'avancement.** Les vies faites sont celles du dossier. Sont au niveau du modèle : sainte Thérèse de l'Enfant-Jésus. Restent à réécrire de cette façon, à partir de leur version courte : Étienne, Perpétue et Félicité, Augustin, François d'Assise, Jeanne d'Arc. Viennent ensuite les autres saints du calendrier du site (`contenu/liturgie/`), les plus connus d'abord, puis ceux qui n'y sont pas et que les lecteurs cherchent. Cette ligne se met à jour à chaque dépôt.
