import {icon, drawing} from './art.js';

const $=id=>document.getElementById(id);
const ui={};
for(const el of document.querySelectorAll('[id]'))ui[el.id]=el;
for(const el of document.querySelectorAll('[data-icon]'))el.outerHTML=icon(el.dataset.icon);
const storageKey='standby:'+new URL('.',location.href).pathname;
const narrow=matchMedia('(max-width: 900px)');
const fields=['trigger','action','note'];
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const name=c=>c.department+' '+c.number;
const scene=c=>c.scene==='Bows'?'Bows':'Scene '+c.scene;
const dept=c=>['LX','SND','FLY'].includes(c.department)?c.department:'cue';
const pos=n=>String(n).padStart(2,'0');
const find=id=>book.cues.find(c=>c.id===id);
const index=id=>book.cues.findIndex(c=>c.id===id);
let book, editorId, returnTarget, pending;
const form=ui.editor.querySelector('form');

function save(){
  try{
    localStorage.setItem(storageKey, JSON.stringify(book));
    ui.alert.hidden=true;
    ui.saved.innerHTML=icon('check')+'Saved locally';
  }catch{
    ui.alert.hidden=false;
    ui.alert.firstElementChild.textContent='Unable to save locally. Download JSON before closing.';
    ui.saved.textContent='';
  }
}
ui.retry.onclick=save;

function describe(change){
  const verbs={move:'Move',edit:'Edit',jump:'Jump',call:'Call'};
  return change?verbs[change.type]+' '+name(find(change.id)):'';
}
function apply(change,forward){
  const values=forward?change.after:change.before;
  if('nextCueId' in values)book.nextCueId=values.nextCueId;
  if('called' in values){
    const at=book.calledCueIds.indexOf(change.id);
    if(at<0&&values.called)book.calledCueIds.push(change.id);
    if(at>=0&&!values.called)book.calledCueIds.splice(at,1);
  }
  if(values.text)Object.assign(find(change.id),values.text);
  if('position' in values){
    const [cue]=book.cues.splice(index(change.id),1);
    book.cues.splice(values.position,0,cue);
  }
}
function commit(change){
  apply(change,true);
  book.history.push(change);
  book.redo=[];
  save();
  repaint(change);
}
function travel(forward){
  const from=forward?book.redo:book.history;
  if(!from?.length)return;
  const change=from.pop();
  apply(change,forward);
  (forward?book.history:(book.redo??=[])).push(change);
  save();
  repaint(change,(forward?'Redid ':'Undid ')+describe(change)+'. ');
  if(document.activeElement===document.body || document.activeElement.disabled || document.activeElement.hidden){
    (forward?ui.undo:ui.redo).focus({preventScroll:true});
  }
}
function call(){
  const id=book.nextCueId;
  if(!id)return;
  commit({type:'call',id,before:{nextCueId:id,called:book.calledCueIds.includes(id)},
    after:{nextCueId:book.cues[index(id)+1]?.id??null,called:true}});
  if(ui.go.disabled)ui.undo.focus({preventScroll:true});
}
function jump(id){
  if(id!==book.nextCueId)commit({type:'jump',id,before:{nextCueId:book.nextCueId},after:{nextCueId:id}});
  switchView(false);
  ui.go.focus({preventScroll:true});
}
function switchView(sheet){
  document.body.classList.toggle('view-sheet',sheet);
  ui.switch.innerHTML=sheet?icon('play')+'Call':icon('sheet')+'Cue sheet';
  if(sheet&&!ui.search.value)reveal(book.nextCueId);
}
ui.switch.onclick=()=>switchView(!document.body.classList.contains('view-sheet'));
ui.go.onclick=call;
ui.undo.onclick=()=>travel(false);
ui.redo.onclick=()=>travel(true);
document.addEventListener('keydown',e=>{
  if(!book||e.defaultPrevented||e.isComposing||e.altKey||document.querySelector('dialog[open]')||
    e.target.isContentEditable||e.target.closest('textarea,input,select'))return;
  if(narrow.matches&&document.body.classList.contains('view-sheet'))return;
  if(e.ctrlKey||e.metaKey){
    if(e.key.toLowerCase()==='z'){e.preventDefault();if(!e.repeat)travel(e.shiftKey)}
    return;
  }
  if(e.repeat&&e.target===ui.go&&['Enter',' '].includes(e.key))e.preventDefault();
  if(e.key.toLowerCase()==='g'&&!e.shiftKey&&!e.repeat){
    e.preventDefault();
    call();
    if(!ui.go.disabled)ui.go.focus({preventScroll:true});
  }
});

