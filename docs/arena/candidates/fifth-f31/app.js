const example = {
  "id": "ac-42",
  "name": "Rotor cover",
  "dimensions": [
    {
      "id": "case",
      "name": "Housing depth",
      "direction": 1,
      "nominal": 32.5,
      "lower": -0.025,
      "upper": 0.05,
      "unit": "mm"
    },
    {
      "id": "spindle",
      "name": "Spindle shoulder",
      "direction": -1,
      "nominal": 31.95,
      "lower": -0.04,
      "upper": 0.03,
      "unit": "mm"
    },
    {
      "id": "thrust",
      "name": "Thrust washer",
      "direction": -1,
      "nominal": 400,
      "lower": -10,
      "upper": 25,
      "unit": "µm"
    },
    {
      "id": "spacer",
      "name": "Cover shim",
      "direction": 1,
      "nominal": 50,
      "lower": -5,
      "upper": 5,
      "unit": "µm"
    }
  ]
}
;

const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>[...root.querySelectorAll(sel)];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=object=>JSON.parse(JSON.stringify(object));
const paths={
 plus:"M5 12h14M12 5v14",
 folder:"M3 19V5h7l2 3h9v11zM3 10h18",
 in:"M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
 out:"M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5",
 compare:"M3 7h17m-5-5 5 5-5 5M21 17H4m5 5-5-5 5-5",
 save:"M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8",
 pen:"m15 5 4 4M4 20l4-1L21 6l-3-3L5 16z",
 undo:"M8 5 3 10l5 5M4 10h10a6 6 0 0 1 6 6v3",
 redo:"m16 5 5 5-5 5m4-5H10a6 6 0 0 0-6 6v3",
 info:"M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 11v5m0-9v.6",
 close:"m6 6 12 12M6 18 18 6",
 more:"M4 12h.5m7.2 0h.6m7.2 0h.5",
 down:"m6 9 6 6 6-6",
 up:"m6 15 6-6 6 6",
 copy:"M9 8h11v13H9zM5 16H3V3h12v2",
 trash:"M3 6h18M6 7l1 14h10l1-14M9 6V3h6v3M10 10v7m4-7v7",
 data:"M9 3H6v7l-3 2 3 2v7h3m6 0h3v-7l3-2-3-2V3h-3",
 table:"M3 4h18v16H3zM3 10h18M3 15h18M10 4v16",
};
function icon(name){
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='more'?3:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
$$('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.i)));
const fields=['nominal','lower','upper'];
const label={nominal:"Nominal",lower:"Lower",upper:"Upper"};
const metrics=[['min','Minimum'],['nominal','Nominal'],['max','Maximum']];
const unitFactor=unit=>unit==='mm'?1000:1;
function toMicrons(value,unit){
 if(typeof value!=='number')return NaN;
 const n=Math.round(value*unitFactor(unit));
 return Number.isSafeInteger(n)&&n/unitFactor(unit)===value?n:NaN;
}
function parseValue(raw){
 const text=raw.trim().replace('−','-').replace(',','.');
 return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)?Number(text):raw;
}
const hasText=value=>typeof value==='string'&&value.trim().length>0;
function rowIssue(row){
 if(!row||!hasText(row.id)||!hasText(row.name))return ['Enter a part name and ID.'];
 if(![1,-1].includes(row.direction))return ['Direction must be 1 or -1.'];
 if(!['mm','µm'].includes(row.unit))return ['Unit must be mm or µm.'];
 for(const key of fields){
  if(!Number.isFinite(row[key]))return [`Enter a number for ${label[key].toLowerCase()}.`,key];
  if(!Number.isFinite(toMicrons(row[key],row.unit)))return [`${label[key]} must use ${row.unit==='mm'?'up to three decimal places in mm':'whole µm'}.`,key];
 }
 if(row.nominal<0)return ['Nominal must be zero or greater.','nominal'];
 if(row.lower>row.upper)return ['Lower must be less than or equal to upper.','lower','upper'];
 if(toMicrons(row.nominal,row.unit)+toMicrons(row.lower,row.unit)<0)return ['Nominal plus lower must be zero or greater.','nominal','lower'];
 return null;
}
function validateDrawing(a){
 if(!a||!hasText(a.name)||!hasText(a.id))throw Error('Use a text ID and name for the assembly.');
 if(!Array.isArray(a.dimensions)||!a.dimensions.length)throw Error('Include at least one part in dimensions.');
 const ids=new Set();
 a.dimensions.forEach((d,i)=>{
  const err=rowIssue(d);
  if(err)throw Error(`Part ${i+1} — ${err[0]}`);
  if(ids.has(d.id))throw Error(`Part ${i+1} — ID “${d.id}” is already used.`);
  ids.add(d.id);
 });
 return a;
}
// Convert once, then keep the whole stack in integral micrometres.
function limits(d){
 const [n,lo,hi]=fields.map(k=>toMicrons(d[k],d.unit));
 return {nominal:d.direction*n,min:d.direction===1?n+lo:-(n+hi),max:d.direction===1?n+hi:-(n+lo),span:hi-lo};
}
function calculate(a){
 if(!a.dimensions.length||a.dimensions.some(rowIssue))return null;
 const g={min:0,nominal:0,max:0,span:0};
 for(const d of a.dimensions){
  const part=limits(d);
  for(const k in g)g[k]+=part[k];
 }
 return g;
}
function condition(g){
 if(g.min>0)return ['Clearance','ok'];
 if(g.max<0)return ['Interference','bad'];
 if(g.min===0&&g.max===0)return ['Just touching','warn'];
 if(g.min===0)return ['May touch','warn'];
 if(g.max===0)return ['Interference or contact','bad'];
 return ['Possible interference','warn'];
}
const storageKey='fitline:'+location.pathname.replace(/index\.html$/,'');
let a=clone(example),source=clone(a),versions=[],displayUnit="mm",pinned=null;
let past=[],future=[],editing=null,toastTimer,storageReady=true;
try {
 const existing=JSON.parse(localStorage.getItem(storageKey));
 if(existing){({a,source,versions,displayUnit,pinned}=existing)}
} catch {storageReady=false}
function persist(){
 if(a.dimensions.some(rowIssue)){
  $('#draft').textContent='Fix entries to resume autosave';
  return false;
 }
 try{
  localStorage.setItem(storageKey,JSON.stringify({a,source,versions,displayUnit,pinned}));
  storageReady=true;
 }catch{storageReady=false}
 $('#draft').textContent=storageReady?'Autosaved on this device':'Storage unavailable · Export JSON to keep your work';
 return storageReady;
}
function toast(message){
 const t=$('#toast');t.textContent=message;t.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2600);
}
function historyButtons(){
 $$('[data-act=undo]').forEach(b=>b.disabled=!past.length);
 $$('[data-act=redo]').forEach(b=>b.disabled=!future.length);
}
const state=()=>({a:clone(a),source,pinned});
function record(){
 past.push(state());future=[];historyButtons();
}
function change(fn){
 record();fn();render();
}
function step(undo){
 const from=undo?past:future,into=undo?future:past;
 if(!from.length)return;
 const focused=document.activeElement.closest('[data-field]');
 const keep=focused&&[focused.closest('.row').dataset.index,focused.dataset.field];
 into.push(state());
 ({a,source,pinned}=from.pop());editing=null;
 render();
 if(keep)$(`.row[data-index="${keep[0]}"] [data-field="${keep[1]}"]`)?.focus({preventScroll:true});
 toast(undo?'Change undone':'Change redone');
}
function fmt(n,u=displayUnit){return u==='mm'?(n/1000).toFixed(3):String(n)}
function signed(n){return (n>0?'+':'')+fmt(n)}
function asText(d,key){return (key!=='nominal'&&d[key]>0?'+':'')+d[key]}
function options(value,items){
 return items.map(([v,label])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(label)}</option>`).join('');
}
const units=value=>options(value,[['mm','mm'],['µm','µm']]);
function rowHtml(d,index){
 const title=esc(`${d.name} (${d.id})`);
 return `<div class="row grid" data-index="${index}" role="group" aria-label="${title}">
 <button class="part" data-act="edit" aria-label="Edit ${title}"><span>${esc(d.name)}</span><code>${esc(d.id)}</code></button>
 <div class="seg dir" role="group" aria-label="Direction for ${title}">${[1,-1].map(sign=>`<button aria-pressed="${d.direction===sign}" data-sign="${sign}" aria-label="${sign===1?'Add':'Subtract'} ${title}" title="${sign===1?'Add':'Subtract'}">${sign===1?'+':'−'}</button>`).join('')}</div>
 ${fields.map(key=>`<label class="number"><span>${label[key]}</span><input type="text" autocomplete="off" aria-label="${label[key]} for ${title}" aria-describedby="err-${index}" data-field="${key}" inputmode="${key==='nominal'?'decimal':'text'}" value="${esc(asText(d,key))}"></label>`).join('')}
 <select class="unit" aria-label="Unit for ${title}">${units(d.unit)}</select>
 <div class="span"></div>
 <button class="more" data-act="more" aria-label="More actions for ${title}">${icon('more')}</button>
 <div role="alert" class="row-error" id="err-${index}"></div>
 </div>`;
}
function render(){
 $('#title').textContent=a.name;$('#title').title=a.name;$('#aid').textContent=a.id;
 document.title=a.name+' · Fitline';
 $('#rows').innerHTML=a.dimensions.map(rowHtml).join('')||'<div class="empty">Add the first dimension to calculate the gap.</div>';
 $('#count').textContent=a.dimensions.length;
 
 refresh();
}
function refresh(){
 const g=calculate(a);
 $$('.row').forEach((el,i)=>{
  const d=a.dimensions[i],issue=rowIssue(d);
  $('.row-error',el).textContent=issue?issue[0]:'';
  $$('[data-field]',el).forEach(input=>input.setAttribute('aria-invalid',String(!!issue?.includes(input.dataset.field))));
  $('.span',el).innerHTML=`<small>Span (${displayUnit})</small>${issue?'—':fmt(limits(d).span)}`;
 });
 $('#span-label').textContent=`Span (${displayUnit})`;
 $$('[data-unit]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.unit===displayUnit));
 const [status,tone]=g?condition(g):a.dimensions.length?['Check entries','bad']:['No parts','warn'];
 const badge=$('#condition');
 badge.textContent=status;badge.className=tone+(status.length>14?' long':'');
 const long=g&&metrics.some(([k])=>fmt(g[k]).length>7);
 $('#metrics').innerHTML=metrics.map(([k,title])=>`<div class="${long?'long':''}"><span>${title}</span><b data-result="${k}">${g?fmt(g[k]):'—'}</b></div>`).join('');
 drawScale(g);renderRanks(g);renderPin(g);
 $('#compact').innerHTML=`<button data-act="undo" aria-label="Undo">${icon('undo')}</button><button data-act="redo" aria-label="Redo">${icon('redo')}</button><div><span>${status}</span>${g?`${fmt(g.min)} to ${fmt(g.max)} ${displayUnit}`:''}</div>`;
 historyButtons();persist();compactVisibility();
}
function compactVisibility(){
 $('#compact').hidden=$('#result').getBoundingClientRect().bottom>0||$('#rows').getBoundingClientRect().bottom<0
}
window.addEventListener('scroll',compactVisibility,{passive:true});
window.addEventListener('resize',()=>{drawScale(calculate(a));compactVisibility()});
function drawScale(g){
 const el=$('#gauge');
 if(!g){el.innerHTML=`<div class="empty">${a.dimensions.length?'Correct the highlighted values.':'Waiting for dimensions'}</div>`;return}
 let low=Math.min(g.min,g.nominal),high=Math.max(g.max,g.nominal);
 const span=Math.max(1,high-low);
 if(low>0&&low<span*4)low=0;
 if(high<0&&-high<span*4)high=0;
 if(low===high){low-=2;high+=2}
 const width=el.clientWidth;
 const labelWidth=Math.max(44,Math.max(fmt(low).length,fmt(high).length)*8.5+7);
 const target=Math.max(2,Math.min(8,Math.floor((width-30)/labelWidth)));
 const ideal=(high-low)/target;
 const power=Math.pow(10,Math.floor(Math.log10(ideal)));
 const step=Math.max(1,[1,2,2.5,5,10].map(s=>s*power).find(x=>x>=ideal&&Number.isInteger(x))||1);
 const start=Math.floor(low/step)*step,end=Math.ceil(high/step)*step;
 const count=Math.round((end-start)/step);
 const pos=v=>(v-start)/(end-start)*100;
 const ticks=[];
 for(let j=0;j<=count*5;j++){
  const v=start+j*step/5,major=j%5===0;
  ticks.push(`<i style="left:${pos(v)}%;font-style:normal" class="tick ${major?'major':''} ${v===0?'origin':''}">${major?`<span>${v/unitFactor(displayUnit)}</span>`:''}</i>`);
 }
 if(!$('.scale',el))el.innerHTML='<div class="scale"><div class="hatch"></div><div class="ticks"></div><div class="band"></div><div class="needle"></div></div>';
 const scale=$('.scale',el);
 scale.style.marginInline=Math.max(0,labelWidth/2-25)+'px';
 $('.ticks',el).innerHTML=ticks.join('');
 $('.hatch',el).style.width=Math.max(0,Math.min(100,pos(0)))+'%';
 const band=$('.band',el);
 band.style.left=pos(g.min)+'%';band.style.width=(pos(g.max)-pos(g.min))+'%';
 $('.needle',el).style.left=pos(g.nominal)+'%';
}
function renderRanks(g){
 const el=$('#ranks');
 $('#width').textContent=g?`${fmt(g.span)} ${displayUnit} total`:'';
 $('#expand').hidden=!g||a.dimensions.length<2;
 if(!g){el.innerHTML='';return}
 const names=new Set(),duplicate=new Set();
 const rows=a.dimensions.map((d,i)=>{
  if(names.has(d.name))duplicate.add(d.name);
  names.add(d.name);
  return {...d,i,span:limits(d).span};
 }).sort((x,y)=>y.span-x.span);
 el.innerHTML=rows.map(r=>{
  const share=g.span?r.span/g.span*100:0;
  return `<button data-rank="${r.i}" class="rank ${r.span===rows[0].span&&r.span?'top':''}" title="${esc(r.name)} · ${esc(r.id)} · ${fmt(r.span)} ${displayUnit}" aria-label="Edit ${esc(r.name)} (${esc(r.id)}), ${fmt(r.span)} ${displayUnit}, ${+share.toFixed(1)}%">
    <span class="who"><span>${esc(r.name)}</span>${duplicate.has(r.name)?'<code>'+esc(r.id)+'</code>':''}</span>
    <span class="track"><span style="width:${rows[0].span?r.span/rows[0].span*100:0}%"></span></span>
    <b>${fmt(r.span)}</b><small>${+share.toFixed(1)}%</small>
  </button>`
 }).join('');
}
function renderPin(g){
 const area=$('#pinned');
 area.hidden=!pinned||!g;
 if(area.hidden)return;
 const ref=calculate(pinned.a);
 area.innerHTML=`<div class="flex"><strong>vs. ${esc(pinned.name)}</strong><button data-act="unpin" aria-label="Stop comparing">${icon('close')}</button></div>
 <div class="triplet">${metrics.map(([key])=>`<div><span>${fmt(ref[key])}</span><b>Δ ${signed(g[key]-ref[key])}</b></div>`).join('')}</div>`;
}


const modal=$('#modal'),body=$('#body');
let rowIndex;
function show(title,content,wide=false){
 $('#toast').hidden=true;
 $('#modal-title').textContent=title;
 modal.classList.toggle('wide-dialog',wide);
 body.innerHTML=content;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 const first=$('[autofocus]',body)||$('button:not([disabled]),input,select',body);
 first?.focus({preventScroll:true});
 if(first?.tagName==='INPUT')first.select();
}
function close(){modal.close();body.replaceChildren()}
modal.addEventListener('cancel',()=>body.replaceChildren());
function option(action,glyph,title,note='',attrs=''){
 return `<button class="option ${action==='remove'?'danger':''}" data-act="${action}" ${attrs}>${icon(glyph)}<span>${esc(title)}${note?`<small>${esc(note)}</small>`:''}</span></button>`;
}
function formDialog(title,contents,button,submit){
 show(title,`<form novalidate>${contents}<div class="form-error" role="alert"></div><button type="submit" class="primary">${button}</button></form>`);
 $('form',body).onsubmit=event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const values=Object.fromEntries(new FormData(form));
  const fail=(text,key)=>{
   $('.form-error',body).textContent=text;
   form.elements.namedItem(key)?.focus();
  };
  for(const key in values)if(!values[key].trim())return fail('Fill in '+form.elements.namedItem(key).labels[0].textContent.toLowerCase()+'.',key);
  submit(values,fail);
 };
}
function field(key,title,value='',attrs=''){
 return `<label>${title}<input type="text" name="${key}" autocomplete="off" value="${esc(value)}" ${attrs}></label>`;
}
function nextId(prefix,records){
 let i=records.length+1;
 while(records.some(r=>r.id===`${prefix}-${i}`))i++;
 return `${prefix}-${i}`;
}
function assemblyForm(isNew){
 formDialog(isNew?'New assembly':'Assembly details',
  field('name','Assembly name',isNew?'':a.name,'autofocus')+field('id','Assembly ID',isNew?nextId('assembly',[a,...versions.map(v=>v.a)]):a.id),
  isNew?'Create assembly':'Apply changes',({name,id})=>{
   close();
   change(()=>{
    if(isNew){a={name,id,dimensions:[]};source=clone(a);pinned=null}
    else {a.name=name;a.id=id}
   });
   if(isNew)$('[data-act=add]').focus();
  });
}
function partForm(index){
 const adding=index===undefined;
 const row=adding?{id:nextId('part',a.dimensions),name:'',direction:1,unit:'mm',nominal:'',lower:0,upper:0}:a.dimensions[index];
 formDialog(adding?'Add dimension':'Edit dimension',
  field('name','Part name',row.name,'autofocus')+field('id','Part ID',row.id)+
  `<div class="form-grid"><label>Direction<select name="direction">${options(row.direction,[[1,'+ Add'],[-1,'− Subtract']])}</select></label>
  <label>Unit<select name="unit">${units(row.unit)}</select></label></div>
  <div class="form-grid three">${fields.map(k=>field(k,label[k],row[k],`inputmode="${k==='nominal'?'decimal':'text'}"`)).join('')}</div>`,
  adding?'Add dimension':'Apply changes',(v,fail)=>{
   const updated={...row,name:v.name,id:v.id,direction:Number(v.direction),unit:v.unit};
   if(a.dimensions.some((d,i)=>d.id===updated.id&&i!==index))return fail('Use a different part ID. This one is taken.','id');
   for(const k of fields)updated[k]=parseValue(v[k]);
   const issue=rowIssue(updated);
   if(issue)return fail(issue[0],issue[1]);
   close();
   change(()=>{
    if(adding)a.dimensions.push(updated);
    else a.dimensions[index]=updated;
   });
   const el=$$('.row')[adding?a.dimensions.length-1:index];
   el.scrollIntoView({block:'nearest'});$('.part',el).focus({preventScroll:true});
  });
 const form=$('form',body);
 let unit=row.unit;
 form.elements.unit.onchange=event=>{
  const newUnit=event.target.value;
  for(const key of fields){
   const e=form.elements[key];
   if(e.value==='')continue;
   if(!Number.isFinite(toMicrons(parseValue(e.value),unit))){
    event.target.value=unit;
    $('.form-error',body).textContent='Correct '+label[key].toLowerCase()+' before switching units.';
    e.focus();return;
   }
  }
  for(const key of fields){
   const e=form.elements[key];
   if(e.value!=='')e.value=String(toMicrons(parseValue(e.value),unit)/unitFactor(newUnit));
  }
  unit=newUnit;$('.form-error',body).textContent='';
 };
}
function partMenu(){
 const d=a.dimensions[rowIndex],last=a.dimensions.length-1;
 show(d.name,`<code>${esc(d.id)}</code>`+option('edit','pen','Edit dimension')+option('duplicate','copy','Duplicate')+
  (rowIndex?option('up','up','Move up'):'')+(rowIndex<last?option('down','down','Move down'):'')+option('remove','trash','Remove dimension'));
}
function loadDrawing(drawing,base=drawing){
 close();
 change(()=>{a=clone(drawing);source=clone(base);pinned=null});
 window.scrollTo(0,0);$('#toast').hidden=true;
}
function requireValid(){
 if(calculate(a))return true;
 const field=$('[aria-invalid=true]');
 if(field){field.focus();field.scrollIntoView({block:'center'});toast('Fix the highlighted dimension first.')}
 else {toast('Add a dimension first.');$('[data-act=add]').focus()}
 return false;
}
function saveVersion(){
 if(!requireValid())return;
 let n=versions.filter(v=>v.a.id===a.id).length+1;
 while(versions.some(v=>v.name===`${a.name} v${n}`))n++;
 formDialog('Save version',field('name','Version name',`${a.name} v${n}`,'autofocus')+`<p>Stored in this browser. Use Export for a file you can move.</p>`,'Save version',({name},fail)=>{
  const v={name,date:Date.now(),a:clone(a)};
  versions.unshift(v);
  if(!persist()){
   versions.shift();
   return fail('Browser storage is unavailable. Export the drawing as JSON instead.','name');
  }
  close();toast(`Saved ${name}`);
 });
}
function openVersions(){
 const saved=versions.map((v,i)=>option('reopen','folder',v.name,`${v.a.name} · ${v.a.id} · ${new Date(v.date).toLocaleString()}`,`data-version="${i}"`)).join('');
 show('Open assembly',option('import','in','Import JSON','Choose a drawing from this device')+`<h3>Saved versions</h3>`+(saved||'<p>Use Save to keep a named version here.</p>')+'<h3>Example</h3>'+option('example','folder',example.name,example.id));
}
function compare(){
 if(!requireValid())return;
 const choices=[{name:'Current',a},...versions];
 if(calculate(source))choices.push({name:`Opened · ${source.name}`,a:source});
 if(choices.length<2){
  show('Compare versions','<p>Save a version, then edit a part to compare the gap.</p>'+option('save','save','Save version'));return;
 }
 const pairList=choices.map((v,i)=>[i,v.name]);
 const related=choices.map((v,i)=>i&&v.a.id===a.id?i:0).filter(Boolean);
 const first=related.find(i=>JSON.stringify(choices[i].a.dimensions)!==JSON.stringify(a.dimensions))||related[0]||1;
 show('Compare versions',`<div class="form-grid"><label>Base version<select id="reference">${options(first,pairList)}</select></label><label>Trial version<select id="candidate">${options(0,pairList)}</select></label></div><div id="comparison"></div>
 <div class="modal-actions"><button class="secondary" data-act="use-ref">Open base</button><button class="primary" data-act="pin">Compare live</button></div>`,true);
 const pair=()=>[choices[$('#reference').value],choices[$('#candidate').value]];
 function showComparison(){
  const [left,right]=pair();
  const l=calculate(left.a),r=calculate(right.a);
  const diff=metrics.map(([key,title])=>`<tr><td>${title}</td><td>${fmt(l[key])}</td><td>${fmt(r[key])}</td><td>${signed(r[key]-l[key])}</td></tr>`).join('');
  const oldRows=new Map(left.a.dimensions.map(d=>[d.id,d])),newRows=new Map(right.a.dimensions.map(d=>[d.id,d]));
  const ids=new Set([...oldRows.keys(),...newRows.keys()]);
  const changes=[];
  for(const id of ids){
   const prev=oldRows.get(id),next=newRows.get(id);
   const empty={nominal:0,min:0,max:0,span:0};
   const x=prev?limits(prev):empty,y=next?limits(next):empty;
   if(prev&&next&&['name','unit','direction',...fields].every(key=>prev[key]===next[key]))continue;
   const tag=!prev?'Added':!next?'Removed':next.name!==prev.name?'Renamed':'';
   changes.push(`<tr><td>${esc((next||prev).name)}<code>${esc(id)}</code>${tag}</td>${metrics.map(([k])=>`<td>${signed(y[k]-x[k])}</td>`).join('')}</tr>`);
  }
  $('#comparison').innerHTML=`<table class="compare-table"><thead><tr><th>Gap (${displayUnit})</th><th>Base</th><th>Trial</th><th>Change</th></tr></thead><tbody>${diff}</tbody></table>
   <p>${condition(l)[0]} → ${condition(r)[0]}</p>
   ${changes.length?`<h3>Change by part (${displayUnit})</h3><table class="compare-table"><thead><tr><th>Part</th><th>Δ Min</th><th>Δ Nom.</th><th>Δ Max</th></tr></thead><tbody>${changes.join('')}</tbody></table>`:'<p>No dimension changes.</p>'}`;
  $('[data-act=pin]',body).disabled=left===right;
  $('[data-act=use-ref]',body).disabled=left===choices[0];
  $('[data-act=pin]',body).textContent=right===choices[0]||left===choices[0]?'Compare live':'Open comparison';
 }
 $('#reference').onchange=$('#candidate').onchange=showComparison;
 $('[data-act=use-ref]',body).onclick=()=>loadDrawing(pair()[0].a);
 $('[data-act=pin]',body).onclick=()=>{
  const [l,r]=pair();
  if(l!==choices[0]&&r!==choices[0])loadDrawing(r.a);else close();
  pinned=clone(l===choices[0]?r:l);
  refresh();$('#result').scrollIntoView({block:'nearest'});
 };
 showComparison();
}
function csvText(){
 const g=calculate(a);
 const columns=['assemblyId','assemblyName','id','name','direction','nominal','lower','upper','unit','span_mm','gap_nominal_mm','gap_min_mm','gap_max_mm'];
 const quote=value=>typeof value==='string'&&/[",\r\n]/.test(value)?`"${value.replace(/"/g,'""')}"`:String(value);
 return [columns,...a.dimensions.map(d=>[a.id,a.name,d.id,d.name,d.direction,d.nominal,d.lower,d.upper,d.unit,fmt(limits(d).span,'mm'),fmt(g.nominal,'mm'),fmt(g.min,'mm'),fmt(g.max,'mm')])].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}
