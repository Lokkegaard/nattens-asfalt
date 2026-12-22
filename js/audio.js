// Al lyd syntetiseres live – ingen lydfiler.
/* Hver bils motor. Lyden bygges af ét tryk pr. tænding, i den rigtige bils rytme.
   f: tændinger [tidspunkt i omløbet 0-1, styrke]  red: omdrejninger ved fuldt udslag  w: hvor langt hvert tryk er  rasp: hvæs i trykket
   lump: ujævn gang  drive: hårdhed  res: udstødningens klang [Hz, smalhed, dB]  lp: lysstyrke  v: lydstyrke, målt så bilerne er lige høje
   turbo: {g styrke, f hyletone, lag sekunder, blow}  pop: knald ved gasslip  ev: [tone, styrke, form] for elbiler, lo-hi i Hz */
const even=(n,a=[1])=>Array.from({length:n},(_,i)=>[i/n,a[i%a.length]]);
// V8 med krydsaksel: siderne tænder V H V V H V H H, og derfor bobler den. Fladaksel skifter side hver gang
const CROSS=b=>[1,b,1,1,b,1,b,b].map((a,i)=>[i/8+(a===b?.012:0),a]);
const ENG={
  mini:  {f:even(4,[1,.55,.92,.60]),red:6000,w:.50,rasp:.30,lump:.10,drive:1.5,res:[[190,1.4,7],[620,2,6],[1500,2,3]],lp:2500,v:.258},
  amazon:{f:even(4,[1,.82,.95,.80]),red:5600,w:.62,rasp:.16,lump:.09,drive:1.3,res:[[120,1.2,8],[380,1.6,6],[900,2,-3]],lp:1900,v:.284},
  v240:  {f:even(4,[1,.94,.98,.92]),red:5900,w:.72,rasp:.07,lump:.04,drive:1.0,res:[[95,1.2,7],[270,1.5,4],[1100,1,-7]],lp:1400,v:.435},
  p205:  {f:even(4,[1,.86,.97,.90]),red:6500,w:.42,rasp:.24,lump:.05,drive:1.4,res:[[240,1.6,5],[780,2.2,8],[2100,2,3]],lp:2900,v:.271},
  golf:  {f:even(4,[1,.92,.98,.90]),red:7200,w:.44,rasp:.28,lump:.04,drive:1.6,res:[[210,1.4,5],[880,2.6,9],[1500,2,5]],lp:3000,v:.253},
  mx5:   {f:even(4,[1,.95,.99,.95]),red:7200,w:.70,rasp:.08,lump:.03,drive:1.3,res:[[150,1.4,6],[360,2.6,9],[1250,1.5,-5]],lp:2100,v:.276},
  ae86:  {f:even(4,[1,.90,.98,.94]),red:7700,w:.36,rasp:.34,lump:.04,drive:1.8,res:[[260,1.4,4],[950,2.4,8],[2600,2,6]],lp:4000,v:.236},
  m3:    {f:even(4,[1,.80,.96,.84]),red:7250,w:.40,rasp:.40,lump:.06,drive:2.4,res:[[150,1.3,6],[700,2,9],[1900,2.4,6]],lp:3700,v:.209,pop:2},
  delta: {f:even(4,[1,.88,.97,.86]),red:6500,w:.56,rasp:.28,lump:.06,drive:2.0,res:[[130,1.2,8],[430,1.8,7],[1400,2,2]],lp:2500,v:.203,turbo:{g:.9,f:6100,lag:.50,blow:'flagr'},pop:2},
  s14:   {f:even(4,[1,.93,.99,.91]),red:7000,w:.58,rasp:.18,lump:.04,drive:1.7,res:[[110,1.2,8],[340,1.8,7],[1150,2,3]],lp:2400,v:.235,turbo:{g:.8,f:6900,lag:.32,blow:'flagr'}},
  // boksermotor med ulige lange manifoldrør: trykkene kommer parvis skævt
  sti:   {f:[[0,1],[.205,.58],[.5,.94],[.715,.52]],red:6900,w:.60,rasp:.20,lump:.10,drive:1.8,res:[[88,1.2,10],[230,1.6,7],[760,2,3]],lp:2100,v:.224,turbo:{g:.7,f:5600,lag:.38,blow:'pust'}},
  // tre cylindre
  arona: {f:even(3,[1,.94,.98]),red:6500,w:.54,rasp:.12,lump:.05,drive:1.3,res:[[150,1.4,7],[420,2,6],[1200,2,1]],lp:2200,v:.262,turbo:{g:.4,f:7000,lag:.30,blow:'pust'}},
  yaris: {f:even(3,[1,.90,.96]),red:7000,w:.46,rasp:.26,lump:.05,drive:1.9,res:[[165,1.5,8],[560,2,7],[1450,2,4]],lp:2900,v:.255,turbo:{g:.7,f:7600,lag:.22,blow:'pust'},pop:1},
  // rækkeseksere
  e36:   {f:even(6,[1,.96,.99]),red:6700,w:.62,rasp:.10,lump:.02,drive:1.2,res:[[200,1.4,5],[480,2,6],[1300,2,4]],lp:2700,v:.217},
  supra: {f:even(6,[1,.95,.98]),red:7000,w:.74,rasp:.12,lump:.03,drive:1.7,res:[[105,1.2,9],[310,1.8,7],[900,2,2]],lp:2200,v:.169,turbo:{g:1,f:5200,lag:.55,blow:'pust'}},
  r34:   {f:even(6,[1,.90,.98,.93,.97,.88]),red:8000,w:.50,rasp:.24,lump:.03,drive:2.2,res:[[140,1.3,7],[620,2.2,9],[1650,2.4,5]],lp:3300,v:.186,turbo:{g:.9,f:6600,lag:.34,blow:'flagr'},pop:2},
  // V6 med to adskilte udstødninger
  gtr:   {f:even(6,[1,.62]),red:7100,w:.64,rasp:.26,lump:.03,drive:2.4,res:[[92,1.2,9],[260,1.6,6],[1050,2,5]],lp:2700,v:.165,turbo:{g:.8,f:7200,lag:.20,blow:'pust'},pop:1},
  // boksersekser: de to sider klinger ikke ens
  p911:  {f:even(6,[1,.72,.94]),red:7300,w:.38,rasp:.36,lump:.03,drive:2.0,res:[[180,1.3,6],[540,2.6,9],[2300,2.4,7]],lp:4100,v:.207,pop:1},
  mustang:{f:CROSS(.42),red:5400,w:.86,rasp:.22,lump:.18,drive:2.0,res:[[92,1.2,9],[270,1.8,8],[900,2,6]],lp:2500,v:.203,pop:1},
  chal:  {f:CROSS(.30),red:5200,w:1.00,rasp:.30,lump:.24,drive:2.8,res:[[62,1.1,11],[150,1.5,8],[420,2,5]],lp:1800,v:.231,pop:2},
  c8:    {f:CROSS(.58),red:6600,w:.62,rasp:.26,lump:.06,drive:2.6,res:[[96,1.2,8],[330,1.8,7],[1250,2,6]],lp:3300,v:.153,pop:2},
  f40:   {f:even(8,[1,.80]),red:7750,w:.46,rasp:.34,lump:.05,drive:2.6,res:[[160,1.3,6],[740,2.2,9],[2000,2.4,7]],lp:3900,v:.165,turbo:{g:1,f:5900,lag:.60,blow:'pust'},pop:4},
  // elbiler
  id3:   {ev:[[1,.50],[2,.10],[6,.05]],lo:90,hi:1150,up:1,lp:3500,hiss:700,ve:.081},
  id4:   {ev:[[1,.46],[1.5,.14],[5,.05]],lo:80,hi:1020,up:1,lp:3000,hiss:800,ve:.083},
  mache: {ev:[[.5,.34,'triangle'],[1,.34],[1.51,.18],[4,.06]],lo:110,hi:1350,up:.9,lp:4200,hiss:900,ve:.095},
  tm3:   {ev:[[1,.30],[2.02,.34],[4,.16],[9.03,.07]],lo:150,hi:1900,up:.8,lp:9000,hiss:1600,ve:.083},
  taycan:{ev:[[.25,.50,'triangle'],[.378,.34,'triangle'],[.5,.30,'sawtooth'],[1,.22],[3.01,.08]],lo:170,hi:1250,up:.9,lp:3200,hiss:500,ve:.178},
  // Ioniq 5 N spiller benzinmotor i højttalerne og lader som om, den skifter gear
  ioniq: {f:even(4,[1,.80,.95,.76]),red:8000,w:.50,rasp:.22,lump:.02,drive:2.6,res:[[120,1.3,8],[480,2,8],[1500,2,5]],lp:2700,v:.150,gears:8,pop:3,ev:[[1,.30],[2.5,.16]],lo:200,hi:1700,up:.8,hiss:900,ve:.035},
};
const Snd={ctx:null,muted:false,e:null,
  init(){ if(this.ctx){this.ctx.resume();return;} const A=window.AudioContext||window.webkitAudioContext; if(!A)return; this.ctx=new A(); this.out=this.ctx.createGain(); this.out.gain.value=this.muted?0:.5; this.out.connect(this.ctx.destination);
    const b=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=b; },
  mute(m){this.muted=m;if(this.ctx)this.out.gain.value=m?0:.5;},
  // motor: lyden af én bil. idle: holder stille, så Ioniqs kunstige gear ikke skifter
  engine(car){ if(!this.ctx)return;this.stop();this.e=this.voice(this.ctx,this.out,car); },
  set(r,load,skid,idle){ if(this.e)this.e.set(r,load,skid,this.ctx.currentTime,idle); },
  stop(){ clearInterval(this.dm);if(this.e)this.e.stop(this.ctx.currentTime);this.e=null; },
  // prøvelyt: tomgang, to gaspust og et langt træk
  demo(car){ if(!this.ctx)return;this.engine(car);const t0=performance.now();let r=.13;this.dm=setInterval(()=>{const t=(performance.now()-t0)/1000,on=t>.9&&t<1.15||t>1.8&&t<2.1||t>2.8&&t<4.3;if(t>5.6)return this.stop();r=clamp(r+(on?(t>2.8?.62:1.9):-.75)*.025,.13,.97);this.set(r,on?1:0,false,t<2.7);},25); },
  // ét omløb af motoren (to omdrejninger) gentaget 24 gange med små tilfældige udsving
  loop(c,k){ const m=ENG[k];if(m.b)return m.b;const T=120/(m.red*.5),sr=c.sampleRate,N=24,n=Math.round(T*N*sr),d=new Float32Array(n),rn=(a=>()=>{a=(a*16807)%2147483647;return a/2147483647*2-1;})(k.length*7919+m.red),gap=T/m.f.length;
    for(let q=0;q<N;q++){const cyc=1+rn()*m.lump;m.f.forEach(([at,amp])=>{const a=amp*cyc*(1+rn()*.06),t0=(q+at)*T+rn()*gap*m.lump*.10,i0=Math.round(t0*sr),w=gap*m.w,len=Math.min(n,Math.round(w*7*sr));let z=0;
      for(let i=0;i<len;i++){const u=i/sr,x=u/w;z+=(rn()-z)*.45;d[((i0+i)%n+n)%n]+=a*Math.min(1,u/.00025)*(Math.exp(-x)*Math.cos(2.3*x)+m.rasp*z*Math.exp(-x*1.3));}});}
    let mean=0,e=0;for(const v of d)mean+=v/n;for(const v of d)e+=(v-mean)**2/n;e=.22/Math.sqrt(e);const b=c.createBuffer(1,n,sr),o=b.getChannelData(0);for(let i=0;i<n;i++)o[i]=(d[i]-mean)*e;return m.b=b; },
  voice(c,out,car){ const m=ENG[car.model],tl=car.up?.turbo||0,ml=car.up?.motor||0,tu=m.turbo||(tl&&!m.ev?{g:.4,f:5200,lag:.35,blow:'pust'}:null),N=[],src=[],now=c.currentTime;
    const G=v=>{const g=c.createGain();g.gain.value=v;N.push(g);return g;},B=(type,f,q=1,g=0)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.gain.value=g;N.push(b);return b;},chain=(...a)=>a.reduce((x,y)=>(x.connect(y),y)),OSC=(type,f)=>{const o=c.createOscillator();o.type=type;o.frequency.value=f;o.start();src.push(o);return o;},NS=()=>{const n=c.createBufferSource();n.buffer=this.noise;n.loop=true;n.start();src.push(n);return n;};
    const master=G(1),sk=G(0);master.connect(out);chain(NS(),B('bandpass',1700),sk,out);let mot,lp,mg,wh=[],wg,th,tg,hg;
    if(m.f){ mot=c.createBufferSource();mot.buffer=this.loop(c,car.model);mot.loop=true;mot.playbackRate.value=.26;mot.start();src.push(mot);
      const sh=c.createWaveShaper(),cv=new Float32Array(257),dr=m.drive*(1+ml*.12);for(let i=0;i<257;i++){const x=i/128-1;cv[i]=Math.tanh(x*dr+.12)-Math.tanh(.12);}sh.curve=cv;sh.oversample='2x';N.push(sh);
      lp=B('lowpass',900,.6);mg=G(0);chain(mot,sh,B('highpass',38,.7),...m.res.map(([f,q,g])=>B('peaking',f,q,g)),lp,mg,master); }
    if(m.ev){ wg=G(0);const f=B('lowpass',m.lp||7000,.5);wg.connect(f);f.connect(master);wh=m.ev.map(([k,a,t])=>{const o=OSC(t||'sine',200),g=G(a);o.connect(g);g.connect(wg);o.k=k;return o;});hg=G(0);chain(NS(),B('bandpass',m.hiss||900,.7),hg,master); }
    if(tu){ th=OSC('sine',2000);tg=G(0);th.connect(tg);tg.connect(master);hg=G(0);hg.f=B('bandpass',2500,2.5);chain(NS(),hg.f,hg,master); }
    const burst=(t,f0,f1,v,d,q=1)=>{const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+d);n.connect(f);f.connect(g);g.connect(master);n.start(t,Math.random()*.4);n.stop(t+d+.02);};
    let pr=.12,pl=0,boost=0,pt=now,last=-9;
    return{set:(r,load,skid,t,idle)=>{ const dt=clamp(t-pt,0,.1),off=r<=0;pt=t;r=clamp(r,.12,1);let x=r;
        if(m.gears&&!idle){const q=Math.min(m.gears-1e-6,r*m.gears),g=Math.floor(q);x=g?.60+.36*(q-g):Math.max(.12,q*.96);}
        if(mot){mot.playbackRate.setTargetAtTime(x*2,t,.022);lp.frequency.setTargetAtTime((m.lp||2600)*(.22+.40*x+load*(.22+.35*x)),t,.04);mg.gain.setTargetAtTime(off?0:m.v*(1+ml*.05)*(1.32-.35*x+load*(.32+.08*x)),t,.04);}
        if(m.ev){const n=m.up?Math.pow(r,m.up):r;wh.forEach(o=>o.frequency.setTargetAtTime((m.lo+n*(m.hi-m.lo))*o.k,t,.03));wg.gain.setTargetAtTime(off?0:m.ve*(idle&&load<.1?.12:.42+load*.40+r*.18),t,.05);hg.gain.setTargetAtTime(m.ve*.10*r*r,t,.08);}
        // turboen er bagud for gassen og lukker luften ud, når man slipper eller skifter
        const fall=pr-x>.07,lift=pl>.5&&load<.5;
        if(tu){boost+=((load>.5?clamp((x-.28)*1.8,0,1):0)-boost)*Math.min(1,dt/tu.lag);th.frequency.setTargetAtTime(tu.f*(.35+.65*boost),t,.06);tg.gain.setTargetAtTime(tu.g*.030*boost*boost,t,.06);hg.f.frequency.setTargetAtTime(tu.f*(.30+.45*boost),t,.06);hg.gain.setTargetAtTime(tu.g*.10*boost,t,.06);}
        if((fall||lift)&&t-last>.4&&x+(fall?.1:0)>.45){last=t;
          if(tu&&boost>.35){const v=.30*tu.g*boost;if(tu.blow==='flagr')for(let i=0;i<7;i++)burst(t+i*(.034+i*.004),2300-i*130,1300-i*60,v*(1-i*.11),.030,1.6);else burst(t,4200,1500,v,.26,.9);boost*=.2;}
          if(m.pop)for(let i=0,n=1+Math.floor(Math.random()*m.pop);i<n;i++)burst(t+.03+i*.05+Math.random()*.05,rnd(380,700),160,.42+Math.random()*.3,.07,.8); }
        sk.gain.setTargetAtTime(skid?.11:0,t,.05);pr=x;pl=load; },
      stop:t=>{master.gain.setTargetAtTime(0,t,.04);sk.gain.setTargetAtTime(0,t,.04);src.forEach(o=>o.stop(t+.3));setTimeout(()=>{N.forEach(n=>n.disconnect());},450);} }; },
  tone(f,d=.12,type='square',v=.12){ if(!this.ctx)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g);g.connect(this.out);o.start();o.stop(c.currentTime+d); },
  hit(v=.5,fq=300,d=.3){ if(!this.ctx)return;const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;f.type='lowpass';f.frequency.value=fq;g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);n.connect(f);f.connect(g);g.connect(this.out);n.start();n.stop(c.currentTime+d); },
};
