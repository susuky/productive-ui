'use strict';
const $ = sel => document.querySelector(sel);
const dialog = $('#modal');
const escapeHTML = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes = {
  check:'M4 12l5 5L20 6',
  undo:'M9 4 3 10l6 6M3 10h11c5 0 7 3 7 8',
  import:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
  export:'M12 3v13m-5-5 5 5 5-5M4 15v5h16v-5',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  swap:'M3 7h18l-4-4M21 17H3l4 4',
  reseed:'M20 10a8 8 0 0 0-14-3L3 10m0-6v6h6m-5 4a8 8 0 0 0 14 3l3-3m0 6v-6h-6',
  next:'m9 6 6 6-6 6', close:'m6 6 12 12M18 6 6 18',
  list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
  grid:'M3 4h7v16H3zM14 4h7v16h-7z',
  clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4m-2 3V1m0 12 4-4',
  menu:'M3 5h18M3 12h18M3 19h18',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14'
};
const icon = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[key]+'"/></svg>';
function button(action,label,symbol,style='',attrs=''){
  return '<button type="button" class="'+style+'" data-do="'+action+'" '+attrs+'>'+ (symbol?icon(symbol):'') + (label?'<span>'+label+'</span>':'') +'</button>';
}
const pad = n => String(n).padStart(2,'0');
const validTime = t => typeof t==='string' && /^(?:\d\d:[0-5]\d\.\d\d)?$/.test(t);
const mark = t => t||'NT';
const active = s => s.status==='entered';
const identify = s=>originals.some(o=>o.name===s.name&&o.swimmer_id!==s.swimmer_id) ? s.name+' · '+s.swimmer_id : s.name;
const bySpeed = (a,b)=>(a.seed_time||'Z').localeCompare(b.seed_time||'Z') || a.entry_id.localeCompare(b.entry_id);
function csv(text) {
  let quoted=false,row=[],cell='',rows=[];
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')+'\n';
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(quoted && text[i+1]==='"'){cell+='"';i++} else quoted=!quoted;
    }else if(!quoted&&(c===','||c==='\n')){
      row.push(cell);cell='';
      if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
    }else cell+=c;
  }
  const header=rows.shift();
  if(quoted || !header || rows.some(values=>values.length!==header.length))throw Error('Check CSV columns and quotation marks.');
  return rows.map(values=>Object.fromEntries(header.map((k,i)=>[k,values[i]])));
}
function seed(rows){
  const sorted = rows.filter(active).sort(bySpeed);
  sorted.forEach((s,i)=>{
    s.heat=Math.ceil(sorted.length/meet.lanes)-Math.floor(i/meet.lanes);
    s.lane=meet.lane_priority[i%meet.lanes];
  });
  return rows;
}
let meet, originals, state, key, saved=true, swap=null, timer;
const currentEvent = ()=>meet.events.find(e=>e.id===state.current);
const entries = (id=state.current)=>state.entries.filter(s=>s.event_id===id);
const row = id=>state.entries.find(s=>s.entry_id===id);
const original = s=>originals.find(o=>s.entry_id===o.entry_id);
const historyFor = ()=>state.history[state.current];
const heatCount = rows=>Math.max(1,...rows.map(s=>s.heat||0));
const dateText = ()=>new Date(meet.date+'T00:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
function initial(){
  const data={current:meet.events[0].id, entries:structuredClone(originals), history:{}, view:'heats',drafts:{}};
  for(const e of meet.events){
    seed(data.entries.filter(s=>s.event_id===e.id));
    data.history[e.id]=[];
  }
  return data;
}
function persist(){
  try { localStorage.setItem(key,JSON.stringify(state));saved=true; }
  catch { saved=false; }
  const label=$('#save');
  if(label){label.classList.toggle('problem',!saved);label.innerHTML=saved?icon('check')+'Saved locally':'Unsaved · Export';}
}
function toast(message){
  clearTimeout(timer);
  $('#toast').textContent=message;
  timer=setTimeout(()=>$('#toast').textContent='',3300);
}
function render(){
  const rows=entries(), count=rows.filter(active).length, scratched=rows.length-count;
  const viewing=state.view==='heats', history=historyFor();
  const drafts=rows.filter(s=>Object.hasOwn(state.drafts,s.entry_id));
  const unplaced=rows.filter(s=>active(s)&&!s.heat);
  const layout=viewing?'<div class="heats">'+Array.from({length:heatCount(rows)},(_,i)=>heatBlock(rows,i+1)).join('')+'</div>':roster(rows);
  $('#app').innerHTML=`
    <header><div class="wrap">
      <span class="brand"><img src="swim.svg" alt="">Heat Sheet</span>
      <div class="meet"><strong>${escapeHTML(meet.name)}</strong><span>${dateText()}</span></div>
      <div class="files">
        <span id="save" class="${saved?'':'problem'}">${saved?icon('check')+'Saved locally':'Unsaved · Export'}</span>
        ${button('import','Import','import','plain')}${button('export','Export','export','plain')}
        ${button('print','Print sheets','print','primary')}
        ${button('menu','','menu','mobile','aria-label="Meet menu"')}
      </div>
    </div></header>
    <main class="wrap">
      <nav aria-label="Events">${meet.events.map((e,i)=>`
        <button data-do="event" data-id="${e.id}" aria-pressed="${e.id===state.current}">
          <b>${pad(i+1)}</b>${escapeHTML(e.name)}${entries(e.id).some(s=>Object.hasOwn(state.drafts,s.entry_id))?'<i title="Has draft"></i>':''}
        </button>`).join('')}
      </nav>
      <div class="tools">
        <div class="toggle">${button('heats','Heats','grid','','aria-pressed="'+viewing+'"')}${button('entries','Entries','list','','aria-pressed="'+!viewing+'"')}</div>
        <span class="summary">${count} swimming${scratched?' · '+scratched+' scratched':''}</span>
        <div class="jobs">
          ${button('undo','Undo','undo','plain',history.length?'title="Undo '+escapeHTML(history.at(-1).why)+'"':'disabled')}
          ${button('reseed','Reseed','reseed','plain')}
          ${button('swap',swap?'Cancel':'Swap lanes',swap?'close':'swap',swap?'selected':'secondary')}
        </div>
      </div>
      ${swap?'<div class="instruction" role="status">'+(swap.id?'Move '+escapeHTML(identify(row(swap.id)))+' · Choose a destination lane':'Select a swimmer, then another lane to move or swap.')+'</div>':''}
      ${!swap?drafts.map(s=>button('edit','Resume draft · '+escapeHTML(s.name)+' · '+s.swimmer_id,'clock','draft','data-id="'+s.entry_id+'"')).join(''):''}
      ${viewing&&unplaced.length?'<div class="unplaced"><strong>Unassigned</strong>'+unplaced.map(s=>person(s)).join('')+'</div>':''}
      ${layout}
      <footer><span><b>NT</b> &nbsp;No seed time</span>${button('rules','Seeding rules','book','plain')}</footer>
    </main>`;
  $('#paper').innerHTML=printSheets();
}
const at = (rows,h,l)=>rows.filter(s=>s.heat===h && s.lane===l);
const lanes = ()=>Array.from({length:meet.lanes},(_,i)=>i+1);
const place = s=>s.heat?'Heat '+s.heat+' · Lane '+s.lane:'Unassigned';
function person(s,h=s?.heat,l=s?.lane,retained=false){
  const isOut = s && !active(s);
  const dest = swap?.id && !retained && h;
  const action = swap ? (dest?'target':'source'):'edit';
  const solid = s && active(s);
  const disabled = swap?(!solid&&!dest):!s;
  if(retained) return `<button class="retained" data-do="edit" data-id="${s.entry_id}" ${swap?'disabled':''}>
    <span>Scratched · ${escapeHTML(s.name)} · ${s.swimmer_id} · ${escapeHTML(s.team)}</span>${icon('next')}</button>`;
  const label=(s?s.name+' · '+s.swimmer_id+' · '+s.team+' · '+mark(s.seed_time)+(isOut?' · Scratched':''):'Vacant');
  return `<button class="person ${isOut?'out':''} ${!s?'empty':''} ${s&&s.entry_id===swap?.id?'picked':''}" data-do="${action}" data-id="${s?.entry_id||''}" data-h="${h||''}" data-l="${l||''}" ${disabled?'disabled':''} aria-label="${escapeHTML((dest?'Move to ':swap?'Select ':s?'Edit ':'')+place({heat:h,lane:l})+' · '+label)}">
      <span class="number">${l||'–'}</span>
      ${s?`<span class="swimmer">
        <strong>${escapeHTML(s.name)}</strong>
        <span>${escapeHTML(s.team)}<em>·</em>${s.swimmer_id}</span>
      </span>
      <span class="time">${mark(s.seed_time)}
      ${isOut?'<small>Scratched'+(retained?'':' · Vacant')+'</small>':s.seed_time!==original(s).seed_time?'<small>Edited</small>':''}</span>`:'<span class="vacant">Vacant</span>'}
      ${!disabled?icon('next'):''}</button>`;
}
function heatBlock(rows,h){
  const assigned=rows.filter(s=>s.heat===h);
  const total=assigned.filter(active).length;
  return `<section aria-label="Heat ${h}">
    <div class="cap"><h2>Heat ${pad(h)}</h2>
      <svg aria-hidden="true" class="water" viewBox="0 0 205 52" fill="none">
      ${[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<path d="M0 ${i*4+12} C65 ${i*5-35} 104 ${i*2+85} 210 ${i*5-27}" stroke="currentColor" stroke-width="1.1"/>`).join('')}</svg>
      <span>${total} / ${meet.lanes} lanes</span></div>
    <div class="labels"><span>Lane</span><span>Swimmer</span><span>Seed time</span></div>
    ${lanes().map(l=>{
      const list=at(assigned,h,l);
      const occupant=list.find(active), outs=list.filter(s=>!active(s));
      const primary=occupant||outs.shift();
      return person(primary,h,l)+outs.map(s=>person(s,h,l,true)).join('');
    }).join('')}
  </section>`;
}
function roster(rows){
  return `<section class="roster">
    <div class="record rowhead"><span>Swimmer</span><span>Original seed</span><span>Current seed</span><span>Assignment</span></div>
    ${rows.map(s=>`<button class="record" data-do="edit" data-id="${s.entry_id}">
      <span class="swimmer"><strong>${escapeHTML(s.name)}</strong><span>${escapeHTML(s.team)}<em>·</em>${s.swimmer_id}</span></span>
      <span class="time start">${mark(original(s).seed_time)}</span>
      <span class="time">${mark(s.seed_time)}</span><span class="assignment">${place(s)}${!active(s)?'<small>Scratched</small>':''}</span>${icon('next')}
    </button>`).join('')}
  </section>`;
}
function printSheets(){
  return meet.events.map((e,i)=>{
    const data = entries(e.id);
    const unplaced=data.filter(s=>!s.heat);
    const line=(s,l)=>`<tr><th>${l}</th><td>${s?escapeHTML(s.name)+' · '+s.swimmer_id:'Vacant'}</td><td>${escapeHTML(s?.team)}</td><td>${s?mark(s.seed_time):''}</td><td>${s&&!active(s)?'SCRATCH':''}</td></tr>`;
    const table=(title,body)=>`<div><h3>${title}</h3><table><thead><tr><th>Lane</th><th>Swimmer</th><th>Team</th><th>Seed time</th><th>Status</th></tr></thead><tbody>${body}</tbody></table></div>`;
    return `<article><p>${escapeHTML(meet.name)} · ${dateText()}</p>
    <h2>Event ${pad(i+1)} · ${escapeHTML(e.name)}</h2>
    ${Array.from({length:heatCount(data)},(_,k)=>table('Heat '+(k+1),lanes().map(l=>{
      const lane=at(data,k+1,l).sort((a,b)=>Number(active(b))-Number(active(a)));
      return lane.length?lane.map(s=>line(s,l)).join(''):line(null,l);
    }).join(''))).join('')}
    ${unplaced.length?table('Unassigned',unplaced.map(s=>line(s,'–')).join('')):''}
    <p>NT = No seed time</p></article>`;
  }).join('');
}
function show(title,html){
  $('#toast').textContent='';
  dialog.innerHTML='<div class="title"><h2 id="title">'+escapeHTML(title)+'</h2>'+button('close','','close','plain','aria-label="Close"')+'</div>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function redraw(){
  persist();
  render();
}
function change(why,fn,id){
  const history=historyFor();
  history.push({why,rows:structuredClone(entries())});
  if(history.length>50)history.shift();
  fn();
  if(id)delete state.drafts[id];
  dialog.close();
  swap=null;
  redraw();
  toast(why+' · Undo available');
}
function edit(id){
  const s=row(id), orig=original(s);
  const hasDraft=Object.hasOwn(state.drafts,id);
  show(s.name,`
    <p class="identity">${escapeHTML(s.team)} · ${s.swimmer_id}</p>
    <p class="where">${currentEvent().name} · ${place(s)}${active(s)?'':' · Scratched'}</p>
    <form id="edit">
      <label for="time">Seed time <span>mm:ss.hh</span></label>
      <input id="time" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="No time" aria-describedby="help error">
      <div id="help">Original ${mark(orig.seed_time)} · Leave blank for NT</div>
      <div id="draft-status" aria-live="polite">${hasDraft?'Draft · Saved seed '+mark(s.seed_time):''}</div>
      <div role="alert" id="error"></div>
      <div class="actions">${button('cancel',hasDraft?'Discard draft':'Cancel',null,'plain','data-id="'+id+'"')}<button class="primary" type="submit">Save time</button></div>
    </form>
    <div class="other">
      ${active(s)?button('move',s.heat?'Move / swap':'Assign lane','swap','secondary','data-id="'+id+'"'):''}
      ${button('scratch',active(s)?'Scratch':'Restore swimmer',null,active(s)?'danger':'secondary','data-id="'+id+'"')}
    </div>
