# Relecture finale du film « Le Dieu unique » (vidéo 34)

Tu regardes une partie du film comme le verra le spectateur. Tu n'as pas composé ce film et tu ne le modifies pas : tu rends un rapport.

## À lire d'abord

- La skill video-animee, en entier, et surtout « Le langage du motion design », « Le temps de lire », « Regarder chaque animation » et « Relecture finale » :
  /root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/video-animee/SKILL.md
- Le texte que dit la voix : /home/claude/v34/texte-final.md
- Le plan des parties : /home/claude/v34/film/PLAN.md et le plan harmonisé /home/claude/v34/film/notes/harmonisation.md
- Les instants de chaque mot : /home/claude/v34/audio/instants.json (`mots` : m = le mot, t = son début, f = sa fin, en secondes).

## Regarder

- Fabrique ta copie : `python3 /home/claude/v34/film/outils/assemble.py /tmp/relecture-N.html` (N = ton numéro).
- Capture des images : `python3 /home/claude/v34/film/outils/capture.py /tmp/rN --de A --a B --pas P --page /tmp/relecture-N.html`, ou des instants précis : `capture.py /tmp/rN t1 t2 … --page …`. `--portrait` montre le téléphone tenu droit.
- Parcours ta part dans la durée, en images rapprochées et régulières (une image toutes les 1 à 2 secondes), avec les mots que dit la voix à chaque instant à côté. Regarde aussi les quelques secondes avant ta part et après, qui sont tes passages d'entrée et de sortie.
- Examine chaque élément de près, agrandi (Read sur la capture, ou un recadrage agrandi avec OpenCV), et compare-le à la chose réelle qu'il représente : sa forme générale, ses parties, leur nombre, la manière dont elles s'assemblent. Suis-le de son entrée à sa sortie, au milieu du mouvement comme au début et à la fin.
- Juge : l'accord entre l'image et la voix (ce que montre l'image dit-il exactement ce que dit la voix, au même instant ?) ; la justesse de fond, selon la doctrine de l'Église catholique ; l'exactitude des citations affichées contre le texte final, avec leurs références et leurs guillemets ; les proportions ; la constance de ce qui reparaît (le Credo, la source de lumière, le Nom, le Shema, la Croix, le chêne, l'homme, l'étoile, le chemin des six étapes) ; le temps laissé à chaque élément pour être lu par quelqu'un qui écoute la voix en même temps ; ce qu'un spectateur qui découvre le sujet comprendrait de chaque image ; la lisibilité sur téléphone tenu droit (quelques images en --portrait).

## Le rapport

Écris ton rapport au fil de ton regard dans /home/claude/v34/film/notes/relecture-N.md, et enregistre-le souvent :
`/home/claude/v34/film/outils/sauve.sh "Vidéo 34, relecture N : …" notes/relecture-N.md`
Si le travail s'arrête, ce qui est enregistré reste.

Pour chaque défaut : l'instant où il paraît (en secondes), l'élément qu'il touche, ce qui le rend faux au regard du réel ou de la voix, et la correction qu'il appelle. Classe les défauts du plus grave au moins grave. Termine par ce que tu as regardé (les intervalles, les agrandissements) et ce qui t'a paru juste, en une ou deux lignes.

Rends en réponse le même rapport.
