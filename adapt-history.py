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
rep('{name:wl.STORIES,path:"/stories"}','{name:wl.STORIES,path:"/stories"},{name:"topics",path:"/topics"}')
rep('case wl.STORY:return 2','case "topics":case wl.STORY:return 2')
rep('0===t.$store.timeline.tuto_step?n("Filters"):t._e()','t._e()')
# Keep the original eased 3D orbital camera. Route horizontal and vertical wheel motion into its existing fields.
rep('this._targetScroll+=ze(.01*t.deltaY,-5,5),this._targetScroll=ze(this._targetScroll,0,this.manager.scene.timeline.maxX)','const e=ze(.01*(Math.abs(t.deltaX)>Math.abs(t.deltaY)?t.deltaX:t.deltaY),-5,5);this._targetScroll=ze(this._targetScroll+e,0,this.manager.scene.timeline.maxX),this._targetHeight=ze(this._targetHeight+.12*e,-.4,.4)')
# Follow the extracted mandoline's actual 3D elevation, not a new 2D path. Same original damped orbit and look-at.
rep('this._height+=.1*(this._targetHeight-this._height)', 'this.manager.scene.timeline.mandoline.evaluate([this._tscroll/this.manager.scene.timeline.mandoline.line_length,0],this._wavePosition||(this._wavePosition=De.vec3.create()),this._waveNormal||(this._waveNormal=De.vec3.create())),this._height+=.1*(ze(this._targetHeight+.30*ze((this._wavePosition[1]||0)/1.8,-1,1),-.56,.56)-this._height)')
rep('re.store.timeline.progress=this.cam.x/200','re.store.timeline.progress=this.cam.x/Math.max(1,this.manager.scene.timeline.maxX)')
# Bound rendered ribbon tiles using the complete camera frustum, not two intersections with the x-axis.
# The latter can reverse or exclude visible tiles while the eased camera looks ahead during scrolling.
rep("getViewBounds(){const t=this.scene.cameras.mainCamera;Mo(Lu,t._wmatrix),Du.origin.set(t._wposition),t.unproject(Tu,Au),De.vec3.subtract(Tu,Tu,t._wposition),De.vec3.cross(Du.normal,Tu,Lu),Io(Tu,Iu,Du);let e=Tu[0];t.unproject(Tu,Su),De.vec3.subtract(Tu,Tu,t._wposition),De.vec3.cross(Du.normal,Tu,Lu),Io(Tu,Iu,Du);let n=Tu[0];wo.drawGuizmo(Tu);const r=t.x;return e=Math.max(e,r-50),n=Math.min(n,r+50),[e-2,n+2]}","getViewBounds(){const t=this.scene.cameras.mainCamera,r=t.x;let e=r-2,n=r+2;for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){t.unproject(Tu,[x,y,z]);if(Number.isFinite(Tu[0])){e=Math.min(e,Tu[0]);n=Math.max(n,Tu[0])}}return[e-2,n+2]}")
# The original 1→2 scene camera tween drops the timeline and brings forward its sphere renderer.

