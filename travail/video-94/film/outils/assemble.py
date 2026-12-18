"""Assemble le film en une page. Usage : assemble.py [--final] [sortie.html]
Sans --final, la page lit voix.mp3 (lien vers l'audio) pour travailler ; avec --final, elle lit
94-la-priere.mp3, copié à côté d'elle sans réencodage (règle du site Lumen)."""
import json,sys,base64,glob,os
D='/home/claude/v94/film'; A='/home/claude/v94/audio'; NOM='94-la-priere'; final='--final' in sys.argv
out=[a for a in sys.argv[1:] if not a.startswith('--')]; out=os.path.abspath(out[0]) if out else D+'/film.html'
g=open(D+'/gabarit.html',encoding='utf-8').read()
M=json.load(open(A+'/instants.json'))['mots']
for m in M:
    if m['f']<m['t']: m['f']=m['t']+0.05
mots=('window.CARTE_PO='+open(D+'/carte-proche-orient.json').read()+';\n') if os.path.exists(D+'/carte-proche-orient.json') else ''
pre='FILM_MOTS='+json.dumps([{'m':m['m'],'t':m['t'],'f':m['f']} for m in M],ensure_ascii=False)+';'
# une voix refaite plus tard garde le minutage du film : instants-voix-v2.json donne
# l'instant de chaque mot dans la nouvelle voix (voir lecteur.js)
R=A+'/instants-estimes.json'
V=A+'/instants-voix-v2.json'
if os.path.exists(V): pre+='FILM_VOIX_T='+json.dumps([round(m['t'],3) for m in json.load(open(V))['mots']])+';'
if os.path.exists(R): pre+='FILM_REPERES='+json.dumps([round(m['t'],3) for m in json.load(open(R))['mots']])+';'
scenes='\n'.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(D+'/parties/*.js')))
rep={'__TITRE__':'La prière','__POLICES__':open(D+'/build/polices.css').read(),
 '__MOTS__':pre+'\n'+mots,'__MOTEUR__':open(D+'/moteur.js',encoding='utf-8').read()+'\nFILM.MOTS=FILM_MOTS;if(window.FILM_REPERES)FILM.REPERES=FILM_REPERES;if(window.FILM_VOIX_T)FILM.VOIX_T=FILM_VOIX_T;',
 '__COMMUN__':open(D+'/commun.js',encoding='utf-8').read()+'\n'+open(D+'/cadre.js',encoding='utf-8').read(),
 '__SCENES__':scenes,'__LECTEUR__':open(D+'/lecteur.js',encoding='utf-8').read(),
 # Pour le site Lumen, la voix n'est jamais intégrée à la page : elle reste un fichier MP3 à côté
 # d'elle, du même nom (94-la-priere.html et 94-la-priere.mp3), tel qu'ElevenLabs l'a rendu, sans
 # réencodage. Le site le sert par morceaux : la lecture part tout de suite, même sur téléphone.
 '__AUDIOSRC__':' src="'+(NOM+'.mp3' if final else 'voix.mp3')+'"',
 '__AUDIO__':'',
 # la case du temps dit d'emblée « 0:00 / durée » (F.FIN, lu dans cadre.js)
 '__TEMPS__':'0:00 / '+(lambda d:f'{int(d//60)}:{int(d%60):02d}')(float(__import__('re').search(r'F\.FIN = ([\d.]+)',open(D+'/cadre.js').read()).group(1)))}
for k,v in rep.items(): g=g.replace(k,v)
open(out,'w',encoding='utf-8').write(g)
import shutil
if final:
    # la voix voyage à côté de la page, octet pour octet
    dst=os.path.join(os.path.dirname(out),NOM+'.mp3')
    if not os.path.exists(dst) or os.path.getsize(dst)!=os.path.getsize(A+'/voix.mp3'): shutil.copyfile(A+'/voix.mp3',dst)
elif not os.path.exists(os.path.dirname(out)+'/voix.mp3'): os.symlink(A+'/voix.mp3',os.path.dirname(out)+'/voix.mp3')
print(out, len(g)//1024,'Ko')
