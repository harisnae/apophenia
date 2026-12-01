/* ============================================================
   APOPHENIA — main.js
   Loop, warp transitions, HUD, tray, journal, settings,
   exercise lifecycle, the ending, the prologue.
   ============================================================ */
A.setupCanvases = ()=>{
  const dpr=Math.min(A.Q.dprCap,window.devicePixelRatio||1);
  A.W=window.innerWidth; A.H=window.innerHeight;
  const v=A.$('#view');
  v.width=Math.round(A.W*dpr); v.height=Math.round(A.H*dpr);
  v.style.width=A.W+'px'; v.style.height=A.H+'px';
  A.g=v.getContext('2d',{alpha:false});
  A.g.setTransform(dpr,0,0,dpr,0,0);
  const gc=A.$('#grain');
  const gd=Math.max(0.5,dpr*0.5);
  gc.width=Math.round(A.W*gd); gc.height=Math.round(A.H*gd);
  gc.style.width=A.W+'px'; gc.style.height=A.H+'px';
  A.g2=gc.getContext('2d'); A.g2.setTransform(gd,0,0,gd,0,0);
  A._grads={};
  if(A.CONST) A.layoutStars();
  if(A.cur&&A.cur.inst.resize){ try{A.cur.inst.resize();}catch(e){} }
};
A.pos = e=>{ const r=A.$('#view').getBoundingClientRect();
  return {x:e.clientX-r.left, y:e.clientY-r.top}; };

/* ---------- exercise lifecycle ---------- */
A.startExercise = (key)=>{
  const star=A.starByKey[key]; const def=A.EX[key]; if(!def) return;
  A.$('#tip').style.display='none';
  A.sky.hover=null; A.sky.label=null;
  if(!A.visited[key]) A.hintT=8;
  A.flags.firststar=true;
  A.cur={key,star,inst:def.create()}; A.mode='ex';
  A.setDrone((A.DRONE&&A.DRONE[star.c.id])||55);      /* each constellation tunes the drone */
  A.route.push({k:key,t:A.clock()}); A.visited[key]=true;
  if(A.route.length>1){ const prev=A.route[A.route.length-2];
    if(prev.k!==key && A.clock()-prev.t<90){
      const e=[prev.k,key];
      if(!A.edges.some(x=>(x[0]===e[0]&&x[1]===e[1])||(x[0]===e[1]&&x[1]===e[0])))
        A.edges.push(e); } }
  A.checkCompletion();
  A.hud(); A.brief(A.nm(def.brief)); A.save();
};
A.exitExercise = ()=>{
  if(!A.cur||A.trans.dir) return;
  const star=A.cur.star;
  A.fade(()=>{ if(A.cur.inst.destroy){ try{A.cur.inst.destroy();}catch(e){} }
    A.cur=null; A.mode='sky'; A.setDrone(55);
    A.hud(); A.checkEnding(); A.save();
    A.brief(A.nm(star.name)+' — '+A.nm(star.def),9000); },
    {kind:'out', sx:star.nx*A.W, sy:star.ny*A.H});
};
A.fade = (cb,opts={})=>{ if(A.trans.dir) return; A.trans.dir=1; A.trans.cb=cb;
  A.trans.kind=opts.kind||'in'; A.trans.sx=opts.sx; A.trans.sy=opts.sy; };

/* ---------- HUD ---------- */
A.hud = ()=>{
  const names=(A.L[A.settings.lang]||A.L.en).luc;
  const luc=A.lucidity();
  A.$('#lucidity').textContent=A.tr('lucidity.label')+' · '+names[luc];
  A.dispE=(A.dispE||0)+(A.stats.events-(A.dispE||0))*0.3;
  if(A.stats.events-A.dispE<1)A.dispE=A.stats.events;
  A.$('#tally').textContent=A.tr('tally',A.fmt(A.dispE));
  let nv=0; for(const k in A.visited) if(A.starByKey[k]) nv++;
  A.$('#progress').textContent=A.tr('progress',nv,A.TOTSTARS||23);
  A.$('#overload-fill').style.width=(A.overload*100).toFixed(1)+'%';
  A.$('#overload-wrap').classList.toggle('pulse',A.overload>0.8);
  A.$('#btn-tray').style.display=luc>=1?'inline-flex':'none';
  A.$('#btn-journal').style.display='inline-flex';
  if(A.mode==='ex'&&A.cur){
    A.$('#loc-name').textContent=A.nm(A.cur.star.name);
    A.$('#loc-field').textContent=A.nm(A.cur.star.c.name)+' · '+A.nm(A.cur.star.c.field);
    A.$('#btn-exit').style.display='inline-flex';
  } else {
    A.$('#loc-name').textContent=A.tr('sky.name');
    A.$('#loc-field').textContent=A.tr('sky.field');
    A.$('#btn-exit').style.display='none';
  }
};

