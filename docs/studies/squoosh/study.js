'use strict';
const views={phone:{width:390,height:640,label:'Phone'},short:{width:320,height:360,label:'Short phone'},desktop:{width:1440,height:900,label:'Desktop'}};
const params=new URLSearchParams(location.search);
let device=views[params.get('view')]?params.get('view'):(matchMedia('(max-width:700px)').matches?'phone':'desktop');
let phase=params.get('version')==='before'?'before':'refined';
function render(updateURL=false){
 document.getElementById('study-viewport').value=device;
 const view=views[device],url='../../reviews/v08/squoosh-iteration-8/screens/'+(phase==='before'?'before':'after')+'-'+view.width+'x'+view.height+'-quality.png',img=document.getElementById('study-image');
 for(const b of document.querySelectorAll('button[data-device]'))b.setAttribute('aria-pressed',String(b.dataset.device===device));
 for(const b of document.querySelectorAll('button[data-phase]'))b.setAttribute('aria-pressed',String(b.dataset.phase===phase));
 document.getElementById('comparison-grid').dataset.device=device;
 img.src=url;img.width=view.width;img.height=view.height;
 img.alt=(phase==='before'?'Previous':'Current')+' Squoosh quality controls and the same large photograph at '+view.width+' by '+view.height;
 document.getElementById('study-image-link').href=url;
 document.getElementById('capture').textContent=view.width+' × '+view.height+' · '+(phase==='before'?'Iteration 7':'Iteration 8')+' · Same Large photo, WebP quality 60, Resize 1280 × 857 and automatic Fit.';
 if(updateURL){history.replaceState(null,'','?view='+device+'&version='+phase);document.getElementById('study-status').textContent=view.label+', '+(phase==='before'?'Before':'After')+'.';}
}
document.querySelectorAll('button[data-device]').forEach(b=>b.addEventListener('click',()=>{device=b.dataset.device;render(true);}));
document.querySelectorAll('button[data-phase]').forEach(b=>b.addEventListener('click',()=>{phase=b.dataset.phase;render(true);}));
document.getElementById('study-viewport').addEventListener('change',e=>{device=e.target.value;render(true);});
render();
