// Den bløde start: prøveturen med Lange Lis, de første skridt i garagen og lettere løb i begyndelsen
const LIS='Lange Lis', BLID=3, STARTGAVE=1500; // BLID: så mange løb dækker Lis din indsats i

// hvad man skal gøre, sagt med den styring, spilleren bruger
function tast(a){const N=Pad.navne;return (enhed==='pad'?{left:'Styrekryds til venstre',right:'Styrekryds til højre',hop:`Tryk ${N[0]}`,down:`Hold ${N[1]}`,nos:`Tryk ${N[2]}`,gas:`Hold ${N[7]}`,shift:`Tryk ${Styr.mode==='drag'?N[0]:N[5]}`}
  :enhed==='touch'?Valg.koer==='knapper'?{left:'Tryk på ←',right:'Tryk på →',hop:'Tryk på Hop',down:'Hold Brems',nos:'Tryk på Nitro',gas:'Hold Gas',shift:'Tryk på Gear'}:{left:'Swipe til venstre',right:'Swipe til højre',hop:'Swipe op',down:'Swipe ned, og hold',nos:'Tryk på Nitro',gas:'Hold Gas',shift:Styr.mode==='drag'?'Tryk på Gear':'Tryk på skærmen'}
  :{left:'Tryk ←',right:'Tryk →',hop:'Tryk ↑',down:'Hold ↓',nos:'Tryk N',gas:'Hold →',shift:'Tryk mellemrum'})[a]||'';}

/* ---------- Prøveturen: landevejen ---------- */
// t: hvad Lis siger. k: tasten. start: stiller forhindringer op. vent: tiden står næsten stille. ok: trinnet er klaret
const OEVE=[
  {t:'Bilen giver selv gas, men gearet skifter du selv. Skift op, når viseren er i det gule felt.',k:'shift',start:r=>{r.auto=0;r.g0=r.s.g;},vent:r=>r.s.g===r.g0&&revs(r.st,r.s)>.93,ok:r=>r.s.g>r.g0+1||r.st.ev},
  {t:'Du bestemmer også, hvilken bane bilen kører i. Bliv ved med at skifte op undervejs.',k:'left',ok:r=>r.s.lane<0},
  {t:'Godt. Og tilbage igen.',k:'right',ok:r=>r.s.lane>=0},
  {t:'Der står en container i din bane. Kør uden om den.',k:r=>r.q.lane!==r.s.lane?'':r.s.lane>0?'left':'right',start:r=>r.stil(r.s.lane,'container'),vent:r=>r.q.lane===r.s.lane&&r.naar()<1.15,ok:r=>r.forbi()},
  {t:'Stribede bomme kan du hoppe over. Vent, til du er tæt på.',k:'hop',start:r=>{for(const l of[-1,0,1])r.stil(l,'bom');},vent:r=>!r.s.air&&r.naar()<.27,ok:r=>r.forbi()},
  {t:'Bremsen giver dig tid til at se dig om.',k:'down',start:r=>r.v0=r.s.v,ok:r=>r.s.v<r.v0*.72},
  {t:'Og nitro giver et skub, når vejen er fri.',k:'nos',start:r=>r.s.nos=Math.max(1,r.s.nos),ok:r=>r.s.nosT>0},
  {t:'Nu på egen hånd. Kig langt frem, og vælg bane i god tid.',k:'',start:r=>{const a=Math.max(95,r.s.v*3.1),g=Math.max(80,r.s.v*2.3);[[0,'halm'],[-1,'kasser'],[1,'container']].forEach(([l,t],i)=>r.stil(l,t,a+i*g));r.stil(0,'halm',a+g);for(const l of[-1,0,1])r.stil(l,'bom',a+3*g);},ok:r=>r.forbi()},
];
class OeveVej extends RoadRace{
  constructor(o){super(o);this.r.x=-1e6;this.i=-1;this.k=1;this.ros=0;this.naeste();}
  layout(){this.ob=[];this.tr=[];}
  stil(lane,type,d=Math.max(80,this.s.v*2.8)){this.q={x:this.s.x+d,lane,lat:lane*LANE,type,...OB[type]};this.ob.push(this.q);}
  naar(){return(this.q.x-this.q.hl-this.s.x-2.2)/Math.max(8,this.s.v);}
  forbi(){return this.s.x>this.q.x+this.q.hl+2.5;}
  naeste(){this.i++;this.ti=this.t;this.gik=this.hits;const T=OEVE[this.i];if(T&&T.start&&this.t>this.green)T.start(this);else this.mangler=!!(T&&T.start);}
  drive(){}
  update(dt,inp){const T=OEVE[this.i],go=this.t>this.green+.3;if(this.mangler&&go){this.mangler=0;T.start(this);}
    const m=T&&go&&T.vent&&T.vent(this)?.001:1;this.staar=m<1;this.k+=(m-this.k)*Math.min(1,dt*22);super.update(dt*this.k,inp);this.body=0;this.ros=Math.max(0,this.ros-dt);
    if(!T||!go||this.finished)return;
    if(this.hits>this.gik&&T.start&&T.k){this.gik=this.hits;this.ob=this.ob.filter(q=>q.hit);this.igen2=1;T.start(this);return;} // ramt: prøv samme trin igen
    if(T.ok(this)){Snd.tone(880,.12,'sine');this.igen2=0;this.naeste();if(!OEVE[this.i]){this.finished=true;this.mtime=this.t-this.green;this.say('Det sidder!',2);}}
    else if(this.s.x>this.len-420){this.finished=true;this.mtime=0;} }
  laer(){const T=OEVE[this.i];return T&&this.t>this.green&&(T.k||this.t-this.ti<3.5)?{t:(this.igen2?'Den ramte du. Prøv igen. ':'')+T.t,k:tast(typeof T.k==='function'?T.k(this):T.k),i:this.i,n:OEVE.length,nu:this.staar}:null;}
  hud(){return{...super.hud(),ri:null,gap:null,me:this.i/OEVE.length,laer:this.laer()};}
  end(){if(this.ended)return;this.ended=true;Snd.stop();this.o.onEnd({hits:this.hits});}
}

