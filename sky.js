/* ============================================================
   APOPHENIA — sky.js
   The Open Sky: 7 constellations, 23 resolved stars, salience,
   co-visitation edges, the eastern door (now with its letter),
   the unsent letter. Names, fields, defs and letters are
   bilingual; German is the evolved voice.
   ============================================================ */
A.starByKey={};

A.CONST=[
 {id:'loom',  name:{de:'DER WEBSTUHL',en:'THE LOOM'}, acc:{de:'den Webstuhl',en:'the loom'},
  field:{de:'Probabilistische Inferenz',en:'Probabilistic Inference'}, color:'#7fd4ff', cx:0.50, cy:0.16,
  done:{de:'der Webstuhl ist aufgezogen — alles sickert jetzt in seine verborgene Stimmung',en:'the loom is threaded — everything now leaks its hidden mood'},
  letter:{de:`Die Welt, die du erlebst, wird aus deinen eigenen Statistiken gezogen. Wahrnehmung ist eine Wette gegen das Rauschen, ein Teil der Belege lügt, und du kannst kalibriert sein oder nicht — der Webstuhl hat dir beides gezeigt. Helmholtz nannte es den unbewussten Schluss: die Welt schließt, und du hältst es für Sehen. Er ist auch die klarste Form der gegenwärtigen Lesart — das Fragmentbecken ist ein Empfehlungsalgorithmus, und hier hast du ihm beim Laufen zugesehen.`,
   en:`The world you experience is drawn from your own statistics. Perception is a bet against noise, some of the evidence lies, and you can be calibrated or miscalibrated — the Loom has shown you which. It is also the clearest statement of the contemporary reading: the fragment pool is a recommendation algorithm, and this is where you watched it run.`},
  stars:[
   {impl:'gaze',    name:{de:'Blickverfolgung',en:'Gaze Tracking'},topic:{de:'Kognitionswissenschaft',en:'Cognitive Science'},def:{de:'Wohin du blickst, dazu wird die Welt — Aufmerksamkeit ist ein Stichprobenfehler.',en:'Where you look becomes what the world becomes — attention is a sampling bias.'}},
   {impl:'sampling',name:{de:'Gewichtetes Stichprobenziehen',en:'Weighted Sampling'},topic:{de:'Statistik',en:'Statistics'},def:{de:'Die Welt wird aus deinen Statistiken gezogen; Zusehen wird langsam Schicksal.',en:'The world is drawn from your statistics; watching slowly becomes fate.'}},
   {impl:'hmm',     name:{de:'Hidden-Markov-Modell',en:'Hidden Markov Model'},topic:{de:'Maschinelles Lernen',en:'Machine Learning'},def:{de:'Ein verborgener Zustand sickert nur durch Emissionen; du liest die Stimmung aus dem Wetter.',en:'A hidden state leaks only through emissions; you infer the mood from the weather.'}},
   {impl:'bayes',   name:{de:'Bayessche Inferenz',en:'Bayesian Inference'},topic:{de:'Wahrscheinlichkeitstheorie',en:'Probability'},def:{de:'Überzeugung ist eine Verteilung; Belege ziehen sie, eine trügerische Beobachtung nach der anderen.',en:'Belief is a distribution; evidence pulls it, one fallible observation at a time.'}},
   {impl:'sdm',     name:{de:'Signalentdeckungstheorie',en:'Signal Detection Theory'},topic:{de:'Psychophysik',en:'Psychophysics'},def:{de:'Jede Wahrnehmung ist eine Wette gegen das Rauschen — Treffer, Auslassungen und Fehlalarme.',en:'Every perception is a bet against noise — hits, misses, and false alarms.'}}]},
 {id:'marsh', name:{de:'DER SUMPF',en:'THE MARSH'}, acc:{de:'den Sumpf',en:'the marsh'},
  field:{de:'Informationstheorie',en:'Information Theory'}, color:'#ffd76b', cx:0.14, cy:0.36,
  done:{de:'der Sumpf ist entwässert — der Himmel zieht sich um das zusammen, was du weißt',en:'the marsh is drained — the sky compresses around what you know'},
  letter:{de:`Bemerken ist Kompression. Ordnung ist, was du verstehst; Unordnung ist, was du noch nicht verstehst. Und der Sumpf ist das Ventil: Jede Kompression entlädt, was du nicht anerkannt hast, und wenn es sich über einer Schwelle staut, leuchtet der Sumpf am Himmel. Boltzmann wusste es schon — Entropie ist gezählte Unwissenheit, und sie steht auf seinem Grabstein. Der Himmel schickt dich dorthin, wo du hinmusst.`,
   en:`Noticing is compression. Order is what you understand; disorder is what you do not yet. And the Marsh is the relief valve: each compression discharges what you have not acknowledged, and when it builds past a threshold, the Marsh brightens in the sky. The sky sends you where you need to go.`},
  stars:[
   {impl:'entropy', name:{de:'Shannon-Entropie',en:'Shannon Entropy'},topic:{de:'Informationstheorie',en:'Information Theory'},def:{de:'H: die Bits an Überraschung in dem, was du gleich siehst.',en:'H: the bits of surprise in what you are about to see.'}},
   {impl:'rle',     name:{de:'Lauflängenkodierung',en:'Run-Length Encoding'},topic:{de:'Kompression',en:'Compression'},def:{de:'Wiederholung komprimiert; Bemerken ist Lauflängenkodierung — und Header kosten.',en:'Repetition compresses; noticing is run-length encoding — and headers have a price.'}},
   {impl:'weberfechner',name:{de:'Das Weber-Fechner-Gesetz',en:'The Weber-Fechner Law'},topic:{de:'Psychophysik',en:'Psychophysics'},def:{de:'Der Reiz verdoppelt sich, die Empfindung schreitet — Bemerken ist relativ.',en:'Double the stimulus, one step of sensation — noticing is relative.'}}]},
 {id:'horizon',name:{de:'DER HORIZONT',en:'THE HORIZON'}, acc:{de:'den Horizont',en:'the horizon'},
  field:{de:'Prädiktive Verarbeitung',en:'Predictive Processing'}, color:'#b39bff', cx:0.86, cy:0.36,
  done:{de:'der Horizont ist begangen — die Welt erwartet dich überall',en:'the horizon is walked — the world expects you everywhere'},
  letter:{de:`Die Linse dreht sich um. Überall sonst modellierst du die Welt — hier modelliert die Welt dich. Du bist berechenbar, Gewohnheit ist lesbar, und nur Überraschung lehrt. Der Horizont ist das Spiel, das zurückschaut.`,
   en:`The lens turns around. Everywhere else you model the world; here the world models you. You are predictable, habit is legible, and only surprise teaches. The Horizon is the game watching back.`},
  stars:[
   {impl:'ghost',    name:{de:'Bewegungsextrapolation',en:'Motion Extrapolation'},topic:{de:'Sensomotorische Vorhersage',en:'Sensorimotor Prediction'},def:{de:'Das Gehirn sagt die Bewegung eine halbe Sekunde voraus — und hat meist recht.',en:'The brain predicts motion half a second ahead — and is mostly right.'}},
   {impl:'predcode', name:{de:'Prädiktive Kodierung',en:'Predictive Coding'},topic:{de:'Computational Neuroscience',en:'Computational Neuroscience'},def:{de:'Die Welt modelliert dich; nur Überraschung aktualisiert das Modell.',en:'The world models you; only surprise updates the model.'}},
   {impl:'klughans', name:{de:'Kluger Hans',en:'Clever Hans'},topic:{de:'Psychologiegeschichte',en:'History of Psychology'},def:{de:'Das Pferd wusste nichts; der Frager wusste alles — der Beobachter ist der Hinweisreiz.',en:'The horse knew nothing; the questioner knew everything — the observer is the cue.'}}]},
 {id:'deep',  name:{de:'DIE TIEFE',en:'THE DEEP'}, acc:{de:'die Tiefe',en:'the deep'},
  field:{de:'Chaos & Fraktale',en:'Chaos & Fractals'}, color:'#7bffc3', cx:0.50, cy:0.52,
  done:{de:'die Tiefe ist kartiert — der Himmel vergisst, wie man stillsitzt',en:'the deep is charted — the sky forgets how to sit still'},
  letter:{de:`Aufmerksamkeit ist ein Gravitationsbrunnen; Gewohnheit ist die Umlaufbahn darum. Deine stärksten Eindrücke setzen das Wetter — ein Blick, anderes Wetter. Die Tiefe ist deterministisch und trotzdem unvorhersehbar, und ihre Parameter waren immer deine.`,
   en:`Attention is a gravity well; habit is the orbit around it. Your strongest impressions set the weather; one glance, different weather. The Deep is deterministic and still unforeseeable — and its parameters were always yours.`},
  stars:[
   {impl:'attractor',name:{de:'Der Attraktor',en:'The Attractor'},topic:{de:'Dynamische Systeme',en:'Dynamical Systems'},def:{de:'Aufmerksamkeit ist ein Gravitationsbrunnen; Gewohnheit ist die Umlaufbahn.',en:'Attention is a gravity well; habit is the orbit around it.'}},
   {impl:'lorenz',   name:{de:'Das Lorenz-System',en:'The Lorenz System'},topic:{de:'Chaostheorie',en:'Chaos Theory'},def:{de:'Deterministisch, doch unvorhersehbar — die ersten Flügelschläge des Schmetterlings.',en:'Deterministic, yet unpredictable — the butterfly\u2019s first wings.'}},
   {impl:'butterfly',name:{de:'Der Schmetterlingseffekt',en:'The Butterfly Effect'},topic:{de:'Empfindliche Abhängigkeit',en:'Sensitive Dependence'},def:{de:'Ein Blick, anderes Wetter: empfindliche Abhängigkeit von Anfangsbedingungen.',en:'One glance, different weather: sensitive dependence on initial conditions.'}}]},
 {id:'court', name:{de:'DAS GERICHT',en:'THE COURT'}, acc:{de:'das Gericht',en:'the court'},
  field:{de:'Kombinatorik & Ramsey-Theorie',en:'Combinatorics & Ramsey Theory'}, color:'#ff8f6b', cx:0.16, cy:0.74,
  done:{de:'das Gericht ist vertagt — der Zufall steht verurteilt da',en:'the court is adjourned — coincidence stands convicted'},
  letter:{de:`Zufall ist Arithmetik in Verkleidung; vollständige Unordnung ist mathematisch unmöglich; und bei zehntausend Ereignissen war das Einmal-in-Zehntausend nie ein Risiko — es war ein Fahrplan. Das Gericht ruht die Beweisaufnahme ein. Popper hätte genickt: keine Anzahl von Bestätigungen beweist die Regel — eine einzige Widerlegung genügt.`,
   en:`Coincidence is arithmetic in disguise; complete disorder is mathematically impossible; and at ten thousand events, the one-in-ten-thousand was never a risk — it was a schedule. The Court rests its case.`},
  stars:[
   {impl:'birthday',name:{de:'Das Geburtstagsparadoxon',en:'The Birthday Paradox'},topic:{de:'Wahrscheinlichkeit',en:'Probability'},def:{de:'23 Seelen, 365 Tage — Zufall ist Arithmetik in Verkleidung.',en:'23 souls, 365 days — coincidence is arithmetic in disguise.'}},
   {impl:'ramsey',  name:{de:'Die Ramsey-Theorie',en:'Ramsey Theory'},topic:{de:'Kombinatorik',en:'Combinatorics'},def:{de:'R(3,3)=6: vollständige Unordnung ist mathematisch unmöglich.',en:'R(3,3)=6: complete disorder is mathematically impossible.'}},
   {impl:'boss',    name:{de:'Das Gesetz der großen Zahlen',en:'The Law of Large Numbers'},topic:{de:'Statistik',en:'Statistics'},def:{de:'Genug Ereignisse, und das Unwahrscheinliche ist ein Fahrplan.',en:'Given enough events, the improbable is a schedule.'}},
   {impl:'falsifikation',name:{de:'Die Falsifikation',en:'Falsification'},topic:{de:'Wissenschaftstheorie',en:'Philosophy of Science'},def:{de:'Keine Zahl von Bestätigungen beweist die Regel — eine Widerlegung genügt.',en:'No number of confirmations proves the rule — one refutation suffices.'}}]},
 {id:'letters',name:{de:'DER BRIEFWECHSEL',en:'THE CORRESPONDENCE'}, acc:{de:'den Briefwechsel',en:'the correspondence'},
  field:{de:'Synchronizität & Wissenschaftstheorie',en:'Synchronicity & Philosophy of Science'}, color:'#ff7bd0', cx:0.84, cy:0.74,
  done:{de:'der Briefwechsel ist vollständig — die Briefe waren immer deine',en:'the correspondence is complete — the letters were always yours'},
  letter:{de:`Die Briefe waren immer deine; die Antwort war die der Welt. Die Signatur — J. &amp; P. — ist Jung und Pauli: der Psychologe, der von Mandalas träumte, und der Physiker, der vom Phasenraum träumte, deren echter Briefwechsel die Synchronizität in die Wissenschaft trug. Atom und Archetyp — auf Deutsch geführt, hier mit Arithmetik beantwortet.`,
   en:`The letters were always yours; the reply was the world\u2019s. The signature — J. &amp; P. — is Jung and Pauli: the psychologist who dreamed of mandalas and the physicist who dreamed of phase space, whose real correspondence carried synchronicity into science. This is the Jungian thread, answered with arithmetic.`},
  stars:[
   {impl:'emergence',name:{de:'Emergenz',en:'Emergence'},topic:{de:'Komplexität',en:'Complexity'},def:{de:'Bedeutung wird versammelt, nicht gefunden — das Ganze übertrifft die Scherben.',en:'Meaning is assembled, not found — the whole exceeds the shards.'}},
   {impl:'mirror',   name:{de:'Der Spiegel',en:'The Mirror'},topic:{de:'Erzählung',en:'Narrative'},def:{de:'Die Daten schreiben zurück; Herkunft wird Prophezeiung.',en:'The data writes back; provenance becomes prophecy.'}}]},
 {id:'mirror7',name:{de:'DER SPIEGEL',en:'THE MIRROR'}, acc:{de:'den Spiegel',en:'the mirror'},
  field:{de:'Kognitive Täuschungen',en:'Cognitive Illusions'}, color:'#e8ecff', cx:0.50, cy:0.88,
  done:{de:'der Spiegel ist poliert — was zurücksieht, bist du',en:'the mirror is polished — what looks back is you'},
  letter:{de:`Es wurde einmal gepflanzt; den Rest hast du wachsen lassen. Der Spiegel ist die These im Miniaturformat — das eine Sternbild, das am Ende mit deinen eigenen Zahlen beweist, dass du die Koinzidenz hergestellt hast. Was zurücksieht, hatte deine Aufmerksamkeit in sich, gewogen. Metzger hätte es ein Ganzfeld genannt: ein leeres Feld — und der Geist malt.`,
   en:`It was planted once; you grew the rest. The Mirror is the thesis in miniature — the one constellation that ends by proving, with your own numbers, that you manufactured the coincidence. What looks back had your attention in it, weighed.`},
  stars:[
   {impl:'freq',      name:{de:'Die Frequenzillusion',en:'The Frequency Illusion'},topic:{de:'Kognitionspsychologie',en:'Cognitive Psychology'},def:{de:'Einmal bemerkt, überall vorhanden.',en:'Noticing once makes it everywhere.'}},
   {impl:'pareidolia',name:{de:'Pareidolie',en:'Pareidolia'},topic:{de:'Wahrnehmung',en:'Perception'},def:{de:'Gesichter im Rauschen — das Muster war immer deins.',en:'Faces in noise — the pattern was yours all along.'}},
   {impl:'ganzfeld',  name:{de:'Das Ganzfeld',en:'The Ganzfeld'},topic:{de:'Wahrnehmungspsychologie',en:'Perception'},def:{de:'Ein leeres Feld — und der Geist malt hinein, was er mitbringt.',en:'An empty field — and the mind paints into it what it brought along.'}}]}
];

