/* ============================================================
   APOPHENIA — exercises.js
   The 23 resolved stars. Each is a self-contained world that
   reads and writes the shared Fragment Pool. All strings come
   from lang.js; German is the evolved voice.
   ============================================================ */
A.EX={};

A.head=(g,txt)=>{ g.fillStyle=A.rgba(A.accent(),0.8);
  A.text(g,txt,A.W/2,Math.max(70,A.H*0.1),0.017,600); };
A.foot=(g,txt)=>{ g.fillStyle=A.touch?'rgba(255,255,255,.58)':'rgba(255,255,255,.42)';
  A.text(g,txt,A.W/2,A.H-Math.max(16,A.min()*0.035),0.016); };

/* ---------- I.1 · GAZE TRACKING ---------- */
A.EX.gaze={brief:{de:'Sieh hin, wohin du willst. Die Welt schaut zurück.',en:'Watch wherever you like. The world is watching back.'}, create(){
  const S={t:0,shapes:[],heat:document.createElement('canvas'),blobT:0,frozen:false,path:[],rp:0};
  S.hg=S.heat.getContext('2d');
  S.heat.width=Math.max(1,Math.round(A.W/2)); S.heat.height=Math.max(1,Math.round(A.H/2));
  for(let i=0;i<12;i++){ const sh=A.SHAPES[(Math.random()*7)|0];
    S.shapes.push({shape:sh,x:Math.random()*A.W,y:Math.random()*A.H,
      r:A.min()*0.028,ph:Math.random()*6.3,cd:0,glow:0});
    if(Math.random()<0.5) A.pool.absorb(sh,false); }
  return {
    resize(){ const tmp=document.createElement('canvas');
      tmp.width=S.heat.width||1; tmp.height=S.heat.height||1;
      tmp.getContext('2d').drawImage(S.heat,0,0);
      S.heat.width=Math.max(1,Math.round(A.W/2)); S.heat.height=Math.max(1,Math.round(A.H/2));
      S.hg.drawImage(tmp,0,0,S.heat.width,S.heat.height); },
    update(dt){ S.t+=dt;
      if(S.t>60&&!S.frozen){S.frozen=true;
        A.toast(A.tr('gaze.frozen.toast'));
        A.brief(A.tr('gaze.frozen.brief'),6000);}
      if(!S.frozen){ S.path.push({x:A.pointer.x,y:A.pointer.y});
        if(S.path.length>2600)S.path.shift(); }
      else if(S.path.length>20){ S.rp=(S.rp+dt*90)%S.path.length; }
      for(const s of S.shapes){ s.x+=Math.sin(S.t*0.3+s.ph)*12*dt;
        s.y+=Math.cos(S.t*0.23+s.ph)*10*dt; s.cd-=dt; s.glow=Math.max(0,s.glow-dt);
        if(Math.hypot(A.pointer.x-s.x,A.pointer.y-s.y)<s.r*2.2&&s.cd<=0){
          s.cd=5; s.glow=1; A.pool.absorb(s.shape,true);
          A.spawnBurst(s.x,s.y,A.COLORS[s.shape]); } }
      if(!S.frozen){ S.blobT+=dt;
        if(S.blobT>0.05){ S.blobT=0;
          if(A.t-A.pointer.lastMove<0.6){
            const px=A.pointer.x/2,py=A.pointer.y/2,r=A.min()*0.065/2;
            const gr=S.hg.createRadialGradient(px,py,0,px,py,r);
            gr.addColorStop(0,'rgba(255,150,80,0.13)'); gr.addColorStop(1,'rgba(255,150,80,0)');
            S.hg.fillStyle=gr; S.hg.fillRect(px-r,py-r,r*2,r*2); } }
        S.hg.globalCompositeOperation='destination-out';
        S.hg.globalAlpha=1-Math.pow(0.43,dt);
        S.hg.fillStyle='#000'; S.hg.fillRect(0,0,S.heat.width,S.heat.height);
        S.hg.globalAlpha=1;
        S.hg.globalCompositeOperation='source-over'; } },
    draw(g){ A.exBG(g,'#7fd4ff');
      for(const s of S.shapes){
        A.drawShape(g,s.shape,s.x,s.y,s.r,A.COLORS[s.shape],0.75,Math.sin(S.t*0.5+s.ph)*0.4);
        if(s.glow>0){ g.strokeStyle=`rgba(255,255,255,${s.glow*0.5})`; g.lineWidth=1.5;
          g.beginPath(); g.arc(s.x,s.y,s.r*1.7,0,7); g.stroke(); } }
      g.globalCompositeOperation='screen'; g.drawImage(S.heat,0,0,A.W,A.H);
      g.globalCompositeOperation='source-over';
      if(S.frozen&&S.path.length>20){
        const i0=Math.floor(S.rp);
        for(let k=0;k<10;k++){ const idx=(i0-k*2+S.path.length)%S.path.length;
          const p=S.path[idx]; const a=(1-k/10)*0.5;
          g.fillStyle=`rgba(235,245,255,${a})`;
          g.beginPath(); g.arc(p.x,p.y,3.5*(1-k/12),0,7); g.fill(); } }
      const mw=Math.min(130,A.W*0.2), mh=mw*(A.H/A.W), mx=12, my=92;
      g.strokeStyle='rgba(255,255,255,0.2)'; g.lineWidth=1; g.strokeRect(mx,my,mw,mh);
      g.drawImage(S.heat,mx,my,mw,mh);
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='left';
      g.fillText(A.tr('gaze.minimap'),mx,my-6);
      A.foot(g,S.frozen?A.tr('gaze.foot.frozen'):A.tr('gaze.foot.live')); } };
}};

/* ---------- I.3 · WEIGHTED SAMPLING ---------- */
A.EX.sampling={brief:{de:'Die Welt wird aus deinen Statistiken gezogen. Die Balken bist du.',en:'The world is drawn from your statistics. The bars are you.'}, create(){
  const S={t:0,items:[],sp:0,pair:null,nextGarden:12,emp:{},empTot:0};
  return {
    update(dt){ S.t+=dt; S.sp+=dt;
      if(S.t>40) A.confess('sampling');
      if(S.sp>0.85){ S.sp=0; const shape=A.pool.sample();
        S.emp[shape]=(S.emp[shape]||0)+1; S.empTot++;
        if(Math.random()<0.5) A.pool.absorb(shape,false);
        S.items.push({shape,x:-30,y:A.H*(0.12+Math.random()*0.76),
          r:A.min()*0.024,vx:A.min()*(0.1+Math.random()*0.08),cd:0,glow:0}); }
      for(const it of S.items){ it.x+=it.vx*dt; it.cd-=dt; it.glow=Math.max(0,it.glow-dt);
        if(Math.hypot(A.pointer.x-it.x,A.pointer.y-it.y)<it.r*2.4&&it.cd<=0){
          it.cd=6; it.glow=1; A.pool.absorb(it.shape,true);
          A.spawnBurst(it.x,it.y,A.COLORS[it.shape]); } }
      S.items=S.items.filter(it=>it.x<A.W+40);
      if(S.pair){ S.pair.x+=S.pair.vx*dt;
        if(S.pair.x>A.W+60){S.pair=null;S.nextGarden=S.t+10;} }
      /* the Gardener — now gated on its own flag, not on global resonances,
         so a first resonance elsewhere can no longer erase it */
      else if(!A.flags.gardenerDone&&S.t>S.nextGarden){
        S.pair={shape:A.pool.dominant()||'circle',x:-40,y:A.H*0.42,vx:A.min()*0.09};
        A.hintT=Math.max(A.hintT,6); } },
    down(x,y){ if(!S.pair) return; const r=A.min()*0.026;
      for(const off of [0,r*2.6]){
        if(Math.hypot(x-S.pair.x,y-(S.pair.y+off))<A.min()*0.06*A.hs()){
          A.flags.gardenerDone=true; A.save();
          A.showReceipt(A.ack(S.pair.shape)); S.pair=null; return; } } },
    draw(g){ A.exBG(g,'#7fd4ff');
      for(const it of S.items){
        A.drawShape(g,it.shape,it.x,it.y,it.r,A.COLORS[it.shape],0.8);
        if(it.glow>0){ g.strokeStyle=`rgba(255,255,255,${it.glow*0.5})`; g.lineWidth=1;
          g.beginPath(); g.arc(it.x,it.y,it.r*1.8,0,7); g.stroke(); } }
      if(S.pair){ const r=A.min()*0.026;
        g.save(); g.translate(S.pair.x,S.pair.y+r*4.6);
        g.rotate(Math.sin(S.t*3)*0.05);
        g.fillStyle='rgba(8,11,20,0.94)'; g.strokeStyle='rgba(255,215,107,0.75)'; g.lineWidth=1.5;
        g.beginPath(); g.moveTo(0,-A.min()*0.085);
        g.quadraticCurveTo(A.min()*0.02,-A.min()*0.03,A.min()*0.013,A.min()*0.022);
        g.lineTo(-A.min()*0.013,A.min()*0.022);
        g.quadraticCurveTo(-A.min()*0.02,-A.min()*0.03,0,-A.min()*0.085);
        g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.arc(0,-A.min()*0.1,A.min()*0.013,0,7); g.fill(); g.stroke();
        g.restore();
        for(const off of [0,r*2.6]){
          A.drawShape(g,S.pair.shape,S.pair.x,S.pair.y+off,r,A.COLORS[S.pair.shape],0.95);
          g.strokeStyle=`rgba(255,215,107,${0.35+0.3*Math.sin(S.t*6)})`; g.lineWidth=1.5;
          g.beginPath(); g.arc(S.pair.x,S.pair.y+off,r*1.9,0,7); g.stroke(); }
        this.hint={x:S.pair.x,y:S.pair.y+r*1.3,r:A.min()*0.07}; }
      const pw=Math.min(A.W*0.3,A.min()*0.4), x0=A.W-pw-10, y0=A.H*0.16, bh=A.min()*0.034;
      g.fillStyle='rgba(5,8,16,0.6)';
      g.fillRect(x0-8,y0-34,pw+16,A.SHAPES.length*bh*1.5+56);
      A.font(g,0.016,600); g.fillStyle='rgba(255,255,255,0.55)'; g.textAlign='left';
      g.fillText(A.tr('sampling.prior'),x0,y0-14);
      let mx=0.1; for(const s of A.SHAPES) mx=Math.max(mx,A.pool.frags[s]?A.pool.frags[s].w:0);
      let mxe=0.1; for(const s of A.SHAPES) mxe=Math.max(mxe,S.emp[s]||0);
      A.SHAPES.forEach((s,i)=>{ const f=A.pool.frags[s]; const w=f?f.w:0; const yy=y0+i*bh*1.5;
        A.drawShape(g,s,x0+10,yy+bh*0.4,7,A.COLORS[s],0.9);
        g.fillStyle='rgba(255,255,255,0.1)'; g.fillRect(x0+28,yy,pw-58,bh*0.5);
        g.fillStyle=A.COLORS[s]; g.fillRect(x0+28,yy,(pw-58)*w/mx,bh*0.5);
        g.fillStyle='rgba(255,255,255,0.6)';
        g.fillRect(x0+28+(pw-58)*((S.emp[s]||0)/mxe), yy+bh*0.5+3, 2, 4);
        A.mfont(g,0.013); g.fillStyle='rgba(255,255,255,0.45)';
        g.fillText(f?A.fmtN(w):A.fmtN(0),x0+pw-26,yy+bh*0.42); });
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.35)'; g.textAlign='left';
      g.fillText(A.tr('sampling.ticks'),x0,y0+A.SHAPES.length*bh*1.5+8);
      A.foot(g,A.tr('sampling.foot')); } };
}};

