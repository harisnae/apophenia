/* ============================================================
   APOPHENIA — main.js
   Loop, warp transitions, HUD, tray, journal, settings,
   exercise lifecycle, the ending.
   ============================================================ */
A.setupCanvases = ()=>{
  const dpr=Math.min(2,window.devicePixelRatio||1);
  A.W=window.innerWidth; A.H=window.innerHeight;
  for(const id of ['view','grain']){
    const cv=A.$('#'+id);
    cv.width=Math.round(A.W*dpr); cv.height=Math.round(A.H*dpr);
    cv.style.width=A.W+'px'; cv.style.height=A.H+'px';   /* element size == coordinate system */
    const g=cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0);
    if(id==='view') A.g=g; else A.g2=g;
  }
  if(A.cur&&A.cur.inst.resize){ try{A.cur.inst.resize();}catch(e){} }
};
A.pos = e=>{ const r=A.$('#view').getBoundingClientRect();
  return {x:e.clientX-r.left, y:e.clientY-r.top}; };

/* ---------- exercise lifecycle ---------- */
A.startExercise = (key)=>{
  const star=A.starByKey[key]; const def=A.EX[key]; if(!def) return;
  A.$('#tip').style.display='none';               // ADD
  A.sky.hover=null; A.sky.label=null;             // ADD
  if(!A.visited[key]) A.hintT=8;                    /* first-visit hint pulse */
  A.cur={key,star,inst:def.create()}; A.mode='ex';
  A.route.push({k:key,t:A.clock()}); A.visited[key]=true;
  if(A.route.length>1){ const prev=A.route[A.route.length-2];
    if(prev.k!==key && A.clock()-prev.t<90){
      const e=[prev.k,key];
      if(!A.edges.some(x=>(x[0]===e[0]&&x[1]===e[1])||(x[0]===e[1]&&x[1]===e[0])))
        A.edges.push(e); } }
  A.checkCompletion();
  A.hud(); A.brief(def.brief); A.save();
};
A.exitExercise = ()=>{
  if(!A.cur||A.trans.dir) return;
  const star=A.cur.star;
  A.fade(()=>{ if(A.cur.inst.destroy){ try{A.cur.inst.destroy();}catch(e){} }
    A.cur=null; A.mode='sky'; A.hud(); A.checkEnding(); A.save(); },
    {kind:'out', sx:star.nx*A.W, sy:star.ny*A.H});
};
A.fade = (cb,opts={})=>{ if(A.trans.dir) return; A.trans.dir=1; A.trans.cb=cb;
  A.trans.kind=opts.kind||'in'; A.trans.sx=opts.sx; A.trans.sy=opts.sy; };

/* ---------- HUD ---------- */
A.hud = ()=>{
  const names=['the dream','the tray','the shimmer','the source'];
  const luc=A.lucidity();
  A.$('#lucidity').textContent='lucidity · '+names[luc];
  A.dispE=(A.dispE||0)+(A.stats.events-(A.dispE||0))*0.3;   /* tweened tally */
  if(A.stats.events-A.dispE<1)A.dispE=A.stats.events;
  A.$('#tally').textContent=A.fmt(A.dispE)+' events witnessed';
  A.$('#overload-fill').style.width=(A.overload*100).toFixed(1)+'%';
  A.$('#overload-wrap').classList.toggle('pulse',A.overload>0.8);
  A.$('#btn-tray').style.display=luc>=1?'inline-flex':'none';
  A.$('#btn-journal').style.display=luc>=1?'inline-flex':'none';
  if(A.mode==='ex'&&A.cur){
    A.$('#loc-name').textContent=A.cur.star.name;
    A.$('#loc-field').textContent=A.cur.star.c.name+' · '+A.cur.star.c.field;
    A.$('#btn-exit').style.display='inline-flex';
  } else {
    A.$('#loc-name').textContent='THE OPEN SKY';
    A.$('#loc-field').textContent='every star is reachable · nothing is locked';
    A.$('#btn-exit').style.display='none';
  }
};