/* ---------- layout (unchanged mechanics; spaced label now per-language) ---------- */
A.layoutStars = ()=>{
  const W=(A.W||1280), H=(A.H||800), M=Math.min(W,H);
  const hitR=Math.max(30,M*0.05);
  for(const c of A.CONST){
    const n=c.stars.length;
    let R=0;
    if(n===2) R=Math.max(M*0.065,hitR*1.2);
    else if(n>2) R=Math.max(M*0.075,(2.4*hitR)/(2*Math.sin(Math.PI/n)));
    c._R=R;
    let topNy=1;
    c.stars.forEach((s,i)=>{
      s.c=c; s.i=i; s.n=n; s.key=s.impl;
      if(n===1){ s.nx=c.cx; s.ny=c.cy; }
      else if(n===2){ s.nx=c.cx+(i?R/W:-R/W); s.ny=c.cy; }
      else { const a=-Math.PI/2+i/n*Math.PI*2;
        s.nx=c.cx+Math.cos(a)*R/W; s.ny=c.cy+Math.sin(a)*R/H; }
      topNy=Math.min(topNy,s.ny);
      A.starByKey[s.impl]=s;
    });
    c._topNy=(n>1)?topNy:(c.cy-0.05);
  }
};
A.layoutStars();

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
  weberfechner(g,x,y,r,c){ g.fillStyle=c;
    g.beginPath(); g.arc(x-r*0.35,y+r*0.25,r*0.2,0,7); g.fill();
    g.beginPath(); g.arc(x+r*0.35,y-r*0.25,r*0.42,0,7); g.fill();
    g.strokeStyle=c; g.lineWidth=1;
    g.beginPath(); g.moveTo(x-r*0.08,y+r*0.12); g.lineTo(x+r*0.12,y-r*0.05); g.stroke(); },
  ghost(g,x,y,r,c){ g.fillStyle=c;
    for(let i=0;i<4;i++){ g.globalAlpha=1-i*0.22;
      g.beginPath(); g.arc(x-r*0.5*i,y-r*0.12*i,r*(0.5-0.08*i),0,7); g.fill(); }
    g.globalAlpha=1; },
  predcode(g,x,y,r,c){ g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=1;
    for(let i=0;i<3;i++)for(let j=0;j<3;j++) g.strokeRect(x-r+i*r*0.68,y-r+j*r*0.68,r*0.6,r*0.6);
    g.fillStyle=c; g.fillRect(x-r*0.32,y-r*0.32,r*0.6,r*0.6); },
  klughans(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1.5,r*0.22);
    g.beginPath(); g.arc(x,y-r*0.15,r*0.7,Math.PI*0.08,Math.PI*0.92); g.stroke();
    g.beginPath(); g.moveTo(x-r*0.66,y-r*0.08); g.lineTo(x-r*0.66,y+r*0.18);
    g.moveTo(x+r*0.66,y-r*0.08); g.lineTo(x+r*0.66,y+r*0.18); g.stroke(); },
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
  falsifikation(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.16);
    g.strokeRect(x-r*0.6,y-r*0.6,r*1.2,r*1.2);
    g.beginPath(); g.moveTo(x-r*0.6,y+r*0.6); g.lineTo(x+r*0.6,y-r*0.6); g.stroke(); },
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
    g.beginPath(); g.arc(x,y+r*0.15,r*0.35,0.3,Math.PI-0.3); g.stroke(); },
  ganzfeld(g,x,y,r,c){ g.strokeStyle=c; g.lineWidth=Math.max(1,r*0.14);
    g.beginPath(); g.arc(x,y,r*0.75,0,7); g.stroke();
    g.fillStyle=c; g.beginPath(); g.arc(x,y,r*0.14,0,7); g.fill(); }
};

