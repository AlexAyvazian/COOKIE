// Moving colour field: domain-warped noise painted with a gradient ramp, like slow ink or marble.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'moving-colour-field',name:'Flowing Liquid Background',category:'background-animations',
  tech:['WebGL','GLSL','Three.js'],
  title:'Flowing Liquid Background Shader',
  h1:'Flowing liquid background (domain-warped noise)',
  description:'Slow liquid colour like marbled ink or oil on water, made from warped noise mapped to your palette. One shader, GPU-cheap. Set palette, scale and flow.',
  intro:'Colour that flows like marbled paper or oil on water: bands curl and fold around each other, always changing, never repeating.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false},
  tags:['liquid background','marble shader','flowing background animation','domain warping','fluid gradient background','ink animation background'],
  params:[
    {id:'palette',label:'Palette',type:'choice',value:'marble',options:[['marble','Marble'],['lava','Lava'],['ocean','Ocean'],['mono','Ink']]},
    {id:'scale',label:'Scale',type:'range',min:.3,max:4,step:.05,value:1.4},
    {id:'warp',label:'Warp',type:'range',min:0,max:6,step:.1,value:3.5},
    {id:'speed',label:'Flow',type:'range',min:0,max:2,step:.02,value:.35},
    {id:'bands',label:'Band contrast',type:'range',min:.5,max:6,step:.1,value:2},
  ],
  variations:[
    {name:'Marble',note:'Paper marbling in teal and gold.',values:{palette:'marble',scale:1.4,warp:3.5,speed:.35,bands:2}},
    {name:'Lava',note:'Hot, thick, slow.',values:{palette:'lava',scale:.9,warp:2.4,speed:.25,bands:1.2}},
    {name:'Ink',note:'Black ink in water, tight bands.',values:{palette:'mono',scale:2.2,warp:5,speed:.5,bands:5}},
  ],
  limits:[
    'Warp above about 5 creates fine noisy detail that shimmers on small screens.',
    'Busy backgrounds fight with text; keep headlines large and add a scrim if needed.',
    'Each pixel runs about 15 noise lookups; the demo caps resolution for phones.',
  ],
  how:[
    'This is domain warping: noise is used to offset the input of more noise, twice (f(p + f(p + f(p)))). The result is swirling, organic structure that no plain noise has. Time is fed into the inner layers so it flows.',
    'The final value is turned into colour with a cosine palette (a + b·cos(2π(c·t + d))), which gives smooth multi-colour ramps from four vectors. Band contrast multiplies the value before the palette lookup.',
  ],
  uses:['Art, music and wellness brands','Portfolio and studio heroes','Ambient backgrounds behind forms'],
  a11y:['Decorative, aria-hidden.','Pause motion freezes the flow.'],
  faq:[
    ['What is domain warping?','Feeding noise into the coordinates of other noise. It creates folded, fluid patterns, as described by Inigo Quilez.'],
    ['What is a cosine palette?','A formula, colour = a + b·cos(2π(c·t + d)), that maps a number to a smooth gradient with four vectors of parameters.'],
  ],
  prompt:'A full-screen domain-warped fbm shader (q = fbm(p + t), r = fbm(p + 4q + t), value = fbm(p + 4r)) mapped through a cosine palette (marble/lava/ocean/ink presets) with a band-contrast multiplier; scale, warp, flow speed configurable; headline overlay.',
  related:['shader-mesh-gradient','soft-gradient-blobs','noise-texture','light-rays'],
};

const P={marble:[[.55,.5,.45],[.35,.3,.3],[1,1,1],[.0,.15,.3]],lava:[[.5,.2,.1],[.5,.3,.1],[.8,.6,.4],[0,.1,.2]],ocean:[[.2,.4,.5],[.3,.3,.4],[1,1,1],[.4,.5,.6]],mono:[[.5,.5,.5],[.5,.5,.5],[1,1,1],[0,0,0]]};
const FRAG=`void main(){vec2 p=(vUv-.5)*vec2(uAspect,1.)*uScale*2.;float t=uTime;
 vec2 q=vec2(fbm(p+vec2(0.,t*.2)),fbm(p+vec2(5.2,1.3)-t*.15));vec2 r=vec2(fbm(p+uWarp*q+vec2(1.7,9.2)+t*.1),fbm(p+uWarp*q+vec2(8.3,2.8)-t*.12));
 float v=fbm(p+uWarp*r);float k=v*uBands+length(q)*.4;vec3 col=uPa+uPb*cos(6.28318*(uPc*k+uPd));col*=.75+.5*v;col=max(col-vec3(.25),0.)*1.8;col*=1.-smoothstep(.27,.69,length((vUv-.5)*vec2(1.,1.2)));gl_FragColor=vec4(col,1.);}`;

export function create(stage,params){
  const V=a=>new THREE.Vector3(...a);
  const s=shaderStage(stage,FRAG,{uScale:{value:1.4},uWarp:{value:3.5},uBands:{value:2},uPa:{value:V([0,0,0])},uPb:{value:V([0,0,0])},uPc:{value:V([0,0,0])},uPd:{value:V([0,0,0])}},{dpr:1.25});
  heroCopy(stage,{kicker:'Atelier',title:'Every print is one of a kind.',text:'Domain-warped noise, painted with a palette, behind real text.'});
  let clock=0;const apply=()=>{const p=P[params.palette];['uPa','uPb','uPc','uPd'].forEach((k,i)=>s.u[k].value.set(...p[i]));s.u.uScale.value=params.scale;s.u.uWarp.value=params.warp;s.u.uBands.value=params.bands};apply();
  return {set:apply,frame(t,dt){clock+=dt*params.speed;s.render(clock+3)},stat:()=>params.palette,destroy(){s.r.dispose()}};
}
