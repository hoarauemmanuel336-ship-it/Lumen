#!/bin/bash
# sauver-tout.sh : pousse le travail sur la branche travail/initiations (jamais main, jamais envoi/)
cd /home/claude/abreges || exit 1; cp /home/claude/demander.sh . 2>/dev/null
git add -A .
if git diff --cached -- . ':!sauver*.sh' | grep -qE "(sk-ant-|AKIA[0-9A-Z]{12}|ghp_|github_pat_)"; then echo "secret possible, arrêt"; exit 1; fi
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q --allow-empty -m "[skip netlify] Travail sur les initiations, sans dépôt sur le site : $(python3 file.py etat | cut -d' ' -f1,2 | tr '\n' ' ')"
git remote get-url origin >/dev/null 2>&1 || git remote add origin https://github.com/hoarauemmanuel336-ship-it/Lumen
git push -q origin HEAD:refs/heads/travail/initiations && git push -q -f origin refs/tags/initiations-avant && git log --oneline -1
