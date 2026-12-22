/* Uses the supplied Goodhandover MIT-licensed interactive-particle-field effect,
   already hosted at /assets/topic-hero/effects/interactive-particle-field.js. */
import {create} from '/assets/topic-hero/effects/interactive-particle-field.js';

const page=document.querySelector('.connected-section');
const hero=page.querySelector('.connected-hero');
const stage=page.querySelector('.connected-stage');
const title=page.querySelector('.connected-title');
const back=page.querySelector('.connected-back');
const down=page.querySelector('.connected-down');
const motion=page.querySelector('.connected-motion');
const findings=page.querySelector('.connected-findings');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let currentView=null,trigger=null,effect=null,frame=0,elapsed=0,last=0,paused=false,open=false,visible=true;
const pointer={active:false,x:.5,y:.5};
const params={count:260,link:105,mode:'repel',speed:.5,colour:'#93c5fd'};
const targetLink=()=>Math.min(168,Math.max(105,hero.clientWidth*.23));
function sizeNetwork(){params.count=Math.round(Math.max(85,Math.min(340,260*hero.clientWidth*hero.clientHeight/(1363*936))))}

function render(now){
  frame=0;
  if(!open||!effect||document.hidden||!visible)return;
  const delta=last?Math.max(0,(now-last)/1000):0;
  const dt=Math.min(.05,delta);
  last=now;
  if(!paused)elapsed+=delta;
  const growth=reduced.matches?1:Math.min(1,elapsed/8);
  const end=targetLink();
  params.link=end*(.67+.33*growth*growth*(3-2*growth));
  effect.frame(elapsed,paused?0:dt,{pointer,paused});
  if(!paused)frame=requestAnimationFrame(render);
}
function refresh(){
  cancelAnimationFrame(frame);frame=0;last=0;
  if(open&&effect&&visible&&!document.hidden)frame=requestAnimationFrame(render);
}
function start(){
  if(effect)effect.destroy();
  stage.replaceChildren();
  elapsed=0;last=0;paused=reduced.matches;pointer.active=false;sizeNetwork();
  params.link=targetLink()*(paused?1:.67);
  try{
    effect=create(stage,params);
    // Remove the supplied demo's sample copy; the real title remains HTML.
    stage.querySelector('.fx-hero')?.remove();
  }catch(e){effect=null;motion.hidden=true;return}
  motion.hidden=false;
  motion.textContent=paused?'Play motion':'Pause motion';
  motion.setAttribute('aria-pressed',String(paused));
  refresh();
}
function show(){
  if(open)return;
  open=true;visible=true;
  page.inert=false;
  page.removeAttribute('aria-hidden');
  page.classList.add('is-open');
  document.body.classList.add('connected-open');
  if(currentView){currentView.inert=true;currentView.setAttribute('aria-hidden','true')}
  page.scrollTop=0;
  start();
  title.focus({preventScroll:true});
}
function hide(restoreFocus=true){
  if(!open)return;
  open=false;cancelAnimationFrame(frame);frame=0;
  page.classList.remove('is-open');page.inert=true;page.setAttribute('aria-hidden','true');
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
  if(!view||view.querySelector('.topics-next'))return;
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
down.addEventListener('click',()=>{
  findings.querySelector('h2').focus({preventScroll:true});
  page.scrollTo({top:findings.offsetTop,behavior:reduced.matches?'instant':'smooth'});
});
motion.addEventListener('click',()=>{
  paused=!paused;motion.textContent=paused?'Play motion':'Pause motion';
  motion.setAttribute('aria-pressed',String(paused));refresh();
});
hero.addEventListener('pointermove',e=>{
  pointer.active=e.pointerType!=='touch';
  const r=hero.getBoundingClientRect();
  pointer.x=(e.clientX-r.left)/r.width;pointer.y=(e.clientY-r.top)/r.height;
});
hero.addEventListener('pointerleave',()=>{pointer.active=false});
page.addEventListener('scroll',()=>{
  const next=page.scrollTop<hero.offsetTop+hero.offsetHeight;
  if(next!==visible){visible=next;refresh()}
},{passive:true});
addEventListener('keydown',e=>{if(open&&e.key==='Escape')hide()});
addEventListener('resize',()=>{if(open&&effect){sizeNetwork();effect.resize();refresh()}});
document.addEventListener('visibilitychange',refresh);
