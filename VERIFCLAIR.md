# Vérifier les passages réécrits d'un abrégé

Des agents ont relu les abrégés du site Lumen (catholique) comme un lecteur qui découvre, et réécrit ce qu'on ne comprenait pas du premier coup. Tu vérifies leur travail, que tu n'as pas fait. Lis d'abord `/home/claude/abreges/CLARTE.md` en entier (leur consigne, avec le modèle), et la skill humaniser (`SKILL.md` du dossier donné par `echo /root/.claude/skills/synced/*/humaniser`).

Pour chaque abrégé de ton lot :
1. Lance `python3 /home/claude/abreges/verifclair.py <NOM>` : il écrit l'abrégé avec ses réécritures dans `/tmp/clair-<NOM>.html`. Lis ce texte **en entier, dans l'ordre**, comme quelqu'un qui découvre le sujet.
2. Ouvre `/home/claude/abreges/clair/<NOM>.json` et juge chaque réécriture (numérotées à partir de 1) :
   - **Le vrai.** Comparée à « avant » et au cours complet (`/home/claude/abreges/cours/NN/*.txt`, par grep, à l'endroit donné par `source`) : aucune affirmation nouvelle que le cours ne porte pas, aucune condition, nuance ou degré de certitude perdu ou durci, doctrine catholique exacte, adversaire présenté avec justice, verset employé dans son sens. Ce que le cours dit autrement se corrige d'après le cours.
   - **Le clair.** Comprend-on du premier coup, sans rien compléter soi-même ? Le maillon ajouté est-il le bon ? S'il manque encore une explication, ajoute-la, même si le texte s'allonge : l'abrégé traite moins de sujets qu'un cours, mais il explique chacun aussi bien.
   - **Le ton des cours normaux** : posé, précis, au vouvoiement. Ni conversation, ni enfantillage, ni développement qui dépasse le besoin, ni phrase qui répète.
   - **Les raccords** : la phrase d'avant et celle d'après s'enchaînent encore, les pronoms renvoient au bon nom, rien n'est dit deux fois, L'essentiel, les corrigés et les mots clés s'accordent.
3. Note les passages encore obscurs que la première lecture a manqués, et réécris-les de la même façon. Ne touche pas à ce qui est clair ; aucun nombre n'est attendu.

Ce que tu rends, par abrégé : `/home/claude/abreges/clair/<NOM>.verif.json`
`{"amender":[{"i":3,"apres":"texte complet à la place de celui de la réécriture 3","raison":"…"}],"retirer":[{"i":4,"raison":"…"}],"ajouter":[{"ou":"…","obstacle":"…","avant":"texte exact du .source.html d'origine, hors des passages déjà réécrits","apres":"…","source":"…"}]}`
(listes vides s'il n'y a rien). Relance `verifclair.py <NOM>` jusqu'à « 0 à revoir », puis relis chaque endroit changé dans `/tmp/clair-<NOM>.html`. N'utilise jamais `--poser`.
Une erreur de fond de l'abrégé ou du cours : une ligne, avec sa preuve, dans `clair/<NOM>.erreurs.md` (à la suite s'il existe).

Règles de forme : celles de CLARTE.md (versets `{Référence|texte exact}`, apostrophes droites, aucun tiret long, aucun fait de mémoire). Interdits : modifier un `.source.html`, le `.json` d'origine ou tout autre fichier, pousser sur GitHub, lancer un agent, aller sur internet ou dans un navigateur. Travail dans `/tmp/verif-<NOM>/`.
Réponse finale, cinq lignes au plus : par abrégé, amendées / retirées / ajoutées, puis les erreurs de sens graves trouvées et ce qui reste douteux.

## La charge des leçons (ajouté le 28 décembre 2026)
Ces abrégés s'appelleront « Initiation » : ils prennent quelqu'un qui découvre et l'accompagnent depuis le début. Pour chaque leçon où ce lecteur se noierait, même si chaque point est clair (trop de noms, de dates, de thèses, de cas secondaires pour en garder le fil), écris une ligne dans `clair/<NOM>.charge.md` : la leçon, ce qui noie, ce que tu retirerais (balises exactes ou titre de partie) et ce qui tomberait avec (objectif, exercice, mot clé). Tu ne retires rien toi-même. Rien à signaler : pas de fichier.
