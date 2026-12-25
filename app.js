/* Minelings — tout le jeu. La coque PWA vient de engine/ (ne pas modifier ici). */
{
'use strict';
const APP_VERSION='v1.5.0';
const $=i=>document.getElementById(i),E=window.AppEngine;
let mode='start',ecran='start';
/* ---------- Coque PWA : pwa-engine (stockage, mises à jour, installation, journal) ---------- */
const shell=E.boot({id:'minelings',version:APP_VERSION,stars:false,streakBadgeSel:false,backButton:true,
 updateWhen:()=>mode==='start', // jamais de rechargement en pleine partie
 install:{showOn:()=>mode==='start',snoozeDays:7},
 legacyKeys:{'ml-lang':'lang','ml-snd':{to:'son',map:v=>v!==0},'ml-best':'best-1',...Object.fromEntries([2,3,4,5,6].map(n=>['ml-best'+n,'best-'+n]))}});
// cache de la toute première version, inconnu du moteur
E.on('sw:registered',()=>{if(navigator.serviceWorker.controller?.scriptURL.includes('service-worker.js'))caches.delete('minelings-1')});
/* ---------- Textes ---------- */
const TXT={
fr:{saved:'Sauvés',lost:'Perdus',finish:'Terminer',retry:'Rejouer',skip:"Sans aide",play:'Jouer',again:'Rejouer',level:'Niveau',nextL:'Niveau suivant',menu:'Menu',lang:'English',
 pitch:'La grotte est noire. Guide les mineurs vers la sortie : ils n’éclairent que devant eux.',
 tunnel:'Tunnel',hole:'Trou',ladder:'Échelle',bridge:'Pont',block:'Bloquer',torch:'Torche',pause:'Pause',go:'Jouer',fast:'Vite',son:'Son',soff:'Muet',
 h:[['Un ravin ! Choisis Pont, puis touche le mineur fléché.','Vite, retiens les autres : choisis Bloquer et touche le mineur suivant.','Le pont est fini. Touche le bloqueur pour le libérer.','Un mur ! Choisis Tunnel, puis touche le mineur : il creusera en y arrivant.','Un bord, et tout est noir en bas. Choisis Torche pour éclairer plus loin.','Trop haut ! Mais il y a une corniche dessous. Choisis Trou pour descendre avant le bord.'],['Un mur ! Choisis Tunnel, puis touche le mineur fléché.','Mur fissuré = ravin derrière ! Choisis Pont et retouche le même mineur : il enchaînera tout seul.','Retiens les autres : choisis Bloquer et touche le mineur suivant.','Ce cristal est trop dur à creuser. Choisis Trou pour passer par en dessous.','Un fossé ! Choisis Échelle pour remonter.','Il y a encore un ravin là-haut. Donne-lui Pont en avance.','La voie est libre ! Touche le bloqueur pour le libérer.']],intro:{2:'Un mur fissuré cache un ravin… Regarde bien des deux côtés.',3:'On part vers la gauche ! Le cristal ne se creuse pas, même au sol.',4:'Cette fois, il faut monter.',5:'Le grand noir ! Envoie un seul mineur préparer le chemin.',6:'Deux ravins à la suite. Sur le pilier, il faudra faire vite, ou mettre en pause.',7:'La salle du bas est trop profonde pour sauter. Creuse un trou, puis donne l’échelle au mineur suivant : il la posera au bord pour descendre.',8:'Regarde bien les murs et le sol avant de creuser.',9:'Un seul mineur, six métiers à la suite. Prépare ses ordres d’avance.',10:'Tout en haut à gauche, et presque pas de place entre deux obstacles.',11:'Le cœur de la montagne. Tout ce que tu sais faire, et rien de trop.'},diff:['Facile','Moyen','Difficile','Expert'],gem:'Trésor !',gemY:'Coffre trouvé !',gemN:'Il reste un coffre à trouver.',ok:'OK',sure:'Sûr ?',install:'Installer',later:'Plus tard',ios:'Sur iPhone ou iPad : touche Partager (le carré avec une flèche), puis « Sur l’écran d’accueil ».',stuck:'Un mineur est coincé ! Choisis Échelle, puis touche-le.',
 wide:'Vue large',near:'Vue proche',off:n=>`Voir les ${n} mineurs hors de l’écran`,win:'Bravo !',lose:'Presque !',res:(s,n)=>`${s} mineur${s>1?'s':''} sauvé${s>1?'s':''} sur 20.`,next:n=>` Encore ${n} pour la prochaine étoile.`,need:' Il en faut 12 pour gagner.',best:b=>` Ton record : ${b}.`},
en:{saved:'Saved',lost:'Lost',finish:'Finish',retry:'Restart',skip:'No tips',play:'Play',again:'Play again',level:'Level',nextL:'Next level',menu:'Menu',lang:'Français',
 pitch:'The cave is pitch dark. Guide the miners to the exit: they only light what is ahead of them.',
 tunnel:'Tunnel',hole:'Hole',ladder:'Ladder',bridge:'Bridge',block:'Block',torch:'Torch',pause:'Pause',go:'Play',fast:'Fast',son:'Sound',soff:'Muted',
 h:[['A chasm! Pick Bridge, then tap the miner with the arrow.','Quick, hold the others back: pick Block and tap the next miner.','The bridge is done. Tap the blocker to let him go.','A wall! Pick Tunnel, then tap the miner: he will dig when he gets there.','An edge, and it is all dark below. Pick Torch to throw some light.','Too high! But there is a ledge below. Pick Hole to go down before the edge.'],['A wall! Pick Tunnel, then tap the miner with the arrow.','Cracked wall = chasm behind! Pick Bridge and tap the same miner again: he will do both.','Hold the others back: pick Block and tap the next miner.','This crystal is too hard to dig. Pick Hole to go underneath.','A pit! Pick Ladder to climb out.','There is another chasm up there. Give him Bridge in advance.','The way is clear! Tap the blocker to let him go.']],intro:{2:'A cracked wall hides a chasm… Look carefully on both sides.',3:'We are heading left! Crystal cannot be dug, not even in the floor.',4:'This time, you have to go up.',5:'The great dark! Send a single miner to prepare the way.',6:'Two chasms in a row. On the pillar, be quick, or pause the game.',7:'The lower hall is too deep to jump. Dig a hole, then give the ladder to the next miner: he will set it at the edge to climb down.',8:'Look closely at the walls and the floor before digging.',9:'One miner, six jobs in a row. Give him orders in advance.',10:'Up to the top left, with hardly any room between two obstacles.',11:'The heart of the mountain. Everything you know, and nothing to spare.'},diff:['Easy','Medium','Hard','Expert'],gem:'Treasure!',gemY:'Chest found!',gemN:'There is still a chest to find.',ok:'OK',sure:'Sure?',install:'Install',later:'Later',ios:'On iPhone or iPad: tap Share (the square with an arrow), then “Add to Home Screen”.',stuck:'A miner is stuck! Pick Ladder, then tap him.',
 wide:'Zoom out',near:'Zoom in',off:n=>`Show ${n} miners off screen`,win:'Well done!',lose:'So close!',res:s=>`${s} miners saved out of 20.`,next:n=>` ${n} more for the next star.`,need:' You need 12 to win.',best:b=>` Your best: ${b}.`}};
TXT.fr.h[12]=['Une grande falaise ! Choisis Échelle, puis touche le mineur : il la posera au bord, et tout le monde descendra.','Un mur ! Choisis Tunnel, puis touche le mineur : il creusera en y arrivant.'];
TXT.en.h[12]=['A tall cliff! Pick Ladder, then tap the miner: he will set it at the edge and everyone will climb down.','A wall! Pick Tunnel, then tap the miner: he will dig when he gets there.'];
Object.assign(TXT.fr.intro,{13:'Trop large pour un pont ! Le wagonnet fait la navette tout seul, quatre mineurs à la fois.',14:'De gros rochers dorment au-dessus des murs. S’ils tremblent, ils vont tomber ! Un tunnel suffit à les casser.',15:'Un ascenseur, un rocher, un ravin et une falaise. Prépare bien tes ordres.'});
Object.assign(TXT.en.intro,{13:'Too wide for a bridge! The mine cart shuttles on its own, four miners at a time.',14:'Big boulders sleep above the walls. If they shake, they are about to fall! A tunnel breaks them.',15:'A lift, a boulder, a chasm and a cliff. Plan your orders well.'});
Object.assign(TXT.fr,{tip:'Indice',zoomT:'Zoome et dézoome avec deux doigts. La loupe, en bas, montre toute la grotte.',zoomS:'Zoome et dézoome avec la molette. La loupe, en bas, montre toute la grotte.',back:'Retour 10 s',backL:'Revenir 10 s avant',vest:'Vestiaire',hats:'Casques',lamps:'Lampes',mix:'Mélange',vestP:'Chaque coffre trouvé donne un objet.',
 g:{tunnel:'Il faut un tunnel ici. Choisis Tunnel et touche le premier mineur qui marche vers le repère : il creusera au mur.',bridge:'Il faut un pont ici. Choisis Pont et touche le premier mineur qui marche vers le repère : il construira au bord.',ladder:'Il faut une échelle ici pour monter. Choisis Échelle et touche le premier mineur qui marche vers le repère.',down:'Il faut une échelle ici pour descendre. Choisis Échelle et touche le premier mineur qui marche vers le repère : il la posera au bord.',puits:'La chute est trop haute ! Choisis Échelle et touche le prochain mineur qui arrive au trou : il la posera au bord.',hole:'Il faut creuser un trou par ici. Choisis Trou, et touche le mineur quand il passe dans le cercle.',block:'Retiens les autres ici : choisis Bloquer et touche le mineur suivant. Un seul mineur suffit pour ouvrir le chemin.',rock:'Un rocher bouche le passage. Choisis Tunnel et touche un mineur tout près du rocher : il va le casser.',corde:'Le chemin est prêt. Touche le bloqueur pour le libérer, puis donne-lui une Échelle : il la posera dans le trou.',free:'Le chemin est prêt ! Touche le bloqueur pour laisser passer tout le monde.',ok:'Tout est prêt. Laisse-les avancer !',wait:'Les ordres sont donnés. Laisse avancer, puis redemande un indice.',none:j=>`Il faudrait « ${j} », mais il n’y en a plus. Reviens en arrière avec « Retour 10 s ».`},
 obj:{casque:'Casque jaune',noel:'Bonnet de Noël',paille:'Chapeau de paille',pirate:'Chapeau de pirate',toque:'Toque de chef',haut:'Haut-de-forme',viking:'Casque viking',champi:'Champignon',dino:'Tricératops',sorcier:'Chapeau de sorcier',lapin:'Oreilles de lapin',couronne:'Couronne','l-':'Lampe dorée','l-verte':'Lampe verte','l-bleue':'Lampe bleue','l-rose':'Lampe rose','l-violette':'Lampe violette','l-arc':'Lampe arc-en-ciel'}});
Object.assign(TXT.en,{tip:'Hint',zoomT:'Zoom in and out with two fingers. The magnifier below shows the whole cave.',zoomS:'Zoom in and out with the mouse wheel. The magnifier below shows the whole cave.',back:'Back 10 s',backL:'Go back 10 s',vest:'Wardrobe',hats:'Hats',lamps:'Lamps',mix:'Mixed',vestP:'Every chest you find gives an item.',
 g:{tunnel:'You need a tunnel here. Pick Tunnel and tap the first miner walking towards the mark: he will dig at the wall.',bridge:'You need a bridge here. Pick Bridge and tap the first miner walking towards the mark: he will build at the edge.',ladder:'You need a ladder here to go up. Pick Ladder and tap the first miner walking towards the mark.',down:'You need a ladder here to go down. Pick Ladder and tap the first miner walking towards the mark: he will set it at the edge.',puits:'The drop is too high! Pick Ladder and tap the next miner heading for the hole: he will set it at the edge.',hole:'You need a hole around here. Pick Hole, and tap the miner as he walks through the circle.',block:'Hold the others back here: pick Block and tap the next miner. One miner is enough to open the way.',rock:'A boulder blocks the way. Pick Tunnel and tap a miner close to it: he will break it.',corde:'The way is ready. Tap the blocker to free him, then give him a Ladder: he will set it in the hole.',free:'The way is ready! Tap the blocker to let everyone through.',ok:'All set. Let them walk!',wait:'Orders are given. Let them walk, then ask for another hint.',none:j=>`You would need “${j}”, but there is none left. Use “Back 10 s”.`},
 obj:{casque:'Yellow helmet',noel:'Santa hat',paille:'Straw hat',pirate:'Pirate hat',toque:'Chef hat',haut:'Top hat',viking:'Viking helmet',champi:'Mushroom',dino:'Triceratops',sorcier:'Wizard hat',lapin:'Bunny ears',couronne:'Crown','l-':'Golden lamp','l-verte':'Green lamp','l-bleue':'Blue lamp','l-rose':'Pink lamp','l-violette':'Purple lamp','l-arc':'Rainbow lamp'}});
Object.assign(TXT.fr,{cont:'Continuer',jour:'Du jour',creer:'Créer',vestC:'Vestiaire',regl:'Réglages',jourT:d=>'Grotte du '+d,sans:'Grotte sans nom',share:'Envoyer',edit:'Modifier',
 pts:(n,L)=>`${n} points (mineurs ${L[0]}, coffre ${L[1]}, rapidité ${L[2]}, actions restantes ${L[3]}${L[4]?', aides '+L[4]:''}).`,ptsB:n=>` Ton record du jour : ${n}.`,envoi:'Ta grotte est faisable : tu peux l’envoyer !',
 partJ:(d,n,s)=>`Minelings, grotte du ${d} : ${n} points, ${s} mineurs sauvés sur 20. Tu fais mieux ?`,partC:n=>`Essaie ma grotte « ${n} » dans Minelings !`,copie:'Lien copié !',copieN:'Copie impossible',
 mes:'Mes grottes',mesP:'Dessine une grotte, réussis-la, puis envoie-la.',neuve:'Nouvelle grotte',vide:'Aucune grotte pour l’instant.',recue:'Reçue.',record:n=>`Record : ${n} sauvés sur 20.`,aReussir:'À réussir avant de pouvoir l’envoyer.',copier:'Copier et modifier',modifier:'Modifier',envoyer:'Envoyer',suppr:'Supprimer',mauvais:'Ce lien de grotte est abîmé. Demande qu’on te le renvoie.',plein:'Tu as déjà 30 grottes. Supprimes-en une, puis rouvre le lien.',maxR:'Quatre rochers au maximum.',aideE:'Glisse ton doigt pour creuser. Avec « Bouger », ou avec deux doigts, tu te déplaces dans la grotte.',
 retour:'Retour',annuler:'Annuler',essayer:'Essayer',metiers:'Options',nomG:'Nom de la grotte',sens:'Les mineurs partent',droite:'vers la droite',gauche:'vers la gauche',stockG:'Actions disponibles',sons:'Bruitages',musique:'Musique et ambiance',oui:'Oui',non:'Non',langue:'Langue',diag:'Version et diagnostic',
 outils:{main:'Bouger',air:'Creuser',roche:'Roche',cristal:'Cristal',entree:'Entrée',sortie:'Sortie',coffre:'Coffre',rocher:'Rocher'}});
Object.assign(TXT.en,{cont:'Continue',jour:'Daily',creer:'Create',vestC:'Wardrobe',regl:'Settings',jourT:d=>'Cave of '+d,sans:'Unnamed cave',share:'Share',edit:'Edit',
 pts:(n,L)=>`${n} points (miners ${L[0]}, chest ${L[1]}, speed ${L[2]}, unused jobs ${L[3]}${L[4]?', help '+L[4]:''}).`,ptsB:n=>` Your best today: ${n}.`,envoi:'Your cave can be solved: you can share it!',
 partJ:(d,n,s)=>`Minelings, cave of ${d}: ${n} points, ${s} miners saved out of 20. Can you beat that?`,partC:n=>`Try my cave “${n}” in Minelings!`,copie:'Link copied!',copieN:'Could not copy',
 mes:'My caves',mesP:'Draw a cave, solve it, then share it.',neuve:'New cave',vide:'No caves yet.',recue:'Received.',record:n=>`Best: ${n} saved out of 20.`,aReussir:'Solve it before you can share it.',copier:'Copy and edit',modifier:'Edit',envoyer:'Share',suppr:'Delete',mauvais:'This cave link is broken. Ask for it again.',plein:'You already have 30 caves. Delete one, then open the link again.',maxR:'Four boulders at most.',aideE:'Drag your finger to dig. Use “Move”, or two fingers, to travel along the cave.',
 retour:'Back',annuler:'Undo',essayer:'Try it',metiers:'Options',nomG:'Name of the cave',sens:'Miners start',droite:'to the right',gauche:'to the left',stockG:'Available jobs',sons:'Sound effects',musique:'Music and ambience',oui:'On',non:'Off',langue:'Language',diag:'Version and diagnostics',
 outils:{main:'Move',air:'Dig',roche:'Rock',cristal:'Crystal',entree:'Entrance',sortie:'Exit',coffre:'Chest',rocher:'Boulder'}});
const store=E.store;
let lang=store.load('lang',null)||((navigator.language||'fr').startsWith('fr')?'fr':'en');
/* ---------- Réglages ---------- */
const W=640,H=180,TOTAL=20,NEED=12,WALK=.4,FATAL=44,SPAWN=96;
const EXIT={x:0,y:0},LIFT={x:0,y:0},WATER=158;
let lv=0,LV,special=null;const inPool=(x,p=0)=>LV.pools.some(([a,b])=>x>a-p&&x<b+p);
const JOBS=['tunnel','hole','ladder','bridge','block','torch'];
const AIR=0,ROCK=1,HARD=2,WOOD=3,BOUL=4;
/* ---------- Hasard fixe : le niveau est toujours le même ---------- */
const hash=(x,y=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const sm=t=>t*t*(3-2*t);
const n1=(x,s)=>{const i=Math.floor(x/s),f=sm(x/s-i);return hash(i,s*7)*(1-f)+hash(i+1,s*7)*f};
const n2=(x,y,s)=>{const i=Math.floor(x/s),j=Math.floor(y/s),f=sm(x/s-i),g=sm(y/s-j);return(hash(i,j+s*99)*(1-f)+hash(i+1,j+s*99)*f)*(1-g)+(hash(i,j+1+s*99)*(1-f)+hash(i+1,j+1+s*99)*f)*g};
/* ---------- Terrain ---------- */
const map=new Uint8Array(W*H);
const at=(x,y)=>{x|=0;y|=0;return x<0||x>=W||y<0||y>=H?HARD:map[y*W+x]};
const solid=(x,y)=>at(x,y)!==AIR;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const terr=mk(W,H),tg=terr.getContext('2d'),back=mk(W,H),bg=back.getContext('2d');
function build(){
 map.fill(ROCK);
 LV.carve((x,a,b,v=AIR)=>{for(let y=Math.round(a);y<Math.round(b);y++)map[y*W+x]=v});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<10||x>=630||y<10||y>=168)map[y*W+x]=HARD;
}
// ravin aux bords irréguliers, du haut donné jusqu'à l'eau
const chasm=(a,b,top,c)=>{for(let y=top;y<168;y++){const j=n1(y,9)*5-2.5;for(let x=Math.round(a+j);x<b+j;x++)c(x,y,y+1)}};
const crk=new Uint8Array(W*H);
const inCrack=(x,y)=>LV.cracks?.some(([a,b,t,u])=>x>=a&&x<b&&y>=t&&y<u);
function crackMap(){
 crk.fill(0);
 for(const[a,b,t,u]of LV.cracks||[]){
  const run=(x,y,len,seed,dir)=>{for(let i=0;i<len&&x>=a;i++){const p=(x-a)/(b-a);crk[(y|0)*W+x]=1;if(p>.62)crk[((y|0)+1)*W+x]=1;
    const h=hash(x,seed);y+=h<.3?-1:h>.7?1:0;if(h>.44&&h<.56)y+=dir;if(hash(x+9,seed)>.93&&len-i>10&&seed<900)run(x-1,y,(len-i)*.5|0,seed+1000,h>.5?1:-1);x--}};
  for(let y=t,k=0;y<u;y+=11,k++)run(b+2,y,k%2?52:26,k*13+5,k%2?1:-1)}
}
function quartz(x,y){
 const u=x+y*.42,v=y-x*.18,ci=Math.floor(u/9),cj=Math.floor(v/19);let d1=99,d2=99,sx=0,id=0;
 for(let i=ci-1;i<=ci+1;i++)for(let j=cj-1;j<=cj+1;j++){const px=(i+.2+hash(i,j+300)*.6)*9,py=(j+.1+hash(i+77,j)*.8)*19,dx=(u-px)/4.6,dy=(v-py)/10.5,d=Math.abs(dx)+Math.abs(dy)*.9+dx*dx*.25;if(d<d1){d2=d1;d1=d;sx=dx;id=hash(i,j+900)}else if(d<d2)d2=d}
 if(d2-d1<.13)return[58,56,140];
 const t=id*26;
 if(Math.abs(sx)<.12)return[255,255,255];
 if(sx<0)return d1<.5?[172+t,218+t*.6,255]:[134+t,182+t*.6,250];
 return d1<.45?[126+t,132+t*.4,236]:[92+t,92+t*.3,206];
}
// pointes de cristal qui dépassent sur les côtés (décor seulement)
const spike=(x,y)=>{const n=Math.floor(y/7),l=1+hash(n,41)*4,h=1-Math.abs((y%7)-3)/3.5;for(let k=1;k<=l*h+.4;k++)if(at(x-k,y)===HARD||at(x+k,y)===HARD)return true;return false};
function paint(x0,y0,x1,y1){
 x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(W,Math.ceil(x1));y1=Math.min(H,Math.ceil(y1));
 const w=x1-x0,h=y1-y0;if(w<1||h<1)return;
 const im=tg.createImageData(w,h),d=im.data;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
  let m=at(x,y);if(m===BOUL)continue;if(!m){if(y>20&&y<150&&x>14&&x<626&&spike(x,y))m=HARD;else continue}
  let r,g,b;
  if(m===WOOD){const e=(x%8)===0;r=e?120:196;g=e?72:134;b=e?44:78;if(solid(x,y-1)){r*=.75;g*=.75;b*=.75}}
  else{
   const s=n2(x,y*1.8,14)*.5+n2(x,y,5)*.3+hash(x,y)*.2;
   r=78+s*52;g=70+s*46;b=104+s*56;
   if(m===HARD){r=62+s*30;g=70+s*32;b=92+s*34;if((x+y)%11===0){r+=18;g+=18;b+=20}}
   const up=!solid(x,y-1)||!solid(x,y-2),e1=!solid(x-1,y)||!solid(x+1,y)||!solid(x,y+1),e2=!solid(x-3,y)||!solid(x+3,y)||!solid(x,y+3)||!solid(x,y-5);
   if(up){r=214;g=166;b=132;if(hash(x,3)>.7){r-=24;g-=20;b-=14}}
   else if(e1){r+=46;g+=34;b+=30}else if(e2){r+=20;g+=14;b+=14}else{r*=.82;g*=.82;b*=.86}
   r*=LV.tint[0];g*=LV.tint[1];b*=LV.tint[2];
   if(m===ROCK&&crk[y*W+x]){r=14;g=12;b=22}else if(m===ROCK&&y&&crk[(y-1)*W+x]){r=r*1.35+18;g=g*1.35+18;b=b*1.3+16}
   if(m===HARD)[r,g,b]=quartz(x,y);
   if(m===ROCK&&!up&&hash(x>>1,y>>1)>.992){r=255;g=205;b=110}
  }
  const i=((y-y0)*w+x-x0)*4;d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;
 }
 tg.putImageData(im,x0,y0);
}
// fossiles dessinés sur la paroi du fond : visibles à la lampe, ou en creusant devant
const OS1='#efe4c8',OS2='#b9a983',OS0='#29263f';
const trait=(R,pts,w,c)=>{for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[p,q]=pts[i],n=Math.max(Math.abs(p-a),Math.abs(q-b),1);for(let k=0;k<=n;k++)R(Math.round(a+(p-a)*k/n),Math.round(b+(q-b)*k/n),w,w,c)}};
const FOSSIL={
 rex(x,y,R){ // tyrannosaure, 62 x 32
  const P=a=>a.map(([p,q])=>[x+p,y+q]);
  trait(R,P([[0,3],[8,8],[18,11],[30,10],[39,6],[45,5]]),2,OS2);
  for(const[p,q]of[[2,4],[6,7],[10,9],[14,10],[18,11],[22,11],[26,10],[30,10],[34,8],[38,6],[42,5]])R(x+p,y+q-1,2,3,OS1);
  for(let i=0;i<5;i++)trait(R,P([[24+i*3,12],[25+i*3,16],[23+i*3,20-i%2]]),1,OS1);
  R(x+16,y+11,7,4,OS1);trait(R,P([[19,15],[15,20],[20,25],[18,29]]),2,OS1);R(x+17,y+30,7,2,OS1);trait(R,P([[22,15],[24,21],[21,26],[25,30]]),2,OS2);R(x+24,y+30,6,2,OS2);
  trait(R,P([[37,12],[40,15],[38,17]]),1,OS1);
  R(x+44,y,16,7,OS1);R(x+46,y-1,10,1,OS1);R(x+48,y+2,3,3,OS0);R(x+56,y+2,1,1,OS0);R(x+46,y+9,13,3,OS1);for(let i=0;i<5;i++){R(x+49+i*2,y+7,1,1,OS1);R(x+50+i*2,y+8,1,1,OS2)}},
 crane(x,y,R){ // tricératops de face, 22 x 20
  R(x-10,y-4,21,9,OS2);R(x-8,y-6,17,11,OS1);for(let i=-8;i<9;i+=4)R(x+i,y-7,2,2,OS1);R(x-4,y+4,9,8,OS1);R(x-2,y+11,5,3,OS2);R(x-6,y+1,3,3,OS0);R(x+4,y+1,3,3,OS0);R(x-1,y+8,1,2,OS0);R(x+1,y+8,1,2,OS0);
  trait(R,[[x-7,y-3],[x-9,y-9]],2,'#fff7e2');trait(R,[[x+7,y-3],[x+9,y-9]],2,'#fff7e2');R(x,y+2,1,3,'#fff7e2')},
 ammonite(x,y,R){for(let a=0;a<15;a+=.09){const q=9.5*Math.exp(-a*.13);R(Math.round(x+Math.cos(a)*q),Math.round(y+Math.sin(a)*q),2,2,a%.72<.3?OS2:OS1)}},
 poisson(x,y,R){R(x-13,y-1,22,1,OS1);for(let i=0;i<7;i++){const h=1+Math.round(4*Math.sin((i+1)/8*Math.PI));R(x-9+i*3,y-1-h,1,h*2+1,OS1)}R(x+9,y-4,6,7,OS1);R(x+12,y-2,1,2,OS0);R(x+15,y-2,2,3,OS1);trait(R,[[x-13,y-1],[x-18,y-5]],1,OS1);trait(R,[[x-13,y-1],[x-18,y+4]],1,OS1)},
 os(x,y,R){trait(R,[[x-6,y+3],[x+6,y-3]],2,OS1);for(const[a,b]of[[-8,2],[-7,5],[6,-6],[8,-3]])R(x+a,y+b,3,3,OS1)},
 oeufs(x,y,R){for(const[a,c]of[[-8,'#d9e6c4'],[0,'#e6d7f0'],[8,'#cfe3ee']]){R(x+a-2,y-8,5,8,c);R(x+a-3,y-6,7,5,c);R(x+a-1,y-5,1,1,OS2);R(x+a+1,y-3,1,1,OS2)}for(let i=-13;i<14;i+=2)R(x+i,y-1-(i&2?1:0),3,2,'#8a6a45')}};
