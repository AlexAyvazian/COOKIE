// Mesh gradient: soft colour points drift and blend into a living gradient, with grain.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'shader-mesh-gradient',name:'Animated Mesh Gradient',category:'background-animations',featured:true,
  tech:['WebGL','GLSL','Three.js'],
  title:'Animated Mesh Gradient Background (WebGL)',
  h1:'Animated mesh gradient background',
  description:'A living mesh gradient: four colour points drift and swirl into each other with film grain, rendered by one small shader. Pick colours, flow and grain.',
  intro:'The modern hero background: soft colour fields that slowly wander and fold into one another, with fine grain so the gradient never bands.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false},
  tags:['mesh gradient','animated gradient background','gradient shader','stripe gradient animation','webgl gradient background','moving gradient css'],
  params:[
    {id:'c1',label:'Colour 1',type:'color',value:'#ff6a3d'},
    {id:'c2',label:'Colour 2',type:'color',value:'#7c3aed'},
    {id:'c3',label:'Colour 3',type:'color',value:'#06b6d4'},
    {id:'c4',label:'Colour 4',type:'color',value:'#fde68a'},
    {id:'speed',label:'Flow speed',type:'range',min:0,max:2,step:.02,value:.4},
    {id:'swirl',label:'Swirl',type:'range',min:0,max:3,step:.05,value:1.2},
    {id:'grain',label:'Grain',type:'range',min:0,max:.2,step:.005,value:.06},
  ],
  variations:[
    {name:'Sunrise',note:'Warm, slow, light grain.',values:{c1:'#ff6a3d',c2:'#7c3aed',c3:'#06b6d4',c4:'#fde68a',speed:.4,swirl:1.2,grain:.06}},
    {name:'Lagoon',note:'Cool blues and greens.',values:{c1:'#0ea5e9',c2:'#14b8a6',c3:'#1e3a8a',c4:'#a7f3d0',speed:.3,swirl:.8,grain:.04}},
    {name:'Acid',note:'Loud colours, strong swirl.',values:{c1:'#a3e635',c2:'#ec4899',c3:'#facc15',c4:'#6366f1',speed:1.1,swirl:2.6,grain:.12}},
  ],
  limits:[
    'Swirl above about 2.5 tears the colour fields into streaks.',
    'Without grain, smooth gradients show banding on 8-bit screens; keep at least 0.02.',
    'Headline contrast changes as colours move; test your text against every colour, or add a scrim.',
  ],
  how:[
    'Four colour points move on slow Lissajous paths. For each pixel, the shader weights the four colours by inverse distance to each point (closer = stronger) and normalises, which gives soft, mesh-like blending with no hard edges.',
    'Before weighting, the pixel’s position is twisted by low-frequency noise (the swirl), so the fields fold into each other. A hash-based grain is added last to hide 8-bit banding.',
  ],
  uses:['SaaS and AI product heroes','App onboarding screens','Event and conference sites'],
  a11y:['Decorative canvas, aria-hidden; the headline is real text.','Pause motion freezes the flow.'],
  faq:[
    ['How do I make an animated mesh gradient?','Use a fragment shader that blends a few colours weighted by each pixel’s distance to moving points, plus noise distortion. CSS alone can only layer radial gradients.'],
    ['Can I do a mesh gradient in CSS?','Approximately: stack 3–4 radial-gradients and animate their positions. It is lighter but less fluid.'],
  ],
  prompt:'A full-screen WebGL mesh gradient: four colour points on slow Lissajous paths; each pixel’s colour = inverse-distance-weighted blend of the four colours after warping the UV with low-frequency fbm noise (swirl), plus hash grain to prevent banding. Colours, speed, swirl and grain uniforms; a headline over it.',
  related:['soft-gradient-blobs','moving-colour-field','aurora-headline','light-rays'],
};

const FRAG=`void main(){vec2 uv=vUv;vec2 p=uv*vec2(uAspect,1.);float t=uTime;
 vec2 w=vec2(fbm(p*1.3+t*.1),fbm(p*1.3-t*.1+3.1))-.5;p+=w*uSwirl;
 vec2 a=vec2(uAspect*(.5+.38*sin(t*.31)),.5+.36*cos(t*.27));vec2 b=vec2(uAspect*(.5+.4*cos(t*.23+1.)),.5+.38*sin(t*.35+2.));
 vec2 c=vec2(uAspect*(.5+.35*sin(t*.19+4.)),.5+.4*sin(t*.29+1.));vec2 d=vec2(uAspect*(.5+.42*cos(t*.33+3.)),.5+.33*cos(t*.21+5.));
 float wa=1./pow(distance(p,a)+.05,2.),wb=1./pow(distance(p,b)+.05,2.),wc=1./pow(distance(p,c)+.05,2.),wd=1./pow(distance(p,d)+.05,2.);
 vec3 col=(uC1*wa+uC2*wb+uC3*wc+uC4*wd)/(wa+wb+wc+wd);col+=(hash(uv*uRes+fract(t))-.5)*uGrain;gl_FragColor=vec4(col,1.);}`;

export function create(stage,params){
  const C=k=>new THREE.Color(params[k]);
  const s=shaderStage(stage,FRAG,{uC1:{value:C('c1')},uC2:{value:C('c2')},uC3:{value:C('c3')},uC4:{value:C('c4')},uSwirl:{value:1.2},uGrain:{value:.06}});
  heroCopy(stage,{kicker:'Northlight',title:'Ideas, in full colour.',text:'A shader blends four drifting colours behind real HTML text.'});
  let clock=0;const apply=()=>{['c1','c2','c3','c4'].forEach((k,i)=>s.u['uC'+(i+1)].value.set(params[k]));s.u.uSwirl.value=params.swirl;s.u.uGrain.value=params.grain};apply();
  return {set:apply,frame(t,dt,c){clock+=dt*params.speed;s.render(clock+10)},stat:()=>'1 shader',destroy(){s.r.dispose()}};
}
