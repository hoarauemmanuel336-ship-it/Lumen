# Consigne commune : écrire ou relire un abrégé pour Lumen

Lumen est le site d'Emmanuel sur la foi catholique. Un **abrégé** est un cours court, au format des cours, qui donne l'essentiel de tous les cours d'une paire. Emmanuel a lu et approuvé deux abrégés ; ils sont le modèle à égaler, pour le format, le ton, la densité et la longueur :
- `/home/claude/abreges/86-le-cinquieme-commandement.source.html` (le modèle principal : même bloc, sujets délicats)
- `/home/claude/abreges/15-la-conquete-et-les-juges.source.html`

## À lire avant tout, en entier
1. Le modèle principal ci-dessus.
2. `/home/claude/lumen/documentation/abreges.md` (jusqu'à « Où ils en sont ») et `/home/claude/lumen/documentation/cours.md`, sections « La commande », « Les renvois et les liens », « Les mots écrits comme dans la Chérubin ».
3. La skill cours-html : le fichier `SKILL.md` du dossier donné par `echo /root/.claude/skills/synced/*/cours-html` (sections LA LEÇON, L'ART D'EXPLIQUER, LE CODE DES ENCADRÉS, FORMAT DU CONTENU).
4. La skill humaniser : `SKILL.md` du dossier `echo /root/.claude/skills/synced/*/humaniser`.

## La matière
- `/home/claude/abreges/cours/NN/plan.txt` : pour chaque leçon de chaque cours du thème NN, ses parties et ce qu'elle enseigne. À lire en entier.
- `/home/claude/abreges/cours/NN/01.txt`, `02.txt`… : le texte entier de chaque cours (environ 30 000 mots chacun). On y va par recherche (grep) pour vérifier un fait, une citation, un numéro du Catéchisme, une date, et pour lire de près les points délicats. Ne pas les lire d'un bout à l'autre.
- `/home/claude/abreges/diagrammes/*.txt` : le texte du diagramme de la paire, qui montre ce que la paire retient.
- La Bible Chérubin : un verset par ligne, dossier `echo /root/.claude/skills/synced/*/bible/cherubin` (les Psaumes y sont nommés « Psaumes 23:1 » ; on cite « Psaume 23:1 »).

## Les règles
- Doctrine et théologie de l'Église catholique. L'abrégé dit la même chose que les cours. Aucun fait, chiffre, date, citation ou numéro de mémoire : tout se vérifie dans les cours. Une recherche internet (WebSearch, mode « standard », trois au plus) sert à savoir si le Magistère a parlé récemment, y compris le pape Léon XIV en 2025-2026 ; elle est utile sur la bioéthique, la morale sexuelle, l'économie, l'écologie, l'intelligence artificielle et les médias. Les cours en tiennent souvent déjà compte : chercher « Léon XIV » dans leur texte.
- Le format des cours, tel quel. Pas de zone `<libre>`. Tableaux, cartes, repères, listes suffisent.
- La longueur que demande la matière, sans chiffre imposé, nettement plus courte que les cours : les grandes lignes, les définitions, les versets clés, ce qui relie les idées, les difficultés réelles du lecteur. L'histoire détaillée, les débats de spécialistes et les cas secondaires restent aux cours. Les leçons suivent la matière, plusieurs cours se fondant en une leçon.
- En général trois objectifs par leçon, un exercice par objectif, une affirmation « Je sais… » par objectif ; trois exercices de bilan environ. Les corrigés enseignent.
- Le sous-titre du cours finit par « en abrégé ». L'introduction a la forme de celle des modèles.
- On vouvoie le lecteur. Une réplique adressée à un ami est au « tu ». Chaque terme technique est défini là où il paraît. Aucun lien ni renvoi vers un autre cours ou une autre leçon, sauf vers les leçons du même abrégé dans `<prerequis>`.
- Un verset s'écrit `{Matthieu 5:9|texte exact de la Chérubin}` : l'outil le met en italique entre guillemets, la référence en gras après, et le compare mot pour mot à la Bible. Une citation partielle est permise si elle est d'un seul tenant. Jamais de verset évoqué par sa seule référence. À l'intérieur d'une citation, les paroles rapportées prennent “ ”. Pas de barre verticale ni d'accolade ailleurs.
- L'outil accepte “ ” là où la Bible écrit « » (et ‘ ’ là où elle écrit “ ”) : les guillemets descendent d'un niveau dans une citation.
- Un mot de la langue d'origine : langue nommée, translittération en `<i>`, mot français qui le traduit.
- Apostrophes droites et espaces ordinaires (l'outil pose la typographie), guillemets français « ». Jamais de tiret long.
- Le texte se lit comme écrit par une personne : phrases concrètes, pas de « ce n'est pas X, c'est Y » gratuit, pas de chute qui répète, pas de triade forcée, pas de mots enflés.
- Sujets douloureux (avortement, homosexualité, divorce, infertilité, violences, dépendances…) : l'enseignement de l'Église clairement, avec le respect des personnes, puis la miséricorde et l'espérance. Aucun détail cru.

## L'outil
`python3 /home/claude/abreges/assembler.py NOM` lit `/home/claude/abreges/NOM.source.html`, vérifie les versets et la structure, puis écrit `NOM.html`. Il s'arrête et dit quoi corriger. L'abrégé est fini quand il passe.

## Interdits
Ne rien pousser sur GitHub, ne toucher à aucun fichier hors de `/home/claude/abreges/`, ne lancer aucun autre agent, ne pas utiliser de navigateur.

## Pour le bloc « L'Écriture sainte » (ajouté le 28 décembre 2026)
- Le modèle le plus proche est `15-la-conquete-et-les-juges.source.html` ; `86-le-cinquieme-commandement.source.html` reste le modèle de densité.
- Le plan à lire est celui de ta paire seulement : `cours/NN/plan-<nom de la paire>.txt`. Le nom de ton fichier est celui du diagramme de la paire (`<nom>.source.html`).
- Un abrégé d'un livre biblique fait entrer dans le livre : quand et pour qui il est écrit (avec le degré de certitude du cours), comment il est bâti, ce qu'il raconte ou enseigne, ses grands passages expliqués, comment l'Église le lit dans le Christ, les difficultés que tout lecteur rencontre (violence, dates, « Dieu se repent »…).
- Un fait historique, une date, une attribution gardent le degré de certitude du cours : ce que l'Église enseigne, ce que la tradition rapporte, ce que la plupart des spécialistes pensent, ce qui se discute. Ne pas durcir une hypothèse, ne pas affaiblir un enseignement.
- `/home/claude/lumen/documentation/etude-accord-bibles.md`, « Les familles d'erreurs » et « Ce qui reste tel quel », se lit avant d'écrire : le commentaire d'un verset doit coller aux mots actuels de la Chérubin, les noms propres et la numérotation aussi (Psaumes selon l'hébreu).
- Avant de citer un verset, lire les versets qui l'entourent : la référence se touche sur le site et le lecteur ira voir.
- Leçons tirées des relectures du premier bloc : une condition ou une nuance du cours perdue en abrégeant est l'erreur la plus fréquente ; une liste ouverte ne doit pas paraître fermée (« entre autres ») ; chaque objectif doit être vraiment éprouvé par l'exercice que nomme son « Je sais… » ; tout nom propre, sigle ou mot savant est présenté à son premier emploi ; une phrase brève et belle qui n'apprend rien s'enlève.
- Relève au passage les erreurs des cours et du diagramme dans `erreurs-<nom de la paire>.md`, seulement celles que tu as vérifiées : fichier, leçon, ligne, « Aujourd'hui », « Corrigé », « Raison », « Source ». Les corrections déjà notées pour la voix sont dans `/home/claude/lumen/documentation/audios-a-corriger.md`.
- **Abréger, c'est choisir.** Les premiers brouillons de ce bloc sont sortis deux à trois fois plus longs que les deux abrégés qu'Emmanuel a approuvés (la conquête et les Juges, le cinquième commandement). Aucun nombre n'est fixé, mais ta relecture finale enlève ce dont le lecteur n'a pas besoin pour tenir l'ensemble : second exemple, détail d'érudition, liste entière quand deux cas suffisent, verset qui redit le précédent, encadré qui répète le paragraphe, exercice qui double un autre. Ne se coupent pas : une condition, une nuance de doctrine, un degré de certitude, l'explication d'un terme.
- Aucun texte récent du Magistère ne se cite dans l'abrégé s'il n'est pas dans les cours et si tu ne l'as lu qu'à travers un outil qui résume : signale-le dans le fichier d'erreurs, à part.
- Range tes fichiers de travail dans `/tmp/<nom de la paire>/`, jamais à la racine de `/tmp` : plusieurs agents travaillent en même temps.
- Ta réponse finale tient en huit lignes au plus : longueur, titres des leçons, points à regarder en relecture, doutes. Le détail va dans le fichier d'erreurs.

## Pour les autres blocs (ajouté le 28 décembre 2026)
- Les règles générales de la partie ci-dessus valent partout : plan de la paire seulement, nom de fichier du diagramme, degrés de certitude, « Abréger, c'est choisir », dossier de travail propre, réponse finale courte. Pour un thème de doctrine, le degré d'autorité (défini, enseigné, opinion commune, débattu) remplace le degré de certitude historique.
- Le modèle est `86-le-cinquieme-commandement.source.html`. Une paire qui ne couvre qu'un cours donne un abrégé court.
- Philosophie : partir d'un exemple de tous les jours, nommer la notion ensuite, revenir à l'exemple. Aucun mot technique sans une définition que comprend un lecteur qui n'a jamais ouvert un livre de philosophie. Montrer chaque fois à quoi la notion sert pour la foi. Un adversaire est présenté avec ses vraies raisons avant la réponse.
- Histoire de l'Église et Pères : les fautes des chrétiens se disent sans les excuser ni les grossir ; les dates et les chiffres gardent leur degré de certitude.
- Un abrégé sur des Pères fait connaître des hommes et ce que chacun a donné à la foi : sa vie en quelques traits, le combat ou la question de son temps, l’idée qui reste, une parole de lui telle que les cours la citent. Ne pas aligner des notices : un fil relie les leçons. Une position que l’Église n’a pas suivie (Origène, Tertullien, Hippolyte…) se dit avec justice.

## Repères de longueur (ajouté le 28 décembre 2026, ils priment)
- Cinq leçons d'ordinaire, six au plus, même quand la paire couvre dix cours ; trois exercices par leçon au plus ; bilan de deux ou trois exercices. Vise 4 000 à 5 000 mots de corps et moins de 9 000 en tout. Ce qui ne tient pas reste dans les cours, sans regret : l'abrégé donne l'ensemble, le cours donne le détail. Les conditions, les nuances de doctrine et les degrés de certitude ne se sacrifient jamais à la longueur : c'est un sujet entier qui se retire.
- Histoire de l'Église : chaque leçon porte une question et une chaîne de causes (pourquoi c'est arrivé, ce que cela a changé), et non une suite de dates. Un `repere` ou un tableau court donne les dates à retenir. Les adversaires de l'Église, les autres confessions et les autres religions se reconnaîtraient dans ce qui est dit d'eux. Une page noire (croisades, Inquisition, sac de Constantinople, guerres de religion, silences discutés) se dit avec les faits, les responsabilités et les repentances faites par l'Église.
- Réponse finale, pour tous les rôles : cinq lignes au plus.
