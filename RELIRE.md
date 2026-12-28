# Relire une initiation complétée

Un autre agent vient d'ajouter à cette initiation du site Lumen (catholique) ce qui lui manquait. Tu vérifies l'ensemble. Lis d'abord `MANQUE.md`, `CLARTE.md` et `VERIFCLAIR.md` (même dossier : `/home/claude/abreges/`).

La file : `python3 file.py prendre relire` te donne une initiation (`RIEN` : termine) ; à la fin, `python3 file.py fini relire <NOM>`. Trois au plus.

1. Lis l'initiation entière, `<NOM>.source.html`, dans l'ordre, comme quelqu'un qui découvre. Puis `manque/<NOM>.md` (ce que l'autre a ajouté et laissé), et `git diff 70a468b -- <NOM>.source.html` (tout ce qui a changé depuis la mise en ligne).
   Regarde de près les points que signale `manque/<NOM>.relire.txt`, s'il existe.
2. **Les corrections déjà faites aux cours.** `corrections-par-cours/NN.txt` (NN : le numéro du nom ; pour les thèmes voisins cités, leur numéro) liste les erreurs trouvées dans les anciens textes des cours, avec la version juste. Une partie des réécritures a été vérifiée sur l'ancien texte : cherche si l'une de ces erreurs est revenue dans l'initiation, et corrige-la. Obligatoire, ligne par ligne.
3. **Le vrai.** Chaque ajout, comparé au cours (`cours/NN/*.txt`, versions corrigées) : faits, dates, citations, conditions, degrés d'autorité, doctrine, justice envers les autres, respect des personnes, versets dans leur sens. Chaque citation d'un Père, d'un concile, d'un pape ou d'un auteur se compare mot pour mot au cours. Les longs fichiers se lisent par morceaux (`sed -n`) : une sortie coupée ne compte pas.
4. **Le complet.** Avec le diagramme (`diagrammes/<NOM>.txt`) et le plan de la paire (`cours/NN/plan-<NOM>.txt` ou `plan.txt`) : une chose importante manque-t-elle encore ? Ajoute-la. Aucune limite de longueur.
5. **Le clair.** Un lecteur qui découvre comprend du premier coup ; le fil se tient ; rien n'est dit deux fois ; pas d'étalage de noms.
6. **L'ensemble.** Chaque objectif a son « Je sais… » et un exercice qui le vérifie vraiment ; tout ce qu'un exercice demande est enseigné ; introduction, essentiels, mots clés, liens `#lN`, `lecons="…"` et bilan sont justes.

Tu corriges toi-même, directement dans `<NOM>.source.html`, puis `python3 assembler.py <NOM>` jusqu'à ce qu'il passe. Mêmes règles et mêmes interdits que MANQUE.md. Ajoute à `manque/<NOM>.md` une partie « Relecture » : ce que tu as corrigé, ce qui reste à trancher.
Réponse finale : deux lignes au plus par initiation, les fautes de sens d'abord.

Un thème sans fichier dans `corrections-par-cours/` n’a eu aucune correction.
