# Répercussions des changements des Bibles sur le site

Ce fichier tient la liste de tout ce qui reste à corriger sur le site après une modification de la Chérubin ou de la Séraphin : citations dans les cours, les diagrammes et les introductions, versets de Mémoriser, notes et surlignages des lecteurs, skill « bible » d'Emmanuel. À chaque changement du texte des Bibles, l'IA y ajoute ce que ce changement touche, dans le même travail. Elle coche une ligne quand la correction est faite et déposée. Le fichier disparaît du dépôt seulement quand tout est corrigé, et il revient au prochain changement (Emmanuel : « garde un rapport sur le site, qui disparaîtra uniquement quand tout sera corrigé »).

Chaque entrée dit le changement, puis ce qu'il touche, une ligne par endroit du site.

Au 6 décembre, le compte d'Emmanuel n'a aucun surlignage, dans aucun livre : seuls ceux des autres comptes sont à rattacher aux nouveaux numéros.

## Tobie et Judith retraduits sur le grec (décision du 6 décembre)

Les deux livres quittent le texte et la numérotation de la Vulgate pour ceux du grec, Tobie dans sa forme longue. Les numéros de versets changent dans presque tous les chapitres.

- [x] Retraduire Tobie et Judith dans la Chérubin et la Séraphin (`contenu/bible.json`, `contenu/bible-seraphin.json`), verset par verset avec le grec de Rahlfs ouvert à côté, dans sa numérotation (Tobie : 248 versets, Judith : 340). Les cantiques (Tobie 13, Judith 16:1-17) sont coupés en vers dans les deux traductions.
- [x] Introductions de Tobie et de Judith (`contenu/introductions/livres/`) : citations reprises sur le nouveau texte (Tobie 4:15, Tobie 12:15 ; la louange à Judith passe de 15:10 à 15:9).
- [x] Notes, surlignages et signets des lecteurs posés dans Tobie et Judith : Emmanuel n'en a aucun dans ces deux livres. Ceux des autres comptes restent attachés à leurs numéros de versets.
- [x] Cours d'Étude (`parcours/cours/`, puis le coffre R2) : 38 fichiers de cours citent Tobie ou Judith, dont « Les livres historiques », qui en cite plus de sept cents passages. Reprendre chaque citation sur le nouveau texte et la nouvelle numérotation, puis renvoyer les cours touchés au coffre.
- [x] Diagrammes des vues d'ensemble (coffre R2, `diagrammes/`) : les reprendre du coffre par une demande, y chercher Tobie et Judith, corriger et renvoyer.
- [x] Versets de base de Mémoriser (`contenu/memoriser.json`) : aucun verset de Tobie ni de Judith. La Liturgie des Heures renvoie aux chapitres entiers (Tobie 13, Judith 16), qui restent justes.
- [x] Skill « bible » d'Emmanuel : fichiers de Tobie et de Judith à jour livrés dans les deux traductions.
- [x] Charte des Bibles (`documentation/bibles.md`) : Tobie et Judith retirés de l'« état constaté », question A tranchée.

## Esther : les passages grecs remis à leur place (décision du 6 décembre)

Les six passages grecs quittent la fin du livre (10:4 à 16:24) pour leur place dans le récit, numérotés comme dans la Bible liturgique. Les chapitres 11 à 16 disparaissent, 10:4-13 devient 10:3a-k et 11:1 devient 10:3l.

- [x] Retraduire les passages grecs sur le grec de Rahlfs et les placer dans la Chérubin et la Séraphin (`contenu/bible.json`, `contenu/bible-seraphin.json`). En 5:1-2, le grec remplace l'hébreu.
- [x] Introduction d'Esther (`contenu/introductions/livres/esther.md`) : plan refait.
- [x] Notes, surlignages et signets des lecteurs posés en Esther 5:1-2, 10:4-13 et aux chapitres 11 à 16 : Emmanuel n'en a aucun. Ceux des autres comptes restent attachés à leurs anciens numéros.
- [x] Cours d'Étude (`parcours/cours/`, puis le coffre R2) : 4 fichiers de cours citent Esther 10:4 à 16:24 (par exemple Esther 14:3, Esther 15:13) ; reprendre ces citations sur le nouveau texte et la nouvelle numérotation.
- [x] Diagrammes des vues d'ensemble (coffre R2) : y chercher les mêmes références.
- [x] Versets de base de Mémoriser : aucun verset d'Esther.
- [x] Skill « bible » d'Emmanuel : fichier d'Esther à jour livré dans les deux traductions.
- [x] Charte des Bibles : décision inscrite, Esther retiré de l'« état constaté », question B tranchée.

