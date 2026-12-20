// Hero copy laid over background effects, so each demo shows the effect doing its real job:
// sitting behind a headline. Styles live in fx.css and standalone.css (.fx-hero).
import {h} from './dom.js';
export function heroCopy(stage,{kicker='',title='',text='',light=false,align='center'}={}){
  const el=h('div',{class:'fx-hero'+(light?' light':'')+(align==='left'?' left':'')},kicker?h('p',{class:'k'},kicker):null,h('h3',{},title),text?h('p',{},text):null);
  stage.append(el);return el;
}
