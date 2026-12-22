/* ---------- Flyt dit spil: hele fremgangen som en kode, der kan kopieres eller gemmes i en tekstfil. Der er ingen server ---------- */
const FLYTV=1, FORRIGE='nattens-asfalt-forrige'; // FLYTV: skift tallet, hvis formatet ændres. FORRIGE: spillet, der blev erstattet sidst
const Flyt={
  async strom(B,S){const r=new Blob([B]).stream().pipeThrough(S).getReader(),D=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>2e6)throw Error('for stor');D.push(value);}const U=new Uint8Array(n);n=0;for(const d of D){U.set(d,n);n+=d.length;}return U;},
  // koden: nattens-asfalt:<version, pakket eller ej, tjeksum, data>. (punktummet viser, at hele koden er med)
  async pak(g=G0||store.get()){const d=DAG.get(),dag={};for(const k of['nr','stime','sidst','bedst','med','loen','log'])dag[k]=d[k];
    let B=new TextEncoder().encode(JSON.stringify({g,dag,navn:UDF.get().navn})),z=0;if(window.CompressionStream)try{B=await this.strom(B,new CompressionStream('deflate-raw'));z=1;}catch{}
    const t=tjeksum(B);let s='';for(const b of[FLYTV,z,t>>8,t&255,...B])s+=String.fromCharCode(b);return 'nattens-asfalt:'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')+'.';},
  // svarer med spillet eller en tekst, der forklarer, hvad der er galt
  async aabn(k){const galt='Koden er blevet beskadiget undervejs. Kopiér den igen.',m=/nattens-asfalt:([\w-]+)(\.?)/.exec(String(k).replace(/\s+/g,''));
    if(!m)return String(k).trim()?'Det er ikke et gemt spil fra Nattens Asfalt.':'Indsæt koden, eller vælg filen først.';if(!m[2])return 'Der mangler noget af koden. Kopiér den helt til punktummet.';
    let B;try{B=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));}catch{return galt;}
    if(B[0]>FLYTV)return 'Spillet kommer fra en nyere version. Genindlæs siden, og prøv igen.';let D=B.slice(4);if(B[0]!==FLYTV||tjeksum(D)!==(B[2]<<8|B[3]))return galt;
    if(B[1]){if(!window.DecompressionStream)return 'Browseren er for gammel til at åbne koden. Opdatér den, og prøv igen.';try{D=await this.strom(D,new DecompressionStream('deflate-raw'));}catch{return galt;}}
    try{const u=JSON.parse(new TextDecoder().decode(D));return this.tjek(u)?u:galt;}catch{return galt;}},
  // en kode kan komme fra hvem som helst. Tekst med tegn, der kan blive til HTML, afvises, og alt skal have den rigtige slags
  tjek(u){const ren=q=>typeof q==='string'?!/[<>"`&]/.test(q):typeof q==='number'?Number.isFinite(q):!q||typeof q!=='object'||Object.entries(q).every(([k,v])=>k!=='__proto__'&&ren(k)&&ren(v)),slags=q=>Array.isArray(q)?'liste':typeof q,tal=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,g=u?.g;
    if(!g||slags(g)!=='object'||!ren(u))return false;
    for(const[k,v]of Object.entries(fresh()))if(v!==null&&k in g&&slags(g[k])!==slags(v))return false;
    const bil=c=>c&&Object.hasOwn(MODELS,c.model)&&Object.hasOwn(COLORS,c.color)&&c.up&&Object.entries(c.up).every(([k,v])=>UDELE.includes(k)&&tal(v,0,4))&&['engine','tires','bodyc'].every(k=>tal(c[k],0,100));
    if(!Array.isArray(g.cars)||!g.cars.every(bil)||!tal(g.act,0,Math.max(0,g.cars.length-1))||!Number.isInteger(g.act)||!tal(g.day,1,1e6)||!tal(g.money,-1e9,1e12))return false;
    const d=u.dag;if(!d||slags(d.log)!=='object'||!Object.values(d.log).every(v=>tal(v,0,3))||!['nr','stime','sidst','med','loen'].every(k=>tal(d[k],0,1e9))||d.bedst!=null&&!tal(d.bedst,0,1e4))u.dag=null;
    u.navn=navnRen(u.navn);return true;},
  kort:g=>`nat ${g.day}, ${kr(g.money).replace(/\.$/,'')}, ${g.cars.length===1?'1 bil':g.cars.length+' biler'} og ${g.wins||0} ${g.wins===1?'sejr':'sejre'}`,
  // skifter til et andet spil. Går det galt, kommer det gamle tilbage
  brug(g,dag,navn){const gl=store.get(),glD=DAG.get(),gG=G0;try{G0=migrate(g);tab=null;if(G0.stale||!G0.offers.length){delete G0.stale;restock();rollOffers();}if(dag)DAG.set({...dag,ref:null,spor:null});Snd.mute(G0.muted);show('garage');for(const s of['shop','market','meet','garage'])show(s);
      if(gl)try{localStorage.setItem(FORRIGE,JSON.stringify({g:gl,dag:glD}));}catch{}if(navn&&!UDF.get().navn)UDF.set({...UDF.get(),navn});return true;}
    catch{G0=gG;DAG.set(glD);if(gl)try{localStorage.setItem(KEY,JSON.stringify(gl));}catch{}else localStorage.removeItem(KEY);show(G0?'garage':'title');return false;}},
  forrige(){try{return JSON.parse(localStorage.getItem(FORRIGE));}catch{return null;}},
  knap(t,f,c=''){const b=document.createElement('button');b.type='button';b.textContent=t;b.className=c;b.onclick=()=>f(b);return b;},

  menu(){const g=G0||store.get(),f=this.forrige();if(!g)return this.hent();
    ask('Flyt dit spil',`<p>Tag dit spil med til en anden telefon, computer eller browser. Gem det her, og hent det ind på den anden enhed.</p><p class="dim">Dit spil nu: ${this.kort(g)}.</p>`,[['Gem dit spil',()=>this.gem(),'go'],['Hent et spil',()=>this.hent()],...(f?[['Få det forrige spil tilbage',()=>this.skift(f,'Få det forrige spil tilbage?')]]:[]),['Luk',null]]);},
  async gem(){const g=G0||store.get(),kode=await this.pak(g),navn=`nattens-asfalt-nat-${g.day}.txt`;
    ask('Gem dit spil',`<p>Kopiér koden, og send den til dig selv, eller gem den som en fil. På den anden enhed vælger du <strong>Hent et spil</strong> på forsiden eller under Valg.</p>
     <label class="felt">Koden<input id="fkode" readonly></label><p class="dim">Koden er dit spil, som det er lige nu. Spiller du videre her, skal du lave en ny.</p>`,[['Luk',null]]);
    const i=$('#fkode');i.value=kode;i.onfocus=()=>i.select();
    const kopi=this.knap('Kopiér kode',async b=>{let ok=false;try{await navigator.clipboard.writeText(kode);ok=true;}catch{i.focus();i.select();try{ok=document.execCommand('copy');}catch{}}b.textContent=ok?'Koden er kopieret':'Markér koden, og kopiér den';setTimeout(()=>b.textContent='Kopiér kode',2500);},'go');
    // på telefoner åbnes delemenuen, så filen kan lægges i Filer eller sendes. Ellers hentes den som fil
    const fil=this.knap('Gem som fil',async()=>{const F=new File([kode],navn,{type:'text/plain'});if(harTouch()&&navigator.canShare?.({files:[F]})){try{await navigator.share({files:[F]});return;}catch(e){if(e.name==='AbortError')return;}}
      const a=document.createElement('a');a.href=URL.createObjectURL(F);a.download=navn;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);});
    dlg.querySelector('.btns').prepend(kopi,fil);kopi.focus({preventScroll:true});},
  hent(){ask('Hent et spil',`<p>Indsæt koden fra din anden enhed, eller vælg filen, du gemte.</p><label class="felt">Koden<textarea id="fkode" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="nattens-asfalt:"></textarea></label><input type="file" id="ffil" accept=".txt,text/plain" hidden><p id="ffejl" role="alert"></p>`,[['Luk',null]]);
    const fejl=t=>{const e=$('#ffejl');if(e)e.textContent=t;},proev=async k=>{const u=await this.aabn(k);if(!$('#ffejl'))return;typeof u==='string'?fejl(u):this.skift(u);},F=$('#ffil');
    F.onchange=async()=>{const f=F.files[0];F.value='';if(!f)return;if(f.size>1e6)return fejl('Filen er for stor til at være et gemt spil.');try{proev(await f.text());}catch{fejl('Filen kan ikke læses.');}};$('#fkode').oninput=()=>fejl('');
    dlg.querySelector('.btns').prepend(this.knap('Hent spillet',()=>proev($('#fkode').value),'go'),this.knap('Vælg fil',()=>F.click()));$('#fkode').focus({preventScroll:true});},
  skift(u,titel='Hent dette spil?'){const nu=G0||store.get();
    ask(titel,`<p>Spillet: ${this.kort(u.g)}.</p>${nu?`<p>Det erstatter dit spil her: ${this.kort(nu)}. Du kan få det tilbage under Flyt dit spil, indtil du henter et nyt.</p>`:''}`,[[nu?'Erstat mit spil':'Hent spillet',()=>{if(!this.brug(u.g,u.dag,u.navn))ask('Spillet kunne ikke hentes','<p>Der er noget galt med koden. Dit eget spil er ikke ændret.</p>',[['Luk',null,'go']]);},'go'],['Fortryd',null]]);}
};
