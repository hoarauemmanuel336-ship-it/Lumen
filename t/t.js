const {webkit,devices}=require('playwright');const fs=require('fs');
const T=JSON.parse(fs.readFileSync(__dirname+'/textes.json')),F=fs.readFileSync(__dirname+'/literata-latin-normal.woff2').toString('base64');
(async()=>{const b=await webkit.launch();let O='webkit '+b.version()+'\n';
for(const z of [1,1.5])for(const w of ['pretty','wrap']){const g=await(await b.newContext({...devices['iPhone 14'],viewport:{width:393,height:850}})).newPage();
await g.setContent(`<html lang=fr><meta name=viewport content="width=device-width"><style>@font-face{font-family:L;size-adjust:92.7%;font-weight:200 900;src:url(data:font/woff2;base64,${F})}body{margin:0;padding:16px;background:#000;color:#fff}p{width:360px;margin:0 0 30px;font:${23*z}px/1.62 L;text-align:justify;text-align-last:left;-webkit-hyphens:auto;hyphens:auto;text-wrap:${w}}</style>`+T.map(x=>`<p>${x}</p>`).join(''));
await g.evaluate(()=>document.fonts.ready);await g.waitForTimeout(500);
const r=await g.evaluate(()=>{let n=0,t=0,gr=0;const f=parseFloat(getComputedStyle(document.querySelector('p')).fontSize);for(const p of document.querySelectorAll('p')){const s=p.firstChild,v=s.nodeValue,L={};for(let i=0;i<v.length;i++)if(v[i]===' '){const q=document.createRange();q.setStart(s,i);q.setEnd(s,i+1);const c=q.getBoundingClientRect();if(c.width>0){const y=Math.round(c.top);(L[y]=L[y]||[]).push(c.width)}}
for(const y in L){n++;const m=Math.max(...L[y]);if(m>f*.8)t++;if(m>f*1.6)gr++}}return{lignes:n,trous:t,gros:gr,h:document.body.offsetHeight,wrap:getComputedStyle(document.querySelector('p')).textWrap||getComputedStyle(document.querySelector('p')).textWrapStyle}});
O+=`${z} ${w} ${JSON.stringify(r)}\n`;await g.screenshot({path:`r-${z}-${w}.png`})}
fs.writeFileSync('resultats.txt',O);console.log(O);await b.close()})();
