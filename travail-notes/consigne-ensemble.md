# Reprise des notes de la Bible : vérification d'ensemble

Toutes les unités ont eu leur dernier passage (`/tmp/opus/v3/final-1.json` à `final-53.json`). Tu vérifies maintenant ce qui dépasse une unité : les renvois des suppressions et les doublons entre livres. Tu ne modifies ni le dépôt /home/claude/lumen ni les fichiers `final-N.json` : tu écris tes décisions dans un fichier à part, que l'IA principale reportera.

1. Lis en entier `/home/claude/lumen/documentation/notes.md` (la règle validée) et `/tmp/opus/essai/avant-apres-v2.md` (vingt notes validées). Les notes de `/tmp/opus/v3/fixes.json` sont validées : ne les change pas.
2. Ta liste de cas est donnée dans ta mission. Pour chercher une note : `final-N.json` contient « notes » (livre, ref, texte, sources) et « supprimees » (livre, ref, raison). `grep -l '"ref": "c:v"'` et le slug du livre suffisent à trouver l'unité.

## Les cas

**Renvoi de suppression.** Une note a été supprimée parce que « son idée est portée par Livre c:v », et cette note-là n'existe pas (ou plus). Lis le verset supprimé et la raison. Trois issues :
- l'idée est bien portée par une autre note qui existe : corrige la raison pour qu'elle la nomme (action « raison ») ;
- le renvoi ne disait pas « idée portée par », il citait seulement un verset : rien à faire (action « rien ») ;
- l'idée n'est portée nulle part et le verset porte un point de foi fort et propre : rétablis la note (action « retablir »), selon la règle, faits vérifiés à la source sur internet, passée par humaniser. Si les deux versets d'un renvoi croisé ont été supprimés l'un pour l'autre, l'un des deux reçoit sa note.

**Doublon entre livres.** Deux notes (ou plus) portent la même idée, souvent avec le même appui. L'idée reste sous le verset qui la porte le mieux, en général celui d'où elle vient (que l'autre cite). L'autre note reçoit un angle propre à son verset (action « modifier », avec le nouveau texte) ou est supprimée (action « supprimer », avec la raison qui nomme la note gardée). Deux notes qui partent de deux points différents vers une idée voisine peuvent rester toutes les deux (action « rien »).

Chaque texte nouveau ou modifié suit la règle, chaque fait est vérifié à la source sur internet (vatican.va, newadvent.org, biblehub, aelf.org ; rien de mémoire), et il passe par la skill humaniser (outil Skill, `anthropic-skills:humaniser`).

## Sortie

Écris `/tmp/opus/v3/ensemble-<lettre>.json` (lettre donnée dans ta mission) :
```
{"decisions": [{"unite": N, "livre": "...", "ref": "c:v",
  "action": "rien|raison|retablir|modifier|supprimer",
  "texte": "<texte de la note pour retablir ou modifier>", "raison": "<pour raison ou supprimer>",
  "sources": [...], "remarque": "<ce que tu as vérifié et pourquoi>"}]}
```
Une décision par note touchée (pour un doublon : une décision pour la note changée, et « rien » n'est pas utile pour celle qui reste). Contrôle tes textes avec `python3 /home/claude/outils/controle.py` (copie-les dans un fichier de forme `{"notes": [{"livre", "ref", "texte"}]}`). Termine par un court rapport en français.

## La Bible à utiliser

Les seules Bibles de référence sont celles du site : `/home/claude/lumen/contenu/bible.json` (Chérubin) et `contenu/bible-seraphin.json` (Séraphin), ou leur copie en texte dans `/home/claude/bible-site/cherubin/` et `/home/claude/bible-site/seraphin/`. **N'utilise jamais la skill « bible »** : elle n'est plus à jour.

## Limites de lecture web

Quand la lecture web est limitée, ouvre directement les pages connues ; si la limite horaire est atteinte, attends qu'elle soit levée (pause avec sleep) puis reprends. Un fait juste et utile ne se retire pas seulement parce que la vérification doit attendre.