function paintBack(){
 const im=bg.createImageData(W,H),d=im.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=n2(x,y,22)*.6+n2(x+90,y*2,7)*.3+hash(x,y+7)*.1,i=(y*W+x)*4,q=Math.floor(s*6)/6;d[i]=(38+q*34)*LV.tint[0];d[i+1]=(38+q*30)*LV.tint[1];d[i+2]=(66+q*44)*LV.tint[2];d[i+3]=255}
 for(let i=0;i<crk.length;i++)if(crk[i]){d[i*4]*=.25;d[i*4+1]*=.25;d[i*4+2]*=.3}
 bg.putImageData(im,0,0);
 const R=(x,y,w,h,c)=>{bg.fillStyle=c;bg.fillRect(x,y,w,h)};
 const prop=(x,t,b)=>{R(x,t,4,b-t,'#7a4d35');R(x,t,1,b-t,'#a06a45');R(x+34,t,4,b-t,'#7a4d35');R(x+34,t,1,b-t,'#a06a45');R(x-4,t-1,46,5,'#8d5b3c');R(x-4,t-1,46,1,'#b87d52');R(x+17,t+4,1,6,'#33304f');R(x+15,t+10,5,5,'#c9853f')};
 const cry=(x,y,c,l)=>{for(const[dx,h,w]of[[0,7,9],[7,3,5],[-6,4,5]]){R(x+dx,y-h,1,h,'#d9cdb8');R(x+dx-(w>>1),y-h-1,w,1,l);R(x+dx-(w>>1),y-h-2,w,1,c);R(x+dx-(w>>1)+1,y-h-3,w-2,1,c);R(x+dx-1,y-h-3,1,1,l);R(x+dx+1,y-h-2,1,1,l)}};
 for(const[k,x,y]of LV.f||[])FOSSIL[k](x,y,R);
 // un étai ne passe jamais devant un fossile
 const FW={rex:[0,60,42],crane:[-11,22,30],poisson:[-18,36,14],ammonite:[-9,18,18],os:[-10,20,14]};
 const libre=(x,t,b)=>!(LV.f||[]).some(([k,fx,fy])=>FW[k]&&fx+FW[k][0]+6<x+42&&fx+FW[k][0]+FW[k][1]-6>x-4&&fy<b&&fy+FW[k][2]>t);
 LV.props((x,t,b)=>{if(libre(x,t,b))prop(x,t,b)},(x,y,k)=>cry(x,y,...[['#4fb3c8','#b8f3ff'],['#e06a8c','#ffc6d8'],['#f08a4b','#ffe0b8']][k]));
}
const ground=(x,y)=>{while(y<H&&!solid(x,y))y++;return y};
/* ---------- État ---------- */
let aides=0,signe=0,ferry=null,rocks=[],past=[],mark=null,chest,bats=[],eyes=[],conf=[],ladders=[],stuckTip,M,torches,parts,stock,tick,spawned,saved,lost,job,paused,fast,tips=true,step,hint,bridges,torchDown,endT;
function reset(){
 LV=special?special.def:LEVELS[lv];rocks=[];past=[];mark=null;EXIT.x=LV.exit[0];LIFT.x=LV.lift[0];build();rocks=(LV.rocks||[]).map(([x,y])=>({x,y,s:'pose',t:0,v:0}));for(const b of rocks)eachRock(b,(x,y)=>map[y*W+x]=BOUL);mapDirty=true;crackMap();for(let i=0;i<cold.length;i++)cold[i]=at(i%LW*2+1,(i/LW|0)*2+1)===HARD?1:0;paintBack();paint(0,0,W,H);M=[];torches=[];ladders=[];stuckTip=false;parts=[];stock={...LV.stock};tick=0;spawned=saved=lost=0;job=null;paused=false;fast=false;step=0;hint=null;bridges=0;torchDown=false;endT=0;
 seen.fill(0);lit.fill(0);EXIT.y=ground(EXIT.x,LV.exit[1]);LIFT.y=ground(LIFT.x,LV.lift[1]);cam.snap=true;cam.z=1;setScale();
 aides=0;signe=0;for(let i=0;i<map.length;i+=3)signe=Math.imul(signe,31)+map[i]|0; // empreinte du terrain, pour reprendre une partie
 ferry=null;if(LV.ferry){const{kind,a,b,c0,c1}=LV.ferry,A={x:a[0],y:ground(a[0]-a[2]*2,a[1]),d:a[2]},Z={x:b[0],y:ground(b[0]+b[2]*2,b[1]),d:b[2]};ferry={kind,a:A,b:Z,c0:{x:c0,y:A.y},c1:{x:c1,y:Z.y},x:c0,y:A.y,p:0,v:0,s:'A',t:0,n:0}}
 chest={x:LV.c[0],y:ground(LV.c[0],LV.c[1]),open:0};conf=[];
 bats=LV.b.map((x,i)=>{let y=i%2&&!solid(x,120)?120:0;for(let k=0;!y&&k<150;k+=3)if(!solid(x,20+k))y=20+k;while(y>10&&!solid(x,y-1))y--;return{x,y,t:0,v:0}});
 eyes=[];for(let k=0;k<90&&eyes.length<6;k++){const x=30+hash(k,LV.id+60)*580|0;let y=30+hash(k,LV.id+61)*110|0;if(solid(x,y))continue;y=ground(x,y)-7;if(y<150&&!solid(x+4,y)&&!solid(x-4,y)&&Math.abs(x-LIFT.x)>50&&eyes.every(e=>Math.abs(e.x-x)>60))eyes.push({x,y,p:hash(k,3)*9})}
 ui();
}
const litAt=(x,y)=>lit[(y>>1)*LW+(x>>1)]||0;
function decor(){ // chaque pas de jeu
 if(!chest.open){const m=M.find(m=>m.s!=='gone'&&m.s!=='in'&&Math.abs(m.x-chest.x)<7&&Math.abs(m.y-chest.y)<9);
  if(m){chest.open=1;if(PRIX[LV.id])store.save('coffre-'+LV.id,true);for(let i=0;i<34;i++)parts.push({x:chest.x,y:chest.y-8,vx:(Math.random()-.5)*2.2,vy:-1-Math.random()*1.9,l:50+Math.random()*40,c:['#ffd166','#fff0b0','#ff6b9d','#6be0ff'][i%4]});
   [660,880,1100,1320].forEach((f,i)=>setTimeout(()=>beep(f,.13,'triangle',f,.07),i*80));E.haptic('success');E.announce(TXT[lang].gem)}}
 else chest.open++;
 for(const b of bats){if(!b.t){if(litAt(b.x,b.y+3)>.45&&++b.v>25){b.t=1;b.d=b.x>W/2?-1:1;beep(1900,.05,'sine',2600,.025)}}else if(b.t<400){b.t++;b.x+=b.d*1.1;b.y+=Math.sin(b.t*.16)*.7+(b.t<26?.55:-.12)}}
}
/* ---------- Lumière : grille de 2 px ---------- */
const LW=W/2,LH=H/2,seen=new Uint8Array(LW*LH),lit=new Float32Array(LW*LH),tgt=new Float32Array(LW*LH),lc=mk(LW,LH),lg=lc.getContext('2d'),li=lg.createImageData(LW,LH);
for(let i=3;i<li.data.length;i+=4)li.data[i]=255;
function cast(x,y,a0,a1,R,I){
 const n=Math.ceil((a1-a0)*R/2)+1;
 for(let k=0;k<n;k++){const a=a0+(a1-a0)*k/(n-1||1),dx=Math.cos(a)*2,dy=Math.sin(a)*2;let px=x,py=y,pen=0;
  for(let d=0;d<R;d+=2){const q=d/R,v=I*(1-q*q),i=(py>>1)*LW+(px>>1);if(px<0||py<0||px>=W||py>=H)break;if(v>tgt[i])tgt[i]=v;if(v>.1)seen[i]=1;const q2=at(px,py);if(q2&&(pen+=q2===HARD?.5:inCrack(px,py)?1:2)>(inCrack(px,py)?9:6))break;px+=dx;py+=dy}}
}
const cold=new Uint8Array(LW*LH);
let lampX=[];const setLamp=()=>{lampX=Array.from({length:LW},(_,x)=>teinteX(x*2))};
function light(){
 tgt.fill(0);const T=Math.PI*2;
 cast(LIFT.x,LIFT.y-16,0,T,34,.9);cast(EXIT.x,EXIT.y-14,0,T,34,.95);
 for(const m of M){if(m.s==='gone')continue;const y=m.y-11;
  if(m.s==='block'){cast(m.x,y,0,T,56,1);continue}
  cast(m.x,y,0,T,13,.8);const a=m.dir>0?0:Math.PI,u=.42,v=.75;cast(m.x+m.dir*3,y,m.dir>0?a-u:a-v,m.dir>0?a+v:a+u,66,1)}
 for(const t of torches)cast(t.x,t.y-2,0,T,88,t.out?0:1);
 // un rocher qui bouge se voit, même loin des lampes
 for(const b of rocks)if(b.s==='tremble'||b.s==='chute'){const y=Math.min(b.y+RR+7,H-2);cast(b.x,y,0,T,44,.85);cast(b.x-RR-2,y,0,T,30,.7);cast(b.x+RR+2,y,0,T,30,.7)}
 const d=li.data;
 for(let i=0;i<lit.length;i++){lit[i]+=(tgt[i]-lit[i])*.3;const v=lit[i],s=seen[i],j=i*4;if(cold[i]){d[j]=s?64+v*178:0;d[j+1]=s?76+v*179:0;d[j+2]=s?138+v*117:0;continue}const c=lampX[i%LW];d[j]=(s?66:0)+v*(s?c[0]-66:c[0]*.94);d[j+1]=(s?74:0)+v*(s?c[1]-74:c[1]*.93);d[j+2]=(s?128:0)+v*(s?c[2]-128:c[2]*.84)}
 lg.putImageData(li,0,0);
}
/* ---------- Son ---------- */
let ac,snd=store.load('son',true),mus=store.load('musique',snd),muet=store.load('muet',false);
function beep(f,t=.08,type='square',to=f,v=.05){if(!snd||muet||!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(ac.destination);o.start();o.stop(n+t)}
function wake(){try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}ambiance()}
/* ---------- Ambiance : souffle, gouttes et petite musique, calculés sur place (aucun fichier) ---------- */
let amb=null;
function ambiance(){
 const on=mus&&!muet&&!document.hidden&&ac;
 if(!on){if(amb){const a=amb;amb=null;clearInterval(a.h);a.sortie.gain.setTargetAtTime(0,ac.currentTime,.15);setTimeout(()=>{try{a.vent.stop();a.sortie.disconnect()}catch{}},900)}return}
 if(amb)return;
 const sortie=ac.createGain(),echo=ac.createDelay(1),retour=ac.createGain(),doux=ac.createBiquadFilter();
 sortie.gain.value=0;sortie.gain.setTargetAtTime(.8,ac.currentTime,1.2);sortie.connect(ac.destination);
 echo.delayTime.value=.42;retour.gain.value=.42;doux.type='lowpass';doux.frequency.value=1700;echo.connect(doux).connect(retour).connect(echo);doux.connect(sortie);
 const buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=buf.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+(Math.random()*2-1)*.02)/1.02;d[i]=v*3.5*Math.min(1,i/4000,(d.length-i)/4000)}
 const vent=ac.createBufferSource(),filtre=ac.createBiquadFilter(),gv=ac.createGain();vent.buffer=buf;vent.loop=true;filtre.type='lowpass';filtre.frequency.value=260;gv.gain.value=.05;vent.connect(filtre).connect(gv).connect(sortie);vent.start();
 const note=(f,q,l,g,type='sine')=>{const o=ac.createOscillator(),e=ac.createGain();o.type=type;o.frequency.value=f;e.gain.setValueAtTime(0,q);e.gain.linearRampToValueAtTime(g,q+.05);e.gain.exponentialRampToValueAtTime(.0001,q+l);o.connect(e);e.connect(sortie);e.connect(echo);o.start(q);o.stop(q+l+.05)};
 const goutte=q=>{const o=ac.createOscillator(),e=ac.createGain(),f=900+Math.random()*900;o.frequency.setValueAtTime(f,q);o.frequency.exponentialRampToValueAtTime(f*1.9,q+.05);e.gain.setValueAtTime(.05,q);e.gain.exponentialRampToValueAtTime(.0001,q+.11);o.connect(e);e.connect(sortie);e.connect(echo);o.start(q);o.stop(q+.15)};
 // gamme de cinq notes : tout va avec tout. Quatre accords lents, une mélodie qui se promène
 const G=[0,3,5,7,10],BASSE=[0,-4,3,-2],ton=146.83,hz=n=>ton*2**(n/12),T=.62;
 let q=ac.currentTime+.8,k=0,p=4,g=ac.currentTime+3;
 const h=setInterval(()=>{const now=ac.currentTime;if(q<now-1)q=now+.2;
  while(q<now+1.4){const b=(k>>3)%4,m=(k>>5)%4;
   if(k%8===0){note(hz(BASSE[b]-12),q,4.6,.075);note(hz(BASSE[b]-5),q+.04,4.2,.03,'triangle')}
   if(m!==3&&hash(k%128,(k>>7)+5)<(k%2?.32:.6)){p=Math.max(0,Math.min(9,p+Math.round((hash(k,91)-.5)*5)));note(hz(G[p%5]+12*(p/5|0)+12),q,1.7,.032,'triangle')}
   k++;q+=T}
  while(g<now+1.4){goutte(g);if(Math.random()<.3)goutte(g+.16+Math.random()*.2);g+=2.5+Math.random()*6}},350);
 amb={sortie,vent,h}}
