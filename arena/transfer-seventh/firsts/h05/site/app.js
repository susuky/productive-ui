'use strict';
const key = 'field-notes:v1';
const $ = s => document.querySelector(s);
const clone = value => JSON.parse(JSON.stringify(value));
const audio = $('#recording'), wave = $('#waveform'), dialog = $('#editor');
const duration = 20000;
let session, waveform, previewEnd = null, frame, gesture, editing, baseFields, messageTimer;
const rows = new Map(), markers = new Map();
const icons = {
  folder:'M3 8V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v2M2 10h20l-2.5 10h-15Z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  table:'M3 4h18v16H3ZM3 9h18M3 14h18M10 9v11',
  redo:'M20 5v6h-6M20 11l-3-3C11 2 3 7 4 14q1 5 7 5h5',
  undo:'M4 5v6h6M4 11l3-3c6-6 14-1 13 6q-1 5-7 5H8',
  search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15 15l6 6',
  pencil:'M4 16 16.5 3.5q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  seek:'M5 4v16m4-14 10 6-10 6Z',
  add:'M12 4v16M4 12h16', close:'M5 5l14 14M19 5 5 19',
  restart:'M5 5v14M19 5 9 12l10 7Z',
  play:'M6 4v16l13-8Z',pause:'M6 5h3v14H6zM15 5h3v14h-3z',
  stop:'M6 6h12v12H6z',preview:'M6 4H3v16h3m12-16h3v16h-3M9 8v8l7-4Z',
  start:'M14 5 8 12l6 7',end:'M10 5l6 7-6 7',move:'M6 7l-5 5 5 5m12-10 5 5-5 5M1 12h22'
};
function icon(type) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('class','icon');
  svg.setAttribute('aria-hidden','true');
  const path = document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',icons[type]);
  path.setAttribute('stroke','currentColor');
  path.setAttribute('stroke-width','1.8');
  path.setAttribute('stroke-linecap','round');
  path.setAttribute('stroke-linejoin','round');
  path.setAttribute('fill',['play','pause','stop'].includes(type)?'currentColor':'none');
  svg.append(path);
  return svg;
}
document.querySelectorAll('[data-icon]').forEach(n=>n.prepend(icon(n.dataset.icon)));
function rowNode(tag,text,cls) {
  const n=document.createElement(tag);
  n.textContent=text;
  if(cls) n.className=cls;
  return n;
}
function button(cls,title,action) {
  const n=rowNode('button','',cls);
  n.title=title;
  n.setAttribute('aria-label',title);
  if(action)n.addEventListener('click',action);
  return n;
}
function say(text,problem=false) {
  const status=$('#status');
  clearTimeout(messageTimer);
  status.textContent=text;
  status.classList.toggle('problem',problem);
  if(text&&!problem) messageTimer=setTimeout(()=>say(''),3000);
}
function clearNotice(){
  if(!$('#status').classList.contains('problem')) say('');
}
function find(id){return session.regions.find(r=>r.id===id)}
function current(){return find(session.workspace.selectedId)}
function draftFor(id){return session.workspace.drafts.find(d=>d.id===id)}
function valid(r){
  return r.label.trim() && Number.isInteger(r.startMs) && Number.isInteger(r.endMs) &&
    r.startMs>=0 && r.startMs<r.endMs && r.endMs<=duration;
}
function setUp(value) {
  if(value.recording?.durationMs!==duration || !Array.isArray(value.regions) || !Array.isArray(value.history)
      || !value.regions.every(r=>typeof r.id==='string' && Array.isArray(r.tags) && typeof r.note==='string' && valid(r)))
    throw Error('Choose a Field Notes session with valid regions in the 20-second recording.');
  value.workspace={drafts:[],filter:'',redo:[],...value.workspace};
  if(!value.regions.some(r=>r.id===value.workspace.selectedId))
    value.workspace.selectedId=value.regions[0]?.id??null;
  return value;
}
function persist(value=session){
  try {
    localStorage.setItem(key,JSON.stringify(value));
    return true;
  } catch {
    const message='Could not save locally. Free up storage and try again.';
    if(dialog.open) $('#error').textContent=message;
    else say(message,true);
    return false;
  }
}
function apply(value){
  if(!persist(value)) return false;
  session=value;
  render();
  return true;
}
function replaceDraft(value,id,fields) {
  const w=value.workspace;
  w.drafts=w.drafts.filter(d=>d.id!==id);
  if(fields)w.drafts.push({id,fields});
}
function regionName(r){return r.id+' '+r.label}
const rangeText=r=>r.startMs+'–'+r.endMs+' ms';
function updateReadout(r) {
  $('#identity').textContent=r?.id||'';
  $('#selected-name').textContent=r?.label||'';
  $('#interval').textContent=r?rangeText(r):'No region';
  $('#details').disabled=!r;
  $('#details').title=r?'Edit '+regionName(r):'No region';
  $('#preview').disabled=!r;
  $('#preview').title=r?'Preview '+regionName(r)+' · '+rangeText(r):'No region';
  $('#preview').setAttribute('aria-label',previewEnd!==null?'Stop preview':r?'Preview '+regionName(r):'Preview');
}
function markSelection(){
  for(const [id,m] of markers){
    const on=id===session.workspace.selectedId;
    m.classList.toggle('chosen',on);
    m.querySelector('.body-handle').setAttribute('aria-pressed',on);
    const row=rows.get(id);
    row.classList.toggle('selected',on);
    row.querySelector('.record').setAttribute('aria-pressed',on);
  }
  updateReadout(current());
  paint();
}
function select(id) {
  if(session.workspace.selectedId===id) return;
  endPreview();
  session.workspace.selectedId=id;
  persist();
  markSelection();
}
function updateRow(r){
  const row=rows.get(r.id);
  row.querySelector('.from').textContent=r.startMs;
  row.querySelector('.to').textContent=r.endMs;
  row.querySelector('.record').setAttribute('aria-description','Select '+r.id+' · '+rangeText(r));
}
function makeRow(r) {
  const row=rowNode('article','');
  row.dataset.id=r.id;
  rows.set(r.id,row);
  const record=button('record','Select '+regionName(r),()=>select(r.id));
  record.removeAttribute('aria-label');
  const name=rowNode('span','', 'name');
  name.append(rowNode('span',r.id,'code'),rowNode('span',r.label));
  record.append(name,rowNode('span','','ms from'),rowNode('span','','ms to'),rowNode('span',r.note,'note'),rowNode('span',r.tags.map(t=>'#'+t).join(' '),'tag'));
  row.append(record);
  updateRow(r);
  const actions=rowNode('div','','row-actions');
  for(const [title,type,fn] of [
    ['Seek','seek',()=>{select(r.id);seek(find(r.id).startMs)}],
    ['Edit','pencil',()=>edit(r.id)],
    ['Delete','trash',()=>remove(r.id)]
  ]){
    const btn=button(title.toLowerCase(),title+' '+regionName(r),fn);
    btn.append(icon(type));
    if(type!=='trash')btn.append(rowNode('span',title));
    actions.append(btn);
  }
  row.append(actions);
  row.addEventListener('click',e=>{if(e.target===row)select(r.id)});
  return row;
}
function updateDraftLabels(){
  for(const [id,row] of rows){
    const btn=row.querySelector('.edit');
    const pending=!!draftFor(id);
    btn.classList.toggle('pending',pending);
    btn.querySelector('span').textContent=pending?'Draft':'Edit';
    btn.title=(pending?'Edit draft ':'Edit ')+regionName(find(id));
    btn.setAttribute('aria-label',pending?'Draft · Edit '+regionName(find(id)):btn.title);
  }
  const add=$('#add');
  add.classList.toggle('pending',!!draftFor(null));
  add.title=draftFor(null)?'Continue draft of new region':'Add region';
}
function filterList() {
  const q=$('#find').value.trim().toLowerCase();
  let n=0;
  for (const r of session.regions){
    const show=!q||[r.id,r.label,r.note,...r.tags].join(' ').toLowerCase().includes(q);
    rows.get(r.id).hidden=!show;
    if(show)n++;
  }
  $('#count').textContent=q?n+'/'+rows.size:n;
  $('#regions .empty')?.remove();
  if(!n){
    const msg=rowNode('p',q?'No matching regions. ':'No regions yet. ','empty');
    msg.append(button('',q?'Clear search':'Add region',()=>{
      if(q){$('#find').value='';setFilter();$('#find').focus()}
      else edit(null);
    }));
    msg.lastChild.textContent=msg.lastChild.title;
    $('#regions').append(msg);
  }
}
function setFilter(){
  session.workspace.filter=$('#find').value;
  persist();
  filterList();
}
function render(){
  const w=session.workspace;
  $('#session-title').textContent=session.title;
  $('#session-id').textContent=session.sessionId;
  $('#summary').textContent=[session.recording.sampleRate/1000+' kHz',session.recording.channels===1?'Mono':'Stereo',duration/1000+' s'].join('  ·  ');
  for(const [id,stack] of [['undo',session.history],['redo',w.redo]]){
    const b=$('#'+id),change=stack.at(-1);
    b.disabled=!change;
    b.title=(id==='undo'?'Undo':'Redo')+(change?' '+change.type+' '+change.id:'');
    b.setAttribute('aria-label',b.title);
  }
  $('#find').value=w.filter;
  rows.clear();
  $('#regions').replaceChildren(...session.regions.map(makeRow));
  updateDraftLabels();
  filterList();
  syncMarkers();
  markSelection();
}
function focusRow(id,action='record'){
  const row=rows.get(id);
  const btn=row&&!row.hidden?row.querySelector('.'+action):current()?$('#details'):$('#add');
  btn.focus({preventScroll:true});
  const rect=btn.getBoundingClientRect(),deck=$('#deck').getBoundingClientRect();
  if(rect.bottom>innerHeight||rect.top<0||(!$('#deck').contains(btn)&&getComputedStyle($('#deck')).position==='sticky'&&rect.top<deck.bottom))
    btn.scrollIntoView({block:'nearest'});
}

