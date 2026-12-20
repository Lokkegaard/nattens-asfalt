// Rivaler med hukommelse. Alle, du kører mod, husker jeres løb i G0.hist: resultat, måden, bilen og forholdet.
// nag går fra -3 (respekt) til 3 (nag). Ved NAG spærrer de vejen på landevejen, ved RESPEKT betaler du kun det halve, når du taber
const NAG=2, RESPEKT=-2, REV={chance:.15,naetter:3,praemie:1.5,respekt:5}, OPG=18;
// id: [sind (1 bærer nag, 0 rolig, -1 venlig), når du vandt sidst, når de vandt sidst]
const MINDE={
  mille:[0,'Mormor har set videoen. Hun var ikke imponeret.','Jeg ringede til mormor og sagde, at jeg vandt. Hun spurgte, hvem du var.'],
  bent:[-1,'Du fik en hotdog for sejren. Den næste koster.','Der sidder stadig sennep på din bagklap. Det var min.'],
  sara:[0,'Jeg har talt brostenene igen. Der var en, du snød med.','Kajen er stadig min. Brostenene siger hej.'],
  gurli:[-1,'Taget var nede. Det gav luftmodstand.','Du så våd ud der bagude. Og det var mig uden tag.'],
  otto:[1,'Du skylder stadig havneafgift. Nu med renter.','Kvitteringen ligger på kontoret.'],
  klaus:[-1,'Jeg lå i dødvande. Nu er der vind.','Du fik mit kølvand at se. Det er meget roligt.'],
  signe:[0,'Jeg har splejset den igen. Tredje gang holder.','Splejsningen holdt. Det gjorde du ikke.'],
  rune:[1,'Det var for tørt. Jeg kræver byger.','Vejret var med mig. Det er det altid.'],
  toft:[1,'Vi skændes stadig om, hvis skyld det var.','For en gangs skyld er vi enige: Du var langsom.'],
  baron:[1,'Man taler om det i klubben. Det skal holde op.','Du kiggede på den bagfra. Som aftalt.'],
  freja:[0,'Jeg har ladet op siden. Hele vejen.','Du hørte mig ikke. Du så mig heller ikke ret længe.'],
  jonas:[1,'Der sad en flue på lakken bagefter. Det var din skyld.','Lakken var ren hele vejen. Der var ingen foran.'],
  kaj:[0,'Jeg kom ud af takt. Det sker kun én gang.','Du skiftede på etteren. Man skifter på toeren.'],
  nete:[-1,'Den faldt fra hinanden. Nu er der flere nitter.','Nitterne holdt. Vil du låne et par stykker?'],
  ines:[1,'Jeg sagde nul undskyldninger. Jeg vil bare have en tur til.','Otte cylindre. Du hørte dem alle otte forsvinde.'],
  amir:[0,'Jeg løftede et hjul. Det bliver ved det ene.','Fire hjul på jorden. Du burde prøve det.'],
  bodil:[-1,'Bakkerne spørger til dig. De er lidt benovede.','Den største bakke hedder Grethe. Hun så dig komme for sent.'],
  tove:[-1,'Prognosen er god. Min, altså.','Du overlevede. Det er mere, end jeg havde skrevet i journalen.'],
  nikolaj:[0,'… Igen.','… Hm.'],
  liv:[1,'Klinten taler stadig om det. Jeg hører det hver nat.','Jeg bad dig køre hjem. Du fandt da den rigtige vej.'],
  kurt:[1,'Jeg har skruet trykket op. Naboerne har klaget.','Det var lyden af penge. Dine.'],
  viggo:[0,'Den har fået en opdatering. Nu kender den dig.','Bilen sendte mig en rapport. Du står under øvrig trafik.'],
  ravn:[0,'Jeg har sovet dårligt, siden du vandt.','Jeg har sovet godt siden.'],
  minna:[0,'Jeg har skruet endnu mere af. Blandt andet tålmodigheden.','Du slæbte rundt på for meget. Selvtillid, for eksempel.'],
  direk:[1,'Min advokat siger, at vi skal prøve igen.','Du fik lov at låne vejen. Det kostede.'],
  skygge:[0,'Du så mig. Det sker ikke igen.','Kiggede du i spejlet? Det var det forkerte sted.'],
  ekko:[0,'Jeg har set det løb hundrede gange nu.','Du gjorde præcis, som jeg havde set.'],
  vesper:[0,'Nu er det mig, der ser dine baglygter. Nyd det.','Baglygterne igen. Du er ved at kende dem.'],
};
// nattens tilfældige folk deler nogle replikker. Samme navn vælger altid den samme
const FOLK=[['Jeg havde solen i øjnene. Ja, om natten.','Det var held. Jeg har skrevet det ned.','Jeg har øvet mig på parkeringspladsen.','Min bil siger, at den ikke var klar.'],['Godt, du kom igen. Jeg mangler penge til benzin.','Jeg har fortalt alle om det. Også dem, der ikke spurgte.','Du er altid velkommen bag mig.','Jeg kørte endda i de forkerte sko.']];
const hash=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0;
const hKey=D=>D.mode==='jagt'?null:D.id||D.name, hist=D=>{const k=hKey(D);return k&&G0&&G0.hist&&G0.hist[k]||null;};
const forhold=h=>!h?'':h.nag>=NAG?'nag':h.nag<=RESPEKT?'respekt':'';
// så meget har rivalen tunet, siden du slog dem
const opg=id=>G0&&G0.hist&&G0.hist[id]&&G0.hist[id].op||0;

