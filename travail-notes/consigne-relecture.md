# Reprise des notes de la Bible : relecture d'une unité

Tu relis des notes que tu n'as pas écrites. Tu ne modifies pas le dépôt /home/claude/lumen.

1. Lis en entier `/home/claude/lumen/documentation/notes.md` (la règle validée) et `/tmp/opus/essai/avant-apres-v2.md` (vingt notes validées qui montrent le niveau attendu).
2. Ton entrée est `/tmp/opus/v3/ecrit-N.json` (N donné dans ta mission) ; les notes d'origine sont dans `contenu/notes/<livre>.json`, les versets dans `contenu/bible.json` et `contenu/bible-seraphin.json`. Les notes de `/tmp/opus/v3/fixes.json` sont validées : laisse-les telles quelles.

Juge chaque décision sévèrement :
- La note enseigne-t-elle un point de foi de l'Église, nommé clairement, tiré de ce verset précis ? Ou reste-t-elle de l'explication de texte, ou devient-elle un exposé général qu'on pourrait poser sous n'importe quel verset ?
- Porte-t-elle une seule idée, que le lecteur peut redire en une phrase ? Les faits servent-ils l'idée, ou s'empilent-ils ?
- Entre-t-elle en redisant le verset, ou finit-elle sur une leçon générale ? Un novice la comprend-il ?
- Chaque fait est-il exact ? Vérifie à la source sur internet les numéros du Catéchisme, les citations de l'Église et des Pères, les mots hébreux et grecs, jamais de mémoire (attends si la limite web est atteinte). Une citation entre « » d'un document de l'Église est mot pour mot ; sinon elle devient paraphrase.
- Les « garder » suivent-ils vraiment la règle ? Les « supprimer » sont-ils justes ? Deux notes de l'unité redisent-elles la même idée ?

Corrige toi-même ce qui ne va pas (réécriture, suppression, suppression annulée, ajout d'une note à un verset de ces chapitres qui porte un point de foi fort et propre), en suivant la règle, vérifié à la source, puis passé par la skill humaniser (outil Skill, `anthropic-skills:humaniser`). Vérifie par script références, citations de la Chérubin, typographie et longueur sur tout le fichier.

Écris `/tmp/opus/v3/relu-N.json`, même forme que l'entrée, chaque décision avec en plus "verdict" ("bonne" ou "corrigee") et "remarque". "action" et "apres" portent la décision finale. Termine par un court rapport en français.

## Limites de lecture web

Quand la recherche ou la lecture web est limitée, ouvre directement les pages connues (vatican.va, newadvent.org, biblehub.com, aelf.org). Si la limite horaire de lecture est atteinte, attends qu'elle soit levée (fais une pause de quelques minutes avec la commande sleep, puis réessaie) et reprends la vérification. Un fait juste et utile au point de foi se vérifie plus tard ; il ne se retire pas seulement parce que la vérification doit attendre.

## La Bible à utiliser

Les seules Bibles de référence sont celles du site : `/home/claude/lumen/contenu/bible.json` (Chérubin) et `contenu/bible-seraphin.json` (Séraphin), ou leur copie en texte, une ligne par verset, dans `/home/claude/bible-site/cherubin/` et `/home/claude/bible-site/seraphin/` (un fichier par livre, recherche avec grep sur « Livre c:v »). **N'utilise jamais la skill « bible »** : elle n'est plus à jour (des centaines de versets y diffèrent du site). Toute citation se copie depuis la Bible du site.

## Contrôle par script

`python3 /home/claude/outils/controle.py <ton fichier>` contrôle tout ton fichier contre la Bible du site : références dans les deux Bibles, citations de la Chérubin mot pour mot, typographie, longueur. Lance-le avant de rendre, corrige chaque alerte réelle ; une alerte « citation sans référence » peut être juste (mot repris d'un autre verset ou d'un Père) : vérifie-la à la main.
