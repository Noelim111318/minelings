/* Minelings — grottes fabriquées : celle du jour et celles des joueurs.
   Aucun accès à la page ici : que des calculs, pour pouvoir tout vérifier d'avance. */
(function(root){
'use strict';
const W=640,H=180,AIR=0,HARD=2;
const hash=(x,y=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const sm=t=>t*t*(3-2*t);
const n1=(x,s)=>{const i=Math.floor(x/s),f=sm(x/s-i);return hash(i,s*7)*(1-f)+hash(i+1,s*7)*f};
/* ---------- Grotte du jour ----------
   Une suite de morceaux dont la solution est connue. Il n'existe que CYCLE grottes, toutes jouées
   jusqu'au bout avant publication : toute modification d'ici oblige à relancer cette vérification. */
const CYCLE=1001; // multiple de 7 : une grotte tombe toujours le même jour de la semaine
const TINTS=[[1,1,1],[.78,1.04,.98],[.84,1.08,1.02],[1.12,.98,.82],[1.02,.9,1.1],[.8,.98,1.2],[1.2,.92,.8],[.95,.8,1.25],[1.14,.86,.96],[.86,1.08,.8]];
const jourNum=d=>{const[y,m,j]=d.split('-').map(Number);return Math.round(Date.UTC(y,m-1,j)/864e5)};
const okDate=d=>/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(d);
// largeur prise par chaque morceau
const MIN={mur:28,rocher:54,ravin:40,monte:4,falaise:46,trou:92,chariot:130,lift:34,marche:4};
function jour(n){
 n=(n%CYCLE+CYCLE)%CYCLE;
 let k=n*977+13,q=0;const r=()=>hash(k,++q*31),ri=(a,b)=>a+Math.floor(r()*(b-a+1));
 const jds=(n+4)%7; // 0 dimanche .. 6 samedi
 const d=[3,0,0,1,1,2,2][jds],nb=[6,2,3,3,4,4,5][jds];
 let y=ri(64,112),yy=y,mods=[],w=92+66,navette=false;
 for(let essai=0;mods.length<nb&&essai<60;essai++){
  const last=mods[mods.length-1]?.t,L=['mur','mur','ravin','ravin','monte','falaise','trou','marche'];
  if(d>0)L.push('chariot','lift','falaise','monte');if(d>1)L.push('rocher','rocher','lift');
  const t=L[ri(0,L.length-1)],m={t};
  if(t===last||t==='ravin'&&mods.filter(o=>o.t!=='chariot'&&o.t!=='lift').pop()?.t==='marche'||t==='marche'&&(last==='falaise'||last==='trou'))continue;
  if((t==='chariot'||t==='lift')&&navette)continue;
  if(mods.filter(o=>o.t===t).length>1)continue;
  if(t==='monte'){m.h=ri(24,33);if(yy-m.h<56)continue;m.y=yy-m.h}
  else if(t==='falaise'){m.h=ri(56,76);if(yy+m.h>148)continue;m.y=yy+m.h}
  else if(t==='marche'){m.h=ri(20,34);if(yy+m.h>148)continue;m.y=yy+m.h}
  else if(t==='trou'){m.h=40;if(yy+m.h>148)continue;m.y=yy+m.h}
  else if(t==='lift'){m.h=ri(52,84);if(yy-m.h<56)continue;m.y=yy-m.h}
  else m.y=yy;
  const need=MIN[t]+(t==='chariot'?0:0)+56;if(w+need>606)continue;
  if(t==='chariot'||t==='lift')navette=true;
  w+=need;yy=m.y;mods.push(m)}
 // la place restante est répartie entre les couloirs
 let reste=606-w;const part=mods.map(()=>r()+.3),tot=part.reduce((a,b)=>a+b,.4);const plus=part.map(p=>Math.floor(reste*p/tot));
 const ops=[],guide=[],stock={tunnel:1,hole:1,ladder:1,bridge:1,block:3,torch:3},rocks=[],pools=[],props=[],crys=[],f=[],b=[];
 const L={dir:1,pools,cracks:[],rocks,ferry:null};let danger=false,coffre=null,couloirs=[];
 // couloir de x0 à x1, sol y, hauteur h
 const cor=(x0,x1,sol,h=40)=>{ops.push({x0,x1,a:sol-h,b:sol,t:1});couloirs.push([x0,x1,sol,h])};
 let x=16;cor(x,x+92,y);x+=92;
 mods.forEach((m,i)=>{
  const c=56+plus[i];let x0=x;
  if(m.t==='mur'){x+=28;guide.push(['tunnel',x0+1,x-2,y]);stock.tunnel++}
  else if(m.t==='rocher'){x+=54;guide.push(['tunnel',x0+1,x-2,y]);stock.tunnel+=2;rocks.push([x0+27,y-28]);danger=true}
  else if(m.t==='ravin'){x+=40;ops.push({x0,x1:x,a:y-40,b:y,t:1},{ravin:1,x0:x0+1,x1:x-1,a:y-12});if(r()<.6)pools.push([x0,x]);guide.push(['bridge',x0+4,x-5,y]);stock.bridge++;danger=true}
  else if(m.t==='monte'){ops.push({x0:x0-34,x1:x0,a:m.y-40,b:y-20});ops.push({x0,x1:x0+4,a:m.y-40,b:m.y});x+=4;guide.push(['ladder',x0-3,x0-3,y]);stock.ladder++}
  else if(m.t==='marche'){ops.push({x0,x1:x0+34,a:y-40,b:m.y});x+=4}
  else if(m.t==='falaise'){ops.push({x0,x1:x0+46,a:y-40,b:m.y});ops.push({x0:x0-44,x1:x0+2,a:m.y-28,b:m.y});if(!coffre)coffre=[x0-34,m.y-8];x+=46;guide.push(['ladder',x0+3,x0+3,y]);stock.ladder++;danger=true}
  else if(m.t==='trou'){ // un mur de cristal : on passe par dessous
   ops.push({x0,x1:x0+72,a:y-40,b:y,t:1});ops.push({x0:x0+8,x1:x0+92,a:y+14,b:m.y});ops.push({x0:x0+72,x1:x0+90,a:10,b:y+12,v:HARD});if(!coffre)coffre=[x0+16,m.y-8];x+=92;guide.push(['hole',x0+22,x0+56,y,y+14]);stock.hole++;danger=true}
  else if(m.t==='chariot'){x+=130;ops.push({x0,x1:x,a:y-44,b:168});L.ferry={kind:'cart',a:[x0,y-12,1],b:[x,y-12,1],c0:x0+17,c1:x-17}}
  else if(m.t==='lift'){x+=34;ops.push({x0,x1:x,a:m.y-42,b:y,plat:1});L.ferry={kind:'lift',a:[x0-1,y-12,1],b:[x+1,m.y-12,1],c0:x0+17,c1:x0+17}}
  y=m.y;cor(x,x+c,y);x+=c});
 cor(x-1,Math.min(622,x+66+Math.max(0,622-x-66)),y);
 L.lift=[44,ops[0].b-12];L.exit=[Math.min(600,x+44),y-12];L.c=coffre||[24,ops[0].b-8];
 if(danger&&guide.length)guide.splice(1,0,['block',74,74,ops[0].b]);
 // décor
 for(const[x0,x1,sol,h]of couloirs){const l=x1-x0;
  if(l>74&&r()<.75)props.push([x0+ri(18,l-52),sol-h+6,sol+4]);
  if(l>40)crys.push([x0+ri(12,l-12),sol+3,ri(0,2)]);if(l>90)crys.push([x0+ri(12,l-12),sol+3,ri(0,2)]);
  if(l>84&&r()<.6&&x0>90&&x1<610)f.push([['poisson','ammonite','os','crane'][ri(0,3)],x0+ri(20,Math.max(21,l-20)),sol-24]);
  if(r()<.5)b.push(x0+ri(10,Math.max(11,l-10)))}
 for(let i=0;i<9&&f.length<7;i++){const o=[['poisson','ammonite','os','crane'][ri(0,3)],ri(30,600),ri(30,145)];if([...f.map(q=>[q[1],q[2]]),L.lift,L.exit,L.c].every(q=>Math.abs(q[0]-o[1])>44||Math.abs(q[1]-o[2])>40))f.push(o)}
 // une fois sur deux, tout se joue vers la gauche
 const mir=r()<.5,X=v=>mir?W-1-v:v,seg=(a,b)=>mir?[W-1-b,W-1-a]:[a,b],s=n*61;
 const niveau={id:1000,d,tint:TINTS[ri(0,TINTS.length-1)],stock,steps:[],dir:mir?-1:1,
  lift:[X(L.lift[0]),L.lift[1]],exit:[X(L.exit[0]),L.exit[1]],pools:pools.map(p=>seg(...p)),rocks:rocks.map(([a,b])=>[X(a),b]),c:[X(L.c[0]),L.c[1]],
  f:f.map(([k,a,b])=>[k,X(a),b]),b:b.map(X),guide:guide.map(g=>{const[u,v]=seg(g[1],g[2]);return[g[0],u,v,...g.slice(3)]}),
  props(prop,cry){for(const[a,t,u]of props)prop(mir?W-1-a-38:a,t,u);for(const[a,u,k]of crys)cry(X(a),u,k)},
  carve(c0){const c=(x,a,b,v)=>c0(X(x),a,b,v);
   for(const o of ops){
    if(o.ravin){for(let y=o.a;y<168;y++){const j=n1(y+s,9)*4-2;for(let x=Math.round(o.x0+j);x<o.x1+j;x++)c(x,y,y+1)}continue}
    for(let x=Math.max(10,o.x0);x<Math.min(630,o.x1);x++){const fl=o.plat||o.v?0:n1(x+s+140,17)*2-1,te=o.t?n1(x+s+300,13)*8-4:0;c(x,o.v?o.a:Math.max(14,o.a+te),o.b+(o.b>=168?0:fl),o.v)}}}};
 if(L.ferry){const g=L.ferry;niveau.ferry={kind:g.kind,a:[X(g.a[0]),g.a[1],mir?-1:1],b:[X(g.b[0]),g.b[1],mir?-1:1],c0:X(g.c0),c1:X(g.c1)}}
 niveau.mods=mods.map(m=>m.t);
 return niveau}
/* ---------- Grottes des joueurs : une grille de 64 x 18 carreaux ---------- */
const CW=64,CH=18,T=10,MAXR=4,JOBS=['tunnel','hole','ladder','bridge','block','torch'];
const vide=()=>({nom:'',dir:1,cells:new Uint8Array(CW*CH).fill(1),e:[4,6],s:[58,6],c:[30,6],r:[],stock:[2,2,2,2,2,3]});
const bord=(i,j)=>i<1||j<1||i>=CW-1||j>=CH-1;
const cel=(g,i,j)=>bord(i,j)?2:g.cells[j*CW+i];
// pose un objet : descend jusqu'au sol et dégage la place
function poser(g,i,j,l,h){
 i=Math.max(1+l,Math.min(CW-2-l,i));j=Math.max(h,Math.min(CH-3,j));
 while(j<CH-3&&cel(g,i,j+1)===0)j++;
 for(let a=-l;a<=l;a++){for(let b=0;b<h;b++)g.cells[(j-b)*CW+i+a]=0;if(cel(g,i+a,j+1)===0)g.cells[(j+1)*CW+i+a]=1}
 return[i,j]}
function modele(){
 const g=vide(),air=(a,b,c,d)=>{for(let j=c;j<=d;j++)for(let i=a;i<=b;i++)g.cells[j*CW+i]=0};
 air(2,20,4,7);air(24,34,4,7);air(35,38,4,16);air(39,61,4,7);g.e=[5,7];g.s=[57,7];g.c=[29,7];return g}
// 1 carreau de marche devient une pente : sinon les mineurs butent partout
function pixel(g,x,y){
 const i=x/T|0,j=y/T|0,v=cel(g,i,j);if(v)return v;
 const u=x%T,w=y%T;
 if(cel(g,i,j+1)&&!cel(g,i,j-1)){
  if(cel(g,i+1,j)===1&&!cel(g,i+1,j-1)&&!cel(g,i+1,j-2)&&u+w>=T)return 1;
  if(cel(g,i-1,j)===1&&!cel(g,i-1,j-1)&&!cel(g,i-1,j-2)&&(T-1-u)+w>=T)return 1}
 return 0}
function niveau(g){
 let k=7;for(const v of g.cells)k=Math.imul(k,31)+v|0;const r=n=>hash(k,n);
 const pools=[];for(let i=1,d=0;i<CW;i++){const eau=cel(g,i,CH-2)===0;if(eau&&!d)d=i;if(!eau&&d){pools.push([d*T,i*T]);d=0}}
 const px=([i,j],h=4)=>[i*T+5,j*T-h],sols=[];
 for(let i=2;i<CW-2;i++)for(let j=3;j<CH-2;j++)if(!cel(g,i,j)&&!cel(g,i,j-1)&&cel(g,i,j+1)===1)sols.push([i,j]);
 const f=[],b=[],cr=[];for(let n=0;n<10;n++){const o=[['poisson','ammonite','os','crane'][r(n)*4|0],30+r(n+20)*580|0,30+r(n+40)*115|0];if([g.e,g.s,g.c].every(q=>Math.abs(q[0]*T-o[1])>42||Math.abs(q[1]*T-o[2])>50)&&f.every(q=>Math.abs(q[1]-o[1])>40))f.push(o)}
 for(let n=0;n<Math.min(12,sols.length/4);n++){const[i,j]=sols[r(n+60)*sols.length|0];if([g.e,g.s,g.c].every(o=>Math.abs(o[0]-i)>2))cr.push([i*T+5,(j+1)*T+2,n%3])}
 for(let n=0;n<4&&sols.length;n++)b.push(sols[r(n+90)*sols.length|0][0]*T+5);
 return{id:2000,d:null,titre:g.nom,tint:TINTS[(k>>>3)%TINTS.length],dir:g.dir,lift:px(g.e),exit:px(g.s),c:px(g.c),pools,
  rocks:g.r.map(([i,j])=>[i*T+5,j*T+5]),stock:Object.fromEntries(JOBS.map((n,i)=>[n,g.stock[i]])),steps:[],guide:null,f,b,
  props(p,cry){for(const c of cr)cry(...c)},
  carve(c){for(let x=0;x<W;x++){const q=Math.round(n1(x+(k&1023),19)*2-1);for(let y=10;y<170;y++){const v=pixel(g,x,Math.max(0,Math.min(179,y-q)));if(v!==1)c(x,y,y+1,v)}}}}}
/* ---------- Code d'une grotte, pour l'envoyer dans un lien ---------- */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const en64=b=>{let s='';for(let i=0;i<b.length;i+=3){const n=b[i]<<16|(b[i+1]||0)<<8|(b[i+2]||0);s+=B64[n>>18]+B64[n>>12&63]+(i+1<b.length?B64[n>>6&63]:'')+(i+2<b.length?B64[n&63]:'')}return s};
const de64=s=>{const o=[];for(let i=0;i<s.length;i+=4){const q=[0,1,2,3].map(k=>i+k<s.length?B64.indexOf(s[i+k]):0);if(q.some(v=>v<0))return null;const n=q[0]<<18|q[1]<<12|q[2]<<6|q[3];o.push(n>>16&255);if(i+2<s.length)o.push(n>>8&255);if(i+3<s.length)o.push(n&255)}return o};
const net=s=>String(s||'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g,'').trim().slice(0,24);
function ecrire(g){
 const o=[1,g.dir>0?1:0,...g.e,...g.s,...g.c,g.r.length,...g.r.flat(),...g.stock];let v=-1,n=0;const put=()=>{while(n>0){const m=Math.min(64,n);o.push(v<<6|m-1);n-=m}};
 for(let j=1;j<CH-1;j++)for(let i=1;i<CW-1;i++){const c=g.cells[j*CW+i];if(c!==v){put();v=c}n++}put();
 o.push(...new TextEncoder().encode(net(g.nom)));let s=7;for(const b of o)s=s*31+b&255;o.push(s);return en64(o)}
function lire(code){
 try{
  if(typeof code!=='string'||code.length<20||code.length>4000)return null;
  const o=de64(code);if(!o||o[0]!==1)return null;let s=7;for(let i=0;i<o.length-1;i++)s=s*31+o[i]&255;if(s!==o[o.length-1])return null;o.pop();
  let p=1;const g=vide();g.dir=o[p++]?1:-1;const pt=()=>{const i=o[p++],j=o[p++];if(!(i>=1&&i<CW-1&&j>=1&&j<CH-1))throw 0;return[i,j]};
  g.e=pt();g.s=pt();g.c=pt();const n=o[p++];if(n>MAXR)return null;for(let i=0;i<n;i++)g.r.push(pt());
  g.stock=o.slice(p,p+=6);if(g.stock.length!==6||g.stock.some(v=>v>9))return null;
  const L=[];while(L.length<(CW-2)*(CH-2)){const b=o[p++];if(b===undefined||b>>6>2)return null;for(let i=0;i<=(b&63);i++)L.push(b>>6)}
  if(L.length!==(CW-2)*(CH-2))return null;
  L.forEach((v,i)=>g.cells[(1+(i/(CW-2)|0))*CW+1+i%(CW-2)]=v);
  g.nom=net(new TextDecoder().decode(new Uint8Array(o.slice(p))));return g}catch{return null}}
root.Grottes={CYCLE,jour,jourNum,okDate,CW,CH,T,MAXR,JOBS,vide,modele,cel,bord,poser,niveau,ecrire,lire,net};
})(typeof window==='undefined'?globalThis:window);
