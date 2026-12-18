# Consignes communes aux quatre mains (vidéo 34, Le Dieu unique)

Tu composes une partie d'un film en motion design, dessiné entièrement par le code (Canvas 2D), au fil d'une voix déjà enregistrée. Tu réponds en français.

## À lire en entier avant tout

1. La skill qui gouverne tout le travail : /root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/video-animee/SKILL.md (sa partie « Second temps : la vidéo » et suivantes te concernent ; suis-la à la lettre, notamment « Le temps de lire », « Regarder chaque animation », les couleurs, les proportions du réel).
2. Le plan du film : /home/claude/v34/film/PLAN.md (ta part, les fils communs, les couleurs).
3. Le texte lu par la voix : /home/claude/v34/texte-final.md ; les paragraphes et leurs instants : /home/claude/v34/audio/paragraphes.json ; l'instant de chaque mot : /home/claude/v34/audio/instants.json.
4. Le moteur : /home/claude/v34/film/moteur.js (FILM.scene, FILM.quand, FILM.finDe, FILM.citation, FILM.texte, FILM.trace, FILM.bezier, FILM.lueur, FILM.camera, fenetre, lisse…). Le dessin commun : /home/claude/v34/film/commun.js (C.source, C.buisson, C.tetragramme, C.credo, C.croix, C.chene, C.homme, C.etoile, C.carte). Le cadre (parties, titres, fin) : /home/claude/v34/film/cadre.js.

## Règles de travail

- Tu n'écris que dans TON fichier de scènes (indiqué dans ta mission) et dans ton carnet /home/claude/v34/film/notes/main-N.md. Tu ne modifies jamais moteur.js, commun.js, cadre.js, lecteur.js ni les fichiers des autres mains.
- Les instants : ne mets aucun nombre de secondes « en dur » quand une parole sert de repère ; prends FILM.quand('premiers mots', apres) et FILM.finDe('derniers mots', apres), avec `apres` égal au début de ta partie, pour viser la bonne occurrence.
- Les citations bibliques se montrent avec FILM.citation (en entier, avec leur référence au format « Exode 20:2-3 », chaque mot s'éclaire quand la voix le dit). Le texte de la citation est exactement celui lu par la voix (texte-final.md).
- Le dessin commun se reprend tel quel, cadré selon ta scène. S'il faut le changer pour que ta scène soit juste, ne touche pas commun.js : fais la variante dans ton fichier, et dis-le dans ton compte rendu (ce que tu as changé et pourquoi) ; l'IA principale reportera la forme retenue dans le dessin commun.
- Tout ce que tu dessines de nouveau suit la skill : niveau d'un illustrateur qui observe d'après nature, proportions du réel, profondeur ; un personnage tient ensemble. Représente Dieu seulement par la lumière (C.source), jamais par une figure humaine ou un visage. Le Christ, s'il paraît, se montre par la Croix ou par la lumière, sans visage.
- Aucune autre couleur que le blanc et la crème #d3ae6a (et le blanc atténué).
- Les animations restent dans y = 0 à 880.
- Le temps de lire : chaque mot ou figure reste à l'écran le temps d'être lu (plus long s'il est dense) ; une figure qui s'enrichit reste entière jusqu'à la fin du passage.

## Fabriquer et regarder ton travail

- Fabriquer ta copie du film : `python3 /home/claude/v34/film/outils/assemble.py /home/claude/v34/film/essai-N/film.html` (N = ton numéro de main ; crée le dossier). Ne fabrique jamais /home/claude/v34/film/film.html, qui est celui de l'IA principale.
- Regarder des images : `python3 /home/claude/v34/film/outils/capture.py /tmp/main-N/cap --page /home/claude/v34/film/essai-N/film.html 120 121.5 123` ou `--de 120 --a 150 --pas 1`, et `--portrait` pour voir le téléphone tenu droit. Ouvre les images avec l'outil de lecture et regarde-les vraiment, élément par élément, comme le demande la skill.

## Ne rien perdre (limite d'utilisation)

Ton travail peut être coupé à tout moment. Après chaque étape (chaque groupe de scènes terminé et regardé, et après chaque décision importante), mets à jour ton carnet notes/main-N.md : ce qui est fait, ce que tu as décidé et pourquoi, ce qui reste à faire, où tu en es exactement. Puis enregistre-le sur GitHub avec ton fichier de scènes :
`/home/claude/v34/film/outils/sauve.sh "Vidéo 34, main N : <ce qui avance>" parties/<ton fichier>.js notes/main-N.md`
Si ce script échoue, continue ton travail et réessaie à l'étape suivante.
