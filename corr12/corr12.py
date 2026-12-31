# corr12 : cinq suites ajoutées aux cours, demandées par Emmanuel (31 déc. 2026). usage : corr12.py DOSSIER (versions EN LIGNE de 105-la-controverse, 32, 33, 98, reprises au coffre)
# Sources : Rushdie, NPR et AP, 16 mai 2025. Mère Teresa : The Lancet, 17 sept. 1994 (Fox) et 15 oct. 1994 (Jeffrey, O'Neill, Burn) ; Human Rights Watch, 4 déc. 2013, et Nature, 2016 (loi NDPS de 1985) ; Navin Chawla, biographie autorisée (extrait, DailyO) ; affaire Keating (lettre au juge Ito, 18 janv. 1992, réponse de Paul Turley). Chili : Vatican News, 11 juin 2018, et VOA, 28 juin 2018 (cinq en juin). Calas : ministère de la Justice, « L'affaire Calas ». Texas : Vatican News, 11 nov. 2023.
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__))
L=[('105-la-controverse',"Depuis la condamnation à mort prononcée en 1989 contre Salman Rushdie par l’ayatollah Khomeini, le nom même","En 1989, l’ayatollah Khomeini a appelé à tuer Salman Rushdie ; en 2022, un homme a poignardé l’écrivain, qui a survécu et perdu un œil. Depuis 1989, le nom même"),
('105-la-controverse',"mais qu’il ne peut lui reprocher comme une faute personnelle.</p>\n","""mais qu’il ne peut lui reprocher comme une faute personnelle.</p>
<p>Deux reproches demandent un examen à part. Sur les antidouleurs, Robin Fox, directeur de la revue médicale britannique <i>The Lancet</i>, visita la maison de Calcutta et rapporta en 1994 que les sœurs n’avaient aucun antalgique fort, comme la morphine. Le fait est exact. Des spécialistes des soins palliatifs lui répondirent dans la même revue que les lois sur ces produits étaient très strictes en Inde. Une loi de 1985 y avait rendu la morphine si difficile à obtenir que même de grands hôpitaux n’en gardaient pas, et sa consommation dans le pays chuta de plus de 90 %.</p>
<p>Sur l’argent, le reproche est en partie fondé. Mère Teresa accepta plus d’un million de dollars de Charles Keating, un banquier américain condamné ensuite pour avoir trompé des milliers d’épargnants. En 1992, elle demanda pour lui la clémence du juge, en disant qu’elle ne savait rien de ses affaires. Un procureur lui répondit que cet argent avait été volé et lui proposa de le rendre ; il dit n’avoir pas reçu de réponse. À son biographe, Navin Chawla, elle expliquait que chacun a le droit de donner, et que Dieu seul peut juger celui qui donne. Cela dit pourquoi elle acceptait. Il reste que les épargnants trompés n’ont pas été entendus, et le controversiste peut le reconnaître sans mettre en doute la bonne foi de Mère Teresa.</p>
"""),
('32-l-eglise-a-l-epoque-moderne',"La rumeur accuse le père de l’avoir tué pour l’empêcher de se faire catholique. ","La rumeur accuse le père de l’avoir tué pour l’empêcher de se faire catholique. Jean Calas, qui a d’abord caché la vérité pour l’honneur de sa famille, déclare le 15 octobre qu’il a trouvé son fils pendu, et on ne le croit plus. "),
('33-l-eglise-contemporaine',"et tous les évêques du pays lui remettent leur démission. ","et tous les évêques du pays lui remettent leur démission. Il en accepte cinq dès le mois de juin, dont celle de l’évêque accusé. "),
('98-le-droit-canonique',"a démis de sa charge l’évêque d’un diocèse du Texas. ","a démis de sa charge l’évêque d’un diocèse du Texas. Une enquête, ordonnée en juin, avait examiné la conduite du diocèse ; on lui avait demandé de démissionner, et il avait refusé. ")]
V=lambda s:s.replace('\u00a0',' ').replace('\u202f',' '); T={}; J=[]
def N(x):
    for c in ';!?%': x=x.replace(' '+c,'\u202f'+c)
    return x.replace(' :','\u00a0:').replace('« ','«\u202f').replace(' »','\u202f»')
for f,a,b in L:
    s=T.setdefault(f,open(f'{D}/{f}.html',encoding='utf8').read()); v=V(s); n=v.count(a); assert n==1,(f,n,a); i=v.find(a)
    T[f]=s[:i]+N(b)+s[i+len(a):]; J.append(dict(fichier=f,avant=a,apres=b))
os.makedirs(H+'/poses/cours',exist_ok=True)
for f,s in T.items(): open(f'{H}/poses/cours/{f}.html','w',encoding='utf8').write(s)
json.dump(J,open(H+'/journal.json','w'),ensure_ascii=False,indent=1); print(len(J),'ajouts,',len(T),'cours')