/* ---------- tray (with sparklines — history you already compute) ---------- */
A.buildTray = ()=>{
  const rows=A.$('#tray-rows'); rows.innerHTML='';
  for(const s of A.SHAPES){
    const d=document.createElement('div'); d.className='trow';
    d.innerHTML=`<span class="sw" style="background:${A.COLORS[s]}"></span>`+
      `<span class="tname">${s}</span>`+
      `<div class="tmid"><div class="tbar"><div class="tfill" id="tf-${s}" style="background:${A.COLORS[s]}"></div></div>`+
      `<canvas class="tspark" id="ts-${s}" width="120" height="16"></canvas></div>`+
      `<span class="tcount" id="tc-${s}"></span>`;
    rows.appendChild(d);
  }
};
A.updateTray = ()=>{
  let mx=0.001;
  for(const s of A.SHAPES){ const f=A.pool.frag(s); if(f.w>mx)mx=f.w; }
  for(const s of A.SHAPES){ const f=A.pool.frag(s);
    A.$('#tf-'+s).style.width=Math.min(100,f.w/mx*100)+'%';
    A.$('#tc-'+s).textContent='×'+f.exp+' · '+f.w.toFixed(2);
    const cv=A.$('#ts-'+s); if(cv){ const g=cv.getContext('2d');
      g.clearRect(0,0,cv.width,cv.height);
      const hist=f.hist; if(hist.length>1){
        const m=Math.max(0.02,...hist);
        g.strokeStyle=A.COLORS[s]; g.lineWidth=1.2; g.globalAlpha=0.85; g.beginPath();
        hist.forEach((v,i)=>{ const x=i/(hist.length-1)*cv.width;
          const y=cv.height-2-(v/m)*(cv.height-4); i?g.lineTo(x,y):g.moveTo(x,y); });
        g.stroke(); g.globalAlpha=1; } } }
};
A.toggleTray = ()=>{
  const t=A.$('#tray'); t.classList.toggle('on');
  if(t.classList.contains('on')) A.updateTray();
};

/* ---------- the journal: receipts + concepts, kept ---------- */
A.openJournal = ()=>{
  let html=`<div class="r-head">THE CORRESPONDENCE<span style="color:var(--dim);letter-spacing:0"> · what you have witnessed</span></div>`;
  let any=false;
  for(const c of A.CONST){
    const vis=c.stars.filter(s=>A.visited[s.key]);
    if(!vis.length) continue; any=true;
    html+=`<div class="j-const" style="color:${c.color}">${c.name} · ${c.field}</div>`;
    for(const s of vis)
      html+=`<div class="j-star"><b>${s.name}</b><span>${s.topic}</span><div class="j-def">${s.def}</div></div>`;
  }
  if(A.journal.length){
    html+=`<div class="j-const" style="color:#ffd76b">RECEIPTS · ${A.journal.length} acknowledged</div>`;
    for(const j of A.journal.slice(-12).reverse()){
      const col=A.COLORS[j.shape]||'#fff';
      html+=`<div class="j-rec"><span class="sw" style="background:${col}"></span>`+
        `#${j.n} ${j.shape} — first exposure ${A.fmtAgo(Math.max(0,A.clock()-j.first.t))}, ${j.first.c?'conscious':'peripheral'} · absorbed ${j.exp}× (${j.cons} conscious)</div>`; } }
  if(!any&&!A.journal.length)
    html+=`<div class="letter">Nothing yet. The sky is patient.</div>`;
  A.page(html,{ok:'Fold it away'});
};

/* ---------- settings ---------- */
A.openSettings = async ()=>{
  for(;;){
    const a=await A.page(`<div class="choice-q">settings</div>`,{actions:
      `<div class="choice-row">
        <button class="btn" data-a="snd">sound · ${A.settings.sound?'on':'off'}</button>
        <button class="btn" data-a="mot">motion · ${A.settings.reducedMotion?'reduced':'full'}</button>
        <button class="btn primary" data-a="ok">close</button>
      </div>`});
    if(a==='snd'){ A.settings.sound=!A.settings.sound; A.applyAudio(); A.save(); continue; }
    if(a==='mot'){ A.settings.reducedMotion=!A.settings.reducedMotion; A.save(); continue; }
    break;
  }
};

