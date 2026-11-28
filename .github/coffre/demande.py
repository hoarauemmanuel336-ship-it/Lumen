"""Essai ponctuel du relevé des dimanches, sans toucher au coffre."""
import os, json, shutil, sys
sys.path.insert(0, '.github/coffre')
import coffre
os.makedirs('recu', exist_ok=True)
coffre.existe = lambda cle: False
def envoie(chemin, cle, mime):
    shutil.copy(chemin, 'recu/' + cle.replace('/', '-'))
coffre.envoie = envoie
src = open('.github/coffre/dimanches.py', encoding='utf-8').read().replace('from coffre import envoie, existe, recoit', 'from coffre import existe, recoit')
exec(compile(src, 'dimanches.py', 'exec'), {'__name__': '__main__', 'envoie': envoie})
