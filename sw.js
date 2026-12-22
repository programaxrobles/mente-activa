// Guarda la web para que funcione sin internet. Al publicar cambios, sube el número.
const V='nuez-14',VOZ='nuez-voz-1';
const BASE=['./','index.html','app.css','app.js','config.js','datos.js','ejercicios.js','figuras.js','voz.js','nube.js','estado.js','manifest.webmanifest','icono-192.png'];
const DIB='princesa-hola princesa-bien princesa-calma conejo buho fresa cafetera gato perro oso oveja pinguino gallina rana tortuga pan leche huevo manzana queso pescado platano naranja uvas sandia aceite reloj paraguas guitarra llave maceta casa sol barco'.split(' ').map(x=>`dibujos/${x}.svg`).concat('conejo buho fresa cafetera gato perro oso pinguino gallina rana tortuga casa barco guitarra maceta'.split(' ').map(x=>`dibujos/puz-${x}.svg`));
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll([...BASE,...DIB].map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('nuez-')&&k!=V&&k!=VOZ)await caches.delete(k);await clients.claim()})()));
addEventListener('fetch',e=>{const u=new URL(e.request.url),propio=u.origin==location.origin,letra=/fonts\.g(oogleapis|static)\.com$/.test(u.hostname);
  if(e.request.method!='GET'||!propio&&!letra)return;
  // las grabaciones no cambian nunca: primero lo guardado
  if(propio&&u.pathname.endsWith('.m4a')){e.respondWith((async()=>{const c=await caches.open(VOZ),k=u.origin+u.pathname;let r=await c.match(k);if(!r){r=await fetch(k);if(r.ok)await c.put(k,r.clone())}
    const g=/^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range')||'');if(!g||!r.ok)return r;const b=await r.arrayBuffer(),a=+g[1],z=g[2]?Math.min(+g[2],b.byteLength-1):b.byteLength-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mp4','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Accept-Ranges':'bytes','Content-Length':z-a+1}})})());return}
  // el resto: lo más nuevo si hay red, y lo guardado si no
  e.respondWith((async()=>{const c=await caches.open(V),g=await c.match(e.request,{ignoreSearch:propio});
    const red=(propio?fetch(u.href,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok||r.type=='opaque')c.put(e.request,r.clone());return r});
    if(g){const r=await Promise.race([red.catch(()=>g),new Promise(r=>setTimeout(()=>r(g),2500))]);red.catch(()=>{});return r}return red})())});
