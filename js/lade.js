// Ladefund: glemte biler under en presenning. Rygte -> lade -> gæt bilen -> undersøg -> køb -> sæt i stand.
// Alle andele er af bilens pris i MODELS. PRIS: hvad ejeren vil have. TRIN: istandsættelsen. SELV: så stor en del koster det at gøre det selv (og en nat)
const PRIS=.32, SELV=.5, RABAT=.15, TRIN={vask:['Vask og rens',.03],motor:['Motor',.18],bund:['Bund og bremser',.15],lak:['Lak og kabine',.07]};
// tilstand -> [tekst i laden, faktor]. For motor og bund ganges prisen på trinnet, for papirer bilens værdi bagefter
const FUND={
  motor:{god:['Den drejer rundt i hånden',.6],ok:['Den sidder lidt fast, men er hel',1],slem:['Den er rustet fast, og der bor mus i filteret',2.2]},
  bund:{god:['Tør og sund hele vejen',.6],ok:['Overfladerust, ikke værre',1],slem:['Skruetrækkeren går lige igennem',2.2]},
  papir:{god:['Servicebogen er komplet. Det hæver værdien',1.12],ok:['Papirerne er i orden',1],slem:['Ingen papirer. Det sænker værdien',.92]},
};
const FUNDNAVN={motor:'Motor',bund:'Bund',papir:'Papirer'};
const STEDER=['Bag containerne ligger en rest af en gård, som havnen glemte at købe.','En lade ved stranden, hvor bådene plejer at overvintre.','Den sidste gård før værket. Alt er gult af støv.','Oppe på klinten står en lade skævt i vinden.','En lade klemt inde mellem ringvejen og en tankstation.','Langt ude, hvor gadelygterne holder op.'];
// ejerens replik. Den må gerne hjælpe, men aldrig sige navnet
const SPOR={
  p205:'Lille, fransk og let som en cykelkurv. Min datter kørte den til gymnasiet.',
  v240:'Den har flyttet hele familien tre gange. Med klaveret bagi.',
  mx5:'To sæder og en stofkaleche. Lygterne vipper op, når den vågner.',
  golf:'Seksten ventiler og en rød streg i grillen. Min bror sagde, det var fornuft.',
  e36:'Bayersk, bagtræk, og nyrerne sidder forrest.',
  s14:'Den kom med skib fra Japan og har mest kørt sidelæns.',
  chal:'Amerikaner. Motorhjelmen er længere end min køkkenhave.',
  supra:'Seks cylindre på række og en vinge, man kan spise frokost på.',
  mini:'Den fylder ingenting. Hønsene troede, det var deres.',
  amazon:'Svensk, rund i formen og ældre end min kone. Sig det ikke.',
  ae86:'En let japaner med vippelygter. Den leverede vist tofu engang.',
  m3:'Firkantede skærme og en motor, der vil op i omdrejninger.',
  delta:'Italiensk kasse med træk på alle fire. Den vandt alt i skoven.',
  mustang:'Skråt tag, og otte cylindre. Der var en film med sådan en.',
  r34:'Fire runde baglygter og mere computer, end jeg forstår.',
  f40:'Min onkel sagde, at den var af plastik. Han tog fejl. Den er italiensk, rød og meget hurtig.',
};
const ladeModeller=()=>Object.keys(SPOR).filter(m=>MODELS[m]);
const formue=()=>G0.money+G0.cars.reduce((s,c)=>s+value(c),0);
const projekt=()=>G0.cars.find(c=>c.lade);
// et nyt rygte. Bilen ligger et godt stykke omkring det, du har råd til
function nytTip(navn){
  const W=Math.max(16000,formue()),ejer=G0.cars.map(c=>c.model),alle=ladeModeller(),nye=alle.filter(m=>!(G0.fund||{})[m]&&!ejer.includes(m)),L=nye.length?nye:alle.filter(m=>!ejer.includes(m)),naer=L.filter(m=>MODELS[m].price>W*.5&&MODELS[m].price<W*1.4);
  const model=naer.length?pick(naer):[...L].sort((a,b)=>Math.abs(Math.log(MODELS[a].price/W))-Math.abs(Math.log(MODELS[b].price/W)))[0],t=()=>{const r=Math.random();return r<.25?'god':r<.70?'ok':'slem';};
  // de to andre bud ligner i størrelse, så man skal se på formen
  const andre=alle.filter(m=>m!==model).sort((a,b)=>Math.abs(BODY[a].L-BODY[model].L)-Math.abs(BODY[b].L-BODY[model].L)).slice(0,6).sort(()=>Math.random()-.5).slice(0,2);
  const color=model==='f40'?'Signalrød':pick(Object.keys(COLORS));
  return {model,color,navn,d:topD(),til:G0.day+5,bud:[model,...andre].sort(()=>Math.random()-.5),gaet:null,set:[],motor:t(),bund:t(),papir:t(),ask:round100(Math.max(11000,MODELS[model].price)*PRIS*rnd(.9,1.12))};}
