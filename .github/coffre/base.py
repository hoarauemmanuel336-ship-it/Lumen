"""La sauvegarde de la base de données (Firestore), par le même robot que
celle du coffre (.github/workflows/sauvegarde.yml) : chaque nuit, tous les
documents (notes, surlignages, versets, progression, conversations…) partent
dans un seul fichier compressé du coffre, sauvegardes/base/<AAAA-MM-JJ>.json.gz,
gardé trente jours. Le coffre n'est pas public, et cette sauvegarde ne passe
nulle part ailleurs : ni dans le dépôt, ni dans le journal du robot, qui ne
dit que des nombres.
La base ne s'ouvre qu'avec le secret FIREBASE_COMPTE du dépôt : la clé d'un
compte de service, qu'Emmanuel crée lui-même (documentation/donnees.md, « Les
sauvegardes »). Sans lui, le robot le signale et ne fait que le coffre.
· python3 base.py              la sauvegarde ;
· python3 base.py rend JOUR UID [chemin]   remet les documents d'un compte (ou
  ceux dont le chemin, après users/UID/, commence ainsi) qui manquent ou qui
  diffèrent ; il n'efface rien. Avec ESSAI=oui, il compte seulement."""
import base64, concurrent.futures, datetime, gzip, json, os, re, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from coffre import envoie, recoit, liste, efface

RANG = 'sauvegardes/base/'
JOURS = 30
# l'offre gratuite de Firebase donne 50 000 lectures par jour au site entier :
# la sauvegarde s'arrête avant d'en priver les lecteurs
LECTURES_MAX = 25000
API = os.environ.get('FIRESTORE_API', 'https://firestore.googleapis.com/v1')
b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b'=').decode()


class Base:
    def __init__(self, compte):
        self.c, self.lectures, self.jeton = compte, 0, self.connecte(compte)
        self.racine = f"projects/{compte['project_id']}/databases/(default)/documents"

    @staticmethod
    def connecte(c):
        """un jeton d'une heure, contre une demande signée par la clé du compte"""
        t = int(time.time())
        corps = b64(b'{"alg":"RS256","typ":"JWT"}') + '.' + b64(json.dumps({
            'iss': c['client_email'], 'scope': 'https://www.googleapis.com/auth/datastore',
            'aud': c['token_uri'], 'iat': t, 'exp': t + 3600}).encode())
        with tempfile.NamedTemporaryFile('w', suffix='.pem') as cle:
            cle.write(c['private_key'])
            cle.flush()
            sig = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', cle.name], input=corps.encode(), capture_output=True, check=True).stdout
        d = urllib.parse.urlencode({'grant_type': 'urn:ietf:params:oauth:grant-type:jwt-bearer', 'assertion': corps + '.' + b64(sig)}).encode()
        with urllib.request.urlopen(c['token_uri'], d, timeout=60) as r:
            return json.load(r)['access_token']

    def appelle(self, chemin, corps=None, methode=None):
        for essai in range(4):
            q = urllib.request.Request(f'{API}/{chemin}', None if corps is None else json.dumps(corps).encode(),
                                       {'Authorization': 'Bearer ' + self.jeton, 'Content-Type': 'application/json'}, method=methode)
            try:
                with urllib.request.urlopen(q, timeout=60) as r:
                    return json.load(r)
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    return {}
                if e.code < 500 and e.code != 429 or essai == 3:
                    sys.exit(f'La base a refusé (erreur {e.code}).')
            except urllib.error.URLError:
                if essai == 3:
                    sys.exit('La base ne répond pas.')
            time.sleep(2 ** essai)

    def compte(self, n):
        self.lectures += n
        if self.lectures > LECTURES_MAX:
            sys.exit(f'Plus de {LECTURES_MAX} lectures : la sauvegarde s’arrête, sans rien écrire. Il est temps de la faire autrement (documentation/donnees.md).')

    def collections(self, doc):
        """les collections rangées sous un document (ou à la racine)"""
        self.compte(1)
        return self.appelle(f'{urllib.parse.quote(doc)}:listCollectionIds', {'pageSize': 300}).get('collectionIds') or []

    def documents(self, collection):
        """les documents d'une collection, y compris ceux qui n'ont pas de
        contenu à eux mais seulement des collections (users/<compte>)"""
        out, suite = [], ''
        while True:
            q = urllib.parse.urlencode({'pageSize': 300, 'showMissing': 'true', **({'pageToken': suite} if suite else {})})
            r = self.appelle(f'{urllib.parse.quote(collection)}?{q}')
            l = r.get('documents') or []
            self.compte(len(l) or 1)
            out += l
            suite = r.get('nextPageToken') or ''
            if not suite:
                return out

    def tout(self):
        """chemin → champs, tels que la base les écrit (types compris)"""
        out = {}
        a_voir = [self.racine]
        with concurrent.futures.ThreadPoolExecutor(12) as ex:
            while a_voir:
                cols = [f'{d}/{c}' for d, l in zip(a_voir, ex.map(self.collections, a_voir)) for c in l]
                a_voir = []
                for l in ex.map(self.documents, cols):
                    for d in l:
                        a_voir.append(d['name'])
                        if 'createTime' in d:
                            out[d['name'][len(self.racine) + 1:]] = d.get('fields') or {}
        return out


