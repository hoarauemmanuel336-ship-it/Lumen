#!/bin/bash
# refonte/poser.sh NOM… : une initiation relue et contrôlée prend la place de l'ancienne source, puis s'assemble. Rien ne part en ligne.
cd /home/claude/abreges || exit 1
for n in "$@"; do python3 refonte/verifier.py $n >/tmp/poser.$n || { echo "$n : À CORRIGER"; continue; }
cp refonte/$n.source.html $n.source.html && python3 assembler.py $n | tail -1 && python3 refonte/file.py pose $n; done
