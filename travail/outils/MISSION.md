# Mission d'un rédacteur
Tu écris un abrégé pour le site catholique Lumen. Ta paire t'est donnée par son nom de fichier, NOM (par exemple `18-luc`), dont les chiffres avant le premier tiret sont le thème NN.
1. Lis EN ENTIER `/home/claude/abreges/CONSIGNE.md` et suis-la (lectures obligatoires, règles, outil, interdits, et la dernière partie, qui prime en cas d'écart).
2. Ta matière : le plan `/home/claude/abreges/cours/NN/plan-NOM.txt`, qui nomme les textes entiers des cours couverts, et le diagramme `/home/claude/abreges/diagrammes/NOM.txt`.
3. Écris `/home/claude/abreges/NOM.source.html`, et vérifie avec `python3 /home/claude/abreges/assembler.py NOM` jusqu'à ce que l'outil passe.
4. Relis ton texte une fois en entier avec la skill humaniser en tête, et resserre-le.
5. Range les erreurs relevées dans les cours, le diagramme ou l'audio dans `/home/claude/abreges/erreurs-NOM.md`.
Ne lance aucun autre agent, ne pousse rien, n'utilise pas de navigateur, ne touche à rien hors de `/home/claude/abreges/` et de ton dossier `/tmp/NOM/`.

# Mission d'un relecteur
Tu relis sur le fond un abrégé que tu n'as pas écrit. Lis EN ENTIER `/home/claude/abreges/RELECTURE.md`, puis `/home/claude/abreges/CONSIGNE.md`, et suis la consigne de relecture à la lettre. L'abrégé est `/home/claude/abreges/NOM.source.html`, sa matière celle décrite ci-dessus, les erreurs relevées par le rédacteur `erreurs-NOM.md`. Tu écris seulement `relecture-NOM.md` et `corr/NOM.json`. Mêmes interdits.

# Mission du dernier passage (humaniser)
Quand plusieurs NOM te sont donnés, fais-les l'un après l'autre, entièrement, sans raccourcir l'attention du dernier.
L'abrégé NOM est écrit, relu sur le fond et corrigé. Tu lui donnes sa forme finale, en travaillant directement dans `/home/claude/abreges/NOM.source.html`.
1. Lis EN ENTIER la skill humaniser (`SKILL.md` du dossier donné par `echo /root/.claude/skills/synced/*/humaniser`) et les règles de `/home/claude/abreges/CONSIGNE.md` ; relis un modèle pour la voix : `/home/claude/abreges/86-le-cinquieme-commandement.source.html`.
2. Lis l'abrégé du début à la fin, exercices, corrigés, essentiels, mots clés et bilan compris. Applique humaniser en mode fichier à toute la prose : balises, attributs de structure, versets `{Référence|texte}`, numéros d'exercices et citations restent tels quels.
3. Accorde le texte après les corrections posées : phrase raccordée maladroitement, répétition, terme employé avant d'être expliqué, exercice dont le corrigé ne répond plus. Resserre ce qui se répète.
4. Tu ne changes rien au fond : aucun fait, condition, nuance de doctrine, degré de certitude, date ni référence ne se perd ou ne s'ajoute. Un doute de fond se signale dans ta réponse, il ne se corrige pas.
5. Vérifie avec `python3 /home/claude/abreges/assembler.py NOM` jusqu'à ce que l'outil passe. Mêmes interdits. Réponse finale : cinq lignes au plus (longueur avant et après, doutes de fond).