/* ---------- Rochers : dans la paroi, ils tombent quand on creuse dessous ---------- */
const RR=8,inRock=(x,y)=>x*x+y*y<=RR*RR+4;
let mapDirty=true;
const eachRock=(b,f)=>{for(let y=-RR;y<=RR;y++)for(let x=-RR;x<=RR;x++)if(inRock(x,y))f(b.x+x,Math.round(b.y)+y)};
const touch=(b,x0,y0,x1,y1)=>{let r=false;eachRock(b,(x,y)=>{if(x>=(x0|0)&&x<x1&&y>=(y0|0)&&y<y1)r=true});return r};
const stamp=(b,v)=>{eachRock(b,(x,y)=>{if(x>=0&&x<W&&y>=0&&y<H&&at(x,y)!==HARD)map[y*W+x]=v});mapDirty=true;paint(b.x-14,b.y-14,b.x+15,b.y+15)};
function breakRock(b){b.s='gone';stamp(b,AIR);puff(b.x,b.y,30,'#b9b2c4',1.4);beep(160,.2,'square',60,.08);E.haptic('tap')}
function rockStep(b){
 if(b.s==='gone')return;
 if(b.s==='pose'){ // tient tant que la roche dessous est assez épaisse
  for(let k=1;k<7;k++)if(!solid(b.x,b.y+RR+k)){b.s='tremble';b.t=0;break}
  if(b.s==='tremble'&&b.fallen){for(let k=1;k<4;k++)if(solid(b.x,b.y+RR+k))b.s='pose'}
  return}
 b.t++;
 if(b.s==='tremble'){if(b.t%8===0){puff(b.x-5+Math.random()*10,b.y+RR+4,2,'#b9b2c4',.5);beep(70+Math.random()*20,.07,'sawtooth',45,.05)}if(b.t>110){stamp(b,AIR);b.s='chute';b.v=.5;b.y0=b.y}return}
 b.v=Math.min(b.v+.12,3.2);
 for(let n=b.v;n>0;n--){
  const y=b.y+1;let hit=false;
  if(y-b.y0>9)for(let x=-RR+2;x<RR-1;x++){let h=RR;while(!inRock(x,h))h--;if(solid(b.x+x,Math.round(y)+h))hit=true}
  else for(let x=-RR;x<=RR;x++){const h=Math.round(y)+RR;for(let k=-RR;k<=0;k++)if(at(b.x+x,h+k)!==AIR&&at(b.x+x,h+k)!==HARD&&inRock(x,RR+k))map[(h+k)*W+b.x+x]=AIR}
  if(hit){b.y=Math.round(b.y);b.s='pose';b.fallen=1;stamp(b,BOUL);puff(b.x,b.y+RR,22,'#d6a684',1.3);beep(90,.3,'square',40,.1);E.haptic('heavy');
   for(const m of M)if(m.s!=='gone'&&m.s!=='in'&&Math.abs(m.x-b.x)<RR+3&&m.y>b.y-RR&&m.y<b.y+RR+6)lose(m);break}
  b.y=y;if(b.y>WATER+10){b.s='gone';if(inPool(b.x,8))puff(b.x,WATER,26,'#8fe3f5',1.8);paint(b.x-16,0,b.x+16,H);mapDirty=true;return}
 }
 paint(b.x-14,b.y-24,b.x+15,b.y+16);
}
/* ---------- Wagonnet et ascenseur : une navette entre deux arrêts ---------- */
const CAP=4;
const riders=()=>M.filter(m=>m.s==='ride'),waiting=()=>M.filter(m=>m.s==='wait');
const near1=(m,s)=>Math.abs(m.y-s.y)<9;
// avance d'un pas en suivant le sol
function glide(m,d){m.x+=d;let k=0;while(k<5&&solid(m.x,m.y-1)){m.y--;k++}k=0;while(k<5&&!solid(m.x,m.y)){m.y++;k++}}
// vrai si la navette s'occupe de ce mineur
function board(m){
 const f=ferry;if(!f)return false;
 if(near1(m,f.a)&&m.dir===f.a.d){const g=(f.a.x-m.x)*m.dir;if(g>-6&&g<=5+waiting().length*5){m.after=m.s;m.s='wait';m.w=f.n++;m.nt=0;return true}}
 // à l'arrivée, une barrière : on ne repart pas dans le vide
 if(near1(m,f.b)&&m.dir===-f.b.d){const g=(m.x-f.b.x)*f.b.d;if(g>-6&&g<3){m.dir*=-1;m.nt=0}}
 return false}
function ferryStep(){
 const f=ferry;if(!f)return;f.t++;const R=riders();
 if(f.s==='A'){
  const q=waiting().sort((a,b)=>a.w-b.w);
  q.forEach((m,i)=>{const g=(f.a.x-m.x)*f.a.d-2-i*5;if(g>.4)glide(m,f.a.d*WALK);else if(i===0&&R.length<CAP&&f.t>14){m.s='ride';m.slot=R.length;m.y=f.y;f.t=0;beep(520,.05)}});
  if(R.length===CAP&&f.t>20||R.length&&f.t>70){f.s='go';f.v=0}
 }else if(f.s==='go'||f.s==='back'){
  const L=Math.hypot(f.c1.x-f.c0.x,f.c1.y-f.c0.y),o=f.s==='go'?1:-1,left=o>0?(1-f.p)*L:f.p*L;
  f.v=Math.min(f.v+.02,1.15,.12+left*.045);f.p=Math.max(0,Math.min(1,f.p+o*f.v/L));
  if(f.t%(f.kind==='cart'?16:22)===0&&R.length)beep(f.kind==='cart'?150:240,.03,'square',f.kind==='cart'?110:260,.025);
  if(left<.3){f.p=o>0?1:0;f.s=o>0?'B':'A';f.t=0}
 }else if(f.t>12){f.t=0;const m=R.sort((a,b)=>b.slot-a.slot)[0];if(m){m.x=f.b.x+f.b.d*3;m.y=ground(m.x,f.b.y-10);m.dir=f.b.d;m.s=m.after||'walk';m.t=0;beep(640,.05)}else{f.s='back';f.v=0}}
 f.x=f.c0.x+(f.c1.x-f.c0.x)*f.p;f.y=f.c0.y+(f.c1.y-f.c0.y)*f.p;
 for(const m of riders()){const x=f.x+(m.slot-(CAP-1)/2)*5.5*f.a.d;m.x+=Math.max(-1.6,Math.min(1.6,x-m.x));m.y=f.y}
}
/* ---------- Simulation ---------- */
const puff=(x,y,n,c,p=1)=>{for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*1.6*p,vy:-Math.random()*1.4*p,l:20+Math.random()*24,c})};
function clear(x0,y0,x1,y1){mapDirty=true;for(const b of rocks)if(b.s!=='gone'&&b.s!=='chute'&&x1>b.x-8&&x0<b.x+9&&y1>b.y-8&&y0<b.y+9&&touch(b,x0,y0,x1,y1))breakRock(b);for(let y=y0|0;y<y1;y++)for(let x=x0|0;x<x1;x++)if(at(x,y)!==HARD&&x>=0&&x<W&&y>=0&&y<H)map[y*W+x]=AIR;paint(x0-6,y0-6,x1+6,y1+6)}
const wallAhead=(m,n)=>{for(let d=1;d<=n;d++)for(const h of[5,8,11])if(solid(m.x+m.dir*d,m.y-h))return d;return 0};
const nope=m=>{E.haptic('error');m.no=80;puff(m.x+m.dir*5,m.y-8,12,'#ffe9a8',1.3);beep(1250,.12,'triangle',900,.07);setTimeout(()=>beep(1250,.16,'triangle',700,.05),110)};
function lose(m){drop(m);m.s='gone';lost++;puff(m.x,m.y-6,18,'#fff6e0');beep(300,.35,'triangle',80,.08);ui()}
// en attente : le mineur marche jusqu'au ravin (arm) ou jusqu'au mur (armT)
const armed=m=>m.s==='arm'||m.s==='armT'||m.s==='armL';
// demi-tour contre une paroi ; plusieurs de suite au même endroit = coincé
function turn(m){const d=Math.abs(m.x-(m.tx??-99));m.dir*=-1;m.nt=d>2&&d<22?(m.nt||0)+1:0;m.tx=m.x;
 m.pin=(d<2.5||buried(m))&&!guarded(m)?(m.pin||0)+1:0;if(m.pin>5){m.pin=0;free1(m)}}
// un bloqueur juste à côté : le mineur n'est pas coincé, il attend
const buried=m=>{for(let h=1;h<12;h++)if(solid(m.x,m.y-h))return true;return false};
const guarded=m=>M.some(b=>b!==m&&b.s==='block'&&Math.abs(b.x-m.x)<12&&Math.abs(b.y-m.y)<14);
// pris dans le décor (planches posées sur lui, rebord étroit...) : remonte sur la surface la plus proche
function free1(m){
 const ok=(x,y)=>{if(!solid(x,y))return false;for(let h=1;h<13;h++)if(solid(x,y-h)||h>5&&(solid(x-2,y-h)||solid(x+2,y-h)))return false;return true};
 for(let dy=0;dy<22;dy++)for(const dx of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8]){const x=m.x+dx,y=m.y-dy;if((dy||Math.abs(dx)>2)&&ok(x,y)){m.x=x;m.y=y;m.nt=0;m.tx=null;puff(x,y-2,5,'#d6a684',.7);beep(420,.12,'triangle',620);return}}
}
// échelle : cherche le haut de la paroi devant le mineur, s'il y a la place de passer
function climbTop(m,d){
 const wx=Math.round(m.x+m.dir*d);
 for(let y=m.y;y>m.y-110&&y>14;y--){
  if(solid(m.x,y-12)&&at(m.x,y-12)!==WOOD)return null; // des planches ne retiennent personne
  let ok=true;for(let h=1;h<13&&ok;h++)if(solid(wx,y-h)||solid(wx+m.dir*2,y-h))ok=false;
  if(ok)return{x:m.x,wx:wx+m.dir,dir:m.dir,top:y,bot:m.y}}
 return null}
// une échelle posée d'en haut ne se remonte que si un mur barre la route : sinon on passe dessous
const ladderAt=m=>ladders.find(l=>l.dir===m.dir&&Math.abs(l.x-m.x)<=2.5&&m.y>l.top+5&&m.y<=l.bot+5&&(!l.haut||wallAhead(m,9)));
const startClimb=(m,l)=>{m.s='climb';m.l=l;m.x=l.x;m.nt=0};
// bord : rien sous le prochain pas (même mesure que walk)
const edge=m=>{const nx=m.x+m.dir*WALK;for(let k=-1;k<5;k++)if(solid(nx,m.y+k))return false;return true};
// sol sous un point ; 0 = sans fond (ravin ou eau)
const ground0=(x,y)=>{while(y<H&&!solid(x,y))y++;return y>=166&&at(x,y)===HARD||y>=H?0:y};
// échelle vers le bas : seulement si la chute serait mortelle et qu'il y a un sol
function dropLadder(m){
 if(!edge(m))return null;
 const nx=m.x+m.dir*WALK,b=ground0(nx,m.y+5);if(!b||b-m.y<=FATAL-2)return null;
 for(let k=4;k>=0;k--){const x=Math.round(nx+m.dir*k),g=ground0(x,m.y-1);if(g>=b-4)return{x,wx:Math.round(m.x)-m.dir,dir:-m.dir,top:m.y,bot:g,haut:1}}
 return null}
