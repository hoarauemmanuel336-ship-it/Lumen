#!/bin/sh
# Refait les deux images du chapelet (racine/images/) d'après le dessin
# (rendu.c) et la géométrie du site (geoChapelet, pages/accueil.js) ; à
# lancer depuis la racine du dépôt après tout changement de l'un des deux.
# Une à trois minutes de calcul. Demande gcc, node, python3 et Pillow.
# Netlify ne le lance pas : il sert les images telles quelles.
set -e
D=fabrication/chapelet; T=$(mktemp -d)
node $D/scene.js $T/scene.txt
gcc -O3 -march=native -ffast-math -fopenmp $D/rendu.c -o $T/rendu -lm
$T/rendu $T/scene.txt $T/grand.raw 3 196 40 8 320 576
python3 $D/images.py $T/grand.raw
