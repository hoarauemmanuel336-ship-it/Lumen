# Répercussions des changements des Bibles sur le site

Ce fichier tient la liste de tout ce qui reste à corriger sur le site après une modification de la Chérubin ou de la Séraphin : citations dans les cours, les diagrammes et les introductions, versets de Mémoriser, notes et surlignages des lecteurs, skill « bible » d'Emmanuel. À chaque changement du texte des Bibles, l'IA y ajoute ce que ce changement touche, dans le même travail. Elle coche une ligne quand la correction est faite et déposée. Le fichier disparaît du dépôt seulement quand tout est corrigé, et il revient au prochain changement (Emmanuel : « garde un rapport sur le site, qui disparaîtra uniquement quand tout sera corrigé »).

Chaque entrée dit le changement, puis ce qu'il touche, une ligne par endroit du site.

## Tobie et Judith retraduits sur le grec (décision du 6 décembre)

Les deux livres quittent le texte et la numérotation de la Vulgate pour ceux du grec, Tobie dans sa forme longue. Les numéros de versets changent dans presque tous les chapitres.

- [x] Retraduire Tobie et Judith dans la Chérubin et la Séraphin (`contenu/bible.json`, `contenu/bible-seraphin.json`), verset par verset avec le grec de Rahlfs ouvert à côté, dans sa numérotation (Tobie : 248 versets, Judith : 340). Les cantiques (Tobie 13, Judith 16:1-17) sont coupés en vers dans les deux traductions.
- [x] Introductions de Tobie et de Judith (`contenu/introductions/livres/`) : citations reprises sur le nouveau texte (Tobie 4:15, Tobie 12:15 ; la louange à Judith passe de 15:10 à 15:9).
- [x] Notes, surlignages et signets des lecteurs posés dans Tobie et Judith : Emmanuel n'en a aucun dans ces deux livres. Ceux des autres comptes restent attachés à leurs numéros de versets.
- [ ] Cours d'Étude (`parcours/cours/`, puis le coffre R2) : 38 fichiers de cours citent Tobie ou Judith, dont « Les livres historiques », qui en cite plus de sept cents passages. Reprendre chaque citation sur le nouveau texte et la nouvelle numérotation, puis renvoyer les cours touchés au coffre.
- [ ] Diagrammes des vues d'ensemble (coffre R2, `diagrammes/`) : les reprendre du coffre par une demande, y chercher Tobie et Judith, corriger et renvoyer.
- [x] Versets de base de Mémoriser (`contenu/memoriser.json`) : aucun verset de Tobie ni de Judith. La Liturgie des Heures renvoie aux chapitres entiers (Tobie 13, Judith 16), qui restent justes.
- [x] Skill « bible » d'Emmanuel : fichiers de Tobie et de Judith à jour livrés dans les deux traductions.
- [x] Charte des Bibles (`documentation/bibles.md`) : Tobie et Judith retirés de l'« état constaté », question A tranchée.
