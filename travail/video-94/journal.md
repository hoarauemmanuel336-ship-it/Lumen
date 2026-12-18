# Vidéo 94 · La prière · journal des décisions

Chaque décision, avec sa raison, pour qu'une autre session reprenne le fil.

## Texte (18 décembre)
- Demande de l'utilisateur : « Fais la vidéo sur la prière », hors de l'ordre de la liste (13e de la liste), skill video-animee.
- Source : le cours (sept cours, 124 leçons, environ 527 000 mots) et le diagramme du thème, repris du coffre (branches demande/video-94-cours et demande/video-94-diagramme). Le cours étant très long, lecture du diagramme en entier et de l'essentiel de chaque leçon (source/cours-essentiel.txt, environ 29 000 mots) ; les relecteurs cherchent dans le cours complet.
- Sept parties, dans l'ordre du diagramme : Une rencontre ; L'école d'Israël ; Jésus prie ; Ce que la prière dit à Dieu ; Les chemins de la prière ; Le Notre Père ; Le combat de la prière ; plus introduction et synthèse. Le fil : « Seigneur, apprends-nous à prier » (Luc 11:1) ouvre et ferme, avec « Notre Père ».
- Les conceptions erronées de la prière et la lettre Orationis formas ne sont pas dans le texte : la skill interdit d'évoquer les idées fausses ; le texte dit positivement ce qu'elles oublient.
- Longueur v1 : environ 4 250 mots, soit environ 24 min de voix.
- Versets : Chérubin du site (contenu/bible.json), vérifiés mot pour mot avec verset.py.
- v2 : passage de la skill humaniser (contrastes « pas X, mais Y », chutes), typographie française.
- Relecture de fond : deux agents (début → « Jésus prie » ; « Ce que la prière dit à Dieu » → fin), consignes dans CONSIGNES-RELECTURE.md, rapports dans rapports/.

