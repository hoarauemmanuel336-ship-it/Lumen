import fs from 'fs';
import { geoConicConformal, geoPath } from 'd3-geo';
const W=1920,H=880;
const box={type:'MultiPoint',coordinates:[[21.5,27.0],[49.5,27.0],[21.5,39.3],[49.5,39.3]]};
const proj=geoConicConformal().parallels([28,37]).rotate([-35.5,0]).fitExtent([[60,40],[W-60,H-40]],box);
const inbox=([x,y])=>x>-200&&x<W+200&&y>-200&&y<H+200;
function dp(pts,eps){ if(pts.length<3) return pts;
  /* un anneau fermé se simplifie en deux moitiés, sinon il se réduit à un point */
  if(pts.length>3 && pts[0][0]===pts[pts.length-1][0] && pts[0][1]===pts[pts.length-1][1]){ const m=pts.length>>1; return dp(pts.slice(0,m+1),eps).slice(0,-1).concat(dp(pts.slice(m),eps)); } let dmax=0,idx=0; const [a,b]=[pts[0],pts[pts.length-1]];
  for(let i=1;i<pts.length-1;i++){const p=pts[i];const dx=b[0]-a[0],dy=b[1]-a[1];const L=Math.hypot(dx,dy)||1;const d=Math.abs(dy*p[0]-dx*p[1]+b[0]*a[1]-b[1]*a[0])/L; if(d>dmax){dmax=d;idx=i;}}
  if(dmax>eps){return dp(pts.slice(0,idx+1),eps).slice(0,-1).concat(dp(pts.slice(idx),eps));} return [a,b]; }
function lignes(geo,filt=()=>true,eps=0.8){ const out=[];
  for(const f of geo.features){ if(!filt(f)) continue; const g=f.geometry; const L=g.type==='LineString'?[g.coordinates]:g.type==='MultiLineString'?g.coordinates:g.type==='Polygon'?g.coordinates:g.type==='MultiPolygon'?g.coordinates.flat():[];
    for(const l of L){ let cur=[]; for(const c of l){ const p=proj(c); if(p&&inbox(p)) cur.push([+p[0].toFixed(1),+p[1].toFixed(1)]); else { if(cur.length>1) out.push(dp(cur,eps)); cur=[]; } } if(cur.length>1) out.push(dp(cur,eps)); } }
  return out; }
const cote=lignes(JSON.parse(fs.readFileSync('ne/geojson/ne_10m_coastline.geojson')),()=>true,0.9);
const R=JSON.parse(fs.readFileSync('ne/geojson/ne_10m_rivers_lake_centerlines.geojson'));
const noms=f=>(f.properties.name||'')+'|'+(f.properties.name_en||'');
const fleuves={};
for(const [k,re] of [['nil',/Nile|Damietta|Rosetta/i],['euphrate',/Euphrates|Fırat|Furat/i],['tigre',/Tigris|Dicle|Dijlah/i],['jourdain',/Jordan/i]]) fleuves[k]=lignes(R,f=>re.test(noms(f)),0.6);
const lacs=lignes(JSON.parse(fs.readFileSync('ne/geojson/ne_10m_lakes.geojson')),f=>/Dead Sea|Tiberias|Galilee|Kinneret/i.test((f.properties.name||'')+(f.properties.name_alt||'')),0.4);
/* lieux : coordonnées de Pleiades (pleiades.stoa.org), identifiant entre parenthèses */
const L={jerusalem:[35.234978,31.7771895,'687928'],babylone:[44.42497815,32.53729695,'893951'],ninive:[43.159937,36.360762,'874621'],memphis:[31.255061,29.849491,'736963'],horeb:[33.921682,28.58771,'746745'],damas:[36.309102,33.511612,'678106'],athenes:[23.723955,37.971647,'579885'],corinthe:[22.878614,37.905642,'570182'],nazareth:[35.300148,32.701029,'678299'],capharnaum:[35.575891,32.880887,'678231'],jericho:[35.444142,31.871017,'687917']};
const lieux={}; for(const k in L){const p=proj([L[k][0],L[k][1]]); lieux[k]={x:+p[0].toFixed(1),y:+p[1].toFixed(1),pleiades:L[k][2]};}
const out={cadre:{W,H,lon:[21.5,49.5],lat:[27,39.3],projection:'conique conforme, parallèles 28 et 37, centrée 35,5° E'},cote,fleuves,lacs,lieux};
fs.writeFileSync('carte-proche-orient.json',JSON.stringify(out));
console.log('cote',cote.length,cote.reduce((a,l)=>a+l.length,0),'fleuves',Object.fromEntries(Object.entries(fleuves).map(([k,v])=>[k,v.length])),'lacs',lacs.length, (fs.statSync('carte-proche-orient.json').size/1024|0)+'Ko');
console.log(lieux);
