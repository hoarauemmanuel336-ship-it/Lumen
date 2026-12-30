#!/bin/bash
# attend que n initiations de plus soient faites (ou 100 s)
f(){ grep -cE '"(fait|en relecture|relu)"' /home/claude/abreges/ancrage/file.json; }
a=$(f); for i in $(seq ${2:-60}); do sleep 5; b=$(f); [ $((b-a)) -ge $1 ] && break; done; python3 /home/claude/abreges/ancrage/file.py etat 2>/dev/null | head -1