function buttonFor(c,i){
  return '<button class="edit" aria-label="Edit '+esc(name(c))+'" data-edit="'+i+'">'+icon('edit')+'Edit</button>';
}
function called(c){ return book.calledCueIds.includes(c.id) }
function header(c,i) {
  return '<div class="cue-top"><span class="next">'+icon('play')+' Next cue</span>'+
    '<span class="scene">'+esc(scene(c))+'</span>'+buttonFor(c,i)+'</div>';
}
function board(){
  const i=index(book.nextCueId),c=book.cues[i],f=c&&book.cues[i+1];
  const total=book.cues.length, count=book.calledCueIds.length;
  let marks='';
  book.cues.forEach((item,n)=>{
    const gap=n&&item.scene!==book.cues[n-1].scene;
    marks+='<span class="'+(called(item)?'done ':'')+(i===n?'here ':'')+(gap?'gap':'')+'"></span>';
  });
  const meter='<div class="meter"><div><span>'+(c?'Cue '+pos(i+1)+' / '+total:'End of sheet')+'</span><span>'+count+' called</span></div><div class="marks" aria-hidden="true">'+marks+'</div></div>';
  if(!c){
    ui.board.className='end';
    ui.board.innerHTML=meter+'<div class="finish"><h2>End of cue sheet</h2><p>'+count+' of '+total+' cues called</p><button id="backToSheet">Choose next cue</button></div>';
    $('backToSheet').onclick=()=>{switchView(true);ui.search.focus()};
    return;
  }
  ui.board.className=dept(c);
  const art=drawing(dept(c));
  const sign='<div class="sign"><h2>'+esc(name(c))+'</h2>'+art+'</div>';
  let next='<div class="current">'+header(c,i)+sign+
    '<h3 class="value">'+esc(c.trigger)+'</h3>'+
    '<p class="action">'+icon('action')+'<span class="value">'+esc(c.action)+'</span></p>'+
    (c.note?'<p class="note">'+icon('note')+'<span class="value">'+esc(c.note)+'</span></p>':'')+
    (called(c)?'<strong class="replay">'+icon('check')+' Called before</strong>':'')+'</div>';
  let follow='<div class="follow"><span class="overline">Last cue in the sheet</span></div>';
  if(f)follow='<div class="follow '+dept(f)+'"><div class="cue-top"><span class="overline">Following</span>'+
    '<span class="scene">'+esc(scene(f))+'</span>'+buttonFor(f,i+1)+'</div>'+
    '<div class="pair"><b class="tag">'+icon(dept(f))+esc(name(f))+'</b><div><h3 class="value">'+esc(f.trigger)+'</h3>'+
    '<p class="value">'+esc(f.action)+'</p></div></div></div>';
  ui.board.innerHTML=meter+next+follow;
}
function historyKey(key,entry,label){
  key.disabled=!entry;
  const target=describe(entry);
  key.querySelector('small').textContent=target;
  key.title=(label+' '+target).trim();
}
function updateKeys(){
  historyKey(ui.undo,book.history.at(-1),'Undo');
  historyKey(ui.redo,book.redo?.at(-1),'Redo');
  ui.redo.hidden=ui.redo.disabled;
  ui.go.disabled=book.nextCueId===null;
  ui.go.title=ui.go.disabled?'End of cue sheet':'Call '+name(find(book.nextCueId))+' (G)';
}
function list(){
  const query=ui.search.value.toLowerCase().trim();
  const words=query.split(/\s+/);
  const cueQuery=query.match(/^(?:(lx|snd|fly)\s*)?(\d+(?:\.\d*)?)$/);
  let content='', prev='',matches=0;
  book.cues.forEach((c,i)=>{
    const data=[name(c),c.id,scene(c),c.trigger,c.action,c.note].join(' ').toLowerCase();
    if(cueQuery){
      if(cueQuery[1]&&cueQuery[1]!==c.department.toLowerCase())return;
      if(!c.number.startsWith(cueQuery[2]))return;
    }else if(!words.every(w=>data.includes(w)))return;
    if(!i||prev!==c.scene)content+='<h3 class="group">'+esc(scene(c))+'</h3>';
    prev=c.scene;
    const active=c.id===book.nextCueId;
    const done=called(c);
    const state=active?'Next':'Set next';
    const label=esc(name(c));
    const mark=done?'<span class="called">'+icon('check')+'Called</span>':'';
    content+='<div class="row '+dept(c)+(active?' active':'')+'" data-index="'+i+'"'+(active?' aria-current="step"':'')+'>'+
      '<span class="ord">'+pos(i+1)+'</span><span class="tag">'+icon(dept(c))+label+'</span>'+
      '<div class="words"><strong class="value">'+esc(c.trigger)+'</strong><span class="value">'+esc(c.action)+'</span>'+mark+'</div>'+
      '<button class="jump" data-jump="'+i+'" aria-label="'+state+' '+label+'">'+(active?icon('play'):'')+state+'</button>'+
      '<button class="pencil" data-edit="'+i+'" aria-label="Edit '+label+'" title="Edit or move '+label+'">'+icon('edit')+'</button></div>';
    matches++;
  });
  ui.list.innerHTML=content||'<div class="empty"><p>No matching cues</p><button>Clear search</button></div>';
  ui.count.textContent=(ui.search.value?matches+' / ':'')+book.cues.length;
  ui.clear.hidden=!ui.search.value;
}
function reveal(id){
  const row=ui.list.querySelector('[data-index="'+index(id)+'"]');
  if(!row||!row.offsetHeight)return;
  const pane=ui.list.getBoundingClientRect();
  const box=row.getBoundingClientRect();
  if(box.top<pane.top||box.bottom>pane.bottom-48){
    ui.list.scrollTop+=box.top-pane.top-Math.min(106,pane.height*.25);
  }
}
function repaint(change,prefix=''){
  const next=find(book.nextCueId);
  const jump=change?.type==='call'||change?.type==='jump';
  const previous=ui.board.scrollTop;
  board();updateKeys();list();
  ui.board.scrollTop=jump?0:previous;
  reveal(jump||!change?book.nextCueId:change.id);
  ui.spoken.textContent=prefix+(next?'Next '+name(next)+'. '+next.trigger+'. '+next.action:'End of cue sheet');
}
function load(data){
  book=data;
  ui.title.textContent=book.show.title;
  document.title=book.show.title+' • Standby';
  ui.revision.textContent=book.show.revision;
  ui.search.value='';
  switchView(false);repaint();save();
  ui.board.scrollTop=0;
}
ui.search.oninput=()=>{list();ui.list.scrollTop=0};
ui.clear.onclick=()=>{ui.search.value='';list();reveal(book.nextCueId);ui.search.focus()};
function choose(e){
  const node=e.target.closest('button');
  if(!node)return;
  if(node.hasAttribute('data-edit'))edit(book.cues[+node.dataset.edit],node.closest('#board')?'board':'list');
  else if(node.hasAttribute('data-jump'))jump(book.cues[+node.dataset.jump].id);
  else if(node.closest('.empty'))ui.clear.click();
}
ui.board.onclick=ui.list.onclick=choose;

