/* ── LE LECTEUR DES ESSAIS ──
   La fabrication (fabrication/essais.js) écrit déjà tout le contenu dans la
   page : les essais du bloc, la barre du haut et le sommaire. Ce script n'a
   que les gestes : passer d'un essai à l'autre, ouvrir le sommaire, garder
   la place. Il parle à Étude avec les messages des cours (lvEtat,
   lvEtatVoulu, lvVue, lvAncre : pages/etude.js), si bien que la mémoire de
   lecture, le zoom, la taille du texte et la barre du téléphone sont ceux
   des cours. */
(function(){
'use strict';
var D=document,R=D.documentElement;
var CADRE=(function(){try{return window.parent!==window}catch(e){return true}})();
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
var E_IN='cubic-bezier(.2,.7,.3,1)',E_OUT='cubic-bezier(.4,0,1,1)';
var TZ=[.85,.925,1,1.08,1.16,1.25];
/* dans Étude, la taille du texte vient d'elle ; ouverte seule sur un téléphone, la page prend celle qu'y a un cours */
var DEPART=!CADRE&&matchMedia('(max-width:720px)').matches?1:TZ.length-1,ZI=DEPART;
if(CADRE)R.classList.add('cadre');
var BAR=D.getElementById('barre'),BHP=BAR.querySelector('.bh-page span'),SO=D.getElementById('som'),VO=D.getElementById('voile');
var PAGES=[].slice.call(D.querySelectorAll('#w > .pg'));
var CUR=-1,GESTE=false,VUE=0,ANIMS=[];

function anim(e,k,o){if(!e||!e.animate)return null;if(RM){o.duration=.01;o.delay=0}
  var a=e.animate(k,o);a.onfinish=function(){a.cancel()};return a}

/* ── défilement : la fenêtre du cadre, ou la page hôte quand le cadre a toute la hauteur de son contenu ── */
function libre(){return !CADRE||R.scrollHeight>innerHeight+1}
function hautBarre(){return BAR.offsetHeight||52}
function haut(e){return e.getBoundingClientRect().top+(window.pageYOffset||0)}
function vers(y){y=Math.max(0,Math.round(y));
  if(libre())window.scrollTo(0,y);else{try{parent.postMessage({lvAncre:y},'*')}catch(e){}}}
function posLecture(){var p=PAGES[CUR];if(!p)return 0;var t=haut(p)-hautBarre(),h=p.offsetHeight||1;
  return Math.max(0,Math.min(1,((libre()?(window.pageYOffset||0):VUE)-t)/h))}

/* ── les essais ── */
function idxDe(e){while(e&&!(e.classList&&e.classList.contains('pg')))e=e.parentElement;return e?PAGES.indexOf(e):-1}
function entete(p){BHP.textContent=p.getAttribute('data-barre');
  [].forEach.call(SO.querySelectorAll('.se'),function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+p.id)})}
function montrer(i,cible,instant){
  var p=PAGES[i];if(!p)return;var q=PAGES[CUR];
  ANIMS.forEach(function(a){try{a.cancel()}catch(e){}});ANIMS=[];
  function entrer(){
    if(q&&q!==p)q.classList.remove('on');p.classList.add('on');CUR=i;entete(p);
    if(!instant){if(cible&&cible!==p)vers(haut(cible)-hautBarre()-16);else vers(0);
      try{history.replaceState(null,'','#'+(cible&&cible.id?cible.id:p.id))}catch(e){}
      var k=[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}];
      var a=anim(p,k,{duration:380,easing:E_IN});if(a)ANIMS.push(a);
      [].slice.call(p.children,0,3).forEach(function(c,j){var b=anim(c,k,{duration:380,delay:50*(j+1),easing:E_IN,fill:'backwards'});if(b)ANIMS.push(b)})}
    envoyer()}
  if(q&&q!==p&&!instant&&!RM){var s=anim(q,[{opacity:1},{opacity:0}],{duration:150,easing:E_OUT,fill:'forwards'});
    if(s){ANIMS.push(s);s.onfinish=function(){entrer();s.cancel()};return}}
  entrer()}
function aller(id,instant){var e=id&&D.getElementById(id);if(!e)return false;var i=idxDe(e);if(i<0)return false;
  var p=PAGES[i];if(i===CUR&&!instant){if(e!==p)vers(haut(e)-hautBarre()-16);else vers(0);return true}
  montrer(i,e===p?null:e,instant);return true}

/* ── le sommaire : la liste des essais du bloc, sans rien à déplier (Emmanuel : « le sommaire n'a pas besoin d'être dépliable ») ──
   Dans un cadre qui défile, il se pose sur la page à la hauteur de l'écran et la suit : un panneau fixe s'y dessine mal sur l'iPhone. */
