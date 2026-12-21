from pathlib import Path
import json, re, shutil, html, sys, subprocess
ROOT=Path(__file__).resolve().parent
SRC=Path(sys.argv[1]).resolve() # build/ directory from the supplied archive
SITE=ROOT/'site'
N=SITE/'assets/nasdaq'
N.mkdir(parents=True,exist_ok=True)
# Restore the original extracted audio files alongside all visual assets.
shutil.copytree(SRC/'assets',N/'assets',dirs_exist_ok=True)
(N/'assets/audio/silence.wav').unlink(missing_ok=True)
# Same extracted recording, re-encoded at 128 kbps to meet the deployment connector's 4 MiB request limit.
ambient='assets/audio/66e0c5d1e97b9d257d731f0fa50aa302.mp3'
subprocess.run(['ffmpeg','-v','error','-y','-i',str(SRC/ambient),'-c:a','libmp3lame','-b:a','128k',str(N/ambient)],check=True)
b=(SRC/'1.bundle.js').read_text()
def rep(a,c):
    global b
    assert a in b,a[:120]
    b=b.replace(a,c)
rep('STATIC_PATH:"/static"','STATIC_PATH:"/assets/nasdaq/static"')
rep('@publicpath/assets/','/assets/nasdaq/assets/')
rep('assetsUrl:"./assets/webgl"','assetsUrl:"/assets/nasdaq/assets/webgl"')
rep('mode:"history"','mode:"hash"')
rep('redirect:"/intro"','redirect:"/stories"')
# Remove unused Nasdaq navigation, branded header, cookies and recordings from the mounted experience.
root_start=b.index('staticClass:"app"},[n("GLViewer"')
root_end=b.index('};ce._withStripped',root_start)
topics=json.loads((ROOT/'topics.json').read_text())
links=','.join('n("a",{staticClass:"history-portal",attrs:{href:'+json.dumps('/research/'+t['slug']+'/')+',"data-topic-portal":'+json.dumps(t['slug'])+'}},[t._v('+json.dumps(t['title'])+')])' for t in topics)
root=b[root_start:root_end]
root=root.replace('n("Intro",{on:{onCtaClick:t.onIntroClick}}),t._v(" "),','')
root=root.replace('t._v(" "),n("MMenuCTA",{on:{onClick:t.openMMenu}}),t._v(" "),n("MMenu",{ref:"mmenu"}),t._v(" "),t.isAA?t._e():n("Audios",{ref:"audios"}),t._v(" "),n("CookieBanner"),t._v(" "),t.isAA?t._e():n("Rotate")', 't._v(" "),t.isAA?t._e():n("Audios",{ref:"audios"}),t._v(" "),t.$route.name===wl.STORIES?n("div",{staticClass:"history-title"},[n("h1",[t._v("History of Consciousness")])]):t._e(),t.$route.name===wl.STORIES?n("nav",{staticClass:"history-portals",attrs:{"aria-label":"Research topics"}},['+links+']):t._e()')
assert 'history-portals' in root
b=b[:root_start]+root+b[root_end:]
# Strip the original logo only; keep the original Header sound control.
header_start=b.index('var le=function(){')
logo_start=b.index('[n("router-link"',header_start)+1
sound_start=b.index('t.hasAudio?n("sound-button"',logo_start)
b=b[:logo_start]+b[sound_start:]
# All analytics calls removed; no tracking scripts or cookies retained.
b=re.sub(r'window\.dataLayer\.push\(\{[^{}]*\}\)', 'void 0', b)
rep('tuto_step:-1','tuto_step:0')
rep('this.manager.scene.timeline.maxX/4','0')
rep('t.story.date.getFullYear()))','(t.story.date.getFullYear()<0?"c. "+Math.abs(t.story.date.getFullYear())+" BCE":(t.story.date.getFullYear()===2026?t.story.date.toLocaleDateString("en-US",{month:"short",year:"numeric",timeZone:"UTC"}):t.story.date.getFullYear()))))')
rep('t._v("MEMORY")','t._v("HISTORY")')
rep('n("Footer",{attrs:{hideAbout:!1}})','t._e()')
rep('t._s(t.story.date.getFullYear())','t._s(t.story.date.getFullYear()<0?"c. "+Math.abs(t.story.date.getFullYear())+" BCE":t.story.date.getFullYear())')
rep('Related memories','Related historical entries')
# Reuse the existing renderer verbatim for every portal, with its own viewport and phase.
# Geometry, particle generation, vertex + fragment shaders, background and timeline unchanged.
rep('render(){const t=ze(1-2*(re.store.ui.storypageScroll/this.scene.glview.canvasHeight),.15,1),e=this.scene.cameras.bubbleCamera,n=this.prg;n.use(),n.uMVP(e.getMVP(this.node._wmatrix)),n.uCycles(this.scene.time/60%1*Math.PI*2,this.scene.time/6%1)', 'render(portalPhase=0,portalMatrix=null){const t=portalMatrix?1:ze(1-2*(re.store.ui.storypageScroll/this.scene.glview.canvasHeight),.15,1),e=this.scene.cameras.bubbleCamera,n=this.prg;n.use(),n.uMVP(portalMatrix||e.getMVP(this.node._wmatrix)),n.uCycles((this.scene.time/60+portalPhase)%1*Math.PI*2,(this.scene.time/6+portalPhase)%1)')
rep('Math.abs(o-2)<.99&&this.bubble.preRender(),this.root.updateWorldMatrix()', '(c||Math.abs(o-2)<.99)&&this.bubble.preRender(),c&&(this.sectionProgress=2,this.cameras.bublbehaviour.update(this.dt),this.cameras.bubbleCamera.lens.setAutoFov(13*ke),this.sectionProgress=o),this.root.updateWorldMatrix()')
rep('l&&this.bubble.render(),this.glstate.apply(),this.post.post.render()', '''l&&this.bubble.render(),c&&this.sectionProgress>.95&&this.sectionProgress<1.05&&this.bubble.geomRes.value&&(()=>{const strip=document.querySelector(".history-portals");if(!strip)return;const cr=strip.getBoundingClientRect(),sx=i/window.innerWidth,sy=a/window.innerHeight,cam=this.cameras.bubbleCamera,world=De.mat4.clone(this.bubble.node._wmatrix);world[13]=0;cam.updateViewProjectionMatrix(1,1);const mvp=De.mat4.clone(cam.getMVP(world));Array.from(strip.querySelectorAll("[data-topic-portal]")).forEach((portal,idx)=>{const p=portal.getBoundingClientRect();if(p.right<=cr.left||p.left>=cr.right)return;const x=Math.round(p.left*sx),y=Math.round((window.innerHeight-p.bottom)*sy),w=Math.round(p.width*sx),h=Math.round(p.height*sy);r.viewport(x,y,w,h);this.bubble.render(idx/12,mvp)});r.viewport(0,0,i,a)})(),this.glstate.apply(),this.post.post.render()''')
# Remove old stock-brand footer from historical story views.
b=re.sub(r'n\("Footer",\{attrs:\{[^{}]*\}\}\),t\._v\(" "\),','',b)
# Prevent attempts to load nonexistent old milestone thumbnails.
rep('Xt.STATIC_PATH+"/datas/medias/"+this.story.thumbnail','this.story.thumbnail?Xt.STATIC_PATH+"/datas/medias/"+this.story.thumbnail:""')
# Remove original company-specific accessible/about pages from reachable router routes.
st=b.index('{name:wl.ABOUT,path:"/about"')
en=b.index('{path:"*",name:"d"',st)
b=b[:st]+b[en:]
(N/'1.bundle.js').write_text(b)
m=(SRC/'main.js').read_text()
assert m.count('r.p="/"')==1
(N/'main.js').write_text(m.replace('r.p="/"','r.p="/assets/nasdaq/"'))
# Adapt the recovered entry point, preserving its gradient and its original wave loader.
h=(SRC/'index.html').read_text()
s=h[h.index('<style>'):h.index('</style>')+8]
loader=re.search(r'<svg id=\'loader-lines\'[\s\S]+?</svg>',h).group()
# Layout only; the supplied Jd shader draws all sphere surfaces.
css='''<style>
html,body {font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","SF Pro Text",sans-serif;}
.header[data-v-61dd7a3d]{justify-content:flex-end!important;}
.header__sound-button[data-v-61dd7a3d]{display:flex!important;}
.history-title{position:fixed;top:4vh;left:0;right:0;text-align:center;z-index:4;pointer-events:none;color:white;}
.history-title h1{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:clamp(26px,3.5vw,68px);font-weight:650;letter-spacing:-.035em;line-height:1.08;margin:0;color:white;}
.history-portals{position:fixed;left:0;right:0;bottom:0;z-index:5;height:clamp(146px,24vh,255px);display:flex;align-items:center;gap:12px;padding:0 3vw 10px;overflow:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.45) transparent;box-sizing:border-box;}
.history-portal{flex:0 0 auto;width:clamp(138px,22vh,242px);height:clamp(138px,22vh,242px);display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:16px;text-align:center;color:white!important;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:clamp(14px,1.8vh,19px);font-weight:750;line-height:1.12;text-decoration:none;text-shadow:0 0 12px #fff,0 1px 5px #224f65;position:relative;}
.history-portal:hover,.history-portal:focus-visible{text-shadow:0 0 16px white,0 0 6px white;outline:1px solid rgba(255,255,255,.6);border-radius:50%;}
</style>'''
# Keep original gradient, exact original loader line svg; remove its old wordmark and trackers.
page='<!DOCTYPE html><html lang="en"><head><title>History of Consciousness</title><meta charset="utf-8"><meta name="viewport" content="width=device-width, viewport-fit=cover">'+s+css+'<script src="/assets/effects/ripple.js"></script></head><body data-ripple-role="incoming"><div id="app"><div id="loader">'+loader+'</div></div><script src="/assets/nasdaq/main.js"></script></body></html>'
(SITE/'research/index.html').write_text(page)
D=N/'static/datas'
(D/'stories').mkdir(parents=True,exist_ok=True)
rows=json.loads((ROOT/'history-content.json').read_text())
tag_colors={'Egypt':'#cfe3ec','East Asia':'#57f4f4','Islamic philosophy':'#ffcb52','South Asia':'#57f4f4','Mediterranean':'#57f48c','Philosophy':'#ffcb52','Psychology':'#ffa7e0','Science':'#cfe3ec','Near-death research':'#57f4f4','Bereavement & ADC':'#ffa7e0','Lucidity':'#cfe3ec','Survival research':'#ffcb52','Animal consciousness':'#57f48c','Sleep & dreams':'#c7bde9'}
tags=[{'id':k,'name':k,'color':v} for k,v in tag_colors.items()]
stories=[]
for year,title,tag,typ,desc,source,id in rows:
    date=('-'+year[1:].zfill(6)+'-01-02' if year.startswith('-') else year+'-01-02' if len(year)==4 else year+'-02' if len(year)==7 else year)
    stories.append({'id':id,'title':title,'type':typ,'date':date,'tags':[tag],'authorId':tag,'thumbnail':''})
    (D/'stories'/f'{id}.json').write_text(json.dumps({'medias':[],'text':html.escape(desc)+'<br><br><a href="'+source+'" target="_blank" rel="noopener">Source: '+('PubMed' if 'pubmed.ncbi' in source else 'British Museum' if 'britishmuseum' in source else 'Stanford Encyclopedia of Philosophy' if 'plato.stanford.edu' in source else 'Nature Portfolio' if 'nature.com' in source else 'New England Journal of Medicine' if 'nejm.org' in source else 'University of Virginia' if 'virginia.edu' in source else 'Society for Psychical Research' if 'spr.ac.uk' in source else 'New York Declaration on Animal Consciousness')+'</a>'}))
authors=[{'id':k,'name':k,'role':'&nbsp;','dep':'&nbsp;','seniority':'&nbsp;','loc':'&nbsp;'} for k in tag_colors]
(D/'stories.json').write_text(json.dumps({'tags':tags,'authors':authors,'stories':stories}))
