#!/bin/bash
# poser.sh NOM [--sauf 3,7] : pose les corrections de l'abrégé, réassemble, note l'état
cd /home/claude/abreges; n=$1; shift
python3 verifcorr.py $n --poser "$@" && python3 assembler.py $n | tail -1 && sed -i "/ $n$/d" SUIVI.md && echo "posé : $n" >> SUIVI.md && git add -A . ":!*.source.html" && git add $n.source.html && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Corrigé $n $*"