/* ---------- Prøveturen: duellen ---------- */
class OeveDuel extends DragRace{
  constructor(o){super(o);this.trin=0;this.holdt=0;this.skift=0;this.msg='';this.react=.9;this.hjaelp='';}
  press(a){const g=this.s.g;super.press(a);
    if(this.foul){this.foul=false;this.phase='ready';this.s=newSim(this.st);this.r=newSim(this.rst);this.rtime=null;this.t=.7;this.green=this.t+2.6;this.trin=1;this.hjaelp='Det var for tidligt. Vent på den grønne lampe. ';this.msgT=0;return;}
    if(this.phase==='race'&&this.trin<2){this.trin=2;this.hjaelp='';}else if(this.s.g>g)this.skift++; }
  update(dt,inp){let k=1;const z=launchZone(0);this.staar=false;
    if(this.trin===0){this.t=Math.min(this.t,.4);if(this.rev>=z[0]&&this.rev<z[1])this.holdt+=dt;if(this.holdt>.9){this.trin=1;this.green=this.t+3.4;Snd.tone(880,.12,'sine');}}
    if(this.phase==='race'&&!this.finished&&this.skift<2&&this.s.shift<=0&&this.s.g<this.st.n-1&&revs(this.st,this.s)>.915){k=.01;this.staar=true;} // de to første skift: tiden venter på dig
    super.update(dt*k,inp);this.s.heat=Math.min(this.s.heat,.8);if(this.trin===0)this.t=Math.min(this.t,.4); }
  laer(){if(this.finished)return null;const T=this.trin===0?['Speederen styrer viseren. Få den op i det gule felt, og hold den der ved at trykke og slippe.','gas']:this.trin===1?[this.hjaelp+'Lamperne tæller ned. Hold viseren i det gule, og slip koblingen, når den sidste lampe bliver grøn.',this.lamp()===4?'shift':'gas']:this.s.g>=this.st.n-1?['Sidste gear. Bliv på gassen til stregen.','gas']:['Bliv på gassen, og skift gear, når viseren er i det gule felt.',revs(this.st,this.s)>.9?'shift':'gas'];
    return{t:T[0],k:tast(T[1]),i:this.trin===2?2+Math.min(2,this.skift):this.trin,n:5,nu:this.staar||this.trin===1&&this.lamp()===4};}
  hud(){return{...super.hud(),laer:this.laer()};}
}
let laerT='';
function laerBoks(h){const e=$('#laer');e.hidden=!h;if(!h){laerT='';return;}const s=h.t+'|'+h.k+'|'+h.i;e.classList.toggle('nu',!!h.nu);e.classList.toggle('duel',Styr.mode==='drag');if(s===laerT)return;laerT=s;
  e.innerHTML=`<small>${LIS}</small><p>${h.t}</p>${h.k?`<b>${h.k}</b>`:''}<div><span>${Array.from({length:h.n},(_,i)=>`<i class="${i<h.i?'ok':i===h.i?'nu':''}"></i>`).join('')}</span><button data-a="spring">Spring over</button></div>`;}

