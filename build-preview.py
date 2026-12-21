from pathlib import Path
from html import escape
import json, shutil
ROOT=Path(__file__).resolve().parent
SITE=ROOT/'site'
ASSETS=SITE/'assets'/'effects'
ASSETS.mkdir(parents=True, exist_ok=True)
# Keep supplied WebGL effects; adjust color, initial pose and paused rendering.
for slug, name in [('sculptural-3d-blob','blob.js'),('shader-mesh-gradient','mesh.js')]:
    src=ROOT/'vendor'/slug/'effect.bundle.js'
    b=src.read_text()
    old='requestAnimationFrame(X),pM(document)'
    assert b.count(old)==1
    b=b.replace(old,'V(),requestAnimationFrame(X),pM(document)')
    old='new ResizeObserver(I).observe(t)'
    assert b.count(old)==1
    b=b.replace(old,'new ResizeObserver(()=>{I();if(o.paused)V()}).observe(t)')
    if name=='blob.js':
        colors='oil:[[.5,.5,.5],[.5,.5,.5],[1,1,1],[0,.33,.67]],pearl:[[.85,.83,.86],[.15,.15,.18],[1,1,1],[0,.1,.2]]'
        assert b.count(colors)==1
        b=b.replace(colors,'oil:[[.24,.53,.65],[.24,.38,.35],[1,1,1],[.17,.44,.77]],pearl:[[.32,.58,.73],[.21,.29,.25],[1,1,1],[.19,.46,.78]]')
        # Third original preset (Lava) retains its lumpy form with restrained amber/orange accents.
        lava='lava:[[.5,.2,.05],[.5,.3,.1],[1,.8,.6],[0,.15,.3]]'
        assert b.count(lava)==1
        b=b.replace(lava,'lava:[[.40,.34,.48],[.36,.18,.3],[1,1,1],[0,.08,.54]]')
        # Each topic has a distinct noise phase, proportions and orientation.
        assert b.count('n.add(l),Pm(s,')==1
        b=b.replace('n.add(l),Pm(s,','l.scale.set(e.sx||1,e.sy||1,e.sz||1),l.rotation.z=e.tilt||0,n.add(l),Pm(s,')
        assert b.count('h=new mn.Vector3(0,0,1),u=0,d=0')==1
        b=b.replace('h=new mn.Vector3(0,0,1),u=0,d=0','h=new mn.Vector3(0,0,1),u=e.phase||0,d=0')
        assert b.count('clear:"#0a0a12",tone:!1')==1
        b=b.replace('clear:"#0a0a12",tone:!1','alpha:!0,tone:!1')
    if name=='mesh.js':
        # Keep the vendor bundle intact and adapt only its fragment and fifth uniform.
        # The renderer itself (LinearSRGBColorSpace) stays unchanged.
        source=(ROOT/'vendor'/slug/'src/effects/shader-mesh-gradient.js').read_text()
        original=source.split('const FRAG=`',1)[1].split('`;',1)[0]
        custom=(ROOT/'landing-mesh.frag').read_text().strip()
        assert b.count(original)==1
        b=b.replace(original,custom)
        replacements=[
            ('uC4:{value:t("c4")},uSwirl:', 'uC4:{value:t("c4")},uC5:{value:t("c5")},uSwirl:'),
            ('["c1","c2","c3","c4"].forEach', '["c1","c2","c3","c4","c5"].forEach'),
        ]
        for old,new in replacements:
            assert b.count(old)==1,old
            b=b.replace(old,new)
    (ASSETS/name).write_text(b)
    shutil.copy(ROOT/'vendor'/slug/'LICENSE.txt', ASSETS/(name+'.LICENSE.txt'))

def controls(params):
    return ''.join(f'<input type="hidden" data-fx-param="{k}" data-fx-type="{ "number" if isinstance(v,(float,int)) else "color" if v.startswith("#") else "choice"}" value="{escape(str(v))}">' for k,v in params.items())

def head(title,script=None,ripple=False):
    ripple_script='<script src="/assets/effects/ripple.js"></script>' if ripple else ''
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>{escape(title)}</title><link rel="stylesheet" href="/assets/styles.css">{f'<script defer src="/assets/effects/{script}"></script>' if script else ''}{ripple_script}</head>'''

def nav(current=''):
    active=' aria-current="page"' if current=="research" else ""
    return f'<header class="topbar"><a class="brand" href="/">Consciousness</a><nav aria-label="Research topics"><a href="/research/"{active}>All topics</a></nav></header>'

params={'c1':'#01efac','c2':'#01cbae','c3':'#2082a6','c4':'#524096','c5':'#5f2a84','speed':1.48,'swirl':3,'grain':0}
(SITE/'index.html').write_text(head('Consciousness','mesh.js',ripple=True)+f'''<body class="landing" data-ripple-role="outgoing"><main class="landing-main"><article class="intro" data-fx="shader-mesh-gradient"><div class="fx-stage mesh-surface" aria-hidden="true"></div>{controls(params)}<h1><a data-ripple-link href="/research/" aria-label="Consciousness — enter research">Consciousness</a></h1></article></main></body></html>''')
research=SITE/'research';research.mkdir(exist_ok=True)
topics=json.loads((ROOT/'topics.json').read_text())
assert len({t['slug'] for t in topics})==len(topics)
assert len({(t['phase'],*t['scale'],t['tilt']) for t in topics})==len(topics)
links=''.join(f'<a class="topic-link" href="/research/{t["slug"]}/"><div><h2>{escape(t["title"])}</h2><p>{escape(t["description"])}</p></div><span aria-hidden="true">↗</span></a>' for t in topics)
(research/'index.html').write_text(head('Research · Consciousness',ripple=True)+f'<body data-ripple-role="incoming">{nav("research")}<main class="directory"><h1>Research</h1><div class="topic-list">{links}</div></main></body></html>')
for t in topics:
    slug,title,description=t['slug'],t['title'],t['description']
    p={k:t[k] for k in ['wobble','freq','speed','pull','phase','tilt']}
    p.update(palette=t['preset'],sx=t['scale'][0],sy=t['scale'][1],sz=t['scale'][2])
    folder=research/slug;folder.mkdir(exist_ok=True)
    (folder/'index.html').write_text(head(f'{title} · Consciousness','blob.js')+f'<body class="topic-page {slug}" data-preset="{t["preset"]}">{nav(slug)}<main><article class="topic-hero" data-fx="sculptural-3d-blob"><div class="fx-stage blob-surface" aria-hidden="true"></div>{controls(p)}<div class="hero-content" data-title-length="{len(title)}"><h1>{escape(title)}</h1><p>{escape(description)}</p></div><button type="button" class="motion-toggle" data-fx-pause aria-pressed="false">Pause motion</button></article><section class="research-status"><h2>Research workspace</h2><p>The research database is not connected to this design preview.</p><a href="/research/">All topics</a></section></main></body></html>')
