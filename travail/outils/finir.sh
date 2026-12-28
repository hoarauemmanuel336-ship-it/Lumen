#!/bin/bash
cd /home/claude/abreges; python3 assembler.py $1 | tail -1 && sed -i "/ $1$/d" SUIVI.md && echo "FINI : $1" >> SUIVI.md && git add $1.source.html SUIVI.md && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "Fini $1"
