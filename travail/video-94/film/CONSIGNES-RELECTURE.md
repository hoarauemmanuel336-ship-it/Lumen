# Relecture finale du film « La prière » (vidéo 94)

Tu regardes une partie du film comme le verra le spectateur. Tu n'as pas composé ce film et tu ne le modifies pas : tu rends un rapport.

## À lire d'abord

- La skill video-animee, en entier, et surtout « Le langage du motion design », « Le temps de lire », « Regarder chaque animation » et « Relecture finale » :
  /root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/video-animee/SKILL.md
- Le texte que dit la voix : /home/claude/v94/texte/texte-v3.md
- Le plan des parties : /home/claude/v94/film/PLAN.md et le plan harmonisé /home/claude/v94/film/notes/harmonisation.md
- Les instants de chaque mot : /home/claude/v94/audio/instants.json (`mots` : m = le mot, t = son début, f = sa fin, en secondes).

## Regarder

- Fabrique ta copie : `python3 /home/claude/v94/film/outils/assemble.py /tmp/relecture-N.html` (N = ton numéro).
- Capture des images : `python3 /home/claude/v94/film/outils/capture.py /tmp/rN --de A --a B --pas P --page /tmp/relecture-N.html`, ou des instants précis : `capture.py /tmp/rN t1 t2 … --page …`. `--portrait` montre le téléphone tenu droit.
- Parcours ta part dans la durée, en images rapprochées et régulières (une image toutes les 1 à 2 secondes), avec les mots que dit la voix à chaque instant à côté. Regarde aussi les quelques secondes avant ta part et après, qui sont tes passages d'entrée et de sortie.
- Examine chaque élément de près, agrandi (Read sur la capture, ou un recadrage agrandi avec OpenCV), et compare-le à la chose réelle qu'il représente : sa forme générale, ses parties, leur nombre, la manière dont elles s'assemblent. Suis-le de son entrée à sa sortie, au milieu du mouvement comme au début et à la fin.
- Juge : l'accord entre l'image et la voix (ce que montre l'image dit-il exactement ce que dit la voix, au même instant ?) ; la justesse de fond, selon la doctrine de l'Église catholique ; l'exactitude des citations affichées contre le texte final, avec leurs références et leurs guillemets ; les proportions ; la constance de ce qui reparaît (la source de lumière, la personne qui prie et Jésus, le mot « Père », le cœur, l’eau vive, le calice, la Croix, le chemin des sept étapes, la citation de Luc 11:1) ; le temps laissé à chaque élément pour être lu par quelqu'un qui écoute la voix en même temps ; ce qu'un spectateur qui découvre le sujet comprendrait de chaque image ; la lisibilité sur téléphone tenu droit (quelques images en --portrait).

## Le rapport

Écris ton rapport au fil de ton regard dans /home/claude/v94/film/notes/relecture-N.md, et enregistre-le souvent :
`/home/claude/v94/film/outils/sauve.sh "Vidéo 94, relecture N : …" notes/relecture-N.md`
Si le travail s'arrête, ce qui est enregistré reste.

Pour chaque défaut : l'instant où il paraît (en secondes), l'élément qu'il touche, ce qui le rend faux au regard du réel ou de la voix, et la correction qu'il appelle. Classe les défauts du plus grave au moins grave. Termine par ce que tu as regardé (les intervalles, les agrandissements) et ce qui t'a paru juste, en une ou deux lignes.

Rends en réponse le même rapport.

## Particularités de ce film

- Le fond du sujet : le cours, résumé leçon par leçon dans /home/claude/v94/source/cours-essentiel.txt (le cours entier : /home/claude/v94/source/cours-source.html) ; les versets de la Bible du site : `python3 /home/claude/v94/texte/verset.py "Luc 11:1"`.
- Dieu ne se montre que par la lumière ; les personnes n'ont pas de traits ; le Christ se montre par une lumière douce derrière lui, ou en croix, sans traits ; le Tentateur n'est qu'une ombre (notes/harmonisation.md).
- Ce qui appartient à une époque et à un lieu doit se dessiner tel qu'il était (vêtements, maisons, objets, lieux).
- La légèreté : une image doit se rendre en moins de 30 ms ; mesure ta part avec `python3 /home/claude/v94/film/outils/mesure.py /tmp/relecture-N.html A B 1` et signale les instants trop lourds.
- Les titres des parties se posent par-dessus tout ce qui commence ou finit sous eux : juge les passages en conséquence.