// efter en sejr: chancen vokser for hver sejr uden rygter. Kun ét rygte og ét projekt ad gangen
function tipEfter(D,win){if(!win||G0.tip||projekt())return '';G0.tipN=(G0.tipN||0)+1;if(Math.random()>=G0.tipN*.13+(forhold(hist(D))==='respekt'?.25:0))return '';G0.tipN=-3;G0.tip=nytTip(D.mode==='jagt'?'En betjent på vej hjem':D.name);return `<strong>${G0.tip.navn} har hørt om en bil i en lade.</strong> Se rygtet i garagen. Det holder i fem nætter.`;}
function tipDag(){G0.tipTabt=0;if(G0.tip&&G0.day>G0.tip.til){G0.tip=null;G0.tipTabt=1;G0.tipN=-2;}}
const tipPris=T=>T.gaet===T.model?round100(T.ask*(1-RABAT)):T.ask;
const trinPris=(c,k,selv)=>round100(Math.max(11000,MODELS[c.model].price)*TRIN[k][1]*(k==='motor'||k==='bund'?FUND[k][c.lade[k]][1]:1)*(selv?SELV:1));
const trinLaas=(c,k)=>k==='lak'&&!(c.lade.trin.vask&&c.lade.trin.bund)?'Kræver vask og bund':'';
// det, du ved om prisen, før du køber: [billigst, dyrest] med eget arbejde og med værksted
function ladeSpan(T){const p=Math.max(11000,MODELS[T.model].price),f=k=>T.set.includes(k)?[FUND[k][T[k]][1],FUND[k][T[k]][1]]:[.6,2.2],m=f('motor'),b=f('bund'),s=i=>p*(TRIN.vask[1]+TRIN.lak[1]+TRIN.motor[1]*m[i]+TRIN.bund[1]*b[i]);return[round100(s(0)*SELV),round100(s(1))];}
function ladeKoeb(T){const p=tipPris(T);if(p>G0.money||G0.cars.length>=5)return false;G0.money-=p;G0.cars.push({...newCar(T.model,{color:T.color,engine:8,tires:10,bodyc:12}),lade:{motor:T.motor,bund:T.bund,papir:T.papir,trin:{}}});G0.act=G0.cars.length-1;G0.tip=null;nextDay(-12);return true;}
// udfører et trin. Returnerer true, når bilen er færdig
function ladeTrin(c,k,selv){const p=trinPris(c,k,selv);if(p>G0.money||c.lade.trin[k]||trinLaas(c,k))return null;G0.money-=p;c.lade.trin[k]=1;if(k==='vask')c.bodyc=45;if(k==='motor')c.engine=95;if(k==='bund')c.tires=90;if(k==='lak')c.bodyc=100;
  if(selv){c.xp=(c.xp||0)+1;nextDay(-12);}
  if(Object.keys(TRIN).some(q=>!c.lade.trin[q]))return false;c.arv=FUND.papir[c.lade.papir][1];delete c.lade;(G0.fund||={})[c.model]=1;if(rep(topD())<100)addRep(topD(),10);return true;}

