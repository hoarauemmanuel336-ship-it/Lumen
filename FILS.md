# Refermer les fils laissés ouverts

**Ce qui s'est passé.** Emmanuel, en lisant « La royauté », a lu que Dieu envoie Élie « donner l'onction à deux rois ». Le texte ne dit ni qui ils sont, ni ce qu'il en advient ; plus loin, on rencontre l'un d'eux, Jéhu, sans que rien ne rappelle l'annonce. La phrase était claire, et le lecteur reste en plan. Tu cherches ce défaut-là dans une initiation, et tu le répares.

Tout se lance depuis `/home/claude/abreges/`. `python3 fils/file.py prendre` te donne ton `<NOM>` (`RIEN` : tu t'arrêtes). Une seule initiation par agent. Si `fils/<NOM>.md` existe déjà, la recherche est faite : relis-la en face du texte, garde ce qui tient, et passe à la réparation.

## 1. Lire
Lis `<NOM>.source.html` en entier, dans l'ordre, par morceaux de 250 lignes au plus, comme quelqu'un qui ne connaît rien au sujet : ce que tu sais par ailleurs comble les trous sans que tu t'en aperçoives, alors ne te fie qu'à ce qui est écrit. Pendant la lecture, tiens la liste de tout ce qui fait attendre une suite (dans le récit comme dans le raisonnement, l'introduction, les objectifs, les questions d'ouverture, les encadrés, les exercices), et raye ce qui trouve la sienne, même plusieurs leçons plus loin. À la fin, relis ce qui reste, et cherche dans tout le fichier (`grep`) avant de conclure.

## 2. Juger
Un fil est ouvert quand le lecteur attend, et que le texte ne lui donne ni la suite, ni le signe que l'on s'arrête là. Il l'est aussi quand la suite existe et que rien ne la relie à l'annonce. Une simple mention qui ne fait rien attendre n'en est pas un ; un détail laissé de côté exprès non plus. Sois exact plutôt qu'abondant : ne rien trouver est un bon résultat.
Pour chacun, dis la gêne : **réelle** (le lecteur s'arrête, se demande ce qu'il a manqué) ou **légère** (il passe, avec un petit manque).

## 3. Réparer
Tous les fils réels se réparent. Un fil léger se répare quand quelques mots suffisent et que la phrase y gagne ; sinon il reste, et tu l'écris dans ton compte rendu.
- **La réparation la plus courte qui suffit** : dire la suite, renouer plus loin, dire que la source se tait, ou retirer l'annonce. Raconter une scène entière seulement si le sens de la leçon le demande. L'initiation n'est pas là pour tout dire, et elle garde sa longueur.
- **Rien qui ne soit lu dans une source** : les cours (`cours/NN/*.txt`) et, pour la Bible, la Chérubin (`/home/claude/relais-images/ia/skills/bible/cherubin`). Quand elles se taisent, le texte s'arrête où elles s'arrêtent. Un point de doctrine garde ses conditions et son degré d'autorité.
- **Un exemple qui a rempli son rôle n'appelle pas d'épilogue.** Une scène ou un personnage cité en passant pour éclairer une idée a dit ce qu'il avait à dire : on n'y ajoute pas « et il guérit », « et il fut sauvé » par principe, mais seulement si le lecteur s'arrête vraiment pour se demander la suite. Une phrase forte qui ferme un paragraphe reste la dernière : la suite se place avant elle.
- **La réparation n'ouvre pas un nouveau fil** : un nom, un mot ou un fait ajouté est présenté et trouve lui aussi sa suite.
- **Le ton de la leçon** : la phrase se fond dans le paragraphe, comme si elle y avait toujours été.
- **L'accord de l'ensemble** : si l'exercice, son corrigé, l'essentiel ou un mot clé touche au même point, il suit.
- **La forme** : dans la source, apostrophes droites, versets `{Référence|texte}` avec un espace avant l'accolade, texte de la Chérubin mot pour mot. Le corps d'une leçon n'emploie pas « leçon 12 », « la leçon précédente » : on renoue par le contenu (« l'un des deux rois dont Dieu avait parlé à Élie »).

Corrige directement dans `<NOM>.source.html` : la version en ligne reste dans l'historique (`git show 6628505:<NOM>.source.html`). Puis `FILS=1 python3 refonte/verifier.py <NOM>` doit passer.

## 4. Écrire
`fils/<NOM>.md`, pour chaque fil : la leçon ; ce que le lecteur attend ; la gêne ; **avant** et **après**, le texte réel en entier ; la source. Puis les fils légers laissés, avec la raison, et ce qui demande une décision d'Emmanuel s'il y en a. Une erreur trouvée en passant dans un cours ou un diagramme s'écrit sur une ligne qui commence par `COURS :` ou `DIAGRAMME :`, avec le fichier, le texte réel, la correction et la preuve.

`python3 fils/file.py fini <NOM>` (la file sauvegarde elle-même sur GitHub). Aucun autre fichier, aucun agent. Réponse finale : une ligne, avec le nombre de fils réels et légers réparés, et ce qui demande une décision.

**Fichiers temporaires** : d'autres agents travaillent en même temps que toi. Tout script ou brouillon va dans un dossier à toi, `/tmp/<NOM>/` ; jamais un nom commun comme `/tmp/ed.py`, qu'un autre écraserait (c'est arrivé : une source est revenue au texte d'origine). Pour corriger, l'outil Edit sur ton `<NOM>.source.html` suffit. Avant de rendre l'initiation à la file, regarde ton `git diff 6628505 -- <NOM>.source.html` : tes réparations y sont toutes.