function previewOrder(){
  const others=book.cues.filter(c=>c.id!==editorId),i=+ui.position.value;
  ui.up.disabled=i===0;ui.down.disabled=i===others.length;
  ui.neighbors.textContent=[others[i-1]&&'After '+name(others[i-1]),others[i]&&'before '+name(others[i])].filter(Boolean).join(' · ');
}
function step(n){
  ui.position.value=+ui.position.value+n;
  previewOrder();
  if((n<0&&ui.up.disabled)||(n>0&&ui.down.disabled))ui.position.focus();
}
ui.up.onclick=()=>step(-1);
ui.down.onclick=()=>step(1);
ui.position.onchange=previewOrder;
function edit(c,where){
  editorId=c.id;returnTarget=where;
  ui.editorLabel.innerHTML='Edit <b class="tag '+dept(c)+'">'+esc(name(c))+'</b> <small>'+esc(c.id)+'</small>';
  for(const key of fields)form.elements[key].value=c[key];
  ui.position.innerHTML=book.cues.map((item,i)=>'<option value="'+i+'">'+pos(i+1)+' of '+book.cues.length+'</option>').join('');
  ui.position.value=index(c.id);
  previewOrder();
  ui.editor.showModal();
  ui.editor.querySelector('.fields').scrollTop=0;
}
function closeEditor(){
  ui.editor.close();
  const opener=ui[returnTarget].querySelector('[data-edit="'+index(editorId)+'"]');
  if(opener&&opener.offsetWidth)opener.focus({preventScroll:true});
  else if(ui.list.offsetWidth)ui.search.focus({preventScroll:true});
  else ui.board.focus({preventScroll:true});
}
form.onsubmit=e=>{
  e.preventDefault();
  const c=find(editorId),before={},after={};
  const changed=fields.filter(key=>form.elements[key].value!==c[key]);
  if(changed.length){
    before.text={};after.text={};
    for(const key of changed){
      before.text[key]=c[key];after.text[key]=form.elements[key].value;
    }
  }
  const at=index(c.id),target=+ui.position.value;
  if(at!==target){before.position=at;after.position=target}
  if(changed.length||at!==target){
    commit({type:at!==target?'move':'edit',id:c.id,before,after});
    ui.spoken.textContent='Saved '+name(c)+' at position '+(target+1)+'.';
  }
  closeEditor();
};
ui.editor.onkeydown=e=>{
  if(!e.isComposing&&(e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();form.requestSubmit()}
};
document.querySelectorAll('button.close').forEach(button=>{
  button.onclick=()=>button.closest('dialog')===ui.editor?closeEditor():ui.files.close();
});

function download(kind,text,mime){
  const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=book.show.title+' - '+book.show.revision+'.'+kind;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
  ui.files.close();
}
ui.json.onclick=()=>download('json',JSON.stringify(book,null,2)+'\n','application/json');
ui.csv.onclick=()=>{
  const cols=['id','scene','department','number','trigger','action','note'];
  const quote=value=>'"'+String(value).replaceAll('"','""')+'"';
  const rows=book.cues.map(c=>cols.map(key=>quote(c[key])).join(','));
  download('csv',[cols.join(','),...rows,''].join('\r\n'),'text/csv');
};
ui.file.onclick=()=>{
  ui.details.textContent=book.show.title+' · '+book.show.revision+' · '+book.cues.length+' cues';
  ui.preview.hidden=true;ui.error.textContent='';
  ui.files.showModal();
};
ui.open.onclick=()=>{ui.picker.value='';ui.picker.click()};
ui.picker.onchange=async()=>{
  const file=ui.picker.files[0];if(!file)return;
  ui.error.textContent='';ui.preview.hidden=true;
  try{
    const data=JSON.parse(await file.text());
    const ids=new Set(data.cues.map(c=>c.id));
    if(typeof data.show.title!=='string'||!ids.size||ids.size!==data.cues.length||
      !data.cues.every(c=>['id','scene','department','number',...fields].every(k=>typeof c[k]==='string'))||
      !data.calledCueIds.every(id=>ids.has(id))||!(data.nextCueId===null||ids.has(data.nextCueId))||
      ![...data.history,...(data.redo||[])].every(step=>ids.has(step.id)&&step.before&&step.after))throw Error();
    pending=data;
    const next=data.cues.find(c=>c.id===data.nextCueId);
    ui.preview.querySelector('p').textContent='Open '+data.show.title+' · '+data.cues.length+' cues · '+(next?'Next '+name(next):'End of sheet')+'?';
    ui.preview.hidden=false;ui.replace.focus();
  }catch{
    ui.error.textContent='Could not open this show. Choose a Standby JSON file.';
  }
};
ui.replace.onclick=()=>{
  load(pending);
  ui.files.close();ui.go.disabled?ui.board.focus():ui.go.focus();
};
let stored;
try{stored=localStorage.getItem(storageKey)}catch{}
load(stored?JSON.parse(stored):await (await fetch('./show.json')).json());

