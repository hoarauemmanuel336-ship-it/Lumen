#!/bin/bash
# installer.sh : prépare /home/claude/abreges sur un nouvel espace de travail (voir REPRISE.md)
set -e; A=/home/claude/abreges; cd $A; R=hoarauemmanuel336-ship-it/Lumen
if [ ! -f cours/86/plan.txt ]; then
  curl -fL -o /tmp/textes-des-cours.tar.xz https://github.com/$R/releases/download/donnees-initiations/textes-des-cours.tar.xz || gh release download donnees-initiations -R $R -p textes-des-cours.tar.xz -D /tmp --clobber
  tar xJf /tmp/textes-des-cours.tar.xz
fi
for s in cours-html humaniser bible; do
  if ! ls -d /root/.claude/skills/synced/*/$s >/dev/null 2>&1; then
    S=/home/claude/relais-images/ia/skills/$s; [ -d $S ] || { echo "skill $s absente : cloner relais-images dans /home/claude/relais-images"; exit 1; }
    mkdir -p /root/.claude/skills/synced/relais; ln -s $S /root/.claude/skills/synced/relais/$s
  fi
done
[ -d /home/claude/lumen ] && git -C /home/claude/lumen branch -f abreges origin/main 2>/dev/null || true
python3 assembler.py 86-le-cinquieme-commandement | tail -1; python3 file.py etat; echo "prêt"
