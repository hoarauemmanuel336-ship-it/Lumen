# Reprise : bloc « L’Église et la Vierge Marie » (61 cours, fichiers 54 à 62)
Répartition : l'ami d'Emmanuel (cette session) fait Pères (déposé), Philosophie, Église et Vierge Marie, Morale fondamentale, Morale appliquée. Emmanuel fait les cinq autres blocs : ne pas y toucher.
Dossier : /home/claude/eglise. Sauvegarde : branche GitHub sauvegarde/eglise (bash outils/sauvegarder.sh une).
Consignes : consigne.md, consigne-relecture.md. Plan : plan.json, plan-lisible.md. Ordre : ordre.txt.
Suivi : lances.txt, relances.txt, relus.txt, agents.txt ; python3 outils/suivant.py.
Message d'écriture : « Lisez d'abord en entier la consigne commune /home/claude/eglise/consigne.md et suivez-la à la lettre. Vous écrivez le cours de code {code} (fichier {nn}, lettre {x}) : sa commande est /home/claude/eglise/commandes/{code}.txt. Livrez /home/claude/eglise/redaction/{code}.html. »
Message de relecture : « Lisez en entier /home/claude/eglise/consigne-relecture.md et suivez-la à la lettre. Votre cours : code {code}. »
Mémoriser : AVANT = bloc suivant dans l'ordre du parcours qui a déjà des versets (« La liturgie et les sacrements »).

## 3 décembre : nouvelle règle des liens (documentation/cours.md)
- Plus aucun lien ni renvoi vers une autre leçon/un autre cours dans le texte, l'introduction, les tableaux, les cartes : seulement dans <prerequis>. Exercices, corrigés et liens des « Je sais… » restent.
- Introductions : le cours se présente par lui-même (le cours l ne présente plus les autres).
- Plus de liens en arrière : NE PAS lancer liens-arriere.py au dépôt.
- consigne.md § 7 et consigne-relecture.md étape 6 mis à jour ; outil outils/renvois.py ; ancienne consigne gardée dans consigne-avant-renvois.md.
- Morale fondamentale et Morale appliquée ont été écrites par une autre session (en ligne le 29 nov.) : il ne reste à faire que ce bloc.
- Les 10 rédacteurs et 10 relecteurs lancés le 27 nov. ont été coupés par la limite : relancés à neuf.
- Renvois déguisés interdits (Emmanuel/ami, 3 déc.) : pas de « X appartient à un autre domaine, ici il suffit de savoir que… ». Ajouté à consigne.md § 7, consigne-relecture.md étape 6, et à renvois.py.
- À FAIRE APRÈS LE BLOC (demandé par l'ami) : corriger TOUS les cours du parcours en ligne où l'autre IA a laissé ce genre de phrase en retirant les renvois (reprise des fichiers par branches demande/…, correction, envoi au coffre, avec « dépose-le »).
- À FAIRE APRÈS LE BLOC aussi : corriger le cours en ligne 33-l-eglise-contemporaine (cours v, leçon 10, paragraphe sur le N.B. de la Note explicative préliminaire) : il dit que, sans la communion hiérarchique, la fonction sacramentelle ontologique « peut être exercée » ; le N.B. dit « ne peut être exercée » (exerceri non potest), vérifié sur vatican.va par le relecteur de 54-07-c. (Le consentement du pape au pouvoir du collège est un autre point, LG 22 et Note n. 4, juste dans 56-04-c.)

## 3 décembre, ~18 h
Bloc entier écrit (61/61) et relu (61/61), avec la règle des liens. Assemblé (54 à 62). 51 versets Mémoriser (memoriser-eglise.py), cours.json (61 sujets), sommaire, nouveautes.html (3 décembre), fabrication propre, 303 liens vers d'autres cours tous valides (prérequis).
Prêts en local, NON poussés : depot/eglise (f8fa9b9) et envoi/eglise (67248ca, 9 fichiers, empreintes vérifiées). On attend le « dépose-le ».
Ordre : pousser envoi/eglise, attendre le robot (15 à 25 min), rebaser depot/eglise sur origin/main, pousser sur main.
Ensuite (demandé par l'ami) : corriger dans tous les cours en ligne les renvois déguisés laissés par l'autre IA, et le N.B. de 33-v.

## 3 décembre, ~19 h : DÉPOSÉ. Robot réussi (47129583178), main = f8fa9b9.
