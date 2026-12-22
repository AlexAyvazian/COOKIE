/* Uses the supplied Goodhandover MIT-licensed interactive-particle-field effect,
   already hosted at /assets/topic-hero/effects/interactive-particle-field.js. */
import {create} from '/assets/topic-hero/effects/interactive-particle-field.js';

const hero=document.querySelector('.connected-section');
const stage=hero.querySelector('.connected-stage');
const title=hero.querySelector('.connected-title');
const back=hero.querySelector('.connected-back');
const motion=hero.querySelector('.connected-motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let currentView=null,trigger=null,effect=null,frame=0,elapsed=0,last=0,paused=false,open=false;
const pointer={active:false,x:.5,y:.5};
const HOLD=3.5,FADE=7;
const params={count:140,link:120,mode:'repel',speed:.5,colour:'#93c5fd'};

function render(now){
  frame=0;
  if(!open||!effect||document.hidden)return;
  const delta=last?Math.max(0,(now-last)/1000):0;
  const dt=Math.min(.05,delta);
  last=now;
  if(!paused)elapsed+=delta;
  const p=Math.max(0,Math.min(1,(elapsed-HOLD)/FADE));
  
  effect.frame(elapsed,paused?0:dt,{pointer,paused});
  if(p>=1){motion.textContent='Replay constellation';motion.setAttribute('aria-pressed','false');return}
  if(!paused)frame=requestAnimationFrame(render);
}
function start(){
  if(effect)effect.destroy();
  stage.replaceChildren();
  stage.classList.remove('is-fading','is-paused');
  void stage.offsetWidth;
  stage.classList.add('is-fading');
  elapsed=0;last=performance.now();paused=reduced.matches;
  stage.classList.toggle('is-paused',paused);
  try{
    effect=create(stage,params);
    // The supplied demo creates its own sample copy; use our actual HTML hero title.
    stage.querySelector('.fx-hero')?.remove();
  }catch(e){effect=null;motion.hidden=true;return}
  motion.hidden=false;
  motion.textContent=paused?'Play motion':'Pause motion';
  motion.setAttribute('aria-pressed',String(paused));
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(render);
}
function show(){
  if(open)return;
  open=true;
  hero.inert=false;
  hero.removeAttribute('aria-hidden');
  hero.classList.add('is-open');
  document.body.classList.add('connected-open');
  if(currentView){currentView.inert=true;currentView.setAttribute('aria-hidden','true')}
  start();
  title.focus({preventScroll:true});
}
function hide(restoreFocus=true){
  if(!open)return;
  open=false;cancelAnimationFrame(frame);frame=0;
  hero.classList.remove('is-open');hero.inert=true;hero.setAttribute('aria-hidden','true');
  document.body.classList.remove('connected-open');
  if(currentView){currentView.inert=false;currentView.removeAttribute('aria-hidden')}
  if(restoreFocus)trigger?.focus({preventScroll:true});
}
function attach(){
  const view=document.querySelector('.topic-view');
  if(view!==currentView){
    if(open)hide(false);
    currentView=view;
  }
  if(!view)return;
  if(view.querySelector('.topics-next'))return;
  trigger=document.createElement('button');
  trigger.type='button';trigger.className='topics-next';
  trigger.setAttribute('aria-label','Everything is connected');trigger.title='Everything is connected';
  trigger.setAttribute('aria-controls','everything-connected');trigger.textContent='↓';
  trigger.addEventListener('click',show);
  view.appendChild(trigger);
}
const observer=new MutationObserver(attach);
observer.observe(document.body,{childList:true,subtree:true});
attach();
back.addEventListener('click',()=>hide());
stage.addEventListener('animationend',e=>{
  if(e.animationName!=='connected-constellation-fade'||!open)return;
  elapsed=HOLD+FADE;cancelAnimationFrame(frame);frame=0;
  motion.textContent='Replay constellation';motion.setAttribute('aria-pressed','false');
});
motion.addEventListener('click',()=>{
  if(elapsed>=HOLD+FADE||motion.textContent==='Replay constellation'){start();if(paused){paused=false;stage.classList.remove('is-paused');motion.textContent='Pause motion';motion.setAttribute('aria-pressed','false')}return}
  paused=!paused;last=performance.now();stage.classList.toggle('is-paused',paused);motion.textContent=paused?'Play motion':'Pause motion';motion.setAttribute('aria-pressed',String(paused));
  cancelAnimationFrame(frame);frame=requestAnimationFrame(render);
});
hero.addEventListener('pointermove',e=>{pointer.active=e.pointerType!=='touch';pointer.x=e.clientX/hero.clientWidth;pointer.y=e.clientY/hero.clientHeight});
hero.addEventListener('pointerleave',()=>{pointer.active=false});
addEventListener('keydown',e=>{if(open&&e.key==='Escape')hide()});
addEventListener('resize',()=>{if(open&&effect){effect.resize();if(paused||elapsed>=HOLD+FADE)render(performance.now())}});
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);frame=0;last=0;if(open&&!document.hidden&&elapsed<HOLD+FADE)frame=requestAnimationFrame(render)});