## Relecture de fond et corrections (texte v3)
- Deux rapports (rapports/relecture-1re-moitie.md, relecture-2de-moitie.md) : citations bibliques toutes exactes ; corrections faites par l'IA principale.
- Faits : un seul disciple demande « apprends-nous à prier » (Luc 11:1) et Jésus répond « Père » (Luc 11:2) ; « plus de mille ans » entre Jean Damascène et Thérèse ; Jacob reconnaît Dieu après la bénédiction ; le veau d'or (Exode 32) avant la tente de la rencontre (Exode 33) ; « parente » Élisabeth, comme la Chérubin.
- Doctrine : le cri de la croix accompagné de ce qu'en dit le cours (le Fils uni au Père, le psaume qui finit dans la confiance) ; « enfant de Dieu par adoption » ; la doxologie présentée comme ajoutée par l'Église ; le règne demandé d'abord pour le retour du Christ ; la contemplation reçue comme un don ; l'acédie comme paresse de l'âme ; la distraction involontaire qui laisse à la prière sa valeur.
- Image de la moisson séparée de la doctrine de saint Thomas (elle illustre, elle n'est pas de lui).
- Règle des idées fausses : retirés « le cœur n'est pas d'abord le lieu des émotions », « être tenté n'est pas pécher », « plutôt qu'où il se trouve », « il n'est pas besoin de la chasser », la question « pourquoi demander… ».
- Partie 5 renommée « Les manières de prier » (dans le Catéchisme, « le chemin de la prière » désigne à qui l'on prie).
- Longueur : environ 4 340 mots, soit environ 25 min de voix.
- Retouches possibles du cours relevées (à proposer à l'utilisateur, non faites) : l'image de la moisson présentée comme la réponse de saint Thomas ; « premier verset du Psaume 22 » alors que la Chérubin le numérote 22:2 (cours e, leçon 17) ; l'anecdote du paysan d'Ars datée « au début du XIXe siècle » (Vianney arrive à Ars en 1818).
- Texte prêt pour ElevenLabs : « La priere - texte pour ElevenLabs.txt » ; alias dans mots-a-surveiller.md. En attente de l'audio.

## Film (18 décembre)
- Audio reçu : 25 min 12 s (ElevenLabs), avec ses sous-titres. Instants mesurés par le robot d'alignement (branche aligne/video-94 de relais-images) : 4 122 mots ; 254 débuts de phrase sur 256 tombent sur une fin de silence.
- Moteur, lecteur et outils repris de la vidéo 34 (film/moteur.js, lecteur.js, gabarit.html, outils/), avec outils/mesure.py pour le coût de rendu de chaque image (moins de 30 ms sans carte graphique).
- Dessin commun (commun.js) : C.source, C.personne (personne articulée de profil, sans traits, dans toutes les attitudes de la prière : C.POSES, C.pose ; habit biblique ou moderne ; le Christ par une lumière douce), C.coeur, C.puits, C.eau, C.calice ; repris de la vidéo 34 : C.buisson, C.croix, C.carte ; C.chemin pour les sept étapes.
- Cinq mains (PLAN.md, CONSIGNES-MAINS.md) : 1 Introduction et Une rencontre ; 2 L'école d'Israël ; 3 Jésus prie ; 4 Ce que la prière dit à Dieu et Les manières de prier ; 5 Le Notre Père, Le combat de la prière et la synthèse.

## Harmonisation des cinq notes
- Notes d'intention des cinq mains lues ; réponses et décisions dans film/notes/harmonisation.md.
- Dessin commun corrigé d'après elles : à genoux (genou au sol), prosterné, assis, poitrine, jointes, cheveux longs, barbe sur le voile, robe d'une seule pièce et jamais sous le sol, bâton ; nouvelles poses mains, couche, berger ; enfant ; C.pere, C.LUC111, C.esprit, C.bible ; lieux de Pleiades ajoutés à la carte (Harân, Hébron, Mont Carmel, Sichem, Samarie).
- Règle nouvelle du site (message relayé par l'utilisateur) : la voix n'est plus intégrée à la page ; elle voyage à côté, 94-la-priere.mp3, telle qu'ElevenLabs l'a rendue, et s'envoie au coffre avec la page (espèce video). outils/assemble.py --final la copie à côté de la page. L'envoi ne part qu'une fois que main contient « sertVoix » (netlify/edge-functions/fichiers.js) et « voix_verifiee » (.github/coffre/envoi.py), branche envoi partant de ce main. Vérifier avant livraison sur téléphone simulé à 8 Mbit/s.

## Lecteur de référence du site
- Main contient maintenant sertVoix et voix_verifiee, et le lecteur de référence (documentation/video-lecteur/) : lecteur.js remplace celui du film, lecteur-ajout.css s'ajoute à la fin de la feuille de style du gabarit, la voix en preload="none", la case du temps écrit d'emblée « 0:00 / 25:24 ».
- F.AFFICHE = 1517 : l'image d'ouverture est le titre de fin « La prière » et son étiquette, avant les crédits ; le grand bouton se pose dessous (vérifié en capture).
- Avant l'envoi : essai sur téléphone simulé à 8 Mbit/s et sur ordinateur, seul et dans Étude (/etude.html#vi/94-la-priere.html) ; captures à l'utilisateur ; envoi seulement après son « dépose-le ».

## Retours des mains 2 et 5 (composées)
- Main 2 (L'école d'Israël) et main 5 (Notre Père, combat, synthèse) ont composé leur partie ; comptes rendus dans leurs carnets.
- Repris dans le commun d'après elles : le rayon de C.source sans ombre floue (traits superposés) ; la personne à demi transparente se pose depuis une petite toile, sans que ses formes se voient l'une à travers l'autre ; l'ombre des citations est une ellipse aux bords fondus ; la lueur d'un mot de citation ne dure que l'instant où il est dit (une ombre floue par mot coûtait trop cher).
- capture.py ôte le grand bouton d'ouverture du lecteur des images regardées.

## Les cinq parties composées ; regard sur les passages
- Les cinq mains ont rendu leur partie (comptes rendus dans notes/main-N.md). Formes partagées entre mains : window.ECOLE (rouleau, lutte), window.JESUS (Gethsémani, croix…), window.PRIERE.oraison, window.MAIN1 (chemin).
- Regard de l'IA principale sur les neuf passages : des scènes commençaient ou finissaient sous le titre d'une partie. Le moteur pose désormais les titres (scènes « dessus ») après toutes les autres : leur noir couvre ce qui naît ou s'éteint dessous.
- Relecture finale lancée : cinq relecteurs (0-299, 296-487, 482-743, 738-1119, 1113-1524), consignes dans film/CONSIGNES-RELECTURE.md, rapports dans film/notes/relecture-N.md.

## Relecture finale : cinq rapports, corrections en cours
- Cinq rapports (film/notes/relecture-1.md à -5.md) : 22, 12, 18, 18 et 20 défauts ; citations, faits et fond jugés justes partout. Chaque main corrige sa partie d'après le rapport qui la concerne, avec les décisions de l'IA principale (message à chaque main).
- Corrigé par l'IA principale dans le commun : C.voile (atténuer une scène sous une citation sans que les figures transparaissent) ; l'épaule d'un bras levé descendue sous la mâchoire ; les mains jointes devant le sternum ; la robe à genoux faite de pans convexes (un polygone replié au genou laissait un petit triangle) ; la robe d'une seule pièce reconnue d'après la position réelle des jambes (genou, cheville).
- Règle de lisibilité donnée aux mains : aucun texte de figure sous 30 px, citations à 46 px au moins.

## Corrections faites ; essais avant livraison
- Les cinq mains ont corrigé leur partie d'après les rapports (comptes rendus dans leurs carnets). Restes signalés : convives de la Cène un peu raides ; un instant accroupi d'une demi-seconde vers 1379,5 s ; le paysan et le curé d'Ars habillés par-dessus C.personne dans le fichier de la main 4 ; les textes du film restent petits sur un téléphone tenu droit (règle : 30 px au moins, citations 46 px).
- Commun : noms de lieux de la carte à 30 px.
- Regard de l'IA principale sur les neuf passages après corrections : le titre couvre de son noir ce qui naît ou s'éteint sous lui ; rien ne déborde.
- Légèreté : au plus 28 ms par image en mesure répétée (726 s), 34,9 ms au premier passage sans répétition.
- verifie-lecteur : tout passe (sa vérification de la fin lit maintenant la case du temps).
- Page finale : outils/assemble.py --final → 94-la-priere.html (1,4 Mo) et 94-la-priere.mp3, identique octet pour octet à l'audio d'ElevenLabs.
- Essais à 8 Mbit/s (essais/essai-reseau.py, serveur local qui sert par morceaux, essais/serveur.py) : téléphone et ordinateur, la page prête en 1,6 s, la voix part 0,7 s après le toucher, chaque bouton agit, aucune erreur (seul un favicon absent du serveur local). Dans Étude (site fabriqué localement, catalogue avec la vidéo) : prête en 3,1 s, voix 0,6 s après le toucher, aucune erreur.
- En attente du « dépose-le » de l'utilisateur, captures envoyées.

## Nouvelles règles de main (lecteur, polices, rapidité)
- Lecteur de référence recopié (lecteur.js et lecteur-ajout.css) : le rond se règle sur la voix elle-même.
- node fabrication/video-polices.js : 14 polices sorties, aucune nouvelle (toutes déjà dans racine/polices-cours/ sur main) ; la page passe de 1 413 à 768 Ko, aucune règle swap, 14 préchargements tous employés.
- essais/mesure-video.py (4G à 9 Mbit/s, 150 ms, processeur ÷4 au téléphone) :
  seule, téléphone : premier affichage 0,42 s, sauts 0, temps bloqué 90 ms, 16 requêtes / 1 264 Ko avant lecture, voix 0,9 s après le toucher, console vide ;
  seule, ordinateur : 0,32 s, sauts 0, voix 0,7 s, console vide ;
  dans Étude : la vidéo s'affiche en 0,47 s (téléphone) et 0,38 s (ordinateur) dans son cadre, sans saut ; la page Étude elle-même (0,61 / 0,68 s) avertit que deux polices du site préchargées (EB Garamond, Cormorant) ne servent pas quand on ouvre directement une vidéo : propre à Étude, pas à la vidéo ; Firebase est bloqué dans cet espace.
  Le rond : jamais visible quand la voix avance (lecture, saut de partie, déplacement dans la ligne) ; voix retardée exprès de 3 s, il paraît après 0,45 s et s'efface quand elle repart.

## Déposé (18 décembre 2026, accord de l'utilisateur)
- Branche envoi/video-94-la-priere (a23a11a, partie de main e34d4a9) : robot Coffre R2 réussi, videos/94-la-priere.html (compressé) et videos/94-la-priere.mp3 (tel quel) ; branche supprimée par le robot.
- main 12015f7 : catalogue (thème 94, "video": "94-la-priere.html") et ligne datée dans « Nouveautés et projets ». Fabrication locale : 8 pages, aucun défaut.

## Retouches après le dépôt (remarques de l'utilisateur)
- Têtes : crâne, cheveux, barbe et voile forment une seule silhouette lissée (Chaikin, points anguleux marqués « * ») ; la lisière des cheveux, de la barbe ou du voile se marque d'un trait fin. Fini la « crête » (double contour des cheveux) et le « masque » de la barbe.
- Marche : C.pas(distance, h, {total, enfant}) déduit la phase du pas de la distance parcourue (pied d'appui planté, départ et arrêt pieds joints). Toutes les marches du film y passent (disciple, Jésus et la Samaritaine, enfant, semeur, Abram et les siens, Jacob, Moïse, pèlerins de Jérusalem avec position interpolée, cortège de David sans retour en arrière, Jésus au désert, la chambre, Marie, celui qui a soif, le pèlerin, les deux de la fin).
- Puits : Jésus arrive par la droite, s'arrête à côté du puits, se retourne, recule et s'assied sur le bout de la margelle, les jambes dehors.
- Prosterné : avant-bras posés à plat devant la tête.
- silhouette() trace tout le contour en un seul tracé (une seule lueur) : pire instant ≤ 28 ms en mesures répétées.
- Page refaite, polices sorties (aucune nouvelle), MP3 identique ; mesures : premier affichage 0,44-0,47 s (téléphone), console vide.

## Retirée du site (18 décembre 2026, à la demande de l'utilisateur)
- main eda3ef1 : "video": null pour les thèmes 34 et 94, lignes retirées de « Nouveautés et projets ». Les fichiers restent dans le coffre (videos/), le robot n'ayant pas d'espèce pour effacer une vidéo. Tout le travail (texte, audio, instants, film) reste sur cette branche pour une reprise.
