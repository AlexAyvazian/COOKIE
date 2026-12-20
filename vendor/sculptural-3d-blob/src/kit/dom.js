// Small DOM helpers for CSS/JS effects. Strict CSP rule: never write style="" in markup.
// Use classes from the effect's CSS, and CSS custom properties set through el.style.setProperty.
export function h(tag,attrs={},...children){
  const el=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(v==null||v===false)continue;
    if(k==='class')el.className=v;
    else if(k==='text')el.textContent=v;
    else if(k.startsWith('on'))el.addEventListener(k.slice(2),v);
    else if(k==='vars')for(const [name,val] of Object.entries(v))el.style.setProperty('--'+name,val);
    else el.setAttribute(k,v===true?'':v);
  }
  for(const c of children.flat())if(c!=null)el.append(c.nodeType?c:document.createTextNode(String(c)));
  return el;
}
export const setVars=(el,vars)=>{for(const [k,v] of Object.entries(vars))el.style.setProperty('--'+k,typeof v==='number'?String(v):v)};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease={
  out:t=>1-Math.pow(1-t,3),inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
  back:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  elastic:t=>t===0||t===1?t:Math.pow(2,-10*t)*Math.sin((t*10-.75)*2.094)+1,
};
// Critically damped spring for pointer following: call each frame with dt.
export function spring(value=0,{stiffness=170,damping=26}={}){
  let x=value,v=0;
  return {get value(){return x},set(t){x=t;v=0},step(target,dt){const a=stiffness*(target-x)-damping*v;v+=a*dt;x+=v*dt;return x}};
}
// Split text into spans for per-letter or per-word animation; keeps an accessible label.
export function splitText(el,text,mode='chars'){
  el.textContent='';el.setAttribute('aria-label',text);
  if(mode==='words'){
    return text.split(/(\s+)/).map((p,i)=>{if(/^\s+$/.test(p)){el.append(p);return null}
      const s=h('span',{class:'fx-split','aria-hidden':'true',vars:{i}},p);el.append(s);return s}).filter(Boolean);
  }
  // Letters of one word sit in a no-wrap wrapper, so a narrow screen wraps between words, never inside one.
  // --i still counts every character of the original string, so stagger timing is unchanged.
  const out=[];let i=0;
  for(const word of text.split(/(\s+)/)){
    if(!word)continue;
    if(/^\s+$/.test(word)){el.append(word);i+=[...word].length;continue}
    const w=h('span',{class:'fx-word','aria-hidden':'true'});w.style.display='inline-block';w.style.whiteSpace='nowrap';
    for(const ch of word){const s=h('span',{class:'fx-split','aria-hidden':'true',vars:{i:i++}},ch);w.append(s);out.push(s)}
    el.append(w);
  }
  return out;
}
// Seeded random so artwork and layouts are identical on every load.
export function rng(seed=1){let s=seed%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647}
