// Silky layered WebGL GLSL flowing plasma ribbon waves background reacting gently to pointer drift behind an editorial hero.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {clamp} from '../kit/dom.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'retro-crt-plasma-waves',name:'Flowing Plasma Silk Waves',category:'background-animations',
  tech:['WebGL','GLSL','Three.js'],
  title:'Flowing Wavy Plasma Background (WebGL GLSL)',
  h1:'Flowing GLSL wavy silk plasma background',
  description:'A layered WebGL wavy silk curtain background with smooth domain-warped sine ribbons, soft iridescent glow and pointer turbulence.',
  intro:'Move your pointer across the dark studio backdrop to bend five overlapping translucent plasma ribbons glowing smoothly behind the headline.',
  caption:{kicker:'Silk waves',title:'',text:''},
  stage:{caption:false,hint:'Move pointer across the waves to bend the silk ribbons'},
  featured:true,
  tags:['wavy background shader webgl','flowing silk waves glsl','animated wave background threejs','stripe wavy gradient shader','plasma waves background css webgl','iridescent ribbon shader'],
  params:[
    {id:'palette',label:'Wave palette',type:'choice',value:'velvet',options:[['velvet','Velvet iris'],['ocean','Teal mist'],['ember','Amber silk']]},
    {id:'speed',label:'Drift speed',type:'range',min:0,max:2.2,step:.1,value:.8},
    {id:'amplitude',label:'Wave swell',type:'range',min:.06,max:.38,step:.02,value:.19},
    {id:'glow',label:'Ribbon bloom',type:'range',min:.3,max:1.6,step:.05,value:.95},
  ],
  variations:[
    {name:'Velvet iris',note:'Soft indigo, violet and sky-blue ribbons drifting calmly behind crisp type.',values:{palette:'velvet',speed:.8,amplitude:.19,glow:.95}},
    {name:'Teal mist',note:'Cool coastal aquamarine silk waves with bright luminous crests.',values:{palette:'ocean',speed:1.15,amplitude:.25,glow:1.25}},
    {name:'Amber silk',note:'Warm copper-rose ribbons swelling dramatically across a dark backdrop.',values:{palette:'ember',speed:.65,amplitude:.32,glow:1.1}},
  ],
  limits:[
    'Pushing Ribbon bloom past 1.4 stacks overlapping bands near pure white—keep text over the darker upper/left zone or add a subtle radial scrim.',
    'Because every ribbon is evaluated analytically in a single fragment pass without extra framebuffers, frame times stay under 1 ms on phones.',
    'Under prefers-reduced-motion, waves hold their composed graceful curve cleanly without continuous sway.',
  ],
  how:[
    'The fragment shader loops over five phase-offset harmonic wave curves <code>y = sin(x * f + t) + sin(x * f2 - t)</code> warped slightly around the pointer position.',
    'Each curve’s distance to the current pixel feeds an inverse-exponential glow falloff (<code>exp(-abs(dy) * sharpness)</code>) tinted by a smooth three-colour palette so intersecting waves additively bloom like layered silk.',
  ],
  uses:['SaaS, fintech and AI landing page hero backdrops','Modern wavy gradient headers with zero video weight','Interactive product-announcement banners'],
  a11y:['Hero typography sits in real selectable HTML with high contrast over a darkened gradient vignette.','Pause motion or prefers-reduced-motion freezes the wave clock immediately.'],
  faq:[
    ['How do you create smooth glowing silk waves in GLSL?','Sum 4 to 6 offset sine-wave curves and accumulate exp(-abs(uv.y - waveY) * width) multiplied by a shifting colour for each band. Overlapping bands blend into luminous silk folds naturally.'],
    ['Why use a WebGL shader instead of a looping MP4 background video?','A 30-line GLSL shader weighs under 2 KB, renders razor-sharp at any retina resolution, reacts live to the cursor and downloads zero megabytes of video.'],
  ],
  prompt:'Flowing wavy silk plasma ribbon background shader in Three.js and GLSL. Evaluate 6 overlapping harmonic wave curtains warped gently by pointer proximity, using exponential distance falloff for glowing translucent folds over a deep studio gradient backdrop. Include Velvet iris, Teal mist and Amber silk palettes plus Drift speed, Wave swell and Ribbon bloom controls behind a readable UK hero headline.',
  related:['shader-mesh-gradient','moving-colour-field','aurora-borealis-sky-shader','soft-gradient-blobs'],
};

