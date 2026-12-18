# Relecture 1 · Introduction et « Un seul Dieu » (0 → 236,7 s)

Copie regardée : /tmp/relecture-1.html (assemble.py), images toutes les secondes de 0 à 242 s, puis images rapprochées (0,3 à 0,5 s) aux passages délicats, agrandissements recadrés, et téléphone tenu droit (--portrait).

## Défauts, du plus grave au moins grave

### 1. La carte n'a ni îles, ni lacs, et le Nil n'atteint pas la mer (commun, carte-proche-orient.json)
- **Instants** : 74 → 118 s, 150 → 175 s, 209 → 214 s (et toutes les autres parties qui reprennent C.carte).
- **Ce qui est faux** : dans les données, Chypre, la Crète, Rhodes et les autres îles sont réduites à des lignes de 2 points (la simplification les a écrasées) : la Méditerranée orientale est vide entre la Grèce, l'Égypte et la Syrie (bien visible à 173 s et 212 s). Les trois lacs (lac de Tibériade, mer Morte) sont aussi des lignes de 2 points : le Jourdain finit dans le vide au sud de Jérusalem (visible au cadrage du Sinaï, 95 → 118 s, et à 156 s). Le Nil s'arrête à Memphis (point du monde 718 ; 684) alors que la côte du delta est vers y 610-625 : au cadrage du Sinaï (zoom 2,3), le fleuve s'arrête à 150 px de la mer (115 s, sous « UN DON · LA DÉLIVRANCE »). L'Euphrate commence au milieu des terres, à sa grande boucle (1092 ; 247), sans son cours supérieur.
- **Correction** : reprendre Natural Earth 10 m sans écraser les polygones fermés (îles), avec les lacs (mer Morte, lac de Tibériade), les deux bras du delta (Rosette et Damiette) et le cours supérieur de l'Euphrate et du Tigre.

### 2. Les sous-titres commencent par la ponctuation de la phrase d'avant (lecteur.js, tout le film)
- **Instants** : 7 s « » C'est la première phrase… », 111 s « » Le premier commandement… », 131 s « : « Écoute, Israël… », 142 s « » Ces deux phrases… », 169 s « » Le Dieu d'Israël… », 194 s « ». Jésus a gardé… », 209 s « » Et saint Paul… », 226 s « » La foi au Dieu unique… ». La phrase d'avant reste, elle, sans son guillemet fermant.
- **Cause** : dans instants.json, « » » et « : » sont des mots à part, placés au début de la phrase suivante ; la découpe des sous-titres ferme la phrase sur « face. », et le « » » resté seul part avec la suivante. À 193,9 s, le mot est « ». » alors que le texte final dit « Dieu. » » : il porte un point parasite.
- **Correction** : dans la découpe des sous-titres, rattacher à la phrase précédente tout mot fait seulement de ponctuation (» : ; ” . ,) ; corriger le mot « ». » en « » » dans instants.json.

### 3. Deux textes posés l'un sur l'autre, illisibles
- **172,8 → 173,6 s** : « TOUTES LES NATIONS » entre à la place exacte de « VIᵉ SIÈCLE AV. J.-C. · L'EXIL », qui s'efface encore : pendant près d'une seconde, les deux étiquettes se mêlent (« VI° S ITEOCULTEE SA VL.E… »).
- **203,8 → 204,3 s** : la citation de Marc 12:29 entre sur l'étiquette « LE PREMIER DE TOUS LES COMMANDEMENTS ? », à la même hauteur.
- **Correction** : éteindre la première étiquette avant que l'autre paraisse, ou les poser à des places différentes.