def sauve(b):
    tout = b.tout()
    if not tout:
        sys.exit('La base paraît vide : aucune sauvegarde faite, rien n’est effacé.')
    jour = datetime.datetime.now(datetime.timezone.utc).date()
    with tempfile.NamedTemporaryFile(delete=False) as t:
        t.write(gzip.compress(json.dumps({'jour': jour.isoformat(), 'documents': tout}, ensure_ascii=False).encode(), 9))
    envoie(t.name, f'{RANG}{jour.isoformat()}.json.gz', 'application/gzip')
    comptes = {p.split('/')[1] for p in tout if p.startswith('users/')}
    print(f'Base : {len(tout)} documents, {len(comptes)} comptes, {b.lectures} lectures')
    for cle in liste(RANG):
        m = re.search(r'(\d{4}-\d\d-\d\d)\.json\.gz$', cle)
        if m and (jour - datetime.date.fromisoformat(m.group(1))).days >= JOURS:
            efface(cle)
            print(f'sauvegarde du {m.group(1)} retirée')


def rend(b, jour, uid, chemin=''):
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', jour) or not re.fullmatch(r'[A-Za-z0-9]{1,128}', uid):
        sys.exit('Il faut un jour (AAAA-MM-JJ) et l’identifiant d’un compte.')
    with tempfile.TemporaryDirectory() as t:
        recoit(f'{RANG}{jour}.json.gz', f'{t}/b.gz')
        with gzip.open(f'{t}/b.gz') as f:
            garde = json.load(f)['documents']
    n = 0
    for p, champs in garde.items():
        if not p.startswith(f'users/{uid}/{chemin}'):
            continue
        adresse = urllib.parse.quote(f'{b.racine}/{p}')
        actuel = b.appelle(adresse)
        if actuel.get('createTime') and (actuel.get('fields') or {}) == champs:
            continue
        n += 1
        if os.environ.get('ESSAI') != 'oui':
            b.appelle(adresse, {'fields': champs}, 'PATCH')
    print(f'{n} documents ' + ('à rendre' if os.environ.get('ESSAI') == 'oui' else 'rendus'))


def main():
    cle = os.environ.get('FIREBASE_COMPTE', '').strip()
    if not cle:
        print('::warning title=Base de données non sauvegardée::Le secret FIREBASE_COMPTE manque : les notes et la progression '
              'des comptes ne sont pas sauvegardées (documentation/donnees.md, « Les sauvegardes »).')
        return
    b = Base(json.loads(cle))
    if sys.argv[1:2] == ['rend']:
        rend(b, *sys.argv[2:5])
    else:
        sauve(b)


main()