# Remove unused Nasdaq navigation, branded header, cookies and recordings from the mounted experience.
root_start=b.index('staticClass:"app"},[n("GLViewer"')
root_end=b.index('};ce._withStripped',root_start)
topics=json.loads((ROOT/'topics.json').read_text())
links=','.join('n("a",{staticClass:"history-portal",attrs:{href:'+json.dumps('/research/'+t['slug']+'/')+',"data-topic-portal":'+json.dumps(t['slug'])+'}},[t._v('+json.dumps(t['title'])+')])' for t in topics)
root=b[root_start:root_end]
root=root.replace('n("Intro",{on:{onCtaClick:t.onIntroClick}}),t._v(" "),','')
root=root.replace('t._v(" "),n("MMenuCTA",{on:{onClick:t.openMMenu}}),t._v(" "),n("MMenu",{ref:"mmenu"}),t._v(" "),t.isAA?t._e():n("Audios",{ref:"audios"}),t._v(" "),n("CookieBanner"),t._v(" "),t.isAA?t._e():n("Rotate")', 't._v(" "),t.isAA?t._e():n("Audios",{ref:"audios"}),t._v(" "),t.$route.name===wl.STORIES?n("div",{staticClass:"history-title"},[n("h1",[t._v("History of Consciousness")])]):t._e(),t.$route.name===wl.STORIES?n("router-link",{staticClass:"history-down",attrs:{to:"/topics","aria-label":"Explore research topics",title:"Explore research topics"}},[t._v("↓")]):t._e(),t.$route.name==="topics"?n("div",{staticClass:"topic-view"},[n("router-link",{staticClass:"topics-back",attrs:{to:"/stories","aria-label":"Return to history",title:"Return to history"}},[t._v("↑")]),n("h1",{staticClass:"topics-heading"},[t._v("Explore consciousness")]),n("nav",{staticClass:"history-portals",attrs:{"aria-label":"Research topics"}},['+links+'])]):t._e()')
assert 'history-portals' in root
b=b[:root_start]+root+b[root_end:]
# Strip the original logo only; keep the original Header sound control.
header_start=b.index('var le=function(){')
logo_start=b.index('[n("router-link"',header_start)+1
sound_start=b.index('t.hasAudio?n("sound-button"',logo_start)
b=b[:logo_start]+b[sound_start:]
# All analytics calls removed; no tracking scripts or cookies retained.
b=re.sub(r'(?:window\.)?dataLayer\.push\(\{[^{}]*\}\)', 'void 0', b)
rep('tuto_step:-1','tuto_step:0')
rep('this.onTouchAdded=t=>{this.pressed=this.raycast(t.coords)}','this.onTouchAdded=t=>{this.pressed=this.timeline.scene.sectionProgress<1.1?this.raycast(t.coords):null}')

