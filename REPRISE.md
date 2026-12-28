# Reprendre le travail sur les initiations

À lire en entier par l'IA qui reprend, depuis n'importe quel compte Claude. Emmanuel lui dira par exemple : « reprends le travail sur les initiations, la branche travail/initiations du dépôt Lumen ».

## De quoi il s'agit
Étude, sur le site Lumen, range par thème 173 paires « diagramme et vidéo ». Chacune a un cours qui en reprend le contenu au format des cours normaux. Il est en ligne sous le nom d'« Abrégé » depuis le 28 décembre 2026 ; il s'appellera **« Initiation »** (choix d'Emmanuel). Emmanuel en a lu un et a buté (« je n'ai pas compris ») : la première version était trop serrée. On la reprend entièrement.

Ce qu'Emmanuel a dit, et qui commande tout :
- « il faut garder le ton et le style des cours normaux » ;
- fixer une longueur, un nombre de leçons ou de mots « n'est pas notre façon de faire » (dit deux fois) : **aucune limite**, la matière décide ;
- il craint qu'il manque des choses, non qu'il y en ait trop ;
- « n'oublie pas de faire passer humaniser à la toute fin » ;
- toute erreur trouvée se corrige aussi dans le cours et le diagramme, et s'inscrit pour l'audio (`documentation/audios-a-corriger.md`) ;
- à l'envoi, ne rien écraser : un abrégé, un diagramme et un audio peuvent porter le même nom ;
- 32 agents au plus en même temps ; **rien sur le site ni au coffre sans son accord** (« dépose-le »).

## Les étapes, et où l'on en est
`python3 file.py etat` dit l'état de chaque initiation.
1. **Clarté** (`CLARTE.md`, puis `VERIFCLAIR.md`) : lire comme un débutant, réécrire ce qui ne se comprend pas, faire vérifier. FAIT pour les 173 et posé dans les `.source.html` (détail dans `clair/`).
2. **Compléter** (`MANQUE.md`) : comparer au diagramme et au plan des cours, remettre ce qui manque, jusqu'à des leçons entières. États `ouvert` → `completer…` → `complete`.
3. **Relire** (`RELIRE.md`) : par un agent qui n'a pas écrit, avec la liste des erreurs déjà corrigées dans les cours. `complete` → `relire…` → `relu`.
4. **Humaniser** (`HUMANISER.md`), en tout dernier. `relu` → `humaniser…` → `humanise`.
5. **Contrôle de l'IA principale** : lire plusieurs initiations en entier, dans des blocs différents ; assembler les 173 ; essayer dans un navigateur, ordinateur et téléphone (aucun débordement, tableaux compris, celui de `80-la-loi` d'abord).
6. **Les cours** : corriger ce que disent les `clair/*.erreurs.md` (cours et diagrammes), avec les outils `verifcorr.py`, `sources.py`, `assemblecours.py`, puis relire.
7. **Le site** : « Initiation » à la place d'« Abrégé » (bouton et page des vues dans `pages/etude.js`, page des nouveautés, `documentation/abreges.md`, `CLAUDE.md` ; les noms de fichiers et le dossier `/parcours/abreges/` ne changent pas). Captures ordinateur et téléphone à Emmanuel, exemples avant/après, et **son accord**.
8. **L'envoi** : `documentation/abreges.md` (dépôt Lumen), « Envoyer au coffre ». Un seul fichier d'essai d'abord (`48-la-passion`, dont le nom existe en cours, diagramme et audio), le reprendre et comparer, puis les lots (`envoyer.py`), puis tout reprendre et comparer (`reprendre.py`), puis `main`, puis regarder le site.
9. Ensuite seulement : la passe sur les textes récents de Rome absents des cours (accord donné sur le principe ; liste dans `SUIVI.md`).

Pour lancer des agents, une ligne suffit : « Lis en entier /home/claude/abreges/MANQUE.md et applique-la, en prenant tes initiations dans la file (trois au plus). Réponse finale : trois lignes au plus par initiation. » De même avec `RELIRE.md` (deux lignes) et `HUMANISER.md` (une ligne). Quand un agent s'arrête avant la fin, son initiation reste en `completer…` : la relire (`git log`, `git diff`), puis la remettre en `ouvert` dans `manque/file.json`.

## Installer
Il faut l'accès au dépôt public `hoarauemmanuel336-ship-it/Lumen` (en écriture pour sauvegarder et envoyer) et au dépôt privé `relais-images` (les skills). Puis :
```
git clone https://github.com/hoarauemmanuel336-ship-it/Lumen /home/claude/lumen
git clone -b travail/initiations https://github.com/hoarauemmanuel336-ship-it/Lumen /home/claude/abreges
bash /home/claude/abreges/installer.sh
```
`installer.sh` télécharge les textes des cours et des diagrammes (version « donnees-initiations » du dépôt Lumen), retrouve les trois skills (cours-html, humaniser, bible) sur le compte ou dans relais-images (`ia/skills/`, à cloner dans `/home/claude/relais-images`), et vérifie que l'outil d'assemblage marche. Tous les chemins sont écrits pour `/home/claude/abreges`.

Si la version « donnees-initiations » manque, les textes se refont : reprendre au coffre les cours et les diagrammes (`demander.sh`), puis `matiere.py` sur chaque fichier reçu et `planpaire.py` (la répartition des cours entre les paires est dans `parcours/diagrammes.json` et `documentation/diagrammes-videos.md`).

## Sauvegarder
`bash sauver-tout.sh` pousse tout le travail sur la branche `travail/initiations` (elle ne se fusionne jamais dans `main` et ne reconstruit pas le site). À faire souvent.

## Les fichiers
- `<NOM>.source.html` : la source de chaque initiation ; `assembler.py NOM` compare chaque verset à la Chérubin, contrôle la structure et fabrique la page.
- `clair/` : réécritures de clarté et leur vérification ; `*.erreurs.md`, les erreurs de fond trouvées ; `*.charge.md`, des propositions d'alléger, **à ne pas suivre** (Emmanuel craint le manque).
- `manque/` : ce qui manquait, ce qui a été ajouté ou laissé aux cours ; `file.json`, la file.
- `corr/`, `corrections-par-cours/` : les 1 300 corrections déjà faites aux cours et aux diagrammes, en ligne.
- `CONSIGNE.md`, `RELECTURE.md`, `MISSION.md`, `CONTROLE.md` : les consignes de la première version. `SUIVI.md` : le journal.
- L'étiquette `initiations-avant` marque la version en ligne aujourd'hui : `git diff initiations-avant -- NOM.source.html` montre tout ce qui a changé.