/* ---------- I.5 · HIDDEN MARKOV MODEL ---------- */
A.EX.hmm={brief:{de:'Eine verborgene Stimmung sickert in alles. Lies sie aus dem, was sie aussendet.',en:'A hidden mood leaks into everything. Read it from what it emits.'}, create(){
  const MOODS=[
    {name:{de:'RUHIG',en:'CALM'},col:'#7fd4ff',shapes:['circle','arc'],cols:['#7fd4ff','#7bffc3'],v0:0.05,v1:0.09,jit:0,fill:'rgba(127,212,255,0.07)'},
    {name:{de:'ÄNGSTLICH',en:'ANXIOUS'},col:'#ff8f6b',shapes:['triangle','zigzag'],cols:['#ff8f6b','#ff7bd0'],v0:0.12,v1:0.2,jit:0.06,fill:'rgba(255,143,107,0.07)'},
    {name:{de:'UNRUHIG',en:'RESTLESS'},col:'#ffd76b',shapes:['square','diamond'],cols:['#ffd76b','#9bff8f'],v0:0.08,v1:0.14,jit:0.03,fill:'rgba(255,215,107,0.07)'}];
  const S={mood:0,moodT:0,items:[],sp:0,guesses:0,right:0,flash:0,ok:false,
    trans:[[0,0,0],[0,0,0],[0,0,0]]};
  return {
    update(dt){ S.moodT+=dt;
      if(S.guesses>=8) A.confess('hmm');
      if(S.moodT>3.5){S.moodT=0;
        if(Math.random()<0.25){ const nm=(S.mood+1+((Math.random()*2)|0))%3;
          S.trans[S.mood][nm]++; S.mood=nm; } }
      S.sp+=dt; if(S.sp>1.1){ S.sp=0; const M=MOODS[S.mood];
        S.items.push({shape:M.shapes[(Math.random()*2)|0],
          c:M.cols[(Math.random()*2)|0], x:Math.random()*A.W, y:A.H+20,
          vy:-(A.min()*M.v0+Math.random()*A.min()*(M.v1-M.v0)), jit:M.jit*A.min(),
          ph:Math.random()*6.3, r:A.min()*0.02}); }
      for(const it of S.items){ it.y+=it.vy*dt; it.x+=Math.sin(it.ph+A.t*6)*it.jit*dt; }
      S.items=S.items.filter(it=>it.y>-40);
      S.flash=Math.max(0,S.flash-dt*2); },
    down(x,y){ const by=A.H-A.min()*0.17, bh=A.min()*0.1, bw=(A.W-32-16)/3;
      if(y<by-10||y>by+bh+12) return;                 /* bounded hit zone */
      let guess=-1;
      MOODS.forEach((M,i)=>{ const bx=16+i*(bw+8); if(x>=bx&&x<=bx+bw) guess=i; });
      if(guess<0) return;                             /* gaps are not buttons */
      S.guesses++;
      S.ok=(guess===S.mood); if(S.ok)S.right++;
      S.flash=1; A.chime(S.ok?700:240,0.2,0.06);
      if(S.ok) A.spawnBurst(A.pointer.x,A.pointer.y,MOODS[S.mood].col);
      if(S.guesses>=8&&S.right/S.guesses>=0.7&&!A.stats.calibration){
        A.stats.calibration=true; A.toast(A.tr('hmm.cal')); A.save(); } },
    draw(g){ A.exBG(g,'#7fd4ff');
      for(const it of S.items) A.drawShape(g,it.shape,it.x,it.y,it.r,it.c,0.85,A.t*0.5);
      const by=A.H-A.min()*0.17, bh=A.min()*0.1, bw=(A.W-32-16)/3;
      const bc=S.flash>0?(S.ok?'rgba(123,255,195,0.8)':'rgba(255,107,107,0.8)'):'rgba(255,255,255,0.22)';
      MOODS.forEach((M,i)=>{ const x=16+i*(bw+8);
        g.fillStyle=M.fill; g.fillRect(x,by,bw,bh);
        g.strokeStyle=bc; g.lineWidth=1; g.strokeRect(x,by,bw,bh);
        A.text(g,A.nm(M.name),x+bw/2,by+bh/2+6,0.02,600); });
      const mx=14,my=78,cs=13;
      for(let i=0;i<3;i++)for(let j=0;j<3;j++){
        g.strokeStyle='rgba(255,255,255,0.14)'; g.lineWidth=1;
        g.strokeRect(mx+j*cs,my+i*cs,cs,cs);
        const v=S.trans[i][j];
        if(v){ g.fillStyle=A.rgba(MOODS[j].col,Math.min(0.55,v*0.13));
          g.fillRect(mx+j*cs,my+i*cs,cs,cs); } }
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='left';
      g.fillText(A.tr('hmm.trans'),mx,my+3*cs+14);
      A.head(g,S.guesses?A.tr('hmm.head',S.guesses,Math.round(S.right/S.guesses*100)):A.tr('hmm.head.init'));
      A.foot(g,A.tr('hmm.foot'));
      this.hint={x:16+bw*1.5,y:by+bh/2,r:bw*0.4}; } };
}};

/* ---------- I.6 · BAYESIAN INFERENCE ---------- */
A.EX.bayes={brief:{de:'Überzeugung ist eine Wolke. Belege ziehen sie.',en:'Belief is a cloud. Evidence pulls it.'}, create(){
  const S={mu:0.5,sig:0.24,parts:[],mood:0,moodT:0,falling:null,ev:0,evT:0};
  for(let i=0;i<70;i++) S.parts.push({p:0.5+(Math.random()-0.5)*0.5,yo:Math.random(),ph:Math.random()*6.3});
  const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5;
  const spawnEv=()=>{ if(S.falling) return;
    const mis=Math.random()>=0.8;
    const apparent=mis?1-S.mood:S.mood;
    S.falling={mood:apparent,mis,t:0,shape:apparent===0?'circle':'triangle',
      c:apparent===0?'#7fd4ff':'#ff8f6b'}; };
  return {
    update(dt){ S.moodT+=dt;
      if(S.ev>=8) A.confess('bayes');
      if(S.moodT>3){S.moodT=0; if(Math.random()<0.15)S.mood=1-S.mood;}
      S.evT+=dt; if(S.evT>2.4){S.evT=0; spawnEv();}
      if(S.falling){ S.falling.t+=dt/0.9;
        if(S.falling.t>=1){ S.ev++;
          S.mu=Math.max(0.05,Math.min(0.95,S.mu+(S.falling.mood===0?-0.1:0.1)));
          S.sig=Math.max(0.05,S.sig*0.93); S.falling=null; } }
      for(const p of S.parts){ const target=S.mu+gauss()*S.sig*1.6;
        p.p+=(target-p.p)*Math.min(1,dt*2.5); } },
    down(x,y){ const rw=A.min()*0.42,rh=A.min()*0.07,rx=A.W/2-rw/2,ry=A.H-A.min()*0.15;
      if(x>rx&&x<rx+rw&&y>ry&&y<ry+rh){ S.mu=0.5;S.sig=0.24;S.ev=0;
        A.toast(A.tr('bayes.reshuffled')); return; }
      spawnEv(); },
    draw(g){ A.exBG(g,'#7fd4ff');
      const px0=A.W*0.1,px1=A.W*0.9;
      g.strokeStyle='rgba(127,212,255,0.35)'; g.lineWidth=2;
      g.beginPath(); g.moveTo(px0,A.H*0.22); g.lineTo(px0,A.H*0.62); g.stroke();
      g.strokeStyle='rgba(255,143,107,0.35)';
      g.beginPath(); g.moveTo(px1,A.H*0.22); g.lineTo(px1,A.H*0.62); g.stroke();
      A.font(g,0.02,600); g.textAlign='center';
      g.fillStyle='rgba(127,212,255,0.8)'; g.fillText(A.nm({de:'RUHIG',en:'CALM'}),px0,A.H*0.18);
      g.fillStyle='rgba(255,143,107,0.8)'; g.fillText(A.nm({de:'ÄNGSTLICH',en:'ANXIOUS'}),px1,A.H*0.18);
      for(const p of S.parts){ const x=px0+(px1-px0)*p.p;
        const y=A.H*0.42+(p.yo-0.5)*A.H*0.22+Math.sin(A.t*1.6+p.ph)*5;
        g.fillStyle=p.p<0.5?'rgba(127,212,255,0.5)':'rgba(255,143,107,0.5)';
        g.beginPath(); g.arc(x,y,2.2,0,7); g.fill(); }
      const bins=new Array(24).fill(0);
      for(const p of S.parts) bins[Math.min(23,Math.max(0,(p.p*24)|0))]++;
      const mb=Math.max(1,...bins);
      const py=A.H*0.66, ph2=A.H*0.09;
      g.strokeStyle='rgba(223,230,243,0.14)'; g.lineWidth=1;
      g.beginPath(); g.moveTo(px0,py); g.lineTo(px1,py); g.stroke();
      g.beginPath();
      bins.forEach((b,i)=>{ const x=px0+(px1-px0)*(i+0.5)/24, y=py-(b/mb)*ph2;
        i?g.lineTo(x,y):g.moveTo(x,y); });
      g.strokeStyle='rgba(223,230,243,0.55)'; g.stroke();
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.35)'; g.textAlign='center';
      g.fillText(A.tr('bayes.posterior'),A.W/2,py+14);
      if(S.falling){ const f=S.falling; const tx=f.mood===0?px0:px1;
        const e=f.t*f.t*(3-2*f.t); const x=A.W/2+(tx-A.W/2)*e, y=A.H*0.1+A.H*0.2*e;
        if(f.mis){ const fl=Math.sin(A.t*16)>0;
          A.drawShape(g,fl?'circle':'triangle',x,y,A.min()*0.02,fl?'#7fd4ff':'#ff8f6b',0.75); }
        else A.drawShape(g,f.shape,x,y,A.min()*0.02,f.c,0.95); }
      const cert=Math.max(0,1-(S.sig-0.05)/(0.24-0.05));
      A.head(g,A.tr('bayes.head',S.ev,Math.round(cert*100)));
      const rw=A.min()*0.42,rh=A.min()*0.07,rx=A.W/2-rw/2,ry=A.H-A.min()*0.15;
      g.strokeStyle='rgba(255,255,255,0.25)'; g.lineWidth=1; g.strokeRect(rx,ry,rw,rh);
      A.text(g,A.tr('bayes.reshuffle'),A.W/2,ry+rh/2+4,0.016);
      A.foot(g,A.tr('bayes.foot'));
      this.hint={x:A.W/2,y:ry+rh/2,r:rw*0.4}; } };
}};
/* ---------- I.10 · SIGNAL DETECTION THEORY ---------- */
A.EX.sdm={brief:{de:'Manche Formen sind Echos deines Beckens. Markiere sie — verpasst du sie, haben sie nie stattgefunden.',en:'Some shapes are echoes of your pool. Mark them — miss them, and they never happened.'}, create(){
  const S={items:[],t:0,sp:0,hits:0,miss:0,fa:0,signals:0,noise:0,bursts:[],reported:false,roc:[]};
  const pushROC=()=>{ S.roc.push({hr:S.hits/Math.max(1,S.signals),fa:S.fa/Math.max(1,S.noise)});
    if(S.roc.length>200)S.roc.shift(); };
  return {
    update(dt){ S.t+=dt; S.sp+=dt;
      if(S.sp>1.3&&!S.reported){ S.sp=0;
        const sig=Math.random()<0.5; if(sig)S.signals++; else S.noise++;
        const shape=sig?A.pool.sample():A.SHAPES[(Math.random()*7)|0];
        const dir=Math.random()<0.5?1:-1;
        S.items.push({shape,sig,x:dir<0?A.W+30:-30,y:A.H*(0.12+Math.random()*0.7),
          r:A.min()*0.026,vx:dir*(A.min()*0.12+Math.random()*A.min()*0.06)}); }
      for(const it of S.items) it.x+=it.vx*dt;
      for(const it of S.items) if((it.x<-50||it.x>A.W+50)&&it.sig) S.miss++;
      S.items=S.items.filter(it=>it.x>-50&&it.x<A.W+50);
      for(const b of S.bursts) b.t+=dt; S.bursts=S.bursts.filter(b=>b.t<0.7);
      if(S.signals>=20&&!S.reported){ S.reported=true;
        A.page(A.tr('sdm.page',S.hits,S.miss,S.fa),{ok:A.tr('sdm.page.ok')})
        .then(()=>{S.reported=false;S.signals=0;S.noise=0;S.hits=0;S.miss=0;S.fa=0;S.roc=[];}); } },
    down(x,y){ for(const it of S.items){
      if(Math.hypot(x-it.x,y-it.y)<it.r*1.8*A.hs()){
        if(it.sig){ S.hits++; pushROC(); S.bursts.push({x:it.x,y:it.y,t:0});
          A.spawnBurst(it.x,it.y,A.COLORS[it.shape]);
          const r=A.ack(it.shape);
          if(A.stats.resonances<=3) A.showReceipt(r);
          else A.toast(A.tr('sdm.ack',r.n)); }
        else { S.fa++; pushROC(); A.chime(220,0.15,0.05); }
        S.items=S.items.filter(o=>o!==it); return; } } },
    draw(g){ A.exBG(g,'#7fd4ff');
      for(const it of S.items){
        A.drawShape(g,it.shape,it.x,it.y,it.r,A.COLORS[it.shape],0.85,A.t*0.4);
        if(A.lucidity()>=2&&it.sig){ g.strokeStyle='rgba(255,215,107,0.4)'; g.lineWidth=1;
          g.beginPath(); g.arc(it.x,it.y,it.r*1.6,0,7); g.stroke(); } }
      for(const b of S.bursts){ g.strokeStyle=`rgba(255,215,107,${1-b.t/0.7})`; g.lineWidth=2;
        g.beginPath(); g.arc(b.x,b.y,10+b.t*90,0,7); g.stroke(); }
      const rs=Math.min(120,A.min()*0.22), rx=A.W-rs-14, ry2=76;
      g.strokeStyle='rgba(255,255,255,0.2)'; g.lineWidth=1; g.strokeRect(rx,ry2,rs,rs);
      g.strokeStyle='rgba(255,255,255,0.1)';
      g.beginPath(); g.moveTo(rx,ry2+rs); g.lineTo(rx+rs,ry2); g.stroke();
      g.fillStyle='rgba(223,230,243,0.6)';
      for(const p of S.roc) g.fillRect(rx+p.fa*rs-1, ry2+rs-p.hr*rs-1,2,2);
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='center';
      g.fillText(A.tr('sdm.roc'),rx+rs/2,ry2+rs+14);
      if(S.hits+S.fa>2){
        const dp=A.zscore(S.fa/Math.max(1,S.noise))-A.zscore(S.hits/Math.max(1,S.signals));
        g.fillText(`d′ ${A.fmtN(dp)}`,rx+rs/2,ry2+rs+28); }
      A.head(g,A.tr('sdm.head',S.hits,S.miss,S.fa));
      A.foot(g,A.tr('sdm.foot')); } };
}};

