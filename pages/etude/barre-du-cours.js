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
  const BARRE_DEHORS='<style id="lv-bd">#barre{position:relative!important;visibility:hidden!important}html[data-lv-rangee] #barre .bh{height:52px!important}</style>'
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
