// Økonomi og forløb uden grafik: klassetal, priser, modstandere, brugtmarked og nattens løb.
const round100=n=>Math.round(n/100)*100;
let G0=null;

/* Klassetal: ét tal for hvor hurtig bilen er, når den er i orden. Slid og rutine tæller ikke med. */
const ratC=new Map();
function rating(c){const k=c.model+Object.keys(PARTS).map(p=>c.up[p]||0).join('');let v=ratC.get(k);if(v==null){const q=newCar(c.model,{color:'Kalk',up:{...c.up}});v=Math.max(50,Math.round((17.6-quarter(q).t)*110+(stats(q).mu-.8)*320));ratC.set(k,v);}return v;}
// formen lige nu: slid trækker ned, rutine trækker op
function form(c){const q={...c,gearing:0};return Math.max(40,Math.round((17.6-quarter(q).t)*110+(stats(q).mu-.8)*320));}
const CLASS=[['E',0],['D',260],['C',400],['B',540],['A',700],['S',860]], klass=r=>CLASS.filter(q=>r>=q[1]).at(-1)[0];
const partsFor=m=>Object.keys(PARTS).filter(k=>!(MODELS[m].ev&&PARTS[k].ev===null));
const partName=(m,k)=>MODELS[m].ev&&PARTS[k].ev||PARTS[k].name;

/* Priser. Et helt trin koster mere, jo dyrere bilen er, og hvert trin er dyrere end det forrige. */
const STEP=[0,1,1.6,2.6,4.2];
const partList=(m,k,l)=>PARTS[k].share*(8900+.225*MODELS[m].price)*STEP[l];
const partCost=(c,k,l)=>round100(partList(c.model,k,l)*(1-.05*rutine(c)));
function value(c){if(c.lade)return MODELS[c.model].price*(.17+.07*Object.keys(c.lade.trin).length);let p=0;for(const k in c.up)for(let i=1;i<=c.up[k];i++)p+=partList(c.model,k,i);return MODELS[c.model].price*(c.arv||1)*(.5+.23*c.engine/100+.05*c.tires/100+.22*c.bodyc/100)+p*.55;}
const sellPrice=c=>round100(value(c)*.85), tradeIn=c=>round100(value(c)*.95);
// reparation stiger langsommere end bilens pris, ellers æder en dyr bil sine egne præmier
const REP={engine:['Motor',1],tires:['Dæk',.2],bodyc:['Karrosseri',.6]};
const repCost=(c,k)=>Math.round((100-c[k])/100*(700+Math.pow(MODELS[c.model].price,.82)*REP[k][1])/10)*10;
// præmien følger modstanderens klassetal
const PRIZE=[[50,2200],[200,3800],[340,7500],[480,14000],[620,25000],[770,44000],[930,70000],[1200,110000]];
function prizeAt(r){let i=1;while(i<PRIZE.length-1&&r>PRIZE[i][0])i++;const[a,b]=[PRIZE[i-1],PRIZE[i]];return round100(b[1]+(a[1]-b[1])*(b[0]-r)/(b[0]-a[0]));}

