A=$(python3 -c "import json;j=json.load(open('envois.json'));print(*sum(j['abrege'].values(),[]))"); C=$(ls poses/cours); D=$(ls poses/diagrammes)
python3 reprendre.py fin2-a abrege $A | head -c 60; echo; python3 reprendre.py fin2-c cours $C | head -c 60; echo; python3 reprendre.py fin2-d diagramme $D | head -c 60; echo
ok=0; for f in $A; do cmp -s $f /home/claude/rep-fin2-a/recu/$f && ok=$((ok+1)) || echo "ECART $f"; done; echo "initiations $ok"
ok=0; for f in $C; do cmp -s poses/cours/$f /home/claude/rep-fin2-c/recu/$f && ok=$((ok+1)) || echo "ECART $f"; done; echo "cours $ok"
ok=0; for f in $D; do cmp -s poses/diagrammes/$f /home/claude/rep-fin2-d/recu/$f && ok=$((ok+1)) || echo "ECART $f"; done; echo "diagrammes $ok"
