import re,json,sys,glob,os
sys.path.insert(0,'.')
from ctx import motif
P='poses/'; R='/home/claude/rep-abreges-semblables/recu/'; D='/home/claude/dem-28dec-soir-diagramme/recu/'
A='(Catéchisme 1447 : rarement et, dans certaines régions, une seule fois)'; I='Ignace n’écrit qu’aux Églises d’Asie Mineure et à Rome'; M='cours 33 et 92 : presque toutes les églises'
L=[
('02','Ignace d’Antioche montre chaque Église rassemblée autour de son évêque','Ignace d’Antioche montre les Églises d’Asie Mineure rassemblées chacune autour de son évêque',I),
('22','Ignace d’Antioche montre partout l’évêque entouré des prêtres et des diacres','Ignace d’Antioche montre, dans les Églises d’Asie Mineure à qui il écrit, l’évêque entouré des prêtres et des diacres',I),
('27','elles sont le premier témoin clair d’un évêque unique à la tête de chaque Église. Si elles datent de 110, cette organisation existe en Asie Mineure','elles sont le premier témoin clair d’un évêque unique à la tête d’une Église. Si elles datent de 110, cette organisation existe en Asie Mineure',I),
('27','L’évêque unique à la tête de chaque Église','L’évêque unique à la tête d’une Église',I),
('23','elle ne se recevait qu’une fois','elle ne se recevait que rarement et, dans certaines régions, une seule fois',A),
('23','la pratique ultérieure de l’Église, qui accorde la pénitence publique une seule fois','la pratique ultérieure de l’Église, qui accorde la pénitence publique rarement, souvent une seule fois',A),
('23','la pratique ultérieure de l’Église, qui n’accordait la pénitence publique qu’une fois','la pratique ultérieure de l’Église, qui n’accordait la pénitence publique que rarement, souvent une seule fois',A),
('23','apprend que l’Église ancienne n’accordait la pénitence qu’une fois','apprend que l’Église ancienne n’accordait souvent la pénitence qu’une fois',A),
('23','un ordre des pénitents accordé une seule fois','un ordre des pénitents où l’on n’entrait que rarement, souvent une seule fois',A),
('23','un ordre des pénitents, sévère et accordé une fois','un ordre des pénitents, sévère, où l’on n’entrait que rarement, souvent une seule fois',A),
('23','la pénitence accordée une seule fois, que l’Église ancienne a pratiquée pour la pénitence publique','la pénitence accordée une seule fois, que l’Église ancienne a pratiquée en certaines régions pour la pénitence publique',A),
('26','dont la pénitence publique était lourde et ne se recevait qu’une fois','dont la pénitence publique était lourde et ne se recevait que rarement, souvent une seule fois',A),
('26','la dureté de la pénitence de l’époque, qui ne se recevait qu’une fois','la dureté de la pénitence de l’époque, qui ne se recevait souvent qu’une fois',A),
('27','la pénitence publique, longue et sévère, qu’on ne pouvait recevoir qu’une fois dans sa vie','la pénitence publique, longue et sévère, qu’on ne recevait que rarement et, dans certaines régions, une seule fois dans sa vie',A),
('27','une pénitence publique, qu’on ne pouvait recevoir qu’une fois','une pénitence publique, qu’on ne pouvait souvent recevoir qu’une fois',A),
('27','une pénitence publique très lourde, possible une seule fois','une pénitence publique très lourde, souvent possible une seule fois',A),
('53','La pénitence publique, accordée une seule fois dans la vie, après','La pénitence publique, accordée rarement et, dans certaines régions, une seule fois dans la vie, après',A),
('53','La rigueur de la pénitence antique, accordée une seule fois, n’est','La rigueur de la pénitence antique, accordée souvent une seule fois, n’est',A),
('53','La pénitence publique de cette époque, accordée une seule fois et après une longue expiation','La pénitence publique de cette époque, accordée souvent une seule fois et après une longue expiation',A),
('72','la pénitence publique pour les fautes graves ne se recevait qu’une fois dans la vie, et elle imposait','la pénitence publique pour les fautes graves ne se recevait que rarement et, dans certaines régions, une seule fois dans la vie, et elle imposait',A),
('72','La pénitence publique, reçue une seule fois et suivie','La pénitence publique, reçue souvent une seule fois et suivie',A),
('98','la pratique de la pénitence publique, qui ne se recevait qu’une fois','la pratique de la pénitence publique, qui ne se recevait souvent qu’une fois',A),
('33','lue en chaire dans toute l’Allemagne le 21 mars','lue en chaire dans presque toutes les églises catholiques d’Allemagne le 21 mars',M),
('85','lue en chaire dans toute l’Allemagne','lue en chaire dans presque toutes les églises catholiques d’Allemagne',M),
('85','une encyclique lue en chaire dans toutes les paroisses, pour Pie XI','une encyclique lue en chaire dans presque toutes les paroisses d’Allemagne, pour Pie XI',M),
('22','« de même nature que le Père »','« consubstantiel au Père »','le mot de Nicée'),
('21','« de même nature que le Père »','« consubstantiel au Père »','le mot de Nicée'),
('105','porter le nom révélé à Moïse','parler de lui-même comme Dieu seul en parle','le cours 105 sur la Traduction du monde nouveau dit que le grec de l’Exode est « celui qui est »'),
('105','Jésus reprend le nom divin révélé à Moïse et se dit antérieur à l’histoire','Jésus parle de lui-même comme Dieu seul en parle et se dit antérieur à l’histoire','la même'),
]+[(n,'Naïn','Naïm','la Chérubin écrit Naïm (Luc 7:11)') for n in('45','46','48','66','72','84')]+[(n,'Mélanchthon','Melanchthon','une seule orthographe') for n in('02','31','49','53','57')]
j=json.load(open('journal.json')); T={}; bad=0
def charge(n):
    if n not in T:
        c=glob.glob(P+'cours/'+n+'-*')or glob.glob(R+n+'-*'); assert len(c)==1,(n,c); T[n]=[os.path.basename(c[0]),open(c[0]).read()]
    return T[n]
for n,a,b,r in L:
    f=charge(n); i=f[1].index('id="contenu"'); k=f[1].index('</template>',i); t=f[1][i:k]
    t2,c=re.subn(motif(a),lambda m:b.replace('« ','«\u00a0').replace(' »','\u00a0»'),t)
    if not c: bad+=1; print('ABSENT',n,a)
    else: print(n,c,b[:60])
    f[1]=f[1][:i]+t2+f[1][k:]
    if c: j.append(dict(fichier=f[0],sorte='C',avant=a,apres=b,n=c,raison=r))
for n,(f,s) in T.items(): open(P+'cours/'+f,'w').write(s)
F='81-la-conscience.html'; s=open(D+F).read(); s2,c=re.subn(motif('où le reproche ne vient plus'),'où le reproche ne vient presque plus',s); print('diag81',c)
if c: open(P+'diagrammes/'+F,'w').write(s2); j.append(dict(fichier=F,sorte='D',avant='où le reproche ne vient plus',apres='où le reproche ne vient presque plus',n=c,raison='comme le cours'))
json.dump(j,open('journal.json','w'),ensure_ascii=False,indent=1); print(len(j),'au journal,',bad,'absents'); print(len(glob.glob(P+'cours/*')),len(glob.glob(P+'diagrammes/*')))
