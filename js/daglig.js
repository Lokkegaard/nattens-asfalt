// Dagens løb: samme bane, bil og vejr for alle på samme dato. Du kan køre det igen og igen mod dit eget bedste løb.
// Gemmes for sig selv i DAGKEY, så et nyt spil ikke nulstiller det. Første gang kører du mod Ekkos spor
const DAGKEY='nattens-asfalt-dag', OPT=12; // der gemmes en position for hvert 12. tidsskridt, altså ti i sekundet
// medaljer: [navn, tid i forhold til den bedst mulige kørsel, penge]. Ekko kører præcis på grænsen til sølv
const MEDALJE=[['Bronze',1.15,1500],['Sølv',1.05,3000],['Guld',1.02,5000]];
const REFV=5; // skift tallet, når bilernes fart eller banerne ændres, så dagens bedste tid regnes ud igen
const froe=n=>{let s=(Math.imul(n+11,48271)^0x5bd1e995)>>>0;return()=>{s=s+0x6d2b79f5>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
// kører f med faste tilfældige tal, så den samme bane kan laves igen. stille: uden lyd
const medFroe=(n,f)=>{const q=Math.random;Math.random=froe(n);try{return f();}finally{Math.random=q;}};
function stille(f){const L={};for(const k of['hit','tone','set','stop','engine'])if(Snd[k]){L[k]=Snd[k];Snd[k]=()=>{};}try{return f();}finally{Object.assign(Snd,L);}}
let dagNr=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);};
const dagNavn=nr=>new Date(nr*864e5).toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
// trin: et primtal, der ikke går op i antallet af biler, så alle biler kommer på tur
function dagens(nr=dagNr()){const K=Object.keys(MODELS),r=froe(nr),trin=[7,11,13].find(p=>K.length%p),model=K[nr*trin%K.length],c=Object.keys(COLORS);r();
  return {kind:'dag',nr,d:nr*5%6,km:2.5,wet:r()<.25,night:r()<.6,name:'Ekko',mode:'road',car:{model,color:model==='f40'?'Signalrød':c[Math.floor(r()*c.length)],up:{nitro:2}}};}

class DagRace extends RoadRace{
  constructor(o){ // banens forhindringer trækkes med datoen som startværdi
    medFroe(o.nr+(o.j||0)*7919,()=>super(o));
    this.S.fro=1+o.nr%9999;if(this.ting)this.ting=this.ting.filter(q=>q.type==='nitro'); // bilen er til låns, så der er ingen penge at hente
    this.r.x=-1e6;this.spor=[];this.n=0;this.sg=o.spor||null;this.gh=null;if(this.sg)this.spoeg(); }
  // i stedet for en rival: optag bilen, og flyt spøgelset
  drive(){ this.optag();if(this.sg)this.spoeg(); }
  spoeg(){ const A=this.sg.a,N=A.length/3,u=this.n/OPT/(this.sg.k||1),i=clamp(Math.floor(u),0,N-2),f=u-i,g=j=>A[i*3+j]+(A[i*3+3+j]-A[i*3+j])*(j?Math.min(1,f):f),x=g(0)/10,lat=g(1)/20;
    const o=this.gh||{lat,lv:0},v=(lat-o.lat)*120;this.gh={x,lat,h:g(2)/20,lv:o.lv+(v-o.lv)*.12,car:this.o.me,ude:clamp((f-1)/12,0,1)}; }
  hud(){ const h=super.hud(),g=this.gh;return {...h,ri:g?clamp((g.x+this.nm)/this.len,0,1):null,gap:g?g.x-this.s.x:null}; }
  end(){ if(this.ended)return;this.ended=true;Snd.stop();this.o.onEnd({time:this.wreck?null:this.mtime??null,wreck:this.wreck,hits:this.hits,spor:this.spor}); }
}
const dagO=(D,x={})=>{const me=newCar(D.car.model,D.car);return {nr:D.nr,me,rival:{name:D.name,car:me,skill:.62},wet:D.wet,night:D.night,heat:0,tired:0,km:D.km,d:D.d,onEnd(){},...x};};
// kører banen uden lyd og billede for at finde den bedst mulige tid. Det bliver også Ekkos spor
const dagRef=D=>stille(()=>{let b=null;const koer=(j,se,gen)=>{const q=new DagRace(dagO(D,{j}));
    for(let i=0;i<120*150&&!q.finished;i++){const s=q.s,a=q.ahead(s,s.lane,2.4);
      if(gen&&!s.air&&a.t>.7&&Math.abs(s.lat-s.lane*LANE)<.5&&q.modGenvej(s)){}
      else if(a.t<se&&!s.air&&Math.abs(s.lat-s.lane*LANE)<.5){if(a.low){if(a.d<s.v*.25)q.press('hop');}else{const d=q.plan(s);if(d)q.press(d<0?'left':'right');}}
      if(s.v>q.st.top*.55&&a.t>1.2)q.press('nos');if(!q.st.ev&&s.g<q.st.n-1&&s.shift<=0&&revs(q.st,s)>.93)q.press('shift');q.update(1/120,{brake:a.t<.55&&!a.low&&!s.air&&s.lane===s.from});if(Math.abs(s.lat-s.lane*LANE)<.05)s.from=s.lane;}
    return q.mtime==null?null:{t:q.mtime,a:q.spor,hits:q.hits,j,v:REFV};};
  // kan banen ikke køres uden at ramme noget, prøves en ny udgave af den (j). Alle får den samme
  const SE=[1.3,1.0,1.6,.8,1.15];
  ud:for(let j=0;j<8;j++)for(const se of SE){const q=koer(j,se,0);if(q&&(!b||q.hits<b.hits))b=q;if(b&&!b.hits)break ud;}
  // den bedste tid tager også genvejene, hvis det kan gøres rent
  if(b)for(const se of SE){const q=koer(b.j,se,1);if(q&&q.hits<=b.hits&&q.t<b.t){b=q;if(!q.hits)break;}}
  return b; });

