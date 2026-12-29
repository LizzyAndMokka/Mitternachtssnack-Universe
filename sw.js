// Macht die Seite installierbar und ohne Internet spielbar.
// Mit Internet kommt immer die neueste Fassung, ohne die zuletzt geladene. Neue Spieldateien hier in LISTE eintragen.
const LAGER='mitternachtssnack-10',LISTE=['./','manifest.webmanifest','app/mond.png','app/mokka.png','app/kruemel.png','app/sushi.png',...[1,2].flatMap(n=>[`app/karte${n}-de.png`,`app/karte${n}-en.png`]),'app/super-de.webp','app/super-en.webp','app/super-de.png','app/super-en.png','app/sprache-de.png','app/sprache-en.png','app/tab-16.png','app/tab-32.png','app/tab-192.png','app/symbol-180.png','app/symbol-192.png','app/symbol-512.png',
 'mitternachtssnack/','kartenduell/',...['bilder','wald','motive','sprache','karten','musik','spiel'].map(n=>`kartenduell/${n}.js`)];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(LAGER).then(c=>c.addAll(LISTE.map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('mitternachtssnack-')&&n!==LAGER).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),eigen=u.origin===location.origin;
 if(r.method!=='GET'||!eigen&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 e.respondWith((async()=>{
  const c=await caches.open(LAGER);
  // Dateien mit Versionsnummer (?v=) gehören fest zu ihrer Seite: genau diese Fassung oder aus dem Netz, eine andere nur ganz ohne Internet
  if(eigen&&u.searchParams.has('v')){
   const da=await c.match(r);if(da)return da;
   try{const a=await fetch(r);if(a.ok){const b=a.clone();e.waitUntil((async()=>{for(const k of await c.keys(r,{ignoreSearch:true}))if(k.url!==r.url)await c.delete(k);await c.put(r,b)})())}return a}
   catch(x){const w=await c.match(r,{ignoreSearch:true});if(w)return w;throw x}
  }
  const alt=await c.match(r,{ignoreSearch:eigen});
  if(alt&&!eigen)return alt;
  const neu=fetch(r,eigen?{cache:'no-cache'}:{}).then(a=>{if(a.ok||a.type==='opaque')e.waitUntil(c.put(r,a.clone()).catch(()=>{}));return a});
  if(!alt)return neu;
  // Bei sehr langsamem Netz nach vier Sekunden die gespeicherte Fassung
  return Promise.race([neu.catch(()=>alt),new Promise(f=>setTimeout(f,4000,alt))]);
 })());
});
