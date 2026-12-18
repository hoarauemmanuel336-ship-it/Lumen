# Vidéo 94, relecture 2 : « L'école d'Israël » (296 → 487,5 s)

Relecteur 2. Copie : /tmp/relecture-2.html (assemble.py du 18/12, 18 h 58). Les défauts vont du plus grave au moins grave. Les instants sont en secondes.

## Défauts

### 1. La tente de la rencontre est une tente de camping moderne (408,9 → 420,0)
- **Élément** : la tente de la rencontre, scène `m2-tente`.
- **Ce qui est faux** : c'est une canadienne à deux pans en A, avec un pignon triangulaire et des haubans tendus jusqu'au sol, comme une tente de randonnée d'aujourd'hui. Le spectateur ne reconnaît ni une tente du désert au temps de l'Exode ni la « tente de la rencontre ». Elle ne ressemble pas non plus aux tentes du camp, au fond de la même image, qui sont de longues tentes basses en poil de chèvre (`tenteBerger`). Pour cette scène, la règle « tel qu'il était à cette époque » est la plus touchée.
- **Correction** : partir de `tenteBerger`, une tente de bergers plus grande et isolée hors du camp, avec un toit de poil tendu sur des piquets et un rideau d'entrée devant la colonne de nuée. Le cadrage peut rester le même : Moïse à gauche, la colonne à l'entrée.

