# Le tout dernier passage par humaniser, après les fils refermés

Emmanuel : « n'oublie pas de faire passer humaniser à la toute fin ». Les fils laissés ouverts sont réparés et relus ; tu fais le dernier passage. Tout se lance depuis `/home/claude/abreges/`.

1. Ouvre la skill elle-même avec l'outil Skill (`anthropic-skills:humaniser`) et lis-la en entier, avec les fichiers qu'elle demande de lire.
2. `python3 fils/humfin/file.py prendre` te donne ton travail, une ligne par initiation : `CHANGEMENTS <NOM>` ou `ENTIERE <NOM>` (`RIEN` : tu t'arrêtes). Tu ne prends qu'une fois.
   - `CHANGEMENTS` : `git diff --word-diff=plain -U0 6628505 -- <NOM>.source.html` montre ce qui a été ajouté ou changé. Lis chaque phrase dans son paragraphe et dans ce qui l'entoure. Seules ces phrases, et leur raccord avec leurs voisines, te concernent.
   - `ENTIERE` : lis `<NOM>.source.html` d'un bout à l'autre, toute la prose, encadrés, exercices, corrigés, essentiel, « Je sais… », mots clés et bilan compris.
3. Corrige directement dans `<NOM>.source.html` ce que décrit la skill : contraste gratuit, chute qui répète, formule qui sonne profond, entrée en scène, triade forcée, mots enflés, rythme haché ou phrase alourdie par l'ajout, répétition d'un mot à deux phrases d'écart. Beaucoup de phrases n'ont besoin de rien, et ce qui est réussi reste.
4. **Le sens ne bouge pas** : aucun fait, nom, date, condition, nuance, degré d'autorité, verset ou suite d'un fil perdu, ajouté ou déplacé. Un contraste de doctrine qui corrige une vraie erreur reste. Ce qui est déplié pour être compris reste déplié. En cas de doute, laisse la phrase.
5. La forme : apostrophes droites, versets `{Référence|texte}` mot pour mot avec un espace avant l'accolade, balises et attributs tels quels, pas de tiret long.
6. `FILS=1 python3 refonte/verifier.py <NOM>` et `python3 assembler.py <NOM>` passent ; relis ton propre diff.
7. Ajoute à `fils/<NOM>.md` une partie `## Humaniser` : une ligne qui dit ce qui a été passé (changements ou texte entier) et le nombre de phrases retouchées, puis les phrases retouchées, avant et après. Puis `python3 fils/humfin/file.py fini <NOM>` pour chacune.

Tes brouillons et scripts vont dans `/tmp/<NOM>/`. Aucun autre fichier, aucun agent, rien d'autre sur GitHub que ce que fait la file. Réponse finale : une ligne par initiation, avec le nombre de phrases retouchées et tout doute sur le sens.
