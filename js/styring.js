// Controller, telefonknapper, pause, vibration og valg. Tastatur og swipe ligger i main.js
const VALGKEY='nattens-asfalt-valg';
const Valg={koer:'swipe',vib:true,...(()=>{try{return JSON.parse(localStorage.getItem(VALGKEY));}catch{return null;}})()};
const harTouch=()=>navigator.maxTouchPoints>0;
let enhed='key', pauset=false, klar=0; // enhed: det, du sidst brugte: key, touch eller pad. klar: tidspunkt, hvor løbet går i gang igen efter pause
function brug(e){if(e===enhed)return;enhed=e;document.body.classList.toggle('pad',e==='pad');if(race&&!race.ended)Styr.felter();}

// en dialog, der lige er åbnet, lytter ikke endnu. Ellers kan et hop ved målstregen trykke på en knap
let dlgT=-1e9;const frisk=()=>performance.now()-dlgT<450;

const Styr={
  mode:'road',ev:false,
  // vink og knapper til løbet. Vinkene følger den styring, du bruger
  felter(mode=this.mode,ev=this.ev){this.mode=mode;this.ev=ev;const n=ev?'boost':'nitro',b=(k,t)=>`<span><b>${k}</b> ${t}</span>`,N=Pad.navne,drag=mode==='drag',kn=Valg.koer==='knapper';
    $('#keys').innerHTML=enhed==='pad'?drag?b(N[7],'gas')+b(N[0],'kobling og gear')+b(N[2],n):b('← →','skift bane')+(ev?'':b(N[5],'gear'))+b(N[0],'hop')+b(N[1],'brems')+b(N[2],n):drag?b('→','gas')+b('Mellemrum','kobling og gear')+b('N',n):b('← →','skift bane')+(ev?'':b('Mellemrum','gear'))+b('↑','hop')+b('↓','brems')+b('N',n);
    const T=$('#touch'),nos=`<button data-p="nos">${n[0].toUpperCase()+n.slice(1)}</button>`;T.className=drag?'dr':kn?'kn':'sw';
    T.innerHTML=drag?`<div><button data-h="gas">Gas</button></div><div>${nos}<button data-p="shift" class="stor">Gear</button></div>`:kn?`<div><button data-p="left" aria-label="Venstre bane">←</button><button data-p="right" aria-label="Højre bane">→</button></div><div><button data-h="brake" data-p="down">Brems</button><button data-p="hop">Hop</button>${nos}${ev?'':'<button data-p="shift">Gear</button>'}</div>`:`<p>Swipe til siden: skift bane. Op: hop. Ned: brems.${ev?'':' Tryk: gear.'}</p><div>${nos}</div>`;},
  ryst(k,ms){if(!Valg.vib)return;if(enhed==='pad'){const a=Pad.gp()?.vibrationActuator;a?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,k),weakMagnitude:Math.min(1,k*.7)})?.catch?.(()=>{});}else if(enhed==='touch')navigator.vibrate?.(Math.round(ms*Math.min(1,.4+k*.6)));},
  // mærker stød, perfekte skift og nitro i løbet
  foel(r){const q=this.f&&this.f.r===r?this.f:this.f={r,s:0,p:0,n:0,b:0},s=r.shake||0,p=r.perfect||0,n=r.s.nosT>0?1:0;if(s>q.s+.08)this.ryst(s*2.2,90+s*320);if(p>q.p)this.ryst(.35,50);if(n>q.n)this.ryst(.5,160);if(r.s.blown&&!q.b){q.b=1;this.ryst(1,500);}q.s=s;q.p=p;q.n=n;},

  raekker(){const r=(k,t,v)=>`<div class="row"><span>${t}</span><button data-v="${k}">${v}</button></div>`;
    return `<div class="valg">${G0?r('lyd','Lyd',G0.muted?'Fra':'Til'):''}${harTouch()?r('koer','Styring på landevejen',Valg.koer==='swipe'?'Swipe':'Knapper'):''}${navigator.vibrate&&harTouch()||Pad.gp()?.vibrationActuator?r('vib','Vibration',Valg.vib?'Til':'Fra'):''}</div>`;},
  skift(k){if(k==='lyd'){G0.muted=!G0.muted;Snd.mute(G0.muted);store.set();}else if(k==='koer')Valg.koer=Valg.koer==='swipe'?'knapper':'swipe';else{Valg.vib=!Valg.vib;this.ryst(.6,120);}
    try{localStorage.setItem(VALGKEY,JSON.stringify(Valg));}catch{}if(race)this.felter();const v=dlg.querySelector('.valg');if(v){v.outerHTML=this.raekker();dlg.querySelector(`[data-v="${k}"]`)?.focus();}},
  guide(kun){const N=Pad.navne,L=enhed==='pad'?[['Landevej',`Styrekryds eller pind: skift bane. ${N[5]}: gear. ${N[0]}: hop. ${N[1]}: brems. ${N[2]}: nitro.`],['Duel',`${N[7]}: gas. ${N[0]}: kobling og gear. ${N[2]}: nitro.`],['Menuer',`${N[Pad.ja]}: vælg. ${N[Pad.nej]}: tilbage. ${N[4]} og ${N[5]}: skift side. Højre pind: drej bilen og rul.`]]:enhed==='touch'?[['Landevej',Valg.koer==='swipe'?'Swipe til siden: skift bane. Op: hop. Ned: brems. Tryk: gear.':'Brug knapperne. Swipe virker også.'],['Duel','Hold gas, og tryk på gear. Du kan også holde på venstre side af skærmen og trykke på højre.']]:[['Landevej','← →: skift bane. Mellemrum: gear. ↑: hop. ↓: brems. N: nitro.'],['Duel','→: gas. Mellemrum: kobling og gear. N: nitro.'],['Pause','Esc eller P.']];
    L[0][1]+=' Lig tæt bag en bil for at få fart. Skift bane i sidste øjeblik for at fylde nitro på. Hold til højre ved de gule pile for at tage en genvej. Blå flasker giver nitro, og grønne sedler giver penge.';
    return L.filter(q=>!kun||q[0]===kun).map(([a,b])=>`<p class="dim"><strong>${a}.</strong> ${b}</p>`).join('');},
  valg(){if(dlg.open)return;ask('Valg',this.raekker()+this.guide(),[['Luk',null,'go'],...(!race?[['Flyt dit spil',()=>Flyt.menu()]]:[]),...(App.kan()&&!race?[['Installér som app',()=>App.hent()]]:[]),...(G0&&!race?[['Kør prøveturen',()=>{const s=screen;proevetur(()=>show(s));}]]:[])]);},

  pause(){if(!race||race.ended||race.finished||dlg.open)return;pauset=true;klar=0;for(const k in held)held[k]=false;Snd.ctx?.suspend();
    const b=[['Fortsæt',()=>this.videre(),'go']];if(race.igen)b.push(['Start forfra',()=>{const f=race.igen;this.slip();f();}]);b.push([race.igen?'Stop':'Giv op',()=>this.opgiv()]);
    ask('Pause',`${this.raekker()}${this.guide()}${race.igen?'':'<p>Giver du op, har du tabt løbet.</p>'}`,b);},
  videre(){if(dlg.open)dlg.close();klar=performance.now()+1500;},
  slip(){pauset=false;klar=0;Snd.ctx?.resume();},
  opgiv(){const r=race;this.slip();if(!r||r.ended)return;r.ended=true;Snd.stop();r.o.onEnd({win:false,opgav:true,time:null,rtime:null,hits:r.hits||0,puf:r.puf||0,dmg:{engine:2,tires:3,body:r.body||0}});},
  // kaldes for hvert billede. Svarer true, når løbet skal stå stille
  hold(){if(!pauset)return false;if(klar&&performance.now()>=klar)this.slip();return pauset;},
};

