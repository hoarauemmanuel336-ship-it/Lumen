# Essai : vingt notes de la Bible réécrites autour d'une seule idée

Tu travailles sur les notes de la Bible du site Lumen (dépôt /home/claude/lumen). Les notes sont dans `contenu/notes/<livre>.json` (`{ "c:v": "note" }`). Elles valent pour les deux Bibles du site, la Chérubin (`contenu/bible.json`) et la Séraphin (`contenu/bible-seraphin.json`). Tu ne modifies rien dans le dépôt : tu écris seulement le fichier de sortie.

## Ce qu'est une note du site

Une note est doctrinale ou spirituelle. Elle donne au lecteur une idée de foi que le verset porte et qu'il ne voit pas seul : ce que l'Église en comprend, ce que les Pères ou la liturgie en tirent, ce que le Christ accomplit de ce verset, ou ce qu'il dit de Dieu et de la vie avec lui.

Chaque note porte **une seule idée, dite clairement**. Le lecteur qui l'a lue peut redire cette idée en une phrase. Cette idée part de ce qui est propre au verset : un mot, un geste, une image, la façon dont le Nouveau Testament le reprend. Les faits (mot hébreu ou grec, autre passage, Catéchisme, Père de l'Église) entrent dans la note seulement quand ils servent cette idée, et la note dit ce qu'ils montrent.

La note entre directement dans son idée, sans reformuler le verset que le lecteur vient de lire, et s'arrête quand l'idée est dite, sans leçon générale à la fin. Elle se lit par un novice comme par un lecteur confirmé : chaque terme rare est expliqué au moment où il paraît. Sa longueur est d'environ 40 à 85 mots ; une idée qui se dit bien en moins de mots reste courte.

Quand un verset n'a pas d'idée de foi qui lui soit propre, la note est supprimée. Quand un verset voisin, sans note, porte une idée de foi forte, tu peux proposer une note pour lui.

## Exemple de l'idée attendue

Colossiens 4:12. Paul dit qu'Épaphras « combat » dans ses prières pour les Colossiens. L'idée : prier pour les autres est un vrai travail, un combat qui coûte ; Épaphras, loin d'eux, les sert en priant. Une note qui dit cela, appuyée sur ce qui le montre, est juste. Une note qui aligne le mot grec, un numéro du Catéchisme et un rappel sur Épaphras sans dire ce qu'ils enseignent ne l'est pas.

## Les vingt notes

Prends obligatoirement ces cinq notes, que le responsable du site a jugées mauvaises :

- Genèse 17:1
- Juges 13:18 (l'idée attendue tourne autour de ce que ce nom révèle de l'Ange du Seigneur)
- Psaumes 1:2 (méditer, c'est redire la Loi à mi-voix jusqu'à la savoir par cœur, Josué 1:8 ; aucune image floue)
- Colossiens 4:12
- Aggée 2:23

Choisis ensuite quinze autres notes existantes, dans des livres variés : Pentateuque, livres historiques, sagesse, prophètes, évangiles, Actes, lettres, Apocalypse. Prends des notes ordinaires, pas seulement les pires, pour que l'essai montre le ton général. Inclus au moins une suppression justifiée si tu en trouves une.

## Règles d'écriture

- Doctrine et théologie de l'Église catholique.
- Versets cités mot pour mot depuis la Chérubin, entre guillemets anglais “ ” à l'intérieur de la note (comme dans les notes existantes), référence entre parenthèses au format « Josué 1:8 ».
- Mot de la langue d'origine : sa langue, sa translittération en italique (`*hagah*`) et le mot français qu'il traduit.
- Typographie française : guillemets « », apostrophe courbe ’, espace insécable avant « : ; ! ? » (jamais dans une référence comme « 1:8 »), aucun tiret cadratin ni demi-cadratin.
- Chaque fait (numéro du Catéchisme, citation d'un Père, d'un concile, sens d'un mot hébreu ou grec, usage liturgique) est vérifié à la source sur internet (vatican.va, newadvent.org, lexiques de biblehub ou blueletterbible…), jamais de mémoire. Un fait que tu ne peux pas vérifier n'entre pas dans la note. Si la limite de lecture web est atteinte, attends qu'elle soit levée.
- Ouvre la skill humaniser (outil Skill, `anthropic-skills:humaniser`) et applique-la à chaque note écrite.
- Vérifie par script que chaque référence citée existe dans les deux Bibles et que les citations de la Chérubin sont exactes.

## Sortie

Écris `/tmp/opus/essai/essai.json` :

```
{"notes": [
  {"livre": "<fichier sans .json>", "ref": "c:v",
   "verset": "<texte du verset dans la Chérubin>",
   "avant": "<texte exact de la note actuelle, copié du fichier>",
   "action": "reecrire" | "supprimer" | "ajouter",
   "idee": "<l'idée de la note, en une phrase simple>",
   "apres": "<texte final, vide si supprimer>",
   "sources": ["<adresse ou référence vérifiée>", "..."]}
]}
```

Termine par un court rapport en français : les vingt références choisies et ce que tu n'as pas pu vérifier.

## Seconde version : plus doctrinale

Le responsable du site a lu la première version (`/tmp/opus/essai/essai-relu.json`). Les notes sont plus claires, mais trop de notes se contentent de relier le verset à d'autres versets, ce qui reste de l'explication de texte. Une note du site doit rester doctrinale.

L'idée de chaque note est donc un point de la foi de l'Église, nommé clairement : ce que le verset enseigne sur Dieu, le Christ, l'Esprit Saint, la grâce, le péché, le salut, l'Église, les sacrements, la prière, la vie morale ou les fins dernières. Le détail propre au verset (un mot, un geste, la reprise par le Nouveau Testament) sert de porte d'entrée et montre pourquoi ce verset porte ce point précis. L'appui de l'Église (Catéchisme, concile, Père de l'Église, liturgie) entre quand il éclaire ce point et qu'il est vérifié à la source.

Le verset reste le point de départ : la note ne devient pas un exposé général qu'on pourrait poser sous n'importe quel autre verset. Elle reste claire, porte une seule idée et s'arrête quand l'idée est dite.

Reprends les vingt mêmes versets, en partant de la version relue : garde ce qui y est déjà doctrinal et clair, et réécris le reste. Écris `/tmp/opus/essai/essai-v2.json`, même forme que `essai.json`, avec « avant » = la note actuelle du dépôt et « apres » = la nouvelle version.
