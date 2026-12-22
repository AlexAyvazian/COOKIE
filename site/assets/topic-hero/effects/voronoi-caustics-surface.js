// Dual-layer animated GLSL Voronoi underwater optical caustics with RGB chromatic splitting and interactive pointer ripples.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {clamp} from '../kit/dom.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'voronoi-caustics-surface',name:'Voronoi Optical Caustics',category:'background-animations',
  tech:['WebGL','GLSL','Three.js'],
  title:'Water Caustics GLSL Shader (WebGL)',
  h1:'Animated Voronoi water caustics shader with RGB dispersion',
  description:'A dual-layer GLSL Worley/Voronoi underwater caustics background with chromatic spectral fringes and interactive pointer ripples.',
  intro:'Move your pointer across the water surface to send optical interference ripples through animated RGB caustics rendered on the GPU.',
  caption:{kicker:'Marine acoustics',title:'',text:''},
  stage:{caption:false,hint:'Move across the water to bend the caustic filaments'},
  featured:true,
  tags:['water caustics shader glsl','voronoi caustics webgl','underwater light effect css webgl','worley noise caustics threejs','chromatic water shader','ocean background webgl'],
  params:[
    {id:'mood',label:'Water palette',type:'choice',value:'cove',options:[['cove','Cornish cove'],['pool','Sunlit pool'],['deep','Deep sea']]},
    {id:'scale',label:'Cell scale',type:'range',min:2.5,max:10,step:.5,value:5},
    {id:'speed',label:'Current speed',type:'range',min:0,max:2.2,step:.1,value:.85},
    {id:'dispersion',label:'RGB splitting',type:'range',min:0,max:1.5,step:.05,value:.65},
    {id:'intensity',label:'Caustic glow',type:'range',min:.4,max:2.2,step:.1,value:1.25},
  ],
  variations:[
    {name:'Cornish cove',note:'Deep Atlantic teal with sunlit turquoise filaments and gentle current.',values:{mood:'cove',scale:5,speed:.85,dispersion:.65,intensity:1.25}},
    {name:'Sunlit pool',note:'Crisp Mediterranean cyan tile shimmer with bright high-contrast refraction.',values:{mood:'pool',scale:6.5,speed:1.15,dispersion:.45,intensity:1.65}},
    {name:'Bioluminescent',note:'Midnight indigo ocean lit by vivid electric-violet spectral ridges.',values:{mood:'deep',scale:4,speed:.6,dispersion:1.35,intensity:1.45}},
  ],
  limits:[
    'Each pixel evaluates a 3×3 Worley neighbourhood across two layers for three RGB offsets; keep Cell scale below 9 on older phones to avoid shimmering aliasing.',
    'Setting Caustic glow past 1.9 blows bright cyan filaments to white, which can compete with white hero headlines unless a soft dark scrim sits behind the text.',
    'Real physical caustics require photon mapping or raytraced wave heightfields; dual-layer Voronoi approximates the look at a fraction of the GPU budget.',
  ],
  how:[
    'For every pixel, the fragment shader evaluates a <strong>Voronoi (Worley) cellular distance field</strong> twice—drifting in opposite directions and slightly rotated—and tracks the difference between the closest and second-closest feature points to isolate crisp bright ridges.',
    'Offsetting the UV sample by a small radial vector for red, green and blue produces realistic underwater chromatic dispersion, while a damped circular wave centred on the pointer warps the coordinates like a real ripple.',
  ],
  uses:['Coastal hospitality, marine research and travel heroes','Spa, wellness and architectural water-feature sites','Atmospheric ambient backgrounds with low bandwidth'],
  a11y:['A subtle vignette scrim maintains WCAG AA text contrast over the brightest sunlit caustic bands.','Pause motion or prefers-reduced-motion freezes current drift and pointer ripples.'],
  faq:[
    ['How do you make realistic water caustics in a GLSL shader?','Evaluate two overlapping animated Worley/Voronoi cellular grids and invert or raise the cell-edge distance to a high power (pow(edge, 4.0)) so bright webs form where waves focus sunlight.'],
    ['Why do underwater caustics have rainbow edges?','Water refracts red, green and blue wavelengths at slightly different angles. Sampling the caustic function three times with tiny UV offsets reproduces this dispersion cheaply.'],
  ],
  prompt:'Animated GLSL Voronoi water caustics WebGL shader in Three.js. Combine two counter-drifting animated Worley 3x3 cellular noise layers to create luminous focused caustic filaments, sample R/G/B with offset UVs for optical chromatic dispersion, and distort coordinates with an interactive pointer ripple wave. Include Cornish cove, Sunlit pool and Bioluminescent palettes plus Cell scale, Current speed, RGB splitting and Caustic glow controls behind a readable UK hero headline.',
  related:['webgl-water-ripple','2d-fluid-ink-simulation','light-rays','shader-mesh-gradient'],
};

