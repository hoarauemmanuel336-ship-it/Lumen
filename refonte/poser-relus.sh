#!/bin/bash
# pose toutes les initiations à l'état « relu »
cd /home/claude/abreges; for n in $(python3 -c "
import json;d=json.load(open('refonte/file.json'));print(*[k for k in d if d[k]=='relu'])"); do bash refonte/poser.sh $n | tail -1; done; python3 refonte/file.py etat | head -1