/* ---------- THE ENDING: FULL CIRCLE ---------- */
A.routeScreen = ()=> new Promise(res=>{
  const counts={};
  for(const r of A.route){ const id=A.starByKey[r.k].c.id; counts[id]=(counts[id]||0)+1; }
  const firstC=A.starByKey[A.route[0].k].c; let mostC=firstC;
  for(const c of A.CONST) if((counts[c.id]||0)>(counts[mostC.id]||0)) mostC=c;
  const unv=A.CONST.filter(c=>!c.stars.some(s=>A.visited[s.impl]));
  let txt=`You drew your first line into the ${firstC.name.toLowerCase()}. `+
    `You returned to the ${mostC.name.toLowerCase()} ${counts[mostC.id]||1} times — more than anywhere else.`;
  if(unv.length) txt+=` You never once entered the ${unv.map(c=>c.name.toLowerCase()).join(', nor the ')}.`;
  txt+=`<br><br>Here is the constellation you drew. This is what your attention looks like.`;
  const p=A.page(`<div class="letter">${txt}</div><canvas id="routecv"></canvas>`+
    `<div class="rstats">${A.fmt(A.stats.events)} events witnessed · ${A.fmtDur(A.stats.played)} of sky · ${A.stats.resonances} resonances acknowledged</div>`,
    {ok:'Remain in the sky'});
  requestAnimationFrame(()=>{
    const cv=A.$('#routecv'); if(!cv) return;
    const w=Math.max(220,(cv.clientWidth||300)-2), h=Math.round(w*0.6);
    cv.width=w*2; cv.height=h*2; cv.style.width=w+'px'; cv.style.height=h+'px';
    const g=cv.getContext('2d'); g.scale(2,2);
    g.fillStyle='rgba(4,6,12,0.6)'; g.fillRect(0,0,w,h);
    for(const c of A.CONST) for(const s of c.stars){
      g.fillStyle=A.visited[s.key]?c.color:'rgba(255,255,255,0.15)';
      g.beginPath(); g.arc(s.nx*w,s.ny*h,A.visited[s.key]?3:1.5,0,7); g.fill(); }
    g.strokeStyle='rgba(255,255,255,0.12)'; g.lineWidth=1;
    for(const [a,b] of A.edges){ const sa=A.starByKey[a], sb=A.starByKey[b];
      g.beginPath(); g.moveTo(sa.nx*w,sa.ny*h); g.lineTo(sb.nx*w,sb.ny*h); g.stroke(); }
    g.strokeStyle='rgba(255,215,107,0.85)'; g.lineWidth=1.5; g.beginPath();
    A.route.forEach((r,i)=>{ const s=A.starByKey[r.k];
      if(i===0)g.moveTo(s.nx*w,s.ny*h); else g.lineTo(s.nx*w,s.ny*h); });
    g.stroke();
    A.route.forEach((r,i)=>{ const s=A.starByKey[r.k];
      g.fillStyle='#ffd76b'; g.beginPath(); g.arc(s.nx*w,s.ny*h,2.4,0,7); g.fill();
      g.fillStyle='rgba(255,215,107,0.8)'; g.font='9px ui-monospace,monospace';
      g.fillText(i+1,s.nx*w+4,s.ny*h-4); });
  });
  p.then(()=>res());
});