const DAG={get(){let g=null;try{g=JSON.parse(localStorage.getItem(DAGKEY));}catch{}const nr=dagNr();g={stime:0,sidst:0,log:{},...g};
    if(g.nr!==nr){g={nr,stime:g.sidst>=nr-1?g.stime:0,sidst:g.sidst,log:Object.fromEntries(Object.entries(g.log).filter(([k])=>+k>nr-7)),n:0,bedst:null,spor:null,med:0,loen:0,ref:null};}if(g.ref&&g.ref.v!==REFV)Object.assign(g,{ref:null,spor:null,bedst:null});return g;},
  set(g){try{localStorage.setItem(DAGKEY,JSON.stringify(g));}catch{}}};
const medTid=(ref,i)=>Math.ceil(ref.t*MEDALJE[i][1]*100)/100, medaljen=(ref,t)=>t==null?0:MEDALJE.filter((m,i)=>t<=medTid(ref,i)).length;
const dagLoen=(m,stime)=>m?round100(MEDALJE[m-1][2]*(1+.5*topD())*(1+.1*Math.min(5,Math.max(0,stime-1)))):0;
const medTegn=m=>`<i class="md m${m}" title="${m?MEDALJE[m-1][0]:'Ingen medalje'}"></i>`;
function dagBoks(){const D=dagens(),g=DAG.get(),m=MODELS[D.car.model],L=[];for(let i=6;i>=0;i--){const q=g.log[D.nr-i];L.push(`<span><small>${i?new Date((D.nr-i)*864e5).toLocaleDateString('da-DK',{weekday:'short',timeZone:'UTC'}).slice(0,3):'i dag'}</small>${q==null?'<i class="md"></i>':medTegn(q)}</span>`);}
  const n=new Date(),t=Math.ceil((new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n)/36e5);
  return `<section class="dist dag"><h3>Dagens løb</h3><p class="dim">${dagNavn(D.nr).replace(/^./,c=>c.toUpperCase())}. Samme bane og bil for alle. Det koster hverken penge eller en nat. Nyt løb om ${t>1?t+' timer':'under en time'}.</p>
  <div class="card"><canvas data-mc="d" width="640" height="270"></canvas><div class="dagt"><h3>${m.name}</h3><p class="dim">Til låns. ${DISTRICTS[D.d].name}, ${String(D.km).replace('.',',')} km, ${D.night?'i mørke':'ved solopgang'}${D.wet?', regn':''}</p>
  <p>${g.bedst!=null?`Din bedste tid er <strong class="price sm">${sec(g.bedst)}</strong>${g.med?` ${medTegn(g.med)} ${MEDALJE[g.med-1][0]}`:''}`:g.n?'Du har ikke gennemført endnu.':'Du har ikke kørt endnu.'}</p>
  <div class="uge">${L.join('')}</div><p class="dim">${g.stime>1?`${g.stime} dage i træk. Det giver ${10*Math.min(5,g.stime-1)} % mere i præmie.`:'Kør flere dage i træk, så stiger præmien.'}</p><div class="act"><button class="go" data-a="dag">${g.n?'Kør igen':'Kør'}</button></div></div></div></section>`;}
