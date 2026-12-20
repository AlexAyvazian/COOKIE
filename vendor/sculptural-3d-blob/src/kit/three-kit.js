// Three.js helpers shared by the 3D and shader effects.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export {THREE};

// A WebGL renderer whose canvas fills the stage. Device pixel ratio is capped (default 1.75)
// because fill-rate, not geometry, is what drops frames on phones and 4K screens.
export function renderer(stage,{alpha=false,clear='#08090c',dpr=1.75,antialias=true,tone=true}={}){
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  stage.prepend(canvas);
  const r=new THREE.WebGLRenderer({canvas,antialias,alpha,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,dpr));
  if(!alpha)r.setClearColor(clear);
  if(tone){r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1}
  // Surface shader compile errors to the page instead of rendering a silent black canvas.
  r.debug.onShaderError=(gl,program,vs,fs)=>{throw new Error('a GPU shader failed to compile: '+(gl.getShaderInfoLog(fs)||gl.getShaderInfoLog(vs)||'').split('\n')[0])};
  return r;
}

// Resize renderer and camera to the stage only when its size actually changes.
export function fit(r,cam,stage){
  const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
  if(r.__w===w&&r.__h===h)return false;
  r.__w=w;r.__h=h;r.setSize(w,h,false);
  if(cam?.isPerspectiveCamera){cam.aspect=w/h;cam.updateProjectionMatrix()}
  return true;
}

// Distance that keeps an object of the given width and height in frame at any aspect ratio.
export function frameDistance(cam,width,height,margin=1.15){
  const v=THREE.MathUtils.degToRad(cam.fov)/2;
  const byH=(height*margin/2)/Math.tan(v);
  const byW=(width*margin/2)/(Math.tan(v)*cam.aspect);
  return Math.max(byH,byW);
}

// A neutral photographic studio for physically based materials.
export function studio(r,scene,{intensity=1}={}){
  const pm=new THREE.PMREMGenerator(r);
  const env=pm.fromScene(new RoomEnvironment(),.04).texture;
  scene.environment=env;
  if('environmentIntensity' in scene)scene.environmentIntensity=intensity;
  pm.dispose();
  return env;
}

export function canvasTexture(canvas,{srgb=true}={}){
  const t=new THREE.CanvasTexture(canvas);
  if(srgb)t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=4;
  return t;
}

// Shared GLSL: hash noise, fbm, and image "cover" fitting (like CSS object-fit: cover).
export const GLSL=`
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
vec2 cover(vec2 uv,float stageAspect,float imageAspect){
 if(stageAspect>imageAspect)uv.y=(uv.y-.5)*(imageAspect/stageAspect)+.5;else uv.x=(uv.x-.5)*(stageAspect/imageAspect)+.5;return uv;}
vec3 hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
`;

// Full-screen fragment shader on the stage. `uniforms` gets uTime, uRes, uAspect, uMouse added.
// All uniforms are declared automatically from their JS values: do NOT declare them in `fragment`.
// Returns {r,u,render(t),resize()} - most 2D GPU effects are just a shader passed to this.
export function shaderStage(stage,fragment,uniforms={},opts={}){
  const r=renderer(stage,{tone:false,...opts});
  r.outputColorSpace=THREE.LinearSRGBColorSpace;
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  const u={uTime:{value:0},uRes:{value:new THREE.Vector2(1,1)},uAspect:{value:1},uMouse:{value:new THREE.Vector2(.5,.5)},...uniforms};
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`precision highp float;varying vec2 vUv;${Object.entries(u).map(([k,v])=>`uniform ${glslType(v.value)} ${k};`).join('')}${GLSL}${fragment}`});
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat));
  const resize=()=>{if(fit(r,null,stage)){u.uRes.value.set(r.__w*r.getPixelRatio(),r.__h*r.getPixelRatio());u.uAspect.value=r.__w/r.__h}};
  return {r,u,mat,scene,cam,resize,render(t){resize();u.uTime.value=t;r.render(scene,cam)}};
}
function glslType(v){
  if(typeof v==='number')return 'float';
  if(typeof v==='boolean')return 'bool';
  if(v?.isVector2)return 'vec2';if(v?.isVector3)return 'vec3';if(v?.isVector4)return 'vec4';
  if(v?.isColor)return 'vec3';if(v?.isTexture||v===null)return 'sampler2D';
  throw new Error('Unknown uniform type');
}
