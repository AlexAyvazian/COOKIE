/* Keep the existing research soundtrack and mute preference across topic navigation. */
(() => {
  'use strict';
  const key='consciousness-research-audio-v1';
  const url='/assets/nasdaq/assets/audio/66e0c5d1e97b9d257d731f0fa50aa302.mp3';
  if(!document.body.classList.contains('topic-page'))return;
  const audio=document.createElement('audio');
  audio.src=url;audio.loop=true;audio.preload='auto';audio.volume=.09;
  audio.hidden=true;audio.setAttribute('aria-hidden','true');
  document.body.append(audio);
  const button=document.createElement('button');
  button.type='button';
  button.className='research-audio-control';
  button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path class="sound-waves" d="M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/><path class="sound-slash" d="m16 10 5 5m0-5-5 5"/></svg>';
  const nav=document.querySelector('.topbar nav');
  if(nav)nav.append(button);else document.body.append(button);
  let muted=false,restoring=false,inactive=false,seekGeneration=0;
  const read=()=>{try{return JSON.parse(sessionStorage.getItem(key))||null}catch(_){return null}};
  function save(){
    if(restoring||inactive)return;
    try{
      const time=Number.isFinite(audio.currentTime)?audio.currentTime:0;
      sessionStorage.setItem(key,JSON.stringify({time,muted}));
    }catch(_){}
  }
  function sync(){
    const active=!muted&&!audio.paused;
    button.setAttribute('aria-pressed',String(active));
    button.setAttribute('aria-label',active?'Mute music':'Play music');
    button.title=active?'Mute music':'Play music';
  }
  function restore(){
    const state=read();
    muted=state?.muted===true;audio.muted=muted;
    if(state&&Number.isFinite(state.time)&&state.time>=0){
      restoring=true;
      const generation=++seekGeneration;
      const seek=()=>{
        if(generation!==seekGeneration)return;
        try{audio.currentTime=Number.isFinite(audio.duration)&&audio.duration>0?state.time%audio.duration:state.time}catch(_){}
        restoring=false;
      };
      if(audio.readyState>=1)seek();else audio.addEventListener('loadedmetadata',seek,{once:true});
    }else restoring=false;
    sync();
  }
  function play(){
    if(document.hidden||inactive)return;
    audio.muted=muted;
    audio.play().catch(sync);sync();
  }
  button.addEventListener('click',()=>{
    muted=!muted&&!audio.paused;
    audio.muted=muted;
    if(!muted)play();
    sync();save();
  });
  function unlock(event){
    if(button.contains(event.target)||muted||!audio.paused)return;
    play();
  }
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('click',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  ['play','playing','pause','error'].forEach(e=>audio.addEventListener(e,sync));
  let lastSave=0;
  audio.addEventListener('timeupdate',()=>{
    if(performance.now()-lastSave>=1000){lastSave=performance.now();save()}
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){save();audio.pause()}else if(!inactive)play();
  });
  addEventListener('pagehide',()=>{save();inactive=true;audio.pause()});
  addEventListener('pageshow',e=>{
    if(e.persisted){inactive=false;restore();play()}
  });
  restore();play();
})();
