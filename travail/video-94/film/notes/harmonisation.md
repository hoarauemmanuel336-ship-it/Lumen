# Harmonisation des cinq notes (vidéo 94, La prière)

Les cinq notes d'intention sont lues ensemble (notes/main-1.md à main-5.md : lis aussi celles des autres mains, en tête de leur carnet). Les intentions sont bonnes et s'accordent ; voici les réponses, les décisions communes et ce qui a changé dans le dessin commun. Compose ensuite ta partie selon ta note, accordée à ce qui suit.

## Ce qui a changé dans commun.js (reprends-le tel quel ; refabrique ta copie)

- **À genoux** (genoux, genouxOrant) : le genou et le tibia reposent sur le sol, le pied à plat derrière.
- **Prosterné** : le front au sol, les avant-bras à plat devant la tête, les hanches au-dessus des genoux.
- **Assis** : les mains posées sur les genoux.
- **Poitrine** : le poing sur le sternum (et non plus au menton).
- **Jointes** : les mains jointes devant le sternum, les coudes au corps.
- **Cheveux 'longs'** : le front dégagé, les cheveux jusqu'à la nuque (Jésus ne se confond plus avec une personne voilée).
- **La barbe** se dessine par-dessus le voile.
- **La robe** est d'une seule pièce entre les jambes quand on marche, et ne passe jamais sous le sol.
- **Le bâton** est plus haut que l'homme et tenu de côté ; nouvelle pose **berger** (l'avant-bras porté en avant).
- **Nouvelles poses** : **mains** (les deux mains tendues devant soi, ouvertes : on demande, on reçoit ; pour le mendiant aussi) et **couche** (couché sur le côté, endormi).
- **o.enfant** : un enfant, aux proportions d'un enfant (tête plus grosse, membres plus courts) ; h est sa taille à lui.
- **C.pere(c, x, y, taille, o)** : le mot « Père », toujours le même (Inter 500, crème, lueur 18 ; 120 px quand il est seul) ; o.texte = 'Notre Père' pour l'adresse ; o.prog l'écrit.
- **C.LUC111** : la demande du disciple, posée de la même façon au début et à la fin : `const cit = { ...C.LUC111, apres: <début du passage> };` puis `FILM.citation(c, s.t, cit)` (garde l'objet `cit` hors de dessine : le moteur y garde ses calculs).
- **C.esprit(c, x, y, r, t, o)** : l'Esprit Saint, un souffle de lumière crème qui respire.
- **C.bible(c, x, y, l, prog, o)** : la Bible ouverte (o.lumiere la fait luire).
- **C.carte** : nouveaux lieux de Pleiades : haran (Harân), hebron (Hébron), carmel (Mont Carmel), sichem (Sichem, près du puits de Jacob, à Sychar), samarie. Thessalonique et Carthage sont hors du cadre de la carte : une étiquette suffit (« THESSALONIQUE · GRÈCE »).

## Les décisions communes

1. **L'Esprit Saint** se montre par C.esprit, partout (dans le cœur, la main du maître, sur une personne). Au baptême de Jésus, l'image de l'Évangile, « comme une colombe » (Luc 3:22) : une colombe blanche, sobre, dessinée par la main 3. À la Pentecôte, « comme du feu » : de petites flammes crème au-dessus des têtes (main 3).
2. **L'ange de l'Annonciation** : une lumière blanche venue de côté, sans figure.
3. **Le Christ en croix** : oui, son corps de face, en silhouette pleine, sans traits, sobre (ni plaies ni sang) ; il incline la tête à « je remets mon esprit ». Ailleurs, la Croix seule dit la victoire déjà acquise.
4. **Jésus en prière devant son Père** (Luc 11:1 chez la main 1, Marc 1:35 et la nuit chez la main 3, la synthèse) : à genoux, les mains levées et ouvertes (C.POSES.genouxOrant), cheveux 'longs', barbe, option jesus, face à la source. Gethsémani a sa propre attitude (main 3).
5. **Le lutteur du Yabboq** : une silhouette sans tétière, en blanc atténué, presque perdue dans la nuit, qui se dissout dans la lumière de l'aurore. Juste.
6. **La colonne de nuée** (tente de la rencontre) et **la nuée du Temple** : une lumière blanche en colonne, variante de C.source, dans le fichier de la main 2.
7. **« En Moïse on voit déjà le Christ »** : la Croix, très douce (crème atténuée), qui paraît derrière Moïse et s'efface. D'accord.
8. **Le Tentateur, le Mauvais** : jamais une créature ni un serpent ; une ombre en blanc atténué, qui détourne le chemin ; devant la Croix, elle recule.
9. **Le soleil de midi au puits** : un petit disque sans rayons, en blanc atténué, haut dans le ciel, et des ombres courtes. D'accord.
10. **Les priants d'aujourd'hui** (introduction, Une rencontre, Les manières de prier, Le combat, la synthèse) sont en habit moderne, le mendiant aussi.
11. **Les idoles** (main 4, adoration) : celles d'aujourd'hui, l'argent (des pièces), le pouvoir (un trône vide), soi-même (un miroir). Le veau d'or reste à la main 2.
12. **Le Christ et l'eau vive** (main 4) : le Christ debout, la source jaillit à ses pieds : c'est juste, et cela s'accorde avec le puits de la main 1 (l'eau vive coule de Jésus).
13. **Les sources des citations** : pour un verset, le nom du livre tel que l'écrit la Bible du site : « Psaumes 51:12 », « Psaumes 150:6 », « Actes 2:42 », « 1 Thessaloniciens 5:17 ». Pour un auteur : « Saint Jean Damascène », « Sainte Thérèse de Lisieux », « Saint Augustin », « Sainte Thérèse d'Avila », « Le paysan d'Ars », « Guigues II le Chartreux », « Tertullien ». La forme du Notre Père dite à la messe porte l'étiquette « À LA MESSE ». « Dieu a soif que nous ayons soif de lui » (sans guillemets dans le texte) : une phrase posée avec « SAINT AUGUSTIN » en étiquette, pas en citation.
14. **Dans les citations**, « Père » reste en Literata, comme les autres mots ; C.pere sert quand le mot est posé seul (ou « Notre Père »).