/* ---------- tray ---------- */
A.buildTray = ()=>{
  const rows=A.$('#tray-rows'); rows.innerHTML='';
  for(const s of A.SHAPES){
    const d=document.createElement('div'); d.className='trow';
    d.innerHTML=`<span class="sw" style="background:${A.COLORS[s]}"></span>`+
      `<span class="tname">${A.shapeName(s)}</span>`+
      `<div class="tmid"><div class="tbar"><div class="tfill" id="tf-${s}" style="background:${A.COLORS[s]}"></div></div>`+
      `<canvas class="tspark" id="ts-${s}" width="240" height="32"></canvas></div>`+
      `<span class="tcount" id="tc-${s}"></span>`;
    rows.appendChild(d);
  }
};
A.updateTray = ()=>{
  let mx=0.001;
  for(const s of A.SHAPES){ const f=A.pool.frag(s); if(f.w>mx)mx=f.w; }
  for(const s of A.SHAPES){ const f=A.pool.frag(s);
    A.$('#tf-'+s).style.width=Math.min(100,f.w/mx*100)+'%';
    A.$('#tc-'+s).textContent='×'+f.exp+' · '+A.fmtN(f.w);
    const cv=A.$('#ts-'+s); if(cv){ const g=cv.getContext('2d');
      g.setTransform(2,0,0,2,0,0);
      g.clearRect(0,0,120,16);
      const hist=f.hist; if(hist.length>1){
        const m=Math.max(0.02,...hist);
        g.strokeStyle=A.COLORS[s]; g.lineWidth=1.2; g.globalAlpha=0.85; g.beginPath();
        hist.forEach((v,i)=>{ const x=i/(hist.length-1)*120;
          const y=16-2-(v/m)*(16-4); i?g.lineTo(x,y):g.moveTo(x,y); });
        g.stroke(); g.globalAlpha=1; } } }
};
A.toggleTray = ()=>{
  const t=A.$('#tray'); t.classList.toggle('on');
  if(t.classList.contains('on')) A.updateTray();
};

/* ---------- the journal ---------- */
A.openJournal = ()=>{
  let nv=0; for(const k in A.visited) if(A.starByKey[k]) nv++;
  let html=`<div class="r-head">${A.tr('journal.title')}<span style="color:var(--dim);letter-spacing:0"> · ${A.tr('journal.sub')}</span></div>`;
  html+=`<div class="rstats">${A.tr('progress',nv,A.TOTSTARS||23)}</div>`;
  let any=false;
  for(const c of A.CONST){
    const vis=c.stars.filter(s=>A.visited[s.key]);
    if(!vis.length) continue; any=true;
    html+=`<div class="j-const" style="color:${c.color}">${A.nm(c.name)} · ${A.nm(c.field)}</div>`;
    for(const s of vis)
      html+=`<div class="j-star"><b>${A.nm(s.name)}</b><span>${A.nm(s.topic)}</span><div class="j-def">${A.nm(s.def)}</div></div>`;
    if(A.flags['done_'+c.id]&&c.letter)
      html+=`<div class="j-def" style="color:${c.color};opacity:.85;margin:4px 0 12px">${A.nm(c.letter)}</div>`;
  }
  if(A.journal.length){
    html+=`<div class="j-const" style="color:#ffd76b">${A.tr('journal.receipts',A.journal.length)}</div>`;
    for(const j of A.journal.slice(-12).reverse()){
      const col=A.COLORS[j.shape]||'#fff';
      const st=j.key?A.starByKey[j.key]:null;
      html+=`<div class="j-rec"><span class="sw" style="background:${col}"></span>`+
        `Nr. ${j.n} ${A.shapeName(j.shape)} — ${A.tr('journal.first')} ${A.fmtAgo(Math.max(0,A.clock()-j.first.t))}, ${j.first.c?A.tr('receipt.conscious'):A.tr('receipt.peripheral')} · ${A.tr('journal.absorbed',j.exp,j.cons)}${st?' · '+A.tr('journal.in',A.nm(st.name)):''}</div>`; } }
  const notes=Object.keys(A.NOTES).filter(k=>A.flags['c_'+k]);
  if(notes.length){
    html+=`<div class="j-const" style="color:#7bffc3">${A.tr('journal.notes',notes.length)}</div>`;
    for(const k of notes)
      html+=`<div class="j-def" style="margin:8px 0">${A.nm(A.NOTES[k])}</div>`; }
  if(!A.stats.ended){
    const cs=new Set(A.route.map(r=>A.starByKey[r.k]?A.starByKey[r.k].c.id:null).filter(Boolean)).size;
    html+=`<div class="rstats">${A.tr('journal.hint',cs,A.stats.resonances,A.route.length)}</div>`; }
  if(!any&&!A.journal.length&&!notes.length)
    html+=`<div class="letter">${A.tr('journal.empty')}</div>`;
  A.page(html,{ok:A.tr('fold')});
};