/* ---------- Skærme ---------- */
const ca=n=>kr(Math.round(n/1000)*1000);
const naetter=n=>n<=0?'sidste nat':n===1?'én nat endnu':n+' nætter endnu';
const tipBoks=()=>G0.tip?`<div class="goal tip"><small>Rygte, ${naetter(G0.tip.til-G0.day)}</small><p>${G0.tip.navn} har hørt om en bil under en presenning. ${STEDER[G0.tip.d]} Tag cirka ${kr(Math.round(G0.tip.ask/1000)*1000)} med. Turen tager hele natten.</p><button data-a="go:lade">Kør ud til laden</button></div>`:G0.tipTabt?'<div class="goal tip"><small>For sent</small><p>Skrothandleren nåede laden før dig. Der kommer andre rygter.</p></div>':'';
function ladeBoks(c){const T=c.lade,n=Object.keys(T.trin).length;return `<div><h3>Ladefund</h3><p class="dim" style="margin:6px 0 10px">${n} af 4 trin er færdige. Skruer du selv, koster det det halve og en nat, og du lærer bilen at kende. Værkstedet gør det med det samme.</p>${bar(n*25,1)}
  <p style="margin:12px 0">Motor: ${FUND.motor[T.motor][0].toLowerCase()}. Bund: ${FUND.bund[T.bund][0].toLowerCase()}. ${FUND.papir[T.papir][0]}.</p>
  ${Object.keys(TRIN).map(k=>{const l=trinLaas(c,k),a=trinPris(c,k,1),b=trinPris(c,k);return `<div class="row trin"><div>${TRIN[k][0]}${l&&!T.trin[k]?`<br><small>${l}</small>`:''}</div>${T.trin[k]?'<strong class="gain">Færdig</strong>':`<div class="to"><button data-a="trin:${k}:1" ${l||a>G0.money?'disabled':''}>Selv, ${kr(a)}</button><button data-a="trin:${k}:" ${l||b>G0.money?'disabled':''}>Værksted, ${kr(b)}</button></div>`}</div>`;}).join('')}
  <p class="dim" style="margin-top:12px">I stand er den ca. ${ca(value({...c,lade:null,arv:FUND.papir[T.papir][1],engine:95,tires:90,bodyc:100}))} værd og i klasse ${rating(c)}. Den kan ikke køre løb, før alle fire trin er færdige.</p></div>`;}
