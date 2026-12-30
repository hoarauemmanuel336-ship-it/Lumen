# Relire les corrections d'ancrage

Des agents ont vérifié que, dans les initiations du site catholique Lumen (cours d'entrée, pour des débutants), chaque encadré, exemple et exercice s'appuie sur ce que la leçon a déjà dit, et ils ont réparé les endroits qui supposaient connu ce qui ne l'était pas (`ANCRAGE.md`, à lire d'abord, avec `CLARTE.md` pour le ton). Tu n'as écrit aucune de ces corrections. 

Tes initiations : `python3 /home/claude/abreges/ancrage/file.py prendre-relire` te donne les tiennes (trois au plus ; `RIEN` : tu t'arrêtes). Après chacune : `python3 /home/claude/abreges/ancrage/file.py relu <NOM>`. Une seule prise par agent.

Pour chaque `<NOM>` :
1. Lis `ancrage/<NOM>.md` et le différentiel : `diff ancrage/avant/<NOM>.source.html <NOM>.source.html`. Les lignes `>` sont nouvelles, les `<` remplacées.
2. Lis chaque changement **dans sa leçon entière**. Contrôle : le fait, la date, la citation, le verset et le degré d'autorité sont dans les cours (`cours/NN/*.txt`) ou dans la Chérubin (`/home/claude/relais-images/ia/skills/bible/cherubin`) ; un fait que les cours ne donnent pas se vérifie à une source sérieuse (WebSearch, vatican.va d'abord) ou se retire ; la doctrine est juste, avec ses conditions ; rien n'est dit deux fois ; la phrase d'avant et celle d'après s'enchaînent ; un encadré déplacé est mieux à sa nouvelle place ; aucune ligne remplacée n'a perdu une nuance ; la correction était utile (sinon, remets l'ancien texte).
3. Tranche chaque ligne `DOUTE :` du compte rendu.
4. Corrige toi-même dans `<NOM>.source.html`, le moins possible. Apostrophes droites, versets `{Référence|texte}` avec un espace avant « { », pas de tiret long, aucun renvoi.
5. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`) et passe-la sur toutes les lignes nouvelles du différentiel : ne retouche qu'une phrase artificielle, lourde ou maladroite, sans changer le sens.
6. `python3 /home/claude/abreges/assembler.py <NOM>` doit passer.
7. Ajoute au bas de `ancrage/<NOM>.md` une section `## Relecture` : ce que tu as corrigé et pourquoi, ou `rien à corriger`. Si une erreur de fond est dans le cours lui-même, une ligne qui commence par `COURS :`, avec la preuve ; tu ne touches pas au cours.
Rien d'autre à modifier, rien sur GitHub, aucun agent. Réponse finale : une ligne par initiation, fautes de sens d'abord.
