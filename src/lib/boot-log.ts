// A black box for page loads. Runs first thing on every page and writes each loading step to
// localStorage as it happens. If the tab dies (iOS kills it), the log survives; the next visit
// sends it to /api/crash-log, so we can see the exact step a phone falls over on.
export const BOOT_SCRIPT = `(function(){try{
var K='triv-boot',ls=localStorage,prev=null;try{prev=JSON.parse(ls.getItem(K)||'null')}catch(e){}
if(prev&&!prev.ok&&navigator.sendBeacon){navigator.sendBeacon('/api/crash-log',JSON.stringify({kind:'boot',prev:prev,screen:screen.width+'x'+screen.height+'@'+devicePixelRatio}))}
var b={path:location.pathname,at:new Date().toISOString(),ok:false,s:[]},t0=Date.now();
function log(x){try{b.s.push(x+'@'+(Date.now()-t0));if(b.s.length>80)b.s.splice(10,1);ls.setItem(K,JSON.stringify(b))}catch(e){}}
window.__boot=log;log('start');
addEventListener('error',function(e){log('err:'+String(e.message||(e.target&&(e.target.src||e.target.href))||'?').slice(0,120))},true);
addEventListener('unhandledrejection',function(e){log('rej:'+String(e.reason).slice(0,120))});
document.addEventListener('DOMContentLoaded',function(){log('dcl')});
addEventListener('load',function(){log('load')});
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){log('res:'+e.name.split('/').pop().split('?')[0].slice(0,40)+':'+Math.round(e.responseEnd))})}).observe({type:'resource',buffered:true})}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){log('paint:'+e.name)})}).observe({type:'paint',buffered:true})}catch(e){}
var n=0,iv=setInterval(function(){n++;log('alive'+n);if(n>=8){clearInterval(iv);b.ok=true;log('ok')}},1000);
addEventListener('pagehide',function(){b.ok=true;log('hide')});
}catch(e){}})()`;

// Live version: each step is also sent to the server the moment it happens, so even a load that
// dies within the first second leaves a trail. One id per page load ties the steps together.
export const LIVE_HEAD = `(function(){try{var id=Math.random().toString(36).slice(2,8);window.__bootId=id;
var s=function(x){try{navigator.sendBeacon('/api/crash-log',JSON.stringify({kind:'live',id:id,step:x,path:location.pathname,ms:Math.round(performance.now()),scr:screen.width+'x'+screen.height+'@'+devicePixelRatio}))}catch(e){}};
window.__live=s;s('head');
document.addEventListener('DOMContentLoaded',function(){s('dcl')});addEventListener('load',function(){s('load')});
addEventListener('error',function(e){s('err:'+String(e.message||(e.target&&(e.target.src||e.target.href))||'?').slice(0,140))},true);
var n=0,iv=setInterval(function(){n++;s('alive'+n);if(n>=4)clearInterval(iv)},1500);
}catch(e){}})()`;
