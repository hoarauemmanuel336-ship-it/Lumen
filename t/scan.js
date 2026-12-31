module.exports=()=>{const out={just:0,trous:0,gros:0,pire:[],seuls:[],titres:[],cl:{}};
const bl=new Set();const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){if(n.textContent.trim().length<2)continue;let e=n.parentElement;if(!e||/SCRIPT|STYLE/.test(e.tagName))continue;while(e&&/^inline/.test(getComputedStyle(e).display)&&e.tagName!=='BUTTON')e=e.parentElement;if(e)bl.add(e)}
let k=0;for(const e of bl){if(k>600)break;if(!e.checkVisibility({visibilityProperty:true,opacityProperty:true})||e.closest('#bp-tab,#nav-bas,header'))continue;const t=(e.innerText||'').trim();if(t.length<6)continue;k++;const cs=getComputedStyle(e),f=parseFloat(cs.fontSize);const cl=(typeof e.className==='string'&&e.className.split(' ').slice(0,2).join('.'))||e.tagName.toLowerCase()+'<'+String(e.parentElement.className).split(' ')[0];
const L=[];const r=document.createRange();const tw=document.createTreeWalker(e,4);let m;
/* échelle : largeur affichée d'un cadratin (zoom compris) */
const q=document.createElement('span');q.style.cssText='display:inline-block;width:1em;height:0;position:absolute';e.appendChild(q);const em=q.getBoundingClientRect().width||f;q.remove();
const add=(c,sp,mot)=>{const y=c.top+c.height/2;let o=L.find(o=>Math.abs(o.y-y)<em*.5);if(!o)L.push(o={y,l:c.left,r:c.right,g:0,n:0,t:''});o.l=Math.min(o.l,c.left);o.r=Math.max(o.r,c.right);if(sp){o.g=Math.max(o.g,c.width/em);o.n++}else o.t+=mot+' '};
while(m=tw.nextNode()){const s=m.textContent,re=/[^ \n\t]+|[ \n]/g;let x;while(x=re.exec(s)){r.setStart(m,x.index);r.setEnd(m,x.index+x[0].length);for(const c of r.getClientRects())if(c.width)add(c,/^\s$/.test(x[0])&&x[0]!=='\u00a0',x[0])}}
if(!L.length)continue;
if(cs.textAlign==='justify'){L.slice(0,-1).forEach(o=>{if(!o.n)return;out.just++;const c=out.cl[cl]=out.cl[cl]||[0,0];c[1]++;if(o.g>.75){out.trous++;c[0]++;if(o.g>1.1)out.gros++;out.pire.push([+o.g.toFixed(2),cl,o.t.trim().slice(0,70)])}})}
else if(L.length>1&&t.length<110&&!/\n/.test(t)){const d=L[L.length-1],W=Math.max(...L.map(o=>o.r-o.l));if((d.r-d.l)<W*.34)out.seuls.push([cl,L.length,Math.round(f),t.slice(0,60)+' ⟶ '+d.t.trim()])}
if(L.length>=4&&f>=26&&t.length<120)out.titres.push([cl,L.length,Math.round(f),t.slice(0,60)])}
out.pire.sort((a,b)=>b[0]-a[0]);out.pire=out.pire.slice(0,4);const u=new Map();out.seuls.forEach(s=>{if(!u.has(s[0]))u.set(s[0],[0,s]);u.get(s[0])[0]++});out.seuls=[...u.values()].map(([c,s])=>c+'× '+s.join(' | '));out.debord=document.documentElement.scrollWidth-innerWidth;return out};