/* ---------- Controller ---------- */
const Pad={
  i:-1,foer:{},navne:['A','B','X','Y','LB','RB','LT','RT'],ja:0,nej:1,gas:false,brake:false,nav:{d:'',t:0},
  alle(){try{return[...(navigator.getGamepads?.()||[])].filter(g=>g&&g.connected);}catch{return[];}},
  gp(){return this.alle().find(g=>g.index===this.i);},
  // knapperne hedder noget forskelligt. På Nintendo sidder A til højre, og der vælger man med den
  type(id){const ps=/playstation|dualshock|dualsense|054c/i.test(id),ni=/nintendo|switch|joy-con|057e/i.test(id);this.navne=ps?['✕','○','□','△','L1','R1','L2','R2']:ni?['B','A','Y','X','L','R','ZL','ZR']:['A','B','X','Y','LB','RB','LT','RT'];this.ja=ni?1:0;this.nej=ni?0:1;},
  laes(g){const b=i=>{const q=g.buttons[i];return!!q&&(q.pressed||q.value>.35);},p=this.foer[g.index]||{},x=g.axes[0]||0,y=g.axes[1]||0,s=(v,o)=>Math.abs(v)>(o?.35:.55)?Math.sign(v):0,n={b:Array.from({length:17},(_,i)=>b(i))};
    n.sx=s(x,p.sx);n.sy=s(y,p.sy);if(n.sx&&n.sy){if(Math.abs(x)>Math.abs(y))n.sy=0;else n.sx=0;}
    n.left=n.b[14]||n.sx<0;n.right=n.b[15]||n.sx>0;n.up=n.b[12]||n.sy<0;n.down=n.b[13]||n.sy>0;n.rx=Math.abs(g.axes[2]||0)>.2?g.axes[2]:0;n.ry=Math.abs(g.axes[3]||0)>.2?g.axes[3]:0;return n;},
  poll(dt){const A=this.alle();this.gas=this.brake=false;if(!A.length){if(this.i>=0){this.i=-1;if(enhed==='pad'){brug('key');Styr.pause();}}return;}
    for(const g of A){const n=this.laes(g),p=this.foer[g.index],ny=p&&(n.b.some((v,i)=>v&&!p.b[i])||['left','right','up','down'].some(k=>n[k]&&!p[k])||n.rx||n.ry);this.foer[g.index]=n;if(!p)continue;
      if(ny&&(this.i!==g.index||enhed!=='pad')){this.i=g.index;this.type(g.id||'');brug('pad');}
      if(g.index!==this.i||enhed!=='pad')continue;const t=i=>n.b[i]&&!p.b[i],d=k=>n[k]&&!p[k];
      if(race&&!race.ended&&!dlg.open){if(pauset)continue;if(t(9)||t(8)){Styr.pause();continue;}
        if(Styr.mode==='drag'){this.gas=n.b[7]||n.right;if(t(0)||t(5))race.press('shift');if(t(2))race.press('nos');}
        else{if(d('left'))race.press('left');if(d('right'))race.press('right');if(t(0)||d('up'))race.press('hop');if(t(1)||d('down'))race.press('down');if(t(5)||t(3))race.press('shift');if(t(2)||t(7))race.press('nos');this.brake=n.b[1]||n.down;}}
      else if(!race||dlg.open)this.menu(n,p,t,dt);}
  },
  menu(n,p,t,dt){
    if(t(this.nej)||pauset&&t(9)){if(pauset)return Styr.videre();if(dlg.open)return[...dlg.querySelectorAll('[data-d]')].at(-1)?.click();if(!['garage','title'].includes(screen))ACT.go('garage');return;}
    if(t(9)&&!dlg.open&&screen!=='title')return Styr.valg();
    const S=['garage','shop','market','meet'],si=S.indexOf(screen);if(!dlg.open&&si>=0&&(t(4)||t(5))){this.sidst=null;return ACT.go(S[(si+(t(4)?3:1))%4]);}
    const box=dlg.open?dlg:$('#ui .full')||$('#ui .side');if(n.ry&&box)box.scrollTop+=n.ry*1100*dt;if(n.rx&&!dlg.open){World.maal=null;World.orbit-=n.rx*2.4*dt;}
    const a=this.fokus();if(!a)return;
    if(t(this.ja)){if(a.matches('button')&&!frisk())a.click();return;}
    const dir=['up','down','left','right'].find(k=>n[k])||'';if(dir!==this.nav.d)this.nav={d:dir,t:0};else if(dir)this.nav.t-=dt;if(!dir||this.nav.t>0)return;this.nav.t=p[dir]?.11:.38;
    if(a.type==='range'&&(dir==='left'||dir==='right')){dir==='left'?a.stepDown():a.stepUp();a.dispatchEvent(new Event('input',{bubbles:true}));return;}
    this.flyt(a,dir);},
  kand(){const q='button:not(:disabled),input[type=range]',L=dlg.open?[...dlg.querySelectorAll(q)]:[...$('#ui').querySelectorAll(q),...($('#top').hidden?[]:$('#top').querySelectorAll(q))];return L.filter(e=>e.getClientRects().length);},
  // holder fast i den valgte knap, også når skærmen er tegnet om
  fokus(){const a=document.activeElement,rod=dlg.open?[dlg]:[$('#ui'),$('#top')];if(a&&rod.some(r=>r.contains(a))&&a.matches('button:not(:disabled),input[type=range]')){this.sidst=a.dataset.a||this.sidst;return a;}
    const L=this.kand(),e=L.find(q=>q.dataset.a&&q.dataset.a===this.sidst&&!dlg.open)||L.find(q=>q.matches('.go')&&!$('#top').contains(q))||L[0];e?.focus({preventScroll:!dlg.open});return e;},
  flyt(a,dir){const r=a.getBoundingClientRect(),lod=dir==='up'||dir==='down',s=dir==='down'||dir==='right'?1:-1,top=$('#top');let b=null,bs=1e9;
    for(const e of this.kand()){if(e===a)continue;const q=e.getBoundingClientRect(),m=lod?[(q.top+q.bottom-r.top-r.bottom)/2*s,s>0?q.top-r.bottom:r.top-q.bottom,Math.max(0,q.left-r.right,r.left-q.right),Math.abs(q.left-r.left)]:[(q.left+q.right-r.left-r.right)/2*s,s>0?q.left-r.right:r.left-q.right,Math.max(0,q.top-r.bottom,r.top-q.bottom),Math.abs(q.top-r.top)];
      if(m[0]<4||m[1]<-8)continue;if(!lod&&m[2]>0)continue;const c=Math.max(0,m[1])+Math.min(260,m[2]*.7)+Math.min(120,m[3]*.12)+(top.contains(e)!==top.contains(a)?1e5:0);if(c<bs){bs=c;b=e;}}
    if(!b)return;b.focus({preventScroll:true});this.sidst=b.dataset.a;if(!top.contains(b))(b.closest('.card,.row')||b).scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},
};
addEventListener('pointerdown',e=>brug(e.pointerType==='touch'?'touch':'key'),true);
addEventListener('keydown',e=>{if(e.key!=='Unidentified')brug('key');if(dlg.open&&frisk()&&(e.code==='Space'||e.code==='Enter'))e.preventDefault();if(e.code==='Escape'||e.code==='KeyP'){if(dlg.open){if(e.code==='Escape')e.preventDefault();if(pauset)Styr.videre();}else if(race&&!pauset){e.preventDefault();Styr.pause();}}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)Styr.pause();});
document.addEventListener('click',e=>{const v=e.target.closest('[data-v]');if(v)Styr.skift(v.dataset.v);});
// lukker browseren selv dialogen, fx med telefonens tilbageknap, skal løbet ikke blive hængende i pause
document.addEventListener('close',e=>{if(e.target===dlg)setTimeout(()=>{if(pauset&&!klar&&!dlg.open)Styr.videre();});},true);