/* ---------- II.1 · SHANNON ENTROPY ---------- */
A.EX.entropy={brief:{de:'Zieh von Ordnung zu Unordnung. Entropie ist das Maß dessen, was du noch nicht verstehst.',en:'Drag from order to disorder. Entropy is the measure of what you do not yet understand.'}, create(){
  const S={t:0,cells:[],H:0,tt:0,traced:false,tile:A.noiseFrames[0],dist:null};
  const rng=A.mulberry32(42);
  for(let i=0;i<49;i++) S.cells.push({rc:rng(),ox:rng(),oy:rng(),
    col:A.COLORS[A.SHAPES[(rng()*7)|0]], rsh:A.SHAPES[(rng()*7)|0], gx:0,gy:0,sx:0,sy:0,fa:0});
  const place=()=>{ const sd=A.min()*0.78, cs=sd/7, cx=A.W/2, cy=A.H*0.58;
    S.cells.forEach((c,i)=>{ const row=(i/7)|0, col=i%7;
      c.gx=cx-sd/2+cs*(col+0.5); c.gy=cy-sd/2+cs*(row+0.5);
      c.sx=cx-sd/2+cs*(c.ox*6.4+0.3); c.sy=cy-sd/2+cs*(c.oy*6.4+0.3); }); };
  place();
  const recalc=()=>{ const counts={}; let tot=0;
    for(const c of S.cells){ counts[c.col]=(counts[c.col]||0)+c.fa; tot+=c.fa; }
    counts['#7fd4ff']=(counts['#7fd4ff']||0)+(49-tot);
    let H=0; for(const k in counts){ const p=counts[k]/49; if(p>0.0001)H-=p*Math.log2(p); }
    S.H=H; S.dist=counts; };
  recalc();
  S.slider=document.createElement('input');
  S.slider.type='range'; S.slider.min=0; S.slider.max=100; S.slider.value=0;
  S.slider.id='ent-slider'; document.body.appendChild(S.slider);
  S.slider.addEventListener('input',()=>{ S.t=S.slider.value/100;
    if(S.t>=1&&!S.traced){ S.traced=true;
      A.pool.absorb(A.pool.dominant()||'hex',false); } });
  return {
    update(dt){ S.tt+=dt; if(S.tt>0.085){S.tt=0;S.tile=A.nextNoise();}
      for(const c of S.cells){ const tg=S.t>c.rc?1:0;
        c.fa+=(tg-c.fa)*Math.min(1,dt*6); }
      recalc(); },
    resize(){ place(); },
    destroy(){ try{S.slider.remove();}catch(e){} },
    draw(g){ A.exBG(g,'#ffd76b');
      const e=S.t*S.t*(3-2*S.t), r=A.min()*0.016;
      for(const c of S.cells){ const x=c.gx+(c.sx-c.gx)*e, y=c.gy+(c.sy-c.gy)*e;
        if(c.fa<0.999) A.drawShape(g,'circle',x,y,r,'#7fd4ff',1-c.fa);
        if(c.fa>0.001) A.drawShape(g,c.rsh,x,y,r,c.col,c.fa); }
      g.imageSmoothingEnabled=false; g.globalAlpha=S.t*0.65;
      g.drawImage(S.tile,0,0,A.W,A.H);
      g.globalAlpha=1; g.imageSmoothingEnabled=true;
      const st=Math.min(128,Math.max(96,A.H*0.13));
      A.mfont(g,0.018,600); g.fillStyle='#ffd76b'; g.textAlign='center';
      g.fillText(A.tr('entropy.h',A.fmtN(S.H)),A.W/2,st+46);
      if(S.dist){ const keys=Object.keys(S.dist); const bw3=Math.min(10,A.min()*0.014);
        let mx2=0; for(const k of keys) mx2=Math.max(mx2,S.dist[k]);
        const totw=keys.length*(bw3+4);
        keys.forEach((k,i)=>{ const h2=(S.dist[k]/mx2)*Math.min(34,A.min()*0.05);
          g.fillStyle=k; g.globalAlpha=0.7;
          g.fillRect(A.W/2-totw/2+i*(bw3+4),st+64-h2,bw3,h2); });
        g.globalAlpha=1; }
      A.font(g,0.014); g.fillStyle='rgba(255,255,255,0.45)';
      g.fillText(A.tr('entropy.order'),A.W/2-Math.min(A.W*0.39,200),st+34);
      g.fillText(A.tr('entropy.disorder'),A.W/2+Math.min(A.W*0.39,200),st+34);
      A.foot(g,A.tr('entropy.foot')); } };
}};

/* ---------- II.2 · RUN-LENGTH ENCODING ---------- */
A.EX.rle={brief:{de:'Halte eine Wiederholung fest, um sie zu komprimieren. Bemerken ist Kompression.',en:'Hold on a repetition to compress it. Noticing is compression.'}, create(){
  const S={groups:[],hold:null,holdT:0,anims:[],badges:[],floats:[],t:0,doneAll:false,overhead:false};
  const defs=[['triangle',4],['hex',3],['circle',3],['diamond',2],['zigzag',2],['arc',1],['square',1]];
  const place=()=>{
    S.groups.length=0;
    const cols=A.W>A.H?4:3, rows=Math.ceil(defs.length/cols);
    const x0=A.W*0.10, x1=A.W*0.90, y0=A.H*0.26, y1=A.H*0.72;
    const rr=A.min()*0.028;
    defs.forEach(([shape,n],gi)=>{
      const col=gi%cols, row=(gi/cols)|0;
      const cx=x0+(x1-x0)*(cols===1?0.5:col/(cols-1));
      const cy=y0+(y1-y0)*(rows===1?0.5:row/(rows-1));
      const items=[];
      for(let i=0;i<n;i++){ const a=-Math.PI/2+i/n*Math.PI*2+gi*0.7;
        items.push({x:cx+Math.cos(a)*rr*2.4, y:cy+Math.sin(a)*rr*2.4, r:rr, ph:Math.random()*6.3}); }
      S.groups.push({shape,n,items,done:false});
    });
  };
  place();
  const bits=()=>{ let b=0;
    for(const g2 of S.groups) b+=g2.done?8+Math.ceil(Math.log2(g2.n+1)):g2.n*8;
    return b; };
  const collapse=(g2)=>{ const before=bits(); g2.done=true;
    if(g2.n===1) S.overhead=true;
    let tx=0,ty=0; for(const it of g2.items){tx+=it.x;ty+=it.y;} tx/=g2.n; ty/=g2.n;
    S.anims.push({shape:g2.shape,n:g2.n,items:g2.items.slice(),tx,ty,t:0});
    A.overload=Math.max(0,A.overload-0.1); A.chime(600,0.25,0.07);
    A.spawnBurst(tx,ty,A.COLORS[g2.shape]);
    const diff=before-bits();
    S.floats.push({txt:A.tr('rle.float',diff),x:tx,y:ty,t:0}); };
  return {
    resize(){ const dones={}; for(const g of S.groups) dones[g.shape]=g.done;
      place(); for(const g of S.groups) g.done=!!dones[g.shape];
      S.hold=null; },                              /* a resize kills any stale hold */
    update(dt){ S.t+=dt;
      for(const f of S.floats) f.t+=dt; S.floats=S.floats.filter(f=>f.t<1.4);
      for(const a of S.anims) a.t+=dt/0.45;
      S.anims=S.anims.filter(a=>{ if(a.t>=1){
        S.badges.push({shape:a.shape,n:a.n,x:a.tx,y:a.ty}); return false; } return true; });
      if(S.hold){ S.holdT+=dt; if(S.holdT>=1){ collapse(S.hold); S.hold=null; } }
      if(!S.doneAll&&S.groups.every(g2=>g2.done)){ S.doneAll=true; S.hold=null;
        A.page(A.tr('rle.page',bits()),{ok:A.tr('stay')}); } },
    down(x,y){ for(const g2 of S.groups){ if(g2.done) continue;
      for(const it of g2.items) if(Math.hypot(x-it.x,y-it.y)<it.r*1.6*A.hs()){
        S.hold=g2; S.holdT=0; return; } } },
    up(){ S.hold=null; },
    draw(g){ A.exBG(g,'#ffd76b');
      const iw=Math.min(56,A.min()*0.075); let cx=A.W/2-(S.groups.length-1)*iw/2;
      S.groups.forEach((g2)=>{ A.drawShape(g,g2.shape,cx,A.H*0.17,9,A.COLORS[g2.shape],g2.done?0.95:0.3);
        A.mfont(g,0.012,700); g.fillStyle=g2.done?'#fff':'rgba(255,255,255,0.35)'; g.textAlign='left';
        g.fillText('×'+g2.n,cx+11,A.H*0.17+4); cx+=iw; });
      for(const g2 of S.groups){ if(g2.done) continue;
        for(const it of g2.items){ const yy=it.y+Math.sin(S.t+it.ph)*4;
          A.drawShape(g,it.shape,it.x,yy,it.r,A.COLORS[it.shape],0.9);
          if(S.hold===g2){ g.strokeStyle='#ffd76b'; g.lineWidth=2; g.beginPath();
            g.arc(it.x,yy,it.r*1.8,-Math.PI/2,-Math.PI/2+S.holdT*Math.PI*2); g.stroke(); } } }
      for(const a of S.anims){ const e=a.t*a.t*(3-2*a.t);
        for(const it of a.items){ const x=it.x+(a.tx-it.x)*e, y=it.y+(a.ty-it.y)*e;
          A.drawShape(g,a.shape,x,y,it.r*(1-e*0.4),A.COLORS[a.shape],0.9); } }
      for(const b of S.badges){
        A.drawShape(g,b.shape,b.x,b.y,A.min()*0.03,A.COLORS[b.shape],0.95);
        A.mfont(g,0.018,700); g.fillStyle='#fff'; g.textAlign='left';
        g.fillText('×'+b.n,b.x+A.min()*0.035,b.y+4); }
      for(const f of S.floats){ g.globalAlpha=1-f.t/1.4;
        A.mfont(g,0.016); g.fillStyle='#ffd76b'; g.textAlign='center';
        g.fillText(f.txt,f.x,f.y-f.t*30); g.globalAlpha=1; }
      A.head(g,A.tr('rle.head',bits()));
      A.foot(g,S.overhead?A.tr('rle.foot.overhead'):A.tr('rle.foot'));
      for(const g2 of S.groups){ if(g2.done) continue;
        const it=g2.items[0]; this.hint={x:it.x,y:it.y,r:it.r*1.8}; break; } } };
}};

/* ---------- II.4 · THE WEBER-FECHNER LAW (new, German-born) ---------- */
A.EX.weberfechner={brief:{de:'Sag, wann du es gerade noch unterscheiden kannst. Bemerken ist relativ.',en:'Say when you can just tell them apart. Noticing is relative.'}, create(){
  const S={I:30,cmp:30,trials:[],t:0};
  const newTrial=()=>{ S.I=10+Math.random()*80; S.cmp=S.I; };
  newTrial();
  const med=()=>{ if(!S.trials.length)return null;
    const a=S.trials.map(x=>x.d).sort((x,y)=>x-y); return a[a.length>>1]; };
  return {
    update(dt){ S.t+=dt;
      if(S.t>40) A.confess('weberfechner');
      S.cmp+=S.I*0.12*dt;
      if((S.cmp-S.I)/S.I>0.6){ S.trials.push({I:S.I,d:0.6}); newTrial(); } },
    down(x,y){ S.trials.push({I:S.I,d:(S.cmp-S.I)/S.I});
      A.chime(560,0.15,0.05); newTrial(); },
    draw(g){ A.exBG(g,'#ffd76b');
      const k=A.min()*0.0034, cy=A.H*0.4;
      const r1=S.I*k, r2=S.cmp*k;
      g.fillStyle='rgba(223,230,243,0.85)';
      g.beginPath(); g.arc(A.W*0.3,cy,r1,0,7); g.fill();
      g.strokeStyle='rgba(255,215,107,0.9)'; g.lineWidth=2; g.stroke();
      g.beginPath(); g.arc(A.W*0.7,cy,r2,0,7); g.fill(); g.stroke();
      A.mfont(g,0.012); g.fillStyle='rgba(255,255,255,0.45)'; g.textAlign='center';
      g.fillText('I',A.W*0.3,cy+r1+18); g.fillText('I + ΔI',A.W*0.7,cy+r2+18);
      const gw=Math.min(180,A.min()*0.3), gh=Math.min(100,A.min()*0.17),
        gx=14, gy=A.H-gh-Math.max(56,A.min()*0.13);
      g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; g.strokeRect(gx,gy,gw,gh);
      const X=i=>gx+i/90*gw, Y=d=>gy+gh-d/0.6*gh;
      const m=med();
      if(m!=null){ g.strokeStyle='rgba(255,215,107,0.45)';
        g.beginPath(); g.moveTo(X(0),Y(0)); g.lineTo(X(90),Y(Math.min(0.6,m*90))); g.stroke(); }
      g.fillStyle='rgba(223,230,243,0.7)';
      for(const tr of S.trials){ g.beginPath(); g.arc(X(tr.I),Y(tr.d),2,0,7); g.fill(); }
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='left';
      g.fillText(A.tr('weber.graph'),gx+4,gy-6);
      A.head(g,m!=null?A.tr('weber.head',A.fmtN(m,2),S.trials.length):A.tr('weber.head.init'));
      A.foot(g,A.tr('weber.foot'));
      this.hint={x:A.W*0.7,y:cy,r:60}; } };
}};

