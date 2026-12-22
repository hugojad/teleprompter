/* Abre do cache (funciona offline) e atualiza em segundo plano. */
var CACHE='teleprompter-v1';
var FILES=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(ks){
  return Promise.all(ks.filter(function(k){return k.indexOf('teleprompter-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));
 }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
 var q=e.request;
 if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 var key=q.mode==='navigate'?new URL('./',self.registration.scope).href:q;
 var net=fetch(q).then(function(r){
  if(!r.ok)return r;
  var copy=r.clone();
  return caches.open(CACHE).then(function(c){return c.put(key,copy);}).then(function(){return r;});
 });
 e.waitUntil(net.catch(function(){}));
 e.respondWith(caches.open(CACHE).then(function(c){return c.match(key);}).then(function(hit){return hit||net;}));
});
