#!/bin/bash
# Enregistre sur GitHub (branche de travail) les fichiers donnés, chemins relatifs à /home/claude/v94/film.
# Usage : outils/sauve.sh "message" parties/20-un-nom-donne.js notes/main-2.md
set -u
MSG="$1"; shift
SRC=/home/claude/v94/film; DST=/home/claude/travail94/travail/video-94/film
for f in "$@"; do mkdir -p "$DST/$(dirname "$f")"; cp "$SRC/$f" "$DST/$f"; done
cd /home/claude/travail94
for essai in 1 2 3 4 5 6 7 8 9 10; do
  if git add -- "${@/#/travail/video-94/film/}" 2>/dev/null && git commit -q -m "$MSG" -- "${@/#/travail/video-94/film/}" 2>/dev/null; then break; fi
  git diff --cached --quiet -- "${@/#/travail/video-94/film/}" && git diff --quiet -- "${@/#/travail/video-94/film/}" && break
  sleep $((RANDOM % 4 + 2))
done
for essai in 1 2 3 4 5 6; do
  if git -c push.negotiate=true push -q origin travail/video-94-la-priere 2>/dev/null; then echo "enregistré sur GitHub"; exit 0; fi
  sleep $((RANDOM % 5 + 3))
done
echo "commit local fait ; l'envoi sur GitHub a échoué, il partira avec le prochain"
