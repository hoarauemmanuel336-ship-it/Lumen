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
     rouvre le dernier cours ouvert (message lvReprise, voir reprise). Le script passe en tête du
     document, avant le moteur du parcours, pour entendre ces messages le
     premier. Le fichier du parcours reste tel quel. */
  const REPLI_BLOCS='<scr'+'ipt>'+String.raw`(function(){
var OUV={},PRET=false,REP=null;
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
+'@media (max-width:640px){#w .lv-bk{gap:7px}#w .lv-bki{gap:3px;font-size:11px}#w .lv-bki svg{width:13px;height:13px}}'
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
if(!document.querySelector('#w .lv-ong')){var O=document.createElement('div');O.className='lv-ong';O.setAttribute('role','tablist');O.innerHTML='<a class="on" role="tab" aria-selected="true">Cours</a><a href="#" role="tab" aria-selected="false" class="lv-ong-v">Vues d’ensemble</a>';L[0].h.parentNode.insertBefore(O,L[0].h);O.querySelector('.lv-ong-v').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(MODE!=='vues')try{parent.postMessage({lvVues:1},'*');}catch(_){}},true);O.querySelector('a').addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(MODE==='vues')try{parent.postMessage({lvOngletCours:1},'*');}catch(_){}},true);}
if(!document.querySelector('#w .lv-rep')){var R=document.createElement('a');R.className='lv-rep';R.href='#';R.hidden=true;R.innerHTML='<span class="lv-rep-l">Reprendre</span><span class="lv-rep-t"></span><span class="lv-rep-v"></span>';L[0].h.parentNode.insertBefore(R,L[0].h);R.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();if(REP)try{parent.postMessage({lvCours:REP.f},'*');}catch(_){}},true);}
/* les titres des grandes parties se posent en dernier, collés à leur premier bloc, sous les onglets et « Reprendre » */
if(!document.querySelector('#w>.lv-dv'))DIVS.forEach(function(d,k){var b=L[d.n];if(!b)return;var e=document.createElement('div');e.innerHTML=enteteDiv(d,k);e=e.firstChild;b.h.parentNode.insertBefore(e,b.h);if(seulBloc(k))b.h.classList.add('lv-seul');});
ajusteDivsBientot();
[].forEach.call(document.querySelectorAll('#w .th-h,#w>.bnr'),function(e){e.removeAttribute('role');e.removeAttribute('tabindex');});
PRET=true;applique();montreReprise();poseMode();return true;}
function montreReprise(){var R=document.querySelector('#w .lv-rep');if(!R)return;R.hidden=!REP;if(REP)R.querySelector('.lv-rep-t').textContent=REP.t;}
function ouvreVers(el){if(!el)return;var L=blocs(),ch=false;L.forEach(function(b,i){if(b.h===el||b.c.some(function(c){return c===el||c.contains(el);})){if(!OUV[i]){OUV[i]=true;ch=true;}}});if(ch){applique();envoie();}}
/* un clic sur l'en-tête d'un bloc l'ouvre ou le ferme */
document.addEventListener('click',function(ev){var h=ev.target.closest&&ev.target.closest('#w .bh.lv-b');if(!h||h.closest('.lv-vv'))return;
ev.stopPropagation();ev.preventDefault();finit();var L2=blocs(),cible=-1,avant=false;for(var j=0;j<L2.length;j++)if(L2[j].h===h){cible=j;avant=!!OUV[j];
OUV[j]=!OUV[j];}
applique();if(cible>=0&&!!OUV[cible]!==avant)anime(L2[cible],!!OUV[cible]);envoie();},true);
document.addEventListener('keydown',function(ev){if(ev.key!=='Enter'&&ev.key!==' ')return;var h=ev.target.closest&&ev.target.closest('#w .bh.lv-b');if(!h||h.closest('.lv-vv'))return;ev.stopPropagation();ev.preventDefault();h.click();},true);
/* la flèche « tout ouvrir ou tout replier » du parcours n'ouvre et ne replie que les blocs : le moteur ne la voit pas */
function tout(ev){var b=ev.target.closest&&ev.target.closest('#w .glb');if(!b)return;if(ev.type==='keydown'&&ev.key!=='Enter'&&ev.key!==' ')return;if(MODE==='vues'){toutV(b,ev);return;}ev.stopPropagation();ev.preventDefault();finit();var ouvrir=!b.classList.contains('up');blocs().forEach(function(x,i){OUV[i]=ouvrir;});applique();envoie();}
/* la flèche pointe vers le haut quand un bloc de l'onglet affiché est ouvert */
function fleche(){var g=document.querySelector('#w .glb');if(!g)return;var O=MODE==='vues'?OUVV:OUV;g.classList.toggle('up',Object.keys(O).some(function(k){return O[k];}));}
/* le moteur du parcours ne reçoit pas les touchers qui déplieraient un thème ou la bannière : seul le bouton du cours (ou la caméra) agit dans l'en-tête d'un thème */
document.addEventListener('click',function(ev){var t=ev.target;if(t&&t.nodeType!==1)t=t.parentElement;if(!t||!t.closest||t.closest('.lv-cours'))return;
if(t.closest('#w .th-h')||t.closest('#w>.bnr')){ev.stopPropagation();ev.preventDefault();}},true);
document.addEventListener('click',tout,true);document.addEventListener('keydown',tout,true);
/* un lien interne vers un thème ou un sujet ouvre d'abord son bloc */
document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(!a)return;try{ouvreVers(document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))));}catch(_){}},true);
window.addEventListener('message',function(ev){var d=ev.data;if(ev.source!==parent||!d||typeof d!=='object')return;
if(Array.isArray(d.lvBlocsOuverts)){OUV={};d.lvBlocsOuverts.forEach(function(i){if(typeof i==='number')OUV[i]=true;});if(PRET)applique();}
if(typeof d.lvVa==='string'){ouvreVers(document.getElementById(d.lvVa));}
if(typeof d.lvMode==='string'){MODE=d.lvMode==='vues'?'vues':'cours';if(PRET)poseMode();}
if('lvReprise' in d){var x=d.lvReprise;REP=x&&typeof x.f==='string'&&typeof x.t==='string'?{f:x.f,t:x.t}:null;montreReprise();}
if(Array.isArray(d.lvVuesDonnees))nouvellesVues(d.lvVuesDonnees);});
/* ── LES VUES D'ENSEMBLE, DANS LE PARCOURS MÊME ──
   L'onglet « Vues d'ensemble » est le même parcours avec d'autres contenus (Emmanuel : « c'est censé être le même genre de parcours sauf que le contenu et la nature change ») : mêmes blocs, mêmes thèmes, dessinés avec les classes du moteur, donc à la même taille et à la même place, sans « + » ni explication qui se déplie, comme dans l'onglet « Cours ». Les thèmes ne se déplient pas (Emmanuel : « supprime le fait de déplier les thèmes ») : un thème dont une vue est faite porte une caméra, et toucher la caméra ouvre la page de ses vues (lvVueTheme), comme le mortier ouvre le choix des cours. Le catalogue (parcours/diagrammes.json) arrive avec le script, et le catalogue plus récent du coffre le remplace quand il arrive (lvVuesDonnees, voir LES DONNÉES D'ÉTUDE). Les clics des vues s'arrêtent à elles : le moteur du parcours ne les voit pas. */
var VUES=__LV_VUES__,MODE='cours',VV=null,OUVV={},SOUS0=null;
var IC_CAM='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="6.5" width="12.7" height="11" rx="1.6"/><path d="M15.5 10.4l5.7-3.2v9.6l-5.7-3.2z"/></svg>';
var cssV='html.lv-vues #w>.bh,html.lv-vues #w>.th,html.lv-vues #w>.xw,html.lv-vues #w>.lv-env,html.lv-vues #w>.lv-fin,html.lv-vues #w>.lv-rep,html.lv-vues #w>.lv-dv{display:none!important}'
+'#w>.lv-vv{display:none}html.lv-vues #w>.lv-vv{display:block}'
+'#w .lv-vv .lv-cam{cursor:pointer}'
+'#w .lv-vv .th-h{cursor:default}';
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
var dit=S.slice(1).map(function(e){return e.nom+(e.e==='fait'?' : faits':e.e==='avenir'?' : à venir':' : '+e.n+' thème'+(e.n>1?'s':'')+' sur '+e.L);}).join(', ');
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
var dit=S.slice(1).map(function(e){return e.nom+(e.e==='fait'?' : fait':e.e==='avenir'?' : à venir':' : '+e.n+' vue'+(e.n>1?'s':'')+' sur '+e.P);}).join(', ');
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
function blocsV(){if(!VV)return [];return [].map.call(VV.querySelectorAll('.bh.lv-b'),function(hh){var i=hh.getAttribute('data-vb');return {h:hh,c:[].slice.call(VV.querySelectorAll('[data-vi="'+i+'"]'))};});}
function appliqueV(){blocsV().forEach(function(b,i){var o=!!OUVV[i];b.h.classList.toggle('lv-o',o);b.h.setAttribute('aria-expanded',o?'true':'false');b.c.forEach(function(e,k){e.classList.toggle('lv-cache',!o);e.classList.toggle('lv-dt',k===b.c.length-1);});});fleche();}
function clicV(ev){var t=ev.target;if(t&&t.nodeType!==1)t=t.parentElement;if(!t)return;ev.stopPropagation();var x;
if(t.closest('.xw'))return;
if((x=t.closest('.bh.lv-b'))){var i=+x.getAttribute('data-vb'),B=blocsV()[i];
finit();OUVV[i]=!OUVV[i];appliqueV();anime(B,!!OUVV[i]);return;}
if((x=t.closest('.lv-cam'))){var th2=x.closest('.th');try{parent.postMessage({lvVueTheme:th2.getAttribute('data-vt')},'*');}catch(_){}return;}}
function toutV(b,ev){ev.stopPropagation();ev.preventDefault();construitV();finit();var ouvrir=!b.classList.contains('up');blocsV().forEach(function(x,i){OUVV[i]=ouvrir;});appliqueV();}
function poseMode(){var W=document.querySelector('#w');if(!W)return;var v=MODE==='vues';if(v&&!construitV())return;
document.documentElement.classList.toggle('lv-vues',v);
var O=W.querySelector('.lv-ong');if(O){var A=O.querySelectorAll('a');A[0].classList.toggle('on',!v);A[0].setAttribute('aria-selected',v?'false':'true');A[0].setAttribute('href','#');A[1].classList.toggle('on',v);A[1].setAttribute('aria-selected',v?'true':'false');}
var S=document.querySelector('.bnr-s');if(S){if(SOUS0===null)SOUS0=S.textContent;S.textContent=v?'Un diagramme et une vidéo pour saisir chaque thème d’un regard':SOUS0;}fleche();ajusteDivsBientot();}
if(!prepare()){var o=new MutationObserver(function(){if(prepare())o.disconnect();});o.observe(document.documentElement,{childList:true,subtree:true});}
})();`+'</scr'+'ipt>';
