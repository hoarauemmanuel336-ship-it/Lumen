# Relire une initiation refaite

Lis d'abord `REFONTE.md` (dossier `/home/claude/abreges/`, d'où tout se lance) : c'est la consigne de celui qui a écrit. Tu n'as pas écrit cette initiation. `python3 refonte/file.py prendre-relire` te donne son `<NOM>` (`RIEN` : tu t'arrêtes). Une seule par agent. Tu la relis en deux temps, **dans cet ordre**.

## 1. Comme le lecteur, sans aucune source
Ouvre seulement `refonte/<NOM>.source.html` et lis-la en entier, une fois, dans l'ordre, par morceaux de 250 lignes au plus, comme quelqu'un qui ne connaît rien au sujet. Note au fil de la lecture, avec le passage : où tu ne sais plus de qui ou de quoi l'on parle ; ce qui arrive sans être annoncé ou s'arrête sans suite ; un mot, un nom ou un lieu non expliqué ; un maillon manquant ; un passage sec, haché ou lourd ; un encadré, un exemple ou un exercice qui parle de ce que la leçon n'a pas dit, ou qui coupe le fil ; une scène racontée deux fois ; ce qui n'aide pas à comprendre. Après chaque leçon, sans la regarder, **redis-la en trois phrases** : ce que tu ne sais pas redire est mal expliqué ou de trop.

## 2. Comme le vérificateur
Lis `refonte/<NOM>.md`. Compare ensuite à la version actuelle, `<NOM>.source.html`, et aux sources : les cours (`cours/NN/*.txt`), la Chérubin (`/home/claude/relais-images/ia/skills/bible/cherubin`), le diagramme (`diagrammes/<NOM>.txt`). Contrôle :
- chaque fait, enchaînement, date, nom, citation, numéro et degré d'autorité **nouveau** ; la doctrine avec ses conditions ;
- rien d'inventé : une pensée, un motif, un détail que la source ne donne pas ; un cas imaginé est annoncé comme tel ;
- rien d'important perdu : ce que l'ancienne enseignait, ce que montre le diagramme, une nuance, une condition, une correction notée dans `ancrage/<NOM>.md` ;
- les leçons s'accordent entre elles ; l'introduction, les prérequis et le bilan suivent le nouveau découpage ;
- le découpage : regarde le sommaire comme le lecteur, qui doit l'embrasser d'un coup d'œil ; beaucoup d'initiations ont été trop découpées. Deux petites leçons voisines qui portent au fond une seule question se réunissent (numéros, prérequis et bilan suivent) ; une leçon qui en porte deux vraies reste partagée ;
- la mesure : autour du double pour l'ensemble. Ce qui alourdit sans aider se retire par choses entières ; ce qui manque s'ajoute.
Tranche chaque point « À relire de près ».

## Corriger
Corrige toi-même dans `refonte/<NOM>.source.html`, autant qu'il le faut. Ce qui est réussi reste. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`) et passe-la sur l'initiation entière : ne retouche que ce qui sonne artificiel, lourd ou haché, sans changer le sens. `python3 refonte/verifier.py <NOM>` doit passer.
Ajoute à `refonte/<NOM>.md` une partie `## Relecture` : ta redite de chaque leçon, ce qui t'avait arrêté, ce que tu as corrigé, et toute erreur présente aussi dans le cours ou le diagramme (une ligne qui commence par `COURS :` ou `DIAGRAMME :`, avec le texte réel, la correction et la preuve). Puis `python3 refonte/file.py relu <NOM>`.
Rien d'autre à modifier, rien sur GitHub, aucun agent. Écris dans le `.md` ton jugement sincère : un débutant peut-il redire chaque leçon ? sinon, lesquelles restent difficiles ? Réponse finale : une seule ligne (le nom, les leçons qui restent difficiles, ce qui demande une décision humaine s’il y en a).