### 2. David prosterné : la couronne se pose sur l'avant-bras, et le corps ne se lit pas (432,8 → 434)
- **Élément** : David à « et quand il a péché », pose `prosterne` et `couronne()`.
- **Ce qui est faux** : en gros plan à 433,0, les avant-bras couvrent la tête, et la couronne crème se dessine au milieu de l'avant-bras. Les jambes repliées et la robe forment un polygone dentelé où l'on ne distingue ni genoux, ni dos, ni tête. Un spectateur voit une forme couchée qui porte une couronne sur le bras.
- **Correction** : pendant la prosternation, ne pas dessiner la couronne, ou la poser au sol à côté de la lyre (c'est même un beau signe : le roi dépose sa royauté). Reprendre la pose prosternée pour que le dos, la tête au sol et les avant-bras se lisent (harmonisation : « le front au sol, les avant-bras à plat devant la tête, les hanches au-dessus des genoux »).

### 3. Le camp passe devant ceux qui dansent autour du veau d'or (395 → 409,5)
- **Élément** : scène `m2-veau`. La ligne d'horizon, la tente du camp `tenteBerger(gx, 1150, 708, …)` et le flanc de la montagne se dessinent par-dessus le peuple.
- **Ce qui est faux** : à 402, en gros plan, l'horizon traverse les torses, le remplissage gris de la tente couvre le noir des corps, et la ligne du flanc de la montagne barre en diagonale le premier danseur. Le décor lointain passe donc devant les personnes du premier plan, ce qui contredit la règle de profondeur.
- **Correction** : dessiner la couche du décor (montagne, horizon, camp) avant le peuple, ou remplir chaque silhouette de noir par-dessus le décor.

### 4. La lutte de Jacob ressemble à une étreinte : les mains frappent le vide (362 → 372)
- **Élément** : les poses `lutteJacob` et `lutteHomme`.
- **Ce qui est faux** : vu de près à 366, l'avant-bras clair de Jacob monte en l'air au-dessus de l'épaule de l'autre sans rien saisir. Un bras de l'homme sort horizontalement vers la droite, de son propre côté, dans le vide. Ses deux mains, derrière le dos de Jacob, se lisent de loin comme deux bras de plus qui sortent du dos de Jacob. Le spectateur voit plutôt deux personnes enlacées, ou une danse, qu'une lutte qui dure jusqu'à l'aurore. La pose ne bouge presque pas pendant 9 s.
- **Correction** : une vraie prise de lutte. Têtes côte à côte, chacun le bras passé sous l'aisselle ou autour du torse de l'autre, mains fermées sur le dos ou la ceinture, corps penchés l'un contre l'autre, pieds écartés en appui. Ajouter un léger va-et-vient de poussée, que la scène soit vivante.

### 5. Deux instants trop lourds à rendre (au-delà de 30 ms)
- **309,9 → 310,1** (la caméra entre dans la frise et passe à Harân) : 38 à 57 ms, mesuré trois fois.
- **429,5 → 430,0** (fondu de Jérusalem au roi David, deux foules et la ville ensemble) : 38 à 45 ms.
- **Correction** : pendant le fondu, ne dessiner qu'une scène dans une couche figée (image gardée) ; pour la frise grossie, fixer le rouleau et ses figures en couche plutôt que de les redessiner à chaque image.

### 6. Le trait de l'intercession fait un V (352,9 → 357,6)
- **Élément** : le trait crème qui va d'Abraham à Sodome, `trace(c, [r.main, [mix(...), 560], [1385, 470]])`.
- **Ce qui est faux** : le point du milieu (y = 560) est plus bas que les deux bouts. Le trait descend dans la plaine puis remonte vers la ville et forme une ligne brisée en V, qu'on prend pour une erreur de dessin. La ligne est censée prolonger le rayon de la lumière : « la lumière passe par Abraham ».
- **Correction** : un trait droit ou un arc qui monte légèrement, le point du milieu au-dessus de la droite qui va de la main à la ville (par exemple y ≈ 450).

### 7. Le Temple : perspective mêlée, colonnes en obus, autel illisible (441,6 → 450)
- **Élément** : `temple()`.
- **Ce qui est faux** :
  - le porche se dessine de face, en rectangle droit, alors que la maison et les chambres latérales fuient de trois quarts : deux projections dans un même bâtiment ;
  - Yakin et Boaz portent des chapiteaux en ogive pleine, comme des obus ou des fenêtres cintrées, alors que 1 Rois 7:16-22 parle de chapiteaux en forme de lis entourés de treillis et de grenades ;
  - l'autel du parvis est une grande boîte vide, avec deux cornes réduites à deux traits. Sa taille est juste (2 Chroniques 4:1), mais sans degrés, sans cornes aux quatre coins et sans feu, le spectateur y voit une caisse. La Mer de bronze annoncée dans le carnet n'est pas visible.
- **Correction** : mettre le porche dans la même fuite que la maison. Des chapiteaux renflés en corolle avec un treillis. Un autel avec ses quatre cornes, une rampe et une fumée légère, ou bien le retirer et laisser le peuple devant les marches.

### 8. Des éléments restent trop peu de temps pour être lus
- **308,8 → 310,0** : les sept noms de la frise (ABRAHAM … ÉLIE) restent entiers environ 1 s, puis la caméra plonge. C'est trop court pour sept noms et sept figures.
  **Correction** : garder la frise entière au moins 2,5 à 3 s, puis entrer dans Abraham.
- **482,6 → 483,7** : les priants d'aujourd'hui (« l'Église les prie encore chaque jour ») sont entiers environ 1 s, puis tout s'éteint vers le noir. Le livre en main prévu par le carnet n'apparaît pas.
  **Correction** : les faire entrer dès « et l'Église » (≈ 481,9) et leur donner un livre ; l'extinction peut se resserrer sur 483,8 → 484,05.
- **422,6 → 424,4** : la Croix derrière Moïse (« on voit déjà le Christ ») est très pâle et reste 1,8 s. Sur téléphone, on ne la voit presque pas. Moïse n'a qu'un bras levé, si bien que la Croix ne fait pas écho à son attitude.
  **Correction** : la laisser un peu plus intense et plus longtemps, jusqu'à 424,6. Mettre Moïse les bras ouverts, l'un vers la lumière, l'autre vers le peuple, comme le prévoyait le carnet.

### 9. La couronne de David n'est pas de l'époque, et sa crème ne porte aucun sens (429,5 → 442)
- **Ce qui est faux** : c'est une couronne à cinq pointes de type médiéval européen, alors que le carnet annonçait « un simple bandeau ». Pour un roi d'Israël vers l'an 1000 avant J.-C., on attend un diadème, un bandeau (*nezer*). Elle reste en crème toute la scène alors que la voix ne la met jamais en avant (la crème doit désigner ce que dit la voix).
- **Correction** : un bandeau plat avec, au plus, une petite plaque frontale, en blanc.

### 10. Rayons orphelins dans les fondus
- **409,2 → 409,4** : le rayon de la scène du veau reste seul dans le ciel de la scène de la tente.
- **453,2 → 453,6** : le rayon de la scène des prophètes pointe vers le vide, au-dessus de l'Horeb.
- **Correction** : faire s'éteindre le rayon avec sa scène (même `fonduFin`).

### 11. Lisibilité des petites étiquettes, surtout sur téléphone tenu droit
- **Ce qui est faux** :
  - « MER MORTE » (336 → 357) est flou et très pâle, illisible même sur ordinateur ;
  - « JUSTES », « HARÂN », « LE YABBOQ », les noms de la frise et « BÂTI PAR SALOMON » font environ 4 à 5 px sur un téléphone tenu droit ;
  - à 460, la fissure du tremblement de terre traverse les mots « de terre » ;
  - la scène de Sodome et celle du veau d'or montrent des personnages d'environ 12 px de haut sur téléphone, dans des images très larges où les deux tiers du haut restent vides.
- **Correction** :
  - « MER MORTE » net, à l'opacité des autres étiquettes ;
  - les étiquettes de lieu un peu plus grandes ;
  - écarter la fissure du texte ;
  - pour Sodome et le veau, recadrer plus serré sur Abraham et sur Moïse et le peuple.

### 12. Détails mineurs
- **330** : sur la carte, la route Damas → Sichem passe à travers le lac de Tibériade. **Correction** : faire passer le tracé au sud du lac.
- **310,2** : la caméra « entre dans Abraham » mais tombe sur un Abram placé ailleurs (frise à gauche, Harân au centre droit), après un court passage au noir. **Correction** : faire coïncider la figure de la frise et celle de Harân, ou fondre de l'une à l'autre.
- **336,0 → 336,3** : pendant le fondu, les côtes de la carte passent sur le corps d'Abraham. C'est bref et acceptable.
- **454 → 466** : l'entrée de la grotte d'Élie est un arc en plein cintre parfait, doublé, qui ressemble à un tunnel maçonné. **Correction** : un bord irrégulier de rocher.
- **Partout (dessin commun, à signaler à l'IA principale)** : dans les poses à bras levés (Abraham incliné à 356, Jésus `genouxOrant` à 482), l'épaule part de la mâchoire et le haut du bras couvre la barbe. **Correction** : abaisser l'attache de l'épaule d'une demi-tête.

## Ce qui m'a paru juste
- **Calage sur la voix** : chaque scène arrive avec sa phrase, et les citations s'éclairent mot à mot au bon instant.
- **Citations** : les huit citations affichées (Genèse 12:1, 12:4, 18:27, 32:27 ; Exode 3:4, 32:32, 33:11 ; Psaumes 51:12 ; 1 Rois 19:12) sont conformes au texte et à la Bible du site, avec leurs guillemets et leurs références.
- **Faits bibliques** : la suite 50 · 45 · 40 · 30 · 20 · 10 est juste, avec le 10 en crème. Saraï et Lot partent avec Abram.
- **Les épisodes** : l'aurore et le soleil de Jacob, « Israël » en crème, le buisson au feu crème au pied de l'Horeb, le même Horeb pour Élie, la brise crème qui distingue le Seigneur du vent, du tremblement et du feu (en blanc atténué), le cœur crème sur « un cœur pur », les quatre figures des Psaumes.
- **Doctrine et sobriété** : Dieu montré seulement par la lumière, personnages sans traits, Croix sobre. Rien n'est faux sur le fond.
- **Carte** : Harân, Damas, Sichem et Hébron sont à leur place.
- **Entrée et sortie** : on reçoit le noir après le titre et on le rend avant « Jésus prie ».

## Ce que j'ai regardé
- **Images** : une image par seconde de 293 à 491 s (planches avec les mots de la voix), plus des images toutes les 0,2 s autour de chacun des seize changements de scène.
- **Agrandissements** : têtes et barbes de la frise, carte à 330, Abraham à 356, la lutte à 366, Moïse à 405, le veau et les danseurs à 402, la Croix à 423,7, David à 431 et 433, le Temple à 446, la citation d'Élie et les étiquettes à 460 et 464, Jésus et les priants à 482-483.
- **Téléphone tenu droit** : 309,3 ; 320 ; 343 ; 366,5 ; 404 ; 417 ; 446 ; 460 ; 476.
- **Légèreté** : mesure de 296 à 487,5 s, puis vérification fine des instants lents.
