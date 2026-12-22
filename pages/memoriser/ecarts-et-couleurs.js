/* ── POSER LA COULEUR DEPUIS LA LISTE ──
   « Ça permettra de ne pas attendre que le truc passe pour choisir la
   couleur si on sait qu'on a régressé ou progressé » (Emmanuel). Toucher un
   des trois points d'une ligne pose cette couleur, comme la pastille en
   séance : le verset change de groupe pour la prochaine séance, et ses
   jumeaux des autres catégories suivent. Un verset noté ainsi compte comme
   déjà vu : sa couleur n'est pas redemandée à sa première apparition. */
function poseNiveau(id,k){
  if(!id||!couleurValide(k))return;
  const p=S.progress[id]||{};
  if(p.t&&couleurBrute(p)===k)return;
  p.k=k;
  delete p.s; delete p.box; delete p.n; delete p.c; delete p.due; delete p.r; delete p.j; delete p.d;
  if(!p.t)p.t=new Date(maintenant()).toISOString();
  S.progress[id]=p; marqueSale(id);
  propageProg(id);
  saveProgress();
  renderCats();
}
/* ── L'ÉCART AVEC LA BIBLE DU SITE ──
   « Un autre [signe], qui indique si le verset dérive de la Bible du site,
   et une option pour désactiver cet indicateur sur le verset en question,
   car parfois ce sera volontaire. »
   On lit le passage visé par la référence dans la Bible du site et l'on
   regarde si les mots du verset s'y trouvent tels quels, d'un seul tenant.
   Un extrait (une moitié de verset prise mot à mot) n'est donc pas un
   écart : ce sont les mots de la Bible. Un mot changé, une référence qui ne
   correspond pas au texte, un verset tapé de mémoire : écart. La casse, la
   ponctuation et les espaces ne comptent pas. */
const ECART={}, LIVRES_P={};
function livreP(slug){ const api=bibApi(); if(!api)return Promise.resolve(null); return LIVRES_P[slug]||(LIVRES_P[slug]=api.livre(slug).catch(()=>null)); }
/* ── LES DEUX TRADUCTIONS DU SITE ──
   Un verset recopié de la Séraphin n'est pas un écart : le site a deux Bibles.
   On compare donc aux deux, et le signe ne s'allume que si le texte ne se
   trouve ni dans la Chérubin ni dans la Séraphin. */
const LIVRES_S={};
function livreS(slug){
  if(LIVRES_S[slug])return LIVRES_S[slug];
  return LIVRES_S[slug]=fetch('/bible-data-seraphin/'+slug+'.json').then(r=>r.ok?r.json():null).catch(()=>null);
}
function texteBible(d,r){
  const c=((d&&d.chapitres)||[]).find(x=>x.n===r.ch); if(!c)return null;
  const v2=r.v2||r.v1;
  const parts=c.versets.filter(v=>v.v>=r.v1&&v.v<=v2).map(v=>v.t);
  return parts.length?parts.join(' '):null;
}
/* vrai : s'écarte ; faux : fidèle ; null : rien à dire (référence illisible,
   texte introuvable, Bible indisponible) */
async function ecartTexte(ref,texte){
  const api=bibApi(); if(!api)return null;
  const a=normTexte(texte); if(!a)return null;
  try{ await api.pret(); }catch(_){ return null; }
  const r=api.ref(ref); if(!r||!r.ch||!r.v1)return null;
  const [d,ds]=await Promise.all([livreP(r.slug),livreS(r.slug)]); if(!d&&!ds)return null;
  const tb=d?texteBible(d,r):null, ts=ds?texteBible(ds,r):null;
  if(tb===null&&ts===null)return null;
  const dedans=t=>t!==null&&(' '+normTexte(t)+' ').indexOf(' '+a+' ')>=0;
  return !(dedans(tb)||dedans(ts));
}
function poseMarqueEcart(id,on){ document.querySelectorAll('[data-ecart="'+id+'"]').forEach(el=>el.classList.toggle('on',!!on)); majEcartsCats(); }
/* une catégorie porte le signe dès qu'un de ses versets s'écarte sans que ce soit voulu */
function catEcart(c){ return c.verses.some(v=>!v.libre&&ecartConnu(v)); }
/* ── LE ≠, À SUIVRE À LA TRACE ──
   Emmanuel : « est-ce que c'est visible depuis la section, la catégorie,
   et qu'on peut ensuite le suivre à la trace ? ». Une catégorie et une
   section portent le signe de leurs versets qui s'écartent de la Bible du
   site. Toucher le signe mène au verset concerné ; s'il y en a plusieurs,
   il ouvre leur liste, d'où l'on choisit. */
/* les versets concernés, dans l'ordre de la liste */
function versetsSignes(cats){
  const out=[];
  cats.forEach(c=>c.verses.forEach(v=>{ if(!v.libre&&ecartConnu(v))out.push({c,v}); }));
  return out;
}
/* un seul verset concerné : on y va ; plusieurs : la liste, d'où l'on
   choisit (Emmanuel : toucher plusieurs fois à l'aveugle « n'est pas le
   plus top ») */
