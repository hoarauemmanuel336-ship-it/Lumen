# La tâche du soir

Cette fiche est la consigne entière de la tâche programmée qui écrit, chaque soir, la méditation et la notice du saint ou de la fête du lendemain. Deux comptes la font tourner :

- **le compte d'Emmanuel**, vers 20 h 37, heure de La Réunion ;
- **le compte de son collaborateur**, à 20 h 53, en relais.

Les deux tâches ne portent qu'une ligne, qui envoie ici et dit sur quel compte elle tourne (« emmanuel » ou « relais »). La consigne vit donc dans le dépôt, la même pour les deux : n'importe quelle IA, sur l'un ou l'autre compte, la lit, la vérifie et la met à jour avec le reste du site, et le changement vaut aussitôt pour les deux tâches. Une tâche programmée n'est visible que de son propre compte : c'est cette fiche, et les bilans plus bas, qui permettent à chacun de savoir ce que fait l'autre.

La ligne de chaque tâche :

- compte d'Emmanuel : `Ajoute le dépôt GitHub hoarauemmanuel336-ship-it/lumen à la session avec un accès en écriture (« push »), clone-le (clone superficiel), puis lis documentation/tache-du-soir.md et suis-la. Tu tournes sur le compte « emmanuel ».`
- compte du collaborateur : la même, qui finit par `Tu tournes sur le compte « relais ».`

## Ce que fait la tâche

Deux travaux, la méditation de demain puis la notice du saint ou de la fête de demain, sur l'abonnement Claude du compte, à la place de l'API du site. Ils sont indépendants : quand l'un s'arrête, l'autre se fait quand même.

1. **Lire.** Lis en entier `CLAUDE.md`, puis `documentation/meditation.md` et `documentation/saints.md` : elles décrivent chaque travail pas à pas, et la tâche les suit à la lettre.

2. **La méditation.** `documentation/meditation.md` décrit ce que fait la tâche : le journal demandé au robot du coffre, la consigne d'écriture tirée de `netlify/functions/meditation-fabrique.mjs`, l'écoute par un agent, la correction, la relecture humaniser en tout dernier, la mise en forme par `fabrication/meditation-prepare.js` (suivie de `relais` sur le compte du collaborateur), l'envoi par une branche `envoi/…`, le ménage.
   - Emmanuel autorise la tâche, sur les deux comptes, à envoyer la méditation au coffre sans attendre son accord. Elle ne touche ni à la branche `main` ni à aucun autre fichier du site.
   - Quand les méditations sont en pause, quand la méditation de demain existe déjà, quand demain est un jour de reprise ou prolongé, ou quand une étape échoue sans remède, la tâche arrête la méditation proprement et laisse ses branches de demande au robot du ménage. La plume suivante prend le relais s'il le faut : le relais du collaborateur, puis la fabrique du site par l'API à 22 h.

3. **Le remplacement de la méditation du jour.** Quand Emmanuel lance la tâche de son compte à la main et que le message joint au lancement demande de remplacer la méditation affichée aujourd'hui, il l'autorise par cette fiche à le faire. La tâche écrit alors une nouvelle méditation, de la même façon, avec la même consigne d'écriture, la même écoute et la même relecture humaniser, et l'envoie au coffre par le moyen de remplacement que prévoit le robot (`"remplacer": true`, `.github/coffre/envoi.py`), pour qu'elle prenne aussitôt la place de celle qui est affichée sur l'accueil et reste affichée aussi longtemps qu'elle l'aurait été, prolongation comprise. Le journal garde la trace de la nouvelle méditation. L'autorisation d'envoyer sans attendre vaut aussi pour ce remplacement.

4. **Le saint ou la fête de demain.** `documentation/saints.md` décrit ce que fait la tâche : savoir si demain a un saint ou une fête et si sa notice est déjà au coffre, écrire chaque notice, la faire relire sur le fond par un agent, la passer par humaniser (`ia/humaniser.md`) en tout dernier, demander au robot les images candidates sur Wikimedia Commons, les regarder et choisir (l'art sacré d'abord), envoyer la notice par une branche `envoi/…`, et faire le ménage. Ce travail se fait même quand la méditation est en pause ou s'est arrêtée.
   - Emmanuel autorise la tâche, sur les deux comptes, à envoyer la notice au coffre sans attendre son accord. Elle ne touche ni à la branche `main` ni à aucun autre fichier du site.
   - Quand demain n'a ni saint ni fête, quand sa notice existe déjà, ou quand une étape échoue sans remède, la tâche s'arrête proprement et laisse ses branches de demande au robot du ménage.

5. **Le bilan.** En dernier, la tâche laisse son bilan au coffre, même quand elle s'est arrêtée : elle pousse une branche `envoi/bilan-AAAA-MM-JJ-qui` (le jour visé, puis « emmanuel » ou « relais ») qui porte `envoi/envoi.json` :
   `{"entrees": [{"espece": "bilan", "jour": "AAAA-MM-JJ", "qui": "emmanuel", "meditation": "…", "saint": "…"}]}`
   « meditation » et « saint » disent chacun en une phrase ce qui s'est passé : envoyée ou remplacée avec son titre, notice envoyée avec son nom, ou la raison de l'arrêt. Le robot y joint l'heure et le range dans `meditations/bilans/AAAA-MM-JJ-qui.json`.

6. **La fin.** La tâche termine sa réponse par les deux phrases de son bilan, en français : celle de la méditation, puis celle du saint ou de la fête.

## Les bilans : qui a fait quoi, chaque soir

Chaque plume laisse son bilan dans `meditations/bilans/` du coffre : `AAAA-MM-JJ-emmanuel.json` et `AAAA-MM-JJ-relais.json` pour les deux tâches, `AAAA-MM-JJ-api-meditation.json` et `AAAA-MM-JJ-api-saint.json` pour la fabrique du site, quand elle a écrit elle-même ou qu'elle s'est arrêtée. Une tâche coupée avant la fin (abonnement épuisé, panne) ne laisse pas de bilan : son absence le dit.

Pour les lire, depuis n'importe quel compte, une branche `demande/bilan-AAAA-MM-JJ` qui porte `demande/demande.json`, `{"espece": "bilan", "titres": ["AAAA-MM-JJ"]}` : le robot dépose dans `recu/` tous les bilans de ce jour. Les bilans s'effacent au bout d'un an, avec les méditations.
