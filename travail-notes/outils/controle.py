#!/usr/bin/env python3
"""Contrôle des notes de la Bible contre la Bible du site (dépôt /home/claude/lumen, branche notes/reprise).

Usage : python3 controle.py FICHIER.json [FICHIER2.json ...]
Accepte les formes ecrit-N / relu-N (« decisions », texte dans « apres ») et final-N (« notes », texte dans « texte »),
ou un dictionnaire { "c:v": "note" } (fichier de livre, avec --livre slug).

Contrôle : la référence de la note existe dans les deux Bibles ; chaque verset cité “…” (Livre c:v) existe et la
citation est mot pour mot dans la Chérubin du site ; typographie (espaces insécables, apostrophe courbe, pas de tiret
cadratin ou demi-cadratin, « Actes » et non « Actes des Apôtres ») ; longueur 40 à 85 mots.
"""
import json, re, sys, unicodedata

DEPOT = '/home/claude/lumen'
NB = ' '


def charger(p):
    b = json.load(open(p))
    noms = {l['slug']: l['nom'] for l in b['livres']}
    t = {}
    for l in b['data']:
        for c in l['chapitres']:
            for v in c['versets']:
                t[(l['slug'], c['n'], v['v'])] = v['t']
    return noms, t


NOMS, CHER = charger(f'{DEPOT}/contenu/bible.json')
_, SERA = charger(f'{DEPOT}/contenu/bible-seraphin.json')
NOM2SLUG = {v: k for k, v in NOMS.items()}
LIVRES_RE = '|'.join(sorted((re.escape(n) for n in NOM2SLUG), key=len, reverse=True))
REF_RE = re.compile(rf'({LIVRES_RE})\s(\d+):(\d+)(?:-(\d+)(?::(\d+))?)?')


def norm(s):
    s = s.replace(NB, ' ').replace(' ', ' ')
    s = s.replace('’', "'")
    s = re.sub(r'\s+', ' ', s)
    return s.strip()


def versets(slug, c, v1, v2=None, c2=None):
    out = []
    if c2:  # Livre 3:5-4:2
        for (s, cc, vv), txt in sorted(CHER.items(), key=lambda x: (x[0][1], x[0][2])):
            if s == slug and ((cc == c and vv >= v1) or (c < cc < c2) or (cc == c2 and vv <= v2)):
                out.append(txt)
        return out
    for v in range(v1, (v2 or v1) + 1):
        if (slug, c, v) in CHER:
            out.append(CHER[(slug, c, v)])
        else:
            return None
    return out


def morceaux(q):
    # une citation peut sauter des mots avec […] ou … : chaque morceau doit se trouver dans l'ordre
    parts = re.split(r'\s*\[?(?:…|\.\.\.)\]?\s*', q)
    return [p for p in (norm(x).strip(' ,;:.!?«»"') for x in parts) if len(p) > 2]


def controle_note(livre, ref, texte):
    pb = []
    c, v = map(int, ref.split(':'))
    if (livre, c, v) not in CHER:
        pb.append(f'référence absente de la Chérubin : {livre} {ref}')
    if (livre, c, v) not in SERA:
        pb.append(f'référence absente de la Séraphin : {livre} {ref}')
    # citations “…” suivies d'une référence entre parenthèses
    for m in re.finditer(r'“([^”]+)”\s*\(([^)]*)\)', texte):
        q, r = m.group(1), m.group(2)
        mr = REF_RE.search(r)
        if not mr:
            continue
        slug = NOM2SLUG[mr.group(1)]
        c1, v1 = int(mr.group(2)), int(mr.group(3))
        if mr.group(5):
            vs = versets(slug, c1, v1, int(mr.group(5)), int(mr.group(4)))
        else:
            vs = versets(slug, c1, v1, int(mr.group(4)) if mr.group(4) else None)
        if not vs:
            pb.append(f'verset cité introuvable : {r}')
            continue
        src = norm(' '.join(vs)).lower()
        pos = 0
        for p in morceaux(q):
            i = src.find(p.lower(), pos)
            if i < 0:
                pb.append(f'citation non conforme à la Chérubin du site ({r}) : “{q}”  ≠  {norm(" ".join(vs))}')
                break
            pos = i + len(p)
    # citations “…” sans référence : on vérifie qu'elles sont dans le verset annoté ou ses voisins
    for m in re.finditer(r'“([^”]+)”(?!\s*\()', texte):
        q = m.group(1)
        voisins = ' '.join(CHER.get((livre, c, x), '') for x in range(max(1, v - 3), v + 4))
        src = norm(voisins).lower()
        ok = all(src.find(p.lower()) >= 0 for p in morceaux(q))
        if not ok:
            pb.append(f'citation sans référence, introuvable dans {livre} {c}:{v - 3}-{v + 3} : “{q}”')
    # références citées existantes
    for mr in REF_RE.finditer(texte):
        slug = NOM2SLUG[mr.group(1)]
        if (slug, int(mr.group(2)), int(mr.group(3))) not in CHER:
            pb.append(f'référence citée inexistante : {mr.group(0)}')
    # typographie
    if '—' in texte or '–' in texte:
        pb.append('tiret cadratin ou demi-cadratin')
    if "'" in texte:
        pb.append("apostrophe droite")
    if 'Actes des Apôtres' in texte:
        pb.append('« Actes des Apôtres » au lieu de « Actes »')
    if '"' in texte:
        pb.append('guillemet droit')
    for m in re.finditer(r'(.)([:;!?])', texte):
        avant, signe = m.group(1), m.group(2)
        if signe == ':' and avant.isdigit():
            continue  # référence 1:8
        if avant != NB and avant not in '“«(':
            pb.append(f'espace insécable manquante devant « {signe} » : …{texte[max(0, m.start() - 15):m.end() + 5]}…')
            break
    if re.search(r'«(?! )', texte) or re.search(r'(?<! )»', texte):
        pb.append('espace insécable manquante à l’intérieur de « »')
    n = len([w for w in re.split(r'[\s ]+', texte) if re.search(r'\w', w)])
    if n < 40 or n > 85:
        pb.append(f'longueur : {n} mots')
    return pb


def entrees(d, livre_defaut=None):
    if isinstance(d, dict) and 'decisions' in d:
        for x in d['decisions']:
            if x['action'] != 'supprimer':
                yield x['livre'], x['ref'], x['apres']
    elif isinstance(d, dict) and 'notes' in d:
        for x in d['notes']:
            yield x['livre'], x['ref'], x['texte']
    else:
        for r, t in d.items():
            yield livre_defaut, r, t


if __name__ == '__main__':
    args = sys.argv[1:]
    livre = None
    if '--livre' in args:
        i = args.index('--livre'); livre = args[i + 1]; del args[i:i + 2]
    total = 0
    for f in args:
        d = json.load(open(f))
        for l, r, t in entrees(d, livre):
            for p in controle_note(l, r, t):
                total += 1
                print(f'{f.split("/")[-1]}  {l} {r}  {p}')
    print(f'-- {total} alerte(s)')