function placerSom(){var v=[SO,VO];
  if(CADRE&&!libre()){var hs=Math.max(320,Math.min(innerHeight,(screen.availHeight||800)-120)),ts=Math.max(0,Math.min(VUE,innerHeight-hs));
    v.forEach(function(e){e.style.position=''});SO.style.top=ts+'px';SO.style.bottom='auto';SO.style.height=Math.min(hs,innerHeight)+'px';
    VO.style.top=VO.style.bottom=VO.style.height=''}
  else if(CADRE){v.forEach(function(e){e.style.position='absolute';e.style.top=(window.pageYOffset||0)+'px';e.style.bottom='auto';e.style.height=innerHeight+'px'})}
  else v.forEach(function(e){e.style.position=e.style.top=e.style.bottom=e.style.height=''})}
function ouvrirSom(){placerSom();SO.classList.add('on');VO.classList.add('on');
  var a=SO.querySelector('.se.on');if(a&&a.scrollIntoView)a.scrollIntoView({block:'nearest'})}
function fermerSom(){SO.classList.remove('on');VO.classList.remove('on')}

/* ── l'état, gardé par Étude ── */
function envoyer(){var p=PAGES[CUR];if(!CADRE||!p)return;
  try{parent.postMessage({lvEtat:{v:1,maj:0,acquis:{},page:p.id,pos:posLecture(),taille:TZ[ZI],vu:Date.now()}},'*')}catch(x){}}
var raf=0;function planPos(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(CUR>=0)envoyer()})}
function appliquer(e,cible){
  R.classList.add('inst');
  var z=e?TZ.indexOf(+e.taille):-1;ZI=z>=0?z:DEPART;R.style.setProperty('--z',TZ[ZI]);
  if(!(cible&&aller(cible,true))&&!(e&&e.page&&aller(e.page,true)))montrer(CUR>=0?CUR:0,null,true);
  requestAnimationFrame(function(){requestAnimationFrame(function(){R.classList.remove('inst')})})}

/* ── écouteurs ── */
D.addEventListener('click',function(e){
  var t=e.target;if(!t.closest||e.defaultPrevented)return;
  /* « Tous les essais » : Étude revient à la liste ; ouverte seule, la page y mène par son lien */
  var tous=t.closest('.tous');
  if(tous){if(CADRE&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.button){e.preventDefault();try{parent.postMessage({lvEssais:1},'*')}catch(x){}}return}
  var a=t.closest('a[href^="#"]');
  if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.button){var id=decodeURIComponent(a.getAttribute('href').slice(1));
    if(idxDe(D.getElementById(id))>=0){e.preventDefault();GESTE=true;if(SO.contains(a))fermerSom();aller(id)}return}
  if(t.closest('.bh-som'))ouvrirSom();else if(t.closest('.som-x'))fermerSom()});
VO.addEventListener('pointerdown',function(e){if(e.button)return;e.preventDefault();fermerSom()});
VO.addEventListener('click',fermerSom);
VO.addEventListener('touchmove',function(e){e.preventDefault()},{passive:false});
VO.addEventListener('wheel',function(e){e.preventDefault()},{passive:false});
D.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&SO.classList.contains('on')){fermerSom();return}
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||SO.classList.contains('on'))return;
  if(e.key==='ArrowRight'&&CUR<PAGES.length-1){GESTE=true;montrer(CUR+1)}
  else if(e.key==='ArrowLeft'&&CUR>0){GESTE=true;montrer(CUR-1)}});
D.addEventListener('touchstart',function(){},{passive:true});
window.addEventListener('scroll',function(){planPos();if(CADRE&&SO.classList.contains('on'))placerSom()},{passive:true});
window.addEventListener('resize',function(){planPos();if(SO.classList.contains('on'))placerSom()});
['wheel','touchmove'].forEach(function(k){window.addEventListener(k,function(){GESTE=true},{passive:true})});
D.addEventListener('visibilitychange',function(){if(D.visibilityState==='hidden')envoyer()});
window.addEventListener('pagehide',envoyer);
window.addEventListener('hashchange',function(){var id='';try{id=decodeURIComponent(location.hash.slice(1))}catch(x){}if(id){GESTE=true;aller(id)}});
window.addEventListener('message',function(e){if(e.source!==window.parent)return;var d=e.data;if(!d||typeof d!=='object')return;
  if(d.lvVue&&typeof d.lvVue.haut==='number'){VUE=d.lvVue.haut;planPos();return}
  if(d.lvEtat&&typeof d.lvEtat==='object'&&!GESTE)appliquer(d.lvEtat,null)});
var c='';try{c=decodeURIComponent((location.hash||'').slice(1))}catch(x){}
appliquer(null,c);
if(CADRE){try{parent.postMessage({lvEtatVoulu:1},'*')}catch(x){}}
})();
