"""Assemble le film en une page. Usage : assemble.py [--final] [sortie.html]
Sans --final, l'audio reste à côté (voix.mp3) pour travailler ; avec --final, il est intégré."""
import json,sys,base64,glob,os
D='/home/claude/v34/film'; final='--final' in sys.argv
out=[a for a in sys.argv[1:] if not a.startswith('--')]; out=out[0] if out else D+'/film.html'
g=open(D+'/gabarit.html',encoding='utf-8').read()
M=json.load(open('/home/claude/v34/audio/instants.json'))['mots']
for m in M:
    if m['f']<m['t']: m['f']=m['t']+0.05
mots='window.CARTE_PO='+open(D+'/carte-proche-orient.json').read()+';\n'
pre='FILM_MOTS='+json.dumps([{'m':m['m'],'t':m['t'],'f':m['f']} for m in M],ensure_ascii=False)+';'
# repères des scènes : les seuils « après N s » écrits dans les parties l'ont été sur les instants
# estimés ; ils se lisent sur cette échelle-là, puis la recherche se fait sur les instants mesurés
R='/home/claude/v34/audio/instants-estimes.json'
V='/home/claude/v34/audio/instants-voix-v2.json'
if os.path.exists(V): pre+='FILM_VOIX_T='+json.dumps([round(m['t'],3) for m in json.load(open(V))['mots']])+';'
if os.path.exists(R): pre+='FILM_REPERES='+json.dumps([round(m['t'],3) for m in json.load(open(R))['mots']])+';'
scenes='\n'.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(D+'/parties/*.js')))
rep={'__TITRE__':'Le Dieu unique','__POLICES__':open(D+'/build/polices.css').read(),
 '__MOTS__':pre+'\n'+mots,'__MOTEUR__':open(D+'/moteur.js',encoding='utf-8').read()+'\nFILM.MOTS=FILM_MOTS;if(window.FILM_REPERES)FILM.REPERES=FILM_REPERES;if(window.FILM_VOIX_T)FILM.VOIX_T=FILM_VOIX_T;',
 '__COMMUN__':open(D+'/commun.js',encoding='utf-8').read()+'\n'+open(D+'/cadre.js',encoding='utf-8').read(),
 '__SCENES__':scenes,'__LECTEUR__':open(D+'/lecteur.js',encoding='utf-8').read(),
 # la voix intégrée voyage en base64 dans un bloc de texte ; le lecteur la décode en un
# fichier en mémoire (Blob) : un très long « data: » sur la balise audio se charge mal,
# surtout sur téléphone, et le lecteur restait alors bloqué à zéro
 '__AUDIOSRC__':'' if final else ' src="voix-v2.mp3"',
 '__AUDIO__':('<script type="text/plain" id="voix-donnees">'+base64.b64encode(open('/home/claude/v34/audio/voix-v2.mp3','rb').read()).decode()+'</script>') if final else ''}
for k,v in rep.items(): g=g.replace(k,v)
open(out,'w',encoding='utf-8').write(g)
if not final and not os.path.exists(os.path.dirname(out)+'/voix.mp3'): os.symlink('/home/claude/v34/audio/voix.mp3',os.path.dirname(out)+'/voix.mp3')
print(out, len(g)//1024,'Ko')
