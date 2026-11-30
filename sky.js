/* ============================================================
   APOPHENIA — sky.js
   The Open Sky: 7 constellations, 19 resolved stars, salience,
   co-visitation edges, the eastern door, the unsent letter.
   Stars are unnamed points until visited; constellations are
   unnamed scatter until you draw their lines by attending.
   ============================================================ */
A.starByKey={};

A.CONST=[
 {id:'loom',  name:'THE LOOM', field:'Probabilistic Inference', color:'#7fd4ff', cx:0.50, cy:0.16, stars:[
   {impl:'gaze',    name:'Gaze Tracking',          topic:'Cognitive Science', def:'Where you look becomes what the world becomes — attention is a sampling bias.'},
   {impl:'sampling',name:'Weighted Sampling',      topic:'Statistics', def:'The world is drawn from your statistics; watching slowly becomes fate.'},
   {impl:'hmm',     name:'Hidden Markov Model',    topic:'Machine Learning', def:'A hidden state leaks only through emissions; you infer the mood from the weather.'},
   {impl:'bayes',   name:'Bayesian Inference',     topic:'Probability', def:'Belief is a distribution; evidence pulls it, one fallible observation at a time.'},
   {impl:'sdm',     name:'Signal Detection Theory',topic:'Psychophysics', def:'Every perception is a bet against noise — hits, misses, and false alarms.'}]},
 {id:'marsh', name:'THE MARSH', field:'Information Theory', color:'#ffd76b', cx:0.14, cy:0.36, stars:[
   {impl:'entropy', name:'Shannon Entropy',        topic:'Information Theory', def:'H: the bits of surprise in what you are about to see.'},
   {impl:'rle',     name:'Run-Length Encoding',    topic:'Compression', def:'Repetition compresses; noticing is run-length encoding — and headers have a price.'}]},
 {id:'horizon',name:'THE HORIZON', field:'Predictive Processing', color:'#b39bff', cx:0.86, cy:0.36, stars:[
   {impl:'ghost',    name:'Motion Extrapolation',  topic:'Sensorimotor Prediction', def:'The brain predicts motion half a second ahead — and is mostly right.'},
   {impl:'predcode', name:'Predictive Coding',     topic:'Computational Neuroscience', def:'The world models you; only surprise updates the model.'}]},
 {id:'deep',  name:'THE DEEP', field:'Chaos & Fractals', color:'#7bffc3', cx:0.50, cy:0.52, stars:[
   {impl:'attractor',name:'The Attractor',         topic:'Dynamical Systems', def:'Attention is a gravity well; habit is the orbit around it.'},
   {impl:'lorenz',   name:'The Lorenz System',      topic:'Chaos Theory', def:'Deterministic, yet unpredictable — the butterfly’s first wings.'},
   {impl:'butterfly',name:'The Butterfly Effect',   topic:'Sensitive Dependence', def:'One glance, different weather: sensitive dependence on initial conditions.'}]},
 {id:'court', name:'THE COURT', field:'Combinatorics & Ramsey Theory', color:'#ff8f6b', cx:0.16, cy:0.74, stars:[
   {impl:'birthday',name:'The Birthday Paradox',  topic:'Probability', def:'23 souls, 365 days — coincidence is arithmetic in disguise.'},
   {impl:'ramsey',  name:'Ramsey Theory',          topic:'Combinatorics', def:'R(3,3)=6: complete disorder is mathematically impossible.'},
   {impl:'boss',    name:'The Law of Large Numbers',topic:'Statistics', def:'Given enough events, the improbable is a schedule.'}]},
 {id:'letters',name:'THE CORRESPONDENCE', field:'Synchronicity & Philosophy of Science', color:'#ff7bd0', cx:0.84, cy:0.74, stars:[
   {impl:'emergence',name:'Emergence',            topic:'Complexity', def:'Meaning is assembled, not found — the whole exceeds the shards.'},
   {impl:'mirror',   name:'The Mirror',            topic:'Narrative', def:'The data writes back; provenance becomes prophecy.'}]},
 {id:'mirror7',name:'THE MIRROR', field:'Cognitive Illusions', color:'#e8ecff', cx:0.50, cy:0.88, stars:[
   {impl:'freq',      name:'The Frequency Illusion',topic:'Cognitive Psychology', def:'Noticing once makes it everywhere.'},
   {impl:'pareidolia',name:'Pareidolia',            topic:'Perception', def:'Faces in noise — the pattern was yours all along.'}]}
];

