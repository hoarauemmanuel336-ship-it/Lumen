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
**Au 28 déc. 2026, 23 h 50 (compte 2) : étapes 1 à 8 FAITES. Les 173 initiations, 41 fichiers de cours et 5 diagrammes corrigés sont au coffre (repris et comparés : identiques), le site est déposé sur `main` et regardé en ligne. Reste l'étape 9 (textes récents de Rome) et les points à décider : `documentation/cours-a-corriger.md` du dépôt Lumen, main.**
`python3 file.py etat` dit l'état de chaque initiation.
1. **Clarté** (`CLARTE.md`, puis `VERIFCLAIR.md`) : lire comme un débutant, réécrire ce qui ne se comprend pas, faire vérifier. FAIT pour les 173 et posé dans les `.source.html` (détail dans `clair/`).
2. **Compléter** (`MANQUE.md`) : comparer au diagramme et au plan des cours, remettre ce qui manque, jusqu'à des leçons entières. États `ouvert` → `completer…` → `complete`.
3. **Relire** (`RELIRE.md`) : par un agent qui n'a pas écrit, avec la liste des erreurs déjà corrigées dans les cours. `complete` → `relire…` → `relu`.
4. **Humaniser** (`HUMANISER.md`), en tout dernier. `relu` → `humaniser…` → `humanise`.
5. **Contrôle de l'IA principale** : lire plusieurs initiations en entier, dans des blocs différents ; assembler les 173 ; essayer dans un navigateur, ordinateur et téléphone (aucun débordement, tableaux compris, celui de `80-la-loi` d'abord).
6. **Les cours** : corriger ce que dit `documentation/cours-a-corriger.md` du dépôt Lumen (main), après y avoir reporté `A-REPORTER.md` et ce qui est nouveau dans les `clair/*.erreurs.md` (cours et diagrammes), avec les outils `verifcorr.py`, `sources.py`, `assemblecours.py`, puis relire.
7. **Le site** : « Initiation » à la place d'« Abrégé » (bouton et page des vues dans `pages/etude.js`, page des nouveautés, `documentation/abreges.md`, `CLAUDE.md` ; les noms de fichiers et le dossier `/parcours/abreges/` ne changent pas). Captures ordinateur et téléphone à Emmanuel, exemples avant/après, et **son accord**.
8. **L'envoi** : `documentation/abreges.md` (dépôt Lumen), « Envoyer au coffre ». Un seul fichier d'essai d'abord (`48-la-passion`, dont le nom existe en cours, diagramme et audio), le reprendre et comparer, puis les lots (`envoyer.py`), puis tout reprendre et comparer (`reprendre.py`), puis `main`, puis regarder le site.
9. Ensuite seulement : la passe sur les textes récents de Rome absents des cours (accord donné sur le principe ; liste dans `SUIVI.md`).

Pour lancer des agents, une ligne suffit : « Lis en entier /home/claude/abreges/MANQUE.md et applique-la, en prenant tes initiations dans la file (trois au plus). Réponse finale : trois lignes au plus par initiation. » De même avec `RELIRE.md` (deux lignes) et `HUMANISER.md` (une ligne). Quand un agent s'arrête avant la fin, son initiation reste en `completer…` : la relire (`git log`, `git diff`), puis la remettre en `ouvert` dans `manque/file.json`.

## Conduire le travail, au quotidien
- Garder jusqu'à 32 agents en marche : à chaque agent qui finit, en relancer un. Environ un sur cinq en relecture (`RELIRE.md`), les autres à compléter (`MANQUE.md`) tant qu'il reste des `ouvert` ; puis tout le monde à la relecture, puis à humaniser.
- Un agent dit dans son rapport ce qui mérite d'être relu de près : si `manque/<NOM>.relire.txt` n'existe pas, l'y mettre (`./noter.sh NOM "points"`). Le relecteur le lit.
- Lire soi-même, de temps en temps, une leçon ajoutée : a-t-elle le ton des cours, explique-t-elle vraiment ?
- Un désaccord entre deux cours se tranche d'après `corrections-par-cours/`, puis à la source, et le degré retenu s'écrit dans les `.note.txt` des initiations concernées. Tranché : l'impossibilité pour le Christ de pécher est « proche de la foi ».
- `bash sauver-tout.sh` toutes les dix minutes environ. Un seul compte à la fois travaille sur la branche.
- Parler à Emmanuel en langage courant, brièvement, sans noms de fichiers ; ne le déranger que pour une vraie décision.

## Installer
Il faut l'accès au dépôt public `hoarauemmanuel336-ship-it/Lumen` (en écriture pour sauvegarder et envoyer) et au dépôt privé `relais-images` (les skills). Puis :
```
git clone https://github.com/hoarauemmanuel336-ship-it/Lumen /home/claude/lumen
git clone -b travail/initiations https://github.com/hoarauemmanuel336-ship-it/Lumen /home/claude/abreges
bash /home/claude/abreges/installer.sh
```
`installer.sh` déplie les textes des cours et des diagrammes, corrigés (`textes-des-cours.tar.xz`, dans cette branche), retrouve les trois skills (cours-html, humaniser, bible) sur le compte ou dans relais-images (`ia/skills/`, à cloner dans `/home/claude/relais-images`), et vérifie que l'outil d'assemblage marche. Tous les chemins sont écrits pour `/home/claude/abreges`.

