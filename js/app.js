/* ---------- Spillet som app: installation og lager til brug uden net (sw.js) ---------- */
const App={
  spg:null, // browserens eget tilbud om at installere
  inde:()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,
  ios:()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,
  paaNet:()=>/^https?:$/.test(location.protocol)&&!!document.querySelector('link[rel=manifest]'),
  kan(){return this.paaNet()&&!this.inde()&&!!(this.spg||this.ios());},
  async hent(){
    if(this.spg){const s=this.spg;this.spg=null;s.prompt();try{await s.userChoice;}catch{}this.vis();return;}
    // på iPhone og iPad kan en side ikke selv åbne installationen, og appen får sit eget lager
    ask('Installér som app',`<p>Tryk på <strong>Del</strong> i browseren, og vælg <strong>Føj til hjemmeskærm</strong>. Så får spillet sit eget ikon, fylder hele skærmen og kan køre uden net.</p>${store.get()?'<p>Appen har sit eget lager. Dit gemte spil følger ikke med af sig selv, men du kan flytte det med en kode: Gem det her, og vælg Hent et spil i appen.</p>':''}`,[['Luk',null,'go'],...(store.get()?[['Gem dit spil',()=>Flyt.gem()]]:[])]);},
  vis(){if(screen==='title'&&!race&&$('.title'))render();},
  start(){
    addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.spg=e;this.vis();});
    addEventListener('appinstalled',()=>{this.spg=null;this.vis();});
    if(this.inde())navigator.storage?.persist?.().catch(()=>{}); // bed browseren om ikke at rydde det gemte spil
    if(this.paaNet())navigator.serviceWorker?.register('sw.js').catch(()=>{});}
};
App.start();