A.layoutStars = ()=>{
  for(const c of A.CONST){
    const n=c.stars.length;
    c.stars.forEach((s,i)=>{
      s.c=c; s.i=i; s.n=n; s.key=s.impl;
      if(n===1){ s.nx=c.cx; s.ny=c.cy; }
      else if(n===2){ s.nx=c.cx+(i?0.065:-0.065); s.ny=c.cy; }
      else { const a=-Math.PI/2+i/n*Math.PI*2;
        s.nx=c.cx+Math.cos(a)*0.075; s.ny=c.cy+Math.sin(a)*0.062; }
      A.starByKey[s.impl]=s;
    });
  }
};
A.layoutStars();

/* one tiny glyph per exercise — the map becomes a record of what you did */
A.GLYPHS={
  gaze(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.16);
    g.beginPath(); g.ellipse(x,y,r,r*0.55,0,0,7); g.stroke();
    g.fillStyle=c; g.beginPath(); g.arc(x,y,r*0.3,0,7); g.fill(); },
  sampling(g,x,y,r,c){ g.fillStyle=c;
    for(let i=0;i<3;i++) g.fillRect(x-r+i*r*0.72, y+r*0.45-(0.35+0.33*i)*r, r*0.5, (0.35+0.33*i)*r); },
  hmm(g,x,y,r,c){ g.fillStyle=c;
    g.beginPath(); g.arc(x-r*0.5,y-r*0.35,r*0.24,0,7); g.fill();
    g.beginPath(); g.arc(x+r*0.5,y+r*0.4,r*0.24,0,7); g.fill();
    g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.12);
    g.beginPath(); g.moveTo(x-r*0.32,y-r*0.22); g.lineTo(x+r*0.3,y+r*0.28); g.stroke(); },
  bayes(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.15);
    g.beginPath(); g.moveTo(x-r,y+r*0.5);
    g.bezierCurveTo(x-r*0.7,y-r*0.9,x+r*0.7,y-r*0.9,x+r,y+r*0.5); g.stroke(); },
  sdm(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.13);
    g.beginPath(); g.arc(x,y,r*0.75,0,7); g.stroke();
    g.beginPath(); g.moveTo(x-r,y); g.lineTo(x+r,y); g.moveTo(x,y-r); g.lineTo(x,y+r); g.stroke(); },
  entropy(g,x,y,r,c){ g.fillStyle=c;
    for(let i=0;i<8;i++){ const a=i*2.399, rr=r*(0.2+0.08*i);
      g.fillRect(x+Math.cos(a)*rr-1,y+Math.sin(a)*rr-1,2,2); } },
  rle(g,x,y,r,c){ g.fillStyle=c;
    for(let i=0;i<3;i++) g.fillRect(x-r*0.8+i*r*0.55,y-r*0.25,r*0.4,r*0.4);
    g.strokeStyle=c; g.lineWidth=1; g.strokeRect(x-r,y-r*0.55,r*2,r*1.1); },
  ghost(g,x,y,r,c){ g.fillStyle=c;
    for(let i=0;i<4;i++){ g.globalAlpha=1-i*0.22;
      g.beginPath(); g.arc(x-r*0.5*i,y-r*0.12*i,r*(0.5-0.08*i),0,7); g.fill(); }
    g.globalAlpha=1; },
  predcode(g,x,y,r,c){ g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=1;
    for(let i=0;i<3;i++)for(let j=0;j<3;j++) g.strokeRect(x-r+i*r*0.68,y-r+j*r*0.68,r*0.6,r*0.6);
    g.fillStyle=c; g.fillRect(x-r*0.32,y-r*0.32,r*0.6,r*0.6); },
  attractor(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.13); g.beginPath();
    for(let i=0;i<=16;i++){ const a=i/16*4.5, rr=r*0.09*i;
      const px=x+Math.cos(a)*rr, py=y+Math.sin(a)*rr;
      i?g.lineTo(px,py):g.moveTo(px,py); } g.stroke(); },
  lorenz(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.14);
    g.beginPath(); g.moveTo(x,y-r*0.6);
    g.bezierCurveTo(x-r*1.1,y-r*0.2,x-r*0.5,y+r*0.7,x,y+r*0.15);
    g.bezierCurveTo(x+r*0.5,y+r*0.7,x+r*1.1,y-r*0.2,x,y-r*0.6); g.stroke(); },
  butterfly(g,x,y,r,c){ g.fillStyle=c;
    g.beginPath(); g.moveTo(x,y-r*0.7); g.lineTo(x-r*0.9,y-r*0.1); g.lineTo(x-r*0.15,y+r*0.2); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(x,y-r*0.7); g.lineTo(x+r*0.9,y-r*0.1); g.lineTo(x+r*0.15,y+r*0.2); g.closePath(); g.fill();
    g.fillRect(x-r*0.06,y-r*0.7,r*0.12,r*1.1); },
  birthday(g,x,y,r,c){ g.fillStyle=c;
    g.beginPath(); g.arc(x-r*0.5,y-r*0.3,r*0.28,0,7); g.fill();
    g.beginPath(); g.arc(x+r*0.5,y+r*0.35,r*0.28,0,7); g.fill();
    g.strokeStyle=c; g.lineWidth=1; g.beginPath();
    g.moveTo(x-r*0.3,y-r*0.15); g.lineTo(x+r*0.3,y+r*0.2); g.stroke(); },
  ramsey(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.14);
    g.beginPath(); g.moveTo(x,y-r*0.75); g.lineTo(x+r*0.7,y+r*0.5); g.lineTo(x-r*0.7,y+r*0.5); g.closePath(); g.stroke();
    g.strokeStyle=A.rgba(c,0.4); g.beginPath(); g.moveTo(x,y-r*0.75); g.lineTo(x-r*0.7,y+r*0.5); g.stroke(); },
  boss(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1.5,r*0.2);
    g.beginPath(); g.arc(x,y,r*0.7,0,7); g.stroke();
    g.lineWidth=Math.max(2,r*0.32); g.beginPath(); g.arc(x,y,r*0.45,-Math.PI/2,-Math.PI/2+4.4); g.stroke(); },
  emergence(g,x,y,r,c){ g.fillStyle=c;
    for(let i=0;i<7;i++){ const a=i/7*6.283, rr=r*(1-i/9);
      g.beginPath(); g.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,Math.max(0.8,r*0.09),0,7); g.fill(); }
    g.beginPath(); g.arc(x,y,r*0.18,0,7); g.fill(); },
  mirror(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.14);
    g.beginPath(); g.ellipse(x,y,r*0.55,r*0.85,0,0,7); g.stroke();
    g.beginPath(); g.moveTo(x+r*0.55,y); g.lineTo(x+r,y); g.stroke(); },
  freq(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.16);
    g.beginPath(); for(let i=0;i<6;i++){ const a=-Math.PI/2+i/6*6.283;
      const px=x+Math.cos(a)*r*0.8, py=y+Math.sin(a)*r*0.8;
      i?g.lineTo(px,py):g.moveTo(px,py); } g.closePath(); g.stroke(); },
  pareidolia(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.14);
    g.beginPath(); g.arc(x,y,r*0.8,0,7); g.stroke();
    g.fillStyle=c;
    g.beginPath(); g.arc(x-r*0.28,y-r*0.15,r*0.1,0,7); g.fill();
    g.beginPath(); g.arc(x+r*0.28,y-r*0.15,r*0.1,0,7); g.fill();
    g.beginPath(); g.arc(x,y+r*0.15,r*0.35,0.3,Math.PI-0.3); g.stroke(); }
};

