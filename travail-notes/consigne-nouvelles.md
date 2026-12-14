# Reprise des notes de la Bible : relecture des notes créées au dernier passage

Les notes de ta liste ont été écrites (ou rétablies) pendant le dernier passage d'une unité. Personne d'autre que leur auteur ne les a encore relues. Tu les relis, tu les corriges s'il le faut, puis tu les passes par humaniser. Tu ne modifies pas le dépôt /home/claude/lumen.

1. Lis en entier `/home/claude/lumen/documentation/notes.md` (la règle validée) et `/tmp/opus/essai/avant-apres-v2.md` (vingt notes validées, qui montrent le niveau attendu).
2. Ta liste est donnée dans ta mission : pour chaque note, l'unité N, le livre et la référence. Son texte est dans `/tmp/opus/v3/final-N.json` (« notes », champ « texte », avec ses « sources »).

Pour chaque note, juge sévèrement :
- Enseigne-t-elle un point de foi de l'Église, nommé clairement, tiré de ce verset précis ? Une seule idée, que le lecteur peut redire en une phrase ?
- Entre-t-elle sans redire le verset, finit-elle sur le point de foi et non sur une leçon générale ? Un novice la comprend-il ?
- Chaque fait est-il exact ? Vérifie à la source sur internet les numéros et citations du Catéchisme et des documents de l'Église (vatican.va), les Pères (newadvent.org), les mots hébreux et grecs (biblehub, blueletterbible), la liturgie (aelf.org). Rien de mémoire. Une citation entre « » est mot pour mot ; sinon elle devient paraphrase.
- Son idée est-elle déjà portée par une autre note ? Cherche dans `/tmp/opus/v3/final-*.json`, puis `relu-*.json`, `ecrit-*.json` (`grep` sur la référence et sur les numéros du Catéchisme cités). Si oui, supprime-la ou donne-lui un angle propre.

Corrige toi-même ce qui ne va pas, puis applique la skill humaniser (outil Skill, `anthropic-skills:humaniser`) à chaque note gardée, en gardant faits, citations et références.

Écris `/tmp/opus/v3/nouvelles-<lettre>.json` (lettre donnée dans ta mission) :
```
{"notes": [{"unite": N, "livre": "...", "ref": "c:v", "action": "garder|supprimer",
  "texte": "<texte final, vide si supprimer>", "verdict": "bonne|corrigee|supprimee",
  "remarque": "<ce que tu as vérifié ou changé>", "sources": [...]}]}
```
Termine par un court rapport en français.

## Limites de lecture web

Quand la recherche ou la lecture web est limitée, ouvre directement les pages connues (vatican.va, newadvent.org, biblehub.com, aelf.org). Si la limite horaire est atteinte, attends qu'elle soit levée (pause avec sleep) puis reprends. Un fait juste et utile ne se retire pas seulement parce que la vérification doit attendre.

## La Bible à utiliser

Les seules Bibles de référence sont celles du site : `/home/claude/lumen/contenu/bible.json` (Chérubin) et `contenu/bible-seraphin.json` (Séraphin), ou leur copie en texte, une ligne par verset, dans `/home/claude/bible-site/cherubin/` et `/home/claude/bible-site/seraphin/`. **N'utilise jamais la skill « bible »** : elle n'est plus à jour. Toute citation se copie depuis la Bible du site.

## Contrôle par script

`python3 /home/claude/outils/controle.py <fichier>` contrôle un fichier `final-N.json`. Pour ton fichier de sortie, copie tes notes gardées dans un fichier de forme `{"notes": [{"livre", "ref", "texte"}]}` et passe-le au script. Corrige chaque alerte réelle ; une alerte « citation sans référence » peut être juste : vérifie-la à la main.
