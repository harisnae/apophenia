/* ============================================================
   APOPHENIA — engine.js
   The Fragment Pool, stats, receipts, grain, audio, persistence.
   The rendering pipeline is the metaphor:
   two canvases = conscious / subconscious; alpha = decay;
   offscreen = the pre-attentive; grain = unacknowledged material.
   ============================================================ */
window.A = {
  SHAPES:['circle','triangle','square','diamond','hex','arc','zigzag'],
  COLORS:{circle:'#7fd4ff',triangle:'#ff8f6b',square:'#ffd76b',diamond:'#ff7bd0',hex:'#b39bff',arc:'#7bffc3',zigzag:'#9bff8f'},
  t:0, W:0, H:0, ui:0, mode:'sky', cur:null, dt:0,
  trans:{a:0, dir:0, cb:null, kind:'in', sx:null, sy:null},
  route:[], visited:{}, edges:[], flags:{},
  overload:0, endingReady:false, flashT:0, hintT:0,
  stats:{played:0, events:0, absorbs:0, resonances:0, ended:false, calibration:false},
  journal:[],
  settings:{sound:true, reducedMotion:false},
  pointer:{x:0,y:0,lx:0,ly:0,vx:0,vy:0,down:false,lastMove:-9,cx:0,cy:0},
  fx:[], touch:false
};

A.$ = s => document.querySelector(s);
A.min = () => Math.min(A.W, A.H);
A.fmt = n => Math.floor(n).toLocaleString('en-US');
A.fmtDur = s => { s=Math.max(0,Math.floor(s)); if(s<60)return s+'s';
  const m=Math.floor(s/60); if(m<60)return m+'m '+(s%60)+'s';
  const h=Math.floor(m/60); return h+'h '+(m%60)+'m'; };