// échelle déjà en place juste devant le bord
const below=m=>ladders.find(l=>{const d=(l.x-m.x)*m.dir;if(d<-1||d>14||Math.abs(l.top-m.y)>6||l.bot-m.y<10)return false;for(let k=1;k<=d;k++)if(solid(m.x+m.dir*k,m.y-4))return false;return true});
const startDown=(m,l,after)=>{m.after=after;m.s='desc';m.l=l;m.nt=0};
function walk(m){
 for(const b of M)if(b.s==='block'&&b!==m&&Math.abs(b.y-m.y)<14){const g=(b.x-m.x)*m.dir;if(g>0&&g<7){m.dir*=-1;m.nt=0;return}}
 const l=ladderAt(m);if(l)return startClimb(m,l);
 const nx=m.x+m.dir*WALK;
 if(solid(nx+m.dir*2,m.y-7)||solid(nx+m.dir*2,m.y-11)){turn(m);return}
 let y=m.y;
 if(solid(nx,y-1)){let k=1;while(k<6&&solid(nx,y-1-k))k++;if(k>5){turn(m);return}y-=k}
 else{let k=0;while(k<5&&!solid(nx,y+k))k++;if(k>4){const l=below(m);if(l)return startDown(m,l,armed(m)?m.s:'walk');m.x=nx;m.fy=y;m.v=.6;m.after=armed(m)?m.s:'walk';m.s='fall';return}y+=k}
 m.x=nx;m.y=y;
}
function upd(m){
 m.t++;if(m.no)m.no--;const was=m.s;
 if(m.s==='gone')return;
 if(m.s==='in'){if(m.t>26){m.s='gone';saved++;beep(660,.09);setTimeout(()=>beep(990,.12),80);ui()}return}
 if(m.s!=='fall'&&m.s!=='build'&&m.s!=='down'&&m.s!=='climb'&&m.s!=='desc'&&m.s!=='ride'&&!solid(m.x,m.y)&&!solid(m.x,m.y+1)){if(m.s==='block')stock.block++;m.fy=m.y;m.v=.6;m.after=armed(m)?m.s:'walk';m.s='fall';ui()}
 if((m.s==='walk'||armed(m))&&board(m))return;
 switch(m.s){
 case'walk':walk(m);break;
 case'arm':{
  let k=0;const ex=m.x+m.dir*3;while(k<9&&!solid(ex,m.y+k))k++;
  if(k>8&&!solid(ex,m.y-3)){m.s='build';m.t=0;m.n=0;m.bx=m.x+m.dir}else walk(m);break}
 case'armL':{const d=wallAhead(m,3),l=d&&!ladderAt(m)&&climbTop(m,d);if(l){ladders.push(l);beep(300,.2,'square',600);startClimb(m,l);break}const b=!d&&!below(m)&&dropLadder(m);if(b){ladders.push(b);beep(600,.2,'square',300);startDown(m,b,'walk')}else{walk(m);if(m.s==='climb'){stock.ladder++;ui()}}break}
 case'climb':{const x=Math.round(m.x),y=Math.round(m.y);let p=false;for(let i=-4;i<=4;i++)for(let k=1;k<15;k++)if(at(x+i,y-k)===WOOD){map[(y-k)*W+x+i]=AIR;p=true}if(p){mapDirty=true;paint(x-10,y-20,x+11,y+4);puff(x,y-13,6,'#c4864e');beep(180,.08,'square',90)}}m.y-=.45;if(m.t%14===0)beep(260+(m.l.bot-m.y)*4,.03);if(m.y<=m.l.top){m.y=m.l.top;m.x=m.l.wx;m.s='walk'}break;
 case'desc':{const l=m.l,o=l.x-m.x;m.x+=Math.sign(o)*Math.min(.6,Math.abs(o));m.y+=.6;if(m.t%14===0)beep(260+(l.bot-m.y)*4,.03);
  if(m.y>=l.bot||m.y>l.top+3&&solid(m.x,Math.floor(m.y))){m.y=Math.min(l.bot,Math.floor(m.y));m.s=m.after||'walk'}break}
 case'armT':{const d=wallAhead(m,7);if(d&&at(m.x+m.dir*7,m.y-8)!==HARD){m.s='bash';m.t=0}else{const o=m.dir,h=at(m.x+o*4,m.y-8)===HARD;walk(m);if(h&&m.dir!==o){m.dir=o;nope(m);m.dir=-o}}break}
 case'build':
  if(m.t%15===0){
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=Math.round(m.bx)+m.dir*i,y=m.y+j;if(at(x,y)===AIR)map[y*W+x]=WOOD}
   mapDirty=true;paint(m.bx-10,m.y-6,m.bx+10,m.y+9);m.bx+=m.dir*4;m.x=m.bx-m.dir*2;m.n+=4;beep(210+m.n*5,.05);
   let ok=false;for(let j=-4;j<4;j++)if(solid(m.bx+m.dir,m.y+j))ok=true;
   if(ok){/* raccord avec l'autre bord, sans interstice */for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=Math.round(m.bx)+m.dir*i,y=m.y+j;if(at(x,y)===AIR)map[y*W+x]=WOOD}paint(m.bx-10,m.y-6,m.bx+10,m.y+9);m.s='walk';bridges++}else if(m.n>=64){m.s='walk';m.dir*=-1;m.x+=m.dir*2}
  }break;
 case'bash':
  if(m.t%5===0){
   const f=m.x+m.dir*7;let hard=false;for(let h=3;h<14;h++)if(at(f,m.y-h)===HARD)hard=true;
   if(hard){nope(m);m.s='walk';m.dir*=-1;break}
   clear(Math.min(m.x,f),m.y-16,Math.max(m.x,f)+1,m.y);m.x+=m.dir;
   for(const[a,b]of LV.cracks||[])if(m.dir>0&&m.x>a+(b-a)*.3&&m.x<b&&m.t%10===0){for(let i=0;i<4;i++)parts.push({x:m.x-4+Math.random()*12,y:m.y-15,vx:(Math.random()-.5)*.3,vy:.1,l:34,c:'#b9c4cf'});beep(70,.09,'sawtooth',45,.05)}
   if(m.t%15===0){puff(f,m.y-7,3,'#d6a684');beep(120,.05,'square',70)}
   if(!wallAhead(m,14))m.s='walk';
  }break;
 case'down':
  if(m.t%6===0){
   if(at(m.x,m.y)===HARD){nope(m);m.s='walk';if(m.y===m.y0){stock.hole++;ui()}break}
   clear(m.x-6,m.y,m.x+6,m.y+1);m.y++;for(const l of ladders)if(Math.abs(l.x-m.x)<10&&m.y>l.bot&&m.y-l.bot<4)l.bot=m.y;if(m.t%18===0){puff(m.x,m.y,3,'#d6a684');beep(110,.05,'square',60)}
   if(!solid(m.x,m.y)&&!solid(m.x,m.y+1)&&!solid(m.x,m.y+2)){m.s='fall';m.fy=m.y;m.v=.6;m.after='walk'}
  }break;
 case'throw':
  if(m.t===14){m.tc={x:m.x+m.dir*3,y:m.y-10,vx:1.6*m.dir,vy:-1.6,t:0};torches.push(m.tc);beep(400,.15,'triangle',800)}
  if(m.t>14&&(m.tc.rest||m.t>260))m.s='walk';break;
 case'fall':{
  m.v=Math.min(m.v+.06,2.3);let n=m.v;
  // une échelle dans le trou amortit la chute
  if(ladders.some(l=>Math.abs(l.x-m.x)<14&&m.y>=l.top-2&&m.y<=l.bot)){m.fy=m.y;m.v=Math.min(m.v,1.1)}
  while(n>0){const d=Math.min(1,n);if(solid(m.x,m.y+d)){m.y=Math.floor(m.y+d);if(m.y-m.fy>FATAL)return lose(m);m.s=m.after||'walk';break}m.y+=d;n-=d}
  if(m.y>WATER+4&&inPool(m.x,8)){puff(m.x,WATER,12,'#8fe3f5',1.6);lose(m)}
  break}
 }
 // enchaîne l'ordre d'avance ; après un pont ou une échelle, s'éloigne d'abord un peu du bord
 if(m.q&&m.s==='walk'){if(was==='build'||was==='climb'||was==='desc')m.qw=30;if(m.qw>0)m.qw--;else{const j=m.q;m.q=null;begin(m,j)}}
 if((m.s==='walk'||armed(m))&&Math.abs(m.x-EXIT.x)<2&&Math.abs(m.y-EXIT.y)<12){/* métier pas encore utilisé : rendu */if(armed(m))stock[DOING[m.s]]++;drop(m);m.s='in';m.t=0;ui()}
}
function torchStep(t){
 t.t++;if(t.rest)return;t.vy+=.05;const nx=t.x+t.vx;if(solid(nx,t.y))t.vx*=-.35;else t.x=nx;
 const s=Math.sign(t.vy);for(let n=Math.abs(t.vy);n>0;n--){if(solid(t.x,t.y+s)){if(s>0){t.rest=true;torchDown=true}t.vy=0;break}t.y+=s*Math.min(1,n)}
 if(t.y>WATER&&inPool(t.x,6)){t.rest=t.out=true;puff(t.x,WATER,10,'#8fe3f5');}
}
const act=()=>M.filter(m=>m.s!=='gone'&&m.s!=='in');
const front=f=>act().filter(f).sort((a,b)=>b.x-a.x)[0];
const lookAt=(m,f=.5)=>cam.goal={x:m.x-vw/cam.s*f,y:m.y-vh/cam.s*.55};
// mineurs hors de l'écran : un bouton de chaque côté, le plus proche d'abord
const offs=d=>act().filter(m=>d<0?m.x<cam.x:m.x>cam.x+vw/cam.s).sort((a,b)=>(a.x-b.x)*d);
function edges(){for(const[id,d]of[['eL',-1],['eR',1]]){const n=mode==='play'?offs(d).length:0,e=$(id);if(e.n!==n){e.n=n;e.hidden=!n;e.lastChild.textContent=n;e.setAttribute('aria-label',TXT[lang].off(n))}}}
/* ---------- Aide pas à pas ---------- */
const free=m=>m.s==='walk';
const LEVELS=[
{ // 1 : le ravin, le mur, la corniche
 lift:[48,50],exit:[592,120],pools:[[180,218]],tint:[1,1,1],stock:{tunnel:3,hole:3,ladder:3,bridge:3,block:4,torch:4},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x,17)*3-1.5,t=n1(x+500,13)*10-5;
   if(x>=16&&x<272)c(x,27+t,74+f);
   if(x>=300&&x<622)c(x,30+t,(x<480?74:140)+f);
   if(x>=350&&x<480){c(x,89+t*.3,108+f);if(x<452)c(x,120-t*.4,140+f);else c(x,100,140+f)}}
  chasm(180,218,60,c)},
 props(prop,cry){prop(88,38,78);prop(232,38,78);prop(318,40,78);prop(520,60,144);cry(138,77,0);cry(256,77,1);cry(374,111,0);cry(384,143,1);cry(505,143,0);cry(562,143,1)},
 steps:[
  {job:'bridge',who:()=>front(m=>free(m)&&m.dir>0&&m.x>146&&m.x<178)},
  {job:'block',now:1,who:()=>front(m=>free(m)&&m.x<172)},
  {job:'free',who:()=>bridges&&front(m=>m.s==='block'&&m.x<180)},
  {job:'tunnel',who:()=>front(m=>free(m)&&m.dir>0&&m.x>240&&m.x<272)},
  {job:'torch',who:()=>front(m=>free(m)&&m.dir>0&&m.x>392&&m.x<440&&m.y<90)},
  {job:'hole',who:()=>{if(ladders.some(l=>l.haut))return null;const m=front(m=>free(m)&&m.x>354&&m.x<478&&m.y<90);return m&&(torchDown&&m.x>360||m.x>428)?m:null}}]},
{ // 2 : enchaîner, tunnel + pont puis échelle + pont
 lift:[42,46],exit:[596,66],cracks:[[130,176,22,92]],pools:[[176,214],[520,558]],tint:[.78,1.04,.98],stock:{tunnel:2,hole:2,ladder:3,bridge:3,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+40,17)*2-1,t=n1(x+900,13)*8-4;
   if(x>=16&&x<130)c(x,25+t,64+f);
   if(x>=176&&x<332)c(x,24+t,64+f);
   if(x>=332&&x<366)c(x,10,79,HARD);
   if(x>=232&&x<430)c(x,79+t*.25,102+f);
   if(x>=420&&x<470)c(x,46+t,130+f);
   if(x>=470&&x<622)c(x,44+t,84+f)}
  chasm(176,214,50,c);chasm(520,558,70,c)},
 props(prop,cry){prop(70,34,68);prop(250,32,68);prop(376,80,104);prop(572,50,88);cry(104,67,2);cry(238,67,0);cry(306,67,2);cry(300,105,0);cry(402,105,2);cry(446,133,1);cry(496,87,0)},
 steps:[
  {job:'tunnel',who:()=>front(m=>free(m)&&m.dir>0&&m.x>62&&m.x<128)},
  {job:'bridge',now:1,who:()=>front(m=>m.s==='armT')},
  {job:'block',who:()=>M.some(m=>m.s==='armT'||m.s==='bash')&&front(m=>free(m)&&m.dir>0&&m.x>88&&m.x<130)},
  {job:'hole',who:()=>front(m=>free(m)&&m.dir>0&&m.x>300&&m.x<332&&m.y<72)},
  {job:'ladder',who:()=>front(m=>free(m)&&m.x>422&&m.x<470&&m.y>116)},
  {job:'bridge',now:1,who:()=>front(m=>m.s==='armL'||m.s==='climb')},
  {job:'free',who:()=>bridges>1&&front(m=>m.s==='block')}]},
{ // 3 : le mur fissuré est un piège, la bonne route part à gauche et repasse dessous
 lift:[320,52],exit:[362,124],pools:[],cracks:[[380,412,34,96]],tint:[1.08,.94,.86],stock:{tunnel:2,hole:2,ladder:2,bridge:2,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+140,17)*2-1,t=n1(x+300,13)*8-4;
   if(x>=260&&x<380){c(x,30+t,70+f);c(x,82,93,HARD)}
   if(x>=90&&x<230)c(x,32+t,70+f);
   if(x>=66&&x<236)c(x,86+t*.3,108+f);
   if(x>=236&&x<252)c(x,86+t*.3,140+f);
   if(x>=252&&x<394)c(x,113+t*.4,140+f);
   if(x>=500&&x<600)c(x,34+t,70+f)}
  chasm(412,500,30,c)},
 props(prop,cry){prop(272,36,74);prop(150,38,74);prop(290,114,144);cry(120,73,0);cry(352,73,1);cry(90,111,2);cry(270,143,2);cry(560,73,0)},steps:[]},
{ // 4 : vers la gauche, sol en cristal, ravin sans eau
 dir:-1,lift:[592,42],exit:[72,118],pools:[],tint:[.9,.96,1.12],stock:{tunnel:2,hole:3,ladder:2,bridge:2,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+240,17)*2-1,t=n1(x+700,13)*8-4;
   if(x>=470&&x<622)c(x,22+t,60+f);
   if(x>=330&&x<470)c(x,20+t,60+f);
   if(x>=250&&x<418)c(x,78+t*.3,98+f);
   if(x>=300&&x<330)c(x,10,78,HARD);
   if(x>=330&&x<372)c(x,60+f,71,HARD);
   if(x>=180&&x<250)c(x,72+t,134+f);
   if(x>=40&&x<150)c(x,98+t,134+f)}
  chasm(430,470,40,c)},
 props(prop,cry){prop(530,28,64);prop(382,26,64);prop(200,80,138);prop(90,102,138);cry(500,63,1);cry(400,63,0);cry(290,101,2);cry(224,137,0);cry(120,137,1)},steps:[]},
{ // 5 : tout en montée
 lift:[46,136],exit:[594,60],pools:[[300,338]],tint:[1.02,.9,1.1],stock:{tunnel:2,hole:2,ladder:3,bridge:2,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+340,17)*2-1,t=n1(x+60,13)*8-4;
   if(x>=16&&x<150)c(x,(x<104?116:78)+t,150+f);
   if(x>=150&&x<430)c(x,(x<384?74:40)+t,112+f);
   if(x>=430&&x<512)c(x,36+t,74+f);
   if(x>=544&&x<622)c(x,38+t,74+f)}
  chasm(300,338,100,c)},
 props(prop,cry){prop(66,120,154);prop(190,80,116);prop(350,80,116);prop(452,44,78);cry(120,153,2);cry(250,115,0);cry(410,115,1);cry(490,77,2);cry(566,77,0)},steps:[]},
{ // 6 : le grand noir
 lift:[44,38],exit:[606,102],pools:[[150,188]],cracks:[[110,150,14,88]],tint:[.72,.9,1.16],stock:{tunnel:2,hole:3,ladder:2,bridge:3,block:3,torch:4},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+440,17)*2-1,t=n1(x+820,13)*6-3;
   if(x>=16&&x<110)c(x,18+t,56+f);
   if(x>=150&&x<300)c(x,18+t,56+f);
   if(x>=188&&x<250)c(x,56+f,67,HARD);
   if(x>=236&&x<300){c(x,74+t*.3,92+f);if(x<285)c(x,106,130+f);else c(x,56,130+f)}
   if(x>=300&&x<420)c(x,26+t,130+f);
   if(x>=420&&x<440)c(x,10,143,HARD);
   if(x>=346&&x<530)c(x,(x<496?147:86)+t*.3,164);
   if(x>=530&&x<622)c(x,80+t,120+f)}
  chasm(150,188,40,c);chasm(560,588,100,c)},
 props(prop,cry){prop(62,24,60);prop(206,24,60);prop(340,60,134);cry(96,59,0);cry(270,95,2);cry(320,133,1);cry(400,133,0);cry(470,167,2);cry(612,123,1)},steps:[]},
{ // 7 : deux ponts d'affilée, avec un pilier au milieu
 lift:[42,44],exit:[600,80],pools:[],tint:[1.12,.98,.82],stock:{tunnel:2,hole:2,ladder:2,bridge:3,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+540,17)*2-1,t=n1(x+220,13)*8-4;
   if(x>=16&&x<360)c(x,22+t,62+f);
   if(x>=360&&x<386)c(x,10,98,HARD);
   if(x>=272&&x<470)c(x,(x<386?78:60)+t*.3,98+f);
   if(x>=500&&x<622)c(x,58+t,98+f)}
  chasm(150,190,50,c);chasm(218,258,50,c)},
 props(prop,cry){prop(70,28,66);prop(290,28,66);prop(410,64,102);prop(530,64,102);cry(110,65,0);cry(204,65,2);cry(330,101,1);cry(450,101,0);cry(560,101,1)},steps:[]},
{ // 8 : la salle est trop profonde, il faut un trou puis une échelle pour descendre
 lift:[50,32],exit:[566,130],pools:[],tint:[.86,1.08,.8],stock:{tunnel:2,hole:3,ladder:2,bridge:1,block:2,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+640,17)*2-1,t=n1(x+350,13)*8-4;
   if(x>=16&&x<310)c(x,16+t*.5,52+f);
   if(x>=56&&x<410)c(x,116+t*.5,150+f);
   if(x>=440&&x<622)c(x,108+t,150+f)}},
 props(prop,cry){prop(90,20,56);prop(230,20,56);prop(130,120,154);prop(300,120,154);prop(480,112,154);cry(170,55,0);cry(290,55,1);cry(230,153,2);cry(380,153,0);cry(596,153,1)},steps:[]},
{ // 9 : mur fissuré, sol de cristal, puis deux échelles
 lift:[322,78],exit:[34,44],pools:[],cracks:[[384,440,52,124]],tint:[1.14,.86,.96],stock:{tunnel:2,hole:2,ladder:3,bridge:1,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+740,17)*2-1,t=n1(x+480,13)*8-4;
   if(x>=262&&x<384){c(x,56+t,96+f);if(x<338)c(x,96+f,107,HARD)}
   if(x>=244&&x<262)c(x,10,109,HARD);
   if(x>=120&&x<384)c(x,(x<150?62:114)+t*.3,132+f);
   if(x>=64&&x<120)c(x,(x<92?26:60)+t*.5,96+f);
   if(x>=16&&x<64)c(x,22+t*.5,58+f);
   if(x>=398&&x<426)c(x,114,132+f);
   if(x>=540&&x<610)c(x,56+t,96+f)}
  chasm(440,540,50,c)},
 props(prop,cry){prop(290,62,100);prop(180,118,136);prop(560,62,100);cry(372,99,0);cry(230,135,2);cry(300,135,1);cry(78,99,0);cry(56,61,2)},steps:[]},
{ // 10 : six métiers à enchaîner
 lift:[40,42],exit:[600,82],pools:[[122,158]],cracks:[[96,122,16,92]],tint:[.8,.98,1.2],stock:{tunnel:2,hole:2,ladder:2,bridge:2,block:2,torch:2},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+840,17)*2-1,t=n1(x+610,13)*8-4;
   if(x>=16&&x<96)c(x,22+t,60+f);
   if(x>=122&&x<200)c(x,22+t,60+f);
   if(x>=200&&x<222)c(x,10,76,HARD);
   if(x>=170&&x<300)c(x,(x<268?77:26)+t*.2,96+f);
   if(x>=237&&x<255)c(x,112,130+f);
   if(x>=300&&x<430)c(x,24+t,60+f);
   if(x>=466&&x<622)c(x,(x<520?22:44)+t,(x<520?60:100)+f)}
  chasm(122,158,40,c);chasm(342,394,50,c)},
 props(prop,cry){prop(50,28,64);prop(302,30,64);prop(540,54,104);cry(80,63,1);cry(186,63,0);cry(286,99,2);cry(412,63,1);cry(500,63,0);cry(620,103,2)},steps:[]},
{ // 11 : remontée vers la gauche, à peine la place de souffler
 dir:-1,lift:[592,130],exit:[38,96],pools:[[430,466]],tint:[1.2,.92,.8],stock:{tunnel:2,hole:2,ladder:2,bridge:2,block:2,torch:2},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+940,17)*2-1,t=n1(x+90,13)*8-4;
   if(x>=486&&x<622)c(x,(x<530?74:112)+t,150+f);
   if(x>=332&&x<486)c(x,72+t,114+f);
   if(x>=314&&x<332)c(x,10,128,HARD);
   if(x>=226&&x<424)c(x,(x<262?74:130)+t*.2,150+f);
   if(x>=152&&x<226)c(x,72+t,112+f);
   if(x>=16&&x<122)c(x,74+t,112+f)}
  chasm(430,466,90,c)},
 props(prop,cry){prop(560,116,154);prop(350,78,118);prop(172,78,116);prop(60,80,116);cry(520,153,0);cry(402,117,2);cry(300,153,1);cry(212,115,0);cry(100,115,1)},steps:[]},
{ // 12 : le cœur de la montagne, tout à la fois
 lift:[40,26],exit:[604,90],pools:[[160,198],[500,536]],cracks:[[130,160,12,76]],tint:[.95,.8,1.25],stock:{tunnel:3,hole:3,ladder:3,bridge:3,block:2,torch:4},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+1040,17)*2-1,t=n1(x+730,13)*6-3;
   if(x>=16&&x<130)c(x,13+t*.3,46+f);
   if(x>=160&&x<332)c(x,13+t*.3,46+f);
   if(x>=198&&x<268)c(x,46+f,58,HARD);
   if(x>=332&&x<350)c(x,10,122,HARD);
   if(x>=240&&x<470)c(x,(x<440?112:72)+t*.3,144+f);
   if(x>=470&&x<560)c(x,70+t,108+f);
   if(x>=582&&x<622)c(x,74+t,108+f)}
  chasm(160,198,30,c);chasm(500,536,90,c)},
 props(prop,cry){prop(70,16,50);prop(282,16,50);prop(280,116,148);prop(390,116,148);cry(110,49,0);cry(320,49,2);cry(262,147,1);cry(452,147,0);cry(548,111,2)},steps:[]},
{ // 13 : la grande descente, pour apprendre l'échelle vers le bas
 lift:[44,40],exit:[596,120],pools:[],tint:[.84,1.08,1.02],stock:{tunnel:2,hole:1,ladder:2,bridge:1,block:3,torch:3},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+1140,17)*2-1,t=n1(x+420,13)*8-4;
   if(x>=16&&x<210)c(x,24+t,58+f);
   if(x>=210&&x<470)c(x,(x<300?24:46)+t,136+f);
   if(x>=150&&x<210)c(x,106+t*.3,136+f);
   if(x>=500&&x<622)c(x,96+t,136+f)}},
 props(prop,cry){prop(70,30,62);prop(400,52,140);prop(520,102,140);cry(120,61,0);cry(186,139,2);cry(250,139,1);cry(446,139,0);cry(562,139,2)},
 steps:[
  {job:'ladder',who:()=>ladders.length?null:front(m=>free(m)&&m.dir>0&&m.x>70&&m.x<196&&m.y<70)},
  {job:'tunnel',who:()=>front(m=>free(m)&&m.dir>0&&m.x>330&&m.x<462&&m.y>120)}]},
{ // 14 : le wagonnet
 lift:[40,48],exit:[596,60],pools:[],tint:[1.1,1,.84],stock:{tunnel:2,hole:2,ladder:2,bridge:1,block:3,torch:3},
 ferry:{kind:'cart',a:[200,60,1],b:[360,60,1],c0:217,c1:343},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+1240,17)*2-1,t=n1(x+520,13)*8-4;
   if(x>=16&&x<110)c(x,34+t,72+f);
   if(x>=140&&x<200)c(x,34+t,72+f);
   if(x>=200&&x<360)c(x,26+t,168);
   if(x>=360&&x<470)c(x,34+t,72+f);
   if(x>=470&&x<490)c(x,10,84,HARD);
   if(x>=384&&x<530)c(x,86+t*.2,112+f);
   if(x>=530&&x<556)c(x,40+t,112+f);
   if(x>=556&&x<622)c(x,40+t,79+f)}},
 props(prop,cry){prop(60,38,76);prop(148,38,76);prop(412,38,76);cry(92,75,1);cry(380,75,0);cry(430,115,2);cry(506,115,0);cry(572,82,1)},steps:[]},
{ // 15 : les rochers
 lift:[40,56],exit:[592,130],pools:[[210,250]],tint:[1.02,.94,.9],stock:{tunnel:5,hole:1,ladder:2,bridge:2,block:3,torch:3},
 rocks:[[146,56],[370,56]],
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+1340,17)*2-1,t=n1(x+620,13)*8-4;
   if(x>=16&&x<120)c(x,42+t,84+f);
   if(x>=172&&x<340)c(x,38+t,84+f);
   if(x>=400&&x<474)c(x,40+t,84+f);
   if(x>=474&&x<622)c(x,(x<540?40:104)+t,150+f);
   if(x>=416&&x<474)c(x,122+t*.3,150+f)}
  chasm(210,250,60,c)},
 props(prop,cry){prop(66,48,88);prop(290,44,88);prop(420,46,88);prop(546,110,154);cry(96,87,0);cry(268,87,2);cry(450,153,1);cry(524,153,0);cry(612,153,2)},steps:[]},
{ // 16 : l'ascenseur, un rocher, un ravin et une falaise
 lift:[40,122],exit:[372,126],pools:[[300,340]],tint:[.9,.86,1.2],stock:{tunnel:3,hole:1,ladder:2,bridge:2,block:2,torch:3},
 rocks:[[130,122]],
 ferry:{kind:'lift',a:[198,140,1],b:[234,50,1],c0:216,c1:216},
 carve(c){
  for(let x=10;x<630;x++){const f=n1(x+1440,17)*2-1,t=n1(x+720,13)*8-4;
   if(x>=16&&x<104)c(x,112+t,150+f);
   if(x>=156&&x<200)c(x,112+t,150+f);
   if(x>=200&&x<232)c(x,24+t*.5,150);
   if(x>=232&&x<400)c(x,24+t,60+f);
   if(x>=430&&x<504)c(x,24+t,60+f);
   if(x>=504&&x<590)c(x,24+t,146+f);
   if(x>=356&&x<504)c(x,112+t*.3,146+f);
   if(x>=590&&x<622)c(x,76+t*.5,110+f)}
  chasm(300,340,50,c)},
 props(prop,cry){prop(56,118,154);prop(250,30,64);prop(446,30,64);prop(430,116,150);cry(90,153,1);cry(290,63,0);cry(372,63,2);cry(480,149,1);cry(560,149,0)},steps:[]}];