/* ---------- III.1 · MOTION EXTRAPOLATION ---------- */
A.EX.ghost={brief:{de:'Das Spiel sagt voraus, wo du sein wirst. Komm an, und behalte recht.',en:'The game predicts where you will be. Arrive, and be right.'}, create(){
  const S={gh:[],hits:0,miss:0,cool:0,blooms:[],streaks:[],t:0};
  return {
    update(dt){ S.t+=dt; const P=A.pointer;
      if(S.t>35) A.confess('ghost');
      S.gh.push({x:P.x+P.vx*0.5, y:P.y+P.vy*0.5, t:A.t});
      while(S.gh.length&&S.gh[0].t<A.t-0.8) S.gh.shift();
      S.cool-=dt; const sp=Math.hypot(P.vx,P.vy);
      let past=null; for(const o of S.gh) if(o.t<=A.t-0.5) past=o;
      if(past&&sp>50&&S.cool<=0){
        const d=Math.hypot(P.x-past.x,P.y-past.y);
        const thr=Math.max(18,A.min()*0.035);
        if(d<thr){ S.hits++; S.cool=0.5; S.blooms.push({x:P.x,y:P.y,t:0}); A.chime(760,0.15,0.05); }
        else if(d>thr*3){ S.miss++; S.cool=0.5;
          S.streaks.push({x1:past.x,y1:past.y,x2:P.x,y2:P.y,t:0}); } }
      for(const b of S.blooms) b.t+=dt; S.blooms=S.blooms.filter(b=>b.t<0.6);
      for(const s of S.streaks) s.t+=dt; S.streaks=S.streaks.filter(s=>s.t<0.8); },
    draw(g){ A.exBG(g,'#b39bff'); const P=A.pointer;
      const gx=P.x+P.vx*0.5, gy=P.y+P.vy*0.5;
      const sp=Math.hypot(P.vx,P.vy);
      if(sp>20){ const ang=Math.atan2(P.vy,P.vx);
        const len=Math.min(A.min()*0.32,50+sp*0.45), half=0.22+Math.min(0.5,sp*0.0011);
        g.fillStyle='rgba(179,155,255,0.06)';
        g.beginPath(); g.moveTo(P.x,P.y);
        g.arc(P.x,P.y,len,ang-half,ang+half); g.closePath(); g.fill(); }
      g.strokeStyle='rgba(179,155,255,0.25)'; g.lineWidth=1;
      g.beginPath(); g.moveTo(P.x,P.y); g.lineTo(gx,gy); g.stroke();
      const gr=g.createRadialGradient(gx,gy,0,gx,gy,14);
      gr.addColorStop(0,'rgba(179,155,255,0.5)'); gr.addColorStop(1,'rgba(179,155,255,0)');
      g.fillStyle=gr; g.fillRect(gx-14,gy-14,28,28);
      g.fillStyle='rgba(210,195,255,0.8)'; g.beginPath(); g.arc(gx,gy,5,0,7); g.fill();
      for(const s of S.streaks){ g.strokeStyle=`rgba(255,107,107,${1-s.t/0.8})`;
        g.lineWidth=2; g.beginPath(); g.moveTo(s.x1,s.y1); g.lineTo(s.x2,s.y2); g.stroke(); }
      for(const b of S.blooms){ g.strokeStyle=`rgba(123,255,195,${1-b.t/0.6})`;
        g.lineWidth=2; g.beginPath(); g.arc(b.x,b.y,8+b.t*120,0,7); g.stroke(); }
      const acc=(S.hits+S.miss)?Math.round(S.hits/(S.hits+S.miss)*100):0;
      A.head(g,A.tr('ghost.head',S.hits,S.miss,acc));
      A.foot(g,A.tr('ghost.foot')); } };
}};

/* ---------- III.3 · PREDICTIVE CODING ---------- */
A.EX.predcode={brief:{de:'Geh dorthin, wo die Welt dich erwartet — oder überrasche sie, und lerne.',en:'Move where the world expects you — or surprise it, and learn.'}, create(){
  const S={cur:null,pred:null,counts:{},vis:{},match:0,miss:0,sur:0,glitch:null,pulse:0,t:0};
  const cs=()=>Math.max(56,A.min()/4.5);
  const dims=()=>{ const s=cs();
    return {cols:Math.max(2,Math.ceil(A.W/s)),rows:Math.max(2,Math.ceil(A.H/s)),s}; };
  const cellOf=(x,y)=>{ const {cols,rows,s}=dims();
    return Math.min(rows-1,((y/s)|0))*cols+Math.min(cols-1,((x/s)|0)); };
  return {
    resize(){ S.cur=null; S.pred=null; S.vis={}; S.counts={}; },  /* cell indices are grid-dependent */
    update(dt){ S.t+=dt; S.pulse=Math.max(0,S.pulse-dt*2);
      if(S.t>35) A.confess('predcode');
      if(S.glitch){S.glitch.t-=dt; if(S.glitch.t<=0)S.glitch=null;}
      const {cols}=dims(); const cc=cellOf(A.pointer.x,A.pointer.y);
      S.vis[cc]=(S.vis[cc]||0)+dt;
      if(cc!==S.cur){
        if(S.cur!==null&&S.pred!==null){
          S.counts[S.cur]=S.counts[S.cur]||{};
          S.counts[S.cur][cc]=(S.counts[S.cur][cc]||0)+1;
          if(cc===S.pred){ S.match++; S.pulse=1; A.chime(520,0.12,0.04); }
          else { S.miss++; S.glitch={c:cc,t:0.35}; S.sur=Math.min(1,S.sur+0.07); } }
        S.cur=cc;
        const m=S.counts[cc]; let best=null,bv=0;
        if(m) for(const n in m) if(m[n]>bv){bv=m[n];best=+n;}
        S.pred=best!==null?best:(cc+(Math.random()<0.5?1:cols))%(cols*Math.max(2,Math.ceil(A.H/cs()))); }
      S.sur=Math.max(0,S.sur-dt*0.025); },
    draw(g){ A.exBG(g,'#b39bff'); const {cols,s}=dims();
      let mv=0; for(const k in S.vis) mv=Math.max(mv,S.vis[k]);
      if(mv>0.5){ for(const k in S.vis){ const c2=+k;
        const px=(c2%cols)*s, py=((c2/cols)|0)*s;
        g.fillStyle=A.rgba('#b39bff',Math.min(0.14,S.vis[k]/mv*0.14));
        g.fillRect(px,py,s,s); } }
      if(S.pred!==null){ const px=(S.pred%cols)*s, py=((S.pred/cols)|0)*s;
        g.fillStyle=`rgba(255,255,255,${0.07+S.pulse*0.1})`; g.fillRect(px,py,s,s);
        g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=1;
        g.strokeRect(px+0.5,py+0.5,s-1,s-1); }
      if(S.glitch){ const c=S.glitch.c, px=(c%cols)*s, py=((c/cols)|0)*s;
        g.save(); g.globalCompositeOperation='lighter';
        [['#ff0040',-6],['#00ff80',0],['#4060ff',6]].forEach(([col,off])=>{
          g.fillStyle=col; g.globalAlpha=0.18*Math.min(1,S.glitch.t*3);
          g.fillRect(px+off,py,s,s); }); g.restore(); }
      const bw=A.min()*0.3, by=A.H-Math.max(30,A.min()*0.06);
      g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(A.W/2-bw/2,by,bw,4);
      g.fillStyle='#ff8f6b'; g.fillRect(A.W/2-bw/2,by,bw*S.sur,4);
      A.head(g,A.tr('predcode.head',S.match,S.miss));
      A.foot(g,A.tr('predcode.foot')); } };
}};

/* ---------- III.5 · CLEVER HANS (new, Berlin 1904) ---------- */
A.EX.klughans={brief:{de:'Frage das Pferd. Es kennt die Antwort — solange du nahe bist.',en:'Ask the horse. It knows the answer — as long as you stay near.'}, create(){
  const S={q:null,taps:0,target:0,phase:'idle',t:0,tapT:0,nearR:0,nearT:0,farR:0,farT:0,asked:0,doneT:0,wasNear:false};
  const hx=()=>A.W*0.24, hy=()=>A.H*0.55;
  const newQ=()=>{ const n=2+((Math.random()*6)|0); const shapes=[];
    for(let i=0;i<n;i++) shapes.push({sh:A.SHAPES[(Math.random()*7)|0],
      x:A.W*0.56+Math.random()*A.W*0.3, y:A.H*0.22+Math.random()*A.H*0.46,
      r:A.min()*0.016, ph:Math.random()*6.3});
    S.q={n,shapes}; S.taps=0; S.phase='tap'; S.tapT=0; S.asked++;
    S.wasNear=Math.hypot(A.pointer.x-hx(),A.pointer.y-hy())<A.min()*0.3;
    S.target=S.wasNear?n:Math.max(0,n+(Math.random()<0.5?-1:1)*(1+((Math.random()*2)|0)));
    if(!S.wasNear&&Math.random()<0.25)S.target=n; };
  return {
    update(dt){ S.t+=dt;
      if(S.t>45) A.confess('klughans');
      if(S.phase==='tap'){ S.tapT+=dt;
        if(S.tapT>0.55){ S.tapT=0; S.taps++;
          A.chime(340+S.taps*12,0.08,0.04);
          if(S.taps>=S.target){ S.phase='done'; S.doneT=0;
            if(S.wasNear){ S.nearT++; if(S.taps===S.q.n)S.nearR++; }
            else { S.farT++; if(S.taps===S.q.n)S.farR++; } } } }
      else if(S.phase==='done'){ S.doneT+=dt; if(S.doneT>1.6)S.phase='idle'; } },
    down(x,y){ if(S.phase==='idle') newQ(); },
    draw(g){ A.exBG(g,'#b39bff');
      if(S.q){ A.text(g,A.tr('klughans.q'),A.W*0.71,Math.max(90,A.H*0.13),0.016,600);
        for(const s of S.q.shapes)
          A.drawShape(g,s.sh,s.x,s.y+Math.sin(S.t*1.4+s.ph)*4,s.r,A.COLORS[s.sh],0.85); }
      const X=hx(),Y=hy(),u=A.min()*0.00095;
      g.save(); g.translate(X,Y); g.rotate(Math.sin(S.t*1.1)*0.02);
      g.fillStyle='rgba(8,11,20,0.94)'; g.strokeStyle='rgba(255,215,107,0.75)'; g.lineWidth=1.5;
      g.beginPath();
      g.moveTo(-42*u,110*u);
      g.quadraticCurveTo(-58*u,20*u,-30*u,-42*u);
      g.quadraticCurveTo(-22*u,-72*u,10*u,-80*u);
      g.quadraticCurveTo(36*u,-86*u,42*u,-64*u);
      g.quadraticCurveTo(46*u,-52*u,32*u,-46*u);
      g.quadraticCurveTo(10*u,-42*u,4*u,-20*u);
      g.quadraticCurveTo(32*u,40*u,42*u,110*u);
      g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(8*u,-74*u); g.lineTo(16*u,-100*u); g.lineTo(24*u,-72*u); g.closePath(); g.fill(); g.stroke();
      g.fillStyle='rgba(255,215,107,0.9)'; g.beginPath(); g.arc(16*u,-58*u,4.5*u,0,7); g.fill();
      g.restore();
      for(let i=0;i<S.taps&&i<24;i++){
        g.fillStyle='rgba(255,215,107,0.85)';
        g.beginPath(); g.arc(X-42+(i%12)*8,Y-A.min()*0.15-((i/12)|0)*11,2.6,0,7); g.fill(); }
      if(S.phase==='done'&&S.q){
        A.mfont(g,0.03,700);
        g.fillStyle=S.taps===S.q.n?'rgba(123,255,195,0.9)':'rgba(255,107,107,0.85)';
        g.textAlign='center'; g.fillText(''+S.taps,X,Y+A.min()*0.1); }
      A.head(g,A.tr('klughans.head',S.nearR,S.nearT,S.farR,S.farT));
      A.foot(g,S.phase==='idle'?A.tr('klughans.foot.idle'):A.tr('klughans.foot'));
      this.hint={x:X,y:Y,r:A.min()*0.09}; } };
}};