A.fmtAgo = s => A.fmtDur(s)+' ago';
A.clock = () => A.stats.played;
A.ease = t => t*t*(3-2*t);
A.rgba = (hex,a)=>{ const n=parseInt(hex.slice(1),16);
  return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`; };
A.hs = ()=> A.touch?1.5:1;                       /* bigger hit radii on touch */
A.accent = ()=> (A.cur&&A.cur.star&&A.cur.star.c.color)||'#dfe6f3';
A.reduced = ()=>{ if(A.settings.reducedMotion) return true;
  if(!A._rmq&&window.matchMedia) A._rmq=window.matchMedia('(prefers-reduced-motion: reduce)');
  return A._rmq?A._rmq.matches:false; };

A.font  = (g,s,w=400)=>{ g.font=`${w} ${Math.max(10,A.min()*s).toFixed(1)}px ui-sans-serif,system-ui,sans-serif`; };
A.mfont = (g,s,w=400)=>{ g.font=`${w} ${Math.max(10,A.min()*s).toFixed(1)}px ui-monospace,Menlo,monospace`; };
A.bg = g => { g.fillStyle='#05060b'; g.fillRect(0,0,A.W,A.H); };

A.drawShape = (g,shape,x,y,r,color,alpha=1,rot=0)=>{
  g.save(); g.translate(x,y); g.rotate(rot||0); g.globalAlpha=alpha;
  g.fillStyle=color; g.strokeStyle=color; g.lineWidth=Math.max(1.5,r*0.18);
  const poly=(n,rad,off=0)=>{ g.beginPath(); for(let i=0;i<n;i++){ const a=off+i/n*Math.PI*2;
    i?g.lineTo(Math.cos(a)*rad,Math.sin(a)*rad):g.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);} g.closePath(); };
  switch(shape){
    case 'circle': g.beginPath(); g.arc(0,0,r,0,7); g.fill(); break;
    case 'triangle': poly(3,r,-Math.PI/2); g.fill(); break;
    case 'square': g.fillRect(-r*0.85,-r*0.85,r*1.7,r*1.7); break;
    case 'diamond': poly(4,r,-Math.PI/2); g.fill(); break;
    case 'hex': poly(6,r); g.fill(); break;
    case 'arc': g.beginPath(); g.arc(0,0,r,Math.PI*0.15,Math.PI*0.85); g.stroke(); break;
    case 'zigzag': g.beginPath(); g.moveTo(-r,-r*0.5); g.lineTo(0,r*0.5); g.lineTo(r,-r*0.5); g.stroke(); break;
  }
  g.restore();
};

A.mulberry32 = seed => { let t=seed>>>0; return ()=>{ t+=0x6D2B79F5;
  let r=Math.imul(t^t>>>15,1|t); r^=r+Math.imul(r^r>>>7,61|r);
  return ((r^r>>>14)>>>0)/4294967296; }; };

A.noiseTile = (n=128)=>{ const c=document.createElement('canvas'); c.width=c.height=n;
  const g=c.getContext('2d'); const id=g.createImageData(n,n);
  for(let i=0;i<n*n;i++){ const v=(Math.random()*255)|0;
    id.data[i*4]=v; id.data[i*4+1]=v; id.data[i*4+2]=v; id.data[i*4+3]=255; }
  g.putImageData(id,0,0); return c; };
A.speckTile = (n=128)=>{ const c=document.createElement('canvas'); c.width=c.height=n;
  const g=c.getContext('2d'); const id=g.createImageData(n,n);
  for(let i=0;i<n*n;i++){ id.data[i*4]=255; id.data[i*4+1]=255; id.data[i*4+2]=255;
    id.data[i*4+3]=Math.random()<0.55?0:(Math.random()*90)|0; }
  g.putImageData(id,0,0); return c; };
/* pre-generated ring of frames — no per-frame canvas churn */
A.noiseFrames=Array.from({length:10},()=>A.noiseTile(128));
A.speckFrames=Array.from({length:6},()=>A.speckTile(128));
A.nf=0; A.sf=0;
A.nextNoise=()=>A.noiseFrames[A.nf=(A.nf+1)%A.noiseFrames.length];

/* shared ambient dust for exercise backgrounds */
A.dust=Array.from({length:42},()=>({x:Math.random(),y:Math.random(),
  ph:Math.random()*6.3, sp:0.05+Math.random()*0.12, r:Math.random()*1.4+0.5}));

/* per-exercise themed background: gradient + constellation tint + dust */
A.exBG=(g,tint)=>{
  const accent=tint||A.accent();
  const gr=g.createLinearGradient(0,0,0,A.H);
  gr.addColorStop(0,'#06070d'); gr.addColorStop(1,'#04050a');
  g.fillStyle=gr; g.fillRect(0,0,A.W,A.H);
  const r2=g.createRadialGradient(A.W/2,A.H*0.42,0,A.W/2,A.H*0.42,A.min()*0.8);
  r2.addColorStop(0,A.rgba(accent,0.05)); r2.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=r2; g.fillRect(0,0,A.W,A.H);
  for(const d of A.dust){
    const y=(d.y*A.H + A.t*d.sp*26)%A.H;
    const x=d.x*A.W+Math.sin(A.t*d.sp*3+d.ph)*14;
    g.fillStyle=`rgba(255,255,255,${0.04+0.05*(0.5+0.5*Math.sin(A.t*0.7+d.ph))})`;
    g.beginPath(); g.arc(x,y,d.r,0,7); g.fill(); }
};

/* Hastings approximation of the normal quantile (upper tail) */
A.zscore=p=>{ p=Math.min(0.999,Math.max(0.001,p));
  const t=Math.sqrt(Math.log(1/(p*p)));
  const n=2.515517+0.802853*t+0.010328*t*t;
  const d=1+1.432788*t+0.189269*t*t+0.001308*t*t*t;
  return t-n/d; };

/* spark bursts — absorbing is the core verb; it should feel like eating */
A.spawnBurst=(x,y,color,n=8)=>{
  for(let i=0;i<n;i++){ const a=Math.random()*6.283, sp=60+Math.random()*160;
    A.fx.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:0.45+Math.random()*0.4,color}); }
  if(A.fx.length>400)A.fx.splice(0,A.fx.length-400); };
A.drawFX=(g)=>{ if(!A.fx.length) return;
  for(const p of A.fx){ const a=Math.max(0,1-p.t/p.life);
    g.globalAlpha=a; g.fillStyle=p.color; g.fillRect(p.x-1.5,p.y-1.5,3,3); }
  g.globalAlpha=1; };

/* ---------- audio (WebAudio is vanilla JS) ---------- */
A.audioInit = ()=>{ if(!A.ac){ try{ A.ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(A.ac && A.ac.state==='suspended') A.ac.resume();
  if(A.ac && !A.drone){ try{
    const o1=A.ac.createOscillator(), o2=A.ac.createOscillator(),
          g=A.ac.createGain(), f=A.ac.createBiquadFilter();
    o1.type='sine'; o1.frequency.value=55; o2.type='sine'; o2.frequency.value=55.5;
    f.type='lowpass'; f.frequency.value=220;
    g.gain.value=A.settings.sound?0.014:0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(A.ac.destination);
    o1.start(); o2.start(); A.drone={g};
  }catch(e){} } };
A.applyAudio=()=>{ if(A.drone&&A.drone.g){ try{ A.drone.g.gain.value=A.settings.sound?0.014:0; }catch(e){} } };
A.chime = (f=660,d=0.4,v=0.1)=>{ if(!A.ac||!A.settings.sound) return; try{
  const t=A.ac.currentTime, o=A.ac.createOscillator(), gn=A.ac.createGain();
  o.type='sine'; o.frequency.value=f;
  gn.gain.setValueAtTime(0.0001,t);
  gn.gain.exponentialRampToValueAtTime(v,t+0.02);
  gn.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(gn); gn.connect(A.ac.destination); o.start(t); o.stop(t+d+0.05);
}catch(e){} };

/* ---------- THE FRAGMENT POOL (the subconscious) ---------- */
A.pool = {
  frags:{},
  frag(s){ return this.frags[s] || (this.frags[s]={w:0.01,exp:0,cons:0,first:null,exposures:[],hist:[0.01]}); },
  absorb(s,conscious){
    const f=this.frag(s); f.w += conscious?1:0.25; f.exp++;
    if(conscious) f.cons++;
    if(!f.first) f.first={t:A.clock(), c:!!conscious};
    f.exposures.push({t:A.clock(), c:!!conscious}); if(f.exposures.length>60) f.exposures.shift();
    A.stats.events++; A.stats.absorbs++;
    A.overload=Math.min(1, A.overload+(conscious?0.004:0.014));
  },
  decay(dt){ const k=Math.pow(0.5,dt/30);
    for(const s in this.frags){ const f=this.frags[s]; f.w=Math.max(0.01,f.w*k); } },
  total(){ let t=0; for(const s in this.frags) t+=this.frags[s].w; return t; },
  sample(){ const sh=A.SHAPES; let tot=0;
    const ws=sh.map(s=>{ const w=this.frags[s]?this.frags[s].w:0.05; tot+=w; return w; });
    if(tot<=0.01) return sh[(Math.random()*sh.length)|0];
    let r=Math.random()*tot;
    for(let i=0;i<sh.length;i++){ r-=ws[i]; if(r<=0) return sh[i]; }
    return sh[0]; },
  dominant(){ let best=null,bw=-1;
    for(const s in this.frags){ if(this.frags[s].w>bw){bw=this.frags[s].w;best=s;} } return best; },
  top2(){ const ws=A.SHAPES.map(s=>this.frags[s]?this.frags[s].w:0).sort((a,b)=>b-a);
    const n=w=>w/(w+2); return [n(ws[0]||0), n(ws[1]||0)]; }
};

/* ---------- lucidity ---------- */
A.lucidity = ()=> A.stats.ended?3 : (A.stats.resonances>=3?2 : (A.stats.resonances>=1?1:0));

/* ---------- resonance acknowledgment (the smoking gun) ---------- */
A.ack = (shape)=>{
  A.stats.resonances++;
  A.overload=Math.max(0,A.overload-0.28);
  A.flashT=1;                                   /* the noise settles, briefly */
  A.chime(660,0.5,0.12);
  const f=A.pool.frag(shape);
  const r={shape, n:A.stats.resonances, first:f.first||{t:A.clock(),c:false},
           exp:f.exp, cons:f.cons, w:f.w, hist:f.hist.slice()};
  A.journal.push({shape:r.shape, n:r.n, first:r.first, exp:r.exp, cons:r.cons,
    w:r.w, at:A.clock(), key:A.cur?A.cur.key:null});
  if(A.journal.length>60)A.journal.shift();
  A.hud(); A.checkEnding(); A.save();
  return r;
};

A.checkEnding = ()=>{
  if(A.stats.ended || A.endingReady) return;
  const consts=new Set(A.route.map(r=>A.starByKey[r.k].c.id));
  if(consts.size>=5 && A.stats.resonances>=3 && A.route.length>=8){
    A.endingReady=true; A.toast('an unsent letter has arrived');
  }
};

/* ---------- constellation completion — constellations become forces ---------- */
A.checkCompletion = ()=>{
  if(!A.CONST) return;
  for(const c of A.CONST){
    const id='done_'+c.id;
    if(A.flags[id]) continue;
    if(c.stars.every(s=>A.visited[s.key])){
      A.flags[id]=true; A.save();
      A.chime(520,0.9,0.1); A.flashT=1;
      const msg={
        marsh:'the marsh is drained — the sky compresses around what you know',
        deep:'the deep is charted — the sky forgets how to sit still',
        loom:'the loom is threaded — everything now leaks its hidden mood',
        horizon:'the horizon is walked — the world expects you everywhere',
        court:'the court is adjourned — coincidence stands convicted',
        letters:'the correspondence is complete — the letters were always yours',
        mirror7:'the mirror is polished — what looks back is you'}[c.id];
      A.toast(msg||c.name.toLowerCase()+' — complete',4200);
    }
  }
};

/* ---------- grain overlay (the grade pass + overload) ---------- */
A.drawGrain = ()=>{
  if(!A.g2) return; const g=A.g2;
  g.clearRect(0,0,A.W,A.H);
  g.imageSmoothingEnabled=false;
  g.globalAlpha=0.05; g.drawImage(A.speckFrames[A.sf=(A.sf+1)%A.speckFrames.length],0,0,A.W,A.H);
  if(A.overload>0.02){ g.globalAlpha=A.overload*0.38; g.drawImage(A.nextNoise(),0,0,A.W,A.H); }
  g.globalAlpha=1; g.imageSmoothingEnabled=true;
  const v=g.createRadialGradient(A.W/2,A.H/2,Math.min(A.W,A.H)*0.35,A.W/2,A.H/2,Math.max(A.W,A.H)*0.72);
  v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,`rgba(0,0,0,${0.3+A.overload*0.4})`);
  g.fillStyle=v; g.fillRect(0,0,A.W,A.H);
};

/* ---------- master tick ---------- */
A.tick = (dt)=>{
  A.dt=dt;
  A.stats.played+=dt;
  A.pool.decay(dt);
  A.overload=Math.max(0,A.overload-dt*0.004);
  A.flashT=Math.max(0,A.flashT-dt*1.6);
  A.hintT=Math.max(0,A.hintT-dt);
  for(const p of A.fx){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=90*dt; p.vx*=Math.pow(0.4,dt); }
  A.fx=A.fx.filter(p=>p.t<p.life);
  A.histT=(A.histT||0)+dt;
  if(A.histT>5){ A.histT=0;
    for(const s in A.pool.frags){ const f=A.pool.frags[s];
      f.hist.push(+f.w.toFixed(3)); if(f.hist.length>48) f.hist.shift(); } }
  const T=A.trans;
  if(T.dir===1){ T.a=Math.min(1,T.a+dt/0.35); if(T.a>=1){ T.dir=-1; if(T.cb)T.cb(); } }
  else if(T.dir===-1){ T.a=Math.max(0,T.a-dt/0.35); if(T.a<=0){T.a=0;T.dir=0;} }
  A.grainT=(A.grainT||0)+dt; if(A.grainT>0.09){ A.grainT=0; A.drawGrain(); }
  A.hudT=(A.hudT||0)+dt;
  if(A.hudT>0.5){ A.hudT=0; A.hud();
    if(A.updateTray && A.$('#tray').classList.contains('on')) A.updateTray(); }
  A.saveT=(A.saveT||0)+dt; if(A.saveT>8){ A.saveT=0; A.save(); }
};

/* ---------- persistence ---------- */
A.save = ()=>{ try{
  const frags={};                               /* trim exposure bloat */
  for(const k in A.pool.frags){ const f=A.pool.frags[k];
    frags[k]={w:f.w,exp:f.exp,cons:f.cons,first:f.first,
      exposures:f.exposures?f.exposures.slice(-12):[],hist:f.hist}; }
  localStorage.setItem('apophenia_v1', JSON.stringify({v:1,
    frags, stats:A.stats, route:A.route, visited:A.visited,
    edges:A.edges, flags:A.flags, overload:A.overload,
    journal:A.journal, settings:A.settings}));
}catch(e){} };
A.load = ()=>{ try{
  const d=JSON.parse(localStorage.getItem('apophenia_v1'));
  if(d && d.v===1){
    A.pool.frags=d.frags||{}; Object.assign(A.stats,d.stats);
    A.route=d.route||[]; A.visited=d.visited||{}; A.edges=d.edges||[];
    A.flags=d.flags||{}; A.overload=d.overload||0;
    A.journal=d.journal||[]; Object.assign(A.settings,d.settings||{});
    return true;
  }
}catch(e){} return false; };

/* ---------- UI primitives (queued — a page can never orphan a promise) ---------- */
A._pq=[];
A.page = (html,opts={})=>{
  return new Promise(res=>{ A._pq.push({html,opts,res}); if(A.ui===0) A._openPage(); });
};
A._openPage = ()=>{
  const q=A._pq.shift(); if(!q) return;
  const tr=A.$('#tray'); if(tr) tr.classList.remove('on');
  A.ui++;
  const ov=A.$('#overlay');
  ov.innerHTML=`<div class="page">${q.html}<div class="page-actions">${
    q.opts.actions || `<button class="btn primary" data-a="ok">${q.opts.ok||'Continue'}</button>`
  }</div></div>`;
  ov.classList.add('on');
  ov.querySelectorAll('[data-a]').forEach(b=>{
    b.onclick=()=>{ ov.classList.remove('on'); ov.innerHTML='';
      A.ui=Math.max(0,A.ui-1); q.res(b.dataset.a);
      A._openPage(); };
  });
};
A.choice = (q,opts)=>{
  const btns=opts.map((o,i)=>`<button class="btn" data-a="${i}">${o}</button>`).join('');
  return A.page(`<div class="choice-q">${q}</div>`,
    {actions:`<div class="choice-row">${btns}</div>`}).then(v=>+v);
};
A.toast = (msg,dur=3200)=>{
  const t=A.$('#toast'); t.textContent=msg; t.classList.add('on');
  clearTimeout(A._tt); A._tt=setTimeout(()=>t.classList.remove('on'),dur);
};
A.brief = (txt,dur=7000)=>{
  const b=A.$('#brief'); b.textContent=txt; b.classList.add('show');
  clearTimeout(A._bt); A._bt=setTimeout(()=>b.classList.remove('show'),dur);
};

/* ---------- THE RECEIPT (provenance made provable) ---------- */
A.showReceipt = async (r,opts={})=>{
  const c=A.COLORS[r.shape]||'#fff';
  const ago=A.fmtAgo(Math.max(0,A.clock()-r.first.t));
  const noticed=r.first.c?'you were looking directly at it':'you did not notice this';
  const html=`<div class="receipt">
    <div class="r-stamp">ACKNOWLEDGED</div>
    <div class="r-head">RECEIPT &middot; RESONANCE #${r.n}</div>
    <div class="r-frag"><span class="sw" style="background:${c}"></span>${r.shape}</div>
    <div class="r-row"><span>first exposure</span><b>${ago} &mdash; ${r.first.c?'conscious':'peripheral'} &mdash; ${noticed}</b></div>
    <div class="r-row"><span>times absorbed</span><b>${r.exp} (${r.cons} conscious &middot; ${r.exp-r.cons} peripheral)</b></div>
    <div class="r-row"><span>weight at echo</span><b>${r.w.toFixed(2)}</b></div>
    <canvas id="spark" width="240" height="48"></canvas>
    <div class="r-foot">sampled &rarr; echoed &rarr; noticed by you, now.<br>
    Every coincidence is traceable to a moment of unnoticed perception.</div></div>`;
  const p=A.page(html,{ok:opts.ok||'Fold it away'});
  const cv=A.$('#spark');
  if(cv){ const g=cv.getContext('2d'); const w=cv.width,h=cv.height;
    g.clearRect(0,0,w,h); g.strokeStyle='rgba(179,155,255,0.9)'; g.lineWidth=1.5; g.beginPath();
    const hist=(r.hist&&r.hist.length>1)?r.hist:[0,r.w];
    const mx=Math.max.apply(null,hist.concat([0.01]));
    hist.forEach((v,i)=>{ const x=6+i/(hist.length-1)*(w-12);
      const y=h-8-(v/mx)*(h-18); i?g.lineTo(x,y):g.moveTo(x,y); });
    g.stroke(); }
  await p;
};
