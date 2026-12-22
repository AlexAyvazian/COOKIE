// Interactive particle field: a constellation of dots linked by lines, pushed by the pointer.
import {h,setVars} from '../kit/dom.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'interactive-particle-field',name:'Particle Network Background',category:'background-animations',
  tech:['Canvas','JavaScript'],
  title:'Particle Network Background (Constellation)',
  h1:'Particle network background (constellation)',
  description:'Drifting dots that link up with lines when close, forming a living constellation that parts around your pointer or reaches out to it. Fast canvas code.',
  intro:'Points of light drift slowly; whenever two come close, a faint line joins them. Move the pointer in and the network either parts around you or reaches towards you.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false,hint:'Move through the network'},
  tags:['particle network background','particles js alternative','constellation background','connected dots animation','canvas particles','plexus effect'],
  params:[
    {id:'count',label:'Particles',type:'range',min:20,max:400,step:10,value:140},
    {id:'link',label:'Link distance',type:'range',min:40,max:220,step:5,value:120,unit:' px'},
    {id:'mode',label:'Pointer',type:'choice',value:'repel',options:[['repel','Repel'],['attract','Attract'],['connect','Connect']]},
    {id:'speed',label:'Drift',type:'range',min:0,max:2,step:.05,value:.5},
    {id:'colour',label:'Colour',type:'color',value:'#93c5fd'},
  ],
  variations:[
    {name:'Network',note:'Medium density, pointer repels.',values:{count:140,link:120,mode:'repel',speed:.5,colour:'#93c5fd'}},
    {name:'Gravity',note:'Particles drawn to the pointer.',values:{count:220,link:90,mode:'attract',speed:.8,colour:'#fcd34d'}},
    {name:'Sparse',note:'Few points, long links, pointer joins in.',values:{count:50,link:200,mode:'connect',speed:.3,colour:'#f9a8d4'}},
  ],
  limits:[
    'Linking checks every pair, so cost grows with the square of the count; this demo uses a spatial grid so 400 is fine, but thousands are not.',
    'Long link distances with many particles become a grey mesh; balance them.',
    'Pointer modes need a pointer; on touch the field drifts on its own.',
  ],
  how:[
    'Particles have position and velocity and wrap around the edges. Each frame they are bucketed into a grid whose cell size is the link distance, so only neighbours in adjacent cells are tested for links instead of every pair.',
    'Line opacity fades with distance, so links appear and dissolve smoothly. The pointer applies a force inside a radius: outward for repel, inward for attract, or it simply acts as an extra particle that links to everything near.',
  ],
  uses:['Tech, AI and network product heroes','Login screens','Data and analytics landing pages'],
  a11y:['Decorative canvas, aria-hidden.','Pause motion stops the drift.'],
  faq:[
    ['Do I need particles.js for this?','No. About 60 lines of canvas code do it, and a spatial grid keeps it fast.'],
    ['How do I stop it slowing down with many particles?','Avoid comparing every pair; bucket particles into a grid sized to the link distance and only check neighbouring cells.'],
  ],
  prompt:'A canvas particle network: N particles drifting and wrapping; each frame bucket them into a grid of link-distance cells and draw lines between neighbours closer than the link distance with alpha fading by distance; pointer modes repel/attract within a radius or connect as an extra node. Count, link distance, drift speed and colour configurable; headline overlay.',
  related:['flocking-boids','particle-logo','floating-3d-particles','animated-connection-diagram'],
};

export const css=`.fx-pn-stage{position:absolute;inset:0;background:#000}.fx-pn-stage canvas{position:absolute;inset:0;width:100%;height:100%}`;

export function create(stage,params){
  const cv=h('canvas',{'aria-hidden':'true'});const wrap=h('div',{class:'fx-pn-stage'},cv);stage.append(wrap);const g=cv.getContext('2d');
  heroCopy(stage,{kicker:'Meshwork',title:'Everything is connected.',text:'Canvas particles linked by distance, under real HTML.'});
  let P=[],W=0,H=0,ghost=0;
  const seed=()=>{W=stage.clientWidth;H=stage.clientHeight;P=Array.from({length:params.count},(_,i)=>({i,x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*30}))};seed();
  const hex=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)).join(',');
  return {set:(id)=>{if(id==='count')seed()},resize:seed,
    frame(t,dt,c){const dpr=Math.min(1.5,devicePixelRatio||1);if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=W*dpr;cv.height=H*dpr}g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
      let mx,my;if(c.pointer.active){mx=c.pointer.x*W;my=c.pointer.y*H}else if(!c.paused){ghost+=dt;mx=W*(.5+.35*Math.sin(ghost*.5));my=H*(.5+.3*Math.sin(ghost*.8))}
      const L=params.link,col=hex(params.colour),step=c.paused?0:dt*params.speed;
      for(const p of P){if(mx!=null&&params.mode!=='connect'){const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);if(d<160&&d>1){const f=(1-d/160)*(params.mode==='repel'?900:-600)*dt;p.vx+=dx/d*f;p.vy+=dy/d*f}}
        p.vx*=.99;p.vy*=.99;const sp=Math.hypot(p.vx,p.vy);if(sp<8){p.vx*=1.05;p.vy*=1.05}
        p.x+=p.vx*step*2;p.y+=p.vy*step*2;if(p.x<0)p.x+=W;if(p.x>W)p.x-=W;if(p.y<0)p.y+=H;if(p.y>H)p.y-=H}
      const grid=new Map();const key=(i,j)=>i*7919+j;for(const p of P){const k=key(Math.floor(p.x/L),Math.floor(p.y/L));(grid.get(k)||grid.set(k,[]).get(k)).push(p)}
      g.lineWidth=1;for(const p of P){const ci=Math.floor(p.x/L),cj=Math.floor(p.y/L);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const cell=grid.get(key(ci+a,cj+b));if(!cell)continue;
        for(const q of cell){if(q.i<=p.i)continue;const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<L){g.strokeStyle=`rgba(${col},${((1-d/L)*.85).toFixed(3)})`;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}}}}
      if(params.mode==='connect'&&mx!=null)for(const p of P){const d=Math.hypot(p.x-mx,p.y-my);if(d<L*1.5){g.strokeStyle=`rgba(${col},${(1-d/L/1.5)*.8})`;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(mx,my);g.stroke()}}
      g.fillStyle=`rgb(${col})`;for(const p of P){g.beginPath();g.arc(p.x,p.y,2.2,0,6.283);g.fill()}},
    stat:()=>P.length+' particles',destroy(){wrap.remove()}};
}
