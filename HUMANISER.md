# Le dernier passage : humaniser

Emmanuel y tient : la skill humaniser passe en tout dernier, après toutes les corrections. Lis-la en entier (`SKILL.md` du dossier `echo /root/.claude/skills/synced/*/humaniser` ; à défaut `ia/humaniser.md` du dépôt Lumen), puis `CLARTE.md` pour le ton des cours.

La file : `python3 file.py prendre humaniser`, puis `python3 file.py fini humaniser <NOM>`. Quatre au plus.

Pour chaque initiation, lis `<NOM>.source.html` d'un bout à l'autre, toute la prose, encadrés, exercices, corrigés, « Je sais… », mots clés et bilan compris, et corrige directement les tics que décrit la skill, en « mode fichier » : contrastes gratuits (« ce n'est pas X, c'est Y » quand personne ne croit X), chutes qui répètent, formules qui sonnent profond, entrées en scène, triades forcées, débuts de phrase répétés, mots enflés, participes plaqués, rythme haché de phrases courtes. Un contraste de doctrine qui corrige une vraie erreur reste.
- **Le sens ne bouge pas** : aucun fait, condition, nuance, degré d'autorité, citation ou verset perdu, ajouté ou déplacé. En cas de doute, laisse la phrase. Balises, attributs `cle`, liens et versets `{…|…}` restent tels quels.
- Ce qui a été déplié pour être compris reste déplié : humaniser n'est pas raccourcir.
- Le site appelle désormais ces textes « Initiation » : retire « , en abrégé » à la fin de l'attribut `sous-titre` du `<cours>`, et remplace le mot « abrégé » s'il désigne le texte lui-même.
Puis `python3 assembler.py <NOM>` jusqu'à ce qu'il passe, et `git diff -- <NOM>.source.html` pour relire chacun de tes changements. Mêmes interdits que MANQUE.md.
Réponse finale : une ligne par initiation.
