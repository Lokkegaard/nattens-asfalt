// Ren køretøjsfysik uden grafik. Spiller og rivaler bruger præcis de samme regler.
const G = 9.81, clamp = (x,a,b)=>Math.max(a,Math.min(b,x)), rnd = (a,b)=>a+Math.random()*(b-a);
const pick = a=>a[Math.floor(Math.random()*a.length)];
const newCar = (model,o={})=>({model,color:o.color||pick(Object.keys(COLORS)),up:{...(o.up||{})},gearing:0,
  engine:o.engine??100,tires:o.tires??100,bodyc:o.bodyc??100});
// hvert trin giver lidt mindre end det forrige. Rutine (0-4) kommer af at køre løb i bilen
const EFF=[0,1,1.85,2.55,3.1], rutine=car=>{const x=car.xp||0;return x>=30?4:x>=18?3:x>=9?2:x>=3?1:0;};
function stats(car,wet){
  const m=MODELS[car.model],u=car.up,l=k=>EFF[u[k]||0],rt=rutine(car);
  const top=m.top*(1+.035*l('gear'))*(1+.14*car.gearing), n=m.gears;
  return {ev:!!m.ev, n, top, mass:m.mass*(1-.04*l('vaegt')),
    P:m.hk*735.5*.88*(1+(m.ev?.08:.10)*l('motor')+(m.ev?0:.12*l('turbo')))*(.75+.25*car.engine/100),
    mu:m.grip*(1+.06*l('daek'))*(1+.012*rt)*(.86+.14*car.tires/100)*(wet?.76:1), drv:m.drv,
    tops:Array.from({length:n},(_,i)=>n===1?top:top*Math.pow(.27,1-i/(n-1))),
    shiftT:(.42-.08*l('gear'))*(1-.06*rt), nos:u.nitro||0, hot:1+.12*l('turbo')};
}
const newSim = st=>({v:0,x:0,g:0,shift:0,heat:0,nos:st.nos,nosT:0,sug:0,launch:0,launchT:0,spin:0,blown:false});
// kølvand (sug, 0-1): bag en anden bil trækker du hurtigere og når lidt over topfarten i sidste gear. Bruges kun på landevejen
const SUG={gas:2.2,top:.10}, loft=(st,s)=>st.tops[s.g]*(s.g===st.n-1?1+SUG.top*(s.sug||0):1);
const revs = (st,s)=>s.v/st.tops[s.g];
function force(st,s,throttle){
  if(s.blown||s.shift>0||!throttle) return 0;
  const top=loft(st,s), r=s.v/top;
  if(r>=1) return 0;
  let pf,ref;
  if(st.ev){ pf=Math.min(1,Math.max(r,.02)/.33); ref=Math.max(s.v,.02*top); }
  else { const q=Math.max(r,.22); pf=q*(1.9-.9*q*q); ref=Math.max(s.v,.22*top); }
  return st.P*pf*(s.nosT>0?1.4:1)/ref*throttle;
}
function stepCar(st,s,inp,dt){
  if(s.shift>0) s.shift-=dt;
  if(s.nosT>0) s.nosT-=dt;
  let F=force(st,s,inp.throttle), lim=st.mu*st.mass*G*st.drv;
  s.spin=F>lim?F/lim:0;
  if(F>lim) F=lim*.92;
  if(s.launchT>0){ s.launchT-=dt; if(s.launch>0){F*=.72;s.spin=2;} else if(s.launch<0) F*=.62; }
  if(s.sug>0&&inp.throttle&&s.shift<=0&&!s.blown) F+=st.mass*SUG.gas*s.sug;
  const res=.5*1.22*.66*s.v*s.v+(s.v>.1?.012*st.mass*G:0)+(inp.brake?st.mu*st.mass*G*.85:0)+(inp.throttle?0:st.mass*.5);
  s.v=clamp(s.v+(F-res)/st.mass*dt,0,loft(st,s)*(st.ev?1:1.005)); s.x+=s.v*dt;
  if(!st.ev){ // motoren bliver varm på omdrejningsbegrænseren og under nitro
    const r=revs(st,s);
    if((r>.995&&inp.throttle&&s.g<st.n-1)||s.nosT>0) s.heat+=dt*(s.nosT>0?.085:.5)*st.hot; else s.heat=Math.max(0,s.heat-dt*.12);
    if(s.heat>=1) s.blown=true;
  }
}
// træthed (0-3) gør det gule felt smallere: start og skift skal rammes mere præcist
const shiftZone=t=>[.90+.018*(t||0),.992], launchZone=t=>[.5+.03*(t||0),.8-.03*(t||0)];
function shiftUp(st,s,tired=0){ // returnerer skiftets kvalitet
  if(s.g>=st.n-1||s.shift>0) return null;
  const r=revs(st,s), z=shiftZone(tired), q=r>=z[0]&&r<z[1]?'perfekt':r>=.78?'godt':'tidligt';
  s.g++; s.shift=st.shiftT*(q==='perfekt'?.35:q==='godt'?.8:1.15); return q;
}
const fireNos = s=>{ if(s.nos>0&&s.nosT<=0&&!s.blown&&s.v>1){s.nos--;s.nosT=2.2;return true} return false; };
// skifter ned, når farten falder under det lavere gears område. På landevejen skifter du selv op
function downGear(st,s){ if(s.shift<=0&&s.g>0&&s.v<st.tops[s.g-1]*.62){s.g--;s.shift=st.shiftT*.4;} }
function autoGear(st,s,upAt=.96){
  if(s.shift>0) return;
  if(s.g<st.n-1&&revs(st,s)>upAt){ s.g++; s.shift=st.shiftT*.6; }
  else if(s.g>0&&s.v<st.tops[s.g-1]*.62) s.g--;
}
// Idealtid på 402 m, vist i garagen og brugt til balancering
function quarter(car,wet=false,skill=1){
  const st=stats(car,wet), s=newSim(st), dt=1/120; let t=0;
  const up=.97-(1-skill)*.3;
  while(s.x<402&&t<60){ if(s.g<st.n-1&&s.shift<=0&&revs(st,s)>up) shiftUp(st,s); if(s.v>20) fireNos(s); stepCar(st,s,{throttle:1},dt); t+=dt; }
  return {t,v:s.v*3.6};
}
const curveSpeed=(mu,R)=>Math.sqrt(1.15*mu*G*Math.abs(R));
