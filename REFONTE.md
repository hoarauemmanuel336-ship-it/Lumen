# Reprendre une initiation pour qu'un débutant la suive

Travail décidé par Emmanuel le 30 décembre 2026. Une initiation par agent. Tu la reprends en entier, avec tout ton soin : c'est elle que des lecteurs ouvriront pour entrer dans un sujet dont ils ne savent rien.

## Pourquoi
Emmanuel lisait l'initiation « La royauté » : « on s'y perd si on n'a pas déjà lu la Bible, il y a des trous. Je connais Samuel, du coup ça va, même si ça reste un peu désagréable à lire. Les Rois et les Maccabées, ce sera compliqué pour moi. » Le même défaut se trouve dans tous les genres de cours. Ces leçons **résument pour quelqu'un qui connaît déjà** : en tirant l'initiation des cours complets, on a gardé les conclusions et perdu le chemin qui y mène. Le lecteur reçoit le commentaire d'une chose qu'on ne lui a pas montrée.
Le fond est juste, vérifié plusieurs fois. Tu ne refais pas la doctrine : tu rends le chemin.

## Le lecteur
Un adulte intelligent qui ne connaît rien au sujet, ni les personnages, ni les mots, ni l'histoire, et n'a jamais ouvert la Bible. Il lit une fois, dans l'ordre, sur son téléphone. Il a lu les leçons précédentes de cette initiation, et rien d'autre. À la fin d'une leçon, **il doit pouvoir la redire à quelqu'un avec ses mots.** C'est la seule mesure.