// Store the original v1 changes and their complete region snapshots.
function commit(value,change) {
  endPreview();
  value.history.push(change);
  value.workspace.redo=[];
  return apply(value);
}
function changeTimes(r,next){
  if(!valid(next) || next.startMs===r.startMs&&next.endMs===r.endMs) return false;
  const value=clone(session);
  value.regions[value.regions.findIndex(x=>x.id===r.id)]=next;
  return commit(value,{type:'edit',id:r.id,before:clone(r),after:clone(next)});
}
function remove(id){
  const value=clone(session),index=value.regions.findIndex(r=>r.id===id);
  const [before]=value.regions.splice(index,1);
  const change={type:'delete',id,index,before};
  if(draftFor(id)){
    change.draft=draftFor(id).fields;
    replaceDraft(value,id);
  }
  const next=value.regions[index]||value.regions[index-1];
  if(id===value.workspace.selectedId) value.workspace.selectedId=next?.id??null;
  if(commit(value,change)){
    focusRow(next?.id);
    say('Deleted '+id+'. Undo to restore.');
  }
}
function historyStep(redo=false){
  if(dialog.open||gesture)return;
  const value=clone(session),w=value.workspace;
  const change=(redo?w.redo:value.history).pop();
  if(!change)return;
  const {type,id}=change;
  const index=value.regions.findIndex(r=>r.id===id);
  if(type==='edit'){
    value.regions[index]=clone(redo?change.after:change.before);
    w.selectedId=id;
  }else if((type==='delete')===redo){
    if(draftFor(id))change.draft=draftFor(id).fields;
    else delete change.draft;
    change.index=index;
    value.regions.splice(index,1);
    replaceDraft(value,id);
    if(w.selectedId===id) w.selectedId=(value.regions[index]||value.regions[index-1])?.id??null;
  }else{
    value.regions.splice(change.index??value.regions.length,0,clone(redo?change.after:change.before));
    if(change.draft)replaceDraft(value,id,change.draft);
    w.selectedId=id;
  }
  (redo?value.history:w.redo).push(change);
  endPreview();
  if(apply(value)){
    focusRow(w.selectedId);
    say((redo?'Redid ':'Undid ')+type+' '+id+'.');
  }
}
const fieldNames=['label','start','end','note'];
const formData=()=>Object.fromEntries(fieldNames.map(k=>[k,$('#'+k).value]));
function rememberDraft(){
  const fields=formData(),changes={};
  for(const k of fieldNames) if(fields[k]!==baseFields[k])changes[k]=fields[k];
  const changed=Object.keys(changes).length>0;
  replaceDraft(session,editing,changed?(editing?changes:fields):null);
  $('#cancel').textContent=changed?'Discard draft':'Cancel';
  session.workspace.openEditor=changed?{id:editing}:null;
  persist();
}
function edit(id){
  endPreview();
  if(id)select(id);
  const r=find(id);
  editing=id;
  const start=Math.min(duration-1,Math.floor(audio.currentTime*1000));
  baseFields={label:r?.label||'',start:String(r?.startMs??start),end:String(r?.endMs??Math.min(duration,start+1000)),note:r?.note||''};
  const draft=draftFor(id);
  $('#edit-title').textContent=r?'Edit '+r.id:'Add region';
  $('#cancel').textContent=draft?'Discard draft':'Cancel';
  $('#error').textContent='';
  for(const k of fieldNames)$('#'+k).value=draft?.fields[k]??baseFields[k];
  dialog.showModal();
  $('#label').focus();
}
function closeEditor(discard){
  if(discard)replaceDraft(session,editing);
  session.workspace.openEditor=null;
  persist();
  updateDraftLabels();
  dialog.close();
}
$('#form').addEventListener('input',()=>{
  $('#error').textContent='';
  rememberDraft();
});
$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const fields=formData();
  const info={label:fields.label.trim(),startMs:Number(fields.start),endMs:Number(fields.end),note:fields.note};
  if(!fields.start||!fields.end||!valid(info)){
    $('#error').textContent=!info.label?'Enter a label.':'Use whole milliseconds from 0 to 20000. Start must be before end.';
    $('#error').scrollIntoView({block:'nearest'});
    return;
  }
  let id=editing;
  const value=clone(session);
  replaceDraft(value,id);
  value.workspace.openEditor=null;
  let change;
  if(id){
    const before=find(id),after={...before,...info};
    if(Object.keys(info).some(k=>before[k]!==info[k])){
      value.regions[value.regions.findIndex(r=>r.id===id)]=after;
      change={type:'edit',id,before:clone(before),after:clone(after)};
    }
  }else{
    let n=1;
    do {id='R'+String(n++).padStart(2,'0')}while(find(id));
    const after={id,...info,tags:[]};
    value.regions.push(after);
    change={type:'add',id,after:clone(after)};
  }
  value.workspace.selectedId=id;
  if(change?commit(value,change):apply(value)){
    dialog.close();
    focusRow(id,'edit');
    say('Saved '+id+' locally.');
  }
});
$('#cancel').addEventListener('click',()=>closeEditor(true));
$('#close').addEventListener('click',()=>closeEditor(false));
dialog.addEventListener('cancel',e=>{e.preventDefault();closeEditor(false)});
$('#details').addEventListener('click',()=>edit(current().id));
$('#add').addEventListener('click',()=>edit(null));
// A tap following a long captured drag can lack a synthetic mouse click.
for(const b of [$('#undo'),$('#redo')]){
  const step=()=>historyStep(b.id==='redo');
  b.addEventListener('click',step);
  b.addEventListener('touchend',e=>{
    const t=e.changedTouches[0];
    if(b.disabled||e.touches.length||!e.cancelable||!b.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
    e.preventDefault();
    step();
  },{passive:false});
}
$('#find').addEventListener('input',setFilter);

function download(name,content,type){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));
  a.href=url;
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('#save').addEventListener('click',()=>download('field-notes.json',JSON.stringify(session,null,2)+'\n','application/json'));
$('#csv').addEventListener('click',()=>{
  const keys=['id','label','startMs','endMs','note'];
  const quote=s=>typeof s==='number'?s:'"'+s.replaceAll('"','""')+'"';
  const lines=[keys.join(','),...session.regions.map(r=>keys.map(k=>quote(r[k])).join(','))];
  download('field-notes.csv',lines.join('\r\n')+'\r\n','text/csv;charset=utf-8');
});
$('#open').addEventListener('click',()=>$('#file').click());
$('#file').addEventListener('change',async e=>{
  const f=e.target.files[0];
  if(!f)return;
  try {
    const next=setUp(JSON.parse(await f.text()));
    endPreview();
    if(apply(next)){
      audio.pause();seek(0);
      say('Opened '+f.name+'.');
      if(next.workspace.openEditor)edit(next.workspace.openEditor.id);
    }
  }catch{
    say('Could not open this file. Choose a Field Notes JSON session with valid regions.',true);
  }
  e.target.value='';
});

