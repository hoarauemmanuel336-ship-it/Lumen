#!/bin/bash
# sauver.sh : copie le travail sur la branche travail/abreges (jamais main, jamais envoi/)
A=/home/claude/abreges; S=/home/claude/sauv; cd $S || exit 1; [ "$(git branch --show-current)" = travail/abreges ] || exit 1
mkdir -p travail/abreges travail/corr travail/rapports travail/outils; cp $A/*.source.html travail/abreges/; cp $A/corr/*.json travail/corr/; cp $A/relecture-*.md $A/erreurs-*.md travail/rapports/; cp $A/{CONSIGNE,RELECTURE,MISSION,SUIVI}.md $A/*.py $A/*.sh /home/claude/demander.sh travail/outils/
if grep -rIlE --exclude=sauver.sh "(sk-ant-|AKIA|ghp_|xi-api-key|R2_SECRET[A-Z_]*=)" travail | head -3 | grep .; then echo "secret possible, arrêt"; exit 1; fi
(cd /home/claude/lumen && git bundle create $S/travail/site-abreges.bundle origin/main~3..abreges 2>/dev/null); cp $A/CONTROLE.md $A/verif-sources.md travail/outils/; cp $A/poses/journal.json $A/corrections-des-cours.html travail/corrections/
git add travail; git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "[skip netlify] Sauvegarde du travail sur les abrégés ($(ls travail/abreges | wc -l) abrégés), sans dépôt sur le site"
git push -q origin travail/abreges 2>&1 | grep -iE "error|reject"; git log --oneline -1; git status -sb | head -1
