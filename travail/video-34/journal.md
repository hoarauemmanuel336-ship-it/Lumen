# Vidéo 34 · Le Dieu unique · journal des décisions

Chaque décision, avec sa raison, pour qu'une autre session reprenne le fil.

## Texte (18 décembre)
- Source : le cours (dix cours) et le diagramme du thème, repris du coffre. Une vue d'ensemble : on garde de chaque idée ce qu'il faut pour la comprendre, le détail reste au cours (documentation/diagrammes-videos.md).
- Six parties, dans l'ordre du diagramme : Un seul Dieu ; Un Nom donné ; Celui qui est ; Ce que Dieu est ; Dieu est amour ; Au-delà de tout, au plus intime de tout ; plus introduction et synthèse. Le fil : le premier article du Credo, repris dans la synthèse ; le Shema ouvre et ferme.
- Les erreurs que traite le diagramme (Jéhovah, trithéisme, modalisme, déisme, panthéisme, Ockham) ne sont pas dans le texte : la skill interdit d'évoquer les idées fausses, même pour les corriger.
- Longueur : environ 3 350 mots, 19 min 14 s de voix ; validée par l'utilisateur.
- Versets : Chérubin du site (contenu/bible.json), vérifiés mot pour mot.

## Film (18 décembre)
- Audio reçu : 19 min 14 s. Instants des mots : tirés des sous-titres d'ElevenLabs, recalés sur les silences (pas d'outil de reconnaissance vocale disponible dans l'espace de travail).
- Moteur : le film est une fonction du temps (FILM.rendu(t)), Canvas 2D 1920 × 1080 ; lecteur HTML (barre, sous-titres, parties, plein écran, téléphone tenu droit). Après la dernière parole, 9 s de titre de fin et de crédits (horloge interne).
- Dessin commun dans commun.js (source, buisson, Nom, Credo, Croix, chêne, homme, étoile, carte). Dieu n'est montré que par la lumière ; le Christ par la Croix ou la lumière.
- Carte : Natural Earth (côtes, fleuves, lacs), lieux de Pleiades avec leur identifiant ; crédits en fin de film.
- Polices intégrées : Inter, JetBrains Mono, EB Garamond, Literata, Cormorant Garamond (fichiers du site et des cours) ; hébreu : Frank Ruhl Libre (Fontsource, licence OFL).
- Quatre mains (sous-agents), une grande partie chacune, d'après PLAN.md et CONSIGNES-MAINS.md ; chacune tient un carnet (notes/main-N.md) enregistré sur GitHub à chaque étape.

## Harmonisation des quatre mains

- Les quatre notes d'intention sont lues ; réponses et plan harmonisé dans film/notes/harmonisation.md.
- Dessin commun complété : C.shema, C.chemin (les six étapes, reprises par la synthèse), rayons de la source vers des cibles avec pulsations, créatures « seulement pensées » en pointillé, Credo prolongé de « le Père tout-puissant ».
- Instants des mots rendus croissants (outils/lisse-instants.py) : les mots en début de phrase, calés sur la fin d'un silence, sont les repères sûrs. Vérifié sur trois cas avec les silences de l'audio.
- Titre de fin repoussé à 1156 s pour laisser lire Deutéronome 6:5 ; pas de titre pour la synthèse.
- Décisions de fond : hébreu sans points-voyelles partout ; pas d'ehyeh ni d'ipsum esse subsistens (la voix ne les dit pas) ; « Jésus est Seigneur » = 1 Corinthiens 12:3 ; dans les degrés de présence, le Christ se tient hors de l'escalier, puisque la voix dit qu'en lui Dieu fait « bien plus qu'être présent ».
- Figures partagées : Moïse (main 2, window.MOISE) et la figure des attributs (main 3, window.ATTRIBUTS), à reporter dans commun.js après la composition.
- Les quatre mains composent.

## Composition, premier passage

- Les quatre parties sont composées et enregistrées (film/parties/), chaque main avec son carnet (film/notes/main-N.md).
- Regard de l'IA principale sur chaque partie (planches d'images) ; remarques dans film/notes/harmonisation.md.
- Corrections du commun au fil des retours : polices chargées avant la première image ; petits textes à 24 px au moins ; lignes des citations qui ne coupent plus à l'espace insécable ; fondus respectés par le Shema, le Nom, le feu du buisson, le chemin et les citations (défaut relevé par la main 4).
- Tour de circulation lancé : chaque main reprend sa partie avec les changements des autres.
- À reporter dans commun.js à la fin : MOISE (main 2), ATTRIBUTS (main 3), la carte d'Israël et des régions (main 1).

## Regard sur les raccords, puis relecture finale

- Décision avec l'utilisateur : avant les relecteurs, l'IA principale ne regarde que les passages d'une partie à l'autre et ce qui reparaît d'une partie à l'autre ; après eux, seulement ce qu'elle a corrigé et les raccords touchés. Proposition de modification des deux skills vidéo dans ce sens, et rapports écrits obligatoires pour les agents relecteurs (cartes envoyées à l'utilisateur).
- Raccords regardés (69, 233, 455, 555, 787, 968, 1081, 1155 s) : chaque partie s'éteint avant son titre, chaque titre se pose sur le noir, aucune scène ne recouvre un titre ; le Credo, la source et le Shema gardent leur forme d'une partie à l'autre.
- Quatre relecteurs lancés (0-236, 232-460, 454-792, 785-1165 s), consignes dans film/CONSIGNES-RELECTURE.md, rapports dans film/notes/relecture-N.md enregistrés au fil du regard.

## Projet noté pour plus tard : un moteur commun aux vidéos

