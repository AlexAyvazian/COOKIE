// Volumetric GLSL Northern Lights aurora borealis curtains drifting above a starry Scottish Highlands mountain ridge silhouette.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {clamp} from '../kit/dom.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'aurora-borealis-sky-shader',name:'Aurora Borealis Sky Shader',category:'background-animations',
  tech:['WebGL','GLSL','Three.js'],
  title:'Aurora Borealis Sky Shader (WebGL GLSL)',
  h1:'Volumetric Northern Lights aurora shader',
  description:'A WebGL GLSL aurora borealis sky with drifting green and violet light curtains, twinkling stars and a Scottish Highlands silhouette.',
  intro:'Move your pointer to gently steer the geomagnetic solar wind rippling through multi-layered aurora curtains above a starry night ridge.',
  caption:{kicker:'Highland night',title:'',text:''},
  stage:{caption:false,hint:'Move pointer to shift the solar wind across the aurora'},
  featured:true,
  tags:['aurora borealis shader glsl','northern lights webgl background','aurora sky threejs','polar lights css webgl','volumetric aurora shader','starry night hero webgl'],
  params:[
    {id:'palette',label:'Aurora mood',type:'choice',value:'nordic',options:[['nordic','Classic green'],['violet','Solar storm'],['arctic','Ice cyan']]},
    {id:'speed',label:'Solar wind',type:'range',min:0,max:2.2,step:.1,value:.75},
    {id:'curtains',label:'Curtain glow',type:'range',min:.4,max:1.9,step:.1,value:1.15},
    {id:'stars',label:'Star density',type:'range',min:0,max:1.5,step:.1,value:1.0},
  ],
  variations:[
    {name:'Classic Highlands',note:'Emerald green base rising into delicate violet tips over Ben Nevis.',values:{palette:'nordic',speed:.75,curtains:1.15,stars:1.0}},
    {name:'Geomagnetic storm',note:'Vivid magenta-violet curtains surging rapidly across a crisp sky.',values:{palette:'violet',speed:1.65,curtains:1.65,stars:1.3}},
    {name:'Calm Arctic twilight',note:'Soft ice-cyan veil drifting gently with minimal flicker.',values:{palette:'arctic',speed:.35,curtains:.85,stars:.7}},
  ],
  limits:[
    'Each pixel accumulates 14 vertical curtain slices through procedural noise; capping DPR at 1.4 keeps integrated laptop GPUs and phones smooth.',
    'Setting Curtain glow past 1.7 illuminates the middle sky brightly—keep hero copy tucked against the darker silhouette or upper sky for WCAG AA readability.',
    'Real aurora height profiles depend on oxygen and nitrogen emission altitudes; here a vertical colour gradient mimics green oxygen (~110 km) below violet nitrogen (~240 km).',
  ],
  how:[
    'The fragment shader ray-slices 14 virtual altitude planes across the upper sky, sampling stretched FBM noise curtains that ripple like hanging silk banners and fade upward with altitude.',
    'Lower slices emit vibrant emerald green while upper slices shift toward violet and magenta. Finally, a procedural starfield and layered fractal mountain ridge silhouette anchor the horizon.',
  ],
  uses:['Travel, outdoor and Scottish/Nordic hospitality heroes','Climate, astronomy and clean-energy landing pages','Atmospheric dark-mode editorial headers'],
  a11y:['Hero typography sits in real HTML over a subtle left-side contrast gradient.','Pause motion or prefers-reduced-motion holds the aurora curtains still without losing the scenic composition.'],
  faq:[
    ['How do you render vertical aurora curtains in a 2D GLSL fragment shader?','Project each pixel onto multiple horizontal sky planes (z = 1.0 to 3.5), sample horizontally-stretched noise along each plane, and fade intensity smoothly upward to create the illusion of glowing vertical drapes.'],
    ['Why does the aurora shift from green at the bottom to purple at the top?','In Earth’s upper atmosphere, excited oxygen atoms emit green light around 100–150 km while higher-altitude oxygen and nitrogen emit crimson and violet—replicated cleanly with a vertical height mix.'],
  ],
  prompt:'Volumetric Northern Lights aurora borealis WebGL GLSL shader in Three.js. Accumulate 14 altitude-projected stretched FBM light curtains that shift from bright green at the base to violet at the upper tips, reacting subtly to pointer drift, above a twinkling starfield and a dark procedural Scottish Highlands mountain silhouette. Include Classic green, Solar storm and Ice cyan palettes plus Solar wind, Curtain glow and Star density controls.',
  related:['shooting-star-scene','retro-crt-plasma-waves','light-rays','shader-mesh-gradient'],
};

export const css=`
.fx-au-scrim{position:absolute;inset:0;background:radial-gradient(circle at 22% 56%,rgba(3,7,14,.56),transparent 58%);pointer-events:none;z-index:1}
`;