/* Efter løbet: husk det, og fortæl, hvis forholdet ændrer sig */
function husk(D,x,pink){const k=hKey(D);if(!k)return[];G0.hist||={};const c=my(),h=G0.hist[k]||={v:0,t:0,nag:0,op:0,tk:0},f0=forhold(h),sind=D.id?MINDE[D.id][0]:hash(D.name)%3-1,L=[],m=x.time!=null&&x.rtime!=null?Math.abs(x.time-x.rtime):null,taet=!x.foul&&!x.wreck&&!x.blown&&m!=null&&m<(D.mode==='drag'?.25:1);
  h.dag=G0.day;h.win=!!x.win;h.m=m;h.bil=c.model;h.deres=D.car.model;h.r=D.r;h.mode=D.mode;h.puf=x.puf||0;
  h.hv=pink&&x.win?'pink':x.foul?'foul':x.busted?'busted':x.wreck?'wreck':x.blown?'blown':h.puf>2?'puf':taet?'taet':'klar';
  let n=0;if(x.win){h.v++;h.tk=0;n=pink?2:taet?-1:sind;if(D.kind==='revanche')n=-2;else if(D.id)h.op=Math.min(260,h.op+OPG+(h.nag>=NAG?10:0));}
  else{h.t++;h.tk++;n=h.nag>0?-1:sind<0||taet?-1:0;if(D.kind==='revanche')h.nag=Math.min(h.nag,0);}
  if(h.puf>2)n+=sind>0?2:1; // skub bliver husket
  h.nag=clamp(h.nag+n,-3,3);const f=forhold(h);
  if(f!==f0)L.push(f==='nag'?`<strong>${D.name} bærer nag.</strong> ${h.puf>2?'Du skubbede for meget.':''} Næste gang bliver der spærret for dig på landevejen.`:f==='respekt'?`<strong>${D.name} har fået respekt for dig.</strong> Taber du til ${D.name}, betaler du kun det halve, og du hører oftere om biler i lader.`:f0==='nag'?`${D.name} bærer ikke længere nag.`:'');
  if(D.kind==='revanche')G0.rev=null;return L.filter(Boolean);}

/* Før løbet: det, de husker, ændrer aftalen */
function medMinde(D){const h=hist(D),f=forhold(h);if(!h)return D;const o={...D,nag:f==='nag'};
  if(h.tk&&D.kind!=='revanche'){const q=Math.min(3,h.tk);o.prize=round100(D.prize*(1+.1*q));o.skill=Math.max(.4,D.skill-.015*q);o.mod=q*10;} // de bliver overmodige
  if(f==='respekt')o.fee=round100(D.fee*.5);return o;}
const sekM=m=>m.toFixed(2).replace('.',',')+' sekunder';
// replikken: noget om sidste løb og noget, der ligner dem selv
function replik(D){const h=hist(D);if(!h)return D.say||'';const p=D.id?MINDE[D.id][h.win?1:2]:FOLK[h.win?0:1][hash(D.name)%4];if(D.id==='nikolaj')return p;const b=MODELS[h.deres]?.name;
  const e={pink:`Jeg leder stadig efter min ${b} på gaden.`,foul:'Husk at vente på det grønne lys denne gang.',busted:'Fik du betalt bøden?',wreck:'Er din bil samlet igen?',blown:'Jeg kan stadig lugte din motor.',puf:'Hold dig i din egen bane denne gang.',taet:`Der var ${h.m?sekM(h.m):'ingenting'} mellem os sidst.`}[h.hv],c=my(),ny=c&&h.bil&&h.bil!==c.model&&!c.lade?'Ny bil, kan jeg se.':'';
  return [e||ny,p].filter(Boolean).join(' ');}