## Le prologue du Siracide ajouté (décision du 6 décembre)

Le prologue s'ajoute en tête du chapitre 1 sans toucher à la numérotation des versets : rien ne change pour les notes, les surlignages, les cours ni Mémoriser.

- [x] Traduire le prologue sur le grec et l'ajouter dans la Chérubin et la Séraphin ; la page de la Bible le montre en tête du chapitre 1.
- [x] Introduction du Siracide : elle dit où se lit le prologue.
- [x] Skill « bible » d'Emmanuel : le fichier du Siracide porte le prologue dans les deux traductions.
- [x] Charte des Bibles : décision inscrite, question C tranchée.

## Nouveau Testament : les courtes additions retirées (décision du 6 décembre)

Seize versets disparaissent du texte, et trois sont raccourcis (Jean 5:3, Actes 24:6 et 24:8). Les numéros des autres versets ne bougent pas.

- [x] Retirer les additions de la Chérubin et de la Séraphin, d'après le grec critique (SBLGNT), et remettre les guillemets fermants des versets qui les précédaient.
- [x] Notes, surlignages et signets : Emmanuel n'en a aucun. Ceux des autres comptes posés sur un verset retiré ne s'affichent plus.
- [x] Cours d'Étude (`parcours/cours/`, puis le coffre R2) : 18 fichiers de cours citent un verset retiré ou raccourci, surtout Jean 5:3-4 et Actes 8:37 ; reprendre ces citations.
- [x] Diagrammes des vues d'ensemble (coffre R2) : y chercher les mêmes références.
- [x] Versets de base de Mémoriser et introductions des livres : aucun de ces versets.
- [x] Skill « bible » d'Emmanuel : Matthieu, Marc, Luc, Jean, Actes et Romains à jour dans les deux traductions.
- [x] Charte des Bibles : décision inscrite, état constaté mis à jour, question D tranchée.


## Qumrân et la Septante contre l'hébreu du Moyen Âge (décision du 7 décembre)

Là où un manuscrit de Qumrân et la Septante s'accordent contre l'hébreu massorétique, les deux Bibles suivent leur leçon. Soixante versets changent dans l'Exode, le Lévitique, les Nombres, le Deutéronome, Josué, 1 et 2 Samuel, les Psaumes, l'Ecclésiaste, Isaïe, Daniel et Zacharie. Les changements qui touchent le sens : Exode 1:5 (soixante-quinze personnes), Exode 10:15, Deutéronome 32:8 (« fils de Dieu »), 1 Samuel 1:23, 1:24, 2:22 (une phrase disparaît), 2:33, 6:3, 6:4 (les souris d'or quittent ce verset), 11:8, 17:4 (Goliath mesure quatre coudées et un empan), 2 Samuel 22:33 et Isaïe 52:8. Aucun numéro de verset ne bouge.

- [x] Changer les versets dans la Chérubin et la Séraphin, l'hébreu massorétique, la Septante et le manuscrit de Qumrân ouverts à côté ; la Séraphin s'aligne sur la Chérubin en Isaïe 37:20, 49:24 et Nombres 22:32.
- [x] Notes, surlignages et signets : les numéros ne changent pas, rien à rattacher.
- [x] Introductions des livres et versets de base de Mémoriser : aucun de ces versets.
- [x] Cours d'Étude (`parcours/cours/`, puis le coffre R2) : 31 fichiers de cours citent l'un de ces versets ou un passage qui le contient. « L'histoire d'Israël » commente le nombre soixante-dix d'Exode 1:5, et Genèse 46:27 garde ce nombre, faute de manuscrit de Qumrân : le passage est à reprendre. « Les livres historiques », « Les prophètes » et « Le Pentateuque » en citent le plus.
- [x] Diagrammes des vues d'ensemble (coffre R2) : y chercher les mêmes références.
- [x] Skill « bible » d'Emmanuel : les douze livres touchés livrés à jour dans les deux traductions.
- [x] Charte des Bibles : la règle et la liste des passages changés inscrites, question F tranchée.

## La Chérubin reprise en entier (décisions du 7 décembre)

Toute la Chérubin est reprise verset par verset sur l'hébreu, l'araméen et le grec, avec le lexique commun (`documentation/bibles-lexique.md`), puis relue d'ensemble. 10 969 versets changent (8 227 dans l'Ancien Testament, 2 742 dans le Nouveau). Les numéros des versets ne changent pas, sauf les versets lettrés retirés. La Séraphin n'est pas touchée.