/* ---------- IV.2 · THE ATTRACTOR ---------- */
A.EX.attractor={brief:{de:'Was du ansiehst, wird zu dem, was um dich kreist.',en:'What you watch becomes what orbits you.'}, create(){
  const S={well:{x:A.W/2,y:A.H/2},parts:[],reps:[],t:0};
  for(let i=0;i<260;i++){ const a=Math.random()*6.3, d=A.min()*(0.1+Math.random()*0.3);
    S.parts.push({x:A.W/2+Math.cos(a)*d,y:A.H/2+Math.sin(a)*d,
      vx:-Math.sin(a)*70,vy:Math.cos(a)*70}); }
  return {
    update(dt){ S.t+=dt;
      if(S.t>40) A.confess('attractor');
      S.well.x+=(A.pointer.x-S.well.x)*Math.min(1,dt*0.9);
      S.well.y+=(A.pointer.y-S.well.y)*Math.min(1,dt*0.9);
      for(const r of S.reps) r.t+=dt;
      S.reps=S.reps.filter(r=>r.t<6);
      for(const p of S.parts){ const dx=S.well.x-p.x, dy=S.well.y-p.y;
        p.vx+=dx*0.9*dt-dy*0.45*dt; p.vy+=dy*0.9*dt+dx*0.45*dt;
        for(const r of S.reps){ const rx=p.x-r.x, ry=p.y-r.y, d2=Math.hypot(rx,ry);
          if(d2<A.min()*0.16&&d2>1){ const f=(1-d2/(A.min()*0.16))*900*dt;
            p.vx+=rx/d2*f; p.vy+=ry/d2*f; } }
        const dmp=Math.max(0,1-0.5*dt); p.vx*=dmp; p.vy*=dmp;
        const sp=Math.hypot(p.vx,p.vy); if(sp>300){p.vx*=300/sp;p.vy*=300/sp;}
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        if(Math.hypot(dx,dy)>A.min()*0.9){ const a=Math.random()*6.3;
          p.x=S.well.x+Math.cos(a)*A.min()*0.2; p.y=S.well.y+Math.sin(a)*A.min()*0.2;
          p.vx=-Math.sin(a)*80; p.vy=Math.cos(a)*80; } } },
    down(x,y){ if(S.reps.length<4){ S.reps.push({x,y,t:0}); A.chime(300,0.2,0.05); } },
    draw(g){ A.exBG(g,'#7bffc3');
      const gr=g.createRadialGradient(S.well.x,S.well.y,0,S.well.x,S.well.y,A.min()*0.12);
      gr.addColorStop(0,'rgba(123,255,195,0.18)'); gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr;
      g.fillRect(S.well.x-A.min()*0.12,S.well.y-A.min()*0.12,A.min()*0.24,A.min()*0.24);
      for(const r of S.reps){ const a=Math.max(0,1-r.t/6);
        g.strokeStyle=`rgba(255,107,107,${0.5*a})`; g.lineWidth=1;
        g.beginPath(); g.arc(r.x,r.y,A.min()*0.16*(0.9+0.1*Math.sin(A.t*3)),0,7); g.stroke();
        g.fillStyle=`rgba(255,107,107,${0.7*a})`; g.beginPath(); g.arc(r.x,r.y,3,0,7); g.fill(); }
      for(const p of S.parts){ const sp=Math.hypot(p.vx,p.vy);
        g.fillStyle=`rgba(200,255,230,${0.25+Math.min(0.65,sp/320)})`;
        g.fillRect(p.x,p.y,1.6,1.6); }
      const pw=Math.min(120,A.min()*0.2), ph2=pw*0.66, px0=14, py0=84;
      g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; g.strokeRect(px0,py0,pw,ph2);
      g.fillStyle='rgba(200,255,230,0.5)';
      for(let i=0;i<S.parts.length;i+=9){ const p=S.parts[i];
        const x=px0+((p.x/A.W)*0.9+0.05)*pw;
        const y=py0+ph2*0.5-(p.vx/300)*ph2*0.45;
        g.fillRect(x,y,1.5,1.5); }
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='left';
      g.fillText(A.tr('attractor.phase'),px0,py0+ph2+13);
      A.foot(g,A.tr('attractor.foot')); } };
}};

/* ---------- IV.3 · THE LORENZ SYSTEM ---------- */
A.EX.lorenz={brief:{de:'Deine zwei stärksten Eindrücke setzen das Wetter. Ziehen, um zu drehen.',en:'Your two strongest impressions set the weather. Drag to turn it.'}, create(){
  const t2=A.pool.top2();
  const rho=18+t2[0]*16, sig=7+t2[1]*6, beta=8/3;
  let x=0.1,y=0,z=0, x2=0.101,y2=0,z2=0;
  const S={th:0,pitch:0.35,acc:0,trail:[],trail2:[],div:0,t:0};
  const sc=()=>A.min()*0.045;
  const proj=(px,py,pz)=>{ const c=Math.cos(S.th),s=Math.sin(S.th);
    const xr=px*c-py*s, yr=px*s+py*c;
    const y3=yr*Math.cos(S.pitch)-(pz-25)*Math.sin(S.pitch);
    return {x:A.W/2+xr*sc(), y:A.H*0.5-y3*sc()*1.15}; };
  return {
    update(dt){ S.t+=dt; S.acc+=dt*1.68; let n=0;
      if(S.t>40) A.confess('lorenz');
      while(S.acc>=0.004&&n<80){ S.acc-=0.004; n++;
        const h=0.004;
        let dx=sig*(y-x), dy=x*(rho-z)-y, dz=x*y-beta*z;
        x+=h*dx; y+=h*dy; z+=h*dz;
        dx=sig*(y2-x2); dy=x2*(rho-z2)-y2; dz=x2*y2-beta*z2;
        x2+=h*dx; y2+=h*dy; z2+=h*dz; }
      S.trail.push({x,y,z}); if(S.trail.length>700)S.trail.shift();
      S.trail2.push({x:x2,y:y2,z:z2}); if(S.trail2.length>700)S.trail2.shift();
      S.div=Math.hypot(x-x2,y-y2,z-z2); },
    down(x,y){ S.drag={x,y}; },
    move(x,y){ if(!S.drag) return;
      S.th+=(x-S.drag.x)*0.006;
      S.pitch=Math.max(-1.1,Math.min(1.1,S.pitch+(y-S.drag.y)*0.004));
      S.drag={x,y}; },
    up(){ S.drag=null; },
    draw(g){ A.exBG(g,'#7bffc3');
      for(let i=1;i<S.trail2.length;i++){ const a=i/S.trail2.length;
        const p=proj(S.trail2[i].x,S.trail2[i].y,S.trail2[i].z);
        const q=proj(S.trail2[i-1].x,S.trail2[i-1].y,S.trail2[i-1].z);
        g.strokeStyle=`rgba(255,143,107,${a*0.3})`; g.lineWidth=0.8;
        g.beginPath(); g.moveTo(q.x,q.y); g.lineTo(p.x,p.y); g.stroke(); }
      for(let i=1;i<S.trail.length;i++){ const a=i/S.trail.length;
        const p=proj(S.trail[i].x,S.trail[i].y,S.trail[i].z);
        const q=proj(S.trail[i-1].x,S.trail[i-1].y,S.trail[i-1].z);
        g.strokeStyle=`rgba(123,255,195,${a*0.75})`; g.lineWidth=0.8+a*1.8;
        g.beginPath(); g.moveTo(q.x,q.y); g.lineTo(p.x,p.y); g.stroke(); }
      const p=proj(x,y,z);
      g.fillStyle='#dfffee'; g.beginPath(); g.arc(p.x,p.y,3,0,7); g.fill();
      const p2=proj(x2,y2,z2);
      g.fillStyle='rgba(255,143,107,0.8)'; g.beginPath(); g.arc(p2.x,p2.y,2,0,7); g.fill();
      A.head(g,A.tr('lorenz.head',A.fmtN(sig,1),A.fmtN(rho,1),A.fmtN(S.div,2)));
      A.foot(g,A.tr('lorenz.foot')); } };
}};

/* ---------- IV.5 · THE BUTTERFLY EFFECT (fixed: one shared kick
   stream; the hexagon now carries a real field, so divergence
   genuinely originates from the single difference) ---------- */
A.EX.butterfly={brief:{de:'Ein Blick, anderes Wetter.',en:'One glance, different weather.'}, create(){
  const S={v:null,A:null,B:null,div:0,t:0,kt:0,hist:[],pt:0};
  A.choice(A.tr('butterfly.q'),[A.tr('butterfly.add'),A.tr('butterfly.leave')])
  .then(i=>{ S.v=(i===0);
    const mk=seed=>{ const r=A.mulberry32(seed);
      return Array.from({length:90},()=>({x:r()*A.W,y:r()*A.H,sh:A.SHAPES[(r()*7)|0]})); };
    S.A=mk(2024); S.B=mk(2024);
    if(S.v){ S.A[0].sh='hex'; A.pool.absorb('hex',false); } else S.B[0].sh='hex';
    S.kick=A.mulberry32(77); });
  const flow=(p,dt,hex)=>{ p.x+=(Math.sin(p.y*0.012+S.t*0.6)*46+Math.sin((p.x+p.y)*0.007)*30)*dt;
    p.y+=(Math.cos(p.x*0.011+S.t*0.5)*46+Math.sin(p.y*0.02)*26)*dt;
    if(hex){ const dx=p.x-hex.x, dy=p.y-hex.y, d=Math.hypot(dx,dy), R=A.min()*0.28;
      if(d<R&&d>1){ const f=(1-d/R)*30*dt; p.x+=dx/d*f; p.y+=dy/d*f; } }
    if(p.x<-20)p.x=A.W+18; if(p.x>A.W+20)p.x=-18;
    if(p.y<-20)p.y=A.H+18; if(p.y>A.H+20)p.y=-18; };
  return {
    update(dt){ S.t+=dt; if(!S.A) return;
      if(S.t>30) A.confess('butterfly');
      const hexA=S.v?S.A[0]:null, hexB=S.v?null:S.B[0];
      for(let i=0;i<S.A.length;i++){ flow(S.A[i],dt,hexA); flow(S.B[i],dt,hexB); }
      S.kt+=dt;
      if(S.kt>0.35){ S.kt=0;
        for(let i=0;i<S.A.length;i++){
          const kx=(S.kick()-0.5)*14, ky=(S.kick()-0.5)*14;
          S.A[i].x+=kx; S.A[i].y+=ky; S.B[i].x+=kx; S.B[i].y+=ky; } }
      let d=0; for(let i=0;i<S.A.length;i++)
        d+=Math.hypot(S.A[i].x-S.B[i].x,S.A[i].y-S.B[i].y);
      S.div=d/S.A.length;
      S.pt+=dt; if(S.pt>0.25){ S.pt=0; S.hist.push(S.div); if(S.hist.length>160)S.hist.shift(); } },
    draw(g){ A.exBG(g,'#7bffc3');
      if(!S.A){ A.head(g,A.tr('butterfly.wait')); return; }
      for(const p of S.B) A.drawShape(g,p.sh,p.x,p.y,3,'rgba(179,155,255,1)',0.16);
      for(const p of S.A) A.drawShape(g,p.sh,p.x,p.y,3,A.COLORS[p.sh],0.8);
      const hex=S.v?S.A[0]:S.B[0];
      if(hex){ g.strokeStyle='rgba(255,215,107,0.8)'; g.lineWidth=1.5;
        g.beginPath(); g.arc(hex.x,hex.y,9,0,7); g.stroke(); }
      if(S.hist.length>1){
        const pw=Math.min(170,A.min()*0.28), ph2=Math.min(76,A.min()*0.14);
        const px0=14, py0=A.H-ph2-Math.max(52,A.min()*0.12);
        g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; g.strokeRect(px0,py0,pw,ph2);
        const mh=Math.max(1,Math.max.apply(null,S.hist));
        g.strokeStyle='rgba(179,155,255,0.7)'; g.beginPath();
        S.hist.forEach((v,i)=>{ const X=px0+i/(S.hist.length-1)*pw, Y=py0+ph2-(v/mh)*ph2*0.92;
          i?g.lineTo(X,Y):g.moveTo(X,Y); });
        g.stroke();
        A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='left';
        g.fillText(A.tr('butterfly.graph'),px0+4,py0-6); }
      A.head(g,A.tr('butterfly.head',A.fmt(S.div)));
      A.foot(g,S.v?A.tr('butterfly.foot.v'):A.tr('butterfly.foot.n')); } };
}};

/* ---------- V.2 · THE BIRTHDAY PARADOX (numbers hidden during the bet) ---------- */
A.EX.birthday={brief:{de:'23 Seelen. 365 Tage. Wette.',en:'23 souls. 365 days. Bet.'}, create(){
  const PC=[]; { let q=1; for(let n=1;n<=60;n++){ q*=(366-n)/365; PC.push(1-q); } }
  const S={days:[],phase:'bet',rounds:0,matches:0,right:0,pair:null,rt:0};
  const findPair=()=>{ for(let i=0;i<23;i++) for(let j=i+1;j<23;j++)
    if(S.days[i]===S.days[j]) return [i,j]; return null; };
  const newRoom=()=>{ const r=A.mulberry32((Math.random()*1e9)|0);
    S.days=Array.from({length:23},()=>1+((r()*365)|0));
    S.pair=null; S.phase='bet'; S.rt=0;
    A.choice(A.tr('birthday.q'),[A.tr('birthday.match'),A.tr('birthday.nomatch')]).then(i=>{
      S.phase='reveal'; S.pair=findPair(); const has=!!S.pair;
      S.rounds++; if(has)S.matches++;
      if((i===0)===has){ S.right++;
        A.pool.absorb(A.pool.dominant()||'circle',true); } }); };
  newRoom();
  const layout=()=>{ const cols=A.W>A.H?6:5, rows=Math.ceil(23/cols);
    const cw=Math.min(A.W*0.9/cols,A.min()*0.18), ch=Math.min(A.H*0.5/rows,A.min()*0.16);
    return {cols,x0:A.W/2-cw*cols/2,y0:A.H*0.2,cw,ch}; };
  return {
    update(dt){ S.rt+=dt; },
    down(){ if(S.phase==='reveal'&&S.rt>2.2) newRoom(); },
    draw(g){ A.exBG(g,'#ff8f6b');
      const {cols,x0,y0,cw,ch}=layout(); const P=[];
      S.days.forEach((d,i)=>{
        const k=Math.min(1,Math.max(0,(S.rt-i*0.05)*3)); const e=k*k*(3-2*k);
        const cx=x0+(i%cols)*cw+cw/2, cy=y0+((i/cols)|0)*ch+ch/2;
        P[i]={x:cx,y:cy};
        const isPair=S.pair&&(S.pair[0]===i||S.pair[1]===i);
        g.fillStyle=isPair?'#ffd76b':(S.phase==='reveal'?'rgba(223,230,243,0.35)':'rgba(223,230,243,0.7)');
        g.globalAlpha=e;
        g.beginPath(); g.arc(cx,cy,Math.max(5,A.min()*0.011)*e,0,7); g.fill();
        if(S.phase==='reveal'){ A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='center';
          g.fillText(d,cx,cy+Math.max(14,A.min()*0.03)); }
        g.globalAlpha=1;
        if(isPair&&e>0.9){ g.strokeStyle='rgba(255,215,107,0.6)'; g.lineWidth=1.5;
          g.beginPath(); g.arc(cx,cy,Math.max(9,A.min()*0.02),0,7); g.stroke(); } });
      if(S.pair&&S.rt>1.6){ g.strokeStyle='rgba(255,215,107,0.7)'; g.lineWidth=1.5;
        g.beginPath(); g.moveTo(P[S.pair[0]].x,P[S.pair[0]].y);
        g.lineTo(P[S.pair[1]].x,P[S.pair[1]].y); g.stroke(); }
      const gw=Math.min(150,A.min()*0.26), gh=Math.min(90,A.min()*0.16);
      const gx=14, gy=A.H-gh-Math.max(58,A.min()*0.13);
      g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; g.strokeRect(gx,gy,gw,gh);
      g.strokeStyle='rgba(255,215,107,0.35)'; g.setLineDash([3,3]);
      g.beginPath(); g.moveTo(gx,gy+gh*0.5); g.lineTo(gx+gw,gy+gh*0.5); g.stroke(); g.setLineDash([]);
      g.strokeStyle='rgba(223,230,243,0.5)'; g.beginPath();
      PC.forEach((p,i)=>{ const X=gx+i/(PC.length-1)*gw, Y=gy+gh-p*gh;
        i?g.lineTo(X,Y):g.moveTo(X,Y); }); g.stroke();
      const mx=gx+22/(PC.length-1)*gw, my=gy+gh-PC[22]*gh;
      g.fillStyle='#ffd76b'; g.beginPath(); g.arc(mx,my,3,0,7); g.fill();
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.45)'; g.textAlign='left';
      g.fillText(A.tr('birthday.graph'),gx+4,gy-6);
      g.fillText('23',mx-6,my-8);
      const pct=S.rounds?A.fmtPct(Math.round(S.matches/S.rounds*100),0):'0 %';
      A.head(g,S.phase==='bet'?A.tr('birthday.head.bet'):(S.pair?A.tr('birthday.head.yes'):A.tr('birthday.head.no')));
      A.text(g,A.tr('birthday.stats',S.rounds,S.matches,pct,S.right),A.W/2,A.H*0.8,0.016);
      A.text(g,A.tr('birthday.formula'),A.W/2,A.H*0.8+18,0.016);
      if(S.phase==='reveal') A.foot(g,A.tr('birthday.foot')); } };
}};

