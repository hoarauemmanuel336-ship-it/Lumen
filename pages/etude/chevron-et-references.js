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
    +'html[data-lv-rangee] #barre .lv-pg svg{width:30px;height:9px;transform:rotate(180deg)}</style>'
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
