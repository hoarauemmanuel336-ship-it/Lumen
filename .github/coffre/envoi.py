"""Le robot d'envoi. Lit envoi/envoi.json et range chaque fichier du
dossier envoi/ à sa place dans le coffre, compressé : le serveur du site
les sert tels quels au navigateur, deux à trois fois moins lourds (voir
netlify/edge-functions/fichiers.js).
· Les cours d'Étude (espèce « cours ») vont dans cours/, une fois vérifiés
  contre le sommaire que porte la branche (parcours/cours-sommaire.json) :
  même empreinte, mêmes cours. Chacun est aussi découpé en morceaux, un
  par cours (« 17-les-prophetes.m.html », fabrication/cours-decoupe.js),
  rangés à côté de lui : Étude n'ouvre que le morceau du cours visé.
· Une entrée « decoupe », sans fichier, redécoupe tous les cours du
  sommaire déjà rangés dans le coffre (après un changement du découpage).
· Les diagrammes des vues d'ensemble d'Étude (espèce « diagramme ») vont
  dans diagrammes/, une fois vérifiés contre le catalogue que porte la
  branche (parcours/diagrammes.json) : le fichier y est nommé.
· Les abrégés des vues d'ensemble d'Étude (espèce « abrege ») vont dans
  abreges/, de la même façon : le fichier est nommé au catalogue, à sa
  paire (« abrege »).
· Les vidéos des vues d'ensemble d'Étude (espèce « video ») vont dans
  videos/, de la même façon : le fichier est nommé au catalogue, à sa
  paire (« video »). Une vidéo porte souvent le nom du diagramme de sa
  paire : chacun a alors son sous-dossier dans envoi/. Sa voix
  (« 34-le-dieu-unique.mp3 », même nom que la page) l'accompagne, de la
  même espèce : elle se range à côté d'elle telle quelle, sans
  compression, pour que le serveur la serve par morceaux. Une voix peut
  aussi entrer seule, sans sa vidéo, quand le catalogue la nomme comme
  l'audio d'une vue (« audio » : { « fichier » … }) : elle s'écoute alors
  seule dans Étude, et une vidéo faite plus tard la reprend. Chaque voix
  se lit trame par trame avant d'entrer (trames_mp3 : aucune balise ni
  octet étranger au milieu, ni débit qui change) ; l'audio d'une vue doit
  avoir la durée du catalogue, à 0,1 s près, et, quand le catalogue la
  donne, son empreinte (« empreinte »).
· La méditation du jour écrite par la tâche programmée de Claude (espèce
  « meditation ») va dans meditations/, telle quelle : un fichier
  AAAA-MM-JJ.json, pour aujourd'hui ou demain à La Réunion, avec son titre,
  son sujet, son résumé et ses deux textes. Elle n'entre que si le jour
  n'a pas déjà sa méditation (celle de l'API n'est jamais remplacée).
  Avec « prolonger », elle reste aussi le lendemain sur l'accueil, et ce
  lendemain n'a pas de méditation à lui (meditations/reglages.json). Un
  jour de reprise après pause qui reçoit sa méditation perd sa reprise.
  Avec « texte », seul le texte affiché d'une méditation déjà lue change.
  La fabrique du site la trouve et n'a plus qu'à la faire lire
  (documentation/meditation.md).
· La notice du saint ou de la fête d'un jour (espèce « saint »), écrite
  par la tâche du soir (documentation/saints.md), va dans saints/ : un
  fichier AAAA-MM-JJ.json, d'aujourd'hui à sept jours plus tard (La
  Réunion), avec une notice par saint ou fête du jour ; quand une notice
  nomme une image de Commons (« image » : « File:… »), le robot la
  télécharge et la range à côté (AAAA-MM-JJ-1.jpg pour la première notice,
  -2 pour la deuxième…), et inscrit dans la notice l'auteur, la licence
  et la page de l'image lus chez Commons, à côté de l'auteur écrit en
  français par la tâche (« credit »). Une notice déjà rangée se
  remplace.
· L'image d'une vie de saint (espèce « image-vie ») va dans vies/images/,
  telle quelle, une fois son empreinte vérifiée ; son nom est écrit par
  fabrication/images-saints.js (documentation/saints.md).
· Une entrée « meditation-efface », sans fichier, efface du coffre les
  méditations des jours qu'elle nomme (« jours »), leur voix et leurs
  essais compris, et les retire du journal : elle sert quand Emmanuel
  demande de supprimer des méditations parues.
· Une entrée « bilan », sans fichier, garde ce qu'une tâche du soir a
  fait (documentation/tache-du-soir.md) : « jour » (le jour visé),
  « qui » (« emmanuel » ou « relais »), « meditation » et « saint », une
  phrase chacun. Le robot y joint l'heure et le range dans
  meditations/bilans/AAAA-MM-JJ-qui.json, que la demande d'espèce
  « bilan » relit depuis n'importe quel compte.
· Une entrée « meditation-reglages », sans fichier, remet les méditations
  en route (« pause » : false) ou les met en pause, comme l'interrupteur de
  « Mon compte ».
Tout se vérifie avant le premier envoi : un lot refusé n'entre pas à
moitié."""
import datetime, glob, gzip, hashlib, json, os, re, subprocess, sys, tempfile
from coffre import efface, envoie, existe, recoit