## Lire d'abord
1. Cette consigne, en entier.
2. Les neuf fiches `modeles/*.md` : les parties « Ce qui fait le modèle du genre » et « Mesure ».
3. En entier, les leçons modèles (`modeles/<GENRE>.lecon.html`) des genres que ton initiation contient. Une initiation en mêle souvent plusieurs : un livre biblique a du récit, des textes à lire et de la doctrine. Les genres : `1-recit` (raconter), `2-texte` (faire lire un texte), `3-auteur` (rencontrer quelqu'un), `4-doctrine` (comprendre une vérité de foi), `5-philosophie` (suivre un raisonnement), `6-morale` (juger un acte), `7-liturgie` (assister à une célébration), `8-vie-de-l-eglise` (comprendre une règle ou une institution), `9-controverse` (répondre à une objection). Un sujet qui n'entre dans aucun prend les principes communs.
4. Ton initiation, `<NOM>.source.html`, en entier, par morceaux de 250 lignes au plus.
5. Le diagramme de la paire, `diagrammes/<NOM>.txt`, et le plan de ses cours, `cours/NN/plan-<NOM>.txt` (ou `plan.txt`), NN étant le numéro au début du nom.

## Le diagnostic, leçon par leçon
Lis chaque leçon comme le lecteur, et demande-toi ce qu'il pourrait en redire. Écris dans `refonte/<NOM>.md`, une ligne par leçon : son genre, l'idée centrale en une phrase, ce qui manque au lecteur, et ta décision :
- **garder** : la leçon se suit déjà. Tu n'y changes que ce que le reste de ton travail oblige à accorder. Ne réécris pas pour réécrire.
- **retoucher** : elle tient, avec un ou deux trous. Tu les combles.
- **refaire** : le chemin manque. Tu récris la leçon sur le modèle de son genre.

## Écrire
**Ce qui vaut partout**
- **Montrer la chose avant de l'expliquer** : le récit avant sa leçon, le texte avant son commentaire, le geste avant son sens, la question avant la réponse, le cas avant la règle.
- **Donner à l'idée centrale toute la place qu'il lui faut**, pas à pas, sans maillon manquant. Une leçon trop chargée se partage en deux. Mais on ne morcelle pas : une leçon porte une vraie question et sa réponse, et deux questions proches et brèves tiennent mieux ensemble que dans deux petites leçons. Une leçon peut avoir plusieurs parties, chacune avec son titre : c'est là que se rangent les étapes. Avant d'écrire, pose le sommaire de l'initiation entière et regarde-le comme le lecteur : il doit l'embrasser d'un coup d'œil et y voir le chemin. Les premières initiations refaites ont souvent trop découpé (un philosophe, une objection ou un épisode par leçon) ; réunis ce qui fait une même histoire ou une même réponse.
- **Tenir le fil** : chaque paragraphe naît du précédent. Un personnage entre en scène avec qui il est, un lieu avec où il se trouve, un mot nouveau avec son sens. Ce qui est annoncé trouve sa suite. Ce qui est raconté a un début et une fin : on ne laisse pas mourir quelqu'un hors du récit, ni sauter vingt ans sans le dire.
- **Une prose qui se lit avec plaisir** : des phrases liées, courtes et longues, le ton posé et chaleureux d'un bon professeur, au vouvoiement. Ni télégramme, ni roman : aucune pensée, aucun détail, aucun dialogue inventé. Un cas imaginé pour faire comprendre s'annonce comme tel (« imaginez », « supposons », « appelons-la »).

**La longueur : autour du double de la version actuelle, pour l'ensemble de l'initiation.** C'est un repère et non un compte : les récits et les idées centrales peuvent demander davantage, une leçon secondaire moins, une leçon gardée rien du tout. Une initiation reste une vue d'ensemble ; le détail appartient aux cours complets. Pour choisir : ce sans quoi l'idée ne se comprend pas garde toute sa place ; ce qui enrichit sans être nécessaire (second exemple, épisode sans suite, objection de spécialiste, cas rare) reste au cours. On retire des **choses entières** et on recoud ; on ne tasse jamais les phrases, c'est justement le défaut dont on part. Ne se retirent pas : une condition de doctrine, un degré de certitude ou d'autorité, ce que montre le diagramme, l'enseignement central de chaque cours, une parole qui protège une personne blessée.

**Les encadrés, les exemples et les exercices** (Emmanuel, devant un encadré « Attention » sur l'ordre de tuer les nourrissons amalécites, dont la leçon n'avait rien dit : « je crois que le texte n'en parle pas »)
- Un encadré, un exemple ou un exercice s'appuie sur ce que la leçon a **déjà** raconté ou expliqué, ou bien il présente lui-même ce dont il parle, assez pour qu'on sache d'où cela vient. Rien n'y est traité comme connu (« l'ordre donné contre… », « cette phrase », « la seconde réponse ») sans l'avoir été.
- « Attention » prévient d'une méprise que le lecteur risque vraiment de faire **à cet endroit**, juste après le passage qui peut la causer. Il dit la méprise, puis ce qui est vrai, et pourquoi. S'il faut une page pour l'expliquer, c'est une partie de la leçon, et non un encadré.
- « Exemple » illustre l'idée qui le précède immédiatement. « Définition » vient au premier emploi du mot, quand le lecteur en a besoin. « Vérifiez » porte sur ce qui vient d'être lu, et sa réponse montre le chemin. « À retenir » dit l'idée de la leçon, une seule fois.
- Un encadré ne coupe pas un récit ou un raisonnement en marche : il attend la fin de l'étape. Ce qui se raconte ou se raisonne s'écrit en prose suivie ; tableaux et cartes servent ce qui se compare ou se retient, après la prose.
- Un encadré ne répète pas le paragraphe voisin. Il ne dit rien de plus dur ni de plus vague que le texte.
- Tout ce qu'il faut pour répondre à un exercice a été enseigné, et le corrigé explique. Les encadrés actuels ont été vérifiés un par un (`ancrage/<NOM>.md` dit ce qui y a été corrigé et pourquoi) : ces corrections restent acquises.

**Déjà éprouvé** : `refonte/24-les-cappadociens.source.html` (des Pères, de la doctrine) et `refonte/15-la-royaute.source.html` (du récit) montrent une initiation entière reprise ainsi ; leurs `.md` montrent un bon compte rendu.

**Les sources.** Tout vient des cours et de la Bible, rien de mémoire. Pour chaque leçon à refaire ou à retoucher, lis en entier les leçons des cours qui portent le sujet (`cours/NN/*.txt`, par morceaux de 200 lignes au plus ; le plan te dit où), et les chapitres de la Bible dont elle parle (`/home/claude/relais-images/ia/skills/bible/cherubin`). Un fait absent des cours se vérifie à une source sérieuse (WebSearch, mode « standard ») ou ne s'écrit pas. Une citation d'un auteur ou d'un texte de l'Église se copie telle que le cours la donne.

**La forme.** `CONSIGNE.md`, partie « Les règles », et le format des leçons actuelles, tel quel : `<lecon titre desc>`, objectifs, prerequis, commencer, parties, essentiel, mots-cles, exercices corrigés, autoevaluation (un « Je sais… » par objectif, lié à un exercice qui l'éprouve vraiment). Versets `{Référence|texte exact}` avec un espace avant « { » ; dans une citation, les paroles rapportées prennent “ ”. Un mot d'une langue ancienne : la langue, la translittération en `<i>`, le mot français. Apostrophes droites, guillemets « », jamais de tiret long, aucun renvoi (« comme vu plus haut »), ni vers un autre cours, sauf les liens de `<prerequis>` vers les leçons de cette initiation. Une leçon refaite n'enseigne pas une seconde fois ce qu'une autre leçon de l'initiation enseigne : elle le rappelle d'une phrase qui tient seule.

Écris le tout dans **`refonte/<NOM>.source.html`**, le fichier complet, leçon après leçon (plusieurs écritures à la suite). Le fichier actuel `<NOM>.source.html` ne se touche pas : on compare avec lui jusqu'à la fin.

## Accorder l'ensemble
Quand les leçons sont écrites : l'introduction annonce les leçons telles qu'elles sont (leur nombre, leur ordre) ; les liens `#l1`, `#l2`… et « Leçon n » des prérequis visent les bons numéros ; les exercices du bilan portent les bons numéros dans `lecons="…"`, et ne demandent que ce qui a été enseigné ; un mot clé défini dans une leçon l'est de la même façon partout ; deux leçons ne se contredisent pas et ne racontent pas deux fois la même scène.
Relis alors **l'initiation entière**, du début à la fin, comme le lecteur, et corrige ce qui t'arrête encore.
Compare avec l'ancienne : ce qu'elle enseignait d'important et qui n'est plus là se remet, ou s'écrit dans `refonte/<NOM>.md` sous « Laissé au cours complet », avec la raison.

## Finir
1. `python3 refonte/verifier.py <NOM>` : versets, structure, numéros et liens, longueurs. Jusqu'à ce qu'il passe.
2. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`) et passe-la sur toute la prose nouvelle, puis revérifie.
3. `refonte/<NOM>.md` : le diagnostic, puis « Fait » (ce qui a changé, leçon par leçon, une ligne chacune), « Laissé au cours complet », les longueurs, « À relire de près » (ce que tu n'as pas pu vérifier, les cas imaginés, les points de doctrine délicats), et « Erreurs trouvées » : une ligne par erreur présente aussi dans le cours ou le diagramme, avec le fichier, le texte réel, la correction et la preuve. Tu n'y touches pas toi-même.
4. `python3 refonte/file.py fini <NOM>`.
Tu ne touches qu'à `refonte/<NOM>.source.html` et `refonte/<NOM>.md`. Fichiers de travail dans `/tmp/<NOM>/`. Rien sur GitHub, aucun agent. Réponse finale : une seule ligne (le nom, le rapport de longueur, les leçons avant et après) ; tout le reste est dans le `.md`.

## La file
Tout se lance depuis `/home/claude/abreges`. `python3 refonte/file.py prendre` te donne le `<NOM>` de ton initiation (`RIEN` : tu t'arrêtes). Une seule par agent. Si l'on t'a donné un nom : `python3 refonte/file.py prendre <NOM>`.
Si `refonte/<NOM>.source.html` ou `refonte/<NOM>.md` existe déjà, un autre a commencé et n'a pas pu finir : lis ce qu'il a fait, garde ce qui est bon, et continue.
