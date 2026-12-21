"""Targeted adaptations of the supplied WebGL engine; no new renderer."""
from pathlib import Path

def adapt(b):
    def rep(a,c):
        nonlocal b
        assert a in b, a[:120]
        b=b.replace(a,c)
    # Three separated ribbons, built by grouping the existing 48 particle strips.
    rep('this.numlines=32','this.numlines=48')
    rep('(t-n/2)/(n-1)','(Math.floor(t/(n/3))-1)*.52+((t%(n/3))/(n/3-1)-.5)*.32')
    rep('this.line_space=5.12','this.line_space=7.2')
    rep('this.noise_amount=2','this.noise_amount=2.65')
    # The shared shader is used by the wave, particles and hover lines.
    # Keep its JS sampling function in exact agreement.
    rep('position.y = NOISE_AMOUNT * sumComponents( deltaY );','position.y = NOISE_AMOUNT * sumComponents( deltaY ) + 1.25*sin(params.y*2.4) + .55*sin(params.x*2.2+params.y*4.0);')
    rep('e[1]=this.noise_amount*a,n[1]=this.noise_amount*o','e[1]=this.noise_amount*a+1.25*Math.sin(t[1]*2.4)+.55*Math.sin(t[0]*2.2+t[1]*4),n[1]=this.noise_amount*o+.55*2.2*Math.cos(t[0]*2.2+t[1]*4)')
    # Categories share three semantic bands, each placed on an actual ribbon.
    rep('for(let e=0;e<o.length;e++){const n=Math.round((e+1)*c);s.set(o[e].id,(n-t/2)/(t-1))}',
        '''const bands=[["Egypt","Mesopotamia","Mediterranean","East Asia","South Asia","Mesoamerica","Islamic philosophy","Archaeology","Philosophy"],["Near-death research","Survival research","Bereavement & ADC","Lucidity"],["Science","Psychology","Animal consciousness","Sleep & dreams"]];for(let i=0;i<bands.length;i++)bands[i].forEach((tag,j)=>s.set(tag,(i-1)*.52+(j/(Math.max(1,bands[i].length-1))-.5)*.30));''')
    rep('l.params[1]=s.get(n.tag.id)','l.params[1]=s.get(n.tag.id)||0')
    # Widen particle buffer and tint original sprite textures by category.
    rep('const ts=new Float32Array(256)','const ts=new Float32Array(1024)')
    rep('a=n.focus?za(n.story.tag.color):o','a=za(n.story.tag.color)')
    rep('const e=this.timeline.scene.glview.canvasWidth<600?2:1,n=this.culled.filter(t=>"minor"===t.type);n.length>0&&this.particlesRenderer.render(n,{particleSize:.15*e,texture:this.texSpotMinor.value,globalOpacity:t});const r=this.culled.filter(t=>"major"===t.type);r.length>0&&this.particlesRenderer.render(r,{particleSize:.15*e,texture:this.texSpotMajor.value,globalOpacity:t})',
        '''const e=this.timeline.scene.glview.canvasWidth<600?1.6:1;const groups=[[],[],[]];for(const spot of this.culled){if(spot.type==="milestone")continue;const lane=Math.abs(spot.params[1])<.2?1:spot.params[1]<0?0:2;groups[lane].push(spot)}groups.forEach((g,i)=>{if(g.length)this.particlesRenderer.render(g,{particleSize:[.125,.195,.152][i]*e,texture:(i===1?this.texSpotMajor:this.texSpotMinor).value,globalOpacity:t})})''')
    # Reuse the original milestone circle DOM and distinguish its existing rings by band.
    rep('attrs:{"data-id":t.hs_data.id}', 'attrs:{"data-id":t.hs_data.id,"data-band":t.story.tag.id}')
    # Change the existing camera's eased orbit and the actual 3D target.
    rep('this._dist=15,this._baseAngle=.3','this._dist=17,this._baseAngle=.3')
    rep('this.cam.x=this._scroll,od[0]=this._tscroll,od[1]=od[2]=0,this.manager.scene.timeline.mandoline.evaluate([this._tscroll/this.manager.scene.timeline.mandoline.line_length,0],this._wavePosition||(this._wavePosition=De.vec3.create()),this._waveNormal||(this._waveNormal=De.vec3.create())),this._height+=.1*(ze(this._targetHeight+.30*ze((this._wavePosition[1]||0)/1.8,-1,1),-.56,.56)-this._height),this.cam.z=this._dist*Math.cos(this._baseAngle+this._height),this.cam.y=this._dist*Math.sin(this._baseAngle+this._height)',
        '''const wave=this.manager.scene.timeline.mandoline,phase=this._tscroll/wave.line_length,reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches,bank=reduced?0:.40*Math.sin(phase*2.6)+.19*Math.sin(phase*4.1),side=reduced?0:.25*Math.sin(phase*1.85);wave.evaluate([phase,side],this._wavePosition||(this._wavePosition=De.vec3.create()),this._waveNormal||(this._waveNormal=De.vec3.create())),this._height=Number.isFinite(this._height)?this._height:0,this._height+=.075*(ze(this._targetHeight+.48+bank+.18*ze((this._wavePosition[1]||0)/2,-1,1),-.27,.96)-this._height),this.cam.x=this._scroll+(reduced?0:2.5*Math.sin(phase*2.6)),od[0]=this._tscroll,od[1]=.62*(this._wavePosition[1]||0)+.95*Math.cos(this._baseAngle+this._height),od[2]=.65*(this._wavePosition[2]||0)-.95*Math.sin(this._baseAngle+this._height),this.cam.z=od[2]+this._dist*Math.cos(this._baseAngle+this._height),this.cam.y=od[1]+this._dist*Math.sin(this._baseAngle+this._height)'''.replace('const wave=', '(()=>{const wave=' )+'})()')
    # Original comma-expression continues after the replacement, so the IIFE must be used.
    return b

