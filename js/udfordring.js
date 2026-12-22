// Udfordr en ven: hele løbet (bane, bil, vejr og spøgelse) ligger i selve linket efter #u=. Der er ingen server
const UDFKEY='nattens-asfalt-udf', UDFHJEM='https://lokkegaard.github.io/nattens-asfalt/', UDFV=2; // UDFV: skift tallet, hvis formatet ændres. Links fra version 1 har ingen genveje, men kan stadig køres. gv: 0 uden genveje, 1 med genveje, 2 også med ting på vejen
const UDELE=['motor','turbo','daek','vaegt','gear','nitro'], XPTRIN=[0,3,9,18,30];

/* ---------- Pakning: en lille aritmetisk koder, der lærer undervejs. Et løb på et minut fylder få hundrede tegn ---------- */
class Koder{
  constructor(ind){this.ind=ind;this.ud=[];this.p={};this.a=0;this.b=0xffffffff;this.i=0;this.x=0;if(ind)for(let i=0;i<4;i++)this.x=(this.x<<8|this.byte())>>>0;}
  byte(){if(this.i>this.ind.length+8)throw Error('for kort');return this.ind[this.i++]??0;}
  bit(c,y){const p=this.p[c]??2048,m=this.a+Math.floor((this.b-this.a)/4096)*p;if(this.ind)y=this.x<=m?1:0;if(y)this.b=m;else this.a=m+1;this.p[c]=clamp(p+((y?4096-p:-p)>>4),48,4048);
    while(((this.a^this.b)&0xff000000)===0){if(!this.ind)this.ud.push(this.b>>>24);this.a=this.a<<8>>>0;this.b=(this.b<<8|255)>>>0;if(this.ind)this.x=(this.x<<8|this.byte())>>>0;}return y;}
  // helt tal fra 0 og op. c er navnet på det, der pakkes, så hver slags tal får sin egen statistik
  n(v,c){let k=0,w=1;if(this.ind){while(this.bit(c+'u'+k,0))if(++k>26)throw Error('for stort');}else{w=v+1;k=31-Math.clz32(w);for(let i=0;i<k;i++)this.bit(c+'u'+i,1);this.bit(c+'u'+k,0);}
    let r=1;for(let i=k-1;i>=0;i--)r=r*2+this.bit(c+k+'.'+i,w>>>i&1);return r-1;}
  z(v,c){const q=this.n(v>=0?v*2:-v*2-1,c);return q&1?-(q+1)/2:q/2;}
  s(v,c){const n=this.n(v?.length||0,c+'n');if(n>24)throw Error('for lang');let r='';for(let i=0;i<n;i++)r+=String.fromCharCode(this.n(this.ind?0:v.charCodeAt(i),c));return r;}
  slut(){for(let i=0;i<4;i++)this.ud.push(this.a>>>24-i*8&255);return this.ud;}
}
// samme funktion pakker og åbner, så de to aldrig kan komme ud af takt
function udfKode(K,u,ver=UDFV){const U={},n=k=>U[k]=K.n(u?.[k],k),s=k=>U[k]=K.s(u?.[k],k);
  n('drag');s('navn');s('model');s('color');U.up={};for(const k of UDELE)U.up[k]=K.n(u?.up[k],'up');U.gearing=K.z(u?.gearing,'gg');for(const k of['engine','tires','bodyc','rut','d','wet','tired','ms'])n(k);
  if(!U.drag)for(const k of['nr','km','night','skill','tjek','antal'])n(k);if(!U.drag){U.gv=0;if(ver>1)n('gv');}
  const ch=U.drag?1:3,N=n('N');if(N<2||N>3000)throw Error('spor');const A=U.a=[];let v=0,l=[0,0,0],f=[0,0,0];
  for(let i=0;i<N;i++)for(let j=0;j<ch;j++){const d=K.z(u?u.a[i*ch+j]-l[j]-(j?0:v):0,j?'s'+j+(f[j]?1:0):'x')+(j?0:v);l[j]+=d;f[j]=d;if(!j)v=d;A.push(l[j]);}
  return U;}
