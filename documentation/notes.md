# Écrire les notes de la Bible

Cette fiche dit ce qu'est une note de la Bible du site et comment elle s'écrit. Elle vaut pour toute IA qui écrit, reprend, relit ou supprime une note. Elle s'ajoute aux règles de contenu du guide (`CLAUDE.md`, « Le contenu ») : doctrine catholique, versets de la Chérubin, mots de la langue d'origine, typographie française.

## Ce qu'est une note

Une note est **doctrinale et spirituelle** (Emmanuel : « ne fais que doctrinale et spirituel »). Elle enseigne au lecteur un point de la foi de l'Église que le verset porte et qu'il ne voit pas seul : ce que le verset dit de Dieu, du Christ, de l'Esprit Saint, de la grâce, du péché, du salut, de l'Église, des sacrements, de la prière, de la vie morale ou des fins dernières (Emmanuel : « ça doit quand même rester un peu plus doctrinal »).

Une note est la même pour la Chérubin et pour la Séraphin : elle tient au verset, jamais aux mots d'une traduction.

## Une seule idée de foi, propre au verset

- Chaque note porte **une seule idée**, nommée clairement. Le lecteur qui l'a lue peut redire cette idée en une phrase.
- L'idée part de **ce qui est propre au verset** : un mot, un geste, une image, la façon dont le Nouveau Testament le reprend. Ce détail sert de porte d'entrée et montre pourquoi ce verset-là porte ce point de foi.
- Les faits (mot hébreu, araméen ou grec, autre passage de l'Écriture, Catéchisme, concile, Père de l'Église, liturgie) entrent quand ils servent l'idée, et la note dit ce qu'ils montrent. Un appui de l'Église vient quand il éclaire le point de foi.
- La note entre directement dans son idée : le lecteur vient de lire le verset, elle commence là où le verset s'arrête.
- Elle s'arrête quand l'idée est dite, sur le point de foi lui-même.
- Elle se lit par le novice comme par le lecteur confirmé : chaque terme rare est expliqué au moment où il paraît, en mots simples, sans image floue.
- Sa longueur est d'environ 40 à 85 mots ; une idée qui se dit bien en moins de mots reste courte.

## Quels versets ont une note

- Un verset reçoit une note quand il porte un point de foi qui lui est propre.
- Une note dont le verset ne porte pas d'idée de foi propre se supprime (Emmanuel : « tu peux même supprimer des notes ou en faire de nouvelles ») ; une note qui conviendrait aussi bien sous des dizaines d'autres versets aussi.
- Deux notes voisines portent deux idées différentes : une idée déjà dite sous un verset qui la porte mieux reste là-bas.
- Un verset sans note qui porte un point de foi fort reçoit la sienne.

## Exactitude

- Chaque fait se vérifie à la source, sur internet, au moment d'écrire : vatican.va pour le Catéchisme et les documents de l'Église, newadvent.org pour les Pères, les lexiques de biblehub ou blueletterbible pour l'hébreu et le grec, le Missel pour la liturgie. Un fait que la source ne confirme pas reste hors de la note.
- Une citation d'un document de l'Église, entre « », est reprise mot pour mot ; une citation qu'on ne peut pas lire en entier se rend en paraphrase, sans guillemets.
- Les versets se citent mot pour mot depuis la Chérubin.

## Forme

- Fichiers : `contenu/notes/<livre>.json`, un par livre, `{ "chapitre:verset": "note" }`. La fabrication vérifie que chaque référence existe dans les deux Bibles.
- Un verset cité dans la note se met entre guillemets anglais “ ”, suivi de sa référence entre parenthèses au format « (Josué 1:8) », noms de livres sous leur forme du site (« Psaumes », « Siracide »…).
- Un mot de la langue d'origine se donne avec sa langue, sa translittération en italique (`*hagah*`) et le mot français qu'il traduit.
- Typographie française : guillemets « » pour les citations de l'Église, apostrophe courbe, espace insécable devant « : ; ! ? » (jamais dans une référence comme « 1:8 »), virgules, parenthèses ou deux-points à la place du tiret cadratin.
- Chaque note passe par la skill humaniser.

## Façon de travailler

- Les notes s'écrivent et se relisent par des agents, un par livre ou par groupe de livres, selon l'ampleur. Un autre agent, qui n'a pas écrit les notes, les relit ensuite sur ces règles et sur l'exactitude des faits ; l'IA principale corrige d'après son rapport.
- À la toute fin, après la relecture et ses corrections, chaque note passe une dernière fois par la skill humaniser, et l'on cherche dans chaque livre, chapitre par chapitre, les versets qui portent un point de foi fort et n'ont pas encore de note. Une note créée à ce moment est relue à son tour par un autre agent, puis passe par humaniser.
- Pour montrer des notes à Emmanuel, l'IA donne le verset, la note d'avant et la note d'après, en texte complet.
- L'interrupteur `contenu/notes-bible.json` montre ou masque toutes les notes sur le site ; il se ferme quand les notes sont en cours de reprise, le temps de les réécrire.
