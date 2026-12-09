import {animateArrival,animateTo} from '../after/assets/production.mjs';
const $=id=>document.getElementById(id);
const input=await fetch('./input.json').then(r=>r.json());
document.documentElement.dataset.layout=new URLSearchParams(location.search).get('layout')==='ledger'?'ledger':'chart';
const storageKey='tide-room-demo-352';
let log=JSON.parse(localStorage.getItem(storageKey)||'null');
let selected=log?.selected||input.records[0].id;
let animation=null;
const points=new Map();
function persist(){localStorage.setItem(storageKey,JSON.stringify({...log,selected}));}
function selectedRecord(){return log?.records.find(record=>record.id===selected)||log?.records[0];}
function moveMarker(animate=true){
  const point=points.get(selected);if(!point)return;
  const target={transform:'translate('+(point.x-7)+'px,'+(point.y-7)+'px)'};
  if(animate) animation=animateTo($('marker'),target,{milliseconds:240});
  else $('marker').style.transform=target.transform;
}
function renderChart(){
  const width=$('plot').clientWidth,height=$('plot').clientHeight;
  $('chart').setAttribute('viewBox','0 0 '+width+' '+height);points.clear();
  if(!log){$('chart').innerHTML='';return;}
  const left=34,right=22,top=28,bottom=38,plotWidth=width-left-right,plotHeight=height-top-bottom;
  let content='';
  for(let value=0;value<=4;value++){
    const y=height-bottom-(value/4)*plotHeight;
    content+='<line x1="'+left+'" x2="'+(width-right)+'" y1="'+y+'" y2="'+y+'" stroke="var(--color-rule)" stroke-width="1"/><text x="'+(left-10)+'" y="'+(y+4)+'" text-anchor="end" fill="var(--color-muted)" font-size="12" font-family="ui-monospace,monospace">'+value+'</text>';
  }
  for(const record of log.records){
    const x=left+(record.minutes/1440)*plotWidth,y=height-bottom-(record.water/4)*plotHeight;points.set(record.id,{x,y});
    content+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="var(--color-accent)"/>';
  }
  content+='<path d="'+log.records.map((r,i)=>(i?'L':'M')+points.get(r.id).x+' '+points.get(r.id).y).join(' ')+'" fill="none" stroke="var(--color-accent)" stroke-width="2"/>';
  for(const [minutes,label] of [[0,'00:00'],[720,'12:00'],[1440,'24:00']]){
    content+='<text x="'+(left+(minutes/1440)*plotWidth)+'" y="'+(height-14)+'" text-anchor="'+(minutes===0?'start':minutes===1440?'end':'middle')+'" fill="var(--color-muted)" font-size="12" font-family="ui-monospace,monospace">'+label+'</text>';
  }
  $('chart').innerHTML=content;moveMarker(false);
}
function renderDetail(animate=true){
  const record=selectedRecord();if(!record)return;
  $('record-title').textContent=record.name;$('observer').textContent=record.observer;
  $('water').textContent=record.water.toFixed(1);$('time').textContent=record.time;$('time').dateTime='2026-12-09T'+record.time;
  $('note').textContent=record.note;
  for(const button of $('readings').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.id===record.id));
  moveMarker(animate);
}
function render(){
  $('empty').hidden=!!log;$('marker').hidden=!log;$('record-detail').hidden=!log;$('export').hidden=!log;
  $('readings').replaceChildren();
  if(log)for(const record of log.records){
    const button=document.createElement('button');button.className='observation';button.dataset.id=record.id;
    button.setAttribute('aria-controls','record-detail');button.setAttribute('aria-pressed',String(record.id===selected));
    button.innerHTML='<time>'+record.time+'</time><strong>'+record.water.toFixed(1)+'<small>m</small></strong><span>'+record.name+'</span>';
    button.addEventListener('click',()=>{selected=record.id;$('saved').textContent='';persist();renderDetail();});
    $('readings').append(button);
  }
  renderChart();renderDetail(false);
}
$('load').addEventListener('click',()=>{
  log=structuredClone(input);selected=log.records[0].id;persist();render();animateArrival($('readings'));
  $('readings').querySelector('button').focus({preventScroll:true});
});
$('edit').addEventListener('click',()=>{
  const record=selectedRecord();$('edit-label').textContent=record.time+' · '+record.name+' · '+record.observer;
  $('edit-note').value=record.note;$('save-error').textContent='';$('editor').showModal();$('edit-note').focus();
});
for(const id of ['close','cancel'])$(id).addEventListener('click',()=>$('editor').close());
$('editor').addEventListener('close',()=>$('edit').focus({preventScroll:true}));
$('editor-form').addEventListener('submit',event=>{
  event.preventDefault();const record=selectedRecord(),previous=record.note;record.note=$('edit-note').value;
  try{persist();$('editor').close();renderDetail(false);$('saved').textContent='Note saved';animateArrival($('saved'));}
  catch(error){record.note=previous;$('save-error').textContent='The note was not saved. Try again.';}
});
$('export').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({...log,selected},null,2)+'\n'],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='tide-room-field-log.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
new ResizeObserver(()=>renderChart()).observe($('plot'));
render();