- [x] Reprendre la Chérubin (`contenu/bible.json`), livre par livre, puis la relire d'ensemble ; journaux des traducteurs gardés hors du dépôt.
- [x] Introductions des livres, des ensembles et des Testaments (`contenu/introductions/`) : 66 citations reprises mot pour mot sur le texte nouveau.
- [x] Versets de base de Mémoriser (`contenu/memoriser.json`) : 178 versets repris sur le texte nouveau ; les identifiants ne changent pas, la progression reste intacte.
- [x] Les introductions qui commentent un mot changé (par exemple « race » devenu « descendance » en 1 Pierre 2:9, « Booz » devenu « Boaz », « l'ange » devenu « l'Ange du Seigneur ») : relire le commentaire autour de chaque citation reprise.
- [x] « Mes versets » des lecteurs (dans la base) : ils gardent le texte qu'ils ont copié ; rien à corriger d'office.
- [ ] Notes, surlignages et signets : les numéros ne changent pas. Seuls les versets lettrés retirés perdent ce qui y était posé : 2 Samuel 5:16a ; 1 Rois 2:35a-o, 2:46a-l, 5:14a-b, 6:1a-d, 6:36a, 9:9a, 10:22a-c, 10:26a, 12:24a-z, 16:28a-h ; 2 Rois 1:18a-d ; 2 Chroniques 35:19a-d, 36:2a-c, 36:4a, 36:5a-d ; Exode 39:32a. Vérifier qu'aucun compte n'en a.
- [ ] Textes passés d'un verset à son voisin (les notes posées sur ces versets peuvent ne plus tomber au bon endroit) : Genèse 9:23-24 ; 1 Samuel 5:11-12, 17:51-52, 22:11-12, 25:32-33 ; Daniel 3:39-42 ; Ézéchiel 28:11-12 ; 1 Maccabées 5:21-22, 5:47-48, 5:60-61, 11:35-36, 11:69-70, 14:19-20, 14:28-29, 15:35-36 et onze endroits des chapitres 6 à 10 ; 2 Maccabées 1:20-21, 7:15-16, 8:25-26, 9:6-7, 13:7-8, 13:10-11, 13:22-23, 14:5-6, 14:32-33 ; Matthieu 21:25-26, 27:22-23 ; Jean 10:41-42 ; Romains 3:3-4.
- [x] Cours d'Étude (coffre R2, `cours/`) : presque tous les cours citent la Chérubin. Reprendre chaque citation sur le texte nouveau (le même outil que pour les introductions fait le relevé), en commençant par les versets les plus cités et les plus changés : Psaume 8:6, 16:9-10, 22:26-28, 23:3 ; Genèse 46:27 ; Deutéronome 6:4 ; le Décalogue (Exode 20:5, Deutéronome 5:9) ; 1 Samuel 13:1 ; 2 Samuel 21:19 ; Ecclésiaste 1:18, 9:10 et le cours 16, qui décrit les anciens rendus « vie fugitive », « jours fugitifs », « vite passée » ; Cantique 8:5 ; Sagesse 7:7 ; Proverbes 22:20 ; 1 Corinthiens 13 ; les noms propres changés (Boaz, Éhoud, Abimélek, Çadoq, Joïaqim…). Puis renvoyer les cours touchés au coffre.
- [x] Diagrammes des vues d'ensemble (coffre R2) : même relevé.
- [x] Skill « bible » d'Emmanuel : livrer la Chérubin entière à jour.
- [x] Charte des Bibles : règles du texte inscrites (hébreu reçu, fautes de copie, livres parallèles, Jérémie, Siracide, Nouveau Testament, versets lettrés, titres des Psaumes, question G tranchée) ; lexique commun ajouté.
- [x] Jean 1:14 « il a dressé sa tente parmi nous », et le même verbe en Siracide 24:4, 24:8 et Apocalypse 21:3 : introductions de Jean et du Siracide, et versets de base de Mémoriser repris.
- [x] Précision théologique (même décision) : Romains 3:25 « le propitiatoire, le lieu du pardon » (au lieu de « instrument d'expiation »), Hébreux 1:3 « l'empreinte de sa substance » (au lieu de « de son être »), Isaïe 11:2 « esprit de sagesse et d'intelligence » (au lieu de « discernement », pour retrouver le nom du don de l'Esprit) ; introduction de la Sagesse et versets de base de Mémoriser repris.
- [x] « Les presbytres » pour les ministres de l'Église (Actes 11:30, 14:23, 15:2-23, 16:4, 20:17, 21:18 ; 1 Timothée 4:14, 5:17, 5:19 ; Tite 1:5 ; Jacques 5:14 ; 1 Pierre 5:1) et Luc 1:34 « puisque je ne connais pas d'homme » ; introduction de Jacques et versets de base de Mémoriser repris.
- [x] Jean 6:54, 56, 57, 58 et 13:18 « mâcher » (grec *trṓgō*), dans la Chérubin ; Jean 13:18 aussi dans la Séraphin, qui disait déjà « mâche » au chapitre 6.
- [x] Relecture théologique de toute la Chérubin (42 lots, chacun avec l'original) : 131 passages corrigés, la liste est dans le lexique (« Précision théologique ») ; introductions et versets de base de Mémoriser repris (17 citations, 5 notes).
- [x] Cours d'Étude et diagrammes : reprendre aussi les citations des passages de la relecture théologique (par exemple Marc 1:15, Luc 1:42, Galates 3:24, 1 Corinthiens 10:11, 13:12, Apocalypse 19:9, Matthieu 25, Isaïe 53).
- [x] Cours d'Étude et diagrammes : chercher aussi Jean 6:54-58 et 13:18.
- [x] Cours d'Étude et diagrammes : chercher aussi Jacques 5:14 (« les Anciens de l'Église ») et Luc 1:34.
- [x] Cours d'Étude et diagrammes : chercher aussi Romains 3:25, Hébreux 1:3 et Isaïe 11:2 cités avec l'ancien texte.
- [x] Cours d'Étude et diagrammes : chercher Jean 1:14 cité ou commenté avec « il a habité parmi nous » ou « il a planté sa tente ».
- [ ] La Séraphin : reprendre ses choix de texte (leçons suivies, versets lettrés, noms) sur ceux de la Chérubin, quand Emmanuel le demandera.

