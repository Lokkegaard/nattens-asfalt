// Duel på 402 meter, set fra siden.
class DragRace{
  constructor(o){ this.o=o; this.st=stats(o.me,o.wet); this.s=newSim(this.st); this.rst=stats(o.rival.car,o.wet); this.r=newSim(this.rst);
    this.t=0; this.phase='ready'; this.rev=.15; this.green=3.2+rnd(0,1.1); this.time=0; this.parts=[]; this.msg='Hold gassen. Slip koblingen på grønt.'; this.msgT=9;
    this.react=.16+(1-o.rival.skill)*rnd(.2,.5); this.rUp=.97-(1-o.rival.skill)*rnd(.15,.4); this.rot=[0,0]; this.perfect=0; this.cam=0; this.done=0; this.spor=[]; this.n=0; Snd.engine(o.me); }
  say(m,t=1.1){this.msg=m;this.msgT=t;}
  press(a){
    if(a==='shift'){
      if(this.phase==='ready'){ if(this.t<.6)return;
        if(this.t<this.green){ this.foul=true; this.phase='race'; this.launch(); this.say('TYVSTART',3); Snd.tone(140,.6); }
        else { this.phase='race'; this.reaction=this.t-this.green; this.launch(); } }
      else if(this.phase==='race'&&!this.st.ev&&!this.finished){ const q=shiftUp(this.st,this.s,this.o.tired); if(q){Snd.hit(.4,700,.09); if(q==='perfekt'){this.perfect++;Snd.tone(880,.1,'sine');} this.say(q==='perfekt'?'Perfekt skift':q==='godt'?'Godt skift':'For tidligt',.8);} }
    }
    if(a==='nos'&&this.phase==='race'&&fireNos(this.s)){Snd.hit(.5,2400,.9);this.say(this.st.ev?'Boost':'Nitro',.8);}
  }
  launch(){ const v=this.rev,z=launchZone(this.o.tired); this.s.launch=v>z[1]?1:v<z[0]?-1:0; this.s.launchT=this.s.launch?.9:0; if(!this.foul)this.say(v>z[1]?'Hjulspin':v<z[0]?'Motoren kvæles':'Perfekt start',1.2); }
  update(dt,inp){
    this.t+=dt; this.msgT-=dt; const {s,r,st,rst}=this;
    const lamp=this.lamp(); if(lamp!==this.ol){ if(lamp>0&&lamp<4)Snd.tone(440,.14); if(lamp===4)Snd.tone(880,.35); this.ol=lamp; }
    if(this.phase==='ready'){ this.rev=clamp(this.rev+(inp.gas?1.25:-1.1)*dt,.12,1); if(this.rev>=1)this.rev=.93; Snd.set(this.rev,inp.gas?1:0,false,true); }
    else { stepCar(st,s,{throttle:inp.gas&&!this.finished?1:0,brake:this.finished},dt);
      if(!this.finished){ this.time+=dt; if(s.blown&&!this.saidBlow){this.saidBlow=1;this.say('Motoren er brændt sammen',3);Snd.hit(.9,500,1);} }
      Snd.set(s.blown?0:clamp(revs(st,s),.12,1),inp.gas?1:0,s.spin>1);
      if(s.spin>1&&Math.random()<.7)this.smoke(s.x+.8,0); if(s.blown&&Math.random()<.6)this.smoke(s.x+3.6,0,'40,44,45'); }
    if(this.t>=this.green&&!this.finished&&this.n++%OPT===0)this.spor.push(Math.round(s.x*10)); // optagelse til en udfordring
    if(this.t>this.green+this.react){ const fin=this.rtime!=null;
      if(!fin){ if(r.g<rst.n-1&&r.shift<=0&&revs(rst,r)>this.rUp)shiftUp(rst,r); if(r.v>18&&r.heat<.5)fireNos(r); }
      stepCar(rst,r,{throttle:fin?0:rst.ev?.8+.2*this.o.rival.skill:1,brake:fin},dt); if(r.spin>1&&Math.random()<.5)this.smoke(r.x+.8,1);
      if(!fin&&r.x>=402)this.rtime=this.t-this.green; }
    if(!this.finished&&s.x>=402){ this.finished=true; this.mtime=this.t-this.green; this.trap=s.v*3.6; }
    if(!this.finished&&this.rtime!=null&&(this.t-this.green)>this.rtime+(s.blown?1.5:14))this.finished=true;
    if(this.finished&&(this.rtime!=null||this.mtime!=null)){ this.done+=dt; if(this.done>1.7)this.end(); }
    this.rot[0]+=s.v*dt/.34*(s.spin>1?1.5:1); this.rot[1]+=r.v*dt/.34; this.cam+=(s.x-this.cam)*Math.min(1,dt*9);
    for(const p of this.parts){p.l-=dt;p.x-=dt*1.4;p.h+=dt*.5;p.s+=dt*1.6;} this.parts=this.parts.filter(p=>p.l>0);
  }
  smoke(x,lane,c='205,212,208'){ this.parts.push({x,lane,h:.1,s:.3,l:1,c}); }
  end(){ if(this.ended)return; this.ended=true; Snd.stop(); const b=this.s.blown;
    const win=!this.foul&&this.mtime!=null&&(this.rtime==null||this.mtime<this.rtime);
    this.o.onEnd({win,foul:this.foul,blown:b,time:this.mtime,rtime:this.rtime,trap:this.trap,react:this.reaction,perfect:this.perfect,dmg:{engine:b?90:2+this.s.heat*8,tires:5+(this.s.launch>0?4:0),body:0}}); }
  lamp(){ const d=this.t-this.green; return d>=0?4:this.t<1.1?0:Math.min(3,1+Math.floor((this.t-1.1)/.6)); }
  hud(){ const s=this.s; return {lamp:this.t<this.green+1.4?this.lamp():null,v:s.v*3.6,rev:this.phase==='ready'?this.rev:clamp(revs(this.st,s),0,1),gear:this.phase==='ready'?'N':this.st.ev?'D':s.g+1,nos:s.nos,nosOn:s.nosT>0,heat:s.heat,zone:this.phase==='ready'?launchZone(this.o.tired):this.st.ev||s.g>=this.st.n-1?null:[shiftZone(this.o.tired)[0],.99],me:s.x/402,ri:this.r.x/402,ev:this.st.ev,time:this.finished?this.mtime:this.phase==='race'?Math.max(0,this.t-this.green):0,msg:this.msgT>0?this.msg:''}; }
  draw(W,H){ World.drag(this,W,H); }
}
