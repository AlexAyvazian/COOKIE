import {boot} from './kit/shell.js';
const root=document.querySelector('.topic-hero[data-fx]');
if(root){
  const name=root.dataset.fx;
  import('./effects/'+name+'.js').then(fx=>{boot(fx)}).catch(err=>{
    console.error(err);
    const error=root.querySelector('.fx-error');
    if(error){error.hidden=false;error.textContent='Animation unavailable on this device.'}
  });
}
