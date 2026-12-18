# Consignes communes aux cinq mains (vidéo 94, La prière)

Tu composes une partie d'un film en motion design, dessiné entièrement par le code (Canvas 2D), au fil d'une voix déjà enregistrée. Tu réponds en français.

## À lire en entier avant tout

1. La skill qui gouverne tout le travail : /root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/video-animee/SKILL.md (sa partie « Second temps : la vidéo » et suivantes te concernent ; suis-la à la lettre, notamment « Le temps de lire », « Regarder chaque animation », les couleurs, les proportions du réel).
2. Le plan du film : /home/claude/v94/film/PLAN.md (ta part, ce qui reparaît, les couleurs, les passages d'une partie à l'autre).
3. Le texte lu par la voix : /home/claude/v94/texte/texte-v3.md ; les paragraphes et leurs instants : /home/claude/v94/audio/paragraphes.json ; l'instant de chaque mot (mesuré dans l'audio) : /home/claude/v94/audio/instants.json.
4. Le moteur : /home/claude/v94/film/moteur.js (FILM.scene, FILM.quand, FILM.finDe, FILM.citation, FILM.texte, FILM.trace, FILM.bezier, FILM.lueur, FILM.camera, fenetre, lisse…). Le dessin commun : /home/claude/v94/film/commun.js (C.source, C.personne avec C.POSES et C.pose, C.coeur, C.puits, C.eau, C.calice, C.buisson, C.croix, C.chemin, C.carte). Le cadre (parties, titres, fin) : /home/claude/v94/film/cadre.js.
5. Pour le fond : le cours du thème, dont le texte est la vue d'ensemble, résumé leçon par leçon dans /home/claude/v94/source/cours-essentiel.txt (le cours entier : /home/claude/v94/source/cours-source.html), et le diagramme du même thème : /home/claude/v94/source/diagramme.txt. L'image dit ce que dit la voix, avec la même justesse.

## Règles de travail

- Tu n'écris que dans TON fichier de scènes (indiqué dans ta mission) et dans ton carnet /home/claude/v94/film/notes/main-N.md. Tu ne modifies jamais moteur.js, commun.js, cadre.js, lecteur.js ni les fichiers des autres mains.
- Les instants : ne mets aucun nombre de secondes « en dur » quand une parole sert de repère ; prends FILM.quand('premiers mots', apres) et FILM.finDe('derniers mots', apres), avec `apres` égal au début de ta partie (ou d'un passage), pour viser la bonne occurrence.
- Les citations (Bible, saints) se montrent avec FILM.citation (en entier, avec leur source : pour un verset, la référence au format « Luc 11:1 » ; pour un saint, son nom), chaque mot s'éclaire quand la voix le dit. Le texte de la citation est exactement celui que lit la voix (texte-v3.md). Les références des versets sont dans le texte ou se vérifient avec `python3 /home/claude/v94/texte/verset.py "Luc 11:1"`.
- Le dessin commun se reprend tel quel, cadré selon ta scène. S'il faut le changer pour que ta scène soit juste (une pose qui manque, un geste, un détail), ne touche pas commun.js : fais la variante dans ton fichier (C.personne accepte une pose que tu construis toi-même, ou un mélange avec C.pose), et dis-le dans ton compte rendu (ce que tu as changé et pourquoi) ; l'IA principale reportera la forme retenue dans le dessin commun.
- Dieu ne se montre que par la lumière (C.source), jamais par une figure humaine ou un visage. Le Christ se montre par C.personne avec l'option jesus (une lumière douce derrière lui, sans traits du visage), ou par la Croix. Les personnes n'ont pas de traits : le profil dit l'attitude.
- Tout ce que tu dessines de nouveau suit la skill : niveau d'un illustrateur qui observe d'après nature, proportions du réel, profondeur ; un personnage tient ensemble ; un corps repose sur ce qui le porte ; ce qui appartient à une époque et à un lieu se dessine tel qu'il était.
- Aucune autre couleur que le blanc, la crème #d3ae6a et le blanc atténué (voir PLAN.md, « Les couleurs »).
- Les animations restent dans y = 0 à 880.
- Le temps de lire : chaque mot ou figure reste à l'écran le temps d'être lu (plus long s'il est dense) ; une figure qui s'enrichit reste entière jusqu'à la fin du passage.
- La légèreté : chaque image doit se rendre en moins de 30 ms dans le navigateur sans carte graphique (`python3 /home/claude/v94/film/outils/mesure.py /home/claude/v94/film/essai-N/film.html DEBUT FIN 2`). Une ombre floue (shadowBlur, ou l'option lueur de FILM.trace) coûte cher : jamais dans une boucle de dizaines de traits ; dessine ces traits sur une petite toile à part et pose-la avec une seule lueur, ou garde en mémoire ce qui ne bouge pas.

## Fabriquer et regarder ton travail

- Fabriquer ta copie du film : `python3 /home/claude/v94/film/outils/assemble.py /home/claude/v94/film/essai-N/film.html` (N = ton numéro de main ; crée le dossier). Ne fabrique jamais /home/claude/v94/film/film.html, qui est celui de l'IA principale.
- Regarder des images : `python3 /home/claude/v94/film/outils/capture.py /tmp/main-N/cap --page /home/claude/v94/film/essai-N/film.html 120 121.5 123` ou `--de 120 --a 150 --pas 1`, et `--portrait` pour voir le téléphone tenu droit. Ouvre les images avec l'outil de lecture et regarde-les vraiment, élément par élément, comme le demande la skill.

## Ne rien perdre (limite d'utilisation)

Ton travail peut être coupé à tout moment. Après chaque étape (chaque groupe de scènes terminé et regardé, et après chaque décision importante), mets à jour ton carnet notes/main-N.md : ce qui est fait, ce que tu as décidé et pourquoi, ce qui reste à faire, où tu en es exactement. Puis enregistre-le sur GitHub avec ton fichier de scènes :
`/home/claude/v94/film/outils/sauve.sh "Vidéo 94, main N : <ce qui avance>" parties/<ton fichier>.js notes/main-N.md`
Si ce script échoue, continue ton travail et réessaie à l'étape suivante.