## Retouches de décembre après la relecture

Genèse 2:12 (glose retirée : « le bdellium et la pierre d'onyx »), Amos 9:7 (Kaftor), Isaïe 22:15, Galates 1:12 (« je l'ai reçu ni appris », l'Évangile), Actes 16:12 (« la première ville de ce district de Macédoine »), Psaume 19:11 (« plus doux que le miel », accordé à tout ce qui précède), Ézéchiel 8:11 (Shafân) et 2 Samuel 18:21-32 (le Kouchite), noms alignés sur le reste de la Bible, « la route du champ du Foulon » en 2 Rois 18:17 et Isaïe 36:2 comme en Isaïe 7:3 (même mot hébreu), 2 Chroniques 34:9 sans « des chefs », absent de l'hébreu, et des élisions corrigées (Genèse 16:16, Exode 30:8, Ézéchiel 44:10, Jérémie 40:16, 41:13, 41:14, 41:16, Daniel 4:15, 1 Samuel 26:21).

- [x] Introductions et versets de base de Mémoriser : aucune citation touchée.
- [x] Cours d'Étude et diagrammes : citations et commentaires accordés (Kaftor, Galates 1:12, Actes 16:12, Psaume 19:11).
- [x] Skill « bible » d'Emmanuel : livrer la Chérubin entière à jour.

## L'apostrophe courbe (décision du 7 décembre)

Les deux Bibles passent de l'apostrophe droite (') à l'apostrophe courbe (’), comme tout le site. Aucun mot ne change, chaque verset garde sa longueur.

- [x] Versets de base de Mémoriser : textes repris avec l'apostrophe courbe ; leur progression et la comparaison avec la Bible du site lisent les deux apostrophes de la même façon.
- [x] Introductions, cours et diagrammes : ils écrivaient déjà l'apostrophe courbe.
- [x] Recherche de références et outils de l'IA : ils lisent les deux formes.
- [x] « Mes versets » des lecteurs : copiés avec l'apostrophe droite, ils restent reconnus comme le même texte que la Bible.
- [x] Skill « bible » d'Emmanuel : livrée à jour.

## Colossiens 2:12 (8 décembre)

« par la foi en l'action de Dieu » au lieu de « en la puissance de Dieu » : *energeia* se rend par « action » comme en Éphésiens 1:19 et 3:7.

- [x] Cours et diagrammes du coffre (19 fichiers) : citation et explications accordées.
- [x] Mémoriser, introductions, parcours : aucune citation de ce verset.
- [x] Skill « bible » d'Emmanuel : livrée à jour.

## 2 Corinthiens 5:3 (8 décembre)

« pourvu que, une fois dévêtus, nous ne soyons pas trouvés nus » au lieu de « si toutefois… nous ne sommes pas trouvés nus » : le grec *ei ge kai* pose une condition, que « si toutefois » en fin de phrase laissait en suspens.