// Difficulté (0 facile .. 3 expert), coffre [x, hauteur de départ], fossiles, chauves-souris.
const EXTRA=[
 {c:[366,126],f:[['rex',100,36],['ammonite',285,56],['oeufs',440,139]],b:[70,240,400]},
 {c:[240,88],f:[['ammonite',152,50],['poisson',330,86],['os',272,88],['crane',432,52]],b:[90,286,490]},
 {c:[102,40],f:[['crane',246,50],['rex',118,38],['poisson',250,122]],b:[300,150,330]},
 {c:[614,34],f:[['rex',352,24],['ammonite',165,116],['oeufs',310,97]],b:[560,360,70]},
 {c:[26,130],f:[['poisson',126,128],['rex',200,78],['ammonite',528,56],['oeufs',471,73]],b:[120,250,470,580]},
 {c:[246,114],f:[['crane',130,36],['ammonite',248,78],['rex',318,88],['poisson',400,152]],b:[60,240,350]},
 {c:[346,40],f:[['rex',66,28],['ammonite',204,44],['crane',485,78],['poisson',420,76]],b:[120,310,440,570]},
 {c:[74,124],f:[['poisson',250,30],['rex',170,118],['ammonite',425,132],['oeufs',540,149]],b:[80,200,290,340,520]},
 {c:[412,120],f:[['crane',283,68],['os',200,122],['ammonite',392,122],['poisson',104,76]],b:[350,100,270]},
 {c:[247,116],f:[['ammonite',109,42],['poisson',240,84],['rex',522,62],['crane',448,40]],b:[60,320,410,500]},
 {c:[614,128],f:[['rex',340,80],['poisson',548,124],['crane',137,90],['os',270,140]],b:[560,460,380,180,60]},
 {c:[250,122],f:[['crane',145,26],['rex',372,116],['ammonite',216,30],['ammonite',572,86],['oeufs',300,143]],b:[90,240,310,420,480]},
 {c:[166,128],f:[['rex',296,92],['oeufs',382,133],['ammonite',484,122]],b:[100,330,560]},
 {c:[392,100],f:[['poisson',180,52],['crane',126,40],['os',470,101],['ammonite',572,54]],b:[70,280,420]},
 {c:[424,140],f:[['ammonite',146,76],['crane',372,66],['poisson',310,58],['oeufs',500,147]],b:[60,230,440,560]},
 {c:[608,100],f:[['rex',520,64],['poisson',180,130],['crane',416,34],['os',480,132]],b:[60,260,460,540]}];
/* id : ne change jamais (étoiles et coffres enregistrés) ; l'ordre d'affichage, si.
 guide : étapes du bouton Indice, [métier, de x, à x, y, ...]. Une étape est finie quand le terrain le montre. */
const GUIDE={
 1:[['bridge',183,215,74],['block',100,100,74],['tunnel',273,298,74],['hole',384,440,74,89,1]],
 2:[['tunnel',131,174,64],['block',90,90,64],['bridge',179,211,64],['hole',290,331,64,78],['ladder',467,467,130],['bridge',523,555,84]],
 3:[['tunnel',231,259,70],['hole',95,228,70,85]],
 4:[['bridge',434,466,60],['block',530,530,60],['hole',374,417,60,77],['tunnel',151,179,134]],
 5:[['ladder',147,147,150],['block',90,90,150],['bridge',304,334,112],['ladder',427,427,112],['tunnel',513,543,74]],
 6:[['tunnel',111,148,56],['block',70,70,56],['bridge',153,185,56],['hole',252,284,57,73,1],['hole',348,418,130,147],['ladder',527,527,164],['bridge',563,585,120]],
 7:[['bridge',153,187,62],['block',90,90,62],['bridge',221,255,62],['hole',282,354,62,77],['tunnel',471,499,98]],
 8:[['hole',84,300,53,115],['ladder',84,300,53],['tunnel',411,439,150]],
 9:[['hole',342,380,96,113],['ladder',123,123,132],['ladder',67,67,96]],
 10:[['tunnel',97,121,60],['block',66,66,60],['bridge',125,155,60],['hole',180,198,60,76],['ladder',297,297,96],['bridge',345,391,60],['tunnel',431,465,60]],
 11:[['ladder',489,489,150],['block',560,560,150],['bridge',433,463,114],['hole',336,422,114,129],['ladder',229,229,150],['tunnel',123,151,112]],
 12:[['tunnel',131,159,46],['block',80,80,46],['bridge',163,195,46],['hole',280,326,46,111],['ladder',467,467,145],['bridge',503,533,109],['tunnel',561,581,108],['corde',262,336,46]],
 13:[['ladder',213,213,58],['tunnel',471,499,136]],
 14:[['tunnel',111,139,72],['hole',394,460,72,85],['ladder',553,553,112]],
 15:[['tunnel',121,171,84],['block',70,70,84],['bridge',213,247,84],['tunnel',341,399,84],['ladder',477,477,84]],
 16:[['tunnel',105,155,150],['block',66,66,150],['bridge',303,337,60],['tunnel',401,429,60],['ladder',507,507,60]]};
const ORDRE=[1,2,13,3,4,5,14,6,7,8,15,9,10,11,16,12],PAR=4;
EXTRA.forEach((e,i)=>Object.assign(LEVELS[i],e,{id:i+1,guide:GUIDE[i+1]}));
LEVELS.sort((a,b)=>ORDRE.indexOf(a.id)-ORDRE.indexOf(b.id)).forEach((l,i)=>l.d=i/PAR|0);
const K=()=>LV.id-1; // indice des textes propres à un niveau
/* ---------- Indice à la demande ---------- */
const DIR=()=>LV.dir||1;
function stepDone([j,a,b,y,y2,alt]){
 if(j==='tunnel'){for(let x=a;x<=b;x++)if(solid(x,y-7)&&at(x,y-7)!==BOUL)return false;return true}
 if(j==='bridge'){for(let x=a;x<=b;x++){let k=-7;while(k<8&&!solid(x,y+k))k++;if(k>7)return false}return true}
 if(j==='hole'){if(alt&&ladders.some(l=>l.haut))return true;for(let x=a;x<=b;x++){let k=y+3;while(k<y2&&!solid(x,k))k++;if(k>=y2)return true}return false}
 return ladders.some(l=>l.x>=a-14&&l.x<=b+14&&Math.abs((j==='corde'||l.haut?l.top:l.bot)-y)<9||l.x>=a-14&&l.x<=b+14&&Math.abs(l.top-y)<9);
}
// le trou creusé par le joueur dans cette zone, sinon son milieu
const trou=([,a,b,y])=>{for(let x=a;x<=b;x++)if(!solid(x,y+5)&&!solid(x+3,y+8))return x+4;return(a+b)/2};
function nextStep(){
 const L=act(),has={},G=LV.guide,mid=s=>(s[1]+s[2])/2;let ordre=false;
 for(const m of L){const e={s:['fall','desc','ride','wait'].includes(m.s)?m.after:m.s};if(armed(e))has[DOING[e.s]]=(has[DOING[e.s]]||0)+1;if(m.q){has[m.q]=(has[m.q]||0)+1;ordre=true}}
 const EN={bash:'tunnel',down:'hole',build:'bridge'},use=s=>{if(L.some(m=>EN[m.s]===s[0]&&m.x>s[1]-14&&m.x<s[2]+14&&m.y>s[3]-12&&m.y<s[3]+90))return true;if(has[s[0]]>0){has[s[0]]--;return true}return false};
 const reste=G.filter(s=>s[0]!=='block'&&s[0]!=='corde'&&!stepDone(s)),blk=L.find(m=>m.s==='block');
 for(const s of G){
  if(s[0]==='corde')continue;
  if(s[0]==='block'){if(!blk&&reste.length&&spawned>1&&L.length+TOTAL-spawned>1&&stock.block)return{j:'block',x:s[1],y:s[3],k:'block'};continue}
  if(stepDone(s)||use(s))continue;
  if(ordre)return{j:null,k:'wait'}; // un mineur a déjà son ordre d'avance : ne pas l'écraser
  const x=s[0]==='ladder'?trou(s):mid(s),d=s[0]!=='ladder'?0:s[1]!==s[2]?'puits':!solid(x,s[3]+20)&&'down';
  return{j:s[0],x:s[0]==='tunnel'||s[0]==='bridge'?DIR()>0&&LV.id!==3?s[1]:s[2]:x,y:s[3],k:d||s[0]}}
 if(reste.length)return{j:null,k:'wait'};
 const c=G.find(s=>s[0]==='corde');if(c&&!stepDone(c)&&!use(['ladder',c[1],c[2],c[3]]))return{j:'ladder',x:blk?blk.x:trou(c),y:c[3],k:blk?'corde':'puits'};
 if(blk)return{j:null,x:blk.x,y:blk.y,k:'free',m:blk};
 const b=rocks.find(b=>b.fallen&&b.s==='pose');if(b&&!use(['tunnel',b.x,b.x,b.y+8]))return{j:'tunnel',x:b.x-DIR()*12,y:b.y+8,k:'rock'};
 return{j:null,k:'ok'};
}
const markDone=()=>{const n=nextStep();return!n.x||n.k!==mark.k||Math.abs(n.x-mark.x)>30};
function askHint(){
 if(mode!=='play'||!LV.guide)return;aides++;const n=nextStep();mark=n.x?n:null;
 hint={i:-3,m:null,job:n.j&&stock[n.j]?n.j:null,txt:n.j&&!stock[n.j]?'none':n.k,k:n.j};
 if(n.x&&(n.x<cam.x+16||n.x>cam.x+cam.w-16||n.y<cam.y+16||n.y>cam.y+cam.h-10))lookAt(n);
 ui();beep(520,.1,'triangle',700)}
/* ---------- Retour en arrière : une photo du jeu toutes les 2 secondes ---------- */
let mapShot=null;
const MEMO=()=>({M,ladders,torches,stock,ferry,rocks,chest,bats,eyes,tick,spawned,saved,lost,step,bridges,torchDown,stuckTip});
function remember(){if(mapDirty||!mapShot){mapShot=map.slice();mapDirty=false}past.push({tick,map:mapShot,s:structuredClone(MEMO())});if(past.length>120)past.shift()}
function rewind(){
 if(!past.length)return;aides++;const goal=tick-600;while(past.length>1&&past[past.length-1].tick>goal)past.pop();
 const p=past.pop(),s=structuredClone(p.s);
 ({M,ladders,torches,stock,ferry,rocks,chest,bats,eyes,tick,spawned,saved,lost,step,bridges,torchDown,stuckTip}=s);tick--;
 map.set(p.map);mapShot=p.map;mapDirty=false;paintAll();
 parts=[];conf=[];job=null;hint=null;mark=null;endT=0;fast=false;paused=true;mode='play';show('jeu');
 [700,560,440].forEach((f,i)=>setTimeout(()=>beep(f,.09,'triangle',f*.8,.06),i*70));E.announce(TXT[lang].back);ui()}
const paintAll=()=>{tg.clearRect(0,0,W,H);paint(0,0,W,H)};
/* ---------- Reprendre une partie : gardée quand on quitte ou que l'appli se ferme ---------- */
const serre=a=>{let s='',v=a[0],n=0;for(let i=0;i<=a.length;i++){if(i<a.length&&a[i]===v)n++;else{s+=String.fromCharCode(65+v)+n.toString(36);v=a[i];n=1}}return s};
const ouvre=(s,a)=>{let i=0;for(const m of s.matchAll(/([A-Z])([0-9a-z]+)/g)){const n=parseInt(m[2],36);a.fill(m[1].charCodeAt(0)-65,i,i+n);i+=n}return i===a.length};
function garde(){
 if(mode!=='play'||!begun()||special?.from==='edit')return;
 const s=MEMO();s.M=M.map(m=>({...m,l:m.l?ladders.indexOf(m.l):-1,tc:m.tc?torches.indexOf(m.tc):-1}));
 store.save('partie',{lv:special?null:LV.id,j:special?.d,code:special?.code,i:special?.i,recu:special?.recu,signe,aides,map:serre(map),vu:serre(seen),s})}
function reprendre(){
 const p=store.load('partie',null);store.remove('partie');if(!p)return menu();
 try{
  if(p.j)playCave({t:'j',d:p.j,def:defJour(p.j)});
  else if(p.code)playCave({t:'c',code:p.code,i:p.i,recu:p.recu,def:Grottes.niveau(Grottes.lire(p.code))});
  else playLevel(LEVELS.findIndex(l=>l.id===p.lv));
  if(p.signe!==signe||!ouvre(p.map,map)||!ouvre(p.vu,seen))return reset(); // le niveau a changé entre-temps
  const s=p.s;({M,ladders,torches,stock,ferry,rocks,chest,bats,eyes,tick,spawned,saved,lost,step,bridges,torchDown,stuckTip}=s);
  for(const m of M){m.l=ladders[m.l];m.tc=torches[m.tc]}
  aides=p.aides;mapShot=null;mapDirty=true;past=[];paintAll();paused=true;ui()
 }catch(e){console.error(e);menu()}}
const STEPS=()=>LV.steps;
function openHint(i,m){hint={i,m,job:STEPS()[i].job};if(m.x<cam.x+20||m.x+Math.min(110,cam.w*.45)>Math.min(W,cam.x+cam.w))lookAt(m,.4);ui();beep(520,.1,'triangle',700)}
const vuZoom=()=>{if(!store.load('vu-zoom',false))store.save('vu-zoom',true)};
function tipsCheck(){if(hint)return;
 if(tick===30&&!store.load('vu-zoom',false)){vuZoom();hint={i:-4,m:null,job:null};return ui()}
 if(!tips)return;
 if(tick===60&&TXT[lang].intro[K()]){hint={i:-2,m:null,job:null};return ui()}
 if(!stuckTip&&stock.ladder){const m=act().find(m=>free(m)&&m.nt>=4&&!M.some(o=>o.s==='down'&&Math.abs(o.x-m.x)<16)&&m.x>cam.x+10&&m.x<cam.x+cam.w-10);if(m){stuckTip=true;hint={i:-1,m,job:'ladder'};ui();beep(520,.1,'triangle',700);return}}
for(let i=step;i<STEPS().length;i++){if(STEPS()[i].now)continue;const m=STEPS()[i].who();if(m){step=i;return openHint(i,m)}}}
function tipDone(j){if(!hint||hint.job!==j)return;if(hint.i<0){hint=null;return ui()}const n=hint.i+1;hint=null;step=n;if(STEPS()[n]?.now){const m=STEPS()[n].who();if(m)openHint(n,m);else step=n+1}ui()}
function sim(){
 tick++;decor();
 if(spawned<TOTAL&&tick%SPAWN===40){M.push({x:LIFT.x,y:LIFT.y,dir:LV.dir||1,s:'walk',t:0,c:spawned%4,n:spawned});spawned++;ui()}
 if(tick%120===1)remember();if(tick%900===0)garde();
 for(const m of M)upd(m);ferryStep();for(const b of rocks)rockStep(b);for(const t of torches)torchStep(t);
 if(mark&&tick%30===0&&markDone())mark=null;
 for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.06;p.l--}parts=parts.filter(p=>p.l>0);
 tipsCheck();
 const left=act().length+TOTAL-spawned;
 if((left===0||saved+left<NEED)&&++endT>70)finish();
}
const bestKey=n=>'best-'+LEVELS[n].id,best=n=>+store.load(bestKey(n),0)||0,starsFor=n=>n>=20?3:n>=16?2:n>=NEED?1:0;
function finish(){
 if(mode!=='play')return;mode='end';ecran='end';hint=null;store.remove('partie');const t=TXT[lang],n=starsFor(saved),b=special?0:Math.max(saved,best(lv));if(!special)store.save(bestKey(lv),b);store.persist();$('bNext').hidden=!!special||!n||lv+1>=LEVELS.length;$('bEdit').hidden=special?.from!=='edit';$('bShare').hidden=!n||!special||!!special.recu;
 $('endH').textContent=n?t.win:t.lose;[...$('stars').children].forEach((e,i)=>e.className=i<n?'on':'');
 $('endP').textContent=t.res(saved)+(n===0?t.need:n<3?t.next((n===1?16:20)-saved):'')+(b>saved?t.best(b):'')+' '+(chest.open?t.gemY+(PRIX[LV.id]?' '+t.obj[PRIX[LV.id]]+'.':''):t.gemN)+(special?finSpeciale(n):'');$('bBack2').hidden=!lost;show('end');ui();E.announce($('endH').textContent+' '+$('endP').textContent);if(n){E.haptic('success');if(!E.reduceMotion)for(let i=0;i<70+n*40;i++)conf.push({x:vw*Math.random(),y:-20-Math.random()*vh*.7,vx:(Math.random()-.5)*1.6,vy:1+Math.random()*2,a:Math.random()*6,w:(Math.random()-.5)*.3,c:['#ffd166','#ff6b57','#6be0ff','#7fd08a','#c79bff'][i%5]})}
 if(n)[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.2,'triangle',f,.08),i*130));
}
// points de la grotte du jour : mêmes règles pour tous
const points=()=>{const L=[saved*100,chest.open?200:0,Math.max(0,300-Math.round(tick/60)),JOBS.reduce((n,j)=>n+stock[j],0)*20,-25*aides];return{L,n:Math.max(0,L.reduce((a,b)=>a+b))}};
function finSpeciale(n){
 const t=TXT[lang];
 if(special.t==='j'){const p=points(),J=store.load('jours',{}),old=J[special.d]||0;if(n){J[special.d]=Math.max(old,p.n);const k=Object.keys(J).sort();while(k.length>60)delete J[k.shift()];store.save('jours',J)}special.pts=p.n;
  return n?' '+t.pts(p.n,p.L)+(old>p.n?t.ptsB(old):''):''}
 if(n&&special.i!=null){const G=grottes(),g=G[special.i];if(g?.code===special.code){g.ok=true;g.best=Math.max(g.best||0,saved);store.save('grottes',G)}}
 return n&&!special.recu?' '+t.envoi:''}
