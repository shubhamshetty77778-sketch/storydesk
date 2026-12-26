// Opens Storydesk without internet. Online, the newest page always wins.
const C='storydesk-12',PDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(['./','manifest.webmanifest','icon-192.png']);await c.add(PDF).catch(()=>{})}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('storydesk-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
const put=r=>{if(r.ok||r.type==='opaque'){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,x)))}return r};
if(u.origin===location.origin)e.respondWith(fetch(q).then(put).catch(async()=>await caches.match(q,{ignoreSearch:true})||(q.mode==='navigate'?caches.match('./'):Response.error())));
else if(['fonts.googleapis.com','fonts.gstatic.com','www.gstatic.com','cdnjs.cloudflare.com'].includes(u.hostname))e.respondWith(caches.match(q).then(m=>m||fetch(q).then(put)))});