/* ---------- V.3 · RAMSEY THEORY ---------- */
A.EX.ramsey={brief:{de:'Finde drei, die sich alle verbinden — oder drei fremde.',en:'Find three who all link — or three mutual strangers.'}, create(){
  const S={edges:{},sel:[],tried:1,glow:null,shake:0,mode:'six',five:null,fiveShown:false};
  const nodes=()=>{ const n=S.mode==='five'?5:6; const R=A.min()*0.27;
    return Array.from({length:n},(_,i)=>({x:A.W/2+Math.cos(-Math.PI/2+i/n*6.283)*R,
      y:A.H*0.44+Math.sin(-Math.PI/2+i/n*6.283)*R})); };
  const shuffle=(count=true)=>{ S.edges={};
    for(let i=0;i<6;i++) for(let j=i+1;j<6;j++) S.edges[i+'-'+j]=Math.random()<0.5?0:1;
    S.sel=[]; S.glow=null; if(count)S.tried++; };
  const fiveEdges=()=>{ const E={};
    for(let i=0;i<5;i++) for(let j=i+1;j<5;j++){
      const ring=(j-i===1)||(j-i===4); E[i+'-'+j]=ring?0:1; } return E; };
  const ec=(i,j)=>S.edges[Math.min(i,j)+'-'+Math.max(i,j)];
  const findAll=()=>{ const out=[];
    for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c2=b+1;c2<6;c2++)
      if(ec(a,b)===ec(b,c2)&&ec(b,c2)===ec(a,c2)) out.push({tri:[a,b,c2],col:ec(a,b)});
    return out; };
  shuffle(false);
  return {
    update(dt){ S.shake=Math.max(0,S.shake-dt*3); },
    down(x,y){
      const N=nodes();
      const by2=A.H-A.min()*0.1, bw2=A.min()*0.21, bh2=A.min()*0.07;
      const b1x=A.W/2-bw2-8, b2x=A.W/2+8;
      if(y>by2-bh2/2&&y<by2+bh2/2){
        if(x>b1x&&x<b1x+bw2){
          if(S.mode==='six') shuffle();
          else { S.mode='six'; S.sel=[]; S.glow=null; }
          return; }
        if(x>b2x&&x<b2x+bw2){
          if(S.mode==='six'){ S.mode='five'; S.five={E:fiveEdges()}; S.sel=[]; S.glow=null; }
          return; } }
      const n=S.mode==='five'?5:6;
      for(let i=0;i<n;i++){ if(Math.hypot(x-N[i].x,y-N[i].y)<A.min()*0.05*A.hs()){
        const ix=S.sel.indexOf(i); if(ix>=0)S.sel.splice(ix,1); else S.sel.push(i);
        if(S.sel.length===3){ const [a,b,c2]=S.sel; S.sel=[];
          if(S.mode==='five'){
            if(S.fiveShown){ S.shake=1; return; }
            S.fiveShown=true; S.shake=1;
            A.page(A.tr('ramsey.five'),{ok:A.tr('ramsey.five.ok')});
            return; }
          if(ec(a,b)===ec(b,c2)&&ec(b,c2)===ec(a,c2)){
            S.glow=findAll(); A.chime(700,0.4,0.1);
            const kind=ec(a,b)===0?A.tr('ramsey.friends'):A.tr('ramsey.strangers');
            A.page(A.tr('ramsey.page',kind,S.tried),{ok:A.tr('ramsey.page.ok')}).then(()=>shuffle());
          } else S.shake=1; }
        return; } } },
    draw(g){ A.exBG(g,'#ff8f6b');
      const N=nodes(); const sk=S.shake*Math.sin(A.t*40)*6;
      g.save(); g.translate(sk,0);
      const n=S.mode==='five'?5:6;
      const E=S.mode==='five'?S.five.E:S.edges;
      for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){
        g.strokeStyle=E[i+'-'+j]===0?'rgba(255,143,107,0.55)':'rgba(127,212,255,0.55)';
        g.lineWidth=1.5; g.beginPath(); g.moveTo(N[i].x,N[i].y);
        g.lineTo(N[j].x,N[j].y); g.stroke(); }
      if(S.glow){ for(const t of S.glow){ const [a,b,c2]=t.tri;
        const col=t.col===0?'rgba(255,143,107,':'rgba(127,212,255,';
        g.fillStyle=col+'0.10)'; g.strokeStyle=col+'0.85)'; g.lineWidth=1.5;
        g.beginPath(); g.moveTo(N[a].x,N[a].y); g.lineTo(N[b].x,N[b].y);
        g.lineTo(N[c2].x,N[c2].y); g.closePath(); g.fill(); g.stroke(); } }
      N.forEach((nd,i)=>{ g.fillStyle='#0b0f1a';
        g.beginPath(); g.arc(nd.x,nd.y,A.min()*0.032,0,7); g.fill();
        g.strokeStyle=S.sel.includes(i)?'#ffd76b':'rgba(255,255,255,0.4)';
        g.lineWidth=S.sel.includes(i)?2:1; g.stroke();
        A.mfont(g,0.018,700); g.fillStyle='rgba(255,255,255,0.8)'; g.textAlign='center';
        g.fillText(i+1,nd.x,nd.y+4); });
      g.restore();
      const by2=A.H-A.min()*0.1, bw2=A.min()*0.21, bh2=A.min()*0.07;
      const b1x=A.W/2-bw2-8, b2x=A.W/2+8;
      g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=1;
      g.strokeRect(b1x,by2-bh2/2,bw2,bh2); g.strokeRect(b2x,by2-bh2/2,bw2,bh2);
      A.text(g,S.mode==='six'?A.tr('ramsey.reshuffle'):A.tr('ramsey.back'),b1x+bw2/2,by2+4,0.014);
      A.text(g,S.mode==='six'?A.tr('ramsey.tryfive'):A.tr('ramsey.fivetoo'),b2x+bw2/2,by2+4,0.014);
      A.head(g,S.mode==='five'?A.tr('ramsey.head.five'):A.tr('ramsey.head.six',S.tried));
      A.foot(g,A.tr('ramsey.foot'));
      this.hint={x:N[0].x,y:N[0].y,r:A.min()*0.05}; } };
}};

/* ---------- V.7 · THE LAW OF LARGE NUMBERS ---------- */
A.EX.boss={brief:{de:'Dieser Boss ist nicht zu besiegen. Jedes Muster, das du findest, füttert ihn.',en:'This boss cannot be defeated. Every pattern you find feeds it.'}, create(){
  const S={ev:0,found:0,hp:0,motifs:[],sp:0,done:false,pulse:0,mc:{},n:0,fh:[],ft:0};
  const topShape=()=>{ let b=null,bv=-1;
    for(const k in S.mc) if(S.mc[k]>bv){bv=S.mc[k];b=k;} return b; };
  return {
    update(dt){ S.ev+=dt*90; A.stats.events+=dt*9;
      S.hp=Math.min(1,S.ev/10000); S.pulse=Math.max(0,S.pulse-dt*2); S.sp+=dt;
      if(S.sp>1.1){ S.sp=0;
        const shape=A.SHAPES[(Math.random()*7)|0];
        S.mc[shape]=(S.mc[shape]||0)+1; S.n++;
        S.motifs.push({shape,x:Math.random()*A.W,y:-20,
          vx:(Math.random()-0.5)*30,vy:40+Math.random()*50,r:A.min()*0.02}); }
      for(const m of S.motifs){m.x+=m.vx*dt;m.y+=m.vy*dt;}
      S.motifs=S.motifs.filter(m=>m.y<A.H+30);
      S.ft+=dt;
      if(S.ft>0.5&&S.n>0){ S.ft=0; const ts=topShape();
        S.fh.push(S.mc[ts]/S.n); if(S.fh.length>140)S.fh.shift(); }
      if(S.hp>=1&&!S.done){ S.done=true; A.chime(220,1.2,0.15);
        A.page(A.tr('boss.page',S.found),{ok:A.tr('boss.page.ok')}); } },
    down(x,y){ for(const m of S.motifs){
      if(Math.hypot(x-m.x,y-m.y)<m.r*1.8*A.hs()){
        S.motifs=S.motifs.filter(o=>o!==m); S.found++; S.ev+=40;
        A.stats.events+=40; S.pulse=1; A.chime(880,0.12,0.05);
        A.pool.absorb(m.shape,true);
        A.spawnBurst(m.x,m.y,A.COLORS[m.shape]);
        return; } } },
    draw(g){ A.exBG(g,'#ff8f6b');
      const cx=A.W/2, cy=A.H*0.34, R=A.min()*0.12;
      const gr=g.createRadialGradient(cx,cy,0,cx,cy,R*2.2);
      gr.addColorStop(0,'rgba(255,143,107,0.12)'); gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr; g.fillRect(cx-R*2.2,cy-R*2.2,R*4.4,R*4.4);
      g.strokeStyle='rgba(255,143,107,0.7)'; g.lineWidth=2;
      g.beginPath(); g.arc(cx,cy,R,0,7); g.stroke();
      g.strokeStyle='#ff8f6b'; g.lineWidth=Math.max(3,A.min()*0.012);
      g.beginPath(); g.arc(cx,cy,R*1.25,-Math.PI/2,-Math.PI/2+S.hp*6.283); g.stroke();
      if(S.pulse>0){ g.strokeStyle=`rgba(255,143,107,${S.pulse*0.6})`; g.lineWidth=2;
        g.beginPath(); g.arc(cx,cy,R*(1.3+(1-S.pulse)*0.6),0,7); g.stroke(); }
      A.mfont(g,0.045,700); g.fillStyle='rgba(255,143,107,0.9)'; g.textAlign='center';
      g.fillText(A.fmt(S.ev),cx,cy+R*0.18);
      A.text(g,A.tr('boss.title'),cx,cy+R*1.55,0.015);
      const ts=topShape();
      const gw=A.min()*0.4, gh2=34, gx=cx-gw/2, gy0=cy+R*1.8;
      g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; g.strokeRect(gx,gy0,gw,gh2);
      const yOf=f=>gy0+gh2-Math.min(1,f/0.25)*gh2;
      g.strokeStyle='rgba(255,215,107,0.5)'; g.setLineDash([3,3]);
      g.beginPath(); g.moveTo(gx,yOf(1/7)); g.lineTo(gx+gw,yOf(1/7)); g.stroke(); g.setLineDash([]);
      if(S.fh.length>1){ g.strokeStyle='rgba(223,230,243,0.7)'; g.beginPath();
        S.fh.forEach((f,i)=>{ const X=gx+i/(S.fh.length-1)*gw, Y=yOf(f);
          i?g.lineTo(X,Y):g.moveTo(X,Y); }); g.stroke(); }
      A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.45)'; g.textAlign='center';
      g.fillText(A.tr('boss.freq',ts?A.shapeName(ts):null),cx,gy0+gh2+14);
      for(const m of S.motifs) A.drawShape(g,m.shape,m.x,m.y,m.r,A.COLORS[m.shape],0.85);
      A.head(g,A.tr('boss.head',S.found));
      A.foot(g,A.tr('boss.foot')); } };
}};