// Playback and waveform share one time scale. The full WAV is local and seekable.
function clock(t) {
  return '0:'+String(Math.floor(t/1000)).padStart(2,'0')+'.'+String(t%1000).padStart(3,'0');
}
function syncTime() {
  const t=Math.min(duration,Math.round(audio.currentTime*1000));
  $('#time').textContent=clock(t);
  $('#needle').style.left=t/duration*100+'%';
  $('#scrub').value=t;
  $('#scrub').setAttribute('aria-valuetext',clock(t));
}
function playButtons(){
  const playing=!audio.paused;
  const b=$('#play'),p=$('#preview');
  b.replaceChildren(icon(playing?'pause':'play'));
  b.title=playing?'Pause recording':'Play recording';
  b.setAttribute('aria-label',b.title);
  p.replaceChildren(icon(previewEnd===null?'preview':'stop'),rowNode('span',previewEnd===null?'Preview':'Stop'));
  p.setAttribute('aria-label',previewEnd!==null?'Stop preview':current()?'Preview '+regionName(current()):'Preview');
}
function endPreview(){
  if(previewEnd===null)return;
  previewEnd=null;
  audio.pause();
  playButtons();
}
function tick(){
  cancelAnimationFrame(frame);
  if(previewEnd!==null && (audio.currentTime>=previewEnd||audio.ended)){
    const at=previewEnd;
    endPreview();
    audio.currentTime=at;
  }
  syncTime();
  if(!audio.paused)frame=requestAnimationFrame(tick);
}
function seek(t){
  endPreview();
  audio.currentTime=t/1000;
  syncTime();
}
async function play(){
  try {await audio.play()}
  catch(err){if(err.name!=='AbortError'){endPreview();say('Could not play recording.wav.',true)}}
}
function togglePlayback(){
  if(!audio.paused){audio.pause();endPreview()}
  else{
    if(audio.ended||audio.currentTime>=duration/1000)seek(0);
    play();
  }
}
function preview(){
  if(previewEnd!==null){endPreview();return}
  const r=current();if(!r)return;
  seek(r.startMs);
  previewEnd=r.endMs/1000;
  playButtons();
  play();
}
audio.addEventListener('play',()=>{playButtons();tick()});
audio.addEventListener('pause',()=>{playButtons();tick()});
audio.addEventListener('ended',()=>{endPreview();tick()});
audio.addEventListener('timeupdate',tick);
$('#reset').addEventListener('click',()=>seek(0));
$('#scrub').addEventListener('input',e=>seek(Number(e.target.value)));
$('#play').addEventListener('click',togglePlayback);
$('#preview').addEventListener('click',preview);

