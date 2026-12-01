/* ============================================================
   APOPHENIA — engine.js
   The Fragment Pool, stats, receipts, grain, audio, persistence,
   adaptive quality, and the UI primitives. All strings live in
   lang.js; this file stays language-blind.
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
  settings:{sound:true, reducedMotion:false, debug:false, lang:null},
  pointer:{x:0,y:0,lx:0,ly:0,vx:0,vy:0,down:false,lastMove:-9,cx:0,cy:0},
  fx:[], touch:false,
  gyro:{on:false,x:0,y:0},
  _grads:{}, _spr:{}, _rc:new Map()
};

/* ---------- adaptive quality ---------- */
A.Q = {
  tier:0, dprCap:2, ambient:170, dust:42, grainEvery:0.09, streaks:true,
  tiers:[
    {dprCap:2,    ambient:170, dust:42, grainEvery:0.09, streaks:true},
    {dprCap:1.5,  ambient:110, dust:26, grainEvery:0.14, streaks:true},
    {dprCap:1.15, ambient:70,  dust:14, grainEvery:0.20, streaks:false}
  ],
  apply(t){ this.tier=t; Object.assign(this,this.tiers[t]); }
};
A.Q.apply(0);
try{
  if((navigator.deviceMemory||8)<=4 || (navigator.hardwareConcurrency||8)<=3) A.Q.apply(1);
}catch(e){}
A._needRS=false;
A._cA=0; A._cN=0; A._goodW=0; A._fps=0; A._cost=0;
A.sampleFrame = ms=>{
  A._cA+=ms; A._cN++;
  if(A._cN>=60){
    const avg=A._cA/A._cN; A._cA=0; A._cN=0; A._cost=avg;
    if(avg>13 && A.Q.tier<2){ A.Q.apply(A.Q.tier+1); A._needRS=true; A._goodW=0; }
    else if(avg<5 && A.Q.tier>0){ if(++A._goodW>=3){ A.Q.apply(A.Q.tier-1); A._needRS=true; A._goodW=0; } }
    else A._goodW=0;
  }
};

A.$ = s => document.querySelector(s);
A.min = () => Math.min(A.W, A.H);
A.loc = () => A.settings.lang==='de' ? 'de-DE' : 'en-US';
A.fmt = n => Math.floor(n).toLocaleString(A.loc());
A.fmtN = (n,d=2) => { try{ return n.toLocaleString(A.loc(),{minimumFractionDigits:d,maximumFractionDigits:d}); }catch(e){ return n.toFixed(d); } };
A.fmtPct = (n,d=1) => A.fmtN(n,d)+(A.settings.lang==='de'?' %':'%');
A.fmtDur = s => { s=Math.max(0,Math.floor(s)); const de=A.settings.lang==='de';
  if(s<60)return de?s+' Sek.':s+'s';
  const m=Math.floor(s/60); if(m<60)return de?m+' Min. '+(s%60)+' Sek.':m+'m '+(s%60)+'s';
  const h=Math.floor(m/60); return de?h+' Std. '+(m%60)+' Min.':h+'h '+(m%60)+'m'; };
A.fmtAgo = s => A.settings.lang==='de' ? 'vor '+A.fmtDur(s) : A.fmtDur(s)+' ago';
A.clock = () => A.stats.played;
A.ease = t => t*t*(3-2*t);
A.hs = ()=> A.touch?1.5:1;
A.accent = ()=> (A.cur&&A.cur.star&&A.cur.star.c.color)||'#dfe6f3';
A.reduced = ()=>{ if(A.settings.reducedMotion) return true;
  if(!A._rmq&&window.matchMedia) A._rmq=window.matchMedia('(prefers-reduced-motion: reduce)');
  return A._rmq?A._rmq.matches:false; };

