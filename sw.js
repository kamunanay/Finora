(function(){
'use strict';
var C='fn-v15';
var A=[
'./',
'./index.html',
'./manifest.json',
'./crypto.js'
];
self.addEventListener('install',function(e){
e.waitUntil(caches.open(C).then(function(c){
return Promise.all(A.map(function(u){
return c.add(u).catch(function(){})
}))
}).then(function(){return self.skipWaiting()}))
});
self.addEventListener('activate',function(e){
e.waitUntil(caches.keys().then(function(k){
return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))
}).then(function(){return self.clients.claim()}))
});
self.addEventListener('fetch',function(e){
if(e.request.method!=='GET')return;
e.respondWith(caches.match(e.request).then(function(c){
if(c)return c;
return fetch(e.request).then(function(r){
if(r&&r.status===200&&(r.type==='basic'||r.type==='cors')){
var cp=r.clone();
caches.open(C).then(function(ca){ca.put(e.request,cp).catch(function(){})})
}
return r
}).catch(function(){return caches.match('./index.html')})
}))
});
})();
