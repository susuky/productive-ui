'use strict';
const $ = s => document.querySelector(s);
const paths = {
  save:'M20 11a8.5 8.5 0 1 1-5-7M8 11l4 4 9-10',
  undo:'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-3',
  folder:'M3 6V4h7l3 3h8v13H3z M3 10h18',
  down:'m6 9 6 6 6-6',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  date:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
  swap:'M3 7h17l-4-4m5 14H4l4 4',
  redo:'M20 4v5h-5M4 20v-5h5M20 9a8.5 8.5 0 0 0-16 0M4 15a8.5 8.5 0 0 0 16 0',
  flag:'M4 21V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  close:'M5 5l14 14M5 19 19 5',
  next:'m9 6 6 6-6 6',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  upload:'M12 15V3m-5 5 5-5 5 5M3 15v6h18v-6',
  table:'M3 4h18v16H3zM3 10h18M3 15h18M9 10v10',
  remove:'M4 12h16',
  info:'M12 11v6m0-10h.01M12 2a10 10 0 1 0 .01 0'
};
function icon(type, n=17){
  return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[type]}"/></svg>`;
}
function button(act, text, cls='', attr=''){
  return `<button type="button" data-act="${act}" class="${cls}" ${attr}>${text}</button>`;
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const meet=SOURCE.meet;
const date=new Date(meet.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const storeKey='heat-sheet-riverside-'+meet.date;
const swatch={North:'#028bb4','North, Masters':'#028bb4',South:'#9062d9',East:'#119976',West:'#e18a2a'};
const active=r=>r.status==='entered';
const valid=t=>typeof t==='string' && (t==='' || /^\d\d:[0-5]\d\.\d\d$/.test(t));
function place(rows){
  const sorted=rows.filter(active).sort((a,b)=>
    (a.seed_time||'99:99.99').localeCompare(b.seed_time||'99:99.99','en',{numeric:false}) || a.entry_id.localeCompare(b.entry_id));
  sorted.forEach((r,i)=>{
    r.heat=Math.ceil(sorted.length/meet.lanes)-Math.floor(i/meet.lanes);
    r.lane=meet.lane_priority[i%meet.lanes];
  });
}
function initial(){
  const entries=SOURCE.entries.map(r=>({...r,heat:null,lane:null}));
  for(const e of meet.events) place(entries.filter(r=>r.event_id===e.id));
  return {format:'Heat Sheet 1',meet,originalEntries:SOURCE.entries,entries,eventId:meet.events[0].id,drafts:{},history:[]};
}
let data=initial(), moving=null, timer, pending;
const event=()=>meet.events.find(e=>e.id===data.eventId);
const rows=(id=data.eventId)=>data.entries.filter(r=>r.event_id===id);
const get=id=>data.entries.find(r=>r.entry_id===id);
const original=id=>SOURCE.entries.find(r=>r.entry_id===id);
const at=(h,l,rs=rows())=>rs.find(r=>active(r)&&r.heat===h&&r.lane===l);
const heats=rs=>Math.max(1,...rs.filter(active).map(r=>r.heat||0),Math.ceil(rs.filter(active).length/meet.lanes));
const loc=r=>r.heat?'Heat '+r.heat+' · Lane '+r.lane:'Unassigned';
const shortName=r=>r.name+' · '+r.swimmer_id;
const seed=r=>r.seed_time||'Unseeded';
const draft=r=>Object.hasOwn(data.drafts,r.entry_id);
const dialog=$('#dialog');
function persist(){
  try{
    localStorage.setItem(storeKey,JSON.stringify(data));
    $('#saved').innerHTML=icon('save')+'Saved';
  }catch{
    $('#saved').textContent='Unsaved';
    toast('Storage unavailable. Export the meet to keep changes.');
  }
}
function toast(msg,undo=false){
  clearTimeout(timer);
  $('#toast').innerHTML=esc(msg)+(undo?button('undo','Undo'):'');
  $('#toast').hidden=false;
  timer=setTimeout(()=>$('#toast').hidden=true,4000);
}
function close(){
  if(dialog.open) dialog.close();
}
function modal(title,html){
  $('#toast').hidden=true;
  dialog.innerHTML='<div class="modalhead"><h2 id="dialogTitle">'+esc(title)+'</h2>'+button('close',icon('close',19),'','aria-label="Close"')+'</div>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function change(msg,fn){
  data.history.push({eventId:data.eventId,entries:structuredClone(data.entries)});
  fn();
  close();moving=null;persist();render();toast(msg,true);
}
function undo(){
  const last=data.history.pop();
  if(!last)return;
  Object.assign(data,last);
  moving=null;close();persist();render();toast('Last change undone');
}
function setupButton(id,label,html){
  const b=$('#'+id); b.setAttribute('aria-label',label); b.title=label; b.innerHTML=html;
}
setupButton('undo','Undo last change',icon('undo')+'Undo');
setupButton('files','Meet files · Import or export',icon('folder')+'Meet files'+icon('down',15));
setupButton('print','Print heat sheets',icon('print')+'Print<span> sheets</span>');
$('h1').textContent=meet.name;
$('#details').innerHTML=icon('date')+date+'<i></i>'+meet.events.length+' events<i></i>'+SOURCE.entries.length+' entries';
function lane(h,l){
  const r=at(h,l), past=rows().filter(s=>!active(s)&&s.heat===h&&s.lane===l);
  const chosen=moving&&moving.id&&r?.entry_id===moving.id;
  const label='Heat '+h+', lane '+l+', '+(r?shortName(r)+', '+r.team+', '+seed(r):'Vacant')+
    past.map(s=>', scratched '+shortName(s)).join('');
  const hint=moving?(moving.id?'Choose destination':'Choose swimmer'):r?'Edit time, move or scratch':'View lane';
  const name=r?esc(r.name):'Vacant';
  const info=r?`<span class="sub">${r.swimmer_id}<span class="mobile"> · ${esc(r.team)}</span>${draft(r)?' · <b>Draft</b>':''}</span>`:'';
  const scratch=past.map(s=>`<span class="sub scratch">SCR · ${esc(shortName(s))}</span>`).join('');
  return button('lane',`<span class="lane">${l}</span><span class="person">${name}${info}${scratch}</span>
    <span class="desktop ${r?'team':''}" style="--team:${swatch[r?.team]}">${esc(r?.team||'')}</span>
    <span class="time ${r?.seed_time?'':'dim'}">${r?.seed_time|| (r?'Unseeded':'—')}</span>
    <span class="edit">${icon(moving?'swap':!r?'next':'edit',16)}</span>`,
    'row '+(r?'':'empty ')+(moving?'target ':'')+(chosen?'chosen':''),
    `data-heat="${h}" data-lane="${l}" title="${hint}" aria-label="${esc(label+', '+hint)}"`);
}
function card(h){
  const n=rows().filter(r=>active(r)&&r.heat===h).length;
  return `<section class="card" aria-label="Heat ${h}"><div class="cardhead">${icon('flag',21)}<h2>Heat ${h}</h2><div class="push"></div><span class="meta">${n} swimmer${n===1?'':'s'}</span></div>
    <div aria-hidden="true" class="head"><span>Lane</span><span>Swimmer</span><span class="desktop">Team</span><span>Seed time</span></div>
    ${Array.from({length:meet.lanes},(_,i)=>lane(h,i+1)).join('')}</section>`;
}
function items(rs){
  return rs.map(r=>button('edit',`<span>${esc(r.name)}<span class="sub">${r.swimmer_id} · ${esc(r.team)} · ${seed(r)}${draft(r)?' · Draft':''}</span></span><span class="loc">${active(r)?'':'<b class="scratch">Scratched</b><br>'}${loc(r)}</span>${icon('next',15)}`,'listitem','data-id="'+r.entry_id+'"')).join('');
}
function render(){
  $('#undo').disabled=!data.history.length;
  $('#events').innerHTML=meet.events.map(e=>button('event',e.name+' <b>'+rows(e.id).length+'</b>','','aria-pressed="'+(e.id===data.eventId)+'" data-id="'+e.id+'"')).join('');
  $('#actions').innerHTML=button('entries',icon('list')+'Entries')+button('swap',icon('swap')+'Swap lanes',moving?'primary':'')+button('reseed',icon('redo')+'Reseed');
  const drafts=rows().filter(draft);
  const m=get(moving?.id);
  $('#notice').innerHTML=moving?'<div class="note" role="status">'+(m?'Moving '+shortName(m)+'. Select a lane to move or swap.':'Select the first swimmer, then a destination lane.')+button('cancel','Cancel')+'</div>':
   drafts.length?'<div class="note warn">'+drafts.length+' unfinished time edit'+(drafts.length>1?'s':'')+button('edit','Resume','','data-id="'+drafts[0].entry_id+'"')+'</div>':'';
  $('#heats').innerHTML=Array.from({length:heats(rows())},(_,i)=>card(i+1)).join('');
  const missing=rows().filter(r=>active(r)&&!r.heat),out=rows().filter(r=>!active(r));
  $('#extra').innerHTML=(missing.length?'<h3>Unassigned</h3>'+items(missing):'')+(out.length?'<h3>Scratched</h3>'+items(out):'');
  renderPaper();
}
function choose(h,l){
  const r=at(h,l);
  if(moving){
    if(!moving.id){
      if(!r)return toast('Select a swimmer first');
      moving.id=r.entry_id;
      render();return;
    }
    const src=get(moving.id);
    if(r===src){moving=null;render();return;}
    change(r?'Swimmers swapped':'Moved to heat '+h+', lane '+l,()=>{
      if(r){r.heat=src.heat;r.lane=src.lane;}
      src.heat=h;src.lane=l;
    });
  }else if(r)edit(r);
  else{
    const past=rows().filter(s=>!active(s)&&s.heat===h&&s.lane===l);
    modal('Heat '+h+' · Lane '+l,'<p>Vacant lane</p>'+items(past)+
      '<div class="end">'+button('close','Close')+button('fill','Select a swimmer','primary','data-heat="'+h+'" data-lane="'+l+'"')+'</div>');
  }
}
function roster(dest){
  modal(dest?'Move to heat '+dest.h+', lane '+dest.l:event().name+' entries',
   '<input id="search" type="search" aria-label="Search entries" placeholder="Search name, team or ID"><div id="list"></div>');
  const update=()=>{
    const q=$('#search').value.toLowerCase().trim();
    const found=rows().filter(r=>(!dest||active(r))&&[r.name,r.team,r.entry_id,r.status].join(' ').toLowerCase().includes(q));
    $('#list').innerHTML=items(found)||'<p>No matching entries</p>';
    if(dest)for(const b of dialog.querySelectorAll('[data-act=edit]'))Object.assign(b.dataset,{act:'moveHere',heat:dest.h,lane:dest.l});
  };
  $('#search').oninput=update;
  update();
}
function edit(r){
  const given=original(r.entry_id);
  const value=draft(r)?data.drafts[r.entry_id]:r.seed_time;
  modal('Edit entry',`<p>${event().name} · ${loc(r)}</p>
    <h3>${esc(r.name)} ${active(r)?'':'<span class="scratch">· Scratched</span>'}</h3>
    <p>${esc(r.team)} · ${r.swimmer_id}</p>
    <form id="timeForm">
    <label for="clock">Seed time</label>
    <input id="clock" value="${esc(value)}" placeholder="mm:ss.hh" autocomplete="off" spellcheck="false" aria-describedby="format error">
    <p class="help" id="format">mm:ss.hh · Leave blank for unseeded. Original: ${seed(given)}</p>
    <p class="err" id="error" role="alert"></p>
    <div class="end">${button('discard','Cancel','','data-id="'+r.entry_id+'"')}<button type="submit" class="primary">Save time</button></div></form>
    <hr>
    <div class="flex">${active(r)?button('move',icon('swap')+(r.heat?'Move / swap':'Assign lane'),'','data-id="'+r.entry_id+'"')+button('scratch','Scratch swimmer','danger','data-id="'+r.entry_id+'"'):button('restore','Restore entry','primary','data-id="'+r.entry_id+'"')}</div>
    ${active(r)&&r.heat?'<div class="end">'+button('remove','Unassign from heat','link','data-id="'+r.entry_id+'"')+'</div>':''}`);
  const field=$('#clock');
  field.oninput=()=>{
    $('#error').textContent='';
    if(field.value===r.seed_time)delete data.drafts[r.entry_id];
    else data.drafts[r.entry_id]=field.value;
    persist();render();
  };
  $('#timeForm').onsubmit=e=>{
    e.preventDefault();
    const v=field.value.trim();
    if(!valid(v)){
      $('#error').textContent='Use mm:ss.hh with seconds from 00 to 59, e.g. 01:02.35.';
      field.focus();return;
    }
    delete data.drafts[r.entry_id];
    if(v===r.seed_time){persist();close();render();return;}
    change('Seed time saved',()=>r.seed_time=v);
  };
}
function reseed(){
  modal('Reseed '+event().name+'?',`<p>This replaces manual placements and assigns all ${rows().filter(active).length} active swimmers. Scratched swimmers stay out.</p>
    <p class="highlight">Fastest six in the final heat, then the next six in the previous heat. Lane order is 3, 4, 2, 5, 1, 6. Unseeded swimmers come last. Entry ID breaks ties.</p>
    ${rows().some(draft)?'<p>Unfinished times will keep their last saved value.</p>':''}
    <div class="end">${button('close','Cancel')}${button('confirmSeed','Reseed event','primary')}</div>`);
}
function files(){
  modal('Meet files',[
    ['json','download','Export meet','JSON · Continue on another device'],
    ['import','upload','Import meet','Open a saved Heat Sheet JSON file'],
    ['csv','table','Export CSV','All events, lanes, scratches and original times']
  ].map(([act,s,title,sub])=>button(act,icon(s,21)+'<span>'+title+'<span class="sub">'+sub+'</span></span>','listitem')).join(''));
}
function download(name,type,text){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type}));
  a.download='Riverside-'+meet.date+name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  close();
}
function csv(){
  const cols=['entry_id','event_id','event','swimmer_id','name','team','seed_time','status','heat','lane','original_seed_time','draft_time','note'];
  const all=meet.events.flatMap(e=>rows(e.id).sort((a,b)=>(a.heat||99)-(b.heat||99)||(a.lane||99)-(b.lane||99)).map(r=>
    ({...r,event:e.name,original_seed_time:original(r.entry_id).seed_time,draft_time:data.drafts[r.entry_id]??'',status:active(r)&&!r.heat?'unassigned':r.status})));
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  return [cols,...all.map(r=>cols.map(k=>r[k]))].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}
function checkEntries(entries){
  if(!Array.isArray(entries)||entries.length!==SOURCE.entries.length)return false;
  const used=new Set(),ids=new Set();
  for(const r of entries){
    const o=original(r.entry_id);
    if(!o||ids.has(r.entry_id)||['name','swimmer_id','team','event_id','note'].some(k=>o[k]!==r[k]))return false;
    if(!valid(r.seed_time)||!['entered','scratched'].includes(r.status))return false;
    ids.add(r.entry_id);
    if(r.heat===null&&r.lane===null)continue;
    const count=SOURCE.entries.filter(s=>s.event_id===r.event_id).length;
    if(!Number.isInteger(r.heat)||r.heat<1||r.heat>Math.ceil(count/meet.lanes)||!meet.lane_priority.includes(r.lane))return false;
    if(active(r)){
      const key=r.event_id+'-'+r.heat+'-'+r.lane;
      if(used.has(key))return false;
      used.add(key);
    }
  }
  return true;
}
function readMeet(str){
  const obj=JSON.parse(str);
  const known=id=>meet.events.some(e=>e.id===id);
  if(obj.format!=='Heat Sheet 1'||obj.meet.name!==meet.name||obj.meet.date!==meet.date||
    !known(obj.eventId)||!checkEntries(obj.entries)||!Array.isArray(obj.history)||
    !obj.history.every(s=>known(s.eventId)&&checkEntries(s.entries))||
    !Object.entries(obj.drafts).every(([id,v])=>original(id)&&typeof v==='string'))throw Error();
  return {format:obj.format,meet,originalEntries:SOURCE.entries,entries:obj.entries,eventId:obj.eventId,
    drafts:obj.drafts,history:obj.history.map(({eventId,entries})=>({eventId,entries}))};
}
$('#picker').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  e.target.value='';
  try{
    pending=readMeet(await f.text());
    modal('Import meet?',`<p>${esc(f.name)} will replace the current meet and its undo history on this device.</p>
      <p class="highlight">${meet.name} · ${date}<br>${pending.entries.length} entries · ${pending.entries.filter(r=>!active(r)).length} scratched · ${Object.keys(pending.drafts).length} unfinished edits</p>
      <div class="end">${button('close','Cancel')}${button('confirmImport','Import meet','primary')}</div>`);
  }catch{
    pending=null;
    modal('Could not import meet','<p>Choose a Heat Sheet JSON export for '+meet.name+' with valid seed times and lane assignments. Your meet is unchanged.</p><div class="end">'+button('close','Close')+button('import','Choose file','primary')+'</div>');
  }
};
function renderPaper(){
  $('#paper').innerHTML=meet.events.map((e,i)=>{
    const rs=rows(e.id);
    const section=(title,arr)=>`<section><h3>${title}</h3>
      <table><thead><tr><th>Lane</th><th>Swimmer</th><th>ID</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead>
      <tbody>${arr.map(([l,r])=>`<tr class="${r&&!active(r)?'scr':''}"><td>${l}</td><td>${r?esc(r.name):'Vacant'}</td><td>${r?.swimmer_id||''}</td><td>${r?esc(r.team):''}</td><td>${r?seed(r):''}</td><td>${!r?'Open':!active(r)?'SCRATCH':!r.heat?'Unassigned':''}</td></tr>`).join('')}</tbody></table></section>`;
    const n=heats(rs);
    const main=Array.from({length:n},(_,i)=>{
      const h=i+1,arr=[];
      for(let l=1;l<=meet.lanes;l++){
        const current=at(h,l,rs);
        const past=rs.filter(r=>!active(r)&&r.heat===h&&r.lane===l);
        if(current||!past.length)arr.push([l,current]);
        for(const s of past)arr.push([current?l:l+' · Open',s]);
      }
      return section('Heat '+h+' of '+n,arr);
    }).join('');
    const extra=rs.filter(r=>!r.heat||r.heat>n);
    return `<article><h1>${meet.name}</h1><p>${date} · Heat Sheet</p>
      <h2>Event ${i+1} · ${e.name}</h2>${main}
      ${extra.length?section('Unassigned & previous scratches',extra.map(r=>[r.heat?'H'+r.heat+' L'+r.lane:'—',r])):''}</article>`;
  }).join('');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b)return;
  const {act,id,heat,lane}=b.dataset,h=Number(heat),l=Number(lane),r=get(id);
  switch(act){
    case 'close':close();break;
    case 'undo':undo();break;
    case 'event':data.eventId=id;moving=null;persist();render();break;
    case 'lane':choose(h,l);break;
    case 'swap':moving=moving?null:{};render();break;
    case 'cancel':moving=null;render();break;
    case 'fill':roster({h,l});break;
    case 'moveHere':moving={id};choose(h,l);break;
    case 'edit':edit(r);break;
    case 'entries':roster();break;
    case 'discard':delete data.drafts[id];close();persist();render();break;
    case 'scratch':change(shortName(r)+' scratched',()=>r.status='scratched');break;
    case 'restore':{
      const free=r.heat&&!at(r.heat,r.lane);
      change(free?'Restored to '+loc(r):'Entry restored · Select an open lane to assign',()=>{
        r.status='entered';
        if(!free)r.heat=r.lane=null;
      });break;
    }
    case 'remove':change(shortName(r)+' unassigned',()=>r.heat=r.lane=null);break;
    case 'move':close();moving={id};render();$('#notice').scrollIntoView({block:'nearest'});break;
    case 'reseed':reseed();break;
    case 'confirmSeed':change(event().name+' reseeded',()=>place(rows()));break;
    case 'print':window.print();break;
    case 'files':files();break;
    case 'json':download('.json','application/json',JSON.stringify(data,null,2));break;
    case 'csv':download('.csv','text/csv;charset=utf-8',csv());break;
    case 'import':$('#picker').click();break;
    case 'confirmImport':data=pending;pending=null;moving=null;close();persist();render();toast('Meet imported');break;
  }
});
document.addEventListener('keydown',e=>{
  if(dialog.open||e.target.tagName==='INPUT')return;
  if(e.key==='Escape'&&moving){moving=null;render();}
  if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}
});
try{
  const saved=localStorage.getItem(storeKey);
  if(saved)data=readMeet(saved);
  persist();
}catch{toast('Could not reopen the saved meet. Showing the original entries.');}
render();