/* Forløb */
const season=()=>G0.season||1, rep=d=>G0.rep[d]||0, bossOf=d=>RIVALS.find(r=>r.d===d&&r.boss);
// et distrikt er åbent, når lederen i distriktet før er slået
const open=d=>d===0||RIVALS.some(r=>r.boss&&r.d>=d-1&&G0.won[r.id]);
const topD=()=>{let d=0;while(d<DISTRICTS.length-1&&open(d+1))d++;return d;};
const addRep=(d,n)=>G0.rep[d]=clamp(rep(d)+n,0,100);
const maxStage=()=>season()>1?4:Math.min(4,1+topD());
// hvorfor kan delen ikke monteres endnu? tom tekst betyder, at den kan
const partLock=(c,k)=>{const l=(c.up[k]||0)+1;return l>4?'Fuldt':l>maxStage()?`Trin ${l} kræver ${DISTRICTS[l-1].name}`:l===4&&rutine(c)<3?'Trin 4 kræver rutine 3':'';};
// nye sæsoner løfter bunden mest, så også de første distrikter kan følge med dine biler
const lift=r=>{const s=season()-1;return s?Math.min(1120,1000+45*s)-(1000-r)*Math.pow(.55,s):r;}, rivR=r=>Math.round(lift(r.r))+opg(r.id), rivSkill=r=>Math.min(.96,r.skill+(season()-1)*.03);
const stakeOf=r=>round100(prizeAt(rivR(r))*(r.boss?2.5:1.2)*(G0.won[r.id]?.4:1));
const repOf=r=>G0.won[r.id]?4:r.d===5?50:20;
// del for del op til klassetallet. Samme bil og tal giver altid samme dele
const tuneC={};
function tuneTo(model,target){const key=model+target;if(tuneC[key])return tuneC[key];let up={};const R=u=>rating({model,up:u}),gap=u=>Math.abs(R(u)-target);
  for(let l=1;l<=4&&R(up)<target-6;l++){const left=new Set(partsFor(model));while(left.size&&R(up)<target-6){const o=[...left].map(k=>({k,u:{...up,[k]:l}})).sort((a,b)=>gap(a.u)-gap(b.u))[0];left.delete(o.k);if(gap(o.u)<gap(up))up=o.u;}}
  return tuneC[key]=up;}
const maxC={}, maxR=m=>maxC[m]??=Math.max(rating({model:m,up:tuneTo(m,2000)}),rating({model:m,up:{}}));
// rækker rivalens egen bil ikke til sæsonens niveau, møder de op i en anden
function rivModel(r){const t=rivR(r);if(maxR(r.car)>=t-12)return r.car;const L=Object.keys(MODELS).filter(m=>maxR(m)>=t-12&&stockR(m)<=t);return L.length?L[RIVALS.indexOf(r)%L.length]:'gtr';}
const rivCar=r=>{const m=rivModel(r);return newCar(m,{color:r.color,up:tuneTo(m,rivR(r))});};
// hvor svært bliver det? Forskellen i klasse og modstanderens evner
const odds=(c,r,skill)=>{const d=form(c)-r-(skill-.65)*70;return d>70?['Favorit','ok']:d>15?['Lille fordel','ok']:d>-30?['Jævnbyrdigt','mid']:d>-85?['Svært','low']:['Næsten håbløst','low'];};

/* Nattens løb: tre nye tilbud hver nat */
const stockR=m=>rating({model:m,up:{}});
function foe(target,ok=()=>true){const f=lo=>Object.keys(MODELS).filter(m=>ok(m)&&stockR(m)<=target+10&&rating({model:m,up:{motor:4,turbo:4,daek:4,vaegt:4,gear:4,nitro:4}})>=target-10&&stockR(m)>target-lo),L=f(240).length?f(240):f(900),m=L.length?pick(L):'p205',c=newCar(m,{up:tuneTo(m,Math.round(target/5)*5)});return c;}
function makeOffer(kind,d){const D=DISTRICTS[d],lv=q=>lift(D.lo+(D.hi-D.lo)*q),o={kind,d,name:pick(CREW),mode:Math.random()<.5?'drag':'road',km:pick([2,2.5,3]),skill:clamp(.46+d*.07+rnd(-.05,.07),.4,.93),rep:10};let k=1;
  if(kind==='let'){const mine=Math.max(130,...G0.cars.filter(c=>!c.lade).map(rating))-rnd(15,50);o.r=lv(rnd(.0,.25));o.rep=7;k=.9;if(mine<o.r){o.r=Math.max(120,mine);o.rep=4;o.skill=Math.min(o.skill,.6);}} // følger en svag bil ned, så der altid er en vej tilbage
  else if(kind==='klasse'){o.cap=Math.round((lv(rnd(-.35,.75)))/25)*25;o.cap=Math.max(175,o.cap);o.r=o.cap-rnd(8,35);o.rep=12;k=1.35;}
  else if(kind==='veteran'){o.year=1996;o.r=Math.min(lv(rnd(.2,.7)),600);o.rep=12;k=1.3;}
  else if(kind==='regn'){o.wet=true;o.r=lv(rnd(.3,.8));o.rep=12;k=1.2;}
  else if(kind==='politi'){o.mode='road';o.heat=75;o.r=lv(rnd(.2,.7));o.rep=14;k=1.6;}
  else if(kind==='jagt'){o.mode='jagt';o.km=pick([2.5,3]);o.r=lv(rnd(.15,.6));o.rep=14;k=1.5;}
  else {o.r=lv(rnd(.75,1.15));o.rep=15;k=1.25;}
  const c=foe(o.r,o.year?m=>MODELS[m].year<=o.year:kind==='jagt'?m=>POLITI.includes(m):undefined);if(kind==='jagt'){o.name='Politiet';c.color='Kalk';}o.car={model:c.model,color:c.color,up:c.up};o.r=rating(c);if(o.cap&&o.r>o.cap)o.cap=Math.ceil(o.r/25)*25;o.prize=round100(prizeAt(o.r)*k);o.fee=round100(o.prize*.35);return o;}
