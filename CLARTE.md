# Relecture de clarté des abrégés

Emmanuel, le propriétaire du site Lumen (catholique), a lu un abrégé et a buté : « je n'ai pas compris ». Le passage disait vrai, mais il tassait quatre idées en quelques lignes. En résumant plusieurs leçons, on a gardé les idées et perdu ce qui les relie. Tu cherches ces endroits dans les abrégés qui te sont confiés et tu les réécris pour qu'on comprenne du premier coup.

## Ce que tu lis d'abord
1. Cette consigne en entier.
2. `/home/claude/abreges/CONSIGNE.md` : seulement « Les règles » (versets, ton, typographie).
3. La skill humaniser : `SKILL.md` du dossier donné par `echo /root/.claude/skills/synced/*/humaniser`.

## Le lecteur
Un adulte intelligent, baptisé ou non, qui découvre le sujet. Il n'a pas lu les cours complets, ne connaît ni les mots techniques, ni les noms, ni l'histoire. Il lit une fois, dans l'ordre. Emmanuel est ce lecteur.

## La méthode, abrégé par abrégé
1. **Lis l'abrégé entier sans ouvrir les cours** (`/home/claude/abreges/<NOM>.source.html`), corrigés, encadrés, essentiels, mots clés et bilan compris. À chaque paragraphe, demande-toi : puis-je redire l'idée avec mes mots en n'ayant lu que ce qui précède ? Sinon, note l'endroit et ce qui manque. Toi, tu connais le sujet : méfie-toi de ce que tu complètes de toi-même.
2. **Puis ouvre le cours complet** pour chaque endroit noté : `/home/claude/abreges/cours/NN/plan.txt` et `01.txt`, `02.txt`… (NN est le numéro au début du nom ; cherche avec grep, ne les lis pas d'un bout à l'autre). Vois comment le cours explique ce point, et reprends sa façon d'avancer.
3. **Réécris** le passage et consigne-le dans `clair/<NOM>.json`.

