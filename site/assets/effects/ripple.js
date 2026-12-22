/* Consciousness: one brief flash transition. */
(() => {
  'use strict';
  const flashKey='consciousness-flash-v1';
  const destination='/research/', incoming=location.pathname===destination;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const get=(key)=>{try{return JSON.parse(sessionStorage.getItem(key))}catch(_){return null}};
  const put=(key,val)=>{try{sessionStorage.setItem(key,JSON.stringify(val))}catch(_){}};
  const remove=(key)=>{try{sessionStorage.removeItem(key)}catch(_){}};
  let guard=null,guardTimer=null,overlay=null,busy=false,arrival=null;
  if(incoming){
    arrival=get(flashKey);remove(flashKey);
    if(arrival && Date.now()-arrival.time<10000 && !reduced()){
      guard=document.createElement('style');
      guard.textContent='html{background:#fff!important}html body{visibility:hidden}';
      document.head.appendChild(guard);
      guardTimer=setTimeout(clearGuard,1100);
    }
  }
  function clearGuard(){clearTimeout(guardTimer);guard?.remove();guard=null}
  function removeOverlay(){overlay?.remove();overlay=null}
  function layer(opacity){
    removeOverlay();
    overlay=document.createElement('div');
    overlay.setAttribute('aria-hidden','true');
    overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none;background:#fff;opacity:'+opacity;
    document.body.appendChild(overlay);
    return overlay;
  }
  function fade(el,from,to,duration,done){
    let settled=false;
    const finish=()=>{if(settled)return;settled=true;clearTimeout(timer);done()};
    const timer=setTimeout(finish,duration+180);
    if(typeof el.animate==='function'){const anim=el.animate([{opacity:from},{opacity:to}],{duration,easing:'ease-out',fill:'forwards'});anim.onfinish=finish}
    else {el.style.opacity=to;setTimeout(finish,duration)}
  }
  function init(){
    if(incoming){
      if(!arrival || Date.now()-arrival.time>=10000 || reduced()){clearGuard();return}
      const el=layer(1);clearGuard();fade(el,1,0,430,removeOverlay);return;
    }
    if(document.body.dataset.rippleRole!=='outgoing')return;
    const link=document.querySelector('a[data-ripple-link]');
    if(!link)return;
    addEventListener('pageshow',()=>{busy=false;removeOverlay()});
    link.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      if(reduced())return;
      if(busy){event.preventDefault();return}
      event.preventDefault();busy=true;
      put(flashKey,{time:Date.now()});
      fade(layer(0),0,1,160,()=>location.assign(link.href));
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
