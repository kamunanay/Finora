(function(g){
'use strict';
var K='__f_s__',T='f::2025::x9k2::p1::v1';
function h(s){var x=0x811c9dc5;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=(x+(x<<1)+(x<<4)+(x<<7)+(x<<8)+(x<<24))>>>0}return('00000000'+x.toString(16)).slice(-8)}
async function sh(s){try{if(g.crypto&&g.crypto.subtle){var b=new TextEncoder().encode(s);var d=await g.crypto.subtle.digest('SHA-256',b);return Array.from(new Uint8Array(d)).map(function(x){return('00'+x.toString(16)).slice(-2)}).join('')}}catch(e){}return h(T+s)+h(s+T)}
function st(o){if(o===null||typeof o!=='object')return JSON.stringify(o);if(Array.isArray(o))return '['+o.map(st).join(',')+']';var k=Object.keys(o).sort();return '{'+k.map(function(x){return JSON.stringify(x)+':'+st(o[x])}).join(',')+'}'}
function di(){try{var c=localStorage.getItem('__f_d__');if(c)return c;var n=g.navigator||{},s=g.screen||{};var r=[n.userAgent||'',n.language||'',s.width||0,s.height||0,s.colorDepth||0,new Date().getTimezoneOffset()].join('|');var i=h(r+T);try{localStorage.setItem('__f_d__',i)}catch(e){}return i}catch(e){return 'unk'}}
async function sg(d){var v=di();return await sh(st(d)+'|'+v+'|'+T)}
async function vf(d,e){var a=await sg(d);if(typeof e!=='string')return false;if(a.length!==e.length)return false;var x=0;for(var i=0;i<a.length;i++)x|=a.charCodeAt(i)^e.charCodeAt(i);return x===0}
async function ac(a){var c={id:a.id,name:a.name,income:a.income,expense:a.expense,savings:a.savings,budget:a.budget,transactions:a.transactions,goals:a.goals};return await sh(st(c)+T)}
var P=new Set();
function pr(f,l){if(typeof f!=='function')return f;try{Object.freeze(f)}catch(e){}P.add({f:f,l:l,s:h(f.toString())});return f}
function cp(){var ok=true;P.forEach(function(e){try{var c=h(e.f.toString());if(c!==e.s){ok=false}}catch(x){ok=false}});return ok}
function dv(){try{var s=performance.now();debugger;var e=performance.now();return(e-s)>100}catch(x){return false}}
function ifr(){try{return g.top!==g.self}catch(e){return true}}
g.FinoraSecurity=Object.freeze({hash32:h,sha256:sh,stableStringify:st,deviceId:di,sign:sg,verify:vf,accountChecksum:ac,protect:pr,checkProtected:cp,devToolsOpen:dv,inIframe:ifr,CRYPTO_KEY:K,SALT:T});
})(window);