// biler, politiet bruger i jagten
const POLITI=['v240','golf','e36','sti','tm3','ioniq','taycan'];
const KIND={jagt:['Politijagt','Nogen har ringet. Kør fra dem, og nå over banen før toget.'],let:['Opvarmning','En rolig start på natten.'],klasse:['Klasseløb','Alle biler under grænsen må være med.'],veteran:['Veteranløb','Kun biler fra 1996 eller før.'],regn:['Regnløb','Vejen er våd hele vejen.'],politi:['Politiet er ude','De ved, at I kommer. Derfor er præmien stor.'],stor:['Storløb','Hurtig modstander, god præmie.']};
function rollOffers(){const t=topD(),d=()=>t>0&&Math.random()<.2?t-1:t,b=blid();G0.offers=[makeOffer('let',d()),makeOffer(b?'let':pick(['klasse','klasse','veteran']),d()),makeOffer(b?'stor':pick(['stor','stor','regn','politi','jagt']),t)];
  if(b)G0.offers.forEach((o,i)=>{if(i<2){o.skill=Math.min(o.skill,.42);o.fee=0;o.mode=i?'road':'drag';}}); // de første løb er nemme, og Lis dækker indsatsen
  if(new Set(G0.offers.map(o=>o.mode)).size<2)G0.offers[0].mode=G0.offers[0].mode==='drag'?'road':'drag';
  if(G0.heat>=40&&!G0.offers.some(o=>o.kind==='jagt'))G0.offers.push(makeOffer('jagt',t));} // er du eftersøgt, kan du altid prøve at ryste dem af
// må bilen være med? tom tekst betyder ja
const barred=(o,c)=>!c?'Du mangler en bil':c.lade?'Bilen er ikke færdig':o.cap&&rating(c)>o.cap?`Din bil er over klasse ${o.cap}`:o.year&&MODELS[c.model].year>o.year?'Din bil er for ny':c.engine<20?'Motoren er færdig':G0.money<o.fee?'Du kan ikke dække indsatsen':'';

