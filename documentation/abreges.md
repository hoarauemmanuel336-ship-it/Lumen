# Les Initiations d'Étude

Une initiation est un cours d'entrée, au format des cours, qui donne à celui qui découvre le sujet l'essentiel de tous les cours que couvre une paire diagramme-vidéo. Il y en a une par paire du catalogue `parcours/diagrammes.json`. Cette fiche se lit avant d'en écrire ou d'en reprendre une, avec `cours.md`, dont les règles valent ici aussi.

Elles se sont d'abord appelées « abrégés » ; le nom d'« Initiation » est le choix d'Emmanuel. L'ancien mot reste dans les noms de fichiers, dans le dossier du coffre (`abreges/`) et dans le catalogue (`"abrege"`), pour que les adresses et la place de lecture de chacun ne bougent pas. Les sources, les consignes des agents et l'historique du travail sont sur la branche `travail/initiations` de ce dépôt (`REPRISE.md` se lit en premier) ; elle ne se fusionne jamais dans `main`. Une initiation se reprend à partir de sa source sur cette branche.

## Ce qu'est une initiation

- **Le format des cours, tel quel** (Emmanuel : « ça doit avoir le format des cours normal ») : la skill cours-html et son moteur, avec l'ouverture, les leçons, leurs encadrés, L'essentiel, les mots clés, les exercices corrigés, l'autoévaluation, le bilan, les fiches et le glossaire.
- **Pas de figure sur mesure** : les cours n'en ont presque jamais. Un tableau, des cartes, une liste ou des repères suffisent ; une zone libre ne sert que si une idée ne se comprend pas autrement.
- **Aucune limite de longueur**, ni nombre de mots, ni nombre de leçons ou d'exercices (Emmanuel, deux fois : « ce n'est pas notre façon de faire »). La matière décide. Une initiation traite moins de sujets que les cours, mais elle explique chacun aussi bien.
- **On comprend du premier coup**, sans rien savoir du sujet : une idée par phrase, chaque maillon du raisonnement, on sait toujours qui parle, chaque mot technique et chaque nom est présenté, chaque verset dit ce qu'il montre. Dans une controverse : la position et sa raison, ce qu'on accorde, la distinction, le texte qui la porte. Le ton est celui des cours (Emmanuel : « il faut garder le ton et le style des cours normaux »).
- **Rien d'important ne manque** : ce que montre le diagramme de la paire et l'enseignement central de chacun de ses cours s'y trouvent.
- **Ce qu'elle garde** : les grandes lignes, les définitions, les versets clés, ce qui relie les idées, les difficultés que tout lecteur rencontre. **Ce qu'elle laisse aux cours** : l'histoire détaillée d'une question, les débats de spécialistes, les cas secondaires.
- **Les leçons suivent la matière de la paire**, et non la liste des cours : plusieurs cours se fondent en une leçon.
- **Chaque objectif a son exercice et son « Je sais… »**, puis quelques exercices de bilan croisent les leçons.
- **Un encadré, un exemple ou un exercice s'appuie sur ce que la leçon a déjà raconté** (Emmanuel, devant un encadré sur les nourrissons des Amalécites : « je crois que le texte n'en parle pas »). Le récit, le personnage, le mot ou l'objection dont il parle est présenté avant lui, ou par lui. En tirant une initiation des cours, on reprend aussi ce qui préparait l'encadré. Le relecteur lit comme quelqu'un qui ne connaît que ce qui précède.

## Où elles vivent

Le fichier assemblé vit dans le coffre, dans `abreges/`, et se sert à `/parcours/abreges/` ; le catalogue `parcours/diagrammes.json` le nomme à sa paire (`"abrege": "<fichier>.html"`). Elle s'envoie et se reprend par le robot, espèce « abrege » (`donnees.md`). Dans Étude, elle s'ouvre par le premier bouton de la page des vues d'un thème (« Initiation », « Diagramme », « Vidéo », « Audio »), en plein écran comme un cours, à l'adresse `#ab/<fichier>`, avec sa propre mémoire de lecture ; un petit livre, dans l'onglet « Vues d'ensemble », dit quels blocs et quels thèmes en ont une.

## La méthode

