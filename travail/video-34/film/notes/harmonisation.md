# Plan harmonisé (IA principale), après les quatre notes

Chaque main lit ce fichier en entier, puis les notes des trois autres (notes/main-1.md … main-4.md), avant de composer.

## Ce qui a changé dans le cadre commun

- **Instants des mots** : audio/instants.json est corrigé. Les mots sont maintenant toujours croissants ; les mots placés à la fin d'un silence (début de phrase) sont les repères sûrs et les mots qui les suivent ont été répartis après eux. Les décalages relevés par la main 3 (« Toutes les perfections », « le Seigneur », « Le psaume le prie ainsi », les « » » mal placés) sont réglés. Reconstruisez avec assemble.py pour en profiter. Vos instants notés à la main peuvent avoir bougé de quelques dixièmes : prenez-les toujours par FILM.quand et FILM.finDe.
- **Nouveaux dessins communs dans commun.js** (à reprendre tels quels) :
  - `C.shema(c, x, y, taille, prog, { sens, alpha, couleur })` : שמע ישראל écrit de droite à gauche, et sous שמע « Shema » puis « ÉCOUTE » (o.sens 0→1). Renvoie les positions des deux mots.
  - `C.chemin(c, { prog, noms:[…6], actif, allume:[…6], x0, x1, y0, y1, alpha })` : le chemin des six étapes, numérotées 1 à 6, noms tirés de `C.ETAPES`, alternés au-dessus et au-dessous. `actif` : la station dite à cet instant (crème) ; `allume[i]` la rallume en crème. `C.cheminPoints(o)` donne la place des six stations. Cadre par défaut x 200 → 1720, y 640 → 300.
  - `C.source(…, { cibles: [[x, y, prog], …], impulsions })` : un rayon crème part de la source vers chaque créature (l'existence donnée) ; `impulsions` fait courir des pulsations le long des rayons.
  - `C.chene`, `C.homme`, `C.etoile` avec `{ pointille: true }` : la créature seulement pensée (contour en pointillé, sans lumière). Plein et allumé : elle existe.
  - `C.credo(…, { suite })` : la phrase continue à la ligne, « le Père tout-puissant » (la première ligne prend alors sa virgule).
- **Fin du film** : le titre de fin entre à 1156 s (F.FIN = 1165), pour laisser lire Deutéronome 6:5.
- **Synthèse** : elle n'a pas de titre (comme l'introduction). La main 4 ouvre la synthèse par sa propre transition franche, et le Credo se pose à l'instant où la voix le dit.

## Règles qui valent pour toutes les mains

- **Les titres de partie** (cadre.js) couvrent tout l'écran de t − 0,25 à t + 2,4 environ. Aucune scène de partie ne paraît pendant un titre : la vôtre s'ouvre après son fondu et se ferme avant le titre suivant.
- **Dieu** : avant « Celui qui est », il ne paraît qu'en mots (Israël en crème, « le Créateur », les citations). La source naît dans la partie de la main 3 et reste ensuite la seule manière de le montrer. Le Christ : la Croix, le Nom, ou la lumière ; jamais un visage.
- **L'hébreu** s'écrit sans points-voyelles, partout, comme le Nom : אדני (et non אֲדֹנָי), חסד, רחמים, רחם, אמת, אמן, היה.
- **Les références** : en mono crème sous la citation, nom du livre en entier (« 1 Corinthiens 12:3 »). Hors Bible :
  - « Tertullien, Contre Marcion I, 3 · Catéchisme 228 » ;
  - « Saint Augustin, Confessions III, 6, 11 » (main 4) ; la main 3 cite Augustin sans phrase entre guillemets : son nom suffit, en étiquette « SAINT AUGUSTIN ».
  - Thomas d'Aquin : « SAINT THOMAS D'AQUIN » en étiquette, sans *ipsum esse subsistens*, que la voix ne dit pas.
