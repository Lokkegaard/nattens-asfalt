// Politijagten: en landevej uden rival. Patruljevogne kommer i bølger, og det gælder om at nå over banen, før toget spærrer.
// Ligger politiet tæt på, fyldes måleren "fang" (0-1). Er den fuld, er du taget. En vogn, der ligger i dit kølvand, kan ikke se forhindringerne
// topfart og acceleration ved hver fart (m/s), målt på politiets egen bil
const kraft=st=>{const s=newSim(st),t=[];let last=0;for(let i=1;i<4200;i++){stepCar(st,s,{throttle:1},1/60);if(!st.ev)autoGear(st,s);s.heat=0;while(s.v>=t.length){t.push((60/Math.max(6,i-last)));last=i;}}return{top:s.v,a:t.map((_,i)=>{const q=t.slice(Math.max(0,i-3),i+4);return q.reduce((a,b)=>a+b,0)/q.length;})};};
// tætte vogne fylder måleren, afstand tømmer den, pr. sekund. naer: meter plus en del af farten. en og fart stiger for hvert distrikt
const FANG={naer:[4,.17],en:[.088,.002],flere:.04,taber:.16,skub:.22,fart:1,gas:1.1,indhent:1.5,blind:[.75,.35]};
Object.assign(OB,{spaer:{hl:1.9,top:1.5,dmg:13},soem:{lav:1,hl:.45,top:.16,dmg:3}});
class Jagt extends RoadRace{
  constructor(o){ super(o);const k=this.k=o.rival.skill,d=o.d||0;this.kr=kraft(this.rst);this.lim=this.kr.top*FANG.fart;this.cop=null;this.cops=[];this.fang=0;this.ude=0;this.r.x=-1e6;this.green=2;
    const n=d<1?3:d<4?4:5;this.bolge=Array.from({length:n},(_,i)=>i/n*.88);this.ialt=n;this.msg='Politiet er efter dig';this.msgT=2; }
  // almindelige forhindringer plus vejspærringer, og et tog på tværs efter målet
  layout(){ super.layout();const S=this.S,ref=clamp(this.st.top*.72,30,62),d=this.o.d||0,k=this.o.rival.skill;S.rail=this.len+30;this.tr=this.tr.filter(q=>q.at<this.len-260);this.spaer=[];
    for(const p of d<2?[.55]:d<4?[.42,.76]:[.34,.58,.82]){const x=this.len*p,a=x-ref*1.9,b=x+ref*1.7,free=pick([-1,0,1]);this.ob=this.ob.filter(q=>q.x<a||q.x>b);this.tr=this.tr.filter(q=>q.at+(q.v<0?160:60)<a||q.at-(q.v<0?60:160)>b);
      for(const l of[-1,0,1])if(l!==free){const ud=free===0?l*.7:l===0?-free*.35:-free*.95;this.ob.push({x,lane:l,lat:l*LANE+ud,type:'spaer',yaw:(l-free)*.5>0?.62:-.62,...OB.spaer});}
      if(Math.random()<.25+k*.6)this.ob.push({x:x+9,lane:free,lat:free*LANE,type:'soem',...OB.soem});this.spaer.push({x});if(this.ting)this.ting=this.ting.filter(q=>q.x<a||q.x>b);} }
  hurt(q,txt){ if(q.type==='soem')this.wear+=12;super.hurt(q,q.type==='soem'?'Sømmåtte!':q.type==='spaer'?'Ind i spærringen!':txt); }
  updateCop(){}
  genveje(){return false;} // patruljevognene kan ikke finde vej på dem
  ny(){ const s=this.s,S=this.S,x=s.x-78,l=pick([-1,0,1]),p={state:1,x,v:Math.max(14,s.v+5),lane:l,from:l,lat:l*LANE,lv:0,vy:0,air:false,pitch:0,t:0,see:1,hp:2};p.y=yAt(S,p.x);this.cops.push(p);this.say(this.cops.length===1?'Ryst dem af!':'Endnu en patrulje!',1.6); }
  vaek(p,txt){ this.ude++;this.say(txt,1.5);Snd.tone(660,.1,'triangle',.1);Snd.tone(990,.25,'triangle',.1); }
  drive(dt){ const s=this.s,S=this.S,A=this.cops.filter(p=>p.state===1).sort((a,b)=>b.x-a.x),frem=s.x/this.len;
    if(this.finished){ // toget: forrest kører det lige bag om dig, og patruljevognene må standse
      this.slut(dt,A);return; }
    if(this.bolge.length&&frem>=this.bolge[0]&&this.t>this.green+1&&A.length<3){this.bolge.shift();this.ny();}
    for(const b of this.spaer)if(!b.said&&b.x-s.x<Math.max(170,s.v*4.2)){b.said=1;this.say('Vejspærring forude',1.6);Snd.tone(520,.18);}
    let n=0;A.forEach((p,i)=>{this.patrulje(p,i?A[i-1]:null,dt);if(p.state===1&&Math.abs(s.x-p.x)<FANG.naer[0]+FANG.naer[1]*s.v)n++;});
    for(const p of this.cops)if(p.state===3)this.rul(p,dt);
    this.fang=clamp(this.fang+(n?FANG.en[0]+FANG.en[1]*(this.o.d||0)+FANG.flere*(n-1):-FANG.taber)*dt,0,1);
    const c=this.cop=this.cops.filter(p=>p.state===1).sort((a,b)=>b.x-a.x)[0]||null;
    if(c&&Math.floor(this.t*1.6)!==this.w){this.w=Math.floor(this.t*1.6);Snd.tone(this.w%2?620:820,.5,'triangle',.06*clamp(1.3-(s.x-c.x)/200,.2,1));}
    if(this.fang>=1){this.finished=true;this.busted=true;this.say('Du er taget',3);} }
  // en vogn, der er kørt galt, snurrer og ruller ud
  rul(p,dt){ p.fall+=dt;p.v=Math.max(0,p.v-16*dt);p.x+=p.v*dt;p.lat+=p.side*dt*3.2*Math.max(0,1-p.fall);p.y=yAt(this.S,p.x);p.pitch=0; }
  galt(p,side){ Object.assign(p,{state:3,fall:0,side,brk:true});if(this.s.x-p.x<90)Snd.hit(.8,600,.5);this.vaek(p,'Patruljevogn ude'); }
  patrulje(p,foran,dt){ const s=this.s,S=this.S;p.t+=dt;const gap=s.x-p.x,by=this.fang>.3;
    // i dit kølvand er udsynet dækket, og det tager et øjeblik at få overblikket igen
    if(gap>0&&gap<26&&Math.abs(p.lat-s.lat)<1.7)p.see=-(FANG.blind[0]-FANG.blind[1]*this.k);else p.see+=dt;
    const ser=p.see>0,a=this.ahead(p,p.lane,1.9),busy=Math.abs(p.lat-p.lane*LANE)>.5,tom=l=>!this.cops.some(q=>q!==p&&q.state===1&&Math.abs(q.x-p.x)<5.2&&(q.lane===l||Math.abs(q.lat-l*LANE)<2));
    const free=l=>Math.abs(l)<2&&tom(l)&&!(gap<5.2&&gap>-5&&(s.lane===l||Math.abs(s.lat-l*LANE)<2.1));
    let want=Math.min(this.lim*(gap>45?1.08:1),s.v+(gap-(by?1.4:7.5))*.35);
    if(foran&&foran.lane===p.lane&&foran.x-p.x<12)want=Math.min(want,foran.v-(9-(foran.x-p.x))*.8);
    if(!p.air&&!busy&&ser){ if(a.low&&a.t<1.5){if(a.d<p.v*.27)this.hop(p);}
      else if(a.t<1.4){const d=this.plan(p,free);if(d)this.move(p,d);else if(a.t<.9)want=Math.min(want,p.v*.5);}
      else if(gap<16){if(p.lane===s.lane){const o=[-1,1].map(d=>p.lane+d).filter(l=>free(l)&&this.ahead(p,l,2).t>1.5);if(o.length)this.move(p,(o.includes(p.side)?p.side:o[0])-p.lane);p.side=p.lane;}else if(Math.abs(p.lane-s.lane)===2&&free(p.lane+Math.sign(s.lane-p.lane))&&this.ahead(p,0,2).t>1.5)this.move(p,-p.lane);}
      else if(p.lane!==s.lane&&free(p.lane+Math.sign(s.lane-p.lane))&&this.ahead(p,p.lane+Math.sign(s.lane-p.lane),2).t>1.7)this.move(p,Math.sign(s.lane-p.lane)); }
    p.brk=want<p.v-3;p.v=Math.max(0,p.v+clamp(want-p.v,-12*dt,Math.max(1.2,this.kr.a[Math.floor(p.v)]||0)*FANG.gas*(gap>45?FANG.indhent:1)*dt));this.glide(p,dt,.9);p.x+=p.v*dt;this.fly(p,dt);
    for(const q of[...this.ob,...this.tr])if(!q.hit&&q.on!==false&&Math.abs(q.x-p.x)<q.hl+2.1&&Math.abs(q.lat-p.lat)<1.6&&p.y-yAt(S,p.x)<q.top-.04){q.hit=1;q.fall=0;q.side=Math.sign(q.lat-p.lat)||pick([-1,1]);q.kick=p.v;const v=p.v;p.v*=q.lav?.72:.4;if(!q.lav&&v>12)return this.galt(p,-q.side);if(gap<40)Snd.hit(.4,600,.4);}
    // skubber man til den, falder den tilbage. Anden gang i yderbanen ryger den af vejen
    if(Math.abs(s.x-p.x)<this.nm+2.2&&Math.abs(s.lat-p.lat)<1.75&&Math.abs(s.y-p.y)<1.1){if(Math.abs(s.lat-p.lat)<1.1&&p.x<s.x){p.x=Math.min(p.x,s.x-this.nm-2.3);p.v=Math.min(p.v,s.v);}
      else if(!(p.bump>0)){p.bump=.8;p.v*=.74;p.hp--;p.see=-.45;this.fang=Math.max(0,this.fang-FANG.skub);this.body+=1.5;this.shake=.2;Snd.hit(.45,500,.18);const ud=Math.sign(p.lat-s.lat)||1,l=p.lane+ud;if(p.hp<1&&Math.abs(l)>1)return this.galt(p,ud);this.say('Skubbet væk',.8);if(Math.abs(l)<2)this.move(p,l-p.lane);}}
    p.bump=Math.max(0,(p.bump||0)-dt);
    if(gap>210){p.state=2;this.vaek(p,'Rystet af');} }
  slut(dt,A){ const s=this.s,S=this.S;this.cop=null;
    if(this.mtime!=null&&!this.tog&&!this.busted){this.say('Toget spærrer for dem!',3);this.tog=1;Snd.tone(311,1.6,'sawtooth',.07);Snd.tone(370,1.6,'sawtooth',.07);}
    A.forEach((p,i)=>{const stop=this.tog?S.rail-7-Math.floor(i/2)*7:s.x-7-i*6,left=stop-p.x;p.brk=true;
      if(left>0){const v=Math.max(p.v,this.tog?16:Math.max(s.v,9));p.v=Math.min(v,Math.sqrt(2*22*left)+.2);}else p.v=Math.max(0,p.v-40*dt);
      if(this.tog)p.lane=[-1,1,0][i%3];this.glide(p,dt,p.v>1?.6:0);p.x+=p.v*dt;p.y=yAt(S,p.x);p.air=false;p.pitch=Math.atan(slopeAt(S,p.x));});
    for(const p of this.cops)if(p.state===3)this.rul(p,dt);
    if(this.tog)this.toget=s.x>S.rail+5?(this.toget??0)+Math.max(22,s.v*.8)*dt:null; }
  // forreste ende af toget, i meter til højre for vejens midte. Det følger din fart ind mod vejen, så det altid bliver tæt
  get togZ(){const left=this.S.rail+5-this.s.x;return this.toget!=null?9-this.toget:9+Math.max(0,left)*.85;}
  get kam(){const a=this.S.rail-14,x=this.s.x,b=a-32;return x<b||this.busted||this.wreck?null:b+32*(1-Math.exp(-(x-b)/32));}
  coast(){return this.mtime!=null&&this.s.x<this.S.rail+70;}
  end(){ if(this.ended)return;this.ended=true;Snd.stop();this.o.onEnd({win:!this.busted&&!this.wreck&&this.mtime!=null,busted:this.busted,wreck:this.wreck,time:this.mtime,hits:this.hits,perfect:this.perfect||0,skift:this.skift||0,taette:this.taette,penge:this.penge||0,ude:this.ude,dmg:{engine:3,tires:this.wear,body:this.body}}); }
  hud(){ const h=super.hud(),c=this.cop;h.ri=null;h.gap=null;h.cop=c?{x:clamp(c.x/this.len,0,1),c:this.fang,gap:this.s.x-c.x}:null;h.jagt={f:this.fang,ude:this.ude};return h; }
}
