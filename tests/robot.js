()=>{const g=minelings,log=[];let i=0,n=0;const W=()=>g.s.M.filter(m=>m.s!=='gone'&&m.s!=='in');
 for(;i<20000&&g.s.mode==='play';i++){if(g.s.hint)document.getElementById('hintX').click();g.sim();
  if(i%10)continue;const st=g.nextStep();if(!st.k||st.k==='ok'||st.k==='wait')continue;let m=null,q=0,L=W();if(!L.length)continue;
  const dir=st.x&&L.length?1:1;
  if(st.k==='free'){if(g.assign(st.m,'free'))log.push('free@'+Math.round(st.x));continue}
  if(!g.s.stock[st.j]){if(log.at(-1)!=='plus de '+st.j)log.push('plus de '+st.j);continue}
  if(st.k==='corde'){const b=L.find(m=>m.s==='block');g.assign(b,'free');g.assign(b,'ladder');log.push('corde@'+Math.round(b.x));continue}
  if(st.k==='block'){m=L.filter(m=>m!==g.lead&&m.s==='walk'&&Math.abs(m.x-st.x)<6)[0];if(m&&g.assign(m,'block'))log.push('block@'+Math.round(m.x));continue}
  if(st.k==='hole'){m=L.filter(m=>m.s==='walk'&&Math.abs(m.x-st.x)<14&&Math.abs(m.y-st.y)<10)[0];if(m&&g.assign(m,'hole'))log.push('hole@'+Math.round(m.x));continue}
  if(st.k==='wait')continue;
  const vers=m=>m.s==='walk'&&!m.q&&Math.abs(m.y-st.y)<16&&(st.x-m.x)*m.dir>-3;
  if(st.k==='rock'||st.k==='puits'){m=L.filter(m=>vers(m)&&(st.k!=='rock'||Math.abs(m.x-st.x)<70&&Math.abs(m.y-st.y)<6)).sort((a,b)=>Math.abs(a.x-st.x)-Math.abs(b.x-st.x))[0]}
  else{const A=L[0];if(A.s==='walk'&&!A.q&&vers(A))m=A;else if(A.s!=='walk'&&A.s!=='block'&&!A.q){g.job=st.j;if(g.assign(A,'q'))log.push(st.j+'+@'+Math.round(A.x));continue}}
  if(m&&g.assign(m,st.j))log.push(st.j+(st.k==='rock'?'!':'')+'@'+Math.round(m.x)+','+Math.round(m.y))}
 const s=g.s;return [s.mode,'sauvés '+s.saved,'perdus '+s.lost,Math.round(s.tick/60)+' s','coffre '+!!s.chest.open,log.join(' '),JSON.stringify(s.stock)].join(' | ')}