function download(kind){
 const csv=kind==='csv';
 const blob=new Blob([csv?csvText():JSON.stringify(a,null,2)],{type:csv?'text/csv;charset=utf-8':'application/json;charset=utf-8'});
 const link=document.createElement('a');
 link.download=a.id.replace(/[/\\:*?"<>|]/g,'-')+'.'+kind;
 link.href=URL.createObjectURL(blob);
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),5000);
 close();
}
$('#file').onchange=async event=>{
 const file=event.target.files[0];event.target.value='';
 if(!file)return;
 try{
  const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
  loadDrawing(validateDrawing(data));
 }catch(error){
  const reason=error instanceof SyntaxError?'Choose a valid JSON drawing.':error.message;
  show('Import failed',`<p role="alert">${esc(reason)}</p>`+option('import','in','Choose another file'));
 }
};
function help(){
 show('How it works',`<h3>Signed dimensions</h3><p>Use + to add a length or − to subtract it. Lower and upper are signed deviations from nominal, before applying direction. Enter whole µm or up to three decimals in mm.</p>
 <h3>Gap range</h3><p>The smallest gap uses short added parts and long subtracted parts. The largest gap reverses those choices. Positive means clearance, zero means contact, and negative means interference.</p>
 <p>The blue band marks all possible gaps. The pointer marks the nominal gap. Hatching shows negative values.</p>
 <h3>Range contributors</h3><p>Each span is upper minus lower. Its share of the total span measures its effect on the gap range. Tap a part in the ranking to edit it.</p>
 <h3>Versions</h3><p>Save before trying a change. Compare live keeps the reference values and changes under the gauge. Open restores a saved version. Ctrl or ⌘ Z undoes a change. Hold Shift to redo.</p>`);
}
$('#rows').addEventListener('focusin',event=>{
 const target=event.target;
 if(!target.dataset.field)return;
 editing={target,recorded:false};
 $('#toast').hidden=true;
 target.select();
});
$('#rows').addEventListener('focusout',event=>{
 const target=event.target;
 if(target!==editing?.target)return;
 const d=a.dimensions[+target.closest('.row').dataset.index],key=target.dataset.field;
 if(d&&Number.isFinite(d[key]))target.value=asText(d,key);
 editing=null;
});
$('#rows').addEventListener('input',event=>{
 const target=event.target,key=target.dataset.field;
 if(!key)return;
 if(!editing||editing.target!==target)editing={target,recorded:false};
 if(!editing.recorded){record();editing.recorded=true}
 a.dimensions[+target.closest('.row').dataset.index][key]=parseValue(target.value);
 refresh();
});
$('#rows').addEventListener('change',event=>{
 const target=event.target;
 if(!target.matches('select.unit'))return;
 const el=target.closest('.row'),d=a.dimensions[+el.dataset.index];
 if(rowIssue(d)){
  target.value=d.unit;
  toast('Correct the part before changing its unit.');
  $('.row-error',el).scrollIntoView({block:'nearest'});return
 }
 record();
 for(const k of fields){
  d[k]=toMicrons(d[k],d.unit)/unitFactor(target.value);
  $(`[data-field=${k}]`,el).value=asText(d,k);
 }
 d.unit=target.value;refresh();
});
document.addEventListener('keydown',event=>{
 if(modal.open)return;
 const key=event.key.toLowerCase(),ctrl=event.ctrlKey||event.metaKey;
 if(ctrl&&['z','y','s'].includes(key)){
  event.preventDefault();
  if(key==='s')saveVersion();else step(key==='z'&&!event.shiftKey);
 }
 if(editing&&key==='escape'){if(editing.recorded)step(true);else event.target.blur()}
 if(editing&&key==='enter')event.target.blur();
});
document.addEventListener('click',event=>{
 const b=event.target.closest('button');
 if(!b||b.disabled)return;
 const row=b.closest('.row');
 if(row)rowIndex=+row.dataset.index;
 if(b.dataset.unit){displayUnit=b.dataset.unit;refresh();return}
 if(b.dataset.sign){
  const d=a.dimensions[rowIndex],sign=Number(b.dataset.sign);
  if(d.direction!==sign){
   record();d.direction=sign;
   $$('[data-sign]',row).forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
   refresh();
  }
  return;
 }
 if(b.dataset.rank!==undefined){
  const el=$$('.row')[+b.dataset.rank];
  el.scrollIntoView({block:'center'});
  $('[data-field=upper]',el).focus({preventScroll:true});
  return;
 }
 const action=b.dataset.act;
 switch(action){
  case 'new':assemblyForm(true);break;
  case 'rename':assemblyForm(false);break;
  case 'add':partForm();break;
  case 'edit':partForm(rowIndex);break;
  case 'more':partMenu();break;
  case 'up':case 'down':case 'remove':case 'duplicate':{
   close();
   let index=rowIndex;
   change(()=>{
    const list=a.dimensions;
    if(action==='remove')list.splice(index,1);
    else if(action==='duplicate'){
     const d={...list[index],id:nextId('part',list)};
     list.splice(++index,0,d);
    }else{
     const [d]=list.splice(index,1);
     index+=action==='up'?-1:1;list.splice(index,0,d);
    }
   });
   const dest=$$('.row')[Math.min(index,a.dimensions.length-1)];
   (dest?$('.more',dest):$('[data-act=add]')).focus({preventScroll:true});
   if(action==='remove')toast('Dimension removed');
   break;
  }
  case 'undo':step(true);break;
  case 'redo':step(false);break;
  case 'save':saveVersion();break;
  case 'open':openVersions();break;
  case 'example':loadDrawing(example);break;
  case 'reopen':loadDrawing(versions[+b.dataset.version].a);break;
  case 'import':close();$('#file').click();break;
  case 'export':
   if(requireValid())show('Export assembly',option('json','data','JSON drawing','Editable assembly with original IDs and units')+option('csv','table','CSV spreadsheet','Dimensions, spans and gap results in mm'));
   break;
  case 'csv':case 'json':download(action);break;
  case 'compare':compare();break;
  case 'unpin':pinned=null;refresh();break;
  case 'help':help();break;
  case 'expand':{
   const expanded=$('#impact').classList.toggle('expanded');
   b.setAttribute('aria-expanded',expanded);b.setAttribute('aria-label',expanded?'Collapse contributors':'Show all contributors');
   break;
  }
  case 'close':close();break;
 }
});
render();