/* ---------- settings ---------- */
A.openSettings = async ()=>{
  for(;;){
    const a=await A.page(`<div class="choice-q">${A.tr('settings.title')}</div>`,{actions:
      `<div class="choice-row">
        <button class="btn" data-a="lang">${A.tr('settings.lang',A.settings.lang==='de'?'Deutsch':'English')}</button>
        <button class="btn" data-a="snd">${A.tr('settings.sound',A.settings.sound)}</button>
        <button class="btn" data-a="mot">${A.tr('settings.motion',A.settings.reducedMotion)}</button>
        <button class="btn" data-a="dbg">${A.tr('settings.debug',A.settings.debug)}</button>
        <button class="btn primary" data-a="ok">${A.tr('settings.close')}</button>
      </div>`});
    if(a==='lang'){ A.settings.lang=A.settings.lang==='de'?'en':'de'; A.applyLang(); A.save(); continue; }
    if(a==='snd'){ A.settings.sound=!A.settings.sound; A.applyAudio(); A.save(); continue; }
    if(a==='mot'){ A.settings.reducedMotion=!A.settings.reducedMotion; A.save(); continue; }
    if(a==='dbg'){ A.settings.debug=!A.settings.debug; A.save(); continue; }
    break;
  }
};

/* ---------- THE ENDING ---------- */
A.routeScreen = ()=> new Promise(res=>{
  const counts={};
  for(const r of A.route){ const s=A.starByKey[r.k]; if(!s)continue;
    const id=s.c.id; counts[id]=(counts[id]||0)+1; }
  const firstC=A.starByKey[A.route[0].k].c; let mostC=firstC;
  for(const c of A.CONST) if((counts[c.id]||0)>(counts[mostC.id]||0)) mostC=c;
  const unv=A.CONST.filter(c=>!c.stars.some(s=>A.visited[s.key]));
  let txt=A.tr('route.l1',A.nm(firstC.acc))+
    A.tr('route.l2',A.nm(mostC.acc),counts[mostC.id]||1)+' ';
  if(unv.length) txt+=A.tr('route.l3',unv.map(c=>A.nm(c.acc)).join(A.tr('route.nor')))+' ';
  txt+='<br><br>'+A.tr('route.l4');
  const p=A.page(`<div class="letter">${txt}</div><canvas id="routecv"></canvas>`+
    `<div class="rstats">${A.tr('route.stats',A.fmt(A.stats.events),A.fmtDur(A.stats.played),A.stats.resonances)}</div>`,
    {ok:A.tr('end.stay')});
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
    A.route.forEach((r,i)=>{ const s=A.starByKey[r.k]; if(!s)return;
      if(i===0)g.moveTo(s.nx*w,s.ny*h); else g.lineTo(s.nx*w,s.ny*h); });
    g.stroke();
    A.route.forEach((r,i)=>{ const s=A.starByKey[r.k]; if(!s)return;
      g.fillStyle='#ffd76b'; g.beginPath(); g.arc(s.nx*w,s.ny*h,2.4,0,7); g.fill();
      g.fillStyle='rgba(255,215,107,0.8)'; g.font='9px ui-monospace,monospace';
      g.fillText(i+1,s.nx*w+4,s.ny*h-4); });
    try{ const a=document.createElement('a'); a.className='btn';
      a.textContent=A.tr('route.dl');
      a.href=cv.toDataURL('image/png'); a.download=A.tr('route.file');
      a.style.cssText='margin:12px auto 0;display:table;';
      cv.parentNode.insertBefore(a,cv.nextSibling); }catch(e){}
  });
  p.then(()=>res());
});

