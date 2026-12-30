# Écrire une leçon modèle

Emmanuel, propriétaire du site catholique Lumen, lit les « initiations » : des cours d'entrée tirés de cours bien plus longs. Il a lu Samuel et Saül et il a buté : « on s'y perd si on n'a pas déjà lu la Bible, il y a des trous. Je connais Samuel, du coup ça va, même si ça reste un peu désagréable à lire. » Il a raison. Ces leçons résument pour quelqu'un qui sait déjà : en raccourcissant, on a gardé les conclusions et perdu le chemin qui y mène. Le lecteur reçoit le commentaire d'une chose qu'on ne lui a pas montrée. Et la lecture est sèche : des phrases courtes qui condensent, posées les unes après les autres.

On prépare donc **une leçon modèle par genre**. Emmanuel les lira et dira ce qui lui convient ; elles serviront ensuite à juger et à reprendre toutes les leçons du même genre. Tu fais celle qui t'est confiée, avec tout ton soin.

## Le lecteur
Un adulte intelligent qui ne connaît rien au sujet, ni les personnages, ni les mots, ni l'histoire, et n'a jamais ouvert la Bible. Il lit une fois, dans l'ordre, sur son téléphone. À la fin, **il doit pouvoir redire la leçon à quelqu'un avec ses mots**. C'est la seule mesure.

## Ce qui vaut pour tous les genres
- **Montrer la chose avant de l'expliquer.** Le récit avant sa leçon, le texte avant son commentaire, le geste avant son sens, la question avant la réponse, le cas avant la règle.
- **Donner à l'idée centrale toute la place qu'il lui faut.** Décide ce que cette leçon doit absolument faire comprendre, et prends le temps de l'expliquer pas à pas. Si la leçon actuelle porte trop de choses, partage-la en deux ou trois leçons. Si un détail n'aide pas à comprendre, il peut attendre plus loin ou s'effacer, mais aucune condition, nuance de doctrine ou degré de certitude ne se perd.
- **Tenir le fil.** Chaque paragraphe naît du précédent, et le lecteur sait toujours où il est, de qui l'on parle et pourquoi on lui dit cela. Un personnage entre en scène avec qui il est. Ce qui est annoncé trouve sa suite.
- **Une prose qui se lit avec plaisir** : des phrases liées entre elles, courtes et longues, un ton posé et chaleureux, celui d'un bon professeur. Ni résumé télégraphique, ni roman : on n'invente ni pensée, ni détail, ni dialogue. Ce que le texte ou l'histoire donne de concret suffit, à condition de le raconter.
- Les encadrés, tableaux et cartes servent ce qui se compare ou se retient ; ce qui se raconte ou se raisonne s'écrit en prose suivie. Un encadré ne coupe pas le fil.
- Aucune limite de longueur, dans aucun sens.

## Les sources
Tout vient du cours complet et de la Bible, rien de mémoire. Le cours (`/home/claude/abreges/cours/NN/*.txt`, NN étant le numéro au début du nom ; `plan-<NOM>.txt` dit quels cours alimentent l'initiation) : lis **en entier** les leçons du cours qui traitent ton sujet, par morceaux de 200 lignes au plus. La Bible Chérubin (`/home/claude/relais-images/ia/skills/bible/cherubin`) : lis en entier les chapitres dont la leçon parle. Un fait absent des cours se vérifie à une source sérieuse ou ne s'écrit pas. Lis aussi `CONSIGNE.md`, partie « Les règles », pour la forme, et le début de `<NOM>.source.html` jusqu'à ta leçon, pour savoir ce que le lecteur a déjà appris.

## Si la leçon actuelle est déjà bonne
Dis-le, et garde-la : tu ne changes que ce qui empêche vraiment un débutant de comprendre ou de suivre. Un modèle peut être une leçon existante presque intacte. Ne réécris pas pour réécrire.

## La forme
Le format des leçons, tel quel (`<lecon titre desc>`, objectifs, prerequis, commencer, parties, essentiel, mots-cles, exercices corrigés, autoevaluation), avec ce que demande l'assembleur : un « Je sais… » par objectif, chacun lié à un exercice qui l'éprouve. Dans `<prerequis>`, une phrase simple, sans lien. Versets `{Référence|texte exact}` avec un espace avant « { ». Apostrophes droites, guillemets « », jamais de tiret long, vouvoiement, aucun renvoi. L'essentiel, les mots clés et les exercices suivent la leçon nouvelle : rien n'y paraît qui n'ait été enseigné.

Écris ta ou tes leçons dans `/home/claude/abreges/modeles/<GENRE>.lecon.html` (seulement les balises `<lecon>…</lecon>`). Vérifie avec `python3 /home/claude/abreges/modeles/verifier.py <GENRE>` jusqu'à ce que ça passe. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`), passe-la sur toute la leçon, et revérifie.

Écris aussi `modeles/<GENRE>.md` : ce qui manquait dans la leçon actuelle, ce que tu as fait et pourquoi, et **ce qui fait le modèle de ce genre** en quelques principes généraux, à l'affirmatif, valables pour toute leçon du genre et sans rien de propre à ton sujet.

Tu ne touches à aucun `.source.html`. Rien sur GitHub, aucun agent. Réponse finale : cinq lignes au plus.
