// Opens Storydesk without internet. Online, the newest page always wins.
const C='storydesk-15',PDF='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{await c.addAll(['./','manifest.webmanifest','icon-192.png']);await c.add(PDF).catch(()=>{})}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('storydesk-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
const put=r=>{if(r.ok||r.type==='opaque'){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q,x)))}return r};
if(u.origin===location.origin){const old=()=>caches.match(q,{ignoreSearch:true}).then(m=>m||(q.mode==='navigate'?caches.match('./'):undefined));
/* a slow or broken connection falls back to the copy on this device */
e.respondWith(new Promise(ok=>{let done=false;const use=r=>{if(r&&!done){done=true;ok(r)}},t=setTimeout(()=>old().then(use),4000);fetch(q).then(async r=>{clearTimeout(t);if(!r.ok)return use(await old()||r);try{put(r)}catch{}use(r)}).catch(async()=>{clearTimeout(t);use(await old()||Response.error())})}))}
else if(['fonts.googleapis.com','fonts.gstatic.com','www.gstatic.com','cdnjs.cloudflare.com'].includes(u.hostname))e.respondWith(caches.match(q).then(m=>m||fetch(q).then(put)))});
