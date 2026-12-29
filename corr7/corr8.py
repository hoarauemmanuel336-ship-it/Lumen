# Corrections trouvées en comparant 40 initiations à leur diagramme (29 déc.). Repart toujours des versions en ligne.
import glob,json,os
def N(x): return x.replace("'","’").replace('« ','«\u00a0').replace(' »','\u00a0»').replace(' :','\u00a0:').replace(' ;','\u00a0;')
L=[
('d','28-','Jean Damascène répond que seul le Fils est','Vers 730, Jean Damascène avait répondu d’avance que seul le Fils est'),
('d','30-','Saint Bernard y vient lui-même et décrit des églises','Saint Bernard y vient lui-même. Avant son voyage, d’après ce qu’on lui rapporte, il décrit des églises'),
('d','30-','La chasse aux sorcières des XVIe et XVIIe siècles a fait','La chasse aux sorcières, de 1450 à 1750 environ, a fait'),
('d','32-','des pécheurs découragés de revenir','au risque de décourager les pécheurs'),
('d','32-','Beaucoup de pécheurs, découragés, cessaient de revenir au sacrement.','Des pécheurs risquaient de se décourager et de ne plus revenir au sacrement.'),
('d','45-','des anges et des saints peuvent être placées dans','des anges et des saints doivent être placées dans'),
('c','45-','des anges et des saints peuvent être placées dans','des anges et des saints doivent être placées dans'),
('d','54-','à une correction continue par la Parole de Dieu, doctrine comprise.','à une correction continue par la Parole de Dieu, y compris la doctrine, dans l’usage qu’on en fait depuis le XXe siècle.'),
('d','54-','un débat entre deux cardinaux','un débat entre deux théologiens'),
('d','54-','les cardinaux Walter Kasper et Joseph Ratzinger ont débattu','Walter Kasper, cardinal en 2001, et le cardinal Joseph Ratzinger ont débattu'),
('d','56-','Sans elle, son absolution n’aurait pas d’effet, sauf en un cas : en danger de mort, tout prêtre absout validement, parce que le salut des âmes passe avant tout.','Sans elle, son absolution n’aurait pas d’effet. Le salut des âmes passe pourtant avant tout : en danger de mort, tout prêtre absout validement, et l’Église donne elle-même la faculté qui manque quand une communauté croit à bon droit que le prêtre l’a (canon 144).'),
('c','56-','Sans elle, son absolution serait nulle, sauf en danger de mort, où tout prêtre peut absoudre. Pour la prédication','Sans elle, son absolution serait nulle, sauf en danger de mort, où tout prêtre peut absoudre. L’Église donne aussi elle-même la faculté qui manque quand une communauté croit à bon droit que le prêtre l’a (canon 144). Pour la prédication'),
('d','58-','La phrase finale définit qu’il est de nécessité de salut','La phrase finale, où la plupart des théologiens voient une définition, déclare qu’il est de nécessité de salut'),
('d','65-','les Églises orthodoxes gardent le calendrier julien pour calculer Pâques','presque toutes les Églises orthodoxes gardent le calendrier julien pour calculer Pâques'),
('d','69-','Pendant la prière de consécration, que l’évêque dit seul,','Pendant la dernière partie de la prière de consécration, que l’évêque dit seul,'),
('d','71-','la pénitence qui le suit n’est accordée qu’une fois, pour','la pénitence qui le suit n’est accordée que rarement et, dans certaines régions, une seule fois, pour'),
('d','71-','Cette pénitence unique devient la règle de l’Église ancienne : une règle de discipline','Cette pénitence unique devient la règle dans plusieurs Églises anciennes : une règle de discipline'),
('d','98-','les évêques choisis parmi les célibataires','les évêques choisis parmi les célibataires ou les veufs'),
('d','98-','alors que les évêques sont choisis parmi les célibataires.','alors que les évêques sont choisis parmi les célibataires ou les veufs.'),
('c','56-','réserve l’élection aux cardinaux, à commencer par les évêques cardinaux.','donne aux cardinaux le premier rôle dans l’élection, à commencer par les évêques cardinaux ; le reste du clergé et le peuple donnent ensuite leur accord. Au XIIe siècle, les cardinaux seront les seuls électeurs.'),
('c','56-','Depuis le décret de Nicolas II en 1059, les cardinaux élisent le pape, comme héritiers','Depuis le décret de Nicolas II en 1059, les cardinaux ont le premier rôle dans l’élection du pape, et depuis le XIIe siècle ils l’élisent seuls, comme héritiers'),
('c','56-','b) Depuis 1059, l’élection du pape est réservée aux cardinaux.','b) Depuis le XIIe siècle, l’élection du pape est réservée aux cardinaux.'),
('c','56-','et depuis 1059 ce sont eux qui élisent le pape.','et ce sont eux qui élisent le pape : ils y ont le premier rôle depuis 1059, et ils l’élisent seuls depuis le XIIe siècle.'),
('c','56-','à l’élection par les cardinaux en 1059, puis par les règles de 1179','au premier rôle donné aux cardinaux en 1059, puis par les règles de 1179'),
('c','56-','de Nicolas II a confié l’élection aux cardinaux. Il y a une exception','de Nicolas II leur a donné le premier rôle en 1059, et ils élisent seuls depuis le XIIe siècle. Il y a une exception'),
]
T={};J=[]
for k,p,a,b in L:
    d={'d':'diagrammes','c':'cours'}[k]; f=glob.glob(f'enligne/{d}/{p}*'); assert len(f)==1,(p,f); f=f[0]
    s=T.setdefault(f,open(f).read()); n=0
    for v in (a,N(a)):
        if v in s: n=s.count(v); T[f]=s.replace(v,N(b)); break
    print(n,p,k,a[:60]); J.append(dict(fichier=os.path.basename(f),sorte=d,avant=a,apres=b,n=n))
for f,s in T.items(): open(f.replace('enligne','poses'),'w').write(s)
json.dump(J,open('journal.json','w'),ensure_ascii=False,indent=1)
# ne gardent que les fichiers changés
for f in glob.glob('poses/*/*'):
    if open(f).read()==open(f.replace('poses','enligne')).read(): os.remove(f); print('inchangé',f)