- [x] Cours du coffre (19 et 75) : citation accordée.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Évangile et Bonne Nouvelle (8 décembre)

*euangélion* employé seul devient « l’Évangile » dans tout le Nouveau Testament, comme chez Paul et en Marc 1:15 : Marc 8:35, 10:29, 13:10, 14:9, 16:15, Matthieu 26:13, Actes 15:7. Avec un complément, « la Bonne Nouvelle de… » ; le verbe, « annoncer la Bonne Nouvelle ».

- [x] Cours et diagrammes du coffre, versets de base de Mémoriser : citations et explications accordées.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Ce que les contenus disent de la Chérubin (8 décembre)

Les phrases où un cours ou un diagramme décrit la Bible du site (« la Chérubin garde… », « la Bible de ce cours traduit… ») avaient été écrites pour l’ancienne Chérubin. Toutes ont été relues contre le texte actuel, et contre l’original quand elles en parlent. Exemples : Psaume 22:2 sans « tourne-toi vers moi », titres grecs des Psaumes 24 et 93 non repris, Deutéronome 32:8 « fils de Dieu », Galates 5:22 « l’amour », Isaïe 11:2 « intelligence » et « science ».

- [x] Cours du coffre (30 fichiers) et diagrammes (70, 81, 88) : phrases accordées.
- [x] Introductions et parcours : relus, rien à changer.

## Exode 34:7 (8 décembre)

« qui garde son amour fidèle jusqu’à mille générations » au lieu de « qui garde la justice et garde son amour fidèle… » : l’hébreu n’a pas « garde la justice », ajout de la traduction grecque ancienne.

- [x] Cours du coffre (9 fichiers) : citation accordée.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Psaume 139:6 (8 décembre)

« Une connaissance si merveilleuse me dépasse : trop haute pour que je l’atteigne » au lieu de « Savoir si merveilleux… » : l’hébreu dit *da'at*, « connaissance », et le nom sans article se lisait d’abord comme le verbe « savoir ».

- [x] Cours du coffre (24 et 34) : citation accordée.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Relecture du français de la Chérubin (8 décembre)

Toute la Chérubin a été relue comme un texte français, à la recherche de ce qui fait buter le lecteur alors que le sens est juste : constructions en suspens, mots à double lecture, pronoms mal rattachés, calques, accords, tournures familières ou maladroites, titres en désaccord avec le texte. Environ 285 versets et 6 titres de section retouchés, chacun vérifié sur l’original ; avec eux, Joël 1:4 et 2:25 (noms des insectes selon l’hébreu et le lexique), Exode 22:19 (« voué à l’interdit »), Jérémie 52:21 (mesure convertie), Jude 1:4 et 1:15 (« tous les hommes », qui rend le *pasan psychên* de Nestle-Aland sans rompre l’accord).

- [x] Citations des cours, des diagrammes, des introductions et de Mémoriser : accordées.
- [x] Texte des cours et des diagrammes autour des citations : accordé (94 cours, 29 diagrammes).
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Les mesures selon la règle mixte (8 décembre)

La Chérubin garde désormais l’unité de l’original (coudée, épha, sicle, talent, denier, séa, mille…) avec son nombre, et ne convertit plus que les dimensions concrètes des récits : environ 380 versets changés, dont toute la Tente, le Temple, la vision d’Ézéchiel, les offrandes de la Loi, les monnaies et les paraboles (Matthieu 5:41 « fais-en deux avec lui », Matthieu 13:33 « trois séas de farine », Matthieu 20 « un denier »).

- [x] Citations des cours, des diagrammes, des introductions et de Mémoriser : accordées.
- [x] Texte des cours et des diagrammes autour des citations : accordé (65 cours, 19 diagrammes, introduction d’Ézéchiel).
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Plus aucune conversion (9 décembre)

La Chérubin garde les mesures, les monnaies, les heures et les dates de l’original : plus de parenthèses de calendrier (141 versets), plus de mètres, litres, kilos ni d’heures modernes (65 versets ; « la sixième heure », « soixante stades », « trois séas »).

- [x] Citations des cours, des diagrammes, des introductions et de Mémoriser : accordées.
- [x] Phrases des cours qui décrivaient les conversions : accordées.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Psaume 139:3 (9 décembre)

« Ma marche et mon repos, tu les passes au crible » au lieu de « Que je marche ou me couche, tu le passes au crible » : le pronom n’avait pas d’antécédent ; l’hébreu dit *ʾorḥî wərivʿî*, deux noms.

- [x] Cours du coffre (21, 34, 38) : citation accordée.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Seconde relecture du français (9 décembre)