- **Les citations** : le texte final fait foi (c'est ce que dit la voix) ; il a été relu contre la Chérubin.
- **Le Credo** de l'ouverture et du retour à 231,5 s : x 960, y 400, taille 84 (main 1). La main 4 le pose où sa composition le demande, même dessin.
- **La carte** : étiquettes de régions arrêtées pour tous : ÉGYPTE, MÉSOPOTAMIE, ISRAËL, GRÈCE. Le lieu « horeb » de la carte s'appelle « Sinaï » chez la main 1 (la voix dit « Au Sinaï ») et « Horeb » chez la main 2 (« la montagne de l'Horeb ») : c'est le même point. La main 1 écrit dans son carnet le cadrage exact de sa carte « Israël parmi les nations » ; la main 4 le reprend en E.
- **Trajets** (sortie d'Égypte, route de l'exil par l'Euphrate) : tracés par la main 1, en traits doux et pointillés, comme indicatifs. Aucun crédit à ajouter.

## Figures partagées entre mains

Deux figures sont composées par une main et reprises par une autre. La main qui la compose la définit **en tête de son fichier**, comme une fonction exposée, l'enregistre tout de suite (sauve.sh) et l'annonce dans son carnet avec sa signature ; je la reporterai ensuite dans commun.js.

- **Moïse** (main 2) : `window.MOISE = { berger(c, x, y, h, prog, o) , … }`, le berger de profil, manteau, voile, bâton, avec les vues dont tu as besoin (debout, tourné vers le buisson, tourné vers l'Égypte). Ajoute une vue « tout petit dans la fente du rocher » si elle sort du même dessin : la main 4 la reprend pour Exode 34:6.
- **La figure des attributs** (main 3) : `window.ATTRIBUTS = function (c, x, y, echelle, o)` avec `o.mots` (0→1 pour chacun des douze), `o.allume` (crème), `o.alpha`. La main 4 la rallume dans la synthèse, « chacune à son mot » (1113,6 → 1124,3).
- **Le Nom** reste C.tetragramme ; la main 2 écrit dans son carnet la taille et la place où elle le pose en I (Nom + « Jésus est Seigneur »), pour que la main 4 le rallume pareil.

## Réponses, main par main

### Main 1
1. Le Shema et le chemin des six étapes sont dans commun.js (C.shema, C.chemin) : reprends-les tels quels. Pour « la station nommée passe en crème puis revient au blanc », utilise `actif`.
2. Oui : dans ta part, Dieu n'est dit que par les mots.
3. « Sinaï » chez toi, « Horeb » chez la main 2.
4. Oui : « Tertullien, Contre Marcion I, 3 · Catéchisme 228 », en mono crème, la voix nommant les deux.
5. Les signes réels sont justes, puisque la voix dit « un dieu de l'orage, une déesse de la fécondité » : éclair de Hadad, étoile à huit branches d'Ishtar, disque solaire, croissant, en blanc atténué, dessinés d'après l'iconographie réelle. Ils restent petits et ne prennent jamais la crème.
6. Oui, traits doux et pointillés.

### Main 2
1. « Jésus est Seigneur » avec **1 Corinthiens 12:3**.
2. Exode 3:13-15 en trois volets successifs, chacun avec sa référence : accepté.
3. Pas d'*ehyeh* : français seul, « Je suis » / « Il est ».
4. Moïse : voir « Figures partagées ».
5. Le texte final fait foi.
6. Pour « l'être et la présence » (365 → 386) : tu peux prendre le code de la main 3 (contour en pointillé : seulement pensé ; plein : existant), sans source.
7. אדני sans points-voyelles.
8. « Je suis celui qui suis » : écris dans ton carnet la police et la taille de ta case FORMULE ; la main 3 reprend la phrase à l'identique après son titre.

### Main 3
1. Oui : après le titre, la phrase « Je suis celui qui suis » se pose déjà allumée, avec « Exode 3:14 » en crème, dans la forme de la case FORMULE de la main 2.
2. La figure des attributs : voir « Figures partagées ».
3. Non à *ipsum esse subsistens*.
4. Oui à אמת / אמן (sans points), aux séraphins à six ailes (Isaïe 6:2 : deux couvrent la face, deux les pieds, deux pour voler) autour de la gloire montrée par la lumière seule, et au tombeau vide (la pierre roulée, le tombeau taillé dans le roc, les linges posés).
5. Instants corrigés (voir plus haut).
6. Oui, c'est la règle.
7. Les trois variantes demandées sont faites dans commun.js : `cibles` et `impulsions` pour C.source, `pointille` pour les trois créatures, `suite` pour C.credo.
8. Laisse à ta dernière image la figure des attributs entière ; la main 4 ouvre sur son titre, puis sur le sommet. Écris dans ton carnet la place du chêne, de l'homme et de l'étoile dans ton paysage (467,9 → 481,3) : la main 4 les reprend en M, N et P.

### Main 4
1. Oui : le chemin, le Shema (dans commun.js), Moïse et les attributs (voir « Figures partagées »). Compose la synthèse en dernier, quand ces figures sont enregistrées.
2. Pas de titre pour la synthèse : pose le Credo à l'instant où la voix le dit, après une transition franche que tu composes.
3. Fait : titre de fin à 1156.
4. Oui : le père et l'époux sont les images que la voix donne ; la source au-dessus dit que c'est l'amour de Dieu qu'elles montrent.
5. Oui, sans points-voyelles.
6. « Saint Augustin, Confessions III, 6, 11 » : c'est ta citation ; la main 3 n'a qu'une étiquette « SAINT AUGUSTIN ».
7. **Les degrés (P)** : la voix dit « Dans le Christ, Dieu fait bien plus qu'être présent ». Le Christ n'est donc pas la marche du haut d'un même escalier : les trois degrés (toute créature, le juste, les bienheureux) forment l'escalier, et la Croix toute lumière se tient à part, hors de l'escalier, sur un autre plan, là où la source et l'humanité s'unissent. Pour le juste, le temple esquissé est une image : la lumière habite *en lui*.
8. **L'amour éternel (K)** : garde la retenue prévue ; l'étiquette dit exactement ce que dit la voix à cet instant (relis la phrase et reprends ses mots).
9. Le titre « Dieu est amour » occupe l'écran jusqu'à ~790,4 s : ouvre après.

## Après le retour de la main 1

- Le Credo paraissait parfois dans une police de remplacement : le canevas ne demandait ses polices qu'en dessinant. Le lecteur charge maintenant toutes les polices avant la première image (FILM.polices), et capture.py les attend. Rien à changer dans vos parties.
- La main 1 expose window.M1 en tête de son fichier : M1.ISRAEL, M1.REGIONS, M1.CAM_NATIONS (le cadrage que reprend la main 4 en E), M1.EXODE, M1.EXIL. Voir notes/main-1.md.
- Avant de rendre, chaque main retire de son fichier toute scène d'essai (la main 1 en a trouvé à 1-3 s dans les fichiers en cours).

## Après le retour de la main 2

- **Taille des petits textes** : toute étiquette, référence ou mot en mono fait au moins 24 px (le téléphone tenu droit réduit l'image au cinquième). Le commun et FILM.citation sont réglés ainsi (référence d'une citation : au moins 24 px). Chaque main vérifie ses propres étiquettes.
- C.buisson prend `o.sol: false` (sans son trait de sol, dans un paysage qui a le sien).
- C.tetragramme prend `o.translitAlpha` : Y H W H s'éteignent ensemble.
- window.MOISE (main 2) : `MOISE.berger(c, x, y, h, prog, o)` et `MOISE.fente(c, x, y, h, prog, o)` ; voir notes/main-2.md. Je le reporterai dans commun.js à la fin.
- Mesures pour les autres mains (notes/main-2.md) : case FORMULE en Literata italique 44 px ; Nom final C.tetragramme(c, 960, 270, 170) ; « Jésus est Seigneur » en Cormorant 600, 84 px, crème, (960, 560).

## À reprendre au tour de circulation (regard de l'IA principale)

- Main 2, G (≈ 375 s) : la branche de gauche du Nom vient toucher « son être » juste au-dessus du « ê », qui semble porter un second accent. Arrêter la branche au-dessus du mot.
- Main 2, B : la chèvre qui ressemble encore à un chien ou à un petit cheval (cornes recourbées vers l'arrière, barbiche, queue courte dressée, oreilles tombantes).
- Main 3 : les citations (1 Rois 8:27, Malachie 3:6, 2 Timothée 2:13, Psaume 139:1-2, Sagesse 11:24, Luc 1:37, Isaïe 6:3…) s'affichent sans guillemets ; les mains 1 et 2 les mettent. Toute citation s'ouvre sur « et se ferme sur », avec les espaces insécables, comme dans le texte final.
- Main 3 : étiquettes à 24 px au moins (la règle commune est passée de 18 à 24), y compris CE QU'IL ÉTAIT / EST / SERA, LUI / NOUS, et les mots de la roue rangée en colonne.
- Main 3 (≈ 483 s) : la licorne en pointillé, regardée de près : ses pattes arrière et l'encolure se lisent mal ; un cheval de profil, membres articulés (épaule, coude, genou, boulet, sabot), corne torsadée sur le front.
- Tous : FILM.citation ne coupe plus les lignes à l'espace insécable (« : ; ! ? » restent avec leur mot). Les lignes passées à la main (_lignes) restent prioritaires.

## Après le retour de la main 4 : le tour de circulation

### Changements du commun, pour toutes les mains
- **Fondus** : C.shema, C.tetragramme, le feu de C.buisson, les stations de C.chemin et FILM.citation remplaçaient l'opacité de la scène au lieu de la multiplier ; ils restaient entiers pendant le fondu de leur scène. C'est corrigé : ils suivent maintenant le fondu. Si vous aviez compensé en passant `alpha: s.a`, l'élément s'efface un peu plus vite ; vérifiez vos fins de scène et retirez la compensation si elle n'a plus lieu d'être. Même vérification pour toute écriture `c.globalAlpha = …` dans vos fichiers : elle doit partir de l'opacité reçue.
- **Guillemets** : toute citation biblique ou d'auteur s'ouvre sur « et se ferme sur », comme dans le texte final ; les paroles rapportées à l'intérieur prennent “ ”. Les mains 3 et 4 en ont sans guillemets.
- **Petits textes** : 24 px au moins.
- **Lignes des citations** : plus de coupure à l'espace insécable.

### Regard de l'IA principale sur la partie 4
- E (≈ 875 s) : Deutéronome 7:7-8 posé sur le tracé de l'Euphrate et de la côte d'Arabie ; les lignes de la carte traversent les mots. Voiler la carte derrière la citation, ou poser la citation dans une partie vide.
- F (≈ 890 s) : le père penché sur son enfant se lit mal à sa taille (bras, jambes, poids du corps) ; le regarder de près contre un vrai père qui tient les mains d'un enfant qui fait ses premiers pas, et l'agrandir.
- M (≈ 990 s) : le cadre « TOUT CE QU'IL A CRÉÉ » coupe la couronne du chêne ; le cadre contient entièrement les créatures, et la source reste visiblement au-dehors.
- Synthèse (≈ 1090 s) : un trait crème part de la station 1 et s'arrête dans le vide ; vérifier que chaque trait rejoint l'image qu'il annonce.

## Après la relecture finale : corrections

Les rapports sont dans notes/relecture-1.md … relecture-4.md. Chaque main corrige les défauts de sa partie ; l'IA principale a corrigé le commun.

### Déjà corrigé dans le commun (ne pas refaire)
- Sous-titres : la ponctuation qui ferme une phrase reste avec elle ; plus de coupure après un trait d'union ou un petit mot ; « ». » corrigé en « » » dans les instants.
- Carte : îles, mer Morte, lac de Tibériade, bras de Rosette et de Damiette ; la carte reste au-dessus de y 880 et s'éteint doucement avant la bande des sous-titres ; noms de lieux et de régions posés sur un halo noir (les tracés ne traversent plus leurs lettres), régions à 24 px au moins.
- C.croix : un seul contour, bois plein (cache ce qui est derrière).
- C.homme : corps et tête pleins (cachent le décor).
- C.chene : houppier large et bas (rx 0,56 h, ry 0,28 h), tronc épais, branches gardées dans le feuillage. **Sa silhouette a changé : vérifiez que rien de vos scènes ne touche maintenant la couronne.**
- C.chemin : noms à 36 px, chiffres à 28 px (la figure prend plus de place : vérifiez qu'elle tient).
- Crédits à 24 px.

### Décisions de l'IA principale sur les points ouverts
- Mots animés : en Inter, comme le veut la skill (« son être », « 6 800 fois », etc.). La Cormorant reste aux grands titres, au Credo et aux titres de partie.
- La source dans le paysage (main 3, et main 4 qui le reprend) reste en (960, 110), mais se distingue d'un coup d'œil de l'étoile : plus grande, avec son halo et ses rayons, comme partout ailleurs dans le film. L'étoile reste petite.
- Les rayons de la source partent toujours de la source, même quand la roue est rangée en colonne : ils traversent la colonne en plus pâle.
- Un rayon vers une personne arrive à sa poitrine, jamais au sommet de la tête.
- Dans le paysage repris par la main 4, le sol garde ses marques (herbe, traits), comme chez la main 3 : l'homme du premier plan se tient sur un sol.
- « Il s'est fait homme » (main 4, degrés) : la Croix reste à part, et la source descend jusqu'à son croisement à ces mots.
- Citations sur la carte : 38 px au moins, posées sur une partie vide ou un voile noir.
- Une citation reste entière 1,5 à 2 s après son dernier mot.
