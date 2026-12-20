// Sculptural blob: an iridescent liquid form with fresnel rim light that bulges toward the pointer.
import {THREE,renderer,fit} from '../kit/three-kit.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'sculptural-3d-blob',name:'3D Blob Animation',category:'three-js-examples',
  tech:['Three.js','WebGL','GLSL'],
  title:'3D Blob Animation: Iridescent Liquid Shape',
  h1:'3D blob animation (iridescent liquid shape)',
  description:'A soft liquid 3D blob with an oil-slick iridescent sheen and rim light that wobbles on its own and bulges toward your pointer. One custom Three.js shader.',
  intro:'A drop of something precious floating in space: its surface wobbles like liquid, its colour shifts like a soap bubble, and it leans towards your pointer as if curious.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false,hint:'Move the pointer near the blob'},
  tags:['3d blob animation','three js blob','iridescent shader','liquid blob webgl','organic shape animation','fresnel shader'],
  params:[
    {id:'wobble',label:'Wobble',type:'range',min:0,max:.8,step:.01,value:.2},
    {id:'freq',label:'Wobble detail',type:'range',min:.5,max:5,step:.05,value:1.2},
    {id:'speed',label:'Speed',type:'range',min:0,max:2,step:.02,value:.5},
    {id:'pull',label:'Pointer pull',type:'range',min:0,max:1.5,step:.02,value:.6},
    {id:'palette',label:'Sheen',type:'choice',value:'oil',options:[['oil','Oil slick'],['pearl','Pearl'],['lava','Lava']]},
  ],
  variations:[
    {name:'Oil slick',note:'Rainbow sheen, gentle wobble.',values:{wobble:.2,freq:1.2,speed:.5,pull:.6,palette:'oil'}},
    {name:'Pearl',note:'Soft white, slow.',values:{wobble:.15,freq:1,speed:.25,pull:.4,palette:'pearl'}},
    {name:'Lava',note:'Hot, lumpy, fast.',values:{wobble:.6,freq:3,speed:1.2,pull:1.2,palette:'lava'}},
  ],
  limits:[
    'High wobble with high detail can fold the surface through itself (visible creases).',
    'The look is a custom shader, not a physical material; it ignores scene lights by design.',
    'On small screens the blob fills most of the stage; text overlays need contrast.',
  ],
  how:[
    'A finely subdivided sphere is displaced along its normals by 3D noise that drifts over time. A Gaussian bump around the pointer direction pulls the surface towards it. Normals are recomputed by sampling the displacement at nearby points, so shading follows the bumps.',
    'The fragment shader uses the fresnel term (how edge-on the surface is to the viewer) to drive a cosine colour palette, which produces the thin-film rainbow at the rim, plus a soft specular highlight.',
  ],
  uses:['AI and creative brand heroes','Music and art sites','Product launch visuals'],
  a11y:['Decorative canvas; headline is HTML.','Pause motion stops the wobble.'],
  faq:[
    ['How do I make a blob in Three.js?','Displace a high-resolution sphere’s vertices along their normals with animated noise in a vertex shader.'],
    ['How do I make an iridescent shader?','Compute fresnel (1 − dot(normal, viewDir)) and map it through a cosine palette so colour changes with viewing angle, like a soap film.'],
  ],
  prompt:'A Three.js iridescent blob: ShaderMaterial on a high-detail icosahedron; vertex shader displaces along normals with animated 3D noise plus a Gaussian bulge toward the pointer direction, recomputing normals by finite differences; fragment shader fresnel → cosine palette (oil/pearl/lava) + specular. Wobble, detail, speed, pointer pull and palette configurable; headline overlay.',
  related:['morphing-shape-hero','music-reactive-3d-material','object-dissolve-animation','shader-mesh-gradient'],
};

