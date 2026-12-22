// Floating 3D particles: a deep field of glowing motes with depth-of-field blur and pointer parallax.
import {THREE,renderer,fit} from '../kit/three-kit.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'floating-3d-particles',name:'Floating 3D Particles Background',category:'three-js-examples',
  tech:['Three.js','WebGL','GLSL'],
  title:'Floating 3D Particles with Depth of Field',
  h1:'Floating 3D particles with depth of field',
  description:'A deep field of glowing motes drifting in 3D, soft and large when near, sharp at the focus distance, with pointer parallax. Dust, fireflies or snow.',
  intro:'Thousands of tiny lights hang in the air at different depths. The ones at the focal plane are crisp; nearer and farther ones bloom into soft discs, like a photo at night.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false,hint:'Move to shift your viewpoint'},
  tags:['floating particles background','3d particles three js','bokeh effect webgl','depth of field particles','fireflies animation','dust particles background'],
  params:[
    {id:'count',label:'Particles',type:'range',min:200,max:20000,step:100,value:4000},
    {id:'focus',label:'Focus distance',type:'range',min:1,max:20,step:.1,value:6},
    {id:'blur',label:'Bokeh size',type:'range',min:0,max:40,step:.5,value:14},
    {id:'drift',label:'Drift',type:'range',min:0,max:2,step:.02,value:.4},
    {id:'mode',label:'Mood',type:'choice',value:'dust',options:[['dust','Golden dust'],['fireflies','Fireflies'],['snow','Snow']]},
  ],
  variations:[
    {name:'Golden dust',note:'Warm motes, mid focus.',values:{count:4000,focus:6,blur:14,drift:.4,mode:'dust'}},
    {name:'Fireflies',note:'Few, blinking, green.',values:{count:600,focus:4,blur:20,drift:.8,mode:'fireflies'}},
    {name:'Snow',note:'Many, falling, cold.',values:{count:12000,focus:8,blur:8,drift:1.2,mode:'snow'}},
  ],
  limits:[
    'Large bokeh sizes overdraw heavily: 20,000 big soft points can slow phones; the demo halves count on small screens.',
    'This fakes depth of field per point (size and softness by distance); it is not a camera post-process.',
    'Additive glow washes out on light backgrounds; designed for dark sections.',
  ],
  how:[
    'Points are scattered through a deep box. In the vertex shader each point drifts with sine motion (or falls, for snow), and its screen size grows with its distance from the focus plane: |depth − focus| × bokeh. The fragment shader makes in-focus points sharp and out-of-focus ones soft, dimmer discs.',
    'Additive blending makes overlapping bokeh glow. The camera shifts slightly with the pointer, so near points move more than far ones: parallax that sells the depth.',
  ],
  uses:['Atmospheric hero backgrounds','Luxury, perfume and jewellery sites','Winter and festive campaigns'],
  a11y:['Decorative canvas; headline is HTML.','Pause motion freezes drift.'],
  faq:[
    ['How do I make bokeh particles in Three.js?','Use Points with a ShaderMaterial; set gl_PointSize from distance to a focus plane and soften the disc edge in the fragment shader by the same amount.'],
    ['How many particles can WebGL draw?','Hundreds of thousands of small points; with large soft points the limit is fill rate, so keep sizes and counts moderate.'],
  ],
  prompt:'A Three.js Points field in a deep box: vertex shader drift (sine wander, or falling for snow), gl_PointSize = base + |viewDepth − focus|·bokeh, varying blur amount; fragment shader disc with softness by blur and dimming; additive blending; pointer parallax on the camera; moods dust/fireflies (blink)/snow. Count, focus, bokeh, drift and mood configurable; headline overlay.',
  related:['interactive-3d-globe','interactive-particle-field','particle-logo','shooting-star-scene'],
};

const VERT=`uniform float uT,uFocus,uBlur,uDrift,uSnow,uPx;attribute float aR;varying float vB;varying float vR;
void main(){vec3 p=position;p.x+=sin(uT*.3*uDrift+aR*40.)*.4*uDrift;p.y+=cos(uT*.25*uDrift+aR*31.)*.3*uDrift;if(uSnow>.5){p.y=mod(p.y-uT*uDrift*(.6+aR),20.)-10.;}
 vec4 mv=modelViewMatrix*vec4(p,1.);float d=-mv.z;float b=abs(d-uFocus)/uFocus;vB=clamp(b,0.,1.);vR=aR;gl_PointSize=(2.+b*uBlur*(1.+aR))*uPx;gl_Position=projectionMatrix*mv;}`;
const FRAG=`uniform vec3 uCol;uniform float uT,uBlink;varying float vB;varying float vR;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float edge=mix(.05,.9,vB);float a=smoothstep(1.,1.-edge,d)*mix(1.,.25,vB);
 if(uBlink>.5)a*=pow(max(0.,sin(uT*1.3+vR*60.)),6.)*1.5+.05;gl_FragColor=vec4(uCol*a,a);}`;
const M={dust:['#fcd9a0',0,0,'#0c0805'],fireflies:['#bef264',0,1,'#030a05'],snow:['#e0f2fe',1,0,'#0b1220']};

export function create(stage,params){
  const r=renderer(stage,{clear:'#0c0805',tone:false});const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(50,1,.1,100);cam.position.z=0;
  const u={uT:{value:0},uFocus:{value:6},uBlur:{value:14},uDrift:{value:.4},uSnow:{value:0},uBlink:{value:0},uPx:{value:1},uCol:{value:new THREE.Color()}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});let pts=null;
  const build=()=>{if(pts){scene.remove(pts);pts.geometry.dispose()}const n=Math.round(params.count*(stage.clientWidth<700?.5:1)),pos=new Float32Array(n*3),rr=new Float32Array(n);
    for(let i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*24;pos[i*3+1]=(Math.random()-.5)*20;pos[i*3+2]=-1-Math.random()*24;rr[i]=Math.random()}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aR',new THREE.BufferAttribute(rr,1));pts=new THREE.Points(g,mat);scene.add(pts)};
  heroCopy(stage,{kicker:'Maison Aurel',title:'Evening, bottled.',text:'Thousands of points with per-point depth of field.'});
  let clock=0,px=0,py=0;
  const apply=(id)=>{const m=M[params.mode];u.uCol.value.set(m[0]);u.uSnow.value=m[1];u.uBlink.value=m[2];r.setClearColor('#000000');u.uFocus.value=params.focus;u.uBlur.value=params.blur;u.uDrift.value=params.drift;if(id==null||id==='count')build()};apply();
  return {set:apply,frame(t,dt,c){fit(r,cam,stage);u.uPx.value=r.getPixelRatio()*(r.__h/800);if(!c.paused)clock+=dt;u.uT.value=clock;
      const tx=c.pointer.active?(c.pointer.x-.5)*1.4:Math.sin(clock*.2)*.4,ty=c.pointer.active?-(c.pointer.y-.5)*1:Math.cos(clock*.17)*.25;px+=(tx-px)*.04;py+=(ty-py)*.04;cam.position.set(px,py,0);cam.lookAt(px*.3,py*.3,-10);r.render(scene,cam)},
    stat:()=>(pts.geometry.attributes.position.count/1000).toFixed(1)+'k points',destroy(){r.dispose();mat.dispose();pts?.geometry.dispose()}};
}
