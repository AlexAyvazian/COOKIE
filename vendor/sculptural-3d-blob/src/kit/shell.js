// Goodhandover Web Effects page shell.
// Boots one effect into the server-rendered page: reads the playground controls, runs the
// frame loop only while the stage is visible, reports live frame rate, and wires variations,
// randomise, reset, pause, pointer and scroll progress. Effects never touch page chrome.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function readControl(el){
  const type=el.dataset.fxType;
  if(type==='toggle')return el.checked;
  if(type==='range'||type==='number')return +el.value;
  return el.value;
}
function writeControl(el,value){
  if(el.dataset.fxType==='toggle')el.checked=!!value;else el.value=value;
}
function formatValue(el,value){
  const unit=el.dataset.fxUnit||'';
  if(el.dataset.fxType==='range'){
    const step=+el.step||1,dp=step>=1?0:Math.min(3,String(step).split('.')[1]?.length||2);
    return (+value).toFixed(dp).replace(/\.0+$/,'')+unit;
  }
  if(el.dataset.fxType==='toggle')return value?'On':'Off';
  return '';
}

export function boot(fx){
  const root=document.querySelector('[data-fx]');
  if(!root)return;
  const stage=root.querySelector('.fx-stage');
  const hud=root.querySelector('.fx-hud');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params={},inputs=new Map();
  root.querySelectorAll('[data-fx-param]').forEach(el=>{inputs.set(el.dataset.fxParam,el);params[el.dataset.fxParam]=readControl(el)});
  const ctx={stage,root,reduce,paused:reduce,progress:0,pointer:{x:.5,y:.5,active:false,down:false,lastMove:-1e9},time:0,dpr:Math.min(window.devicePixelRatio||1,1.75)};
  let inst=null,ready=false;
  const fail=err=>{console.error(err);const box=root.querySelector('.fx-error');if(box){box.hidden=false;box.textContent='This effect could not start on this device: '+(err&&err.message||err)+'. The code and prompt below still work.'}};
  try{
    inst=fx.create(stage,params,ctx)||{}; // params is live: shell updates it in place, then calls set()
    ready=true;
    root.classList.add('fx-live');
  }catch(err){fail(err);return}

  const update=(id,value,silent)=>{
    params[id]=value;
    const out=root.querySelector(`[data-fx-out="${id}"]`);
    if(out)out.textContent=formatValue(inputs.get(id),value);
    if(!silent)try{inst.set?.(id,value,params)}catch(err){fail(err)}
    if(ctx.paused)drawOnce();
  };
  inputs.forEach((el,id)=>{
    const out0=root.querySelector(`[data-fx-out="${id}"]`);if(out0)out0.textContent=formatValue(el,params[id]);
    if(el.dataset.fxType==='image'){
      el.addEventListener('change',()=>{const f=el.files?.[0];if(!f)return;loadImage(f).then(c=>update(id,c)).catch(fail)});
      return;
    }
    el.addEventListener('input',()=>update(id,readControl(el)));
  });
  root.querySelectorAll('[data-fx-choice]').forEach(btn=>btn.addEventListener('click',()=>{
    const [id,value]=[btn.dataset.fxChoice,btn.dataset.value];
    const el=inputs.get(id);if(el){writeControl(el,value);update(id,readControl(el))}
    root.querySelectorAll(`[data-fx-choice="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  }));
  const apply=values=>{for(const [id,v] of Object.entries(values)){const el=inputs.get(id);if(!el)continue;writeControl(el,v);update(id,readControl(el))}
    root.querySelectorAll('[data-fx-choice]').forEach(b=>{const el=inputs.get(b.dataset.fxChoice);if(el)b.setAttribute('aria-pressed',String(String(readControl(el))===b.dataset.value))});
    inst.variation?.(values,params)};
  root.querySelectorAll('[data-fx-variation]').forEach(btn=>btn.addEventListener('click',()=>{
    root.querySelectorAll('[data-fx-variation]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    apply(JSON.parse(btn.dataset.fxVariation));
  }));
  const defaults=JSON.parse(root.dataset.fxDefaults||'{}');
  root.querySelector('[data-fx-reset]')?.addEventListener('click',()=>{apply(defaults);root.querySelectorAll('[data-fx-variation]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===0)))});
  root.querySelector('[data-fx-random]')?.addEventListener('click',()=>{
    const vals={};
    inputs.forEach((el,id)=>{const t=el.dataset.fxType;
      if(t==='range'){const a=+el.min,b=+el.max,s=+el.step||1;vals[id]=Math.round((a+Math.random()*(b-a))/s)*s}
      else if(t==='select'){const o=[...el.options];vals[id]=o[Math.random()*o.length|0].value}
      else if(t==='color'){vals[id]='#'+Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0')}
      else if(t==='toggle'&&el.dataset.fxRandom!=='no'){vals[id]=Math.random()>.5}});
    apply(vals);
  });
  const pauseBtn=root.querySelector('[data-fx-pause]');
  const setPaused=p=>{ctx.paused=p;if(pauseBtn){pauseBtn.setAttribute('aria-pressed',String(p));pauseBtn.textContent=p?'Play motion':'Pause motion'}};
  setPaused(ctx.paused);
  pauseBtn?.addEventListener('click',()=>setPaused(!ctx.paused));
  const reduceBtn=root.querySelector('[data-fx-reduced-motion]');
  const setReduced=r=>{ctx.reduce=r;root.classList.toggle('fx-reduced-motion',r);if(reduceBtn){reduceBtn.setAttribute('aria-pressed',String(r));reduceBtn.textContent=r?'Reduced motion: On':'Reduced motion'}setPaused(r);drawOnce()};
  if(reduceBtn){reduceBtn.setAttribute('aria-pressed',String(ctx.reduce));if(ctx.reduce){root.classList.add('fx-reduced-motion');reduceBtn.textContent='Reduced motion: On'}reduceBtn.addEventListener('click',()=>setReduced(!ctx.reduce))}
  const copyCustomBtn=root.querySelector('[data-fx-copy-custom]');
  copyCustomBtn?.addEventListener('click',async()=>{
    const slug=root.dataset.fx||'effect';
    const serialised={};const cssVars=[];
    inputs.forEach((el,id)=>{
      if(el.dataset.fxType==='image')return;
      const v=params[id];serialised[id]=v;
      const unit=el.dataset.fxUnit||'';
      const cssVal=typeof v==='boolean'?(v?1:0):(typeof v==='number'&&unit?v+unit.trim():v);
      cssVars.push(`  --fx-${id}: ${cssVal};`);
    });
    const snippet=`/* ${slug} — customised settings (MIT, goodhandover.co.uk/web-effects/${slug}/) */\n:root {\n${cssVars.join('\n')}\n}\n\n/* JavaScript initialise with these exact values */\ncreate(stage, ${JSON.stringify(serialised,null,2)});`;
    try{await navigator.clipboard.writeText(snippet);copyCustomBtn.dataset.state='done';copyCustomBtn.textContent='Copied settings'}
    catch{copyCustomBtn.textContent='Copy failed'}
    setTimeout(()=>{copyCustomBtn.textContent=copyCustomBtn.dataset.label||'Copy current settings';delete copyCustomBtn.dataset.state},2200);
  });

  // pointer, in stage-normalised coordinates (0..1, y down)
  const pt=e=>{const b=stage.getBoundingClientRect();ctx.pointer.x=clamp((e.clientX-b.left)/b.width,0,1);ctx.pointer.y=clamp((e.clientY-b.top)/b.height,0,1);ctx.pointer.lastMove=performance.now()};
  stage.addEventListener('pointermove',e=>{pt(e);ctx.pointer.active=true;inst.pointer?.('move',ctx.pointer,e)});
  stage.addEventListener('pointerdown',e=>{pt(e);ctx.pointer.down=true;ctx.pointer.active=true;inst.pointer?.('down',ctx.pointer,e)});
  addEventListener('pointerup',e=>{if(ctx.pointer.down){ctx.pointer.down=false;inst.pointer?.('up',ctx.pointer,e)}});
  stage.addEventListener('pointerleave',e=>{ctx.pointer.active=false;inst.pointer?.('leave',ctx.pointer,e)});

  // scroll progress through the scroll-driven section, if this effect has one
  const scroller=root.querySelector('.fx-scrolly');
  const progressBar=root.querySelector('.fx-progress span');
  const readProgress=()=>{
    if(!scroller)return;
    const r=scroller.getBoundingClientRect();
    ctx.progress=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);
    if(progressBar)progressBar.style.transform=`scaleX(${ctx.progress})`;
  };

  let visible=true;
  new IntersectionObserver(es=>{visible=es[0].isIntersecting},{rootMargin:'160px'}).observe(stage);
  const resize=()=>{try{inst.resize?.(stage.clientWidth,stage.clientHeight)}catch(err){fail(err)}};
  new ResizeObserver(resize).observe(stage);

  let last=performance.now(),frames=0,since=last;
  const stat=()=>{try{return inst.stat?.()||''}catch{return ''}};
  function drawOnce(){readProgress();try{inst.frame?.(ctx.time,0,ctx)}catch(err){fail(err)}}
  function loop(now){
    const dt=Math.min(.05,(now-last)/1000);last=now;
    if(visible&&ready){
      readProgress();
      if(!ctx.paused||scroller){ctx.time+=ctx.paused?0:dt;try{inst.frame?.(ctx.time,ctx.paused?0:dt,ctx)}catch(err){fail(err);ready=false}}
      frames++;
      if(now-since>600&&hud){const fps=Math.round(frames*1000/(now-since));hud.textContent=(ctx.paused&&!scroller?'Paused':fps+' fps')+(stat()?' · '+stat():'');frames=0;since=now}
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  wireCopy(document);
}

export function loadImage(file){
  return new Promise((resolve,reject)=>{
    if(!/^image\//.test(file.type))return reject(new Error('Choose an image file'));
    const url=URL.createObjectURL(file),img=new Image();
    img.onload=()=>{const s=Math.min(1,2048/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);resolve(c)};
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('That image could not be read'))};
    img.src=url;
  });
}

// Copy buttons and code tabs (progressive enhancement: without JS all panels show).
export function wireCopy(scope){
  scope.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
    const target=document.getElementById(btn.dataset.copy);if(!target)return;
    const text=target.value??target.textContent;
    try{await navigator.clipboard.writeText(text);btn.dataset.state='done';btn.textContent='Copied'}
    catch{const r=document.createRange();r.selectNodeContents(target);const s=getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='Selected: press Ctrl+C'}
    setTimeout(()=>{btn.textContent=btn.dataset.label||'Copy';delete btn.dataset.state},2200);
  }));
  scope.querySelectorAll('[data-tabs]').forEach(group=>{
    const tabs=[...group.querySelectorAll('[role="tab"]')],panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
    const show=i=>{tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;panels[j].hidden=i!==j})};
    group.classList.add('tabs-live');show(0);
    tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(i));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;show(n);tabs[n].focus()}})});
  });
}
