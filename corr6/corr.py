"""Corrections des cours et diagrammes : pose sur des copies (poses/), en gardant le moteur du fichier en ligne."""
import re,glob,os,json,sys
from ctx import motif
B={'C':'/home/claude/dem-28dec-soir-cours/recu/','D':'/home/claude/dem-28dec-soir-diagramme/recu/'}; P='/home/claude/corr6/poses/'
L=[ # (sorte, préfixe du fichier, avant, après, nombre, raison)
('C','07-','Dieu le crée au moment même où le corps est disposé à le recevoir.',"C'est Dieu qui le crée, immédiatement. L'Église n'a pas défini à quel moment il le fait, et elle demande de respecter l'être humain comme une personne dès sa conception.",1,"la phrase laissait croire à un enfant d'abord sans âme humaine (cours 08, 8)"),
('C','07-','Dieu la crée au moment où le corps est disposé à la recevoir.','Dieu la crée immédiatement.',1,'la même'),
('C','07-','Le bienheureux Jean Duns Scot (vers 1266-1308)','Le bienheureux Jean Duns Scot (vers 1265-1308)',1,'une seule date dans le thème'),
('C','07-','Jean Duns Scot (vers 1266-1308) appelle','Jean Duns Scot (vers 1265-1308) appelle',1,'la même'),
('C','13-',"Or aucun texte extérieur à la Bible ne nomme Salomon","Or aucun texte de son époque, hors de la Bible, ne nomme Salomon",1,'Flavius Josèphe le nomme'),
('C','16-','son auteur ne voyait sans doute pas clairement la résurrection',"son auteur n'a pas clairement exprimé la résurrection",1,"Actes 2:31 : David « a vu d'avance la résurrection du Christ »"),
('C','16-',"ne savait pas jusqu'où irait la réponse de Dieu","ne disait pas jusqu'où irait la réponse de Dieu",1,'la même'),
('C','18-',"C'est presque la première parole de Jésus dans l'évangile","C'est, presque mot pour mot, la première parole de Jésus dans l'évangile",1,'Jean 1:38 est bien la première parole de Jésus ; seule la forme change'),
('C','19-','Ce sont près de dix années dont nous','Ce sont environ huit années dont nous',1,"de 37 à 45, comme dans le reste du cours"),
('C','19-','un évêque à la tête de chaque Église, entouré',"un évêque à la tête de chacune des Églises d'Asie Mineure à qui il écrit, entouré",1,"le témoignage d'Ignace porte sur ces Églises"),
('D','19-les-thess',"Ignace d'Antioche montre un évêque à la tête de chaque Église","Ignace d'Antioche montre un évêque à la tête de chacune des Églises d'Asie Mineure à qui il écrit",1,'la même'),
('C','19-','commencera, comme partout.','commencera, comme presque partout.',1,'Philippes ne semble pas avoir eu de synagogue'),
('C','20-',"Les trois quarts de la terre étaient épargnés par les cavaliers des sceaux ; ici, ce sont les deux tiers.","Au quatrième sceau, le pouvoir de la Mort s'arrêtait au quart de la terre ; ici, les deux tiers sont épargnés.",1,"Apocalypse 6:8 ne donne le quart qu'au quatrième sceau"),
('C','21-',"lue en chaire dans toutes les églises catholiques d'Allemagne","lue en chaire dans presque toutes les églises catholiques d'Allemagne",1,'comme les cours 33 et 92'),
('C','29-','qui passe sous silence le concile de Chalcédoine',"qui passe sous silence la définition du concile de Chalcédoine",1,"l'édit nomme le concile une fois, il tait sa définition"),
('C','35-','À Naïn','À Naïm',1,'orthographe de la Chérubin (Luc 7:11)'),
('C','47-',"la théologie tient en outre pour certain qu'il ne pouvait pas pécher, son impeccabilité, parce que","qu'il ne pouvait pas pécher, son impeccabilité, est une doctrine proche de la foi, parce que",1,'degré retenu partout ailleurs (concile de 553, canon 12)'),
('C','47-',"la théologie tient en outre pour certain qu'il ne pouvait pas pécher (son impeccabilité).","qu'il ne pouvait pas pécher (son impeccabilité) est une doctrine proche de la foi.",1,'la même'),
('C','52-',"la joie et à l'attrait du bien","la joie et l'attrait du bien",2,'faute de langue'),
('C','56-','Le doyen, élu parmi eux par les cardinaux évêques, sans les patriarches orientaux, et confirmé par le pape,</p>','Le doyen, élu parmi eux par les cardinaux évêques, sans les patriarches orientaux, et confirmé par le pape, préside le Collège comme le premier entre des égaux (canon 352).</p>',1,'phrase restée sans verbe (canon 352 § 1-2)'),
('C','68-',"dans la couveuse, avec quelques gouttes d'eau.","dans la couveuse, avec un peu d'eau versée sur sa tête, de façon qu'elle coule sur la peau.",1,'le même thème tient quelques gouttes pour un baptême douteux'),
('C','71-','devient, pour plusieurs siècles, la règle commune. La pénitence pour les péchés graves commis après le baptême se reçoit une fois dans la vie.','devient, pour plusieurs siècles, une règle très répandue. La pénitence pour les péchés graves commis après le baptême se reçoit rarement et, dans certaines régions, une seule fois dans la vie.',1,'Catéchisme, n. 1447'),
('C','71-',"règle de l'Église ancienne selon laquelle la pénitence publique pour les péchés graves commis après le baptême ne pouvait être reçue qu'une fois dans la vie.","règle de l'Église ancienne, suivie dans plusieurs régions, selon laquelle la pénitence publique pour les péchés graves commis après le baptême ne pouvait être reçue qu'une fois dans la vie.",1,'la même'),
('C','71-',"règle de l'Église ancienne selon laquelle la pénitence publique pour les péchés graves ne pouvait être reçue qu'une fois dans la vie.","règle de l'Église ancienne, suivie dans plusieurs régions, selon laquelle la pénitence publique pour les péchés graves ne pouvait être reçue qu'une fois dans la vie.",1,'la même'),
('C','71-',"Elle ne se recevait qu'une fois dans la vie. Et elle","Elle se recevait rarement et, dans certaines régions, une seule fois dans la vie. Et elle",1,'la même'),
('C','71-',"La pénitence publique ne se recevait qu'une fois dans la vie et laissait","La pénitence publique se recevait rarement, souvent une seule fois dans la vie, et laissait",1,'la même'),
('C','81-','la contagion par les mains, que la science ne connaissait pas.',"la contagion par les mains, que l'enseignement reçu ne disait pas.",1,"des médecins isolés l'avaient soupçonnée"),
('C','81-','La contagion par les mains, ignorée de la science avant le milieu du XIXe siècle',"La contagion par les mains, absente de l'enseignement reçu avant le milieu du XIXe siècle",1,'la même'),
('C','81-','Le reproche ne vient plus du tout.','Le reproche ne vient presque plus.',1,"le sens du péché n'est jamais tout à fait effacé"),
('C','87-',"ils ouvrent un débat que l'Église demande de poursuivre, sans qu'elle ait retiré son jugement.","ils nourrissent un débat qui se poursuit entre spécialistes, et l'Église n'est pas revenue sur son jugement.",1,"aucun texte cité ne montre l'Église faisant cette demande"),
('C','87-',"moyens ordinaires et extraordinaires, qu'elle rebaptise « proportionnés et disproportionnés ».","moyens ordinaires et extraordinaires ; elle rapporte que certains préfèrent les dire « proportionnés et disproportionnés ».",1,"le document garde l'ancien vocabulaire"),
('C','89-',"commis contre l'homme, y compris par des chrétiens.</p>","commis contre l'homme, y compris par des chrétiens.</p>\n<p>Léon XIV est allé plus loin en 2026, dans l'encyclique <i>Magnifica humanitas</i> (n. 176). Il reconnaît que l'Église a condamné l'esclavage avec un long retard, et que le Saint-Siège lui-même, à la demande de souverains, avait réglementé et légitimé l'asservissement d'« infidèles ». Il en demande pardon au nom de l'Église.</p>",1,"l'histoire s'arrêtait à 1992 ; cours 19, 80, 101 et 102"),
('C','89-','et Jean-Paul II en a demandé pardon à Gorée.',"et deux papes en ont demandé pardon, Jean-Paul II à Gorée en 1992 et Léon XIV, au nom de l'Église, en 2026.",1,'la même'),
('C','90-',"l'homme à l'Alliance","l'homme à l'alliance",1,"il s'agit d'un anneau de mariage"),
('C','99-',"parce que tout homme naît blessé par le péché originel","parce que les descendants d'Adam naissent blessés par le péché originel, dont la Vierge Marie a seule été préservée,",2,"Marie en a été préservée"),
('C','104-','lui donne le « Je Suis » du buisson ardent','lui donne le « Je suis » de Dieu',2,'en Exode 3:14, le grec dit « Celui qui est »'),
('D','104-les-tem','avec la formule du buisson ardent','avec des mots qui font entendre le buisson ardent, et plus encore les « Je suis » de Dieu dans Isaïe',1,'la même'),
('C','104-','de Raymond Martin (vers 1270)','de Raymond Martin (vers 1278)',2,'la date du corps de la leçon'),
('C','105-la-con','mais crois et réjouis-toi plus fortement encore dans le Christ','mais crois plus fortement encore et réjouis-toi dans le Christ',2,'une citation garde une seule forme, fidèle au latin'),
('C','105-la-con','mais crois et réjouis-toi plus fortement dans le Christ','mais crois plus fortement encore et réjouis-toi dans le Christ',2,'la même'),
('C','105-la-con','Mélanchthon','Melanchthon',None,'une seule orthographe'),
('D','105-face-aux-pro','Mélanchthon','Melanchthon',None,'la même'),
('C','105-la-con',"mais une foi morte, qui n'unit pas à Dieu","mais une foi morte, qui n'unit pas parfaitement au Christ",1,'mots du concile de Trente (session VI, chapitre 7)'),
('C','105-la-con',"mais elle est morte et n'unit pas à Dieu","mais elle est morte et n'unit pas parfaitement au Christ",1,'la même'),
('C','104-',"formule par laquelle Jésus, dans l'évangile de Jean, s'applique le nom révélé à Moïse au buisson ardent, « Je suis celui qui suis » (Exode 3:14), notamment en","formule par laquelle Jésus, dans l'évangile de Jean, parle comme Dieu parle de lui-même dans Isaïe (Isaïe 43:10), et qui fait entendre aussi le buisson ardent (Exode 3:14), notamment en",1,"en Exode 3:14, le grec dit « Celui qui est » ; l'écho direct est Isaïe"),
('C','104-',"s'appliquait le nom divin révélé à Moïse.","parlait de lui-même comme Dieu seul en parle.",1,'la même'),
('C','104-',"formule par laquelle Jésus, dans l'évangile de Jean, s'applique le nom révélé à Moïse au buisson ardent (Exode 3:14), notamment en","formule par laquelle Jésus, dans l'évangile de Jean, parle comme Dieu parle de lui-même dans Isaïe (Isaïe 43:10), et qui fait entendre aussi le buisson ardent (Exode 3:14), notamment en",1,'la même'),
('C','105-la-con','Deux ans plus tard, en 518, des gens','Près de deux ans plus tard, à la fin de 518, des gens',1,'de février 519 (Zacharie 1:7) à décembre 518 (Zacharie 7:1)'),
('C','25-',"pour dire que le Fils est de même nature que le Père. Il l'avouera","pour dire que le Fils est de même substance que le Père. Il l'avouera",1,'« de même nature » est trop faible (corrections des thèmes 02 et 05)'),
('C','25-','déclare dans son Credo que le Fils est « de même nature » que le Père.','déclare dans son Credo que le Fils est « de même substance » que le Père.',1,'la même'),
('C','25-','en disant le Fils de même nature que le Père.','en disant le Fils de même substance que le Père.',1,'la même'),
('C','25-','qui dit que le Fils est « de même nature », ou « de même substance », que le Père','qui dit que le Fils est « de même substance » que le Père, et avec lui un seul Dieu ; on le rend aussi par « de même nature », à condition d\'entendre une seule nature divine',1,'la même'),
('C','25-','qui dit le Fils « de même nature » que le Père','qui dit le Fils « de même substance » que le Père',1,'la même'),
('C','25-','qui confesse le Fils « de même nature que le Père »','qui confesse le Fils « consubstantiel au Père »',1,'la même'),
('D','25-hil','confessent le Fils « de même nature » que le Père','confessent le Fils « de même substance » que le Père',1,'la même'),
('D','25-hil','mot grec qui veut dire « de même nature » que le Père','mot grec qui veut dire « de même substance » que le Père',1,'la même'),
]
def typo(s):
    def f(t):
        t=t.replace("'","’"); t=re.sub(r'«[ \u00a0\u202f]*','«\u202f',t); t=re.sub(r'[ \u00a0\u202f]*»','\u202f»',t)
        return re.sub(r'(?<=[^\s\u00a0\u202f]) (?=[;!?](?:\s|$|<))','\u202f',re.sub(r'(?<=\S) (?=:(?:\s|$|<))','\u00a0',t))
    return ''.join(x if x.startswith('<') else f(x) for x in re.split(r'(<[^>]*>)',s))
