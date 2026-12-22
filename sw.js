// Gemmer spillet på enheden, så det også kan køre uden net. V og FILER skrives af build.mjs
const V='e75e1491';
const FILER=["style.css?v=e75e1491","js/data.js?v=e75e1491","js/sim.js?v=e75e1491","js/gl.js?v=e75e1491","js/atlas.js?v=e75e1491","js/faces.js?v=e75e1491","js/tegninger.js?v=e75e1491","js/cars.js?v=e75e1491","js/world.js?v=e75e1491","js/land.js?v=e75e1491","js/audio.js?v=e75e1491","js/econ.js?v=e75e1491","js/lade.js?v=e75e1491","js/minde.js?v=e75e1491","js/drag.js?v=e75e1491","js/road.js?v=e75e1491","js/chase.js?v=e75e1491","js/daglig.js?v=e75e1491","js/styring.js?v=e75e1491","js/start.js?v=e75e1491","js/udfordring.js?v=e75e1491","js/app.js?v=e75e1491","js/main.js?v=e75e1491","manifest.webmanifest","ikoner/ikon-32.png","ikoner/ikon-180.png","ikoner/ikon-192.png","ikoner/ikon-512.png"];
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
