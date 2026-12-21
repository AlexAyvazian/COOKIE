from pathlib import Path
import json, re, shutil, wave, html, sys
ROOT=Path(__file__).resolve().parent
SRC=Path(sys.argv[1]).resolve() # build/ directory from the supplied archive
SITE=ROOT/'site'
N=SITE/'assets/nasdaq'
N.mkdir(parents=True,exist_ok=True)
# Exact recovered assets. Audio recordings are not part of the licensed visual adaptation.
shutil.copytree(SRC/'assets',N/'assets',dirs_exist_ok=True,ignore=shutil.ignore_patterns('*.mp3'))
(N/'assets/audio').mkdir(exist_ok=True)
with wave.open(str(N/'assets/audio/silence.wav'),'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(b'\0\0'*2205)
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
root=root.replace('n("Header"),t._v(" "),n("Intro",{on:{onCtaClick:t.onIntroClick}}),t._v(" "),','')
root=root.replace('t._v(" "),n("MMenuCTA",{on:{onClick:t.openMMenu}}),t._v(" "),n("MMenu",{ref:"mmenu"}),t._v(" "),t.isAA?t._e():n("Audios",{ref:"audios"}),t._v(" "),n("CookieBanner"),t._v(" "),t.isAA?t._e():n("Rotate")', 't.$route.name===wl.STORIES?n("div",{staticClass:"history-title"},[n("h1",[t._v("History of Consciousness")])]):t._e(),t.$route.name===wl.STORIES?n("nav",{staticClass:"history-portals",attrs:{"aria-label":"Research topics"}},['+links+']):t._e()')
assert 'history-portals' in root
b=b[:root_start]+root+b[root_end:]
# All analytics calls removed; no tracking scripts or cookies retained.
b=re.sub(r'window\.dataLayer\.push\(\{[^{}]*\}\)', 'void 0', b)
b=re.sub(r'assets/audio/[0-9a-f]+\.mp3','assets/audio/silence.wav',b)
rep('this.masterNode.gain.value=.3','this.masterNode.gain.value=0')
rep('tuto_step:-1','tuto_step:0')
rep('this.manager.scene.timeline.maxX/4','0')
rep('t.story.date.getFullYear()))','(t.story.date.getFullYear()<0?"c. "+Math.abs(t.story.date.getFullYear())+" BCE":t.story.date.getFullYear())))')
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
tag_colors={'Egypt':'#cfe3ec','East Asia':'#57f4f4','Islamic philosophy':'#ffcb52','South Asia':'#57f4f4','Mediterranean':'#57f48c','Philosophy':'#ffcb52','Psychology':'#ffa7e0','Science':'#cfe3ec'}
tags=[{'id':k,'name':k,'color':v} for k,v in tag_colors.items()]
stories=[]
for idx,(year,title,tag,typ,desc,source) in enumerate(rows):
    id=str(idx+1)
    date=('-'+year[1:].zfill(6) if year.startswith('-') else year)+'-01-02'
    stories.append({'id':id,'title':title,'type':typ,'date':date,'tags':[tag],'authorId':tag,'thumbnail':''})
    (D/'stories'/f'{id}.json').write_text(json.dumps({'medias':[],'text':html.escape(desc)+'<br><br><a href="'+source+'" target="_blank" rel="noopener">Source: '+('PubMed' if 'pubmed.ncbi' in source else 'British Museum' if 'britishmuseum' in source else 'Stanford Encyclopedia of Philosophy')+'</a>'}))
authors=[{'id':k,'name':k,'role':'&nbsp;','dep':'&nbsp;','seniority':'&nbsp;','loc':'&nbsp;'} for k in tag_colors]
(D/'stories.json').write_text(json.dumps({'tags':tags,'authors':authors,'stories':stories}))
