# Relire une leçon modèle

Lis d'abord `MODELES.md` (même dossier, `/home/claude/abreges/`). Un autre agent a écrit la leçon modèle `<GENRE>` ; tu ne l'as pas écrite. Tu la relis en deux temps, **dans cet ordre**.

## 1. Comme le lecteur, sans aucune source
Ouvre seulement `modeles/<GENRE>.lecon.html` et lis-la une fois, dans l'ordre, comme quelqu'un qui ne connaît rien au sujet. Note au fil de la lecture, avec le passage : chaque endroit où tu ne sais plus de qui ou de quoi l'on parle, ce qui arrive sans être annoncé ou s'arrête sans suite, un mot non expliqué, un maillon manquant dans un raisonnement, un passage sec, haché ou lourd, un encadré qui coupe le fil, une chose qui n'aide pas à comprendre. Puis, sans regarder la leçon, **redis-la avec tes mots** en quinze lignes, comme à un ami. Relis ensuite la leçon : ce que tu n'as pas su redire est mal expliqué ou de trop.

## 2. Comme le vérificateur
Ouvre alors le cours (`cours/NN/*.txt`), la Bible Chérubin (`/home/claude/relais-images/ia/skills/bible/cherubin`) et la leçon actuelle dans `<NOM>.source.html`. Contrôle chaque fait, chaque enchaînement, chaque date, citation, numéro et degré d'autorité ; la doctrine et ses conditions ; ce qui aurait été inventé (une pensée, un détail, un motif que la source ne donne pas) ; ce que la leçon actuelle disait d'important et qui a disparu.

## Corriger
Corrige toi-même dans `modeles/<GENRE>.lecon.html`, autant qu'il le faut pour que la leçon devienne un vrai modèle : c'est elle qu'Emmanuel lira pour juger. Ce qui est réussi reste. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`) et passe-la sur la leçon entière. `python3 /home/claude/abreges/modeles/verifier.py <GENRE>` doit passer.
Ajoute à `modeles/<GENRE>.md` une partie `## Relecture` : ta redite, ce qui t'avait arrêté, ce que tu as corrigé.
Rien d'autre à modifier, rien sur GitHub, aucun agent. Réponse finale : cinq lignes au plus, dont ton jugement sincère : un débutant peut-il redire cette leçon ?