1. Lire le plan de tous les cours de la paire (connecteur Lumen, `plan_cours`), puis le texte entier des leçons sur les points délicats (`lire_lecons`). L'initiation dit la même chose que les cours.
2. Écrire le contenu, les versets pris mot pour mot dans la Chérubin et comparés par un script au texte de la Bible.
3. Vérifier par une recherche ce que le Magistère a pu dire récemment, quand le sujet s'y prête.
4. Assembler, regarder les pages sur ordinateur et sur téléphone.
5. Faire relire le fond par un agent qui n'a pas écrit le texte et qui compare l'initiation à ses cours, puis corriger soi-même, partout où l'erreur paraît (« Une erreur trouvée se corrige partout »).
6. Passer la skill humaniser en tout dernier, sur toute la prose, puis assembler de nouveau et recomparer les versets.

## Une erreur trouvée se corrige partout

Écrire et relire une initiation, c'est aussi relire les cours dont elle vient. Une erreur trouvée en chemin, par l'IA ou par un relecteur (un fait, une citation, une référence, un nom, une date, une explication fausse), se corrige partout où elle paraît (Emmanuel : « dans le cours de base, le diagramme si présent, et dans l'audio qu'on corrigera plus tard »). L'IA la vérifie d'abord à la source, puis la cherche dans chacun :

- **L'initiation**, aussitôt.
- **Le cours de base** : repris au coffre par une branche `demande/…`, corrigé, passé par humaniser, puis renvoyé par une branche `envoi/…` avec son sommaire à jour (`donnees.md`).
- **Le diagramme de la paire**, quand l'erreur y est : même chemin, dans le même envoi.
- **L'audio de la paire**, quand il existe et que l'erreur y est : rien ne se touche maintenant, ni la voix ni son texte. La phrase s'inscrit dans `audios-a-corriger.md`, dans sa forme (« Aujourd'hui », « Corrigé », « Raison »), sous la première liste si la voix doit changer, sous la seconde si seul le texte affiché change, et le compte entre parenthèses se met à jour.
- **Mémoriser et les notes de la Bible**, si la même erreur s'y trouve.

Emmanuel reçoit, avec chaque bloc, la liste de ces corrections en avant et après, avec leur raison.

Sur le suicide, l'avortement et les sujets douloureux, l'initiation dit l'enseignement de l'Église, puis la miséricorde et l'espérance ; la partie sur le suicide s'ouvre sur un mot pour le lecteur en détresse et ne nomme aucun moyen.

## Les envoyer au coffre sans rien écraser

Une initiation porte le même nom de fichier que le diagramme de sa paire, et parfois que son audio (Emmanuel : « fais attention à quand tu upload que ça ne fasse rien supprimer »). Le robot range chaque espèce dans son propre dossier ; l'envoi suit pourtant ces étapes :

1. reprendre au coffre et mettre de côté la version en ligne de chaque cours et de chaque diagramme que l'envoi remplace ;
2. ranger les fichiers par espèce dans la branche d'envoi (`envoi/abreges/`, `envoi/cours/`, `envoi/diagrammes/`) ;
3. envoyer d'abord une seule initiation, puis vérifier par une branche `demande/…` que son diagramme et son audio du même nom sont intacts ;
4. envoyer le reste, puis revérifier.

Un cours corrigé garde le moteur du fichier en ligne : seul son contenu change (la partie `<template id="contenu">`), et les clés de ses affirmations restent les mêmes, si bien que les coches des lecteurs ne bougent pas.

## Lire une source à la lettre

L'outil de recherche résume les pages : une citation ne s'appuie jamais sur lui seul. Le navigateur en ligne de Claude lit les pages entières de vatican.va, de press.vatican.va et de jw.org, que l'espace de travail ne joint pas : tout texte récent du Magistère et toute parole prêtée à un autre se contrôlent là avant d'entrer dans une initiation ou un cours.

## Où elles en sont

Les 173 initiations du parcours sont écrites, relues et passées par humaniser. Une paire nouvelle demande la sienne. Les corrections des cours et des diagrammes trouvées en les écrivant, et les textes récents de Rome qui restent à y faire entrer, sont dans `cours-a-corriger.md`.
