#!/usr/bin/env python3
"""verifier.py NOM (avec FILS=1 : la source de la racine, comparée à la version en ligne du 30 déc. 2026) : contrôle refonte/NOM.source.html (versets, structure, liens et numéros de leçons, longueurs)."""
import re,sys,os,subprocess
A='/home/claude/abreges/'; n=sys.argv[1]; f=A+f'refonte/{n}.source.html'; err=[]
if os.environ.get('FILS'): f=A+n+'.source.html'; v=subprocess.run(['git','-C',A,'show','6628505:'+n+'.source.html'],check=True,capture_output=True,text=True).stdout
else: v=open(A+n+'.source.html',encoding='utf8').read()
t=open(f,encoding='utf8').read()
c=subprocess.run(['python3',A+'assembler.py',n],env={**os.environ,'SRC':f,'VERIF':'1'}).returncode
les=lambda s:re.findall(r'<lecon .*?</lecon>',s,re.S)
co=lambda l:len(re.sub(r'<[^>]+>',' ',' '.join(re.findall(r'<commencer.*?<essentiel>',l,re.S))).split())
ti=lambda l:re.search(r'titre="([^"]*)"',l)[1]
L=les(t); V=les(v); N=len(L)
for b in('lecon','partie','objectifs','prerequis','commencer','essentiel','exercices','exercice','corrige','autoevaluation','je-sais','attention','exemple','definition','verifie','reponse','retenir','table','tr','td','th','ul','ol','li','p','cours','fichier','introduction','bilan','mots-cles'):
    o=len(re.findall(rf'<{b}[ >]',t)); z=len(re.findall(rf'</{b}>',t))
    if o!=z: err.append(f'balise {b} : {o} ouvertes, {z} fermées')
for i,l in enumerate(L,1):
    for b in('objectifs','prerequis','commencer','essentiel','exercices','autoevaluation'):
        if f'<{b}' not in l: err.append(f'leçon {i} : {b} manque')
    for m in re.finditer(r'<a href="#l(\d+)">(.*?)</a>',l):
        k=int(m[1]); d=re.search(r'\d+',m[2])
        if not 1<=k<i: err.append(f'leçon {i} : le prérequis vise la leçon {k}')
        if d and int(d[0])!=k: err.append(f'leçon {i} : le lien dit « {m[2]} » et mène à la leçon {k}')
    for m in re.finditer(r'(?<!href="#)\bleçon (\d+|précédente|suivante)',re.sub(r'<prerequis>.*?</prerequis>','',l,flags=re.S)): err.append(f'leçon {i} : renvoi « {m[0]} »')
B=re.search(r'<bilan.*?</bilan>',t,re.S)
if not B: err.append('pas de bilan')
else:
    for m in re.finditer(r'lecons="([^"]*)"',B[0]):
        if any(not 1<=int(k)<=N for k in re.findall(r'\d+',m[1])): err.append(f'bilan : leçon inconnue dans « {m[1]} »')
for m in re.finditer(r'[^\s>(«\'’]\{[^|{}]+\|',t): err.append('espace manquant avant un verset : '+t[max(0,m.start()-20):m.end()+10])
for m in re.finditer(r'[’“][^”{}|]{0,40}',re.sub(r'\{[^{}]*\}','',t)):
    if m[0][0]=='’': err.append('apostrophe courbe hors verset : '+m[0][:30]); break
a,b=sum(map(co,V)),sum(map(co,L))
print(f'leçons {len(V)} -> {N} ; corps {a} -> {b} mots (x {b/a:.2f})')
for i,l in enumerate(L,1): print(f'  {i:2} {co(l):5} {ti(l)}')
if err: print('À CORRIGER :\n '+'\n '.join(err))
elif not c: print('VÉRIFICATION PASSÉE')
sys.exit(1 if err or c else 0)