/* ---------- Ordres ---------- */
const DOING={block:'block',down:'hole',bash:'tunnel',arm:'bridge',armT:'tunnel',armL:'ladder'};
const START={tunnel:'armT',hole:'down',ladder:'armL',bridge:'arm',block:'block',torch:'throw'};
const begin=(m,j)=>{m.t=0;m.y0=m.y;m.s=START[j]};
// ordre d'avance : une seule case, m.q, rendue si elle ne sert pas
const drop=m=>{if(m.q){stock[m.q]++;m.q=null;ui()}};
function assign(m,j){
 if(hint?.i===-2||hint?.i===-4||hint?.i===-3&&hint.job!==j)hint=null;
 if(j==='free'){
  const k=DOING[m.s],wasBlock=m.s==='block';drop(m);
  if(k){if(wasBlock||armed(m))stock[k]++;m.s='walk';m.t=0}
  puff(m.x,m.y-16,4,'#fff6e0',.6);beep(500,.08);if(wasBlock)tipDone('free');ui();return true}
 if(j==='q'){if(!job||!stock[job])return false;drop(m);m.q=job;const k=job;stock[k]--;beep(440,.06);beep(620,.12);if(!stock[k])job=null;tipDone(k);ui();return true}
 if(m.s!=='walk'&&!(j==='ladder'&&m.s==='down')||!stock[j])return false;
 stock[j]--;begin(m,j);beep(440,.07);E.haptic();if(!stock[j])job=null;tipDone(j);ui();return true;
}
// ce que fait un appui sur ce mineur avec le métier choisi
function tapFor(m){
 const k=DOING[m.s];
 if(m.s==='walk'&&!m.q)return job;
 if(m.s==='block')return'free';
 if(m.s==='down'&&job==='ladder')return'ladder';
 if(!job)return k||m.q?'free':null;
 if(job===k||job===m.q)return'free';
 return m.s==='build'&&job==='bridge'?null:'q';
}
function pick(x,y,r){
 let w=null,wd=r,b=null,bd=r;const dist=m=>Math.hypot(m.x-x,m.y-7-y);
 if(hint?.m&&dist(hint.m)<r){const a=tapFor(hint.m);if(a===hint.job||a==='q'&&job===hint.job)return[hint.m,a]}
 for(const m of act()){const d=dist(m);if(!tapFor(m))continue;if(m.s==='walk'&&!m.q){if(d<wd){wd=d;w=m}}else if(d<bd){bd=d;b=m}}
 if(b&&(!w||bd<wd||job===DOING[b.s]&&bd<12))return[b,tapFor(b)];
 return w?[w,job]:null;
}
/* ---------- Dessin ---------- */
const cv=$('cv'),g=cv.getContext('2d'),sc=mk(W,H),s2=sc.getContext('2d'),cam={x:0,y:0,s:2,goal:null,snap:true,z:1};
let vw=1,vh=1,dpr=1;
function size(){const r=$('stage').getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);vw=Math.max(1,r.width);vh=Math.max(1,r.height);cv.width=vw*dpr;cv.height=vh*dpr;const mx=cam.x+cam.w/2,my=cam.y+cam.h/2;setScale();if(!cam.snap){cam.x=mx-cam.w/2;cam.y=my-cam.h/2;cam.goal=null;clampCam()}}
// zoom : 1 = vue normale, zMin = toute la largeur de la grotte
const base=()=>Math.max(2,Math.min(vh/H,vw/150)),zMin=()=>Math.min(1,vw/W/base());
function setScale(){cam.z=Math.max(zMin(),Math.min(1.8,cam.z));cam.s=base()*cam.z;cam.w=vw/cam.s;cam.h=vh/cam.s}
function zoomAt(z,sx,sy,wx=cam.x+sx/cam.s,wy=cam.y+sy/cam.s){cam.z=z;setScale();cam.x=wx-sx/cam.s;cam.y=wy-sy/cam.s;cam.goal=null;clampCam();zoomUi()}
const isWide=()=>cam.z<(1+zMin())/2;
function zoomUi(){const t=TXT[lang],b=$('bZoom');b.innerHTML=LOUPE(isWide())+(isWide()?t.near:t.wide);$('tools').hidden=mode!=='play';$('tools').className=hint?.i===-4?'zoom':''}
const LOUPE=p=>`<svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="6.5" cy="6.5" r="5"/><path d="M10.5 10.5L15 15M4.5 6.5h4${p?'M6.5 4.5v4':''}"/></svg>`;
const B=(x,y,w,h,c)=>{s2.fillStyle=c;s2.fillRect(x,y,w,h)};
const COL=['#2fa3a0','#e2604f','#8a63c7','#4f86d9'];
// objets gagnés dans les coffres : id du niveau -> objet
const PRIX={1:'noel',2:'l-verte',13:'paille',3:'pirate',4:'l-bleue',5:'toque',14:'haut',6:'viking',7:'l-rose',8:'champi',15:'dino',9:'l-violette',10:'sorcier',11:'lapin',16:'l-arc',12:'couronne'};
const gagne=o=>!o||Object.entries(PRIX).some(([n,p])=>p===o&&store.load('coffre-'+n,false));
const HATS={
 '':[[-3,-14,7,3,'#ffb52e'],[-2,-15,5,1,'#ffd166'],[-4,-11,9,1,'#d98a1c']],
 noel:[[-4,-13,9,2,'#ffffff'],[-3,-16,7,3,'#e2404a'],[-4,-18,5,2,'#e2404a'],[-5,-19,3,2,'#c22f3b'],[-7,-19,3,3,'#ffffff']],
 paille:[[-6,-12,13,1,'#d9a94a'],[-3,-15,7,3,'#f0cf7a'],[-2,-16,5,1,'#f7dd97'],[-3,-13,7,1,'#c0563f']],
 pirate:[[-6,-13,13,2,'#8f3347'],[-4,-16,9,3,'#8f3347'],[-2,-17,5,1,'#8f3347'],[-6,-14,2,1,'#ffd166'],[5,-14,2,1,'#ffd166'],[-6,-12,13,1,'#ffd166'],[0,-16,2,2,'#ffffff']],
 toque:[[-3,-13,7,2,'#d9dbe8'],[-4,-18,9,5,'#ffffff'],[-3,-19,3,1,'#ffffff'],[1,-19,3,1,'#ffffff'],[-2,-17,1,4,'#d9dbe8'],[2,-17,1,4,'#d9dbe8']],
 haut:[[-5,-12,11,1,'#6f77c9'],[-3,-19,7,7,'#565db0'],[-3,-19,2,7,'#7f88d8'],[-3,-14,7,2,'#e2604f']],
 viking:[[-3,-14,7,3,'#aab4c8'],[-2,-15,5,1,'#d6deec'],[-3,-12,7,1,'#c9853f'],[-6,-15,3,2,'#fff6e0'],[-6,-18,1,3,'#fff6e0'],[4,-15,3,2,'#fff6e0'],[6,-18,1,3,'#fff6e0']],
 champi:[[-5,-14,11,3,'#e2604f'],[-4,-16,9,2,'#e2604f'],[-2,-17,5,1,'#f08a7a'],[-3,-15,2,2,'#ffffff'],[1,-16,2,1,'#ffffff'],[3,-13,2,1,'#ffffff'],[-5,-11,11,1,'#f3dcc0']],
 dino:[[-3,-14,7,3,'#efe4c8'],[-6,-17,3,6,'#efe4c8'],[-5,-16,1,4,'#b9a983'],[-3,-15,4,1,'#efe4c8'],[1,-18,1,4,'#fffaf0'],[4,-13,3,1,'#fffaf0'],[6,-14,1,1,'#fffaf0']],
 sorcier:[[-6,-12,13,1,'#4b3a9c'],[-3,-15,7,3,'#6a53c4'],[-2,-18,5,3,'#6a53c4'],[-2,-20,3,2,'#6a53c4'],[-4,-21,3,1,'#6a53c4'],[-3,-13,7,1,'#ffd166'],[0,-17,1,1,'#ffd166'],[-1,-19,1,1,'#ffd166']],
 lapin:[[-3,-14,7,3,'#ffb52e'],[-2,-15,5,1,'#ffd166'],[-4,-11,9,1,'#d98a1c'],[-3,-21,3,7,'#ffffff'],[1,-21,3,7,'#ffffff'],[-2,-20,1,5,'#ffa9c0'],[2,-20,1,5,'#ffa9c0']],
 couronne:[[-3,-13,7,2,'#ffc93c'],[-3,-16,1,3,'#ffc93c'],[0,-17,1,4,'#ffc93c'],[3,-16,1,3,'#ffc93c'],[-2,-14,5,1,'#ffe28a'],[0,-13,1,1,'#ff4f7a'],[-2,-13,1,1,'#6be0ff'],[2,-13,1,1,'#6be0ff'],[-3,-11,7,1,'#d98a1c']]};
const HAT=Object.keys(HATS),LAMP=['','l-verte','l-bleue','l-rose','l-violette','l-arc'];
// couleur de la lampe : [rouge, vert, bleu] à pleine lumière
const TEINTE={'':[255,236,190],'l-verte':[188,255,172],'l-bleue':[176,220,255],'l-rose':[255,196,222],'l-violette':[222,196,255]};
let casque=store.load('casque',''),lampe=store.load('lampe','');
const hatOf=m=>{if(casque!=='mix')return HATS[casque]&&gagne(casque)?casque:'';const l=HAT.filter(gagne);return l[(m.n??m.c)*7%l.length]};
const teinteX=(x,l=lampe)=>{if(l!=='l-arc')return TEINTE[gagne(l)?l:'']||TEINTE[''];const h=x/70*Math.PI*2;return[0,2,4].map(k=>205+50*Math.cos(h-k*Math.PI/3))};
function miner(m){
 const X=Math.round(m.x),Y=Math.round(m.y)+(m.s==='in'?0:0),D=m.dir,R=(dx,dy,w,h,c)=>B(D>0?X+dx:X-dx-w,Y+dy,w,h,c);
 const mv=m.s==='walk'||armed(m),f=mv?(m.t>>3)%4:0,c=COL[m.c],bob=mv&&f%2?-1:0;
 if(m.s==='in')s2.globalAlpha=Math.max(0,1-m.t/26);
 R(-3+(f===1?1:f===3?-1:0),-2,3,2,'#3a2632');R(1+(f===1?-1:f===3?1:0),-2,3,2,'#3a2632');
 R(-3,-7+bob,7,5-bob,c);R(-3,-7+bob,2,4,'#00000033');R(-1,-5+bob,3,1,'#ffd9a0');
 R(-3,-11+bob,7,4,'#f3b98f');R(2,-10+bob,1,2,'#23192b');R(4,-9+bob,1,1,'#e08f6d');R(-3,-9+bob,1,2,'#7a4630');
 for(const[x,y,w,h,k]of HATS[hatOf(m)])R(x,y+bob,w,h,k);R(3,-14+bob,2,2,'#fffbe0');
 if(m.s==='block'){R(-7,-9,4,2,'#f3b98f');R(4,-9,4,2,'#f3b98f')}
 else if(m.s==='bash'){const u=(m.t>>2)%3;R(4,-9+u*2,5,1,'#a06a45');R(8,-11+u*2,2,5,'#dfe6f2')}
 else if(m.s==='down'){const u=(m.t>>2)%3;R(2,-6+u,1,6,'#a06a45');R(0,-1+u,5,2,'#dfe6f2')}
 else if(m.s==='build'||m.s==='arm'){R(-1,-17+bob,8,2,'#c4864e');R(-1,-16+bob,8,1,'#784830')}
 else if(m.s==='armL'){R(-5,-18+bob,10,1,'#c9853f');R(-5,-15+bob,10,1,'#c9853f');for(let i=-3;i<5;i+=3)R(i,-17+bob,1,2,'#f0b878')}
 else if(m.s==='climb'||m.s==='desc'){const u=(m.t>>3)%2;R(3,-12+u*2,3,2,'#f3b98f');R(3,-8-u*2,3,2,'#f3b98f')}
 else if(m.s==='armT'){R(-3,-18+bob,8,1,'#a06a45');R(4,-20+bob,2,5,'#dfe6f2')}
 else if(m.s==='throw'){R(-5,-12+(m.t<14?0:4),2,4,'#f3b98f');if(m.t<14)R(-6,-15,3,3,'#ffd166')}
 else if(m.s==='fall'){R(-5,-11,2,3,'#f3b98f');R(4,-11,2,3,'#f3b98f')}
 s2.globalAlpha=1;
}
// rocher : une boule claire, ombrée et fendue
const ROC=mk(17,17);{const q=ROC.getContext('2d');for(let y=-RR;y<=RR;y++)for(let x=-RR;x<=RR;x++)if(inRock(x,y)){const d=Math.hypot(x+3,y+4)/12,n=hash(x+40,y+40)*14,e=x*x+y*y>52;q.fillStyle=e?'#4a4560':`rgb(${214-d*96+n|0},${206-d*96+n|0},${216-d*88+n|0})`;q.fillRect(x+RR,y+RR,1,1)}
 q.fillStyle='#6d6782';for(const[x,y]of[[9,2],[9,3],[8,4],[8,5],[9,6],[10,7],[10,8],[7,6],[6,7],[4,11],[5,12],[5,13]])q.fillRect(x,y,1,1)}
