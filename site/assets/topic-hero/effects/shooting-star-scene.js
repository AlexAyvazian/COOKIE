// Shooting stars: a twinkling starfield with meteors streaking across at random.
import {h,setVars} from '../kit/dom.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'shooting-star-scene',name:'Shooting Stars Background',category:'background-animations',
  tech:['Canvas','JavaScript'],
  title:'Shooting Stars Background: Night Sky',
  h1:'Shooting stars background (night sky)',
  description:'A night sky of twinkling stars with meteors streaking across at random angles, leaving glowing tails. Set the star count, meteor rate and colours.',
  intro:'A calm sky that rewards attention: stars twinkle softly, and every few seconds a meteor streaks across, its tail fading behind it.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false},
  tags:['shooting stars background','meteor animation','starry night background','twinkling stars css','night sky animation','starfield canvas'],
  params:[
    {id:'stars',label:'Stars',type:'range',min:50,max:1500,step:50,value:500},
    {id:'rate',label:'Meteors per minute',type:'range',min:0,max:120,step:2,value:20},
    {id:'angle',label:'Meteor angle',type:'range',min:-80,max:80,step:1,value:35,unit:'°'},
    {id:'tail',label:'Tail length',type:'range',min:40,max:500,step:10,value:200,unit:' px'},
    {id:'tint',label:'Meteor colour',type:'color',value:'#e0f2fe'},
  ],
  variations:[
    {name:'Clear night',note:'Plenty of stars, the odd meteor.',values:{stars:500,rate:20,angle:35,tail:200,tint:'#e0f2fe'}},
    {name:'Meteor shower',note:'A storm of long tails.',values:{stars:800,rate:110,angle:25,tail:380,tint:'#fde68a'}},
    {name:'City sky',note:'Few stars, rare short meteors.',values:{stars:120,rate:6,angle:-20,tail:120,tint:'#f9a8d4'}},
  ],
  limits:[
    'More than about 100 meteors a minute stops feeling rare and special.',
    'Twinkling is subtle by design; if you want it stronger, raise the star brightness rather than the speed.',
    'Decorative: content should never depend on seeing a meteor.',
  ],
  how:[
    'Stars are generated once with random position, size and twinkle phase. Each frame their alpha follows a slow sine of time plus phase, so they shimmer out of step. Larger stars get a soft glow.',
    'Meteors spawn on a Poisson timer (random gaps averaging the chosen rate) from points above the top edge, travel along the angle, and draw a gradient line from their head to a tail point behind, with the head brightest.',
  ],
  uses:['Astronomy, sleep and wellness apps','Night-time event pages','Wish, launch and celebration moments'],
  a11y:['Decorative canvas, aria-hidden.','Pause motion stops twinkling and meteors.'],
  faq:[
    ['How do I make shooting stars in CSS?','Animate a thin element with a gradient background along a diagonal with keyframes and random delays. A canvas gives random angles and timing more easily.'],
    ['How do I make stars twinkle?','Give each star its own phase and vary its opacity with a slow sine of time plus phase.'],
  ],
  prompt:'A canvas night sky: N stars with random size and twinkle phase (opacity sine), glow on large ones; meteors spawned on a Poisson timer at a set rate, moving along an angle and drawn as a gradient line from head to tail that fades out. Star count, meteor rate, angle, tail length and colour configurable; headline overlay.',
  related:['light-rays','floating-3d-particles','flocking-boids','retro-perspective-grid'],
};

export const css=`.fx-ss-stage{position:absolute;inset:0;background:#000}.fx-ss-stage canvas{position:absolute;inset:0;width:100%;height:100%}`;

export function create(stage,params){
  const cv=h('canvas',{'aria-hidden':'true'});const wrap=h('div',{class:'fx-ss-stage'},cv);stage.append(wrap);const g=cv.getContext('2d');
  heroCopy(stage,{kicker:'Perseids · 12 August',title:'Look up tonight.',text:'Stars and meteors on one canvas, behind real HTML text.'});
  let S=[],M=[],W=0,H=0,next=.5,clock=0;
  const seed=()=>{W=stage.clientWidth;H=stage.clientHeight;S=Array.from({length:params.stars},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.pow(Math.random(),3)*1.8+.3,p:Math.random()*6.283,s:.5+Math.random()*2}))};seed();
  return {set:(id)=>{if(id==='stars')seed()},resize:seed,
    frame(t,dt,c){const dpr=Math.min(1.5,devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=W*dpr;cv.height=H*dpr}g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);if(!c.paused)clock+=dt;
      for(const s of S){const a=.35+.65*(.5+.5*Math.sin(clock*s.s+s.p));g.globalAlpha=a;g.fillStyle='#fff';g.beginPath();g.arc(s.x,s.y,s.r,0,6.283);g.fill();if(s.r>1.4){g.globalAlpha=a*.15;g.beginPath();g.arc(s.x,s.y,s.r*4,0,6.283);g.fill()}}
      g.globalAlpha=1;if(!c.paused&&params.rate>0){next-=dt;if(next<=0){next=-Math.log(1-Math.random())*60/params.rate;const a=params.angle*Math.PI/180;M.push({x:Math.random()*W*1.2-W*.1,y:-20+Math.random()*H*.3,vx:Math.cos(a)*(700+Math.random()*500),vy:Math.abs(Math.sin(a))*(700+Math.random()*500)+150,life:0,max:.7+Math.random()*.8})}}
      M=M.filter(m=>{if(!c.paused){m.x+=m.vx*dt;m.y+=m.vy*dt;m.life+=dt}const f=1-m.life/m.max;if(f<=0)return false;const sp=Math.hypot(m.vx,m.vy),tx=m.x-m.vx/sp*params.tail*f,ty=m.y-m.vy/sp*params.tail*f;
        const gr=g.createLinearGradient(m.x,m.y,tx,ty);gr.addColorStop(0,params.tint);gr.addColorStop(1,'transparent');g.strokeStyle=gr;g.globalAlpha=f;g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(m.x,m.y);g.lineTo(tx,ty);g.stroke();
        g.fillStyle='#fff';g.beginPath();g.arc(m.x,m.y,1.8,0,6.283);g.fill();g.globalAlpha=1;return true})},
    stat:()=>M.length+' meteors',destroy(){wrap.remove()}};
}