function proevetur(efter){const me=()=>newCar('golf',{color:'Sodium',up:{nitro:2}}),o=(m,f)=>({me:me(),rival:{name:LIS,car:newCar(m,{color:'Petrol'}),skill:.5},wet:false,night:false,heat:0,tired:0,km:5,d:0,onEnd:f});
  const ud=()=>{pauset=false;efter();},vej=()=>{Snd.init();visLoeb(new OeveVej(o('mini',x=>x.opgav?ud():ask('Landevejen kan du',`<p>${x.hits?'Et par buler er der råd til. Det er min bil, og den har prøvet det før.':'Ikke en ridse. Det er jeg ikke vant til.'}</p><p>Nu duellen: 402 meter lige ud. Her handler det om start og gearskift.</p>`,[['Kør duellen',duel,'go'],['Spring over',ud]]))),'road',{model:'golf'});race.igen=vej;},
  duel=()=>{Snd.init();visLoeb(new OeveDuel(o('mini',x=>x.opgav?ud():ask(x.win?'Du er klar':'Godt nok til en start',`<p>${x.win?'Du slog mig. Sig det ikke til nogen.':'Jeg vandt, men du har fanget det.'}${x.perfect?` ${x.perfect===1?'Ét skift var perfekt':x.perfect+' skift var perfekte'}.`:''}</p><p class="dim">Du kan altid tage prøveturen igen under Valg.</p>`,[['Videre',ud,'go'],['Kør duellen igen',duel]]))),'drag',{model:'golf'});race.igen=duel;};vej();}
function velkommen(){ask('Velkommen til byen',`<p class="say">Jeg hedder Lange Lis. Jeg kender alle biler i byen, og de fleste af dem skylder mig penge. Skal jeg vise dig, hvordan man kører?</p><p class="dim">Prøveturen tager et par minutter i min bil. Du kan springe over, når du vil.</p>`,[['Kør prøveturen',()=>proevetur(()=>show('garage')),'go'],['Spring over',()=>show('garage')]]);}

/* ---------- De første skridt ---------- */
const blid=()=>!!(G0.ny&&G0.races<BLID);
const SKRIDT=[
  ['Køb en bil',()=>G0.cars.length>0||G0.races>0,'Lad være med at bruge det hele. Gem et par tusinde til reparation, for annoncerne lyver.','market','Se brugtmarkedet'],
  ['Kør dit første løb',()=>G0.races>0,'Start med en opvarmning på træffet. Taber du, dækker jeg din indsats de første tre løb.','meet','Kør til træffet'],
  ['Få lavet noget på bilen',()=>!!G0.skruet,'Slid gør bilen langsommere, så reparer først. Derefter giver dæk og motor mest for pengene.','shop','Til værkstedet'],
  ['Slå en rival',()=>Object.keys(G0.won).length>0,'Rivalerne bor i distrikterne nederst på træffet. Slår du dem, får du respekt, og så åbner byen sig.','meet','Find en rival'],
];
function skridtBoks(){if(G0.ny===2)return `<div class="goal lis"><small>${LIS}</small><p>Nu klarer du dig selv. Her er ${kr(STARTGAVE)} fra en, der skyldte mig dem. Jeg ringer, hvis jeg hører om en bil i en lade.</p></div>`;if(!G0.ny)return'';
  const n=SKRIDT.findIndex(q=>!q[1]()),q=SKRIDT[n];if(!q)return'';
  return `<div class="goal lis"><small>De første skridt med ${LIS}</small><ol>${SKRIDT.map((s,i)=>`<li class="${s[1]()?'ok':i===n?'nu':''}">${s[0]}</li>`).join('')}</ol><p>${q[2]}</p><div class="act"><button class="go" data-a="go:${q[3]}">${q[4]}</button><button data-a="skjul">Skjul hjælpen</button></div></div>`;}
// når alle skridt er taget, siger Lis farvel én gang. Kaldes, hver gang garagen vises
function skridtTjek(){if(G0.ny===2)G0.ny=0;else if(G0.ny&&SKRIDT.every(q=>q[1]())){G0.ny=2;G0.money+=STARTGAVE;}
  const c=my();if(c&&!c.lade&&blid())for(const o of G0.offers)if(o.kind==='let'&&!o.fee)o.skill=clamp(.65+(form(c)-o.r-(o.mode==='road'?75:25))/70,.05,.42);} // modstanderen kører efter, hvad din bil kan holde til
// Lis' råd på brugtmarkedet: den bil, der bliver bedst for pengene, hvis sælgeren taler sandt
function lisValg(){if(!G0.ny||G0.cars.length)return -1;let b=-1,br=0;G0.market.forEach((m,i)=>{const s=m.seen?m.c:{...m.c,engine:m.claim,tires:m.claim,bodyc:m.claim},left=G0.money-m.ask-repair(s);if(left<2000)return;const r=plan(m.c,left-2000).r;if(r>br){br=r;b=i;}});return b;}
// et råd efter et tabt løb, mens hjælpen er slået til
function lisRaad(D,x){if(!G0.ny||x.win||x.opgav)return'';return x.foul?'Vent på den grønne lampe. Det er gratis at vente.':x.blown?'Motoren bliver for varm, når viseren står i det røde. Skift før.':(x.hits||0)>1?'Kig længere frem, og skift bane i god tid. Et sammenstød koster mere end en omvej.':x.react>.6?'Du sov lidt ved starten. Hav fingeren klar, når lamperne tæller.':(D.mode==='drag'?(x.perfect||0)<2:x.skift&&x.perfect<x.skift/2)?'Skift, når viseren er i det gule felt. Det er der, tiden ligger.':'Du kørte fint, men den anden bil var hurtigere. Kig forbi værkstedet.';}