function suitTrace(cats){
  const l=versetsSignes(cats); if(!l.length)return;
  if(l.length===1){vaVerset(l[0].c.id,l[0].v.id);return;}
  const host=$('move-list'); host.innerHTML='';
  $('mmove-title').textContent=l.length+' versets s’écartent de la Bible';
  $('mmove-cancel').textContent='Fermer';
  l.forEach(x=>{
    const d=x.v.fr||{};
    const r=document.createElement('div'); r.className='move-row trace-row';
    r.innerHTML='<span class="trace-txt"><span class="trace-ref">'+besc(d.ref||'')+'</span>'
      +'<span class="trace-ext">'+besc(trunc(d.text||'',70))+'</span></span>'
      +'<span class="move-sec">'+besc(x.c.name.fr||'')+'</span>';
    r.onclick=()=>{closeModal('m-move');vaVerset(x.c.id,x.v.id);};
    host.appendChild(r);
  });
  openModal('m-move');
}
/* ouvre la section et la catégorie, amène le verset au milieu de l'écran
   et l'éclaire un instant. Venu de la recherche, le verset clignote deux
   fois d'une lueur blanche, comme l'élément qu'on referme dans les
   diagrammes, une fois arrivé à l'écran (Emmanuel) */
function vaVerset(catId,vId,clin){
  const c=effectiveCats().find(x=>x.id===catId); if(!c)return;
  if(S.mode!==ongletDe(c)){S.mode=ongletDe(c);modeEcrit();majMode();}
  S.showAllCats=true; S.open[c.id]=true;
  const s=secDe(c.id); if(s){S.secOpen[s]=true;}
  renderCats();
  const cel=document.querySelector('.cat[data-id="'+c.id+'"]'); if(!cel)return;
  const lv=cel.querySelector('[data-togv="'+vId+'"]'), row=lv&&lv.closest('.vrow');
  const cible=row||cel;
  cible.scrollIntoView({behavior:'smooth',block:'center'});
  if(row&&clin){setTimeout(()=>{row.classList.remove('vu-clin');void row.offsetWidth;row.classList.add('vu-clin');setTimeout(()=>row.classList.remove('vu-clin'),1900);},450);}
  else if(row){row.classList.remove('vu-trace');void row.offsetWidth;row.classList.add('vu-trace');}
}
function majEcartsCats(){
  document.querySelectorAll('[data-catecart]').forEach(el=>{
    const c=effectiveCats().find(x=>x.id===el.dataset.catecart);
    el.classList.toggle('on',!!(c&&catEcart(c)));
  });
  /* la section s'allume dès qu'une de ses catégories s'allume */
  document.querySelectorAll('[data-sececart]').forEach(el=>{
    const w=el.closest('.sec');
    el.classList.toggle('on',!!(w&&w.querySelector('.cat-ecart.on')));
  });
}
/* ── ÉTEINDRE LE SIGNE D'UN TOUCHER ──
   « Si c'est fait exprès, on peut déjà appuyer dessus pour éteindre le
   bouton, non ? » Toucher le signe, dans la liste ou pendant la série,
   demande si l'écart est voulu ; oui, et il ne s'affiche plus pour ce verset
   ni pour ses jumeaux. On le rallume en modifiant le verset (interrupteur
   « Écart voulu »). */
async function accepteEcart(catId,vId){
  const c=effectiveCats().find(x=>x.id===catId); if(!c)return;
  const v=c.verses.find(x=>x.id===vId); if(!v)return;
  const ok=await lvConfirm('Ce verset ne suit pas mot pour mot la Bible du site (ni la Chérubin, ni la Séraphin).\n\nSi c’est voulu, le signe ≠ ne s’affichera plus pour ce verset. Vous pourrez le rallumer en modifiant le verset.');
  if(!ok)return;
  const cibles=indexJumeaux()[cleVerset(v)]||[{cat:c,v:v}];
  const aSauver={};
  for(const x of cibles){
    const cid=x.cat.id, id=x.v.id;
    const pose=cc=>{const w=cc.verses.find(y=>y.id===id); if(w)w.libre=true;};
    if(isBase(cid)) editBase(cid,pose);
    else{ const cc=S.customCats.find(y=>y.id===cid); if(cc){pose(cc); aSauver[cid]=cc;} }
    poseMarqueEcart(id,false);
  }
  for(const cid in aSauver){ try{await saveCat(aSauver[cid]);}catch(e){console.warn('ecart',e);} }
  if(S.cur&&S.cur.item&&cibles.some(x=>x.v.id===S.cur.item.id)){ S.cur.item.libre=true; majEcartQuestion(); }
  if(!enSession())renderCats(); else majEcartsCats();
}
