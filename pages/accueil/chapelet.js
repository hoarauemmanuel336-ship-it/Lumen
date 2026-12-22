  /* ── l'Angélus, ou la Reine du ciel au Temps pascal ──
     Un appui sur son nom, sur la frise de la journée, ouvre la prière en
     pleine page, comme une lecture : ce qu'elle est et quand on la dit,
     puis son texte entier, celui en usage dans l'Église de France, pour
     la dire sur place. */
  var AVE = 'Je vous salue, Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni. Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l’heure de notre mort. Amen.';
  var PRIERES = {
    angelus: {
      titre: 'L’Angélus',
      intro: 'L’Angélus fait mémoire de l’Incarnation : l’annonce de l’ange à Marie et le Fils de Dieu fait homme. On le dit trois fois par jour, le matin, à midi et le soir, traditionnellement au son des cloches. Son nom vient de son premier mot en latin, *Angelus*, « l’ange ». Les lignes marquées ℣, les versets, sont dites par celui qui mène la prière, et celles marquées ℟, les répons, par tous ; seul, on les dit à la suite.',
      texte: [['v', 'L’ange du Seigneur apporta l’annonce à Marie,'], ['r', 'Et elle conçut du Saint-Esprit.'], ['ave'],
        ['v', 'Voici la servante du Seigneur,'], ['r', 'Qu’il me soit fait selon ta parole.'], ['ave'],
        ['v', 'Et le Verbe s’est fait chair,'], ['r', 'Et il a habité parmi nous.'], ['ave'],
        ['v', 'Priez pour nous, sainte Mère de Dieu,'], ['r', 'Afin que nous soyons rendus dignes des promesses du Christ.'],
        ['or', 'Prions. Que ta grâce, Seigneur notre Père, se répande en nos cœurs : par le message de l’ange, tu nous as fait connaître l’incarnation de ton Fils bien-aimé ; conduis-nous, par sa passion et par sa croix, jusqu’à la gloire de la résurrection. Par Jésus, le Christ, notre Seigneur. Amen.']]
    },
    regina: {
      titre: 'Reine du ciel',
      intro: 'Au Temps pascal, de Pâques à la Pentecôte, cette prière de joie pour la Résurrection remplace l’Angélus, le matin, à midi et le soir. En latin, elle commence par *Regina caeli*, « Reine du ciel ». Les lignes marquées ℣, les versets, sont dites par celui qui mène la prière, et celles marquées ℟, les répons, par tous ; seul, on les dit à la suite.',
      texte: [['l', 'Reine du ciel, réjouis-toi, alléluia !'], ['l', 'Car celui que tu as mérité de porter, alléluia !'], ['l', 'Est ressuscité comme il l’avait dit, alléluia !'], ['l', 'Prie Dieu pour nous, alléluia !'],
        ['v', 'Sois heureuse et réjouis-toi, Vierge Marie, alléluia !'], ['r', 'Car le Seigneur est vraiment ressuscité, alléluia !'],
        ['or', 'Prions. Dieu qui as donné la joie au monde par la résurrection de ton Fils, notre Seigneur Jésus Christ, accorde-nous, par sa Mère, la Vierge Marie, de parvenir aux joies de la vie éternelle. Par le Christ, notre Seigneur. Amen.']]
    }
  };
  function ouvrePriere(pascal) {
    var p = PRIERES[pascal ? 'regina' : 'angelus'], f = fenLecture(), c = f.querySelector('.lect-corps');
    f.classList.remove('grand', 'chapelet', 'aide');
    f.querySelector('.lect-nav').innerHTML = '';
    f.querySelector('.lect-titre').textContent = p.titre;
    f.querySelector('.lect-vv').textContent = 'matin, midi et soir';
    var em = function (s) { return esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>'); };
    /* les signes ℣ et ℟, usuels dans les livres de prière, s'expliquent dans
       la présentation de la prière */
    var h = '<p class="pg-chapeau">' + em(p.intro) + '</p>', n = 0;
    /* les trois versets de l'Angélus portent un chiffre romain ; le verset
       qui précède l'oraison n'en a pas */
    p.texte.forEach(function (x, i) {
      if (x[0] === 'v') h += p.texte[i + 2] && p.texte[i + 2][0] === 'ave' ? '<p class="pg-rom">' + ROM_PS[n++] + '</p>' : '<div class="pr-blanc"></div>';
      if (x[0] === 'ave') h += '<p class="pr-ave">' + esc(AVE) + '</p>';
      else if (x[0] === 'or') h += sect('Prions') + '<p class="pg-p">' + esc(x[1].replace(/^Prions\. /, '')) + '</p>';
      else h += '<p class="pr-l">' + (x[0] === 'l' ? '' : '<span class="pr-m">' + (x[0] === 'v' ? '℣' : '℟') + '</span>') + esc(x[1]) + '</p>';
    });
    c.innerHTML = h;
    f.querySelector('.lect-source').textContent = 'Texte en usage dans l’Église de France.';
    montreFen(f);
  }
  /* ── le chapelet ──
     Les quatre séries de mystères, chacune avec les jours où on la prie, ce
     qu'elle contemple, et ses cinq mystères : leur nom, le passage de
     l'Évangile qui les raconte (qu'un toucher ouvre dans l'onglet Bible) et
     plusieurs versets pris dans ce récit, cités mot pour mot depuis la
     Chérubin ; le site en montre un par jour, à tour de rôle (Emmanuel :
     « il faudra changer de temps en temps »), le même toute la journée
     (versetDuJour). La répartition des séries dans la semaine est celle que
     propose saint Jean-Paul II (Rosarium Virginis Mariae, 38). */
  var CHAPELET = {
    joyeux: {
      jours: "Le lundi et le samedi", dit: "L’enfance de Jésus, de l’annonce de l’ange à Marie jusqu’au jour où ses parents le retrouvent au Temple.",
      m: [
        ["L’Annonciation", "Luc 1:26-38", [["Marie dit alors : “Voici la servante du Seigneur ; qu’il m’advienne selon ta parole.” Et l’ange la quitta.", "Luc 1:38"], ["L’ange entra chez elle et lui dit : “Réjouis-toi, comblée de grâce : le Seigneur est avec toi.”", "Luc 1:28"], ["Voici que tu concevras dans ton sein et enfanteras un fils, et tu lui donneras le nom de Jésus.", "Luc 1:31"], ["Le sixième mois, l’ange Gabriel fut envoyé par Dieu dans une ville de Galilée appelée Nazareth, auprès d’une vierge accordée en mariage à un homme de la maison de David, nommé Joseph ; et le nom de la vierge était Marie.", "Luc 1:26-27"]]],
        ["La Visitation", "Luc 1:39-56", [["Comment m’est-il donné que la mère de mon Seigneur vienne jusqu’à moi ?", "Luc 1:43"], ["Or, quand Élisabeth entendit la salutation de Marie, l’enfant tressaillit dans son sein, et Élisabeth fut remplie de l’Esprit Saint.", "Luc 1:41"], ["En ces jours-là, Marie partit et se rendit en hâte vers la région montagneuse, dans une ville de Juda. Elle entra chez Zacharie et salua Élisabeth.", "Luc 1:39-40"]]],
        ["La Nativité", "Luc 2:1-20", [["Or, pendant qu’ils étaient là, arriva le jour où elle devait enfanter, et elle mit au monde son fils premier-né. Elle l’enveloppa de langes et le coucha dans une mangeoire, car il n’y avait pas de place pour eux dans la salle des hôtes.", "Luc 2:6-7"], ["“Gloire à Dieu au plus haut des cieux, et paix sur la terre aux hommes qu’il aime !”", "Luc 2:14"], ["Et le Verbe s’est fait chair, il a dressé sa tente parmi nous, et nous avons contemplé sa gloire, la gloire qu’il tient du Père comme Fils unique, plein de grâce et de vérité.", "Jean 1:14"], ["Quant à Marie, elle gardait tous ces événements et les méditait dans son cœur.", "Luc 2:19"]]],
        ["La Présentation de Jésus au Temple", "Luc 2:22-40", [["“Maintenant, ô Maître souverain, tu laisses ton serviteur s’en aller en paix, selon ta parole, car mes yeux ont vu ton salut, que tu as préparé à la face de tous les peuples : lumière pour éclairer les nations, et gloire d’Israël, ton peuple.”", "Luc 2:29-32"], ["Siméon les bénit et dit à Marie, sa mère : “Voici que cet enfant est établi pour la chute et le relèvement de beaucoup en Israël, et pour être un signe de contradiction, et toi-même, une épée te transpercera l’âme, afin que soient dévoilées les pensées de bien des cœurs.”", "Luc 2:34-35"], ["Or il y avait à Jérusalem un homme du nom de Siméon. C’était un homme juste et pieux, qui attendait la consolation d’Israël, et l’Esprit Saint était sur lui.", "Luc 2:25"], ["Puis, quand arriva le temps de leur purification, selon la Loi de Moïse, ils portèrent l’enfant à Jérusalem pour le présenter au Seigneur, comme il est écrit dans la Loi du Seigneur : “Tout garçon, premier fruit du sein maternel, sera consacré au Seigneur.”", "Luc 2:22-23"]]],
        ["Le Recouvrement de Jésus au Temple", "Luc 2:41-52", [["Il leur répondit : “Pourquoi me cherchiez-vous ? Ne saviez-vous pas qu’il me faut être chez mon Père ?”", "Luc 2:49"], ["C’est au bout de trois jours qu’ils le trouvèrent dans le Temple, assis au milieu des maîtres, à les écouter et à les interroger.", "Luc 2:46"], ["Il descendit alors avec eux et revint à Nazareth, et il leur était soumis. Sa mère gardait tous ces événements dans son cœur.", "Luc 2:51"], ["Et Jésus grandissait en sagesse, en taille et en grâce, devant Dieu et devant les hommes.", "Luc 2:52"]]]]
    },
    lumineux: {
      jours: "Le jeudi", dit: "La vie publique de Jésus, de son baptême au dernier repas avec ses disciples. Saint Jean-Paul II a ajouté ces mystères en 2002.",
      m: [
        ["Le Baptême de Jésus au Jourdain", "Matthieu 3:13-17", [["Et voici qu’une voix venue des cieux disait : “Celui-ci est mon Fils bien-aimé, en qui je me complais.”", "Matthieu 3:17"], ["Une fois baptisé, Jésus remonta aussitôt de l’eau ; et voici que les cieux s’ouvrirent pour lui : il vit l’Esprit de Dieu descendre comme une colombe et venir sur lui.", "Matthieu 3:16"], ["Mais Jésus lui répondit : “Laisse faire pour l’instant, car il convient que nous accomplissions ainsi toute justice.” Alors Jean le laisse faire.", "Matthieu 3:15"], ["Alors, de la Galilée, Jésus vient au Jourdain, vers Jean, pour se faire baptiser par lui.", "Matthieu 3:13"]]],
        ["Les noces de Cana", "Jean 2:1-12", [["Sa mère dit aux serviteurs : “Faites tout ce qu’il vous dira.”", "Jean 2:5"], ["Or, le vin vint à manquer. La mère de Jésus lui dit : “Ils n’ont plus de vin.”", "Jean 2:3"], ["Tel fut, à Cana de Galilée, le premier des signes accomplis par Jésus. Il manifesta ainsi sa gloire, et ses disciples crurent en lui.", "Jean 2:11"], ["Jésus dit aux serviteurs : “Remplissez d’eau ces jarres.” Et ils les remplirent jusqu’au bord.", "Jean 2:7"]]],
        ["L’annonce du Royaume de Dieu", "Marc 1:14-15", [["Il disait : “Le temps est accompli, et le règne de Dieu s’est approché. Convertissez-vous et croyez à l’Évangile.”", "Marc 1:15"], ["À partir de ce moment, Jésus se mit à proclamer : “Convertissez-vous, car le royaume des Cieux s’est approché.”", "Matthieu 4:17"], ["Après que Jean eut été livré, Jésus vint en Galilée proclamer la Bonne Nouvelle de Dieu.", "Marc 1:14"]]],
        ["La Transfiguration", "Luc 9:28-36", [["De la nuée vint une voix : “Celui-ci est mon Fils, l’Élu : écoutez-le !”", "Luc 9:35"], ["Pendant qu’il priait, l’aspect de son visage devint autre, et son vêtement devint d’une blancheur étincelante.", "Luc 9:29"], ["Environ huit jours après ces paroles, Jésus prit avec lui Pierre, Jean et Jacques, et il gravit la montagne pour prier.", "Luc 9:28"], ["Il fut transfiguré devant eux : son visage resplendit comme le soleil, et ses vêtements devinrent blancs comme la lumière.", "Matthieu 17:2"]]],
        ["L’institution de l’Eucharistie", "Luc 22:14-20", [["Puis il prit du pain, rendit grâce, le rompit et le leur donna, en disant : “Ceci est mon corps, donné pour vous. Faites cela en mémoire de moi.”", "Luc 22:19"], ["Il leur dit : “J’ai désiré d’un grand désir manger cette Pâque avec vous avant de souffrir. Car, je vous le dis, je ne la mangerai pas avant qu’elle soit accomplie dans le règne de Dieu.”", "Luc 22:15-16"], ["Quand l’heure fut venue, Jésus se mit à table, et les Apôtres avec lui.", "Luc 22:14"]]]]
    },
    douloureux: {
      jours: "Le mardi et le vendredi", dit: "La Passion de Jésus, de son agonie au jardin des Oliviers à sa mort sur la croix.",
      m: [
        ["L’agonie de Jésus au jardin des Oliviers", "Luc 22:39-46", [["“Père, si tu le veux, éloigne de moi cette coupe. Pourtant, que ce ne soit pas ma volonté qui se fasse, mais la tienne.”", "Luc 22:42"], ["Saisi d’angoisse, il priait avec plus d’insistance, et sa sueur devint comme des gouttes de sang qui tombaient à terre.", "Luc 22:44"], ["Alors, du ciel, lui apparut un ange qui le fortifiait.", "Luc 22:43"], ["Il leur dit alors : “Mon âme est triste à en mourir. Restez ici et veillez avec moi.”", "Matthieu 26:38"]]],
        ["La flagellation", "Marc 15:6-15", [["Alors Pilate fit prendre Jésus et le fit flageller.", "Jean 19:1"], ["Pilate, voulant contenter la foule, leur relâcha Barabbas ; et, après avoir fait flageller Jésus, il le livra pour qu’il soit crucifié.", "Marc 15:15"], ["Mais lui, il a été transpercé à cause de nos révoltes, broyé à cause de nos fautes ; le châtiment qui nous rend la paix est tombé sur lui, et c’est par ses blessures que nous sommes guéris.", "Isaïe 53:5"]]],
        ["Le couronnement d’épines", "Matthieu 27:27-31", [["Ils tressèrent une couronne d’épines, la posèrent sur sa tête et lui mirent un roseau dans la main droite. Puis, s’agenouillant devant lui, ils se moquaient : “Salut, roi des Juifs !”", "Matthieu 27:29"], ["Jésus sortit donc, portant la couronne d’épines et le manteau de pourpre. Et Pilate leur dit : “Voici l’homme.”", "Jean 19:5"], ["Ils le revêtirent d’un manteau de pourpre, tressèrent une couronne d’épines et la lui mirent.", "Marc 15:17"]]],
        ["Le portement de la croix", "Luc 23:26-32", [["Portant lui-même sa croix, il sortit vers le lieu dit du Crâne, appelé en hébreu Golgotha.", "Jean 19:17"], ["Comme ils l’emmenaient, ils se saisirent d’un certain Simon de Cyrène, qui revenait des champs, et le chargèrent de la croix pour qu’il la porte derrière Jésus.", "Luc 23:26"], ["Une grande foule du peuple le suivait, et des femmes qui se frappaient la poitrine et se lamentaient sur lui.", "Luc 23:27"]]],
        ["La crucifixion et la mort de Jésus", "Luc 23:33-46", [["Alors Jésus s’écria d’une voix forte : “Père, en tes mains je remets mon esprit.” Et sur ces mots, il rendit le dernier souffle.", "Luc 23:46"], ["Jésus disait : “Père, pardonne-leur, car ils ne savent pas ce qu’ils font.” Puis ils se partagèrent ses vêtements en les tirant au sort.", "Luc 23:34"], ["Quand il eut pris le vinaigre, Jésus dit : “Tout est accompli.” Puis, inclinant la tête, il remit l’esprit.", "Jean 19:30"], ["Voyant sa mère, et près d’elle le disciple qu’il aimait, Jésus dit à sa mère : “Femme, voici ton fils.” Puis il dit au disciple : “Voici ta mère.” Et à partir de cette heure-là, le disciple la prit chez lui.", "Jean 19:26-27"], ["Et il disait : “Jésus, souviens-toi de moi quand tu viendras dans ton royaume.” Jésus lui répondit : “Amen, je te le dis : aujourd’hui, avec moi, tu seras dans le paradis.”", "Luc 23:42-43"]]]]
    },
    glorieux: {
      jours: "Le mercredi et le dimanche", dit: "La Résurrection de Jésus, le don de l’Esprit Saint et la gloire de sa Mère.",
      m: [
        ["La Résurrection", "Matthieu 28:1-10", [["Il n’est pas ici, car il est ressuscité, comme il l’avait dit. Venez voir l’endroit où il reposait.", "Matthieu 28:6"], ["Vite, elles quittèrent le tombeau, remplies à la fois de crainte et d’une grande joie, et elles coururent porter la nouvelle à ses disciples.", "Matthieu 28:8"], ["Et voici que Jésus vint à leur rencontre et leur dit : “Je vous salue.” Elles s’approchèrent, lui saisirent les pieds et l’adorèrent.", "Matthieu 28:9"], ["Elles trouvèrent la pierre roulée de devant le tombeau. Étant entrées, elles ne trouvèrent pas le corps du Seigneur Jésus.", "Luc 24:2-3"]]],
        ["L’Ascension", "Actes des Apôtres 1:6-11", [["À ces mots, sous leurs yeux, il fut élevé, et une nuée vint le soustraire à leurs regards.", "Actes des Apôtres 1:9"], ["Or, tandis qu’il les bénissait, il se sépara d’eux et fut emporté au ciel.", "Luc 24:51"], ["Ils l’adorèrent, puis retournèrent à Jérusalem, remplis d’une grande joie ; et ils étaient sans cesse dans le Temple à bénir Dieu.", "Luc 24:52-53"]]],
        ["La Pentecôte", "Actes des Apôtres 2:1-4", [["Ils furent tous remplis de l’Esprit Saint et se mirent à parler en d’autres langues, selon que l’Esprit leur donnait de s’exprimer.", "Actes des Apôtres 2:4"], ["Soudain, il vint du ciel un bruit pareil à celui d’un violent coup de vent : il remplit toute la maison où ils se tenaient.", "Actes des Apôtres 2:2"], ["Alors leur apparurent des langues qu’on aurait dites de feu ; elles se partageaient, et il s’en posa une sur chacun d’eux.", "Actes des Apôtres 2:3"], ["Quand arriva le jour de la Pentecôte, ils se trouvaient tous ensemble au même endroit.", "Actes des Apôtres 2:1"]]],
        ["L’Assomption de la Vierge Marie", "Luc 1:39-56", [["Lève-toi, Seigneur, viens au lieu de ton repos, toi et l’arche de ta force !", "Psaumes 132:8"], ["Des filles de rois sont parmi tes dames d’honneur ; à ta droite se tient la reine, parée de l’or d’Ophir.", "Psaumes 45:10"], ["La fille du roi, au-dedans, est toute resplendissante : sa robe est tissée d’or.", "Psaumes 45:14"]], "L’Écriture ne raconte pas l’Assomption : l’Église la tient de la Tradition, et le pape Pie XII l’a proclamée dogme de foi en 1950. La liturgie du 15 août lit l’Évangile de la Visitation et chante le Psaume 45, où la reine se tient à la droite du roi ; la Tradition voit aussi en Marie l’arche de la nouvelle Alliance."],
        ["Le couronnement de la Vierge Marie", "Apocalypse 12:1-6", [["Un grand signe apparut dans le ciel : une Femme, revêtue du soleil, la lune sous ses pieds, et sur la tête une couronne de douze étoiles.", "Apocalypse 12:1"], ["“Qui est celle-ci, qui se lève comme l’aurore, belle comme la lune, éclatante comme le soleil, redoutable comme des troupes rangées ?”", "Cantique des cantiques 6:10"]]]]
    }
  };
  var SERIES = ['joyeux', 'lumineux', 'douloureux', 'glorieux'];
  /* la série de chaque jour, du dimanche au samedi */
  var SERIE_JOUR = ['glorieux', 'joyeux', 'douloureux', 'glorieux', 'lumineux', 'douloureux', 'joyeux'];
  function serieDuJour() { return SERIE_JOUR[(VU || new Date()).getDay()]; }
  var CH_INTRO = 'Le chapelet est une prière à Marie : avec elle, on contemple la vie de son Fils. Ses grains aident à compter cinq dizaines de Je vous salue Marie, et chaque dizaine médite un mystère, c’est-à-dire un moment de la vie de Jésus et de sa Mère. Les vingt mystères se répartissent en quatre séries. Saint Jean-Paul II a proposé d’en prier une chaque jour, selon le jour de la semaine, en laissant chacun libre d’en choisir une autre. Les quatre séries ensemble forment le rosaire.';
  var CH_ETAPES = [
    'Sur la croix, on fait le signe de croix et l’on dit le Credo.',
    'Sur le gros grain qui suit, un Notre Père.',
    'Sur les trois petits grains, trois Je vous salue Marie, pour demander la foi, l’espérance et la charité, puis un Gloire au Père.',
    'Viennent les cinq dizaines. Pour chacune, on annonce le mystère ; on peut lire le passage de la Bible qui lui correspond, sans en dire la référence, puis on garde un court silence. On dit ensuite un Notre Père sur le gros grain, dix Je vous salue Marie sur les petits grains et un Gloire au Père. Beaucoup ajoutent la prière de Fatima.',
    'Après la cinquième dizaine, on termine par le Salut, ô Reine.'
  ];
  /* les prières du chapelet, dans leurs textes officiels : le Notre Père
     et le Credo (Symbole des Apôtres) du Missel romain de 2021, le Salut,
     ô Reine du site du Saint-Siège ; le Je vous salue Marie est celui de
     l'Angélus, plus haut. L'ordre de PR_LISTE est celui de la section
     « Les prières » */
  var PR = {
    croix: 'Au nom du Père, et du Fils, et du Saint-Esprit. Amen.',
    credo: 'Je crois en Dieu, le Père tout-puissant, créateur du ciel et de la terre ; et en Jésus-Christ, son Fils unique, notre Seigneur, qui a été conçu du Saint-Esprit, est né de la Vierge Marie, a souffert sous Ponce Pilate, a été crucifié, est mort et a été enseveli, est descendu aux enfers, le troisième jour est ressuscité des morts, est monté aux cieux, est assis à la droite de Dieu le Père tout-puissant, d’où il viendra juger les vivants et les morts. Je crois en l’Esprit-Saint, à la sainte Église catholique, à la communion des saints, à la rémission des péchés, à la résurrection de la chair, à la vie éternelle. Amen.',
    np: 'Notre Père, qui es aux cieux, que ton nom soit sanctifié, que ton règne vienne, que ta volonté soit faite sur la terre comme au ciel. Donne-nous aujourd’hui notre pain de ce jour. Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés. Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. Amen.',
    ave: AVE,
    gloire: 'Gloire au Père, et au Fils, et au Saint-Esprit, comme il était au commencement, maintenant et toujours, et dans les siècles des siècles. Amen.',
    fatima: 'Ô mon Jésus, pardonnez-nous nos péchés, préservez-nous du feu de l’enfer ; conduisez au ciel toutes les âmes, surtout celles qui ont le plus besoin de votre miséricorde.',
    salve: 'Salut, ô Reine, mère de miséricorde : notre vie, notre douceur et notre espérance, salut ! Enfants d’Ève, exilés, nous crions vers toi ; vers toi, nous soupirons, gémissant et pleurant dans cette vallée de larmes. Ô toi, notre avocate, tourne vers nous ton regard miséricordieux. Et après cet exil, montre-nous Jésus, le fruit béni de tes entrailles, ô clémente, ô miséricordieuse, ô douce Vierge Marie !'
  };
  var PR_NOM = { croix: 'Le signe de croix', credo: 'Le Credo', np: 'Notre Père', ave: 'Je vous salue Marie', gloire: 'Gloire au Père', fatima: 'La prière de Fatima', salve: 'Salut, ô Reine' };
  var PR_LISTE = ['croix', 'credo', 'np', 'ave', 'gloire', 'fatima', 'salve'];
  var ROM = ['I', 'II', 'III', 'IV', 'V'];
  var ORD = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième'];
  var ORDF = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième'];
  function mysteres(k) {
    var s = CHAPELET[k], h = '<p class="ch-jours">' + esc(s.jours) + '. ' + esc(s.dit) + '</p><ol class="ch-l">';
    s.m.forEach(function (x, i) {
      h += '<li class="ch-m"><span class="pg-rom" aria-hidden="true">' + ROM[i] + '</span><h4 class="ch-nom">' + esc(x[0]) + '</h4>' + versetMystere(x, i) + '</li>';
    });
    return h + '</ol>';
  }
  /* le verset du jour d'un mystère : chaque jour le suivant de sa liste,
     décalé d'un mystère à l'autre pour que tous ne changent pas ensemble */
  function versetDuJour(x, i) {
    var d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return x[2][(n + (i || 0)) % x[2].length];
  }
  function versetCite(v) { return '<p class="ch-v"><em>«' + NB + esc(v[0]) + NB + '»</em> <strong>' + esc(v[1]) + '</strong></p>'; }
  function versetMystere(x, i) {
    return (x[3] ? '<p class="ch-note">' + esc(x[3]) + '</p>' : '')
      + versetCite(versetDuJour(x, i))
      + '<button type="button" class="ch-lire" data-ref="' + esc(x[1]) + '">Lire ' + esc(x[1]) + IC_CHEVD + '</button>';
  }

