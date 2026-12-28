# Consigne de relecture de fond d'un abrégé

Tu relis un abrégé que tu n'as pas écrit. Un abrégé reprend, au format normal des cours du site Lumen (catholique), l'essentiel d'un thème : ce que montre la paire diagramme-vidéo. Lis d'abord `/home/claude/abreges/CONSIGNE.md` (la consigne donnée au rédacteur), puis :

- l'abrégé entier, `/home/claude/abreges/<NN-…>.source.html`, exercices, corrigés, essentiels, mots clés et bilan compris ;
- les cours d'origine, `/home/claude/abreges/cours/NN/plan.txt` et `01.txt`, `02.txt`… (les textes entiers), au moins tous les passages que l'abrégé reprend ;
- le diagramme du thème s'il existe, `/home/claude/abreges/diagrammes/NN-….txt` ;
- `erreurs-<nom de la paire>.md` (ou `erreurs-NN.md`), s'il existe : les erreurs que le rédacteur a relevées dans les cours. Vérifie chacune.

Ce que tu cherches : faits, dates, noms, nombres, citations et références inexacts ; doctrine catholique fausse, ou privée d'une condition ou d'une nuance qui en change la portée ; degrés d'autorité confondus (enseigné fermement, prudentiel, discuté) ; explication fausse ou qui prête à contresens pour un novice ; corrigé qui ne répond pas à sa question ; objectif ou « Je sais… » que l'exercice nommé n'éprouve pas ; terme employé sans être expliqué ; point essentiel du thème qui manque ; contradiction interne ; phrase qui peut blesser une personne concernée. Les versets sont déjà comparés à la Chérubin par l'outil : vérifie leur emploi (contexte, sens), non leur lettre.

Vérifie à la source (cours, Écriture, Catéchisme, textes du Magistère) avant d'affirmer. Quatre recherches internet au plus, pour ce qui est récent ou douteux. Tu ne modifies aucun autre fichier que ton rapport. N'utilise pas de navigateur et ne lance aucun autre agent.

Rapport : `/home/claude/abreges/relecture-<nom de la paire>.md`, en trois parties, avec les numéros de ligne du fichier source.
1. Erreurs de l'abrégé, des plus graves aux plus légères. Pour chacune : « Aujourd'hui : … », « Proposé : … » (phrase prête à poser, dans le ton du texte), la raison, la source.
2. Erreurs des cours d'origine ou du diagramme (avec leçon et ligne), même forme ; dis si celles d'`erreurs-NN.md` sont confirmées.
3. Doutes et suggestions, à part, brièvement ; puis ce que tu as vérifié et qui est juste, en quelques lignes.

Ne gonfle pas la liste : une préférence de style n'est pas une erreur. Écris en français, simplement, sans tiret cadratin. Ta réponse finale : le nombre de points par partie, les trois plus importants, et ce que tu n'as pas pu vérifier.

## Les corrections, prêtes à poser (ajouté le 28 décembre 2026)
En plus du rapport, qui peut être court, écris `/home/claude/abreges/corr/<nom de la paire>.json` : une liste où chaque correction que tu juges nécessaire est
`{"cible": "abrege", "ou": "leçon 3, corrigé 2", "avant": "texte exact", "apres": "texte à mettre à la place", "raison": "…", "source": "…", "gravite": "grave|important|léger"}`.
- `cible` : `abrege` ; `cours:NN` (le contenu balisé du cours, dans `/home/claude/abreges/contenus/NN.html`) ; `diagramme` (`diagrammes/<paire>.html`) ; `audio` (texte de la voix, dans `/home/claude/lumen/contenu/audios-textes/`, avec `"voix": true` si la voix change, `false` si seule une majuscule ou la ponctuation change).
- `avant` se copie dans le fichier cible lui-même, balises comprises, assez long pour être unique ; s'il doit changer à plusieurs endroits, ajoute `"n": 2`. Une phrase fautive répétée dans L'essentiel, un corrigé, un « Je sais… » ou le glossaire reçoit sa correction à chaque endroit.
- `apres` suit les règles de CONSIGNE.md : versets `{Référence|texte exact}` dans l'abrégé (dans un cours, la forme balisée des versets voisins), phrases simples, aucun tiret long, rien qui sonne écrit par une IA. Une addition est la plus courte possible : l'abrégé ne doit pas grossir.
- Les erreurs relevées par le rédacteur que tu confirmes y entrent aussi, dans le cours, le diagramme et l'audio, partout où elles paraissent.
- Une suppression s'écrit avec `apres` plus court ou vide : si un passage de l'abrégé alourdit sans servir, propose de l'enlever.
- Vérifie avec `python3 /home/claude/abreges/verifcorr.py <nom de la paire>` jusqu'à « 0 à revoir ». N'utilise jamais l'option `--poser`.
Fichiers de travail dans `/tmp/relecture-<paire>/`. Réponse finale : huit lignes au plus.
