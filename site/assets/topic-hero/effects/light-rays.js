// Light rays: god rays streaming from a light source, with dust motes, following the pointer.
import {THREE,shaderStage} from '../kit/three-kit.js';
import {heroCopy} from '../kit/hero.js';

export const meta={
  slug:'light-rays',name:'Light Rays Background',category:'background-animations',
  tech:['WebGL','GLSL','Three.js'],
  title:'Light Rays Background: God Rays Shader',
  h1:'Light rays background (god rays shader)',
  description:'Soft beams of light streaming from a source above your headline, shimmering through dust, with an optional pointer-following light.',
  intro:'Like sunlight through a church window or a stage spotlight in haze: shafts of light fan out from above, slowly shifting, with motes drifting through them.',
  caption:{kicker:'',title:'',text:''},
  stage:{caption:false},
  tags:['light rays background','god rays effect','light beams css','spotlight background','volumetric light shader','sun rays animation'],
  params:[
    {id:'colour',label:'Light colour',type:'color',value:'#fff1c1'},
    {id:'spread',label:'Spread',type:'range',min:.1,max:2,step:.02,value:.8},
    {id:'rays',label:'Ray count',type:'range',min:4,max:60,step:1,value:22},
    {id:'intensity',label:'Intensity',type:'range',min:0,max:2,step:.02,value:1},
    {id:'follow',label:'Follow pointer',type:'toggle',value:true},
    {id:'dust',label:'Dust',type:'range',min:0,max:1,step:.02,value:.5},
  ],
  variations:[
    {name:'Cathedral',note:'Warm, wide, dusty.',values:{colour:'#fff1c1',spread:.8,rays:22,intensity:1,follow:true,dust:.5}},
    {name:'Stage',note:'Narrow cool spotlight.',values:{colour:'#c7d2fe',spread:.3,rays:12,intensity:1.4,follow:true,dust:.2}},
    {name:'Underwater',note:'Many thin teal rays.',values:{colour:'#99f6e4',spread:1.4,rays:48,intensity:.8,follow:false,dust:.9}},
  ],
  limits:[
    'Intensity above about 1.5 washes out the headline; reduce it or move the light.',
    'This is a 2D approximation of volumetric light; it does not interact with page content.',
    'Follow pointer means the rays shift as people read; switch it off for text-heavy sections.',
  ],
  how:[
    'For each pixel, the shader finds its angle from the light source. Rays are layered sine waves of that angle at different frequencies and speeds, so beams overlap, shimmer and drift. Brightness falls off with distance and is limited to a cone set by spread.',
    'Dust is a sparse hash pattern drifting slowly downward, visible only inside the beams (it is multiplied by the ray brightness), which is what sells the volume.',
  ],
  uses:['Spiritual, wellness and music sites','Product reveals and launch heroes','Gaming and fantasy sites'],
  a11y:['Decorative canvas, aria-hidden.','Pause motion freezes the beams.'],
  faq:[
    ['How do I make light rays in CSS?','A repeating-conic-gradient from a point above the page with a mask fading downward gives static rays. Animated, shimmering rays need a shader like this one.'],
    ['What are god rays?','Crepuscular rays: visible shafts of light through gaps, made visible by dust or haze.'],
  ],
  prompt:'A full-screen shader of light rays from a source above the top centre (optionally following the pointer): brightness = layered sin of the pixel’s angle from the source at several frequencies/speeds, cone mask by spread, distance falloff; dust = sparse drifting hash points multiplied by ray brightness. Colour, spread, ray count, intensity, dust configurable; headline overlay.',
  related:['shader-mesh-gradient','shooting-star-scene','aurora-headline','pointer-spotlight-card'],
};

const FRAG=`void main(){vec2 uv=vUv;vec2 src=vec2(uSrc.x,1.25);vec2 d=(uv-src)*vec2(uAspect,1.);float a=atan(d.x,-d.y);float r=length(d);
 float t=uTime;float ray=0.;ray+=.5+.5*sin(a*uRays+t*.6);ray*=.6+.4*sin(a*uRays*.37-t*.4+1.);ray+=.25*(.5+.5*sin(a*uRays*2.3+t*1.1));
 float cone=exp(-a*a/(uSpread*uSpread*.5));float fall=exp(-r*.9);float b=ray*cone*fall*uInt;
 vec2 g=uv*vec2(uAspect,1.)*90.;g.y+=t*1.5;g.x+=sin(t*.3+g.y*.05);float m=step(.985,hash(floor(g)))*smoothstep(.5,0.,length(fract(g)-.5));
 vec3 col=uCol*b+uCol*m*uDust*b*3.;gl_FragColor=vec4(col,1.);}`;

export function create(stage,params){
  const s=shaderStage(stage,FRAG,{uCol:{value:new THREE.Color(params.colour)},uSpread:{value:.8},uRays:{value:22},uInt:{value:1},uDust:{value:.5},uSrc:{value:new THREE.Vector2(.5,1)}});
  heroCopy(stage,{kicker:'Evensong',title:'Find the quiet.',text:'Light rays from a shader; the words are real HTML.'});
  const src=new THREE.Vector2(.5,1);
  const apply=()=>{s.u.uCol.value.set(params.colour);s.u.uSpread.value=params.spread;s.u.uRays.value=params.rays;s.u.uInt.value=params.intensity;s.u.uDust.value=params.dust};apply();
  return {set:apply,frame(t,dt,c){const tx=params.follow&&c.pointer.active?c.pointer.x:.5+.15*Math.sin(t*.2);src.x+=(tx-src.x)*.05;s.u.uSrc.value.copy(src);s.render(t)},stat:()=>params.rays+' rays',destroy(){s.r.dispose()}};
}