/* width-aware canvas text — German runs long; nothing may overflow */
A.text = (g,txt,x,y,size,weight=400,maxW)=>{
  let s=Math.max(A.touch?12:10,A.min()*size);
  const set=()=>{ g.font=`${weight} ${s.toFixed(1)}px ui-sans-serif,system-ui,sans-serif`; };
  set();
  const mw=maxW||A.W*0.92; let guard=28;
  while(g.measureText(txt).width>mw && s>8 && guard--){ s-=0.5; set(); }
  g.textAlign='center'; g.fillText(txt,x,y);
};

A.rgba = (hex,a)=>{
  a=Math.round(a*128)/128;
  const k=hex+a;
  let v=A._rc.get(k);
  if(v===undefined){
    const n=parseInt(hex.slice(1),16);
    v=`rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;
    A._rc.set(k,v);
  }
  return v;
};
A.sprite = hex=>{
  let s=A._spr[hex];
  if(!s){
    const c=document.createElement('canvas'); c.width=c.height=64;
    const g=c.getContext('2d');
    const gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,A.rgba(hex,1)); gr.addColorStop(1,A.rgba(hex,0));
    g.fillStyle=gr; g.fillRect(0,0,64,64);
    A._spr[hex]=s=c;
  }
  return s;
};

A.font  = (g,s,w=400)=>{ g.font=`${w} ${Math.max(A.touch?12:10,A.min()*s).toFixed(1)}px ui-sans-serif,system-ui,sans-serif`; };
A.mfont = (g,s,w=400)=>{ g.font=`${w} ${Math.max(A.touch?12:10,A.min()*s).toFixed(1)}px ui-monospace,Menlo,monospace`; };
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
A.noiseFrames=Array.from({length:10},()=>A.noiseTile(128));
A.speckFrames=Array.from({length:6},()=>A.speckTile(128));
A.nf=0; A.sf=0;
A.nextNoise=()=>A.noiseFrames[A.nf=(A.nf+1)%A.noiseFrames.length];

A.dust=Array.from({length:42},()=>({x:Math.random(),y:Math.random(),
  ph:Math.random()*6.3, sp:0.05+Math.random()*0.12, r:Math.random()*1.4+0.5}));

A._bgc=null;
A.exBG=(g,tint)=>{
  const accent=tint||A.accent();
  const key=accent+'|'+A.W+'x'+A.H;
  if(!A._bgc||A._bgc.k!==key){
    const c=document.createElement('canvas'); c.width=Math.max(2,A.W); c.height=Math.max(2,A.H);
    const b=c.getContext('2d');
    const gr=b.createLinearGradient(0,0,0,A.H);
    gr.addColorStop(0,'#06070d'); gr.addColorStop(1,'#04050a');
    b.fillStyle=gr; b.fillRect(0,0,A.W,A.H);
    const r2=b.createRadialGradient(A.W/2,A.H*0.42,0,A.W/2,A.H*0.42,A.min()*0.8);
    r2.addColorStop(0,A.rgba(accent,0.05)); r2.addColorStop(1,'rgba(0,0,0,0)');
    b.fillStyle=r2; b.fillRect(0,0,A.W,A.H);
    A._bgc={k:key,c};
  }
  g.drawImage(A._bgc.c,0,0,A.W,A.H);
  const rm=A.reduced();
  const nd=Math.min(A.dust.length,A.Q.dust);
  for(let i=0;i<nd;i++){ const d=A.dust[i];
    const y=(d.y*A.H + A.t*d.sp*26*(rm?0.25:1))%A.H;
    const x=d.x*A.W+Math.sin(A.t*d.sp*3+d.ph)*(rm?4:14);
    g.fillStyle=`rgba(255,255,255,${(0.04+0.05*(0.5+0.5*Math.sin(A.t*0.7+d.ph))).toFixed(3)})`;
    g.beginPath(); g.arc(x,y,d.r,0,7); g.fill(); }
};

A.zscore=p=>{ p=Math.min(0.999,Math.max(0.001,p));
  const t=Math.sqrt(Math.log(1/(p*p)));
  const n=2.515517+0.802853*t+0.010328*t*t;
  const d=1+1.432788*t+0.189269*t*t+0.001308*t*t*t;
  return t-n/d; };

A.spawnBurst=(x,y,color,n=8)=>{
  for(let i=0;i<n;i++){ const a=Math.random()*6.283, sp=60+Math.random()*160;
    A.fx.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:0.45+Math.random()*0.4,color}); }
  if(A.fx.length>400)A.fx.splice(0,A.fx.length-400); };
A.drawFX=(g)=>{ if(!A.fx.length) return;
  for(const p of A.fx){ const a=Math.max(0,1-p.t/p.life);
    g.globalAlpha=a; g.fillStyle=p.color; g.fillRect(p.x-1.5,p.y-1.5,3,3); }
  g.globalAlpha=1; };

/* ---------- audio ---------- */
A.audioInit = ()=>{ if(!A.ac){ try{ A.ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(A.ac && A.ac.state==='suspended') A.ac.resume();
  if(A.ac && !A.drone){ try{
    const o1=A.ac.createOscillator(), o2=A.ac.createOscillator(),
          g=A.ac.createGain(), f=A.ac.createBiquadFilter();
    o1.type='sine'; o1.frequency.value=55; o2.type='sine'; o2.frequency.value=55.5;
    f.type='lowpass'; f.frequency.value=220;
    g.gain.value=A.settings.sound?0.014:0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(A.ac.destination);
    o1.start(); o2.start(); A.drone={g,o1,o2};
  }catch(e){} } };
A.applyAudio=()=>{ if(A.drone&&A.drone.g){ try{ A.drone.g.gain.value=A.settings.sound?0.014:0; }catch(e){} } };
A.setDrone=(f)=>{ if(A.drone&&A.drone.o1){ try{
  A.drone.o1.frequency.value=f; A.drone.o2.frequency.value=f*1.009; }catch(e){} } };
A.DRONE={loom:55,marsh:65.41,horizon:49,deep:58.27,court:43.65,letters:73.42,mirror7:51.91};
A.chime = (f=660,d=0.4,v=0.1)=>{ if(!A.ac||!A.settings.sound) return; try{
  const t=A.ac.currentTime, o=A.ac.createOscillator(), gn=A.ac.createGain();
  o.type='sine'; o.frequency.value=f;
  gn.gain.setValueAtTime(0.0001,t);
  gn.gain.exponentialRampToValueAtTime(v,t+0.02);
  gn.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(gn); gn.connect(A.ac.destination); o.start(t); o.stop(t+d+0.05);
}catch(e){} };
A.haptic = p=>{ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} };

/* ---------- THE FRAGMENT POOL ---------- */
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
A.lucidity = ()=> A.stats.ended?3 : (A.stats.resonances>=3?2 : (A.stats.resonances>=1?1:0));

/* ---------- resonance acknowledgment ---------- */
A.ack = (shape)=>{
  A.stats.resonances++;
  A.overload=Math.max(0,A.overload-0.28);
  A.flashT=1;
  A.chime(660,0.5,0.12);
  A.haptic(18);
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
  const consts=new Set(A.route.map(r=>A.starByKey[r.k]?A.starByKey[r.k].c.id:null).filter(Boolean));
  if(consts.size>=5 && A.stats.resonances>=3 && A.route.length>=8){
    A.endingReady=true; A.toast(A.tr('toast.letter'));
  }
};

/* ---------- constellation completion ---------- */
A.checkCompletion = ()=>{
  if(!A.CONST) return;
  for(const c of A.CONST){
    const id='done_'+c.id;
    if(A.flags[id]) continue;
    if(c.stars.every(s=>A.visited[s.key])){
      A.flags[id]=true; A.save();
      A.chime(520,0.9,0.1); A.flashT=1; A.haptic([20,40,20]);
      A.toast(A.nm(c.done),4200);
      if(c.letter) A.page(
        `<div class="r-head" style="color:${c.color};border-bottom-color:${A.rgba(c.color,0.35)}">${A.nm(c.name)} — ${A.tr('complete')}</div>`+
        `<div class="letter">${A.nm(c.letter)}</div>`,{ok:A.tr('keepletter')});
    }
  }
};

/* ---------- a field note — texts live in A.NOTES (lang.js) ---------- */
A.confess = (key)=>{
  const f='c_'+key;
  if(A.flags[f] || !A.NOTES[key]) return;
  A.flags[f]=true; A.save();
  A.page(`<div class="r-head">${A.tr('fieldnote')}</div><div class="letter">${A.nm(A.NOTES[key])}</div>`,{ok:A.tr('keepwatching')});
};

/* ---------- grain overlay ---------- */
A._vig=null;
A.drawGrain = ()=>{
  if(!A.g2) return; const g=A.g2;
  g.clearRect(0,0,A.W,A.H);
  g.imageSmoothingEnabled=false;
  g.globalAlpha=0.05; g.drawImage(A.speckFrames[A.sf=(A.sf+1)%A.speckFrames.length],0,0,A.W,A.H);
  if(A.overload>0.02){ g.globalAlpha=A.overload*0.38; g.drawImage(A.nextNoise(),0,0,A.W,A.H); }
  g.globalAlpha=1; g.imageSmoothingEnabled=true;
  const q=Math.round(A.overload*12)/12;
  if(!A._vig||A._vig.q!==q||A._vig.w!==A.W||A._vig.h!==A.H){
    const v=g.createRadialGradient(A.W/2,A.H/2,Math.min(A.W,A.H)*0.35,A.W/2,A.H/2,Math.max(A.W,A.H)*0.72);
    v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,`rgba(0,0,0,${(0.3+q*0.4).toFixed(3)})`);
    A._vig={q,w:A.W,h:A.H,v};
  }
  g.fillStyle=A._vig.v; g.fillRect(0,0,A.W,A.H);
};

/* ---------- master tick ---------- */
A.tick = (dt)=>{
  A.dt=dt;
  /* the clock runs only while the world is on screen — reading time is not sky time */
  const trayOn=A.$('#tray') && A.$('#tray').classList.contains('on');
  if(!A.ui && !trayOn) A.stats.played+=dt;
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
  A.grainT=(A.grainT||0)+dt; if(A.grainT>A.Q.grainEvery){ A.grainT=0; A.drawGrain(); }
  A.hudT=(A.hudT||0)+dt;
  if(A.hudT>0.5){ A.hudT=0; A.hud();
    if(A.updateTray && A.$('#tray').classList.contains('on')) A.updateTray(); }
  A.saveT=(A.saveT||0)+dt; if(A.saveT>8){ A.saveT=0; A.save(); }
  if(A.overload>0.5 && !A.flags.brief_overload){
    A.flags.brief_overload=true;
    A.brief(A.tr('brief.overload'),7000); }
  const luc=A.lucidity();
  if(luc>(A._luc||0)){
    if(luc>=1 && !A.flags.brief_tray){ A.flags.brief_tray=true;
      A.toast(A.tr('toast.pool'),4200); }
    if(luc>=2 && !A.flags.brief_shimmer){ A.flags.brief_shimmer=true;
      A.toast(A.tr('toast.shimmer'),4200); } }
  A._luc=luc;
};

/* ---------- persistence ---------- */
A.save = ()=>{ try{
  const frags={};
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

/* ---------- UI primitives ---------- */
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
    q.opts.actions || `<button class="btn primary" data-a="ok">${q.opts.ok||A.tr('continue')}</button>`
  }</div></div>`;
  ov.classList.add('on');
  ov.querySelectorAll('[data-a]').forEach(b=>{
    b.onclick=()=>{ ov.classList.remove('on'); ov.innerHTML='';
      A.ui=Math.max(0,A.ui-1); q.res(b.dataset.a);
      A._openPage(); };
  });
  const fb=ov.querySelector('[data-a]'); if(fb) fb.focus();   /* keyboard users land inside the dialog */
};
A.choice = (q,opts)=>{
  const btns=opts.map((o,i)=>`<button class="btn" data-a="${i}">${o}</button>`).join('');
  return A.page(`<div class="choice-q">${q}</div>`,
    {actions:`<div class="choice-row">${btns}</div>`}).then(v=>+v);
};
A.toast = (msg,dur)=>{
  const t=A.$('#toast'); t.textContent=msg; t.classList.add('on');
  clearTimeout(A._tt);
  A._tt=setTimeout(()=>t.classList.remove('on'), dur||Math.max(2600,800+msg.length*55));
};
A.brief = (txt,dur=7000)=>{
  const b=A.$('#brief'); b.textContent=txt; b.classList.add('show');
  clearTimeout(A._bt); A._bt=setTimeout(()=>b.classList.remove('show'),dur);
};

/* ---------- THE RECEIPT ---------- */
A.showReceipt = async (r,opts={})=>{
  const c=A.COLORS[r.shape]||'#fff';
  const ago=A.fmtAgo(Math.max(0,A.clock()-r.first.t));
  const noticed=r.first.c?A.tr('receipt.look'):A.tr('receipt.miss');
  const html=`<div class="receipt">
    <div class="r-stamp">${A.tr('receipt.stamp')}</div>
    <div class="r-head">${A.tr('receipt.title',r.n)}</div>
    <div class="r-frag"><span class="sw" style="background:${c}"></span>${A.shapeName(r.shape)}</div>
    <div class="r-row"><span>${A.tr('receipt.first')}</span><b>${ago} &mdash; ${r.first.c?A.tr('receipt.conscious'):A.tr('receipt.peripheral')} &mdash; ${noticed}</b></div>
    <div class="r-row"><span>${A.tr('receipt.absorbed')}</span><b>${r.exp} (${r.cons} ${A.tr('receipt.conscious')} &middot; ${r.exp-r.cons} ${A.tr('receipt.peripheral')})</b></div>
    <div class="r-row"><span>${A.tr('receipt.weight')}</span><b>${A.fmtN(r.w)}</b></div>
    <canvas id="spark" width="480" height="96"></canvas>
    <div class="r-foot">${A.tr('receipt.foot')}</div></div>`;
  const p=A.page(html,{ok:opts.ok||A.tr('fold')});
  const cv=A.$('#spark');
  if(cv){ const g=cv.getContext('2d'); g.setTransform(2,0,0,2,0,0);
    const w=240,h=48;
    g.clearRect(0,0,w,h); g.strokeStyle='rgba(179,155,255,0.9)'; g.lineWidth=1.5; g.beginPath();
    const hist=(r.hist&&r.hist.length>1)?r.hist:[0,r.w];
    const mx=Math.max.apply(null,hist.concat([0.01]));
    hist.forEach((v,i)=>{ const x=6+i/(hist.length-1)*(w-12);
      const y=h-8-(v/mx)*(h-18); i?g.lineTo(x,y):g.moveTo(x,y); });
    g.stroke(); }
  await p;
};

/* ---------- live language switch ---------- */
A.applyLang = ()=>{
  const l=A.settings.lang||'en';
  document.documentElement.lang=l;
  document.title=l==='de'?'APOPHÄNIE — der offene Himmel':'APOPHENIA — the open sky';
  try{
    A.$('#btn-tray').textContent=A.tr('btn.pool');
    A.$('#btn-journal').textContent=A.tr('btn.journal');
    A.$('#btn-settings').textContent=A.tr('btn.settings');
    A.$('#btn-reset').textContent=A.tr('btn.reset');
    A.$('#tray-title').textContent=A.tr('tray.head');
    A.$('#tray-sub').textContent=' · '+A.tr('tray.sub');
    A.$('#tray-foot').textContent=A.tr('tray.foot');
    A.$('#loc-name').title=A.tr('brief.hint');
  }catch(e){}
  if(A.hud)A.hud();
  if(A.buildTray)A.buildTray();
  if(A.updateTray && A.$('#tray').classList.contains('on'))A.updateTray();
};