function canvasSize(el) {
  const dpr=window.devicePixelRatio||1,w=el.clientWidth,h=el.clientHeight;
  const width=Math.round(w*dpr),height=Math.round(h*dpr);
  if(el.width!==width||el.height!==height){el.width=width;el.height=height}
  const ctx=el.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}
function paint(selected=current()) {
  const {ctx,w,h}=canvasSize($('#peaks'));
  const scale=canvasSize($('#scale'));
  const s=scale.ctx;
  const step=w<540?5:2;
  s.font='12px ui-monospace, monospace';
  s.textBaseline='middle';
  for(let i=0;i<=100;i++){
    const major=i%(step*5)===0;
    const x=Math.round(i*w/100);
    if(major){
      ctx.fillStyle='#ffffff18';
      ctx.fillRect(x,0,1,h);
      s.fillStyle='#bad0ce';
      s.textAlign=i===0?'left':i===100?'right':'center';
      s.fillText('0:'+String(i/5).padStart(2,'0'),x,scale.h/2-2);
    }
    s.fillStyle=major?'#84a8a6':'#456567';
    s.fillRect(x,scale.h-(major?7:3),1,7);
  }
  const points=waveform.peaks;
  const pitch=w<560?2:3,mid=h/2;
  for(let x=0;x<w;x+=pitch){
    const t=(x+pitch/2)/w*duration;
    const a=Math.floor(x/w*points.length),b=Math.ceil((x+pitch)/w*points.length);
    let peak=0;
    for(let i=a;i<b&&i<points.length;i++)peak=Math.max(peak,points[i]);
    const extent=Math.max(1,Math.round(peak*(h-45)*.75));
    ctx.fillStyle=selected&&t>=selected.startMs&&t<selected.endMs?'#cefc83':'#6fdace';
    ctx.fillRect(x,mid-extent,pitch-1,extent*2);
  }
}
function place(r){
  const m=markers.get(r.id);
  const length=r.endMs-r.startMs;
  m.style.left=r.startMs/duration*100+'%';
  m.style.width=length/duration*100+'%';
  m.classList.toggle('narrow',length/duration*wave.clientWidth<77||wave.clientWidth<650);
  const move=m.querySelector('.body-handle');
  const name=regionName(r)+' · '+rangeText(r);
  move.setAttribute('aria-label','Select or move '+name);
  move.title=name+' · Drag to move or use ← → (Shift for 100 ms)';
  for(const part of ['start','end']){
    const b=m.querySelector('.'+part);
    b.setAttribute('aria-valuemin',part==='start'?0:r.startMs+1);
    b.setAttribute('aria-valuemax',part==='start'?r.endMs-1:duration);
    b.setAttribute('aria-valuenow',r[part+'Ms']);
    b.setAttribute('aria-valuetext',r[part+'Ms']+' ms');
    b.setAttribute('aria-label','Adjust '+part+' of '+regionName(r));
  }
}
function makeMarker(r) {
  const m=rowNode('div','','marker');
  m.dataset.id=r.id;
  for(const part of ['start','move','end']){
    const b=button(part==='move'?'body-handle':'edge '+part,part==='move'?r.id:'Drag '+part+' or use ← → (Shift for 100 ms)');
    b.dataset.part=part;
    if(part==='move'){
      b.append(rowNode('span',r.id));
      b.addEventListener('click',()=>{
        select(r.id);
        const row=rows.get(r.id);
        if(!row.hidden && row.getBoundingClientRect().bottom>innerHeight && getComputedStyle($('#deck')).position==='sticky')
          row.scrollIntoView({block:'nearest'});
      });
    }else b.setAttribute('role','slider');
    b.append(icon(part));
    b.addEventListener('keydown',e=>adjustByKey(e,r.id,part));
    m.append(b);
  }
  return m;
}
function syncMarkers(){
  for(const [id,m] of markers){
    if(!find(id)){m.remove();markers.delete(id)}
  }
  for(const r of session.regions){
    if(!markers.has(r.id)){
      const m=makeMarker(r);
      markers.set(r.id,m);
      $('#markers').append(m);
    }
    place(r);
  }
}
function resize(){
  if(!session||!waveform)return;
  const deck=$('#deck');
  const pin=deck.offsetHeight<innerHeight*.62;
  deck.classList.toggle('unpinned',!pin);
  document.documentElement.style.setProperty('--deck-height',(pin?deck.offsetHeight+8:0)+'px');
  for(const r of session.regions)place(r);
  paint();
}
function adjusted(r,part,delta){
  const next={...r};
  if(part==='move'){
    delta=Math.max(-r.startMs,Math.min(duration-r.endMs,delta));
    next.startMs+=delta;
    next.endMs+=delta;
  }else next[part+'Ms']=Math.max(0,Math.min(duration,r[part+'Ms']+delta));
  return next;
}
function adjustByKey(e,id,part){
  if(gesture||e.ctrlKey||e.altKey||e.metaKey)return;
  const r=find(id),step=e.shiftKey?100:1;
  const deltas={ArrowLeft:-step,ArrowDown:-step,ArrowRight:step,ArrowUp:step,
    PageDown:-100,PageUp:100,Home:part==='end'?r.startMs+1-r.endMs:-r.startMs,
    End:part==='start'?r.endMs-1-r.startMs:duration-r.endMs};
  if(!(e.key in deltas))return;
  e.preventDefault();
  select(id);
  changeTimes(r,adjusted(r,part,deltas[e.key]));
}
function showPosition(r) {
  place(r);
  updateReadout(r);
  updateRow(r);
  paint(r);
}
wave.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||gesture)return;
  const b=e.target.closest('[data-part]');
  if(!b)return;
  const id=b.closest('.marker').dataset.id;
  select(id);
  const r=find(id);
  gesture={id,pointer:e.pointerId,origin:e.clientX,width:wave.getBoundingClientRect().width,
    region:r,part:b.dataset.part,button:b,moved:false};
  b.setPointerCapture(e.pointerId);
});
function dragPosition(e,g){
  if(Math.abs(e.clientX-g.origin)>2)g.moved=true;
  const delta=Math.round((e.clientX-g.origin)*duration/g.width);
  return adjusted(g.region,g.part,g.moved?delta:0);
}
wave.addEventListener('pointermove',e=>{
  const g=gesture;
  if(!g||g.pointer!==e.pointerId)return;
  const next=dragPosition(e,g);
  if(!g.moved)return;
  markers.get(g.id).classList.toggle('disallowed',!valid(next));
  showPosition(valid(next)?next:g.region);
});
function finish(e,cancel){
  const g=gesture;
  if(!g||e&&g.pointer!==e.pointerId)return;
  gesture=null;
  if(g.button.hasPointerCapture(g.pointer))g.button.releasePointerCapture(g.pointer);
  markers.get(g.id).classList.remove('disallowed');
  if(!cancel){
    const next=dragPosition(e,g);
    if(changeTimes(g.region,next))return;
    if(!valid(next))say('Start must be before end. Kept '+g.id+' unchanged.');
  }
  showPosition(g.region);
}
wave.addEventListener('pointerup',e=>finish(e,false));
wave.addEventListener('pointercancel',e=>finish(e,true));
wave.addEventListener('lostpointercapture',e=>finish(e,true));
wave.addEventListener('click',e=>{
  if(e.target!==wave)return;
  const rect=wave.getBoundingClientRect();
  seek(Math.round((e.clientX-rect.left)/rect.width*duration));
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||dialog.open||e.target.matches('input,textarea'))return;
  if(e.key==='Escape'&&gesture){finish(null,true);return}
  if(e.altKey)return;
  if(e.ctrlKey||e.metaKey){
    if(e.key.toLowerCase()==='z'){
      e.preventDefault();
      historyStep(e.shiftKey);
    }
    return;
  }
  if(e.code==='Space'&&e.target===document.body){
    e.preventDefault();
    togglePlayback();
  }
});
document.addEventListener('pointerdown',clearNotice,true);
document.addEventListener('keydown',clearNotice,true);
(async()=>{
  const [saved,peaks,recording]=await Promise.all([
    localStorage.getItem(key)||fetch('session.json').then(r=>r.text()),
    fetch('waveform.json').then(r=>r.json()),
    fetch('recording.wav').then(r=>r.blob())
  ]);
  session=setUp(JSON.parse(saved));
  waveform=peaks;
  audio.src=URL.createObjectURL(recording);
  render();
  new ResizeObserver(resize).observe($('#deck'));
  if(session.workspace.openEditor)edit(session.workspace.openEditor.id);
})().catch(()=>say('Could not load this recording. Open a saved Field Notes session.',true));
