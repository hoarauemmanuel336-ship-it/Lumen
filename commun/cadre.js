/* ════════════════════════════════════════════════════════════════════
   LE CADRE ISOLÉ D'ÉTUDE
   Une page (parcours, cours, diagramme) tourne dans un cadre isolé :
   sandbox sans allow-same-origin, donc elle ne peut lire ni les comptes,
   ni les données, ni le reste de la page. Elle parle à la page par
   messages, et la page les écoute. pageCadre(code) écrit le document du
   cadre : le contenu, plus ce qui fait la lecture du site (ascenseur,
   éléments collants, place de lecture, liens internes, copies). liens
   (facultatif) donne les vraies adresses du site, pour qu'un lien du
   contenu ouvert dans un nouvel onglet mène au bon endroit.
   ════════════════════════════════════════════════════════════════════ */
/* ── LE CADRE SUIT LA PAGE QUI DÉFILE (téléphone) ──
   Le cadre dit à la page la hauteur de son contenu et celle de sa fenêtre
   (lvPageH, lvPageV), pour qu'elle se donne la même course. La page lui
   dit où elle en est (lvDefile) et il s'y place. Quand il défile de
   lui-même (lien interne, place de lecture rendue, sommaire), il le dit à
   la page (lvPageY), qui s'y place à son tour. Ce que l'un a demandé, il
   ne le renvoie pas : chacun reconnaît la hauteur qu'il attend, même
   ramenée à la fin du contenu. Le cadre suit la page d'un coup, jamais en
   glissant : un défilement doux passerait par des hauteurs que la page
   prendrait pour un geste, et chacun retiendrait l'autre (Emmanuel : « une
   résistance », « ça remonte toujours un peu »). */
const DEFILE_PAGE='<scr'+'ipt>(function(){var D=document.documentElement,attendu=-1,dH=-1,dV=-1;'
  +'function dit(){var h=D.scrollHeight,v=window.innerHeight;if(h===dH&&v===dV)return;dH=h;dV=v;try{parent.postMessage({lvPageH:h,lvPageV:v},"*");}catch(e){}}'
  +'window.addEventListener("message",function(e){if(e.source!==parent||!e.data||typeof e.data.lvDefile!=="number")return;'
  +'attendu=Math.max(0,Math.round(e.data.lvDefile));if(Math.abs((window.pageYOffset||0)-attendu)>0.5)window.scrollTo({top:attendu,left:0,behavior:"instant"});});'
  +'window.addEventListener("scroll",function(){var y=Math.round(window.pageYOffset||0),max=Math.max(0,D.scrollHeight-window.innerHeight);'
  +'if(attendu>=0&&(Math.abs(y-attendu)<=1||(attendu>max&&Math.abs(y-max)<=1)))return;attendu=-1;'
  +'try{parent.postMessage({lvPageY:y},"*");}catch(e){}},{passive:true});'
  +'window.addEventListener("resize",dit);setInterval(dit,700);'
  +'function suit(){var m=document.getElementById("lv-mesure");if(window.ResizeObserver&&m){new ResizeObserver(dit).observe(m);}dit();}'
  +'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",suit);else suit();'
  +'})();</scr'+'ipt>';
