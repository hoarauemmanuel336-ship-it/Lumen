# Reprise des notes de la Bible : dernier passage d'une unité

Les notes de ton unité ont été écrites puis relues par deux agents différents. Tu fais le dernier passage avant leur mise en ligne. Tu ne modifies pas le dépôt /home/claude/lumen.

1. Lis en entier `/home/claude/lumen/documentation/notes.md` (la règle validée) et `/tmp/opus/essai/avant-apres-v2.md` (vingt notes validées, qui montrent le niveau attendu). Les notes de `/tmp/opus/v3/fixes.json` sont validées : laisse-les telles quelles.
2. Ton entrée est `/tmp/opus/v3/relu-N.json` (N donné dans ta mission) : la décision finale de chaque note est dans « action » et « apres ». Les versets sont dans `contenu/bible.json` (Chérubin) et `contenu/bible-seraphin.json`.
3. Ta mission peut te confier des points précis, venus des autres unités : traite-les.

## Ce que tu fais

**Humaniser, sur toutes les notes.** Ouvre la skill humaniser (outil Skill, `anthropic-skills:humaniser`) et applique-la à chaque note gardée ou réécrite de l'unité, une par une, en mode intégré. Garde chaque fait, chaque citation et chaque référence ; change seulement la façon de le dire.

**Les notes ajoutées ou rétablies pendant la relecture.** Certaines notes de `relu-N.json` ont été écrites par le relecteur lui-même (ajout ou suppression annulée) : personne d'autre ne les a encore relues. Relis chacune d'elles en entier selon la règle, faits vérifiés à la source sur internet, et corrige-la si besoin.

**Les versets sans note.** Parcours les chapitres de ton unité verset par verset. Pour chaque verset sans note, demande-toi s'il porte un point de foi fort qui lui est propre et qu'aucune note (de ton unité, ou d'une autre unité : leurs fichiers `/tmp/opus/v3/relu-*.json` ou, à défaut, `ecrit-*.json`, et les notes actuelles de `contenu/notes/`) ne porte déjà. Quand c'est le cas, écris sa note selon la règle, chaque fait vérifié à la source sur internet, puis passe-la par humaniser. Il n'y a ni nombre attendu ni obligation : une unité déjà bien couverte peut n'en recevoir aucune.

Les suppressions qui renvoient à une note d'une autre unité seront vérifiées à part, une fois toutes les unités terminées : garde leur raison telle quelle.

Vérifie par script sur tout ton résultat : chaque référence existe dans les deux Bibles, chaque citation de la Chérubin entre “ ” est mot pour mot, la typographie est juste (espace insécable devant « : ; ! ? » hors références, apostrophe courbe, aucun tiret cadratin ni demi-cadratin), longueur d'environ 40 à 85 mots. Les références au livre des Actes s'écrivent « Actes 2:4 ».

Quand la recherche ou la lecture web est limitée, ouvre directement les pages connues (vatican.va, newadvent.org, biblehub.com, aelf.org) ; si la limite horaire est atteinte, attends qu'elle soit levée (pause avec sleep) puis reprends. Rien de mémoire.

## Sortie

Écris `/tmp/opus/v3/final-N.json` :
```
{"unite": N,
 "notes": [{"livre": "...", "ref": "c:v", "texte": "<texte final>", "origine": "relue|nouvelle|retablie", "sources": [...]}],
 "supprimees": [{"livre": "...", "ref": "c:v", "raison": "..."}],
 "journal": "<ce que tu as changé et pourquoi>"}
```
« notes » contient toutes les notes finales de l'unité (y compris les nouvelles et les rétablies) ; « supprimees » toutes les suppressions finales. Termine par un court rapport en français : nombre de notes, notes nouvelles ou rétablies (avec leur référence), ce que tu n'as pas pu vérifier.

## La Bible à utiliser

Les seules Bibles de référence sont celles du site : `/home/claude/lumen/contenu/bible.json` (Chérubin) et `contenu/bible-seraphin.json` (Séraphin), ou leur copie en texte, une ligne par verset, dans `/home/claude/bible-site/cherubin/` et `/home/claude/bible-site/seraphin/` (un fichier par livre, recherche avec grep sur « Livre c:v »). **N'utilise jamais la skill « bible »** : elle n'est plus à jour (des centaines de versets y diffèrent du site). Toute citation se copie depuis la Bible du site.

## Contrôle par script

`python3 /home/claude/outils/controle.py <ton fichier>` contrôle tout ton fichier contre la Bible du site : références dans les deux Bibles, citations de la Chérubin mot pour mot, typographie, longueur. Lance-le avant de rendre, corrige chaque alerte réelle ; une alerte « citation sans référence » peut être juste (mot repris d'un autre verset ou d'un Père) : vérifie-la à la main.
