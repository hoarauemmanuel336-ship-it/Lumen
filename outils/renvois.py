#!/usr/bin/env python3
"""Repère, dans un cours rédigé, les liens et renvois vers une autre leçon ou un
autre cours là où la règle du site n'en veut plus (documentation/cours.md,
« Les renvois et les liens ») : texte des leçons, introductions, tableaux, cartes.
Restent permis : les liens des <prerequis>, ceux des <je-sais> vers les exercices
de leur leçon, et tout ce qui est dans les exercices et leurs corrigés.
Usage : renvois.py redaction/{code}.html [...]"""
import re, sys

PERMIS = r'<prerequis>.*?</prerequis>|<je-sais\b.*?</je-sais>|<exercice\b.*?</exercice>'
MOTS = re.compile(
    r"\b(le|du|au|un|ce) cours (sur|consacré|qui|de la|du|des|«)|\bleçons? \d|\bleçon (précédente|suivante)"
    r"|\((voir|voyez)\b|\bvoir aussi\b|\bvoyez (le|la|les|aussi)\b|\bci-dessus\b|\bci-dessous\b|\bplus (haut|loin)\b"
    r"|\bdéjà (vu|cité|présenté|expliqué|étudié)|\bnous (y )?reviendrons|\bon (l'|le )?verra\b"
    r"|\bailleurs dans\b|\bautres? cours\b|\bprochaine leçon\b|\bpremier cours\b"
    r"|\bautre domaine\b|\brelève (d'|de la |du |des )(un |une |l')?(autre|théologie|étude|cours|traité)|\bil (nous )?suffit (ici )?de (savoir|retenir)\b"
    r"|\bici,? (il suffit|retenons|on retiendra|bornons|contentons)|\bsans entrer dans (le|les) détails?\b|\bdépasse (le cadre|notre propos|ce cours|cette leçon)"
    r"|\bn'est pas (le|notre) (sujet|propos)\b|\b(traité|étudié|exposé|développé)e?s? ailleurs\b|\bpour (ce|notre) (cours|propos)\b", re.I)

def texte(fragment):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', fragment)).strip()

total = 0
for chemin in sys.argv[1:]:
    t = open(chemin).read()
    moi = re.search(r'<cours lettre="([a-z])"', t).group(1)
    # On remplace les zones permises par des blancs de même longueur, pour garder les numéros de ligne.
    vide = re.sub(PERMIS, lambda m: re.sub(r'[^\n]', ' ', m.group(0)), t, flags=re.S)
    lignes = vide.split('\n')
    for n, l in enumerate(lignes, 1):
        for m in re.finditer(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>', l):
            h = m.group(1)
            if re.match(r'^#(code|plan|ouverture|bilan|revision|fiches|glossaire)-' + moi + '$', h):
                continue
            total += 1
            print(f'{chemin}:{n}: LIEN {h} « {texte(m.group(2))} »')
        for m in MOTS.finditer(texte(l)):
            s = texte(l)
            a = max(0, m.start() - 50)
            total += 1
            print(f'{chemin}:{n}: RENVOI ? « …{s[a:m.end() + 50]}… »')
print(f'{total} endroit(s) à revoir', file=sys.stderr)