if __name__=='__main__':
    T={}; bad=0; J=[]
    for k,p,a,b,n,r in L:
        f=[x for x in glob.glob(B[k]+p+'*.html')]
        if len(f)!=1: print('FICHIER ?',p,f); bad+=1; continue
        f=f[0]; T.setdefault(f,[k,open(f,encoding='utf8').read()]); s=T[f][1]
        i=s.index('<template id="contenu">') if k=='C' else 0
        c=len(re.findall(motif(a),s[i:]))
        if (n and c!=n) or not c: print('COMPTE',c,'/',n,p,a[:70]); bad+=1; continue
        T[f][1]=s[:i]+re.sub(motif(a),lambda m:typo(b),s[i:]); J.append(dict(fichier=os.path.basename(f),sorte=k,avant=a,apres=b,n=c,raison=r))
    for f,(k,s) in T.items():
        o=open(f,encoding='utf8').read(); d=P+{'C':'cours/','D':'diagrammes/'}[k]; os.makedirs(d,exist_ok=True); open(d+os.path.basename(f),'w',encoding='utf8').write(s)
        ka,kb=[re.findall(r'\bcle="([^"]+)"',x) for x in(o,s)]; assert ka==kb,f
        for t in('p','li','i','b','definition','mot','corrige'): assert s.count('</'+t+'>')-s.count('<'+t)==o.count('</'+t+'>')-o.count('<'+t) or t in('p','i','b'),(f,t)
    json.dump(J,open('/home/claude/corr6/journal.json','w'),ensure_ascii=False,indent=1); print(len(J),'posées,',bad,'à revoir,',len(T),'fichiers')
