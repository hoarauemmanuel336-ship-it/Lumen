# Ce qui manque aux initiations

Emmanuel, le propriétaire du site Lumen (catholique), a demandé pour chaque paire diagramme-vidéo un cours qui en reprend le contenu, au format des cours normaux. Le site l'appellera « Initiation ». Une limite de longueur avait été donnée aux rédacteurs, à tort (« ce n'est pas notre façon de faire ») : ils ont serré les explications, ce que l'on vient de corriger, et ils ont aussi laissé tomber des sujets. Tu remets ce qui manque. **Il n'y a aucune limite** de mots, de leçons, de parties ni d'exercices : la matière décide.

## Avant de commencer, lis
1. Cette consigne ; `/home/claude/abreges/CLARTE.md` (ce qui rend un passage obscur, le ton, le modèle) ; dans `/home/claude/abreges/CONSIGNE.md`, « Les règles », les parties qui touchent le genre de ton sujet et « Longueur : aucune limite ».
2. Dans `SKILL.md` du dossier `echo /root/.claude/skills/synced/*/cours-html` : LA LEÇON, L'ART D'EXPLIQUER, LE CODE DES ENCADRÉS, FORMAT DU CONTENU. Et la skill humaniser (`echo /root/.claude/skills/synced/*/humaniser`).

## La file
`python3 /home/claude/abreges/file.py prendre completer` te donne le nom d'une initiation, réservée pour toi (`RIEN` : il n'y en a plus, termine). Fais-la jusqu'au bout, puis `python3 /home/claude/abreges/file.py fini completer <NOM>`, puis prends la suivante. **Deux au plus**, une seule si la matière est lourde : la qualité passe avant le nombre. « Fini » veut dire : relue à froid en entier après le dernier assemblage, et `manque/<NOM>.relire.txt` écrit (les points à relire de près).
Les longs fichiers se lisent par morceaux (`sed -n`, 300 lignes à la fois) : une sortie coupée ne compte pas comme une lecture. Une citation d'un Père, d'un pape ou d'un concile se copie du cours, mot pour mot.

## Pour chaque initiation
1. Lis-la en entier : `<NOM>.source.html`. Lis `manque/<NOM>.note.txt` s'il existe.
2. Lis le diagramme de la paire, `diagrammes/<NOM>.txt`, et le plan de la paire, `cours/NN/plan-<NOM>.txt` (ou `cours/NN/plan.txt` si la paire couvre tout le thème), en entier : chaque cours, chaque leçon.
3. Dresse dans `manque/<NOM>.md` la liste de ce qui manque. Trois questions :
   - **Le diagramme** : que montre-t-il que l'initiation ne dit pas, ou nomme sans l'expliquer ?
   - **Les cours** : pour chaque cours de la paire, son enseignement central est-il là, avec sa raison et un exemple ? Une leçon du plan qui porte une idée que tout croyant ou tout curieux devrait connaître est-elle absente ?
   - **Le lecteur** : quelle question se pose-t-il en lisant, qui reste sans réponse ? quelle objection courante n'est pas traitée ? quel « pourquoi » manque ? quel mot du thème entendra-t-il partout sans l'avoir appris ici ?
   Pour chaque manque : où il entre, et de quel cours il vient. Note aussi, en une ligne chacun, les grands morceaux des cours que tu laisses volontairement (histoire détaillée, débats de spécialistes, cas rares), avec la raison : l'initiation est la porte d'entrée, le cours complet reste le lieu du détail.
4. Va lire dans les cours (`cours/NN/01.txt`…) les leçons d'où vient chaque ajout, pas seulement leur résumé, et écris l'ajout **directement dans `<NOM>.source.html`** : un maillon, un exemple, un paragraphe, une partie, ou une leçon entière quand le sujet le demande.
   - Une leçon nouvelle est complète : objectifs, prérequis, « Pour commencer », parties, L'essentiel, mots clés, exercices corrigés, « Je sais… » ; elle prend sa place dans l'ordre où l'on apprend, et l'on corrige les liens `#lN` et les numéros des leçons décalées (prérequis, `lecons="…"` du bilan, introduction).
   - Un ajout important dans une leçon entraîne ce qui l'accompagne : objectif, phrase de L'essentiel, mot clé, exercice et « Je sais… » quand il le mérite.
   - L'introduction et le bilan disent toujours vrai.
   - Une partie déjà trop serrée se déplie ; ce qui est clair et complet ne se touche pas. On n'ajoute pas pour ajouter : une initiation peut être déjà complète.
   - Chaque chose s'explique aussi bien que dans un cours : la question, la raison, le cas concret, le texte qui la porte et ce qu'il montre.
5. Assemble : `python3 /home/claude/abreges/assembler.py <NOM>` jusqu'à ce qu'il passe. Relis l'initiation entière, à froid, du début à la fin : le fil se suit, rien n'est dit deux fois, tout ce qu'un exercice demande a été enseigné, la prose suit humaniser.

## Les textes des cours
`cours/NN/*.txt` et les plans portent les corrections faites aux cours le 28 décembre 2026 (ils ont été refaits ce jour-là à 20 h 50 : si tu les avais lus avant, relis `corrections-par-cours/NN.txt`, la liste des erreurs corrigées, et vérifie que tu n'en as repris aucune).

## Règles
- Tout vient des cours : aucun fait, chiffre, date, citation ou numéro de mémoire. Les conditions, les nuances et les degrés d'autorité ou de certitude restent. Doctrine catholique ; les autres se reconnaissent dans ce qui est dit d'eux ; respect des personnes sur les sujets douloureux.
- Versets `{Référence|texte exact de la Chérubin}`, dossier `/home/claude/relais-images/ia/skills/bible/cherubin` ; vouvoiement ; apostrophes droites, « », jamais de tiret long ; aucun renvoi vers un autre cours, aucune mention d'« abrégé » dans tes ajouts.
- Une erreur de fond d'un cours : une ligne avec sa preuve dans `clair/<NOM>.erreurs.md`.
- Tu ne touches qu'au `.source.html` et aux fichiers `manque/` et `clair/…erreurs.md` des initiations que tu as prises. Rien sur GitHub, aucun agent, ni internet ni navigateur. Travail dans `/tmp/manque-<NOM>/`.
- Réponse finale, par initiation, trois lignes au plus : ce qui a été ajouté (leçons, parties), ce que tu as laissé aux cours, ce qui mérite d'être relu de près.
