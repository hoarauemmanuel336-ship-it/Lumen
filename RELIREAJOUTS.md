# Relire des ajouts faits à des initiations

Un agent vient d'ajouter des passages à des initiations (cours d'entrée du site catholique Lumen, pour des débutants) après les avoir comparées à leur diagramme. Tu ne les as pas écrits. Pour chaque `<NOM>` qui t'est confié :
1. Lis `CLARTE.md`, puis `verifdiag/<NOM>.md` (ce qui a été ajouté et d'où cela vient) et `verifdiag/diff/<NOM>.diff` (les lignes « + » sont nouvelles, les « - » remplacées).
2. Lis chaque ajout **dans sa leçon entière** (`<NOM>.source.html`). Contrôle : le fait, la date, la citation, le numéro et le degré d'autorité sont dans le cours cité (`cours/NN/*.txt`) ; la doctrine est juste et ses conditions sont là ; le verset est exact ; rien n'est déjà dit ailleurs dans l'initiation ; la phrase d'avant et celle d'après s'enchaînent ; un débutant comprend du premier coup ; aucune ligne remplacée n'a perdu une nuance. Un point qui n'est pas dans les cours se vérifie à la source (WebSearch, vatican.va d'abord) ou se retire.
3. Corrige toi-même dans `<NOM>.source.html`, le moins possible ; retire un ajout inutile ou répété. Apostrophes droites, versets `{Référence|texte}` avec un espace avant « { », pas de tiret long. Si tu écris une phrase, passe-la par la skill humaniser (outil Skill, `anthropic-skills:humaniser`).
4. `python3 /home/claude/abreges/assembler.py <NOM>` doit passer.
5. Ajoute au bas de `verifdiag/<NOM>.md` une section `## Relecture` : ce que tu as corrigé et pourquoi, ou `rien à corriger`.
Rien d'autre à modifier, rien sur GitHub, aucun agent. Réponse finale : une ou deux lignes par initiation, fautes de sens d'abord.