function ladeSkaerm(){const T=G0.tip;if(!T)return null;const m=MODELS[T.model],p=tipPris(T),left=2-T.set.length;
  if(!T.gaet)return `<div class="name"><h1>Laden</h1><p>${STEDER[T.d]}</p></div><div class="side"><h2>Hvad står der under presenningen?</h2><p class="say">”${SPOR[T.model]}”</p><p>Kan du se på formen, hvad det er, slår ejeren 15 % af prisen.</p><div class="bud">${T.bud.map(k=>`<button data-a="gaet:${k}">${MODELS[k].name}</button>`).join('')}</div><p class="dim">Træk i bilen for at se den fra alle sider.</p><button data-a="go:garage">Vent med at kigge</button></div>`;
  const[a,b]=ladeSpan(T),v=q=>Math.round(value({...newCar(T.model,{engine:95,tires:90,bodyc:100}),arv:q})/1000)*1000,pv=T.set.includes('papir')?kr(v(FUND.papir[T.papir][1])):`${kr(v(.92))} til ${kr(v(1.12))}`;
  return `<div class="name"><h1>${m.name}</h1><p>${tagK(rating(newCar(T.model)))} Kan nå ${ceilOf(newCar(T.model))} i dit værksted</p></div><div class="side"><div class="goal"><small>${T.gaet===T.model?'Rigtigt gættet':'Ikke helt'}</small><p>${T.gaet===T.model?`Ejeren nikker. 15 % er slået af, fordi du kender din historie.`:`Du sagde ${MODELS[T.gaet].name}. Ejeren ryster på hovedet, og prisen står fast.`}</p></div>
   <div><h3>Kig efter med lygten</h3><p class="dim" style="margin:6px 0 10px">${left>1?'Batteriet holder til to ting. Vælg med omhu.':left?'Der er strøm til én ting mere.':'Lygten er død. Resten må du gætte dig til.'}</p>${Object.keys(FUND).map(k=>{const s=T.set.includes(k),q=T[k];return `<div class="row"><div>${FUNDNAVN[k]}<br><small class="${s?q==='god'?'gain':q==='slem'?'loss':'':''}">${s?FUND[k][q][0]+'.':'Ikke undersøgt'}</small></div>${s?'':`<button data-a="lygte:${k}" ${left?'':'disabled'}>Undersøg</button>`}</div>`;}).join('')}</div>
   <div class="two"><div><small>At sætte den i stand</small><b>${kr(a)}</b><small>hvis du selv skruer${T.set.includes('motor')&&T.set.includes('bund')?`. ${kr(b)} på værksted`:` og er heldig. Op til ${kr(b)} på værksted`}</small></div><div><small>Værd bagefter</small><b>${T.set.includes('papir')?pv:'ca. '+kr(v(1))}</b><small>${T.set.includes('papir')?'med de papirer, den har':'alt efter papirerne'}</small></div></div>
   <button class="go" data-a="ladekoeb" ${p>G0.money||G0.cars.length>=5?'disabled':''}>${G0.cars.length>=5?'Garagen er fuld':p>G0.money?`Den koster ${kr(p)} Du har ${kr(G0.money)}`:`Køb den for ${kr(p)}`}</button>
   <div class="row acts"><button data-a="go:garage">Tænk over det</button><button data-a="ladenej">Sig nej tak</button></div><p class="dim">Siger du ja eller nej, er natten gået. Tænker du over det, står den her, til rygtet er gammelt.</p></div>`;}