export const css=`
.fx-vc-scrim{position:absolute;inset:0;background:radial-gradient(circle at 24% 50%,rgba(2,10,18,.58),transparent 62%);pointer-events:none;z-index:1}
`;

const FRAG=`
vec2 hash2(vec2 p){
  p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
  return fract(sin(p)*43758.5453);
}
float voronoiEdge(vec2 x,float t){
  vec2 n=floor(x),f=fract(x);
  float md1=8.,md2=8.;
  for(int j=-1;j<=1;j++){
    for(int i=-1;i<=1;i++){
      vec2 g=vec2(float(i),float(j));
      vec2 o=hash2(n+g);
      o=.5+.44*sin(t+6.2831*o);
      vec2 r=g+o-f;
      float d=dot(r,r);
      if(d<md1){md2=md1;md1=d;}
      else if(d<md2){md2=d;}
    }
  }
  float edge=sqrt(md2)-sqrt(md1);
  return smoothstep(.26,.0,edge);
}
float caustic(vec2 uv,float t){
  float c1=voronoiEdge(uv*uScale+vec2(t*.18,-t*.12),t*1.15);
  mat2 rot=mat2(.82,-.57,.57,.82);
  float c2=voronoiEdge(rot*uv*uScale*1.18+vec2(-t*.14,t*.16),t*.92+2.1);
  return pow(clamp(c1*.62+c2*.68,0.,1.),1.85);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=(uv-.5)*vec2(uAspect,1.);
  vec2 ptr=(uPtr-.5)*vec2(uAspect,1.);
  float pd=length(p-ptr);
  float ripple=sin(pd*28.-uClock*6.)*exp(-pd*3.4)*.032;
  vec2 dir=normalize(p-ptr+vec2(1e-4));
  vec2 wp=p+dir*ripple;

  float disp=uDisp*.016;
  float rC=caustic(wp+vec2(disp,disp*.5),uClock);
  float gC=caustic(wp,uClock);
  float bC=caustic(wp-vec2(disp,disp*.5),uClock);
  vec3 web=vec3(rC,gC,bC)*uInt;

  vec3 deepBg,midBg,tint;
  if(uMood<.5){
    // Cornish cove
    deepBg=vec3(.015,.085,.14);midBg=vec3(.03,.24,.34);tint=vec3(.45,.95,1.);
  }else if(uMood<1.5){
    // Sunlit pool
    deepBg=vec3(.02,.19,.34);midBg=vec3(.07,.48,.66);tint=vec3(.78,1.,1.);
  }else{
    // Bioluminescent deep
    deepBg=vec3(.02,.02,.08);midBg=vec3(.06,.09,.26);tint=vec3(.42,.82,1.);
    web*=vec3(.85,.95,1.35);
  }
  float grad=smoothstep(-.65,.65,p.y*.8-p.x*.25);
  vec3 bg=vec3(0.);
  // Subtle caustic shimmer & pointer highlight
  vec3 col=bg+web*tint*.78+vec3(.25,.65,.85)*exp(-pd*4.5)*.18;
  // Gentle vignette for hero legibility
  col*=1.-dot(p*.42,p*.42)*.35;
  col=col/(1.+col*.28);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;

export function create(stage,params){
  const sh=shaderStage(stage,FRAG,{
    uClock:{value:2.2},
    uPtr:{value:new THREE.Vector2(.64,.48)},
    uScale:{value:params.scale},
    uDisp:{value:params.dispersion},
    uInt:{value:params.intensity},
    uMood:{value:0},
  },{clear:'#041420',dpr:1.5});
  const scrim=document.createElement('div');
  scrim.className='fx-vc-scrim';
  stage.append(scrim);
  const copy=heroCopy(stage,{
    kicker:'Falmouth Marine Station',
    title:'Light bent through moving water.',
    text:'Dual-layer Worley Voronoi caustics with spectral RGB splitting and pointer wave ripples.',
    align:'left',
  });
  let clock=2.2,ghost=0,px=.64,py=.48;
  const apply=()=>{
    sh.u.uScale.value=params.scale;
    sh.u.uDisp.value=params.dispersion;
    sh.u.uInt.value=params.intensity;
    sh.u.uMood.value=params.mood==='pool'?1:params.mood==='deep'?2:0;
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
        const tx=c.pointer.active?c.pointer.x:.62+Math.sin(ghost*.65)*.22;
        const ty=c.pointer.active?1-c.pointer.y:.50+Math.cos(ghost*.52)*.18;
        px+=(tx-px)*Math.min(1,d*6);
        py+=(ty-py)*Math.min(1,d*6);
      }
      sh.u.uClock.value=clock;
      sh.u.uPtr.value.set(px,py);
      sh.render(t);
    },
    stat:()=>`${params.mood} · scale ${params.scale}`,
    destroy(){sh.r.dispose();sh.r.domElement.remove();scrim.remove();copy.remove()},
  };
}