function rails(){
 const f=ferry,L=f.a,Z=f.b;
 if(f.kind==='cart'){const G=L.x<Z.x?L:Z,D=G===L?Z:L,x0=G.x-14,x1=D.x+14,n=x1-x0;for(let i=0;i<=n;i++){const y=Math.round(G.y+(D.y-G.y)*i/n);if(i%7<4)B(x0+i,y+1,1,2,'#7a4d35');B(x0+i,y,1,1,'#b8c0d6')}
  for(let x=G.x+20;x<D.x-8;x+=40){B(x,G.y+3,2,H-14-G.y,'#5e3d2c');B(x-5,G.y+3,12,2,'#7a4d35');for(let y=G.y+18;y<160;y+=30)B(x-3,y,8,1,'#5e3d2c')}}
 else{const x=f.c0.x,t=ground0Up(x,f.c1.y-20);B(x-13,t,1,f.c0.y-t,'#5e3d2c');B(x+12,t,1,f.c0.y-t,'#5e3d2c');B(x-1,t,2,Math.max(0,f.y-24-t),'#8d88ab');B(x-5,t,10,4,'#7d7899')}
}
const ground0Up=(x,y)=>{while(y>10&&!solid(x,y))y--;return y+1};
function cabin(){
 const f=ferry,x=Math.round(f.x),y=Math.round(f.y);
 if(f.kind==='cart'){B(x-13,y-6,27,5,'#8f5a3a');B(x-14,y-7,29,2,'#c98a52');B(x-13,y-3,27,1,'#5e3d2c');for(const k of[-8,0,8])B(x+k,y-5,1,4,'#5e3d2c');for(const k of[-9,8]){B(x+k-2,y-2,5,3,'#2b2a4c');B(x+k,y-1,1,1,'#b8c0d6')}}
 else{B(x-13,y,27,3,'#c98a52');B(x-13,y+2,27,1,'#5e3d2c');B(x-13,y-24,27,2,'#c98a52');B(x-13,y-24,2,24,'#8f5a3a');B(x+12,y-24,2,24,'#8f5a3a')}
}
// scène en pixels du monde, sans l'éclairage
function scene(now){
 s2.drawImage(back,0,0);
 // ascenseur
 B(LIFT.x-1,10,2,LIFT.y-34,'#55506f');B(LIFT.x-12,LIFT.y-26,24,3,'#c9853f');B(LIFT.x-12,LIFT.y-23,2,23,'#8d5b3c');B(LIFT.x+10,LIFT.y-23,2,23,'#8d5b3c');B(LIFT.x-10,LIFT.y-23,20,23,'#1c1a33');for(let i=-8;i<10;i+=5)B(LIFT.x+i,LIFT.y-23,1,8,'#6d6790');
 // sortie
 {const x=EXIT.x,y=EXIT.y;B(x-13,y-24,26,24,'#8d5b3c');B(x-15,y-27,30,4,'#c9853f');B(x-9,y-20,18,20,'#ffe7a3');B(x-6,y-17,12,17,'#fff8dc');B(x-13,y-24,1,24,'#b87d52');B(x+17,y-18,1,18,'#8d5b3c');B(x+15,y-22,5,6,'#ffd166');}
 for(const l of ladders){const h=l.bot-l.top+3;B(Math.round(l.x)-2,l.top-3,1,h,'#c9853f');B(Math.round(l.x)+2,l.top-3,1,h,'#c9853f');for(let y=l.top;y<l.bot;y+=4)B(Math.round(l.x)-1,y,3,1,'#f0b878')}
 {const x=chest.x,y=chest.y,o=chest.open;B(x-7,y-7,14,7,'#8a4b2a');B(x-7,y-7,14,1,'#b9713f');B(x-7,y-4,14,1,'#ffd166');B(x-7,y-7,1,7,'#5e3019');B(x+6,y-7,1,7,'#5e3019');
  if(o){B(x-7,y-13,14,3,'#8a4b2a');B(x-7,y-13,14,1,'#b9713f');B(x-6,y-10,12,3,'#3b1e12');B(x-5,y-9,10,3,'#ffd166');B(x-3,y-10,2,1,'#fff0b0');B(x+2,y-10,2,2,'#ff6b9d')}
  else{B(x-7,y-10,14,3,'#a45c33');B(x-6,y-11,12,1,'#b9713f');B(x-1,y-6,3,4,'#ffd166');B(x,y-5,1,2,'#5e3019')}}
 if(ferry)rails();
 for(const m of M)if(m.s!=='gone')miner(m);
 if(ferry)cabin();
 s2.drawImage(terr,0,0);
 for(const b of rocks)if(b.s!=='gone')s2.drawImage(ROC,b.x-RR+(b.s==='tremble'?Math.round(Math.sin(b.t*1.3)):0),Math.round(b.y)-RR);
 for(const b of bats){const x=Math.round(b.x),y=Math.round(b.y);if(!b.t){B(x-2,y,4,5,'#7d5fa8');B(x-3,y+1,1,3,'#5b4382');B(x+2,y+1,1,3,'#5b4382');B(x-1,y+4,1,1,'#ffe28a');B(x+1,y+4,1,1,'#ffe28a')}
  else if(b.t<400){const u=(b.t>>2)%2;B(x-1,y,3,4,'#9a7cc8');B(x-1,y+1,1,1,'#ffe28a');B(x+1,y+1,1,1,'#ffe28a');B(x-6,y+(u?-2:1),5,2,'#7d5fa8');B(x+2,y+(u?-2:1),5,2,'#7d5fa8')}}
 // eau
 for(const[a,b]of LV.pools)for(let x=a-6;x<b+6;x++)if(!solid(x,WATER)){const o=Math.round(Math.sin(x*.35+now/400));s2.fillStyle='#2f7fa8';s2.fillRect(x,WATER+o,1,168-WATER-o);s2.fillStyle='#8fe3f5';s2.fillRect(x,WATER+o,1,1)}
 for(const t of torches)if(!t.out){const f=(now/90|0)%3;B(t.x-1,t.y-3,2,4,'#a06a45');B(t.x-2,t.y-7,4,4,'#ff8c3a');B(t.x-1,t.y-8-f,2,4,'#ffe28a')}
 for(let i=0;i<420;i++){const x=hash(i,1)*W|0,y=hash(i,2)*H|0;if(at(x,y)===HARD&&lit[(y>>1)*LW+(x>>1)]>.3&&Math.sin(now/420+i*2.4)>.6){B(x-1,y,3,1,'#fff');B(x,y-1,1,3,'#fff')}}
 for(const p of parts)B(p.x,p.y,p.l>14?2:1,p.l>14?2:1,p.c);
}
function draw(now){
 if(mode==='edit')return;
 // caméra
 if(mode!=='end'){
  // la vue appartient au joueur : elle ne bouge que sur demande (cam.goal)
  if(cam.snap){cam.x=LIFT.x-vw/cam.s/2;cam.y=LIFT.y-vh/cam.s*.55;cam.goal=null}
  if(cam.goal){const q=cam.goal,ox=cam.x,oy=cam.y;cam.x+=(q.x-cam.x)*.12;cam.y+=(q.y-cam.y)*.12;clampCam();if(Math.abs(cam.x-ox)+Math.abs(cam.y-oy)<.05)cam.goal=null}
  cam.snap=false;clampCam();
  if(mode==='start'){cam.x=vw>vh?20:28;cam.y=74-vh*(vw>vh?.62:.27)/cam.s}
 }
 edges();scene(now);
 light();
 const z=cam.s*dpr;g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);
 g.setTransform(z,0,0,z,-cam.x*z,-cam.y*z);
 g.imageSmoothingEnabled=z<2;g.drawImage(sc,0,0);
 g.imageSmoothingEnabled=true;g.globalCompositeOperation='multiply';g.drawImage(lc,0,0,W,H);
 g.globalCompositeOperation='lighter';
 const glow=(x,y,r,a,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r),k=c?c.map(v=>v*.9|0).join():'255,205,110';q.addColorStop(0,`rgba(${k},${a})`);q.addColorStop(1,`rgba(${c?k:'255,170,60'},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)};
 for(const m of M)if(m.s!=='gone'&&m.s!=='in')glow(m.x+m.dir*4,m.y-13,m.s==='block'?22:9,m.s==='block'?.5:.55,lampe?teinteX(m.x):null);
 for(const t of torches)if(!t.out)glow(t.x,t.y-5,24+Math.sin(now/120)*2,.5);
 glow(EXIT.x,EXIT.y-10,30,.35);
 g.globalCompositeOperation='source-over';
 g.strokeStyle='#000';g.lineWidth=2;g.strokeRect(0,0,W,H); // sinon un liseré au bord du monde
 for(const m of M)if(m.q&&m.s!=='gone'){const x=m.x-6,y=m.y-35;g.fillStyle='#fff6e0';g.fillRect(x-1,y-1,14,14);g.fillRect(m.x-1,y+13,2,2);g.fillStyle='#2b2a4c';g.fillRect(x,y,12,12);g.imageSmoothingEnabled=false;g.drawImage($('j-'+m.q).firstChild,x+1,y+1,10,10)}
 for(const m of M)if(m.no&&m.s!=='gone'){const x=m.x-6,y=m.y-35;g.fillStyle='#ff6b57';g.fillRect(x-1,y-1,14,14);g.fillRect(m.x-1,y+13,2,2);g.fillStyle='#2b2a4c';g.fillRect(x,y,12,12);for(const[c,q]of[['#dfe8ff',[6,1,3,5,3,11,6,11]],['#8d99dc',[6,1,9,5,9,11,6,11]]]){g.fillStyle=c;g.beginPath();for(let k=0;k<8;k+=2)g.lineTo(x+q[k],y+q[k+1]);g.fill()}g.strokeStyle='#ff3b2f';g.lineWidth=2;g.beginPath();g.moveTo(x+2,y+2);g.lineTo(x+10,y+10);g.moveTo(x+10,y+2);g.lineTo(x+2,y+10);g.stroke()}
 // des yeux dans le noir, qui disparaissent dès qu'une lampe approche
 for(const e of eyes){const i=(e.y>>1)*LW+(e.x>>1);if(seen[i]||mode==='start'||Math.sin(now/900+e.p)>.93||Math.sin(now/2600+e.p*3)<-.2)continue;g.fillStyle='#ffe9a0';g.fillRect(e.x-4,e.y,3,3);g.fillRect(e.x+2,e.y,3,3);const o=Math.sin(now/1300+e.p)>0?1:0;g.fillStyle='#1b1a35';g.fillRect(e.x-4+o,e.y+1,2,2);g.fillRect(e.x+2+o,e.y+1,2,2)}
 if(chest.open&&chest.open<150){g.globalAlpha=Math.min(1,(150-chest.open)/40);g.font='700 13px "Pixelify Sans",Fredoka,sans-serif';g.textAlign='center';const y=chest.y-18-chest.open*.09;g.lineWidth=4;g.strokeStyle='#1b1a35';const s=TXT[lang].obj[PRIX[LV.id]];for(const[l,o]of s?[[TXT[lang].gem,0],[s,13]]:[[TXT[lang].gem,13]]){g.strokeText(l,chest.x,y-13+o);g.fillStyle=o?'#fff6e0':'#ffd166';g.fillText(l,chest.x,y-13+o)}g.globalAlpha=1}
 const arrow=(m,c)=>{const y=m.y-22-Math.abs(Math.sin(now/220))*4;g.fillStyle=c;g.beginPath();g.moveTo(m.x-5,y-7);g.lineTo(m.x+5,y-7);g.lineTo(m.x,y);g.fill()};
 if(hint?.m)arrow(hint.m,'#ff6b57');
 if(mark&&mode==='play'){const x=mark.x,y=mark.y,q=(Math.sin(now/260)+1)/2;g.strokeStyle='#6be0ff';g.lineWidth=1.6;g.beginPath();g.arc(x,y-8,13+q*4,0,7);g.stroke();
  if(mark.j){g.fillStyle='#6be0ff';g.fillRect(x-9,y-47,18,18);g.beginPath();g.moveTo(x-4,y-29);g.lineTo(x+4,y-29);g.lineTo(x,y-25);g.fill();g.fillStyle='#1b1a35';g.fillRect(x-8,y-46,16,16);g.imageSmoothingEnabled=false;g.drawImage($('j-'+mark.j).firstChild,x-7,y-45,14,14)}else arrow({x,y},'#6be0ff')}
 const T=drag&&!drag.moved&&drag.hit?.[0];if(T){g.strokeStyle='#fff';g.lineWidth=1.2;g.beginPath();g.arc(T.x,T.y-7,12,0,7);g.stroke()}
 banner(now);
 if(paused&&mode==='play'&&!hint){g.setTransform(dpr,0,0,dpr,0,0);g.strokeStyle='#ffd166';g.lineWidth=6;g.strokeRect(3,3,vw-6,vh-6)}
}
// nom du niveau au départ, confettis à l'arrivée (en pixels d'écran)
const DCOL=['#7fd08a','#ffd166','#ff9f5a','#ff6b57'];
function banner(now){
 g.setTransform(dpr,0,0,dpr,0,0);
 if(mode==='play'&&tick<150&&tick>0&&!hint){const t=TXT[lang];g.globalAlpha=Math.min(1,tick/12,(150-tick)/30);g.textAlign='center';const y=vh*.8;g.font=special?'700 20px Fredoka,sans-serif':'700 24px "Pixelify Sans",Fredoka,sans-serif';const l=Math.max(130,g.measureText(titre()).width/2+20);g.fillStyle='#0b0e22d9';g.fillRect(vw/2-l,y-34,l*2,64);g.fillStyle='#fff6e0';g.fillText(titre(),vw/2,y-6);if(LV.d!=null){g.fillStyle=DCOL[LV.d];g.font='500 17px Fredoka,sans-serif';g.fillText(t.diff[LV.d],vw/2,y+18)}g.globalAlpha=1}
 for(const c of conf){c.x+=c.vx;c.y+=c.vy;c.vy+=.05;c.a+=c.w;g.save();g.translate(c.x,c.y);g.rotate(c.a);g.fillStyle=c.c;g.fillRect(-4,-2.5,8,5);g.restore()}
 conf=conf.filter(c=>c.y<vh+20);
}
function clampCam(){const a=vw/cam.s,b=vh/cam.s;cam.x=a>=W?(W-a)/2:Math.max(0,Math.min(W-a,cam.x));cam.y=b>=H?(H-b)/2:Math.max(0,Math.min(H-b,cam.y))}
/* ---------- Commandes ---------- */
let drag=null;
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const hitAt=(x,y)=>pick(x/cam.s+cam.x,y/cam.s+cam.y,Math.min(36,40/cam.s));
const fing=new Map();let pinch=null;
const two=()=>{const[a,b]=[...fing.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||fing.size>1)return;const[x,y]=pos(e);try{cv.setPointerCapture(e.pointerId)}catch{}fing.set(e.pointerId,[x,y]);
 if(fing.size===2){const t=two();drag=null;vuZoom();pinch={d:t.d,z:cam.z,wx:cam.x+t.x/cam.s,wy:cam.y+t.y/cam.s}}
 else if(!pinch)drag={id:e.pointerId,x,y,cx:cam.x,cy:cam.y,moved:false,hit:hitAt(x,y)}});
cv.addEventListener('pointermove',e=>{if(!fing.has(e.pointerId))return;const[x,y]=pos(e);fing.set(e.pointerId,[x,y]);
 if(pinch){if(fing.size===2){const t=two();zoomAt(pinch.z*t.d/pinch.d,t.x,t.y,pinch.wx,pinch.wy)}return}
 if(!drag||e.pointerId!==drag.id)return;if(Math.hypot(x-drag.x,y-drag.y)>12)drag.moved=true;if(drag.moved){cam.x=drag.cx-(x-drag.x)/cam.s;cam.y=drag.cy-(y-drag.y)/cam.s;cam.goal=null;clampCam()}});
const lift=e=>{fing.delete(e.pointerId);if(!fing.size)pinch=null};
for(const k of['pointerup','pointercancel'])cv.addEventListener(k,lift);
cv.addEventListener('wheel',e=>{if(mode!=='play')return;e.preventDefault();zoomAt(cam.z*Math.exp(-e.deltaY*.0015),...pos(e))},{passive:false});
cv.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved&&d.hit&&mode==='play'){const[m,j]=d.hit;if(tapFor(m)===j)assign(m,j)}});
cv.addEventListener('pointercancel',()=>drag=null);
const ICON={tunnel:[[0,2,5,12,'#8b86b5'],[1,5,10,6,'#1b1a35'],[2,7,8,2,'#ffd166'],[10,5,2,6,'#ffd166'],[12,6,1,4,'#ffd166'],[13,7,2,2,'#ffd166']],hole:[[0,3,5,11,'#8b86b5'],[11,3,5,11,'#8b86b5'],[7,1,2,8,'#ffd166'],[4,9,8,2,'#ffd166'],[5,11,6,1,'#ffd166'],[7,12,2,2,'#ffd166']],ladder:[[4,1,2,14,'#d08d52'],[10,1,2,14,'#d08d52'],[6,3,4,1,'#ffe28a'],[6,6,4,1,'#ffe28a'],[6,9,4,1,'#ffe28a'],[6,12,4,1,'#ffe28a']],bridge:[[0,7,16,3,'#d08d52'],[0,9,16,1,'#784830'],[4,7,1,3,'#784830'],[10,7,1,3,'#784830'],[0,10,3,5,'#8b86b5'],[13,10,3,5,'#8b86b5']],block:[[5,1,6,3,'#ffb52e'],[5,4,6,3,'#f3b98f'],[1,7,14,2,'#f3b98f'],[5,7,6,5,'#2fa3a0'],[5,12,2,3,'#3a2632'],[9,12,2,3,'#3a2632']],torch:[[7,8,2,7,'#a5683f'],[5,3,6,5,'#ff8c3a'],[6,1,3,5,'#ffe28a']],pause:[[4,3,3,10,'#fff6e0'],[9,3,3,10,'#fff6e0']],go:[[4,3,2,10,'#ffd166'],[6,4,2,8,'#ffd166'],[8,5,2,6,'#ffd166'],[10,7,2,2,'#ffd166']],fast:[[2,3,2,10,'#fff6e0'],[4,5,2,6,'#fff6e0'],[6,7,1,2,'#fff6e0'],[8,3,2,10,'#fff6e0'],[10,5,2,6,'#fff6e0'],[12,7,1,2,'#fff6e0']]};
Object.assign(ICON,{main:[[4,6,8,7,'#f3b98f'],[4,2,2,5,'#f3b98f'],[7,1,2,6,'#f3b98f'],[10,2,2,5,'#f3b98f'],[1,7,3,3,'#f3b98f'],[5,13,6,2,'#d98a5a']],air:[[7,2,2,12,'#a06a45'],[2,2,12,2,'#dfe6f2'],[1,3,2,3,'#dfe6f2'],[13,3,2,3,'#dfe6f2']],roche:[[1,4,14,11,'#6f6590'],[1,4,14,2,'#d6a684'],[4,8,2,2,'#584f78'],[10,11,3,2,'#584f78']],cristal:[[6,1,4,14,'#8fb4ff'],[6,1,2,14,'#dfe8ff'],[2,6,3,9,'#6f8ff0'],[11,5,3,10,'#6f8ff0']],entree:[[2,1,12,2,'#c9853f'],[2,3,2,12,'#8d5b3c'],[12,3,2,12,'#8d5b3c'],[4,3,8,12,'#1c1a33'],[6,3,1,6,'#6d6790'],[9,3,1,6,'#6d6790']],sortie:[[2,1,12,2,'#c9853f'],[2,3,12,12,'#8d5b3c'],[4,4,8,11,'#ffe7a3'],[6,6,4,9,'#ffffff']],coffre:[[1,4,14,10,'#8a4b2a'],[1,3,14,2,'#b9713f'],[1,7,14,2,'#ffd166'],[7,6,2,5,'#ffe28a']],rocher:[[4,2,8,12,'#b9b2c4'],[2,4,12,8,'#b9b2c4'],[4,4,4,3,'#e6e0ee'],[9,8,3,1,'#6d6782'],[7,10,2,1,'#6d6782']],jour:[[1,3,14,12,'#fff6e0'],[1,3,14,4,'#ff6b57'],[4,1,2,4,'#b9b6d8'],[10,1,2,4,'#b9b6d8'],[6,9,4,4,'#ffb52e']],creer:[[2,11,3,3,'#ffd166'],[4,9,3,3,'#c9853f'],[6,7,3,3,'#c9853f'],[8,5,3,3,'#c9853f'],[10,3,3,3,'#c9853f'],[12,1,3,3,'#ff9fb5']],vest:[[4,6,8,6,'#ffb52e'],[5,4,6,2,'#ffd166'],[2,11,12,2,'#d98a1c'],[10,6,3,3,'#fffbe0']],regl:[[7,1,2,14,'#b9b6d8'],[1,7,14,2,'#b9b6d8'],[3,3,10,10,'#b9b6d8'],[6,6,4,4,'#1b1a35']]});
const icon=(c,k)=>{const x=c.getContext('2d');x.clearRect(0,0,16,16);for(const[a,b,w,h,f]of ICON[k]){x.fillStyle=f;x.fillRect(a,b,w,h)}};
$('bar').innerHTML=[...JOBS,'pause','fast'].map(j=>`<button id="j-${j}" class="${JOBS.includes(j)?'':'ctl'}"><canvas width="16" height="16"></canvas><span></span>${JOBS.includes(j)?'<b></b>':''}</button>`).join('');
for(const j of[...JOBS,'fast'])icon($('j-'+j).firstChild,j);
for(const[b,k]of[['bJour','jour'],['bCreer','creer'],['bVest','vest'],['bRegl','regl']])icon($(b).firstElementChild,k);
const setJob=j=>{if(mode!=='play'||!stock[j])return;job=job===j?null:j;if(hint?.job===j)job=j;beep(330,.04);ui()};
const togglePause=()=>{if(mode!=='play')return;if(hint){if(hint.i>=0)step=hint.i+1;hint=null}else paused=!paused;ui()};
for(const j of JOBS)$('j-'+j).onclick=()=>setJob(j);
$('j-pause').onclick=togglePause;
$('j-fast').onclick=()=>{fast=!fast;ui()};
$('hintX').onclick=()=>{if(!(hint?.i<-1))tips=false;hint=null;ui()};
for(const[id,d]of[['eL',-1],['eR',1]])$(id).onclick=()=>{const m=offs(d)[0];if(m)lookAt(m,d<0?.35:.65)};
let near=null;
$('bZoom').onclick=()=>{if(isWide())zoomAt(1,vw/2,vh/2,near??cam.x+cam.w/2,cam.y+cam.h/2);else{near=cam.x+cam.w/2;zoomAt(zMin(),vw/2,vh/2)}};
// quitter une partie entamée demande un deuxième appui
let sureT=0,sureB=null;
const calm=()=>{clearTimeout(sureT);if(sureB){sureB.classList.remove('sure');sureB.textContent=TXT[lang][sureB.dataset.t];sureB=null}};
const begun=()=>mode==='play'&&(saved>0||JOBS.some(j=>stock[j]<LV.stock[j])||tick>1200);
function sure(b,go){if(sureB===b||!begun()){calm();return go()}calm();sureB=b;b.classList.add('sure');b.textContent=TXT[lang].sure;sureT=setTimeout(calm,3000)}
$('bRe').onclick=()=>sure($('bRe'),()=>{store.remove('partie');mode='play';show('jeu');reset()});
$('bEnd').onclick=finish;
$('bBack').onclick=$('bBack2').onclick=()=>{calm();rewind()};$('bHint').onclick=()=>{if(hint?.i===-3){hint=null;ui()}else askHint()};
/* ---------- Écrans : un seul à la fois, et un seul chemin de retour ---------- */
const titre=()=>special?special.t==='j'?TXT[lang].jourT(dateT(special.d)):special.def.titre||TXT[lang].sans:TXT[lang].level+' '+(lv+1);
const dateT=d=>{const[y,m,j]=d.split('-').map(Number);return new Intl.DateTimeFormat(lang,{day:'numeric',month:'long'}).format(new Date(y,m-1,j))};
function show(id){ecran=id;for(const p of['start','end','vest','regl','mes','edit','eSet'])$(p).hidden=p!==id&&!(p==='edit'&&id==='eSet');$('app').classList.toggle('ed',id==='edit'||id==='eSet')}
const ouvreEcran=(id,f)=>{wake();mark1();f?.();show(id);$(id).scrollTop=0};
const playCave=s=>{special=s;wake();mark1();mode='play';show('jeu');reset()};
function goBack(){
 if(ecran==='eSet'){lireReglages();return show('edit')}
 if(ecran==='edit'){quitteEdit();return ouvreMes()}
 if(ecran==='jeu'||ecran==='end'){garde();if(special?.from==='edit')return ouvreEdit();if(special?.t==='c'){fond();return ouvreMes()}}
 menu()}
const inGame=()=>{try{return!!history.state?.jeu}catch{return false}},mark1=()=>{try{if(!inGame())history.pushState({jeu:1},'')}catch{}};
const playLevel=n=>{lv=n;special=null;wake();mark1();mode='play';show('jeu');reset()};
$('lvls').onclick=e=>{const b=e.target.closest('button');if(b)playLevel(+b.dataset.n)};
$('bNext').onclick=()=>playLevel(lv+1);
/* ---------- Vestiaire ---------- */
function tete(c,h,l){const x=c.getContext('2d'),R=(a,b,w,k,f)=>{x.fillStyle=f;x.fillRect(a+12,b+24,w,k)};x.clearRect(0,0,26,26);
 if(l!=null){for(let k=0;k<26;k++){const q=teinteBrute(k,l);x.fillStyle=`rgb(${q.map(v=>v|0).join()})`;const n=Math.round(k*.42);x.fillRect(k,13-n,1,n*2+1)}return}
 R(-3,-2,3,2,'#3a2632');R(1,-2,3,2,'#3a2632');R(-3,-7,7,5,COL[0]);R(-1,-5,3,1,'#ffd9a0');R(-3,-11,7,4,'#f3b98f');R(2,-10,1,2,'#23192b');R(4,-9,1,1,'#e08f6d');
 for(const[a,b,w,k,f]of HATS[h])R(a,b,w,k,f);R(3,-14,2,2,'#fffbe0')}
const teinteBrute=(k,l)=>l==='l-arc'?[0,2,4].map(n=>160+95*Math.cos(k/26*Math.PI*2-n*Math.PI/3)):TEINTE[l].map((v,i)=>l?255-(255-v)*1.7:v);
function vest(){
 const t=TXT[lang],niv=o=>LEVELS.findIndex(l=>PRIX[l.id]===o)+1;
 const b=(o,k,on)=>{const ok=o==='mix'||gagne(o);return`<button class="obj${on?' on':''}" data-k="${k}" data-o="${o}" ${ok?'':'disabled'} aria-pressed="${on}">${ok?`<canvas width="26" height="26"></canvas><span>${o==='mix'?t.mix:t.obj[o||(k==='lampe'?'l-':'casque')]}</span>`:`${COFFRE[0]}<span>${t.level} ${niv(o)}</span>`}</button>`};
 $('vHats').innerHTML=[...HAT.slice(0,1),'mix',...HAT.slice(1)].map(o=>b(o,'casque',casque===o)).join('');
 $('vLamps').innerHTML=LAMP.map(o=>b(o,'lampe',lampe===o)).join('');
 let n=0;for(const e of document.querySelectorAll('#vest .obj:not(:disabled)')){const o=e.dataset.o,c=e.firstChild;if(o==='mix'){const x=c.getContext('2d'),l=['noel','','couronne'];l.forEach((h,i)=>{const s=mk(26,26);tete(s,h);x.drawImage(s,i*7-7,i===1?0:1)})}else tete(c,o,e.dataset.k==='lampe'?o:null);n++}
}
$('vest').onclick=e=>{const b=e.target.closest('.obj');if(!b)return;const{k,o}=b.dataset;if(k==='casque')casque=o;else{lampe=o;setLamp()}store.save(k,o);beep(660,.06,'triangle',880);const f=document.querySelector.bind(document);vest();f(`.obj[data-k="${k}"][data-o="${o}"]`)?.focus()};
$('bVest').onclick=()=>ouvreEcran('vest',vest);
// le décor de l'écran titre, derrière les menus
const fond=()=>{lv=0;special=null;mode='start';reset();showcase()};
const menu=()=>{fond();show('start');E.emit('screen:show','screen-home')};
const leave=()=>{if(inGame())history.back();else goBack()};
for(const b of['bMenu','bMenu2','vOk','rOk','mOk','eOk','sOk'])$(b).onclick=leave; // la partie est gardée : pas besoin de confirmer
E.on('screen:back',()=>{if(inGame()||ecran==='start')return;calm();goBack();if(ecran!=='start')mark1()});
// l'aide d'installation suit la langue du jeu
const iosText=()=>{E.setStrings({installIosHint:TXT[lang].ios});shell.install.refresh()};
iosText();
$('bAgain').onclick=()=>{mode='play';show('jeu');reset()};
$('bLang').onclick=()=>{lang=lang==='fr'?'en':'fr';store.save('lang',lang);iosText();ui()};
// le bouton en jeu coupe tout ; le détail est dans les réglages
$('bSnd').onclick=()=>{if(!snd&&!mus){snd=mus=true;muet=false}else muet=!muet;sauveSon()};
const sauveSon=()=>{store.save('son',snd);store.save('musique',mus);store.save('muet',muet);wake();ambiance();ui();beep(660,.06,'triangle',880)};
$('rSon').onclick=()=>{snd=muet||!snd;if(muet){muet=false;mus=false}sauveSon()};
$('rMus').onclick=()=>{mus=muet||!mus;if(muet){muet=false;snd=false}sauveSon()};
$('bRegl').onclick=()=>ouvreEcran('regl');
$('bCont').onclick=reprendre;
addEventListener('pointerdown',()=>{if(!ac||ac.state!=='running')wake()},{passive:true});
/* ---------- Grotte du jour ---------- */
const auj=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const defJour=d=>Grottes.jour(Grottes.jourNum(d));
const joueJour=d=>playCave({t:'j',d,def:defJour(d)});
$('bJour').onclick=()=>joueJour(auj());
const base0=()=>location.href.split('#')[0].split('?')[0];
async function partage(b,texte,url){
 const t=TXT[lang];if(navigator.share){try{await navigator.share({text:texte,url});return}catch(e){if(e.name==='AbortError')return}}
 let ok=true;try{await navigator.clipboard.writeText(texte+' '+url)}catch{ok=false}
 const l=b.lastElementChild||b,v=l.textContent;l.textContent=ok?t.copie:t.copieN;setTimeout(()=>{l.textContent=v},2200)}
$('bShare').onclick=()=>{const t=TXT[lang];if(special?.t==='j')partage($('bShare'),t.partJ(dateT(special.d),special.pts,saved),base0()+'#jour='+special.d);else if(special)partage($('bShare'),t.partC(special.def.titre||t.sans),base0()+'#g='+special.code)};
$('bEdit').onclick=leave;
/* ---------- Mes grottes ---------- */
const MAXG=30;
const grottes=()=>{const g=store.load('grottes',[]);return Array.isArray(g)?g.filter(o=>o&&Grottes.lire(o.code)):[]};
const CEL=['#1c1a33','#6f6590','#8fb4ff'];
function vignette(c,g){const x=c.getContext('2d'),k=c.width/Grottes.CW;for(let j=0;j<Grottes.CH;j++)for(let i=0;i<Grottes.CW;i++){x.fillStyle=CEL[Grottes.cel(g,i,j)];x.fillRect(i*k,j*k,k,k)}
 for(const[o,q]of[[g.e,'#c9853f'],[g.s,'#fff3b0'],[g.c,'#ffd166'],...g.r.map(o=>[o,'#d8d2e4'])]){x.fillStyle=q;x.fillRect(o[0]*k-k/2,o[1]*k-k,k*2,k*2)}}
function ouvreMes(neuve=-1){
 const t=TXT[lang],G=grottes(),L=$('mListe');store.save('grottes',G);L.textContent='';
 G.map((g,i)=>[g,i]).reverse().forEach(([o,i])=>{const g=Grottes.lire(o.code),e=document.createElement('article'),b=(txt,f,dis)=>{const q=document.createElement('button');q.className='mini';q.append(Object.assign(document.createElement('span'),{textContent:txt}));q.disabled=!!dis;q.onclick=()=>f(q);return q};
  e.className='gr'+(i===neuve?' neuve':'');const c=document.createElement('canvas');c.width=256;c.height=72;vignette(c,g);
  const h=document.createElement('h3');h.textContent=g.nom||t.sans;const p=document.createElement('p');p.textContent=(o.recu?t.recue+' ':'')+(o.best?t.record(o.best):o.recu?'':t.aReussir);
  const z=document.createElement('div');z.className='row';z.append(b(t.play,()=>playCave({t:'c',code:o.code,i,recu:!!o.recu,def:Grottes.niveau(g)})),b(o.recu?t.copier:t.modifier,()=>edite(i)),...(o.recu?[]:[b(t.envoyer,q=>partage(q,t.partC(g.nom||t.sans),base0()+'#g='+o.code),!o.ok)]),b(t.suppr,q=>{if(!q.classList.contains('sure')){q.classList.add('sure');q.firstChild.textContent=t.sure;setTimeout(()=>{if(q.isConnected){q.classList.remove('sure');q.firstChild.textContent=t.suppr}},3000);return}const N=grottes();N.splice(i,1);store.save('grottes',N);ouvreMes()}));
  e.append(c,h,p,z);L.append(e)});
 $('mVide').hidden=G.length>0;$('mNeuve').disabled=G.length>=MAXG;mark1();show('mes');$('mes').scrollTop=0}
$('bCreer').onclick=()=>{wake();ouvreMes()};
$('mNeuve').onclick=()=>edite(-1);
// grotte reçue par un lien
function lien(){
 const h=location.hash;if(!/^#(g|jour)=/.test(h))return;const[,k,v]=h.match(/^#(g|jour)=([\w-]*)/)||[];
 try{history.replaceState(null,'',base0())}catch{}
 if(k==='jour'&&Grottes.okDate(v))return joueJour(v);
 if(k==='g'){const g=Grottes.lire(v);if(!g)return dit(TXT[lang].mauvais);const G=grottes();let i=G.findIndex(o=>o.code===v);if(i<0){if(G.length>=MAXG)return dit(TXT[lang].plein);i=G.push({code:v,recu:true})-1;store.save('grottes',G)}ouvreMes(i)}}
const dit=(m,n=5000)=>{const p=$('mot');p.textContent=m;p.hidden=false;clearTimeout(p.h);p.h=setTimeout(()=>p.hidden=true,n)};
addEventListener('hashchange',lien);
/* ---------- Éditeur ---------- */
let ed=null; // {g grotte, i place dans la liste, outil, pas [codes pour annuler], cs taille d'un carreau}
const OUTILS=['main','air','roche','cristal','entree','sortie','coffre','rocher'];
const eCv=$('eCv'),eg=eCv.getContext('2d'),eS=$('eScroll');
$('ebar').innerHTML=OUTILS.map(o=>`<button id="o-${o}"><canvas width="16" height="16"></canvas><span></span></button>`).join('');
function edite(i){const G=grottes(),o=G[i],g=o?Grottes.lire(o.code):Grottes.modele();ed={g,i:o&&!o.recu?i:-1,outil:'air',pas:[],cs:20};ouvreEdit();eS.scrollLeft=0;if(!store.load('vu-edit',false)){store.save('vu-edit',true);dit(TXT[lang].aideE,9000)}}
function ouvreEdit(){if(!ed)return ouvreMes();mode='edit';mark1();show('edit');tailleEdit();peint()}
// range la grotte dans la liste ; un changement demande de la réussir à nouveau avant l'envoi
function rangeEdit(){const G=grottes(),code=Grottes.ecrire(ed.g);if(ed.i>=0&&G[ed.i]){if(G[ed.i].code!==code)G[ed.i]={code}}else if(G.length<MAXG)ed.i=G.push({code})-1;store.save('grottes',G);return code}
function quitteEdit(){if(ed.pas.length||ed.i>=0)rangeEdit();ed=null;fond()}
function tailleEdit(){if(!ed)return;const h=eS.clientHeight;ed.cs=Math.max(12,Math.min(34,Math.floor(h/Grottes.CH)));const d=Math.min(2,devicePixelRatio||1);eCv.style.width=ed.cs*Grottes.CW+'px';eCv.style.height=ed.cs*Grottes.CH+'px';eCv.width=ed.cs*Grottes.CW*d;eCv.height=ed.cs*Grottes.CH*d}
function peint(){ // la vraie grotte, en pleine lumière
 if(!ed)return;special={t:'c',def:Grottes.niveau(ed.g)};reset();scene(0);
 eg.imageSmoothingEnabled=false;eg.drawImage(sc,0,0,eCv.width,eCv.height);const k=eCv.width/Grottes.CW;eg.fillStyle='#ffffff14';for(let i=1;i<Grottes.CW;i++)eg.fillRect(i*k,0,1,eCv.height);for(let j=1;j<Grottes.CH;j++)eg.fillRect(0,j*k,eCv.width,1);
 mini();$('eUndo').disabled=!ed.pas.length;for(const o of OUTILS){const b=$('o-'+o);b.className=ed.outil===o?'on':'';b.setAttribute('aria-pressed',ed.outil===o)}}
function mini(){const c=$('eMini');vignette(c,ed.g);const x=c.getContext('2d'),k=c.width/eCv.clientWidth;x.strokeStyle='#ffd166';x.lineWidth=3;x.strokeRect(eS.scrollLeft*k+1.5,1.5,Math.min(c.width,eS.clientWidth*k)-3,c.height-3)}
eS.addEventListener('scroll',()=>{if(ecran==='edit')mini()},{passive:true});
for(const e of['pointerdown','pointermove'])$('eMini').addEventListener(e,v=>{if(e==='pointermove'&&!v.buttons)return;const b=$('eMini').getBoundingClientRect();eS.scrollLeft=(v.clientX-b.left)/b.width*eCv.clientWidth-eS.clientWidth/2});
const avant=()=>{ed.pas.push(Grottes.ecrire(ed.g));if(ed.pas.length>40)ed.pas.shift()};
const case1=e=>{const b=eCv.getBoundingClientRect();return[Math.floor((e.clientX-b.left)/ed.cs),Math.floor((e.clientY-b.top)/ed.cs)]};
function touche(i,j){ // un coup de pinceau
 const v={air:0,roche:1,cristal:2}[ed.outil],a=v===0?-1:0,b=1,k=eCv.width/Grottes.CW;
 for(let y=j+a;y<=j+b;y++)for(let x=i+a;x<=i+b;x++){if(Grottes.bord(x,y))continue;ed.g.cells[y*Grottes.CW+x]=v;eg.fillStyle=CEL[v];eg.fillRect(x*k,y*k,k,k)}}
const TAILLE={e:[1,3],s:[1,3],c:[1,2]};
// les objets retombent sur le sol après chaque coup de pinceau
const recale=()=>{for(const o of['e','s','c'])ed.g[o]=Grottes.poser(ed.g,...ed.g[o],...TAILLE[o])};
const edF=new Map();let trait1=null,deux=0;
eCv.addEventListener('pointerdown',e=>{if(!ed)return;try{eCv.setPointerCapture(e.pointerId)}catch{}edF.set(e.pointerId,e.clientX);
 if(edF.size===2){if(trait1&&trait1.k){const c=ed.pas.pop();if(c)ed.g=Grottes.lire(c);peint()}trait1=null;deux=[...edF.values()].reduce((a,b)=>a+b)/2;return}
 if(edF.size>2)return;const[i,j]=case1(e),o=ed.outil;
 if(o==='main'){trait1={x:e.clientX,s:eS.scrollLeft};return}
 avant();trait1={i,j,k:1};
 if(['air','roche','cristal'].includes(o))touche(i,j);
 else if(o==='rocher'){const n=ed.g.r.findIndex(r=>Math.abs(r[0]-i)<2&&Math.abs(r[1]-j)<2);if(n>=0)ed.g.r.splice(n,1);else if(ed.g.r.length<Grottes.MAXR&&!Grottes.bord(i,j))ed.g.r.push([i,j]);else{ed.pas.pop();if(!Grottes.bord(i,j))dit(TXT[lang].maxR)}}
 else{const q={entree:'e',sortie:'s',coffre:'c'}[o];ed.g[q]=Grottes.poser(ed.g,i,j,...TAILLE[q])}
 beep(330,.03)});
eCv.addEventListener('pointermove',e=>{if(!edF.has(e.pointerId))return;edF.set(e.pointerId,e.clientX);
 if(edF.size>=2){const m=[...edF.values()].reduce((a,b)=>a+b)/edF.size;eS.scrollLeft-=m-deux;deux=m;return}
 if(!trait1)return;if(ed.outil==='main'){eS.scrollLeft=trait1.s-(e.clientX-trait1.x);return}
 if(!['air','roche','cristal'].includes(ed.outil))return;
 const[i,j]=case1(e),n=Math.max(Math.abs(i-trait1.i),Math.abs(j-trait1.j));for(let k=1;k<=n;k++)touche(Math.round(trait1.i+(i-trait1.i)*k/n),Math.round(trait1.j+(j-trait1.j)*k/n));trait1.i=i;trait1.j=j});
for(const k of['pointerup','pointercancel'])eCv.addEventListener(k,e=>{edF.delete(e.pointerId);if(trait1?.k&&ed){recale();peint()}trait1=null});
for(const o of OUTILS)$('o-'+o).onclick=()=>{ed.outil=o;eCv.style.cursor=o==='main'?'grab':'crosshair';beep(440,.04);peint()};
$('eUndo').onclick=()=>{const c=ed.pas.pop();if(c){ed.g=Grottes.lire(c);beep(300,.06);peint()}};
$('eReg').onclick=()=>{const t=TXT[lang],g=ed.g;$('sNom').value=g.nom;$('sNom').placeholder=t.sans;$('sDir').textContent=g.dir>0?t.droite:t.gauche;
 $('sStock').innerHTML=JOBS.map((j,i)=>`<div class="pas"><canvas width="16" height="16"></canvas><span>${t[j]}</span><button class="mini" data-i="${i}" data-d="-1" aria-label="${t[j]} −1">−</button><b>${g.stock[i]}</b><button class="mini" data-i="${i}" data-d="1" aria-label="${t[j]} +1">+</button></div>`).join('');JOBS.forEach((j,i)=>icon($('sStock').children[i].firstChild,j));show('eSet')};
$('sStock').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i,g=ed.g;g.stock[i]=Math.max(0,Math.min(9,g.stock[i]+ +b.dataset.d));b.parentNode.querySelector('b').textContent=g.stock[i];beep(400+g.stock[i]*40,.04)};
$('sDir').onclick=()=>{ed.g.dir*=-1;$('sDir').textContent=ed.g.dir>0?TXT[lang].droite:TXT[lang].gauche};
const lireReglages=()=>{ed.g.nom=Grottes.net($('sNom').value);rangeEdit();peint()};
$('eTest').onclick=()=>{const code=rangeEdit();playCave({t:'c',code,i:ed.i,from:'edit',def:Grottes.niveau(ed.g)})};
addEventListener('keydown',e=>{if(mode==='play'&&!e.ctrlKey&&!e.metaKey&&e.target.tagName!=='BUTTON'){if(e.key==='Backspace'){e.preventDefault();rewind()}if(e.key==='h'||e.key==='i')askHint()}const i='123456'.indexOf(e.key);if(e.key&&i>=0)setJob(JOBS[i]);if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();togglePause()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'){paused=true;garde();ui()}if(ed)rangeEdit()}ambiance();try{document.hidden?ac?.suspend():ac?.resume()}catch{}});
addEventListener('pagehide',()=>{garde();if(ed)rangeEdit()});
// coffre du menu : [en ombre (à trouver), ouvert (trouvé)], une lettre par pixel
const COFFRE=['..............|..kkkkkkkkkk..|.kBBBBBBBBBBk.|kBBBBBBBBBBBBk|kbbbbbbbbbbbbk|kyyyyyyyyyyyyk|kbbbbykkybbbbk|kbbbbyyyybbbbk|kbbbbbbbbbbbbk|kbbbbbbbbbbbbk|kbbbbbbbbbbbbk|.kkkkkkkkkkkk.','..kkkkkkkkkk..|.kBBBBBBBBBBk.|.kbyyyyyyyybk.|.kbbbbbbbbbbk.|.kkgWggcggpkk.|kgggWggggggggk|kBBBBBBBBBBBBk|kbbbbyyyybbbbk|kyyyyykkyyyyyk|kbbbbyyyybbbbk|kbbbbbbbbbbbbk|.kkkkkkkkkkkk.'].map((m,ok)=>{
 const C={k:'#1b1a35',B:'#b9713f',b:'#8a4b2a',y:'#ffd166',g:'#ffc93c',W:'#fffbe0',c:'#6be0ff',p:'#ff6b9d'};let s='';
 m.split('|').forEach((l,y)=>l.replace(/([^.])\1*/g,(t,c,x)=>{if(ok||c!=='y')s+=`<path fill="${ok?C[c]:C.k}" d="M${x} ${y}h${t.length}v1h-${t.length}z"/>`}));
 return`<svg class="${ok?'':'non'}" viewBox="0 0 14 12" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`});
function ui(){
 const t=TXT[lang];document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=e===sureB?t.sure:t[e.dataset.t]);
 $('bLang').textContent=t.lang;$('bVest').lastElementChild.textContent=Object.keys(PRIX).filter(n=>store.load('coffre-'+n,false)).length+'/'+LEVELS.length;$('bBack').disabled=!past.length;$('bSnd').textContent=!muet&&(snd||mus)?t.son:t.soff;$('rSon').textContent=snd&&!muet?t.oui:t.non;$('rMus').textContent=mus&&!muet?t.oui:t.non;$('rSon').setAttribute('aria-pressed',snd&&!muet);$('rMus').setAttribute('aria-pressed',mus&&!muet);
 if(mode==='start'){const p=store.load('partie',null),J=store.load('jours',{})[auj()];$('bCont').hidden=!p;if(p)$('bCont').textContent=t.cont+' : '+(p.j?t.jourT(dateT(p.j)):p.code?Grottes.lire(p.code)?.nom||t.sans:t.level+' '+(LEVELS.findIndex(l=>l.id===p.lv)+1));$('bJour').lastElementChild.textContent=J||''}
 for(const o of OUTILS)$('o-'+o).lastChild.textContent=t.outils[o];$('nSaved').textContent=saved;$('nNeed').textContent=NEED;$('nLost').textContent=lost;$('hud').hidden=mode==='start'||mode==='edit';$('bHint').hidden=!LV.guide;
 for(const j of JOBS){const b=$('j-'+j);b.children[1].textContent=t[j];b.children[2].textContent=stock[j];b.className=(job===j?'on ':'')+(hint?.job===j&&job!==j?'want':'');b.disabled=mode!=='play'||!stock[j];b.setAttribute('aria-pressed',job===j)}
 const p=$('j-pause'),st=paused||hint;icon(p.firstChild,st?'go':'pause');p.children[1].textContent=st?t.go:t.pause;p.disabled=mode!=='play';
 const f=$('j-fast');f.children[1].textContent=t.fast;f.className='ctl'+(fast?' on':'');f.disabled=mode!=='play';f.setAttribute('aria-pressed',fast);
 zoomUi();$('lvls').innerHTML=t.diff.map((n,d)=>`<div class="grp" style="--d:${DCOL[d]}"><span class="gl"><i>${'<b></b>'.repeat(d+1)}</i>${n}</span>${LEVELS.map((l,i)=>{if(l.d!==d)return'';const c=store.load('coffre-'+l.id,false);return`<button class="go" id="lv${i+1}" aria-label="${t.level} ${i+1}, ${n}${c?'. '+t.gemY:''}" data-n="${i}"><span class="hd"><b>${i+1}</b><b></b><b>${COFFRE[c?1:0]}</b></span><span class="st">${[1,2,3].map(k=>`<i class="${starsFor(best(i))>=k?'on':''}"></i>`).join('')}</span></button>`}).join('')}</div>`).join('');$('hud').className=mode==='play'&&saved>=NEED?'fin':'';
 $('hintX').textContent=hint?.i<-1?t.ok:t.skip;$('hint').hidden=!hint;if(hint)$('hintT').textContent=hint.i===-2?t.intro[K()]:hint.i===-4?t[matchMedia('(pointer:coarse)').matches?'zoomT':'zoomS']:hint.i===-3?(hint.txt==='none'?t.g.none(t[hint.k]):t.g[hint.txt]):hint.i<0?t.stuck:t.h[K()][hint.i];$('bEnd').hidden=!(mode==='play'&&saved>=NEED);
}
/* ---------- Boucle ---------- */
let last=0,acc=0;
function loop(now){
 const dt=Math.min(50,now-last);last=now;
 if(mode==='play'&&!paused&&!hint){acc+=dt*(fast?3:1);while(acc>=1000/60&&mode==='play'&&!hint){acc-=1000/60;sim()}if(hint)acc=0}
 draw(now);requestAnimationFrame(loop);
}
setLamp();for(const o of OUTILS)icon($('o-'+o).firstChild,o);
// vitrine : quelques mineurs éclairent l'écran titre
const showcase=()=>[[78,1,0],[104,1,1],[128,1,2]].forEach(([x,d,c])=>M.push({x,y:ground(x,55),dir:d,s:c===1?'block':'walk',t:c*9,c}));
reset();showcase();lien();
// la barre des métiers doit toujours être visible : on garde la plus petite des hauteurs annoncées
function fit(){
 const v=window.visualViewport,h=Math.min(innerHeight,document.documentElement.clientHeight||1e9,v&&v.scale<1.01?v.height:1e9);
 $('app').style.bottom=innerHeight?'auto':'';$('app').style.height=h>200?h+'px':'100%';
}
fit();for(const t of[window,window.visualViewport])t?.addEventListener('resize',fit);
for(const e of['orientationchange','pageshow','focus'])addEventListener(e,()=>{fit();setTimeout(fit,300)});
document.addEventListener('visibilitychange',fit);
new ResizeObserver(()=>{size();if(ecran==='edit'){tailleEdit();peint()}}).observe($('stage'));size();requestAnimationFrame(loop);
window.minelings={get s(){return{lv,chest,bridges,EXIT,M,saved,lost,spawned,hint,mode,stock,tick,torches,cam,paused,ladders,rocks,ferry,past,mark,ecran,special,amb,ac}},set job(j){job=j},tapFor,at,climbTop,scene:sc,setJob,sim,assign,front,reset,playCave,joueJour,garde,reprendre,get ed(){return ed},peint,points,nextStep,rewind,askHint,LEVELS};
}
