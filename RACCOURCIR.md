# Ramener une leçon modèle à la mesure d'une initiation

Lis d'abord `MODELES.md` (même dossier, `/home/claude/abreges/`), puis `modeles/<GENRE>.md` et `modeles/longs/<GENRE>.lecon.html` en entier, et la leçon actuelle dans `<NOM>.source.html`.

Les modèles ont plu par leur façon d'expliquer : on montre avant d'expliquer, le fil tient, un débutant peut redire la leçon. Mais ils sont presque quatre fois plus longs que les leçons d'aujourd'hui, et une initiation doit rester une vue d'ensemble : elle fait entrer dans un sujet que des cours bien plus longs traitent en détail. Emmanuel a choisi : **garder la méthode, réduire la longueur, autour du double de la leçon actuelle.** C'est un repère pour l'ensemble de la matière que couvrait la leçon actuelle, et non un compte à atteindre : un récit ou l'idée centrale d'un sujet peut demander davantage, une idée secondaire moins que le double. Les mesures sont données plus bas.

## Comment choisir
Dis-toi d'abord, en une phrase par leçon, ce que le lecteur doit avoir compris quand il ferme la page. Puis regarde chaque passage :
- **ce sans quoi l'idée ne se comprend pas** garde toute sa place : la scène, le texte, le cas, chaque maillon du raisonnement, la raison d'une règle, la définition du mot nouveau, l'objection que tout lecteur se fait ;
- **ce qui enrichit sans être nécessaire** reste au cours complet : un second exemple quand le premier suffit, un épisode que la suite n'emploie pas, une troisième objection de spécialiste, l'histoire détaillée d'une question, un cas rare, une nuance que rien dans la leçon n'appelle ;
- **ce que deux passages disent** se dit une fois.
Retire des **choses entières** et recouds le fil. Ne condense pas les phrases : une prose tassée est justement le défaut dont on part. Un passage est raconté avec soin, ou il n'y est pas. Si le retrait d'un épisode laisse un trou, une phrase simple fait le pont et dit ce qui s'est passé.
Une condition de doctrine, un degré de certitude, une vérité que la leçon actuelle enseignait et que le diagramme montre, une parole qui protège une personne blessée : cela ne se retire pas.
Regarde aussi le découpage : moins de leçons si deux idées tiennent ensemble, sans charger aucune.
Objectifs, essentiel, mots clés, exercices et « Je sais… » suivent la leçon réduite : rien n'y paraît qui n'ait été enseigné, et chaque objectif garde son exercice.

## Finir
Écris le résultat dans `modeles/<GENRE>.lecon.html` (la version longue reste dans `modeles/longs/`). `python3 /home/claude/abreges/modeles/verifier.py <GENRE>` doit passer. Relis-la une fois entière comme un lecteur qui n'a jamais vu la version longue : aucun mot, nom ou fait supposé connu, aucune couture visible. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`), passe-la sur toute la leçon, revérifie.
Ajoute à `modeles/<GENRE>.md` une partie `## Mesure` : la longueur avant et après, ce que tu as laissé au cours complet, et en deux ou trois principes à l'affirmatif, valables pour tout le genre, comment on choisit ce qui reste.
Aucun `.source.html` touché, rien sur GitHub, aucun agent. Réponse finale : cinq lignes au plus.