rep('this.manager.scene.timeline.maxX/4','0')
rep('t.story.date.getFullYear()))','(t.story.date.getFullYear()<0?"c. "+Math.abs(t.story.date.getFullYear()).toLocaleString("en-US")+" BCE":(t.story.date.getFullYear()===2026?t.story.date.toLocaleDateString("en-US",{month:"short",year:"numeric",timeZone:"UTC"}):t.story.date.getFullYear()))))')
rep('t._v("MEMORY")','t._v("HISTORY")')
rep('n("Footer",{attrs:{hideAbout:!1}})','t._e()')
rep('t._s(t.story.date.getFullYear())','t._s(t.story.date.getFullYear()<0?"c. "+Math.abs(t.story.date.getFullYear()).toLocaleString("en-US")+" BCE":t.story.date.getFullYear())')
rep('Related memories','Related historical entries')
# Reuse the existing renderer verbatim for every portal, with its own viewport and phase.
# Geometry, particle generation, vertex + fragment shaders, background and timeline unchanged.
rep('render(){const t=ze(1-2*(re.store.ui.storypageScroll/this.scene.glview.canvasHeight),.15,1),e=this.scene.cameras.bubbleCamera,n=this.prg;n.use(),n.uMVP(e.getMVP(this.node._wmatrix)),n.uCycles(this.scene.time/60%1*Math.PI*2,this.scene.time/6%1)', 'render(portalPhase=0,portalMatrix=null,portalOpacity=1){const t=portalMatrix?portalOpacity:ze(1-2*(re.store.ui.storypageScroll/this.scene.glview.canvasHeight),.15,1),e=this.scene.cameras.bubbleCamera,n=this.prg;n.use(),n.uMVP(portalMatrix||e.getMVP(this.node._wmatrix)),n.uCycles((this.scene.time/60+portalPhase)%1*Math.PI*2,(this.scene.time/6+portalPhase)%1)')
rep('l=Math.abs(o-2)<.99&&!this.storyIsMilestone;', 'l=Math.abs(o-2)<.99&&!this.storyIsMilestone,portalView=document.querySelector(".history-portals");')
rep('Math.abs(o-2)<.99&&this.bubble.preRender(),this.root.updateWorldMatrix()', 'Math.abs(o-2)<.99&&this.bubble.preRender(),this.root.updateWorldMatrix()')
rep('l&&this.bubble.render(),this.glstate.apply(),this.post.post.render()', '''l&&!portalView&&this.bubble.render(),portalView&&o>1.18&&this.bubble.geomRes.value&&(()=>{const strip=portalView,cr=strip.getBoundingClientRect(),sx=i/window.innerWidth,sy=a/window.innerHeight,cam=this.cameras.bubbleCamera,world=De.mat4.clone(this.bubble.node._wmatrix);world[13]=0;cam.lens.setAutoFov(13*ke),cam.updateViewProjectionMatrix(1,1);const mvp=De.mat4.clone(cam.getMVP(world));Array.from(strip.querySelectorAll("[data-topic-portal]")).forEach((portal,idx)=>{const p=portal.getBoundingClientRect();if(p.bottom<=cr.top||p.top>=cr.bottom||p.right<=cr.left||p.left>=cr.right)return;const x=Math.round(p.left*sx),y=Math.round((window.innerHeight-p.bottom)*sy),w=Math.round(p.width*sx),h=Math.round(p.height*sy);r.viewport(x,y,w,h);this.bubble.render(idx/12,mvp,Pe((o-1.18)/.82))});r.viewport(0,0,i,a)})(),this.glstate.apply(),this.post.post.render()''')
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
.history-title{position:fixed;top:4.5vh;left:4vw;right:4vw;text-align:center;z-index:4;pointer-events:none;color:#fff;}
.history-title h1{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:clamp(36px,5.5vw,96px);font-weight:700;letter-spacing:-.045em;line-height:1.04;margin:0;color:#fff;text-shadow:0 0 14px rgba(235,253,255,.78),0 0 40px rgba(163,231,255,.38);}
.history-down,.topics-back{position:fixed;z-index:8;left:50%;transform:translateX(-50%);width:62px;height:62px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;border:1px solid rgba(236,255,255,.7);border-radius:50%;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:36px;font-weight:300;line-height:1;color:white!important;text-shadow:0 0 12px #b7f7ff;text-decoration:none;transition:box-shadow .3s,border-color .3s;pointer-events:auto;}
.history-down{bottom:5vh;}.topics-back{top:3vh;width:46px;height:46px;font-size:28px;}
.history-down:hover,.history-down:focus-visible,.topics-back:hover,.topics-back:focus-visible{box-shadow:0 0 25px #a8efff66;border-color:#fff;}
.topic-view{position:fixed;inset:0;z-index:5;pointer-events:none;}
.topics-heading{position:fixed;top:9.5vh;left:0;right:0;text-align:center;z-index:5;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:clamp(30px,4vw,58px);font-weight:700;letter-spacing:-.04em;line-height:1.1;margin:0;color:white;text-shadow:0 0 18px rgba(215,250,255,.6);}
.history-portals{position:fixed;left:50%;transform:translateX(-50%);top:19vh;bottom:2vh;width:min(92vw,1220px);z-index:5;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:min(25.1vh,280px);align-content:center;justify-items:center;align-items:center;gap:0;overflow:auto;padding:0;box-sizing:border-box;pointer-events:auto;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.45) transparent;animation:portal-rise 2.6s cubic-bezier(.45,0,.25,1) both;}
.history-portal{width:min(23vw,25vh,278px);height:min(23vw,25vh,278px);display:flex;align-items:center;justify-content:center;box-sizing:border-box;padding:12%;text-align:center;color:#fff!important;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",sans-serif;font-size:clamp(15px,1.95vh,21px);font-weight:750;line-height:1.15;text-decoration:none;text-shadow:0 0 12px #fff,0 1px 5px #224f65;position:relative;}
.history-portal:hover,.history-portal:focus-visible{text-shadow:0 0 16px white,0 0 6px white;outline:1px solid rgba(255,255,255,.6);border-radius:50%;}
@keyframes portal-rise{0%,28%{opacity:0;transform:translate(-50%,35vh)}100%{opacity:1;transform:translate(-50%,0)}}
@media(max-width:760px){.history-title{top:10vh;left:4vw;right:4vw}.history-title h1{font-size:clamp(30px,8vw,58px)}.history-portals{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:42vw;align-content:start;top:18vh;bottom:1vh;width:96vw}.history-portal{width:42vw;height:42vw;font-size:clamp(13px,3.5vw,18px);padding:10%}.topics-heading{top:10vh}.topics-back{top:2vh}}
@media(prefers-reduced-motion:reduce){.history-portals{animation:none;}}
</style>'''
# Keep original gradient, exact original loader line svg; remove its old wordmark and trackers.
page='<!DOCTYPE html><html lang="en"><head><title>History of Consciousness</title><meta charset="utf-8"><meta name="viewport" content="width=device-width, viewport-fit=cover">'+s+css+'<script src="/assets/effects/ripple.js"></script></head><body data-ripple-role="incoming"><div id="app"><div id="loader">'+loader+'</div></div><script src="/assets/nasdaq/main.js"></script></body></html>'
(SITE/'research/index.html').write_text(page)
D=N/'static/datas'
(D/'stories').mkdir(parents=True,exist_ok=True)
rows=json.loads((ROOT/'history-content.json').read_text())
citations=json.loads((ROOT/'history-citations.json').read_text())
assert set(citations)=={row[6] for row in rows}, 'Every timeline entry must have a citation.'
tag_colors={'Egypt':'#cfe3ec','East Asia':'#57f4f4','Islamic philosophy':'#ffcb52','South Asia':'#57f4f4','Mediterranean':'#57f48c','Philosophy':'#ffcb52','Psychology':'#ffa7e0','Science':'#cfe3ec','Near-death research':'#57f4f4','Bereavement & ADC':'#ffa7e0','Lucidity':'#cfe3ec','Survival research':'#ffcb52','Animal consciousness':'#57f48c','Sleep & dreams':'#c7bde9','Archaeology':'#cfe3ec','Mesopotamia':'#ffcb52','Mesoamerica':'#57f48c'}
tags=[{'id':k,'name':k,'color':v} for k,v in tag_colors.items()]
stories=[]
for year,title,tag,typ,desc,source,id in rows:
    date=('-'+year[1:].zfill(6)+'-01-02' if year.startswith('-') else year+'-01-02' if len(year)==4 else year+'-02' if len(year)==7 else year)
    stories.append({'id':id,'title':title,'type':typ,'date':date,'tags':[tag],'authorId':tag,'thumbnail':''})
    ref=citations[id]
    assert ref['url']==source and source.startswith('https://')
    link=lambda url,label: '<a href="'+html.escape(url,quote=True)+'" target="_blank" rel="noopener noreferrer">'+html.escape(label)+'</a>'
    paragraphs=[]
    if ref.get('method'):
        paragraphs.append('<strong>Study design:</strong> '+html.escape(ref['method']))
    paragraphs.append(('<strong>Finding:</strong> ' if ref.get('method') or ref.get('limitations') else '')+html.escape(desc)+' '+link(source,'[1]'))
    if ref.get('limitations'):
        paragraphs.append('<strong>Limitations:</strong> '+html.escape(ref['limitations']))
    citation='<strong>Reference [1]:</strong> '+link(source,ref['citation'])
    if ref.get('online_publication'):
        citation+='<br>First published online: '+html.escape(ref['online_publication'])
    if ref.get('pmid'):
        citation+='<br>'+link('https://pubmed.ncbi.nlm.nih.gov/'+ref['pmid']+'/', 'PubMed '+ref['pmid'])
    if ref.get('doi'):
        citation+=' · '+link('https://doi.org/'+ref['doi'], 'Publisher / DOI')
    paragraphs.append(citation)
    if ref.get('additional_reference'):
        additional=ref['additional_reference']
        paragraphs.append('<strong>Reference [2]:</strong> '+link(additional['url'],additional['citation']))
    paragraphs.append('<em>'+html.escape(ref['review_status'])+'</em>')
    (D/'stories'/f'{id}.json').write_text(json.dumps({'medias':[],'text':'<br><br>'.join(paragraphs)}))
authors=[{'id':k,'name':k,'role':'&nbsp;','dep':'&nbsp;','seniority':'&nbsp;','loc':'&nbsp;'} for k in tag_colors]
(D/'stories.json').write_text(json.dumps({'tags':tags,'authors':authors,'stories':stories}))