const NZ=`vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);}
float sn(vec3 v){const vec2 C=vec2(1./6.,1./3.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g,l.zxy),i2=max(g,l.zxy);
vec3 x1=x0-i1+C.xxx,x2=x0-i2+C.yyy,x3=x0-.5;i=m289(i);vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
vec4 j=p-49.*floor(p*(1./49.));vec4 x_=floor(j*(1./7.));vec4 y_=floor(j-7.*x_);vec4 x=(x_*2.+.5)/7.-1.,y=(y_*2.+.5)/7.-1.;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);
vec4 nr=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));p0*=nr.x;p1*=nr.y;p2*=nr.z;p3*=nr.w;vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
const VERT=`uniform float uT,uW,uF,uPull;uniform vec3 uDir;varying vec3 vN;varying vec3 vV;${NZ}
vec3 disp(vec3 d){float n=sn(d*uF+uT)*uW+sn(d*uF*2.3-uT*.7)*uW*.35;float b=exp(-pow(distance(d,uDir)*1.6,2.))*uPull*.5;return d*(1.+n+b);}
void main(){vec3 d=normalize(position);vec3 t=normalize(cross(d,abs(d.y)<.99?vec3(0,1,0):vec3(1,0,0)));vec3 bt=cross(d,t);float e=.01;vec3 P=disp(d),A=disp(normalize(d+t*e)),B=disp(normalize(d+bt*e));
 vec3 N=normalize(cross(A-P,B-P));if(dot(N,d)<0.)N=-N;vec4 mv=modelViewMatrix*vec4(P,1.);vN=normalize(normalMatrix*N);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const FRAG=`uniform vec3 uA,uB,uC,uD;varying vec3 vN;varying vec3 vV;void main(){float f=1.-max(dot(vN,vV),0.);vec3 col=uA+uB*cos(6.28318*(uC*(f*1.2+vN.y*.2)+uD));
 vec3 L=normalize(vec3(.5,.8,.6));float sp=pow(max(dot(reflect(-L,vN),vV),0.),40.);col=col*(.55+.45*max(dot(vN,L),0.))+sp*.6+pow(f,3.)*.5;gl_FragColor=vec4(col,1.);}`;
const P={oil:[[.5,.5,.5],[.5,.5,.5],[1,1,1],[0,.33,.67]],pearl:[[.85,.83,.86],[.15,.15,.18],[1,1,1],[0,.1,.2]],lava:[[.5,.2,.05],[.5,.3,.1],[1,.8,.6],[0,.15,.3]]};

export function create(stage,params){
  const r=renderer(stage,{clear:'#0a0a12',tone:false});const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(35,1,.1,50);cam.position.z=6;
  const V=a=>new THREE.Vector3(...a);const u={uT:{value:0},uW:{value:.3},uF:{value:1.6},uPull:{value:.6},uDir:{value:new THREE.Vector3(0,0,1)},uA:{value:V([0,0,0])},uB:{value:V([0,0,0])},uC:{value:V([0,0,0])},uD:{value:V([0,0,0])}};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG});const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,96),mat);scene.add(mesh);
  heroCopy(stage,{kicker:'Iris Labs',title:'Ideas that take shape.',text:'One custom shader on one sphere.',align:'left'});
  const target=new THREE.Vector3(0,0,1),dir=new THREE.Vector3(0,0,1);let clock=0,ghost=0;
  const apply=()=>{u.uW.value=params.wobble;u.uF.value=params.freq;u.uPull.value=params.pull;const p=P[params.palette];['uA','uB','uC','uD'].forEach((k,i)=>u[k].value.set(...p[i]))};apply();
  return {set:apply,pointer(type,p){target.set((p.x-.5)*2.4,-(p.y-.5)*2.4,1).normalize()},
    frame(t,dt,c){if(fit(r,cam,stage)){const a=r.__w/r.__h;mesh.position.x=a>1?1.1:0;mesh.position.y=a>1?0:-.8;cam.position.z=a<1?8.5:6}
      if(!c.paused)clock+=dt*params.speed;if(!c.pointer.active&&!c.paused){ghost+=dt;target.set(Math.sin(ghost*.7),Math.sin(ghost*.5)*.6,1).normalize()}
      dir.lerp(target,.06).normalize();const inv=mesh.quaternion.clone().invert();u.uDir.value.copy(dir).applyQuaternion(inv);u.uT.value=clock;mesh.rotation.y+=dt*.1*params.speed;r.render(scene,cam)},
    stat:()=>params.palette,destroy(){r.dispose();mat.dispose()}};
}