/* ---------- V.9 · FALSIFICATION (new, Popper) ---------- */
A.EX.falsifikation={brief:{de:'Halte eine Regel gegen die Welt. Bestätigungen zählen nichts — eine Widerlegung genügt.',en:'Hold a rule against the world. Confirmations count for nothing — one refutation suffices.'}, create(){
  const S={items:[],sp:0,t:0,last:null,conf:0,refuted:0,missed:0,fa:0};
  return {
    update(dt){ S.t+=dt;
      if(S.t>40) A.confess('falsifikation');
      S.sp+=dt;
      if(S.sp>0.9){ S.sp=0;
        let sh,viol=false;
        if(S.last==='triangle'&&Math.random()<0.18){
          do{ sh=A.SHAPES[(Math.random()*7)|0]; }while(sh==='circle'||sh==='triangle');
          viol=true;
        } else {
          sh=S.last==='triangle'?'circle':A.SHAPES[(Math.random()*7)|0];
        }
        if(S.last==='triangle'&&!viol)S.conf++;
        S.last=sh;
        S.items.push({sh,viol,x:A.W*(0.08+Math.random()*0.84),y:-24,
          vy:A.min()*(0.1+Math.random()*0.06),r:A.min()*0.02,ph:Math.random()*6.3}); }
      for(const it of S.items)it.y+=it.vy*dt;
      for(const it of S.items)if(it.y>A.H+40&&it.viol){S.missed++;A.overload=Math.min(1,A.overload+0.01);}
      S.items=S.items.filter(it=>it.y<A.H+40);
      if(S.refuted>=3&&!A.flags.falsifikation_done){A.flags.falsifikation_done=true;A.save();
        A.page(A.tr('falsifikation.page'),{ok:A.tr('falsifikation.page.ok')});} },
    down(x,y){ for(const it of S.items){
      if(Math.hypot(x-it.x,y-it.y)<it.r*2*A.hs()){
        S.items=S.items.filter(o=>o!==it);
        if(it.viol){S.refuted++;A.chime(700,0.3,0.09);A.spawnBurst(it.x,it.y,'#ffd76b',10);
          A.overload=Math.max(0,A.overload-0.05);}
        else {S.fa++;A.chime(220,0.12,0.05);}
        return; } } },
    draw(g){ A.exBG(g,'#ff8f6b');
      for(const it of S.items)
        A.drawShape(g,it.sh,it.x,it.y,it.r,A.COLORS[it.sh],0.85,A.t*0.4+it.ph);
      A.head(g,A.tr('falsifikation.head',S.refuted,S.missed,S.conf));
      A.text(g,A.tr('falsifikation.rule'),A.W/2,Math.max(92,A.H*0.13),0.014,600);
      A.foot(g,A.tr('falsifikation.foot'));
      if(S.items.length) this.hint={x:S.items[0].x,y:S.items[0].y,r:S.items[0].r*2}; } };
}};

/* ---------- VI.1 · EMERGENCE ---------- */
A.EX.emergence={brief:{de:'Berühre die Fragmente. Bedeutung wird versammelt, nicht gefunden.',en:'Touch the fragments. Meaning is assembled, not found.'}, create(){
  const words=A.settings.lang==='de'?
    ['Der','Physiker','träumt','von','Mandalas.','Der','Psychologe','träumt','vom','Phasenraum.','— J. & P.']:
    ['The','physicist','dreams','of','mandalas.','The','psychologist','dreams','of','phase','space.','— J. & P.'];
  const S={shards:[],done:false,hintPos:null};
  const minD=A.min()*0.105, placed=[];
  const scatter=(s)=>{ let x=s.x,y=s.y;
    for(let tr=0;tr<60;tr++){
      x=A.W*(0.06+Math.random()*0.88); y=A.H*(0.16+Math.random()*0.62);
      if(placed.every(p=>Math.hypot(p.x-x,p.y-y)>minD)) break; }
    s.x=x; s.y=y; };
  words.forEach((w,i)=>{
    const s={w,i,x:A.W*0.5,y:A.H*0.5,vx:(Math.random()-0.5)*24,vy:(Math.random()-0.5)*24,got:false,
      verts:Array.from({length:8},(_,k)=>{ const a=k/8*6.283;
        const rr=0.72+Math.random()*0.5; return [Math.cos(a)*rr,Math.sin(a)*rr]; })};
    scatter(s); placed.push({x:s.x,y:s.y});
    S.shards.push(s);
  });
  return {
    resize(){ placed.length=0;
      for(const s of S.shards){ if(s.got){placed.push({x:s.x,y:s.y});continue;} scatter(s); placed.push({x:s.x,y:s.y}); } },
    update(dt){ let all=true;
      for(const s of S.shards){ if(s.got) continue; all=false;
        s.x+=s.vx*dt; s.y+=s.vy*dt;
        if(s.x<0||s.x>A.W)s.vx*=-1; if(s.y<0||s.y>A.H)s.vy*=-1; }
      for(let i=0;i<S.shards.length;i++) for(let j=i+1;j<S.shards.length;j++){
        const a=S.shards[i], b=S.shards[j]; if(a.got||b.got) continue;
        const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy);
        if(d<A.min()*0.16&&d>1){ const f=14*dt/d;
          a.vx+=dx*f; a.vy+=dy*f; b.vx-=dx*f; b.vy-=dy*f; } }
      for(const s of S.shards){ if(s.got)continue;
        const sp=Math.hypot(s.vx,s.vy); if(sp>60){s.vx*=60/sp;s.vy*=60/sp;} }
      let best=null,bd=1e9;
      for(const s of S.shards){ if(s.got) continue;
        const d=Math.hypot(A.pointer.x-s.x,A.pointer.y-s.y);
        if(d<bd){bd=d;best=s;}
        if(d<A.min()*0.06){ s.got=true; A.chime(460+s.i*28,0.2,0.04);
          A.spawnBurst(s.x,s.y,'#ff7bd0'); } }
      S.hintPos=best?{x:best.x,y:best.y,r:A.min()*0.05}:null;
      if(all&&!S.done){ S.done=true; A.chime(700,0.6,0.1);
        A.page(`<div class="letter">${A.tr('emergence.letter')}</div><div style="text-align:right;color:var(--dim);margin-top:14px;font-family:Georgia,serif;font-style:italic">— J. &amp; P.</div>`,{ok:A.tr('emergence.ok')}); } },
    draw(g){ A.exBG(g,'#ff7bd0'); const r=A.min()*0.032;
      g.font=`italic ${Math.max(11,A.min()*0.021).toFixed(1)}px Georgia,serif`;
      g.textAlign='center'; g.fillStyle='rgba(233,237,247,0.75)';
      g.fillText(S.shards.map(s=>s.got?s.w:'———').join(' '),A.W/2,Math.max(88,A.H*0.13),A.W*0.9);
      for(const s of S.shards){ if(s.got) continue;
        g.beginPath();
        s.verts.forEach(([vx,vy],k)=>{ const px=s.x+vx*r, py=s.y+vy*r;
          k?g.lineTo(px,py):g.moveTo(px,py); });
        g.closePath(); g.fillStyle='rgba(14,19,34,0.9)'; g.fill();
        g.strokeStyle='rgba(255,255,255,0.22)'; g.lineWidth=1; g.stroke();
        A.font(g,0.017); g.fillStyle='rgba(223,230,243,0.85)';
        g.textAlign='center'; g.fillText(s.w,s.x,s.y+4); }
      A.head(g,A.tr('emergence.head',S.shards.filter(s=>s.got).length,S.shards.length));
      A.foot(g,A.tr('emergence.foot'));
      if(S.hintPos) this.hint=S.hintPos; } };
}};

/* ---------- VI.4 · THE MIRROR ---------- */
A.EX.mirror={brief:{de:'Ein Brief kommt an. Er kennt deine Daten.',en:'A letter arrives. It knows your data.'}, create(){
  const S={read:false,t:0,words:[]};
  const dom=A.pool.dominant()||'circle'; const f=A.pool.frag(dom);
  const unv=A.CONST.filter(c=>!c.stars.some(s=>A.visited[s.key]))
    .map(c=>A.nm(c.acc));
  const rate=A.stats.events/Math.max(60,A.stats.played);
  const due=Math.max(1,Math.round((1e6-A.stats.events)/Math.max(0.05,rate)/86400));
  const res=A.stats.resonances;
  const letter=()=>`<div class="letter">${A.tr('mirror.l1',A.fmtDur(A.stats.played))}<br><br>`+
    A.tr('mirror.l2',f.exp,A.shapeName(dom),A.shapePron(dom),A.fmtN(f.w))+`<br><br>`+
    (res===0?A.tr('mirror.l3zero'):A.tr('mirror.l3',res))+`<br><br>`+
    (unv.length?A.tr('mirror.l4unv',unv.join(A.tr('route.nor'))):'')+
    (A.flags.east?A.tr('mirror.east.open'):A.tr('mirror.east.closed'))+`<br><br>`+
    (A.stats.calibration?A.tr('mirror.cal')+`<br><br>`:'')+
    A.tr('mirror.l5',A.fmt(A.stats.events),due)+`<br><br>${A.tr('mirror.sig')}</div>`;
  A.page(letter(),{ok:A.tr('fold')}).then(()=>{
    S.read=true; A.hintT=Math.max(A.hintT,6);
    A.choice(A.tr('mirror.q'),[A.tr('mirror.ack'),A.tr('mirror.seal')])
      .then(i=>{ if(i===0) A.showReceipt(A.ack(dom)); }); });
  ['watched','lingered','weighed','counted','sampled','dreamed','opened','acknowledged']
  .forEach(w=>S.words.push({w,x:Math.random()*A.W,y:Math.random()*A.H,
    vx:(Math.random()-0.5)*18,vy:(Math.random()-0.5)*18}));
  return {
    update(dt){ S.t+=dt;
      for(const w of S.words){ w.x+=w.vx*dt; w.y+=w.vy*dt;
        if(w.x<0||w.x>A.W)w.vx*=-1; if(w.y<0||w.y>A.H)w.vy*=-1; } },
    down(x,y){ if(!S.read) return;
      const bw=A.min()*0.4,bh=Math.max(32,A.min()*0.055),
        bx=A.W/2-bw/2,by=A.H-bh-Math.max(48,A.min()*0.09);
      if(x>bx&&x<bx+bw&&y>by&&y<by+bh) A.page(letter(),{ok:A.tr('fold')}); },
    draw(g){ A.exBG(g,'#ff7bd0');
      for(const w of S.words){ A.font(g,0.02);
        g.fillStyle='rgba(255,123,208,0.16)'; g.textAlign='center'; g.fillText(w.w,w.x,w.y); }
      if(S.read){ const cx=A.W/2, cy=A.H*0.45;
        g.save(); g.translate(cx,cy); g.rotate(S.t*0.12);
        for(let k=0;k<8;k++){ g.rotate(Math.PI/4);
          g.strokeStyle='rgba(255,123,208,0.3)'; g.lineWidth=1;
          g.beginPath(); g.ellipse(0,-A.min()*0.09,A.min()*0.018,A.min()*0.05,0,0,7); g.stroke(); }
        g.beginPath(); g.arc(0,0,A.min()*0.03,0,7);
        g.strokeStyle='rgba(255,123,208,0.4)'; g.stroke();
        g.strokeStyle='rgba(255,215,107,0.45)'; g.lineWidth=1; g.beginPath();
        let first=true;
        for(const r of A.route){ const s=A.starByKey[r.k]; if(!s) continue;
          const x=(s.nx-0.5)*A.min()*0.15, y=(s.ny-0.5)*A.min()*0.15;
          if(first){ g.moveTo(x,y); first=false; } else g.lineTo(x,y); }
        g.stroke(); g.restore();
        const bw=A.min()*0.4,bh=Math.max(32,A.min()*0.055),
          bx=A.W/2-bw/2,by=A.H-bh-Math.max(48,A.min()*0.09);
        g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=1; g.strokeRect(bx,by,bw,bh);
        A.text(g,A.tr('mirror.reread'),A.W/2,by+bh/2+4,0.015);
        A.foot(g,A.tr('mirror.foot'));
        this.hint={x:A.W/2,y:by+bh/2,r:bw*0.4}; } } };
}};

