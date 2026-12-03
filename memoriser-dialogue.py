#!/usr/bin/env python3
"""Versets de base de Mémoriser pour le bloc « Dialogue et synthèse ».
Le texte de chaque verset est lu dans la Chérubin ; la note est écrite ici.
Un verset déjà présent dans un autre bloc garde exactement le même texte.
C'est le dernier bloc du parcours : ses catégories se placent à la fin des versets de base.
Usage : python3 memoriser-dialogue.py [chemin de memoriser.json à compléter]"""
import json, sys, re, unicodedata, glob

BIBLE = '/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/bible/cherubin'
BLOC = 'Dialogue et synthèse'

versets = {}
for f in glob.glob(BIBLE + '/*.txt'):
    for l in open(f, encoding='utf-8'):
        m = re.match(r'^(.+? \d+:\d+) (.*)$', l.rstrip('\n'))
        if m and not l.startswith('##'):
            versets[m.group(1)] = m.group(2)

def texte(ref):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', ref)
    livre, ch, a, b = m.group(1), m.group(2), int(m.group(3)), int(m.group(4) or m.group(3))
    return ' '.join(versets[f'{livre} {ch}:{v}'] for v in range(a, b + 1))

def ident(ref):
    s = unicodedata.normalize('NFD', ref.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return 'base-' + re.sub(r'[^a-z0-9]+', '-', s).strip('-')

CATEGORIES = [
 ('base-apologetique', 'L’apologétique', [
  ('1 Pierre 3:15', "Le mot traduit par « défendre » est en grec *apologia*, la plaidoirie de celui qu’on accuse, qui a donné son nom à l’apologétique. Pierre le demande à tous les baptisés, après leur avoir dit de sanctifier le Christ dans leur cœur : la défense de la foi naît de l’adoration."),
  ('1 Pierre 3:16', "Pierre fixe ici la manière de rendre raison de sa foi : avec douceur et respect. Le grec *prautès*, « douceur », désigne une force maîtrisée, et la manière dont vous répondez fait partie de votre réponse."),
  ('Actes 2:32', "Le jour de la Pentecôte, Pierre appuie son annonce sur le témoignage des apôtres, qui ont vu le Ressuscité et ont mangé et bu avec lui. La foi au Christ repose sur un fait attesté par des témoins."),
  ('Jean 13:35', "Jésus fait de l’amour entre ses disciples le signe qui les fera reconnaître. La vie des saints compte ainsi parmi les arguments les plus forts de l’apologétique, et les plus difficiles à réfuter."),
  ('Jean 6:44', "Les arguments montrent que croire est raisonnable, mais la foi elle-même est un don du Père, reçu librement. Le premier concile du Vatican condamne l’idée que les raisonnements humains produiraient nécessairement la foi (*Dei Filius*, chapitre 3, canon 5)."),
  ('Psaumes 19:2', "La beauté du monde parle de Dieu, et des conversions ont commencé par elle, comme celle de Paul Claudel à Notre-Dame de Paris, le jour de Noël 1886. Ce que la science découvre du ciel n’enlève rien à cette gloire, car Dieu est la cause de tout ce qui existe."),
  ('Ecclésiaste 3:11', "Dieu a mis dans le cœur de l’homme un désir que rien de fini ne comble. Saint Augustin le dit au début des *Confessions* : notre cœur est sans repos tant qu’il ne repose pas en Dieu."),
  ('Matthieu 7:16', "Jésus donne lui-même le critère pour juger une doctrine : ses fruits. Les scandales viennent de chrétiens qui n’ont pas vécu l’Évangile, et les saints de ceux qui l’ont vécu jusqu’au bout."),
 ]),
 ('base-oecumenisme', 'L’œcuménisme', [
  ('Jean 17:21', "L’unité des chrétiens est un don que Jésus demande au Père, et l’Église le demande avec lui. Le concile Vatican II fait de la conversion du cœur, de la sainteté de vie et de la prière pour l’unité « l’âme de tout l’œcuménisme » (*Unitatis redintegratio* 8)."),
  ('Éphésiens 4:3', "L’unité vient de l’Esprit Saint, et il revient aux chrétiens de la garder. L’Église catholique croit que cette unité n’a jamais été perdue, mais les hommes à qui ce don est confié peuvent le blesser."),
  ('1 Corinthiens 1:13', "À Corinthe, chacun se réclamait déjà d’un apôtre différent. Le concile Vatican II reprend la question de Paul pour dire que la division des chrétiens « s’oppose ouvertement à la volonté du Christ » (*Unitatis redintegratio* 1)."),
  ('1 Corinthiens 12:13', "Tous ceux qui ont reçu validement le baptême sont membres du même corps du Christ. Le concile Vatican II dit qu’ils se trouvent dans « une certaine communion, bien qu’imparfaite, avec l’Église catholique », qui les reconnaît comme des frères (*Unitatis redintegratio* 3)."),
  ('1 Jean 1:10', "Le concile Vatican II applique cette parole aux fautes contre l’unité. Les catholiques ont eu leur part dans les ruptures, et ils demandent pardon à Dieu et aux frères séparés (*Unitatis redintegratio* 7)."),
  ('Matthieu 5:23-24', "Le 7 décembre 1965, Paul VI et le patriarche Athénagoras s’appuient sur cette parole pour lever les excommunications échangées en 1054 entre Rome et Constantinople. Pour vous aussi, la réconciliation avec un frère passe avant l’offrande à l’autel."),
  ('Jean 10:16', "Jésus veut un seul troupeau sous un seul berger. L’œcuménisme catholique cherche la pleine communion de tous les baptisés dans l’unique Église du Christ, avec la même foi, les mêmes sacrements et le même gouvernement."),
 ]),
 ('base-dialogue-interreligieux', 'Le dialogue interreligieux', [
  ('Jean 1:9', "Le concile Vatican II dit que les autres religions « reflètent souvent un rayon de la vérité qui illumine tous les hommes » (*Nostra aetate* 2). Ce qu’elles ont de vrai vient de la lumière du Verbe, le Fils de Dieu, même chez ceux qui ne le connaissent pas."),
  ('Actes 14:17', "À Lystre, Paul dit à des païens que Dieu ne les a jamais laissés sans témoignage : ses bienfaits leur parlaient déjà de lui. L’Église voit dans le sens religieux des peuples une trace de ce témoignage et une préparation à l’Évangile."),
  ('Jean 14:6', "*Nostra aetate* cite cette parole juste après avoir reconnu ce qui est vrai dans les autres religions. L’Église regarde avec respect ce qu’elles enseignent, et elle est tenue d’annoncer sans cesse le Christ, seul chemin vers le Père (*Nostra aetate* 2)."),
  ('Jean 4:22', "Jésus, juif lui-même, dit à la Samaritaine que le salut vient des Juifs : d’Israël viennent les Écritures, les promesses et le Messie. Le peuple juif n’est donc pas pour l’Église une religion parmi d’autres."),
  ('Romains 11:18', "Paul compare Israël à un olivier sur lequel les chrétiens venus des nations ont été greffés. Le concile Vatican II reprend l’image : l’Église « se nourrit de la racine de l’olivier franc », si bien qu’aucun chrétien n’a de raison de mépriser le peuple juif (*Nostra aetate* 4)."),
  ('Romains 11:29', "La plupart des Juifs n’ont pas reçu l’Évangile, et Dieu n’a pas pour autant repris son élection. Le concile Vatican II le dit avec Paul : les Juifs restent très chers à Dieu, « dont les dons et l’appel sont sans repentance » (*Nostra aetate* 4)."),
  ('Éphésiens 2:14', "Le concile Vatican II cite ce verset en parlant des Juifs et des chrétiens : « le Christ, notre paix, a réconcilié les Juifs et les Gentils par sa croix et en lui-même, des deux, a fait un seul » (*Nostra aetate* 4)."),
  ('Actes 17:23', "À Athènes, Paul part de ce que ses auditeurs cherchent pour leur annoncer ce qu’ils ignorent. Le dialogue avec les autres religions et l’annonce du Christ vont ainsi ensemble : l’Église écoute, apprend des autres et témoigne de sa foi sans contrainte."),
 ]),
 ('base-synthese', 'La synthèse', [
  ('Jean 17:3', "La foi est faite pour la vie éternelle, et Jésus dit en quoi elle consiste : connaître le Père et celui qu’il a envoyé. Ce que vous croyez maintenant sans le voir, vous le verrez alors face à face."),
  ('1 Corinthiens 12:3', "Même la plus simple confession de foi suppose l’action de Dieu en celui qui la prononce. La foi est votre réponse libre, et elle est d’abord un don de l’Esprit Saint."),
  ('1 Corinthiens 3:11', "Toutes les vérités révélées se croient de la même foi, mais elles n’ont pas toutes le même lien avec le fondement de la foi chrétienne : le concile Vatican II parle d’une « hiérarchie des vérités » (*Unitatis redintegratio* 11). Ce fondement est le Christ, en qui Dieu Père, Fils et Esprit Saint se révèle et se donne."),
  ('Éphésiens 1:10', "Le dessein de Dieu rassemble toute l’histoire dans le Christ. Selon le concile Vatican II, l’Église croit que « la clé, le centre et la fin de toute histoire humaine » se trouve en son Seigneur et Maître (*Gaudium et spes* 10)."),
  ('Romains 12:1', "Paul appelle à faire de toute sa vie une offrande à Dieu, en réponse à sa miséricorde. Le culte rendu à Dieu s’étend ainsi à votre travail et à votre famille."),
  ('1 Jean 4:19', "Dans la morale chrétienne, l’homme agit parce que Dieu l’a aimé le premier. Changer de vie est la réponse de celui qui est déjà aimé."),
  ('Psaumes 78:3-4', "Israël transmettait sa foi en racontant aux enfants les merveilles de Dieu. Le concile Vatican II demande aux parents d’être, au foyer, « par la parole et par l’exemple », les premiers hérauts de la foi pour leurs enfants (*Lumen gentium* 11)."),
  ('1 Corinthiens 15:28', "Paul décrit le terme de l’histoire du salut, la communion parfaite où Dieu sera tout en tous. Le Catéchisme le dit à sa manière : la fin ultime de toute l’œuvre de Dieu est l’entrée des créatures dans l’unité parfaite de la Trinité (n. 260)."),
 ]),
]

def typo(s):
    s = re.sub(r' ([:;!?»])', ' \\1', s)
    return re.sub(r'« ', '« ', s)

def categories(existants):
    out = []
    for cid, nom, vs in CATEGORIES:
        vv = []
        for r, n in vs:
            i = ident(r)
            vv.append({'id': i, 'fr': {'ref': r, 'text': existants.get(i) or texte(r)}, 'note': typo(n)})
        out.append({'id': cid, 'name': {'fr': nom}, 'bloc': BLOC, 'kind': 'v', 'verses': vv})
    return out

if __name__ == '__main__':
    p = sys.argv[1] if len(sys.argv) > 1 else None
    d = json.load(open(p)) if p else {'categories': []}
    ids = {cid for cid, _, _ in CATEGORIES}
    reste = [c for c in d['categories'] if c['id'] not in ids]
    existants = {v['id']: v['fr']['text'] for c in reste for v in c['verses']}
    cats = categories(existants)
    if not p:
        print(json.dumps(cats, ensure_ascii=False, indent=1)[:3000]); sys.exit()
    d['categories'] = reste + cats
    json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1)
    open(p, 'a').write('\n')
    print('ajouté', sum(len(c['verses']) for c in cats), 'versets dans', len(cats), 'catégories')
