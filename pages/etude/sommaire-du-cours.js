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
     côté des onglets des cours. Les parties se déroulent comme une section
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
var tout=!!(L.length&&L.every(ouverte)),t=tout?'Tout replier':'Tout déplier';b.classList.toggle('up',tout);if(b.firstChild.textContent!==t){b.firstChild.textContent=t;b.setAttribute('aria-label',tout?'Replier toutes les leçons':'Déplier toutes les leçons');}}
var CLOTURE={'l’essentiel':'essentiel','mots clés':'mots','exercices':'exercices','autoévaluation':'autoevaluation'};
/* une leçon dont le cadre n'a que le squelette (LA LEÇON D'ARRIVÉE D'ABORD : ni « L'essentiel » ni « Exercices ») annonce quand même ses quatre blocs, que toute leçon porte dans cet ordre, sous les noms et les ancres qu'ils ont dans le cours entier */
var QUATRE=[['essentiel','L’essentiel'],['mots','Mots clés'],['exercices','Exercices'],['autoevaluation','Autoévaluation']];
function clotures(sl){if(sl._lvCl)return;sl._lvCl=true;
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
var v=document.createElement('span');v.className='lv-lv';v.textContent='›';v.setAttribute('role','button');v.setAttribute('aria-label','Déplier les parties de la leçon');a.appendChild(v);});
var ou=sl.querySelector('.se.sx');if(ou&&!ou.querySelector('.lv-xx')){var xx=document.createElement('span');xx.className='lv-xx';xx.textContent='×';xx.setAttribute('role','button');xx.setAttribute('aria-label','Fermer le sommaire');ou.appendChild(xx);}
var L=lecons(sl);if(!L.length||sl.querySelector('.lv-tt'))return;
var t=document.createElement('div');t.className='lv-tt';t.innerHTML='<span class="lv-tl">Leçons</span><button type="button" class="lv-tb">Tout déplier<i>›</i></button>';
sl.insertBefore(t,L[0]);majBouton(sl);});
return true;}
/* le geste passe avant le moteur du cours : le chevron et le bouton ne mènent nulle part, la leçon mène à la leçon */
window.addEventListener('click',function(ev){if(!SO)return;var t=ev.target;if(!t.closest)return;
var xx=t.closest('#som .lv-xx');if(xx){ev.preventDefault();ev.stopPropagation();var cx=SO.querySelector('.som-x');if(cx)cx.click();return;}
var b=t.closest('#som .lv-tb');if(b){ev.preventDefault();ev.stopPropagation();var sl=b.closest('.sl');if(!sl)return;var o=!lecons(sl).every(ouverte);lecons(sl).forEach(function(a){if(ouverte(a)!==o)pose(a,o,true);});majBouton(sl);return;}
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
