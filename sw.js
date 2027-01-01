// Lower Delta offline cache. On install every file the game needs is stored on the device; after that the game
// always starts from the cache (instantly, with or without a connection) and quietly fetches newer files for next time.
var C='lowerdelta-v10';
var F=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fonts/Jost.ttf',
  'vendor/three.min.js','vendor/CopyShader.js','vendor/LuminosityHighPassShader.js','vendor/EffectComposer.js',
  'vendor/RenderPass.js','vendor/ShaderPass.js','vendor/UnrealBloomPass.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F.map(function(u){return new Request(u,{cache:'reload'});}));}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('lowerdelta-')===0&&n!==C;}).map(function(n){return caches.delete(n);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var q=e.request;if(q.method!=='GET')return;var u=new URL(q.url);if(u.origin!==location.origin)return;
  var nav=q.mode==='navigate';
  e.respondWith(caches.open(C).then(function(c){
    var key=nav?'index.html':new Request(u.origin+u.pathname);
    return c.match(key,{ignoreSearch:true}).then(function(hit){
      var net=fetch(q).then(function(r){if(r&&r.ok&&r.type==='basic')return c.put(key,r.clone()).then(function(){return r;});return r;}).catch(function(){return null;});
      if(hit){e.waitUntil(net);return hit;}
      return net.then(function(r){if(r)return r;return c.match(nav?'index.html':key,{ignoreSearch:true}).then(function(x){return x||Response.error();});});
    });
  }));
});
