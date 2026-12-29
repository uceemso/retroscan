'use strict';
const CACHE='retroscan-v0.8.0';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./face-detector.js?v=0.8.0','./photo-date.js?v=0.8.0','./camera.js?v=0.8.0','./gallery.js?v=0.8.0','./THIRD_PARTY_NOTICES.txt'];
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('retroscan-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(self.registration.scope.replace(url.origin,'')))return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    // Only the app shell is cached. Photos and blob URLs never enter this cache.
    const cached=await cache.match(event.request);
    if(cached)return cached;
    try{return await fetch(event.request)}catch(error){
      if(event.request.mode==='navigate')return (await cache.match('./index.html'))||Response.error();
      return Response.error();
    }
  }));
});