Toute la Chérubin a été relue une seconde fois, en lots plus petits, pour tout ce qui fait buter ou relire le lecteur français alors que le sens est juste : pronoms rattachés au mauvais nom ou sans antécédent, phrases en suspens, ellipses, constructions fautives, mots qui font sourire. 432 versets et un titre de section (Baruch 6, « Ces dieux ne valent pas les créatures ») retouchés, chacun vérifié sur l’original ; les passages parallèles restent identiques (Jérémie 10:15 et 51:18, Psaume 18:30 et 2 Samuel 22:30, Isaïe 37:36 et 2 Rois 19:35).

- [x] Citations des cours, des diagrammes, des introductions et de Mémoriser : accordées.
- [x] Texte des cours et des diagrammes autour des citations : accordé (101 cours, 11 diagrammes).
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Noms propres des cours accordés à la Chérubin (9 décembre)

Les cours et les diagrammes écrivent désormais les noms bibliques comme la Chérubin : Melchisédek, Ézékias, Miriam, Sara, Yotam, Mésha, Ashéra, Asarhaddon, Harân, Bashân, Meguiddo, Saphire, Qeriyoth, Élie. Restent tels quels les citations du Catéchisme et du Missel (« Melchisédech »), les translittérations de l’hébreu (*Miryam*), les personnes d’aujourd’hui (Sarah Mullally, le cardinal Sarah, Elie Wiesel) et la bataille de Qadesh sur l’Oronte ; le cours 13 garde aussi « Qadesh » pour l’oasis, qu’il présente comme le Cadès de la Chérubin. Dans la Chérubin, 2 Rois 19:37 et Isaïe 37:38 écrivent « Asarhaddon », comme Esdras et Tobie.

- [x] Cours et diagrammes du coffre (43 cours, 2 diagrammes) : accordés.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Noms écrits de deux façons dans la Chérubin (9 décembre)

Vingt noms qui avaient deux graphies pour un même nom hébreu n’en ont plus qu’une (le détail est dans le lexique, Noms propres) : 41 versets, dont Saba en Genèse 10 et 25 et 1 Chroniques 1, Nébo en Isaïe et Jérémie, Naaman, Béria et Yeïel dans les généalogies.

- [x] Citations des cours, des diagrammes et des introductions : accordées.
- [x] Texte des cours, des diagrammes et de l’introduction d’Osée (« Bééri », « Nébo ») : accordé (8 cours, 2 diagrammes).
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## Lettres des poèmes alphabétiques (9 décembre)

Les deux Bibles portent les lettres hébraïques des poèmes alphabétiques (251 lettres, règle dans le lexique, Typographie). Aucun verset ne change : citations et notes des lecteurs restent intactes.