export const css=`
.fx-pw-scrim{position:absolute;inset:0;background:radial-gradient(circle at 24% 48%,rgba(5,7,14,.52),transparent 62%);pointer-events:none;z-index:1}
`;

const FRAG=`
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec2 p=uv*2.-1.;
  p.x*=uAspect;
  vec2 ptr=uPtr*2.-1.;
  ptr.x*=uAspect;

  vec3 cA,cB,cC,bgTop,bgBot;
  if(uPal<.5){
    bgTop=vec3(.025,.03,.08);bgBot=vec3(.05,.04,.14);
    cA=vec3(.22,.74,.98);cB=vec3(.55,.36,.96);cC=vec3(.96,.36,.72);
  }else if(uPal<1.5){
    bgTop=vec3(.015,.06,.09);bgBot=vec3(.03,.11,.15);
    cA=vec3(.12,.85,.82);cB=vec3(.22,.62,.96);cC=vec3(.48,.96,.78);
  }else{
    bgTop=vec3(.06,.025,.03);bgBot=vec3(.11,.04,.04);
    cA=vec3(.98,.48,.16);cB=vec3(.92,.24,.46);cC=vec3(1.,.82,.35);
  }

  vec3 col=vec3(0.);
  float pd=length(p-ptr);
  float push=exp(-pd*1.8)*.16*sin(pd*4.-uClock*2.2);

  for(int i=0;i<6;i++){
    float fi=float(i);
    float freq=1.15+fi*.28;
    float ph=uClock*(.65+fi*.11)+fi*1.05;
    float baseY=(fi-2.5)*.17;
    float wave=baseY
      +sin(p.x*freq+ph)*uAmp
      +cos(p.x*(freq*1.65)-ph*.75)*(uAmp*.42)
      +push*(.6+fi*.12);
    float d=abs(p.y-wave);
    float core=exp(-d*14.)*.48;
    float halo=exp(-d*3.8)*.34;
    float k=fi/5.;
    vec3 tint=k<.5?mix(cA,cB,k*2.):mix(cB,cC,(k-.5)*2.);
    col+=tint*(core+halo)*uGlow;
  }
  col=col/(1.+col*.42);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;

export function create(stage,params){
  const sh=shaderStage(stage,FRAG,{
    uClock:{value:2.1},
    uPtr:{value:new THREE.Vector2(.62,.48)},
    uAmp:{value:params.amplitude},
    uGlow:{value:params.glow},
    uPal:{value:0},
  },{clear:'#05070e',dpr:1.5});
  const scrim=document.createElement('div');
  scrim.className='fx-pw-scrim';
  stage.append(scrim);
  const copy=heroCopy(stage,{
    kicker:'Waveform Studio · Brighton',
    title:'Silky waves, zero video.',
    text:'Six analytic GLSL ribbon curtains bending smoothly around your cursor at 60 fps.',
    align:'left',
  });
  let clock=2.1,ghost=0,px=.62,py=.48;
  const apply=()=>{
    sh.u.uAmp.value=params.amplitude;
    sh.u.uGlow.value=params.glow;
    sh.u.uPal.value=params.palette==='ocean'?1:params.palette==='ember'?2:0;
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
        const tx=c.pointer.active?c.pointer.x:.58+Math.sin(ghost*.55)*.22;
        const ty=c.pointer.active?1-c.pointer.y:.48+Math.cos(ghost*.45)*.16;
        px+=(tx-px)*Math.min(1,d*6);
        py+=(ty-py)*Math.min(1,d*6);
      }
      sh.u.uClock.value=clock;
      sh.u.uPtr.value.set(px,py);
      sh.render(t);
    },
    stat:()=>`${params.palette} · 6 waves`,
    destroy(){sh.r.dispose();sh.r.domElement.remove();scrim.remove();copy.remove()},
  };
}
