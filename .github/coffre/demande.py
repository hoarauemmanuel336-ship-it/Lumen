"""Le robot de reprise. Lit demande/demande.json et dépose dans recu/,
sur la même branche, les fichiers demandés, décompressés, avec
recu/fiches.json qui dit lesquels ont été trouvés.
· Cours d'Étude (espèce « cours ») : « titres » nomme un fichier ou un
  cours qu'il contient ; le sommaire du dépôt dit lequel.
· Méditations (espèce « meditation ») : « titres » nomme « journal »,
  « reglages » ou un jour (AAAA-MM-JJ), pour la tâche programmée qui écrit
  la méditation (documentation/meditation.md). Un fichier absent du
  coffre est dit introuvable.
· Diagrammes des vues d'ensemble (espèce « diagramme ») : « titres » nomme
  un fichier inscrit au catalogue parcours/diagrammes.json, pour corriger
  un diagramme en même temps que son cours (documentation/diagrammes-videos.md).
· Abrégés des vues d'ensemble (espèce « abrege ») : de même, « titres »
  nomme un abrégé inscrit au catalogue (documentation/abreges.md).
· Vidéos des vues d'ensemble (espèce « video ») : de même, « titres » nomme
  une vidéo inscrite au catalogue, pour la corriger ; sa voix, quand elle
  est rangée à côté (même nom, .mp3), arrive avec elle.
· Images d'un saint ou d'une fête (espèce « images-saint ») : « recherches »
  donne quelques recherches pour Wikimedia Commons ; le robot y prend les
  images candidates, en dépose une copie réduite dans recu/images/ et
  leur fiche dans recu/images.json (titre Commons, auteur, licence,
  description, catégories), pour que la tâche du soir les regarde et
  choisisse (documentation/saints.md).
· Notices du saint ou de la fête (espèce « saint ») : « titres » nomme des
  jours (AAAA-MM-JJ) ; le robot dépose la notice de chaque jour qui en a
  une, pour qu'une tâche du soir sache si le jour est déjà fait
  (documentation/saints.md). Une notice absente est dite introuvable.
· Bilans de la tâche du soir (espèce « bilan ») : « titres » nomme des
  jours (AAAA-MM-JJ) ; le robot dépose tous les bilans de chaque jour,
  ceux de la tâche d'Emmanuel, du relais et de l'API, pour que n'importe
  quel compte voie qui a écrit la méditation et la notice du saint, ou
  pourquoi une plume s'est arrêtée (documentation/tache-du-soir.md)."""
import gzip, json, os, sys
from coffre import recoit

demande = json.load(open('demande/demande.json', encoding='utf-8'))
espece = demande.get('espece', '')
if espece == 'images-saint':
    from commons import candidates
    candidates(demande.get('recherches') or [], int(demande.get('nombre') or 8))
    sys.exit(0)
if espece == 'cours':
    sommaire = json.load(open('parcours/cours-sommaire.json', encoding='utf-8'))
    dossier = 'cours'

    def cherche(tl):
        return [n for n in sommaire if n.casefold() == tl or n.casefold() == tl + '.html'] or \
               [n for n, s in sommaire.items() if any(tl in titre.casefold() for titre in s['cours'].values())]
elif espece in ('diagramme', 'abrege', 'video'):
    catalogue = json.load(open('parcours/diagrammes.json', encoding='utf-8'))
    paires = [pr for b in catalogue['blocs'] for t in b.get('themes', []) for pr in t.get('paires', [])]
    faits = {pr[espece] for pr in paires if pr.get(espece)}
    # La voix d'une vue qui n'a que son audio se reprend elle aussi, par son
    # nom en .mp3, pour qu'on puisse en remplacer un passage régénéré.
    audios = {pr['audio']['fichier'] for pr in paires
              if espece == 'video' and isinstance(pr.get('audio'), dict) and pr['audio'].get('fichier')}
    dossier = {'diagramme': 'diagrammes', 'abrege': 'abreges', 'video': 'videos'}[espece]

    def cherche(tl):
        return [n for n in faits if n.casefold() == tl or n.casefold() == tl + '.html'] or \
               [n for n in audios if n.casefold() == tl]
elif espece == 'meditation':
    dossier = 'meditations'
    import re
    from coffre import existe

    def cherche(tl):
        n = tl + '.json'
        if (tl in ('journal', 'reglages') or re.fullmatch(r'\d{4}-\d{2}-\d{2}', tl)) and existe(f'meditations/{n}'):
            return [n]
        return []
elif espece == 'saint':
    dossier = 'saints'
    import re
    from coffre import existe

    def cherche(tl):
        n = tl + '.json'
        if re.fullmatch(r'\d{4}-\d{2}-\d{2}', tl) and existe(f'saints/{n}'):
            return [n]
        return []
elif espece == 'bilan':
    dossier = 'meditations/bilans'
    import re
    from coffre import liste

    def cherche(tl):
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', tl):
            return []
        return [c.rsplit('/', 1)[1] for c in liste(f'meditations/bilans/{tl}-') if c.endswith('.json')]
else:
    sys.exit(f'Espèce inconnue : {espece} (« cours », « diagramme », « abrege », « video », « meditation », « saint » ou « bilan »)')

os.makedirs('recu', exist_ok=True)
voulus, introuvables = [], []
for t in demande.get('titres') or []:
    noms = cherche(t.casefold().strip())
    if len(noms) == 1 or (noms and espece == 'bilan'):
        voulus += noms
    elif noms:
        introuvables.append(t + ' (plusieurs fichiers : ' + ' ; '.join(noms) + ')')
    else:
        introuvables.append(t)
for n in dict.fromkeys(voulus):
    p = os.path.join('recu', n)
    recoit(f'{dossier}/{n}', p)
    b = open(p, 'rb').read()
    if b[:2] == b'\x1f\x8b':  # un fichier rangé compressé redevient lisible
        open(p, 'wb').write(gzip.decompress(b))
    print(f'Reçu : recu/{n}')
    if espece == 'video' and n.endswith('.html'):
        from coffre import existe
        v = n[:-5] + '.mp3'
        if existe(f'{dossier}/{v}'):
            recoit(f'{dossier}/{v}', os.path.join('recu', v))
            print(f'Reçu : recu/{v}')
json.dump({'espece': espece, 'fichiers': list(dict.fromkeys(voulus)), 'introuvables': introuvables},
          open('recu/fiches.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if introuvables:
    print('Introuvables : ' + ' | '.join(introuvables))