function pageCadre(code,liens){
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
    +'<meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<style>html,body{margin:0;padding:0;background:#000;color:#fff;'
    +'font-family:Georgia,serif}*{box-sizing:border-box}'
    /* ── L'ASCENSEUR DU CADRE PORTE L'ACCENT DU SITE ──
       La feuille de style du site n'atteint pas le document du cadre : on lui
       pose les mêmes règles qu'aux pages (filet mince à l'accent, fond
       transparent) et un color-scheme sombre pour ce que le navigateur
       dessine de lui-même. */
    +'html{color-scheme:dark}'
    +'*{scrollbar-width:thin;scrollbar-color:rgba(230,208,160,.35) transparent}'
    +'::-webkit-scrollbar{width:10px;height:10px}'
    +'::-webkit-scrollbar-track{background:transparent}'
    +'::-webkit-scrollbar-thumb{background:rgba(230,208,160,.35);background-clip:content-box;border:3px solid transparent;border-radius:99px}'
    +'::-webkit-scrollbar-thumb:hover{background:rgba(230,208,160,.6);background-clip:content-box;border:3px solid transparent}'
    /* le texte reste sélectionnable au doigt : sur mobile, la copie par
       appui long reste possible */
    +'body{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}'
    /* L'ascenseur est fermé d'office : il se rouvre dès que le contenu
       dépasse l'écran (voir plus bas). Ouvert pour un écart de quelques
       pixels, il volerait sous Windows quinze pixels de largeur. */
    +'html{overflow:hidden}'
    /* ── LE DÉFILEMENT RESTE DANS LE CADRE (ordinateur) ──
       Arrivé au bout du contenu, le geste ne passe pas à la page autour : la
       page hôte ne bouge jamais sous la souris, et le geste suivant revient
       toujours au cadre, qui peut remonter. Sur écran tactile, c'est au
       contraire la page qui défile (ci-dessous). */
    +'html{overscroll-behavior:none}'
    /* ── SUR TÉLÉPHONE, C'EST LA PAGE QUI DÉFILE ──
       Les navigateurs de téléphone (Brave, Chrome, Safari) ne rangent leur
       barre que quand la page elle-même défile (Emmanuel : « ça marche
       quand je suis sur la Bible mais pas sur les cours »). Sur un écran
       tactile (LV_DEFILE_PAGE, posé par pages/etude.js), le cadre reste
       donc à l'écran mais ne se fait plus défiler au doigt : le geste
       passe à la page, qui porte une hauteur égale à celle du contenu et
       dit au cadre où elle en est ; le cadre défile alors à la même
       hauteur, par programme (DEFILE_PAGE, plus bas). Tout le reste du
       cadre (barres collantes, sommaire, place de lecture, liens) défile
       ainsi comme avant. */
    +(typeof LV_DEFILE_PAGE!=='undefined'&&LV_DEFILE_PAGE?'html{overflow:hidden!important;overscroll-behavior:auto!important}':'')
    /* Le contenu est enfermé dans une boîte mesurable. display:flow-root
       retient les marges de ses enfants : sans cela la boîte serait mesurée
       trop courte et le bas du contenu coupé. */
    +'#lv-mesure{display:flow-root}</style>'
    /* ── LES BONNES POLICES DÈS LE DÉPART ──
       Les polices des contenus (cours, parcours, diagrammes) sont posées en
       « swap » : le navigateur dessinerait d'abord le texte dans une police
       de secours, puis le redessinerait (Emmanuel : « on voit le procédé,
       le changement soudain »). Le contenu reste donc invisible, sous le
       cercle de chargement de la page : une fois son état et sa place rendus,
       la page lui demande de paraître (message lvPret) ; il attend alors
       les polices de ce qui est à l'écran, celles de la page où l'on
       arrive, le dit à la page (message
       lvPolices), puis charge les autres pour les pages où l'on ira. Il
       paraît de toute façon trois secondes et demie après la demande, ou
       quatre secondes après sa construction ; ses polices y sont en
       « block » (pages/etude.js), si bien qu'un texte encore sans sa police
       reste invisible au lieu de changer sous les yeux. La
       transparence laisse la mise en page et ses mesures intactes. */
    +'<style id="lv-pol">body{opacity:0!important}</style></he'+'ad><body>'
    +'<div id="lv-mesure">'+code+'</div>'
    /* le cadre dit ce qui y est sélectionné : « Demander à l'IA »
       (commun/question.js) */
    +(typeof QA_CADRE==='string'?QA_CADRE:'')
    +(liens?'<scr'+'ipt>window.LV_LIENS='+JSON.stringify(liens).replace(/</g,'\\u003c')+';</scr'+'ipt>':'')
    +'<scr'+'ipt>(function(){'
    /* ── LA HAUTEUR EST CELLE DU DERNIER PIXEL VISIBLE ──
       Ni la hauteur de la page du cadre (elle ne descend jamais sous celle
       du cadre, donc ne ferait que grandir), ni la boîte du contenu (une
       marge basse y compterait comme une bande noire). La mesure descend
       l'arbre des éléments et retient le bord bas le plus loin. Elle emporte
       la limite de ce qu'on voit : un élément qui coupe ce qui dépasse (une
       section repliée) devient la nouvelle limite pour ses descendants, et un
       sous-arbre masqué sort du compte. Le chiffre retenu est le dernier
       pixel vu. */
    +'var w=document.getElementById("lv-mesure"),dernier=-1;'
    +'function scrute(e,coupe){var cs=getComputedStyle(e);'
    +'if(cs.display==="none"||cs.visibility==="hidden")return 0;'
    +'var r=e.getBoundingClientRect(),b=Math.min(r.bottom,coupe),m=0,i,v,k;'
    +'if(r.width||r.height)m=b;'
    +'if(cs.overflowY!=="visible"&&r.bottom<coupe)coupe=r.bottom;'
    +'k=e.children;for(i=0;i<k.length;i++){v=scrute(k[i],coupe);if(v>m)m=v;}'
    +'return m;}'
    /* Le bord bas se compte depuis le haut de la boîte elle-même, et non par
       le défilement de la fenêtre : la mesure reste juste même prise pendant
       un rebond en fin de défilement, où la place du défilement et celle des
       éléments ne s'accordent pas toujours. */
    +'function bas(){var m=0,k=w.children,i,v,c=1/0;'
    +'for(i=0;i<k.length;i++){v=scrute(k[i],c);if(v>m)m=v;}'
    +'return m?m-w.getBoundingClientRect().top:0;}'
    +'function h(){if(!w)return;var n=Math.ceil(bas());'
    +'if(n<=0)n=Math.ceil(Math.max(w.getBoundingClientRect().height,w.scrollHeight));'
    /* Le recensement des éléments collants est demandé à chaque mesure, même
       sans changement de hauteur : une barre de sélection qui apparaît décale
       l'accroche des titres sans rien changer à la hauteur. */
    +'planRecense();'
    +'if(n===dernier)return;dernier=n;'
    /* La boîte est taillée à cette hauteur : sans cela une marge basse rendrait
       la page du cadre défilable de quelques pixels, et le contenu glisserait
       sous le doigt sans raison visible. La mesure est prise à l'écran, déjà
       agrandie par le zoom que le site pose sur ordinateur (cours, parcours,
       diagrammes), alors que la hauteur écrite l'est encore une fois par ce
       zoom : elle est donc ramenée à l'échelle de la page, sans quoi un vide
       grandissait sous la fin de chaque leçon. */
    +'var z=w.offsetHeight?w.getBoundingClientRect().height/w.offsetHeight:1;if(!(z>0.2&&z<5))z=1;'
    +'w.style.height=Math.ceil(n/z)+"px";'
    /* ── QUI DÉFILE, ET QUAND ──
       Le cadre fait l'écran : quand le contenu le dépasse, c'est lui qui
       défile. Il le voit seul en comparant la hauteur mesurée à celle de sa
       fenêtre. */
    +'document.documentElement.style.overflow=(n>window.innerHeight+1)?"auto":"hidden";'
    /* ── LE CONTENU QUI RACCOURCIT RAMÈNE LA LECTURE ──
       Un thème replié tout en bas raccourcit la page pendant qu'on s'y trouve :
       si le navigateur laisse la lecture plus bas que la nouvelle fin (Safari
       sur iPhone), elle y est ramenée, pour que le défilement reste libre. */
    +'var fin=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);'
    +'if((window.pageYOffset||0)>fin+1)window.scrollTo(0,fin);}'
    /* ── CE QUI COLLE EN HAUT SUIT LA LECTURE ──
       Le cadre recense ses éléments « collants » ; celui qui est passé
       au-dessus du haut de l'écran glisse jusque-là par une translation
       (fluide, sans refaire la mise en page), sans sortir de son bloc. */
    +'var vueHaut=0,collants=[],attente=0;'
    /* Chaque recensement remet à zéro les translations qu'il a posées avant de
       refaire sa liste : un titre qui ne colle plus (section repliée)
       retrouve sa place au lieu de rester figé plus bas. */
    /* Le recensement lit le style calculé de chaque élément du contenu : sur
       un grand contenu (le parcours d'Étude, un long cours) et un téléphone,
       c'est un vrai temps d'arrêt. Il ne se refait donc que si le contenu a
       changé (éléments ajoutés ou retirés, classes, sections ouvertes) ; une
       simple hauteur qui bouge (polices qui arrivent) relit seulement l'accroche
       des titres collants déjà connus (une barre de sélection qui paraît la
       déplace) et les recale. Les translations que pose le cadre lui-même, et la
       hauteur qu'il donne à la boîte, ne comptent pas comme un changement. */
    +'var change=true;try{new MutationObserver(function(rs){for(var k=0;k<rs.length;k++){var r=rs[k];'
    +'if(r.type==="attributes"&&r.attributeName==="style"&&(r.target===w||r.target.__lvColle))continue;change=true;return;}})'
    +'.observe(w,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style","open","hidden"]});}catch(_){}'
    +'function recense(){var j,v;if(!change){for(j=0;j<collants.length;j++){v=parseFloat(getComputedStyle(collants[j].e).top);if(v===v)collants[j].t=v;}colle();return;}'
    +'change=false;for(j=0;j<collants.length;j++){'
    +'collants[j].e.style.transform="";collants[j].d=0;}'
    +'collants=[];var l=w.getElementsByTagName("*"),i,cs,t;'
    +'for(i=0;i<l.length;i++){cs=getComputedStyle(l[i]);'
    +'if(cs.position==="sticky"){t=parseFloat(cs.top);'
    +'if(t===t){l[i].__lvColle=1;collants.push({e:l[i],t:t,d:0});}}}'
    +'colle();}'
    /* Le recensement se refait après chaque ouverture ou repli de section. Le
       délai laisse l'animation finir et ramène une cascade de mesures à un
       seul parcours. */
    +'function planRecense(){clearTimeout(attente);attente=setTimeout(recense,180);}'
    /* La position naturelle se retrouve en retirant la translation déjà posée :
       une translation ne change rien à la mise en page, le bloc parent garde
       donc sa vraie boîte et sert de butée basse. */
    +'function colle(){var i,s,e,p,r,pr,nat,d,max;'
    +'for(i=0;i<collants.length;i++){s=collants[i];e=s.e;p=e.parentElement;'
    +'if(!p)continue;r=e.getBoundingClientRect();nat=r.top-s.d;'
    +'pr=p.getBoundingClientRect();d=vueHaut+s.t-nat;if(d<0)d=0;'
    +'max=pr.bottom-nat-r.height;if(max<0)max=0;if(d>max)d=max;'
    +'if(d!==s.d){s.d=d;e.style.transform=d?("translateY("+d+"px)"):"";}}}'
    /* ── LA PLACE OÙ L'ON EN ÉTAIT ──
       En plein écran, le cadre défile : lui seul sait où le lecteur s'est
       arrêté. Il le dit à la page, qui le garde et le lui rend à la
       réouverture. Plusieurs tentatives, car le contenu s'installe (polices,
       images, sections) après les premières images. */
    /* ── LA PLACE SE RETROUVE SUR UN AUTRE ÉCRAN (Emmanuel : « harmonise ça
       entre mobile et pc ») ──
       Un nombre de pixels ne vaut que pour une même largeur d'écran. Le cadre
       retient donc aussi un repère : l'élément qui passe vers le tiers de
       l'écran (hors barres collantes), désigné par son chemin dans le
       contenu, et la fraction de lui-même qui s'y trouve. Même largeur : le
       chiffre sert tel quel ; autre largeur : on ramène le repère au même
       endroit de l'écran. */
    +'var posVoulue=-1,posInfo=null,posDit=0;'
    +'function chemin(e){var p=[];while(e&&e!==w){var q=e.parentElement;if(!q)return null;p.unshift(Array.prototype.indexOf.call(q.children,e));e=q;}return e===w?p:null;}'
    +'function suit(p){var e=w,i;for(i=0;i<p.length;i++){e=e.children[p[i]];if(!e)return null;}return e;}'
    +'function colleDedans(e){while(e&&e!==w){var s=getComputedStyle(e).position;if(s==="sticky"||s==="fixed")return true;e=e.parentElement;}return false;}'
    +'function repere(){var H=window.innerHeight,X=window.innerWidth/2,f=[.3,.45,.6,.2],i,y,e,r,p;'
    +'for(i=0;i<f.length;i++){y=H*f[i];e=document.elementFromPoint(X,y);'
    +'if(!e||e===w||!w.contains(e)||colleDedans(e))continue;'
    +'r=e.getBoundingClientRect();if(r.height<1)continue;p=chemin(e);if(!p)continue;'
    +'return {p:p,f:(y-r.top)/r.height,v:f[i]};}return null;}'
    +'function ditPos(){posDit=0;var y=Math.round(window.pageYOffset||document.documentElement.scrollTop||0),a=null;'
    +'try{a=repere();}catch(e){}'
    +'try{parent.postMessage({lvPos:y,lvPosInfo:{y:y,l:window.innerWidth,h:document.documentElement.scrollHeight,a:a}},"*");}catch(e){}}'
    +'function planPos(){if(posDit)return;posDit=setTimeout(ditPos,220);}'
    +'window.addEventListener("scroll",planPos,{passive:true});'
    /* ── LE GESTE DU LECTEUR CLÔT LA REPRISE ──
       La place est reposée plusieurs fois, le temps que le contenu s'installe.
       Le premier geste du lecteur (molette, doigt, clavier) y met fin : c'est
       lui qui mène, sans être ramené en arrière. */
    +'var posGeste=0;'
    +'function siGeste(){posGeste=1;}'
    +'window.addEventListener("wheel",siGeste,{passive:true});'
    +'window.addEventListener("touchstart",siGeste,{passive:true});'
    +'window.addEventListener("keydown",siGeste);'
    +'function cible(){var i=posInfo;if(!i||!(i.l>0)||Math.abs(i.l-window.innerWidth)<=2)return posVoulue;'
    +'if(i.a&&i.a.p){var e=suit(i.a.p);if(e){var r=e.getBoundingClientRect();'
    +'if(r.height>0)return (window.pageYOffset||0)+r.top+i.a.f*r.height-i.a.v*window.innerHeight;}}'
    +'if(i.h>0)return i.y/i.h*document.documentElement.scrollHeight;return posVoulue;}'
    +'function reposeToi(){if(posGeste||posVoulue<0)return;var m=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);'
    +'window.scrollTo(0,Math.max(0,Math.min(Math.round(cible()),m)));}'
    +'window.addEventListener("message",function(e){var d=e.data;if(!d)return;'
    +'if(typeof d.lvRevoir==="number"){posVoulue=d.lvRevoir;posInfo=d.lvRevoirInfo||null;reposeToi();'
    +'setTimeout(reposeToi,150);setTimeout(reposeToi,500);setTimeout(reposeToi,1200);}'
    /* la page demande d'aller à un endroit précis (un lien venu d'un autre
       cours) : la place gardée cède, et un lien interne passe par le même
       chemin qu'un toucher, si bien que le moteur du cours change de page */
    +'if(typeof d.lvVa==="string"&&d.lvVa){posGeste=1;'
    +'if(!document.getElementById(d.lvVa))return;'
    +'var va=document.createElement("a");va.href="#"+d.lvVa;va.style.display="none";w.appendChild(va);va.click();va.remove();}'
    +'});'
    /* ── LES LIENS INTERNES DU CONTENU RESTENT CHEZ LUI ──
       Le cadre est écrit par srcdoc : son adresse de base est celle de la
       page, si bien qu'un lien « #ch13 » chargerait la page hôte dans le
       cadre à la place du contenu. Ces liens sont donc pris au clic : on
       cherche la cible dans le contenu et on l'amène en haut. Si le cadre
       défile, c'est lui qui bouge ; sinon il demande à la page de porter la
       lecture à la bonne hauteur. */
    /* ── UN LIEN OUVERT DANS UN NOUVEL ONGLET MÈNE AU BON ENDROIT ──
       Écrit pour le cadre, un lien (« #d2 », « 01-la-revelation.html#d2 »,
       « #sujet:… ») ne veut rien dire hors de lui : un nouvel onglet
       tomberait sur une page vide ou sur le haut d'Étude. Au moment où un
       nouvel onglet peut être demandé (clic droit, appui long, clic du
       milieu, Ctrl ou Cmd), le lien prend le temps du geste sa vraie
       adresse sur le site (LV_LIENS), puis retrouve la sienne dès le geste
       suivant : le clic ordinaire et le moteur du contenu ne voient jamais
       que l'adresse d'origine. */
    +'var LVL=window.LV_LIENS||null,lvMis=[],lvTouche=0;'
    +'function absolu(h){if(!LVL)return "";'
    +'var m=/^([A-Za-z0-9][A-Za-z0-9._-]{0,120}\\.html)(?:#([A-Za-z0-9_-]{1,80}))?$/.exec(h);'
    +'if(m)return LVL.cours?LVL.cours+encodeURIComponent(m[1])+(m[2]?"/"+m[2]:""):"";'
    +'m=/^#sujet:([A-Za-z0-9._-]{1,120})$/.exec(h);if(m)return LVL.sujet?LVL.sujet+m[1]:"";'
    +'if(h.charAt(0)==="#"&&h.length>1&&LVL.ici)return LVL.ici+(LVL.ancres&&/^#[A-Za-z0-9_-]{1,80}$/.test(h)?"/"+h.slice(1):"");'
    +'return "";}'
    +'function lvRend(){var a;while((a=lvMis.pop())){if(a.hasAttribute("data-lv-h")){a.setAttribute("href",a.getAttribute("data-lv-h"));a.removeAttribute("data-lv-h");}}}'
    +'function lvPrete(t){var a=t&&t.closest?t.closest("a[href]"):null;if(!a||a.hasAttribute("data-lv-h"))return;'
    +'var h=a.getAttribute("href")||"",u=absolu(h);if(!u)return;a.setAttribute("data-lv-h",h);a.setAttribute("href",u);lvMis.push(a);}'
    +'document.addEventListener("pointerdown",function(e){lvRend();if(e.button===1||e.ctrlKey||e.metaKey||e.shiftKey)lvPrete(e.target);},true);'
    +'document.addEventListener("contextmenu",function(e){lvPrete(e.target);},true);'
    +'document.addEventListener("touchstart",function(e){clearTimeout(lvTouche);var t=e.target;lvTouche=setTimeout(function(){lvPrete(t);},300);},{capture:true,passive:true});'
    +'["touchend","touchmove"].forEach(function(n){document.addEventListener(n,function(){clearTimeout(lvTouche);},{capture:true,passive:true});});'
    +'document.addEventListener("keydown",lvRend,true);'
    +'document.addEventListener("click",function(e){if(e.button||e.metaKey||e.ctrlKey||e.shiftKey)setTimeout(lvRend,60);else lvRend();},true);'
    +'document.addEventListener("auxclick",function(){setTimeout(lvRend,60);},true);'
    +'document.addEventListener("click",function(e){'
    +'if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;'
    +'var a=e.target&&e.target.closest?e.target.closest("a"):null;if(!a)return;'
    +'var h=a.getAttribute("href")||"";'
    /* un lien vers un autre fichier de cours (« 01-la-revelation.html#d2 »)
       ne peut pas s'ouvrir dans le cadre : il demande à la page d'ouvrir ce
       cours à cet endroit (message lvCours, voir pages/etude.js) */
    +'var fc=/^([A-Za-z0-9][A-Za-z0-9._-]{0,120}\\.html)(?:#([A-Za-z0-9_-]{1,80}))?$/.exec(h);'
    +'if(fc){e.preventDefault();try{parent.postMessage({lvCours:fc[1],lvCoursAncre:fc[2]||""},"*");}catch(e3){}return;}'
    /* un lien en attente (« #sujet:revelation.dei-verbum ») vise un sujet du
       parcours dont le cours n'est peut-être pas encore écrit : la page
       l'ouvre s'il existe, ou le dit */
    +'var su=/^#sujet:([A-Za-z0-9._-]{1,120})$/.exec(h);'
    +'if(su){e.preventDefault();try{parent.postMessage({lvSujet:su[1]},"*");}catch(e4){}return;}'
    +'if(h.charAt(0)!=="#"||h.length<2)return;'
    +'var id=decodeURIComponent(h.slice(1));'
    +'var c=document.getElementById(id)||document.getElementsByName(id)[0];if(!c)return;'
    +'e.preventDefault();'
    +'var libre=document.documentElement.scrollHeight>window.innerHeight+1;'
    +'if(libre){c.scrollIntoView({block:"start"});}'
    +'else{try{parent.postMessage({lvAncre:Math.round(c.getBoundingClientRect().top+(window.pageYOffset||0))},"*");}catch(e2){}}'
    +'},false);'
    +'window.addEventListener("load",function(){h();recense();});'
    /* la fenêtre du cadre change de taille au passage en plein écran comme à
       la rotation de l'appareil : on remesure, et le défilement se rouvre ou
       se referme selon ce que le contenu demande */
    +'window.addEventListener("resize",function(){h();planRecense();});'
    +'setTimeout(h,120);setTimeout(h,600);setTimeout(recense,700);'
    /* ── QUI SURVEILLE QUOI ──
       La boîte est fermée à la hauteur mesurée et ne bouge plus : on surveille
       donc les éléments qu'elle contient, eux qui grandissent et rétrécissent. */
    +'if(window.ResizeObserver){var ro=new ResizeObserver(h),k;'
    +'for(k=0;k<w.children.length;k++)ro.observe(w.children[k]);'
    +'if(!w.children.length)ro.observe(w);}'
    /* ── LA COPIE PASSE PAR LA PAGE ──
       En bac à sable sans allow-same-origin, le cadre est d'origine opaque :
       le navigateur lui refuse le presse-papier sans le dire. On intercepte
       l'appel et la page, qui en a le droit, fait le travail. La tentative
       directe est gardée : là où elle passe, elle passe. */
    +'function relais(t){try{parent.postMessage({lvCopie:String(t)},"*");}catch(e){}}'
    /* ── LA COPIE SE FAIT SUR PLACE, DANS LE GESTE, ET PAR LA PAGE ──
       Le relais arrive par message, donc après le geste : certains navigateurs
       (Brave) refusent alors le presse-papier à la page. On copie donc aussi
       ici même, pendant le clic, par la vieille commande de copie, qui n'a
       besoin que du geste.
       Les deux sont tentées à chaque fois : la vieille commande répond
       « réussi » même quand l'écriture a été bloquée dans un cadre en bac à
       sable, sa réponse ne peut donc pas décider du relais. Deux écritures du
       même texte ne coûtent rien. */
    /* ── OÙ SE POSE LE CHAMP DE COPIE ──
       À la hauteur du doigt : sélectionner un champ l'amène à l'écran, et un
       champ posé ailleurs ferait sauter la lecture à chaque copie. Le focus
       est demandé sans défilement. */
    +'var lvY=0;'
    +'function lvPose(e){var y=e&&e.pageY;if(typeof y==="number"&&y>=0)lvY=y;}'
    +'document.addEventListener("pointerdown",lvPose,true);'
    +'document.addEventListener("click",lvPose,true);'
    +'function surPlace(t){try{var z=document.createElement("textarea");z.value=String(t);'
    +'z.setAttribute("readonly","");'
    /* rendu mais invisible (masqué, rien ne serait sélectionnable) ; 16px,
       sinon iOS zoome de lui-même à la sélection */
    +'z.style.cssText="position:absolute;left:0;width:1px;height:1px;padding:0;border:0;font-size:16px;opacity:0";'
    +'z.style.top=Math.max(0,lvY-8)+"px";'
    +'document.body.appendChild(z);var ok=false;'
    +'try{try{z.focus({preventScroll:true});}catch(e2){z.focus();}'
    +'if(z.setSelectionRange)z.setSelectionRange(0,999999);'
    +'var s=window.getSelection(),r=document.createRange();r.selectNodeContents(z);'
    +'s.removeAllRanges();s.addRange(r);ok=document.execCommand("copy");'
    +'s.removeAllRanges();}catch(e){}'
    +'document.body.removeChild(z);return ok;}catch(e){return false;}}'
    +'try{var nat=(navigator.clipboard&&navigator.clipboard.writeText)?navigator.clipboard.writeText.bind(navigator.clipboard):null;'
    +'Object.defineProperty(navigator,"clipboard",{configurable:true,value:{'
    +'writeText:function(t){var v=String(t);surPlace(v);relais(v);'
    +'if(nat)return nat(v).catch(function(){return undefined;});return Promise.resolve();},'
    +'readText:function(){return Promise.reject(new Error("indisponible"));}}});}catch(e){}'
    +'})();</scr'+'ipt>'
    +(typeof LV_DEFILE_PAGE!=='undefined'&&LV_DEFILE_PAGE?DEFILE_PAGE:'')
    +'<scr'+'ipt>(function(){var D=document,fait=false;'
    +'function reste(){try{D.fonts.forEach(function(f){if(f.status==="unloaded")f.load().catch(function(){});});}catch(e){}}'
    +'function montre(){if(fait)return;fait=true;var s=D.getElementById("lv-pol");if(s)s.parentNode.removeChild(s);'
    +'try{parent.postMessage({lvPolices:1},"*");}catch(e){}setTimeout(reste,50);}'
    +'function rf(f){requestAnimationFrame(function(){requestAnimationFrame(f);});}'
    +'function verifie(){if(fait)return;setTimeout(montre,3500);rf(function(){try{void D.body.offsetHeight;}catch(e){}'
    +'if(!D.fonts||!D.fonts.ready){montre();return;}D.fonts.ready.then(function(){rf(montre);},montre);});}'
    /* la page demande à paraître une fois l'état et la place rendus
       (lvPret) ; un contenu sans moteur paraît dès qu'il est construit */
    +'window.addEventListener("message",function(e){if(e.source===parent&&e.data&&e.data.lvPret)verifie();});'
    +'function attends(){setTimeout(montre,4000);}'
    +'if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",attends);else attends();'
    +'})();</scr'+'ipt>'
    /* Balise fermante coupée en deux : la fabrication injecte son script sur
       la première balise de fermeture du corps qu'elle trouve dans le
       fichier, et tomberait sinon au milieu de cette chaîne. Elle reste
       coupée, et cette balise ne s'écrit en clair nulle part avant la vraie,
       en fin de page, commentaires compris. */
    +'</bo'+'dy></html>';
}

