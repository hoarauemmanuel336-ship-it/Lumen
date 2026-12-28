import re,glob,sys
C='/home/claude/dem-28dec-soir-cours/recu/'; D='/home/claude/dem-28dec-soir-diagramme/recu/'
def motif(a):
    p=re.sub(r'(?:\\ |\\\n|\s|\\\u00a0|\\\u202f)+',r'(?:\\s|&nbsp;|&#8239;|&#160;)+',re.escape(a)); return p.replace("’","'").replace("\\'","'").replace("'","(?:’|'|&#39;)")
if __name__=='__main__':
    Q='''07|disposé à l
07|1266
07|né vers 1265
12|vers 735
44|735
60|735
13|ne nomme Salomon
16|ne voyait sans doute pas clairement
16|jusqu'où irait la réponse
18|presque la première parole
19|près de dix années
19|un évêque à la tête de chaque Église
19|commencera, comme partout
20|trois quarts de la terre
21|dans toutes les églises catholiques d'Allemagne
29|passe sous silence le concile de Chalcédoine
35|Naïn
47|tient en outre pour certain
52|à l'attrait du bien
56|confirmé par le pape
65|orthodoxes la calculent
65|orthodoxes calculent
68|quelques gouttes d'eau
71|une fois dans la vie
71|une seule fois
81|la science
81|ne vient plus du tout
81|aucun reproche
87|demande de poursuivre
87|rebaptise
90|l'homme à l'Alliance
97|n'aurait plus besoin des vertus
99|tout homme naît blessé
104|du buisson ardent
104|vers 1270
105|réjouis-toi plus fortement
105|Mélanchthon
105|unit pas à Dieu
25|même nature'''
    for l in Q.split('\n'):
        t,q=l.split('|')
        for f in sorted(glob.glob(C+t+'-*.html')+glob.glob(D+t+'-*.html')):
            s=open(f,encoding='utf8').read(); 
            for m in re.finditer(motif(q),s):
                a=re.sub(r'\s+',' ',s[max(0,m.start()-230):m.end()+170]); print(f"[{t}|{q}] {'C' if f.startswith(C) else 'D'} {f.split('/')[-1][:28]} @{m.start()}: …{a}…\n")
