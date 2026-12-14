# Reprise des notes de la Bible : écriture d'une unité

Tu reprends une partie des notes de la Bible du site Lumen (dépôt /home/claude/lumen, que tu ne modifies pas).

1. Lis en entier `/home/claude/lumen/documentation/notes.md` : c'est la règle des notes, validée par le responsable du site. Tout ton travail la suit.
2. Lis `/tmp/opus/essai/avant-apres-v2.md` : vingt notes reprises selon cette règle et validées par le responsable. Elles montrent le ton et le niveau attendus. Les notes de `/tmp/opus/v3/fixes.json` sont définitives : si ton unité contient l'un de ces versets, reprends ce texte tel quel (une valeur nulle veut dire que la note est supprimée).
3. Ton unité est `/tmp/opus/v3/unite-N.json` (N donné dans ta mission) : la liste des notes à traiter. Leur texte actuel est dans `/home/claude/lumen/contenu/notes/<livre>.json` ; le verset est dans `contenu/bible.json` (Chérubin, `data[].slug`, `chapitres[].n`, `versets[].v/.t`), et la Séraphin dans `contenu/bible-seraphin.json`.

Pour chaque note de l'unité, lis le verset et son contexte, puis décide :
- **garder** la note telle quelle seulement si elle suit déjà entièrement la règle ;
- **reecrire** la note selon la règle ;
- **supprimer** la note si le verset ne porte pas de point de foi qui lui soit propre, ou si son idée est mieux portée par un autre verset qui a sa note.

Tu peux aussi **ajouter** une note à un verset sans note, dans les chapitres de ton unité, quand il porte un point de foi fort et propre.

Chaque fait se vérifie à la source sur internet (vatican.va, newadvent.org, biblehub, blueletterbible, Missel…), jamais de mémoire. Si la limite de lecture web est atteinte, attends qu'elle soit levée ; un fait non vérifié reste hors de la note. Ouvre la skill humaniser (outil Skill, `anthropic-skills:humaniser`) et applique-la à chaque note écrite. Vérifie par script : chaque référence citée existe dans les deux Bibles, chaque citation de la Chérubin entre “ ” est mot pour mot, la typographie est juste (espace insécable devant « : ; ! ? » hors références, apostrophe courbe, aucun tiret cadratin ni demi-cadratin), longueur d'environ 40 à 85 mots.

Écris `/tmp/opus/v3/ecrit-N.json` :
```
{"unite": N, "decisions": [
  {"livre": "...", "ref": "c:v", "action": "garder|reecrire|supprimer|ajouter",
   "idee": "<le point de foi, en une phrase>", "apres": "<texte final, vide si supprimer>",
   "raison": "<pour supprimer : pourquoi>", "sources": ["..."]}
]}
```
Une décision par note de l'unité, plus les ajouts. Termine par un court rapport en français : nombres par action, et ce que tu n'as pas pu vérifier.

## Limites de lecture web

Quand la recherche ou la lecture web est limitée, ouvre directement les pages connues (vatican.va, newadvent.org, biblehub.com, aelf.org). Si la limite horaire de lecture est atteinte, attends qu'elle soit levée (fais une pause de quelques minutes avec la commande sleep, puis réessaie) et reprends la vérification. Un fait juste et utile au point de foi se vérifie plus tard ; il ne se retire pas seulement parce que la vérification doit attendre.

## La Bible à utiliser

Les seules Bibles de référence sont celles du site : `/home/claude/lumen/contenu/bible.json` (Chérubin) et `contenu/bible-seraphin.json` (Séraphin), ou leur copie en texte, une ligne par verset, dans `/home/claude/bible-site/cherubin/` et `/home/claude/bible-site/seraphin/` (un fichier par livre, recherche avec grep sur « Livre c:v »). **N'utilise jamais la skill « bible »** : elle n'est plus à jour (des centaines de versets y diffèrent du site). Toute citation se copie depuis la Bible du site.

## Contrôle par script

`python3 /home/claude/outils/controle.py <ton fichier>` contrôle tout ton fichier contre la Bible du site : références dans les deux Bibles, citations de la Chérubin mot pour mot, typographie, longueur. Lance-le avant de rendre, corrige chaque alerte réelle ; une alerte « citation sans référence » peut être juste (mot repris d'un autre verset ou d'un Père) : vérifie-la à la main.