DOSSIER = 'envoi'
NOM = r'[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html'


def cours_verifie(f, nom, sommaire):
    """un cours n'entre dans le coffre que s'il est celui que décrit le
    sommaire : même poids, même empreinte, et chaque cours annoncé présent"""
    if not re.fullmatch(NOM, nom):
        sys.exit(f'« {nom} » : nom de fichier de cours refusé (lettres, chiffres, points, tirets).')
    s = sommaire.get(nom)
    if not s:
        sys.exit(f'« {nom} » n’est pas au sommaire des cours : lancez fabrication/cours-sommaire.js.')
    octets = open(f, 'rb').read()
    if len(octets) != s['taille'] or hashlib.sha256(octets).hexdigest() != s['empreinte']:
        sys.exit(f'« {nom} » ne correspond pas au sommaire : refaites le sommaire avec ce fichier.')
    texte = octets.decode('utf-8')
    for lettre in s['cours']:
        if f'<cours lettre="{lettre}"' not in texte:
            sys.exit(f'« {nom} » : le cours « {lettre} » annoncé au sommaire manque.')


def morceaux(f, nom):
    """les morceaux d'un fichier de cours, un par cours, prêts à ranger à
    côté de lui ; le découpage vérifie lui-même que chaque morceau porte son
    cours entier et toutes les affirmations « Je sais… » du thème"""
    d = tempfile.mkdtemp()
    a = os.path.join(d, nom)
    if os.path.abspath(f) != os.path.abspath(a):
        open(a, 'wb').write(open(f, 'rb').read())
    sortie = os.path.join(d, 'morceaux')
    r = subprocess.run(['node', 'fabrication/cours-decoupe.js', sortie, a], capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f'« {nom} » : le découpage a échoué.\n' + r.stderr)
    print(r.stdout.strip())
    return [(m, f'cours/{os.path.basename(m)}') for m in sorted(glob.glob(os.path.join(sortie, '*.html')))]


def redecoupe(sommaire):
    """tous les cours du sommaire déjà rangés dans le coffre, redécoupés"""
    places = []
    for nom, s in sommaire.items():
        if not existe(f'cours/{nom}'):
            print(f'{nom} : pas dans le coffre, laissé de côté')
            continue
        f = os.path.join(tempfile.mkdtemp(), nom)
        recoit(f'cours/{nom}', f)
        octets = open(f, 'rb').read()
        if octets[:2] == b'\x1f\x8b':
            octets = gzip.decompress(octets)
            open(f, 'wb').write(octets)
        if hashlib.sha256(octets).hexdigest() != s['empreinte']:
            sys.exit(f'« {nom} » : le fichier du coffre ne correspond pas au sommaire de la branche.')
        places += morceaux(f, nom)
    return places


def diagramme_verifie(nom, catalogue):
    """un diagramme n'entre dans le coffre que s'il est nommé au catalogue des vues d'ensemble"""
    if not re.fullmatch(NOM, nom):
        sys.exit(f'« {nom} » : nom de fichier de diagramme refusé (lettres, chiffres, points, tirets).')
    noms = [p.get('diagramme') for b in catalogue.get('blocs', []) for t in b.get('themes', []) for p in t.get('paires', [])]
    if nom not in noms:
        sys.exit(f'« {nom} » n’est pas nommé au catalogue des vues d’ensemble (parcours/diagrammes.json).')