A.runEnding = async ()=>{
  A.endingReady=false; A.stats.ended=true; A.hud(); A.save();
  await A.page(`<div class="letter">${A.tr('end.hide')}</div>`,{ok:A.tr('end.watch')});
  const dom=A.pool.dominant()||'hex';
  await A.showReceipt(A.ack(dom),{ok:A.tr('continue')});
  const ans=await A.choice(A.tr('end.q'),[A.tr('end.yes'),A.tr('end.no')]);
  const counts={}; for(const r of A.route){ const s=A.starByKey[r.k]; if(!s)continue;
    const id=s.c.id; counts[id]=(counts[id]||0)+1; }
  let domC=A.CONST[0]; for(const c of A.CONST) if((counts[c.id]||0)>(counts[domC.id]||0)) domC=c;
  const v=A.tr('voice.'+domC.id)||'';
  if(ans===0)
    await A.page(`<div class="letter">${A.tr('end.yes.body')}${v}</div>`,{ok:A.tr('end.route')});
  else
    await A.page(`<div class="letter">${A.tr('end.no.body',A.stats.resonances)}${v}</div>`,{ok:A.tr('end.route')});
  await A.routeScreen();
  A.toast(A.tr('end.final'));
};

/* ---------- main loop ---------- */
let last=performance.now();
let fc=0;
function frame(now){
  const dt=Math.min(0.05,Math.max(0.001,(now-last)/1000)); last=now; A.t+=dt; fc++;
  const P=A.pointer;
  const ivx=(P.x-P.lx)/dt, ivy=(P.y-P.ly)/dt;
  P.vx+=(ivx-P.vx)*Math.min(1,dt*10); P.vy+=(ivy-P.vy)*Math.min(1,dt*10);
  P.lx=P.x; P.ly=P.y;
  A.tick(dt);
  if(!A.ui && A.cur && A.cur.inst.update) A.cur.inst.update(dt);
  if(A._needRS && !A.trans.dir && !A.ui){ A._needRS=false; A.setupCanvases(); }
  const trayOn=A.$('#tray').classList.contains('on');
  if(A.ui||trayOn){ requestAnimationFrame(frame); return; }
  const idle=A.mode==='sky'&&!A.trans.dir&&(A.t-A.pointer.lastMove>20)&&!A.endingReady;
  if(idle&&(fc%2)){ requestAnimationFrame(frame); return; }
  const t0=performance.now();
  const g=A.g; g.clearRect(0,0,A.W,A.H);
  g.save();
  const T=A.trans;
  if(!A.reduced()){
    const e=T.a*T.a*(3-2*T.a);
    const warp=(k,cx,cy)=>{ g.translate(cx,cy); g.scale(k,k); g.translate(-cx,-cy); };
    if(T.dir===1){
      if(T.kind==='in'&&T.sx!=null) warp(1+7*e,T.sx,T.sy);
      else if(T.kind==='out') warp(1-0.22*e,A.W/2,A.H/2);
    } else if(T.dir===-1){
      if(T.kind==='in') warp(1+0.12*e,A.W/2,A.H/2);
      else if(T.kind==='out'&&T.sx!=null) warp(1+7*e,T.sx,T.sy);
    }
  }
  if(A.mode==='sky') A.sky.draw(g);
  else if(A.cur){
    if(A.overload>0.8&&!A.reduced()) g.translate((Math.random()-0.5)*6,(Math.random()-0.5)*6);
    A.cur.inst.draw(g); }
  g.restore();
  A.drawFX(g);
  if(A.flashT>0){
    const a=A.flashT*A.flashT*0.22;
    const gr=g.createRadialGradient(A.W/2,A.H/2,A.min()*0.25,A.W/2,A.H/2,Math.max(A.W,A.H)*0.75);
    gr.addColorStop(0,'rgba(255,215,107,0)'); gr.addColorStop(1,`rgba(255,215,107,${a})`);
    g.fillStyle=gr; g.fillRect(0,0,A.W,A.H); }
  if(A.hintT>0&&A.mode==='ex'&&A.cur&&A.cur.inst.hint){
    const h=A.cur.inst.hint, pu=0.5+0.5*Math.sin(A.t*4);
    g.strokeStyle=`rgba(255,215,107,${0.25+0.35*pu})`; g.lineWidth=1.5;
    g.beginPath(); g.arc(h.x,h.y,(h.r||24)*(1+0.08*pu),0,7); g.stroke(); }
  if(A.trans.a>0){ g.fillStyle=`rgba(3,4,8,${A.trans.a})`; g.fillRect(0,0,A.W,A.H); }
  if(A.settings.debug){
    A.mfont(g,0.011); g.fillStyle='rgba(123,255,195,0.85)'; g.textAlign='left';
    g.fillText(`${A._fps||0} fps · draw ${A._cost.toFixed(1)}ms · tier ${A.Q.tier} · ${A.fx.length} fx`,12,A.H-12); }
  A.sampleFrame(performance.now()-t0);
  if(A._pd) A._fps=Math.round(1000/Math.max(1,now-A._pd));
  A._pd=now;
  requestAnimationFrame(frame);
}

