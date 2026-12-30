#!/bin/bash
# installer.sh : prépare /home/claude/abreges sur un nouvel espace de travail (voir REPRISE.md)
set -e; A=/home/claude/abreges; cd $A; R=hoarauemmanuel336-ship-it/Lumen
if [ ! -f cours/86/plan.txt ]; then
  tar xJf textes-des-cours.tar.xz; tar xJf textes-corriges.tar.xz
  git checkout -q -- corrections-par-cours   # l'archive en porte une version plus ancienne
fi
[ -d /home/claude/relais-images/ia/skills/bible ] || { echo "cloner relais-images dans /home/claude/relais-images : sa Chérubin est celle du site, la skill du compte peut avoir du retard"; exit 1; }
for s in cours-html humaniser bible; do
  if ! ls -d /root/.claude/skills/synced/*/$s >/dev/null 2>&1; then
    S=/home/claude/relais-images/ia/skills/$s; [ -d $S ] || { echo "skill $s absente : cloner relais-images dans /home/claude/relais-images"; exit 1; }
    mkdir -p /root/.claude/skills/synced/relais; ln -s $S /root/.claude/skills/synced/relais/$s
  fi
done
# envoyer.py part de la branche locale site-initiations, reprendre.py de la branche abreges ; le site se modifie dans /home/claude/site-init
if [ -d /home/claude/lumen ]; then git -C /home/claude/lumen fetch -q origin; git -C /home/claude/lumen branch -f abreges origin/main 2>/dev/null || true
  [ -d /home/claude/site-init ] || git -C /home/claude/lumen worktree add -B site-initiations /home/claude/site-init origin/main; fi
[ -d corr9/poses ] || tar xJf corr9/poses.tar.xz -C corr9
python3 assembler.py 86-le-cinquieme-commandement | tail -1; python3 refonte/file.py etat; echo "prêt"