def abrege_verifie(f, nom, catalogue):
    """un abrégé n'entre dans le coffre que s'il est nommé au catalogue des vues d'ensemble et porte un cours"""
    if not re.fullmatch(NOM, nom):
        sys.exit(f'« {nom} » : nom de fichier d’abrégé refusé (lettres, chiffres, points, tirets).')
    noms = [p.get('abrege') for b in catalogue.get('blocs', []) for t in b.get('themes', []) for p in t.get('paires', [])]
    if nom not in noms:
        sys.exit(f'« {nom} » n’est pas nommé comme abrégé au catalogue des vues d’ensemble (parcours/diagrammes.json).')
    if '<cours lettre="l"' not in open(f, encoding='utf-8').read():
        sys.exit(f'« {nom} » ne porte pas de cours assemblé (skill cours-html).')


def video_verifiee(nom, catalogue):
    """une vidéo n'entre dans le coffre que si elle est nommée au catalogue des vues d'ensemble"""
    if not re.fullmatch(NOM, nom):
        sys.exit(f'« {nom} » : nom de fichier de vidéo refusé (lettres, chiffres, points, tirets).')
    noms = [p.get('video') for b in catalogue.get('blocs', []) for t in b.get('themes', []) for p in t.get('paires', [])]
    if nom not in noms:
        sys.exit(f'« {nom} » n’est pas nommée au catalogue des vues d’ensemble (parcours/diagrammes.json).')


# Les débits (kbit/s) et fréquences (Hz) des trames MPEG audio, couche III :
# MPEG-1, puis MPEG-2 et 2.5 ; l'index 0 (débit libre) et 15 sont refusés.
DEBITS = {1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
          2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}
FREQUENCES = {3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000]}


def trames_mp3(octets, nom):
    """Parcourt un MP3 trame par trame et rend sa durée en secondes.
    La balise ID3v2 de tête se saute ; seule une balise « TAG » (ID3v1) est
    admise dans les 128 derniers octets. Une balise ID3 ou des octets
    étrangers au milieu, une trame coupée, ou un débit, une fréquence ou un
    nombre de canaux qui change en cours de fichier refusent le lot, avec
    l'instant où cela arrive : un navigateur lit mal un tel fichier (la voix
    saute, s'arrête, ou sa durée est fausse et le texte se décale). Une
    première trame Xing, Info ou VBRI (l'en-tête qui décrit le fichier) se
    compte sans entrer dans la durée, et peut avoir son propre débit."""
    n = len(octets)
    i = 0
    if octets[:3] == b'ID3' and n >= 10:
        taille = (octets[6] & 0x7F) << 21 | (octets[7] & 0x7F) << 14 | (octets[8] & 0x7F) << 7 | (octets[9] & 0x7F)
        i = 10 + taille + (10 if octets[5] & 0x10 else 0)
    fin = n - 128 if n - i >= 128 and octets[n - 128:n - 125] == b'TAG' else n
    trames, echantillons, freq, reglage, premiere = 0, 0, 0, None, True
    instant = lambda: f'{echantillons / freq:.2f} s' if freq else '0 s'
    while i < fin:
        if fin - i < 4:
            sys.exit(f'« {nom} » : octets étrangers à la fin de la voix (vers {instant()}).')
        h = octets[i:i + 4]
        if h[:3] == b'ID3':
            sys.exit(f'« {nom} » : une balise ID3 au milieu de la voix, vers {instant()} : le fichier est fait de morceaux collés. Refaites-le d’une seule pièce.')
        version, couche = (h[1] >> 3) & 3, (h[1] >> 1) & 3
        idx_debit, idx_freq = h[2] >> 4, (h[2] >> 2) & 3
        if h[0] != 0xFF or h[1] & 0xE0 != 0xE0 or version == 1 or couche != 1 or idx_debit in (0, 15) or idx_freq == 3:
            sys.exit(f'« {nom} » : des octets étrangers au milieu de la voix, vers {instant()} (ce n’est pas une trame MP3).')
        mpeg1 = version == 3
        debit = DEBITS[1 if mpeg1 else 2][idx_debit] * 1000
        fq = FREQUENCES[version][idx_freq]
        canaux = 1 if h[3] >> 6 == 3 else 2
        longueur = (144 if mpeg1 else 72) * debit // fq + ((h[2] >> 1) & 1)
        if i + longueur > fin:
            sys.exit(f'« {nom} » : la dernière trame est coupée, vers {instant()} : le fichier est incomplet.')
        par_trame = 1152 if mpeg1 else 576
        if premiere:
            premiere = False
            cote = 4 + (2 if not h[1] & 1 else 0) + ((32 if canaux == 2 else 17) if mpeg1 else (17 if canaux == 2 else 9))
            if octets[i + cote:i + cote + 4] in (b'Xing', b'Info') or octets[i + 36:i + 40] == b'VBRI':
                freq = fq
                trames += 1
                i += longueur
                continue
        if reglage is None:
            reglage, freq = (debit, fq, canaux), fq
        elif (debit, fq, canaux) != reglage:
            sys.exit(f'« {nom} » : le débit, la fréquence ou le nombre de canaux change vers {instant()} '
                     f'({reglage[0] // 1000} kbit/s, {reglage[1]} Hz, {reglage[2]} canal(aux) → {debit // 1000} kbit/s, {fq} Hz, {canaux}) : '
                     'le fichier est fait de morceaux collés. Refaites-le d’une seule pièce.')
        trames += 1
        echantillons += par_trame
        i += longueur
    if not freq or not echantillons:
        sys.exit(f'« {nom} » n’est pas un fichier MP3 (aucune trame audio).')
    return echantillons / freq, trames