Si cette archive manque, les textes se refont : reprendre au coffre les cours et les diagrammes (`demander.sh`), puis `matiere.py` sur chaque fichier reçu et `planpaire.py` (la répartition des cours entre les paires est dans `parcours/diagrammes.json` et `documentation/diagrammes-videos.md`).

## Sauvegarder
`bash sauver-tout.sh` pousse tout le travail sur la branche `travail/initiations` (elle ne se fusionne jamais dans `main` et ne reconstruit pas le site). À faire souvent.

## Les fichiers
- `<NOM>.source.html` : la source de chaque initiation ; `assembler.py NOM` compare chaque verset à la Chérubin, contrôle la structure et fabrique la page.
- `clair/` : réécritures de clarté et leur vérification ; `*.erreurs.md`, les erreurs de fond trouvées ; `*.charge.md`, des propositions d'alléger, **à ne pas suivre** (Emmanuel craint le manque).
- `manque/` : ce qui manquait, ce qui a été ajouté ou laissé aux cours ; `file.json`, la file.
- `corr/`, `corrections-par-cours/` : les 1 300 corrections déjà faites aux cours et aux diagrammes, en ligne.
- `CONSIGNE.md`, `RELECTURE.md`, `MISSION.md`, `CONTROLE.md` : les consignes de la première version. `SUIVI.md` : le journal.
- Le dépôt local `70a468b` marque la version en ligne aujourd'hui : `git diff 70a468b -- NOM.source.html` montre tout ce qui a changé.


## 29 déc. 2026 (compte 2) : les 40 initiations sans trace de comparaison avec leur diagramme
Comparées (`verifdiag/<NOM>.md`), 192 petits ajouts, relus par d'autres agents, passés par humaniser, assemblés, mesurés à l'écran. `verifdiag/liste.txt` donne les 40. Avec elles, 11 diagrammes et 5 cours corrigés (`corr7/journal.json`, fichiers dans `corr7/poses.tar.xz`, faits à partir des versions en ligne du 29 au matin). **En ligne depuis le 29 déc. 2026 au matin (envoyées, reprises et comparées : identiques ; sommaire sur `main`).**


## 30 déc. 2026 (compte 2) : les encadrés, exemples et exercices qui s'appuyaient sur ce que la leçon ne disait pas
Emmanuel a trouvé un encadré sur les nourrissons des Amalécites que la leçon n'annonçait pas. Les 173 initiations ont été relues sur ce point (`ANCRAGE.md`, un agent par initiation), puis les corrections relues par d'autres agents et passées par humaniser (`RELIREANCRAGE.md`) : 2 648 corrections, comptes rendus dans `ancrage/<NOM>.md`, versions d'avant dans `ancrage/avant/`. 173 assemblées, 346 mesures d'écran sans débordement. Avec elles, 13 cours et 2 diagrammes corrigés (`corr9/corr9.py`, `corr9/journal.json`, à partir des versions en ligne du 30 déc.). **Pas encore en ligne : attend l'accord d'Emmanuel.** Avant l'envoi : les 173 initiations en ligne étaient identiques à la branche le 30 déc. à 15 h.


## 30 décembre, soir : neuf modèles de leçons, un par genre (rien en ligne)
Emmanuel trouve que les initiations résument pour quelqu'un qui connaît déjà (« on s'y perd si on n'a pas déjà lu la Bible, il y a des trous »). Il a refusé trois modèles pour tout (« ce n'est pas les mêmes genres de cours ») et dit oui à un modèle par genre.
- Consignes : `MODELES.md` (écrire), `RELIREMODELE.md` (relire : d'abord comme un débutant, puis vérifier). Les neuf modèles : `modeles/<GENRE>.lecon.html`, leurs principes et leur relecture dans `modeles/<GENRE>.md`, contrôle par `modeles/verifier.py <GENRE>`, page de comparaison par `modeles/page.py`.
- Ils sont environ quatre fois plus longs que les leçons actuelles : la longueur voulue est à décider par Emmanuel avant de reprendre les 173.
- Aucun `.source.html` n'est changé. Après son avis, genre par genre : juger chaque leçon d'après le modèle de son genre, garder celles qui sont déjà bonnes, reprendre les autres, puis renuméroter (introduction, prérequis, bilan) et inscrire les principes dans `documentation/abreges.md`.
- Attendent toujours son accord : la mise en ligne des 173 initiations corrigées (encadrés), de 13 cours, de 2 diagrammes et de la règle du guide (dépôt local 9122901 de `site-init`).
- Réponse d'Emmanuel sur la mise en ligne (30 déc., 15 h 34) : « on mettra tout en ligne, en même temps ». Les corrections des encadrés, les 13 cours, les 2 diagrammes et la règle du guide attendent donc les leçons refaites, et partiront avec elles, sur son « dépose-le ». Avant l'envoi : comparer de nouveau avec les versions en ligne (elles auront pu bouger), refaire les 13 cours et 2 diagrammes à partir d'elles si besoin (`corr9/corr9.py`).
- Son avis sur les neuf modèles et leur longueur est attendu avant de reprendre les 173.
