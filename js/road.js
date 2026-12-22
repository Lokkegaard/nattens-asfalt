// Landevejsløb set bagfra. Bilen giver selv gas, og du skifter gear op, skifter mellem tre baner, hopper og bremser. Bilen skifter selv ned. Alle mål i meter.
// s.x er afstand langs vejen, s.lat er afstand fra midten (højre er plus). Vejen drejer kun i tegningen.
const SEG=5, LANE=3.2, GA=17, HOP=5.5;
function makeTrack(km=3,d=0){ // d: distriktet, der bestemmer landskabet
  const S=[];S.d=d;let y=3,k0=0,h=0,cx=0,cz=0;const N=km*1000/SEG,add=(n,dy)=>{const y0=y;for(let i=0;i<n;i++){y=y0+dy*(1-Math.cos(Math.PI*(i+1)/n))/2;S.push({y});}};
  add(40,0);let up=true;
  while(S.length<N){const q=rnd(2.5,6.5),dy=up?Math.min(q,13-y):-Math.min(q,y-.5);if(Math.abs(dy)>.5)add(Math.max(14,Math.round(Math.PI*Math.sqrt(Math.abs(dy)/2/rnd(.0020,.0032))/SEG)),dy);if(Math.random()<.4)add(Math.floor(rnd(8,26)),0);up=y>9?false:y<3?true:!up;}
  const finish=S.length;add(340,0);S.finish=finish;
  if(LAND[d].lift)for(const q of S)q.y+=LAND[d].lift;
  // sving: krumningen vokser og aftager blødt, og retningen holdes inden for godt 40 grader
  const K=new Float32Array(S.length);for(let i=26;i<S.length-40;){const n=Math.floor(rnd(18,46)),lim=.75,t=clamp(rnd(-.8,.8)-k0*.9,-lim-k0,lim-k0),a=clamp(t,-n*SEG/520,n*SEG/520);for(let j=0;j<n&&i+j<S.length;j++)K[i+j]=a*2/(n*SEG)*Math.sin(Math.PI*(j+.5)/n)**2;k0+=a;i+=n+Math.floor(rnd(0,14));}
  for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-1)].y,b=S[Math.min(S.length-1,i+1)].y;Object.assign(S[i],{c:Math.max(0,(2*S[i].y-a-b)/(SEG*SEG)),h,cx,cz});const m=h+K[i]*SEG/2;cx+=Math.cos(m)*SEG;cz+=Math.sin(m)*SEG;h+=K[i]*SEG;}
  return S;
}
function cat(S,k,x){const t=Math.max(0,x/SEG),i=Math.min(S.length-3,Math.floor(t)),f=Math.min(1,t-i),a=S[Math.max(0,i-1)][k],b=S[i][k],c=S[i+1][k],d=S[i+2][k];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));}
const yAt=(S,x)=>cat(S,'y',x), slopeAt=(S,x)=>(yAt(S,x+.8)-yAt(S,x-.8))/1.6;
// vejkoordinater til verden
const roadAt=(S,x,lat=0)=>{const h=x<0?0:cat(S,'h',x),cx=x<0?x:cat(S,'cx',x),cz=x<0?0:cat(S,'cz',x);return{p:[cx-Math.sin(h)*lat,yAt(S,x),cz+Math.cos(h)*lat],h,s:Math.atan(slopeAt(S,x))};};
// faste forhindringer: lav=kan springes over, hl=halv længde, top=højde
const OB={bom:{lav:1,hl:.35,top:.42,dmg:5},container:{hl:3.1,top:2.6,dmg:15},halm:{hl:1.3,top:1.5,dmg:9},kasser:{hl:1.0,top:1.9,dmg:9}};
// rivalernes kørsel. fejl: hvor tit de overser en række (ganges med 1,13 minus dygtighed), ro: sekunder de er vågne efter et sammenstød, red: hvor meget fart en dygtig rival redder,
// pres: [meter bagud, før de presser på, og meter til fuldt pres], sikker: [meter foran, før de kører sikkert, meter til fuld effekt, del af topfarten de højst letter]
const KOER={fejl:.24,ro:15,red:.34,pres:[10,60],sikker:[20,90,.28]};
// kølvand: bag er meter fra kofanger til kofanger, op og ned er sekunder om at bygge det op og miste det igen. De samme regler gælder for rivalen
const KOLV={bag:30,op:.8,ned:2};
// tæt overhaling: du forlader banen mindre end tid sekunder, før du ville have ramt (haar: på et hængende hår). Trafik og fast er, hvor meget af en nitro det giver. Højst max på lager. skub: et kort ryk fremad, som når man svinger ud af et kølvand
const TAET={tid:.6,haar:.34,trafik:.4,fast:.2,bonus:1.5,max:4,skub:[.6,1]};
// genveje: en smal sidevej til højre med to baner (3 og 4) og flere forhindringer. kort: hvor meget hurtigere man kommer frem på den. ind og ud er meter, hvor vejene hænger sammen i hver ende.
// bred: hvor langt landskabet rykkes ud. valg: rivalens chance for at tage den, plus en del efter dygtighed og pres
const GENV={kort:1.22,ind:75,ud:60,bred:8.8,valg:[.15,.45,.3]};
// ting på vejen: nitroflasker og kontanter på de farlige steder. hver: meter mellem dem på hovedvejen, vej og gen: hvor stor en del der er nitro, max: flasker pr. løb, kr: del af præmien pr. bundt
const TING={hver:330,vej:.3,gen:.45,max:3,kr:.04};
const genvejVed=(S,x)=>(S.gv||[]).find(g=>x>=g.a&&x<g.b);
// landskabet til højre for vejen rykkes ud, hvor der er en genvej, så der bliver plads
const vrid=(S,x,z)=>{if(z<5.9||!S.gv)return z;let w=0;for(const g of S.gv){const u=Math.min((x-g.a+60)/45,(g.b+65-x)/45);if(u>0){const t=Math.min(1,u);w=Math.max(w,t*t*(3-2*t));}}return z+w*GENV.bred*Math.min(1,(z-5.9)/.2);};
class RoadRace{
  constructor(o){ this.o=o;const S=this.S=makeTrack(o.km||3,o.d||0);this.len=S.finish*SEG;this.st=stats(o.me,o.wet);this.s=newSim(this.st);this.rst=stats(o.rival.car,o.wet);this.r=newSim(this.rst);
    this.nm=BODY[o.me.model].L/2;this.nr=BODY[o.rival.car.model].L/2;this.s.x=-.4-this.nm;this.r.x=-.4-this.nr;for(const[c,l]of[[this.s,0],[this.r,-1]])Object.assign(c,{lane:l,from:l,lat:l*LANE,y:S[0].y,vy:0,air:false,pitch:0,lv:0});
    this.t=0;this.green=3;this.msg='Gør dig klar';this.msgT=3;this.body=0;this.hits=0;this.wear=4;this.shake=0;this.done=0;this.jumps=0;this.inv=0;this.slow=0;this.fyld=0;this.taette=0;
    this.spor=[];this.n=0;this.layout();this.cop=o.heat>=40?{x:-1,state:0,v:0,lat:0,catch:0,t:0}:null; Snd.engine(o.me); }
  // rækker af forhindringer med plads efter bilens fart. Der er altid en bane fri eller en lav bom
  layout(){ const S=this.S,ref=clamp(this.st.top*.72,30,62);this.ob=[];this.tr=[];
    const seen=x=>{const a=x-ref*1.5,ya=yAt(S,a)+2.9,yb=yAt(S,x)+.4;for(let q=.1;q<1;q+=.1)if(yAt(S,a+(x-a)*q)>ya+(yb-ya)*q)return false;return true;},tall=()=>pick(['container','halm','kasser','halm','kasser']);
    let x=Math.max(170,ref*3.4),n=0,free=0;while(x<this.len-110){ for(let i=0;i<8&&!seen(x);i++)x+=14;if(x>this.len-110)break;
      const k=Math.random(),hard=clamp(x/this.len*.5+this.o.rival.skill*.6-.2,0,1),L=[-1,0,1],put=(l,type,d=0)=>this.ob.push({x:x+d,lane:l,lat:l*LANE,type,...OB[type]});
      if(k<.30-.12*hard)put(pick(L),tall());
      else if(k<.62){const f=clamp(free+pick([-1,1]),-1,1);free=f;for(const l of L)if(l!==f)put(l,Math.random()<.22?'bom':tall());}
      else if(k<.78){for(const l of L)put(l,'bom');}
      else if(k<.78+.14*hard){const f=pick(L);for(const l of L)put(l,l===f?'bom':tall());}
      else{const lane=Math.random()<.55?-1:pick([0,1]),c={model:pick(['p205','v240','e36','golf','id3','mini','amazon','arona','id4']),up:{},bodyc:90,paint:pick(['#87908e','#5c6b70','#8d4f3c','#3f5b6b','#b5ad98'])};this.tr.push({x:0,at:x,lane,lat:lane*LANE,v:lane<0?-rnd(9,13):rnd(11,16),on:false,car:c,hl:2.1,top:1.35,dmg:12});}
      n++;x+=ref*rnd(1.55,2.35)*(1-.14*hard); }
    // trafikkens egen bane holdes fri der, hvor den kommer kørende
    for(const q of this.tr){const a=q.at-(q.v<0?45:150),b=q.at+(q.v<0?140:40);this.ob=this.ob.filter(o=>o.lane!==q.lane||o.x<a||o.x>b);}
    if(this.genveje())this.lavGenveje(ref,seen,tall);
    if(this.o.gv==null||this.o.gv>1)this.lavTing(ref); }
  genveje(){return this.o.gv!==0;}
  // én eller to genveje. Der er fri bane, hvor man drejer fra og kommer ud igen
  lavGenveje(ref,seen,tall){ const S=this.S,n=this.len<1100?0:this.len<1900?1:2;S.gv=[];
    for(let i=0;i<n;i++){const a=Math.round(Math.max(330,this.len*(n===1?rnd(.32,.42):i?rnd(.57,.64):rnd(.19,.27)))/SEG)*SEG,b=a+Math.round(rnd(330,430)/SEG)*SEG,g={a,b,ind:a+GENV.ind,ud:b-GENV.ud};if(b>this.len-170)break;S.gv.push(g);
      const fri=(x0,x1)=>this.ob=this.ob.filter(q=>q.lane!==1||q.x<x0||q.x>x1);fri(a-ref*.7,g.ind+ref*.6);fri(g.ud-15,b+ref*1.4);this.tr=this.tr.filter(q=>q.lane!==1||!(q.at>a-160&&q.at<g.ind+60||q.at>g.ud-160&&q.at<b+200));
      let x=g.ind+ref*.75,l=pick([3,4]);while(x<g.ud-ref*.35){for(let j=0;j<4&&!seen(x);j++)x+=10;const k=Math.random(),put=(l,type)=>this.ob.push({x,lane:l,lat:l*LANE,type,...OB[type]});
        if(k<.24){put(3,'bom');put(4,'bom');}else{if(k<.8)l=7-l;put(l,tall());if(k>.86)put(7-l,'bom');}
        x+=ref*rnd(1.05,1.5);} } }
  // over en bom (så man skal hoppe), lige bag en høj forhindring eller klemt ind ved siden af den på genvejen
  lavTing(ref){ this.ting=[];let n=0;const K=[];for(const q of this.ob){const gen=q.lane>2,spaerret=(l,a,b)=>this.ob.some(o=>o!==q&&o.lane===l&&o.x+o.hl>a&&o.x-o.hl<b);
      if(q.lav)K.push({x:q.x,lane:q.lane,h:1,gen});else{const x=q.x+q.hl+ref*.4;if(!spaerret(q.lane,q.x,x+ref*.75)&&!(gen&&!genvejVed(this.S,x+ref*.3)))K.push({x,lane:q.lane,h:0,gen});if(gen&&!spaerret(7-q.lane,q.x-6,q.x+6))K.push({x:q.x,lane:7-q.lane,h:0,gen});}}
    const tag=(k,nit)=>{if(nit&&n>=TING.max)nit=false;if(nit)n++;this.ting.push({x:k.x,lane:k.lane,lat:k.lane*LANE,h:k.h,type:nit?'nitro':'penge'});},vaelg=(L,m)=>{const T=[];while(L.length&&T.length<m){const k=L.splice(Math.floor(Math.random()*L.length),1)[0];if(!T.some(t=>Math.abs(t.x-k.x)<ref*1.2))T.push(k);}return T;};
    for(const g of this.S.gv||[])vaelg(K.filter(k=>k.gen&&k.x>g.a&&k.x<g.b),2).forEach((k,i)=>tag(k,Math.random()<TING.gen));
    for(let x=TING.hver;x<this.len-150;x+=TING.hver)for(const k of vaelg(K.filter(k=>!k.gen&&k.x>=x&&k.x<x+TING.hver*.8),1))tag(k,Math.random()<TING.vej); }
  // samler op. Rivalen snupper også en flaske, hvis den ligger i deres bane
  saml(){ const{s,r}=this;for(const q of this.ting||[]){if(q.tag!=null)continue;const naar=(c,n)=>Math.abs(q.x-c.x)<n+.7&&Math.abs(q.lat-c.lat)<1.35&&(q.h?c.y-yAt(this.S,c.x)>.22:c.y-yAt(this.S,c.x)<1.3);
      if(naar(s,this.nm)){const kr=this.o.kr||0;q.tag=this.t;if(q.type==='nitro'){this.flasker=(this.flasker||0)+1;if(s.nos<TAET.max)s.nos++;this.say(this.st.ev?'+1 boost':'+1 nitro',.9);Snd.tone(660,.09,'sine');Snd.tone(990,.2,'sine');}
        else{this.penge=(this.penge||0)+kr;this.say(`+${kr.toLocaleString('da-DK')} kr.`,.9);Snd.tone(1175,.07,'triangle');Snd.tone(1568,.18,'triangle');}}
      else if(q.type==='nitro'&&naar(r,this.nr)){q.tag=this.t;q.riv=1;if(r.nos<TAET.max)r.nos++;} } }
  // flytter en bil hen mod genvejen og ind på den. Bruges af rivalen og af føreren, der finder dagens bedste tid
  modGenvej(c,ok=()=>true){ const g=(this.S.gv||[]).find(g=>c.x>g.a-190&&c.x<g.ind);if(!g||c.lane>1||c.air)return false;const l=c.lane===1?3:c.lane+1;return ok(l)&&this.ahead(c,l,2).t>1.1&&this.move(c,1); }
  // på genvejen kommer man hurtigere frem, og hvor den slutter, føres man tilbage på vejen
  genvej(c,dt){ const g=genvejVed(this.S,c.x);if(c.lat>6.4&&g)c.x+=c.v*(GENV.kort-1)*dt;if(c.lane>2&&(!g||c.x>g.ud)){c.lane=c.from=1;return true;}return false; }
  coast(){return false;}
  // skub til rivalen tælles højst én gang hvert andet sekund. De husker det, hvis der er mere end to
  skub(){ if(this.t>(this.puT||0)){this.puf=(this.puf||0)+1;this.puT=this.t+2;} }
  say(m,t=1.2){this.msg=m;this.msgT=t;}
  press(a){ const s=this.s;if(this.t<=this.green-.4||this.finished)return;
    if(a==='left'||a==='right')this.move(s,a==='left'?-1:1);
    else if(a==='hop')this.hop(s);
    else if(a==='down'){if(s.air){s.vy=Math.min(s.vy,-9);s.slam=1;}else this.slow=.45;}
    else if(a==='shift')this.gear();
    else if(a==='nos'&&this.t>this.green&&fireNos(s)){Snd.hit(.5,2400,.9);this.say(this.st.ev?'Boost':'Nitro',.8);} }
  // gearskift som i duellen: i det gule felt går skiftet hurtigst
  gear(){ if(this.st.ev||this.finished||this.t<this.green||this.auto)return;const q=shiftUp(this.st,this.s,this.o.tired);if(!q)return;this.skift=(this.skift||0)+1;Snd.hit(.4,700,.09);if(q==='perfekt'){this.perfect=(this.perfect||0)+1;Snd.tone(880,.1,'sine');}this.say(q==='perfekt'?'Perfekt skift':q==='godt'?'Godt skift':'For tidligt',.8); }
  move(c,d){ const g=genvejVed(this.S,c.x),aaben=g&&c.x<g.ind;let l;
    if(c.lane>2)l=d>0?4:c.lane===4?3:aaben?1:3;else{l=clamp(c.lane+d,-1,1);if(c.lane===1&&d>0&&aaben&&(c===this.s||c===this.r))l=3;}
    if(l===c.lane)return false;if(c===this.s)this.maal(l);c.from=c.lane;c.lane=l;if(c===this.s)Snd.hit(.12,1500,.12);return true; }
  // husker, hvor sent du forlod en spærret bane. Belønningen falder først, når du er helt forbi
  maal(l){ const s=this.s;for(const q of[...this.ob,...this.tr]){if(q.hit||q.lav||q.on===false)continue;if(q.lane===l)q.tt=null;else if(q.lane===s.lane&&!s.air){const dv=s.v-(q.v||0),t=(q.x-q.hl-s.x-this.nm)/dv;if(dv>8&&t>0&&t<TAET.tid)q.tt=t;}} }
  taet(q){ const s=this.s,haar=q.tt<TAET.haar;q.tt=null;if(this.finished)return;this.taette++;this.fyld+=(q.v0!=null?TAET.trafik:TAET.fast)*(haar?TAET.bonus:1);s.sug=Math.max(s.sug,TAET.skub[+haar]);let ny=false;
    if(this.fyld>=1){if(s.nos<TAET.max){s.nos++;this.fyld-=1;ny=true;}else this.fyld=1;}
    this.say(ny?(this.st.ev?'Boost fyldt':'Nitro fyldt'):haar?'På et hængende hår!':'Tæt på!',.9);Snd.tone(ny?990:740,.12,'sine');if(ny)Snd.tone(1320,.22,'sine'); }
  // er der en bil lige foran i samme bane, bygger kølvandet sig op
  kolvand(c,n,dt){ let w=0;if(c.v>15&&!c.air)for(const q of[this.s,this.r,...this.tr]){if(q===c||q.hit||q.on===false||q.v<9)continue;const e=q.x-(q===this.s?this.nm:q===this.r?this.nr:q.hl)-c.x-n;if(e>-.5&&e<KOLV.bag&&Math.abs(q.lat-c.lat)<1.3)w=Math.max(w,1-.6*Math.max(0,e)/KOLV.bag);}
    const g=c.sug;c.sug=w>g?Math.min(w,g+dt/KOLV.op):Math.max(w,g-dt/KOLV.ned);return g; }
  hop(c){ if(c.air||c.v<4)return false;c.air=true;c.vy=slopeAt(this.S,c.x)*c.v+HOP;c.y+=.02;if(c===this.s){this.jumps++;Snd.hit(.25,900,.14);}return true; }
  hurt(q,txt){ this.hits++;this.body+=q.dmg*(.5+Math.min(1,this.s.v/45)*.7);this.s.v*=q.lav?.72:.38;this.shake=.5;this.inv=1.1;this.say(txt);Snd.hit(.9,600,.5); }
  // sekunder til noget spærrer banen. low: noget, man kan hoppe over
  ahead(c,lane,max=3){ let t=max,d=1e9,low=false;const v=Math.max(c.v,8)*(lane>2?GENV.kort:1);for(const q of this.ob){if(q.hit||q.lane!==lane)continue;const e=q.x-q.hl-c.x-2.2;if(e<-q.hl*2-4.4||e>v*max)continue;const w=Math.max(0,e)/v;if(w<t){t=w;d=e;low=!!q.lav;}}
    for(const q of this.tr){if(q.hit||!q.on||q.lane!==lane)continue;const e=q.x-c.x-4.4;if(e<-8.8)continue;const w=e<=0?0:c.v>q.v?e/(c.v-q.v):max;if(w<t){t=w;d=e;low=false;}}return{t,d,low}; }
  // bedste bane at flygte til: retning (-1, 1) eller 0. Kigger også to baner ud
  plan(c,ok=()=>true){ const v=l=>{const a=this.ahead(c,l,3);return a.low?Math.min(2.4,a.t+1.2):a.t;};let b=0,bt=this.ahead(c,c.lane,3).t+.2;for(const l of c.lane>2?[3,4]:[-1,0,1]){const n=l-c.lane;if(!n)continue;const d=Math.sign(n);if(!ok(c.lane+d))continue;if(Math.abs(n)===2&&this.ahead(c,c.lane+d,3).t<.42)continue;const t=v(l)-(Math.abs(n)-1)*.15;if(t>bt){bt=t;b=d;}}return b; }
  // bakker: tyngdekraft langs vejen, flugt over toppen og landing. Returnerer landingens hårdhed
  fly(c,dt){ const S=this.S,g=yAt(S,c.x),sl=slopeAt(S,c.x),vg=sl*c.v;let hit=0;
    if(!c.air){ c.v=Math.max(0,c.v-G*Math.sin(Math.atan(sl))*dt*(c.v>1?1:0)); if(c.v>14&&c.y+(c.vy-GA*dt)*dt>g+.0006){c.air=true;c.y+=c.vy*dt;}else{c.y=g;c.vy=vg;c.pitch+=(Math.atan(sl)-c.pitch)*Math.min(1,dt*16);} }
    else { c.vy-=GA*dt;c.y+=c.vy*dt;c.pitch+=(Math.atan(sl)+clamp((c.vy-vg)*.018,-.10,.12)-c.pitch)*Math.min(1,dt*7);if(c.y<=g){hit=c.slam?1:Math.max(.01,vg-c.vy);c.slam=0;c.air=false;c.y=g;c.vy=vg;} }
    return hit; }
  // glider til den valgte bane. Træthed og våd vej gør det langsommere
  glide(c,dt,k){ const t=c.lane*LANE,e=t-c.lat,o=c.lat,w=Math.min(1,.25+c.v/14)*k;c.lat+=clamp(e*11,-15,15)*w*dt;if(Math.abs(e)<.01)c.lat=t;c.lv+=((c.lat-o)/dt-c.lv)*Math.min(1,dt*18); }
  update(dt,inp){
    this.t+=dt;this.msgT-=dt;this.shake=Math.max(0,this.shake-dt);this.inv=Math.max(0,this.inv-dt);this.slow=Math.max(0,this.slow-dt);const {s,r,st,rst}=this,go=this.t>=this.green,fin=this.finished;
    const c=Math.ceil(this.green-this.t);if(c!==this.oc&&this.t<this.green+.1){if(c>0)Snd.tone(440,.14);else{Snd.tone(880,.35);this.say('Kør!',1);}this.oc=c;}
    if(go){
      if(fin)s.sug=0;else{const g=this.kolvand(s,this.nm,dt);if(s.sug>.6&&g<=.6&&this.msgT<0)this.say('Kølvand',.8);if(s.sug>.3&&this.t>(this.sus||0)){this.sus=this.t+.16;Snd.hit(.07*s.sug,900,.24);}}
      const ud=fin&&this.coast(),br=this.braking=(inp.brake&&!ud||this.slow>0||fin&&!ud)&&!s.air;
      stepCar(st,s,{throttle:!br&&!s.air&&(!fin||ud)?1:0,brake:br},dt); if(!st.ev){if(this.auto||fin)autoGear(st,s);else downGear(st,s);} s.heat=Math.min(s.heat,.97);
      if(s.lat>6.4)this.spar=(this.spar||0)+(GENV.kort-1)*dt;if(this.genvej(s,dt)&&!fin){const t=this.spar-(this.sparF||0);this.sparF=this.spar;this.say(`Genvejen sparede ${t.toFixed(1).replace('.',',')} s`,1.6);}
      if(!fin)for(const g of this.S.gv||[])if(!g.sagt&&s.x>g.a-Math.max(170,s.v*4)){g.sagt=1;if(s.x<g.ind){this.say('Genvej til højre',1.8);Snd.tone(587,.12,'sine');Snd.tone(784,.22,'sine');}}
      // står viseren på begrænseren, mister du fart. Lis siger til, første gang det sker
      if(!st.ev&&!fin&&!this.auto&&s.g<st.n-1&&revs(st,s)>.995){this.loft=(this.loft||0)+dt;if(this.loft>.7&&this.msgT<0){this.say('Skift op',.7);}}else this.loft=0;
      const h=this.fly(s,dt);if(h>0){this.dust=1;Snd.hit(Math.min(.6,.1+h*.04),420,.16);}if(h>7.5){const k=h-7.5;s.v*=1-Math.min(.3,k*.06);this.body+=k*1.2;this.shake=Math.min(.4,k*.1);if(k>1)this.say('Hård landing',.9);}
      this.glide(s,dt,(1-.14*(this.o.tired||0))*(this.o.wet?.86:1));
      Snd.set(clamp(revs(st,s),.12,1),br?0:1,br&&s.v>10);
      this.drive(dt);
      if(Math.abs(s.x-r.x)<this.nm+this.nr-.3&&Math.abs(s.lat-r.lat)<1.75&&Math.abs(s.y-r.y)<1.1&&s.v>3){
        if(Math.abs(s.lat-r.lat)<1.1){const f=s.x<r.x?[s,r]:[r,s];if(f[0].v>f[1].v){const v=f[0].v;f[0].v=f[1].v*.97;f[1].v=Math.min(f[1].v+1.5,v);if(this.inv<=0&&v-f[1].v>2){if(f[0]===s)this.skub();this.body+=1;Snd.hit(.4,500,.15);this.shake=.15;}}}
        else{const m=Math.abs(s.lat-s.lane*LANE)>Math.abs(r.lat-r.lane*LANE)?s:r;if(m.lane!==m.from){m.lane=m.from;m.v*=.97;if(m===s){this.skub();this.body+=1;this.shake=.2;Snd.hit(.45,500,.18);}}}}
      for(const q of this.tr){ if(!q.on){if(q.at-s.x<430){q.on=true;q.x=Math.max(s.x+150,q.at-q.v*(q.at-s.x)/Math.max(s.v,25));}continue;}
        // trafikken holder bag forhindringer i sin egen bane
        let go=q.v0??(q.v0=q.v);if(q.hit)go=0;else for(const b of this.ob)if(!b.hit&&b.lane===q.lane){const e=(b.x-q.x)*Math.sign(q.v0);if(e>0&&e<b.hl+24){go=Math.sign(q.v0)*Math.max(0,e-b.hl-5)*.6;break;}}
        q.v+=clamp(go-q.v,-14*dt,6*dt);q.x+=q.v*dt;if(q.hit){q.fall=(q.fall||0)+dt;q.lat+=q.side*dt*5*Math.max(0,1-q.fall);} }
      if(!fin)for(const q of[...this.ob,...this.tr])if(q.on!==false&&!q.hit)this.touch(q);
      for(const q of this.ob)if(q.hit)q.fall+=dt;
      if(!fin)this.saml();
      if(this.cop)this.updateCop(dt,fin);
      if(!fin&&s.x+this.nm>=this.len){this.finished=true;this.mtime=this.t-this.green;this.say('Mål!',2);}
      if(!fin&&this.rtime!=null&&this.t-this.green>this.rtime+20)this.finished=true;
    } else Snd.set(.15+.35*Math.abs(Math.sin(this.t*4)),Math.sin(this.t*8)>0?1:0,false,true);
    if(this.body>=70&&!this.finished){this.finished=true;this.wreck=true;this.say('Bilen er totalskadet',3);}
    if(this.finished){this.done+=dt;if(this.done>(this.S.rail&&this.mtime!=null?4.6:2.2))this.end();}
  }
  touch(q){ const s=this.s,dx=Math.abs(q.x-s.x),side=Math.abs(q.lat-s.lat),lx=q.hl+this.nm-.25,was=q.by;q.by=dx<lx;if(!q.by){if(was&&q.tt!=null)this.taet(q);return;}if(this.inv>0||side<=1.72)q.tt=null;
    if(side<3.4&&!q.seen){q.seen=1;}
    if(side>1.72||s.y-yAt(this.S,s.x)>=q.top-.04||this.inv>0)return;
    // var man allerede ud for den, er det siden, der rammer: man bliver skubbet tilbage
    if(was&&s.lane!==s.from&&!q.lav){const b=s.from;s.from=s.lane;s.lane=b;s.v*=.86;this.body+=3;this.hits++;this.shake=.3;this.inv=.35;this.say('Skramme',.8);Snd.hit(.55,700,.25);return;}
    q.hit=1;q.fall=0;q.side=(Math.sign(q.lat-s.lat)||(q.lane||pick([-1,1])));q.kick=s.v;const f=q.v0<0||q.v<0;this.hurt(q,q.lav?'Gennem bommen':f?'Frontalt!':'Påkørsel!'); }
  // rival: samme regler, men de overser af og til en forhindring
  // optager bilen, så løbet kan sendes til en ven som spøgelse
  optag(){ const s=this.s;if(!this.finished&&this.n%OPT===0)this.spor.push(Math.round(s.x*10),Math.round(s.lat*20),Math.round(Math.max(0,s.y-yAt(this.S,s.x))*20));this.n++; }
  drive(dt){ this.optag();this.kolvand(this.r,this.nr,dt);const{r,rst,s}=this,k=this.o.rival.skill,fin=r.x+this.nr>=this.len,a=this.ahead(r,r.lane,1.9);const gab=r.x-s.x,ko=KOER,pres=clamp((-gab-ko.pres[0])/ko.pres[1],0,1);let lim=rst.top*(1+SUG.top*r.sug)*((.80+.2*k)+(.2-.2*k)*pres-ko.sikker[2]*clamp((gab-ko.sikker[0])/ko.sikker[1],0,1));
    if(this.o.rival.nag&&r.x-s.x>26&&r.x<this.len*.7&&s.v>15)lim=Math.min(lim,Math.max(15,s.v*.93)); // venter på dig for at kunne spærre
    // én gang pr. række afgøres det, om rivalen sover i timen
    const row=Math.round((r.x+a.d)/12);if(a.t<1.9&&row!==r.row){r.row=row;r.miss=this.t>(r.ro||0)&&Math.random()<(1.13-k)*ko.fejl*(1-.5*pres);}const miss=r.miss&&a.t<1.9;
    const ok=l=>(Math.abs(l)<2||l>2)&&!(Math.abs(s.x-r.x)<6&&(s.lane===l||Math.abs(s.lat-l*LANE)<2));
    // vælger én gang ved hver genvej, om de vil tage den
    const gv=!fin&&(this.S.gv||[]).find(g=>r.x>g.a-190&&r.x<g.ind);if(gv&&r.gv!==gv){r.gv=gv;const[p,q,w]=GENV.valg;r.vil=Math.random()<p+q*k+w*pres;}
    if(!fin&&!r.air&&Math.abs(r.lat-r.lane*LANE)<.4){ if(gv&&r.vil&&a.t>.9&&this.modGenvej(r,ok)){}
      else if(a.low&&a.t<1.5){if(a.d<r.v*.27&&!miss)this.hop(r);}
      else if(a.t<1.4&&!miss){const d=this.plan(r,ok);if(d)this.move(r,d);else if(a.t<.8)lim=Math.max(6,r.v*.5);} }
    // bærer rivalen nag, spærrer de vejen, når du kommer bagfra. De gør det kun, når den nye bane er fri
    const gb=r.x-s.x;if(this.o.rival.nag&&!fin&&!r.air&&a.t>.6&&gb>6&&gb<34&&s.lane!==r.lane&&s.lane>2===r.lane>2&&Math.abs(r.lat-r.lane*LANE)<.4&&this.t>(r.spT||0)&&(r.spN||0)<5){const d=Math.sign(s.lane-r.lane);if(this.ahead(r,r.lane+d,3).t>1.45){this.move(r,d);r.spT=this.t+1.8;r.spN=(r.spN||0)+1;if(r.spN===1)this.say(`${this.o.rival.name} spærrer vejen`,1.5);}}
    this.glide(r,dt,.9);
    if(!fin)for(const q of this.ob)if(!q.hit&&Math.abs(q.x-r.x)<q.hl+this.nr-.25&&Math.abs(q.lat-r.lat)<1.6&&r.y-yAt(this.S,r.x)<q.top-.04){q.hit=1;q.fall=0;q.side=Math.sign(q.lat-r.lat)||pick([-1,1]);q.kick=r.v;r.v*=q.lav?.72+.12*k:.38+ko.red*k;r.ro=this.t+ko.ro;}
    stepCar(rst,r,{throttle:r.v<lim&&!fin&&!r.air?1:0,brake:!r.air&&(r.v>lim+3||(fin&&r.v>14))},dt);if(!rst.ev)autoGear(rst,r);this.genvej(r,dt);r.heat=0;r.brk=r.v>lim+3||fin;this.fly(r,dt);if(r.v>25&&a.t>1.8&&!fin&&(pres>.1||r.x>this.len*.6))fireNos(r); // gemmer nitroen til den kan bruges
    if(fin&&this.rtime==null)this.rtime=this.t-this.green; }
  // patruljevognen kører efter samme regler som de andre: den undviger, hopper og kan selv køre galt
  updateCop(dt,fin){ const p=this.cop,s=this.s,S=this.S;
    if(p.state===0&&s.x>this.len*.22){Object.assign(p,{state:1,x:s.x-60,v:s.v+5,lane:s.lane,from:s.lane,lat:s.lat,lv:0,vy:0,air:false,pitch:0,t:0});p.y=yAt(S,p.x);this.say('Politi bag dig!',2);}
    if(p.state!==1||fin){if(p.state===1){p.v=Math.max(0,p.v-9*dt);p.x+=p.v*dt;p.brk=true;this.fly(p,dt);}return;}
    p.t+=dt;const gap=s.x-p.x,lim=Math.max(38+this.o.heat*.11,this.st.top*(.76+this.o.heat*.0012)),by=p.catch>1.4,a=this.ahead(p,p.lane,1.9),busy=Math.abs(p.lat-p.lane*LANE)>.5;
    const free=l=>Math.abs(l)<2&&!(gap<5.2&&gap>-5&&(s.lane===l||Math.abs(s.lat-l*LANE)<2.1));
    let want=Math.min(lim,s.v+(gap-(by?1.2:7.5))*.35);
    if(!p.air&&!busy){ if(a.low&&a.t<1.5){if(a.d<p.v*.27)this.hop(p);}
      else if(a.t<1.4){const d=this.plan(p,free);if(d)this.move(p,d);else if(a.t<.9)want=Math.min(want,p.v*.5);}
      // tæt på lægger den sig i nabobanen, så den kan komme op på siden
      else if(gap<16){if(p.lane===s.lane){const o=[-1,1].map(d=>p.lane+d).filter(l=>free(l)&&this.ahead(p,l,2).t>1.5);if(o.length)this.move(p,(o.includes(p.side)?p.side:o[0])-p.lane);p.side=p.lane;}else if(Math.abs(p.lane-s.lane)===2&&free(p.lane+Math.sign(s.lane-p.lane))&&this.ahead(p,0,2).t>1.5)this.move(p,-p.lane);}
      else if(p.lane!==s.lane&&this.ahead(p,p.lane+Math.sign(s.lane-p.lane),2).t>1.7)this.move(p,s.lane-p.lane); }
    p.brk=want<p.v-3;p.v+=clamp(want-p.v,-12*dt,7*dt);this.glide(p,dt,.9);p.x+=p.v*dt;this.fly(p,dt);
    for(const q of this.ob)if(!q.hit&&Math.abs(q.x-p.x)<q.hl+2.1&&Math.abs(q.lat-p.lat)<1.6&&p.y-yAt(S,p.x)<q.top-.04){q.hit=1;q.fall=0;q.side=Math.sign(q.lat-p.lat)||pick([-1,1]);q.kick=p.v;p.v*=q.lav?.8:.5;if(gap<40)Snd.hit(.4,600,.4);}
    // skubber man til den, falder den tilbage
    if(Math.abs(s.x-p.x)<this.nm+2.2&&Math.abs(s.lat-p.lat)<1.75&&Math.abs(s.y-p.y)<1.1){if(Math.abs(s.lat-p.lat)<1.1&&p.x<s.x){p.x=Math.min(p.x,s.x-this.nm-2.3);p.v=Math.min(p.v,s.v);}else if(!(p.bump>0)){p.bump=.8;p.v*=.78;p.catch=Math.max(0,p.catch-1);this.body+=1.5;this.shake=.2;Snd.hit(.45,500,.18);this.say('Skubbet væk',.8);const l=p.lane+(Math.sign(p.lat-s.lat)||1);if(Math.abs(l)<2)this.move(p,l-p.lane);}}
    p.bump=Math.max(0,(p.bump||0)-dt);
    p.catch=clamp(p.catch+(gap<11&&s.lane<2?dt*.25:-dt*.5),0,4);if(Math.floor(this.t*1.6)!==p.w){p.w=Math.floor(this.t*1.6);Snd.tone(p.w%2?620:820,.5,'triangle',.06*clamp(1.3-gap/200,.2,1));}
    if(p.catch>=4){this.finished=true;this.busted=true;this.say('Stoppet af politiet',3);}
    if(p.t>30||gap>260){p.state=2;this.say('Du rystede dem af',2);} }
  end(){ if(this.ended)return;this.ended=true;Snd.stop();const ok=!this.busted&&!this.wreck&&this.mtime!=null;
    this.o.onEnd({win:ok&&(this.rtime==null||this.mtime<this.rtime),busted:this.busted,wreck:this.wreck,time:this.mtime,rtime:this.rtime,hits:this.hits,perfect:this.perfect||0,skift:this.skift||0,puf:this.puf||0,taette:this.taette,spar:this.spar||0,penge:this.penge||0,escaped:this.cop&&this.cop.state===2,dmg:{engine:3,tires:this.wear,body:this.body}}); }
  hud(){const s=this.s,p=this.cop;return {v:s.v*3.6,rev:clamp(revs(this.st,s),0,1),gear:this.st.ev?'D':s.g+1,nos:s.nos,fyld:this.fyld,nosOn:s.nosT>0,heat:this.body/70,body:true,zone:this.st.ev||this.auto||s.g>=this.st.n-1?null:[shiftZone(this.o.tired)[0],.99],me:clamp((s.x+this.nm)/this.len,0,1),ri:clamp((this.r.x+this.nr)/this.len,0,1),cop:p&&p.state===1?{x:p.x/this.len,c:p.catch/4,gap:this.s.x-p.x}:null,ev:this.st.ev,time:this.mtime??Math.max(0,this.t-this.green),msg:this.t<this.green?String(Math.ceil(this.green-this.t)):this.msgT>0?this.msg:'',gap:this.r.x+this.nr-s.x-this.nm};}
  draw(W,H){ World.road(this,W,H); }
}