def voix_verifiee(f, nom, catalogue):
    """une voix n'entre que si le catalogue la nomme comme l'audio d'une vue
    (« audio » : { « fichier » … }), qui s'écoute seul dans Étude, ou si sa
    vidéo (même nom, .html) y est nommée ; que le fichier est un MP3 sain,
    trame par trame (trames_mp3) ; et, pour l'audio d'une vue, que sa durée
    est celle du catalogue (à 0,1 s près) et, quand le catalogue la donne,
    que son empreinte (« empreinte » : les 12 premiers caractères du SHA-256
    du MP3) est la sienne : la page d'écoute s'y fie pour savoir si la voix
    gardée sur un appareil est à jour"""
    if not re.fullmatch(NOM[:-len(r'\.html')] + r'\.mp3', nom):
        sys.exit(f'« {nom} » : nom de fichier de voix refusé (lettres, chiffres, points, tirets).')
    audios = {(p.get('audio') or {}).get('fichier'): p.get('audio') for b in catalogue.get('blocs', []) for t in b.get('themes', []) for p in t.get('paires', []) if p.get('audio')}
    if nom not in audios:
        video_verifiee(nom[:-4] + '.html', catalogue)
    octets = open(f, 'rb').read()
    duree, trames = trames_mp3(octets, nom)
    print(f'{nom} : {trames} trames, {duree:.3f} s')
    a = audios.get(nom)
    if not a:
        return
    if abs(duree - float(a.get('duree') or 0)) > 0.1:
        sys.exit(f'« {nom} » dure {duree:.3f} s, et le catalogue dit {a.get("duree")} s : mettez la durée du catalogue à jour, ou envoyez le bon fichier.')
    if a.get('empreinte'):
        calcul = hashlib.sha256(octets).hexdigest()[:12]
        if calcul != a['empreinte']:
            sys.exit(f'« {nom} » : son empreinte est {calcul}, et le catalogue dit {a["empreinte"]} : '
                     'recalculez l’empreinte sur ce fichier, ou envoyez le bon fichier.')


def texte_corrige(f, nom):
    """« texte » corrige seulement le texte affiché d'une méditation déjà lue :
    la voix, sa durée et le moment de chaque mot restent ceux du coffre, et le
    texte lu ne change pas, si bien que la voix ne se paie pas une seconde fois"""
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}\.json', nom) or not existe(f'meditations/{nom}'):
        sys.exit(f'« {nom} » : il n’y a pas de méditation à corriger.')
    a = os.path.join(tempfile.mkdtemp(), nom)
    recoit(f'meditations/{nom}', a)
    ancien, d = json.load(open(a, encoding='utf-8')), json.load(open(f, encoding='utf-8'))
    for k in ('date', 'texteLu', 'audio', 'duree', 'voix'):
        if d.get(k) != ancien.get(k):
            sys.exit(f'« {nom} » : seul le texte affiché se corrige ainsi (« {k} » a changé).')
    if len(d.get('temps') or []) != len(str(d.get('texte', '')).split('\n\n')):
        sys.exit(f'« {nom} » : le moment de chaque mot ne suit pas le texte affiché.')


