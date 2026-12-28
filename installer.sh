#!/bin/bash
# installer.sh : prépare /home/claude/abreges sur un nouvel espace de travail (voir REPRISE.md)
set -e; A=/home/claude/abreges; cd $A; R=hoarauemmanuel336-ship-it/Lumen
if [ ! -f cours/86/plan.txt ]; then
  tar xJf textes-des-cours.tar.xz
  git checkout -q -- corrections-par-cours   # l'archive en porte une version plus ancienne
fi
[ -d /home/claude/relais-images/ia/skills/bible ] || { echo "cloner relais-images dans /home/claude/relais-images : sa Chérubin est celle du site, la skill du compte peut avoir du retard"; exit 1; }
for s in cours-html humaniser bible; do
  if ! ls -d /root/.claude/skills/synced/*/$s >/dev/null 2>&1; then
    S=/home/claude/relais-images/ia/skills/$s; [ -d $S ] || { echo "skill $s absente : cloner relais-images dans /home/claude/relais-images"; exit 1; }
    mkdir -p /root/.claude/skills/synced/relais; ln -s $S /root/.claude/skills/synced/relais/$s
  fi
done
[ -d /home/claude/lumen ] && git -C /home/claude/lumen branch -f abreges origin/main 2>/dev/null || true
python3 assembler.py 86-le-cinquieme-commandement | tail -1; python3 file.py etat; echo "prêt"