/* Brugtmarked */
const ADS=['Kører fint. Næsten.','Sælges pga. kærestens krav.','Motorlampen er bare hyggebelysning.','Står i tør lade. Laden er tør i dag.','Én ejer, mange chauffører.','Synet for nylig, spørg ikke af hvem.','Altid vasket i hånden.','Skal væk inden søndag.','Aldrig kørt hårdt. Kun hurtigt.'];
function restock(){ const keys=Object.keys(MODELS).sort((a,b)=>MODELS[a].price-MODELS[b].price),c=my(),cash=G0.money+(c?tradeIn(c):0),near=(a=>a.length?a:keys.slice(-3))(keys.filter(k=>MODELS[k].price>cash*.35&&MODELS[k].price<cash*1.05)),next=keys.find(k=>MODELS[k].price>=cash*1.05),L=[];
  if(!G0.cars.length)L.push('p205','v240');
  for(let i=0;i<2&&near.length;i++)L.push(pick(near)); // biler, du har råd til
  if(next)L.push(next);                                // den, du kan spare op til
  while(L.length<6)L.push(pick(near.length&&Math.random()<.5?near:keys.filter(k=>MODELS[k].price<Math.max(40000,cash*2.2))));
  G0.market=L.map((k,i)=>{const c=newCar(k,{engine:Math.round(rnd(45,100)),tires:Math.round(rnd(30,100)),bodyc:Math.round(rnd(40,100))});
    if(Math.random()<.45)for(let n=1+Math.floor(rnd(0,2+topD()));n--;){const p=pick(partsFor(k));c.up[p]=Math.min(maxStage(),3,(c.up[p]||0)+1);} // andres tuning er billigere end din egen
    const claim=Math.round(clamp((c.engine+c.bodyc)/2+rnd(-6,24),40,100));return {c,ask:round100(value(c)*(1+(claim-(c.engine+c.bodyc)/2)/160)*rnd(.95,1.18)),min:rnd(.74,.95),pat:2,claim,ad:pick(ADS),seen:false};}); }

/* Rådgiver: den bedste del for pengene og den bedste bil for pengene */
const repair=c=>repCost(c,'engine')+repCost(c,'tires')+repCost(c,'bodyc');
function bestPart(c,max=1e12){let b=null;const r0=rating(c);for(const k of partsFor(c.model)){if(partLock(c,k))continue;const l=(c.up[k]||0)+1,p=partCost(c,k,l),g=rating({model:c.model,up:{...c.up,[k]:l}})-r0;if(p<=max&&g>0&&(!b||g/p>b.g/b.p))b={k,l,p,g};}return b;}
// hvad kan bilen blive til for pengene? Køber den bedste del for pengene, til kassen er tom
function plan(c,cash){const q={...c,up:{...c.up}};let spent=0,n=0;for(;n<24;n++){const b=bestPart(q,cash-spent);if(!b)break;q.up[b.k]=b.l;spent+=b.p;}return {r:rating(q),now:rating(c),spent,n,up:q.up};}
// de to veje: bliv i bilen, eller byt den til den annonce, der ender højest. Istandsættelse er regnet med
function paths(c,cash=G0.money){const stay=plan(c,Math.max(0,cash-repair(c)));let swap=null;G0.market.forEach((m,i)=>{const left=cash+tradeIn(c)-m.ask,fix=(m.seen?repair(m.c):repair({...m.c,engine:m.claim,tires:m.claim,bodyc:m.claim}));if(left<fix)return;const p=plan(m.c,left-fix);if(!swap||p.r>swap.r)swap={...p,i,m,left};});return {stay,swap};}