### 4. 1 Corinthiens 8:6 : le premier « un seul » ne prend pas la crème quand la voix le dit, et la première ligne reste éteinte
- **Instants** : 215,2 s (la voix dit « qu'un seul Dieu »), jusqu'à 229,5 s.
- **Ce qui est faux** : le « un seul » de « un seul Seigneur, Jésus Christ » passe en crème à 220,2 s, mais celui de « un seul Dieu, le Père » reste blanc jusqu'à 229,5 s. Cause : `Q('un seul Dieu, le Père', 213)` cherche « un », alors que la voix a le mot « qu'un » ; la recherche trouve donc le Credo de la partie « Ce que Dieu est » (vers 760 s). De plus, la première ligne (« pour nous il n'y a qu'un seul Dieu, le Père, ») ne s'allume jamais en blanc plein : elle reste grise après 216,8 s, quand les trois autres lignes restent allumées. Le spectateur voit le Fils mis en avant et le Père laissé dans l'ombre, alors que le verset met les deux « un seul » en parallèle.
- **Correction** : `Q('qu’un seul Dieu, le Père', 213)` ; vérifier pourquoi la ligne 1 retombe au gris, et la laisser allumée comme les autres.

### 5. La carte déborde dans la bande des sous-titres et sous la barre de lecture
- **Instants** : 74 → 118 s, 150 → 175 s, 209 → 214 s.
- **Ce qui est faux** : le Nil, la mer Rouge, le golfe d'Aqaba et la côte d'Arabie descendent jusqu'en bas de l'image et traversent les lettres des sous-titres (« un dieu de l'orage » à 80 s, « Le Dieu qui l'a libéré demande… » à 115 s). La skill réserve cette bande aux sous-titres.
- **Correction** : couper la carte à y 880, avec un fondu doux de 820 à 880.

### 6. Étiquettes de la carte traversées par les tracés
- ÉGYPTE : le Nil passe entre le P et le T, ou sur le E final (74 → 118 s, 173 s).
- MÉSOPOTAMIE : le Tigre et l'Euphrate passent sur le É et sur le I (75 → 90 s, 173 s).
- GRÈCE et « Corinthe » : la côte grecque passe dans les lettres (172 → 214 s).
- « Babylone » : l'Euphrate traverse le mot (151 → 170 s).
- « LE PREMIER COMMANDEMENT » (112 → 118 s) commence sur la côte ouest du golfe d'Aqaba et s'étend sur l'Arabie : on pourrait lire que le commandement est donné en Arabie. « UN DON · LA DÉLIVRANCE » est posé sur le bout du Nil et sur la route.
- À 173 s, « ISRAËL » recouvre « Jérusalem ».
- **Correction** : poser chaque étiquette dans un espace vide de la carte (MÉSOPOTAMIE entre les deux fleuves, plus au sud-est ; ÉGYPTE à l'ouest du Nil), ou lui donner une ombre noire floue ; mettre « LE PREMIER COMMANDEMENT » dans le Sinaï ou au-dessus de lui, du côté ouest.

### 7. Citations posées sur les tracés de la carte
- **Exode 20:2-3 (101 → 112 s)** : la côte du Levant et le Jourdain traversent « pays d'Égypte, de la » ; la côte du delta passe sous la référence. **Isaïe 45:5 (163 → 170 s)** : l'Euphrate, le Tigre et la côte passent derrière la phrase et sous « Isaïe 45:5 ».
- **Correction** : un voile plus fort (carte à 15 % au plus) ou une ombre douce sous le bloc de la citation, comme le demande la skill.

### 8. La nef de l'ouverture : les arcs ne reposent pas sur les piliers (0 → 16 s)
- **Ce qui est faux** (agrandi à 3 s) : chaque arc de l'arcade retombe entre deux traits de pilier, décalé d'une demi-travée ; les piliers sont des traits simples, sans épaisseur ni chapiteau ; de petits traits obliques flottent en haut des piliers ; les fenêtres hautes empiètent sur la naissance des arcs. Les arcs, un peu brisés, ne répondent pas à la voûte en plein cintre.
- **Correction** : chaque arc part du chapiteau d'un pilier (deux traits, les deux faces) et retombe sur le suivant ; arcs en plein cintre comme la voûte, raccourcis par la perspective ; fenêtres au-dessus de l'arcade, sous la corniche.

### 9. Le chemin des six étapes est trop petit pour un téléphone (38 → 69 s ; C.chemin, commun)
- **Ce qui est faux** : les chiffres des stations ont 20 px, sous la règle des 24 px ; les noms ont 25 px. Sur un téléphone tenu droit, cela fait environ 4 à 5 px à l'écran : illisible. La figure n'occupe que la bande y 300 → 640.
- **Correction** : noms à 38-40 px, chiffres à 28 px au moins, cercles agrandis d'autant (la synthèse reprend la même figure).

### 10. La citation de Tertullien part trop tôt
- **Instants** : la voix finit « il n'est pas Dieu » à 193,06 s ; la scène se ferme à tJesus − 0,5 = 193,46 s et la citation a disparu à 193,9 s, moins d'une seconde après le dernier mot.
- **Correction** : garder la citation jusqu'à 195,5 s environ, et faire revenir le Shema à partir de 195 s.

### 11. « Shema » s'écrit trois secondes après que la voix l'a nommé
- **Instants** : la voix dit « le Shema » à 126,8 s ; le mot « Shema » paraît sous שמע vers 129,8 s, et « ÉCOUTE » vers 130,8 s (la voix dit « écoute » à 130,0 s).
- **Correction** : « Shema » à 126,8 s, « ÉCOUTE » à 130,0 s.

### 12. Écran noir sur deux phrases
- **118,4 → 120,4 s** : « Israël en a fait sa prière. » se dit sur le noir.
- **175,5 → 177,5 s** : « Pourquoi ne peut-il y en avoir qu'un ? » se dit sur le noir, où seul un filet commence à se tracer.
- **Correction** : une image pour chaque phrase (par exemple la première lettre du Shema qui commence à s'écrire, puis un « un » ou un point d'interrogation qui devient « le Créateur »).

### 13. La première phrase de « Un seul Dieu » se dit sous le titre
- **Instants** : « Israël est un petit peuple, installé entre de grands empires » se dit de 70,0 à 73,3 s, sous le titre ; Israël, ÉGYPTE et MÉSOPOTAMIE ne sont tous à l'écran que vers 74,5 s.
- **Correction** : tracer la carte plus vite à partir de 72,4 s, pour qu'Israël et les deux empires soient là vers 73 s.

### 14. « plus qu'un nombre » : l'image montre seulement le nombre (24,6 → 28,9 s)
- **Ce qui est faux** : la voix dit que la phrase dit « beaucoup plus qu'un nombre », et l'image montre un grand « 1 » gris, qui disparaît ensuite. Rien ne fait voir le « plus ».
- **Correction** : faire naître les quatre « celui qui… » du « 1 », qui passe au second plan, ou les montrer qui se posent autour de lui.

### 15. La ligne des siècles (16 → 24 s)
- « AUJOURD'HUI » sort par le bord droit de l'image et y est coupé (17,6 → 18,2 s). La ligne n'a aucun repère (pas de date, pas de profondeur) : « Cette phrase vient de loin » se lit comme une règle qui défile.
- **Correction** : éteindre l'étiquette avant le bord ; donner à la ligne quelques repères, ou la profondeur annoncée dans le plan.

### 16. Le retour du Credo est bref (231,5 → 233,4 s)
- **Ce qui est faux** : le Credo n'est entier qu'environ 1,8 s, et il s'efface déjà quand la voix dit « dans le Credo » (233,6 s).
- **Correction** : faire naître le Credo autour de « un seul » dès 230,8 s, et le garder entier jusqu'à 233,9 s (le titre suivant entre à 234,07 s, avec 0,35 s de fondu).

### 17. Les dieux des nations (74 → 90 s)
- « qui se combattent » (83,1 → 83,9 s) : la foudre de Hadad et la bêche de Marduk se déplacent d'environ 100 px, avec une faible lueur entre elles : le combat se lit à peine.
- La bêche de Marduk se lit comme une flèche. La foudre de Hadad n'a de branches qu'à un bout (le carnet annonçait des branches aux deux bouts).
- **Correction** : un choc plus net (les deux signes qui se heurtent et rebondissent) ; une lame de bêche plus large et triangulaire, à manche court ; la fourche aux deux bouts.

### 18. Petits défauts
- 181 → 185 s : pendant sa descente, le disque ailé couvre le soleil et donne une forme hybride (un insecte dans le soleil) ; la foudre de Hadad passe sur « SES CRÉATURES ».
- 203,5 → 204,0 s : la voix commence « Voici le premier » avant que la citation de Marc soit visible ; ses premiers mots s'allument alors qu'elle entre encore en fondu.
- 24,8 s : le « 1 » entre sur l'étiquette « ISRAËL · DES SIÈCLES D'HISTOIRE », qui s'efface encore.

## Ce que j'ai regardé
- Images toutes les secondes, de 0 à 242 s, en planches avec les mots de la voix.
- Images rapprochées à 15,8-18,3 s, 24,3-25,2 s, 82,6-84,6 s, 172,6-175 s, 193,3-193,9 s, 203,5-204,4 s, 215,6-236,7 s.
- Agrandissements : la nef (3 s), le Sinaï et la route de l'Exode (98 s, 115 s), Exode 20 sur la carte (105 s), le départ de l'exil (156 s), la carte de toutes les nations (173,4 s), Tertullien (192 s), les lignes de 1 Corinthiens 8:6.
- Téléphone tenu droit : 12, 45, 80, 105, 135, 146, 167, 192 et 221 s.
- Les données de la carte (côtes, fleuves, lacs), le code des citations et la découpe des sous-titres, pour trouver les causes.

## Ce qui m'a paru juste
- Les six citations (Exode 20:2-3, Deutéronome 6:4-5, Isaïe 45:5, Tertullien, Marc 12:29, 1 Corinthiens 8:6) sont identiques au texte final, avec leurs références, leurs guillemets et les guillemets anglais pour la parole rapportée dans Marc.
- L'hébreu est juste : שמע ישראל, sans points-voyelles, écrit de droite à gauche.
- Le Credo est à la même place et à la même taille à 6 s et à 232 s.
- Les mots des citations s'allument en même temps que la voix.
- Les stations du chemin s'allument chacune au moment où la voix l'annonce.
- L'idée des astres adorés qui descendent rejoindre les créatures sous « le Créateur » est forte.
- La route de l'exil remonte par Damas et suit l'Euphrate.
- Le Shema revient en crème quand Jésus le cite.
- Sur le fond, rien n'est contraire à la doctrine.