/* ---------- boot ---------- */
(function(){
  A.load();
  A.route=A.route.filter(r=>A.starByKey[r.k]);
  A.edges=A.edges.filter(e=>A.starByKey[e[0]]&&A.starByKey[e[1]]);
  A.TOTSTARS=A.CONST.reduce((n,c)=>n+c.stars.length,0);
  if(!A.settings.lang)
    A.settings.lang=(navigator.language||'').toLowerCase().startsWith('de')?'de':'en';
  A.setupCanvases(); A.buildTray(); A.applyLang(); A.hud();
  A.checkEnding(); A.checkCompletion();

  const view=A.$('#view');

  view.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')A.touch=true;
    /* iOS gyro needs a one-time permission request from a gesture */
    if(!A._gyroAsk&&window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){
      A._gyroAsk=true; DeviceOrientationEvent.requestPermission().catch(()=>{}); }
    A.audioInit(); const p=A.pos(e);
    A.pointer.x=p.x; A.pointer.y=p.y; A.pointer.lx=p.x; A.pointer.ly=p.y;
    A.pointer.down=true; A.pointer.cx=e.clientX; A.pointer.cy=e.clientY;
    if(A.$('#tray').classList.contains('on')){ A.toggleTray(); return; }
    if(A.ui||A.trans.dir) return;
    if(A.mode==='sky') A.sky.down(p.x,p.y);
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
  window.addEventListener('deviceorientation',e=>{
    if(e.gamma==null||e.beta==null) return;
    A.gyro.on=true;
    A.gyro.x=Math.max(-1,Math.min(1,e.gamma/30));
    A.gyro.y=Math.max(-1,Math.min(1,(e.beta-45)/30));
  });
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&A.mode==='sky'&&!A.ui&&A.$('#tray').classList.contains('on')){ A.toggleTray(); return; }
    if(e.key==='Escape'&&A.mode==='ex'&&!A.ui&&!A.trans.dir) A.exitExercise();
    if((e.key==='p'||e.key==='P')&&A.lucidity()>=1&&!A.ui) A.toggleTray();
    if((e.key==='j'||e.key==='J'||e.key==='k'||e.key==='K'||e.key==='b'||e.key==='B')&&!A.ui) A.openJournal();
    if((e.key==='s'||e.key==='S'||e.key==='e'||e.key==='E')&&!A.ui) A.openSettings();
  });

  A.$('#btn-exit').onclick=()=>{ if(!A.ui&&!A.trans.dir) A.exitExercise(); };
  A.$('#btn-tray').onclick=()=>A.toggleTray();
  A.$('#tray-close').onclick=()=>A.toggleTray();
  A.$('#btn-journal').onclick=()=>{ if(!A.ui) A.openJournal(); };
  A.$('#btn-settings').onclick=()=>{ if(!A.ui) A.openSettings(); };
  /* tap the location name to re-read the current exercise's brief */
  A.$('#loc-name').addEventListener('click',()=>{
    if(A.mode==='ex'&&A.cur&&!A.ui){ const d=A.EX[A.cur.key];
      if(d&&d.brief) A.brief(A.nm(d.brief)); } });
  let arm=0;
  A.$('#btn-reset').onclick=()=>{
    if(Date.now()-arm<3000){
      try{localStorage.removeItem('apophenia_v1');}catch(e){}
      location.reload();
    } else { arm=Date.now(); A.toast(A.tr('reset.toast')); }
  };

  if(!A.route.length){
    A.page(`<div class="letter" style="text-align:center">
      <span style="font-variant:small-caps;letter-spacing:.35em;color:var(--gold)">${A.tr('prologue.word')}</span><br><br>
      ${A.tr('prologue.def')}<br><br>
      <span style="color:var(--dim);font-size:.85em">${A.tr('prologue.origin')}</span></div>
      <div style="text-align:center;color:var(--dim);margin-top:22px;font-size:clamp(12px,2.2vmin,15px);line-height:1.7">${A.tr('prologue.line')}</div>`,
      {ok:A.tr('prologue.ok')})
      .then(()=>{
        A.toast(A.tr('boot.toast'),5000);
        A.brief(A.tr('boot.brief'),10000);
      });
  } else A.toast(A.tr('boot.back'));

  requestAnimationFrame(frame);
})();