`);
  const field=$('#time');
  field.value=state.drafts[id]??s.seed_time;
  field.oninput=()=>{
    if(field.value===s.seed_time)delete state.drafts[id];
    else state.drafts[id]=field.value;
    $('#error').textContent='';
    field.removeAttribute('aria-invalid');
    persist();
    const dirty=Object.hasOwn(state.drafts,id);
    $('#draft-status').textContent=dirty?(saved?'Draft · Saved seed '+mark(s.seed_time):'Draft in memory · Export to keep'):'';
    $('#edit [data-do="cancel"] span').textContent=dirty?'Discard draft':'Cancel';
  };
  $('#edit').onsubmit=e=>{
    e.preventDefault();
    let t=field.value.trim();
    if(/^\d:[0-5]\d\.\d\d$/.test(t))t='0'+t;
    if(!validTime(t)){
      $('#error').textContent='Use mm:ss.hh, for example 00:32.40. Seconds run from 00 to 59.';
      field.setAttribute('aria-invalid','true');
      field.focus();return;
    }
    if(s.seed_time===t){delete state.drafts[id];dialog.close();redraw();return}
    change(identify(s)+' · '+mark(t),()=>s.seed_time=t,id);
  };
}
function scratch(s){
  if(!active(s)){
    const occupied=s.heat&&at(entries(),s.heat,s.lane).some(active);
    change(identify(s)+(occupied?' restored unassigned':' restored'),()=>{
      s.status='entered';
      if(occupied)s.heat=s.lane=null;
    });
    return;
  }
  change(identify(s)+' scratched',()=>s.status='scratched');
}
function swapMode(id){
  dialog.close();
  state.view='heats';
  swap={id};
  redraw();
  $('.tools').scrollIntoView({block:'nearest'});
}
function target(h,l){
  const s=row(swap.id), other=at(entries(),h,l).find(active);
  if(s===other){swap=null;render();return}
  change(identify(s)+(other?' swapped with '+identify(other):' moved to heat '+h+', lane '+l),()=>{
    if(other){other.heat=s.heat;other.lane=s.lane}
    s.heat=h;s.lane=l;
  });
}
function undo(){
  const last=historyFor().pop();
  if(!last)return;
  state.entries=state.entries.map(s=>s.event_id===state.current?last.rows.find(a=>a.entry_id===s.entry_id):s);
  swap=null;redraw();toast('Undid '+last.why);
}
function chooseExport(){
  show('Export meet',`
  <div class="choices">
    <button data-do="json">${icon('export')}<span>Meet file · JSON<small>Continue on another device with assignments, originals, drafts and undo history.</small></span>${icon('next')}</button>
    <button data-do="csv">${icon('list')}<span>Entries · CSV<small>All events, current times, scratches and lane assignments for a spreadsheet.</small></span>${icon('next')}</button>
  </div>`);
}
function download(format){
  const json=format==='json';
  const columns=[...Object.keys(originals[0]),'heat','lane','original_seed_time'];
  const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
  const contents=json ? JSON.stringify({meet,originals,...state},null,2) : [columns.join(','),...state.entries.map(s=>columns.map(k=>quote(k==='original_seed_time'?original(s).seed_time:s[k])).join(','))].join('\r\n')+'\r\n';
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(new Blob([contents],{type:json?'application/json':'text/csv;charset=utf-8'}));
  anchor.download='Riverside-'+meet.date+'.'+format;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),10000);
  dialog.close();
}
function readRows(rows,expected,plain=false){
  if(!Array.isArray(rows)||rows.length!==expected.length)throw Error('The file needs every entry, including scratches.');
  const out=expected.map(s=>{
    const match=rows.find(a=>a.entry_id===s.entry_id);
    if(!match||match.swimmer_id!==s.swimmer_id||match.event_id!==s.event_id||match.name!==s.name||match.team!==s.team)throw Error('Check the name, team and ID for '+s.entry_id+'.');
    if(!validTime(match.seed_time))throw Error('Invalid time for '+s.entry_id+'. Use mm:ss.hh or a blank.');
    if(!['entered','scratched'].includes(match.status))throw Error('Check the status for '+s.entry_id+'.');
    const heat=+match.heat||null, lane=+match.lane||null;
    if(!plain && (match.heat||match.lane) && (!Number.isInteger(heat)||heat<1||heat>originals.length||!lanes().includes(lane)))throw Error('Invalid heat or lane for '+s.entry_id+'.');
    return {...s,seed_time:match.seed_time,status:match.status,heat,lane};
  });
  if(!plain&&out.some(s=>s.heat&&active(s)&&at(out.filter(t=>t.event_id===s.event_id),s.heat,s.lane).filter(active).length>1))throw Error('Two swimmers occupy the same lane.');
  return out;
}
function parseImport(text,isCSV){
  const data=initial();
  if(isCSV){
    const rows=csv(text), plain=!Object.hasOwn(rows[0]||{},'heat');
    data.entries=readRows(rows,originals,plain);
    if(plain)for(const e of meet.events)seed(data.entries.filter(s=>s.event_id===e.id));
    return data;
  }
  const file=JSON.parse(text);
  if(file.meet?.name!==meet.name||file.meet.date!==meet.date)throw Error('Select a Riverside meet file for '+dateText()+'.');
  data.entries=readRows(file.entries,originals);
  if(meet.events.some(e=>e.id===file.current))data.current=file.current;
  if(file.view==='entries')data.view='entries';
  for(const s of originals){
    const t=file.drafts?.[s.entry_id];
    if(typeof t==='string')data.drafts[s.entry_id]=t;
  }
  for(const e of meet.events){
    const rows=originals.filter(s=>s.event_id===e.id);
    data.history[e.id]=(file.history?.[e.id]||[]).map(step=>({why:String(step.why),rows:readRows(step.rows,rows)}));
  }
  return data;
}
$('#upload').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
    const data=parseImport(await file.text(),/\.csv$/i.test(file.name));
    const scratched=data.entries.filter(s=>!active(s)).length;
    show('Replace this meet?',`<p>${escapeHTML(file.name)}</p>
    <p>${data.entries.length} entries · ${scratched} scratched · ${Object.keys(data.drafts).length} drafts</p>
    <p>Import replaces your local edits and undo history for both events.</p>
    <div class="actions">${button('close','Cancel',null,'plain')}<button class="primary" id="replace">Import meet</button></div>`);
    $('#replace').onclick=()=>{state=data;swap=null;dialog.close();redraw();toast('Meet imported')};
  }catch(error){
    show('Import failed','<p role="alert">'+escapeHTML(error instanceof SyntaxError?'Choose a valid JSON meet file or entries CSV.':error.message)+'</p><p>Your local entries are unchanged.</p>'+button('import','Choose another file','import','secondary'));
  }
};
function rules(){
  show('Seeding rules',`<p>Fastest swimmers race in the last heat. Each heat fills lanes in this order, from fastest to slowest.</p>
    <div class="priority">${meet.lane_priority.map(n=>'<b>'+n+'</b>').join('')}</div>
    <p>Swimmers without a time (NT) seed last. Entry ID breaks ties.</p>
    <p>Editing a time keeps the lane. Reseed to recalculate this event using current times and skip scratched swimmers.</p>
    <p>A scratch leaves the lane open. Restoring a swimmer whose spot has been filled places them in Unassigned.</p>`);
}
function menu(){
  show(meet.name,`<p>${dateText()}</p><div class="choices">${button('import','Import meet','import')}${button('export','Export meet','export')}${button('print','Print sheets','print')}${button('rules','Seeding rules','book')}</div>`);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');if(!b)return;
  const {do:action,id,h,l}=b.dataset;
  switch(action){
    case 'event':state.current=id;swap=null;redraw();break;
    case 'heats':case 'entries':state.view=action;swap=null;redraw();break;
    case 'edit':edit(id);break;
    case 'scratch':scratch(row(id));break;
    case 'move':case 'source':swapMode(id);break;
    case 'swap':if(swap){swap=null;render()}else swapMode(null);break;
    case 'target':target(+h,+l);break;
    case 'undo':undo();break;
    case 'reseed':
      show('Reseed '+currentEvent().name+'?',`<p>Reassign every active swimmer in this event using saved seed times. Manual lane changes will be replaced. Scratches keep their previous lane on record.</p>
      <div class="actions">${button('close','Cancel',null,'plain')}${button('confirm','Reseed event','reseed','primary')}</div>`);
      break;
    case 'confirm':change('Event reseeded',()=>seed(entries()));break;
    case 'cancel':delete state.drafts[id];dialog.close();redraw();break;
    case 'close':dialog.close();render();break;
    case 'menu':menu();break;
    case 'rules':rules();break;
    case 'export':chooseExport();break;
    case 'csv':case 'json':download(action);break;
    case 'import':dialog.close();$('#upload').click();break;
    case 'print':dialog.close();window.print();break;
  }
});
dialog.oncancel=()=>render();
document.addEventListener('keydown',e=>{
  if(dialog.open)return;
  if(e.key==='Escape'&&swap){swap=null;render()}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}
});
async function boot(){
  const [config,lines]=await Promise.all(['meet.json','entries.csv'].map(f=>fetch('./data/'+f).then(r=>r.text())));
  meet=JSON.parse(config);originals=csv(lines);
  key='heat-sheet:'+location.pathname.replace(/index\.html$/,'')+meet.date;
  try{state=JSON.parse(localStorage.getItem(key))}catch{saved=false}
  state=state||initial();redraw();
}
boot().catch(err=>{$('#app').textContent='Unable to load meet data. '+err.message});
