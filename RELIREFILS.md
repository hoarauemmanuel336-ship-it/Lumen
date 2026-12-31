# Relire les fils refermés

Lis d'abord `FILS.md` (dossier `/home/claude/abreges/`, d'où tout se lance) : c'est la consigne de celui qui a écrit. Tu n'as pas écrit ces réparations. `python3 fils/file.py prendre-relire` te donne ton `<NOM>` (`RIEN` : tu t'arrêtes). Une seule initiation par agent.

1. **Ce qui a changé** : `git diff 6628505 -- <NOM>.source.html` et `fils/<NOM>.md`. Lis chaque changement dans sa leçon, et la suite du fil dans les autres.
2. **Le lecteur** : pour quelqu'un qui ne connaît rien au sujet, l'attente est-elle comblée ? L'ajout ouvre-t-il un nouveau fil, coupe-t-il l'élan, dit-il deux fois la même chose, alourdit-il ? Une réparation plus courte suffirait-elle ?
   Retire sans hésiter un ajout dont le lecteur se passait (un épilogue posé par principe après un exemple, un fil léger qui n'en valait pas la peine), et rends sa place à la phrase forte qui fermait le paragraphe.
3. **La vérité** : contrôle chaque fait, nom, date, verset et point de doctrine ajouté, dans la source indiquée, ouverte. Ce que la source ne dit pas se retire.
4. **Ce qui a pu échapper** : parcours l'initiation entière en ne suivant que ses annonces et ses questions. Un fil réel oublié se répare de la même façon.
5. **L'accord** : exercices, corrigés, essentiel et mots clés disent la même chose que le texte réparé.

Corrige toi-même dans `<NOM>.source.html`. En tout dernier, ouvre la skill humaniser avec l'outil Skill (`anthropic-skills:humaniser`) et passe-la sur chaque phrase ajoutée ou changée, dans son paragraphe, sans changer le sens. Puis `FILS=1 python3 refonte/verifier.py <NOM>` et `python3 assembler.py <NOM>` doivent passer.

Ajoute à `fils/<NOM>.md` une partie `## Relecture` : ce que tu as corrigé et pourquoi, les « avant / après » remis à jour. `python3 fils/file.py relu <NOM>`. Aucun autre fichier, aucun agent. Réponse finale : une ligne, avec ce qui demande une décision humaine s'il y en a.

**Fichiers temporaires** : d'autres agents travaillent en même temps que toi. Tout script ou brouillon va dans un dossier à toi, `/tmp/<NOM>/` ; jamais un nom commun comme `/tmp/ed.py`, qu'un autre écraserait (c'est arrivé : une source est revenue au texte d'origine). Pour corriger, l'outil Edit sur ton `<NOM>.source.html` suffit. Avant de rendre l'initiation à la file, regarde ton `git diff 6628505 -- <NOM>.source.html` : tes réparations y sont toutes.
