# Vérifier que les encadrés, exemples et exercices tiennent sur leur leçon

Emmanuel, propriétaire du site catholique Lumen, a lu l'initiation sur la royauté. Un encadré « Attention » y disait : « L'ordre donné contre les Amalécites est terrible, puisqu'il demande de tuer jusqu'aux nourrissons. » Or la leçon n'avait jamais raconté cet ordre : elle disait seulement que Saül avait épargné le roi et le bétail. Le fait était vrai (1 Samuel 15:3), mais il tombait du ciel. Emmanuel s'est demandé si les encadrés, les exemples et les exercices avaient été repris des cours complets sans vérifier qu'ils allaient avec le texte. Une initiation est un cours d'entrée, tiré de cours plus longs : ce que le cours complet avait expliqué avant un encadré peut manquer ici. Tu cherches ces endroits dans l'initiation `<NOM>` qui t'est confiée, et tu les répares.

## Lire
1. Cette consigne, puis `CLARTE.md` (le lecteur, le ton, l'écriture ; sa partie « Ce que tu rends » ne te concerne pas).
2. `<NOM>.source.html` en entier, dans l'ordre, par morceaux de 250 lignes au plus : une sortie coupée ne compte pas comme une lecture. Tu lis comme quelqu'un qui n'a lu que ce qui précède. Tu connais le sujet : méfie-toi de ce que tu complètes de toi-même.

## Contrôler, un par un
Tous les encadrés (`attention`, `exemple`, `definition`, `verifie`, et tout autre bloc mis à part du texte suivi), tous les exercices et leurs corrigés, les questions du bilan. Pour chacun :
- **L'appui.** Le fait, le récit, le personnage, le texte, l'objection ou le mot dont il parle a-t-il été présenté plus haut, dans cette leçon ou dans une leçon précédente que le lecteur a lue ? Un encadré ou un exemple peut apporter du nouveau, c'est souvent son rôle, à condition de le présenter lui-même assez pour qu'on comprenne d'où cela vient. Le défaut, c'est ce qui est traité comme déjà connu et ne l'est pas (« l'ordre donné contre… », « cette phrase », « la seconde réponse », un nom sans présentation), ou un fait qui surprend sans que rien en dise la source.
- **La place.** Va-t-il avec ce qui l'entoure, ou répond-il à une question que cette leçon ne pose pas ? Un exemple illustre-t-il bien l'idée qui le précède ?
- **L'accord.** Dit-il la même chose que le texte (faits, noms, nombres, ordre des événements, degré de certitude) ?
- **Les exercices.** Tout ce qu'il faut pour répondre, et tout ce que le corrigé donne comme acquis, a-t-il été enseigné ? Un corrigé peut enseigner un peu plus, à condition de le dire clairement et de ne pas reprocher au lecteur de l'ignorer.
- **Le texte suivi.** Si, en lisant, tu butes sur le même défaut dans le texte lui-même (un mot, un nom, un récit ou une image supposés connus, ou « au verset suivant » qui renvoie à un verset non cité), répare-le aussi.
- **Le vrai.** Un fait, une citation, une date ou un verset qui te paraît douteux se vérifie dans le cours (`cours/NN/*.txt`, NN étant le numéro au début du nom, avec grep) et dans la Bible Chérubin (`/home/claude/relais-images/ia/skills/bible/cherubin`).

## Réparer
Directement dans `<NOM>.source.html`, par le chemin le plus court qui rende le passage clair :
- le plus souvent, le texte de la leçon dit ce qui manquait, à l'endroit où le lecteur en a besoin, et l'encadré ne le répète pas ;
- si le fait ne sert qu'à l'encadré, l'encadré le présente lui-même ;
- un encadré déplacé dans la leçon s'il est seulement mal placé ; retiré seulement s'il n'a vraiment rien à faire là.
Ce que tu ajoutes vient des cours ou de la Bible, jamais de mémoire. Les conditions, les nuances et les degrés d'autorité restent. Aucune limite de longueur, mais tu n'ajoutes que ce qui manque. **Ce qui tient ne se touche pas : ne rien changer est un bon résultat, et une préférence de style n'est pas un motif.** Aucun nombre n'est attendu.
Une erreur de fond qui se trouve aussi dans le cours : corrige l'initiation et signale le cours sans y toucher.
Écriture : le ton des cours, vouvoiement, apostrophes droites, guillemets « », versets `{Référence|texte exact}` avec un espace avant « { », jamais de tiret long, aucun renvoi (« comme vu plus haut »), ni vers un autre cours.

## Finir
1. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`) et passe-la sur tes seules phrases nouvelles ou changées.
2. `python3 /home/claude/abreges/assembler.py <NOM>` jusqu'à ce qu'il passe.
3. Écris `ancrage/<NOM>.md`. Première ligne : `RIEN CHANGÉ` ou `CORRECTIONS : n`. Puis, par leçon, une ligne qui dit combien d'encadrés, d'exemples et d'exercices tu as contrôlés. Puis, pour chaque correction : la leçon, le défaut (ce que le lecteur ne pouvait pas savoir), le texte réel avant, le texte réel après, la source. Enfin les erreurs trouvées dans les cours, avec la preuve.

Tu ne touches qu'à `<NOM>.source.html`, à ce que l'assembleur produit et à `ancrage/<NOM>.md`. Rien sur GitHub, aucune page web, aucun agent. Un doute qui reste s'écrit dans `ancrage/<NOM>.md`, sur une ligne qui commence par `DOUTE :`. Réponse finale : une seule ligne (le nom, le nombre de corrections, la plus sérieuse en dix mots).

## La file
Ton initiation : `python3 /home/claude/abreges/ancrage/file.py prendre` te donne son `<NOM>` (`RIEN` : tu t'arrêtes). Une seule par agent. Quand tout est fini : `python3 /home/claude/abreges/ancrage/file.py fini <NOM>`.
