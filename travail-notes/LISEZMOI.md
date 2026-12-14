# Reprise des notes de la Bible : où on en est et comment finir

**Terminé le 14 décembre 2026** : les 3 885 notes reprises sont déposées sur `main` et l'interrupteur est rouvert. Ce dossier reste comme archive du travail (décisions, relectures, rapports).

Ce dossier est le passage de relais. Il suffit de le lire en entier, puis de lire `documentation/notes.md` (la règle d'écriture des notes, validée par Emmanuel), pour continuer le travail sans rien demander.

## Ce qu'Emmanuel veut

Les 4 814 notes de la Bible (dans `contenu/notes/`) sont jugées mauvaises : certaines redisent le verset, d'autres alignent des faits sans idée, d'autres donnent une leçon générale. Il faut toutes les reprendre sur le modèle validé (vingt notes d'essai, dans `essai/` et `fixes.json`). Une note = **une seule idée de foi, doctrinale et spirituelle, propre au verset**, sans redire le verset, sans leçon finale générale. Les agents ont le droit de **supprimer** une note qui n'a pas lieu d'être et d'**en créer** de nouvelles.

En attendant, les notes sont masquées sur le site (`contenu/notes-bible.json` : `{"affichees": false}`).

Règles d'Emmanuel à respecter pendant tout le travail :

- Toute relecture, vérification ou correction de contenu est confiée à des agents (un par unité), jamais faite seul ni par un script de motifs.
- Chaque note passe par la skill **humaniser** à la toute fin, après la relecture et ses corrections. Une note créée à la fin est relue par un autre agent, puis passe par humaniser.
- À la fin, on cherche dans chaque livre les versets forts restés sans note (Emmanuel ne dit pas qu'il en manque, il demande de vérifier).
- Travail avec les sources, jamais de mémoire (vatican.va, newadvent.org, biblehub, aelf.org).
- Pour montrer des corrections : un vrai « avant / après » avec le texte réel en entier, sans texte barré, sans résumé.
- Accord déjà donné : « Dépose tout quand tu as fini » (notes comprises, sans captures d'écran, car c'est du contenu).
- 20 agents simultanés au maximum.

## Le travail est en 53 unités

La liste des 28 groupes de départ est dans `depart/groupes.json`. Chaque unité passe par trois étapes, chacune faite par un agent différent. Tout est dans `unites/` :

1. `unite-N.json` : les notes actuelles de l'unité.
2. **Écriture** → `ecrit-N.json` : une décision par note (garder, réécrire, supprimer, ajouter), consigne dans `consigne-ecriture.md`.
3. **Relecture** → `relu-N.json` : un autre agent contrôle chaque décision (verdict et remarque), consigne dans `consigne-relecture.md`.
4. **Dernier passage** → `final-N.json` : humaniser sur toutes les notes, recherche des versets sans note, relecture des notes ajoutées, consigne dans `consigne-finale.md`, avec les points particuliers de l'unité dans `points-finale.json`.

## État au 14 décembre 2026

| Unités | Contenu | Écriture | Relecture | Dernier passage |
|---|---|---|---|---|
| 1 à 5 | Genèse, Exode, Lévitique, Nombres, Deutéronome | faite | faite | à faire (lancé, interrompu) |
| 6 | Deutéronome, Josué | faite | faite | **fait** |
| 7 | Juges, 1 Samuel | faite | faite | fait mais **peut-être incomplet** (interrompu) : à vérifier, sinon refaire |
| 8 à 40 | 1 Samuel à Romains | faite | faite | à faire |
| 41 à 45, 47 à 49, 53 | Romains à Hébreux, Apocalypse | faite | **à faire** | à faire |
| 46, 50, 51, 52 | Colossiens/1 Thessaloniciens ; Jacques/1 Pierre ; 1 Pierre/1 Jean ; 2 Jean à Apocalypse | **à faire** | à faire | à faire |

L'arrêt vient de la limite d'utilisation hebdomadaire de l'abonnement d'Emmanuel (HTTP 429), pas d'un problème du travail. Rien de terminé n'est perdu.

## Pour finir, dans l'ordre

1. Écrire 46, 50, 51, 52 (copier le principe de `consigne-ecriture.md`).
2. Relire 41 à 53 (`consigne-relecture.md`), puis corriger d'après les rapports.
3. Dernier passage pour toutes les unités sauf 6 (et 7 à vérifier), avec `consigne-finale.md` et `points-finale.json`.
4. Vérifier tous les renvois de suppression (« idée portée par la note X ») : la note X doit exister encore, sinon la rétablir. Vérifier aussi les doublons entre livres.
5. Assembler les `final-N.json` dans `contenu/notes/<livre>.json` (format `{ "c:v": "note" }`, `*mot*` pour l'italique, `ensure_ascii=False`, `indent=1`, sans saut de ligne final). Contrôler par script : chaque référence existe dans les deux Bibles, 40 à 85 mots, citations de la Chérubin exactes, typographie française, pas de tiret cadratin, « Actes 2:4 » (pas « Actes des Apôtres »).
6. Mettre `contenu/notes-bible.json` à `{"affichees": true}`, ajouter la nouveauté datée en tête de `racine/nouveautes.html` et la retirer de « À venir », retirer de `CLAUDE.md` la mention « il est fermé tant que les notes sont réécrites ».
7. `node fabrication/build-bi.js` (doit finir par « Contrôle : 8 pages relues, aucun défaut »), puis déposer sur `main`, message en français qui dit ce qui change pour Emmanuel.

## Points à régler à la passe finale

- Exsultet (Exode 12:42 et 13:21) : citer le Missel de 2021, vérifié sur source officielle.
- Josué 20:6 et Nombres 35:25 : même idée (mort du grand prêtre) ; donner à chacune un angle propre (Josué : le retour à l'héritage, Hébreux 9:11 et 9:15 ; Nombres : la délivrance). Josué 20:6, réécrite à l'étape finale, doit être relue par un autre agent.
- Juges 16:3 : Samson, figure de la Résurrection (Grégoire le Grand, Homélies sur les Évangiles 21) : vérifier à la source, rétablir si confirmé.
- Unité 10 : 67 suppressions sur 88 ; chercher les versets forts restés sans note.
- Citation d'Augustin « Donne ce que tu commandes et commande ce que tu veux » (Veritatis splendor n° 24, Confessions X, 29, 40) : une seule forme partout (Esdras/Néhémie, Deutéronome 30:6, etc.).
- Job 7:1 et 38:11 : lectures des 5e et 12e dimanches B à vérifier sur aelf.org ; Job 9:8, 38:11 et Marc 4:39 portent la même idée.
- Psaumes : pistes de notes nouvelles 22:19 (Jean 19:24), 51:13 (l'Esprit saint), 69:26 (Actes 1:20).
- Unité 19 à vérifier à la source : antienne mariale de Cantique 4:7, Pères cités sans guillemets, Catéchisme n° 27, 366, 499, 813, 2337, 2560, 2715, 2731, *dies natalis* (Ecclésiaste 7:1).
- Sagesse 11:23 : prière du 26e dimanche (texte français officiel, sinon paraphrase).
- Isaïe 11:10 : antienne du 19 décembre, « Ô Rameau de Jessé » (latin *O Radix Jesse*) : vérifier sur aelf.org.
- Baruch 1:1 : absence du livre dans la Bible hébraïque, appuyée sur Wikipédia : confirmer (Catéchisme n° 120, Catholic Encyclopedia) ou reformuler.
- Catéchisme n° 2473 : la page vatican.va contient une coquille ; si on le cite sous Actes 12:2, s'en tenir à la première moitié de la phrase.
- À vérifier que ces notes de soutien existent : Lamentations 5:21 et 3:22 ; Marc 3:31 et 6:50 ; Isaïe 2:2, 2:4, 52:7 ; Jérémie 18:8 ; Exode 20, 31:18, 32 ; Genèse 50:20 et 15:17 ; Exode 22:22 ; Deutéronome 30:19 et 24:15 ; Jacques 5:4. Éphésiens 2:14 est cité sous Michée 5:4 et sous Isaïe 2:4 avec des angles différents.

## Limites techniques rencontrées

- vatican.va ne s'ouvre pas en ligne de commande : seul l'outil de lecture web passe, par extraits courts.
- La lecture web est limitée à l'heure : l'agent attend la levée de la limite, il ne retire pas un fait seulement parce qu'il faut attendre (c'est écrit dans les consignes).
- Pas plus de 20 agents en même temps.