A.sky = {
  hover:null, px:0, py:0, streaks:[], streakT:5, label:null,
  ambient:Array.from({length:170},()=>({x:Math.random(),y:Math.random(),
    d:0.25+Math.random()*0.75, r:Math.random()*1.2+0.4,
    ph:Math.random()*6.3, sp:0.3+Math.random()*0.8, tx:null, ty:null})),

  salience(c){
    let b=0.3+0.18*Math.sin(A.t*0.6+c.cx*9+c.cy*7);
    if(c.id==='marsh' && A.overload>0.55) b+=0.55;   /* the Gardener: a need, not a gate */
    return Math.max(0.08,Math.min(1,b));
  },

  draw(g){
    g.fillStyle='#04050a'; g.fillRect(0,0,A.W,A.H);
    /* a faint milky-way band */
    const mg=g.createLinearGradient(0,A.H,A.W,0);
    mg.addColorStop(0,'rgba(120,140,200,0)');
    mg.addColorStop(0.5,'rgba(120,140,200,0.045)');
    mg.addColorStop(1,'rgba(120,140,200,0)');
    g.fillStyle=mg; g.fillRect(0,0,A.W,A.H);

    /* smoothed parallax against the pointer */
    const P=A.pointer;
    this.px+=(((P.x-A.W/2)/A.min())-this.px)*Math.min(1,A.dt*2);
    this.py+=(((P.y-A.H/2)/A.min())-this.py)*Math.min(1,A.dt*2);

    /* nebulae breathe with salience; reveal animates toward visited fraction */
    for(const c of A.CONST){
      const b=this.salience(c);
      const x=c.cx*A.W, y=c.cy*A.H, r=A.min()*0.30*(0.85+0.4*b);
      const gr=g.createRadialGradient(x,y,0,x,y,r);
      gr.addColorStop(0,A.rgba(c.color,0.05+0.05*b)); gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2);
      c._rev=c._rev||0;
      const target=c.stars.filter(s=>A.visited[s.key]).length/c.stars.length;
      c._rev+=(target-c._rev)*Math.min(1,A.dt*0.9);
    }

    /* ambient stars: parallax + marsh compression + deep chaos */
    const marsh=!!A.flags.done_marsh, deep=!!A.flags.done_deep;
    for(const s of this.ambient){
      if(marsh){
        if(s.tx==null){ const c=A.CONST[(Math.random()*A.CONST.length)|0];
          s.tx=c.cx+(Math.random()-0.5)*0.09; s.ty=c.cy+(Math.random()-0.5)*0.09; }
        s.x+=(s.tx-s.x)*Math.min(1,A.dt*0.4);
        s.y+=(s.ty-s.y)*Math.min(1,A.dt*0.4);
      }
      let nx=s.x, ny=s.y;
      if(deep){ nx+=Math.sin(A.t*1.3+s.ph*3)*0.004; ny+=Math.cos(A.t*1.7+s.ph*2)*0.004; }
      const ox=this.px*s.d*22, oy=this.py*s.d*22;
      const a=0.10+0.16*(0.5+0.5*Math.sin(A.t*s.sp+s.ph));
      g.fillStyle=`rgba(220,230,255,${a})`;
      g.beginPath(); g.arc(nx*A.W+ox,ny*A.H+oy,s.r*(0.7+0.6*s.d),0,7); g.fill();
    }

    /* shooting stars */
    this.streakT-=A.dt;
    if(this.streakT<=0){ this.streakT=10+Math.random()*20;
      this.streaks.push({x:A.W*(0.2+Math.random()*0.8),y:Math.random()*A.H*0.5,
        vx:-(240+Math.random()*260),vy:120+Math.random()*90,t:0}); }
    for(const st of this.streaks){ st.t+=A.dt; st.x+=st.vx*A.dt; st.y+=st.vy*A.dt;
      const a=Math.max(0,1-st.t/0.9);
      const gr=g.createLinearGradient(st.x,st.y,st.x-st.vx*0.13,st.y-st.vy*0.13);
      gr.addColorStop(0,`rgba(235,240,255,${a*0.8})`); gr.addColorStop(1,'rgba(235,240,255,0)');
      g.strokeStyle=gr; g.lineWidth=1.4;
      g.beginPath(); g.moveTo(st.x,st.y); g.lineTo(st.x-st.vx*0.13,st.y-st.vy*0.13); g.stroke(); }
    this.streaks=this.streaks.filter(s=>s.t<0.9);

    /* constellation lines, drawn in proportion to what you have visited */
    for(const c of A.CONST){
      if(c.stars.length<2) continue;
      const pts=c.stars.map(s=>({x:s.nx*A.W,y:s.ny*A.H}));
      const m=pts.length===2?1:pts.length;
      const segs=[]; let L=0;
      for(let i=0;i<m;i++){ const a=pts[i], b=pts[(i+1)%pts.length];
        const d=Math.hypot(b.x-a.x,b.y-a.y); segs.push({a,b,d}); L+=d; }
      let rem=L*(c._rev||0);
      g.strokeStyle=A.rgba(c.color,0.13+0.15*(c._rev||0)); g.lineWidth=1;
      g.beginPath();
      for(const sg of segs){ if(rem<=0) break;
        const t=Math.min(1,rem/sg.d);
        g.moveTo(sg.a.x,sg.a.y);
        g.lineTo(sg.a.x+(sg.b.x-sg.a.x)*t, sg.a.y+(sg.b.y-sg.a.y)*t);
        rem-=sg.d; }
      g.stroke();
    }

    /* co-visitation edges */
    g.lineWidth=1; g.strokeStyle='rgba(200,215,255,0.13)';
    for(const [a,b] of A.edges){
      const sa=A.starByKey[a], sb=A.starByKey[b]; if(!sa||!sb) continue;
      g.beginPath(); g.moveTo(sa.nx*A.W,sa.ny*A.H); g.lineTo(sb.nx*A.W,sb.ny*A.H); g.stroke();
    }

    /* stars */
    const hr=Math.max(26,A.min()*0.045);
    for(const c of A.CONST){
      const b=this.salience(c);
      for(const s of c.stars){
        const p={x:s.nx*A.W, y:s.ny*A.H}; const vis=A.visited[s.key];
        if(vis){
          const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,A.min()*0.05);
          gr.addColorStop(0,A.rgba(c.color,0.5+0.4*b)); gr.addColorStop(1,'rgba(0,0,0,0)');
          g.fillStyle=gr; g.fillRect(p.x-A.min()*0.05,p.y-A.min()*0.05,A.min()*0.1,A.min()*0.1);
          const gl=A.GLYPHS[s.key];
          if(gl) gl(g,p.x,p.y,Math.max(7,A.min()*0.015),c.color);
          else { g.fillStyle=c.color; g.beginPath(); g.arc(p.x,p.y,Math.max(2.5,A.min()*0.006),0,7); g.fill(); }
        } else {
          g.fillStyle=`rgba(235,240,255,${0.25+0.45*b})`;
          g.beginPath(); g.arc(p.x,p.y,Math.max(1.5,A.min()*0.0035),0,7); g.fill();
        }
        if(this.hover===s){
          g.strokeStyle='rgba(255,255,255,0.6)'; g.lineWidth=1;
          g.beginPath(); g.arc(p.x,p.y,hr*0.55,0,7); g.stroke();
          A.font(g,0.015); g.fillStyle='rgba(235,240,255,0.85)'; g.textAlign='center';
          g.fillText(vis?`${s.name} — ${s.topic}`:'an unresolved star',p.x,p.y+hr*0.55+16);
        }
      }
      if(c.stars.some(s=>A.visited[s.key])){
        A.font(g,0.022,600); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='center';
        g.fillText(c.name.split('').join(' '), c.cx*A.W, c.cy*A.H-A.min()*0.115);
        A.font(g,0.014); g.fillStyle='rgba(255,255,255,0.22)';
        g.fillText(c.field, c.cx*A.W, c.cy*A.H-A.min()*0.085);
      }
    }

    /* near-miss tap label (touch-friendly star naming) */
    if(this.label && A.t-this.label.t<1.6){
      const s=this.label.s; const p={x:s.nx*A.W,y:s.ny*A.H};
      A.font(g,0.015); g.fillStyle='rgba(235,240,255,0.7)'; g.textAlign='center';
      g.fillText(A.visited[s.key]?s.name:'an unresolved star',p.x,p.y-hr*0.7);
    }

    /* the eastern door */
    const dx=A.W-A.min()*0.045, dy=A.H*0.5;
    const sh=0.5+0.5*Math.sin(A.t*1.5);
    g.strokeStyle=A.flags.east?`rgba(255,215,107,${0.4+0.25*sh})`:`rgba(255,255,255,${0.12+0.08*sh})`;
    g.lineWidth=1; g.strokeRect(dx-A.min()*0.018,dy-A.min()*0.05,A.min()*0.036,A.min()*0.1);
    if(A.flags.east){
      const gr=g.createRadialGradient(dx,dy,0,dx,dy,A.min()*0.05);
      gr.addColorStop(0,'rgba(255,215,107,0.12)'); gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr; g.fillRect(dx-A.min()*0.05,dy-A.min()*0.05,A.min()*0.1,A.min()*0.1);
    }

    /* the unsent letter: an envelope with orbiting motes */
    if(A.endingReady && !A.stats.ended){
      const ex=A.W*0.5, ey=A.H*0.34, pu=0.5+0.5*Math.sin(A.t*2);
      const gr=g.createRadialGradient(ex,ey,0,ex,ey,A.min()*0.09);
      gr.addColorStop(0,`rgba(255,215,107,${0.25+0.2*pu})`); gr.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr; g.fillRect(ex-A.min()*0.09,ey-A.min()*0.09,A.min()*0.18,A.min()*0.18);
      g.save(); g.translate(ex,ey); g.rotate(Math.sin(A.t*0.8)*0.08);
      const ew=A.min()*0.03, eh=A.min()*0.02;
      g.fillStyle='rgba(255,215,107,0.92)'; g.strokeStyle='rgba(4,5,10,0.9)'; g.lineWidth=1;
      g.fillRect(-ew/2,-eh/2,ew,eh); g.strokeRect(-ew/2,-eh/2,ew,eh);
      g.beginPath(); g.moveTo(-ew/2,-eh/2); g.lineTo(0,eh*0.15); g.lineTo(ew/2,-eh/2); g.stroke();
      g.restore();
      for(let k=0;k<5;k++){ const a=A.t*0.7+k/5*6.283;
        g.fillStyle=`rgba(255,215,107,${0.3+0.3*pu})`;
        g.beginPath(); g.arc(ex+Math.cos(a)*A.min()*0.045,ey+Math.sin(a)*A.min()*0.03,1.5,0,7); g.fill(); }
      A.font(g,0.016); g.fillStyle='rgba(255,215,107,0.75)'; g.textAlign='center';
      g.fillText('an unsent letter', ex, ey+A.min()*0.05);
    }
  },

  hit(x,y){
    const hr=Math.max(30,A.min()*0.05);
    for(const c of A.CONST) for(const s of c.stars){
      if(Math.hypot(x-s.nx*A.W, y-s.ny*A.H)<hr) return s;
    } return null;
  },

  move(x,y,cx,cy){
    const s=this.hit(x,y); this.hover=s;
    const tip=A.$('#tip');
    if(s){ tip.style.display='block';
      tip.style.left=Math.min(A.W-150,Math.max(8,cx+12))+'px';
      tip.style.top=Math.max(8,cy-36)+'px';
      tip.textContent=A.visited[s.key]?`${s.name} — ${s.topic}`:'an unresolved star';
    } else tip.style.display='none';
  },

  down(x,y){
    if(A.endingReady && !A.stats.ended){
      if(Math.hypot(x-A.W*0.5,y-A.H*0.34)<A.min()*0.08){ A.runEnding(); return; }
    }
    const dx=A.W-A.min()*0.045, dy=A.H*0.5;                    /* eastern door */
    if(Math.abs(x-dx)<A.min()*0.05 && Math.abs(y-dy)<A.min()*0.07){
      if(!A.flags.east){ A.flags.east=true; A.chime(300,0.6,0.08);
        A.toast('the eastern door opens onto more sky'); A.save(); }
      return;
    }
    const s=this.hit(x,y);
    if(s)
    this.hover=null; this.label=null;              // ADD — stop hover ring/label
    A.$('#tip').style.display='none';              // ADD — kill the DOM tooltip
    { A.fade(()=>A.startExercise(s.key),{kind:'in',sx:s.nx*A.W,sy:s.ny*A.H}); return; }
    /* near miss: name the nearest star briefly (works on touch) */
    const hr2=Math.max(30,A.min()*0.05)*2.2; let best=null,bd=1e9;
    for(const c of A.CONST) for(const st of c.stars){
      const d=Math.hypot(x-st.nx*A.W,y-st.ny*A.H);
      if(d<bd){bd=d;best=st;} }
    if(best&&bd<hr2) this.label={s:best,t:A.t};
  }
};
