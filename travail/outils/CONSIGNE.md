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
- Un mot de la langue d'origine : langue nommée, translittération en `<i>`, mot français qui le traduit.
- Apostrophes droites et espaces ordinaires (l'outil pose la typographie), guillemets français « ». Jamais de tiret long.
- Le texte se lit comme écrit par une personne : phrases concrètes, pas de « ce n'est pas X, c'est Y » gratuit, pas de chute qui répète, pas de triade forcée, pas de mots enflés.
- Sujets douloureux (avortement, homosexualité, divorce, infertilité, violences, dépendances…) : l'enseignement de l'Église clairement, avec le respect des personnes, puis la miséricorde et l'espérance. Aucun détail cru.

## L'outil
`python3 /home/claude/abreges/assembler.py NOM` lit `/home/claude/abreges/NOM.source.html`, vérifie les versets et la structure, puis écrit `NOM.html`. Il s'arrête et dit quoi corriger. L'abrégé est fini quand il passe.

## Interdits
Ne rien pousser sur GitHub, ne toucher à aucun fichier hors de `/home/claude/abreges/`, ne lancer aucun autre agent, ne pas utiliser de navigateur.
