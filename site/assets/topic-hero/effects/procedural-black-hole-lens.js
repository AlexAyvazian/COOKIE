// Relativistic GLSL gravitational-lensing black hole shader with Doppler-beamed accretion disc, Einstein photon ring and starfield.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {clamp} from '../kit/dom.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'procedural-black-hole-lens',name:'Gravitational Lensing Black Hole',category:'three-js-examples',
  tech:['WebGL','GLSL','Three.js'],
  title:'Black Hole Gravitational Lens Shader (GLSL)',
  h1:'Procedural black hole gravitational lensing shader',
  description:'A real-time WebGL GLSL relativistic black hole with curved light rays, luminous Doppler-shifted accretion disc, photon ring and starfield.',
  intro:'Move your pointer to orbit a ray-bent black hole whose gravity curves light from the back of the glowing accretion disc right over the event horizon.',
  caption:{kicker:'Relativistic optics',title:'',text:''},
  stage:{caption:false,hint:'Move pointer to orbit the accretion disc and photon ring'},
  featured:true,
  tags:['black hole shader glsl','gravitational lensing webgl','interstellar black hole threejs','accretion disc shader webgl','raymarched black hole js','einstein ring glsl'],
  params:[
    {id:'palette',label:'Disc spectrum',type:'choice',value:'gargantua',options:[['gargantua','Solar gold'],['quasar','Blue quasar'],['crimson','Red giant']]},
    {id:'gravity',label:'Lens bend',type:'range',min:.4,max:2.2,step:.1,value:1.2},
    {id:'spin',label:'Disc orbit',type:'range',min:0,max:2.4,step:.1,value:1.0},
    {id:'bloom',label:'Photon glow',type:'range',min:.4,max:2.0,step:.1,value:1.15},
  ],
  variations:[
    {name:'Solar gold',note:'Iconic warm amber-white accretion vortex with razor-thin photon ring.',values:{palette:'gargantua',gravity:1.2,spin:1.0,bloom:1.15}},
    {name:'Blue quasar',note:'High-energy sapphire plasma disc spinning rapidly with heavy light bending.',values:{palette:'quasar',gravity:1.7,spin:1.9,bloom:1.45}},
    {name:'Red giant',note:'Deep crimson glowing dust ring with subtle gravitational warping.',values:{palette:'crimson',gravity:.85,spin:.6,bloom:.95}},
  ],
  limits:[
    'Geodesic ray stepping marches 76 curved steps per pixel; device pixel ratio is capped at 1.4 so high-DPI laptops and phones stay cool.',
    'Pushing Lens bend above 1.9 stretches the upper gravitational Einstein arc dramatically across the hero; 1.0–1.4 gives the cleanest astrophysical silhouette.',
    'Hero copy sits left-aligned behind a subtle dark scrim so the bright accretion ring never competes with white headline text.',
  ],
  how:[
    'For every screen pixel, the fragment shader traces a photon ray past the black hole at the origin, bending its velocity vector inward each step by an inverse-cube gravity force (<code>-1.5 * g / r³</code>) just like general-relativistic light deflection.',
    'Whenever the curved ray crosses the equatorial plane (<code>y = 0</code>) outside the event horizon, it accumulates swirling multi-octave plasma noise with Doppler brightening on the approaching side, plus a bright narrow Einstein photon ring right along the shadow edge.',
  ],
  uses:['Sci-fi, physics, space-tech and deep-tech product heroes','Interactive educational visualisations of general relativity','Showreel WebGL shader benchmarks and creative portfolios'],
  a11y:['Headline text stays real selectable HTML over the aria-hidden WebGL canvas.','Pause motion or prefers-reduced-motion freezes disc rotation and orbital camera drift cleanly.'],
  faq:[
    ['How does a GLSL shader bend light around a black hole?','Instead of marching a straight ray (ro + rd * t), integrate the ray position and direction in small steps, curving the ray direction toward the origin by a strength proportional to 1 / r^3. Rays passing above the black hole curve down and hit the back of the accretion disc.'],
    ['Why is one side of the accretion disc brighter?','Relativistic Doppler beaming boosts the brightness of plasma moving toward the camera and dims plasma receding away—approximated cleanly in GLSL from the cross product of radius and view direction.'],
  ],
  prompt:'Real-time WebGL GLSL gravitational-lensing black hole shader in Three.js. Integrate curved photon rays in 76 steps per pixel with inverse-cube deflection around an event horizon sphere. Accumulate swirling FBM accretion-disc plasma when rays cross the equatorial plane with relativistic Doppler brightening, add a razor-sharp photon ring and warped background starfield, and support pointer orbital tilt. Include Solar gold, Blue quasar and Red giant palettes plus Lens bend, Disc orbit and Photon glow controls.',
  related:['raymarched-liquid-metaballs','warp-speed-starfield','voronoi-caustics-surface','audio-reactive-terrain-grid'],
};

export const css=`
.fx-bh-scrim{position:absolute;inset:0;background:radial-gradient(circle at 22% 50%,rgba(2,3,8,.68),transparent 54%);pointer-events:none;z-index:1}
`;