/* En aftale om et løb. Rivaler og nattens løb har samme form: prize ved sejr, fee ved nederlag */
const deal=r=>medMinde({kind:'rival',id:r.id,d:r.d,name:r.name,car:rivCar(r),r:rating(rivCar(r)),skill:rivSkill(r),mode:r.mode,km:3,prize:stakeOf(r),fee:round100(stakeOf(r)*.5),rep:repOf(r),boss:r.boss,say:r.say}); // medMinde: se minde.js
const bossLock=r=>r.boss&&!G0.won[r.id]&&rep(r.d)<100;
// et løb om bilerne pr. distrikt, aldrig mod lederen, og din bil skal være noget værd
const canPink=(r,c)=>!r.boss&&!G0.won[r.id]&&!G0.pinkD[r.d]&&G0.cars.length<5&&value(c)>=MODELS[rivModel(r)].price*.6;
// nattevagt: penge nu, men du bliver træt og glemt. Træthed falder med én pr. løb og forsvinder, når du sover ud
const tired=()=>G0.tired||0, jobPay=()=>round100((2600+topD()*900)*(1-.25*tired())), JOBREP=6;
function doJob(){const p=jobPay(),d=topD(),loss=rep(d)<100?Math.min(rep(d),JOBREP):0;G0.money+=p;G0.rep[d]=rep(d)-loss;G0.tired=Math.min(3,tired()+1);nextDay(-15);return {pay:p,loss,d};}
function doSleep(){G0.tired=0;nextDay(-10);}
// landevejen køres om natten eller ved solopgang. Politinat, ledere og Midnatsløbet er altid om natten
const isNight=D=>D.mode!=='drag'&&!!(D.mode==='both'||D.boss||D.heat||D.mode==='jagt'||D.d===5||[...D.name+D.km+D.r].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>3&3);
function nextDay(h=-12){G0.day++;G0.heat=clamp(G0.heat+h,0,100);G0.wet=Math.random()<.28;restock();rollOffers();tipDag();revDag();}
// bogfører et løb og returnerer linjerne til beskeden
function settle(D,x,pink){
  const c=my(),L=[],kr=n=>Math.round(n).toLocaleString('da-DK')+' kr.',r0=rutine(c),s0=maxStage(),t0=topD(),rv=D.id&&RIVALS.find(r=>r.id===D.id),first=x.win&&rv&&!G0.won[D.id],full=rep(D.d)<100;
  const mn=husk(D,x,pink);G0.races++;c.xp=(c.xp||0)+(x.win?2:1);c.wins=(c.wins||0)+(x.win?1:0);
  if(x.win){G0.wins++;if(rv)G0.won[D.id]=true;
    if(pink){G0.pinkD[D.d]=1;G0.cars.push({...newCar(D.car.model,{color:D.car.color,up:D.car.up,engine:60,tires:55,bodyc:65})});L.push(`${D.name} rækker dig nøglerne til sin ${MODELS[D.car.model].name}. Den trænger til en kærlig hånd.`);}
    else{G0.money+=D.prize;L.push(`Du får ${kr(D.prize)}`);if(x.ude){const b=round100(D.prize*.1*x.ude);G0.money+=b;L.push(`Plus ${kr(b)} for ${x.ude===1?'en patruljevogn':x.ude+' patruljevogne'}, der ikke kunne følge med.`);}}
    if(!D.boss&&full){addRep(D.d,D.rep);L.push(`Respekt i ${DISTRICTS[D.d].name}: ${rep(D.d)} af 100.`);if(rep(D.d)>=100)L.push(`<strong>${bossOf(D.d).name} vil nu køre mod dig.</strong>`);}
  }else{
    if(pink){G0.cars.splice(G0.act,1);G0.act=0;L.push('Du afleverer nøglerne og går hjem.');}
    else{const f=Math.min(G0.money,D.fee);G0.money-=f;L.push(D.fee?`Det koster dig ${kr(f)}`:`${LIS} dækker din indsats.`);if(!D.boss&&full&&!x.foul)addRep(D.d,2);}
    if(x.busted){const f=Math.round(Math.min(G0.money,1500+D.prize*.25+G0.heat*40));G0.money-=f;G0.heat=0;L.push(`Bøden er ${kr(f)}`);}
  }
  if(!(pink&&!x.win)&&rutine(c)>r0)L.push(`Du kender bilen bedre: rutine ${rutine(c)}. Hurtigere skift, lidt bedre greb og ${rutine(c)*5} % rabat på dele til den.`);
  if(topD()>t0)L.push(`<strong>${DISTRICTS[topD()].name} er åbnet.</strong>`);
  if(maxStage()>s0)L.push(`Værkstedet kan nu montere trin ${maxStage()}.`);
  G0.tired=Math.max(0,tired()-1);
  nextDay(x.busted?0:D.mode==='drag'?5:D.kind==='politi'?25:D.mode==='jagt'?(x.win?-45:10):14);if(D.mode==='jagt'&&x.win)L.push('Politiet har mistet dit spor. De leder mindre efter dig.');
  L.push(...mn);const ry=tipEfter(D,x.win);if(ry)L.push(ry);
  return {lines:L,first};
}
