/* ═══════════ ÉTUDE ═══════════
   La page s'ouvre directement sur le parcours, en plein écran, sans la
   barre du site : cadre isolé (commun/cadre.js), bandeau crème en bas à gauche (retour, Bible,
   question à l'IA), replié derrière trois points, mémoire de lecture.
   Le parcours vient du site (/parcours/), chaque cours du coffre R2
   (/parcours/cours/, voir netlify/edge-functions/fichiers.js). « Ouvrir le
   cours », sur chaque thème du parcours, ouvre le choix des cours du
   thème, et chaque cours s'ouvre de là sur sa première leçon ; le retour
   remonte du cours au choix, du choix au parcours, et du parcours à la
   page d'où l'on venait (l'accueil quand on est arrivé directement ici). Échap fait de
   même, sauf quand la Bible ou l'IA est ouverte. */
(function(){
  const PARCOURS='/parcours/la-foi-catholique.html';
  /* la copie qu'affiche Étude, sans le détail des sujets (voir la fabrication) */
  const PARCOURS_AFFICHE='/parcours/la-foi-catholique.etude.html';
  /* les polices du parcours (Cormorant Garamond, EB Garamond, voir « LE
     SOMMAIRE DE LIVRE ») se demandent dès l'arrivée sur la page, avant que
     le cadre ne se construise : il les trouve prêtes et n'affiche jamais une
     police de secours qui changerait sous les yeux (Emmanuel : « on voit les
     polices se mettre à jour ») */
  ['cormorant-garamond-latin-normal','eb-garamond-latin-normal'].forEach(f=>{const l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='anonymous';l.href='/polices-cours/site-'+f+'.woff2';document.head.appendChild(l);});
  const acts=document.getElementById('et-acts');
  if(!acts)return;
  /* ── LES DONNÉES D'ÉTUDE ──
     Le catalogue des vues d'ensemble (DIAGRAMMES) et ce qu'Étude sait des
     fichiers de cours (EMPREINTES_COURS, LETTRES_COURS, SAIS_COURS) viennent
     du coffre, où le robot du site les range à chaque dépôt
     (/donnees-etude.json, servi par fichiers.js) : un audio, un diagramme ou
     un cours refait paraît ainsi sans que le site soit reconstruit
     (Emmanuel : « on ne peut pas mettre tout ça sur R2 ? »). Le coffre fait
     foi quand il répond ; seule une page plus récente que lui (« t », l'heure
     du dépôt d'où viennent les données : le robot n'a pas encore fini) garde
     les siennes. En attendant sa réponse, ou sans connexion, Étude prend la
     copie que l'appareil a gardée du coffre, si elle n'est pas plus ancienne
     que la page, sinon celle de la page. Ce qui change se redessine (voir
     « lv-donnees ») ; un contenu identique ne redessine rien. Ce qui s'ouvre
     à son adresse (un cours, un audio, un diagramme, une vidéo) attend cette
     réponse un court instant, une seule fois, pour ne pas prendre une copie
     que le coffre a remplacée. */
  const DONNEES_PAGE=typeof DONNEES_T==='number'?DONNEES_T:0;
  let DONNEES_CLE='', DONNEES_N=0, DONNEES_FINI=false, DONNEES_ATTENDU=false;
  const cleDonnees=x=>JSON.stringify([x.diagrammes,x.empreintes,x.lettres,x.sais,x.essais||0]);
  try{ DONNEES_CLE=cleDonnees({diagrammes:DIAGRAMMES,empreintes:EMPREINTES_COURS,lettres:LETTRES_COURS,sais:SAIS_COURS,essais:ESSAIS}); }catch(_){}
  /* prend les données si elles sont bien formées et pas plus anciennes que
     la page ; vrai si quelque chose a changé */
  function prendDonnees(x){
    if(!x||typeof x!=='object'||!(x.t>=DONNEES_PAGE)||!x.diagrammes||!Array.isArray(x.diagrammes.blocs)||!x.empreintes||!x.lettres||!x.sais)return false;
    const cle=cleDonnees(x);
    if(cle===DONNEES_CLE)return false;
    const remplace=(o,n)=>{if(!o||typeof o!=='object')return;for(const k of Object.keys(o))delete o[k];Object.assign(o,n);};
    if(typeof DIAGRAMMES==='object')remplace(DIAGRAMMES,x.diagrammes);
    if(typeof EMPREINTES_COURS==='object')remplace(EMPREINTES_COURS,x.empreintes);
    if(typeof LETTRES_COURS==='object')remplace(LETTRES_COURS,x.lettres);
    if(typeof SAIS_COURS==='object')remplace(SAIS_COURS,x.sais);
    if(typeof ESSAIS==='object'&&x.essais&&Array.isArray(x.essais.blocs))remplace(ESSAIS,x.essais);
    DONNEES_CLE=cle; DONNEES_N++;
    return true;
  }
  try{ prendDonnees(JSON.parse(localStorage.getItem('lv_etude_donnees')||'null')); }catch(_){}
  const DONNEES_PRETES=(async()=>{
    const fin=new AbortController(), minuterie=setTimeout(()=>fin.abort(),8000);
    try{
      const r=await fetch('/donnees-etude.json',{cache:'no-cache',signal:fin.signal});
      const x=r.ok?await r.json():null;
      if(!x||!(x.t>=DONNEES_PAGE))return;
      try{localStorage.setItem('lv_etude_donnees',JSON.stringify(x));}catch(_){}
      if(prendDonnees(x))window.dispatchEvent(new Event('lv-donnees'));
    }catch(_){}
    finally{clearTimeout(minuterie);DONNEES_FINI=true;}
  })();
  /* une seule attente, d'au plus 1,2 s : la suite s'ouvre sans attendre */
  const donneesPretes=()=>{
    if(DONNEES_FINI||DONNEES_ATTENDU)return Promise.resolve();
    DONNEES_ATTENDU=true;
    return Promise.race([DONNEES_PRETES,new Promise(r=>setTimeout(r,1200))]);
  };
  /* ── SUR TÉLÉPHONE, C'EST LA PAGE QUI DÉFILE ──
     Les navigateurs de téléphone ne rangent leur barre que quand la page
     elle-même défile (Emmanuel : « ça marche quand je suis sur la Bible
     mais pas sur les cours et diagrammes »). Sur un écran tactile, le
     cadre visible (parcours, cours, diagramme) prend donc toute la hauteur
     de son contenu, que le cadre lui dit (lvPageH), et la page défile : le
     texte suit le doigt sans aucun calcul (un cadre resté à l'écran, qu'on
     faisait suivre la page par messages, tremblait). La page dit au cadre
     où elle en est (lvVue), pour sa place de lecture, son sommaire et ses
     éléments collants ; le cadre lui demande les défilements qu'il veut
     (lvAller) et de ne plus défiler tant que le sommaire d'un cours est
     ouvert (lvFige) : commun/cadre.js, lvVueVirtuelle. Un cadre gardé
     derrière un autre (le parcours derrière un cours) reprend la taille
     de l'écran et garde sa hauteur de lecture, que la page retrouve quand
     il revient. Les pages du choix des cours et des vues d'un thème,
     dessinées par la page, défilent avec elle. L'ordinateur ne change pas :
     le cadre y défile lui-même. */
  const DEFILE_PAGE=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(_){return false;}})();
  window.LV_DEFILE_PAGE=DEFILE_PAGE;
  const VUES=new Map();
  let vueActive=null,vueCle,vuePrevue=0;
  const vueDe=f=>f&&f.contentWindow?VUES.get(f.contentWindow):null;
  function choixOuvert(){ return [...document.querySelectorAll('.et-choix')].some(e=>e.isConnected&&getComputedStyle(e).display!=='none'); }
  function cadreVisible(){
    const fs=[...document.querySelectorAll('iframe.res-plein')].filter(f=>{if(!f.isConnected||!vueDe(f))return false;const s=getComputedStyle(f);return s.visibility!=='hidden'&&s.display!=='none';});
    return fs.length?fs[fs.length-1]:null;
  }
  const tailleVue=(f,e)=>{ f.style.height=Math.max(e.h,window.innerHeight)+'px'; };
  /* d'un coup, sauf demande : la feuille de la page ne glisse pas (lv-dp) */
  const placePage=(y,doux)=>{
    y=Math.max(0,Math.round(y));
    if(doux){try{window.scrollTo({top:y,left:0,behavior:'smooth'});return;}catch(_){}}
    window.scrollTo(0,y);
  };
  function ditVue(){
    if(vuePrevue){cancelAnimationFrame(vuePrevue);vuePrevue=0;}
    const e=vueDe(vueActive); if(!e)return;
    e.y=Math.max(0,Math.round(window.scrollY||0));
    try{vueActive.contentWindow.postMessage({lvVue:{haut:e.y,h:window.innerHeight,n:e.n}},'*');}catch(_){}
  }
  const planVue=()=>{ if(DEFILE_PAGE&&vueActive&&!vuePrevue)vuePrevue=requestAnimationFrame(ditVue); };
  /* le cadre visible devient celui que la page fait défiler */
  function caleVue(){
    if(!DEFILE_PAGE)return;
    const choix=choixOuvert(), f=choix?null:cadreVisible(), cle=choix?'choix':f;
    if(cle===vueCle){caleBarres();return;}
    vueCle=cle;
    if(vueActive&&vueActive.isConnected){vueActive.classList.remove('lv-dp-actif');vueActive.style.height='';}
    document.documentElement.classList.remove('lv-dp-fige');
    vueActive=f;
    if(f){const e=vueDe(f);f.classList.add('lv-dp-actif');tailleVue(f,e);placePage(e.y);
      try{f.contentWindow.postMessage({lvVue:{haut:Math.max(0,Math.round(window.scrollY||0)),h:window.innerHeight,n:e.n}},'*');}catch(_){}
      if(e.fige)document.documentElement.classList.add('lv-dp-fige');}
    else placePage(0);
    caleBarres();
  }
  if(DEFILE_PAGE){
    document.documentElement.classList.add('lv-dp');
    try{history.scrollRestoration='manual';}catch(_){}
    window.addEventListener('scroll',planVue,{passive:true});
    window.addEventListener('resize',()=>{const e=vueDe(vueActive);if(e)tailleVue(vueActive,e);planVue();});
    new MutationObserver(caleVue).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class','aria-hidden','hidden']});
  }
  /* ── SUR TÉLÉPHONE, LA BARRE DU HAUT D'UN COURS EST DESSINÉE HORS DU COURS ──
     Dans un cadre que la page fait défiler, rien ne peut rester collé en
     haut de l'écran sans retard. La barre du haut d'un cours est donc
     dessinée dans la page elle-même, fixée en haut (Emmanuel : « la laisser
     toujours visible »), comme la barre du haut du site : c'est là que le
     téléphone l'anime sans à-coup (dans un petit cadre à part, il ne lui
     donnait que quelques images par seconde : le fondu du texte ne se
     voyait plus et le chevron semblait faire un tour entier).
     Elle vit dans un arbre à part de la page (shadow DOM), qui reçoit les
     styles mêmes du cours : elle a donc l'allure de la barre du cours sans
     que ces styles touchent la page ni que ceux de la page la touchent.
     Trois ajustements les font valoir là : ce qui visait la racine du
     document (« :root », « html ») vise l'hôte, ce qui visait « body » vise
     l'enveloppe .lv-b, et les polices de la barre (EB Garamond 500,
     JetBrains Mono 400 et 700), qu'un arbre à part ne peut pas déclarer,
     sont déclarées dans la page sous un nom à elles, pour ne pas se mêler
     à celles du site. Le geste du chevron est celui de lvBarreGeste.
     Le cours garde sa propre barre, invisible, à sa place en tête de
     leçon : elle tient la hauteur et le moteur continue de s'y fier ; elle
     garde cette hauteur même quand la barre est rangée, si bien que ranger
     ou ressortir la barre ne déplace pas le texte qu'on lit. Elle dit à la
     page ce qu'elle affiche (lvBarreEtat) en texte seul, que la page
     recompose elle-même : rien de ce que dit le cadre isolé n'entre tel
     quel dans la page. « Sommaire » touché là-haut ouvre le sommaire du
     cours (lvBarreSomOuvre), sous lequel la barre s'efface. */
  const BARRE_DEHORS='<style id="lv-bd">#barre{position:relative!important;visibility:hidden!important}html[data-lv-rangee] #barre .bh{height:52px!important}'
    /* ── LE SOMMAIRE MONTE JUSQU'EN HAUT DE L'ÉCRAN ──
       Certains navigateurs d'iPhone (Brave) laissent la page passer derrière
       l'heure et la batterie : une fois qu'on a défilé, le texte de la leçon
       s'y voyait au-dessus du sommaire, posé en haut de la vue. Le sommaire
       et son voile se prolongent donc vers le haut par leur ombre, pleine et
       sans flou, le trait du bord compris ; ailleurs, elle tombe hors de
       l'écran. */
    +'#som{box-shadow:0 -200px 0 0 #0a0a0a,.5px -200px 0 0 #363636,inset -.5px 0 0 rgba(255,255,255,.18),20px 0 40px rgba(0,0,0,.5)!important}#voile{box-shadow:0 -200px 0 0 rgba(0,0,0,.6)!important}</style>'
    +'<scr'+'ipt>(function(){var D=document,prevu=0;'
    +'function dit(){prevu=0;var b=D.querySelector("header#barre");if(!b)return;var c=b.querySelector(".bh-cours"),p=b.querySelector(".bh-page"),l=p&&p.querySelector("span:not(.carre)"),m=[];'
    +'if(l)[].forEach.call(l.childNodes,function(n){if(n.nodeType===3)m.push(["",n.nodeValue]);else if(n.nodeType===1)m.push([n.tagName.toLowerCase(),n.textContent]);});'
    +'try{parent.postMessage({lvBarreEtat:{c:c?c.textContent:"",p:m,carre:!!(p&&p.querySelector(".carre")),sale:!!D.querySelector(".sale #barre")}},"*");}catch(e){}}'
    +'function plan(){if(!prevu)prevu=setTimeout(dit,0);}'
    +'function pose(){var b=D.querySelector("header#barre .bh");if(!b)return false;new MutationObserver(plan).observe(b.parentNode,{childList:true,subtree:true,characterData:true});'
    +'var o=new MutationObserver(plan);o.observe(D.documentElement,{attributes:true,attributeFilter:["class"]});if(D.body)o.observe(D.body,{attributes:true,attributeFilter:["class"]});dit();return true;}'
    +'if(!pose()){var o=new MutationObserver(function(){if(pose())o.disconnect();});o.observe(D.documentElement,{childList:true,subtree:true});}'
    +'window.addEventListener("message",function(e){if(e.source!==parent||!e.data||!e.data.lvBarreSomOuvre)return;var b=D.querySelector("header#barre .bh-som");if(b)b.click();});'
    +'})();</scr'+'ipt>';
  /* les polices de la barre, déclarées dans la page sous leur propre nom,
     une fois par fichier de police */
  const POLICES_BARRE={feuille:null,vues:new Set()};
  function policesBarre(doc){
    let neuf='';
    (doc.match(/@font-face\s*\{[^}]*\}/g)||[]).forEach(m=>{
      const g=/EB Garamond/i.test(m)&&/font-weight:\s*500\b/.test(m), mo=/JetBrains Mono/i.test(m)&&/font-weight:\s*(?:400|700)\b/.test(m);
      if(!g&&!mo)return;
      let r=m.replace(/font-family:\s*(?:"[^"]*"|'[^']*'|[^;}]+)/i,'font-family:"'+(g?'LV Barre Garamond':'LV Barre Mono')+'"');
      r=/font-display:/i.test(r)?r.replace(/font-display:\s*[a-z]+/i,'font-display:block'):r.replace(/\}\s*$/,';font-display:block}');
      if(!POLICES_BARRE.vues.has(r)){POLICES_BARRE.vues.add(r);neuf+=r;}
    });
    if(!neuf)return;
    if(!POLICES_BARRE.feuille){POLICES_BARRE.feuille=document.createElement('style');document.head.appendChild(POLICES_BARRE.feuille);}
    POLICES_BARRE.feuille.appendChild(document.createTextNode(neuf));
  }
  /* les styles du cours, tournés vers l'arbre de la barre */
  function versHote(regles){
    for(const r of regles){
      if(r.cssRules&&r.cssRules.length&&r.type!==1){versHote(r.cssRules);continue;}
      if(r.type!==1||!r.selectorText)continue;
      const t=r.selectorText, n=t.replace(/:root\b/g,':host')
        .replace(/(^|[\s,>+~])html\[data-lv-rangee\]/g,'$1:host([data-lv-rangee])')
        .replace(/(^|[\s,>+~])html(?![\w-])/g,'$1:host')
        .replace(/(^|[\s,>+~])body(?![\w-])/g,'$1.lv-b');
      if(n!==t){try{r.selectorText=n;}catch(_){}}
    }
  }
  /* doc : le document du cours, d'où viennent les styles ; docPolices : le
     même avant que ses polices y soient écrites, où elles ont leur adresse */
  function poseBarreDehors(f,doc,docPolices){
    policesBarre(docPolices||doc);
    const b=document.createElement('div');
    b.className='lv-barre-p';
    if(BARRE_RANGEE())b.setAttribute('data-lv-rangee','');
    const R=b.attachShadow({mode:'open'});
    const feuille=t=>{const st=document.createElement('style');st.textContent=t;R.appendChild(st);return st;};
    /* l'enveloppe repart de zéro (rien de la page ne s'y hérite, sauf d'être
       cachée ou insensible au toucher avec son hôte), puis reçoit ce que le
       cours donne à « body » */
    feuille('.lv-b{all:initial;display:block;visibility:inherit;pointer-events:inherit}');
    b._feuilles=(doc.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi)||[]).filter(t=>!/^<style[^>]*\bid="lv-(?:pol|bd)"/i.test(t))
      .map(t=>feuille(t.replace(/^<style\b[^>]*>/i,'').replace(/<\/style>$/i,'').replace(/@font-face\s*\{[^}]*\}/g,'')));
    feuille(':host{--fi:"LV Barre Garamond","EB Garamond",Georgia,serif!important;--fm:"LV Barre Mono",SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace!important;'
      +'position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:auto!important;width:auto!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;'
      +'background:transparent!important;overflow:visible!important;transform:none!important;zoom:1!important;z-index:200!important;display:block!important}'
      +'.lv-b{margin:0!important;padding:0!important;height:auto!important;min-height:0!important;background:transparent!important;overflow:visible!important;position:static!important}'
      +'#barre{position:static!important}');
    const corps=document.createElement('div'); corps.className='lv-b';
    corps.innerHTML='<header id="barre"><div class="bh"><span class="bh-cours"></span><span class="bh-page"></span><button type="button" class="bh-som" aria-label="Ouvrir le sommaire">Sommaire<span class="pt"></span></button></div></header>';
    R.appendChild(corps);
    b._de=f; b._R=R; f._barre=b;
    return b;
  }
  /* une fois la barre dans la page : ses styles se tournent vers elle, son
     chevron et son bouton prennent vie, ses polices se chargent */
  function animeBarreDehors(b){
    b._feuilles.forEach(st=>{try{if(st.sheet)versHote(st.sheet.cssRules);}catch(_){}});
    b._regle=lvBarreGeste(b._R,b,r=>{
      try{localStorage.setItem('lv_barre_cours',r?'1':'0');}catch(_){}
      document.querySelectorAll('iframe').forEach(c=>{try{c.contentWindow.postMessage({lvBarre:r?1:0},'*');}catch(_){}});
      document.querySelectorAll('.lv-barre-p').forEach(x=>{if(x!==b&&x._regle)x._regle(r);});
    },null);
    b._R.querySelector('.bh-som').addEventListener('click',()=>{try{b._de.contentWindow.postMessage({lvBarreSomOuvre:1},'*');}catch(_){}});
    const pretes=()=>{if(b._polices)return;b._polices=true;caleBarres();};
    try{Promise.all([document.fonts.load('500 12px "LV Barre Garamond"','Leçon é'),document.fonts.load('700 11px "LV Barre Mono"','SOMMAIRE')]).then(pretes,pretes);}catch(_){pretes();}
    setTimeout(pretes,3000);
    if(b._de._barreEtat)poseEtatBarre(b,b._de._barreEtat);
  }
  /* ce que la barre affiche, recomposé ici à partir de texte seul */
  const BALISES_BARRE={i:1,em:1,b:1,strong:1,sup:1,sub:1};
  function poseEtatBarre(b,s){
    const R=b._R, c=R.querySelector('.bh-cours'), p=R.querySelector('.bh-page');
    if(c)c.textContent=String(s.c||'').slice(0,300);
    if(p){
      p.textContent='';
      if(s.carre){const k=document.createElement('span');k.className='carre';p.appendChild(k);}
      const l=document.createElement('span');
      (Array.isArray(s.p)?s.p:[]).slice(0,40).forEach(m=>{
        if(!Array.isArray(m)||m[0]==='script'||m[0]==='style')return;
        const t=String(m[1]||'').slice(0,300), n=BALISES_BARRE[m[0]]?document.createElement(m[0]):null;
        if(n){n.textContent=t;l.appendChild(n);}else l.appendChild(document.createTextNode(t));
      });
      p.appendChild(l);
    }
    R.querySelector('.lv-b').classList.toggle('sale',!!s.sale);
    b._etat=true;
  }
  /* la barre du cours visible paraît, les autres se cachent ; celle d'un
     cours refermé s'en va avec lui */
  function caleBarres(){
    document.querySelectorAll('.lv-barre-p').forEach(b=>{
      if(!b._de||!b._de.isConnected){b.remove();return;}
      const e=vueDe(b._de);
      b.classList.toggle('on',b._de===vueActive&&!!b._etat&&!!b._polices);
      b.classList.toggle('sous',!!(e&&e.fige));
    });
  }
  function messageBarre(source,d){
    const f=[...document.querySelectorAll('iframe.res-plein')].find(c=>c.contentWindow===source);
    if(!f||!d.lvBarreEtat||typeof d.lvBarreEtat!=='object')return;
    f._barreEtat=d.lvBarreEtat;
    if(f._barre&&f._barre._regle){poseEtatBarre(f._barre,f._barreEtat);caleBarres();}
  }
  /* ce qu'un cadre dit de sa vue : sa hauteur, un défilement, le sommaire ouvert */
  function messageVue(source,d){
    const f=[...document.querySelectorAll('iframe.res-plein')].find(c=>c.contentWindow===source);
    if(!f)return;
    let e=VUES.get(source); if(!e){e={h:0,y:0,n:0,fige:false};VUES.set(source,e);}
    if(typeof d.lvPageH==='number'){e.h=Math.max(0,d.lvPageH); if(f===vueActive)tailleVue(f,e); else caleVue(); return;}
    if(typeof d.lvAller==='number'){
      e.n=d.lvN|0; if(d.lvH>e.h)e.h=d.lvH;
      if(f!==vueActive){e.y=Math.max(0,d.lvAller);return;}
      tailleVue(f,e); placePage(d.lvAller,!!d.lvDoux); ditVue(); return;
    }
    if('lvFige' in d){e.fige=!!d.lvFige; if(f===vueActive)document.documentElement.classList.toggle('lv-dp-fige',e.fige); caleBarres();}
  }
  /* ── LE CERCLE DE CHARGEMENT ──
     Le cercle blanc du site tourne au milieu de l'écran noir tant que le
     parcours ou le cours n'est pas dessiné : à l'arrivée sur la page, et à
     chaque cours ouvert. Il s'efface en fondu quand le cadre a fini de
     construire sa page. */
  const attente=document.getElementById('et-charge');
  const attend=()=>{ if(attente)attente.classList.remove('fini'); };
  /* une page dessinée par Étude même (choix des cours, vues d'un thème)
     reste invisible, sous le cercle s'il est là, jusqu'à ce que ses polices
     soient prêtes (deux secondes et demie au plus) : pas de police de
     secours à l'écran */
  const finQuandPolices=o=>{
    if(o.f)o.f.style.visibility='hidden';
    let fait=false; const fin=()=>{ if(fait)return; fait=true; if(o.f)o.f.style.visibility=''; if(OUVERT===o&&attente)attente.classList.add('fini'); };
    try{ void document.body.offsetHeight; document.fonts.ready.then(fin,fin); }catch(_){ fin(); }
    setTimeout(fin,2500);
  };
  /* Un cadre neuf reste invisible jusque-là : le cercle met un instant à
     couvrir l'écran, et un cours déjà gardé par l'appareil se dessinerait
     au travers (Emmanuel : « ça affiche brièvement la leçon sur laquelle
     je vais tomber »). Il paraît quand le cercle s'efface, sa page, sa
     place et ses polices posées (voir prete). */
  const finAttente=o=>{
    if(!attente||OUVERT!==o)return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
      if(OUVERT!==o)return;
      if(o.f&&o.f.tagName==='IFRAME'&&!o.doux)o.f.style.visibility='';
      attente.classList.add('fini');
      o.visible=true;
      if(o.attendPre)prepareComplet(o);
    },120)));
  };
  /* le contenu est prêt à paraître : son état et sa place lui sont rendus
     (rendu) et ses polices chargées (polices) */
  const prete=o=>{ if(o.polices&&o.rendu){finAttente(o);reveleDoux(o);} };

  /* ── LA MÉMOIRE DE LECTURE ──
     Pour le parcours et pour chaque fichier de cours, l'état du contenu (page atteinte, sections ouvertes, réglages),
     la place de lecture et la progression vivent dans le stockage de
     l'appareil et dans l'espace du compte (users/…/etude_lecture/…),
     chaque valeur avec son heure ; à l'ouverture, la plus récente
     l'emporte. L'écriture vers le compte est groupée et part aussitôt
     quand la page se cache ou se quitte.
     La copie de l'appareil est rangée sous le compte connecté, et à part
     pour qui n'est pas connecté : sur un navigateur partagé, chacun garde
     sa progression et sa place de lecture, sans reprendre celles d'un
     autre. */
  const LECT={att:{},minuteur:0,uid:''};
  const cleL=(q,id)=>'lv_etu_'+(LECT.uid?LECT.uid+'_':'v_')+q+'_'+id;
  const lLit=(q,id)=>{try{return localStorage.getItem(cleL(q,id));}catch(_){return null;}};
  const lMaj=(q,id)=>parseInt(lLit(q+'maj',id)||'0',10)||0;
  function lPose(q,id,val,maj){
    try{localStorage.setItem(cleL(q,id),val);localStorage.setItem(cleL(q+'maj',id),String(maj));}catch(_){}
  }
  /* Les copies gardées avant ce rangement, sans compte, appartiennent au
     seul qui se servait alors du site, Emmanuel : le premier compte qui se
     connecte sur l'appareil les reprend, puis elles s'effacent. */
  function reprendAnciennes(uid){
    try{
      const re=/^lv_etu_((?:etat|pos|prog|taille|blocs|dernier|places)(?:maj)?_.+)$/, cles=[];
      for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(re.test(k))cles.push(k);}
      cles.forEach(k=>{
        const n='lv_etu_'+uid+'_'+re.exec(k)[1];
        if(localStorage.getItem(n)===null)localStorage.setItem(n,localStorage.getItem(k));
        localStorage.removeItem(k);
      });
    }catch(_){}
  }
  const lecDoc=id=>firebase.firestore().doc('users/'+LECT.uid+'/etude_lecture/'+id);
  function garde(q,id,val){
    const t=Date.now();
    lPose(q,id,val,t);
    if(!LECT.uid)return;
    const a=LECT.att[id]||(LECT.att[id]={});
    a[q]=val; a[q+'Maj']=t;
    clearTimeout(LECT.minuteur);
    LECT.minuteur=setTimeout(pousse,1500);
  }
  function pousse(){
    clearTimeout(LECT.minuteur); LECT.minuteur=0;
    if(!LECT.uid)return;
    const att=LECT.att; LECT.att={};
    Object.keys(att).forEach(id=>{ lecDoc(id).set(att[id],{merge:true}).catch(()=>{}); });
  }
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden')pousse(); });
  window.addEventListener('pagehide',pousse);
  let compte=(typeof qaCompte==='function'?qaCompte():Promise.resolve(null))
    .then(u=>{ if(u){reprendAnciennes(u.uid); LECT.uid=u.uid; pousse();} else compteTardif(); return u; }).catch(()=>{compteTardif();return null;});
  /* ── LE COMPTE QUI ARRIVE EN RETARD ──
     Sur une connexion très lente, le compte peut se faire connaître après
     les cinq secondes que la page lui laisse : Étude s'est alors ouverte
     sans compte, sur le premier cours du thème. La page continue de guetter
     le compte (une minute au plus) ; dès qu'il arrive, sa copie devient
     celle de la page, et ce qui est ouvert se rouvre avec elle, au cours et
     à la place du lecteur (Emmanuel : au F5, « ça me renvoie au cours 1 »).
     Le parcours gardé derrière un cours se refera à son tour. */
  function compteTardif(){
    const fin=Date.now()+60000;
    (function guette(){
      if(LECT.uid)return;
      if(window.firebase&&firebase.auth&&firebase.apps&&firebase.apps.length){
        const off=firebase.auth().onAuthStateChanged(u=>{
          if(!u||LECT.uid)return;
          try{off&&off();}catch(_){}
          reprendAnciennes(u.uid); LECT.uid=u.uid; compte=Promise.resolve(u); pousse();
          if(typeof PARC!=='undefined'&&PARC&&PARC!==OUVERT){try{PARC.f.remove();}catch(_){} PARC=null;}
          const o=OUVERT;
          if(o&&o.quandCompte)o.quandCompte();
          if(!o||['cours','parcours','diagramme'].indexOf(o.genre)<0)return;
          if(o.genre==='parcours'&&PARC===o)PARC=null;
          jette(o); OUVERT=null;
          montre(o.ancre||'',o.ancre?o.lettre:'');
        });
        return;
      }
      if(Date.now()<fin)setTimeout(guette,500);
    })();
  }
  function rapatrie(ids){
    /* rend la liste de ce qui a changé (« identifiant:valeur ») */
    const ch=[];
    const lu=compte.then(u=>{
      if(!u)return ch;
      return Promise.all(ids.map(id=>lecDoc(id).get().then(sn=>{
        if(!sn.exists)return;
        const d=sn.data()||{};
        ['etat','pos','prog','taille','blocs','dernier','places','vue','essai'].forEach(q=>{
          const m=+d[q+'Maj']||0;
          if(typeof d[q]==='string'&&m>lMaj(q,id)){lPose(q,id,d[q],m);ch.push(id+':'+q);}
        });
      }).catch(()=>{}))).then(()=>ch);
    });
    /* hors ligne, on n'attend pas plus de deux secondes et demie */
    return Promise.race([lu,new Promise(r=>setTimeout(r,2500))]);
  }
  const litJson=(q,id)=>{try{return JSON.parse(lLit(q,id)||'null');}catch(_){return null;}};

  /* ── LA TAILLE DU TEXTE EST CELLE DU SITE ──
     (Emmanuel : « un seul réglage ») Étude suit la taille du texte choisie
     pour tout le site (« Mon compte » ou « Connexion »), gardée sur
     l'appareil, de 85 % à 150 %. Les moteurs de cours-html et de parcours-etude ne
     vont que jusqu'à 125 % : au-delà, le site agrandit lui-même, par un
     zoom du cadre sur ordinateur, par le texte sur téléphone (voir AU-DELÀ
     DE 125 %, SUR TÉLÉPHONE). Le parcours, fait de grands titres plutôt que de longs textes,
     se tient plus petit que les cours (Emmanuel : « la page est trop
     zoomée ») : trois crans plus bas, et, sur ordinateur, la page entière
     sous son propre zoom (voir ZOOM_PARCOURS). Sur téléphone, le parcours n'a pas de zoom : sur
     l'iPhone, le zoom élargit la page sans réduire le texte, et le
     parcours n'y avait pas la même taille que l'onglet « Vues
     d'ensemble » (Emmanuel : « quand on passe de cours à vue d'ensemble,
     le zoom change »).
     Le réglage que gardait Étude avant (« _reglages », en crans depuis le
     plus grand) devient, une seule fois, celui du site s'il n'en a pas. */
  const CRANS_COURS=[.85,.925,1,1.08,1.16,1.25], CRANS_PARCOURS=[.9,1,1.1,1.2,1.3];
  const cleTaille=()=>{try{return (matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:720px)').matches)?'lv_taille_mobile':'lv_taille_pc';}catch(_){return 'lv_taille_pc';}};
  function tailleSite(){
    let v=NaN;
    try{v=parseFloat(localStorage.getItem(cleTaille())||localStorage.getItem('lv_taille'));}catch(_){}
    if(!(v>0)){
      const r=parseInt(lLit('taille','_reglages')||'',10);
      v=r>=0&&r<CRANS_COURS.length?CRANS_COURS[CRANS_COURS.length-1-r]:1;
      if(r>=0)poseTailleSite(v);
    }
    return v;
  }
  function poseTailleSite(v){
    try{localStorage.setItem(cleTaille(),String(v));}catch(_){}
    document.documentElement.style.setProperty('--lvz',v);
  }
  /* le cran des moteurs (compté depuis le plus grand cran des cours) et
     l'agrandissement que le site ajoute au-delà de 125 % */
  function rangSite(){
    const v=Math.min(tailleSite(),1.25);
    let i=0; CRANS_COURS.forEach((c,j)=>{if(c<=v+1e-6)i=j;});
    return CRANS_COURS.length-1-i;
  }
  /* ── SUR ORDINATEUR, LES COURS SONT UN PEU PLUS GRANDS ──
     Un cours, sur ordinateur, se montre tout entier un peu agrandi (textes,
     cadres, marges, comme le zoom du navigateur à 133 %), indépendamment de
     la taille du texte (Emmanuel : « je suis obligé de mettre mon
     navigateur à 110 % pour être à l'aise », puis, deux fois, « augmente
     le zoom des cours de 10 pour cent »). Le téléphone n'est pas
     concerné. */
  const surPC=()=>cleTaille()==='lv_taille_pc';
  const zoomPour=genre=>surPC()?(genre==='parcours'?ZOOM_PARCOURS:genre==='diagramme'?ZOOM_DIAGRAMME_PC:genre==='cours'?ZOOM_COURS_PC:1)*Math.max(1,tailleSite()/1.25):1;
  /* ── AU-DELÀ DE 125 %, SUR TÉLÉPHONE ──
     Sur ordinateur, au-delà de 125 %, le site agrandit le cadre entier
     (zoom). Sur téléphone, il n'y a jamais de zoom : sur l'iPhone, le zoom
     élargit la page sans agrandir le texte, si bien que le réglage du site
     n'y faisait rien. Le site agrandit donc le texte lui-même, par la
     taille que chaque moteur donne à son texte (--z pour les cours et le
     parcours, --dz pour les diagrammes), pour qu'un seul réglage vaille
     partout (Emmanuel : « ça fait bien sur 1 avec tout le site ? »). */
  const surplusTel=()=>surPC()?1:Math.max(1,tailleSite()/1.25);
  /* Un cours, sur téléphone, se lit à 18 px comme la Bible et les vies des
     saints : à 20,5 px, la taille de son moteur, le texte grossissait
     d'une page à l'autre et ses lignes étaient trop courtes. Ses petits
     textes (descriptions, fiches) se réduisent moins, pour rester lisibles.
     Même seuil de largeur que le texte de la Bible (habillage/bible.css) :
     une tablette, ou un téléphone tenu à l'horizontale, garde 20,5 px. */
  const COURS_TEL=18/20.5, COURS_TEL_PETITS=.93;
  const texteTel=genre=>{
    if(surPC()||(genre!=='cours'&&genre!=='parcours'))return '';
    const f=surplusTel(), e=poseRang({},genre,rangSite()), z=(genre==='parcours'?e.z:e.taille)*f;
    const large=f===1?'':':root{--z:'+z.toFixed(3)+'!important}';
    if(genre==='parcours')return large&&'<style>'+large+'</style>';
    const petits=[['.bnr-note',14],['.pc-d',15],['.pc-t',16],['.it-n,.cl-d,.fiche-t,.fiche li',17]].map(([q,n])=>q+'{font-size:'+(n*z*COURS_TEL_PETITS).toFixed(2)+'px!important}').join('');
    return '<style>'+large+'@media(max-width:720px){:root{--z:'+(z*COURS_TEL).toFixed(3)+'!important}'+petits+'}</style>';
  };
  const DECALAGE_PARCOURS=3, ZOOM_PARCOURS=1.1725, ZOOM_COURS_PC=1.331;
  /* un diagramme se montre plus petit qu'un cours : à taille égale, ses
     titres en capitales espacées et sa police paraissent plus gros.
     Sur ordinateur, tout le diagramme a un zoom de 102,85 % (85 % agrandis
     de 10 %, puis encore de 10 % : Emmanuel : « diagramme 110 », puis
     « augmente le zoom des cours et des diagrammes de 10 pour cent »). Sur téléphone, il n'a
     aucun zoom : seul son texte est réduit, dans la proportion qu'avait le
     diagramme sur ordinateur à 85 % par rapport au cours agrandi à 110 % (le
     cours, agrandi depuis, n'y change rien) (Emmanuel : « trouve l'équivalent
     de PC pour mobile »), par la taille que le moteur donne à tout son texte :
     le téléphone ne suit donc pas l'agrandissement de l'ordinateur. Le
     zoom, sur l'iPhone, élargit la mise en page sans réduire le texte ;
     réduire le texte seul se voit pareil partout. */
  const ZOOM_DIAGRAMME_PC=1.0285, TEXTE_DIAGRAMME_TEL=.85/1.1;
  /* ── PAS DE BARRE DE PROGRESSION DANS LE PARCOURS ──
     Le parcours se lit sans barre de progression (Emmanuel l'a retirée) :
     le site masque, dans le cadre, celle que dessine le moteur du parcours.
     L'état de chaque sujet reste affiché sur le sujet lui-même. */
  const SANS_BARRE='<style>#w .prg{display:none!important}</style>';
  /* ── PAS DE RÉGLAGE DE TAILLE DANS ÉTUDE ──
     La taille du texte ne se règle qu'à un endroit, pour tout le site
     (Emmanuel : « si c'est un seul réglage, supprime l'option dans
     Étude ») : le site masque, dans le cadre, le A− / A / A+ que dessinent
     les moteurs, au pied du parcours et dans les réglages de chaque cours
     (le bouton « Enregistrer » des cours reste). */
  const SANS_TAILLE_PARCOURS='<style>#w .pied{display:none!important}</style>';
  const SANS_TAILLE_COURS='<style>.rgl .tz{display:none!important}</style>';
  /* ── LES COURS EN NOIR ET CRÈME ──
     Le moteur des cours donne à chaque leçon une couleur (du violet au
     rouge) et en tire ses dégradés. Dans Étude, tout passe à la crème, la
     couleur d'accent du site, comme le parcours (Emmanuel : « il faut aussi
     supprimer les couleurs des cours »), dans la crème forte du site
     (#d3ae6a, --h-or-fort), celle des éléments moyens et grands : la crème
     d'accent paraît presque blanche sur un grand titre (Emmanuel : « il
     faut augmenter un peu la couleur », « encore un peu »). Les grands
     chiffres des parties du parcours, sur ordinateur, et les diagrammes
     (ci-dessous) prennent la même ; les petits repères gardent la crème
     d'accent. Le titre de la leçon, les mots
     clés et l'étiquette « Pour commencer » la portent aussi, sans quoi le moteur leur donnerait du blanc. Les fichiers de cours restent tels
     quels : seule la couleur affichée change. */
  /* ── LES DIAGRAMMES EN NOIR ET CRÈME ──
     Les couleurs vives d'un diagramme passent à la crème au moment où Étude
     l'ouvre (Emmanuel : « supprimer les couleurs des cours et diagrammes »),
     le fichier restant tel quel : la palette des blocs du moteur, la couleur
     posée sur un bloc et chaque couleur vive des figures. Seules restent les
     couleurs qui portent un sens dans un dessin ou un schéma (Emmanuel :
     « pas tout supprimer », « peut-être pas tout non plus dans les schémas »),
     décidées diagramme par diagramme dans parcours/couleurs-diagrammes.json
     (COULEURS_DIAG) : « garder » la laisse, « blanc » la change en blanc
     atténué, pour qu'une opposition de deux choses reste lisible face à la
     crème. Le gris, le blanc et le noir ne bougent pas. Les titres des
     sections restent blancs, non crème (Emmanuel : « les titres de section
     des diagrammes ne doivent pas être en accent »). */
  const CREME_RGB=[211,174,106],BLANC_RGB=[200,200,200];
  const vive=(r,g,b)=>{const M=Math.max(r,g,b)/255,m=Math.min(r,g,b)/255,l=(M+m)/2,d=M-m;if(!d)return false;const sat=d/(1-Math.abs(2*l-1));return sat>.25&&l>.15&&l<.92;};
  const hexDe=(r,g,b)=>'#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
  function recolore(doc,fichier){
    const regle=(typeof COULEURS_DIAG==='object'&&COULEURS_DIAG&&COULEURS_DIAG[fichier])||{};
    const garde=new Set((regle.garder||[]).map(c=>String(c).toLowerCase().replace(/\s+/g,'')));
    const blanc=new Set((regle.blanc||[]).map(c=>String(c).toLowerCase().replace(/\s+/g,'')));
    const vers=cle=>blanc.has(cle)?BLANC_RGB:CREME_RGB;
    /* « &#160; » et les autres entités numériques ne sont pas des couleurs */
    const hex=t=>t.replace(/(&?)#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g,(x,amp,h)=>{if(amp)return x;const H=h.length===3?h.replace(/./g,'$&$&'):h,r=parseInt(H.slice(0,2),16),g=parseInt(H.slice(2,4),16),b=parseInt(H.slice(4,6),16),cle=x.toLowerCase();
      if(!vive(r,g,b)||garde.has(cle))return x;return hexDe(...vers(cle));});
    const rgb=t=>t.replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g,(x,r,g,b)=>{const cle='rgb('+(+r)+','+(+g)+','+(+b)+')';
      if(!vive(+r,+g,+b)||garde.has(cle))return x;const c=vers(cle);return x.replace(/\(\s*\d+\s*,\s*\d+\s*,\s*\d+/,'('+c.join(','));});
    doc=doc.replace(/var PAL=\[[^\]]*\]/,"var PAL=['#d3ae6a']");
    /* ce qui s'ouvre (une carte, un élément, une section) ne porte plus de
       trait vertical à gauche : comme les notes de la Bible et la page d'une
       note, il se pose sur une bande du gris à peine marqué des lignes de
       titre des cadres de Mémoriser, le même partout sur le site (Emmanuel :
       « cette vignette est aussi dans les diagrammes », « le gris doit être
       le même partout ») */
    doc=doc.replace('</head>','<style>.sct{color:#fff!important}html:root{--bar:0 0 0 transparent}html .crd.xo>.crd-b{background:linear-gradient(rgba(255,255,255,.045),rgba(255,255,255,.045)),#000}</style></head>');
    const a=doc.indexOf('<template id="contenu">'),b=a<0?-1:doc.indexOf('</template>',a);
    if(a<0||b<0)return doc;
    return doc.slice(0,a)+rgb(hex(doc.slice(a,b)))+doc.slice(b);
  }
  /* La question de départ d'une leçon (« Pour commencer ») se pose, avec
     son étiquette et son texte, sur une bande du gris à peine marqué des
     lignes de titre des cadres (le même partout sur le site), sans
     trait à gauche, comme une note de la Bible ; la question prend la
     police des titres du cours (piste A, choix d'Emmanuel). Voir CREME_COURS.
     La leçon où l'on est, dans le sommaire, se reconnaît à son fond éclairé,
     sans trait à gauche (Emmanuel : pas de trait de sélection). Trois traits
     de moins dans un cours (Emmanuel) : le trait sous le
     sous-titre de l'ouverture, avec sa marge ; le petit carré devant
     « Bilan », dans le sommaire, et le filet droit sous celui du titre de la
     leçon, en haut des objectifs et prérequis, avec la marge qu'il
     ménageait : le titre garde son seul trait qui s'éteint vers la droite,
     et les objectifs suivent à la distance ordinaire. Le texte suivi
     d'une leçon s'étend sur toute la largeur de la leçon, jusqu'au bord
     droit des encadrés : il ne laisse plus de marge à droite, et la page
     paraît centrée (Emmanuel : « texte à la largeur des encadrés »). La
     barre du haut a un fond plein, de la couleur de la page : le texte ne
     se devine pas dessous (Emmanuel : « la barre ne doit pas être
     transparente, ni floue ou quoi que ce soit ») */
  const RETOUCHES_COURS='<style>.col{max-width:none!important}#barre{background:#0a0a0a!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.bnr-fil{display:none!important}#som .se.on{box-shadow:none!important}#som .se.sx .carre{display:none!important}.ouvl{box-shadow:none!important;padding-top:0!important}</style>';
  /* ── LES EXERCICES, L'AUTOÉVALUATION ET LES MOTS CLÉS ──
     Le texte des cadres d'exercice et d'autoévaluation est aligné aux deux
     bords, comme celui de la leçon, et le bouton « Voir le corrigé » est
     centré (Emmanuel).
     Sur téléphone, les mots clés se serrent pour tenir à plusieurs sur une
     ligne (Emmanuel : « certains sont à la ligne alors qu'ils pourraient
     être à côté ») : cases un peu plus étroites, et, quand un autre ordre
     prend moins de lignes, chaque mot comble la place qu'il peut. Leur
     police a des lettres toutes de même largeur : la place de chaque mot se
     calcule d'après son nombre de lettres, sans rien mesurer, et l'ordre est
     posé avant que le mot soit peint. */
  const EXERCICES_COURS='<style>.exo .qst,.exo .qst p,.exo .qst li,.js .js-t{text-align:justify!important;hyphens:auto!important;-webkit-hyphens:auto!important}.exo>.btr{display:flex!important;width:max-content;margin-left:auto!important;margin-right:auto!important}'
    +'@media(max-width:640px){.mots{gap:6px!important}.mots .mc{padding-left:7px!important;padding-right:7px!important;letter-spacing:.03em!important}}</style>'
    +'<scr'+'ipt>'+String.raw`(function(){
function range(m){var B=[].slice.call(m.querySelectorAll(':scope>.mc')),W=window.innerWidth>640?0:window.innerWidth-32;
if(!W||B.length<3){B.forEach(function(b){b.style.order='';});return;}
var L=B.map(function(b){return Math.min(W,b.textContent.length*(11*.6+11*.03)+15);});
function remplit(o){var R=[];o.forEach(function(i){for(var k=0;k<R.length;k++)if(R[k].l+6+L[i]<=W){R[k].l+=6+L[i];R[k].i.push(i);return;}R.push({l:L[i],i:[i]});});return R;}
var suite=B.map(function(_,i){return i;}),n=1,x=0;
L.forEach(function(l){if(x&&x+6+l>W){n++;x=l;}else x+=(x?6:0)+l;});
var R=remplit(suite),T=remplit(suite.slice().sort(function(a,b){return L[b]-L[a];}));if(T.length<R.length)R=T;
if(R.length>=n){B.forEach(function(b){b.style.order='';});return;}
R.sort(function(a,b){return Math.min.apply(null,a.i)-Math.min.apply(null,b.i);});
var p=0;R.forEach(function(r){r.i.sort(function(a,b){return a-b;}).forEach(function(i){B[i].style.order=p++;});});}
function tous(z){[].forEach.call(z.querySelectorAll('.mots'),range);}
tous(document);
new MutationObserver(function(l){l.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;if(n.classList.contains('mc')&&n.parentElement)range(n.parentElement);else tous(n);});});}).observe(document.body,{childList:true,subtree:true});
var w=window.innerWidth;window.addEventListener('resize',function(){if(window.innerWidth!==w){w=window.innerWidth;tous(document);}});
})();`+'</scr'+'ipt>';
  /* ── LE GESTE DU CHEVRON D'UNE BARRE DE COURS ──
     Une seule écriture pour les deux endroits où vit la barre d'un cours :
     dans le cadre du cours (son texte y est posé tel quel, voir
     BARRE_COURS) et, sur téléphone, dans la page (poseBarreDehors). R est
     l'arbre où chercher la barre, H l'élément qui porte la marque
     « data-lv-rangee », envoie(r) prévient du choix fait par un toucher,
     apres() suit chaque changement de forme. Elle rend de quoi poser la
     forme sans mouvement (un choix venu d'ailleurs). Elle ne s'appuie sur
     rien d'extérieur à elle-même.
     Le geste est animé comme celui de la barre du site : le texte s'efface
     en fondu pendant que la barre se resserre vite jusqu'au mince bandeau,
     le chevron glissant au centre en se retournant ; en ressortant, plus
     doucement, le mouvement inverse et le texte revient en fondu. Aucun
     mouvement si l'appareil demande d'en réduire. */
  function lvBarreGeste(R,H,envoie,apres){
    var D=document,enc=false;
    function dit(){var p=R.querySelector("#barre .lv-pg");if(!p)return;var r=H.hasAttribute("data-lv-rangee");p.setAttribute("aria-expanded",r?"false":"true");var m=r?"Afficher la barre":"Ranger la barre";p.setAttribute("aria-label",m);p.title=m;}
    function regle(r){if(r)H.setAttribute("data-lv-rangee","");else H.removeAttribute("data-lv-rangee");dit();if(apres)apres();}
    function pose(){var b=R.querySelector("#barre .bh");if(!b)return false;if(b.querySelector(".lv-pg"))return true;var p=D.createElement("button");p.type="button";p.className="lv-pg";
      p.innerHTML='<svg viewBox="0 0 30 9" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 6.2 15 2.4l8 3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var c=b.querySelector(".bh-cours");if(c)c.insertAdjacentElement("afterend",p);else b.insertBefore(p,b.firstChild);
      /* un toucher pendant le geste ne compte pas : le choix gardé sur l'appareil dirait autre chose que la barre */
      p.addEventListener("click",function(e){e.stopPropagation();if(enc)return;var r=!H.hasAttribute("data-lv-rangee");anime(b,p,r);if(envoie)envoie(r);});dit();return true;}
    function anime(b,p,r){var calme=!b.animate;try{calme=calme||matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){}if(calme){regle(r);return;}enc=true;
      var E=r?"cubic-bezier(.4,0,1,1)":"cubic-bezier(.2,.7,.3,1)",T=r?240:380,sv=p.querySelector("svg"),au=Array.prototype.filter.call(b.children,function(e){return e!==p;});
      function ht(){return parseFloat(getComputedStyle(b).height)||0;}function fin(){enc=false;}
      var h0=ht(),r0=p.getBoundingClientRect();if(r)H.setAttribute("data-lv-rangee","");else H.removeAttribute("data-lv-rangee");
      var h1=ht(),r1=p.getBoundingClientRect(),k=(p.offsetWidth&&r1.width/p.offsetWidth)||1;
      /* le chemin du chevron : de sa place dans la barre ouverte à sa place
         dans la barre rangée. La barre qui se resserre le remonte déjà (il
         reste à mi-hauteur) : le glissement ne compte donc que ce qui manque,
         mesuré dans la barre ouverte tenue à la hauteur de la barre rangée.
         Compté depuis la barre à pleine hauteur, il s'ajouterait à cette
         montée et le chevron dépasserait le haut avant de revenir. */
      var rr=r?r1:r0;H.removeAttribute("data-lv-rangee");b.style.height=(r?h1:h0)+"px";var rm=p.getBoundingClientRect();b.style.height="";
      var dx=((rr.left+rr.width/2)-(rm.left+rm.width/2))/k,dy=((rr.top+rr.height/2)-(rm.top+rm.height/2))/k;
      /* se ranger : la barre garde son contenu pendant qu'elle se resserre, et
         ne prend sa forme rangée qu'à la fin ; ressortir : la barre ouverte se
         pose et s'agrandit, son contenu revient en fondu */
      if(r){if(sv)sv.style.transition="none";
        var an=[b.animate([{height:h0+"px",overflow:"hidden"},{height:h1+"px",overflow:"hidden"}],{duration:T,easing:E,fill:"forwards"}),p.animate([{transform:"none"},{transform:"translate("+dx+"px,"+dy+"px)"}],{duration:T,easing:E,fill:"forwards"})];
        if(sv)an.push(sv.animate([{transform:"none"},{transform:"rotate(180deg)"}],{duration:T,easing:E,fill:"forwards"}));
        au.forEach(function(e){an.push(e.animate([{opacity:1},{opacity:0}],{duration:Math.round(T*.6),easing:"ease-out",fill:"forwards"}));});
        an[0].finished.then(function(){regle(true);an.forEach(function(x){x.cancel();});if(sv)requestAnimationFrame(function(){sv.style.transition="";});fin();},function(){regle(true);if(sv)sv.style.transition="";fin();});return;}
      regle(false);b.animate([{height:h0+"px",overflow:"hidden"},{height:h1+"px",overflow:"hidden"}],{duration:T,easing:E});
      var a=p.animate([{transform:"translate("+dx+"px,"+dy+"px)"},{transform:"none"}],{duration:T,easing:E});
      au.forEach(function(e){e.animate([{opacity:0},{opacity:1}],{duration:T,delay:60,easing:"ease-out",fill:"backwards"});});a.finished.then(fin,fin);}
    if(!pose()){var o=new MutationObserver(function(){if(pose())o.disconnect();});o.observe(R===D?D.documentElement:R,{childList:true,subtree:true});}
    return regle;
  }
  /* ── LA BARRE DU HAUT D'UN COURS SE RANGE ──
     Comme la barre du site, la barre du haut d'un cours porte, juste après
     le nom du cours, un chevron qui la range en un mince bandeau, le
     chevron seul au centre, et la ressort (Emmanuel : « fais comme la barre
     du haut du site »). Le cadre n'a pas de stockage à lui : la page garde
     le choix sur l'appareil (lv_barre_cours) et le pose sur le document
     du cadre à sa construction (BARRE_RANGEE) ; un changement est aussitôt
     transmis aux autres cadres ouverts, où il se pose sans mouvement : ces
     cadres-là ne sont pas à l'écran. Le geste lui-même est celui de
     lvBarreGeste, dont le texte est posé dans le cadre. */
  const BARRE_COURS='<style>#barre .lv-pg{flex:none;display:flex;align-items:center;justify-content:center;width:36px;height:36px;margin:0 0 0 -8px;padding:0;border:0;background:none;color:rgba(255,255,255,.6);cursor:pointer;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;transition:color .3s}'
    +'#barre .lv-pg:hover,#barre .lv-pg:focus-visible{color:#e6d0a0;outline:none}#barre .lv-pg svg{display:block;width:22px;height:8px;transition:transform .3s}'
    +'html[data-lv-rangee] #barre .bh{display:block;height:auto;padding:0}html[data-lv-rangee] #barre .bh>*:not(.lv-pg){display:none!important}'
    +'html[data-lv-rangee] #barre .lv-pg{width:100%;height:auto;margin:0;padding:7px 0 8px;color:rgba(231,224,207,.42)}html[data-lv-rangee] #barre .lv-pg:hover,html[data-lv-rangee] #barre .lv-pg:focus-visible{color:#e6d0a0}'
    +'html[data-lv-rangee] #barre .lv-pg svg{width:30px;height:9px;transform:rotate(180deg)}'
    /* sur un écran tactile, le doigt parti, le navigateur croit parfois
       qu'il survole encore : le chevron garde alors sa couleur de repos
       (Emmanuel : « il garde sa luminosité, ça distrait »). Les fichiers des
       initiations portent la règle du survol eux aussi, d'où les !important. */
    +'@media (hover:none),(pointer:coarse){#barre .lv-pg:hover{color:rgba(255,255,255,.6)!important}html[data-lv-rangee] #barre .lv-pg:hover{color:rgba(231,224,207,.42)!important}}</style>'
    +'<scr'+'ipt>(function(){var regle=('+lvBarreGeste.toString()+')(document,document.documentElement,'
    +'function(r){try{parent.postMessage({lvBarreCours:r?1:0},"*");}catch(e){}},function(){try{window.dispatchEvent(new Event("resize"));}catch(e){}});'
    +'window.addEventListener("message",function(e){if(e.source===parent&&e.data&&"lvBarre" in e.data)regle(!!e.data.lvBarre);});'
    +'})();</scr'+'ipt>';
  /* ── LE SOMMAIRE D'UN COURS ARRIVE D'UN SEUL TENANT ──
     Le moteur des cours fait arriver les lignes du sommaire l'une après
     l'autre, en cascade ; dans Étude, elles arrivent d'un seul tenant avec
     le volet, comme l'onglet Bible (Emmanuel : « retire-la »). Les fichiers
     de cours restent tels quels, et le moteur, fermé sur lui-même, ne se
     règle pas de l'extérieur : l'entrée de chaque ligne du sommaire (un
     glissement depuis la gauche) est jouée sans durée, donc aussitôt. */
  const SANS_CASCADE='<scr'+'ipt>(function(){var A=Element.prototype.animate;if(!A)return;Element.prototype.animate=function(k,o){try{if(o&&typeof o==="object"&&this.matches&&this.matches("#som .se")&&k&&k[0]&&/translateX/.test(k[0].transform||"")){o.duration=0;o.delay=0;}}catch(e){}return A.call(this,k,o);};})();</scr'+'ipt>';
  const BARRE_RANGEE=()=>{try{return localStorage.getItem('lv_barre_cours')==='1';}catch(_){return false;}};
  /* ── LES RÉFÉRENCES SEULES SE TOUCHENT ──
     Dans un cours ou un diagramme, une référence biblique écrite seule
     (« Romains 1:5 », « Genèse 15:5-6 », « Jean 3:16, 18 », « le Psaume 8 », « Genèse 1-11 »)
     ouvre le passage dans le tiroir de la Bible, sans le copier pour le
     chercher (Emmanuel). Le verset cité en entier, texte entre guillemets
     puis référence en gras, n'en a pas besoin : sa référence reste telle
     quelle. Comme ailleurs sur le site, ce qui se touche ne se souligne
     pas : la référence prend la crème, avec la parenthèse qui l'entoure. Le cadre, sans accès à la Bible,
     reçoit les noms des livres (et leur nombre de chapitres, pour qu'un
     « Jean 23 » ne passe pas pour une référence) et demande l'ouverture à
     la page par un message ; il ne parcourt que ce qui s'ajoute à la page,
     une fois (les leçons se construisent au fil de la lecture). Le
     sommaire et la barre du haut ne sont pas touchés : on y choisit une
     leçon. Le geste passe avant le moteur du contenu (une carte de
     diagramme ne se déplie pas pour autant). */
  function refsCliquables(livres){
    var D=document,BL='[\\s\\u00a0\\u202f]+',noms=livres.map(function(l){return l[0];}).sort(function(a,b){return b.length-a.length;});
    var motif=noms.map(function(n){return n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/ /g,BL);}).join('|');
    var re=new RegExp('(?<![\\p{L}\\d])('+motif+')'+BL+'(\\d{1,3})(?:[:.](\\d{1,3})(?:[\\-\\u2010-\\u2013]\\d{1,3})?((?:,[\\s\\u00a0]?\\d{1,3}(?:[\\-\\u2010-\\u2013]\\d{1,3})?(?![\\s\\u00a0]+(?:'+motif+')))*)|[\\-\\u2010-\\u2013]\\d{1,3}(?:[:.]\\d{1,3})?)?(?![\\d\\p{L}]|[:.]\\d|[\\-\\u2010-\\u2013]\\d)','gu');
    var nch={};livres.forEach(function(l){nch[l[0].replace(/\s+/g,' ')]=l[1];});
    var st=D.createElement('style');
    st.textContent='.lv-ref{color:#d3ae6a;cursor:pointer;text-decoration:none;transition:color .25s;-webkit-tap-highlight-color:transparent}.lv-ref:hover,.lv-ref:focus-visible{color:#efe6cf;outline:none}';
    D.head.appendChild(st);
    var EXCLU='script,style,textarea,input,select,button,a,svg,code,#som,#barre,.lv-ref';
    function citation(t){var b=t.parentElement&&t.parentElement.closest('b,strong');if(!b)return false;
      var p=b.previousSibling;while(p&&p.nodeType===3&&!/\S/.test(p.nodeValue))p=p.previousSibling;
      return !!(p&&(/»\s*$/.test(p.textContent)||(p.nodeType===1&&/^(I|EM)$/.test(p.tagName))));}
    function traite(t){
      var v=t.nodeValue;if(!v||!/\d/.test(v))return;
      var e=t.parentElement;if(!e||e.closest(EXCLU)||citation(t))return;
      /* les parenthèses qui n'enferment que des références prennent la crème avec elles */
      var PAR={},o=-1;
      while((o=v.indexOf('(',o+1))>=0){var c=v.indexOf(')',o);if(c<0)break;re.lastIndex=0;
        if(!v.slice(o+1,c).replace(re,'').replace(/\d{1,3}:\d{1,3}(?:[\-\u2010-\u2013]\d{1,3})?/g,'').replace(/[\s\u00a0\u202f;,]|\bet\b|\bcf\./g,'')&&re.test(v.slice(o+1,c))){PAR[o]=1;PAR[c]=1;}}
      re.lastIndex=0;var m,de=0,frag=null;
      while((m=re.exec(v))){
        var livre=m[1].replace(/[\s\u00a0\u202f]+/g,' '),ch=+m[2];
        if(!ch||ch>(nch[livre]||0))continue;
        var a=m.index,z=m.index+m[0].length;
        if(a>de&&PAR[a-1])a--;
        if(PAR[z])z++;
        frag=frag||D.createDocumentFragment();
        frag.appendChild(D.createTextNode(v.slice(de,a)));
        var sp=D.createElement('span');sp.className='lv-ref';sp.setAttribute('role','link');sp.tabIndex=0;
        sp.setAttribute('data-ref',m[0]);sp.textContent=v.slice(a,z);sp.title='Ouvrir dans la Bible';frag.appendChild(sp);de=z;
        /* la suite du même livre après un point-virgule (« Romains 1:5 ; 16:26 ») */
        var n,SUITE=/^([\s\u00a0\u202f]*;[\s\u00a0\u202f]*)(\d{1,3}:\d{1,3}(?:[\-\u2010-\u2013]\d{1,3})?(?:,[\s\u00a0]?\d{1,3})*)(?![\d\p{L}:])/u;
        while(!PAR[z-1]&&(n=SUITE.exec(v.slice(de)))){var c2=+n[2].split(':')[0];if(!c2||c2>(nch[livre]||0))break;
          frag.appendChild(D.createTextNode(n[1]));var s2=D.createElement('span');s2.className='lv-ref';s2.setAttribute('role','link');s2.tabIndex=0;s2.title='Ouvrir dans la Bible';
          s2.setAttribute('data-ref',livre+' '+n[2]);z=de+n[0].length;if(PAR[z])z++;s2.textContent=v.slice(de+n[1].length,z);frag.appendChild(s2);de=z;}
        re.lastIndex=de;
      }
      if(!frag)return;frag.appendChild(D.createTextNode(v.slice(de)));t.parentNode.replaceChild(frag,t);
    }
    function parcourt(n){
      if(n.nodeType===3){traite(n);return;}
      if(n.nodeType!==1||n.closest(EXCLU))return;
      var w=D.createTreeWalker(n,NodeFilter.SHOW_TEXT),l=[],x;while((x=w.nextNode()))if(/\d/.test(x.nodeValue))l.push(x);
      l.forEach(traite);
    }
    var file=[],prevu=false;
    function vide(){prevu=false;var l=file;file=[];l.forEach(function(n){if(n.isConnected)parcourt(n);});}
    new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.classList&&n.classList.contains('lv-ref'))return;file.push(n);});});
      if(file.length&&!prevu){prevu=true;requestAnimationFrame(vide);}}).observe(D.documentElement,{childList:true,subtree:true});
    function pret(){if(D.body)parcourt(D.body);}
    if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',pret);else pret();
    function ouvre(e){var r=e.target.closest&&e.target.closest('.lv-ref');if(!r)return;
      if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      try{parent.postMessage({lvRef:(r.getAttribute('data-ref')||r.textContent).replace(/[\u00a0\u202f]/g,' ')},'*');}catch(_){}}
    window.addEventListener('click',ouvre,true);window.addEventListener('keydown',ouvre,true);
  }
  /* les noms des livres, lus une fois dans l'index de la Bible */
  let LIVRES_P=null;
  const livresBible=()=>LIVRES_P||(LIVRES_P=fetch('/bible-data/index.json').then(r=>r.ok?r.json():null).then(i=>{
    const l=((i&&i.livres)||[]).map(x=>[x.nom,x.nch||1]);
    const ps=l.find(x=>x[0]==='Psaumes');if(ps)l.push(['Psaume',ps[1]]);
    return l;
  }).catch(()=>[]));
  const REFS=async()=>{const l=await livresBible();return l.length?'<scr'+'ipt>('+refsCliquables.toString()+')('+JSON.stringify(l)+')</scr'+'ipt>':'';};
  const CREME_COURS='<style>*,*::before,*::after{--a:#d3ae6a!important;--r:211 174 106!important;--c:#d3ae6a!important;--arc:linear-gradient(90deg,#d3ae6a,#d3ae6a)!important;--arcx:linear-gradient(90deg,transparent,#d3ae6a,transparent)!important}.ph-t,.terme{color:#d3ae6a!important}.cmc{box-shadow:none!important;background:rgba(255,255,255,.045)!important;padding:24px 26px 22px!important}.cmc .cmc-q{font-family:var(--fc)!important;font-weight:600!important;font-size:calc(26px * var(--z,1.25))!important;margin:10px 0 14px!important}@media (max-width:640px){.cmc{padding:20px 18px 18px!important}.cmc .cmc-q{font-size:calc(22px * var(--z,1.25))!important}}.cmc .lab{color:#d3ae6a!important;box-shadow:inset 0 0 0 1px #d3ae6a!important}</style>';
  /* ── LES BLOCS DU PARCOURS SE REPLIENT ──
     Le parcours s'ouvre blocs repliés : on voit d'un coup d'œil les dix-huit
     blocs, et on déplie celui qu'on veut (Emmanuel : « c'est mieux pour la
     navigation »). Le site redessine donc, dans le cadre, l'en-tête de chaque
     bloc en grand titre (numéro du bloc, nom, nombre de thèmes, chevron),
     sans étiquette d'avancement : tous les cours sont écrits (Emmanuel :
     « vu que tout est fait, retire les étiquettes ») ;
     un clic, sur le nom comme sur la flèche, l'ouvre ou le ferme. Le parcours s'ouvre tous blocs repliés (lvBlocsOuverts, vide). Un lien ou
     un saut vers un thème ouvre d'abord son bloc ; la flèche « tout ouvrir ou
     tout replier » du parcours n'ouvre et ne replie que les blocs.
     Le parcours n'est pas un diagramme (Emmanuel : « ce n'est pas un
     diagramme ») : ni « + », ni explications qui se déplient, ni bannière
     qui se touche, et les thèmes ne se déplient pas, puisque le bouton du
     cours mène déjà à la liste de leurs cours. Seuls se touchent les blocs,
     le bouton du cours d'un thème (la caméra dans les vues d'ensemble),
     les onglets, « Reprendre » et la flèche ; le site masque le reste que
     dessine le moteur et arrête ses clics avant lui. Au-dessus des blocs, « Reprendre »
     rouvre le dernier cours ouvert (message lvReprise, voir reprise) ; dans les
     vues d'ensemble, le même bouton rouvre le dernier audio écouté (message
     lvRepriseVue, voir repriseVue). Le script passe en tête du
     document, avant le moteur du parcours, pour entendre ces messages le
     premier. Le fichier du parcours reste tel quel. */
  const REPLI_BLOCS='<scr'+'ipt>'+String.raw`(function(){
var OUV={},PRET=false,REP=null,REPV=null,REPE=null;
/* ── LES GRANDES PARTIES ──
   Les blocs se rangent en grandes parties (parcours/divisions.json, posé par
   la fabrication) : chaque partie porte son chiffre romain et son titre, en
   colonne à gauche de ses blocs comme dans une table des matières (piste
   « sommaire de livre », choix d'Emmanuel), dans l'onglet « Cours » comme
   dans « Vues d'ensemble » (Emmanuel : « mieux séparer encore en donnant à
   ces divisions leur titre »). Sur téléphone, le titre passe au-dessus de
   ses blocs. Le titre ne se touche pas : il sépare, il n'ouvre rien. */
try{['500 29px "Cormorant Garamond"','400 15px "EB Garamond"','500 15px "EB Garamond"'].forEach(function(f){document.fonts.load(f,'Aéî').catch(function(){});});}catch(_){}
var DIVS=__LV_DIVS__,ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
/* un titre trop long pour une ligne passe sur deux, et sa boîte prend alors
   toute la place : le trait ne garde qu'un bout, poussé au bord. La boîte
   reprend donc la largeur de sa ligne la plus longue, pour que le trait parte
   juste après le texte, comme sous un titre d'une ligne ; la mesure se refait
   quand la largeur du parcours change (taille du texte, orientation) et quand
   les polices arrivent. */
function ajusteDivs(){[].forEach.call(document.querySelectorAll('#w .lv-dv-t'),function(t){t.style.width='';if(!t.firstChild||!t.offsetParent)return;
var r=document.createRange();r.selectNodeContents(t);var L=[].slice.call(r.getClientRects()).filter(function(x){return x.width>0;});if(!L.length)return;
var haut=L[0].top,deux=L.some(function(x){return Math.abs(x.top-haut)>2;});if(!deux)return;
var g=Math.min.apply(null,L.map(function(x){return x.left;})),d=Math.max.apply(null,L.map(function(x){return x.right;}));t.style.width=Math.ceil(d-g+1)+'px';});}
var ajD=0;function ajusteDivsBientot(){cancelAnimationFrame(ajD);ajD=requestAnimationFrame(ajusteDivs);}
try{new ResizeObserver(ajusteDivsBientot).observe(document.documentElement);}catch(_){window.addEventListener('resize',ajusteDivsBientot);}
try{document.fonts.ready.then(ajusteDivsBientot);}catch(_){}
/* une partie d'un seul bloc (sa colonne de titre est plus haute que lui) */
function seulBloc(k){var a=DIVS[k],b=DIVS[k+1];return !!a&&(b?b.n:Infinity)-a.n===1;}
function enteteDiv(d,k){return '<div class="lv-dv'+(k===0?' lv-d1':'')+'" role="heading" aria-level="2" style="'+teinteV(d.c)+'"><span class="lv-dv-n">'+(ROM[k]||k+1)+'</span><span class="lv-dv-t">'+escV(d.t)+'</span><span class="lv-dv-l"></span></div>';}
/* Le parcours n'a plus de couleurs : il est noir et crème comme le reste du
   site (Emmanuel : les couleurs servaient à différencier les parties, le
   chiffre romain et le titre de la partie le font maintenant). Il prend
   aussi les polices du site : Cormorant Garamond pour le titre et les
   blocs, EB Garamond pour le reste. Les règles d'origine restent dessous,
   et la fin de la feuille (« LE SOMMAIRE DE LIVRE ») les reprend. */
var css='#w .bh.lv-b{display:flex;align-items:center;gap:16px;margin:0;padding:22px 12px 22px 12px;border-top:1px solid rgba(255,255,255,.09);cursor:pointer;-webkit-user-select:none;user-select:none}'
+'#w .bh.lv-b.lv-premier{margin-top:32px}'
+'#w .lv-rep:not([hidden])+.bh.lv-b.lv-premier{margin-top:24px}'
+'#w .bh.lv-b:hover{background:rgb(var(--r) / .07)}'
+'#w .bh.lv-b .bh-l{display:none}'
+'#w .lv-bn{flex:none;font:700 12px/1 "JetBrains Mono",monospace;letter-spacing:.08em;color:var(--a);border:1px solid var(--a);padding:5px 8px}'
+'#w .lv-bt{flex:1;min-width:0;display:block}'
+'#w .bh.lv-b .bh-n{display:inline;font:700 30px/1.2 Inter,"Helvetica Neue",Arial,sans-serif;letter-spacing:0;text-transform:none;color:#fff}'
+'#w>.bnr{cursor:default}#w>.bnr:hover .bcn{border-color:rgba(255,255,255,.3)}'
+'#w .bnr>.xw,#w .xw.bp,#w .th-x,#w .th-p,#w .th-v,#w .th-sep,#w .th-c{display:none!important}'
+'#w .th-h{cursor:default}#w .th-h:hover,#w .th-h:active,#w .th.op>.th-h{background:none!important}#w .th.op>.th-h{position:static}#w .th-h:hover .th-t{text-shadow:none}'
+'#w .th-t{color:#fff}'
+'#w .th-h .lv-cours{margin-left:auto}'
+'#w .lv-bc{flex:none;font:700 11px/1 "JetBrains Mono",monospace;letter-spacing:.12em;color:rgba(255,255,255,.45);text-transform:uppercase}'
+'#w .lv-bv{flex:none;font:400 24px/1 "JetBrains Mono",monospace;color:rgba(255,255,255,.6);transition:transform .35s cubic-bezier(.2,.7,.3,1);padding:10px 12px;margin:-10px -6px -10px 0}'
+'#w .lv-bv:hover{color:var(--a)}'
+'#w .bh.lv-b.lv-o .lv-bv{transform:rotate(90deg);color:var(--a)}'
+'#w .bh.lv-b.lv-o{border-top-color:rgb(var(--r) / .6);background:rgb(var(--r) / .13)}'
+'#w .bh.lv-b.lv-o:hover{background:rgb(var(--r) / .18)}'
+'#w .lv-dans{margin-left:30px;padding-left:16px;border-left:1px solid rgb(var(--r) / .35)}'
+'#w .lv-dans.lv-dt{margin-bottom:0;padding-bottom:22px}'
+'#w .lv-dt{margin-bottom:22px}'
+'#w .lv-cache{display:none!important}'
+'#w .lv-fin{border-top:1px solid rgba(255,255,255,.09);margin-bottom:28px}'
+'#w .lv-rep{display:flex;align-items:center;gap:16px;margin:32px 0 0;padding:16px 20px;border:1px solid rgba(255,255,255,.2);background:#000;cursor:pointer;text-decoration:none;color:#fff}'
+'#w .lv-rep:hover{border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.04)}'
+'#w .lv-rep[hidden]{display:none}'
+'#w .lv-rep-l{flex:none;font:700 11px/1 "JetBrains Mono",monospace;letter-spacing:.14em;color:rgba(255,255,255,.5);text-transform:uppercase}'
+'#w .lv-rep-t{flex:1;min-width:0;font:600 20px/1.3 Inter,"Helvetica Neue",Arial,sans-serif}'
+'#w .lv-rep-v{flex:none;font:400 22px/1 "JetBrains Mono",monospace;color:rgba(255,255,255,.6)}'
+'#w .lv-be{flex:none;font:700 11px/1 "JetBrains Mono",monospace;letter-spacing:.12em;text-transform:uppercase;padding:5px 8px;border:1px solid currentColor}'
+'#w .lv-ong{display:flex;gap:28px;margin:28px 0 0;border-bottom:1px solid rgba(255,255,255,.14)}'
+'#w .lv-ong a{padding:10px 2px;font:600 15px/1.2 Inter,"Helvetica Neue",Arial,sans-serif;letter-spacing:.02em;color:rgba(255,255,255,.5);text-decoration:none;cursor:pointer;box-shadow:inset 0 -1px 0 transparent;transition:color .25s}'
+'#w .lv-ong a.on{color:#fff;box-shadow:inset 0 -1px 0 #e6d0a0;cursor:default}'
+'#w .lv-ong a:not(.on):hover{color:#fff}'
+'#w .lv-ong+.lv-rep{margin-top:24px}'
+'#w .lv-be.ok{color:var(--a)}#w .lv-be.part{color:rgba(255,255,255,.7)}#w .lv-be.avenir{color:rgba(255,255,255,.35)}#w .lv-be:empty{display:none}'
+'#w .lv-bk{flex:none;display:inline-flex;align-items:center;gap:10px}'
+'#w .lv-bki{display:inline-flex;align-items:center;gap:4px;font:500 12px/1 "EB Garamond",Georgia,serif;font-variant-numeric:tabular-nums;letter-spacing:.02em}'
+'#w .lv-bki svg{flex:none;display:block}'
+'#w .lv-bki b{font-weight:600}'
+'#w .lv-bki.fait{color:#fff}#w .lv-bki.cours{color:rgba(255,255,255,.7)}#w .lv-bki.avenir{color:rgba(255,255,255,.25)}'
+'#w .lv-vv .th-h .lv-bkt{margin-left:auto;margin-right:18px}#w .lv-vv .th-h .lv-bkt+.lv-cam{margin-left:0}'
+'@media (max-width:640px){#w .lv-vv .lv-bt::after{display:none}#w .lv-bk{gap:7px}#w .lv-bki{gap:3px;font-size:11px}#w .lv-bki svg{width:13px;height:13px}}'
+'#w .lv-dv{display:flex;align-items:center;gap:14px;margin:64px 0 12px;padding:0 12px}'
+'#w .lv-dv.lv-d1{margin-top:36px}'
+'#w .lv-dv+.bh.lv-b.lv-premier{margin-top:0}'
+'#w .lv-dv-n{flex:none;font:700 12px/1 "JetBrains Mono",monospace;letter-spacing:.1em;color:#000;background:#fff;padding:6px 9px}'
+'#w .lv-dv-t{flex:0 1 auto;min-width:0;font:700 15px/1.3 Inter,"Helvetica Neue",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#fff}'
+'#w .lv-dv-l{flex:1 1 24px;min-width:24px;height:1px;background:linear-gradient(90deg,rgb(var(--r) / .7),rgb(var(--r) / 0))}'
+'@media (max-width:640px){#w .lv-dv{gap:10px;margin-top:48px;padding:0 6px}#w .lv-dv.lv-d1{margin-top:30px}#w .lv-dv-t{font-size:13px;letter-spacing:.12em}#w .lv-dv-n{font-size:11px;padding:5px 7px}}'
+'@media (max-width:640px){#w .lv-be{font-size:10px;padding:4px 6px}#w .lv-rep{flex-wrap:wrap;gap:8px 12px;padding:14px 16px}#w .lv-rep-l{flex-basis:100%}#w .lv-rep-t{font-size:18px}#w .lv-dans{margin-left:14px;padding-left:10px}#w .bh.lv-b{gap:10px;padding:18px 6px}#w .bh.lv-b .bh-n{font-size:23px}#w .lv-bc{display:none}#w .lv-be{letter-spacing:.04em;padding:4px 5px}#w .lv-bv{padding:10px 4px;margin:-10px -4px -10px 0}}';
/* ── LE SOMMAIRE DE LIVRE ──
   (voir plus haut) Tout passe en crème ; la partie se tient dans une colonne
   à gauche de ses blocs, son chiffre romain en grand, son titre dessous ;
   chaque bloc se lit comme une ligne de table des matières, relié à son
   nombre de thèmes par des pointillés. Une partie d'un seul bloc garde la
   hauteur de son titre (lv-seul). */
css+='@font-face{font-family:"EB Garamond";font-style:normal;font-weight:400 800;font-display:block;src:url(__LV_ORIGINE__/polices-cours/site-eb-garamond-latin-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}@font-face{font-family:"EB Garamond";font-style:normal;font-weight:400 800;font-display:block;src:url(__LV_ORIGINE__/polices-cours/site-eb-garamond-latin-ext-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}@font-face{font-family:"Cormorant Garamond";font-style:normal;font-weight:400 700;font-display:block;src:url(__LV_ORIGINE__/polices-cours/site-cormorant-garamond-latin-normal.woff2) format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}@font-face{font-family:"Cormorant Garamond";font-style:normal;font-weight:400 700;font-display:block;src:url(__LV_ORIGINE__/polices-cours/site-cormorant-garamond-latin-ext-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF}'
+'#w{--fc:"Cormorant Garamond",Georgia,serif;--fe:"EB Garamond",Georgia,serif}'
+'#w .bh,#w .th,#w .lv-dv,#w .lv-vv .bh,#w .lv-vv .th{--a:#e6d0a0!important;--r:230 208 160!important}'
+'#w .bnr-t{font-family:var(--fc);font-weight:500;text-transform:none;letter-spacing:.01em;text-indent:0;font-size:40px}'
+'#w .bnr-s{font-family:var(--fe);letter-spacing:.16em;font-size:12px}'
+'#w .lv-ong a{font-family:var(--fe);font-size:17px;font-weight:500;letter-spacing:.01em}'
+'#w .lv-rep-l,#w .lv-be{font-family:var(--fe);font-weight:500}'
+'#w .lv-rep-t{font-family:var(--fc);font-weight:500;font-size:24px}'
+'#w .lv-rep-v,#w .lv-bv{font-family:var(--fe)}'
// « Reprendre » : un bouton crème plein sur toute la largeur, comme « Prier … » à l'accueil ; le mot « Reprendre » reste petit et discret devant le titre, et un chevron › remplace la flèche (Emmanuel : « le reprendre prend trop de place, et la flèche je ne l'aime pas »).
+'#w .lv-rep{border:0;background:#efe6cf;color:#000;border-radius:14px;padding:14px 20px;gap:10px;flex-wrap:nowrap;align-items:baseline}'
+'#w .lv-rep:hover{background:#f6f0e0}'
+'#w .lv-rep-l{flex:none;flex-basis:auto;font-size:16px;letter-spacing:0;text-transform:none;color:rgba(0,0,0,.55)}'
+'#w .lv-rep-t{color:#000;font-size:21px}'
+'#w .lv-rep-v{align-self:center;width:14px;height:14px;opacity:.55;background:no-repeat center/14px url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'black\' stroke-width=\'1.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M9 6l6 6-6 6\'/%3E%3C/svg%3E")}'
+'@media (max-width:640px){#w .lv-rep{padding:12px 16px}#w .lv-rep-l{flex-basis:auto;font-size:15px}#w .lv-rep-t{font-size:19px}}'
+'#w .bh.lv-b{border-top:0;padding:14px 12px;gap:14px;align-items:baseline}'
+'#w .bh.lv-b:hover{background:rgba(255,255,255,.03)}'
+'#w .bh.lv-b.lv-o,#w .bh.lv-b.lv-o:hover{background:none}'
+'#w .lv-bn{border:0;padding:0;font:400 15px/1 var(--fe);letter-spacing:.02em;color:var(--a)}'
+'#w .lv-bt{display:flex;align-items:baseline;gap:12px}'
+'#w .bh.lv-b .bh-n{flex:0 1 auto;font:500 29px/1.15 var(--fc);color:#fff}'
+'#w .lv-bt::after{content:"";flex:1 1 24px;min-width:24px;border-bottom:1px dotted rgba(255,255,255,.22);transform:translateY(-6px)}'
+'#w .lv-bc{font:400 14px/1 var(--fe);letter-spacing:.02em;text-transform:none;color:rgba(255,255,255,.5);white-space:nowrap}'
+'#w .lv-bv{font-size:22px;color:rgba(255,255,255,.5)}'
+'#w .lv-dans{margin-left:42px;padding-left:0;border-left:0}'
+'#w .th-h{background:none!important;-webkit-backdrop-filter:none;backdrop-filter:none}'
+'#w .tag{font-family:var(--fe);font-weight:500;font-size:13px}'
+'#w .th-t{font-family:var(--fe);font-weight:500;text-transform:none;letter-spacing:.01em;text-shadow:none!important;font-size:calc(17px * var(--z,1.3))}'
+'#w .lv-fin{border-top:1px solid rgba(255,255,255,.1)}'
+'#w .lv-dv{position:relative;display:block;height:0;margin:28px 0 0;padding:0;border-top:1px solid rgba(255,255,255,.1)}'
+'#w .lv-dv.lv-d1{margin-top:30px}'
+'#w .lv-dv-l{display:none}'
+'#w .lv-dv-n{position:absolute;left:12px;top:22px;background:none;padding:0;font:400 46px/1 var(--fc);letter-spacing:0;color:#d3ae6a}'
+'#w .lv-dv-t{position:absolute;left:12px;top:78px;width:160px!important;font:500 12px/1.45 var(--fe);letter-spacing:.18em;color:#fff}'
+'#w .lv-dv+.bh.lv-b,#w .lv-dv+.bh.lv-b.lv-premier{margin-top:0;padding-top:24px}'
+'#w .bh.lv-b,#w .lv-dans{margin-left:200px}'
+'#w .lv-dans{margin-left:242px}'
+'#w .bh.lv-b.lv-seul{min-height:118px}'
// sans « Reprendre », le trait de la première partie suivrait aussitôt celui des onglets (Emmanuel : « ça a laissé deux traits, c'est moche ») : il s'efface, et la partie remonte sous les onglets.
+'@media (min-width:640.02px){html.lv-sansrep #w .lv-dv.lv-d1{border-top-color:transparent;margin-top:0}}'
+'@media (max-width:640px){'
+'#w .bnr-t{font-size:32px}'
+'#w .lv-dv{height:auto;border-top:0;margin:40px 0 4px;padding:0 6px;display:flex;gap:8px;align-items:baseline}'
+'#w .lv-dv.lv-d1{margin-top:28px}'
+'#w .lv-dv-n,#w .lv-dv-t{position:static;width:auto!important;font:500 12px/1.3 var(--fe);letter-spacing:.18em;text-transform:uppercase;color:var(--a)}'
+'#w .lv-dv-n::after{content:" ·"}'
+'#w .bh.lv-b,#w .lv-dans{margin-left:0}'
+'#w .lv-dans{margin-left:28px}'
+'#w .bh.lv-b{padding:11px 6px;gap:10px}'
+'#w .lv-dv+.bh.lv-b,#w .lv-dv+.bh.lv-b.lv-premier{padding-top:8px}'
+'#w .bh.lv-b .bh-n{font-size:23px}'
+'#w .lv-bc{display:inline;font-size:12px}'
+'#w .lv-bt::after{min-width:12px}'
+'#w .bh.lv-b.lv-seul{min-height:0}'
+'}';
var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
function blocs(){var W=document.querySelector('#w');if(!W)return [];var L=[],b=null;
function range(e){if(e.classList.contains('bh')){b={h:e,c:[]};L.push(b);}else if(e.classList.contains('lv-env'))[].forEach.call(e.children,range);else if(b&&(e.classList.contains('th')||(e.classList.contains('xw')&&e.classList.contains('bp'))))b.c.push(e);}
[].forEach.call(W.children,range);return L;}
/* le bloc se déroule et se replie comme une section des diagrammes : son contenu, glissé le temps du geste dans une enveloppe, passe de zéro à sa hauteur en 0,4 s (ralenti en fin de course) et se replie en 0,3 s */
var ANIM=null;
function deballe(w){if(!w.parentNode)return;while(w.firstChild)w.parentNode.insertBefore(w.firstChild,w);w.remove();}
function finit(){if(!ANIM)return;var a=ANIM;ANIM=null;try{a.an.cancel();}catch(_){}deballe(a.w);applique();appliqueV();}
function anime(b,ouvre){finit();if(!b||!b.c.length||!b.c[0].animate)return;
try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;}catch(_){}
var w=document.createElement('div');w.className='lv-env';w.style.overflow='hidden';b.c[0].parentNode.insertBefore(w,b.c[0]);
b.c.forEach(function(e){w.appendChild(e);e.classList.remove('lv-cache');});
var H=w.scrollHeight;
var an=w.animate(ouvre?[{height:'0px'},{height:H+'px'}]:[{height:H+'px'},{height:'0px'}],{duration:ouvre?400:300,easing:ouvre?'cubic-bezier(.2,.7,.3,1)':'cubic-bezier(.4,0,1,1)'});
ANIM={w:w,an:an};
an.onfinish=function(){if(!ANIM||ANIM.an!==an)return;ANIM=null;deballe(w);applique();appliqueV();};}
function applique(){blocs().forEach(function(b,i){var o=!!OUV[i];b.h.classList.toggle('lv-o',o);b.h.setAttribute('aria-expanded',o?'true':'false');b.c.forEach(function(e,k){e.classList.toggle('lv-cache',!o);e.classList.add('lv-dans');e.classList.toggle('lv-dt',k===b.c.length-1);});});fleche();}
function envoie(){var l=[];for(var k in OUV)if(OUV[k])l.push(+k);try{parent.postMessage({lvBlocs:l},'*');}catch(_){}}
function prepare(){var L=blocs();if(!L.length||!document.querySelector('#w .th'))return false;
L.forEach(function(b,i){var h=b.h;if(h.classList.contains('lv-b'))return;h.classList.add('lv-b');if(i===0)h.classList.add('lv-premier');
var n=h.querySelector('.bh-n'),nb=b.c.filter(function(e){return e.classList.contains('th');}).length;
var tag=document.createElement('span');tag.className='lv-bn';tag.textContent=(i<9?'0':'')+(i+1);h.insertBefore(tag,h.firstChild);
var t=document.createElement('span');t.className='lv-bt';h.insertBefore(t,n);t.appendChild(n);
var c=document.createElement('span');c.className='lv-bc';c.textContent=nb+(nb>1?' thèmes':' thème');h.appendChild(c);
var v=document.createElement('span');v.className='lv-bv';v.textContent='›';h.appendChild(v);});
var dern=L[L.length-1],z=dern.c[dern.c.length-1];
if(z&&!document.querySelector('#w .lv-fin')){var f=document.createElement('div');f.className='lv-fin';z.parentNode.insertBefore(f,z.nextSibling);}
if(!document.querySelector('#w .lv-ong')){var O=document.createElement('div');O.className='lv-ong';O.setAttribute('role','tablist');O.innerHTML='<a class="on" role="tab" aria-selected="true">Cours</a><a href="#" role="tab" aria-selected="false" class="lv-ong-v">Vues d’ensemble</a>'+(ESS.some(function(l){return l.length;})?'<a href="#" role="tab" aria-selected="false" class="lv-ong-e">Essais</a>':'');L[0].h.parentNode.insertBefore(O,L[0].h);O.querySelector('.lv-ong-v').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(MODE!=='vues')try{parent.postMessage({lvVues:1},'*');}catch(_){}},true);O.querySelector('a').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(MODE!=='cours')try{parent.postMessage({lvOngletCours:1},'*');}catch(_){}},true);var OE=O.querySelector('.lv-ong-e');if(OE)OE.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(MODE!=='essais')try{parent.postMessage({lvEssais:1},'*');}catch(_){}},true);}
if(!document.querySelector('#w .lv-rep')){var R=document.createElement('a');R.className='lv-rep';R.href='#';R.hidden=true;R.innerHTML='<span class="lv-rep-l">Reprendre</span><span class="lv-rep-t"></span><span class="lv-rep-v"></span>';L[0].h.parentNode.insertBefore(R,L[0].h);R.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();var x=MODE==='vues'?REPV:MODE==='essais'?REPE:REP;if(x)try{parent.postMessage(x.ab?{lvAbrege:x.f}:MODE!=='vues'?{lvCours:x.f}:x.g==='video'?{lvVideo:x.f}:{lvAudio:x.f},'*');}catch(_){}},true);}
/* les titres des grandes parties se posent en dernier, collés à leur premier bloc, sous les onglets et « Reprendre » */
if(!document.querySelector('#w>.lv-dv'))DIVS.forEach(function(d,k){var b=L[d.n];if(!b)return;var e=document.createElement('div');e.innerHTML=enteteDiv(d,k);e=e.firstChild;b.h.parentNode.insertBefore(e,b.h);if(seulBloc(k))b.h.classList.add('lv-seul');});
ajusteDivsBientot();
[].forEach.call(document.querySelectorAll('#w .th-h,#w>.bnr'),function(e){e.removeAttribute('role');e.removeAttribute('tabindex');});
PRET=true;applique();montreReprise();poseMode();return true;}
function montreReprise(){var R=document.querySelector('#w .lv-rep');if(!R)return;var x=MODE==='vues'?REPV:MODE==='essais'?REPE:REP;R.hidden=!x;document.documentElement.classList.toggle('lv-sansrep',!x);if(x)R.querySelector('.lv-rep-t').textContent=x.t;}
function ouvreVers(el){if(!el)return;var L=blocs(),ch=false;L.forEach(function(b,i){if(b.h===el||b.c.some(function(c){return c===el||c.contains(el);})){if(!OUV[i]){OUV[i]=true;ch=true;}}});if(ch){applique();envoie();}}
/* un clic sur l'en-tête d'un bloc l'ouvre ou le ferme */
document.addEventListener('click',function(ev){var h=ev.target.closest&&ev.target.closest('#w .bh.lv-b');if(!h||h.closest('.lv-vv'))return;
ev.stopPropagation();ev.preventDefault();finit();var L2=blocs(),cible=-1,avant=false;for(var j=0;j<L2.length;j++)if(L2[j].h===h){cible=j;avant=!!OUV[j];
OUV[j]=!OUV[j];}
applique();if(cible>=0&&!!OUV[cible]!==avant)anime(L2[cible],!!OUV[cible]);envoie();},true);
document.addEventListener('keydown',function(ev){if(ev.key!=='Enter'&&ev.key!==' ')return;var h=ev.target.closest&&ev.target.closest('#w .bh.lv-b');if(!h||h.closest('.lv-vv'))return;ev.stopPropagation();ev.preventDefault();h.click();},true);
/* la flèche « tout ouvrir ou tout replier » du parcours n'ouvre et ne replie que les blocs : le moteur ne la voit pas */
function tout(ev){var b=ev.target.closest&&ev.target.closest('#w .glb');if(!b)return;if(ev.type==='keydown'&&ev.key!=='Enter'&&ev.key!==' ')return;if(MODE!=='cours'){toutV(b,ev);return;}ev.stopPropagation();ev.preventDefault();finit();var ouvrir=!b.classList.contains('up');blocs().forEach(function(x,i){OUV[i]=ouvrir;});applique();envoie();}
/* la flèche pointe vers le haut quand un bloc de l'onglet affiché est ouvert */
function fleche(){var g=document.querySelector('#w .glb');if(!g)return;var O=MODE==='vues'?OUVV:MODE==='essais'?OUVE:OUV;g.classList.toggle('up',Object.keys(O).some(function(k){return O[k];}));}
/* le moteur du parcours ne reçoit pas les touchers qui déplieraient un thème ou la bannière : seuls agissent le bouton du cours (ou la caméra) dans l'en-tête d'un thème, et la question d'un essai, sur toute sa ligne */
document.addEventListener('click',function(ev){var t=ev.target;if(t&&t.nodeType!==1)t=t.parentElement;if(!t||!t.closest||t.closest('.lv-cours,.lv-q'))return;
if(t.closest('#w .th-h')||t.closest('#w>.bnr')){ev.stopPropagation();ev.preventDefault();}},true);
document.addEventListener('click',tout,true);document.addEventListener('keydown',tout,true);
/* un lien interne vers un thème ou un sujet ouvre d'abord son bloc */
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a)return;try{ouvreVers(document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))));}catch(_){}},true);
window.addEventListener('message',function(ev){var d=ev.data;if(ev.source!==parent||!d||typeof d!=='object')return;
if(Array.isArray(d.lvBlocsOuverts)){OUV={};d.lvBlocsOuverts.forEach(function(i){if(typeof i==='number')OUV[i]=true;});if(PRET)applique();}
if(typeof d.lvVa==='string'){ouvreVers(document.getElementById(d.lvVa));}
if(typeof d.lvMode==='string'){MODE=d.lvMode==='vues'||d.lvMode==='essais'?d.lvMode:'cours';if(PRET)poseMode();}
if('lvReprise' in d){var x=d.lvReprise;REP=x&&typeof x.f==='string'&&typeof x.t==='string'?{f:x.f,t:x.t,ab:x.ab}:null;montreReprise();}
if('lvRepriseVue' in d){var y=d.lvRepriseVue;REPV=y&&typeof y.f==='string'&&typeof y.t==='string'?{g:y.g,f:y.f,t:y.t}:null;montreReprise();}
if('lvRepriseEssai' in d){var z=d.lvRepriseEssai;REPE=z&&typeof z.f==='string'&&typeof z.t==='string'?{f:z.f,t:z.t}:null;montreReprise();}
if(Array.isArray(d.lvEssaisDonnees))nouveauxEssais(d.lvEssaisDonnees);
if(Array.isArray(d.lvVuesDonnees))nouvellesVues(d.lvVuesDonnees);});
/* ── LES VUES D'ENSEMBLE, DANS LE PARCOURS MÊME ──
   L'onglet « Vues d'ensemble » est le même parcours avec d'autres contenus (Emmanuel : « c'est censé être le même genre de parcours sauf que le contenu et la nature change ») : mêmes blocs, mêmes thèmes, dessinés avec les classes du moteur, donc à la même taille et à la même place, sans « + » ni explication qui se déplie, comme dans l'onglet « Cours ». Les thèmes ne se déplient pas (Emmanuel : « supprime le fait de déplier les thèmes ») : un thème dont une vue est faite porte une caméra, et toucher la caméra ouvre la page de ses vues (lvVueTheme), comme le mortier ouvre le choix des cours. Le catalogue (parcours/diagrammes.json) arrive avec le script, et le catalogue plus récent du coffre le remplace quand il arrive (lvVuesDonnees, voir LES DONNÉES D'ÉTUDE). Les clics des vues s'arrêtent à elles : le moteur du parcours ne les voit pas. */
var VUES=__LV_VUES__,ESS=__LV_ESSAIS__,MODE='cours',VV=null,OUVV={},VE=null,OUVE={},SOUS0=null;
var IC_CAM='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="6.5" width="12.7" height="11" rx="1.6"/><path d="M15.5 10.4l5.7-3.2v9.6l-5.7-3.2z"/></svg>';
var cssV='html:is(.lv-vues,.lv-essais) #w>:is(.bh,.th,.xw,.lv-env,.lv-fin,.lv-dv){display:none!important}'
+'#w>.lv-vv{display:none}html.lv-vues #w>.lv-vv:not(.lv-es),html.lv-essais #w>.lv-es{display:block}'
/* une question se touche sur toute sa ligne, et son chevron le dit */
+'#w .lv-vv .lv-q,#w .lv-vv .lv-q .th-h{cursor:pointer;-webkit-tap-highlight-color:transparent}#w .lv-vv .lv-q .th-t{transition:color .2s}@media (hover:hover){#w .lv-vv .lv-q:hover .th-t{color:#e6d0a0}}'
+'#w .lv-q .lv-qv{flex:none;margin-left:auto;padding:0 12px 0 14px;font:400 22px/1 var(--fe);color:rgba(255,255,255,.5)}'
+'#w .lv-vv .lv-cam{cursor:pointer}'
+'#w .lv-vv .th:not(.lv-q) .th-h{cursor:default}';
var stV=document.createElement('style');stV.textContent=cssV;(document.head||document.documentElement).appendChild(stV);
function escV(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function teinteV(c){var h=String(c||'#e6d0a0').replace('#',''),n=parseInt(h,16);return '--a:'+c+';--r:'+((n>>16)&255)+' '+((n>>8)&255)+' '+(n&255);}
function faitesV(t){return t.p.filter(function(p){return p.dg||p.v||p.a;}).length;}
/* ── L'ÉTIQUETTE D'UN BLOC DES VUES ──
   Elle dit, pour tous les états possibles, où en sont les trois sortes de
   vues du bloc : les diagrammes, les vidéos et les audios (Emmanuel :
   « prévoir les choses qui peuvent se passer, en cours, à venir, vraiment
   pour tous les états possibles, audio et vidéo »). Une sorte est faite
   pour un thème quand chacune de ses paires l'a ; pour le bloc, elle est
   « faite » quand tous ses thèmes l'ont, « à venir » quand aucune paire ne
   l'a, « en cours » entre les deux, avec le nombre de thèmes qui l'ont.
   « Disponible » quand les trois sont faites, « À venir » quand rien n'est
   fait ; entre les deux, deux repères seuls (casque, caméra), sans mot
   (Emmanuel : « les icônes suffisent ») : les diagrammes comptent pour
   « Disponible » et « À venir » mais n'ont pas de repère, puisqu'ils sont
   tous faits (Emmanuel : « supprime toutes les icônes de diagramme ») ;
   un repère allumé pour ce qui est fait, sans coche, puisqu'il s'allume
   déjà (Emmanuel : « pas besoin de mettre des coches »), allumé avec le
   nombre de thèmes pour ce qui est en cours, éteint pour ce qui est à venir. Les repères
   sont blancs, non crème (Emmanuel : « blanc, pas couleur d'accent »). */
var IC_CAM_P='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="6.5" width="12.7" height="11" rx="1.6"/><path d="M15.5 10.4l5.7-3.2v9.6l-5.7-3.2z"/></svg>';
var IC_AUD_P='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15.5v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.4"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.4"/></svg>';
function etatSorte(b,k){var L=b.th.length,pl=b.th.filter(function(t){return t.p.length&&t.p.every(function(p){return p[k];});}).length,
un=b.th.some(function(t){return t.p.some(function(p){return p[k];});});return {e:pl===L?'fait':un?'cours':'avenir',n:pl,L:L};}
function etiquetteV(b){var S=[['dg','Diagrammes',''],['a','Audios',IC_AUD_P],['v','Vidéos',IC_CAM_P]].map(function(x){var e=etatSorte(b,x[0]);e.nom=x[1];e.ic=x[2];return e;});
if(S.every(function(e){return e.e==='fait';}))return '<span class="lv-be ok">Disponible</span>';
if(S.every(function(e){return e.e==='avenir';}))return '<span class="lv-be avenir">À venir</span>';
var dit=S.slice(1).map(function(e){return e.nom+(e.e==='fait'?(/^V/.test(e.nom)?' : faites':' : faits'):e.e==='avenir'?' : à venir':' : '+e.n+' thème'+(e.n>1?'s':'')+' sur '+e.L);}).join(', ');
return '<span class="lv-bk" role="img" aria-label="'+escV(dit)+'" title="'+escV(dit)+'">'
+S.slice(1).map(function(e){return '<span class="lv-bki '+e.e+'">'+e.ic+(e.e==='cours'?'<b>'+e.n+'/'+e.L+'</b>':'')+'</span>';}).join('')+'</span>';}
/* Chaque thème porte aussi ses repères, les mêmes que ceux du bloc
   (casque, caméra, sans diagramme), juste avant sa caméra : on voit
   d'un regard quel thème a déjà son audio ou sa vidéo, sans les ouvrir un
   à un (Emmanuel : « on est obligé d'essayer chaque thème pour savoir
   lequel contient l'audio, la vidéo déjà faite »). Allumé pour ce qui est
   fait, éteint pour ce qui est à venir ; un thème de plusieurs vues dont
   une partie seulement est faite montre le nombre de vues faites. */
function reperesTheme(t){var P=t.p.length;if(!P)return '';
var S=[['dg','Diagramme',''],['a','Audio',IC_AUD_P],['v','Vidéo',IC_CAM_P]].map(function(x){var n=t.p.filter(function(p){return p[x[0]];}).length;return {e:n===P?'fait':n?'cours':'avenir',n:n,P:P,nom:x[1],ic:x[2]};});
var dit=S.slice(1).map(function(e){return e.nom+(e.e==='fait'?(/^V/.test(e.nom)?' : faite':' : fait'):e.e==='avenir'?' : à venir':' : '+e.n+' vue'+(e.n>1?'s':'')+' sur '+e.P);}).join(', ');
return '<span class="lv-bk lv-bkt" role="img" aria-label="'+escV(dit)+'" title="'+escV(dit)+'">'+S.slice(1).map(function(e){return '<span class="lv-bki '+e.e+'">'+e.ic+(e.e==='cours'?'<b>'+e.n+'/'+e.P+'</b>':'')+'</span>';}).join('')+'</span>';}
function construitV(){if(VV)return VV;var W=document.querySelector('#w'),O=W&&W.querySelector('.lv-ong');if(!O)return null;
var h='';VUES.forEach(function(b,i){var L=b.th.length,et=etiquetteV(b);
DIVS.forEach(function(d,k){if(d.n===i)h+=enteteDiv(d,k);});
var seul=DIVS.some(function(d,k){return d.n===i&&seulBloc(k);});
h+='<div class="bh mul lv-b'+(i===0?' lv-premier':'')+(seul?' lv-seul':'')+'" role="button" tabindex="0" aria-expanded="false" data-vb="'+i+'" style="'+teinteV(b.c)+'"><span class="lv-bn">'+(i<9?'0':'')+(i+1)+'</span><span class="lv-bt"><span class="bh-n">'+escV(b.nom)+'</span></span>'+et+'<span class="lv-bc">'+L+(L>1?' thèmes':' thème')+'</span><span class="lv-bv">›</span></div>';
b.th.forEach(function(t,k){var f=faitesV(t);
h+='<div class="th lv-dans lv-cache" data-vi="'+i+'" data-vt="'+escV(t.n)+'" style="'+teinteV(b.c)+'"><div class="th-h"><span class="tag">'+escV(t.n)+'</span><div class="th-t">'+escV(t.ti)+'</div>'
+reperesTheme(t)+(f?'<span class="lv-cours lv-cam" role="button" tabindex="0" aria-label="Les vues du thème" title="Les vues du thème">'+IC_CAM+'</span>':'')+'</div>'
+'</div>';});});
h+='<div class="lv-fin"></div>';
VV=document.createElement('div');VV.className='lv-vv';VV.innerHTML=h;
var R=W.querySelector('.lv-rep');W.insertBefore(VV,R&&R.parentNode===W?R.nextSibling:O.nextSibling);
VV.addEventListener('click',clicV);VV.addEventListener('keydown',function(ev){if((ev.key==='Enter'||ev.key===' ')&&ev.target.getAttribute&&ev.target.getAttribute('role')==='button'){ev.preventDefault();ev.stopPropagation();ev.target.click();}});
return VV;}
/* le catalogue a changé (LES DONNÉES D'ÉTUDE, dans la page) : les vues se refont, les blocs ouverts le restent */
function nouvellesVues(v){if(JSON.stringify(v)===JSON.stringify(VUES))return;if(v.length!==VUES.length)OUVV={};VUES=v;if(!VV)return;VV.remove();VV=null;if(MODE==='vues'&&construitV()){appliqueV();ajusteDivsBientot();}}
/* ── LES ESSAIS, DANS LE PARCOURS MÊME ──
   L'onglet « Essais » est encore le même parcours (pages/etude.js, « LES ESSAIS ») : mêmes blocs, à la même place ; un bloc ouvert montre ses questions, numérotées d'un bout à l'autre du parcours, et toucher une question ouvre son essai. Il partage avec les vues d'ensemble leurs gestes : ouvrir un bloc, tout ouvrir, tout replier. */
function construitE(){if(VE)return VE;var W=document.querySelector('#w'),O=W&&W.querySelector('.lv-ong');if(!O)return null;
var h='';ESS.forEach(function(l,i){if(!VUES[i])return;var L=l.length;
DIVS.forEach(function(d,k){if(d.n===i)h+=enteteDiv(d,k);});
var seul=DIVS.some(function(d,k){return d.n===i&&seulBloc(k);});
h+='<div class="bh mul lv-b'+(i===0?' lv-premier':'')+(seul?' lv-seul':'')+'" role="button" tabindex="0" aria-expanded="false" data-vb="'+i+'"><span class="lv-bn">'+(i<9?'0':'')+(i+1)+'</span><span class="lv-bt"><span class="bh-n">'+escV(VUES[i].nom)+'</span></span><span class="lv-bc">'+(L?L+(L>1?' essais':' essai'):'À venir')+'</span><span class="lv-bv">›</span></div>';
l.forEach(function(q){h+='<div class="th lv-dans lv-cache lv-q" role="button" tabindex="0" data-vi="'+i+'" data-q="'+(+q[0])+'"><div class="th-h"><span class="tag">'+(q[0]<10?'0':'')+(+q[0])+'</span><div class="th-t">'+escV(q[1])+'</div><span class="lv-qv" aria-hidden="true">›</span></div></div>';});});
h+='<div class="lv-fin"></div>';
VE=document.createElement('div');VE.className='lv-vv lv-es';VE.innerHTML=h;
var R=W.querySelector('.lv-rep');W.insertBefore(VE,R&&R.parentNode===W?R.nextSibling:O.nextSibling);
VE.addEventListener('click',clicV);VE.addEventListener('keydown',function(ev){if((ev.key==='Enter'||ev.key===' ')&&ev.target.getAttribute&&ev.target.getAttribute('role')==='button'){ev.preventDefault();ev.stopPropagation();ev.target.click();}});
return VE;}
/* la liste a changé (LES DONNÉES D'ÉTUDE) : elle se refait, les blocs ouverts le restent */
function nouveauxEssais(v){if(JSON.stringify(v)===JSON.stringify(ESS))return;ESS=v;if(!VE)return;VE.remove();VE=null;if(MODE==='essais'&&construitE()){appliqueV();ajusteDivsBientot();}}
/* les blocs de l'onglet affiché, vues d'ensemble ou essais, et ceux qui y sont ouverts */
function hoteV(){return MODE==='essais'?VE:VV;}
function ouvV(){return MODE==='essais'?OUVE:OUVV;}
function blocsV(){var H=hoteV();if(!H)return [];return [].map.call(H.querySelectorAll('.bh.lv-b'),function(hh){var i=hh.getAttribute('data-vb');return {h:hh,c:[].slice.call(H.querySelectorAll('[data-vi="'+i+'"]'))};});}
function appliqueV(){var U=ouvV();blocsV().forEach(function(b,i){var o=!!U[i];b.h.classList.toggle('lv-o',o);b.h.setAttribute('aria-expanded',o?'true':'false');b.c.forEach(function(e,k){e.classList.toggle('lv-cache',!o);e.classList.toggle('lv-dt',k===b.c.length-1);});});fleche();}
function clicV(ev){var t=ev.target;if(t&&t.nodeType!==1)t=t.parentElement;if(!t)return;ev.stopPropagation();var x;
if(t.closest('.xw'))return;
if((x=t.closest('.bh.lv-b'))){var i=+x.getAttribute('data-vb'),B=blocsV()[i];
finit();var U=ouvV();U[i]=!U[i];appliqueV();anime(B,!!U[i]);return;}
if((x=t.closest('.lv-q'))){try{parent.postMessage({lvEssai:+x.getAttribute('data-q')},'*');}catch(_){}return;}
if((x=t.closest('.lv-cam'))){var th2=x.closest('.th');try{parent.postMessage({lvVueTheme:th2.getAttribute('data-vt')},'*');}catch(_){}return;}}
function toutV(b,ev){ev.stopPropagation();ev.preventDefault();if(MODE==='essais')construitE();else construitV();finit();var ouvrir=!b.classList.contains('up'),U=ouvV();blocsV().forEach(function(x,i){U[i]=ouvrir;});appliqueV();}
function poseMode(){var W=document.querySelector('#w');if(!W)return;if(ANIM)finit();var v=MODE==='vues',s=MODE==='essais';if(v&&!construitV())return;if(s&&!construitE())return;
document.documentElement.classList.toggle('lv-vues',v);document.documentElement.classList.toggle('lv-essais',s);
var O=W.querySelector('.lv-ong');if(O)[].forEach.call(O.querySelectorAll('a'),function(a){var on=a.classList.contains('lv-ong-v')?v:a.classList.contains('lv-ong-e')?s:!v&&!s;a.classList.toggle('on',on);a.setAttribute('aria-selected',on?'true':'false');a.setAttribute('href','#');});
if(v||s)appliqueV();
var S=document.querySelector('.bnr-s');if(S){if(SOUS0===null)SOUS0=S.textContent;S.textContent=v?'Un diagramme et une vidéo pour saisir chaque thème d’un regard':s?'Une question, et sa réponse à lire':SOUS0;}montreReprise();fleche();ajusteDivsBientot();}
if(!prepare()){var o=new MutationObserver(function(){if(prepare())o.disconnect();});o.observe(document.documentElement,{childList:true,subtree:true});}
})();`+'</scr'+'ipt>';
  /* ── LES LEÇONS DU SOMMAIRE D'UN COURS SE REPLIENT ──
     Dans le sommaire d'un cours, chaque leçon s'ouvre repliée : on ne voit
     que son titre, ses parties (I, II, III…) restent cachées (choix
     d'Emmanuel : « toutes les leçons repliées de base »). Toucher une leçon
     ouvre la leçon et ferme le sommaire, comme une partie ou l'ouverture
     (Emmanuel : qu'on n'ait pas à toucher « dans le vide » pour le fermer) ;
     seul le chevron, à droite, déplie ou replie ses parties. Sous ses
     parties, une leçon dépliée montre aussi ses blocs de clôture
     (L'essentiel, Mots clés, Exercices, Autoévaluation), qui mènent chacun
     à son bloc, comme le bilan et les fiches en bas du sommaire
     (Emmanuel : « les autres choses qu'elle contient »), les quatre pour
     chaque leçon, y compris celles où l'on n'est pas encore entré. Sans chiffre
     romain, ils s'alignent à gauche sur le numéro des leçons (Emmanuel :
     « ça doit commencer à s'écrire à partir du numéro ») : leur retrait
     (16 px) est celui de la leçon (10 px) plus la marge intérieure de son
     numéro (6 px). Au-dessus des leçons de chaque cours, sous l'ouverture, une
     ligne « Leçons » porte le bouton « Tout déplier / Tout replier », qui
     vaut pour les leçons de ce cours : il se tient avec elles, et non à
     côté des onglets des cours. Dès qu'une seule leçon est dépliée, il
     propose « Tout replier » (Emmanuel). Les parties se déroulent comme une section
     des diagrammes (de zéro à leur hauteur en 0,4 s, repli en 0,3 s). Ce
     qui est déplié dure le temps que le cours reste ouvert. Le script passe
     en tête du document et attend que le moteur du cours ait bâti son
     sommaire : les fichiers de cours restent tels quels. Le sommaire ne
     montre que les leçons du cours ouvert : les onglets des autres cours du
     thème y sont cachés (Emmanuel : « supprime la possibilité de pouvoir
     passer d'un cours à un autre à partir du sommaire »). Il n'a pas de
     titre « Sommaire » : l'ouverture est en haut, et la croix, à sa droite,
     ferme le sommaire (Emmanuel : « supprime le sommaire, fais remonter tout
     en haut et place la croix tout à droite de ouverture »). La croix du
     moteur reste cachée et sert de relais : la croix de l'ouverture la
     touche. Le bas du sommaire ne garde que la place du bandeau crème, qui
     le recouvre en bas à gauche : sous le glossaire, pas de grand vide.
     Quand le sommaire se referme (leçon choisie, croix, voile, Échap), le
     clavier revient à la leçon : les flèches font défiler la page sans
     qu'il faille cliquer dedans (Emmanuel : « j'ai besoin de cliquer à
     nouveau sur la page du cours pour scroller avec les flèches »). */
  const REPLI_LECONS='<scr'+'ipt>'+String.raw`(function(){
var css='#som .ongs,#som .som-h,#som .rgl,#som .som-c{display:none}'
+'.cadre #som.on{padding-bottom:calc(58px + env(safe-area-inset-bottom))}'
+'#som .lv-xx{flex:none;width:36px;height:36px;margin:-10px -6px -10px auto;display:flex;align-items:center;justify-content:center;font:400 20px/1 var(--fi,sans-serif);color:rgba(255,255,255,.6);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:color .25s}'
+'@media (hover:hover) and (pointer:fine){#som .lv-xx:hover{color:#fff}}'
+'#som .lv-pl{display:flex;flex-direction:column;gap:1px}'
+'#som .lv-pl[hidden]{display:none}'
+'#som .se.lv-l{padding-right:4px}'
+'#som .se.sp.lv-cl{padding-left:16px}#som .se.sp.lv-cl .rn{display:none}'
+'#som .lv-lv{flex:none;width:32px;height:32px;margin:-8px 0 -8px 2px;display:flex;align-items:center;justify-content:center;font:400 17px/1 var(--fm,monospace);color:rgba(255,255,255,.5);cursor:pointer;transition:transform .35s cubic-bezier(.2,.7,.3,1),color .25s}'
+'#som .se.lv-l.lv-o .lv-lv{transform:rotate(90deg);color:#fff}'
+'#som .lv-tt{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:14px 0 4px;padding:0 0 0 10px}'
+'#som .lv-tl{font:400 10px/1 var(--fm,monospace);text-transform:uppercase;letter-spacing:.16em;color:rgba(255,255,255,.5)}'
+'#som .lv-tb{display:flex;align-items:center;gap:8px;padding:8px 10px;margin-right:-6px;font:400 10px/1 var(--fm,monospace);text-transform:uppercase;letter-spacing:.16em;color:rgba(255,255,255,.6);-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer;transition:color .25s}'
+'#som .lv-tb i{font-style:normal;font-size:14px;letter-spacing:0;display:inline-block;transform:rotate(90deg);transition:transform .35s cubic-bezier(.2,.7,.3,1)}'
+'#som .lv-tb.up i{transform:rotate(-90deg)}'
+'@media (hover:hover) and (pointer:fine){#som .lv-tb:hover,#som .lv-lv:hover{color:#fff}}'
+'@media (max-width:640px){#som .lv-tb,#som .lv-tl{font-size:11px}#som .lv-tb{min-height:40px}#som .lv-lv{width:40px;height:40px;margin:-10px -2px -10px 2px}}';
var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(_){}
var SO=null;
function lecons(sl){return [].slice.call(sl.querySelectorAll('.se.lv-l'));}
function ouverte(a){return a.classList.contains('lv-o');}
function pose(a,o,anime){var p=a._lvP;if(!p)return;a.classList.toggle('lv-o',o);a.setAttribute('aria-expanded',o?'true':'false');
if(p._an){try{p._an.cancel();}catch(_){}p._an=null;}
if(!anime||RM||!p.animate){p.hidden=!o;p.style.overflow='';return;}
p.hidden=false;p.style.overflow='hidden';var H=p.scrollHeight;
var an=p.animate(o?[{height:'0px'},{height:H+'px'}]:[{height:H+'px'},{height:'0px'}],{duration:o?400:300,easing:o?'cubic-bezier(.2,.7,.3,1)':'cubic-bezier(.4,0,1,1)'});
p._an=an;an.onfinish=function(){if(p._an!==an)return;p._an=null;p.style.overflow='';p.hidden=!o;};}
function majBouton(sl){var b=sl&&sl.querySelector('.lv-tb');if(!b)return;var L=lecons(sl);
var tout=L.some(ouverte),t=tout?'Tout replier':'Tout déplier';b.classList.toggle('up',tout);if(b.firstChild.textContent!==t){b.firstChild.textContent=t;b.setAttribute('aria-label',(tout?'Replier':'Déplier')+(essaisIci()?' tous les essais':' toutes les leçons'));}}
var CLOTURE={'l’essentiel':'essentiel','mots clés':'mots','exercices':'exercices','autoévaluation':'autoevaluation'};
/* une leçon dont le cadre n'a que le squelette (LA LEÇON D'ARRIVÉE D'ABORD : ni « L'essentiel » ni « Exercices ») annonce quand même ses quatre blocs, que toute leçon porte dans cet ordre, sous les noms et les ancres qu'ils ont dans le cours entier */
var QUATRE=[['essentiel','L’essentiel'],['mots','Mots clés'],['exercices','Exercices'],['autoevaluation','Autoévaluation']];
/* un essai n'a pas ces quatre blocs : son sommaire porte déjà ses parties et sa réponse (fabrication/essais.js) */
function essaisIci(){return document.documentElement.hasAttribute('data-essais');}/* lu à l'usage : ce script s'exécute avant la balise qui le porte */
function clotures(sl){if(sl._lvCl||essaisIci())return;sl._lvCl=true;
[].slice.call(sl.children).forEach(function(e){if(!e.classList||!e.classList.contains('se')||e.classList.contains('sp')||e.classList.contains('sx')||!e.querySelector('.tag'))return;
var id=decodeURIComponent((e.getAttribute('href')||'').slice(1)),pg=id&&document.getElementById(id);if(!pg)return;
var der=e;while(der.nextElementSibling&&der.nextElementSibling.classList.contains('sp'))der=der.nextElementSibling;
var vus={},liste=[];[].forEach.call(pg.querySelectorAll('.it'),function(it){var k=CLOTURE[(it.textContent||'').trim().toLowerCase().replace(/'/g,'’')];if(!k||vus[k])return;
if(!it.id)it.id=id+'-'+k;vus[k]=[it.id,it.textContent.trim()];liste.push(vus[k]);});
if(!vus.essentiel)liste=QUATRE.map(function(q){return vus[q[0]]||[id+'-'+q[0],q[1]];});
liste.forEach(function(c){var a=document.createElement('a');a.className='se sp lv-cl';a.href='#'+c[0];
a.innerHTML='<span class="rn"></span><span class="se-t"></span>';a.lastChild.textContent=c[1];
if(der!==e&&der.getAttribute('style'))a.setAttribute('style',der.getAttribute('style'));else if(e.getAttribute('style'))a.setAttribute('style',e.getAttribute('style'));
der.parentNode.insertBefore(a,der.nextSibling);der=a;});});}
function prepare(){SO=document.querySelector('#som');if(!SO)return false;var sls=SO.querySelectorAll('.sl');if(!sls.length)return false;
[].forEach.call(sls,clotures);
[].forEach.call(sls,function(sl){var cur=null;[].slice.call(sl.children).forEach(function(e){
if(!e.classList||!e.classList.contains('se'))return;
if(e.classList.contains('sp')){if(cur){if(!cur._lvP){var p=document.createElement('div');p.className='lv-pl';p.hidden=true;e.parentNode.insertBefore(p,e);cur._lvP=p;}cur._lvP.appendChild(e);}return;}
cur=e.querySelector('.tag')&&!e.classList.contains('sx')?e:null;});
[].forEach.call(sl.querySelectorAll('.se'),function(a){if(!a._lvP||a.classList.contains('lv-l'))return;a.classList.add('lv-l');a.setAttribute('aria-expanded','false');
var v=document.createElement('span');v.className='lv-lv';v.textContent='›';v.setAttribute('role','button');v.setAttribute('aria-label',essaisIci()?'Déplier les parties de l’essai':'Déplier les parties de la leçon');a.appendChild(v);});
var ou=sl.querySelector('.se.sx');if(ou&&!ou.querySelector('.lv-xx')){var xx=document.createElement('span');xx.className='lv-xx';xx.textContent='×';xx.setAttribute('role','button');xx.setAttribute('aria-label','Fermer le sommaire');ou.appendChild(xx);}
var L=lecons(sl);if(!L.length||sl.querySelector('.lv-tt'))return;
var t=document.createElement('div');t.className='lv-tt';t.innerHTML='<span class="lv-tl">'+(essaisIci()?'Essais':'Leçons')+'</span><button type="button" class="lv-tb">Tout déplier<i>›</i></button>';
sl.insertBefore(t,L[0]);majBouton(sl);});
return true;}
/* le geste passe avant le moteur du cours : le chevron et le bouton ne mènent nulle part, la leçon mène à la leçon */
window.addEventListener('click',function(ev){if(!SO)return;var t=ev.target;if(!t.closest)return;
var xx=t.closest('#som .lv-xx');if(xx){ev.preventDefault();ev.stopPropagation();var cx=SO.querySelector('.som-x');if(cx)cx.click();return;}
var b=t.closest('#som .lv-tb');if(b){ev.preventDefault();ev.stopPropagation();var sl=b.closest('.sl');if(!sl)return;var o=!lecons(sl).some(ouverte);lecons(sl).forEach(function(a){if(ouverte(a)!==o)pose(a,o,true);});majBouton(sl);return;}
var v=t.closest('#som .se.lv-l .lv-lv');
if(!v){if(t.closest('#som .sl .se'))setTimeout(function(){var x=SO.querySelector('.som-x');if(SO.classList.contains('on')&&x)x.click();},0);return;}
var a=v.closest('.se.lv-l');
ev.preventDefault();ev.stopPropagation();pose(a,!ouverte(a),true);majBouton(a.closest('.sl'));},true);
/* le sommaire refermé rend le clavier à la leçon : les flèches font défiler la page, sans nouveau clic */
var VU=false;
function rend(){if(!SO||SO.classList.contains('on'))return;var a=document.activeElement,b=document.body;if(!b||(a&&a!==b&&!SO.contains(a)))return;
if(!b.hasAttribute('tabindex'))b.setAttribute('tabindex','-1');try{b.focus({preventScroll:true});}catch(_){b.focus();}}
function veille(){if(VU||!SO)return;VU=true;new MutationObserver(rend).observe(SO,{attributes:true,attributeFilter:['class']});}
var st2=document.createElement('style');st2.textContent='body:focus{outline:none}';(document.head||document.documentElement).appendChild(st2);
if(prepare())veille();else{var o=new MutationObserver(function(){if(prepare()){o.disconnect();veille();}});o.observe(document.documentElement,{childList:true,subtree:true});}
})();`+'</scr'+'ipt>';
  /* ── ARRIVER SUR UN BLOC DU SOMMAIRE S'ANIME COMME ARRIVER SUR UNE LEÇON ──
     Le moteur du cours anime l'arrivée sur une leçon : la page qu'on quitte
     s'efface, la nouvelle paraît, et ses trois premiers éléments montent
     l'un après l'autre. Pour une partie ou un bloc de clôture (L'essentiel,
     Mots clés, Exercices, Autoévaluation) choisi dans le sommaire, ces
     éléments sont loin au-dessus de l'écran, et dans la leçon où l'on est
     déjà le moteur saute sans aucun mouvement. Ici, le bloc visé et les
     deux éléments qui le suivent montent de la même façon (mêmes durées,
     mêmes courbes) ; dans la leçon où l'on est, la page s'efface et
     reparaît d'abord, comme pour une autre leçon (Emmanuel : « il n'y a
     pas d'animations comme quand on va sur une leçon »). Il en va de même
     d'un endroit demandé par la page (lien lv-va, voir commun/cadre.js).
     Rien ne bouge si l'appareil demande moins de mouvement. */
  const ARRIVEE_COURS='<scr'+'ipt>'+String.raw`(function(){
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(_){}
if(RM||!Element.prototype.animate)return;
var K=[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],EI='cubic-bezier(.2,.7,.3,1)',EO='cubic-bezier(.4,0,1,1)';
function cible(a){var h=a.getAttribute('href')||'',id,e;if(h.charAt(0)!=='#')return null;try{id=decodeURIComponent(h.slice(1));}catch(_){return null;}
e=id&&document.getElementById(id);if(!e||e.classList.contains('pg'))return null;var p=e.parentElement;return p&&p.classList.contains('pg')&&p.parentElement&&p.parentElement.id==='w'?e:null;}
function leve(e){for(var j=0,x=e;j<3&&x;j++,x=x.nextElementSibling)x.animate(K,{duration:380,delay:50*(j+1),easing:EI,fill:'backwards'});}
var occupe=false;
window.addEventListener('click',function(ev){var t=ev.target;if(!t||!t.closest||ev.defaultPrevented||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey)return;
var a=t.closest('#som a.se, #w > a.lv-va');if(!a)return;var e=cible(a);if(!e)return;var p=e.parentElement;
if(!p.classList.contains('on')){var o=new MutationObserver(function(){if(p.classList.contains('on')){o.disconnect();leve(e);}});
o.observe(p,{attributes:true,attributeFilter:['class']});setTimeout(function(){o.disconnect();},2000);return;}
/* dans la leçon où l'on est : la page s'efface, le saut se fait, puis elle reparaît */
ev.preventDefault();ev.stopImmediatePropagation();if(occupe)return;occupe=true;
var f=p.animate([{opacity:1},{opacity:0}],{duration:150,easing:EO,fill:'forwards'});
var fini=false;f.onfinish=f.oncancel=function(){if(fini)return;fini=true;var s=document.createElement('a');s.href=a.getAttribute('href');s.style.display='none';p.parentElement.appendChild(s);s.click();s.remove();
p.animate(K,{duration:380,easing:EI});f.cancel();leve(e);occupe=false;};},true);
})();`+'</scr'+'ipt>';
  /* ── PAS DE PROGRESSION AFFICHÉE DANS LES COURS ──
     Les cours ne montrent aucun compte de progression (Emmanuel les a
     retirés) : ni « Progression … acquis » ni le compte de chaque cours et
     de chaque leçon dans le sommaire, ni les barres et les comptes du plan
     du cours, ni la barre au-dessus de l'autoévaluation, ni la barre de
     lecture sous la barre du haut (Emmanuel : « retire la barre de
     progression de lecture des cours »). Les affirmations
     « Je sais… » restent à cocher : elles donnent leur état aux sujets du
     parcours. */
  const SANS_PROGRESSION='<style>#som .ong-c,#som .se-c,.pgen,.pc-p,.ae-h,.bh-prog{display:none!important}'
    +'</style>';
  function poseRang(e,genre,r){
    const l=genre==='parcours'?CRANS_PARCOURS:CRANS_COURS;
    const v=l[Math.max(0,l.length-1-r-(genre==='parcours'?DECALAGE_PARCOURS:0))];
    if(genre==='parcours')e.z=v; else e.taille=v;
    return e;
  }

  /* ── CE QUE LE NAVIGATEUR GARDAIT AVANT ──
     Le parcours et les cours s'ouvraient à l'adresse du site, et leur
     moteur gardait leur état dans le stockage de l'appareil, sous sa clé
     propre. Le cadre isolé n'a plus ce stockage : tant que la page n'a
     rien gardé pour un contenu, elle lui rend cet état d'avant, pour que
     la progression et la place de lecture restent. */
  const slug=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
  function decode(s){const t=document.createElement('textarea');t.innerHTML=s;return t.value;}
  function cleAncienne(o){
    if(o.genre==='parcours'){const m=/<parcours\b[^>]*\bsujet="([^"]*)"/.exec(o.code);return 'parcours-etude:'+(slug(decode(m?m[1]:''))||'parcours');}
    const m=/<cours\b[^>]*\btitre="([^"]*)"/.exec(o.code);
    return 'cours-html:'+(slug(decode(m?m[1]:''))||'cours');
  }
  function etatPour(o){
    /* un diagramme, comme le parcours, ne garde ni sa place ni ses sections
       ouvertes : il s'ouvre en haut, tout replié (Emmanuel : « que ça
       retourne en haut tout replié ») ; il reçoit seulement la taille du
       texte des cours */
    if(o.genre==='diagramme')return poseRang({ouvertes:[]},'cours',rangSite());
    let e=litJson('etat',o.id);
    if(!e){try{e=JSON.parse(localStorage.getItem(cleAncienne(o))||'null');}catch(_){e=null;}}
    e=e&&typeof e==='object'?Object.assign({},e):{};poseRang(e,o.genre,rangSite());
    /* le parcours s'ouvre toujours replié : ses thèmes et leurs explications
       ne reprennent pas l'ouverture qu'ils avaient (voir « LE PARCOURS
       S'OUVRE EN HAUT ») */
    if(o.genre==='parcours'){delete e.ouverts;delete e.deplies;}
    /* un morceau ne porte que son cours : la page gardée d'un autre cours
       du thème cède la place à l'ouverture du sien */
    if(o.lettre&&lettreDe(e.page,o.lettres)!==o.lettre){e.page='ouverture-'+o.lettre;delete e.pos;}
    /* un cours allégé s'ouvre sur sa leçon d'arrivée, la seule qu'il porte entière */
    if(o.leger&&e.page!==o.leger){e.page=o.leger;delete e.pos;}
    /* le morceau entier qui prend la place d'un cours allégé s'ouvre
       directement sur la page visée */
    if(o.pageVisee&&e.page!==o.pageVisee){e.page=o.pageVisee;delete e.pos;}
    return e;
  }

  /* ── LA PROGRESSION DANS LE FICHIER ──
     La progression (sujets d'un parcours, « Je sais… » d'un cours) se pose dans le bloc lv-progression du fichier
     au moment de l'ouvrir. Ici elle est gardée par la page, avec l'état :
     les fichiers eux-mêmes ne changent pas. */
  const PROG_BLOC=/<script\b[^>]*\bid=["']lv-progression["'][^>]*>[\s\S]*?<\/script>/i;
  const PROG_ETATS=['en-cours','termine','a-revoir'];
  function progressionPropre(p){
    const q={maj:Math.max(0,Math.round(+(p&&p.maj)||Date.now()))};
    if(p&&p.sujets&&typeof p.sujets==='object'){
      const s={};Object.keys(p.sujets).forEach(k=>{ if(/^[\w.-]{1,80}$/.test(k)&&PROG_ETATS.indexOf(p.sujets[k])>=0)s[k]=p.sujets[k]; });
      q.sujets=s;
    }
    if(p&&p.acquis&&typeof p.acquis==='object'){
      const a={};Object.keys(p.acquis).forEach(k=>{ if(/^[\w.-]{1,80}$/.test(k)&&p.acquis[k]===true)a[k]=true; });
      q.acquis=a;
    }
    return q;
  }
  function poseProgression(code,p){
    if(!p)return code;
    const bloc='<script type="application/json" id="lv-progression">\n'+JSON.stringify(p,null,1).replace(/</g,'\\u003c')+'\n<\/script>';
    if(PROG_BLOC.test(code))return code.replace(PROG_BLOC,()=>bloc);
    const i=code.search(/<\/head>/i);
    return i>=0?code.slice(0,i)+bloc+'\n'+code.slice(i):bloc+'\n'+code;
  }

  /* ── UN COURS À LA FOIS ──
     Un fichier de cours réunit tous les cours d'un thème. Le robot du coffre
     le découpe en morceaux, un par cours (« 17-les-prophetes.m.html »,
     fabrication/cours-decoupe.js), et Étude n'ouvre que le morceau du cours
     visé (Emmanuel : « que ça télécharge juste le cours sur lequel on
     tombe »). Chaque morceau garde le squelette des autres cours du thème :
     sommaire, comptes d'acquis et glossaire restent ceux du fichier entier.
     Aller vers une page d'un autre cours (lien du texte, page
     suivante, flèches du clavier) ouvre son morceau, avec le cercle de
     chargement. La mémoire de lecture et la progression restent celles du
     fichier du thème : rien ne change dans ce qui est gardé. Un thème que le
     coffre n'a pas encore découpé s'ouvre en entier, comme avant.
     Le cours visé vient de l'ancre (« ouverture-m », « m3-2 », « bilan-m »),
     sinon de la page gardée, sinon c'est le premier du fichier. */
  const lettresDe=f=>(typeof LETTRES_COURS==='object'&&LETTRES_COURS[f])||[];
  function lettreDe(ancre,lettres){
    const a=String(ancre||'');
    const m=/^(?:ouverture|plan|bilan|revision|fiches|glossaire|code)-([a-z0-9]+)$/.exec(a)||/^([a-z]+)\d/.exec(a);
    return m&&lettres.indexOf(m[1])>=0?m[1]:'';
  }
  const nomMorceau=(f,l)=>f.replace(/\.html$/,'')+'.'+l+'.html';
  /* dans le morceau, avant son moteur : ce qui mène vers un autre cours du
     thème demande à la page d'ouvrir son morceau (message lvCours, avec la
     lettre du cours), au lieu d'afficher la page vide de son squelette.
     Le clic est pris avant le moteur ; une page d'un autre cours qui
     s'affiche malgré tout juste après un geste (flèches du clavier) fait de
     même. Une leçon touchée dans le sommaire ouvre cette leçon. */
  const MORCEAU=(f,l)=>'<scr'+'ipt>'+String.raw`(function(){
var ICI=${JSON.stringify(l)},F=${JSON.stringify(f)},PARTI=false,GESTE=0;
function part(id,l,som,place){if(PARTI)return;PARTI=true;var S=document.querySelector('#som');try{parent.postMessage({lvCours:F,lvCoursAncre:id,lvCoursLettre:l,lvCoursPlace:place?1:0,lvSom:som?1+(S?S.scrollTop:0):0},'*');}catch(_){}}
function coursDe(e){var s=e&&e.closest?e.closest('section.pg'):null;return s?s.getAttribute('data-cours'):null;}
['pointerdown','keydown','touchstart'].forEach(function(t){document.addEventListener(t,function(){GESTE=Date.now();},{capture:true,passive:true});});
document.addEventListener('click',function(ev){var t=ev.target;if(!t||!t.closest)return;
var a=t.closest('a[href^="#"]');if(!a||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
var id;try{id=decodeURIComponent(a.getAttribute('href').slice(1));}catch(_){return;}
var l2=coursDe(document.getElementById(id));if(!l2||l2===ICI)return;
ev.preventDefault();ev.stopImmediatePropagation();part(id,l2,false);},true);
document.addEventListener('DOMContentLoaded',function(){var W=document.querySelector('#w');if(!W||!window.MutationObserver)return;
new MutationObserver(function(ms){if(PARTI||Date.now()-GESTE>2500)return;for(var i=0;i<ms.length;i++){var p=ms[i].target;
if(p.parentNode===W&&p.classList.contains('on')){var l=p.getAttribute('data-cours');if(l&&l!==ICI){part(p.id,l,false);return;}}}}).observe(W,{attributes:true,attributeFilter:['class'],subtree:true});});
window.addEventListener('message',function(ev){var d=ev.data;if(ev.source!==parent||!d||!d.lvSomOuvre)return;var b=document.querySelector('#barre .bh-som'),S=document.querySelector('#som');if(!b)return;b.click();if(S)requestAnimationFrame(function(){S.scrollTop=Math.max(0,d.lvSomOuvre-1);});});
})();`+'</scr'+'ipt>';

  /* ── LA LEÇON D'ARRIVÉE D'ABORD ──
     Pour qu'un cours s'affiche vite (Emmanuel : « que au début ça
     télécharge que la leçon sur laquelle on va tomber […] et que une
     fois dessus, ça continue de télécharger toutes les autres leçons »),
     un cours que l'appareil n'a pas encore s'ouvre d'abord avec sa seule
     leçon d'arrivée : le serveur rend son morceau où les autres leçons ne
     gardent que leur squelette (netlify/serveur/lecon.js). Une fois la
     leçon à l'écran, le morceau entier se télécharge et l'appareil le
     garde. Quitter la leçon d'arrivée (sommaire, lien, page suivante,
     flèches du clavier) passe au morceau entier, à l'endroit visé : il
     se construit sous la leçon affichée et prend sa place quand il est
     prêt, sans cercle de chargement s'il est déjà arrivé.
     La leçon d'arrivée est celle de l'ancre, sinon la page gardée du
     cours (la leçon 1 pour un cours laissé longtemps) ; une page qui
     n'est pas une leçon (ouverture, bilan, fiches) ouvre le morceau
     entier. Le script qui suit vit dans le cadre allégé : ce qui mène à
     une autre page du même cours demande à la page le morceau entier
     (message lvComplet) au lieu d'afficher le squelette, y compris un
     lien vers un bloc que le squelette n'a pas (« L'essentiel » ou les
     exercices d'une autre leçon, depuis le sommaire), reconnu à sa
     leçon ; les autres cours du thème restent l'affaire du script du
     morceau. */
  const leconDe=a=>{const m=/^([a-z]+\d+)(?:-|$)/.exec(String(a||''));return m?m[1]:'';};
  const LEGER=(l,cible)=>'<scr'+'ipt>'+String.raw`(function(){
var ICI=${JSON.stringify(l)},CIBLE=${JSON.stringify(cible)},PARTI=false;
function part(id){if(PARTI)return;PARTI=true;try{parent.postMessage({lvComplet:id||''},'*');}catch(_){}}
function pg(e){return e&&e.closest?e.closest('section.pg'):null;}
function ailleurs(p){return !!(p&&p.getAttribute('data-cours')===ICI&&p.id!==CIBLE);}
document.addEventListener('click',function(ev){var t=ev.target;if(!t||!t.closest)return;
var a=t.closest('a[href^="#"]');if(!a||ev.button||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
var id;try{id=decodeURIComponent(a.getAttribute('href').slice(1));}catch(_){return;}
var el=document.getElementById(id),m;if(!el&&(m=/^([a-z]+\d+)-/.exec(id)))el=document.getElementById(m[1]);
if(!ailleurs(pg(el)))return;
ev.preventDefault();ev.stopImmediatePropagation();part(id);},true);
document.addEventListener('keydown',function(e){if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;
var S=document.querySelector('#som'),t=e.target;if((S&&S.classList.contains('on'))||(t&&/^(input|textarea|select)$/i.test(t.tagName||'')))return;
var c=document.querySelector('#w > section.pg.on');if(!c)return;var av=e.key==='ArrowRight',p=av?c.nextElementSibling:c.previousElementSibling;
while(p&&!(p.classList&&p.classList.contains('pg')))p=av?p.nextElementSibling:p.previousElementSibling;
if(!ailleurs(p))return;e.preventDefault();e.stopImmediatePropagation();part(p.id);},true);
document.addEventListener('DOMContentLoaded',function(){var W=document.querySelector('#w');if(!W||!window.MutationObserver)return;
new MutationObserver(function(ms){if(PARTI)return;for(var i=0;i<ms.length;i++){var p=ms[i].target;if(p.parentNode===W&&p.classList.contains('on')&&ailleurs(p)){part(p.id);return;}}}).observe(W,{attributes:true,attributeFilter:['class'],subtree:true});});
})();`+'</scr'+'ipt>';

  /* ── LE CONTENU OUVERT ── */
  let OUVERT=null;   // {id, genre, fichier, lettre, titre, code, f}
  const horsParcours=()=>!!(OUVERT&&OUVERT.genre!=='parcours');
  /* « #t/fichier » : le choix des cours d'un thème */
  function themeDuLien(){
    const m=/^#t\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return (typeof THEMES_COURS==='object'&&THEMES_COURS[n])?n:'';}catch(_){return '';}
  }
  /* « #v » : le parcours sur l'onglet des vues d'ensemble ; « #vt/NN » : la
     page des vues du thème NN ; « #d/fichier » : un diagramme ; « #vi/fichier » :
     une vidéo ; « #au/fichier » : un audio ; « #ab/fichier » : une initiation */
  const vuesDuLien=()=>location.hash==='#v';
  /* ── LES ESSAIS ──
     Un troisième onglet, « Essais » (choix d'Emmanuel : un onglet, à côté de
     « Cours » et « Vues d'ensemble »), range les mêmes blocs ; un bloc ouvert
     montre ses questions, et une question ouvre son essai. Un essai se lit
     comme un cours (Emmanuel : « à l'intérieur des essais ça doit être un
     peu comme les cours ») : c'est un contenu de genre « cours », avec sa
     barre, son sommaire, son zoom, sa taille de texte et sa mémoire de
     lecture. Chaque bloc a sa page (« essais-03.html », écrite par
     fabrication/essais.js, servie à /parcours/essais/), qui porte tous ses
     essais, numérotés d'un bout à l'autre du parcours (« e16 »). ESSAIS
     donne, bloc par bloc, le fichier (f), son empreinte (e) et ses essais
     (l : numéro, question, titre). Ce qui sépare un essai d'un cours :
     « Reprendre » garde le sien (« essai », dans « _reglages »), le délai de
     quatorze jours ne le ramène pas au premier essai du bloc, puisqu'un
     essai se lit pour lui-même. Son sommaire se déplie comme celui d'un
     cours, sur ses parties, sans ses petits titres (Emmanuel : « juste que
     les petits titres n'y soient pas »).
     « #e » : le parcours sur l'onglet des essais. */
  const essaisDuLien=()=>location.hash==='#e';
  const ESSAIS_BLOCS=()=>(typeof ESSAIS==='object'&&ESSAIS&&ESSAIS.blocs)||[];
  const blocEssais=f=>ESSAIS_BLOCS().find(b=>b.f===f)||null;
  /* l'empreinte d'un fichier de cours ou d'essais, qui dit si la copie de l'appareil est à jour */
  const empreinteDe=f=>(typeof EMPREINTES_COURS==='object'&&EMPREINTES_COURS[f])||(blocEssais(f)||{}).e||'';
  function ouvreEssais(){
    if(essaisDuLien())return;
    /* « Tous les essais », dans le sommaire d'un essai : le même pas que le retour */
    if(OUVERT&&OUVERT.essai){retour();return;}
    /* d'un onglet à l'autre, un seul pas : le retour ramène aux cours */
    if(vuesDuLien())history.replaceState(surPlace('essais'),'','#e'); else history.pushState(pas('essais'),'','#e');
    montre();
  }
  function ouvreEssai(n){
    const b=ESSAIS_BLOCS().find(b=>b.l.some(x=>x[0]===n)); if(!b)return;
    ouvreCours(b.f,'e'+n);
  }
  function diagrammeDuLien(){
    const m=/^#d\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  /* « #au/fichier » : l'audio d'une vue, seul (voir LES AUDIOS) */
  function audioDuLien(){
    const m=/^#au\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.mp3$/.test(n)?n:'';}catch(_){return '';}
  }
  /* « #ab/fichier » : l'initiation d'une paire (voir LES INITIATIONS) */
  function abregeDuLien(){
    const m=/^#ab\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  function videoDuLien(){
    const m=/^#vi\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]);return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  /* « #c/fichier », ou « #c/fichier/ancre » : un cours, à un endroit précis
     (l'adresse que prend un lien du cours ouvert dans un nouvel onglet) */
  function fichierDuLien(){
    const m=/^#c\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const n=decodeURIComponent(m[1]).split('/')[0];return /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(n)?n:'';}catch(_){return '';}
  }
  function ancreDuLien(){
    const m=/^#c\/(.+)$/.exec(location.hash||'');
    if(!m)return '';
    try{const a=decodeURIComponent(m[1]).split('/')[1]||'';return /^[A-Za-z0-9_-]{1,80}$/.test(a)?a:'';}catch(_){return '';}
  }
  /* les vraies adresses données au cadre, pour ses liens ouverts dans un
     nouvel onglet (commun/cadre.js) */
  function liensDe(o){
    const base=location.origin+location.pathname;
    return {cours:base+'#c/',sujet:base+'#s/',ici:o.abrege?base+'#ab/'+encodeURIComponent(o.fichier):o.genre==='cours'?base+'#c/'+encodeURIComponent(o.fichier):o.genre==='diagramme'?base+'#d/'+encodeURIComponent(o.fichier):o.genre==='video'?base+'#vi/'+encodeURIComponent(o.fichier):o.genre==='audio'?base+'#au/'+encodeURIComponent(o.fichier):base,ancres:o.genre==='cours'&&!o.abrege};
  }
  /* Un coffre qui ne répond pas ne laisse pas tourner le cercle sans fin :
     au bout de vingt-cinq secondes, le contenu dit qu'il n'a pas pu être
     ouvert. */
  async function chargeUneFois(adresse){
    const arret=new AbortController(), minuteur=setTimeout(()=>arret.abort(),25000);
    try{
      const r=await fetch(adresse,{credentials:'same-origin',cache:'no-cache',signal:arret.signal});
      if(!r.ok){const e=new Error('code '+r.status);e.code=r.status;throw e;}
      return await r.text();
    }finally{clearTimeout(minuteur);}
  }
  /* Une demande qui échoue (le rechargement de la page peut en couper une
     au vol) est refaite une fois, une seconde plus tard, avant de dire que
     le contenu n'a pas pu être ouvert. */
  async function charge(adresse){
    try{ return await chargeUneFois(adresse); }
    catch(e){ if(e&&e.code===404)throw e; await new Promise(r=>setTimeout(r,1000)); return chargeUneFois(adresse); }
  }
  /* ── UN COURS S'OUVRE VITE ──
     Un cours est un gros fichier (plusieurs mégaoctets). Deux choses
     l'allègent, sans rien changer à ce qu'on voit :
     · ses polices : chaque cours embarque les mêmes fichiers de polices ;
       ceux que le site garde à l'identique (racine/polices-cours, nommés
       d'après leur empreinte) sont remplacés par leur adresse, que le
       navigateur ne télécharge qu'une fois. Une police inconnue reste dans
       le cours.
     · l'appareil garde le cours ainsi allégé, sous l'empreinte que lui
       donne son sommaire (parcours/cours-sommaire.json) : tant que le cours
       n'a pas été refait, il s'ouvre sans rien télécharger ; refait, son
       empreinte change et il est repris au coffre. L'appareil garde les
       quarante derniers cours ouverts (un morceau pèse peu). */
  const CACHE_COURS='lv-cours', GARDES_COURS=40;
  async function empreinte(t){
    const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));
    return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('').slice(0,24);
  }
  async function allege(code){
    const re=/url\((["']?)data:font\/woff2;base64,([A-Za-z0-9+\/=]+)\1\)/g, connues=new Map();
    const vues=new Set(); let m;
    while((m=re.exec(code)))vues.add(m[2]);
    for(const b of vues){const h=await empreinte(b);if(POLICES_COURS.indexOf(h)>=0)connues.set(b,h);}
    if(!connues.size)return code;
    return code.replace(re,(t,q,b)=>connues.has(b)?'url('+location.origin+'/polices-cours/'+connues.get(b)+'.woff2)':t);
  }
  /* ── LES POLICES DU CADRE VIENNENT DE LA PAGE ──
     Le cadre isolé d'un contenu n'a pas d'origine à lui : le navigateur ne
     lui prête pas ce qu'il garde déjà, et lui ferait retélécharger ses
     polices à chaque ouverture. Sur une connexion lente, le délai de la
     police dépassé, le texte paraîtrait dans une police de secours puis
     changerait sous les yeux (Emmanuel : « on voit les polices se mettre à
     jour »). La page, elle, les a en mémoire (un an, et hors ligne) : elle
     les lit une fois et les écrit dans le document du cadre, qui les a
     ainsi dès sa naissance. Quatre secondes au plus, sans quoi le cadre
     garde leur adresse. */
  const POLICES_LUES=new Map();
  function policeLue(u){
    if(!POLICES_LUES.has(u))POLICES_LUES.set(u,fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer();}).then(b=>{
      const x=new Uint8Array(b);let t='';for(let i=0;i<x.length;i+=0x8000)t+=String.fromCharCode.apply(null,x.subarray(i,i+0x8000));
      return 'data:font/woff2;base64,'+btoa(t);
    }).catch(()=>{POLICES_LUES.delete(u);return null;}));
    return POLICES_LUES.get(u);
  }
  async function policesDedans(doc){
    const re=/url\((["']?)([^"')]*\/polices-cours\/[0-9A-Za-z_.-]+\.woff2)\1\)/g, vues=new Set(); let m;
    while((m=re.exec(doc))){try{if(new URL(m[2],location.href).origin===location.origin)vues.add(m[2]);}catch(_){}}
    if(!vues.size)return doc;
    const lues=await Promise.race([Promise.all([...vues].map(u=>policeLue(u).then(d=>[u,d]))),new Promise(r=>setTimeout(()=>r(null),4000))]);
    if(!lues)return doc;
    const t=new Map(lues.filter(x=>x[1]));
    return doc.replace(re,(c,q,u)=>t.has(u)?'url('+t.get(u)+')':c);
  }
  /* fichier : le thème, dont l'empreinte vaut pour ses morceaux ; nom : ce
     qui se télécharge, le thème ou l'un de ses morceaux */
  const cleCours=(fichier,nom)=>location.origin+'/__cours/'+encodeURIComponent(nom||fichier)+'?e='+empreinteDe(fichier);
  /* l'appareil a-t-il déjà ce cours, à jour ? */
  async function dansAppareil(fichier,nom){
    try{ return !!(empreinteDe(fichier)&&window.caches&&await (await caches.open(CACHE_COURS)).match(cleCours(fichier,nom))); }catch(_){return false;}
  }
  async function chargeCours(fichier,adresse,nom){
    const e=empreinteDe(fichier);
    const cle=cleCours(fichier,nom);
    fichier=nom||fichier;
    let boite=null;
    try{ if(e&&window.caches){boite=await caches.open(CACHE_COURS);const r=await boite.match(cle);if(r)return await r.text();} }catch(_){boite=null;}
    let code=await charge(adresse);
    try{ code=await allege(code); }catch(_){}
    if(boite){
      try{
        const cles=await boite.keys(), dossier=location.origin+'/__cours/'+encodeURIComponent(fichier)+'?';
        for(const k of cles)if(k.url.indexOf(dossier)===0)await boite.delete(k);
        await boite.put(cle,new Response(code,{headers:{'content-type':'text/html; charset=utf-8'}}));
        const reste=(await boite.keys()).filter(k=>k.url.indexOf(dossier)!==0&&k.url.indexOf('/__cours/')>=0);
        for(let i=0;i<reste.length-(GARDES_COURS-1);i++)await boite.delete(reste[i]);
      }catch(_){}
    }
    return code;
  }
  /* ── LE PARCOURS GARDÉ SUR L'APPAREIL ──
     Comme un cours, le parcours se garde sur l'appareil, sous l'empreinte
     que la fabrication donne au fichier envoyé (EMPREINTE_PARCOURS) : tant
     qu'il n'a pas changé, il s'ouvre sans rien demander au réseau ; changé,
     il est repris et gardé à nouveau (Emmanuel : « quand une page est en
     cache, c'est censé s'afficher directement »). */
  async function chargeParcours(){
    const e=typeof EMPREINTE_PARCOURS==='string'&&/^[0-9a-f]{8,}$/.test(EMPREINTE_PARCOURS)?EMPREINTE_PARCOURS:'';
    const dossier=location.origin+'/__parcours?', cle=dossier+'e='+e;
    let boite=null;
    try{ if(e&&window.caches){boite=await caches.open(CACHE_COURS);const r=await boite.match(cle);if(r)return await r.text();} }catch(_){boite=null;}
    const code=await charge(PARCOURS_AFFICHE);
    if(boite){
      try{
        for(const k of await boite.keys())if(k.url.indexOf(dossier)===0)await boite.delete(k);
        await boite.put(cle,new Response(code,{headers:{'content-type':'text/html; charset=utf-8'}}));
      }catch(_){}
    }
    return code;
  }
  /* ── LE PARCOURS RESTE EN MÉMOIRE ──
     Le parcours est long à construire (plus de neuf cents sujets). Quand un
     cours s'ouvre, son cadre n'est donc pas jeté : il reste dans la page,
     masqué sous le cours, et la flèche de retour le fait reparaître aussitôt,
     à sa place, avec ses thèmes dépliés. Un cours, lui, est jeté en le
     quittant. */
  let PARC=null;
  /* le morceau entier qui remplace un cours allégé paraît une fois sa
     page posée (le temps que le moteur reçoive son état) et ses polices
     prêtes ; l'ancien cadre s'en va alors */
  /* un cadre jeté emporte avec lui le cadre allégé qu'il devait remplacer */
  function jette(o){
    try{o.f&&o.f.remove();}catch(_){}
    if(o.doux){try{o.doux.f.remove();}catch(_){} o.doux=null;}
  }
  function reveleDoux(o){
    const v=o.doux;
    if(!v||!o.douxPret||!o.polices)return;
    /* construit d'avance : il attend qu'on quitte la leçon d'arrivée */
    if(o.garde){
      if(o.demande===undefined)return;
      o.garde=false;
      /* une affirmation « Je sais… » cochée entre-temps dans la leçon : le
         cadre construit d'avance porte l'ancienne progression, il est refait */
      if(lLit('prog',o.id)!==o.progDepart){
        o.doux=null; try{o.f.remove();}catch(_){}
        OUVERT=v; v.passe=false; v.pre=false;
        passeAuComplet(v,o.demande); return;
      }
      /* l'endroit visé devient celui du cadre : les rappels de son état
         et de sa place ne le ramènent plus à la leçon d'arrivée */
      if(o.demande){o.ancre=o.demande;o.pageVisee=leconDe(o.demande)||(/^(?:ouverture|bilan|revision)-[a-z0-9]+$/.test(o.demande)?o.demande:'');}
      /* il paraît quand il dit être sur la page visée (ou au bout de
         400 ms) : l'ancienne leçon ne se revoit pas au passage */
      o.attendPage=o.pageVisee||'';
      envoieEtat(o);
      if(o.demande)va(o,o.demande);
      setTimeout(()=>{ o.attendPage=''; if(OUVERT===o&&o.doux===v)reveleDoux(o); },400);
      return;
    }
    if(o.attendPage)return;
    o.doux=null;
    const clavier=document.activeElement===v.f;
    if(OUVERT===o)o.f.style.visibility='';
    try{v.f.remove();}catch(_){}
    if(clavier&&OUVERT===o)try{o.f.contentWindow.focus();}catch(_){}
    finAttente(o);
  }
  function ferme(){
    if(!OUVERT)return;
    if(OUVERT.genre==='video')document.body.classList.remove('et-video');
    if(OUVERT.genre==='audio'&&OUVERT.quitte)OUVERT.quitte();
    pousse();
    if(OUVERT.doux){try{OUVERT.doux.f.remove();}catch(_){} OUVERT.doux=null;}
    if(OUVERT.genre==='parcours'&&OUVERT.f&&OUVERT.rendu){PARC=OUVERT;PARC.f.style.visibility='hidden';PARC.f.setAttribute('aria-hidden','true');}
    else{try{OUVERT.f.remove();}catch(_){}}
    OUVERT=null;
  }
  /* ── UN COURS LAISSÉ LONGTEMPS REPART DE LA LEÇON 1 ──
     La place gardée d'un cours sert tant que la lecture est récente. Après
     quatorze jours sans y toucher, on ne se souvient plus où l'on en était
     (Emmanuel : comme un jeu qu'on reprend après trop longtemps) : le cours
     s'ouvre alors sur la leçon 1 de son cours, en haut, et les places des
     autres cours du thème sont oubliées de même. La progression (« Je
     sais… ») et le reste de l'état (sections ouvertes) ne bougent pas. Le
     délai se compte depuis la dernière fois que la page, la place ou le
     cours choisi ont été gardés, sur tous les appareils : la copie de
     l'appareil est donc mise à jour avec celle du compte avant de décider. */
  const OUBLI_MS=14*86400000;
  function laisseLongtemps(id){
    const d=Math.max(lMaj('etat',id),lMaj('pos',id),lMaj('places',id));
    return d>0&&Date.now()-d>OUBLI_MS;
  }
  function remetALaLecon1(id,f,siennes){
    if(!laisseLongtemps(id))return;
    const lettres=siennes||lettresDe(f);
    const e=litJson('etat',id)||{};
    const l=lettreDe(e.page,lettres)||lettres[0];
    if(l)e.page=l+'1'; else delete e.page;
    garde('etat',id,JSON.stringify(e));
    garde('pos',id,JSON.stringify({y:0}));
    if(litJson('places',id))garde('places',id,'{}');
  }
  /* ── REPRENDRE ──
     En tête du parcours, « Reprendre » rouvre le dernier cours ouvert, à la
     place où on l'avait laissé (la place de lecture de chaque cours est
     déjà gardée). Le dernier cours se garde avec la taille du texte
     (« _reglages »), donc d'un appareil à l'autre ; un cours qui n'est plus
     au sommaire ne se propose pas. */
  function reprise(){
    const d=litJson('dernier','_reglages'), v=litJson('vue','_reglages');
    /* une initiation est un cours comme un autre : la dernière ouverte se
       reprend ici (« ab »). Celles d'avant étaient notées parmi les vues,
       juste avant de l'être aussi comme dernier cours. */
    const ab=d&&d.ab?d.f:v&&v.g==='abrege'&&lMaj('vue','_reglages')+5000>=lMaj('dernier','_reglages')?v.f:'';
    if(ab){
      for(const b of VUES_BLOCS())for(const t of b.themes)for(const p of t.paires)if(p.abrege===ab)return {f:ab,t:'Initiation : '+p.titre,ab:1};
      return null;
    }
    if(!d||typeof d.f!=='string'||typeof d.t!=='string')return null;
    if(typeof EMPREINTES_COURS==='object'&&!EMPREINTES_COURS[d.f])return null;
    /* le nom affiché est celui du cours où l'on s'était arrêté (la page
       gardée dit lequel), sinon celui du thème */
    const e=litJson('etat','c_'+d.f.replace(/\.html$/,''));
    const l=lettreDe(e&&e.page,lettresDe(d.f));
    const th=(typeof THEMES_COURS==='object'&&THEMES_COURS[d.f])||null;
    const c=l&&th?th.c.find(x=>x[0]===l):null;
    return {f:d.f,t:c?c[1]:d.t};
  }
  /* Dans « Vues d'ensemble », « Reprendre » rouvre la dernière vue écoutée
     ou regardée, audio ou vidéo, à l'endroit où on l'avait laissée
     (Emmanuel : « ce qui sera prioritaire, ce sera la dernière chose
     écoutée ou vidéo regardée »). Elle se garde, avec son heure, dans
     « _reglages » (« vue » : g, le genre, « audio » ou « video » ; f, le
     fichier ; « fini » quand elle est allée au bout), donc d'un appareil à
     l'autre. Une vue terminée ne se propose pas (Emmanuel : « si on a
     terminé la vidéo ou l'audio, que ça ne propose pas de reprendre ») : le
     bouton s'efface jusqu'à l'écoute suivante. Ouvrir sa page ne suffit pas,
     c'est l'écoute qui compte (noteVue, dans LA PLACE DE L'ÉCOUTE). Les
     vidéos appelleront noteVue de la même façon depuis leur lecteur. Le
     titre vient du catalogue ; une vue qui n'y est plus ne se propose pas.
     Tant que rien n'est noté, le dernier audio dont l'appareil garde la
     place en tient lieu. */
  const noteVue=(g,f,fini)=>garde('vue','_reglages',JSON.stringify(fini?{g,f,fini:1}:{g,f}));
  function dernierAudioIci(){
    let m=0,f='';
    try{
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i); if(!/^lv-au:/.test(k))continue;
        const x=JSON.parse(localStorage.getItem(k)||'null');
        if(x&&x.t>0&&+x.q>m&&(!x.u||x.u===LECT.uid)){m=+x.q;f=k.slice(6);}
      }
    }catch(_){}
    return f?{g:'audio',f}:null;
  }
  function repriseVue(){
    let d=litJson('vue','_reglages');
    if(!d||d.g==='abrege')d=dernierAudioIci();
    if(!d||typeof d.f!=='string'||d.fini)return null;
    for(const b of VUES_BLOCS())for(const t of b.themes)for(const p of t.paires)
      if(d.g==='video'?p.video===d.f:p.audio&&p.audio.fichier===d.f)return {g:d.g==='video'?d.g:'audio',f:d.f,t:p.titre};
    return null;
  }
  /* dans « Essais », « Reprendre » rouvre le dernier essai lu, à sa place : le
     fichier de son bloc est gardé, la page de sa mémoire de lecture dit lequel */
  function repriseEssai(){
    const d=litJson('essai','_reglages'), b=d&&typeof d.f==='string'?blocEssais(d.f):null;
    if(!b)return null;
    const e=litJson('etat','c_'+b.f.replace(/\.html$/,'')), m=/^e(\d+)$/.exec((e&&e.page)||''), x=m&&b.l.find(l=>l[0]===+m[1]);
    return x?{f:b.f,t:x[1]}:null;
  }
  /* ce que le parcours reçoit pour ses boutons */
  const lesReprises=()=>({lvReprise:reprise(),lvRepriseVue:repriseVue(),lvRepriseEssai:repriseEssai()});
  /* « Reprendre » se remet à jour chaque fois que la page revient à
     l'écran (Emmanuel : « parfois il n'est pas à jour ») : le téléphone
     garde Étude ouverte des heures, pendant qu'on lit sur un autre
     appareil. Le dernier cours et sa page, comme la dernière vue, se
     relisent alors dans le compte, et le parcours, affiché ou gardé
     derrière un cours, reçoit ses boutons à jour. */
  function rafraichitReprise(){
    const p=(OUVERT&&OUVERT.genre==='parcours')?OUVERT:PARC;
    if(!p||!p.f)return;
    rapatrie(['_reglages']).then(()=>{
      const l=['dernier','essai'].map(k=>litJson(k,'_reglages')).filter(d=>d&&typeof d.f==='string').map(d=>(d.ab?'in_':'c_')+d.f.replace(/\.html$/,''));
      return l.length?rapatrie(l):null;
    }).then(()=>{
      const q=(OUVERT&&OUVERT.genre==='parcours')?OUVERT:PARC;
      if(q&&q.f)try{q.f.contentWindow.postMessage(lesReprises(),'*');}catch(_){}
    });
  }
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible')rafraichitReprise(); });
  window.addEventListener('pageshow',e=>{ if(e.persisted)rafraichitReprise(); });
  function reprendParcours(){
    const o=PARC; PARC=null;
    if(!o||!o.f||!o.f.isConnected)return false;
    /* la taille du texte a changé au-delà de ce que règle le moteur : le
       parcours se refait */
    if(o.zoom!==zoomPour('parcours')||o.tt!==texteTel('parcours')){try{o.f.remove();}catch(_){} return false;}
    envoieEtat(o);
    OUVERT=o;
    o.f.style.visibility=''; o.f.removeAttribute('aria-hidden');
    finAttente(o);
    /* la progression des cours a pu changer pendant qu'on y était */
    try{o.f.contentWindow.postMessage(Object.assign(lesReprises(),{lvAuto:etatsDesCours()}),'*');}catch(_){}
    return true;
  }
  async function montre(ancre,lettre,som,doux,attendre){
    /* ce qui s'ouvre à son adresse prend ce que donne le coffre (LES DONNÉES
       D'ÉTUDE) ; si l'adresse change pendant l'attente, l'appel qui l'a
       changée s'en charge */
    if(!DONNEES_FINI&&!DONNEES_ATTENDU&&location.hash&&location.hash!=='#v'&&location.hash!=='#e'){
      const h0=location.hash;
      await donneesPretes();
      if(location.hash!==h0)return;
    }
    const vt=vueThemeDuLien();
    if(vt){
      if(OUVERT&&OUVERT.id==='vt_'+vt)return;
      ferme(); montreVueTheme(vt); return;
    }
    const vi=videoDuLien();
    if(vi){
      if(OUVERT&&OUVERT.id==='vi_'+vi)return;
      ferme(); montreVideo(vi); return;
    }
    const au=audioDuLien();
    if(au){
      if(OUVERT&&OUVERT.id==='au_'+au)return;
      ferme(); montreAudio(au); return;
    }
    const th=themeDuLien();
    if(th){
      if(OUVERT&&OUVERT.genre==='choix'&&OUVERT.theme===th)return;
      ferme(); montreChoix(th); return;
    }
    const uid0=LECT.uid;
    const fichier=fichierDuLien(), diag=fichier?'':diagrammeDuLien(), abr=fichier||diag?'':abregeDuLien();
    const o=fichier?{id:'c_'+fichier.replace(/\.html$/,''),genre:'cours',essai:!!blocEssais(fichier),fichier,adresse:(blocEssais(fichier)?'/parcours/essais/':'/parcours/cours/')+encodeURIComponent(fichier)}
           :diag?{id:'d_'+diag.replace(/\.html$/,''),genre:'diagramme',fichier:diag,adresse:'/parcours/diagrammes/'+encodeURIComponent(diag)}
           :abr?{id:'in_'+abr.replace(/\.html$/,''),genre:'cours',abrege:true,fichier:abr,adresse:'/parcours/abreges/'+encodeURIComponent(abr)}
                   :{id:'parcours',genre:'parcours',adresse:PARCOURS};
    if(fichier){
      o.lettres=lettresDe(fichier);
      if(o.lettres.length){
        const e=litJson('etat',o.id);
        o.lettre=(lettre&&o.lettres.indexOf(lettre)>=0?lettre:'')||lettreDe(ancre,o.lettres)||lettreDe(e&&e.page,o.lettres)||o.lettres[0];
        o.morceau=nomMorceau(fichier,o.lettre);
        /* la leçon d'arrivée (voir « LA LEÇON D'ARRIVÉE D'ABORD ») */
        const p=ancre?leconDe(ancre):laisseLongtemps(o.id)?o.lettre+'1':(lettreDe(e&&e.page,o.lettres)===o.lettre?leconDe(e.page):'');
        if(p&&lettreDe(p,o.lettres)===o.lettre&&!(ancre&&leconDe(ancre)!==p))o.cible=p;
      }
    }
    if(OUVERT&&OUVERT.id===o.id&&(!OUVERT.lettre||!o.lettre||OUVERT.lettre===o.lettre)){ if(ancre&&OUVERT.f)vaOuComplet(OUVERT,ancre); if(o.genre==='parcours')modeParcours(OUVERT); return; }
    ferme();
    if(o.genre==='parcours'&&reprendParcours()){modeParcours(OUVERT);return;}
    o.ancre=ancre||'';
    o.som=som||0;
    /* passage au morceau entier : l'ancien cadre reste à l'écran jusqu'à
       ce que le nouveau soit dessiné */
    o.doux=doux&&doux.f&&doux.f.isConnected?doux:null;
    /* construit d'avance, derrière la leçon d'arrivée (voir prepareComplet) */
    if(o.doux&&attendre){o.garde=true;o.progDepart=lLit('prog',o.id);if(doux.demande!==undefined)o.demande=doux.demande;}
    if(o.doux&&o.ancre)o.pageVisee=leconDe(o.ancre)||(/^(?:ouverture|bilan|revision)-[a-z0-9]+$/.test(o.ancre)?o.ancre:'');
    OUVERT=o;
    if(!o.doux)attend();
    /* le parcours tire l'état de ses sujets de la progression de tous les cours */
    let pret=rapatrie(o.genre==='parcours'?[o.id,'_reglages',...idsCours()]:[o.id,'_reglages']);
    /* « Reprendre » des essais nomme l'essai d'après la mémoire de son bloc :
       lu sur un autre appareil, elle se demande une fois le bloc connu */
    if(o.genre==='parcours')pret=pret.then(ch=>{const d=litJson('essai','_reglages');return d&&typeof d.f==='string'?rapatrie(['c_'+d.f.replace(/\.html$/,'')]).then(()=>ch):ch;});
    let code='';
    try{
      if(o.morceau&&o.cible&&!doux&&!(await dansAppareil(o.fichier,o.morceau))){
        try{ code=await allege(await chargeUneFois('/parcours/cours/'+encodeURIComponent(o.morceau)+'?lecon='+encodeURIComponent(o.cible))); o.leger=o.cible; }
        catch(_){ code=''; }
        if(OUVERT!==o)return;
      }
      /* déjà gardé sur l'appareil : le cours se construit lui aussi d'abord
         avec sa seule leçon d'arrivée, allégé ici même, et le cours entier,
         déjà là, se construit ensuite derrière (Emmanuel : « quand une
         page est en cache, c'est censé s'afficher directement ») */
      else if(o.morceau&&o.cible&&!doux&&typeof LECON_SEULE==='function'){
        try{
          const entier=await chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau);
          const l=LECON_SEULE(entier,o.lettre,o.cible);
          if(l){code=l;o.leger=o.cible;o.fond=Promise.resolve(entier);}else code=entier;
        }catch(e){ if(!(e&&e.code===404))throw e; o.lettre=o.morceau=''; }
        if(OUVERT!==o)return;
      }
      if(o.morceau&&!code){
        try{ code=await chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau); }
        catch(e){ if(!(e&&e.code===404))throw e; o.lettre=o.morceau=''; }
      }
      if(!code)code=await (o.abrege?charge(o.adresse).then(allege):o.genre==='cours'?chargeCours(o.fichier,o.adresse):o.genre==='parcours'?chargeParcours():charge(o.adresse));
    }
    catch(e){
      if(OUVERT!==o)return;
      console.warn('étude',e);
      /* le message dit la raison en petit, et « Réessayer » rouvre le
         contenu (message lvRecharge) */
      const raison=String(e&&e.name==='AbortError'?'délai dépassé':(e&&e.message)||'réseau').replace(/[<>&"]/g,'');
      code='<div style="font-family:Georgia,serif;color:#fff;padding:48px 24px;text-align:center"><p style="opacity:.8;margin:0 0 20px">Ce contenu n’a pas pu être ouvert. Vérifiez la connexion, puis réessayez.</p>'
        +'<button type="button" onclick="parent.postMessage({lvRecharge:1},\'*\')" style="font:500 16px/1 \'EB Garamond\',Georgia,serif;background:#e6d0a0;color:#000;border:0;border-radius:999px;padding:10px 22px;cursor:pointer">Réessayer</button>'
        +'<p style="opacity:.35;font-size:12px;margin:18px 0 0">('+raison+')</p></div>';
    }
    if(OUVERT!==o)return;
    /* le compte connu, la copie de l'appareil est la sienne. Le parcours
       comme un cours s'affichent aussitôt avec la copie de l'appareil (ils
       n'attendent le compte qu'un peu plus d'une seconde), puis se mettent
       à jour quand la progression du compte arrive (voir plus bas). */
    await Promise.race([compte,new Promise(r=>setTimeout(r,1200))]);
    if(OUVERT!==o)return;
    /* Le compte s'est fait connaître pendant le chargement : le cours du
       thème a été choisi dans la copie sans compte (le premier du thème),
       pas dans celle du lecteur. Le contenu se rouvre avec la copie du
       compte, avant de rien afficher ni garder (Emmanuel : au F5, « ça me
       renvoie au cours 1 »). */
    if(o.genre==='cours'&&o.lettres&&o.lettres.length&&uid0!==LECT.uid){const v=o.doux,g=o.garde;o.doux=null;OUVERT=null;if(v&&o.demande!==undefined)v.demande=o.demande;montre(ancre,lettre,som,v,g);return;}
    o.uid=LECT.uid;
    o.code=code;
    /* un cours laissé longtemps repart de la leçon 1 (voir plus haut) : la
       copie du compte est attendue avant de décider, pour ne pas écraser une
       lecture récente faite sur un autre appareil */
    if(o.genre==='cours'&&!o.essai&&laisseLongtemps(o.id)){
      await pret;
      if(OUVERT!==o)return;
      remetALaLecon1(o.id,o.fichier,o.abrege?['l']:null);
    }
    const t=/<title>([^<]*)<\/title>/i.exec(code);
    o.titre=t?decode(t[1]).trim():(o.genre==='parcours'?'La foi catholique':o.genre==='diagramme'?'Diagramme':'Cours');
    /* le dernier cours ouvert, pour « Reprendre » en tête du parcours */
    if(o.essai&&/<html[^>]*\bdata-essais\b/.test(o.code))garde('essai','_reglages',JSON.stringify({f:o.fichier}));
    else if(o.genre==='cours'&&/<cours\b/.test(o.code))garde('dernier','_reglages',JSON.stringify(o.abrege?{f:o.fichier,t:o.titre,ab:1}:{f:o.fichier,t:o.titre}));
    const f=document.createElement('iframe');
    f.className='res-plein';
    /* les nouveaux onglets demandés depuis le cadre s'ouvrent en pages
       ordinaires du site, hors du bac à sable */
    f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
    f.setAttribute('allow','clipboard-write *');
    f.setAttribute('referrerpolicy','no-referrer');
    f.setAttribute('title',o.titre);
    o.f=f;
    /* l'état avant la place : les sections reprennent leur ouverture,
       puis la place de lecture tombe sur la page ainsi constituée */
    /* le contenu s'affiche aussitôt ; son état et sa place lui sont rendus
       dès que celui des autres appareils est arrivé (deux secondes et
       demie au plus) */
    const rends=()=>Promise.resolve().then(()=>{
      if(OUVERT!==o)return;
      envoieEtat(o);
      if(o.genre==='parcours')modeParcours(o);
      /* ouvert par un lien d'un autre cours : on va à l'endroit visé plutôt
         qu'à la place gardée */
      /* ── LE PARCOURS S'OUVRE EN HAUT ──
         Le parcours ne garde pas l'endroit où on l'a quitté : il s'ouvre en
         haut, tous ses blocs repliés, « Reprendre » en vue
         (Emmanuel : « que ça remonte en haut et replie tout »). Seule sa
         progression le suit. Revenir d'un cours le retrouve tel qu'on
         l'avait laissé, puisqu'il reste ouvert derrière le cours. */
      if(o.genre==='parcours'){try{f.contentWindow.postMessage(Object.assign(lesReprises(),{lvBlocsOuverts:[],lvAuto:etatsDesCours()}),'*');}catch(_){}}
      if(o.ancre)va(o,o.ancre);
      else{
        const pi=o.genre==='parcours'||o.genre==='diagramme'?{y:0}:Object.assign({y:0},litJson('pos',o.id)||{});
        try{f.contentWindow.postMessage({lvRevoir:Math.max(0,Math.round(pi.y||0)),lvRevoirInfo:pi},'*');}catch(_){}
      }
      if(o.som){const y=o.som;o.som=0;try{f.contentWindow.postMessage({lvSomOuvre:y},'*');}catch(_){}}
      o.rendu=true;
      /* le nouveau cadre paraît une fois sa page posée (le temps que le
         moteur reçoive son état), et l'ancien s'en va */
      if(o.doux&&!o.douxPret)setTimeout(()=>{o.douxPret=true;reveleDoux(o);},120);
      /* état et place rendus : le cadre peut paraître, une fois les polices
         de sa page prêtes (commun/cadre.js) */
      if(!o.pretDemande){o.pretDemande=true;try{f.contentWindow.postMessage({lvPret:1},'*');}catch(_){}}
      prete(o);
      /* la leçon d'arrivée est à l'écran : le morceau entier se télécharge */
      if(o.leger&&!o.fond)o.fond=chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau).catch(()=>null);
      if(o.leger&&o.fond&&!o.preVu){o.preVu=true;o.fond.then(c=>{ if(c)prepareComplet(o); });}
      if(o.apresRendu){o.apresRendu();o.apresRendu=null;}
    });
    /* ── LA PROGRESSION DU COMPTE ARRIVE ──
       Le parcours reçoit ce qui a changé ailleurs : l'état des sujets tiré
       des cours, « Reprendre », et, s'ils ont changé, ses blocs ouverts et
       son état. Un cours reçoit la taille du texte si
       elle a changé. Si la progression ou l'état du contenu lui-même ont
       changé sur un autre appareil (ils sont écrits dans le contenu à son
       ouverture), ou si le compte s'est fait connaître après l'affichage
       (connexion lente), le contenu se reconstruit, à sa place gardée. */
    {
      const rendu=()=>o.rendu?Promise.resolve():new Promise(r=>{o.apresRendu=r;});
      pret.then(ch=>rendu().then(()=>{
        if(OUVERT!==o&&PARC!==o)return;
        const c=Array.isArray(ch)?ch:[];
        const refait=c.indexOf(o.id+':prog')>=0||(o.genre==='cours'&&c.indexOf(o.id+':etat')>=0)||o.uid!==LECT.uid;
        if(refait&&OUVERT===o){jette(o); OUVERT=null; if(o.abrege&&litJson('etat',o.id))o.ancre=''; montre(o.ancre||'',o.ancre?o.lettre:''); return;}
        if(c.indexOf(o.id+':etat')>=0||c.indexOf('_reglages:taille')>=0)envoieEtat(o);
        if(o.genre!=='parcours')return;
        const m=Object.assign(lesReprises(),{lvAuto:etatsDesCours()});
        try{o.f.contentWindow.postMessage(m,'*');}catch(_){}
      }));
    }
    /* Le contenu se déclare prêt (lvEtatVoulu) : c'est seulement alors que
       son état lui est rendu et que ce qu'il envoie est gardé. Le chargement
       du cadre ne suffit pas : certains navigateurs (Safari sur iPhone) en
       annoncent un premier, à blanc, avant le contenu, et l'état de départ du
       contenu (ouverture du cours, sections fermées) écraserait la reprise.
       Un contenu qui ne se déclare pas (une page sans moteur) suit le
       chargement. */
    o.rends=()=>{rends();setTimeout(rends,300);setTimeout(rends,1000);if(o.genre==='parcours'){envoieVues(o);setTimeout(()=>envoieVues(o),1000);}};
    /* le cercle s'efface quand le cadre a ses polices (message lvPolices,
       voir commun/cadre.js) ; le chargement du cadre n'en est que le filet */
    f.addEventListener('load',()=>{if(o.genre==='parcours')envoieVues(o);setTimeout(()=>{o.polices=true;o.douxPret=true;finAttente(o);reveleDoux(o);},3000);if(code.indexOf('lvEtatVoulu')<0)o.rends();});
    /* le document du cadre est écrit avant que le cadre entre dans la page :
       un cadre posé vide se charge d'abord à blanc, et ce premier
       chargement passerait pour le sien. L'état gardé serait alors tenu pour
       rendu trop tôt, et l'état de naissance du contenu (première page,
       sections fermées) l'écraserait. */
    /* le parcours a un zoom de 117,25 %, toute la page ensemble, textes,
       cadres et marges : 85 % agrandis deux fois de 10 %, puis de 20 %,
       moins 5 % (Emmanuel : « le parcours, juste le parcours, pas les
       cours : 110 », « augmente le zoom du parcours sur PC de 10 pour
       cent », « augmente le zoom dans le parcours de 20 pour cent »,
       « réduis de 5 pour cent ») */
    let doc=pageCadre((o.lettre?MORCEAU(o.fichier,o.lettre):'')+(o.leger?LEGER(o.lettre,o.leger):'')+poseProgression(code,litJson('prog',o.id)),liensDe(o));
    o.zoom=zoomPour(o.genre);
    o.tt=texteTel(o.genre);
    /* ── PAS DE POLICE DE SECOURS À L'ÉCRAN ──
       Les cours, diagrammes et le parcours déclarent leurs polices en
       « swap » : tant qu'elles arrivent, le texte s'affiche dans une police
       de secours, puis change sous les yeux, la première fois surtout
       (Emmanuel : « on voit les polices se mettre à jour »). Dans Étude,
       elles passent en « block » : le texte attend, invisible, sa vraie
       police, et le cadre ne paraît qu'une fois ses polices prêtes
       (commun/cadre.js). Les fichiers restent tels quels. */
    doc=doc.replace(/font-display:\s*swap/g,'font-display:block');
    if(o.genre==='parcours'){
      doc=doc.replace('<head>',()=>'<head><style>html{zoom:'+o.zoom+'}</style>'+REPLI_BLOCS.replace('__LV_VUES__',()=>donneesVues()).replace('__LV_ESSAIS__',()=>donneesEssais()).replace('__LV_DIVS__',()=>donneesDivisions()).split('__LV_ORIGINE__').join(location.origin));
      { const k=doc.lastIndexOf('</body>'),t=texteTel('parcours'); if(t)doc=k<0?doc+t:doc.slice(0,k)+t+doc.slice(k); }
      const k=doc.lastIndexOf('</body>');
      doc=k<0?doc+SANS_BARRE+SANS_TAILLE_PARCOURS:doc.slice(0,k)+SANS_BARRE+SANS_TAILLE_PARCOURS+doc.slice(k);
    }else if(o.genre==='cours'){
      /* ── LE SOMMAIRE RESTE À L'ÉCRAN MALGRÉ LE ZOOM ──
         Sur ordinateur, le cours est agrandi par un zoom. Le moteur du
         cours pose alors son sommaire et son voile à la hauteur où l'on
         lit, en pixels non zoomés, que le zoom multiplie : plus on est bas
         dans la leçon, plus le sommaire tombe sous l'écran, et la page
         saute pour aller le chercher. Le cadre faisant tout l'écran, un
         panneau fixe s'y dessine bien sur ordinateur : sommaire et voile y
         restent fixés au bord de l'écran. Le téléphone, sans zoom, garde
         la pose du moteur. */
      doc=doc.replace('<head>',()=>'<head>'+(BARRE_RANGEE()?'<scr'+'ipt>document.documentElement.setAttribute("data-lv-rangee","")</scr'+'ipt>':'')+(o.zoom>1?'<style>html{zoom:'+o.zoom+'}#som,#voile{position:fixed!important;top:0!important;bottom:0!important;height:auto!important}</style>':'')+REPLI_LECONS);
      /* deux textes du moteur des cours suivent le site, les fichiers de
         cours restant tels quels : les cours vouvoient le lecteur, si bien
         que l'encadré « Vérifie » s'appelle « Vérifiez », dans les leçons
         comme dans le code du cours ; et le code du cours ne parle plus de
         la couleur de chaque leçon, puisque les cours sont en crème (voir
         LES COURS EN NOIR ET CRÈME) */
      /* un cours assemblé par le moteur récent de la skill cours-html (les
         initiations, par exemple) porte déjà, à la fin de son script, le même
         sommaire qui se replie, la même arrivée sur un bloc et la même barre
         qui se range que ceux qu'Étude ajoute ici. Les deux répondraient au
         même toucher (un chevron se déplierait et se replierait aussitôt) :
         Étude ôte ceux du fichier et garde les siens, les mêmes pour tous
         les cours. */
      doc=doc.replace(/\/\* ═{20,}\n\s+LE COURS COMME SUR LE SITE LUMEN\n[\s\S]*?(?=<\/script>)/,'');
      doc=doc.replace("etiquette('Vérifie','○')","etiquette('Vérifiez','○')").replace('du cours, dans la couleur de sa leçon. Le cadre','du cours. Le cadre');
      { const k=doc.lastIndexOf('</body>'),t=texteTel('cours'); if(t)doc=k<0?doc+t:doc.slice(0,k)+t+doc.slice(k); }
      const k=doc.lastIndexOf('</body>');
      const dehors=DEFILE_PAGE?BARRE_DEHORS:'';
      doc=k<0?doc+SANS_PROGRESSION+SANS_TAILLE_COURS+CREME_COURS+RETOUCHES_COURS+EXERCICES_COURS+BARRE_COURS+SANS_CASCADE+ARRIVEE_COURS+dehors:doc.slice(0,k)+SANS_PROGRESSION+SANS_TAILLE_COURS+CREME_COURS+RETOUCHES_COURS+EXERCICES_COURS+BARRE_COURS+SANS_CASCADE+ARRIVEE_COURS+dehors+doc.slice(k);
    }else if(o.genre==='diagramme'){
      /* le texte de lecture d'un diagramme (ses explications) a la taille
         de celui des cours, 20,5 px au même cran au lieu de 17,5 (Emmanuel :
         « la même taille de police des cours »), réduite ensuite avec tout
         le diagramme. Titres, cartes et figures gardent partout la
         taille que leur donne le moteur, sans quoi les titres débordent sur
         téléphone. Le zoom et la taille du texte sont expliqués près de
         ZOOM_DIAGRAMME_PC. Aucun texte du diagramme
         n'est justifié : cartes, explications des cartes et des figures
         s'alignent à gauche, sans coupure des mots (Emmanuel : « pour les
         cadres ne mets pas aligné à droite et à gauche ») ; un élément
         centré par sa figure le reste. */
      doc=recolore(doc,o.fichier);
      /* le plan d'un diagramme se lit comme le parcours (Emmanuel : « inspire-toi
         de la page du parcours ») : les titres des sections en blanc, leur
         numéro et son cadre à l'accent crème */
      { const k2=doc.lastIndexOf('</body>'),t2='<style>.sec.col .sct{color:#fff!important}</style>'; doc=k2<0?doc+t2:doc.slice(0,k2)+t2+doc.slice(k2); }
      /* ── LE CADRE DU TITRE D'UN DIAGRAMME ──
         La bannière en tête d'un diagramme est celle du choix des cours, de
         la page des vues et de la page d'écoute (Emmanuel : « ce cadre doit
         être constant avec diagramme et cours ») : le seul titre, en blanc,
         dans la police, la taille et l'espacement de ces pages, sous les
         mêmes coins d'équerre, à la même largeur et à la même hauteur dans la page ; ni sous-titre ni
         explication qui se déplie (Emmanuel : « titre seul »). Le diagramme
         est zoomé dans Étude (o.zoom) : chaque mesure se divise par ce zoom
         pour que la bannière ait à l'écran la taille exacte des autres pages.
         La flèche « tout ouvrir ou tout replier » se place dans la bannière,
         comme sur le choix des cours. Le fichier du diagramme reste tel quel. */
      { const iz=1/(o.zoom||1),px=n=>(n*iz).toFixed(2)+'px';
        const t3='<style>@font-face{font-family:\'LV Titre\';font-weight:400 700;font-display:block;src:url(/polices-cours/site-cormorant-garamond-latin-normal.woff2) format(\'woff2\')}'
          +'#w>.bnr{max-width:'+px(812)+';margin:'+px(29)+' auto 0;padding:'+px(40)+' '+px(28)+' '+px(34)+';pointer-events:none;background:none!important;box-shadow:none!important}'
          +'#w>.bnr>.bnr-sst,#w>.bnr>.xw,#w>.bnr>.sgn{display:none!important}'
          +'#w>.bnr>.bnr-tit{font-family:\'LV Titre\',\'Cormorant Garamond\',Georgia,serif;font-weight:500;font-size:'+px(40)+';line-height:1.15;letter-spacing:.01em;text-transform:none;text-wrap:balance;text-indent:0;padding:0 '+px(48)+';color:#fff;text-shadow:none!important}'
          +'#w>.bnr>.bcn{width:'+px(16)+';height:'+px(16)+';border-color:rgba(255,255,255,.3)!important}'
          +'#w>.glb{top:calc('+px(32)+' + '+px(29)+' + '+px(16)+');right:calc(50% - '+px(406)+' + '+px(16)+');width:'+px(40)+';height:'+px(40)+';font-size:'+px(60)+'}'
          +'@media (max-width:639.98px){#w>.bnr{max-width:none;margin-top:8px;padding:34px 18px 28px}#w>.bnr>.bnr-tit{font-size:31px;padding:0 40px}#w>.bnr>.bcn{width:16px;height:16px}#w>.glb{top:40px;right:28px;width:44px;height:44px;font-size:40px}}</style>';
        const k3=doc.lastIndexOf('</body>'); doc=k3<0?doc+t3:doc.slice(0,k3)+t3+doc.slice(k3); }
      doc=doc.replace('<head>',()=>'<head><style>'+(o.zoom!==1?'html{zoom:'+o.zoom+'}':'')+(surPC()?'':':root{--dz:'+(poseRang({},'cours',rangSite()).taille*TEXTE_DIAGRAMME_TEL*surplusTel()).toFixed(3)+'!important}')+'.xpl{font-size:calc(20.5px * var(--z))!important}'+'.xpl p,.xpl li,.crd-d{text-align:left!important;-webkit-hyphens:manual!important;hyphens:manual!important}</style>');
      const k=doc.lastIndexOf('</body>');
      doc=k<0?doc+SANS_TAILLE_DIAGRAMME:doc.slice(0,k)+SANS_TAILLE_DIAGRAMME+doc.slice(k);
    }
    if(o.genre==='cours'||o.genre==='diagramme'){
      const r=await REFS();
      if(r){const k=doc.lastIndexOf('</body>');doc=k<0?doc+r:doc.slice(0,k)+r+doc.slice(k);}
    }
    /* un navigateur qui ne coupe pas les mots reçoit la coupure du site dans le cadre aussi (fabrication/cesure.js) */
    if(window.lvCesure)doc=doc.replace('<head>',()=>'<head>'+window.lvCesure);
    const docPolices=doc;
    doc=await policesDedans(doc);
    f.srcdoc=doc;
    f.style.visibility='hidden';
    /* le cadre se glisse sous le cercle de chargement, qui le couvre jusqu'au bout */
    acts.parentNode.insertBefore(f,attente||acts);
    if(DEFILE_PAGE&&o.genre==='cours'){const b=poseBarreDehors(f,doc,docPolices);acts.parentNode.insertBefore(b,attente||acts);animeBarreDehors(b);}
  }
  /* ── L'ÉTAT DES SUJETS QUI ONT LEUR COURS ──
     Un sujet dont le cours existe prend son état de l'autoévaluation de ce
     cours : aucune affirmation « Je sais… » cochée, à faire ; une partie,
     en cours ; toutes, terminé. Chaque clé d'affirmation commence par la
     lettre de son cours, et le sommaire des cours (SAIS_COURS, posé par la
     fabrication) dit combien chaque cours en compte. */
  const fichiersCours=()=>[...new Set(Object.values(typeof LIENS_COURS==='object'&&LIENS_COURS||{}).map(u=>String(u).split('#')[0]))];
  const idsCours=()=>fichiersCours().map(n=>'c_'+n.replace(/\.html$/,''));
  function etatsDesCours(){
    const m={}, s=saisDesCours();
    Object.keys(s).forEach(cle=>{const [f,tot]=s[cle];m[cle]=!f?'a-faire':(tot&&f>=tot?'termine':'en-cours');});
    return m;
  }
  /* pour chaque sujet qui a son cours : [affirmations cochées, affirmations du cours] */
  function saisDesCours(){
    const m={}, faits={};
    fichiersCours().forEach(n=>{
      const p=litJson('prog','c_'+n.replace(/\.html$/,''));
      const a=p&&p.acquis&&typeof p.acquis==='object'?p.acquis:{}, c={};
      Object.keys(a).forEach(k=>{const x=/^([a-z]+)\d+\.\d+$/.exec(k);if(a[k]&&x)c[x[1]]=(c[x[1]]||0)+1;});
      faits[n]=c;
    });
    Object.keys(LIENS_COURS||{}).forEach(cle=>{
      const [n,an]=String(LIENS_COURS[cle]).split('#'), l=(an||'').replace(/^ouverture-/,'');
      const tot=((typeof SAIS_COURS==='object'&&SAIS_COURS[n])||{})[l]||0, f=Math.min(tot,(faits[n]||{})[l]||0);
      m[cle]=[f,tot];
    });
    return m;
  }
  function va(o,ancre){
    try{o.f.contentWindow.postMessage({lvVa:ancre},'*');}catch(_){}
  }
  /* dans un cours allégé, aller hors de la leçon d'arrivée passe au
     morceau entier (voir « LA LEÇON D'ARRIVÉE D'ABORD ») */
  function vaOuComplet(o,ancre){
    if(o.leger&&leconDe(ancre)!==o.leger)passeAuComplet(o,ancre); else va(o,ancre);
  }
  /* Le morceau entier arrivé, il se construit aussitôt, invisible, sous la
     leçon d'arrivée qu'on continue de lire : quitter la leçon n'a plus qu'à
     le montrer, à l'endroit visé (Emmanuel : la première leçon changée dans
     le sommaire faisait « attendre 1-2 secondes »). Pendant ce temps, la
     leçon affichée garde la main : ce qu'elle envoie (place, état,
     progression) est gardé comme avant. */
  function prepareComplet(o){
    if(o.pre||OUVERT!==o||!o.f||!o.f.isConnected)return;
    /* la leçon d'arrivée paraît d'abord */
    if(!o.visible){o.attendPre=true;return;}
    o.pre=true;
    pousse();
    OUVERT=null;
    montre(o.leger,o.lettre,0,o,true);
  }
  async function passeAuComplet(o,ancre){
    ancre=ancre||'';
    /* le cours entier se construit déjà derrière : il n'a qu'à paraître */
    const n=OUVERT;
    if(n&&n.doux===o){
      if(n.demande===undefined){n.demande=ancre;setTimeout(()=>{ if(OUVERT===n&&n.doux===o)attend(); },150);reveleDoux(n);}
      return;
    }
    if(o.passe||OUVERT!==o||!o.f)return;
    o.passe=true;
    o.demande=ancre;
    if(!o.fond)o.fond=chargeCours(o.fichier,'/parcours/cours/'+encodeURIComponent(o.morceau),o.morceau).catch(()=>null);
    /* le cercle ne paraît que si le cours entier n'est pas encore prêt */
    setTimeout(()=>{ const m=OUVERT; if(m===o||(m&&m.doux===o))attend(); },150);
    if(o.pre)return;
    await o.fond;
    if(OUVERT!==o||o.pre)return;
    o.pre=true;
    pousse();
    OUVERT=null;
    montre(ancre,o.lettre,0,o,true);
  }
  function envoieEtat(o){
    const e=etatPour(o);
    if(!e)return;
    try{o.f.contentWindow.postMessage({lvEtat:e},'*');}catch(_){}
  }

  /* la taille du texte changée depuis « Mon compte » pendant qu'un contenu
     est ouvert : il la reçoit, et se refait si l'agrandissement du site
     change (au-delà de 125 %, ou pour un cours sur téléphone) */
  document.addEventListener('click',e=>{
    if(!(e.target.closest&&e.target.closest('.ttx-b')))return;
    setTimeout(()=>{
      const o=OUVERT;
      if(!o||!o.f||o.genre==='choix')return;
      if(o.zoom!==zoomPour(o.genre)||o.tt!==texteTel(o.genre)||o.genre==='diagramme'){jette(o); if(PARC===o)PARC=null; OUVERT=null; montre(o.ancre||'',o.ancre?o.lettre:''); return;}
      envoieEtat(o);
    },0);
  });

  /* ── LES MESSAGES DU CADRE ── */
  function copie(t){
    try{ if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).catch(()=>vieille(t));return;} }catch(_){}
    vieille(t);
  }
  function vieille(t){
    try{const z=document.createElement('textarea');z.value=t;z.setAttribute('readonly','');
      z.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
      document.body.appendChild(z);z.select();document.execCommand('copy');document.body.removeChild(z);}catch(_){}
  }
  window.addEventListener('message',ev=>{
    let o=OUVERT; const d=ev.data;
    if(!d||typeof d!=='object')return;
    if(DEFILE_PAGE&&('lvPageH' in d||'lvAller' in d||'lvFige' in d)){ messageVue(ev.source,d); return; }
    if(DEFILE_PAGE&&'lvBarreEtat' in d){ messageBarre(ev.source,d); return; }
    /* la barre d'un cours rangée ou ressortie : gardée sur l'appareil et
       transmise aux autres cadres (voir BARRE_COURS) */
    if('lvBarreCours' in d){
      const cadres=[...document.querySelectorAll('iframe')];
      if(!cadres.some(c=>c.contentWindow===ev.source))return;
      try{localStorage.setItem('lv_barre_cours',d.lvBarreCours?'1':'0');}catch(_){}
      cadres.forEach(c=>{ if(c.contentWindow!==ev.source){try{c.contentWindow.postMessage({lvBarre:d.lvBarreCours?1:0},'*');}catch(_){}} });
      document.querySelectorAll('.lv-barre-p').forEach(b=>{if(b._regle)b._regle(!!d.lvBarreCours);});
      return;
    }
    /* une référence touchée dans un cours ou un diagramme : le passage
       s'ouvre dans le tiroir de la Bible (voir refsCliquables) */
    if(typeof d.lvRef==='string'){
      if(![...document.querySelectorAll('iframe')].some(c=>c.contentWindow===ev.source))return;
      if(window.LVBible&&typeof window.LVBible.ouvre==='function')window.LVBible.ouvre(d.lvRef.slice(0,80));
      return;
    }
    /* un cours entier se construit derrière la leçon d'arrivée : la leçon
       affichée garde la main, le cadre caché ne dit que qu'il est prêt */
    if(o&&o.doux&&o.doux.f&&ev.source===o.doux.f.contentWindow){
      if(typeof d.lvComplet==='string'){ passeAuComplet(o.doux,/^[A-Za-z0-9_-]{0,80}$/.test(d.lvComplet)?d.lvComplet:''); return; }
      o=o.doux;
    }else if(o&&o.doux&&o.f&&ev.source===o.f.contentWindow){
      if(o.attendPage&&d.lvEtat&&d.lvEtat.page===o.attendPage){const n=o;o.attendPage='';requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(OUVERT===n)reveleDoux(n); }));return;}
      if(!(d.lvEtatVoulu||d.lvPolices))return;
    }
    if(!o||!o.f||ev.source!==o.f.contentWindow)return;
    if(d.lvPolices){ if(!o.polices){o.polices=true;prete(o);} return; }
    if(d.lvRecharge){ ferme(); if(PARC===o){try{o.f.remove();}catch(_){} PARC=null;} montre(); return; }
    if(typeof d.lvSujet==='string'){ ouvreSujet(d.lvSujet); return; }
    if(typeof d.lvTheme==='string'){ ouvreTheme(d.lvTheme); return; }
    if(d.lvVues){ ouvreVues(); return; }
    if(d.lvEssais){ ouvreEssais(); return; }
    if(typeof d.lvEssai==='number'){ ouvreEssai(d.lvEssai); return; }
    if(d.lvOngletCours){ versParcours(); return; }
    if(typeof d.lvDiagramme==='string'){ ouvreDiagramme(d.lvDiagramme); return; }
    if(typeof d.lvVueTheme==='string'){ ouvreVueTheme(d.lvVueTheme); return; }
    if(typeof d.lvAudio==='string'){ ouvreAudio(d.lvAudio); return; }
    if(typeof d.lvAbrege==='string'){ ouvreAbrege(d.lvAbrege); return; }
    if('lvVideo' in d){ if(typeof d.lvVideo==='string'&&d.lvVideo)ouvreVideo(d.lvVideo); else avis('Les vidéos arrivent bientôt.'); return; }
    if(typeof d.lvComplet==='string'){ if(o.leger&&o.rendu)passeAuComplet(o,/^[A-Za-z0-9_-]{0,80}$/.test(d.lvComplet)?d.lvComplet:''); return; }
    if(typeof d.lvCours==='string'&&d.lvCoursPlace&&typeof d.lvCoursLettre==='string'){ ouvreALaPlace(d.lvCours,d.lvCoursLettre); return; }
    if(typeof d.lvCours==='string'){ ouvreCours(d.lvCours,typeof d.lvCoursAncre==='string'?d.lvCoursAncre:'',typeof d.lvCoursLettre==='string'?d.lvCoursLettre:'',Math.max(0,Math.round(+d.lvSom||0))); return; }
    if('lvSel' in d){ if(typeof qaSelectionCadre==='function')qaSelectionCadre(d.lvSel,o.f,o.titre,o.essai?'un essai':o.genre==='cours'?'un cours':o.genre==='diagramme'?'un diagramme':'un parcours',o.code,refIA(o)); return; }
    /* ── UN CONTENU DESSINÉ POUR UN AUTRE COMPTE NE GARDE RIEN ──
       Au rechargement de la page (F5), sur une connexion lente, le compte
       peut se faire connaître après l'affichage : le contenu s'est alors dessiné avec la copie de
       l'appareil sans compte, à sa page de départ, et va se refaire pour le
       compte. Ce qu'il envoie entre-temps (sa page, sa place, sa
       progression) n'est pas celle du lecteur : le garder écraserait
       l'endroit où il s'était arrêté (Emmanuel : « ça enregistre bien où on
       est, sauf quand on appuie sur F5 »). */
    if(o.genre==='diagramme'&&(typeof d.lvPos==='number'||(typeof d.lvEtat!=='undefined'&&d.lvEtat!==null)))return;
    if(o.uid!==LECT.uid&&(typeof d.lvPos==='number'||(typeof d.lvEtat!=='undefined'&&d.lvEtat!==null)||d.lvProgression))return;
    if(typeof d.lvPos==='number'){
      if(o.rendu&&o.genre!=='parcours'){const info=d.lvPosInfo&&typeof d.lvPosInfo==='object'?d.lvPosInfo:{y:d.lvPos};info.y=Math.max(0,Math.round(info.y||0));garde('pos',o.id,JSON.stringify(info));notePlace(o,null,info);}
      return;
    }
    if(typeof d.lvEtat!=='undefined'&&d.lvEtat!==null){
      /* tant que l'état gardé n'a pas été rendu, ce que le cadre envoie
         n'est que son état de naissance */
      if(!o.rendu)return;
      garde('etat',o.id,JSON.stringify(d.lvEtat));
      notePlace(o,d.lvEtat.page,null);

      return;
    }
    if(d.lvEtatVoulu){ envoieEtat(o); if(!o.voulu){o.voulu=true;o.rends&&o.rends();} return; }
    if(Array.isArray(d.lvBlocs))return;
    if(d.lvProgression&&typeof d.lvProgression==='object'){ garde('prog',o.id,JSON.stringify(progressionPropre(d.lvProgression))); return; }
    if(typeof d.lvCopie==='string')copie(d.lvCopie);
  });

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
     bannière à coins d'équerre avec le seul titre du thème ; puis chaque initiation et, sous elle, ses cours (voir
     L'INITIATION D'ABORD, SES COURS DESSOUS), chacun avec son numéro, son titre et sa ligne de présentation. Les couleurs restent celles du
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
    if(o.genre!=='cours'||o.abrege)return;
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
  /* ── L'INITIATION D'ABORD, SES COURS DESSOUS ──
     Sur la page du choix, l'initiation passe devant les cours (Emmanuel :
     « je voudrais qu'elle soit prioritaire par rapport aux cours
     normaux ») : chaque initiation du thème est une grande carte
     noire, son titre et sa description centrés, sans le mot
     « Initiation » ni bouton (Emmanuel : « plus
     simple, juste le fait de cliquer sur le cadre ») : toucher la carte ouvre
     l'initiation, à sa dernière place, et le grand
     chevron, au bord droit, le dit ; dessous, « Approfondir » se déroule sur les cours qu'elle prépare (« cours » de
     sa paire, parcours/diagrammes.json). Un cours garde son numéro du
     parcours, même quand il se range à côté d'un autre. « Approfondir »
     est replié à chaque arrivée sur la page, même quand le thème n'a qu'une
     initiation. La flèche « tout ouvrir ou tout replier » se tient dans la
     bannière du titre, comme celle de l'accueil du parcours (Emmanuel :
     « que ça soit constant avec l'accueil du parcours »). Un cours que le
     catalogue ne range sous aucune initiation reste une carte, à la fin.
     Sous le titre, la bannière porte la description du thème
     (parcours/themes-descriptions.json) : Emmanuel voulait savoir ce qu'est
     « la rédemption » et la page ne le disait pas. */
  function groupesDe(t){
    const v=trouveTheme(t.n), I=v?v.t.paires.filter(p=>p.abrege):[], pris=new Set();
    const G=I.map(p=>({p,c:t.c.map((c,i)=>({c,i})).filter(x=>(p.cours||'').indexOf(x.c[0])>=0&&!pris.has(x.i)&&pris.add(x.i))}));
    return {G,reste:t.c.map((c,i)=>({c,i})).filter(x=>!pris.has(x.i))};
  }
  function carteChoix(t,c,i){
    return '<li><a href="#" data-l="'+esc(c[0])+'"><span class="et-choix-c">'+esc(t.n)+'.'+(i+1)+'</span><span class="et-choix-x"><span class="et-choix-n">'+esc(c[1])+'</span>'+(c[2]?'<span class="et-choix-d">'+esc(c[2])+'</span>':'')+'</span></a></li>';
  }
  const idInit=f=>'in_'+f.replace(/\.html$/,'');
  function corpsChoix(t,f){
    const {G,reste}=groupesDe(t);
    return G.map(g=>'<section class="et-sec et-ini"><a href="#" class="et-ini-h" data-ab="'+esc(g.p.abrege)+'"><span class="et-ini-x"><span class="et-ini-t">'+esc(g.p.titre)+'</span>'+(g.p.desc?'<span class="et-ini-d">'+esc(g.p.desc)+'</span>':'')+'</span><span class="et-ini-v" aria-hidden="true">›</span></a>'
        +(g.c.length?'<button type="button" class="et-sec-h" aria-expanded="false"><span class="et-ini-a">Approfondir</span><span class="et-sec-v">›</span></button>'
        +'<div class="et-sec-b"><div class="et-sec-bi"><ol class="et-choix-l">'+g.c.map(x=>carteChoix(t,x.c,x.i)).join('')+'</ol></div></div>':'')+'</section>').join('')
      +(reste.length?'<ol class="et-choix-l">'+reste.map(x=>carteChoix(t,x.c,x.i)).join('')+'</ol>':'');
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
  /* « Approfondir » est toujours replié à l'arrivée, et rien ne retient ce
     qu'on a déplié (Emmanuel) : ni le retour depuis un cours, ni la page que
     le navigateur garde telle quelle pour le bouton « précédent » */
  window.addEventListener('pagehide',()=>document.querySelectorAll('.et-choix').forEach(d=>{d.querySelectorAll('.et-sec.on').forEach(x=>poseSection(x,false));majTout(d);}));
  function montreChoix(f){
    const t=THEMES_COURS[f];
    const o={id:'choix_'+f.replace(/\.html$/,''),genre:'choix',theme:f,titre:t.t};
    const d=document.createElement('div');
    d.className='et-choix';
    d.innerHTML='<div class="et-choix-in">'
      +'<div class="et-ban"><i class="et-bc tl"></i><i class="et-bc tr"></i><i class="et-bc bl"></i><i class="et-bc br"></i>'
      +(groupesDe(t).G.length>1?'<span class="et-glb" role="button" tabindex="0" aria-label="Tout déplier"><svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M3 18h29M22 8l10 10-10 10"/></svg></span>':'')
      +'<h2 class="et-choix-t">'+esc(t.t)+'</h2>'+(t.d?'<p class="et-ban-d">'+esc(t.d)+'</p>':'')+'</div>'
      +corpsChoix(t,f)
      +'</div>';
    majTout(d);
    d.addEventListener('keydown',ev=>{
      if((ev.key==='Enter'||ev.key===' ')&&ev.target.classList&&ev.target.classList.contains('et-glb')){ev.preventDefault();ev.target.click();}
    });
    d.addEventListener('click',ev=>{
      const tb=ev.target.closest&&ev.target.closest('.et-glb');
      if(tb){ev.preventDefault();const S=[...d.querySelectorAll('.et-sec')],on=!S.some(x=>x.classList.contains('on'));S.forEach(x=>poseSection(x,on));majTout(d);return;}
      const sh=ev.target.closest&&ev.target.closest('.et-sec-h');
      if(sh){ev.preventDefault();const x=sh.closest('.et-sec');poseSection(x,!x.classList.contains('on'));majTout(d);return;}
      const ab=ev.target.closest&&ev.target.closest('a[data-ab]');
      if(ab){ev.preventDefault();ouvreAbrege(ab.getAttribute('data-ab'));return;}
      const a=ev.target.closest&&ev.target.closest('a[data-l]');
      if(!a)return;
      ev.preventDefault();
      ouvreALaPlace(f,a.getAttribute('data-l'));
    });
    /* ce qui a été lu sur un autre appareil revient du compte : une
       initiation et un cours choisi dans la liste s'ouvrent à leur dernière
       place, même quand Étude s'ouvre sur cette page */
    const inits=[...d.querySelectorAll('a[data-ab]')];
    rapatrie(['c_'+f.replace(/\.html$/,''),...inits.map(a=>idInit(a.getAttribute('data-ab')))]);
    /* pour l'IA : le thème, ses initiations et leurs cours, en texte */
    o.code='<h1>'+esc(t.t)+'</h1>'+(t.d?'<p>'+esc(t.d)+'</p>':'')+(x=>x.G.concat(x.reste.length?[{c:x.reste}]:[]))(groupesDe(t)).map(g=>(g.p?'<h2>Initiation : '+esc(g.p.titre)+'</h2>'+(g.p.desc?'<p>'+esc(g.p.desc)+'</p>':''):'')+'<ol>'+g.c.map(x=>'<li>'+esc(x.c[1])+(x.c[2]?' : '+esc(x.c[2]):'')+'</li>').join('')+'</ol>').join('');
    o.f=d;
    OUVERT=o;
    acts.parentNode.insertBefore(d,attente||acts);
    finQuandPolices(o);
  }
  /* ── LES VUES D'ENSEMBLE ──
     À côté du parcours, un onglet « Vues d'ensemble » (Emmanuel : « un
     onglet à part dans Étude ») range les diagrammes et les vidéos qui
     donnent la vue d'ensemble de chaque thème, par paires (un diagramme et
     sa vidéo), bloc par bloc et thème par thème, selon le découpage de
     documentation/diagrammes-videos.md. La liste est le catalogue
     (DIAGRAMMES, d'après parcours/diagrammes.json, pris dans la page ou
     dans le coffre, voir LES DONNÉES D'ÉTUDE) ; une paire qui n'est pas
     encore faite s'annonce « à venir ». C'est un onglet du parcours
     lui-même (« #v », voir LES VUES D'ENSEMBLE, DANS LE PARCOURS MÊME) :
     le même parcours, avec d'autres contenus. Un diagramme
     s'ouvre en plein écran comme un cours (« #d/fichier »), servi par le
     coffre (/parcours/diagrammes/) ; comme le parcours, il ne garde pas
     l'endroit où on l'a quitté et se rouvre en haut, tout replié ; il a le
     zoom et la taille du texte des cours.
     L'onglet des cours se nomme « Cours », à côté de « Vues d'ensemble » : le
     parcours est le nom du plan (Emmanuel : « au lieu de dire parcours dit
     cours »). */
  const SANS_TAILLE_DIAGRAMME='<style>.rgl-bas{display:none!important}</style>';
  function ouvreVues(){
    if(vuesDuLien())return;
    if(essaisDuLien())history.replaceState(surPlace('vues'),'','#v'); else history.pushState(pas('vues'),'','#v');
    montre();
  }
  function ouvreDiagramme(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(f))return;
    history.pushState(pas('diagramme'),'','#d/'+encodeURIComponent(f));
    montre();
  }
  /* ── LES INITIATIONS ──
     Chaque paire peut avoir son initiation (nom choisi par Emmanuel) : un
     cours d'entrée, au format des cours, qui donne l'essentiel de tous les
     cours de la paire à quelqu'un qui découvre le sujet
     (documentation/abreges.md). Le code, l'adresse « #ab/ » et le dossier du
     coffre gardent le premier nom, « abrégé », pour que les liens et la
     place des lecteurs restent bons. Elle s'ouvre comme un cours, avec la
     même présentation, sa page, sa place et ses « Je sais… » gardés sous son
     propre nom (« in_<fichier> »), à part du cours de base, dont elle porte
     souvent le nom de fichier. Une coche se range sous le numéro de sa leçon :
     « ab_<fichier> » est la mémoire des premières initiations, dont les leçons
     n'étaient pas les mêmes, et elle ne se relit pas, pour qu'une ancienne
     coche ne se pose jamais sur une affirmation nouvelle. Elle n'a qu'un cours, sans morceaux ni leçon
     d'arrivée à part et ne compte pas dans l'état des sujets. Elle s'ouvre
     depuis la page du choix des cours, devant les cours (L'INITIATION
     D'ABORD, SES COURS DESSOUS), et « Reprendre » la rouvre comme un cours. Ouverte pour la
     première fois, elle commence à sa leçon 1, comme un cours ; si la place
     d'un autre appareil arrive ensuite du compte, elle se rouvre à cette
     place. */
  function ouvreAbrege(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(f))return;
    history.pushState(pas('abrege'),'','#ab/'+encodeURIComponent(f));
    montre(litJson('etat','in_'+f.replace(/\.html$/,''))?'':'l1');
  }
  /* ── LES VIDÉOS ──
     Une vidéo est une page qui porte son film, sa voix et son propre
     lecteur (skill video-animee) : elle s'ouvre en plein écran telle
     quelle, servie par le coffre (/parcours/videos/), sans le zoom ni la
     taille du texte des cours, que son lecteur règle lui-même. Elle peut
     passer en plein écran et faire basculer le téléphone en largeur. Le
     bandeau d'Étude (retour, Bible, IA) monte en haut de l'écran pendant
     la vidéo, pour laisser libre la barre de lecture du film, en bas. */
  function ouvreVideo(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.html$/.test(f))return;
    history.pushState(pas('video'),'','#vi/'+encodeURIComponent(f));
    montre();
  }
  function montreVideo(f){
    let titre='Vidéo',theme=null;
    for(const b of VUES_BLOCS())for(const t of b.themes)for(const p of t.paires)if(p.video===f){titre=p.titre;theme=t;}
    const o={id:'vi_'+f.replace(/\.html$/,''),genre:'video',fichier:f,titre};
    const v=document.createElement('iframe');
    v.className='res-plein et-video-f';
    v.setAttribute('sandbox','allow-scripts allow-same-origin allow-orientation-lock allow-popups allow-popups-to-escape-sandbox');
    v.setAttribute('allow','fullscreen; autoplay; screen-wake-lock');
    v.setAttribute('allowfullscreen','');
    v.setAttribute('referrerpolicy','no-referrer');
    v.setAttribute('title',titre);
    v.src='/parcours/videos/'+encodeURIComponent(f);
    o.code='<h1>'+esc(titre)+'</h1>'+(theme?'<p>Vidéo du thème « '+esc(theme.titre)+' » d’Étude.</p>':'');
    o.f=v;
    OUVERT=o;
    document.body.classList.add('et-video');
    acts.parentNode.insertBefore(v,attente||acts);
    attend();
    const fin=()=>{ if(OUVERT===o&&attente)attente.classList.add('fini'); };
    v.addEventListener('load',fin,{once:true});
    setTimeout(fin,25000);
  }
  /* ── LES AUDIOS ──
     Une vue peut avoir son audio : la voix seule, que l'on écoute sans
     écran (Emmanuel : « mettre uniquement les audio pour l'instant », et
     garder la possibilité de ne faire que l'audio). C'est la voix même de
     la vidéo, rangée dans videos/ du coffre et servie par morceaux à
     /parcours/videos/ (fichiers.js, sertVoix) : une vidéo faite plus tard
     reprend la même voix. Le catalogue (parcours/diagrammes.json) donne,
     pour l'audio d'une vue, son fichier, sa durée et ses parties.
     La page d'écoute reprend le lecteur de la méditation du jour : le rond
     crème qui lance et arrête la voix, la piste et les minutes, le
     téléchargement ; la piste porte la marque de chaque partie, et la liste
     des parties mène à chacune. L'endroit où l'on s'est arrêté se garde sur
     l'appareil et dans le compte, et la page y reprend sur tous les
     appareils (voir LA PLACE DE L'ÉCOUTE). Quitter la page arrête la voix.
     Le bouton du téléchargement propose deux choix (Emmanuel : « pas deux
     boutons mais un seul ») : télécharger le fichier, ou garder l'audio
     dans le site, sur l'appareil (le cache « lv-audios »). Un audio gardé
     se lit toujours depuis l'appareil, avec ou sans connexion (Emmanuel :
     « l'audio doit se lire avec ce qu'elle a téléchargé même si on a une
     connexion ») ; il se retire du même bouton. */
  const IC_AU_JOUER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  const IC_AU_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor"/></svg>';
  const IC_AU_PREC='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 5h2v14H6zM19 5v14L9 12z" fill="currentColor"/></svg>';
  const IC_AU_SUIV='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M16 5h2v14h-2zM5 5v14l10-7z" fill="currentColor"/></svg>';
  const IC_AU_TELE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  const IC_AU_GARDE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.8" width="11" height="18.4" rx="2"/><path d="M12 7v7M9 11.2l3 3 3-3M10.5 18h3"/></svg>';
  const IC_AU_OK='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const IC_AU_RETIRE='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.9 12.6h8.6l.9-12.6"/></svg>';
  const IC_AU_PLEIN='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>';
  const IC_AU_SORT='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>';
  const IC_AU_X='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const AU_CACHE='lv-audios', AU_EN_COURS={}, AU_TAILLE={};
  const auAdresse=f=>'/parcours/videos/'+encodeURIComponent(f);
  /* L'empreinte d'une voix (« empreinte » au catalogue : les 12 premiers
     caractères du SHA-256 du MP3, vérifiés par le robot d'envoi) : la voix
     se lit alors à une adresse qui la porte (« ?v= », que le serveur
     ignore), si bien qu'une voix refaite n'est jamais servie depuis une
     copie ancienne, et la voix gardée sur l'appareil se juge à jour par
     simple comparaison, sans la décoder. La clé du cache reste l'adresse
     sans empreinte : la voix gardée y porte la sienne dans l'en-tête
     « x-lv-empreinte », son texte aussi. */
  const auEmpreinte=A=>/^[0-9a-f]{12}$/.test(A&&A.empreinte||'')?A.empreinte:'';
  const auSource=(f,emp)=>auAdresse(f)+(emp?'?v='+emp:'');
  const auTexte=f=>'/audios/'+encodeURIComponent(f.replace(/\.mp3$/,''))+'.json';
  const auMo=n=>n>0?Math.max(1,Math.round(n/1048576))+' Mo':'';
  /* l'empreinte calculée sur la voix elle-même ('' si l'appareil ne sait pas) */
  async function auEmpreinteDe(b){
    try{ const h=await crypto.subtle.digest('SHA-256',await b.arrayBuffer()); return [...new Uint8Array(h).slice(0,6)].map(x=>x.toString(16).padStart(2,'0')).join(''); }catch(_){return '';}
  }
  /* l'audio gardé sur l'appareil, s'il l'est */
  async function auGarde(f){
    try{ if(!('caches' in window))return null; const c=await caches.open(AU_CACHE); return (await c.match(auAdresse(f)))||null; }catch(_){return null;}
  }
  /* la durée d'une voix, lue sur la voix elle-même (0 si elle ne se lit pas) */
  const auDureeDe=b=>new Promise(ok=>{
    const u=URL.createObjectURL(b), x=new Audio(); let fait=false;
    const fin=s=>{ if(fait)return; fait=true; URL.revokeObjectURL(u); x.removeAttribute('src'); ok(s); };
    x.preload='metadata'; x.onloadedmetadata=()=>fin(isFinite(x.duration)?x.duration:0); x.onerror=()=>fin(0);
    setTimeout(()=>fin(0),8000); x.src=u;
  });
  /* Une voix refaite garde son nom (un passage régénéré dans ElevenLabs).
     Avec l'empreinte au catalogue, la voix gardée est « périmée » quand la
     sienne diffère ; une voix gardée avant que le catalogue ait l'empreinte
     n'en porte pas : la page la calcule une fois, et l'inscrit si elle est
     la bonne. Sans empreinte au catalogue, la voix gardée se reconnaît à sa
     durée, qui n'est plus celle du catalogue (un petit passage régénéré
     peut alors passer inaperçu). Périmée et avec une connexion, la page lit
     la voix et le texte du coffre, et les garde de nouveau. Sans connexion,
     l'ancienne voix et son ancien texte, gardés ensemble, se lisent encore
     l'un avec l'autre. « sure » : la voix gardée est bien celle du
     catalogue, le texte du site la suit donc mot pour mot. */
  async function auGardeAJour(f,duree,emp){
    const r=await auGarde(f); if(!r)return {b:null,perime:false};
    const b=await r.blob(), enLigne=navigator.onLine!==false;
    if(emp){
      let e=r.headers.get('x-lv-empreinte')||'';
      if(!e&&enLigne&&(e=await auEmpreinteDe(b))===emp){
        try{ const c=await caches.open(AU_CACHE); await c.put(auAdresse(f),new Response(b,{headers:{'content-type':'audio/mpeg','content-length':String(b.size),'x-lv-empreinte':emp}})); }catch(_){}
      }
      return {b,perime:enLigne&&e!==emp,sure:e===emp};
    }
    if(duree>0&&enLigne){ const s=await auDureeDe(b); if(s>0&&Math.abs(s-duree)>1.5)return {b,perime:true}; }
    return {b,perime:false};
  }
  /* au premier « Garder », le site demande que ce qu'il garde ne soit pas
     effacé par le navigateur quand la place vient à manquer */
  let auPersiste=false;
  function auDemandePersistance(){
    if(auPersiste)return; auPersiste=true;
    try{ const s=navigator.storage; if(s&&s.persist)s.persisted().then(p=>p||s.persist()).catch(()=>{}); }catch(_){}
  }
  /* garder un audio : la voix entière, venue du coffre, rangée dans le cache
     du site ; un seul téléchargement à la fois par audio, même si la page
     est quittée et rouverte entre-temps (« suivis » reçoit l'avancement).
     La place se vérifie avant de lire la voix (« deja » : la taille de la
     voix gardée qu'elle remplace), et une voix arrivée incomplète ne se
     range pas. La voix gardée porte l'empreinte calculée sur elle-même :
     si le coffre servait encore une voix plus ancienne que le catalogue,
     elle serait vue périmée à la prochaine ouverture. */
  function auMetDeCote(f,emp,deja){
    if(AU_EN_COURS[f])return AU_EN_COURS[f];
    const e={p:0,suivis:new Set()};
    e.promesse=(async()=>{
      const r=await fetch(auSource(f,emp),{cache:'no-store'});
      if(!r.ok||!r.body)throw new Error('réseau');
      const code=(r.headers.get('content-encoding')||'identity').toLowerCase();
      const tot=code==='identity'?+r.headers.get('content-length')||0:0;
      let libre=Infinity;
      try{ if(navigator.storage&&navigator.storage.estimate){const s=await navigator.storage.estimate();if(s.quota)libre=s.quota-(s.usage||0)+(deja||0);} }catch(_){}
      if(tot&&libre<tot*1.05){ try{r.body.cancel();}catch(_){} const er=new Error('place'); er.name='QuotaExceededError'; throw er; }
      const rd=r.body.getReader(), morceaux=[];
      let n=0;
      for(;;){const {done,value}=await rd.read(); if(done)break; morceaux.push(value); n+=value.length; e.p=tot?n/tot:0; e.suivis.forEach(s=>s(e.p));}
      if(tot&&n!==tot)throw new Error('incomplet');
      const b=new Blob(morceaux,{type:'audio/mpeg'});
      const marque=emp?(await auEmpreinteDe(b))||emp:'';
      const c=await caches.open(AU_CACHE), en=(type,taille)=>Object.assign({'content-type':type},taille?{'content-length':String(taille)}:{},marque?{'x-lv-empreinte':marque}:{});
      await c.put(auAdresse(f),new Response(b,{headers:en('audio/mpeg',b.size)}));
      /* le texte qui suit la voix part avec elle */
      try{const rt=await fetch(auTexte(f),{cache:'no-store'});if(rt.ok)await c.put(auTexte(f),new Response(await rt.blob(),{headers:en('application/json')}));}catch(_){}
      AU_TAILLE[f]=b.size;
      return b;
    })();
    e.promesse.then(()=>{delete AU_EN_COURS[f];},()=>{delete AU_EN_COURS[f];});
    AU_EN_COURS[f]=e;
    return e;
  }
  /* Le texte d'un audio, demandé au site une seule fois par visite et par
     voix (« emp ») : la page des vues d'un thème le demande d'avance, pour
     qu'il soit là quand on lance la voix. Une connexion qui flanche se
     retente toute seule, aussitôt que la connexion revient ; null : cet audio n'a pas de texte. */
  const AU_TEXTES={};
  function auChercheTexte(f,emp){
    const cle=f+'?'+emp;
    return AU_TEXTES[cle]||(AU_TEXTES[cle]=(async()=>{
      for(const pause of [500,1000,2000,4000,8000,0]){
        const c=new AbortController(), t=setTimeout(()=>c.abort(),12000);
        try{
          const r=await fetch(auTexte(f),{signal:c.signal});
          if(r.status===404)return null;
          if(r.ok){const x=await r.json(); return Array.isArray(x.mots)&&x.mots.length?x:null;}
        }catch(_){} finally{clearTimeout(t);}
        if(pause)await new Promise(ok=>{setTimeout(ok,pause);window.addEventListener('online',ok,{once:true});});
      }
      throw new Error('réseau');
    })().catch(er=>{delete AU_TEXTES[cle];throw er;}));
  }
  const minAu=s=>{s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
  function ouvreAudio(f){
    if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.mp3$/.test(f))return;
    history.pushState(pas('audio'),'','#au/'+encodeURIComponent(f));
    montre();
  }
  function montreAudio(f){
    let p=null,theme=null;
    for(const b of VUES_BLOCS())for(const t of b.themes)for(const q of t.paires)if(q.audio&&q.audio.fichier===f){p=q;theme=t;}
    const A=(p&&p.audio)||{fichier:f,duree:0,parties:[]};
    const titre=p?p.titre:'Audio', duree=+A.duree||0, P=Array.isArray(A.parties)?A.parties:[], emp=auEmpreinte(A);
    const o={id:'au_'+f,genre:'audio',fichier:f,titre};
    const d=document.createElement('div');
    d.className='et-choix et-aup';
    const marques=duree?P.slice(1).map(x=>'<i style="left:'+(x[0]/duree*100).toFixed(3)+'%"></i>').join(''):'';
    d.innerHTML='<div class="et-choix-in"><div class="et-ban"><i class="et-bc tl"></i><i class="et-bc tr"></i><i class="et-bc bl"></i><i class="et-bc br"></i>'
      +'<h2 class="et-choix-t">'+esc(titre)+'</h2></div>'
      +'<div class="et-au-lect">'
      +'<button type="button" class="et-au-ic et-au-prec" aria-label="Partie précédente" title="Partie précédente">'+IC_AU_PREC+'</button>'
      +'<button type="button" class="et-au-jouer" aria-label="Écouter">'+IC_AU_JOUER+'</button>'
      +'<button type="button" class="et-au-ic et-au-suiv" aria-label="Partie suivante" title="Partie suivante">'+IC_AU_SUIV+'</button>'
      +'<div class="et-au-piste"><div class="et-au-bw"><span class="et-au-mq">'+marques+'<span class="et-au-bul" aria-hidden="true"></span></span><input type="range" class="et-au-barre" min="0" max="'+Math.round(duree)+'" step="1" value="0" aria-label="Avancer dans l’audio"></div>'
      +'<span class="et-au-temps"><span class="et-au-t et-au-ici">0:00</span><span class="et-au-t et-au-nom"></span><span class="et-au-t et-au-tout">'+minAu(duree)+'</span></span></div>'
      +'<button type="button" class="et-au-ic et-au-tele" aria-label="Télécharger ou garder l’audio" title="Télécharger" aria-haspopup="dialog">'+IC_AU_TELE+'<span class="et-au-coche" aria-hidden="true">'+IC_AU_OK+'</span></button>'
      +'<button type="button" class="et-au-ic et-au-plein" aria-label="Plein écran" title="Plein écran"'+(A.texte?'':' hidden')+'>'+IC_AU_PLEIN+'</button>'
      +'</div>'
      +'<p class="et-au-err" hidden><button type="button">La voix n’a pas pu se charger. Toucher pour réessayer.</button></p>'
      +'<p class="et-au-ligne" aria-live="off"></p>'
      +'<p class="et-au-phrase" aria-live="off"></p>'
      +'<p class="et-au-rep" hidden></p>'
      +(P.length?'<ol class="et-au-pl">'+P.map((x,i)=>'<li><button type="button" class="et-au-p" data-t="'+(+x[0])+'"><span class="et-au-pc">'+minAu(x[0])+'</span><span class="et-au-pn">'+esc(x[1])+'</span></button></li>').join('')+'</ol>':'')
      +'<audio class="et-au-a" preload="none" src="'+esc(auSource(f,emp))+'"></audio>'
      +'</div>';
    const a=d.querySelector('.et-au-a'), bJ=d.querySelector('.et-au-jouer'), barre=d.querySelector('.et-au-barre');
    const ici=d.querySelector('.et-au-ici'), tout=d.querySelector('.et-au-tout'), nom=d.querySelector('.et-au-nom'), rep=d.querySelector('.et-au-rep');
    const lignes=[].slice.call(d.querySelectorAll('.et-au-p'));
    const CLE='lv-au:'+f;
    const gardeVerif=auGardeAJour(f,duree,emp).catch(()=>({b:null,perime:false}));
    /* attendu : la place à prendre dès que la voix connaîtra sa durée ;
       voulu : cette place, revérifiée au premier « playing » (l'iPhone
       ignore parfois une place posée trop tôt et repart de 0) */
    let glisse=false, attendu=null, voulu=null, garde=0;
    const fin=()=>isFinite(a.duration)&&a.duration>0?a.duration:duree||+barre.max;
    const partieDe=s=>{let k=0;for(let i=0;i<P.length;i++)if(s>=P[i][0]-0.05)k=i;return k;};
    const placeIci=()=>attendu!=null?attendu:a.currentTime;
    let suitTexte=null;
    function remplit(s){
      if(suitTexte)suitTexte(s);
      barre.style.setProperty('--au-p',(fin()>0?s/fin()*100:0)+'%');
      ici.textContent=minAu(s);
      if(P.length){const k=partieDe(s);nom.textContent=P[k][1];lignes.forEach((l,i)=>l.classList.toggle('ici',i===k));}
    }
    function etat(){
      const joue=!a.paused&&!a.ended;
      bJ.innerHTML=joue?IC_AU_PAUSE:IC_AU_JOUER;
      bJ.setAttribute('aria-label',joue?'Pause':'Écouter');
      d.classList.toggle('joue',joue);
    }
    /* ── LA PLACE DE L'ÉCOUTE ──
       L'endroit où l'on s'est arrêté se garde sur l'appareil (toutes les
       cinq secondes) et dans le compte (etude_lecture/au_<fichier> : toutes
       les trente secondes, et aussitôt à la pause, quand la page se cache ou
       se quitte), chaque fois avec son heure : la plus récente l'emporte. La
       page suit le compte en direct : une écoute arrêtée sur le téléphone se
       reprend sur l'ordinateur, même si la page y était déjà ouverte. Une
       place à 0 veut dire « au début », et compte comme une autre : un audio
       fini sur un appareil repart du début sur tous.
       Une page seulement ouverte n'écrit rien : la place ne s'écrit que si
       elle a changé, et, tant que le compte n'a pas répondu, seulement si
       le lecteur l'a choisie lui-même ou écoute depuis dix secondes. Sans
       cela, une vieille place passerait pour la plus récente.
       L'audio devient aussi la dernière vue écoutée (« Reprendre » des vues
       d'ensemble, voir noteVue) après trois secondes d'écoute, pour qu'une
       lecture lancée par mégarde ne compte pas, et de nouveau à la pause,
       pour garder l'heure où l'écoute a vraiment fini.
       L'audio n'est terminé qu'au bout, à sa dernière seconde (Emmanuel :
       « fini jusqu'à la dernière seconde ») : coupé juste avant, il se
       reprend juste avant. Terminé, il reste à la fin tant qu'on est sur sa
       page, à la différence de la méditation de l'accueil, et repart de
       0:00 quand on y revient : sa place gardée est 0.
       Comme un cours, un audio laissé plus de quatorze jours repart du
       début (OUBLI_MS, « UN COURS LAISSÉ LONGTEMPS »). */
    let joue3=0, vueNotee=false, vueFinie=false;
    const auBout=()=>fin()>0&&placeIci()>=fin()-1;
    const oubliee=q=>q>0&&Date.now()-q>OUBLI_MS;
    function noteEcoute(){vueNotee=true;vueFinie=auBout();noteVue('audio',f,vueFinie);}
    let tIci=0, majIci=0, uIci='', bouge=false, entendu=0, dernierT=-1, compteVu=false, aEnvoyer=false, envoi=0, arretSuivi=null;
    try{const g=JSON.parse(localStorage.getItem(CLE)||'null');if(g&&g.t>=0){tIci=+g.t;majIci=+g.q||0;uIci=g.u||'';if(oubliee(majIci))tIci=0;}}catch(_){}
    function gardeIci(){uIci=LECT.uid;try{localStorage.setItem(CLE,JSON.stringify({t:tIci,q:majIci,u:uIci}));}catch(_){}}
    function envoie(){
      if(!aEnvoyer||!LECT.uid)return;
      aEnvoyer=false; envoi=Date.now();
      LECT.att[o.id]={pos:String(tIci),posMaj:majIci}; pousse();
    }
    /* « tout » : la place part aussitôt vers le compte. La page quittée ne
       touche plus à la place (sa voix, vidée, reviendrait à 0). */
    function retient(tout){
      if(OUVERT!==o||voulu!=null)return;
      if(!bouge&&!(entendu>0&&compteVu)&&entendu<10)return;
      if(vueNotee&&auBout()!==vueFinie)noteEcoute();
      const s=placeIci(), t=s>15&&!auBout()?Math.floor(s):0;
      if(t!==tIci){tIci=t;majIci=Math.max(Date.now(),majIci+1);aEnvoyer=true;gardeIci();}
      if(tout||Date.now()-envoi>30000)envoie();
    }
    const placeBonne=t=>t>15&&(!duree||t<duree-1);
    /* la place venue du compte ; plus récente que celle d'ici, elle la
       remplace, sauf si l'on écoute déjà ici, la réponse du compte une fois
       venue : l'écoute en cours fait foi */
    function duCompte(d){
      if(OUVERT!==o)return;
      const premiere=!compteVu, m=+d.posMaj||0, t=oubliee(m)?0:Math.max(0,+d.pos||0); compteVu=true;
      if(m<=majIci){if(m<majIci&&premiere){aEnvoyer=true;envoie();}return;}
      if(!a.paused&&!premiere)return;
      tIci=t; majIci=m; aEnvoyer=false; gardeIci();
      const but=placeBonne(t)?t:0;
      if(Math.abs(but-placeIci())<2)return;
      pose(but);
      /* la phrase de reprise ne paraît pas après coup, elle pousserait la
         liste des parties : un avis la remplace */
      if(!rep.hidden){if(but)ditReprise(but);else rep.hidden=true;}
      else avis(but?'L’écoute reprend à '+minAu(but)+', là où vous l’aviez laissée.':'L’écoute repart du début, comme sur votre autre appareil.');
    }
    /* Le compte peut arriver après la page (« quandCompte », rappelé par
       compteTardif). La place laissée sur cet appareil par un autre compte
       n'est pas la sienne. */
    o.quandCompte=()=>{
      if(OUVERT!==o||arretSuivi)return;
      if(!LECT.uid){compteVu=true;return;}
      compteVu=false; vueNotee=false;
      if(uIci&&uIci!==LECT.uid&&!bouge&&entendu<10){tIci=0;majIci=0;rep.hidden=true;pose(0);}
      arretSuivi=lecDoc(o.id).onSnapshot(sn=>{
        if(sn.metadata.hasPendingWrites||(!sn.exists&&sn.metadata.fromCache))return;
        duCompte(sn.exists&&sn.data()||{});
      },()=>{compteVu=true;});
    };
    /* La page revenue à l'écran redemande la place au compte : un téléphone
       coupe le suivi en direct pendant qu'elle est cachée. À l'arrêt, elle
       attend de nouveau cette réponse avant d'écrire la sienne. */
    function revient(){
      if(!LECT.uid||!a.paused)return;
      compteVu=false; bouge=false; entendu=0;
      lecDoc(o.id).get().then(sn=>duCompte(sn.exists&&sn.data()||{})).catch(()=>{compteVu=true;});
    }
    /* « pose » met la voix à une place ; « va » le fait au choix du lecteur */
    function pose(s){
      s=Math.max(0,Math.min(fin()||s,s));
      if(a.readyState>=1){voulu=null;try{a.currentTime=s;}catch(_){}} else attendu=s;
      barre.value=Math.round(s); dernierT=-1; remplit(s);
    }
    function va(s){pose(s);bouge=true;retient();}
    function lance(){
      if('mediaSession' in navigator&&window.MediaMetadata){
        try{navigator.mediaSession.metadata=new MediaMetadata({title:titre,artist:'Lumen Veritatis · La foi catholique',album:theme?theme.titre:'Étude'});}catch(_){}
      }
      a.play().catch(()=>{});
    }
    bJ.addEventListener('click',()=>{ if(a.paused||a.ended)lance(); else a.pause(); });
    const prec=()=>{const s=placeIci(),k=partieDe(s);va(s-P[k][0]>3||k===0?P[k][0]:P[k-1][0]);};
    const suiv=()=>{const k=partieDe(placeIci());if(k<P.length-1)va(P[k+1][0]);};
    d.querySelector('.et-au-prec').addEventListener('click',()=>{if(P.length)prec();else va(placeIci()-15);});
    d.querySelector('.et-au-suiv').addEventListener('click',()=>{if(P.length)suiv();else va(placeIci()+30);});
    lignes.forEach(l=>l.addEventListener('click',()=>{va(+l.getAttribute('data-t'));if(a.paused)lance();}));
    a.addEventListener('play',()=>{joue3=0;vueNotee=false;vueFinie=false;etat();}); a.addEventListener('pause',()=>{etat();if(vueNotee)noteEcoute();retient(true);}); a.addEventListener('ended',etat);
    /* la durée vraie de la voix, dès qu'elle se connaît ou qu'elle change
       (un fichier lu par morceaux l'affine parfois en cours de route) */
    const surDuree=()=>{
      if(isFinite(a.duration)&&a.duration>0){barre.max=Math.round(a.duration);tout.textContent=minAu(a.duration);}
      if(attendu!=null&&a.readyState>=1){voulu=attendu;try{a.currentTime=attendu;}catch(_){} attendu=null;}
    };
    a.addEventListener('loadedmetadata',surDuree); a.addEventListener('durationchange',surDuree);
    a.addEventListener('playing',()=>{
      if(voulu==null)return; const v=voulu; voulu=null;
      if(Math.abs(a.currentTime-v)>1){try{a.currentTime=v;}catch(_){}}
    });
    /* ── l'attente et l'erreur ──
       Le signe d'attente (un anneau autour du rond de lecture) se règle sur
       la voix elle-même, comme dans le lecteur des vidéos : il paraît quand
       elle devrait avancer et n'avance plus depuis un instant, et s'efface
       dès qu'elle repart. Quand la voix ne vient pas, un message propose de
       réessayer, à la même place ; s'il y a une voix gardée sur l'appareil,
       la page la prend aussitôt à la place de celle du réseau. */
    const err=d.querySelector('.et-au-err');
    let enErreur=false, dernierSon=-1, sonBouge=0, veilleur=0;
    function etatAttente(){
      const now=performance.now(), ct=a.currentTime;
      if(ct!==dernierSon){dernierSon=ct;sonBouge=now;}
      d.classList.toggle('attend',!a.paused&&!a.ended&&!enErreur&&now-sonBouge>450);
    }
    a.addEventListener('play',()=>{sonBouge=performance.now();clearInterval(veilleur);veilleur=setInterval(etatAttente,150);etatAttente();});
    ['pause','ended'].forEach(n=>a.addEventListener(n,()=>{clearInterval(veilleur);veilleur=0;etatAttente();}));
    ['waiting','seeking','seeked','playing','timeupdate'].forEach(n=>a.addEventListener(n,etatAttente));
    function montreErreur(oui){enErreur=oui;err.hidden=!oui;d.classList.toggle('erreur',oui);etatAttente();}
    a.addEventListener('playing',()=>montreErreur(false));
    a.addEventListener('error',()=>{
      if(OUVERT!==o||!a.getAttribute('src'))return;
      const jouait=!a.paused;
      /* la voix gardée prend le relais, même ancienne : mieux vaut elle que
         le silence */
      if(!local&&(gardee||vieille)){utilise(gardee||vieille,true);if(jouait)lance();return;}
      try{a.pause();}catch(_){}
      montreErreur(true);
    });
    err.querySelector('button').addEventListener('click',()=>{
      const s=placeIci(); montreErreur(false);
      try{a.load();}catch(_){} attendu=s>0?s:null; lance();
    });
    a.addEventListener('timeupdate',()=>{
      const s=placeIci();
      if(!a.paused){if(dernierT>=0&&s>dernierT&&s-dernierT<3){entendu+=s-dernierT;joue3+=s-dernierT;}dernierT=s;if(!vueNotee&&joue3>=3)noteEcoute();}
      if(glisse)return;
      barre.value=Math.round(s); remplit(s);
      if(Date.now()-garde>5000){garde=Date.now();retient();}
    });
    /* l'écoute finie, l'audio reste à la fin ; sa place gardée, 0, vaut pour
       la prochaine ouverture, sur tous les appareils (le bouton de lecture,
       lui, relance la voix du début) */
    a.addEventListener('ended',()=>{
      if(OUVERT!==o)return;
      vueNotee=false; vueFinie=true; noteVue('audio',f,true);
      const s=fin(); barre.value=Math.round(s); remplit(s); bouge=true; retient(true);
    });
    barre.addEventListener('input',()=>{glisse=true;remplit(+barre.value);});
    barre.addEventListener('change',()=>{glisse=false;va(+barre.value);});
    /* le point de la piste se saisit et se glisse, à la souris comme au doigt
       (Emmanuel : « saisir le point et le faire glisser, que ce soit sur pc
       ou téléphone ») ; toucher la piste ailleurs y mène aussi. Le geste est
       suivi ici plutôt que par la piste du navigateur : sur téléphone, la
       page qui défile le prenait pour elle, et le point était trop petit pour
       le doigt. La voix ne saute qu'au lâcher ; le clavier garde la piste
       du navigateur. Les mesures lues sont en pixels d'écran, si bien que
       le zoom de la page ne fausse rien.
       La voix tombe là où l'écran le dit : le temps, la bulle et le lâcher
       viennent tous de « vise », et le lâcher prend la dernière place
       montrée, le doigt bougeant souvent un peu en se levant. Sur le trait
       d'une partie, la place est le début de cette partie, que la bulle
       nomme. Le point saisi un peu de côté ne saute pas sous le doigt (un
       pixel vaut plusieurs secondes sur téléphone), et le saisir sans le
       déplacer ne change rien. Un geste que le téléphone interrompt rend
       l'affichage à la place de la voix. */
    const bw=d.querySelector('.et-au-bw');
    let tient=null, decale=0, departX=0, visee=null;
    const demiPoint=r=>(parseFloat(getComputedStyle(barre).getPropertyValue('--au-pouce'))||13)/2*(r.width/(barre.offsetWidth||r.width));
    function vise(x){
      const r=barre.getBoundingClientRect(), demi=demiPoint(r), l=Math.max(1,r.width-2*demi);
      const s=Math.min(1,Math.max(0,(x-r.left-demi)/l))*fin();
      let n=-1, m=7;
      P.forEach((p,i)=>{if(i<1)return;const e=Math.abs(p[0]-s)/(fin()||1)*l;if(e<=m){m=e;n=i;}});
      return {s:n>0?P[n][0]:s,n};
    }
    const montreVisee=x=>{visee=vise(x+decale).s;barre.value=Math.round(visee);remplit(visee);};
    bw.addEventListener('pointerdown',e=>{
      if(e.button>0||tient!==null)return; e.preventDefault(); tient=e.pointerId; glisse=true;
      try{bw.setPointerCapture(e.pointerId);}catch(_){}
      bw.classList.add('tient');
      const r=barre.getBoundingClientRect(), demi=demiPoint(r), point=r.left+demi+(r.width-2*demi)*Math.min(1,placeIci()/(fin()||1));
      departX=e.clientX; visee=null;
      decale=Math.abs(point-e.clientX)<=(e.pointerType==='mouse'?demi:Math.max(14,demi))?point-e.clientX:0;
      if(!decale)montreVisee(e.clientX);
    });
    bw.addEventListener('pointermove',e=>{if(tient!==e.pointerId||(visee===null&&Math.abs(e.clientX-departX)<3))return;montreVisee(e.clientX);});
    const lache=e=>{
      if(tient!==e.pointerId)return;
      const s=e.type==='pointerup'?visee:null; tient=null; decale=0; visee=null; glisse=false; bw.classList.remove('tient');
      if(s!==null)va(s); else {const p=placeIci();barre.value=Math.round(p);remplit(p);}
    };
    bw.addEventListener('pointerup',lache); bw.addEventListener('pointercancel',lache);
    /* La bulle de la piste : au survol, ou pendant qu'on glisse, elle dit
       le nom de la partie quand le pointeur est sur l'un des traits qui
       marquent les parties, et ailleurs le temps de l'endroit visé
       (Emmanuel : le nom du chapitre sur ses traits, sinon le temps). Elle
       se place dans les marques, en pixels de la page, et ne déborde pas
       de la piste. */
    const mq=d.querySelector('.et-au-mq'), bul=d.querySelector('.et-au-bul');
    function bulle(x){
      const w=mq.offsetWidth; if(!w)return;
      const tenu=tient!==null, v=tenu&&visee===null?{s:placeIci(),n:-1}:vise(x+(tenu?decale:0));
      bul.textContent=v.n>0?P[v.n][1]:minAu(v.s); bul.classList.toggle('nom',v.n>0);
      const bw2=bul.offsetWidth/2, qx=Math.min(1,v.s/(fin()||1));
      bul.style.left=Math.min(Math.max(qx*w,bw2-8),w-bw2+8)+'px'; bul.classList.add('vu');
    }
    bw.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||tient===e.pointerId)bulle(e.clientX);});
    bw.addEventListener('pointerdown',e=>bulle(e.clientX));
    const cacheBulle=e=>{if(e.pointerType!=='mouse'||e.type==='pointerleave')bul.classList.remove('vu');};
    ['pointerup','pointercancel','pointerleave'].forEach(t=>bw.addEventListener(t,cacheBulle));
    /* l'écran verrouillé et les écouteurs commandent aussi la voix */
    /* Quitter la page retire chacune de ces commandes (o.quitte) : sans
       quoi l'écran verrouillé garderait un lecteur qui ne mène plus à rien. */
    const COMMANDES=['play','pause','seekbackward','seekforward','previoustrack','nexttrack','seekto'];
    if('mediaSession' in navigator){
      const ms=navigator.mediaSession,ac=(n,fn)=>{try{ms.setActionHandler(n,fn);}catch(_){}};
      ac('play',lance); ac('pause',()=>a.pause());
      ac('seekbackward',()=>va(placeIci()-15)); ac('seekforward',()=>va(placeIci()+30));
      ac('previoustrack',P.length?prec:null); ac('nexttrack',P.length?suiv:null);
      ac('seekto',e=>{if(e&&isFinite(e.seekTime))va(e.seekTime);});
    }
    /* ── le texte qui suit la voix ──
       Une seule ligne, sous le lecteur, comme un sous-titre : la phrase
       que dit la voix, coupée en lignes qui tiennent dans la largeur du
       lecteur, de préférence après une ponctuation ; le mot dit s'allume.
       Comme partout sur le site, une citation de la Bible est en italique
       et sa référence en gras après elle (« i » et « r » dans le texte).
       Les instants viennent de l'alignement mesuré sur la voix
       (contenu/audios/, fabrication/audio-texte.js), servis à /audios/ par
       le coffre, où le robot du site les range à chaque dépôt (fichiers.js),
       et sinon par le site ; un audio gardé sur l'appareil garde aussi son
       texte. Il peut arriver après le début de l'écoute : la boucle qui
       suit la voix ne dépend donc pas de lui, et il se met en marche dès
       qu'il est là, à l'endroit où en est la voix. */
    const boite=d.querySelector('.et-au-ligne'), phrase=d.querySelector('.et-au-phrase');
    /* prépare un texte ; « suit » montre et allume la ligne d'un instant,
       « refait » recoupe les lignes (largeur ou police changées) */
    function rendTexte(x){
      const M=x.mots, D=new Set(x.paragraphes), NB='\u00a0';
      /* la ponctuation haute et les guillemets gardent l'espace insécable du
         français : ils restent collés au mot qui les précède ou les suit */
      const colle=i=>i>0&&(/^[:;!?»]/.test(M[i][1])||/«$/.test(M[i-1][1]));
      let L=[], larg=0, cur=-1, dits=-1, spans=[];
      function coupe(){
        const st=getComputedStyle(boite), cv=coupe.cv||(coupe.cv=document.createElement('canvas').getContext('2d'));
        cv.font=st.fontStyle+' '+st.fontWeight+' '+st.fontSize+' '+st.fontFamily;
        const W=boite.clientWidth-2, esp=cv.measureText(' ').width;
        L=[]; let l=null, w=0, coupure=-1;
        const ferme=()=>{if(l&&l.i.length)L.push(l);l=null;w=0;coupure=-1;};
        for(let i=0;i<M.length;i++){
          const larg=k=>cv.measureText(M[k][1]).width*(M[k][2]==='r'?1.12:1);
          const mw=larg(i);
          if(l&&!D.has(i)&&w+esp+mw>W){
            if(colle(i)||M[i][2]==='r'){
              /* une ponctuation qui ferme, ou la référence d'une citation, ne
                 commence jamais une ligne : le mot qui la précède passe avec
                 elle à la ligne suivante */
              if(l.i.length>1){const reste=l.i.splice(-1);ferme();l={i:reste};w=larg(reste[0]);}
            }
            /* la ligne déborde : elle se coupe après la dernière ponctuation
               si elle en a une au-delà de la moitié, sinon ici */
            else if(coupure>0&&coupure<l.i.length){const reste=l.i.splice(coupure);ferme();l={i:reste};w=reste.reduce((s,k,n)=>s+larg(k)+(n?esp:0),0);}
            else ferme();
          }
          if(!l||D.has(i)){ferme();l={i:[]};}
          w+=(l.i.length?esp:0)+mw; l.i.push(i);
          /* une coupure possible après une ponctuation, ou après la référence
             qui clôt une citation ; jamais juste avant une référence */
          const suiv=M[i+1], avantRef=suiv&&(suiv[2]==='r'||colle(i+1));
          if((/[,;:.!?»]$/.test(M[i][1])||M[i][2]==='r')&&!avantRef&&w>W*0.5)coupure=l.i.length;
        }
        ferme();
        L.forEach(x=>x.t=M[x.i[0]][0]);
        larg=boite.clientWidth; cur=-1;
      }
      function montre(k){
        cur=k; dits=-1;
        const l=L[k]; let h='';
        l.i.forEach((m,n)=>{h+=(n?(colle(m)?NB:' '):'')+'<span class="mw'+(M[m][2]==='i'?' it':M[m][2]==='r'?' ref':'')+'" data-t="'+M[m][0]+'">'+esc(M[m][1])+'</span>';});
        boite.innerHTML=h; spans=[].slice.call(boite.children);
      }
      /* en plein écran, la phrase entière que dit la voix, sur autant de
         lignes qu'il lui faut : elle reste immobile jusqu'à la phrase
         suivante, et le mot dit s'allume. Une phrase très longue se partage
         à une virgule ; la ponctuation qui ferme et la référence d'une
         citation restent avec la phrase qu'elles closent. */
      const PH=[];
      (function(){
        let cur=[];
        const pousse=()=>{if(cur.length){PH.push({i:cur,t:M[cur[0]][0]});cur=[];}};
        for(let i=0;i<M.length;i++){
          if(D.has(i))pousse();
          cur.push(i);
          const m=M[i][1], n=cur.length, s=M[i+1];
          const finPhrase=/[.!?…]["»”]?$/.test(m)||(/^»$/.test(m)&&/[.!?…]$/.test(M[i-1]?M[i-1][1]:''));
          if(finPhrase||(n>=18&&/[,;:]$/.test(m))||n>=28){
            while(M[i+1]&&!D.has(i+1)&&(M[i+1][2]==='r'||colle(i+1)))cur.push(++i);
            pousse();
          }
        }
        pousse();
      })();
      let curP=-1, ditsP=-1, spansP=[];
      function suitPhrase(s){
        let k=0; for(let n=0;n<PH.length;n++){if(PH[n].t<=s+0.02)k=n;else break;}
        if(k!==curP){
          curP=k; ditsP=-1; let h='';
          PH[k].i.forEach((m,n)=>{h+=(n?(colle(m)?NB:' '):'')+'<span class="mw'+(M[m][2]==='i'?' it':M[m][2]==='r'?' ref':'')+'" data-t="'+M[m][0]+'">'+esc(M[m][1])+'</span>';});
          phrase.innerHTML=h; spansP=[].slice.call(phrase.children);
        }
        const l=PH[k]; let n=-1; while(n+1<l.i.length&&M[l.i[n+1]][0]<=s+0.02)n++;
        if(s<=0)n=-1;
        if(n!==ditsP){spansP.forEach((x,m)=>x.classList.toggle('dit',m<=n));ditsP=n;}
      }
      function suit(s){
        if(d.classList.contains('plein')){cur=-1;suitPhrase(s);return;}
        curP=-1;
        if(!L.length||boite.clientWidth!==larg)coupe();
        if(!L.length)return;
        let k=0; for(let n=0;n<L.length;n++){if(L[n].t<=s+0.02)k=n;else break;}
        if(k!==cur)montre(k);
        const l=L[k]; let n=-1; while(n+1<l.i.length&&M[l.i[n+1]][0]<=s+0.02)n++;
        if(s<=0)n=-1;
        if(n!==dits){spans.forEach((x,m)=>x.classList.toggle('dit',m<=n));dits=n;}
      }
      return {suit,refait(){larg=-1;cur=-1;curP=-1;}};
    }
    let texte=null, image=0;
    const tourne=()=>{if(texte)texte.suit(placeIci()||0);image=requestAnimationFrame(tourne);};
    const demarre=()=>{cancelAnimationFrame(image);image=requestAnimationFrame(tourne);};
    const stop=()=>{cancelAnimationFrame(image);image=0;};
    a.addEventListener('play',demarre); a.addEventListener('playing',demarre);
    a.addEventListener('pause',stop); a.addEventListener('ended',stop);
    /* à l'arrêt, un saut (une partie, la barre, la reprise) montre la ligne
       où la voix reprendra */
    suitTexte=s=>{if(texte&&a.paused)texte.suit(s);};
    const allerAuMot=ev=>{
      const w=ev.target.closest&&ev.target.closest('.mw'); if(!w)return;
      va(+w.getAttribute('data-t')||0); if(a.paused)lance();
    };
    boite.addEventListener('click',allerAuMot); phrase.addEventListener('click',allerAuMot);
    const surTaille=()=>{if(!texte)return;texte.refait();if(a.paused)texte.suit(placeIci()||0);};
    window.addEventListener('resize',surTaille);
    /* à l'arrêt, la ligne attend ses polices pour paraître ; pendant
       l'écoute, elle suit la voix sans attendre et se recoupe ensuite */
    function montreTexte(x){
      if(OUVERT!==o)return;
      texte=rendTexte(x); bP.hidden=false;
      (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{if(OUVERT===o)surTaille();});
    }
    /* D'où vient le texte. Une voix gardée et à jour montre aussitôt le
       texte gardé avec elle ; celui du site, qui peut avoir été corrigé
       depuis, le remplace quand il arrive s'il suit bien cette voix, et sa
       copie gardée se renouvelle. Toute autre voix prend celui du site. Si
       le site ne répond pas, la page le redemande quand la connexion
       revient, qu'on relance la voix, et de temps en temps pendant
       l'écoute. */
    let texteFini=false, texteEnRoute=false;
    async function chargeTexte(){
      if(texteFini||texteEnRoute||OUVERT!==o)return;
      texteEnRoute=true;
      const duSite=auChercheTexte(f,emp); duSite.catch(()=>{});
      try{
        const v=await gardeVerif, garde=v.b&&!v.perime;
        let ancien='';
        if(garde&&!texte){
          try{const c=await caches.open(AU_CACHE), r=await c.match(auTexte(f)); if(r){ancien=await r.text();montreTexte(JSON.parse(ancien));}}catch(_){}
        }
        if(garde&&texte&&!v.sure)texteFini=true;
        else{
          const x=await duSite, neuf=x?JSON.stringify(x):''; texteFini=true;
          if(x&&neuf!==ancien){
            montreTexte(x);
            if(garde&&v.sure)try{const c=await caches.open(AU_CACHE); await c.put(auTexte(f),new Response(neuf,{headers:{'content-type':'application/json','x-lv-empreinte':emp}}));}catch(_){}
          }
          if(!x&&!texte&&OUVERT===o){boite.hidden=true;phrase.hidden=true;bP.hidden=true;}
        }
      }catch(_){}
      texteEnRoute=false;
      if(!texteFini&&!a.paused)setTimeout(chargeTexte,5000);
    }
    window.addEventListener('online',chargeTexte); a.addEventListener('play',chargeTexte);
    o.quitteTexte=()=>{stop();window.removeEventListener('resize',surTaille);window.removeEventListener('online',chargeTexte);};
    /* ── le plein écran : le texte en gros plan ──
       Le bouton à côté du téléchargement met la page en plein écran
       (Emmanuel : « un focus sur les sous-titres en gros plan ») : sur le
       noir, la phrase que dit la voix, en grand au milieu de l'écran, sur
       autant de lignes qu'il lui faut, le mot dit allumé ; le lecteur reste
       en bas. Le même bouton, Échap ou la
       sortie du plein écran du navigateur ramènent la page. Sur l'iPhone,
       qui ne donne le plein écran qu'à ses vidéos, la page couvre elle-même
       l'écran, et la barre du navigateur se range d'un glissement du doigt
       vers le haut : la page prend une longueur de plus, invisible, que le
       geste fait défiler sous le texte et le lecteur, restés fixes ; seul
       le doigt peut la ranger, l'iPhone refusant ce défilement au code
       (Emmanuel : le petit glissement, une fois après le plein écran). La
       longueur s'en va avec le plein écran, et la page retrouve sa hauteur.
       Le bouton ne paraît que si l'audio a son texte : le catalogue
       le dit (« texte », posé par la fabrication), si bien que le bouton est
       là dès l'ouverture de la page, sans apparaître après coup. */
    const bP=d.querySelector('.et-au-plein');
    const enPlein=()=>d.classList.contains('plein');
    /* l'iPad n'a parfois que le plein écran à préfixe : les deux se demandent */
    const pleinEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
    const vraiPlein=!!(d.requestFullscreen||d.webkitRequestFullscreen);
    let longueur=null, hautAvant=0;
    function plein(on){
      if(on===enPlein())return;
      if(on)hautAvant=window.scrollY||0;
      d.classList.toggle('plein',on);
      reveille();
      bP.innerHTML=on?IC_AU_SORT:IC_AU_PLEIN;
      const lib=on?'Quitter le plein écran':'Plein écran'; bP.setAttribute('aria-label',lib); bP.title=lib;
      try{
        if(on&&vraiPlein&&!pleinEl()){const q=d.requestFullscreen?d.requestFullscreen():d.webkitRequestFullscreen();if(q&&q.catch)q.catch(()=>{});}
        if(!on&&pleinEl()===d){const q=document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen();if(q&&q.catch)q.catch(()=>{});}
      }catch(_){}
      if(on&&!vraiPlein&&DEFILE_PAGE&&!longueur){
        longueur=document.createElement('div'); longueur.className='et-au-glisse'; longueur.setAttribute('aria-hidden','true');
        document.body.appendChild(longueur); window.scrollTo(0,0);
      }
      if(!on&&longueur){longueur.remove();longueur=null;const y=hautAvant;window.scrollTo(0,y);requestAnimationFrame(()=>window.scrollTo(0,y));}
      window.dispatchEvent(new Event('resize'));
    }
    bP.addEventListener('click',()=>plein(!enPlein()));
    /* En plein écran, pendant la lecture, le lecteur s'efface après trois
       secondes sans geste et revient au moindre mouvement de la souris, au
       toucher ou à une touche du clavier, comme dans un lecteur vidéo
       (Emmanuel : « le hud doit s'effacer quand on ne touche rien »). Effacé,
       il ne se touche pas : le premier toucher le fait seulement revenir. À
       l'arrêt, il reste visible. */
    let tCalme=0;
    function reveille(){
      clearTimeout(tCalme); d.classList.remove('calme');
      if(enPlein()&&!a.paused)tCalme=setTimeout(()=>{if(enPlein()&&!a.paused)d.classList.add('calme');},3000);
    }
    /* un mouvement de souris compte s'il déplace vraiment le pointeur : le
       navigateur en signale parfois un quand le texte change sous lui */
    let px=-1,py=-1;
    d.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&Math.abs(e.clientX-px)+Math.abs(e.clientY-py)<3)return;px=e.clientX;py=e.clientY;reveille();},{passive:true});
    ['pointerdown','keydown','wheel'].forEach(t=>d.addEventListener(t,reveille,{passive:true}));
    a.addEventListener('play',reveille); a.addEventListener('pause',reveille);
    const surSortie=()=>{if(!pleinEl()&&enPlein())plein(false);};
    document.addEventListener('fullscreenchange',surSortie);
    document.addEventListener('webkitfullscreenchange',surSortie);
    /* Échap ne fait que sortir du plein écran : il ne referme pas la page */
    const surTouche=e=>{if(e.key==='Escape'&&enPlein()){e.preventDefault();e.stopImmediatePropagation();plein(false);}};
    window.addEventListener('keydown',surTouche,true);
    o.quittePlein=()=>{plein(false);clearTimeout(tCalme);document.removeEventListener('fullscreenchange',surSortie);document.removeEventListener('webkitfullscreenchange',surSortie);window.removeEventListener('keydown',surTouche,true);};
    /* ── garder l'audio sur l'appareil ──
       Un audio gardé se lit depuis l'appareil (une adresse locale faite de
       la voix gardée), avec ou sans connexion ; la voix change de source
       seulement à l'arrêt, ou quand celle du réseau ne vient pas, sans
       perdre la place. */
    const bT=d.querySelector('.et-au-tele');
    let local='', gardee=null, vieille=null;
    /* « force » : la voix a échoué, elle change de source même en lecture */
    function source(url,force){
      if(!a.paused&&!force)return false;
      const s=placeIci(); a.src=url; attendu=s>0?s:null; return true;
    }
    function utilise(b,force){
      if(OUVERT!==o)return;
      gardee=b; AU_TAILLE[f]=b.size;
      const u=URL.createObjectURL(b);
      if(source(u,force)){ if(local)URL.revokeObjectURL(local); local=u; } else URL.revokeObjectURL(u);
      d.classList.add('garde'); bT.setAttribute('aria-label','Télécharger l’audio, ou le retirer de cet appareil');
    }
    /* une voix gardée périmée se garde de nouveau, avec son texte ; la page
       lit celle du coffre en attendant */
    gardeVerif.then(v=>{
      if(!v.b)return;
      if(!v.perime){utilise(v.b);return;}
      vieille=v.b;
      suit(auMetDeCote(f,emp,v.b.size),'La voix de « '+titre+' » a été refaite : sa nouvelle version est gardée sur cet appareil.');
    });
    function suit(e,dit){
      const s=p=>{ if(OUVERT!==o)return; d.classList.add('charge'); bT.style.setProperty('--au-g',Math.round(p*100)+'%'); const l=document.querySelector('.et-au-fen .et-au-av'); if(l)l.textContent=p?Math.round(p*100)+' %':'…'; };
      e.suivis.add(s); s(e.p);
      e.promesse.then(b=>{ e.suivis.delete(s); if(OUVERT!==o)return; d.classList.remove('charge'); utilise(b); avis(dit||'« '+titre+' » est gardé sur cet appareil.'); fermeFeuille(); },
        er=>{ e.suivis.delete(s); if(OUVERT!==o)return; d.classList.remove('charge'); avis(er&&er.name==='QuotaExceededError'?'Il n’y a plus assez de place sur cet appareil.':'L’audio n’a pas pu être gardé. Réessayez avec une connexion.'); fermeFeuille(); });
    }
    if(AU_EN_COURS[f])suit(AU_EN_COURS[f]);
    async function retire(){
      try{ const c=await caches.open(AU_CACHE); await c.delete(auAdresse(f)); await c.delete(auTexte(f)); }catch(_){}
      gardee=null; d.classList.remove('garde'); bT.setAttribute('aria-label','Télécharger ou garder l’audio');
      vieille=null;
      if(local&&source(auSource(f,emp))){URL.revokeObjectURL(local);local='';}
      avis('« '+titre+' » est retiré de cet appareil.');
    }
    function telecharge(){
      const l=document.createElement('a');
      l.href=local||auSource(f,emp); l.download=titre+'.mp3'; l.rel='noopener';
      document.body.appendChild(l); l.click(); l.remove();
    }
    /* la feuille des deux choix, sur le modèle des feuilles d'actions du site */
    let fen=null;
    function fermeFeuille(){ if(fen){fen.remove();fen=null;} document.removeEventListener('keydown',echap); }
    function echap(ev){ if(ev.key==='Escape')fermeFeuille(); }
    function ouvreFeuille(maj){
      const enCours=AU_EN_COURS[f], taille=auMo(AU_TAILLE[f]);
      const rang=(cls,ic,lib,pr,act)=>'<button type="button" class="choix'+cls+'"'+(act?' data-act="'+act+'"':'')+'><span class="cx-ic">'+ic+'</span><span>'+lib+'</span>'+(pr?'<i'+(act===null?' class="et-au-av"':'')+'>'+pr+'</i>':'')+'</button>';
      const liste=rang('',IC_AU_TELE,'Télécharger le fichier','MP3'+(taille?' · '+taille:''),'tele')
        +(gardee?rang(' off',IC_AU_OK,'Gardé sur cet appareil','se lit sans connexion','')+rang(' del',IC_AU_RETIRE,'Retirer de cet appareil',taille,'retire')
          :enCours?rang(' off',IC_AU_GARDE,'Mise de côté en cours',Math.round(enCours.p*100)+' %',null)
          :rang('',IC_AU_GARDE,'Garder pour écouter hors ligne',taille||'dans le site','garde'));
      /* une feuille déjà ouverte change seulement ses choix : refaite, elle
         rejouerait son apparition sous les yeux */
      if(maj&&fen){const l=fen.querySelector('#choix-liste');if(l){l.innerHTML=liste;return;}}
      fermeFeuille();
      fen=document.createElement('div');
      fen.className='overlay feuille et-au-fen on';
      fen.setAttribute('role','dialog'); fen.setAttribute('aria-modal','true'); fen.setAttribute('aria-labelledby','et-au-fen-t');
      fen.innerHTML='<div class="modal"><h2 class="modal-titre" id="et-au-fen-t">'+esc(titre)+'</h2>'
        +'<button type="button" class="feuille-x" aria-label="Fermer">'+IC_AU_X+'</button>'
        +'<div id="choix-liste">'+liste+'</div></div>';
      document.body.appendChild(fen);
      fen.addEventListener('click',ev=>{
        if(ev.target===fen||(ev.target.closest&&ev.target.closest('.feuille-x'))){fermeFeuille();return;}
        const r=ev.target.closest&&ev.target.closest('.choix[data-act]'); if(!r)return;
        const act=r.getAttribute('data-act');
        if(act==='tele'){telecharge();fermeFeuille();}
        else if(act==='garde'){auDemandePersistance();suit(auMetDeCote(f,emp));ouvreFeuille(true);}
        else if(act==='retire'){retire();fermeFeuille();}
      });
      document.addEventListener('keydown',echap);
      const x=fen.querySelector('.feuille-x'); if(x)x.focus();
      /* la taille du fichier, demandée au coffre la première fois */
      /* elle s'écrit dans la feuille déjà ouverte, sans la refaire : une
         feuille refaite rejouerait son apparition sous les yeux */
      if(!AU_TAILLE[f]&&!gardee)fetch(auSource(f,emp),{method:'HEAD'}).then(r=>{const n=+r.headers.get('content-length')||0;if(!n)return;AU_TAILLE[f]=n;
        if(!fen||OUVERT!==o)return;const mo=auMo(n),pose=(act,x)=>{const i=fen.querySelector('.choix[data-act="'+act+'"] i');if(i)i.textContent=x;};
        pose('tele','MP3 · '+mo);pose('garde',mo);pose('retire',mo);}).catch(()=>{});
    }
    bT.addEventListener('click',()=>ouvreFeuille());
    /* la reprise : la page s'ouvre là où l'on s'était arrêté, et le dit ;
       la phrase s'efface dès que l'écoute repart, le choix étant fait */
    function ditReprise(t){
      rep.innerHTML='L’écoute reprend à '+minAu(t)+'. <button type="button" class="et-au-debut">Reprendre au début</button>';
      rep.hidden=false;
      rep.querySelector('.et-au-debut').addEventListener('click',()=>{va(0);rep.hidden=true;});
    }
    a.addEventListener('play',()=>{rep.hidden=true;});
    if(placeBonne(tIci)){pose(tIci);ditReprise(tIci);} else remplit(0);
    /* la place se retient aussi quand la page passe en arrière-plan ou se
       ferme : un téléphone peut alors arrêter la page sans autre signal */
    const surDepart=()=>retient(true);
    const surCache=()=>{if(document.visibilityState==='hidden')retient(true);else revient();};
    window.addEventListener('pagehide',surDepart);
    document.addEventListener('visibilitychange',surCache);
    /* Quitter la page arrête tout : la voix (sa source retirée, qu'elle
       vienne du réseau ou de l'appareil, pour que le navigateur cesse de la
       télécharger), les commandes de l'écran verrouillé, les écouteurs posés
       sur la fenêtre. */
    o.quitte=()=>{
      retient(true); if(arretSuivi)arretSuivi(); fermeFeuille(); clearInterval(veilleur);
      if(o.quitteTexte)o.quitteTexte(); if(o.quittePlein)o.quittePlein();
      window.removeEventListener('pagehide',surDepart); document.removeEventListener('visibilitychange',surCache);
      try{a.pause();a.removeAttribute('src');a.load();}catch(_){}
      if(local){URL.revokeObjectURL(local);local='';}
      if('mediaSession' in navigator){
        const ms=navigator.mediaSession;
        COMMANDES.forEach(n=>{try{ms.setActionHandler(n,null);}catch(_){}});
        try{ms.metadata=null;}catch(_){} try{ms.playbackState='none';}catch(_){}
      }
    };
    o.code='<h1>'+esc(titre)+'</h1>'+(theme?'<p>Audio du thème « '+esc(theme.titre)+' » d’Étude.</p>':'')+(p&&p.desc?'<p>'+esc(p.desc)+'</p>':'')+(P.length?'<ol>'+P.map(x=>'<li>'+esc(x[1])+' ('+minAu(x[0])+')</li>').join('')+'</ol>':'');
    o.f=d;
    OUVERT=o;
    acts.parentNode.insertBefore(d,attente||acts);
    finQuandPolices(o);
    chargeTexte();
    compte.then(o.quandCompte);
  }
  function versParcours(){
    if(dIci()&&((history.state.etude==='vues'&&vuesDuLien())||(history.state.etude==='essais'&&essaisDuLien()))){history.back();return;}
    history.replaceState(surPlace(null),'',location.pathname+location.search);
    montre();
  }
  /* le parcours reçoit l'onglet à montrer */
  function modeParcours(o){
    if(!o||!o.f)return;
    try{o.f.contentWindow.postMessage({lvMode:vuesDuLien()?'vues':essaisDuLien()?'essais':'cours'},'*');}catch(_){}
  }
  /* la page des vues d'un thème : ses vues, et pour chacune le choix de
     l'initiation, du diagramme, de la vidéo ou de l'audio ; ce qui n'est pas
     encore fait reste éteint, avec « à venir », l'audio comme le reste, pour
     que chaque vue montre ses quatre boutons quel que soit son état.
     Elle garde la couleur d'accent du site, la crème, pour les numéros des
     vues, et non la couleur du bloc (Emmanuel : « ne met pas de couleur mais
     la couleur d'accent du site »), comme le parcours lui-même ; son titre et
     ses boutons sont blancs (habillage/etude.css). */
  const ICONE_CAMERA='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="6.5" width="12.7" height="11" rx="1.6"/><path d="M15.5 10.4l5.7-3.2v9.6l-5.7-3.2z"/></svg>';
  const ICONE_DIAGRAMME='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="7" height="5"/><rect x="14" y="3.5" width="7" height="5"/><rect x="8.5" y="15.5" width="7" height="5"/><path d="M6.5 8.5v3.5h11V8.5M12 12v3.5"/></svg>';
  const ICONE_CASQUE='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15.5v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.4"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.4"/></svg>';
  const VUES_BLOCS=()=>(typeof DIAGRAMMES==='object'&&DIAGRAMMES&&DIAGRAMMES.blocs)||[];
  function trouveTheme(n){for(const b of VUES_BLOCS())for(const t of b.themes)if(t.n===n)return {b,t};return null;}
  function vueThemeDuLien(){
    const m=/^#vt\/(\d{2,3})$/.exec(location.hash||'');
    return m&&trouveTheme(m[1])?m[1]:'';
  }
  function ouvreVueTheme(n){
    if(!trouveTheme(n))return;
    history.pushState(pas('vues'),'','#vt/'+n);
    montre();
  }
  function montreVueTheme(n){
    const {t}=trouveTheme(n);
    const o={id:'vt_'+n,genre:'vues',titre:t.titre};
    const d=document.createElement('div');
    d.className='et-choix et-vtp';
    const bouton=(f,lib,ic,att)=>f?'<a href="#" class="et-vp-b" '+att+'="'+esc(f)+'">'+ic+'<span>'+lib+'</span></a>'
      :'<span class="et-vp-b off" aria-disabled="true">'+ic+'<span>'+lib+'</span><em>à venir</em></span>';
    d.innerHTML='<div class="et-choix-in"><div class="et-ban"><i class="et-bc tl"></i><i class="et-bc tr"></i><i class="et-bc bl"></i><i class="et-bc br"></i>'
      +'<h2 class="et-choix-t">'+esc(t.titre)+'</h2>'+(t.d?'<p class="et-ban-d">'+esc(t.d)+'</p>':'')+'</div>'
      +'<ol class="et-vpl">'+t.paires.map((p,i)=>'<li class="et-vp'+(p.diagramme||p.video||p.audio?'':' avenir')+'"><div class="et-vp-x"><span class="et-vp-c">'+esc(t.n)+'.'+(i+1)+'</span><span class="et-vp-tx"><span class="et-vp-n">'+esc(p.titre)+'</span>'+(p.desc?'<span class="et-vp-d">'+esc(p.desc)+'</span>':'')+'</span></div>'
        +'<div class="et-vp-bs">'+bouton(p.diagramme,'Diagramme',ICONE_DIAGRAMME,'data-d')+bouton(p.video,'Vidéo',ICONE_CAMERA,'data-v')+bouton(p.audio?p.audio.fichier:'','Audio',ICONE_CASQUE,'data-a')+'</div></li>').join('')
      +'</ol></div>';
    /* le texte de ses audios se demande d'avance (environ 40 Ko chacun), sauf
       pour qui économise ses données */
    if(!(navigator.connection&&navigator.connection.saveData))setTimeout(()=>{if(OUVERT===o)t.paires.forEach(p=>{if(p.audio&&p.audio.texte)auChercheTexte(p.audio.fichier,auEmpreinte(p.audio)).catch(()=>{});});},400);
    d.addEventListener('click',ev=>{
      const a=ev.target.closest&&ev.target.closest('a.et-vp-b');
      if(!a)return;
      ev.preventDefault();
      const f=a.getAttribute('data-d'),v=a.getAttribute('data-v'),au=a.getAttribute('data-a');
      if(f)ouvreDiagramme(f); else if(v)ouvreVideo(v); else if(au)ouvreAudio(au); else avis('Les vidéos arrivent bientôt.');
    });
    o.code='<h1>'+esc(t.titre)+'</h1>'+(t.d?'<p>'+esc(t.d)+'</p>':'')+'<ol>'+t.paires.map(p=>'<li>'+esc(p.titre)+(p.desc?' : '+esc(p.desc):'')+'</li>').join('')+'</ol>';
    o.f=d;
    OUVERT=o;
    acts.parentNode.insertBefore(d,attente||acts);
    finQuandPolices(o);
  }
  /* le catalogue des vues d'ensemble, tel que le parcours le dessine */
  function vuesDuCatalogue(){
    const B=(typeof DIAGRAMMES==='object'&&DIAGRAMMES&&DIAGRAMMES.blocs)||[];
    return B.map(b=>({nom:b.nom,c:b.couleur,th:b.themes.map(t=>({n:t.n,ti:t.titre,p:t.paires.map(p=>({ti:p.titre,d:p.desc||'',dg:p.diagramme||'',v:p.video||'',a:p.audio?p.audio.fichier:''}))}))}));
  }
  /* les questions de chaque bloc, pour l'onglet « Essais » du parcours */
  const essaisDuParcours=()=>ESSAIS_BLOCS().map(b=>b.l.map(x=>[x[0],x[1]]));
  const donneesEssais=()=>JSON.stringify(essaisDuParcours()).replace(/</g,'\\u003c');
  function donneesVues(){
    return JSON.stringify(vuesDuCatalogue()).replace(/</g,'\\u003c');
  }
  /* le catalogue du coffre a changé (LES DONNÉES D'ÉTUDE) : le parcours,
     affiché ou gardé derrière un cours, redessine ses vues d'ensemble, et la
     page des vues d'un thème, ouverte, se refait. Un parcours dont le
     document n'avait pas fini de se charger le reçoit encore à son
     chargement et quand il se déclare prêt (son écoute n'était pas posée) ;
     il ignore un catalogue qu'il a déjà. */
  function envoieVues(p){
    if(!DONNEES_N||!p||!p.f)return;
    try{p.f.contentWindow.postMessage({lvVuesDonnees:vuesDuCatalogue(),lvEssaisDonnees:essaisDuParcours(),...lesReprises()},'*');}catch(_){}
  }
  window.addEventListener('lv-donnees',()=>{
    envoieVues((OUVERT&&OUVERT.genre==='parcours')?OUVERT:PARC);
    if(OUVERT&&OUVERT.genre==='vues'&&OUVERT.id==='vt_'+vueThemeDuLien()){ferme();montre();}
    if(OUVERT&&OUVERT.genre==='choix'&&OUVERT.theme===themeDuLien()){ferme();montre();}
  });
  /* les grandes parties du parcours, telles que le parcours les dessine */
  function donneesDivisions(){
    const D=(typeof DIVISIONS==='object'&&Array.isArray(DIVISIONS))?DIVISIONS:[];
    return JSON.stringify(D).replace(/</g,'\\u003c');
  }
  /* ── LES LIENS EN ATTENTE ──
     Un cours peut renvoyer à un sujet du parcours avant que son cours soit
     écrit. Le lien se résout ici, d'après les liens du parcours vers les
     cours (parcours/cours.json, posé par la fabrication) : il s'ouvre dès
     que le cours existe, et en attendant un mot bref le dit. */
  function ouvreSujet(cle){
    const u=(typeof LIENS_COURS==='object'&&LIENS_COURS)?LIENS_COURS[cle]:'';
    if(u){const [n,a]=String(u).split('#');ouvreCours(n,a||'');return;}
    avis('Ce cours n’est pas encore écrit.');
  }
  let avisMin=0;
  function avis(t){
    let e=document.getElementById('et-avis');
    if(!e){e=document.createElement('div');e.id='et-avis';e.className='et-avis';e.setAttribute('role','status');document.body.appendChild(e);}
    e.textContent=t;void e.offsetWidth;e.classList.add('vu');
    clearTimeout(avisMin);avisMin=setTimeout(()=>e.classList.remove('vu'),2600);
  }
  window.addEventListener('popstate',()=>montre());
  /* ── LE RETOUR ──
     Chaque pas d'Étude dans l'historique porte son rang depuis l'arrivée
     sur la page (« i ») et la marque de la page qui l'a posé (« doc »).
     · Hors du parcours, le retour remonte d'un pas. Si ce pas a été posé
       par cette page même, l'historique s'en charge (le retour du
       téléphone fait pareil). Sinon (page rechargée, ou rouverte par le
       téléphone après un temps), remonter dans l'historique rechargerait
       toute la page et refermerait le bandeau : le retour se fait alors
       sur place, vers le parent de ce qu'on regarde (un cours, une initiation → le
       choix des cours de son thème, un diagramme → la page des vues de son
       thème, puis le parcours).
     · Depuis le parcours, le retour quitte Étude d'un seul geste, en
       sautant tous ses pas, vers la page du site d'où l'on venait ; si
       l'on venait d'Étude elle-même, ou d'ailleurs, vers l'accueil
       (Emmanuel : le retour faisait « un va-et-vient entre les pages
       d'Étude » au lieu de ramener à l'accueil). */
  const DOC=Math.random().toString(36).slice(2);
  const rang=()=>(history.state&&+history.state.i)||0;
  const dIci=()=>!!(history.state&&history.state.doc===DOC);
  const pas=g=>({etude:g,i:rang()+1,doc:DOC});
  const surPlace=g=>({etude:g,i:rang(),doc:(history.state&&history.state.doc)||''});
  function parentDuLien(){
    const h=location.hash||'';
    if(/^#c\//.test(h)){const f=fichierDuLien();if(blocEssais(f))return {h:'#e',g:'essais'};return f&&typeof THEMES_COURS==='object'&&THEMES_COURS[f]?{h:'#t/'+encodeURIComponent(f),g:'choix'}:{h:'',g:null};}
    if(/^#d\//.test(h)){const f=diagrammeDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.diagramme===f))return {h:'#vt/'+t.n,g:'vues'};return {h:'#v',g:'vues'};}
    if(/^#ab\//.test(h)){const f=abregeDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.abrege===f))for(const c of Object.keys(typeof THEMES_COURS==='object'?THEMES_COURS:{}))if(THEMES_COURS[c].n===t.n)return {h:'#t/'+encodeURIComponent(c),g:'choix'};return {h:'',g:null};}
    if(/^#vi\//.test(h)){const f=videoDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.video===f))return {h:'#vt/'+t.n,g:'vues'};return {h:'#v',g:'vues'};}
    if(/^#au\//.test(h)){const f=audioDuLien();for(const b of VUES_BLOCS())for(const t of b.themes)if(t.paires.some(p=>p.audio&&p.audio.fichier===f))return {h:'#vt/'+t.n,g:'vues'};return {h:'#v',g:'vues'};}
    if(/^#vt\//.test(h))return {h:'#v',g:'vues'};
    return {h:'',g:null};
  }
  function retour(){
    if(horsParcours()){
      if(dIci()&&['cours','choix','vues','essais','diagramme','video','audio','abrege'].indexOf(history.state.etude)>=0){history.back();return;}
      const p=parentDuLien();
      history.replaceState(surPlace(p.g),'',location.pathname+location.search+p.h);
      montre();return;
    }
    pousse();
    let r=null;try{r=new URL(document.referrer);}catch(e){}
    const n=rang()+1;
    if(r&&r.origin===location.origin&&!/^\/etude(\.html)?$/.test(r.pathname)&&history.length>n)history.go(-n);else location.href='/';
  }
  document.getElementById('et-retour').onclick=retour;
  document.getElementById('et-bible').onclick=function(){
    if(window.LVBible&&typeof window.LVBible.bascule==='function')window.LVBible.bascule();
  };
  /* ── LA PLACE DU CONTENU POUR L'IA ──
     Un cours, un diagramme ou le parcours se retrouvent à leur adresse :
     la conversation gardée retient cette place, et, reprise depuis « Mes
     questions », relit le contenu pour que l'IA en ait de nouveau tout le
     texte ; rangé puis rappelé, le panneau retombe aussi sur la
     conversation du même contenu. Les listes (choix d'un cours, vues
     d'ensemble) n'ont pas de place à retenir. */
  function refIA(o){
    if(!o||['cours','diagramme','parcours'].indexOf(o.genre)<0)return null;
    const adresse=o.genre==='parcours'?PARCOURS:o.morceau?'/parcours/cours/'+encodeURIComponent(o.morceau):o.adresse;
    return {col:'etude',id:o.id+(o.lettre?'.'+o.lettre:''),adresse};
  }
  document.getElementById('et-ia').onclick=function(){
    if(typeof qaReprend!=='function'||!OUVERT)return;
    qaReprend({texte:'',contexte:'',source:OUVERT.titre||'',espece:({cours:OUVERT.essai?'un essai':'un cours',choix:'une liste de cours',vues:'la liste des vues d’ensemble',diagramme:'un diagramme'})[OUVERT.genre]||'un parcours',ref:refIA(OUVERT)},OUVERT.code||'');
  };
  /* le bandeau se tient replié derrière trois points (commun/cadre.js) */
  lvRepliBandeau(acts);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!document.querySelector('#bp-pan.on')&&!document.documentElement.classList.contains('qa-ouvert'))retour();
  });
  /* ── L'ADRESSE D'ARRIVÉE ──
     Venue d'un nouvel onglet, l'adresse peut viser un endroit d'un cours
     (« #c/fichier/ancre ») ou un sujet du parcours (« #s/sujet ») : on y va,
     puis l'adresse redevient celle du cours seul, pour que le retour et le
     rechargement se comportent comme d'habitude. */
  (function(){
    const s=/^#s\/([A-Za-z0-9._-]{1,120})$/.exec(location.hash||'');
    let manque=false;
    if(s){
      const u=String((typeof LIENS_COURS==='object'&&LIENS_COURS&&LIENS_COURS[s[1]])||'');
      const [n,a]=u.split('#');
      manque=!n;
      history.replaceState(surPlace(null),'',location.pathname+location.search+(n?'#c/'+encodeURIComponent(n)+(a?'/'+a:''):''));
    }
    const a=ancreDuLien(), n=fichierDuLien();
    if(a&&n)history.replaceState(surPlace(null),'',location.pathname+location.search+'#c/'+encodeURIComponent(n));
    /* ── UN COURS ROUVERT PAR LE RECHARGEMENT ATTEND LE COMPTE ──
       La page et la place d'un cours, et le cours du thème où l'on était,
       se lisent dans la copie de l'appareil rangée sous le compte. Rouvert
       par le rechargement (F5), un cours ou le choix des cours d'un thème
       attend donc que le compte se fasse connaître (un peu plus d'une
       seconde au plus, sous le cercle de chargement) : lu trop tôt, dans la
       copie sans compte, le cours tombait sur le premier cours du thème et
       y écrivait sa place, à la place de celle du lecteur (Emmanuel : « ça
       s'enregistre bien […] sauf quand on appuie sur F5 »). Le parcours
       n'attend pas : il s'ouvre en haut, sans place gardée. */
    const ouvre=()=>montre(a&&n?a:'');
    if(n||themeDuLien()||abregeDuLien())Promise.race([compte,new Promise(r=>setTimeout(r,1200))]).then(ouvre);
    else ouvre();
    if(manque)avis('Ce cours n’est pas encore écrit.');
  })();
})();