A.runEnding = async ()=>{
  A.endingReady=false; A.stats.ended=true; A.hud(); A.save();
  await A.page(`<div class="letter">The tray is hidden now.<br><br>Something is about to happen that you made.</div>`,{ok:'Watch'});
  const dom=A.pool.dominant()||'hex';
  await A.showReceipt(A.ack(dom),{ok:'Continue'});
  const ans=await A.choice('Did you make this?',['Yes','No']);
  /* the final letter speaks in the voice of where you actually lived */
  const counts={}; for(const r of A.route){ const id=A.starByKey[r.k].c.id; counts[id]=(counts[id]||0)+1; }
  let domC=A.CONST[0]; for(const c of A.CONST) if((counts[c.id]||0)>(counts[domC.id]||0)) domC=c;
  const voices={
    loom:`You spent yourself in the Loom. You learned to read the hidden from the seen — and never quite stopped inferring.`,
    marsh:`You kept returning to the Marsh. You wanted the world smaller than it is; compression is a form of love.`,
    horizon:`You lived on the Horizon. You let the world expect you, and mostly arrived where it looked.`,
    deep:`You went Deep. You know now that the shape was never the point — the shape is what the shape does next.`,
    court:`You stood longest in the Court. You bet against coincidence and lost, which is to say, you learned arithmetic.`,
    letters:`You kept the Correspondence. The letters were always yours; the reply was the world's.`,
    mirror7:`You stayed by the Mirror. What looked back had your attention in it, weighed.`};
  const v=voices[domC.id]||'';
  if(ans===0)
    await A.page(`<div class="letter">The receipts agree.<br><br>They always did.<br><br>${v}</div>`,{ok:'The route'});
  else
    await A.page(`<div class="letter">You acknowledged ${A.stats.resonances} resonances. Each began with a glance you did not report.<br><br>The receipts are patient. Look again, whenever you like.<br><br>${v}</div>`,{ok:'The route'});
  await A.routeScreen();
  A.toast('the sky remains open — lucidity: the source');
};

/* ---------- main loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(0.05,Math.max(0.001,(now-last)/1000)); last=now; A.t+=dt;
  const P=A.pointer;
  const ivx=(P.x-P.lx)/dt, ivy=(P.y-P.ly)/dt;
  P.vx+=(ivx-P.vx)*Math.min(1,dt*10); P.vy+=(ivy-P.vy)*Math.min(1,dt*10);
  P.lx=P.x; P.ly=P.y;
  A.tick(dt);
  if(!A.ui && A.cur && A.cur.inst.update) A.cur.inst.update(dt);
  const g=A.g; g.clearRect(0,0,A.W,A.H);
  g.save();
  const T=A.trans;
  if(!A.reduced()){
    const e=T.a*T.a*(3-2*T.a);
    const warp=(k,cx,cy)=>{ g.translate(cx,cy); g.scale(k,k); g.translate(-cx,-cy); };
    if(T.dir===1){                                   /* fading to black */
      if(T.kind==='in'&&T.sx!=null) warp(1+7*e,T.sx,T.sy);        /* fall into the star */
      else if(T.kind==='out') warp(1-0.22*e,A.W/2,A.H/2);         /* the world shrinks */
    } else if(T.dir===-1){                           /* revealing */
      if(T.kind==='in') warp(1+0.12*e,A.W/2,A.H/2);               /* settle */
      else if(T.kind==='out'&&T.sx!=null) warp(1+7*e,T.sx,T.sy);  /* pull back to the star */
    }
  }
  if(A.mode==='sky') A.sky.draw(g);
  else if(A.cur){
    if(A.overload>0.8&&!A.reduced()) g.translate((Math.random()-0.5)*6,(Math.random()-0.5)*6);
    A.cur.inst.draw(g); }
  g.restore();
  A.drawFX(g);
  if(A.flashT>0){                                    /* resonance: the noise settles */
    const a=A.flashT*A.flashT*0.22;
    const gr=g.createRadialGradient(A.W/2,A.H/2,A.min()*0.25,A.W/2,A.H/2,Math.max(A.W,A.H)*0.75);
    gr.addColorStop(0,'rgba(255,215,107,0)'); gr.addColorStop(1,`rgba(255,215,107,${a})`);
    g.fillStyle=gr; g.fillRect(0,0,A.W,A.H); }
  if(A.hintT>0&&A.mode==='ex'&&A.cur&&A.cur.inst.hint){   /* first-visit pulse */
    const h=A.cur.inst.hint, pu=0.5+0.5*Math.sin(A.t*4);
    g.strokeStyle=`rgba(255,215,107,${0.25+0.35*pu})`; g.lineWidth=1.5;
    g.beginPath(); g.arc(h.x,h.y,(h.r||24)*(1+0.08*pu),0,7); g.stroke(); }
  if(A.trans.a>0){ g.fillStyle=`rgba(3,4,8,${A.trans.a})`; g.fillRect(0,0,A.W,A.H); }
  requestAnimationFrame(frame);
}