## Ce que les mains se transmettent

Les fichiers de scènes se chargent dans l'ordre 10, 20, 30, 40, 50 : une main publie en tête de son fichier ce qu'une main suivante reprend, et la suivante le reprend s'il existe (sinon elle dessine sa propre forme, dans le même esprit, et le dit).
- **Main 1** → main 5 : C.LUC111 (commun) ; l'état final du chemin, écrit dans son carnet (toutes les stations et leurs noms, la station 1 en crème).
- **Main 2** → main 3 et main 5 : `window.ECOLE = { rouleau(c, x, y, l, prog, o), lutte: { jacob, homme } }` (le rouleau des Psaumes ; les deux poses de la lutte). La main 3 ouvre « dans la prière de son peuple » sur ce rouleau ; la main 5 fait l'écho bref de Jacob à « la prière est un combat ».
- **Main 3** → main 4 et main 5 : `window.JESUS = { gethsemani }` (la pose) ; le calice final se pose au centre : `C.calice(c, 960, 640, 260, …)`. La main 4 fait renaître la messe sur ce même calice, à la même place.
- **Main 4** → main 5 : `window.PRIERE = { oraison }` (la pose de l'oraison, que la synthèse reprend) ; « Notre Père » vers 1008 s s'écrit avec C.pere({ texte: 'Notre Père' }).

## Rappels

- Chaque main reçoit le noir après le titre de sa partie et rend le noir avant le titre suivant.
- Le temps de lire, la légèreté (moins de 30 ms par image, outils/mesure.py), la carte seulement quand elle situe vraiment un lieu.
- Ton compte rendu final dit : ce que tu as composé, l'état où tu laisses les formes à ta dernière image, ce que tu publies pour les autres, et chaque changement que tu as fait au dessin commun dans ton fichier (quoi, pourquoi).