- [x] Page Bible : les lettres s’affichent devant leur verset.
- [x] Skill « bible » d’Emmanuel : livrée à jour (une ligne « ### » devant le verset).

## Les 28 diagrammes renvoyés (9 décembre)

Les 28 vues d’ensemble qu’un cours de même nom avait écrasées (thèmes 64 à 104) sont revenues au coffre dans leur version validée du 5 décembre, puis ont été accordées à la Chérubin actuelle : 160 citations remplacées, 15 diagrammes relus autour des citations (« presbytres » en Jacques 5:14 et 1 Pierre 5, « le bon pasteur », Boaz, Ézékias).

- [x] Les 28 diagrammes : accordés et renvoyés au coffre.

## Vérification complète des cours sur la Chérubin actuelle (9 et 10 décembre)

Tous les cours du coffre ont été relus passage par passage contre la Chérubin actuelle, à la recherche de cinq genres d’erreurs : mot de l’ancienne traduction resté dans le cours (« bon berger », « race choisie », « anciens » pour les presbytres, « toute chair », « gage »…), verset cité ou résumé avec ses anciens mots, explication appuyée sur ce que le verset ne dit plus, mot grec ou hébreu expliqué autrement que la Chérubin le traduit, règles du lexique (majuscules, heures et mesures non converties, guillemets intérieurs). Restent tels quels les citations du Catéchisme, des Pères, du Missel et du Magistère, et les mots d’origine présentés comme tels.

- [x] Cours 51 à 62 : corrigés avec leurs vues d’ensemble, puis quatre citations de plus (1 Rois 8:27, Matthieu 28:9) dans les cours 54 et 60.
- [x] Les 93 autres cours : 7 866 changements ; chaque citation entre guillemets correspond mot pour mot au texte actuel ; renvoyés au coffre avec leur sommaire.

## Le jour du Seigneur : un même hébreu, une même traduction (13 décembre)

La relecture des cours a relevé deux formules de l’hébreu traduites de deux façons. La Chérubin les rend désormais de la même façon partout, comme le dit le lexique : *yôm ʿānān waʿărāp̄el*, « jour de nuages et de sombre nuée » (Joël 2:2, Sophonie 1:15, Ézéchiel 34:12) ; *kĕšōd miššadday yābôʾ*, « il vient comme un ravage envoyé par le Tout-Puissant » (Isaïe 13:6, Joël 1:15). 1 Maccabées 2:61 garde « en Dieu » : le nom de Dieu manque dans les versets qui précèdent, et « en lui » se lirait « en Daniel ».

- [x] Cours « Les prophètes », « La fin des temps », « La théologie pastorale » : citations et commentaires accordés, renvoyés au coffre.
- [x] Diagramme « De l’Exode au Deutéronome » : « Nébo », mal encodé, réparé et renvoyé au coffre.
- [x] Introductions et Mémoriser : aucun de ces versets n’y est cité.
- [x] Skill « bible » d’Emmanuel : livrée à jour.

## La Séraphin alignée sur la Chérubin et relue en entier (13 décembre)

La Séraphin reprend les choix de texte de la Chérubin : les mêmes versets, les mêmes leçons, les mêmes noms propres, les mêmes titres de section, accordés à ses propres mots. Elle a ensuite été relue en entier, verset par verset, avec l'hébreu, l'araméen et le grec ouverts à côté, d'après son nouveau lexique (`documentation/bibles-lexique-seraphin.md`). Le Nouveau Testament a été relu une seconde fois avec l'apparat des éditions du grec sous les yeux, pour qu'il suive partout le texte de Nestle-Aland que suit la Chérubin. Environ 7 700 versets changent. Les numéros ne bougent pas. Dans quelques passages, la limite entre deux versets se place désormais comme dans la Chérubin : Juges 11:30-31, Daniel 14:8-14 et 14:25-26, Baruch 3:10-11 et 6:15-16, Sagesse 14:4-5, Siracide 38:33-34, 39:16-17, 40:4-5, 43:17-18 et 47:23-24.

- [x] Skill « bible » d'Emmanuel : la Séraphin à jour, livrée en paquet complet.
- [x] Cours, diagrammes, vidéos, introductions et Mémoriser : ils citent la Chérubin seule ; aucun ne cite la Séraphin.
- [x] Notes, surlignages et signets des lecteurs : les numéros de versets ne changent pas ; dans les passages dont la limite a bougé, une marque posée sur la Séraphin couvre désormais la même portion de texte que dans la Chérubin.

## La Chérubin accordée à sa propre charte (13 décembre)

Vingt-deux endroits où la Chérubin s'écartait de sa charte ou de son lexique, chacun revu avec l'hébreu ou le grec : Matthieu 28:9 et 28:17 « ils l'adorèrent » ; les mesures et monnaies d'origine en Lévitique 19:36 (« un épha juste et un hin juste »), Matthieu 5:26 (« quadrant »), Matthieu 6:27 et Luc 12:25 (« une seule coudée »), Marc 12:42, Luc 12:59 et 21:2 (« leptes ») ; les explications retirées du texte en Juges 2:5, Genèse 31:47 et Actes 9:36 ; l'hébreu sans conjecture en 2 Rois 10:25, Jérémie 49:23 et 50:11 ; « chenilles » en Psaumes 78:46 ; « dérèglement » en 2 Pierre 2:2, 2:7 et 2:18 ; le texte de Nestle-Aland en 2 Pierre 2:18 et 1 Jean 5:18 ; « vers minuit » en Actes 16:25 ; le titre d'Actes 20:17 (« presbytres »). Aucun numéro de verset ne bouge.

- [x] Cours d'Étude (coffre R2) : repris du coffre dans leur version du jour, 60 citations accordées dans 37 cours, puis les explications, exercices et bilans qui reprenaient l'ancien texte (94 retouches, surtout « adorer » en Matthieu 28) ; 45 cours renvoyés avec leur sommaire.
- [x] Diagrammes des vues d'ensemble : quatre accordés (« presbytres d'Éphèse », « deux leptes ») et renvoyés.
- [x] Introductions des livres, Mémoriser et autres pages : aucun de ces versets n'y est cité.
- [x] La Séraphin : déjà conforme (elle suivait l'original à ces endroits).
- [x] Skill « bible » d'Emmanuel : la Chérubin à jour, livrée en paquet complet.

## Les vers, le Siracide et le Cantique 7:9 (13 décembre)

Les retours à la ligne de 2 128 versets en vers de la Chérubin sont décidés d’après le sens (`contenu/vers.json`), et 306 versets de la Séraphin reçoivent des coupes (`contenu/vers-seraphin.json`) : le texte ne change pas. Dans le Siracide, la Chérubin reprend la division du grec de Rahlfs (20:16-17 ; 51:10-12) et retire de 30:12 « et ne te brise le cœur », qui ne vient que de l’hébreu et du latin ; la Séraphin reprend la forme longue du grec en 30:11-12 et met « montré » en 14:12. Dans la Chérubin, Cantique 7:9 passe entre guillemets (« J’ai dit : “Je monterai au palmier…” »).

- [x] Introductions des livres, présentations, notes de la Bible, Mémoriser : aucun de ces versets n’y est cité (notes voisines seulement : Siracide 30:15, 51:13, Cantique 7:7 et 7:11).
- [x] Cours d’Étude (coffre R2) : 106 fichiers relus par 14 relecteurs, aucune citation à corriger (le cours 35 cite le début de Siracide 51:10, resté juste).
- [x] Diagrammes des vues d’ensemble (coffre R2) : 130 fichiers relus par 15 relecteurs, aucune citation à corriger. Aucune vidéo n’existe encore.
- [x] Skill « bible » d’Emmanuel : livrée avec la Chérubin et la Séraphin à jour (Siracide, Cantique).
- [ ] Notes, surlignages et signets des lecteurs : les numéros de versets ne changent pas, sauf la limite 20:16-17 et 51:10-12 du Siracide dans la Chérubin ; une marque posée là couvre désormais la même portion de texte que dans la Séraphin.

## Huit points relevés en relisant les cours (26 décembre)

Chaque point est revu avec l’hébreu de Leningrad et la Septante de Rahlfs. Changent dans les deux Bibles : Genèse 22:1 (« Abraham ! » une seule fois), Exode 19:8 (« nous le ferons. »), Exode 24:3 (« nous les mettrons en pratique. », Séraphin « nous les ferons. »), Isaïe 49:6 (« je fais de toi la lumière des nations », avec sa ligne dans `contenu/vers.json`). Changent dans la Chérubin seule : Exode 13:13 (« rachèteras »), Exode 27:20 et Lévitique 24:2 (« huile d’olive vierge et pure »). Restent tels quels : Genèse 3:11, 46:20 et 46:27 ; Boaz dans l’Ancien Testament, Booz dans le Nouveau. Les raisons sont dans la charte (« Ce que la Septante a en plus de l’hébreu ») et dans le lexique (*kātît*). Aucun numéro de verset ne bouge.

- [x] Notes de la Bible, introductions, présentations, Mémoriser, vies des saints : aucun de ces mots n’y est cité. La note d’Ézéchiel 16:8 dit maintenant « Boaz », comme le livre de Ruth.
- [x] Cours d’Étude des thèmes 01, 04, 34, 35, 39, 40, 43, 46 à 49, 54, 55, 58, 60, 63, 65, 70, 94, 95, et diagramme 46 : 48 citations accordées, avec l’explication de l’huile du sanctuaire au thème 48. Renvoyés au coffre le 26 décembre avec les autres corrections de ces thèmes.
- [ ] Cours d’Étude des thèmes 13, 14, 15, 17, 18, 19, 21, 84, 101, 105, et diagrammes 21 et 101 : citations accordées, et explication d’Isaïe 49:6 réécrite dans les thèmes 17 et 101. À envoyer au coffre avec les autres corrections de ces thèmes.
- [x] Skill « bible » d’Emmanuel : refaite à partir des deux Bibles, rangée dans relais-images et livrée en paquet complet.

## Aquila et Lystre (26 décembre)

Le même nom grec s’écrivait de deux façons. Les deux Bibles disent maintenant « Aquila » en Romains 16:3 et 1 Corinthiens 16:19, comme dans les Actes et en 2 Timothée 4:19, et « Lystre » en 2 Timothée 3:11, comme dans les Actes.

- [x] Notes de la Bible (Romains) et vie de saint Timothée.
- [ ] Cours des thèmes 04, 19, 22, 27, 42, 54, 55, 59, 63, 74, 85, 88, 94, 98, 100, 101, 105, et diagrammes 54, 74 et 85 : accordés, à envoyer au coffre.
- [ ] Texte de l’audio 74 : « Aquilas » se lit dans le texte et s’entend dans la voix ; à reprendre avec les autres phrases des audios.
- [ ] Skill « bible » : à refaire et à livrer.
