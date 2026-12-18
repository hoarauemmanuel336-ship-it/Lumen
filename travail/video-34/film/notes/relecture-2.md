# Relecture 2 · « Un Nom donné » (232 → 460 s)

Copie regardée : /tmp/relecture-2.html (assemble.py). Je n'ai modifié aucun fichier du film.

## Défauts, du plus grave au moins grave

1. **Moïse se dédouble quand il se retourne (274,2 → 274,8 et 279,8 → 280,5).** Les deux profils (vers la droite et vers la gauche) sont fondus l'un dans l'autre. Pendant un demi-seconde, on voit une figure à deux visages, deux voiles, deux bras et deux bâtons. Un corps ne fait pas cela : la personne pivote. La cause est voulue dans le code (« les deux profils se croisent sur place », `paysage()`, `tourne`). **Correction :** faire pivoter le même dessin (échelle horizontale 1 → 0 → −1 autour de l'axe du corps, en 0,3 s environ), ou passer par une vue de trois-quarts ; jamais deux corps à la fois.

2. **La profondeur n'est pas tenue : les ravines de la montagne passent sur la tête de Moïse (251 → 324 ; nettement à 256, 274, 280).** Une ligne de ravine traverse le voile, le visage et la barbe. La silhouette noire du berger couvre le corps mais pas la tête voilée. **Correction :** étendre le remplissage noir de `MOISE.berger` à la tête et au voile, pour qu'il cache tout ce qui est derrière lui. Vérifier aussi `MOISE.fente`, que la main 4 reprend.

3. **« son être » paraît porter un second accent (371 → 387).** Ce n'est plus la branche du Nom : c'est le ê de Cormorant Garamond 600 tel que le film le charge. Le circonflexe y est un chevron très fin et haut, détaché de la lettre. À côté de l'aigu épais de « présence », il se lit comme un signe ajouté. Je l'ai vérifié hors du film, avec les mêmes polices : « être », « fête » et « même » en Cormorant ont tous ce chevron filiforme, et EB Garamond donne un ê normal. **Correction :** écrire « son être » dans une autre police (EB Garamond ou Literata), ou remplacer le fichier Cormorant. Il faut aussi chercher chaque ê en Cormorant ailleurs dans le film.

4. **La translittération se lit « H W H Y » (343 → 366).** Chaque lettre latine est posée sous sa lettre hébraïque, ce qui est juste. Mais la flèche « ← SE LIT DE DROITE À GAUCHE » disparaît à 345, et le spectateur lit alors de gauche à droite « H W H Y » pendant vingt secondes, alors que la voix a dit « Y, H, W, H ». **Correction :** garder la flèche aussi longtemps que les quatre lettres latines restent à l'écran, ou numéroter discrètement 1 2 3 4 de droite à gauche, ou écrire dessous, une fois, « Y H W H » dans l'ordre de lecture.

5. **La plongée de la carte vers l'Horeb n'en est pas une (250,6 → 251,3).** C'est un fondu enchaîné. La crête de la montagne et l'horizon se dessinent pendant que les côtes de la mer Rouge et du Sinaï sont encore là : les lignes se croisent, et Moïse paraît au milieu des côtes. Le point « Horeb » ne tombe pas sur le sommet de la montagne (point vers x 1450, y 262 ; sommet vers 1550, 50). L'étiquette SINAÏ chevauche « L'HOREB, LA MONTAGNE DE DIEU ». **Correction :** zoomer la carte sur le point Horeb jusqu'à ce qu'il soit à la place du sommet, effacer la carte, puis tracer la crête depuis ce point. Moïse n'entre qu'une fois la carte partie.

6. **Des éléments se chevauchent pendant les transitions :**
   - 273,8 → 274,6 : Exode 3:7 est encore à mi-opacité par-dessus les flammes du buisson et les ravines, au moment où le paysage revient en grand.
   - 359 → 360,5 : « LE NOM LE PLUS FRÉQUENT DE L'ANCIEN TESTAMENT » se pose sur « Dieu parle de lui » / « son peuple parle de lui », qui s'éteignent à peine.
   - 393,8 → 394,3 : « ON CESSE DE LE PRONONCER » s'éteint sur la courbe en pointillé qui part vers אדני.

   **Correction :** finir le fondu de l'élément qui part avant d'allumer celui qui arrive au même endroit, ou les écarter.

7. **« ← VERS L'ÉGYPTE » est posé sur la crête (275 → 280).** La ligne de la montagne barre « VERS L'É… », et le mot se lit mal (sur téléphone, il est presque illisible). **Correction :** poser l'étiquette sous l'horizon, au départ du chemin en pointillé, ou plus haut dans le ciel, hors de toute ligne.

8. **L'écran est noir en pleine phrase (419,6 → 420,6).** La voix dit « Jésus l'avait laissé entendre » sur un écran vide : la chaîne s'est éteinte et Jean 8:58 n'est pas encore là. **Correction :** faire naître Jean 8:58 dès « Jésus l'avait laissé entendre » (419,1), ou garder la chaîne jusqu'à ce que la citation commence à paraître.

9. **Le rappel « Je Suis » (Exode 3:14) arrive en retard (426,8).** La voix dit « Je suis » à 425,5, puis enchaîne sur « Et saint Paul chante » : le lien entre Jean 8:58 et le Nom de l'Horeb paraît quand la voix est déjà passée ailleurs. Le « Je suis » de la citation reste blanc, alors que le plan le voulait en crème. **Correction :** mettre « Je suis » en crème à 425,5, faire descendre le trait et le rappel au même instant, et les tenir jusqu'à l'entrée de Philippiens.

10. **Des figures achevées restent trop peu de temps :**
    - Les deux lectures (G) sont complètes à 385,3 et commencent à s'éteindre vers 386,3 : « pour toujours » se lit à peine plus d'une seconde.
    - L'image finale : « Dieu avec le Père » n'est entière que de 455,0 à 455,8 environ, puis tout s'éteint avant le titre.
    - Exode 3:13 : la voix finit à 296,1 et la citation est remplacée vers 296,6.

    **Correction :** retarder le fondu de G jusqu'à 386,8 au moins. Faire entrer « Dieu avec le Père » un peu avant le mot (≈ 454,6) et tenir l'image jusqu'au tout dernier instant avant le titre. Laisser Exode 3:13 encore 0,5 s.

11. **Les petits textes sont pâles sur téléphone tenu droit.** C'est le cas de « Dieu parle de lui », « son peuple parle de lui » (Inter 24, blanc atténué), « tout le reste reçoit d'exister », « « mon Seigneur » », la ligne grecque τετραγράμματον · *tetragrammaton*, et « ← VERS L'ÉGYPTE ». Ils ont la taille minimale de 24 px, mais en blanc atténué ils ne se lisent presque plus au cinquième (captures --portrait à 277, 347, 356, 375, 405). **Correction :** passer ces textes à 28–30 px, et/ou à une opacité plus haute.

12. **Les moutons et les chèvres ont des pattes en tubes (253 → 324).** Les pattes sont deux traits parallèles droits, sans épaule, genou, jarret, boulet ni sabot. Chez le mouton du premier plan, elles sont plus longues que la hauteur du corps : il semble monté sur échasses, alors qu'un vrai mouton a des pattes plus courtes que la profondeur de sa toison. **Correction :** raccourcir les pattes du mouton d'un tiers environ et dessiner les articulations et les sabots, chez les moutons comme chez les chèvres.

13. **Le numéro des trois paroles est répété (325 → 328).** On lit « 1 » et, juste dessous, « 1 · UNE FORMULE » ; de même pour 2 et 3 au moment où leur étiquette arrive. **Correction :** retirer le chiffre de l'étiquette, ou effacer le grand chiffre quand l'étiquette paraît.

14. **« 6 800 fois » s'affiche avec des chiffres elzéviriens (363 → 366).** Cormorant donne « 6 8oo », où les zéros ressemblent à des « o ». **Correction :** utiliser les chiffres alignés (lining-nums) ou écrire le nombre en Inter.

15. **Les sous-titres reportent la fin d'une citation sur la phrase suivante.** On lit « » Puis il envoie… » (274), « ». Alors Moïse… » (280), « » Dieu dit à Moïse… » (297), « » Dieu dit encore à Moïse… » (306), « ». La réponse vient… » (323), « ». Il semble venir… » (349), « » Et saint Paul chante… » (427), « » Le Nom que le Dieu unique… » (447), « » Les Pères de l'Église… » (459). Le « » » fermant s'ouvre au début de la ligne suivante, parfois suivi d'un point que le texte n'a pas (« toi. » », puis « Alors »). La phrase qui reste ouverte perd son « » » : « « Je suis celui qui suis. » à 457. Le défaut vaut pour tout le film (déjà à 228). **Correction :** dans le découpage des sous-titres, rattacher le « » » fermant à la phrase qu'il ferme, et supprimer le point en double qui vient des instants (« ». »).

16. **Points mineurs, au choix :**
    - « Donner son nom » (243 → 245) : rien ne bouge entre l'homme et son nom au moment où la voix dit « donner » ; un mouvement du nom vers l'extérieur, comme le prévoyait le carnet de la main 2, dirait « donner ».
    - Dans Exode 3:14, « Je suis celui qui suis » ne se distingue pas du reste. Un passage en crème au moment où la voix le dit annoncerait la case FORMULE qui suit.
    - La chaîne אדני → Κύριος → Dominus → « le Seigneur » peut laisser croire que nos Bibles traduisent depuis le latin. Elle se lit plutôt comme la suite d'un même usage, ce qui est juste, et je n'y vois pas d'erreur à corriger.

## Ce que j'ai regardé

- **Pellicule :** 228 → 462 s, une image par seconde, avec les mots de la voix à chaque instant.
- **Images rapprochées :**
  - toutes les 0,2–0,25 s sur 229,6 → 234,6 (le passage d'entrée), 250,6 → 251,8 (la plongée), 274,2 → 275,0 et 279,4 → 281,0 (les deux retournements) ;
  - agrandissements de Moïse, du troupeau, du buisson, de l'étiquette « VERS L'ÉGYPTE » et de « son être », plus un essai des polices hors du film ;
  - 8 images en téléphone tenu droit (245, 256, 277, 300, 347, 356, 375, 405).
- **Citations vérifiées contre le texte final :** Exode 3:7, 3:12, 3:13, 3:14, 3:15, 1 Corinthiens 12:3, Jean 8:58, Philippiens 2:9-11. Elles sont exactes, avec leurs guillemets « » et “ ” intérieurs.
- **Hébreu et grec :** l'hébreu est sans points-voyelles et dans le bon ordre (יהוה, אדני, היה) ; Κύριος et τετραγράμματον sont justes. Les 6 800 points comptent bien 6 800.

**Ce qui m'a paru juste :** le passage d'entrée (« un seul » qui rejoint le Credo, puis le titre). Le buisson qui brûle sans que ses branches se consument, et les ondes crème vers Moïse sur « Dieu l'appelle ». La figure des trois paroles qui monte en bandeau et reste. Le Nom qui s'écrit lettre à lettre de droite à gauche. Les deux lectures (l'être, la présence) avec le même « Je serai avec toi » qu'à l'Horeb. Le Nom qui se voile, et la chaîne de traductions. La fin, où le Nom et « Jésus est Seigneur » disent la doctrine sans montrer de visage. L'accord mot à mot des citations avec la voix est bon partout.
