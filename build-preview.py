from pathlib import Path
from html import escape
import json, shutil
ROOT=Path(__file__).resolve().parent
SITE=ROOT/'site'
ASSETS=SITE/'assets'/'effects'
ASSETS.mkdir(parents=True, exist_ok=True)
# Both supplied WebGL bundles are reused; only color coefficients and paused first-frame rendering are customized.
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
        assert b.count('clear:"#0a0a12",tone:!1')==1
        b=b.replace('clear:"#0a0a12",tone:!1','alpha:!0,tone:!1')
    (ASSETS/name).write_text(b)
    shutil.copy(ROOT/'vendor'/slug/'LICENSE.txt', ASSETS/(name+'.LICENSE.txt'))

def controls(params):
    return ''.join(f'<input type="hidden" data-fx-param="{k}" data-fx-type="{ "number" if isinstance(v,(float,int)) else "color" if v.startswith("#") else "choice"}" value="{escape(str(v))}">' for k,v in params.items())

def head(title,script=None):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>{escape(title)}</title><link rel="stylesheet" href="/assets/styles.css">{f'<script defer src="/assets/effects/{script}"></script>' if script else ''}</head>'''

def nav(current=''):
    return f'''<header class="topbar"><a class="brand" href="/">Consciousness</a><nav aria-label="Research topics"><a href="/research/"{' aria-current="page"' if current=='research' else ''}>Research</a><a href="/research/nde/"{' aria-current="page"' if current=='nde' else ''}>NDEs</a><a href="/research/adc/"{' aria-current="page"' if current=='adc' else ''}>ADCs</a></nav></header>'''

params={'c1':'#2438b2','c2':'#3255dd','c3':'#22aabd','c4':'#6653c8','speed':.24,'swirl':.85,'grain':.035}
(SITE/'index.html').write_text(head('Consciousness','mesh.js')+f'''<body class="landing"><main class="landing-main"><article class="intro" data-fx="shader-mesh-gradient"><div class="fx-stage mesh-surface" aria-hidden="true"></div>{controls(params)}<h1><a href="/research/" aria-label="Consciousness — enter research">Consciousness</a></h1></article></main></body></html>''')
research=SITE/'research';research.mkdir(exist_ok=True)
(research/'index.html').write_text(head('Research · Consciousness')+f'''<body>{nav('research')}<main class="directory"><h1>Research</h1><div class="topic-list"><a class="topic-link" href="/research/nde/"><div><h2>Near-death experiences</h2><p>Accounts, recurring features and reported perceptions.</p></div><span aria-hidden="true">↗</span></a><a class="topic-link" href="/research/adc/"><div><h2>After-death communications</h2><p>Reported encounters, signs and experiences of connection.</p></div><span aria-hidden="true">↗</span></a></div></main></body></html>''')
for slug,title,description,p in [('nde','Near-death experiences','Explore accounts, documented observations and recurring features.',{'wobble':.17,'freq':1.2,'speed':.32,'pull':.36,'palette':'oil'}),('adc','After-death communications','Explore reported experiences, encounters and their circumstances.',{'wobble':.24,'freq':1.45,'speed':.24,'pull':.28,'palette':'pearl'})]:
    folder=research/slug;folder.mkdir(exist_ok=True)
    (folder/'index.html').write_text(head(f'{title} · Consciousness','blob.js')+f'''<body class="topic-page {slug}">{nav(slug)}<main><article class="topic-hero" data-fx="sculptural-3d-blob"><div class="fx-stage blob-surface" aria-hidden="true"></div>{controls(p)}<div class="hero-content"><h1>{escape(title)}</h1><p>{escape(description)}</p></div></article><section class="research-status"><h2>Research workspace</h2><p>The research database is not connected to this design preview.</p><a href="/research/">All topics</a></section></main></body></html>''')
