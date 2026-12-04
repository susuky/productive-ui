'use strict';
const views={phone:{width:390,height:844,label:'Phone'},short:{width:320,height:568,label:'Small phone'},desktop:{width:1440,height:900,label:'Desktop'}};
const params=new URLSearchParams(location.search);
let device=views[params.get('view')]?params.get('view'):matchMedia('(max-width:360px)').matches?'short':matchMedia('(max-width:760px)').matches?'phone':'desktop';
let phase=params.get('version')==='before'?'before':'refined';
function render(updateURL=false){
 document.getElementById('study-viewport').value=device;
 const view=views[device],url='v07/'+phase+'-photo-'+device+'-fit.jpg',img=document.getElementById('study-image');
 for(const b of document.querySelectorAll('button[data-device]'))b.setAttribute('aria-pressed',String(b.dataset.device===device));
 for(const b of document.querySelectorAll('button[data-phase]'))b.setAttribute('aria-pressed',String(b.dataset.phase===phase));
 document.getElementById('comparison-grid').dataset.device=device;
 img.src=url;img.width=view.width;img.height=view.height;
 img.alt=(phase==='before'?'Previous':'Current')+' Squoosh refinement after one Fit action on the same large photograph at '+view.width+' by '+view.height;
 document.getElementById('study-image-link').href=url;
 document.getElementById('capture').textContent=view.width+' × '+view.height+' · '+(phase==='before'?'Previous refinement':'Current refinement')+' · The same included Large photo after one Fit action.';
 if(updateURL){history.replaceState(null,'','?view='+device+'&version='+phase);document.getElementById('study-status').textContent=view.label+', '+(phase==='before'?'Before':'After')+'.';}
}
document.querySelectorAll('button[data-device]').forEach(b=>b.addEventListener('click',()=>{device=b.dataset.device;render(true);}));
document.querySelectorAll('button[data-phase]').forEach(b=>b.addEventListener('click',()=>{phase=b.dataset.phase;render(true);}));
document.getElementById('study-viewport').addEventListener('change',e=>{device=e.target.value;render(true);});
render();
