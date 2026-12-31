# Reprendre le travail sur les initiations

À lire en entier par l'IA qui reprend, depuis n'importe quel compte Claude. Emmanuel lui dira par exemple : « reprends le travail sur les initiations, la branche travail/initiations du dépôt Lumen ».

# OÙ L'ON EN EST (31 décembre 2026, après-midi) : TOUT EST FAIT, IL NE RESTE QUE LE « DÉPOSE-LE » D'EMMANUEL
Les 173 initiations sont cherchées, réparées, relues par un autre agent, passées par humaniser (chaque phrase ajoutée ou changée ; le texte entier des 27 de `fils/humfin/entieres.txt`), vérifiées, assemblées et mesurées à l'écran (8 014 pages, téléphone et ordinateur, sans débordement ni erreur). Rien n'est en ligne.
**Attendent sa réponse** : son « dépose-le », et les points de `fils/A-DECIDER.md` (deux fils encore ouverts : la mort du fils Calas, l'évêque du Texas ; phrases prêtes).
**À l'envoi** : (1) s'il accepte des phrases en plus, les poser, `verifier.py`, `assembler.py` ; (2) reprendre au coffre les initiations en ligne et vérifier qu'elles sont encore celles de 6628505 assemblé, sinon reporter le changement ; (3) vider `poses/cours` et `poses/diagrammes`, y copier `corr11/poses/cours/*` (3 cours ; à refaire sur un autre compte : `demander.sh fils "32 55 68"` puis `python3 corr11/corr11.py DOSSIER`) ; (4) appliquer `site-fils.patch` sur la branche locale `site-initiations`, remise d'abord sur `main` (guide des initiations et sommaire des cours, que la branche d'envoi doit porter) ; (5) suivre « Finir et mettre en ligne », étapes 6 à 8 ; `envois.json` est à jour (173 initiations, 3 cours, aucun diagramme). Aucun audio n'est touché. Les leçons gardent leurs numéros : les coches et la place de lecture restent.

Ce qui suit est la consigne du travail, gardée comme mémoire.

# LE TRAVAIL DU 31 DÉCEMBRE 2026 : REFERMER LES FILS LAISSÉS OUVERTS

**Pourquoi.** Les 173 initiations récrites sont en ligne depuis le 30 décembre 2026 au soir. En lisant « La royauté », Emmanuel a remarqué qu'une mission est annoncée (Élie doit donner l'onction à deux rois) et que le lecteur n'apprend jamais la suite. Dix initiations de tous les genres ont été vérifiées : neuf portaient le défaut (20 fils gênants, 45 légers ; `fils/*.md`), en doctrine et en philosophie autant que dans les récits. Emmanuel a dit oui pour **chercher et corriger ces fils dans les 173, sans rien mettre en ligne**.

**La méthode est écrite :**
| Fichier | Ce qu'il contient |
|---|---|
| `FILS.md` | la consigne de celui qui cherche et répare |
| `RELIREFILS.md` | la consigne du relecteur, qui n'a pas écrit, et le passage par humaniser |
| `fils/<NOM>.md` | le compte rendu de chaque initiation ; dix existent déjà (recherche faite, rien de réparé encore) |
| `fils/file.py` | la file : `python3 fils/file.py etat` dit l'avancement ; `rouvrir NOM` et `rerelire NOM` remettent en route ce qu'un agent arrêté a laissé |

**Les étapes :**
1. Installer (plus bas, « Installer »). Un seul compte à la fois travaille sur cette branche.
2. Lancer un agent par initiation, 32 en marche au plus : « Lis en entier /home/claude/abreges/FILS.md et applique-la. Prends ton initiation dans la file (une seule). » À mesure qu'il y a des `fait`, un autre agent pour chacune : « Lis en entier /home/claude/abreges/RELIREFILS.md et applique-la (une seule initiation). » Chaque pas se sauvegarde sur GitHub.
3. L'IA principale lit elle-même des réparations dans chaque bloc, dans leur leçon, et la leçon entière autour : la suite arrive-t-elle, le texte reste-t-il aussi simple ? Ce qu'elle apprend s'ajoute aux deux consignes. Une réparation faible repart par `rouvrir` ou `rerelire`.
4. Les erreurs trouvées dans les cours et les diagrammes (`grep -h "^COURS :\|^DIAGRAMME :" fils/*.md`) se vérifient et se corrigent sur les versions en ligne reprises au coffre (modèle : `corr10/corr10.py`), et s'inscrivent pour l'audio du même sujet quand il dit la même chose (`documentation/audios-a-corriger.md`, dépôt Lumen).
5. Assembler les 173, les mesurer à l'écran (« Finir et mettre en ligne », étape 1), puis montrer à Emmanuel un bilan court et de vrais avant / après. **Rien ne part en ligne sans son « dépose-le ».**
6. L'envoi : « Finir et mettre en ligne », étapes 6 à 8. Seules partent les initiations changées (`git diff --name-only 6628505 -- '*.source.html'`), à lister dans `envois.json`. Les leçons gardent leurs numéros : les coches et la place de lecture des lecteurs restent. Dans le dépôt Lumen, ajouter alors à la documentation des initiations (`documentation/abreges.md`) la règle « ce qui est annoncé trouve sa suite », tirée de `FILS.md`.

**Où l'on en est** : la file est prête, aucune réparation n'est posée. Les textes de travail des cours et des diagrammes sont à jour de ce qui est en ligne.

**Ne pas oublier** : lui parler en français, en langage courant, brièvement, sans noms de fichiers ; lui répondre aussitôt quand il écrit pendant le travail ; ne le déranger que pour une vraie décision.

---

# CE QUI EST FAIT ET EN LIGNE : LA REFONTE (30 décembre 2026)

Cette partie et les suivantes servent de mode d'emploi et de mémoire.

**Ce qui se fait.** Les 173 initiations sont en ligne et justes, mais elles résument pour quelqu'un qui connaît déjà (Emmanuel : « on s'y perd si on n'a pas déjà lu la Bible, il y a des trous »). On les reprend toutes pour qu'un débutant les suive. Emmanuel a dit oui à la méthode des neuf modèles, un par genre, ramenés **autour du double de la longueur actuelle** (« okay fais ça »), et veut que **tout parte en ligne en même temps, à la fin** (« on mettra tout en ligne, en même temps »), sur son « dépose-le ».

**La méthode est écrite, il n'y a rien à réinventer :**
| Fichier | Ce qu'il contient |
|---|---|
| `REFONTE.md` | la consigne de celui qui récrit une initiation : le lecteur, le diagnostic, **comment combler les trous**, **comment faire les encadrés « Attention », les exemples et les exercices**, la longueur, les sources, l'accord des leçons entre elles |
| `RELIREREFONTE.md` | la consigne du relecteur : d'abord comme un débutant, sans aucune source, puis comme vérificateur |
| `modeles/<GENRE>.lecon.html` et `.md` | les neuf leçons modèles et les principes de chaque genre (`modeles/longs/` : leur première version, quatre fois plus longue ; `RACCOURCIR.md` : comment on les a ramenées à la mesure) |
| `ANCRAGE.md`, `RELIREANCRAGE.md`, `ancrage/<NOM>.md` | la vérification des encadrés, exemples et exercices, **faite** pour les 173 (2 648 corrections) et déjà posée dans les `.source.html` ; la refonte part de là et garde ces corrections |

**L'avancement** : `python3 refonte/file.py etat`. Chaque initiation va de `ouvert` à `en cours`, `fait`, `en relecture`, `relu`, `posé`. Ce qui est écrit est dans `refonte/<NOM>.source.html` (fini ou en cours), son compte rendu dans `refonte/<NOM>.md`. Les fichiers `<NOM>.source.html` de la racine restent la version d'avant la refonte jusqu'à `posé`. Toute la branche avant la refonte : `git show 5a42e08:<NOM>.source.html`.

**Continuer.** Installer (plus bas), puis :
1. Ce qui est `en cours` ou `en relecture` sans agent vivant (le cas après un changement de compte) : `python3 refonte/file.py rouvrir <NOM>` si c'était l'écriture (l'agent suivant garde ce qui est déjà écrit), `rerelire <NOM>` si c'était la relecture.
2. Lancer un agent par initiation, 32 en marche au plus : « Lis en entier /home/claude/abreges/REFONTE.md et applique-la. Prends ton initiation dans la file (une seule). » À mesure qu'il y a des `fait`, un autre agent chacune : « Lis en entier /home/claude/abreges/RELIREREFONTE.md et applique-la (une seule initiation). »
3. L'IA principale lit elle-même des leçons entières dans chaque bloc : se suivent-elles sans rien savoir ? les encadrés tombent-ils juste ? la longueur reste-t-elle autour du double ? Ce qu'elle apprend s'ajoute aux deux consignes. Une initiation faible repart par `rouvrir` ou `rerelire`, avec une ligne dans `refonte/<NOM>.md` qui dit pourquoi.
4. La sauvegarde sur GitHub se fait à chaque pas de la file (`prendre`, `fini`, `prendre-relire`, `relu`) ; `bash sauver-tout.sh` après chaque pose et chaque autre travail.
5. Quand elles sont `relu` : `bash refonte/poser.sh NOM…`.

**LA REFONTE EST EN LIGNE DEPUIS LE 30 DÉCEMBRE 2026, 21 H**, sur l'accord d'Emmanuel : 173 initiations, 33 cours et 15 diagrammes repris au coffre et comparés, identiques ; site déposé sur `main` (20918fa), robot réussi. Il n'y a plus rien à écrire ni à envoyer : les étapes ci-dessous restent comme mode d'emploi. À retenir pour un envoi de cours : la branche d'envoi doit porter le sommaire des cours déjà refait, sinon le robot la refuse.

**AU 30 DÉCEMBRE 2026, 21 H : LES 173 SONT ÉCRITES, RELUES, POSÉES, ASSEMBLÉES ET MESURÉES À L'ÉCRAN** (8 014 pages, téléphone et ordinateur, sans débordement ni erreur). Les étapes 1 à 4 ci-dessous sont faites : les corrections des cours et diagrammes sont dans `corr10/corr10.py` (33 cours, 15 diagrammes, celles de corr9 comprises ; `corr10/depart/` = versions en ligne reprises au coffre + `corr9/poses`, à refaire par `demander.sh` sur un autre compte, puis `python3 corr10/corr10.py`), les changements du site (mémoire de lecture, nouveautés, sommaire, documentation, audios) dans `site-refonte.patch`, à appliquer sur `main`. **Il ne reste que le « dépose-le » d'Emmanuel**, puis les étapes 6 à 8.

**Finir et mettre en ligne**, quand les 173 sont `posé` :
1. Assembler tout (`for f in *.source.html; do python3 assembler.py ${f%.source.html}; done`), puis mesurer à l'écran, téléphone et ordinateur, sans débordement (`essai-ecran/`, le serveur `srv.py` puis `debA.py 0`, `1`, `2` ; les chemins en tête sont à adapter).
2. Rassembler les erreurs trouvées dans les cours et les diagrammes (`grep -h "^COURS :\|^DIAGRAMME :" refonte/*.md`, et les parties « Erreurs trouvées »), les vérifier, les corriger sur les versions **en ligne** reprises au coffre, avec celles du 30 décembre qui attendent déjà (`corr9/corr9.py`, 13 cours et 2 diagrammes, tout faits dans `corr9/poses.tar.xz`), et inscrire pour les audios ce qui les touche (`documentation/audios-a-corriger.md`).
3. Les coches « Je sais… » d'un lecteur se rangent sous le numéro de la leçon (`l01.1`) : les leçons changeant, regarder dans `pages/etude.js` comment une initiation les garde, et faire en sorte qu'une ancienne coche ne se pose pas sur une affirmation nouvelle. Même chose pour la place de lecture.
4. Vérifier que les versions en ligne n'ont pas bougé depuis (reprendre et comparer à `ancrage/avant/` assemblé), sinon reporter le changement.
5. Montrer le résultat à Emmanuel (quelques initiations à lire, dont La royauté), et attendre son **« dépose-le »**.
6. L'envoi, sans rien écraser : `documentation/abreges.md` du dépôt Lumen, « Les envoyer au coffre sans rien écraser ». Un seul fichier d'essai (`48-la-passion`), le reprendre et comparer, puis les lots : noms dans `envois.json`, cours et diagrammes dans `poses/cours` et `poses/diagrammes`, `python3 envoyer.py NOM espece:lot`, `bash attendre.sh NOM`, puis `bash tout-comparer.sh`.
7. Le sommaire des cours changés (`node fabrication/cours-sommaire.js`), une ligne dans `racine/nouveautes.html`, le dépôt sur `main`, le robot du site vérifié, le site regardé en ligne.
8. Mettre à jour `documentation/abreges.md` (« Où elles en sont ») et ce fichier.

**Ne pas oublier** : rien sur le site ni au coffre sans son accord ; un seul compte à la fois sur la branche ; humaniser en tout dernier ; lui parler en langage courant, brièvement, sans noms de fichiers ; lui répondre aussitôt quand il écrit pendant le travail.

---

# LE CONTEXTE ET L'HISTOIRE (avant le 30 décembre)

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
`installer.sh` déplie les textes des cours et des diagrammes, corrigés (`textes-des-cours.tar.xz`, dans cette branche), les remplace par les versions corrigées depuis (`textes-corriges.tar.xz`), prépare les branches locales dont l'envoi a besoin, retrouve les trois skills (cours-html, humaniser, bible) sur le compte ou dans relais-images (`ia/skills/`, à cloner dans `/home/claude/relais-images`), et vérifie que l'outil d'assemblage marche. Tous les chemins sont écrits pour `/home/claude/abreges`.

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
- 30 déc., 15 h 37 : il a choisi la méthode des modèles, ramenée autour du double de la longueur actuelle. 15 h 38 : tout mettre sur GitHub, au fur et à mesure, pour pouvoir finir et mettre en ligne depuis un autre compte.

## Avancement des fils (31 déc. 2026)
- `python3 fils/file.py etat` dit où en est chaque initiation ; `fils/A-DECIDER.md` garde ce qui est à dire ou à demander à Emmanuel à la fin.
- Consigne de ce passage : `HUMFILS.md` ; sa file : `python3 fils/humfin/file.py etat`.
- **Dernière étape demandée par Emmanuel (« n'oublie pas de faire passer humaniser à la toute fin »)** : quand les 173 sont `relu`, un passage à part de la skill humaniser, sur chaque phrase ajoutée ou changée depuis 6628505, et sur le texte entier des 27 initiations de `fils/humfin/entieres.txt`, dont le compte rendu de refonte ne dit pas qu'humaniser y est passé.
