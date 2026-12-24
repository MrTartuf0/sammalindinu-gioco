// keeps the last page that was opened, so the game starts without internet too. Online, the newest version always comes first
// (this address may host other pages of the same person: only our own drawers are ever touched)
const V='sammalindinu-132',PAGE='sammalindinu-pagina',FILES=['manifest.webmanifest','icona-180.png','icona-192.png','icona-512.png','icona-piena-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).catch(()=>{}));});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('sammalindinu-')&&k!==V&&k!==PAGE)await caches.delete(k);await self.clients.claim();
 // the page that has just been opened was loaded before this helper existed: put it aside now
 const c=await caches.open(PAGE);if(!await c.match('./')){const a=await fetch('./',{cache:'force-cache'});if(a.ok)await c.put('./',a);}})().catch(()=>{})));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){if(u.pathname===new URL('./',location).pathname||/\/index\.html$/.test(u.pathname))e.respondWith(page(e));}
 else if(FILES.some(f=>u.pathname.endsWith('/'+f)))e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r)));});
async function page(e){const c=await caches.open(PAGE),old=await c.match('./');
 const net=fetch(e.request.url,{cache:'no-cache'}).then(a=>{if(a.ok&&!a.redirected)e.waitUntil(c.put('./',a.clone()));return a;});
 if(!old)return net;
 // a slow line: after eight seconds the copy in the drawer starts, and the new one is ready for next time
 e.waitUntil(net.catch(()=>{}));return Promise.race([net.then(a=>a.ok?a:old,()=>old),new Promise(k=>setTimeout(()=>k(old),8000))]);}
