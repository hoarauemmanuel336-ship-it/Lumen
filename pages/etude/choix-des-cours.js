  /* ── ALLER ET VENIR ──
     Ouvrir un cours ajoute un pas à l'historique : le retour du téléphone
     ramène au parcours, comme le bouton de retour. Un lien d'un cours vers
     un autre fichier de cours ouvre celui-ci à l'endroit visé, et le retour
     ramène au premier cours, à la place où l'on en était. Passer d'un cours
     à l'autre d'un même thème (un autre morceau) ne fait pas de pas : c'est
     le même fichier, comme avant le découpage. */
  function ouvreCours(n,ancre,lettre,som){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n))return;
    if(!/^[A-Za-z0-9_-]{0,80}$/.test(ancre||''))ancre='';
    if(!/^[a-z0-9]{0,20}$/.test(lettre||''))lettre='';
    if(OUVERT&&OUVERT.fichier===n){
      const l=lettre||lettreDe(ancre,OUVERT.lettres||[]);
      if(!OUVERT.lettre||!l||l===OUVERT.lettre){ if(ancre)vaOuComplet(OUVERT,ancre); return; }
      montre(ancre,l,som); return;
    }
    history.pushState(pas('cours'),'','#c/'+encodeURIComponent(n));
    montre(ancre,lettre,som);
  }
  /* ── LE CHOIX DES COURS ──
     Le bouton du cours, sur un thème du parcours, ouvre la page où l'on
     choisit l'un de ses cours (Emmanuel : « que ce soit à partir de là
     qu'on peut choisir les cours »), en plus du sommaire de chaque cours.
     La page prend l'allure du parcours (Emmanuel : « on voit la
     différence de beauté entre le parcours et lui ») : en tête, une
     bannière à coins d'équerre avec le seul titre du thème ; puis chaque cours en carte noire à coin coupé, son numéro,
     son titre et sa ligne de présentation. Les couleurs restent celles du
     site, le noir et la crème (Emmanuel : « ne change pas les couleurs »). Choisir un cours le rouvre là où on l'avait quitté ; un
     cours encore jamais ouvert s'ouvre sur sa première leçon, et non sur
     son ouverture (Emmanuel : « que ça ouvre sur la leçon 1 »).
     La page se dessine dans Étude même, aux polices et aux couleurs du
     site ; elle ajoute un pas à l'historique, comme le cours qu'on en
     ouvre. La liste vient de la fabrication (THEMES_COURS). */
  /* ── LA PLACE DE CHAQUE COURS ──
     Un fichier de thème garde sa page et sa place de lecture, celles du
     dernier cours lu. Pour que choisir un cours dans la liste ramène là où
     on l'avait quitté (Emmanuel : « que ça enregistre où j'ai quitté »),
     chaque cours garde aussi la sienne (« places » : lettre du cours →
     page et place), synchronisée comme le reste. Choisir un cours dans la
     liste le rouvre à cette place ; un cours
     jamais ouvert s'ouvre sur sa leçon 1, et non sur son ouverture
     (Emmanuel : « que ça ouvre sur la leçon 1 »). */
  function notePlace(o,page,pos){
    if(o.genre!=='cours')return;
    if(typeof page==='string'&&page){
      const l=lettreDe(page,lettresDe(o.fichier));
      if(!l)return;
      if(o.placeP!==page){o.placeP=page;o.placeL=l;o.placeY=null;}
    }
    if(pos)o.placeY=pos;
    if(!o.placeL)return;
    const t=litJson('places',o.id)||{};
    const v={page:o.placeP};if(o.placeY)v.pos=o.placeY;
    if(JSON.stringify(t[o.placeL])===JSON.stringify(v))return;
    t[o.placeL]=v;
    garde('places',o.id,JSON.stringify(t));
  }
  function ouvreALaPlace(f,l){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(f)||lettresDe(f).indexOf(l)<0)return;
    const id='c_'+f.replace(/\.html$/,'');
    /* laissé longtemps, le cours s'ouvre sur sa leçon 1 (voir « UN COURS
       LAISSÉ LONGTEMPS REPART DE LA LEÇON 1 ») */
    if(laisseLongtemps(id)){
      rapatrie([id]).then(()=>{
        if(laisseLongtemps(id)){remetALaLecon1(id,f);ouvreCours(f,l+'1',l);}
        else ouvreALaPlace(f,l);
      });
      return;
    }
    const pl=(litJson('places',id)||{})[l];
    if(!pl||typeof pl.page!=='string'||lettreDe(pl.page,lettresDe(f))!==l){ouvreCours(f,l+'1',l);return;}
    /* la page et la place de ce cours redeviennent celles du fichier, puis
       le cours s'ouvre comme par « Reprendre » */
    const e=litJson('etat',id)||{};
    e.page=pl.page;
    garde('etat',id,JSON.stringify(e));
    garde('pos',id,JSON.stringify(pl.pos&&typeof pl.pos==='object'?pl.pos:{y:0}));
    ouvreCours(f,'',l);
  }
  function ouvreTheme(f){
    if(typeof THEMES_COURS!=='object'||!THEMES_COURS[f])return;
    history.pushState(pas('choix'),'','#t/'+encodeURIComponent(f));
    montre();
  }
  const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  /* ── LES SECTIONS DU CHOIX ──
     Un thème aux cours nombreux les range en sections (Emmanuel, devant
     les douze cours de la controverse : « quand on clique sur le cours de
     la controverse, que les choses soient dépliables ») : chaque cours
     porte sa section dans le parcours (section="…", relevée par la
     fabrication). Chaque section a son numéro, son nom, le nombre de ses
     cours et un chevron ; elle s'ouvre repliée, comme les leçons d'un
     cours, et se déroule comme une section des diagrammes (0,4 s, repli en
     0,3 s). La flèche « tout ouvrir ou tout replier » se tient dans la
     bannière du titre, comme celle de l'accueil du parcours (Emmanuel :
     « que ça soit constant avec l'accueil du parcours ») : elle pointe vers
     le bas, ouvre toutes les sections, et pointe vers le haut dès qu'une
     section est ouverte, pour toutes les replier. Les cours gardent leur numéro dans le thème. Un thème sans
     section garde sa simple liste de cartes ; dans un thème rangé en
     sections, un cours sans section reste une carte toujours visible (voir
     corpsChoix). Sous le titre, la bannière
     porte la description du thème (parcours/themes-descriptions.json) :
     Emmanuel voulait savoir ce qu'est « la rédemption » et la page ne le
     disait pas. */
  function sectionsDe(t){
    const G=[];
    t.c.forEach((c,i)=>{const nom=c[3]||'';const g=G[G.length-1];if(g&&g.nom===nom)g.c.push({c,i});else G.push({nom,c:[{c,i}]});});
    return G;
  }
  function carteChoix(t,c,i){
    return '<li><a href="#" data-l="'+esc(c[0])+'"><span class="et-choix-c">'+esc(t.n)+'.'+(i+1)+'</span><span class="et-choix-x"><span class="et-choix-n">'+esc(c[1])+'</span>'+(c[2]?'<span class="et-choix-d">'+esc(c[2])+'</span>':'')+'</span></a></li>';
  }
  function corpsChoix(t){
    const G=sectionsDe(t);
    if(!G.some(g=>g.nom))return '<ol class="et-choix-l">'+t.c.map((c,i)=>carteChoix(t,c,i)).join('')+'</ol>';
    /* un cours sans section (le cours qui présente le thème, en tête, ou sa
       synthèse, à la fin) reste une simple carte, toujours visible, entre
       les sections ; seules les sections sont numérotées */
    let k=0;
    return G.map(g=>{
      if(!g.nom)return '<ol class="et-choix-l">'+g.c.map(x=>carteChoix(t,x.c,x.i)).join('')+'</ol>';
      k++;
      return '<section class="et-sec"><button type="button" class="et-sec-h" aria-expanded="false"><span class="et-sec-n">'+(k<10?'0':'')+k+'</span><span class="et-sec-t">'+esc(g.nom)+'</span><span class="et-sec-c">'+g.c.length+' cours</span><span class="et-sec-v">›</span></button>'
        +'<div class="et-sec-b"><div class="et-sec-bi"><ol class="et-choix-l">'+g.c.map(x=>carteChoix(t,x.c,x.i)).join('')+'</ol></div></div></section>';
    }).join('');
  }
  function poseSection(x,on){
    x.classList.toggle('on',on);
    const h=x.querySelector('.et-sec-h');if(h)h.setAttribute('aria-expanded',on?'true':'false');
  }
  function majTout(d){
    const b=d.querySelector('.et-glb');if(!b)return;
    const un=[...d.querySelectorAll('.et-sec')].some(x=>x.classList.contains('on'));
    b.classList.toggle('up',un);b.setAttribute('aria-label',un?'Tout replier':'Tout déplier');
  }
  function montreChoix(f){
    const t=THEMES_COURS[f];
    const o={id:'choix_'+f.replace(/\.html$/,''),genre:'choix',theme:f,titre:t.t};
    const d=document.createElement('div');
    d.className='et-choix';
    d.innerHTML='<div class="et-choix-in">'
      +'<div class="et-ban"><i class="et-bc tl"></i><i class="et-bc tr"></i><i class="et-bc bl"></i><i class="et-bc br"></i>'
      +(sectionsDe(t).some(g=>g.nom)?'<span class="et-glb" role="button" tabindex="0" aria-label="Tout déplier">→</span>':'')
      +'<h2 class="et-choix-t">'+esc(t.t)+'</h2>'+(t.d?'<p class="et-ban-d">'+esc(t.d)+'</p>':'')+'</div>'
      +corpsChoix(t)
      +'</div>';
    d.addEventListener('keydown',ev=>{
      if((ev.key==='Enter'||ev.key===' ')&&ev.target.classList&&ev.target.classList.contains('et-glb')){ev.preventDefault();ev.target.click();}
    });
    d.addEventListener('click',ev=>{
      const tb=ev.target.closest&&ev.target.closest('.et-glb');
      if(tb){ev.preventDefault();const S=[...d.querySelectorAll('.et-sec')],on=!S.some(x=>x.classList.contains('on'));S.forEach(x=>poseSection(x,on));majTout(d);return;}
      const sh=ev.target.closest&&ev.target.closest('.et-sec-h');
      if(sh){ev.preventDefault();const x=sh.closest('.et-sec');poseSection(x,!x.classList.contains('on'));majTout(d);return;}
      const a=ev.target.closest&&ev.target.closest('a[data-l]');
      if(!a)return;
      ev.preventDefault();
      ouvreALaPlace(f,a.getAttribute('data-l'));
    });
    /* pour l'IA : le thème et ses cours, en texte, section par section */
    o.code='<h1>'+esc(t.t)+'</h1>'+(t.d?'<p>'+esc(t.d)+'</p>':'')+sectionsDe(t).map(g=>(g.nom?'<h2>'+esc(g.nom)+'</h2>':'')+'<ol>'+g.c.map(x=>'<li>'+esc(x.c[1])+(x.c[2]?' : '+esc(x.c[2]):'')+'</li>').join('')+'</ol>').join('');
    o.f=d;
    OUVERT=o;
    acts.parentNode.insertBefore(d,attente||acts);
    finQuandPolices(o);
  }
