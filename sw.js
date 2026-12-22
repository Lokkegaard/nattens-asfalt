// Gemmer spillet på enheden, så det også kan køre uden net. V og FILER skrives af build.mjs
const V='3dde857c';
const FILER=["style.css?v=3dde857c","js/data.js?v=3dde857c","js/sim.js?v=3dde857c","js/gl.js?v=3dde857c","js/atlas.js?v=3dde857c","js/faces.js?v=3dde857c","js/tegninger.js?v=3dde857c","js/cars.js?v=3dde857c","js/world.js?v=3dde857c","js/land.js?v=3dde857c","js/audio.js?v=3dde857c","js/econ.js?v=3dde857c","js/lade.js?v=3dde857c","js/minde.js?v=3dde857c","js/drag.js?v=3dde857c","js/road.js?v=3dde857c","js/chase.js?v=3dde857c","js/daglig.js?v=3dde857c","js/styring.js?v=3dde857c","js/start.js?v=3dde857c","js/udfordring.js?v=3dde857c","js/flyt.js?v=3dde857c","js/app.js?v=3dde857c","js/main.js?v=3dde857c","manifest.webmanifest","ikoner/ikon-32.png","ikoner/ikon-180.png","ikoner/ikon-192.png","ikoner/ikon-512.png"];
const NAVN='nattens-asfalt-',LAGER=NAVN+V;
// siden og filerne skal være samme version, ellers virker spillet ikke uden net. Passer de ikke, prøver browseren igen senere
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const side=await fetch('./',{cache:'reload'});if(!side.ok||!(await side.clone().text()).includes('?v='+V))throw Error('Siden er ikke opdateret endnu');
  const c=await caches.open(LAGER);await c.addAll(FILER);await c.put('./',side);await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const n of await caches.keys())if(n.startsWith(NAVN)&&n!==LAGER)await caches.delete(n);await self.clients.claim();})()));
// selve siden hentes fra nettet, så man altid får den nyeste version. Svarer nettet ikke inden for tre sekunder, bruges den gemte
async function side(){
  const c=await caches.open(LAGER),gemt=await c.match('./'),net=fetch('./',{cache:'no-cache'});
  if(!gemt)return net;
  net.catch(()=>{});
  return Promise.race([net.then(r=>r.ok?r:gemt,()=>gemt),new Promise(f=>setTimeout(f,3000,gemt))]);}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),rod=new URL('./',self.location).pathname;
  if(q.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(rod))return;
  if(q.mode==='navigate'){if(u.pathname===rod||u.pathname===rod+'index.html')e.respondWith(side());return;}
  e.respondWith((async()=>await(await caches.open(LAGER)).match(q)||fetch(q))());});