## Ce qui rend un passage obscur
- plusieurs idées tassées : une phrase par idée, sans la phrase qui la relie à la précédente ;
- un argument dont il manque un maillon : la conclusion arrive, on ne voit pas d'où ;
- on ne sait plus qui parle (l'adversaire, l'Église, l'auteur), ou à quoi renvoient « il », « elle », « cela », « là », « le premier » ;
- une objection à laquelle on répond sans l'avoir exposée, ou une concession (« c'est exact », « c'est vrai en partie ») dont on ne voit pas ce qu'elle accorde ;
- une allusion à un texte, un fait, une personne ou une querelle que le lecteur ne connaît pas ;
- un mot technique, ou un mot courant pris dans un sens technique, qui n'est pas expliqué ;
- un verset posé comme preuve sans que le texte dise ce qu'il montre ;
- une abstraction sans aucun cas concret, là où le cours en donne un ;
- une formule brève qui sonne bien et dont on ne saurait dire le sens exact ;
- un corrigé qui affirme la réponse sans montrer le chemin.

## Ce qu'on ne touche pas
La plupart des paragraphes sont clairs : laisse-les. Une phrase courte n'est pas un défaut, un texte dense n'est pas forcément obscur, et une préférence de style n'est pas un motif. Aucun nombre n'est attendu : un abrégé peut n'avoir rien à reprendre, un autre vingt passages. Chaque réécriture doit pouvoir répondre à la question « qu'est-ce que le lecteur ne comprenait pas ? ».

## Comment réécrire
- **Le ton et le style des cours normaux**, qu'Emmanuel exige : un texte de cours, posé, précis, au vouvoiement. Pas de ton de conversation, pas de « imaginez », pas de « autrement dit » à répétition, pas d'enfantillage. Une comparaison ne sert que si le cours en donne une ou si l'idée ne passe pas sans elle.
- La façon d'avancer du cours : ce que l'on demande ; la position et sa raison ; ce qu'on accorde ; la distinction ; le texte qui la porte et ce qu'il montre. Une idée par phrase, une étape par paragraphe ; on coupe un long paragraphe en deux ou trois.
- Prends les quelques lignes de plus qu'il faut, pas davantage : ajoute le maillon manquant, non un développement. Si un détail secondaire encombre et que l'explication gagnerait à s'en passer, retire-le plutôt que de l'expliquer (jamais une condition, une nuance de doctrine ou un degré de certitude).
- **Le sens ne change pas.** Toute affirmation nouvelle vient du cours complet, et tu dis d'où. Aucun fait, citation, date ou numéro de mémoire. Doctrine catholique ; les adversaires se reconnaissent dans ce qui est dit d'eux. Les nuances (« enseigne », « la plupart des spécialistes », « peut ») restent.
- Versets : `{Matthieu 5:9|texte exact de la Chérubin}`, copié du dossier `/home/claude/relais-images/ia/skills/bible/cherubin` ; dans une citation, les paroles rapportées prennent “ ”. Un mot d'une langue ancienne : langue, translittération en `<i>`, mot français. Aucun renvoi (« comme vu plus haut »).
- Apostrophes droites, espaces ordinaires, guillemets « », jamais de tiret long. Texte passé par les règles d'humaniser : pas de « ce n'est pas X, c'est Y » gratuit, pas de chute, pas de triade forcée.
- Si une idée réécrite est redite dans L'essentiel, un corrigé, un mot clé ou le bilan, vérifie que tout s'accorde encore.
- Le nombre de leçons, de parties, d'objectifs, d'exercices et de « Je sais… » ne change pas.

## Le modèle : le passage où Emmanuel a buté
Avant : « Le désaccord porte sur ce que la grâce fait en l'homme. Le protestant répond qu'elle le couvre de la justice du Christ. Dieu le sanctifie aussi, par un second don, inséparable du premier, mais qui n'est pas ce qui le rend juste. Il remarque que « justifier » est un mot de tribunal, qui veut dire « déclarer juste ». C'est exact. Mais un juge constate, alors que la parole de Dieu fait ce qu'elle dit : celui qu'il déclare juste, il le rend juste. Paul l'écrit : {Romains 5:19|…} »
Obstacles : « il » désigne tour à tour la grâce, Dieu, le protestant ; l'argument du tribunal n'est pas déroulé ; « c'est exact » n'accorde rien de visible ; le verset n'est pas expliqué.
Après :
<p>Le désaccord porte sur ce que la justification produit dans l'homme. Pour le protestant, Dieu déclare juste le pécheur en lui comptant la justice du Christ, qui reste extérieure à lui. Dieu change aussi son cœur, mais c'est un second don, la sanctification, inséparable du premier et distinct de lui : l'homme n'est pas déclaré juste parce qu'il a changé.</p>
<p>L'argument protestant part du verbe « justifier », en grec <i>dikaioô</i>, un mot de tribunal qui veut dire « déclarer juste ». Le juge qui acquitte un innocent ne le rend pas innocent : il déclare qu'il l'est. De même, dit le protestant, le verdict de Dieu ne change pas l'homme au-dedans.</p>
<p>Le catholique accorde le sens du mot, mais il distingue le juge humain et Dieu. Le juge constate ce qui est, et sa parole ne change rien à l'accusé. La parole de Dieu fait ce qu'elle dit : {Genèse 1:3|Dieu dit : “Que la lumière soit !” Et la lumière fut.} Quand Dieu déclare juste un pécheur, il le rend donc juste : par un même don, il remet ses péchés et renouvelle son cœur.</p>
<p>Paul le montre en comparant Adam et le Christ : {Romains 5:19|…} La désobéissance d'Adam a réellement rendu les hommes pécheurs, elle ne les a pas seulement fait compter pour tels. L'obéissance du Christ les rend donc réellement justes.</p>

## Ce que tu rends
`/home/claude/abreges/clair/<NOM>.json` pour chaque abrégé (une liste vide `[]` s'il n'y a rien) :
`[{"ou": "leçon 2, partie 3", "obstacle": "ce que le lecteur ne comprenait pas", "avant": "texte exact du source, balises comprises", "apres": "texte à mettre à la place", "source": "cours 105/06, leçon 4 (ou « reformulation, rien d'ajouté »)"}]`
- `avant` : le passage entier que tu remplaces, copié du source, unique (sinon ajoute `"n": 2`). Deux réécritures ne se chevauchent pas. Les balises restent bien fermées.
- Vérifie avec `python3 /home/claude/abreges/verifclair.py <NOM>` jusqu'à « 0 à revoir ». N'utilise jamais `--poser`.
- Une erreur de fond trouvée au passage dans l'abrégé ou dans le cours : une ligne dans `clair/<NOM>.erreurs.md`, avec la preuve.
- Relis à la fin chaque « apres » comme le lecteur, à froid, dans son contexte.

Interdits : modifier un `.source.html` ou tout autre fichier, pousser sur GitHub, lancer un agent, aller sur internet ou dans un navigateur. Fichiers de travail dans `/tmp/clarte-<NOM>/`. Travaille les abrégés l'un après l'autre et écris le fichier de chacun avant de passer au suivant.
Réponse finale, cinq lignes au plus : le nombre de réécritures par abrégé, et ce sur quoi tu hésites.
