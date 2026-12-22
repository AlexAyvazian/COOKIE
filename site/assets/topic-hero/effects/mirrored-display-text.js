// Mirrored display text: giant type reflected in a rippling surface below it.
import {h,setVars} from '../kit/dom.js';

export const meta={
  slug:'mirrored-display-text',name:'Reflected Text Effect',category:'text-animations',
  tech:['CSS','SVG'],
  title:'Reflected Text Effect: Mirror and Water',
  h1:'Reflected text effect (mirror and water)',
  description:'Big display type mirrored in a glossy floor or rippling water beneath it, using CSS transforms, gradient masks and an SVG ripple filter. Copy the code.',
  intro:'The headline stands on a reflective surface: a polished floor for product launches, or a gently rippling lake for something calmer.',
  caption:{kicker:'Display type',title:'',text:''},
  stage:{caption:false},
  tags:['text reflection css','mirror text effect','reflected text','water reflection text','webkit box reflect','text ripple effect'],
  params:[
    {id:'text',label:'Text',type:'text',value:'STILL WATER',max:18},
    {id:'surface',label:'Surface',type:'choice',value:'water',options:[['floor','Gloss floor'],['water','Water']]},
    {id:'fade',label:'Reflection length',type:'range',min:.1,max:1,step:.05,value:.6},
    {id:'ripple',label:'Ripple',type:'range',min:0,max:30,step:1,value:10},
    {id:'gap',label:'Gap',type:'range',min:-20,max:40,step:1,value:0,unit:' px'},
  ],
  variations:[
    {name:'Lake',note:'Soft ripples under the type.',values:{surface:'water',fade:.6,ripple:10,gap:0}},
    {name:'Showroom',note:'Glossy floor, short fade.',values:{surface:'floor',fade:.35,ripple:0,gap:4}},
    {name:'Storm',note:'Strong ripples, long reflection.',values:{surface:'water',fade:.95,ripple:26,gap:-6}},
  ],
  limits:[
    'The SVG turbulence filter costs more than a transform; keep it to one large heading.',
    'Ripple above about 20 makes the reflection unreadable, which is sometimes what you want.',
    'The reflection is a duplicate of the text; it is hidden from screen readers so it is not read twice.',
  ],
  how:[
    'The reflection is a copy of the heading flipped with <code>scaleY(-1)</code> and faded with a <code>mask-image</code> linear gradient so it dissolves with distance. On the gloss floor that is all; a slight blur sells the surface.',
    'For water, an SVG filter with <code>feTurbulence</code> and <code>feDisplacementMap</code> offsets the reflection horizontally in wavy bands. The turbulence’s base frequency is animated slowly each frame, so the ripples drift.',
  ],
  uses:['Hero headings for hospitality and travel','Product launch titles','Album and event artwork'],
  a11y:['The mirrored copy is aria-hidden.','Pause motion stops the ripples.'],
  faq:[
    ['How do I make a text reflection in CSS?','Duplicate the text, flip it with transform: scaleY(-1), and fade it with mask-image: linear-gradient(transparent, black). -webkit-box-reflect also works in Chromium and Safari.'],
    ['How do I make the reflection ripple?','Apply an SVG filter with feTurbulence feeding feDisplacementMap to the reflected copy, and animate the turbulence baseFrequency or seed.'],
  ],
  prompt:'A display heading with a reflection: a duplicate flipped with scaleY(-1), masked by a linear-gradient fade; gloss floor mode adds slight blur; water mode applies an SVG feTurbulence + feDisplacementMap filter whose baseFrequency animates for drifting ripples. Text, surface, reflection length, ripple strength and gap configurable.',
  related:['extruded-line-shadow','aurora-headline','centre-out-heading','webgl-water-ripple'],
};

export const css=`
.fx-mr-stage{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:#000}
.fx-mr-stage.floor{background:#000}
.fx-mr{display:grid;justify-items:center;--gap:0px;--fade:.6}
.fx-mr h2,.fx-mr .ref{margin:0;white-space:nowrap;font:900 clamp(40px,10vw,140px)/.9 "Inter Tight",system-ui,sans-serif;letter-spacing:-.03em;color:#fff}
.floor .fx-mr h2,.floor .fx-mr .ref{color:#fff}
.fx-mr .ref{margin-top:var(--gap);transform:scaleY(-1);opacity:.55;filter:url(#fx-mr-w);mask-image:linear-gradient(to top,#000 0,transparent calc(var(--fade)*100%));-webkit-mask-image:linear-gradient(to top,#000 0,transparent calc(var(--fade)*100%))}
.floor .fx-mr .ref{filter:blur(1.5px);opacity:.35}
.fx-mr svg{position:absolute;width:0;height:0}
`;

export function create(stage,params){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<defs><filter id="fx-mr-w" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.08" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
  const turb=svg.querySelector('feTurbulence'),disp=svg.querySelector('feDisplacementMap');
  const head=h('h2'),ref=h('div',{class:'ref','aria-hidden':'true'});const box=h('div',{class:'fx-mr'},head,ref);
  const wrap=h('div',{class:'fx-mr-stage'},svg,box);stage.append(wrap);let clock=0;
  const apply=()=>{head.textContent=ref.textContent=params.text||' ';wrap.classList.toggle('floor',params.surface==='floor');setVars(box,{fade:params.fade,gap:params.gap+'px'});disp.setAttribute('scale',String(params.ripple))};apply();
  return {set:apply,frame(t,dt,c){if(!c.paused)clock+=dt;if(params.surface==='water'&&params.ripple>0)turb.setAttribute('baseFrequency',`${(.004+.002*Math.sin(clock*.4)).toFixed(5)} ${(.07+.025*Math.sin(clock*.9)).toFixed(5)}`)},stat:()=>params.surface,destroy(){wrap.remove()}};
}
