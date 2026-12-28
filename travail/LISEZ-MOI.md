# Copie de sauvegarde du travail sur les abrégés (28 décembre 2026)

Rien de ce qui est ici n'est en ligne. Emmanuel veut tout déposer en même temps, quand il dira « dépose-le ». Cette branche ne se fusionne pas telle quelle dans `main` : le dossier `travail/` n'y entre pas, et les dépôts d'avant ce dernier (sur la même branche) portent le site prêt à déposer.

- `abreges/` : la source des huit abrégés relus. `outils/assembler.py NOM` compare les versets à la Chérubin et fabrique la page (chemins à adapter).
- `corrections/` : 49 corrections des cours et des diagrammes. `cours.py` s'applique aux contenus retirés des cours par `assembler.py --extraire`, `diagrammes.py` aux diagrammes du coffre ; `journal.json` et `corrections.html` disent l'avant, l'après et la raison.
- `rapports/` : les erreurs relevées par les rédacteurs et les relectures.
- `outils/CONSIGNE.md` et `outils/RELECTURE.md` : les consignes données aux agents.
- `outils/onglet-lire.patch` : l'onglet « Lire » des audios, essayé puis laissé de côté.

Le jour du dépôt :
1. Reprendre au coffre les cours et les diagrammes des thèmes 15 et 84 à 90 (branches `demande/…`) : un collaborateur a pu les modifier. Y appliquer les corrections, réassembler, refaire le sommaire (`node fabrication/cours-sommaire.js`).
2. Accorder la branche à `main`, fabriquer, essayer.
3. Envoyer abrégés, cours et diagrammes au coffre (branche `envoi/…`, chaque espèce dans son sous-dossier), puis déposer sur `main`.
4. Cocher les abrégés dans `documentation/abreges.md` et dater la page des nouveautés du jour du dépôt.