const tjeksum=B=>{let h=2166136261;for(const b of B)h=Math.imul(h^b,16777619);return(h^h>>>16)&65535;};
function udfPak(u){const K=new Koder();udfKode(K,u);const B=K.slut(),t=tjeksum(B);return btoa(String.fromCharCode(UDFV,t>>8,t&255,...B)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
// svarer med udfordringen eller en tekst, der forklarer, hvad der er galt
function udfAabn(k){let B;const galt='Linket er blevet beskadiget undervejs. Bed om at få det sendt igen.';try{B=[...atob(k.replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0));}catch{return galt;}
  if(B[0]!==UDFV&&B[0]!==1)return B[0]>UDFV&&B[0]<20?'Linket kommer fra en nyere version af spillet. Genindlæs siden, og prøv igen.':galt;
  const D=B.slice(3);if(tjeksum(D)!==(B[1]<<8|B[2]))return galt;let U;try{U=udfKode(new Koder(D),undefined,B[0]);}catch{return galt;}
  if(!Object.hasOwn(MODELS,U.model)||!Object.hasOwn(COLORS,U.color)||UDELE.some(q=>U.up[q]>4)||Math.abs(U.gearing)>10||U.rut>4||U.d>5||U.tired>3||U.ms<3000||U.ms>3e5||['engine','tires','bodyc'].some(q=>U[q]>100)||!U.drag&&(U.km<50||U.km>600||U.skill>1000))return galt;
  U.navn=navnRen(U.navn)||'En ven';if(!U.drag){const[t,n]=udfTjek(U);if(Math.abs(t-U.tjek)>3||n!==U.antal)return 'Banen er lavet i en anden version af spillet, så den kan ikke køres mere. Bed om en ny udfordring.';}
  return U;}
const navnRen=s=>String(s||'').replace(/[^\p{L}\p{N} .'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);

/* ---------- Løbene ---------- */
const udfBil=U=>Object.assign(newCar(U.model,{color:U.color,up:U.up,engine:U.engine,tires:U.tires,bodyc:U.bodyc}),{gearing:U.gearing/10,xp:XPTRIN[U.rut]});
const udfO=(U,x={})=>{const me=udfBil(U);return{nr:U.nr,me,rival:{name:U.navn,car:me,skill:(U.skill??620)/1000},wet:!!U.wet,night:!!U.night,heat:0,tired:U.tired,km:U.km/100,gv:U.gv,d:U.d,spor:{a:U.a,ms:U.ms},onEnd(){},...x};};
const baneTjek=r=>[Math.round(r.S.finish+r.ob.reduce((a,q)=>a+q.x,0)/50+r.tr.reduce((a,q)=>a+q.at,0)/50),r.ob.length*40+r.tr.length];
const udfTjek=U=>stille(()=>baneTjek(new DagRace(udfO(U,{spor:null}))));
// duel mod et spor. Spøgelset kører fra grønt lys, uanset hvornår du selv kommer af sted
class UdfDuel extends DragRace{
  constructor(o){super(o);this.react=1e9;this.sg=o.spor;}
  update(dt,inp){super.update(dt,inp);const A=this.sg.a,u=(this.t-this.green)*120/OPT;if(u<=0)return;const i=clamp(Math.floor(u),0,A.length-2),r=this.r,x=(A[i]+(A[i+1]-A[i])*(u-i))/10;
    if(this.rtime==null){r.v=(A[i+1]-A[i])/10*120/OPT;r.x=x;if(u*OPT/120>=this.sg.ms/1000)this.rtime=this.sg.ms/1000;}else{r.v=Math.max(0,r.v-7*dt);r.x+=r.v*dt;}}
  end(){if(this.ended)return;this.ended=true;Snd.stop();this.o.onEnd({time:this.foul?null:this.mtime??null,foul:this.foul,blown:this.s.blown,perfect:this.perfect,react:this.reaction,spor:this.spor});}
}

/* ---------- Send ---------- */
const UDF={get(){let g=null;try{g=JSON.parse(localStorage.getItem(UDFKEY));}catch{}return{navn:'',L:[],...g};},set(g){try{localStorage.setItem(UDFKEY,JSON.stringify(g));}catch{}}};
// laver en udfordring af et løb, der lige er kørt. o er løbets opsætning, bil er bilen, som den var ved start
function udfFra(r,bil,ms){const o=r.o,drag=r instanceof DragRace,U={drag:drag?1:0,navn:'',model:bil.model,color:bil.color,up:Object.fromEntries(UDELE.map(k=>[k,bil.up[k]||0])),gearing:Math.round((bil.gearing||0)*10),engine:Math.round(bil.engine),tires:Math.round(bil.tires),bodyc:Math.round(bil.bodyc),rut:rutine(bil),d:o.d||0,wet:o.wet?1:0,tired:o.tired||0,ms:Math.round(ms*1000),a:r.spor,N:r.spor.length/(drag?1:3)};
  if(!drag){Object.assign(U,{nr:o.nr+(o.j||0)*7919,km:Math.round(o.km*100),night:o.night?1:0,skill:Math.round(o.rival.skill*1000),gv:o.gv??2});[U.tjek,U.antal]=baneTjek(r);}return U;}
// kan løbet, der lige er slut, sendes videre?
const udfKan=x=>!!(race&&race.o.snap&&race.spor&&race.mtime!=null&&!x.foul&&!x.opgav);
const udfSted=()=>/^https?:$/.test(location.protocol)&&!/^(localhost|127\.|\[)/.test(location.hostname)?location.origin+location.pathname:UDFHJEM;
const udfHvad=U=>`${MODELS[U.model].name}, ${U.drag?`402 meter i ${DISTRICTS[U.d].name}`:`${String(U.km/100).replace('.',',')} km i ${DISTRICTS[U.d].name}`}${U.drag?'':U.night?', i mørke':', ved solopgang'}${U.wet?', regn':''}`;
function udfSend(U,efter){const g=UDF.get();U.navn=g.navn;let url='';
  const lav=()=>{url=udfSted()+'#u='+udfPak({...U,navn:U.navn||'En ven'});$('#ulink').value=url;};
  ask('Udfordr en ven',`<p>Din ven kører den samme ${U.drag?'duel':'bane'} i den samme bil, mod dit spøgelse. Tiden er <strong>${sec(U.ms/1000)}</strong>.</p><p class="dim">${udfHvad(U)}.</p>
   <label class="felt">Dit navn eller kælenavn<input id="unavn" maxlength="14" autocomplete="off" spellcheck="false" placeholder="En ven" value="${esc(g.navn)}"></label>
   <label class="felt">Linket<input id="ulink" readonly></label><p class="dim">Hele løbet ligger i linket. Alle, der får det, kan se navnet og køre løbet.</p>`,[['Luk',efter]]);
  const B=dlg.querySelector('.btns'),knap=(t,f,c)=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=()=>f(b);B.prepend(b);return b;};
  const kopi=knap('Kopiér link',async b=>{let ok=false;try{await navigator.clipboard.writeText(url);ok=true;}catch{const e=$('#ulink');e.focus();e.select();try{ok=document.execCommand('copy');}catch{}}b.textContent=ok?'Linket er kopieret':'Markér linket, og kopiér det';setTimeout(()=>b.textContent='Kopiér link',2500);},navigator.share?'':'go');
  const del=navigator.share?knap('Del link',()=>navigator.share({title:'Nattens Asfalt',text:`${U.navn||'En ven'} udfordrer dig: slå ${sec(U.ms/1000)} i en ${MODELS[U.model].name}`,url}).catch(()=>{}),'go'):kopi;
  $('#unavn').oninput=e=>{U.navn=navnRen(e.target.value);UDF.set({...UDF.get(),navn:U.navn});lav();};$('#ulink').onfocus=e=>e.target.select();lav();del.focus({preventScroll:true});}

/* ---------- Modtag ---------- */
const udfHjem=()=>show(G0?'meet':'title');
// kaldes, hver gang en skærm vises. Ligger der en udfordring i adressen, åbnes den
function udfStart(){const m=/^#u=([\w-]+)/.exec(location.hash);if(!m)return;try{history.replaceState(null,'',location.pathname+location.search);}catch{}if(location.hash)location.hash='';const U=udfAabn(m[1]);
  if(typeof U==='string')return ask('Udfordringen kan ikke åbnes',`<p>${U}</p>`,[['Luk',null,'go']]);
  const g=UDF.get();if(!g.L.some(q=>q.k===m[1])){g.L.unshift({k:m[1],navn:U.navn,ms:U.ms,hvad:udfHvad(U),bedst:null});g.L.length=Math.min(g.L.length,6);UDF.set(g);}udfAsk(m[1],U);}
function udfAsk(k,U=udfAabn(k)){if(typeof U==='string'){const g=UDF.get();g.L=g.L.filter(q=>q.k!==k);UDF.set(g);return ask('Udfordringen kan ikke køres',`<p>${U}</p>`,[['Luk',()=>show(screen),'go']]);}
  const q=UDF.get().L.find(q=>q.k===k);
  ask(`${esc(U.navn)} udfordrer dig`,`<p>Slå <strong>${sec(U.ms/1000)}</strong>. ${udfHvad(U)}.</p><p>Du låner bilen og kører mod spøgelset af ${esc(U.navn)}. ${U.drag?'Få viseren op i det gule felt, slip koblingen på grønt, og skift gear i det gule felt.':'Du kan køre lige igennem det.'} Det koster ingenting, og du kan prøve lige så mange gange, du vil.</p>${q?.bedst?`<p>Din bedste tid er ${sec(q.bedst/1000)}.</p>`:''}${Styr.guide(U.drag?'Duel':'Landevej')}`,[['Kør',()=>udfKoer(k,U),'go'],['Ikke nu',()=>{if(screen==='title'||screen==='meet')show(screen);}]]);}
function udfKoer(k,U){Snd.init();const o=udfO(U,{onEnd:x=>udfSlut(k,U,x)});o.snap={...o.me,up:{...o.me.up}};visLoeb(U.drag?new UdfDuel(o):new DagRace(o),U.drag?'drag':'road',o.me);race.igen=()=>udfKoer(k,U);}
function udfSlut(k,U,x){if(x.opgav)return udfHjem();const N=esc(U.navn),L=[],ms=x.time==null?null:Math.round(x.time*1000),d=ms==null?0:U.ms-ms,f=`${(Math.abs(d)/1000).toFixed(2).replace('.',',')} sekunder`,g=UDF.get(),q=g.L.find(q=>q.k===k),foer=q?.bedst,svar=ms==null?null:udfFra(race,race.o.snap,x.time);
  if(ms==null)L.push(x.foul?'Du kørte før grønt, og så tæller løbet ikke.':x.blown?'Motoren brændte sammen undervejs.':x.wreck?'Bilen kan ikke køre videre. Den var heldigvis kun til låns.':'Du nåede ikke i mål.');
  else{L.push(`Dig <strong>${sec(ms/1000)}</strong>, ${N} ${sec(U.ms/1000)}.`);L.push(d>0?`Du var ${f} hurtigere. Send svar, så kan ${N} prøve at tage den tilbage.`:d<0?`${N} var ${f} hurtigere.`:'Helt lige. Det sker næsten aldrig.');
    if(U.drag)L.push(`Reaktion ${sec(x.react)}, ${x.perfect===1?'ét perfekt skift':x.perfect+' perfekte skift'}.`);else L.push(x.hits?`Du ramte noget ${x.hits===1?'én gang':x.hits+' gange'}.`:'Du ramte ingenting.');
    if(foer&&ms<foer)L.push(`Det er din bedste tid i den her udfordring.`);if(q&&(!foer||ms<foer)){q.bedst=ms;UDF.set(g);}}
  const b=[['Kør igen',()=>udfKoer(k,U),d>0?'':'go']];if(svar)b[d>0?'unshift':'push'](['Send svar',()=>udfSend(svar,udfHjem),d>0?'go':'']);b.push([G0?'Til træffet':'Til forsiden',udfHjem]);
  ask(ms==null?'Løbet endte her':d>0?`Du slog ${N}`:d<0?`${N} vandt`:'Uafgjort',L.map(l=>`<p>${l}</p>`).join(''),b);}
const udfStand=q=>q.bedst==null?'Ikke kørt endnu':q.bedst<q.ms?`<strong class="gain">Slået</strong> med ${sec((q.ms-q.bedst)/1000)}`:`Du mangler ${sec((q.bedst-q.ms)/1000)}`;
function udfBoks(){const L=UDF.get().L;if(!L.length)return'';return `<section class="dist"><h3>Udfordringer</h3><p class="dim">Løb, du har fået af venner. De koster hverken penge eller en nat.</p><div class="udf">${L.map((q,i)=>`<div class="row"><div><strong>${esc(q.navn)}</strong> ${sec(q.ms/1000)}<br><small>${esc(q.hvad)}</small></div><span>${udfStand(q)}</span><button data-a="udf:${i}">Kør</button></div>`).join('')}</div></section>`;}
addEventListener('hashchange',()=>{if(!race&&!dlg.open)udfStart();});