def saint_verifie(f, nom, remplacer=False):
    """la notice d'un jour : sa date, ses notices, et l'image choisie,
    téléchargée et créditée par le robot. Elle n'entre que si le jour n'a
    pas déjà la sienne : plusieurs plumes peuvent l'écrire le même soir
    (documentation/saints.md), et la première arrivée reste ; « remplacer »
    la refait quand Emmanuel le demande"""
    m = re.fullmatch(r'(\d{4}-\d{2}-\d{2})\.json', nom)
    if not m:
        sys.exit(f'« {nom} » : une notice se nomme AAAA-MM-JJ.json.')
    reunion = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=4))).date()
    jour = datetime.date.fromisoformat(m.group(1))
    if not (reunion <= jour <= reunion + datetime.timedelta(days=7)):
        sys.exit(f'« {nom} » : la notice doit être d’aujourd’hui à sept jours plus tard (La Réunion).')
    if existe(f'saints/{nom}') and not remplacer:
        sys.exit(f'« {nom} » : ce jour a déjà sa notice ; « remplacer » la refait.')
    d = json.load(open(f, encoding='utf-8'))
    if d.get('date') != m.group(1):
        sys.exit(f'« {nom} » : la date du fichier et celle de son contenu diffèrent.')
    if d.get('genre') not in ('saint', 'fete'):
        sys.exit(f'« {nom} » : « genre » vaut « saint » ou « fete ».')
    notices = d.get('notices') or []
    if not notices or any(not str(n.get('nom', '')).strip() or not str(n.get('texte', '')).strip() for n in notices):
        sys.exit(f'« {nom} » : chaque notice a son « nom » et son « texte ».')
    places = []
    for i, n in enumerate(notices, 1):
        titre = n.pop('image', None)
        auteur_fr = n.pop('credit', None)
        if not titre:
            continue
        from commons import image
        base = os.path.join(tempfile.mkdtemp(), f'{m.group(1)}-{i}')
        ext, credit = image(titre, base)
        n['image'] = dict(credit, fichier=f'{m.group(1)}-{i}{ext}')
        # l'auteur en français, écrit par la tâche ; une valeur mal formée
        # s'ignore sans arrêter l'envoi, le site traduisant alors lui-même
        if isinstance(auteur_fr, str) and 0 < len(auteur_fr.strip()) <= 120 and not re.search(r'https?:|[<>\n]', auteur_fr):
            n['image']['credit'] = auteur_fr.strip()
        places.append((base + ext, f'saints/{m.group(1)}-{i}{ext}'))
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    places.insert(0, (f, f'saints/{nom}'))
    return places


def meditation_verifiee(f, nom, remplacer=False, relire=False):
    """une méditation préparée n'entre que complète, pour aujourd'hui ou
    demain, et si le jour n'a pas déjà la sienne. « remplacer » corrige une
    méditation que la voix n'a pas encore lue. « relire » remplace même une
    méditation déjà lue, et la voix se paie alors une seconde fois : il ne
    sert que quand Emmanuel demande de refaire la méditation du jour"""
    m = re.fullmatch(r'(\d{4}-\d{2}-\d{2})\.json', nom)
    if not m:
        sys.exit(f'« {nom} » : une méditation se nomme AAAA-MM-JJ.json.')
    reunion = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=4))).date()
    if m.group(1) not in (reunion.isoformat(), (reunion + datetime.timedelta(days=1)).isoformat()):
        sys.exit(f'« {nom} » : la méditation doit être celle d’aujourd’hui ou de demain (La Réunion).')
    d = json.load(open(f, encoding='utf-8'))
    for k in ('titre', 'sujet', 'resume', 'texte', 'texteLu'):
        if not str(d.get(k, '')).strip():
            sys.exit(f'« {nom} » : il manque « {k} ».')
    if d.get('date') != m.group(1):
        sys.exit(f'« {nom} » : la date du fichier et celle de son contenu diffèrent.')
    if len(d['texteLu']) > 4300:
        sys.exit(f'« {nom} » : le texte lu dépasse 4 300 signes.')
    if existe(f'meditations/{nom}'):
        if not remplacer:
            sys.exit(f'« {nom} » : ce jour a déjà sa méditation, elle reste telle quelle.')
        a = os.path.join(tempfile.mkdtemp(), nom)
        recoit(f'meditations/{nom}', a)
        if json.load(open(a, encoding='utf-8')).get('audio') and not relire:
            sys.exit(f'« {nom} » : la voix a déjà lu cette méditation, elle reste telle quelle.')
    d['audio'] = False
    d['duree'] = 0
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False)