/* ════════════════════════════════════════════════════════════════════
   LE BANDEAU REPLIÉ DERRIÈRE TROIS POINTS
   En plein écran, dans Étude, le bandeau crème (retour,
   Bible, question à l'IA) se tient replié : seuls trois petits points
   restent à l'écran (choix d'Emmanuel). Les toucher déroule les boutons et
   les points s'effacent ; sans geste dans le bandeau, il se replie de
   lui-même après quelques secondes, et les points reviennent. Le pointeur posé dessus, ou le clavier dedans, le garde ouvert.
   Les deux mouvements sont animés par habillage/commun.css (.lv-repli).
   ════════════════════════════════════════════════════════════════════ */
function lvRepliBandeau(g){
  if(!g||g._repli)return;
  g._repli=true;
  const ATTENTE=4000;
  const corps=document.createElement('div');
  corps.className='lv-repli-corps';
  while(g.firstChild)corps.appendChild(g.firstChild);
  const pts=document.createElement('button');
  pts.type='button'; pts.className='res-plein-x lv-repli-pts';
  pts.setAttribute('aria-label','Afficher les boutons'); pts.setAttribute('aria-expanded','false');
  pts.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  g.appendChild(pts); g.appendChild(corps);
  g.classList.add('lv-repli');
  /* fermé, les boutons ne se prennent pas au clavier */
  const accessibles=o=>corps.querySelectorAll('button').forEach(b=>{if(o)b.removeAttribute('tabindex');else b.tabIndex=-1;});
  accessibles(false);
  /* la souris posée sur le bandeau le garde ouvert ; au doigt, :hover
     resterait accroché après un toucher, d'où ce drapeau */
  let minuteur=0,survol=false;
  g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')survol=true;});
  const ouvert=()=>g.classList.contains('ouvert');
  function ferme(){
    clearTimeout(minuteur);
    const garde=corps.contains(document.activeElement);
    g.classList.remove('ouvert');
    corps.style.maxWidth='';
    pts.setAttribute('aria-expanded','false'); pts.setAttribute('aria-label','Afficher les boutons');
    pts.removeAttribute('tabindex');
    accessibles(false);
    if(garde)try{pts.focus({preventScroll:true});}catch(_){}
  }
  function arme(){
    clearTimeout(minuteur);
    minuteur=setTimeout(()=>{
      if(survol)arme(); else ferme();
    },ATTENTE);
  }
  function ouvre(){
    const garde=document.activeElement===pts;
    g.classList.add('ouvert');
    /* la largeur exacte des boutons : la bande s'arrête pile sur eux */
    corps.style.maxWidth=corps.scrollWidth+'px';
    pts.setAttribute('aria-expanded','true');
    /* déroulé, les trois points s'effacent : le bandeau ne garde que ses boutons */
    pts.tabIndex=-1;
    accessibles(true);
    if(garde)try{corps.querySelector('button').focus({preventScroll:true});}catch(_){}
    arme();
  }
  pts.addEventListener('click',()=>{if(!ouvert())ouvre();});
  /* tout geste dans le bandeau ouvert relance l'attente */
  ['pointerdown','keydown','focusin'].forEach(t=>g.addEventListener(t,()=>{if(ouvert())arme();},{passive:true}));
  g.addEventListener('pointerleave',()=>{survol=false;if(ouvert())arme();});
  return {ouvre:ouvre,ferme:ferme};
}