const FRAG=`
float h21(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+34.5);return fract(p.x*p.y);}
float vn(vec2 p){
  vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1.,0.)),u.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),u.x),u.y);
}
float ridge(float x){
  return .17+.065*sin(x*2.4+1.1)+.038*sin(x*5.7-2.2)+.018*sin(x*13.2+.5)+.009*vn(vec2(x*16.,1.));
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=vec2((uv.x-.5)*uAspect,uv.y);

  // Deep polar night sky gradient
  vec3 sky=vec3(0.);

  // Procedural starfield
  vec2 sc=floor(uv*vec2(260.,150.));
  vec2 sf=fract(uv*vec2(260.,150.))-.5;
  float sr=h21(sc);
  if(sr>.982){
    float tw=.65+.35*sin(uClock*2.8+sr*90.);
    sky+=vec3(.82,.91,1.)*exp(-dot(sf,sf)*48.)*(sr-.982)*55.*tw*uStars;
  }

  // Palette colours for lower & upper aurora altitudes
  vec3 lowC,hiC;
  if(uPal<.5){lowC=vec3(.08,.96,.58);hiC=vec3(.56,.22,.96);}
  else if(uPal<1.5){lowC=vec3(.22,.92,.78);hiC=vec3(.96,.22,.66);}
  else{lowC=vec3(.24,.88,1.);hiC=vec3(.32,.46,.98);}

  // Volumetric multi-plane aurora curtains
  vec3 aur=vec3(0.);
  float ptrShift=(uPtr.x-.5)*.9;
  for(int i=0;i<14;i++){
    float fi=float(i)/13.;
    float z=1.15+fi*2.4;
    float yPlane=(uv.y-.22);
    if(yPlane>0.){
      vec2 sp=vec2(p.x*z+ptrShift*(1.-fi*.5),yPlane*z);
      float ribbon=sin(sp.x*1.65+uClock*.55+fi*1.7)+.55*cos(sp.x*3.1-uClock*.42+fi*2.3);
      float wave=vn(vec2(sp.x*1.8+uClock*.28,fi*3.5+uClock*.12));
      float rays=.55+.45*vn(vec2(sp.x*11.+uClock*.4,fi*2.1));
      float band=exp(-abs(sp.y-(.36+ribbon*.16+wave*.22))*6.2);
      float vertFade=smoothstep(.0,.14,yPlane)*exp(-yPlane*1.45);
      vec3 c=mix(lowC,hiC,clamp(fi*.85+yPlane*.55,0.,1.));
      aur+=c*band*rays*vertFade*.22;
    }
  }
  vec3 col=sky+aur*uGlow;

  // Scottish Highlands twin mountain silhouettes + subtle water reflection
  float mBack=ridge(p.x*.9+1.3)+.04;
  float mFront=ridge(p.x*1.35-.7);
  if(uv.y<mBack)col=mix(col,vec3(0.),.85);
  if(uv.y<mFront)col=vec3(0.);
  // Calm loch reflection strip at the bottom
  if(uv.y<.085){
    float refl=smoothstep(.085,.0,uv.y);
    col=mix(vec3(0.),lowC*.14*uGlow,refl*.55);
  }
  col=col/(1.+col*.36);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;

export function create(stage,params){
  const sh=shaderStage(stage,FRAG,{
    uClock:{value:2.6},
    uPtr:{value:new THREE.Vector2(.54,.5)},
    uGlow:{value:params.curtains},
    uStars:{value:params.stars},
    uPal:{value:0},
  },{clear:'#040914',dpr:1.4});
  const scrim=document.createElement('div');
  scrim.className='fx-au-scrim';
  stage.append(scrim);
  const copy=heroCopy(stage,{
    kicker:'Cairngorms Observatory · Scotland',
    title:'Northern lights in GLSL.',
    text:'Fourteen altitude-projected aurora curtains drifting above a Highland silhouette.',
    align:'left',
  });
  let clock=2.6,ghost=0,px=.54;
  const apply=()=>{
    sh.u.uGlow.value=params.curtains;
    sh.u.uStars.value=params.stars;
    sh.u.uPal.value=params.palette==='violet'?1:params.palette==='arctic'?2:0;
  };
  apply();
  return {
    set:apply,
    resize:sh.resize,
    frame(t,dt,c){
      const d=clamp(dt||0,0,.05);
      if(!c.paused&&!c.reduce){
        clock+=d*params.speed;
        ghost+=d;
        const tx=c.pointer.active?c.pointer.x:.52+Math.sin(ghost*.4)*.24;
        px+=(tx-px)*Math.min(1,d*4);
      }
      sh.u.uClock.value=clock;
      sh.u.uPtr.value.set(px,.5);
      sh.render(t);
    },
    stat:()=>`${params.palette} · 14 curtains`,
    destroy(){sh.r.dispose();sh.r.domElement.remove();scrim.remove();copy.remove()},
  };
}
