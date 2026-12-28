# Contrôle des corrections posées dans les cours et les diagrammes

En écrivant et en relisant les abrégés, les relecteurs ont proposé environ 1 400 corrections des cours et des diagrammes d'origine. Elles sont posées sur des copies : `/home/claude/abreges/poses/contenus/NN.html` (tous les cours d'un thème) et `poses/diagrammes/NOM.html`. Le texte d'avant est dans `contenus/` et `diagrammes/`. La liste, avec avant, après, raison et paire, est dans `poses/journal.json` (clés : paire, cible, ou, avant, apres, raison, gravite, n). Rien n'est en ligne.

Ta mission : contrôler toutes les corrections des thèmes qu'on te donne. Tu n'as pas proposé ces corrections : juge-les d'un œil neuf. Pour chacune, lis-la **dans son paragraphe corrigé** (outil : `python3 ch.py 'expression régulière' fichiers…` montre le contexte, avec le cours et la leçon).

1. **Est-elle juste ?** Le fait, la date, le verset (mot pour mot celui de la Chérubin : `/home/claude/lumen/contenu/bible.json`), la doctrine catholique et son degré d'autorité. Une correction fausse, douteuse ou inutile se retire. Si tu doutes d'un fait, vérifie-le (WebSearch) ; jamais de mémoire pour une date précise contestée.
2. **Se lit-elle bien là où elle est ?** Raccord avec la phrase d'avant et d'après, accord, répétition, balises, ton du cours (vouvoiement, mots simples). Prose française naturelle, d'après `/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/humaniser/SKILL.md` (à lire) : pas de tiret, pas de « pas X mais Y » d'effet, pas de chute.
3. **Est-elle faite partout ?** La même erreur peut rester ailleurs dans le même thème : essentiel, mots clés, corrigé, autoévaluation, bilan, autre cours, diagramme du même thème. Cherche-la.
4. **Se contredit-elle avec une autre correction**, d'une autre paire du même thème ?

Écris ce qu'il faut changer dans `/home/claude/abreges/corr/zz-controle-LETTRE.json` : liste d'objets `cible` (`cours:NN` ou `diagramme:NOM`), `ou`, `avant` (le texte **tel qu'il est dans poses/**, assez long pour être unique, ou `n` = nombre de fois), `apres`, `raison`, `gravite`. Écris-le avec Python (json.dump, ensure_ascii=False). Apostrophes droites et espaces ordinaires dans `apres` d'un cours. Pour retirer une correction, remets l'ancien texte. Contrôle : `python3 verifpose.py corr/zz-controle-LETTRE.json` doit dire « 0 à revoir ». Une addition délicate, ou un choix qui revient à Emmanuel, se signale dans le rapport sans l'écrire.

Interdits : ne modifie aucun autre fichier, ne lance ni sources.py ni git, ne lance pas d'agent. Pas de texte récent du Magistère que tu n'aurais lu qu'à travers un outil qui résume, sauf s'il est déjà dans les cours.

Rapport final court (12 lignes) : combien de corrections contrôlées, combien à changer et pourquoi (les plus importantes), ce que tu n'as pas pu vérifier.