CSS='''

/* Protect the fixed title during the steepest camera banks. */
.hotspots_layer {mask-image:linear-gradient(to bottom,transparent 0,transparent 12vh,#000 17vh,#000 100%);}
/* Category forms use the extracted milestone ring elements. */
.hotspot:is([data-band="Near-death research"],[data-band="Survival research"],[data-band="Bereavement & ADC"],[data-band="Lucidity"]) .ellipse {border-color:#a9f7ff!important;}
.hotspot:is([data-band="Near-death research"],[data-band="Survival research"],[data-band="Bereavement & ADC"],[data-band="Lucidity"]) .e2 {border-width:2px!important;box-shadow:0 0 15px #9cecff66;}
.hotspot:is([data-band="Science"],[data-band="Psychology"],[data-band="Animal consciousness"],[data-band="Sleep & dreams"]) .e2 {border-style:dashed!important;border-color:#bcd6ff!important;}
.hotspot:is([data-band="Science"],[data-band="Psychology"],[data-band="Animal consciousness"],[data-band="Sleep & dreams"]) .e3 {border-radius:44% 56% 50% 50%!important;}
.hotspot:is([data-band="Egypt"],[data-band="Mesopotamia"],[data-band="Mediterranean"],[data-band="East Asia"],[data-band="South Asia"],[data-band="Mesoamerica"],[data-band="Islamic philosophy"],[data-band="Archaeology"],[data-band="Philosophy"]) .e1 {border-radius:40% 60% 47% 53%!important;border-color:#e8e9cf!important;}
'''
if __name__=='__main__':
    root=Path(__file__).resolve().parent
    p=root/'site/assets/nasdaq/1.bundle.js'
    p.write_text(adapt(p.read_text()))
    p=root/'site/research/index.html'
    h=p.read_text();p.write_text(h.replace('</style><script src="/assets/effects/ripple.js">',CSS+'</style><script src="/assets/effects/ripple.js">'))