function histLinje(D){const h=hist(D);if(!h||!h.v&&!h.t)return '';const f=forhold(h),v=h.dag?`Sidst, nat ${h.dag}: ${h.win?'du vandt':'du tabte'}${h.m&&h.hv!=='foul'&&h.hv!=='wreck'?` med ${sekM(h.m)}`:h.hv==='foul'?' på tyvstart':''}.`:'';
  return `<p class="hist">${f?`<strong class="${f==='nag'?'loss':'gain'}">${f==='nag'?'Bærer nag':'Respekterer dig'}</strong> `:''}Dig ${h.v}, ${D.name} ${h.t}. ${v}${h.r&&D.r>h.r+8?` Bilen er tunet fra ${h.r} til ${D.r}.`:''}${D.mod?` Føler sig sikker og sætter ${D.mod} % mere på højkant.`:''}</p>`;}
const mindeTekst=D=>[D.nag&&D.mode!=='drag'?`${D.name} bærer nag og vil spærre vejen for dig.`:'',forhold(hist(D))==='respekt'?`${D.name} respekterer dig, så et nederlag koster kun det halve.`:''].filter(Boolean).join(' ');

/* Revanche: en, du har slået, har bygget bilen om og leder efter dig */
function revDeal(){const v=G0.rev,r=v&&RIVALS.find(q=>q.id===v.id);if(!r)return null;const car=rivCar(r),R=rating(car),p=round100(prizeAt(R)*REV.praemie);return medMinde({kind:'revanche',id:r.id,d:r.d,name:r.name,car,r:R,skill:Math.min(.96,rivSkill(r)+.04),mode:v.mode,km:3,prize:p,fee:round100(p*.35),rep:12});}
function revDag(){G0.nyt='';G0.hist||={};
  if(G0.rev&&G0.day>G0.rev.til){const r=RIVALS.find(q=>q.id===G0.rev.id),d=topD(),n=rep(d)<100?Math.min(rep(d),REV.respekt):0;G0.rep[d]=rep(d)-n;G0.nyt=`${r.name} fortæller alle, at du ikke tør.${n?` Respekten i ${DISTRICTS[d].name} falder ${n}.`:''}`;G0.hist[r.id].nag=Math.max(0,G0.hist[r.id].nag-1);G0.hist[r.id].dag=G0.day;G0.rev=null;return;}
  if(G0.rev)return;const best=Math.max(130,...G0.cars.filter(c=>!c.lade).map(rating)),L=RIVALS.filter(r=>{const h=G0.hist[r.id];return G0.won[r.id]&&h&&h.win&&h.nag>RESPEKT&&rivR(r)<best+20&&G0.day-(h.dag||0)>=3;}).sort((a,b)=>G0.hist[b.id].nag-G0.hist[a.id].nag);
  if(!L.length||Math.random()>REV.chance+.06*Math.max(0,G0.hist[L[0].id].nag))return;
  const r=Math.random()<.6?L[0]:pick(L),h=G0.hist[r.id],nu=rivR(r);
  h.op=Math.round(clamp(best+rnd(-40,15),nu+15,nu+170)-(nu-h.op)); // bygger efter din bedste bil, men kan ikke trylle
  // de vælger det, de ikke tabte i sidst
  G0.rev={id:r.id,til:G0.day+REV.naetter-1,mode:h.mode==='drag'?'road':'drag'};}
const revBoks=()=>{const D=G0.rev&&revDeal();return G0.nyt?`<div class="goal tip"><small>Snak på træffet</small><p>${G0.nyt}</p></div>`:D?`<div class="goal tip"><small>Revanche, ${naetter(G0.rev.til-G0.day)}</small><p>${D.name} leder efter dig og har bygget bilen om til klasse ${D.r}. Dukker du ikke op, koster det ${REV.respekt} i respekt.</p><button data-a="go:meet">Find ${D.name} på træffet</button></div>`:'';};