const dagTip=()=>{if(DAG.get().n)return '';const D=dagens();return `<div class="goal"><small>Dagens løb</small><p>${MODELS[D.car.model].name} til låns i ${DISTRICTS[D.d].name}.</p><button data-a="dag">Se løbet</button></div>`;};
function dagAsk(){const D=dagens(),g=DAG.get();if(!g.ref){g.ref=dagRef(D);DAG.set(g);}const R=g.ref,b=[];
  if(g.spor)b.push(['Kør mod dig selv',()=>dagKoer(D,'mig'),'go']);b.push([g.spor?'Kør mod Ekko':'Kør',()=>dagKoer(D,'ekko'),g.spor?'':'go']);if(g.spor)b.push(['Udfordr en ven',()=>{const o=dagO(D,{j:R.j}),r=stille(()=>new DagRace(o));r.spor=g.spor;udfSend(udfFra(r,o.me,g.bedst),()=>show(screen));}]);b.push(['Luk']);
  ask('Dagens løb',`<p>${MODELS[D.car.model].name} i ${DISTRICTS[D.d].name}. ${D.wet?'Vejen er våd. ':''}Bilen er til låns, så skader koster ikke noget, og du kan prøve lige så mange gange, du vil.</p><p class="say">${g.spor?'Spøgelsesbilen er dit eget bedste løb. Du kan køre lige igennem den.':'Alt, du gør, har jeg set før. Følg mit spor, hvis du kan.'}</p>
  <div class="meds">${MEDALJE.map((m,i)=>`<div class="${g.med>i?'har':''}">${medTegn(i+1)}<b>${sec(medTid(R,i))}</b><small>${kr(dagLoen(i+1,g.sidst===D.nr?g.stime:g.stime+1))}</small></div>`).reverse().join('')}</div>${g.bedst!=null?`<p>Din bedste tid er ${sec(g.bedst)}.</p>`:''}<p class="dim">Præmien gælder den bedste medalje, du når i dag. ${D.night?'Landevejen er mørk. Gule lygter kan du hoppe over, røde skal du uden om.':''}</p>`,b);}
function dagKoer(D,mod){const g=DAG.get();if(!g.ref)g.ref=dagRef(D);g.n++;DAG.set(g);
  const spor=mod==='mig'&&g.spor?{a:g.spor}:{a:g.ref.a,k:MEDALJE[1][1]};visLoeb(new DagRace(dagO(D,{spor,j:g.ref.j,onEnd:x=>dagSlut(D,mod,x)})),'road',D.car);race.igen=()=>dagKoer(D,mod);}
function dagSlut(D,mod,x){if(x.opgav)return show('meet');let g=DAG.get();const samme=g.nr===D.nr,L=[],foer=g.bedst;
  if(!samme)return ask('Dagen er gået',`<p>${x.time!=null?`Du kørte på ${sec(x.time)}, men k`:'K'}lokken er over midnat, og der er et nyt løb.</p>`,[['Til træffet',()=>show('meet'),'go']]);
  const m=medaljen(g.ref,x.time),ny=x.time!=null&&(foer==null||x.time<foer),f=d=>`${Math.abs(d).toFixed(2).replace('.',',')} sekunder`;
  if(x.time==null)L.push(x.wreck?'Bilen kan ikke køre videre. Den er heldigvis ikke din.':'Du nåede ikke i mål.');
  else{L.push(`Din tid er <strong>${sec(x.time)}</strong>.${x.hits?` Du ramte noget ${x.hits===1?'én gang':x.hits+' gange'}.`:' Du ramte ingenting.'}`);
    if(foer!=null)L.push(ny?`Det er ${f(foer-x.time)} hurtigere end dit bedste. Næste spøgelse er det her løb.`:x.time-foer<.005?'Det er præcis det samme som dit bedste.':`Dit bedste løb er ${f(x.time-foer)} hurtigere.`);
    if(mod==='ekko'){const e=g.ref.t*MEDALJE[1][1];L.push(x.time<=e?`Du slog Ekko med ${f(e-x.time)}.`:`Ekko var ${f(x.time-e)} hurtigere.`);}
    if(g.sidst!==D.nr){g.stime=g.sidst===D.nr-1?g.stime+1:1;g.sidst=D.nr;if(g.stime>1)L.push(`Det er ${g.stime} dage i træk.`);}
    if(ny){g.bedst=x.time;g.spor=x.spor;}
    if(m>g.med){g.med=m;const p=dagLoen(m,g.stime),d=Math.max(0,p-g.loen);g.loen=Math.max(p,g.loen);G0.money+=d;L.push(`${medTegn(m)} <strong>${MEDALJE[m-1][0]}.</strong> Du får ${kr(d)}`);}
    else if(g.med<3)L.push(`${MEDALJE[g.med][0]} kræver ${sec(medTid(g.ref,g.med))}.`);
    g.log[D.nr]=g.med;}
  DAG.set(g);store.set();
  ask(x.time==null?'Løbet endte her':ny&&foer!=null?'Ny bedste tid':m?MEDALJE[m-1][0]:'I mål',L.map(l=>`<p>${l}</p>`).join(''),[['Kør igen',()=>dagKoer(D,g.spor?'mig':'ekko'),'go'],['Til træffet',()=>show('meet')],['Til garagen',()=>show('garage')]]);}
