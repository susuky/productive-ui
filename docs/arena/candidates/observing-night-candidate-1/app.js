'use strict';
const $ = s => document.querySelector(s);
const paths = {
 folder:'M3 19V5h7l2 3h9v11z M3 11h18',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 calendar:'M3 6h18v15H3z M7 3v5m10-5v5M3 11h18',
 pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 check:'M4 12l5 5L20 6', skip:'M5 5v14l10-7z M19 5v14',
 notes:'M5 3h14v14l-4 4H5zM9 8h6m-6 5h4m1 8v-5h5',
 edit:'M4 16L16 4l4 4L8 20H4z M13 7l4 4',
 up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',
 next:'M3 12h17m-6-6 6 6-6 6', undo:'M9 4 3 10l6 6M4 10h9a7 7 0 0 1 7 7v2',
 planned:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0'
};
const icon = n => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'"/></svg>';
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const statuses = ['planned','observed','skipped'];
const label = s => s[0].toUpperCase()+s.slice(1);
const symbols = {planned:'planned',observed:'check',skipped:'skip'};
const key='hollow-ridge.observing-night.v1';
const compact=matchMedia('(max-width: 800px)');
const list=$('#targets'), detail=$('#detail'), note=$('#note'), query=$('#query'), next=$('#next');
const rows=new Map();
let night, selected, pending, committed=true, nextTarget;
const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[\s'’\-]/g,'');
function error(message=''){
 $('#error').textContent=message;
 $('#error').hidden=!message;
}
function save(){
 try{
  localStorage.setItem(key, JSON.stringify(night));
  committed=true;
 }catch{committed=false}
 saveIndicator();
}
function saveIndicator(){
 $('#saved').textContent=committed?'Saved on this device':'Local save failed. Download JSON to keep your changes.';
 $('#saved').classList.toggle('failed',!committed);
}
function activate(data){
 night=data;
 $('#download').disabled=query.disabled=false;
 selected=night.targets.find(t=>t.status==='planned')||night.targets[0];
 query.value='';
 $('#club').textContent=night.club;
 $('#sample').hidden=!night.synthetic;
 $('time').textContent=new Date(night.night+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 $('#site').textContent=night.site;
 $('.workspace').append(detail);
 rows.clear();
 list.replaceChildren();
 for(const t of night.targets){
  const li=document.createElement('li');
  li.innerHTML='<div class="row"><button class="select"><span class="num"></span><span class="thumb" aria-hidden="true"></span><span class="who"><strong></strong><span class="sub"></span></span><span class="time"></span><span class="flag"></span></button><div class="move"><button>'+icon('up')+'</button><button>'+icon('down')+'</button></div></div>';
  const find=s=>li.querySelector(s);
  find('strong').textContent=t.name;
  const catalog=document.createElement('b');
  catalog.textContent=t.id;
  const type=document.createElement('span');
  type.textContent=t.type;
  find('.sub').append(catalog,type);
  const duration=find('.time');
  duration.textContent=t.minutes+' min';
  const inlineDuration=duration.cloneNode(true);
  inlineDuration.className='inline-time';
  find('.sub').append(inlineDuration);
  find('.thumb').append(paint(t.id,140));
  const select=find('.select');
  select.onclick=()=>{selected=t;draw();reveal(li)};
  li.querySelectorAll('.move button').forEach((b,i)=>{
   const name='Move '+t.id+' '+(i?'down':'up');
   b.title=name;
   b.setAttribute('aria-label',name);
   b.onclick=()=>move(t,i?1:-1,b);
  });
  rows.set(t,li);
  list.append(li);
 }
 note.value='';
 detail.classList.remove('writing');
 $('#showNote').setAttribute('aria-expanded','false');
 draw(true);
}
function reveal(li){
 if(!li)return;
 const r=li.getBoundingClientRect(), top=$('.tools').getBoundingClientRect().bottom+5;
 if(r.top<top||r.bottom>innerHeight-6)li.scrollIntoView({block:'nearest'});
}
function move(t,delta,button){
 const a=night.targets,from=a.indexOf(t),to=from+delta;
 if(to<0||to>=a.length)return;
 const sibling=rows.get(a[to]);
 a.splice(from,1);a.splice(to,0,t);
 const li=rows.get(t);
 if(delta>0)sibling.after(li);else sibling.before(li);
 save();draw();
 button.focus({preventScroll:true});reveal(li);
 announce(t.id+' moved to position '+(to+1)+' of '+a.length);
}
function announce(message){$('#announce').textContent=message}
function draw(force=false){
 const all=night.targets, term=norm(query.value);
 const matches=all.filter(t=>norm(t.name).includes(term)||norm(t.id).includes(term));
 if(!matches.includes(selected))selected=matches[0];
 nextTarget=all.find(t=>t.status==='planned');
 next.disabled=!nextTarget;
 next.innerHTML=nextTarget?'<b>Next '+icon('next')+'</b><span></span><strong></strong>':icon('check')+' Night complete';
 if(nextTarget){
  next.querySelector('span').textContent=nextTarget.id;
  next.querySelector('strong').textContent=nextTarget.name;
 }
 $('#segments').innerHTML=all.map(t=>'<i class="'+t.status+'"></i>').join('');
 $('#counts').innerHTML=statuses.map(s=>'<span class="'+s+'">'+all.filter(t=>t.status===s).length+' '+s+'</span>').join('');
 for(const [i,t] of all.entries()){
  const li=rows.get(t),find=s=>li.querySelector(s);
  li.hidden=!matches.includes(t);
  li.classList.toggle('active',t===selected);
  find('.num').textContent=String(i+1).padStart(2,'0');
  find('.select').setAttribute('aria-pressed',String(t===selected));
  find('.select').setAttribute('aria-description',[t.type,t.constellation,t.status,i+1+' of '+all.length].join(', '));
  const flag=find('.flag');
  flag.className='flag '+t.status+(t===nextTarget?' first':'');
  flag.innerHTML=icon(t===nextTarget?'next':symbols[t.status])+'<span>'+(t===nextTarget?'Next':label(t.status))+'</span>';
  find('.move button').setAttribute('aria-disabled',String(i===0));
  find('.move button:last-child').setAttribute('aria-disabled',String(i===all.length-1));
 }
 $('#empty').hidden=!!selected;
 detail.hidden=!selected;
 if(!selected){$('.workspace').append(detail);return}
 const t=selected;
 if(force||detail.dataset.id!==t.id){
  detail.dataset.id=t.id;
  $('#art').replaceChildren(paint(t.id,900));
  $('#identity').textContent=t.id;
  $('h2').textContent=t.name;
  $('#objectType').textContent=t.type+' · '+t.constellation;
  $('#facts').textContent=[t.type,t.constellation,t.minutes+' min'].join('  ·  ');
  note.value=t.note;
  note.setAttribute('aria-label','Notes for '+t.name+', '+t.id);
  notePreview();
 }
 const parent=compact.matches?rows.get(t):$('.workspace');
 if(detail.parentElement!==parent)parent.append(detail);
 $('#state').className=t.status;
 $('#state').textContent=label(t.status);
 for(const s of statuses.slice(1)){
  const b=$('#'+s),active=t.status===s;
  b.setAttribute('aria-pressed',String(active));
  b.innerHTML=icon(active?'undo':symbols[s])+'<span>'+(active?'Undo '+(s==='skipped'?'skip':'observation'):label(s))+'</span>';
  b.setAttribute('aria-label',active?b.textContent+' for '+t.id+', return to planned':'Mark '+t.id+' '+s);
 }
 saveIndicator();
}
function notePreview(){
 $('#showNote span').textContent=selected.note.trim()||'Add notes';
 const prompt=detail.classList.contains('writing')?'Close notes':'Edit notes';
 $('#showNote').setAttribute('aria-label',prompt+' for '+selected.id+' · '+$('#showNote span').textContent);
}
$('#showNote').onclick=()=>{
 const opened=detail.classList.toggle('writing');
 $('#showNote').setAttribute('aria-expanded',String(opened));
 notePreview();
 if(opened){note.focus();reveal(rows.get(selected))}
};
note.oninput=()=>{selected.note=note.value;notePreview();save()};
for(const s of statuses.slice(1)){
 $('#'+s).onclick=()=>{
  selected.status=selected.status===s?'planned':s;
  save();draw();announce(selected.id+' '+selected.status+'. '+next.textContent);
 };
}
query.oninput=()=>{draw();if(window.scrollY>$('.queue').offsetTop)window.scrollTo(0,$('.queue').offsetTop)};
$('#clear').onclick=()=>{query.value='';draw();query.focus()};
next.onclick=()=>{
 selected=nextTarget;query.value='';draw();
 const row=rows.get(selected);
 row.querySelector('.select').focus({preventScroll:true});reveal(row);
};
compact.onchange=()=>{if(night)draw()};
$('#download').onclick=()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(night,null,2)+'\n'],{type:'application/json'}));
 const a=document.createElement('a');
 a.href=url;a.download=night.sessionId+'-'+night.night+'.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
};
function valid(d){
 return d&&['sessionId','night','club','site'].every(k=>typeof d[k]==='string')&&typeof d.synthetic==='boolean'&&
 Array.isArray(d.targets)&&d.targets.length>0&&d.targets.every(t=>t&&['id','name','constellation','type','note'].every(k=>typeof t[k]==='string')&&t.id.trim()&&Number.isFinite(t.minutes)&&statuses.includes(t.status))&&new Set(d.targets.map(t=>t.id)).size===d.targets.length;
}
$('#open').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{
  const data=JSON.parse(await f.text());
  if(!valid(data))throw Error();
  pending=data;
  error();
  $('#preview').textContent=[data.club,data.night,data.targets.length+' targets'].join(' · ');
  $('dialog').returnValue='';$('dialog').showModal();
 }catch{error('Could not open this file. Choose a night JSON with unique catalog IDs and valid results.')}
};
$('dialog').onclose=()=>{
 if($('dialog').returnValue==='open'){activate(pending);save();window.scrollTo(0,0)}
 pending=null;
};
async function start(){
 $('#download').disabled=$('#open').disabled=query.disabled=true;
 let data;
 try{data=JSON.parse(localStorage.getItem(key))}catch{}
 try{
  if(!valid(data))data=await (await fetch('night.json')).json();
  activate(data);save();
 }catch(e){error('Could not load night.json. Reload or open a saved night.');console.error(e)}
 $('#open').disabled=false;
}
start();
