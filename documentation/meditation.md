# La méditation du jour écrite par Claude

La méditation du jour paraît à minuit, heure de La Réunion ; chaque visiteur la garde ensuite de son minuit à son minuit, d'après l'heure de son appareil. Trois plumes peuvent l'écrire, chacune seulement quand la précédente ne l'a pas fait :

- **Claude, sur l'abonnement d'Emmanuel**, par une tâche programmée qui tourne chaque soir vers 20 h 35 et prépare la méditation du lendemain (Emmanuel : « que ça soit toi qui le fasse au lieu de l'API ») ;
- **Claude, sur le compte d'un collaborateur d'Emmanuel**, par la même tâche, à 20 h 53, en relais : elle s'arrête d'elle-même quand la méditation du lendemain est déjà dans le coffre, et ne l'écrit que quand la tâche d'Emmanuel ne l'a pas fait (abonnement épuisé, tâche arrêtée ou en échec) ;
- **l'API Claude**, sur les crédits d'Emmanuel, par la fabrique du site (`netlify/functions/meditation-fabrique.mjs`), qui prend le relais toute seule à 22 h quand la méditation préparée manque encore. Le collaborateur pourra plus tard y mettre ses propres crédits ; ce n'est pas fait.

Le robot du coffre refuse une seconde méditation pour le même jour : deux plumes ne peuvent pas se remplacer l'une l'autre, et la première arrivée reste.

À 22 h, la fabrique cherche dans le coffre le fichier du lendemain. Quand la tâche l'y a rangé, elle le fait seulement lire par la voix ElevenLabs ; sinon, elle l'écrit elle-même par l'API, puis le fait lire. Une méditation paraît toujours avec sa voix.

## Ce que fait la tâche programmée

La consigne de la tâche, la même sur les deux comptes, est `documentation/tache-du-soir.md` : elle envoie ici pour la méditation, et chaque soir, chaque plume y laisse son bilan.

La tâche suit ces étapes, dans l'ordre, qu'elle tourne sur le compte d'Emmanuel ou en relais. Elle travaille dans un clone du dépôt, sans rien changer à `main`, et agit seule : Emmanuel l'a autorisée à envoyer sa méditation au coffre sans attendre son accord, et le relais de même.

1. **Le jour.** Elle calcule la date du lendemain à La Réunion (fuseau `Indian/Reunion`), au format AAAA-MM-JJ.

2. **Le journal.** Elle pousse une branche `demande/meditation-AAAA-MM-JJ` qui porte `demande/demande.json` :
   `{"espece": "meditation", "titres": ["journal", "reglages", "AAAA-MM-JJ"]}`.
   Le robot du coffre dépose sur la même branche, dans `recu/`, les fichiers trouvés et `recu/fiches.json`. La tâche attend son passage, une à trois minutes, en relisant la branche.
   - Si `reglages.json` dit `"pause": true`, les méditations sont en pause : la tâche s'arrête.
   - Si `reglages.json` donne au jour visé `"reprise"` ou `"prolonge"`, ce jour n'a pas de méditation à lui : la tâche s'arrête.
   - Si le fichier du lendemain est déjà là, la méditation existe : la tâche s'arrête.

3. **L'écriture.** La consigne est celle que suit l'API, à la lettre : la fonction `consigne()` de `netlify/functions/meditation-fabrique.mjs`, avec le journal reçu (titres et résumés des méditations parues), puis les règles d'écriture d'Emmanuel (`ia/instructions.md`). Le texte lu compte entre 3 000 et 4 000 signes. Chaque verset cité se prend mot pour mot dans la Chérubin (`contenu/bible.json`, ou la skill bible). La tâche écrit un brouillon `brouillon.json` :
   `{"date", "titre", "sujet", "resume", "texte_lu", "texte_ecrit"}`, avec les formes décrites dans la consigne (texte lu écrit comme il se prononce, avec ses indications de jeu entre crochets ; texte affiché avec *italique*, **gras** et paragraphes séparés par une ligne vide).

4. **L'écoute.** La tâche confie le brouillon à un seul agent, du même modèle qu'elle, avec la consigne de la fonction `consigneEcoute()` de la fabrique et le texte lu : il l'écoute comme un auditeur qui l'entend une seule fois et relève chaque endroit qui ne se comprend pas exactement à la première écoute.

5. **La correction.** La tâche corrige elle-même le brouillon d'après ces remarques, en gardant le reste.

6. **Humaniser, en tout dernier.** La tâche relit le brouillon avec la skill humaniser (`ia/humaniser.md`, la copie que garde le dépôt), en suivant la fonction `consigneRelecture()` de la fabrique : les deux textes restent le même texte, les versets restent mot pour mot.

7. **La mise en forme.** `node fabrication/meditation-prepare.js brouillon.json` (suivi de `relais` sur le compte du collaborateur, pour que la méditation dise quelle plume l'a écrite) donne au texte la typographie du site, vérifie la longueur, chaque citation contre la Chérubin et que le texte affiché dit mot pour mot ce que dit la voix, et écrit `envoi/AAAA-MM-JJ.json` et `envoi/envoi.json`. Une faute signalée se corrige dans le brouillon, puis la commande se relance.

8. **L'envoi.** La tâche pousse une branche `envoi/meditation-AAAA-MM-JJ` qui porte le dossier `envoi/`. Le robot range la méditation dans `meditations/` du coffre, puis supprime la branche. Il la refuse si le jour a déjà sa méditation : celle de l'API n'est jamais remplacée.

9. **Le ménage.** La tâche laisse sa branche `demande/…` : une session de Claude ne peut pas supprimer de branche, et les vieilles demandes partent au robot du ménage (`documentation/donnees.md`, « Supprimer des branches »).

## Ce qui reste à la fabrique du site

La voix, le moment où chaque mot est dit, l'entrée au journal, la parution à minuit, la pause et la reprise après pause, le ménage des méditations de plus d'un an : tout cela reste à la fabrique et à l'horloge (`netlify/functions/`), quelle que soit la plume.

## Sur l'appareil du lecteur

Le bouton du téléchargement, dans le lecteur de l'accueil, propose deux choix, comme celui des audios d'Étude : télécharger le fichier, ou garder la méditation dans le site pour l'écouter hors ligne (`pages/accueil.js`, « garder une méditation sur l'appareil »). Une méditation gardée (sa voix et son texte, dans le cache « lv-meditations » du navigateur) se lit toujours depuis l'appareil, même avec une connexion, et se retire du même bouton ; sans connexion, l'accueil montre la plus récente des méditations gardées. Elle reste sur l'appareil après que le coffre l'a effacée, et la suppression du compte la retire.
