#!/bin/bash
# poserlot.sh 21 13… : pose les réécritures vérifiées d'un lot, assemble, ouvre la file
cd /home/claude/abreges
for l in "$@"; do for n in $(cat clair/lot-$l.txt); do if [ -f clair/$n.verif.json ] && python3 verifclair.py $n --poser >/dev/null && python3 assembler.py $n >/tmp/as-$n.txt; then python3 file.py ouvrir $n; else echo "PROBLÈME $n"; cat /tmp/as-$n.txt; fi; done; git add -A .; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Clarté posée, lot $l"; git tag -f lot-$l >/dev/null; done; python3 file.py etat
