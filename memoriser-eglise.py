#!/usr/bin/env python3
"""Versets de base de Mémoriser pour le bloc « L’Église et la Vierge Marie ».
Le texte de chaque verset est lu dans la Chérubin ; la note est écrite ici.
Un verset déjà présent dans un autre bloc garde exactement le même texte.
Les catégories se placent avant le bloc « La liturgie et les sacrements », dans l'ordre du parcours.
Usage : python3 memoriser-eglise.py [chemin de memoriser.json à compléter]"""
import json, sys, re, unicodedata, glob

BIBLE = '/root/.claude/skills/synced/0ecbfa39-bf16-4489-b54b-5c2efbbd424c_4e9301a7-4fe1-44a2-b731-c02e9c9e697f/bible/cherubin'
BLOC = 'L’Église et la Vierge Marie'
AVANT = 'La liturgie et les sacrements'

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
 ('base-mystere-eglise', 'Le mystère de l’Église', [
  ('Colossiens 1:18', "Paul compare l’Église à un corps dont le Christ est la tête. Elle reçoit de lui sa vie et son unité, comme le corps les reçoit de la tête (Catéchisme 792)."),
  ('1 Corinthiens 12:27', "Paul l’écrit à tous les baptisés de Corinthe, et il vous le dit aussi : chacun est membre du corps du Christ, à sa place et avec ses dons. Le concile Vatican II reprend ce verset pour décrire l’Église entière (*Lumen gentium* 7)."),
  ('Actes 9:4', "Saul pourchasse les chrétiens, et Jésus lui demande pourquoi il le persécute, lui. Le Christ fait un avec son Église, la tête avec ses membres, ce que saint Augustin appelait le « Christ total » (Catéchisme 795)."),
  ('1 Corinthiens 10:16-17', "Ceux qui communient au pain unique deviennent un seul corps, et le Catéchisme le résume ainsi : « l’Eucharistie fait l’Église » (n. 1396)."),
  ('1 Timothée 3:15', "Paul appelle l’Église la maison de Dieu, où vit sa famille, une des images bibliques que le Catéchisme rassemble (n. 756). Il ajoute qu’elle porte la vérité comme une colonne porte un édifice."),
 ]),
 ('base-notes-eglise', 'Les notes de l’Église', [
  ('Jean 17:21', "La veille de sa mort, Jésus prie pour l’unité de ses disciples et la lie à la foi du monde. Le concile Vatican II en tire que la division des chrétiens est un scandale pour le monde et fait obstacle à l’annonce de l’Évangile (*Unitatis redintegratio* 1)."),
  ('Éphésiens 4:5', "Paul nomme ce qui unit les chrétiens au même Seigneur. Le Catéchisme range la profession d’une seule foi et la célébration des mêmes sacrements parmi les liens visibles de l’unité de l’Église (n. 815)."),
  ('Éphésiens 5:25-27', "Le concile Vatican II cite ce passage pour dire l’Église « indéfectiblement sainte » (*Lumen gentium* 39). Sa sainteté lui vient du Christ, qui s’est livré pour elle, et elle la garde alors même qu’elle compte des pécheurs dans son sein."),
  ('Matthieu 28:19-20', "Le mot « catholique » vient du grec *katholikos*, « universel ». Ce verset en donne les deux sens que retient le Catéchisme : l’Église est envoyée à toutes les nations, et le Christ, présent en elle jusqu’à la fin du monde, lui donne tous les moyens du salut (n. 830-831)."),
  ('Éphésiens 2:20', "Quand vous dites au Credo l’Église « apostolique », vous dites d’abord cela : elle est bâtie sur les apôtres choisis par le Christ et sur leur témoignage (Catéchisme 857). Le Christ en reste la pierre d’angle, qui tient tout l’édifice."),
 ]),
 ('base-hierarchie', 'La constitution hiérarchique de l’Église', [
  ('Matthieu 16:18', "Le Christ bâtit son Église sur Pierre, et cette charge passe à ses successeurs, les évêques de Rome (Catéchisme 881-882). Sa promesse assure que l’Église durera jusqu’à la fin des temps."),
  ('Luc 22:32', "Jésus prie pour la foi de Pierre et le charge d’affermir ses frères. C’est la mission du pape envers les autres évêques et tous les fidèles : les garder dans la même foi."),
  ('Jean 21:17', "Pierre avait renié Jésus trois fois ; trois fois, il lui redit son attachement, et Jésus lui confie ses brebis. Le pape tient de là sa charge de pasteur de toute l’Église."),
  ('Luc 10:16', "Le Christ parle par ceux qu’il envoie. Le concile Vatican II applique ce verset aux évêques, successeurs des apôtres : qui les écoute écoute le Christ (*Lumen gentium* 20)."),
  ('Actes 20:28', "Paul rappelle aux anciens d’Éphèse que l’Esprit Saint les a établis « gardiens » du troupeau, en grec *episkopoi*, le mot qui a donné « évêque ». L’Église qu’ils gardent appartient au Christ, qui l’a acquise par son sang."),
  ('2 Corinthiens 5:20', "Paul se dit ambassadeur du Christ : par sa voix, c’est Dieu qui appelle à la réconciliation. Le Catéchisme cite ce passage pour le ministère du pardon, que le Christ a confié aux apôtres et à leurs successeurs (n. 1442)."),
  ('Luc 22:26', "Au soir de la Cène, les Douze se disputent la première place, et Jésus leur répond par ce verset. Dans l’Église, l’autorité se reçoit pour servir, et le pape porte le titre de « serviteur des serviteurs de Dieu »."),
 ]),
 ('base-laics-consacres', 'Laïcs et vie consacrée', [
  ('1 Pierre 2:9', "Vous avez reçu ces titres à votre baptême. Le sacerdoce commun des baptisés et le sacerdoce ministériel des prêtres diffèrent par nature, et pas seulement par degré, mais chacun participe à l’unique sacerdoce du Christ (*Lumen gentium* 10)."),
  ('Matthieu 5:16', "Le concile Vatican II attend des laïcs qu’ils fassent connaître le Christ d’abord par le témoignage de leur vie (*Lumen gentium* 31). Cette lumière brille là où vous vivez, dans votre famille comme dans votre travail."),
  ('Matthieu 13:33', "Le levain se perd dans la pâte et la fait lever tout entière. Le concile Vatican II reprend l’image pour les laïcs, appelés à sanctifier le monde de l’intérieur, « à la façon d’un ferment » (*Lumen gentium* 31)."),
  ('Matthieu 19:21', "Jésus invite ce jeune homme à quitter ses biens pour le suivre. L’Église y voit le conseil de pauvreté, que les religieux s’engagent à vivre avec la chasteté et l’obéissance (Catéchisme 915)."),
  ('Matthieu 19:12', "Jésus parle de ceux qui renoncent au mariage « à cause du royaume des cieux », et il prévient que tous ne le comprennent pas. L’Église y fonde le célibat consacré, un don que Dieu fait à certains pour qu’ils se donnent à lui d’un cœur sans partage (Catéchisme 1579 et 1618)."),
 ]),
 ('base-eglise-salut', 'L’Église et le salut', [
  ('Actes 4:12', "Pierre le dit devant le Sanhédrin, le grand conseil de Jérusalem. Le Christ est l’unique Sauveur, et tout homme sauvé l’est par lui, même s’il ne le connaît pas."),
  ('1 Timothée 2:4', "La formule « Hors de l’Église, point de salut » se lit à la lumière de ce verset. Tout salut vient du Christ par l’Église, et Dieu l’offre aussi à ceux qui l’ignorent sans faute de leur part (Catéchisme 846-848)."),
  ('Marc 16:15-16', "Le Christ envoie annoncer l’Évangile à toute la création et lie le salut à la foi et au baptême. Le concile Vatican II en tire que l’Église, où l’on entre par le baptême, est nécessaire au salut (*Lumen gentium* 14)."),
  ('Actes 10:34-35', "Pierre le comprend chez Corneille, un centurion romain : en toute nation, Dieu accueille celui qui le craint et pratique la justice. Le concile Vatican II ouvre sur ce verset son chapitre sur le peuple de Dieu (*Lumen gentium* 9)."),
  ('Hébreux 11:6', "Personne ne plaît à Dieu sans la foi. Le concile Vatican II ajoute que Dieu peut y conduire, par des voies connues de lui, ceux qui ignorent l’Évangile sans faute de leur part, et que l’Église garde le devoir de l’annoncer à tous (*Ad gentes* 7)."),
 ]),
 ('base-communion-saints', 'La communion des saints et le culte des saints', [
  ('Hébreux 12:1', "Ces témoins sont les croyants de l’Ancien Testament, d’Abel aux prophètes, dont la lettre aux Hébreux vient de faire l’éloge. Les saints qui vous ont précédés vous entourent ainsi et prennent soin de ceux qui sont encore sur la terre (Catéchisme 2683)."),
  ('1 Corinthiens 12:26', "Dans la communion des saints, le moindre de vos actes fait par amour profite à tous, et tout péché nuit à tous (Catéchisme 953)."),
  ('Jacques 5:16', "La prière d’un juste a de la force auprès de Dieu, et les saints sont des justes arrivés auprès de lui. Ils intercèdent pour nous par le Christ, l’unique médiateur (Catéchisme 956)."),
  ('Apocalypse 5:8', "Dans le ciel, les Anciens présentent à l’Agneau les prières des saints, c’est-à-dire des fidèles. Ceux qui sont auprès de Dieu portent jusqu’à lui la prière de ceux qui sont encore en chemin."),
  ('Matthieu 4:10', "L’adoration, que la tradition appelle latrie, revient à Dieu seul. Les saints reçoivent un culte de vénération, la dulie, et la Vierge Marie une vénération plus haute, l’hyperdulie."),
  ('Luc 20:38', "Jésus parle d’Abraham, d’Isaac et de Jacob, morts depuis des siècles : ils vivent pour Dieu. C’est pourquoi la mort ne rompt pas le lien entre les fidèles de la terre et ceux qui se sont endormis dans le Christ (Catéchisme 955)."),
 ]),
 ('base-marie-mere-dieu', 'Marie, Mère de Dieu', [
  ('Luc 1:35', "Jésus est conçu par l’œuvre de l’Esprit Saint, sans père humain. Le Catéchisme en tire qu’il n’a que Dieu pour Père et que l’Incarnation vient de la seule initiative de Dieu (n. 503)."),
  ('Luc 1:38', "Marie donne à Dieu le consentement de sa foi, et vous redites sa réponse à chaque Angélus. Le concile Vatican II dit qu’elle a ainsi coopéré au salut par sa libre foi et son obéissance (*Lumen gentium* 56)."),
  ('Luc 1:43', "Remplie de l’Esprit Saint, Élisabeth salue Marie comme la mère de son Seigneur, avant même la naissance de Jésus. Marie est mère d’une seule personne, le Fils de Dieu fait homme : c’est pourquoi l’Église l’appelle Mère de Dieu (Catéchisme 495)."),
  ('Luc 1:45', "Élisabeth loue Marie pour sa foi. Selon le Catéchisme, Marie a vécu l’obéissance de la foi de la façon la plus parfaite, et sa foi n’a pas vacillé, même au pied de la croix (n. 148-149)."),
  ('Galates 4:4-5', "C’est le seul passage des lettres de Paul où paraît la mère de Jésus, sans que son nom soit dit. Le Fils éternel naît d’une femme, si bien que cette femme est vraiment Mère de Dieu."),
  ('Matthieu 1:23', "Matthieu lit dans la prophétie d’Isaïe la conception virginale de Jésus. L’Église confesse Marie toujours vierge, avant, pendant et après la naissance de son Fils (Catéchisme 499)."),
 ]),
 ('base-immaculee-assomption', 'Immaculée Conception et Assomption', [
  ('Genèse 3:15', "Pie IX s’appuie sur ce verset dans la bulle *Ineffabilis Deus* (1854), qui définit l’Immaculée Conception. L’hostilité entre la femme et le serpent est totale : Marie n’a jamais été sous son pouvoir, pas même un instant."),
  ('Luc 1:28', "L’ange salue Marie d’un nom nouveau, « comblée de grâce », en grec *kecharitômenè*. L’Église y lit qu’elle a été remplie de grâce dès le premier instant de sa conception (Catéchisme 490-491)."),
  ('Luc 1:47', "Marie appelle Dieu son Sauveur, car elle aussi a été rachetée. Préservée de tout péché, elle l’a été « en vue des mérites de Jésus-Christ, Sauveur du genre humain », dit Pie IX dans la définition de 1854."),
  ('Luc 1:49', "L’Église lit le Magnificat à la messe du 15 août. Parmi les grandes choses que Dieu a faites pour Marie, l’Assomption est la dernière : au terme de sa vie terrestre, elle est élevée en corps et en âme à la gloire du ciel."),
  ('Apocalypse 12:1', "Ce verset est lu à la messe du jour de l’Assomption. L’Église voit dans cette femme Marie élevée dans la gloire, et en elle l’image de l’Église elle-même."),
 ]),
 ('base-marie-eglise', 'Marie dans l’Église', [
  ('Jean 19:26-27', "Du haut de la croix, Jésus donne sa mère au disciple qu’il aimait, et en lui à tous ses disciples. L’Église y lit la maternité spirituelle de Marie envers chacun de vous (Catéchisme 964)."),
  ('Actes 1:14', "Marie prie avec les apôtres en attendant l’Esprit Saint. Le concile Vatican II la montre ainsi au cœur de l’Église naissante, implorant le don de l’Esprit (*Lumen gentium* 59)."),
  ('Luc 2:35', "Siméon annonce à Marie l’épée de douleur. Au pied de la croix, elle s’unit au sacrifice de son Fils et coopère d’une manière unique à l’œuvre du salut (*Lumen gentium* 58 et 61)."),
  ('1 Timothée 2:5-6', "Le Christ est l’unique médiateur. Le concile Vatican II précise que le rôle maternel de Marie ne diminue en rien cette médiation unique et qu’il « en manifeste au contraire la vertu » (*Lumen gentium* 60)."),
  ('Jean 2:5', "Ce sont les dernières paroles de Marie que rapportent les Évangiles, et elles vous sont adressées aussi : Marie conduit toujours à son Fils."),
  ('Luc 1:48', "Marie annonce elle-même la louange que lui rendront toutes les générations. Le concile Vatican II cite ce verset pour fonder le culte que l’Église lui rend (*Lumen gentium* 66)."),
  ('Luc 1:42', "Élisabeth bénit Marie et l’enfant qu’elle porte. Vous dites ses paroles après celles de l’ange dans chaque *Je vous salue Marie*."),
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
    pos = next((k for k, c in enumerate(reste) if c.get('bloc') == AVANT), len(reste))
    d['categories'] = reste[:pos] + cats + reste[pos:]
    json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1)
    open(p, 'a').write('\n')
    print('ajouté', sum(len(c['verses']) for c in cats), 'versets dans', len(cats), 'catégories')
