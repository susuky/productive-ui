'use strict';
const views={desktop:{width:1440,height:900,label:'Desktop'},phone:{width:390,height:640,label:'Phone'},narrow:{width:320,height:568,label:'Small phone'},short:{width:320,height:360,label:'Short phone'},shortWide:{width:390,height:400,label:'Short phone'}};
const params=new URLSearchParams(location.search);
let device=views[params.get('view')]?params.get('view'):(matchMedia('(max-width:700px)').matches?'phone':'desktop');
let textSize=params.get('text')==='200'?200:100;
let phase=params.get('version')==='before'?'before':'refined';
function render(updateURL=false){
 const view=views[device],url='v08/iteration-9/screens/matched-'+(phase==='before'?'before':'after')+'-'+view.width+'x'+view.height+'-text'+textSize+'.png',img=document.getElementById('study-image');
 document.getElementById('study-viewport').value=device+'-'+textSize;
 for(const b of document.querySelectorAll('button[data-phase]'))b.setAttribute('aria-pressed',String(b.dataset.phase===phase));
 document.getElementById('comparison-grid').dataset.device=device==='desktop'?'desktop':(view.width===320?'short':'phone');
 img.src=url;img.width=view.width;img.height=view.height;
 img.alt=(phase==='before'?'Previous':'Current')+' Squoosh with '+textSize+' percent text, AVIF quality controls and the same photograph at '+view.width+' by '+view.height;
 document.getElementById('study-image-link').href=url;
 document.getElementById('capture').textContent=view.width+' × '+view.height+' · '+textSize+'% text · '+(phase==='before'?'Iteration 8':'Iteration 9')+' · Same Large photo, AVIF quality 50, Resize 800 × 536 and automatic Fit.';
 if(updateURL){history.replaceState(null,'','?view='+device+'&text='+textSize+'&version='+phase);document.getElementById('study-status').textContent=view.label+', '+textSize+' percent text, '+(phase==='before'?'Before':'After')+'.';}
}
document.querySelectorAll('button[data-phase]').forEach(b=>b.addEventListener('click',()=>{phase=b.dataset.phase;render(true);}));
document.getElementById('study-viewport').addEventListener('change',e=>{const parts=e.target.value.split('-');device=parts[0];textSize=Number(parts[1]);render(true);});
render();
