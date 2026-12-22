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

