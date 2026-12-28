#!/bin/bash
# attendre.sh NOM : attend la fin du robot du coffre pour la branche envoi/NOM
for i in $(seq 60); do r=$(gh run list -R hoarauemmanuel336-ship-it/Lumen -b envoi/$1 -L 1 --json status,conclusion -q '.[0]|.status+" "+.conclusion'); case "$r" in completed*) echo "$1 : $r"; exit;; esac; sleep 8; done; echo "$1 : toujours $r"