def main():
    chemin = os.path.join(DOSSIER, 'envoi.json')
    if not os.path.exists(chemin):
        sys.exit('envoi/envoi.json manque : le robot ne sait pas quoi envoyer.')
    entrees = json.load(open(chemin, encoding='utf-8')).get('entrees') or []
    if not entrees:
        sys.exit('envoi.json ne contient aucune entrée.')
    sommaire = vues = prolonge = pause = None
    jours = []
    places = []
    effaces = []
    deja = set()
    for e in entrees:
        if e.get('espece') == 'meditation-efface':
            for j in e.get('jours') or []:
                if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(j)):
                    sys.exit(f'« {j} » : un jour s’écrit AAAA-MM-JJ.')
                effaces.append(j)
            continue
        if e.get('espece') == 'bilan':
            j, qui = str(e.get('jour', '')), str(e.get('qui', ''))
            if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', j):
                sys.exit(f'« {j} » : un jour s’écrit AAAA-MM-JJ.')
            if qui not in ('emmanuel', 'relais'):
                sys.exit(f'« {qui} » : un bilan vient de « emmanuel » ou de « relais ».')
            b = os.path.join(tempfile.mkdtemp(), 'bilan.json')
            json.dump({'jour': j, 'qui': qui, 'quand': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
                       'meditation': str(e.get('meditation', ''))[:500], 'saint': str(e.get('saint', ''))[:500]},
                      open(b, 'w', encoding='utf-8'), ensure_ascii=False)
            places.append((b, f'meditations/bilans/{j}-{qui}.json'))
            continue
        if e.get('espece') == 'meditation-reglages':
            pause = bool(e.get('pause'))
            continue
        if e.get('espece') == 'decoupe':
            sommaire = sommaire or json.load(open('parcours/cours-sommaire.json', encoding='utf-8'))
            places += redecoupe(sommaire)
            continue
        nom = os.path.basename(e.get('fichier', ''))
        f = os.path.join(DOSSIER, e.get('fichier', ''))
        if not nom or not os.path.isfile(f):
            sys.exit(f'Fichier introuvable dans envoi/ : « {nom} »')
        # un fichier ne va qu'à une place : un diagramme porte souvent le nom
        # du fichier de cours de son thème, une vidéo celui de son diagramme,
        # et un seul fichier nommé deux fois mettrait l'un à la place de l'autre
        if os.path.normpath(f) in deja:
            sys.exit(f'« {e.get("fichier")} » est nommé deux fois dans envoi.json : rangez les fichiers de même nom dans des sous-dossiers (envoi/cours/, envoi/abreges/, envoi/diagrammes/, envoi/videos/).')
        deja.add(os.path.normpath(f))
        espece = e.get('espece')
        if espece == 'cours':
            sommaire = sommaire or json.load(open('parcours/cours-sommaire.json', encoding='utf-8'))
            cours_verifie(f, nom, sommaire)
            places.append((f, f'cours/{nom}'))
            places += morceaux(f, nom)
        elif espece == 'diagramme':
            vues = vues or json.load(open('parcours/diagrammes.json', encoding='utf-8'))
            diagramme_verifie(nom, vues)
            places.append((f, f'diagrammes/{nom}'))
        elif espece == 'abrege':
            vues = vues or json.load(open('parcours/diagrammes.json', encoding='utf-8'))
            abrege_verifie(f, nom, vues)
            places.append((f, f'abreges/{nom}'))
        elif espece == 'video':
            vues = vues or json.load(open('parcours/diagrammes.json', encoding='utf-8'))
            if nom.endswith('.mp3'):
                voix_verifiee(f, nom, vues)
            else:
                video_verifiee(nom, vues)
            places.append((f, f'videos/{nom}'))
        elif espece == 'image-vie':
            # l'image d'une vie de saint : son nom porte son empreinte
            m = re.fullmatch(r'[a-z0-9][a-z0-9-]{0,130}-([0-9a-f]{8})\.jpg', nom)
            octets = open(f, 'rb').read()
            if not m or octets[:2] != b'\xff\xd8' or hashlib.sha1(octets).hexdigest()[:8] != m.group(1):
                sys.exit(f'« {nom} » : image de vie refusée (JPEG nommé avec son empreinte par fabrication/images-saints.js).')
            places.append((f, f'vies/images/{nom}'))
        elif espece == 'saint':
            places += saint_verifie(f, nom, bool(e.get('remplacer')))
        elif espece == 'meditation' and e.get('texte'):
            texte_corrige(f, nom)
            places.append((f, f'meditations/{nom}'))
        elif espece == 'meditation':
            meditation_verifiee(f, nom, bool(e.get('remplacer') or e.get('relire')), bool(e.get('relire')))
            places.append((f, f'meditations/{nom}'))
            jours.append(nom[:10])
            if e.get('prolonger'):
                prolonge = (datetime.date.fromisoformat(nom[:10]) + datetime.timedelta(days=1)).isoformat()
        else:
            sys.exit(f'Espèce inconnue pour « {nom} » : {espece} (« cours », « decoupe », « abrege », « diagramme », « video », « meditation », « saint », « image-vie » ou « bilan »)')
    for j in effaces:
        for cle in (f'meditations/{j}.json', f'meditations/{j}.mp3', f'meditations/essais/{j}.json'):
            if existe(cle):
                efface(cle)
                print(f'{cle} effacé')
    if effaces and existe('meditations/journal.json'):
        jl = os.path.join(tempfile.mkdtemp(), 'journal.json')
        recoit('meditations/journal.json', jl)
        journal = json.load(open(jl, encoding='utf-8'))
        journal['meditations'] = [m for m in journal.get('meditations', []) if m.get('date') not in effaces]
        json.dump(journal, open(jl, 'w', encoding='utf-8'), ensure_ascii=False)
        envoie(jl, 'meditations/journal.json', 'application/json')
        print('journal.json : ' + ', '.join(effaces) + ' retirés')
    if jours or pause is not None:
        # un jour de reprise après pause n'a pas de méditation à lui : si
        # Claude lui en donne une, la reprise de ce jour s'efface, sans quoi
        # la fabrique ne la ferait jamais lire. Avec « prolonger », la
        # méditation reste aussi le lendemain : ce jour-là n'a pas la sienne.
        r = os.path.join(tempfile.mkdtemp(), 'reglages.json')
        reglages = {}
        if existe('meditations/reglages.json'):
            recoit('meditations/reglages.json', r)
            reglages = json.load(open(r, encoding='utf-8'))
        avant = dict(reglages)
        if reglages.get('reprise') in jours:
            del reglages['reprise']
        if pause is not None:
            reglages['pause'] = pause
        if prolonge:
            reglages['prolonge'] = prolonge
        if reglages != avant:
            json.dump(reglages, open(r, 'w', encoding='utf-8'), ensure_ascii=False)
            places.append((r, 'meditations/reglages.json'))
    for f, cle in places:
        if cle.startswith('videos/') and cle.endswith('.mp3'):
            envoie(f, cle, 'audio/mpeg')
            print(f'{os.path.basename(f)} → {cle}')
            continue
        if cle.startswith(('saints/', 'vies/images/')):
            envoie(f, cle, 'application/json' if cle.endswith('.json') else 'image/png' if cle.endswith('.png') else 'image/jpeg')
            print(f'{os.path.basename(f)} → {cle}')
            continue
        if cle.startswith('meditations/'):
            envoie(f, cle, 'application/json')
            print(f'{os.path.basename(f)} → {cle}')
            continue
        with tempfile.NamedTemporaryFile(suffix='.gz', delete=False) as t:
            t.write(gzip.compress(open(f, 'rb').read(), 9))
        envoie(t.name, cle, 'application/gzip')
        print(f'{os.path.basename(f)} → {cle} (compressé)')


main()