/* ---------- VII.2 · THE FREQUENCY ILLUSION ---------- */
A.EX.freq={brief:{de:'Sieh der Welt zu. Das ist alles.',en:'Watch the world. That is all.'}, create(){
  const S={t:0,shapes:[],sp:0,amp:false,exp:0,firstT:0,dwell:0,
    noticed:false,bloom:null,bt:0,seedDone:false,wBefore:0,hexTimes:[],timer:null};
  return {
    destroy(){ if(S.timer)clearTimeout(S.timer); },
    update(dt){ S.t+=dt;
      if(!S.seedDone&&S.t>2.5){ S.seedDone=true;
        const top=Math.random()<0.5;
        S.shapes.push({shape:'hex',x:A.W*(0.15+Math.random()*0.7),
          y:top?A.H*0.08:A.H*0.92,r:A.min()*0.026,
          vx:(Math.random()-0.5)*12,vy:top?9:-9,rot:0,vr:0.15});
        S.exp=1; S.firstT=S.t; S.hexTimes.push(S.t); A.pool.absorb('hex',false); }
      S.sp+=dt;
      if(S.sp>1.6){ S.sp=0; let sh;
        if(S.amp&&Math.random()<0.6){ sh=A.pool.sample(); }
        else { do{ sh=A.SHAPES[(Math.random()*7)|0]; }while(sh==='hex'); }
        S.shapes.push({shape:sh,x:-30,y:A.H*(0.1+Math.random()*0.8),
          r:A.min()*0.024,vx:A.min()*(0.08+Math.random()*0.05),
          vy:(Math.random()-0.5)*10,rot:Math.random()*6.3,vr:(Math.random()-0.5)*0.5});
        if(sh==='hex'){ S.exp++; S.hexTimes.push(S.t);
          if(S.hexTimes.length>400)S.hexTimes.shift();       /* capped */
          A.pool.absorb('hex',false); } }
      for(const it of S.shapes){ it.x+=it.vx*dt; it.y+=it.vy*dt; it.rot+=it.vr*dt; }
      S.shapes=S.shapes.filter(it=>it.x>-60&&it.x<A.W+60&&it.y>-60&&it.y<A.H+60);
      let near=null;
      for(const it of S.shapes) if(it.shape==='hex'){
        const d=Math.hypot(A.pointer.x-it.x,A.pointer.y-it.y);
        if(d<it.r*2.2&&(!near||d<near.d)) near={it,d}; }
      if(near) S.dwell+=dt; else S.dwell=Math.max(0,S.dwell-dt*1.5);
      if(!S.amp&&S.dwell>0.3){ S.amp=true;
        const f=A.pool.frag('hex'); S.wBefore=f.w; f.w*=5; }
      if(S.amp&&!S.noticed&&S.exp>=3&&S.dwell>0.45&&near){
        S.noticed=true; S.bloom={x:near.it.x,y:near.it.y}; S.bt=0;
        A.chime(660,0.5,0.12); S.timer=setTimeout(()=>A.chime(990,0.7,0.1),160);
        A.brief(A.tr('freq.bloom'),9000);
        A.page(A.tr('freq.page',A.fmtDur(S.t-S.firstT)),{ok:A.tr('freq.page.ok')})
        .then(()=>A.showReceipt(A.ack('hex'))); }
      if(S.bloom){ S.bt+=dt; if(S.bt>2.5)S.bloom=null; } },
    draw(g){ A.exBG(g,'#b39bff');
      for(const it of S.shapes){
        A.drawShape(g,it.shape,it.x,it.y,it.r,A.COLORS[it.shape],
          it.shape==='hex'?0.95:0.75,it.rot);
        if(it.shape==='hex'){ g.strokeStyle='rgba(179,155,255,0.3)'; g.lineWidth=1;
          g.beginPath(); g.arc(it.x,it.y,it.r*1.5,0,7); g.stroke(); } }
      if(S.bloom){ for(let k=0;k<3;k++){
        const rr=S.bt*A.min()*(0.25+k*0.1);
        g.strokeStyle=`rgba(179,155,255,${Math.max(0,0.6-S.bt*0.22)})`;
        g.lineWidth=1.5; g.beginPath(); g.arc(S.bloom.x,S.bloom.y,rr,0,7); g.stroke(); } }
      if(S.noticed){
        const cw2=Math.min(190,A.min()*0.3), chh=Math.min(84,A.min()*0.14), cx0=14, cy0=84;
        g.strokeStyle='rgba(255,255,255,0.18)'; g.lineWidth=1; g.strokeRect(cx0,cy0,cw2,chh);
        const now=A.pool.frag('hex').w, mxw=Math.max(now,S.wBefore,0.01);
        const bw3=cw2*0.3, hgt=v=>(v/mxw)*(chh-30);
        g.fillStyle='rgba(179,155,255,0.35)';
        g.fillRect(cx0+10,cy0+chh-14-hgt(S.wBefore),bw3,hgt(S.wBefore));
        g.fillStyle='#b39bff';
        g.fillRect(cx0+cw2/2-bw3/2,cy0+chh-14-hgt(now),bw3,hgt(now));
        A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.5)'; g.textAlign='center';
        g.fillText(A.tr('freq.planted'),cx0+10+bw3/2,cy0+chh-4);
        g.fillText(A.tr('freq.grown'),cx0+cw2/2,cy0+chh-4);
        g.fillText(A.fmtN(S.wBefore),cx0+10+bw3/2,cy0+12);
        g.fillText(A.fmtN(now),cx0+cw2/2,cy0+12);
        const ty=A.H-Math.max(52,A.min()*0.09), tx0=A.W*0.1, tx1=A.W*0.9;
        g.strokeStyle='rgba(255,255,255,0.15)';
        g.beginPath(); g.moveTo(tx0,ty); g.lineTo(tx1,ty); g.stroke();
        const span=Math.max(10,S.t);
        g.strokeStyle='rgba(179,155,255,0.7)';
        for(const ht of S.hexTimes){ const x=tx0+(ht/span)*(tx1-tx0);
          g.beginPath(); g.moveTo(x,ty-5); g.lineTo(x,ty+5); g.stroke(); }
        A.mfont(g,0.011); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='center';
        g.fillText(A.tr('freq.timeline'),A.W/2,ty+18); }
      if(S.noticed) A.foot(g,A.tr('freq.foot')); } };
}};

/* ---------- VII.5 · PAREIDOLIA (pins stored normalized) ---------- */
A.EX.pareidolia={brief:{de:'Wenn du im Rauschen etwas siehst, vermerke es.',en:'If you see something in the noise, mark it.'}, create(){
  const S={pins:[],tile:A.noiseFrames[0],tt:0};
  return {
    update(dt){ S.tt+=dt; if(S.tt>0.085){S.tt=0;S.tile=A.nextNoise();} },
    down(x,y){ const bw=A.min()*0.42,bh=Math.max(34,A.min()*0.06),
        bx=A.W/2-bw/2,by=A.H-bh-Math.max(48,A.min()*0.08);
      if(x>bx&&x<bx+bw&&y>by&&y<by+bh){
        const pins=S.pins.slice();
        A.page(`<div class="receipt">
          <div class="r-head">${A.tr('pareidolia.title')}</div>
          <div class="r-row"><span>${A.tr('pareidolia.faces')}</span><b>${pins.length}</b></div>
          <div class="r-row"><span>${A.tr('pareidolia.present')}</span><b>0</b></div>
          <canvas id="dmap" width="880" height="480" style="width:100%;height:auto;display:block;border:1px solid rgba(255,255,255,.08);border-radius:8px;margin:12px 0"></canvas>
          <div class="r-foot">${A.tr('pareidolia.foot')}</div></div>`,{ok:A.tr('pareidolia.ok')})
          .then(()=>A.exitExercise());
        requestAnimationFrame(()=>{ const cv=A.$('#dmap'); if(!cv) return;
          const g2=cv.getContext('2d'); g2.setTransform(2,0,0,2,0,0);
          g2.fillStyle='#070a12'; g2.fillRect(0,0,440,240);
          for(const p of pins){ const x=p.nx*440, y=p.ny*240;
            const gr=g2.createRadialGradient(x,y,0,x,y,36);
            gr.addColorStop(0,'rgba(255,215,107,0.2)'); gr.addColorStop(1,'rgba(255,215,107,0)');
            g2.fillStyle=gr; g2.fillRect(x-36,y-36,72,72); }
          g2.fillStyle='#ffd76b';
          for(const p of pins){ const x=p.nx*440, y=p.ny*240;
            g2.beginPath(); g2.arc(x,y,2,0,7); g2.fill(); } });
        return; }
      S.pins.push({nx:x/A.W,ny:y/A.H}); A.stats.events++;
      A.spawnBurst(x,y,'#ffd76b',5); },
    draw(g){ g.imageSmoothingEnabled=true;
      g.drawImage(S.tile,-((A.t*9)%40),-((A.t*6)%40),A.W+80,A.H+80);
      for(const p of S.pins){ g.strokeStyle='#ffd76b'; g.lineWidth=1.5;
        g.beginPath(); g.arc(p.nx*A.W,p.ny*A.H,7,0,7); g.stroke();
        A.font(g,0.015); g.fillStyle='rgba(255,215,107,0.85)'; g.textAlign='left';
        g.fillText(A.tr('pareidolia.pin'),p.nx*A.W+12,p.ny*A.H+4); }
      const bw=A.min()*0.42,bh=Math.max(34,A.min()*0.06),
        bx=A.W/2-bw/2,by=A.H-bh-Math.max(48,A.min()*0.08);
      g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=1; g.strokeRect(bx,by,bw,bh);
      A.text(g,A.tr('pareidolia.btn'),bx+bw/2,by+bh/2+4,0.015);
      A.foot(g,A.tr('pareidolia.foot.field'));
      this.hint={x:bx+bw/2,y:by+bh/2,r:bw*0.35}; } };
}};

/* ---------- VII.7 · THE GANZFELD (new, Metzger) ---------- */
A.EX.ganzfeld={brief:{de:'Ein Feld aus Nichts. Wenn du etwas siehst, vermerke es.',en:'A field of nothing. If you see something, mark it.'}, create(){
  const S={t:0,fade:1,pins:[],heat:document.createElement('canvas'),blobT:0,tt:0,tile:A.noiseFrames[0]};
  S.hg=S.heat.getContext('2d');
  S.heat.width=Math.max(1,Math.round(A.W/2)); S.heat.height=Math.max(1,Math.round(A.H/2));
  return {
    resize(){ const tmp=document.createElement('canvas');
      tmp.width=S.heat.width||1; tmp.height=S.heat.height||1;
      tmp.getContext('2d').drawImage(S.heat,0,0);
      S.heat.width=Math.max(1,Math.round(A.W/2)); S.heat.height=Math.max(1,Math.round(A.H/2));
      S.hg.drawImage(tmp,0,0,S.heat.width,S.heat.height); },
    update(dt){ S.t+=dt; S.fade=Math.max(0,1-S.t/45);
      S.tt+=dt; if(S.tt>0.09){S.tt=0;S.tile=A.nextNoise();}
      S.blobT+=dt;
      if(S.blobT>0.06){ S.blobT=0;
        if(A.t-A.pointer.lastMove<0.8){
          const px=A.pointer.x/2,py=A.pointer.y/2,r=A.min()*0.07/2;
          const gr=S.hg.createRadialGradient(px,py,0,px,py,r);
          gr.addColorStop(0,'rgba(255,190,120,0.10)'); gr.addColorStop(1,'rgba(255,190,120,0)');
          S.hg.fillStyle=gr; S.hg.fillRect(px-r,py-r,r*2,r*2); } }
      S.hg.globalCompositeOperation='destination-out';
      S.hg.globalAlpha=1-Math.pow(0.88,dt); S.hg.fillStyle='#000';
      S.hg.fillRect(0,0,S.heat.width,S.heat.height);
      S.hg.globalAlpha=1; S.hg.globalCompositeOperation='source-over'; },
    down(x,y){ const bw=A.min()*0.42,bh=Math.max(34,A.min()*0.06),
        bx=A.W/2-bw/2,by=A.H-bh-Math.max(48,A.min()*0.08);
      if(x>bx&&x<bx+bw&&y>by&&y<by+bh){
        const pins=S.pins.slice();
        A.page(`<div class="receipt">
          <div class="r-head">${A.tr('ganzfeld.title')}</div>
          <div class="r-row"><span>${A.tr('ganzfeld.marks')}</span><b>${pins.length}</b></div>
          <div class="r-row"><span>${A.tr('ganzfeld.present')}</span><b>0</b></div>
          <canvas id="gmap" width="880" height="480" style="width:100%;height:auto;display:block;border:1px solid rgba(255,255,255,.08);border-radius:8px;margin:12px 0"></canvas>
          <div class="r-foot">${A.tr('ganzfeld.foot')}</div></div>`,{ok:A.tr('ganzfeld.ok')})
          .then(()=>A.exitExercise());
        requestAnimationFrame(()=>{ const cv=A.$('#gmap'); if(!cv) return;
          const g2=cv.getContext('2d'); g2.setTransform(2,0,0,2,0,0);
          g2.fillStyle='#070a12'; g2.fillRect(0,0,440,240);
          g2.drawImage(S.heat,0,0,440,240);
          g2.fillStyle='#ffd76b';
          for(const p of pins){ g2.beginPath(); g2.arc(p.nx*440,p.ny*240,2.5,0,7); g2.fill();
            g2.strokeStyle='rgba(255,215,107,0.5)'; g2.beginPath();
            g2.arc(p.nx*440,p.ny*240,7,0,7); g2.stroke(); } });
        return; }
      S.pins.push({nx:x/A.W,ny:y/A.H}); A.stats.events++;
      A.spawnBurst(x,y,'#ffd76b',5); },
    draw(g){ g.fillStyle='#0b0d14'; g.fillRect(0,0,A.W,A.H);
      g.globalAlpha=0.16*S.fade; g.drawImage(S.tile,0,0,A.W,A.H);
      g.globalAlpha=0.05; g.drawImage(S.heat,0,0,A.W,A.H);   /* subliminal: you paint the field by looking */
      g.globalAlpha=1;
      for(const p of S.pins){ g.strokeStyle='#ffd76b'; g.lineWidth=1.5;
        g.beginPath(); g.arc(p.nx*A.W,p.ny*A.H,7,0,7); g.stroke(); }
      const bw=A.min()*0.42,bh=Math.max(34,A.min()*0.06),
        bx=A.W/2-bw/2,by=A.H-bh-Math.max(48,A.min()*0.08);
      g.strokeStyle='rgba(255,255,255,0.3)'; g.lineWidth=1; g.strokeRect(bx,by,bw,bh);
      A.text(g,A.tr('ganzfeld.btn'),bx+bw/2,by+bh/2+4,0.015);
      A.foot(g,A.tr('ganzfeld.foot.field'));
      this.hint={x:bx+bw/2,y:by+bh/2,r:bw*0.35}; } };
}};