const FRAG=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){
  vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1.,0.)),u.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),u.x),u.y);
}
float discNoise(vec2 p){
  float v=0.,a=.55;
  for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.08+vec2(1.7,3.3);a*=.5;}
  return v;
}
vec3 spectrum(float temp,float pal){
  if(pal>.5&&pal<1.5){
    // Blue quasar
    return mix(vec3(.08,.18,.68),mix(vec3(.25,.76,1.),vec3(.96,.99,1.),smoothstep(.45,1.,temp)),smoothstep(0.,.65,temp));
  }
  if(pal>1.5){
    // Red giant
    return mix(vec3(.45,.04,.04),mix(vec3(.96,.24,.12),vec3(1.,.86,.58),smoothstep(.45,1.,temp)),smoothstep(0.,.65,temp));
  }
  // Solar gold
  return mix(vec3(.52,.13,.02),mix(vec3(.98,.55,.12),vec3(1.,.96,.84),smoothstep(.45,1.,temp)),smoothstep(0.,.65,temp));
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);
  // Shift black hole slightly right on wide screens to balance left hero copy
  uv.x-=.16*clamp(uAspect-1.,0.,1.);

  float yaw=(uPtr.x-.5)*1.1;
  float pitch=.22+(uPtr.y-.5)*.55;
  vec3 ro=vec3(sin(yaw)*5.6,sin(pitch)*5.6,cos(yaw)*cos(pitch)*5.6);
  vec3 fwd=normalize(-ro);
  vec3 right=normalize(cross(fwd,vec3(0.,1.,0.)));
  vec3 up=cross(right,fwd);
  vec3 rd=normalize(fwd*1.55+right*uv.x+up*uv.y);

  vec3 p=ro,dir=rd;
  vec3 acc=vec3(0.);
  float minR=10.,escaped=1.;
  float dt=.18;

  for(int i=0;i<52;i++){
    float r=length(p);
    minR=min(minR,r);
    if(r<.72){escaped=0.;break;}
    if(r>14.)break;
    // Gravitational bending acceleration toward the singularity
    vec3 pull=-p*(uGrav*.48/(r*r*r+.02));
    vec3 nextDir=normalize(dir+pull*dt);
    vec3 nextP=p+nextDir*dt;

    // Accretion disc crossing at equatorial plane y = 0
    if(p.y*nextP.y<=0.&&r>.85&&r<4.2){
      float f=abs(p.y)/(abs(p.y)+abs(nextP.y)+1e-5);
      vec3 hit=mix(p,nextP,f);
      float hr=length(hit.xz);
      if(hr>.95&&hr<3.8){
        float ang=atan(hit.z,hit.x);
        float swirl=ang-uClock*(2.2/(hr+.4))+hr*2.4;
        float bands=discNoise(vec2(hr*2.8,swirl*1.35));
        float radial=smoothstep(.95,1.35,hr)*(1.-smoothstep(2.1,3.75,hr));
        // Relativistic Doppler beaming (left side brighter)
        vec3 tanDir=normalize(vec3(-hit.z,0.,hit.x));
        float doppler=clamp(.78+.55*dot(tanDir,-dir),.35,1.55);
        float density=radial*(.42+bands*.95)*doppler;
        float temp=clamp((1.-(hr-1.)/2.6)*.85+bands*.35,0.,1.);
        acc+=spectrum(temp,uPal)*density*.78;
      }
    }
    p=nextP;dir=nextDir;
  }

  // Razor-sharp Einstein photon ring right outside the shadow silhouette
  float photonRing=exp(-pow((minR-.84)/.075,2.))*uBloom*escaped;
  acc+=spectrum(.92,uPal)*photonRing*.95;

  // Background warped starfield
  vec3 bg=vec3(0.);
  if(escaped>.5){
    vec2 sp=vec2(atan(dir.z,dir.x),asin(clamp(dir.y,-1.,1.)))*42.;
    vec2 cell=floor(sp),f=fract(sp)-.5;
    float rnd=h21(cell);
    if(rnd>.965){
      float star=exp(-dot(f,f)*55.)*(rnd-.965)*28.;
      bg+=mix(vec3(.75,.86,1.),vec3(1.,.9,.75),fract(rnd*91.))*star;
    }
  }
  vec3 col=bg+acc*uBloom;
  col=col/(1.+col*.48);
  col=pow(clamp(col,0.,1.),vec3(.92));
  gl_FragColor=vec4(col,1.);
}
`;

export function create(stage,params){
  const sh=shaderStage(stage,FRAG,{
    uClock:{value:1.2},
    uPtr:{value:new THREE.Vector2(.54,.46)},
    uGrav:{value:params.gravity},
    uBloom:{value:params.bloom},
    uPal:{value:0},
  },{clear:'#030408',dpr:1.0});
  const scrim=document.createElement('div');
  scrim.className='fx-bh-scrim';
  stage.append(scrim);
  const copy=heroCopy(stage,{
    kicker:'Relativistic Optics · Cambridge',
    title:'Light bent by gravity.',
    text:'52-step geodesic ray-bending around an event horizon with Doppler-shifted plasma.',
    align:'left',
  });
  let clock=1.2,ghost=0,px=.54,py=.46;
  const apply=()=>{
    sh.u.uGrav.value=params.gravity;
    sh.u.uBloom.value=params.bloom;
    sh.u.uPal.value=params.palette==='quasar'?1:params.palette==='crimson'?2:0;
  };
  apply();
  return {
    set:apply,
    resize:sh.resize,
    frame(t,dt,c){
      const d=clamp(dt||0,0,.05);
      if(!c.paused&&!c.reduce){
        clock+=d*params.spin;
        ghost+=d;
        const tx=c.pointer.active?c.pointer.x:.52+Math.sin(ghost*.45)*.18;
        const ty=c.pointer.active?1-c.pointer.y:.46+Math.cos(ghost*.38)*.14;
        px+=(tx-px)*Math.min(1,d*5);
        py+=(ty-py)*Math.min(1,d*5);
      }
      sh.u.uClock.value=clock;
      sh.u.uPtr.value.set(px,py);
      sh.render(t);
    },
    stat:()=>`${params.palette} · g=${params.gravity.toFixed(1)}`,
    destroy(){sh.r.dispose();sh.r.domElement.remove();scrim.remove();copy.remove()},
  };
}