/* ---------- Laden som diorama ---------- */
Object.assign(World,{dugT:-1e9,
  ladeMesh(){if(this.lm)return this.lm;const w=new MB(),r=rng(12),Z=-4.2,halm=(x,y,z,n=1)=>{w.mat(pickR(['#d0a04a','#c2913e','#dcb05c'],r),.95,-8);w.box(x,y+.32,z,1.25,.62,.72);w.mat('#7d5a26',.9);for(const q of[-.32,.32])w.box(x+q,y+.32,z,.05,.64,.74);};
    w.mat('#6d5437',.95,-11);w.quad([-13,0,14],[15,0,14],[15,0,Z],[-13,0,Z]);
    for(let i=0;i<260;i++){const x=-9+r()*19,z=-3.8+r()*8,a=r()*3.1,l=.10+r()*.22;w.mat(pickR(['#c9a04e','#a8823c','#e0bd6e'],r),.95);const c=Math.cos(a)*l,s=Math.sin(a)*l;w.quad([x-c,.012,z-s+.02],[x+c,.012,z+s+.02],[x+c,.012,z+s-.02],[x-c,.012,z-s-.02]);}
    // brædder med sprækker, hvor morgenlyset kommer ind
    let x=-12;while(x<14){const b=.42+r()*.2,h=x>4.2&&x<7.4?0:7;if(h){w.mat(pickR(['#6a4a33','#5c3f2b','#75543a','#63452f'],r),.9,-8);w.box(x+b/2,h/2,Z,b-.035,h,.10+r()*.05);}x+=b;}
    w.mat([1,.62,.30],.5,0,1.1);w.quad([-12,0,Z-.12],[4.2,0,Z-.12],[4.2,7,Z-.12],[-12,7,Z-.12]);w.quad([7.4,0,Z-.12],[14,0,Z-.12],[14,7,Z-.12],[7.4,7,Z-.12]);
    // port: himmel, mark og træer udenfor
    const him=[[.95,.50,.24],[.72,.40,.34],[.36,.30,.42],[.20,.22,.38]];him.forEach((c,i)=>{w.mat(c,.5,0,1);w.quad([3.6,.9+i*.75,Z-3],[8.4,.9+i*.75,Z-3],[8.4,1.65+i*.75,Z-3],[3.6,1.65+i*.75,Z-3]);});w.mat('#3c4a2c',.95,-4);w.quad([3,0,Z],[9,0,Z],[9,.95,Z-3],[3,.95,Z-3]);for(let i=0;i<6;i++)w.spr(pickR(['busk0','busk1','tot'],r),4.2+i*.6,.45,Z-1.3-r(),.8);
    w.mat('#4a3222',.85,-8);for(const q of[4.1,7.5])w.box(q,2,Z+.06,.26,4,.3);w.box(5.8,3.95,Z+.06,3.8,.3,.34);w.box(5.8,5.6,Z,3.6,3.2,.12);
    for(const q of[-8.6,-4.4,-.2,9.6]){w.box(q,3.5,Z+.25,.34,7,.34);}w.box(0,4.35,Z+.32,26,.30,.36);for(const q of[-8.6,-4.4,-.2])for(const s of[-1,1])for(let i=0;i<5;i++)w.box(q+s*(.2+i*.17),3.55+i*.16,Z+.28,.2,.2,.2);
    // høloft, stige og stakke
    w.mat('#6f4e33',.85,-8);w.box(-6.4,3.05,-3.5,4.6,.14,1.5);for(const q of[-8.4,-4.5])w.box(q,1.5,-2.9,.18,3,.18);for(let i=0;i<3;i++)halm(-7.8+i*1.3,3.12,-3.5);halm(-7.2,3.74,-3.5);halm(-5.9,3.74,-3.55);
    w.mat('#8a6a45',.85);for(const q of[-4.2,-3.7])w.box(q,1.9,-2.75,.07,3.8,.07);for(let i=0;i<9;i++)w.box(-3.95,.35+i*.4,-2.75,.5,.05,.06);
    halm(-7.6,0,-3.2);halm(-6.3,0,-3.3);halm(-7,.62,-3.25);halm(8.7,0,-3.1);halm(9.3,.62,-3.1);halm(10,0,-3.1);halm(-8.6,0,2.2);
    // gammelt gods langs væggen
    Props.crate(w,-2.3,0,-3.4,.9,'#7d6040');Props.crate(w,-2.2,.9,-3.45,.6,'#8f6b40');Props.barrel(w,-1.2,0,-3.4);Props.tyres(w,2.6,-3.4,3);Props.tyres(w,3.3,-3.1,1);w.mat('#8c3a26',.8);w.lathe([.9,.75,-3.75],[0,.15,1],[[0,.72],[.08,.72],[.08,.62],[0,.62]],24);for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);w.quad([.9+c*.08-s*.03,.75+s*.08+c*.03,-3.7],[.9+c*.66-s*.03,.75+s*.66+c*.03,-3.7],[.9+c*.66+s*.03,.75+s*.66-c*.03,-3.7],[.9+c*.08+s*.03,.75+s*.08-c*.03,-3.7]);}
    w.mat('#8d9699',.5,.3);for(const[q,h]of[[-.2+.5,2.2],[1.9,2]]){w.box(q,h/2+.1,-3.85,.05,h,.05);w.box(q,h+.1,-3.85,.34,.28,.04);}
    // lygten på krogen
    w.mat('#2b2a2e',.6);w.box(-2.6,4.0,-2.6,.03,1.2,.03);w.box(-2.6,3.38,-2.6,.30,.07,.30);w.mat([1,.70,.32],.5,0,5);w.box(-2.6,3.16,-2.6,.18,.34,.18);w.mat('#2b2a2e',.6);w.box(-2.6,2.95,-2.6,.28,.07,.28);w.mat('#4a3222',.85,-8);w.box(-2.6,4.62,-2.9,.2,.2,2.8);
    w.spr('folk3',3.35,.01,-1.75,1);
    return this.lm=w.build();},
  lade(T,t,W,H,side){this.drej();const[w,h]=this.size(W,H),narrow=W<=860&&!(H<=520&&W>H),items=[{mesh:this.ladeMesh(),m:ID,cast:true}],s=this.spr;s.n=0;
    const hh=narrow?Math.max(2.75*H/W,5):Math.max(2.6,3.15*H/(W-side)),D=hh/Math.tan(.2),cam=this.side([0,1.0,0],D,.24,.4);cam.ox=side/W;cam.oy=narrow?-.46:.10;s.cam(cam.e,cam.t);
    const car={model:T.model,color:T.color,up:{},bodyc:12,stoev:1},k=T.gaet?clamp((performance.now()-this.dugT)/1500,0,1):0,q=k*k*(3-2*k);
    // under presenningen kan bilen drejes frit, for formen er ledetråden. Bagefter vises kun det, der er tegnet
    const V=k?this.vis(car):{yaw:this.orbit},{M,mesh}=CAR.push(items,car,[0,0,.2],V.yaw,{head:.05,tail:.03,sk:V.sk});this.shadowBlob(s,M,mesh);const G=items.at(-1).car;if(!k){G.shift();items.at(-1).art=null;} // under presenningen ses kun hjulene
    const L=mesh.L/2,sx=1-.80*q,sy=1-.72*clamp((k-.45)/.55,0,1)**2,tx=-(L+.02)*(1-sx)-q*.55,A=new Float32Array(16);A[0]=sx;A[5]=sy;A[10]=1-.12*q;A[15]=1;A[12]=tx;A[13]=Math.sin(Math.PI*k)*.35;const P=M4.mul(M,A);
    k<1?G.push({mesh:mesh.dug??=mesh.presenning(),m:P,cast:true}):items.push({car:[{mesh:mesh.dug??=mesh.presenning(),m:P,cast:true}],p:M4.point(P,[0,.72,0])});
    const p=[-2.6,3.16,-2.55];s.glow(p,1.7,[.55,.32,.11]);s.glow(p,.4,[1.5,.9,.34]);
    // lysstriber gennem sprækkerne og støv i luften. Der hvirvles mere op, når presenningen ryger af
    const r=rng(8);for(let i=0;i<9;i++){const x=-7+i*1.75+r()*.5,y=2.4+r()*1.6,a=.022+.012*Math.sin(t*.4+i*2);s.line([x,y,-4],[x+1.5,.1,.6+r()],.10+r()*.10,[a*1.5,a*.95,a*.5]);}
    const n=26+(k>0&&k<1?60:T.gaet?14:0);for(let i=0;i<n;i++){const p=[r()*11-5.5+Math.sin(t*.2+i)*.5,.2+((r()*3.6+t*.05*(1+i%3))%3.6),r()*5-2.2];s.glow(p,.035,[.50,.36,.19]);}
    R.render('main',w,h,{cam,items,E:LADELYS,lights:[{p:[-2.6,3.1,-2.2],c:[3.2,1.9,.85],r:9},{p:[5.8,2.2,-3.4],c:[2.4,1.3,.75],r:8},{p:[0,3.6,4.4],c:[.85,.70,.55],r:12}],sprites:s,focus:[0,1,0],shR:9,dof:[D,3.4,9,.010]});},
});
const LADELYS={...STUDIO,studio:0,zen:[.06,.06,.09],hor:[.20,.13,.09],key:[.72,.50,.34],keyD:[.55,.8,-.1],amb:[.13,.12,.15]};