/* ---------- boot ---------- */
(function(){
  A.load();
  A.route=A.route.filter(r=>A.starByKey[r.k]);
  A.edges=A.edges.filter(e=>A.starByKey[e[0]]&&A.starByKey[e[1]]);
  A.setupCanvases(); A.buildTray(); A.hud(); A.checkEnding(); A.checkCompletion();

  const view=A.$('#view');
  
    view.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')A.touch=true;
    A.audioInit(); const p=A.pos(e);
    A.pointer.x=p.x; A.pointer.y=p.y; A.pointer.lx=p.x; A.pointer.ly=p.y;
    A.pointer.down=true; A.pointer.cx=e.clientX; A.pointer.cy=e.clientY;
    if(A.$('#tray').classList.contains('on')){ A.toggleTray(); return; }   /* tap outside closes the pool */
    if(A.ui||A.trans.dir) return;
    if(A.mode==='sky') A.sky.down(p.x,p.y);
    else if(A.cur&&A.cur.inst.down) A.cur.inst.down(p.x,p.y);
  });
    
    else if(A.cur&&A.cur.inst.down) A.cur.inst.down(p.x,p.y);
  });
  window.addEventListener('pointermove',e=>{
    const p=A.pos(e);
    A.pointer.x=p.x; A.pointer.y=p.y;
    A.pointer.cx=e.clientX; A.pointer.cy=e.clientY; A.pointer.lastMove=A.t;
    if(A.ui||A.trans.dir) return;
    if(A.mode==='sky') A.sky.move(p.x,p.y,e.clientX,e.clientY);
    else if(A.cur&&A.cur.inst.move) A.cur.inst.move(p.x,p.y);
  });
  window.addEventListener('pointerup',()=>{
    A.pointer.down=false;
    if(!A.ui&&!A.trans.dir&&A.cur&&A.cur.inst.up) A.cur.inst.up();
  });
  window.addEventListener('resize',()=>{
    clearTimeout(A._rt);
    A._rt=setTimeout(()=>A.setupCanvases(),150);
  });
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) last=performance.now(); });
    window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&A.mode==='sky'&&!A.ui&&A.$('#tray').classList.contains('on')){ A.toggleTray(); return; }
    if(e.key==='Escape'&&A.mode==='ex'&&!A.ui&&!A.trans.dir) A.exitExercise();
    if((e.key==='p'||e.key==='P')&&A.lucidity()>=1&&!A.ui) A.toggleTray();
    if((e.key==='j'||e.key==='J')&&A.lucidity()>=1&&!A.ui) A.openJournal();
    if((e.key==='s'||e.key==='S')&&!A.ui) A.openSettings();
  });

  A.$('#btn-exit').onclick=()=>{ if(!A.ui&&!A.trans.dir) A.exitExercise(); };
  A.$('#btn-tray').onclick=()=>A.toggleTray();
  A.$('#tray-close').onclick=()=>A.toggleTray();
  A.$('#btn-journal').onclick=()=>{ if(!A.ui) A.openJournal(); };
  A.$('#btn-settings').onclick=()=>{ if(!A.ui) A.openSettings(); };
  let arm=0;
  A.$('#btn-reset').onclick=()=>{
    if(Date.now()-arm<3000){
      try{localStorage.removeItem('apophenia_v1');}catch(e){}
      location.reload();
    } else { arm=Date.now(); A.toast('tap again to erase everything'); }
  };

  if(!A.route.length){
    A.toast('the sky is open — nothing is locked',5000);
    A.brief('Every star is reachable from the first breath. What you watch, you become.',10000);
  } else A.toast('the sky remembers you');

  requestAnimationFrame(frame);
})();