- Décision de l'utilisateur : construire, pour les prochaines vidéos, un moteur réutilisable rangé dans la skill (lecteur, calage sur la voix, citations, fondus, polices chargées, captures, vérifications automatiques du lecteur). Une fois le moteur en place, retirer de la relecture ce qu'il garantit de lui-même.
- Point de départ : le moteur de ce film (film/moteur.js, lecteur.js, gabarit.html, outils/assemble.py, capture.py, lisse-instants.py) et les défauts déjà corrigés en route (fondus ignorés, polices tardives, coupure à l'espace insécable, petits textes).
- En attendant : la skill demande de faire fonctionner le lecteur et de le vérifier par mesures et captures avant livraison (carte envoyée).

## Relecture finale : rapports et corrections

- Quatre rapports (film/notes/relecture-1..4.md) : environ 65 défauts, aucun de fond (citations exactes, doctrine juste).
- Corrigé par l'IA principale dans le commun : sous-titres (ponctuation fermante, coupures), carte refaite (îles, lacs, delta du Nil ; défaut de simplification des anneaux fermés dans outils/carte-proj.mjs), carte gardée au-dessus de la bande des sous-titres, halos sous les noms, Croix et homme pleins, chêne (houppier large et bas, tronc épais), chemin et crédits agrandis.
- Décision de l'utilisateur : chaque main corrige les défauts de sa partie ; l'IA principale corrige le commun et les passages, puis regarde chaque correction. Proposition de modification des skills dans ce sens (carte envoyée).
- Décisions de fond et de forme pour les corrections : film/notes/harmonisation.md, dernière section.

## Film terminé

- Les quatre mains ont corrigé leurs parties d'après les rapports (comptes rendus dans leurs carnets). Points laissés, avec accord de l'IA principale : la foudre de Hadad à un seul bout (lisible à sa taille, conforme aux stèles), le « un seul » de 1 Corinthiens 8:6 qui garde la Literata avant de devenir le mot du Credo, une seconde de noir entre deux questions (474 s).
- Regard de l'IA principale sur les scènes corrigées et sur les huit passages : rien à reprendre.
- Sous-titres : un guillemet qui ouvre part avec la phrase qu'il ouvre.
- Vérification du lecteur (outils/verifie-lecteur.py) : 17 contrôles réussis (lecture, image = instant de l'audio à trois endroits, parties suivante et précédente, sous-titres masqués et affichés, sous-titres qui disent le mot de la voix, clic sur la ligne de progression, fin jouée après la voix, 61 images par seconde, aucune erreur de script) ; captures sur téléphone tenu droit.
- Limite connue : sur téléphone tenu droit, les citations et petites étiquettes restent petites (l'image est réduite au cinquième) ; le plein écran en largeur les rend lisibles.
- Fichier final : « Le Dieu unique.html », 38 Mo, audio intégré tel que fourni. À déposer au coffre (envoi/videos, espèce video) après accord.
- À faire plus tard : reporter MOISE, ATTRIBUTS et la carte d'Israël dans le dessin commun du futur moteur.

## Calage sur la voix : alignement forcé

- L'utilisateur a constaté que le texte n'était pas aligné avec la voix. Cause : les instants étaient estimés (sous-titres ElevenLabs + silences), faute d'outil de reconnaissance joignable depuis l'espace de travail.
- Recherche dans Claude et avec Claude : connecteur ElevenLabs (agents vocaux seulement, pas d'alignement), extensions de transcription (MegaScenes, VideoDB, AudioPod : transcription avec compte et crédits, moins précise qu'un alignement sur texte connu). En dehors : API d'alignement forcé d'ElevenLabs (clé nécessaire) et ctc-forced-aligner (libre, modèle MMS).
- Retenu : robot « Alignement de la voix » dans relais-images (branche aligne/…, robot/aligne.py). 3 073 mots alignés en 634 s ; les 159 débuts de phrase tombent tous à moins de 0,15 s d'une fin de silence (contre 140 avec l'estimation). Écarts jusqu'à 3 s vers 923 s et 1107 s.
- Le moteur lit les seuils « après N s » des parties sur les instants estimés (REPERES) et donne les instants mesurés : aucune scène à réécrire, aucune recherche manquée sur tout le film.
- Film redéposé au coffre (envoi/video-34-recalee). Vérification du lecteur : 16 contrôles sur 17, le dernier tombant dans une pause entre deux phrases, où le sous-titre s'efface.

## Chargement sur le site

- La vidéo restait à 0:00 depuis Étude : l'audio intégré en adresse data: géante. La page décode maintenant l'audio par morceaux en un fichier Blob. Redéposée (envoi/video-34-lecture).

## Audio entièrement refait (voix-v2)

- L'utilisateur a rendu un audio complet régénéré (alias « H » → « hache »). Aligné par le robot (branche aligne/video-34-v2) : 3 073 mots, 159 débuts de phrase sur 159 en fin de silence.
- Le film garde son minutage d'origine : le lecteur convertit l'instant de la voix v2 en instant du film, mot par mot (FILM_VOIX_T, audio/instants-voix-v2.json). Aucune scène réécrite.
- Lenteur de la scène de l'Horeb (≈ 300 ms par image sans carte graphique) : une ombre floue par branche et par flamme du buisson. Branches et flammes se dessinent maintenant sur deux petites toiles posées chacune avec une seule lueur (commun.js), et la scène ne passe plus par une toile plein écran : ≈ 26 ms, image identique à l'œil. Lecture à 61 images par seconde à 285 s.
- Vérification du lecteur : tout passe, sauf le sous-titre à 705 s (pause entre deux phrases) et la fluidité à 520 s (15 images/s sans carte graphique, scène m3-paysage, ombres floues : à alléger dans le futur moteur).
- Redéposée au coffre (envoi/video-34-voix-v2).