A.sky = {
  hover:null, px:0, py:0, streaks:[], streakT:5, label:null,
  ambient:Array.from({length:170},(_,i)=>({x:Math.random(),y:Math.random(),
    d:(i<6)?(0.9+Math.random()*0.1):(0.25+Math.random()*0.75),
    r:(i<6)?(1.6+Math.random()*0.8):(Math.random()*1.2+0.4),
    ci:(Math.random()*3)|0,
    ph:Math.random()*6.3, sp:0.3+Math.random()*0.8, tx:null, ty:null})),

  salience(c){
    let b=0.3+0.18*Math.sin(A.t*0.6+c.cx*9+c.cy*7);
    if(!A.flags.firststar && c.id==='loom') b+=0.35;
    if(c.id==='marsh' && A.overload>0.55) b+=0.55;
    return Math.max(0.08,Math.min(1,b));
  },

  draw(g){
    g.fillStyle='#04050a'; g.fillRect(0,0,A.W,A.H);
    let mg=A._grads.mw;
    if(!mg){ mg=g.createLinearGradient(0,A.H,A.W,0);
      mg.addColorStop(0,'rgba(120,140,200,0)');
      mg.addColorStop(0.5,'rgba(120,140,200,0.045)');
      mg.addColorStop(1,'rgba(120,140,200,0)');
      A._grads.mw=mg; }
    g.fillStyle=mg; g.fillRect(0,0,A.W,A.H);

    const P=A.pointer, rm=A.reduced();
    let tx,ty;
    if(A.t-P.lastMove<3){ tx=(P.x-A.W/2)/A.min(); ty=(P.y-A.H/2)/A.min(); }
    else if(A.gyro.on){ tx=A.gyro.x; ty=A.gyro.y; }
    else { tx=0.4*Math.sin(A.t*0.05); ty=0.4*Math.cos(A.t*0.037); }
    if(rm){ tx=0; ty=0; }
    this.px+=(tx-this.px)*Math.min(1,A.dt*2);
    this.py+=(ty-this.py)*Math.min(1,A.dt*2);

    for(const c of A.CONST){
      const b=this.salience(c);
      const x=c.cx*A.W, y=c.cy*A.H, r=A.min()*0.30*(0.85+0.4*b);
      g.globalAlpha=0.05+0.05*b;
      g.drawImage(A.sprite(c.color),x-r,y-r,r*2,r*2);
      g.globalAlpha=1;
      c._rev=c._rev||0;
      const target=c.stars.filter(s=>A.visited[s.key]).length/c.stars.length;
      c._rev+=(target-c._rev)*Math.min(1,A.dt*0.9);
    }

    const marsh=!!A.flags.done_marsh, deep=!!A.flags.done_deep;
    const starPos=s=>{
      if(marsh){
        if(s.tx==null){ const c=A.CONST[(Math.random()*A.CONST.length)|0];
          s.tx=c.cx+(Math.random()-0.5)*0.09; s.ty=c.cy+(Math.random()-0.5)*0.09; }
        s.x+=(s.tx-s.x)*Math.min(1,A.dt*0.4);
        s.y+=(s.ty-s.y)*Math.min(1,A.dt*0.4);
      }
      let nx=s.x, ny=s.y;
      if(deep){ nx+=Math.sin(A.t*1.3+s.ph*3)*0.004; ny+=Math.cos(A.t*1.7+s.ph*2)*0.004; }
      return [nx*A.W+this.px*s.d*22, ny*A.H+this.py*s.d*22];
    };
    if(!this._pal) this._pal=['200,215,255','228,236,250','255,240,214'].map(cc=>
      Array.from({length:10},(_,i)=>`rgba(${cc},${(0.06+i*0.024).toFixed(3)})`));
    if(!this._bk) this._bk=Array.from({length:3},()=>Array.from({length:10},()=>[]));
    for(let ci=0;ci<3;ci++)for(let bi=0;bi<10;bi++)this._bk[ci][bi].length=0;
    const N=Math.min(this.ambient.length,A.Q.ambient);
    for(let i=6;i<N;i++){
      const s=this.ambient[i];
      const [x,y]=starPos(s);
      const a=rm?0.16:0.10+0.16*(0.5+0.5*Math.sin(A.t*s.sp+s.ph));
      const bi=Math.max(0,Math.min(9,Math.round((a-0.06)/0.024)));
      this._bk[s.ci][bi].push(x,y,s.r*(0.7+0.6*s.d));
    }
    for(let ci=0;ci<3;ci++)for(let bi=0;bi<10;bi++){
      const bkt=this._bk[ci][bi]; if(!bkt.length) continue;
      g.fillStyle=this._pal[ci][bi];
      g.beginPath();
      for(let j=0;j<bkt.length;j+=3){ const x=bkt[j],y=bkt[j+1],r=bkt[j+2];
        g.moveTo(x+r,y); g.arc(x,y,r,0,7); }
      g.fill(); }

    for(let i=0;i<6&&i<N;i++){
      const s=this.ambient[i]; const [x,y]=starPos(s);
      const a=rm?0.5:0.35+0.2*(0.5+0.5*Math.sin(A.t*s.sp+s.ph));
      g.fillStyle=`rgba(235,240,255,${a.toFixed(3)})`;
      g.beginPath(); g.arc(x,y,s.r,0,7); g.fill();
      g.strokeStyle=`rgba(235,240,255,${(a*0.45).toFixed(3)})`; g.lineWidth=1;
      const L=s.r*5;
      g.beginPath(); g.moveTo(x-L,y); g.lineTo(x+L,y); g.moveTo(x,y-L); g.lineTo(x,y+L); g.stroke();
    }

    if(A.Q.streaks && !rm){
      this.streakT-=A.dt;
      if(this.streakT<=0){ this.streakT=10+Math.random()*20;
        this.streaks.push({x:A.W*(0.2+Math.random()*0.8),y:Math.random()*A.H*0.5,
          vx:-(240+Math.random()*260),vy:120+Math.random()*90,t:0}); }
      g.lineWidth=1.4; g.lineCap='round';
      for(const st of this.streaks){ st.t+=A.dt; st.x+=st.vx*A.dt; st.y+=st.vy*A.dt;
        const a=Math.max(0,1-st.t/0.9), seg=0.045;
        for(let k=0;k<3;k++){
          g.strokeStyle=`rgba(235,240,255,${(a*(0.8-k*0.22)).toFixed(3)})`;
          g.beginPath(); g.moveTo(st.x-st.vx*seg*k, st.y-st.vy*seg*k);
          g.lineTo(st.x-st.vx*seg*(k+1), st.y-st.vy*seg*(k+1)); g.stroke(); } }
      this.streaks=this.streaks.filter(s=>s.t<0.9);
    } else if(this.streaks.length) this.streaks.length=0;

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
      if(A.flags['done_'+c.id]&&c._R){
        g.strokeStyle=A.rgba(c.color,0.10); g.lineWidth=1;
        g.beginPath(); g.arc(c.cx*A.W,c.cy*A.H,c._R+14,0,7); g.stroke(); }
    }

    g.lineWidth=1; g.strokeStyle='rgba(200,215,255,0.13)';
    for(const [a,b] of A.edges){
      const sa=A.starByKey[a], sb=A.starByKey[b]; if(!sa||!sb) continue;
      g.beginPath(); g.moveTo(sa.nx*A.W,sa.ny*A.H); g.lineTo(sb.nx*A.W,sb.ny*A.H); g.stroke();
    }

    const hr=Math.max(26,A.min()*0.045);
    const gr=Math.max(7,A.min()*0.015)*(A.touch?1.4:1);
    for(const c of A.CONST){
      const b=this.salience(c);
      for(const s of c.stars){
        const p={x:s.nx*A.W, y:s.ny*A.H}; const vis=A.visited[s.key];
        if(vis){
          const R=A.min()*0.05;
          g.globalAlpha=0.5+0.4*b;
          g.drawImage(A.sprite(c.color),p.x-R,p.y-R,R*2,R*2);
          g.globalAlpha=1;
          const gl=A.GLYPHS[s.key];
          if(gl) gl(g,p.x,p.y,gr,c.color);
          else { g.fillStyle=c.color; g.beginPath(); g.arc(p.x,p.y,Math.max(2.5,A.min()*0.006),0,7); g.fill(); }
        } else {
          g.fillStyle=`rgba(235,240,255,${(0.25+0.45*b).toFixed(3)})`;
          g.beginPath(); g.arc(p.x,p.y,Math.max(1.5,A.min()*0.0035),0,7); g.fill();
        }
        if(this.hover===s){
          g.strokeStyle='rgba(255,255,255,0.6)'; g.lineWidth=1;
          g.beginPath(); g.arc(p.x,p.y,hr*0.55,0,7); g.stroke();
          A.text(g,vis?A.tr('star.tip',A.nm(s.name),A.nm(s.topic)):A.tr('unresolved'),p.x,p.y+hr*0.55+16,0.015);
        }
      }
      if(c.stars.some(s=>A.visited[s.key])){
        if(c._spl!==A.settings.lang){ c._spaced=A.nm(c.name).split('').join(' '); c._spl=A.settings.lang; }
        const ly=Math.max(30,c._topNy*A.H-24);
        A.font(g,0.022,600); g.fillStyle='rgba(255,255,255,0.4)'; g.textAlign='center';
        g.fillText(c._spaced, c.cx*A.W, ly);
        A.font(g,0.014); g.fillStyle='rgba(255,255,255,0.22)';
        g.fillText(A.nm(c.field), c.cx*A.W, ly+18);
      }
    }

    if(!A.flags.firststar){
      const s=A.starByKey.gaze;
      if(s){ const p={x:s.nx*A.W,y:s.ny*A.H}; const pu=0.5+0.5*Math.sin(A.t*2.2);
        g.strokeStyle=`rgba(255,215,107,${(0.22+0.3*pu).toFixed(3)})`; g.lineWidth=1.5;
        g.beginPath(); g.arc(p.x,p.y,24+7*pu,0,7); g.stroke(); } }

    if(this.label && A.t-this.label.t<1.6){
      const s=this.label.s; const p={x:s.nx*A.W,y:s.ny*A.H};
      A.text(g,A.visited[s.key]?A.nm(s.name):A.tr('unresolved'),p.x,p.y-hr*0.7,0.015);
    }

    const dx=A.W-A.min()*0.045, dy=A.H*0.5;
    const sh=0.5+0.5*Math.sin(A.t*1.5);
    g.strokeStyle=A.flags.east?`rgba(255,215,107,${0.4+0.25*sh})`:`rgba(255,255,255,${0.12+0.08*sh})`;
    g.lineWidth=1; g.strokeRect(dx-A.min()*0.018,dy-A.min()*0.05,A.min()*0.036,A.min()*0.1);
    if(A.flags.east){
      const gr2=g.createRadialGradient(dx,dy,0,dx,dy,A.min()*0.05);
      gr2.addColorStop(0,'rgba(255,215,107,0.12)'); gr2.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr2; g.fillRect(dx-A.min()*0.05,dy-A.min()*0.05,A.min()*0.1,A.min()*0.1);
    }

    if(A.endingReady && !A.stats.ended){
      const ex=A.W*0.5, ey=A.H*0.34, pu=0.5+0.5*Math.sin(A.t*2);
      const gr2=g.createRadialGradient(ex,ey,0,ex,ey,A.min()*0.09);
      gr2.addColorStop(0,`rgba(255,215,107,${0.25+0.2*pu})`); gr2.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=gr2; g.fillRect(ex-A.min()*0.09,ey-A.min()*0.09,A.min()*0.18,A.min()*0.18);
      g.save(); g.translate(ex,ey); g.rotate(Math.sin(A.t*0.8)*0.08);
      const ew=A.min()*0.03, eh=A.min()*0.02;
      g.fillStyle='rgba(255,215,107,0.92)'; g.strokeStyle='rgba(4,5,10,0.9)'; g.lineWidth=1;
      g.fillRect(-ew/2,-eh/2,ew,eh); g.strokeRect(-ew/2,-eh/2,ew,eh);
      g.beginPath(); g.moveTo(-ew/2,-eh/2); g.lineTo(0,eh*0.15); g.lineTo(ew/2,-eh/2); g.stroke();
      g.restore();
      for(let k=0;k<5;k++){ const a=A.t*0.7+k/5*6.283;
        g.fillStyle=`rgba(255,215,107,${0.3+0.3*pu})`;
        g.beginPath(); g.arc(ex+Math.cos(a)*A.min()*0.045,ey+Math.sin(a)*A.min()*0.03,1.5,0,7); g.fill(); }
      A.text(g,A.tr('envelope'), ex, ey+A.min()*0.05, 0.016);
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
      tip.textContent=A.visited[s.key]?A.tr('star.tip',A.nm(s.name),A.nm(s.topic)):A.tr('unresolved');
    } else tip.style.display='none';
  },

  down(x,y){
    if(A.endingReady && !A.stats.ended){
      if(Math.hypot(x-A.W*0.5,y-A.H*0.34)<A.min()*0.08){ A.runEnding(); return; }
    }
    const s=this.hit(x,y);
    if(s){
      this.hover=null; this.label=null;
      A.$('#tip').style.display='none';
      A.fade(()=>A.startExercise(s.key),{kind:'in',sx:s.nx*A.W,sy:s.ny*A.H});
      return;
    }
    const dx=A.W-A.min()*0.045, dy=A.H*0.5;
    if(Math.abs(x-dx)<A.min()*0.03 && Math.abs(y-dy)<A.min()*0.05){
      if(!A.flags.east){ A.flags.east=true; A.chime(300,0.6,0.08);
        A.toast(A.tr('door.open')); A.save();
        if(!A.flags.doorletter){ A.flags.doorletter=true; A.save();
          A.page(`<div class="r-head">${A.tr('door.letterhead')}</div><div class="letter">${A.tr('door.letter')}</div>`,{ok:A.tr('keepletter')}); } }
      return;
    }
    const hr2=Math.max(30,A.min()*0.05)*2.2; let best=null,bd=1e9;
    for(const c of A.CONST) for(const st of c.stars){
      const d=Math.hypot(x-st.nx*A.W,y-st.ny*A.H);
      if(d<bd){bd=d;best=st;} }
    if(best&&bd<hr2) this.label={s:best,t:A.t};
  }
};
