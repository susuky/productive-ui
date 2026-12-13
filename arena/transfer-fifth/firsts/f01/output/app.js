'use strict';
const $=id=>document.getElementById(id);
const svgPaths={
 folder:'M3 7V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
 in:'M12 16V3m-5 8 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 out:'M12 16V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 edit:'m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4',
 undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3',redo:'m15 4 6 6-6 6m6-6H10a6 6 0 0 0-6 6v3',
 save:'M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h7V3m1 18v-7H8v7',
 compare:'M9 5H4v14h5m6 0h5V5h-5m-3-2v18',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',right:'m9 6 6 6-6 6',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5',
 check:'m4 12 5 5 11-11',close:'M5 5l14 14M19 5 5 19',
 more:'M4 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 1 0 0-2Zm8 0a1 1 0 1 0 0 2 1 1 0 1 0 0-2Z',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 5v6m4-6v6',
 copy:'M9 9h12v12H9zM6 15H3V3h12v3',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 table:'M3 4h18v16H3zM3 9h18M3 14h18M10 4v16',json:'M9 4H7v5l-3 3 3 3v5h2M15 4h2v5l3 3-3 3v5h-2',
 warn:'M12 3 2 21h20ZM12 10v4m0 3v.2',target:'M3 12h18M12 3v18M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z'
};
const icon=key=>`<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${svgPaths[key]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=data=>JSON.parse(JSON.stringify(data));
const keys=['nominal','lower','upper'];
const title=key=>key[0].toUpperCase()+key.slice(1);
const factor=unit=>unit==='mm'?1000:1;
const from=(n,unit)=>n/factor(unit);
function microns(value,unit) {
  const amount=value*factor(unit);
  if(!Number.isFinite(amount) || !Number.isSafeInteger(Math.round(amount)) ||
      Math.abs(amount-Math.round(amount))>Math.min(.00001,Math.abs(amount)*Number.EPSILON*2)) return NaN;
  return Math.round(amount);
}
const mm=n=>(n/1000).toFixed(3);
const show=(n,u=db.unit)=>u==='mm'?mm(n):String(n);
const delta=(n,u)=> (n>0?'+':'')+show(n,u);
const asText=s=>typeof s==='string' && s.trim().length>0;
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function limits(row) {
  const [n,l,h]=keys.map(k=>microns(row[k],row.unit));
  return {n,l:n+l,h:n+h,span:h-l};
}
function calculate(data) {
  let nominal=0, min=0, max=0;
  const impacts=data.dimensions.map((r,i)=>{
    const {n,l,h,span}=limits(r);
    nominal+=r.direction*n;
    min+=r.direction===1?l:-h;
    max+=r.direction===1?h:-l;
    return {i,span,r};
  });
  impacts.sort((a,b)=>b.span-a.span);
  return {nominal,min,max,span:max-min,impacts};
}
function problem(r) {
  if(!r || !asText(r.id))return ['Enter a part ID.','id'];
  if(!asText(r.name))return ['Enter a part name.','name'];
  if(![1,-1].includes(r.direction))return ['Direction must be 1 or -1.','direction'];
  if(!['mm','µm'].includes(r.unit))return ['Use mm or µm.','unit'];
  for(let k of keys){
    if(!Number.isFinite(r[k]))return ['Enter a number for '+k+'.',k];
    if(!Number.isFinite(microns(r[k],r.unit)))return [title(k)+' must use whole µm or 0.001 mm steps.',k];
  }
  if(r.nominal<0)return ['Nominal must be at least zero.','nominal'];
  if(r.lower>r.upper)return ['Lower must be less than or equal to upper.','lower','upper'];
  if(limits(r).l<0)return ['Nominal plus lower must be at least zero.','nominal','lower'];
}
function parseAssembly(obj){
  if(!obj || !asText(obj.id)||!asText(obj.name)||!Array.isArray(obj.dimensions))
    throw Error('Expected an assembly ID, a name and a dimensions list.');
  const ids=new Set();
  return {id:obj.id,name:obj.name,dimensions:obj.dimensions.map((r,i)=>{
    const issue=problem(r);
    if(issue)throw Error('Part '+(i+1)+': '+issue[0]);
    if(ids.has(r.id))throw Error('Part '+(i+1)+': duplicate ID “'+r.id+'”. Use a unique ID for each part.');
    ids.add(r.id);
    const {id,name,direction,nominal,lower,upper,unit}=r;
    return {id,name,direction,nominal,lower,upper,unit};
  })};
}
function reading(r) {
  const copy={...r};
  for(const k of keys){
    let text=String(r[k]).trim().replace(/^−/,'-');
    copy[k]=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)?Number(text):NaN;
  }
  return copy;
}
function convert(row,unit) {
  let out={...row,unit};
  for(let k of keys)out[k]=from(microns(row[k],row.unit),unit);
  return out;
}
function verdict({min,max}){
  if(min>0)return ['Clearance','clear'];
  if(max<0)return ['Interference','bad'];
  if(min===0&&max===0)return ['Just touching','touch'];
  if(min===0)return ['May touch','touch'];
  if(max===0)return ['Interference or touch','bad'];
  return ['Possible interference','risk'];
}
const localKey='axial-workbooks-'+(location.protocol==='file:'?location.pathname:new URL('.',location.href).pathname);
function book(data){return {data,versions:[],ref:null,undo:[],redo:[],draft:null,updated:Date.now()}}
let db,loadError=false;
try{db=JSON.parse(localStorage.getItem(localKey));}catch{loadError=true}
if(!db)db={unit:'mm',books:[book(sample)],active:0};
const current=()=>db.books[db.active];
const data=()=>current().data;
const dlg=$('dialog');
let notifyTimer;
function say(message){
  clearTimeout(notifyTimer);$('toast').textContent=message;
  notifyTimer=setTimeout(()=>$('toast').textContent='',3400);
}
function notice(text=''){
  $('alert').hidden=!text;$('alert').textContent=text;
}
function persist(){
  try{
    localStorage.setItem(localKey,JSON.stringify(db));
    $('sync').innerHTML=icon('check')+(current().draft?'Draft saved':'Saved locally');
    $('storage').hidden=true;return true;
  }catch{
    $('sync').textContent='Not saved';
    $('storage').hidden=false;
    $('storage').innerHTML='Local save failed. Export a copy before leaving. <button id="retry" class="outline">Retry save</button>';
    $('retry').onclick=()=>{if(persist())say('Saved locally')};
    return false;
  }
}
const rowAt=i=>$('rows').querySelector('[data-row="'+i+'"]');
function historyControls(){
  const b=current();
  for(const key of ['undo','redo']){
    const name=key==='undo'&&b.draft?'current edit':b[key].at(-1)?.action;
    const label=title(key)+(name?' · '+name:'');
    $(key).disabled=!name||(key==='redo'&&Boolean(b.draft));
    $(key).title=label;$(key).setAttribute('aria-label',label);
  }
}
function apply(next,action,rebuild=true){
  const b=current();
  b.draft=null;
  if(!exact(next,b.data)){
    b.undo.push({data:b.data,action});b.redo=[];b.data=next;b.updated=Date.now();
  }
  notice();persist();
  if(rebuild)render();
  else{historyControls();summary();}
}
function reverse(key){
  const b=current();
  if(b.draft&&key==='undo'){cancelDraft();return}
  if(b.draft||!b[key].length)return;
  const {data:next,action}=b[key].pop();
  b[key==='undo'?'redo':'undo'].push({data:b.data,action});
  b.data=next;b.updated=Date.now();
  notice();persist();render();say((key==='undo'?'Undid ':'Redid ')+action);
}
function activeResults(){
  if(!current().draft)return data();
  const {index,raw}=current().draft;
  let r=reading(raw);
  if(problem(r))return null;
  return {...data(),dimensions:data().dimensions.map((row,i)=>i===index?r:row)};
}
function cancelDraft(){
  const b=current(),i=b.draft.index;
  b.draft=null;notice();persist();render();say('Reverted '+data().dimensions[i].name);
  rowAt(i)?.querySelector('[name=nominal]').focus({preventScroll:true});
}
function finishEdit(){
  const b=current();
  if(!b.draft)return true;
  let {index,raw}=b.draft;
  let r=reading(raw),issue=problem(r);
  if(issue)return false;
  const old=b.data.dimensions[index];
  let changes=['name','direction',...keys,'unit'].filter(k=>old[k]!==r[k]);
  let next=clone(b.data);
  next.dimensions[index]=r;
  apply(next,old.name+' · '+(changes.includes('unit')?'unit':changes.join(', ')),false);
  updateRow(index);return true;
}
function ready(){
  if(finishEdit())return true;
  const {index,raw}=current().draft;
  const issue=problem(reading(raw));
  const row=rowAt(index);
  notice('Fix '+(raw.name||raw.id)+' or choose Undo before continuing.');
  row?.querySelector('[name="'+issue[1]+'"]')?.focus();
  return false;
}
function openBook(next){
  db.books.push(next);db.active=db.books.length-1;
  notice();persist();render();window.scrollTo(0,0);
}
function dialogs(name,html){
  dlg.innerHTML=`<div class="flex line"><h2 id="dialogTitle">${esc(name)}</h2><button type="button" id="close" class="square" aria-label="Close">${icon('close')}</button></div><div id="inside">${html}</div>`;
  $('close').onclick=()=>dlg.close();
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
  (dlg.querySelector('[autofocus]')||$('close')).focus();
}
function render(){
  $('assembly').textContent=data().name;$('code').textContent=data().id;
  document.title=data().name+' · Axial';
  $('count').textContent=data().dimensions.length;
  $('rows').innerHTML=data().dimensions.length?data().dimensions.map(rowMarkup).join(''):'<div class="empty">Add the first dimension to calculate this gap.</div>';
  data().dimensions.forEach((r,i)=>updateRow(i));
  historyControls();summary();
}

function scaleDrawing(t,kind){
  const shade=kind==='clear'?'#74edc2':kind==='touch'?'#ffdb97':'#ffac87';
  const a=Math.min(t.min,t.nominal),b=Math.max(t.max,t.nominal);
  const x=n=>a===b?300:60+480*(n-a)/(b-a);
  const left=x(t.min),right=x(t.max),nominal=x(t.nominal);
  const ticks=Array.from({length:61},(_,i)=>'M'+(10*i)+' 55v-'+(i%10===0?16:i%5===0?11:6)).join(' ');
  const jaw=(at,flip)=>`<g transform="translate(${at} 0) scale(${flip} 1)">
    <path d="M0 58h-780V16h757l10-11H0Z" fill="url(#cut)" stroke="#66848f"/>
    <path d="M-13 5H0v53h-13Z" fill="#436371" opacity=".7"/>
    <path d="M0 2V59" stroke="${shade}" stroke-width="3"/>
  </g>`;
  return `<div class="drawing" aria-hidden="true">
  <svg width="100%" height="62" viewBox="0 0 600 62" preserveAspectRatio="none">
   <defs><pattern id="cut" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-1 7 7-1M1 9 9 1" stroke="#597984" stroke-width="1.2"/></pattern></defs>
   ${jaw(left,1)}${jaw(right,-1)}
   <path d="M${left} 21H${right}" stroke="${shade}" stroke-width="1.6"/>
   ${right-left>40?`<path d="M${left} 21l13-4v8zM${right} 21l-13-4v8z" fill="${shade}"/>`:''}
   <path d="${ticks}" stroke="#adc5cb"/><path d="M0 55H600" stroke="#adc5cb"/>
   ${a<=0&&b>=0&&a!==b?`<path d="M${x(0)} 3v55" stroke="#ffc784" stroke-dasharray="3 3" stroke-width="2"/>`:''}
   <path d="M${nominal} 30V60" stroke="#fff" stroke-width="2.5"/><path d="M${nominal} 58l-8-10h16Z" fill="#fff"/>
  </svg>
  ${a<0&&b>0?`<span class="zero" style="left:${x(0)/6}%">0</span>`:''}
  </div>`;
}
function resultHtml(t){
  const [state,kind]=verdict(t);
  return `<div class="limits ${Math.max(show(t.min).length,show(t.max).length)>7?'long':''}">
    <div><span>Minimum</span><strong>${show(t.min)}</strong></div>
    <div><span>Maximum</span><strong>${show(t.max)}</strong></div>
   </div>
   ${scaleDrawing(t,kind)}
   <div class="flex readout"><div>Nominal <strong>${show(t.nominal)} ${db.unit}</strong></div>
     <div class="state ${kind}">${icon(kind==='clear'?'check':kind==='touch'?'target':'warn')}${state}</div>
   </div>`;
}
function contributions(t){
  $('total').textContent='Total span '+show(t.span)+' '+db.unit;
  const share=v=>t.span===0?'0%':(100*v/t.span).toFixed(1)+'%';
  const top=t.impacts[0];
  $('leader').textContent=t.span?top.r.name+' · '+share(top.span):'Zero span';
  const names=t.impacts.map(v=>v.r.name);
  const repeated=new Set(names.filter((n,i)=>names.indexOf(n)!==i));
  $('ranks').innerHTML='<div class="miniTotal">Total span '+show(t.span)+' '+db.unit+'</div>'+t.impacts.map(({i,r,span})=>`
   <button class="rank" data-index="${i}" title="Edit ${esc(r.name)} · ${esc(r.id)}">
     <span class="part">${esc(r.name)}${repeated.has(r.name)?' <small>'+esc(r.id)+'</small>':''}</span>
     <span class="width">${show(span)} ${db.unit}</span>
     <span class="share">${share(span)}</span>
     <span class="track"><span style="width:${top.span?100*span/top.span:0}%" class="${span===top.span?'lead':''}"></span></span>
   </button>`).join('');
}
function summary(){
  const live=activeResults(),ok=live&&live.dimensions.length;
  for(const el of document.querySelectorAll('[data-scale]'))el.setAttribute('aria-pressed',String(el.dataset.scale===db.unit));
  if(ok){
    const t=calculate(live);
    $('gauge').innerHTML=resultHtml(t);contributions(t);
    $('floating').innerHTML=`<b>${verdict(t)[0]}</b><span>${show(t.min)} … ${show(t.max)} ${db.unit}</span>${icon('up')}`;
  }else{
    $('gauge').innerHTML='<div class="empty">'+(live?'Add a dimension to start.':'Correct the highlighted values to update the gap.')+'</div>';
    $('total').textContent='';$('leader').textContent='—';
    $('ranks').innerHTML='<div class="empty">No contributions to show</div>';
    $('floating').textContent=live?'Add a dimension':'Check the highlighted values';
  }
  comparison(live);floatState();
}
function floatState(){
  $('floating').hidden=document.querySelector('.instrument').getBoundingClientRect().bottom>0||dlg.open||!data().dimensions.length;
}
window.addEventListener('scroll',floatState,{passive:true});
window.addEventListener('resize',floatState);
$('floating').onclick=()=>document.querySelector('.instrument').scrollIntoView({block:'start'});
$('toggleImpact').onclick=()=> {
  const button=$('toggleImpact');
  button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'));
  $('contrib').classList.toggle('expanded');
};
$('ranks').onclick=e=>{
  const target=e.target.closest('[data-index]');
  if(!target||!ready())return;
  let row=rowAt(Number(target.dataset.index));
  row.scrollIntoView({block:'center'});row.querySelector('[name=nominal]').focus({preventScroll:true});
  row.querySelector('[name=nominal]').select();
};
for(const el of document.querySelectorAll('[data-scale]'))el.onclick=()=>{
  db.unit=el.dataset.scale;persist();summary();
};
function unitSelect(id,unit){
  return `<select name="unit" aria-label="Unit for ${esc(id)}"><option ${unit==='mm'?'selected':''}>mm</option><option ${unit==='µm'?'selected':''}>µm</option></select>`;
}
function numberFields(r){
  return keys.map(k=>`<label class="number ${k}"><span>${title(k)}</span><input name="${k}" spellcheck="false" autocomplete="off" aria-label="${title(k)} for ${esc(r.id)}" ${k==='nominal'?'inputmode="decimal"':''} value="${esc(r[k])}"></label>`).join('');
}
function directionSelect(r){
  return `<select name="direction" aria-label="Direction for ${esc(r.id)}"><option value="1" ${r.direction===1?'selected':''}>+ Add</option><option value="-1" ${r.direction===-1?'selected':''}>− Subtract</option></select>`;
}
function rowMarkup(r,i){
  return `<div class="row item" data-row="${i}" role="group" aria-label="Dimension ${i+1} · ${esc(r.id)}">
    <div class="name"><input name="name" aria-label="Part name for ${esc(r.id)}" autocomplete="off" value="${esc(r.name)}"><span>${esc(r.id)}</span></div>
    <div class="direction">${directionSelect(r)}</div>
    <div class="unit">${unitSelect(r.id,r.unit)}</div>
    ${numberFields(r)}
    <span class="actual"></span>
    <button class="square more" aria-label="More actions for ${esc(r.id)}" title="Edit ID, move, duplicate or remove">${icon('more')}</button>
    <div class="rowerror" role="alert" hidden></div>
  </div>`;
}
function updateRow(i,restore=true){
  const item=rowAt(i);
  const r=current().draft?.index===i?current().draft.raw:data().dimensions[i];
  if(restore)for(const el of item.querySelectorAll('[name]'))el.value=String(r[el.name]);
  const values=reading(r);
  const issue=problem(values);
  item.querySelector('.direction').dataset.sign=r.direction;
  const error=item.querySelector('.rowerror');
  error.id='err-'+i;
  error.hidden=!issue;error.textContent=issue?issue[0]+' Press Escape or Undo to revert.':'';
  item.querySelectorAll('[name]').forEach(el=>{
    if(issue?.includes(el.name)){el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',error.id)}
    else{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}
  });
  const {l,h}=limits(values);
  item.querySelector('.actual').textContent=issue?'—':show(l,r.unit)+' … '+show(h,r.unit);
}
function beginEdit(i){
  const editing=current().draft;
  if(editing&&editing.index!==i&&!finishEdit())return false;
  if(!current().draft)current().draft={index:i,raw:{...data().dimensions[i]}};
  return true;
}
$('rows').addEventListener('input',e=>{
  const el=e.target;
  if(el.tagName!=='INPUT')return;
  const i=Number(el.closest('[data-row]').dataset.row);
  if(!beginEdit(i)){updateRow(i);ready();return}
  current().draft.raw[el.name]=el.value;
  notice();$('toast').textContent='';updateRow(i,false);summary();historyControls();persist();
});
$('rows').addEventListener('change',e=>{
  const el=e.target;
  if(el.tagName!=='SELECT')return;
  const i=Number(el.closest('[data-row]').dataset.row);
  let value=el.value;
  if(!ready()){updateRow(i);return}
  let next=clone(data()),r=next.dimensions[i];
  if(el.name==='unit')next.dimensions[i]=convert(r,value);
  else r.direction=Number(value);
  apply(next,r.name+' · '+el.name,false);updateRow(i);
});
$('rows').addEventListener('focusout',e=>{
  if(e.target.tagName==='INPUT'&&current().draft)finishEdit();
});
$('rows').addEventListener('keydown',e=>{
  if(e.isComposing||e.target.tagName!=='INPUT')return;
  if(e.key==='Escape'&&current().draft){e.preventDefault();cancelDraft()}
  else if(e.key==='Enter'&&ready())e.target.blur();
});
$('rows').onclick=e=>{
  const button=e.target.closest('.more');
  if(button&&ready())editPart(Number(button.closest('[data-row]').dataset.row));
};
$('undo').onclick=()=>reverse('undo');$('redo').onclick=()=>reverse('redo');
document.addEventListener('keydown',e=>{
  if(dlg.open||e.isComposing||!(e.ctrlKey||e.metaKey)||e.altKey||e.target.closest('input,select,textarea'))return;
  const k=e.key.toLowerCase();
  if(k==='z'||k==='y'){e.preventDefault();reverse(k==='y'||e.shiftKey?'redo':'undo')}
  if(k==='s'){e.preventDefault();$('save').click()}
});
function nextId(prefix,items){
  let n=1;
  while(items.some(item=>item.id===prefix+n))n++;
  return prefix+n;
}
function wordField(name,label,value,auto=''){
  return `<label>${label}<input name="${name}" ${auto} required autocomplete="off" value="${esc(value)}"></label>`;
}
function formError(text,field){
  $('formError').hidden=!text;$('formError').textContent=text;
  if(field)$('form').elements.namedItem(field)?.focus();
}
function formBody(fields,action,extra=''){
  return `<form id="form">${fields}<div class="issue" id="formError" role="alert" hidden></div>
  <div class="flex actions">${extra}<span class="spacer"></span><button type="button" id="cancel">Cancel</button><button class="primary">${action}</button></div></form>`;
}
function assemblyForm(create){
  const a=create?{id:nextId('assembly-',db.books.map(b=>b.data)),name:''}:data();
  dialogs(create?'New assembly':'Edit assembly',formBody(wordField('name','Assembly name',a.name,'autofocus')+wordField('id','Assembly ID',a.id),create?'Create':'Apply'));
  $('cancel').onclick=()=>dlg.close();
  $('form').onsubmit=e=>{
    e.preventDefault();
    const {id,name}=Object.fromEntries(new FormData(e.target));
    if(!asText(name))return formError('Enter an assembly name.','name');
    if(!asText(id))return formError('Enter an assembly ID.','id');
    dlg.close();
    if(create){openBook(book({id,name,dimensions:[]}));editPart()}
    else apply({...a,id,name},'edit assembly');
  };
}
$('edit').onclick=()=>{if(ready())assemblyForm(false)};
function editPart(index){
  const isNew=index==null;
  const pos=isNew?data().dimensions.length:index;
  const r=isNew?{id:nextId('part-',data().dimensions),name:'',direction:1,nominal:0,lower:0,upper:0,unit:db.unit}:data().dimensions[index];
  let unit=r.unit;
  const fields=`<div class="pair">${wordField('name','Part name',r.name,'autofocus')}${wordField('id','Part ID',r.id)}</div>
    <div class="pair"><label>Direction${directionSelect(r)}</label><label>Unit${unitSelect(r.id,r.unit)}</label></div>
    <div class="trio">${numberFields(r)}</div>
    <div class="hint">Enter signed deviations from nominal in the selected unit.</div>`;
  const more=isNew?'':`<div class="moves flex">
    <button type="button" id="moveUp" ${pos===0?'disabled':''}>${icon('up')}Move up</button>
    <button type="button" id="moveDown" ${pos===data().dimensions.length-1?'disabled':''}>${icon('down')}Move down</button>
    <button type="button" id="duplicate">${icon('copy')}Duplicate</button></div>`;
  dialogs(isNew?'Add dimension':'Edit dimension',formBody(fields+more,isNew?'Add dimension':'Apply',isNew?'':'<button type="button" id="remove" class="danger">'+icon('trash')+'Remove</button>'));
  const form=$('form');
  $('cancel').onclick=()=>dlg.close();
  function values(){
    const raw=Object.fromEntries(new FormData(form));
    return reading({...raw,direction:Number(raw.direction),unit});
  }
  form.elements.unit.onchange=e=>{
    const v=values(),newUnit=e.target.value;
    if(keys.some(k=>!Number.isFinite(microns(v[k],unit)))){
      e.target.value=unit;return formError('Enter valid values before changing units.');
    }
    const converted=convert(v,newUnit);unit=newUnit;
    keys.forEach(k=>form.elements[k].value=converted[k]);formError('');
  };
  function perform(action){
    const next=clone(data()),parts=next.dimensions;
    let focus=pos;
    if(action==='remove'){
      parts.splice(pos,1);focus=Math.min(pos,parts.length-1);
    }else{
      const edited=values(),issue=problem(edited);
      if(issue)return formError(issue[0],issue[1]);
      if(parts.some((p,i)=>i!==pos&&p.id===edited.id))return formError('This ID is in use. Choose a unique part ID.','id');
      parts[pos]={id:edited.id,name:edited.name,direction:edited.direction,nominal:edited.nominal,lower:edited.lower,upper:edited.upper,unit:edited.unit};
      if(action==='move up'||action==='move down'){
        focus=pos+(action==='move up'?-1:1);[parts[pos],parts[focus]]=[parts[focus],parts[pos]];
      }
      if(action==='duplicate'){
        focus=pos+1;
        parts.splice(focus,0,{...parts[pos],id:nextId('part-',parts),name:edited.name+' copy'});
      }
    }
    dlg.close();
    apply(next,action+' '+(action==='remove'?r.name:parts[focus].name));
    const el=rowAt(focus)?.querySelector('.more')||$('add');
    el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
    if(action==='remove')say('Removed '+r.name+' · Undo available');
  }
  if(!isNew){
    $('moveUp').onclick=()=>perform('move up');$('moveDown').onclick=()=>perform('move down');
    $('duplicate').onclick=()=>perform('duplicate');$('remove').onclick=()=>perform('remove');
  }
  form.onsubmit=e=>{e.preventDefault();perform(isNew?'add':'edit')};
}
$('add').onclick=()=>{if(ready())editPart()};

function shortGap(a){
  const t=calculate(a);
  return a.dimensions.length?show(t.min)+' … '+show(t.max)+' '+db.unit:'No dimensions';
}
const stamp=time=>new Date(time).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
function saveVersion(){
  if(!ready())return;
  const b=current();
  let num=b.versions.length+1;
  while(b.versions.some(v=>v.name==='Version '+num))num++;
  dialogs('Save version',formBody(wordField('name','Version name','Version '+num,'autofocus')+'<p class="hint">'+esc(data().name)+' · '+shortGap(data())+'</p>','Save version'));
  $('form').elements.namedItem('name').select();
  $('cancel').onclick=()=>dlg.close();
  $('form').onsubmit=e=>{
    e.preventDefault();
    const name=new FormData(e.target).get('name').trim();
    if(!name)return formError('Enter a version name.','name');
    if(b.versions.some(v=>v.name===name))return formError('This name is in use. Choose a new version name.','name');
    b.versions.push({name,data:clone(b.data),time:Date.now()});b.updated=Date.now();
    dlg.close();
    if(persist())say('Saved '+name);
    summary();
  };
}
$('save').onclick=saveVersion;
function activate(index){
  db.active=index;dlg.close();notice();persist();render();window.scrollTo(0,0);
}
function reopen(){
  if(!ready())return;
  const ordered=db.books.map((b,i)=>({...b,i})).sort((a,b)=>b.updated-a.updated);
  dialogs('Assemblies',`<div class="flex fileActions"><button class="primary" id="new">${icon('plus')}New assembly</button><button class="outline" id="browse">${icon('in')}Import JSON</button></div>
    <p class="hint">Saved on this device</p>
    ${ordered.map(b=>`<div class="entry">
      <button class="record" data-open="${b.i}"><span><b>${esc(b.data.name)}${b.i===db.active?' · Current':''}</b><small>${esc(b.data.id)} · ${stamp(b.updated)}</small><small>${shortGap(b.data)}</small></span>${icon('right')}</button>
      ${b.versions.length?`<button class="versions" data-versions="${b.i}">${icon('clock')}${b.versions.length} version${b.versions.length===1?'':'s'}</button>`:''}</div>`).join('')}
    <button class="secondary" id="example">Open a fresh Rotor cover example</button>`);
  $('new').onclick=()=>assemblyForm(true);
  $('browse').onclick=()=>{dlg.close();$('import').click()};
  $('example').onclick=()=>{dlg.close();openBook(book(clone(sample)))};
  dlg.querySelectorAll('[data-open]').forEach(el=>el.onclick=()=>activate(Number(el.dataset.open)));
  dlg.querySelectorAll('[data-versions]').forEach(el=>el.onclick=()=>{activate(Number(el.dataset.versions));versions()});
}
$('open').onclick=reopen;
function restoreVersion(i){
  const v=current().versions[i];
  dlg.close();
  apply(clone(v.data),'restore '+v.name);say('Restored '+v.name);window.scrollTo(0,0);
}
function versions(){
  if(!ready())return;
  const list=current().versions;
  dialogs('Compare versions',`<div class="entry"><b>Current · ${esc(data().name)}</b><small>${shortGap(data())}</small></div>
    ${list.length?list.map((v,i)=>`<div class="entry">
      <b>${esc(v.name)}</b><small>${stamp(v.time)} · ${shortGap(v.data)}</small>
      <div class="flex fileActions"><button class="outline" data-ref="${i}">${icon('compare')}Compare</button>
      <button data-restore="${i}">${icon('clock')}Restore</button></div>
    </div>`).reverse().join(''):'<p>Save this stack as a version, then change a dimension to compare the gaps.</p>'}
    <button id="snapshot" class="primary">${icon('save')}Save version</button>`);
  $('snapshot').onclick=saveVersion;
  dlg.querySelectorAll('[data-restore]').forEach(el=>el.onclick=()=>restoreVersion(Number(el.dataset.restore)));
  dlg.querySelectorAll('[data-ref]').forEach(el=>el.onclick=()=>{
    const b=current();b.ref=Number(el.dataset.ref);b.target=null;
    dlg.close();persist();summary();
    $('compared').scrollIntoView({block:'nearest'});$('base').focus({preventScroll:true});
  });
}
$('compare').onclick=versions;
function partDiff(a,b){
  const before=new Map(a.dimensions.map((r,i)=>[r.id,{...r,position:i+1}]));
  const after=new Map(b.dimensions.map((r,i)=>[r.id,{...r,position:i+1}]));
  return [...new Set([...before.keys(),...after.keys()])].map(id=>{
    const p=before.get(id),q=after.get(id);
    if(p&&q&&Object.keys(p).every(k=>p[k]===q[k]))return '';
    let diff;
    if(!p||!q)diff=p?'Removed':'Added';
    else diff=['name','direction','unit',...keys,'position'].filter(k=>p[k]!==q[k]).map(k=>title(k)+' '+esc(p[k])+' → '+esc(q[k])).join(' · ');
    return '<li><b>'+esc((q||p).name)+'</b> ('+esc(id)+') · '+diff+'</li>';
  }).filter(Boolean);
}
function comparison(live){
  const b=current(),ref=b.versions[b.ref],to=b.versions[b.target];
  const panel=$('compared');
  panel.hidden=!ref;
  if(!ref){panel.innerHTML='';return}
  const opts=(now)=>b.versions.map((v,i)=>'<option value="'+i+'" '+(v===now?'selected':'')+'>'+esc(v.name)+'</option>').join('');
  const currentData=to?.data||live;
  const base=calculate(ref.data),target=currentData&&calculate(currentData);
  const changes=currentData?partDiff(ref.data,currentData):[];
  const openDetails=panel.querySelector('details')?.open;
  panel.innerHTML=`<div class="flex line"><h2>Comparison · ${db.unit}</h2>
    <button class="square" id="clearRef" aria-label="Close comparison">${icon('close')}</button></div>
    <div class="picks"><label>Baseline<select id="base">${opts(ref)}</select></label>
    <label>Compare with<select id="target"><option value="">Current</option>${opts(to)}</select></label></div>
    ${target?`<div class="results">
     <div><span>Gap</span><span>Baseline</span><span>${to?'Selected':'Current'}</span><span>Change</span></div>
     ${['min','nominal','max','span'].map((key,i)=>`<div><span>${['Min','Nominal','Max','Span'][i]}</span><span>${show(base[key])}</span><strong>${show(target[key])}</strong><span class="${target[key]!==base[key]?'change':''}">${delta(target[key]-base[key])}</span></div>`).join('')}
    </div>
    ${changes.length?`<details ${openDetails?'open':''}><summary>${changes.length} changed part${changes.length===1?'':'s'}</summary><ul>${changes.join('')}</ul></details>`:'<div class="hint">No dimension changes</div>'}`:'<div class="hint">Correct the highlighted values to compare.</div>'}`;
  $('clearRef').onclick=()=>{b.ref=null;b.target=null;persist();summary();$('compare').focus()};
  for(const id of ['base','target'])$(id).onchange=e=>{
    b[id==='base'?'ref':'target']=e.target.value===''?null:Number(e.target.value);
    persist();comparison(activeResults());$(id).focus({preventScroll:true});
  };
}
function csv(a){
  const t=calculate(a);
  const quote=v=>typeof v==='string'?'"'+v.replaceAll('"','""')+'"':String(v);
  const header='assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm';
  return [header,...a.dimensions.map(r=>[a.id,a.name,r.id,r.name,r.direction,r.nominal,r.lower,r.upper,r.unit,
    mm(limits(r).span),mm(t.nominal),mm(t.min),mm(t.max)].map(quote).join(','))].join('\r\n')+'\r\n';
}
function download(content,type,extension){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement('a');a.href=url;a.download=(data().id.replace(/[^\p{L}\p{N}._-]/gu,'_')||'assembly')+extension;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);dlg.close();
}
function exportsMenu(){
  if(!ready())return;
  const a=data(),b=current();
  dialogs('Export',`<p class="hint">${esc(a.name)} · ${shortGap(a)}</p>
    <button class="record" id="json">${icon('json')}<span><b>Assembly JSON</b><small>Editable dimensions in original units</small></span>${icon('out')}</button>
    <button class="record" id="csv">${icon('table')}<span><b>Spreadsheet CSV</b><small>Dimensions, spans and gap results in mm</small></span>${icon('out')}</button>
    <button class="record" id="package">${icon('folder')}<span><b>Assembly with versions</b><small>Current work and ${b.versions.length} saved versions · JSON</small></span>${icon('out')}</button>
    <button class="record" id="offline">${icon('out')}<span><b>Offline app</b><small>Standalone HTML with this assembly</small></span>${icon('right')}</button>`);
  $('json').onclick=()=>download(JSON.stringify(a,null,2),'application/json','.json');
  $('csv').onclick=()=>download(csv(a),'text/csv;charset=utf-8','.csv');
  $('package').onclick=()=>download(JSON.stringify({assembly:a,versions:b.versions,unit:db.unit},null,2),'application/json','.versions.json');
  $('offline').onclick=()=>{
    const page=initialPage.replace(/const sample=[\s\S]*?;\s*'use strict';/,()=> 'const sample='+JSON.stringify(a).replaceAll('<','\\u003c')+";\n'use strict';");
    download(page,'text/html;charset=utf-8','.html');
  };
}
const initialPage='<!DOCTYPE html>\n'+document.documentElement.outerHTML;
$('export').onclick=exportsMenu;
$('import').onclick=()=>{if(ready())$('file').click()};
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  try{
    const json=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
    const bundle=Boolean(json?.assembly&&Array.isArray(json.versions));
    const next=book(parseAssembly(bundle?json.assembly:json));
    if(bundle){
      next.versions=json.versions.map(v=>{
        if(!asText(v?.name))throw Error('Each version needs a name.');
        return {name:v.name,data:parseAssembly(v.data),time:Number.isFinite(v.time)?v.time:Date.now()};
      });
      if(['mm','µm'].includes(json.unit))db.unit=json.unit;
    }
    openBook(next);say('Imported '+next.data.name);
  }catch(error){
    notice('Import failed. '+(error instanceof SyntaxError?'Choose a valid JSON file.':error.message));
    $('alert').scrollIntoView({block:'nearest'});
  }
};
$('help').onclick=()=>dialogs('How the gap is calculated',`
  <p>Add or subtract each nominal length. Enter lower and upper as signed deviations, e.g. −0.025 and +0.050 mm. Use whole µm or 0.001 mm steps.</p>
  <p>For the minimum gap, take the smallest added lengths and the largest subtracted lengths. Reverse those choices for the maximum.</p>
  <p>A positive gap gives clearance, zero means touching, and a negative gap means interference. The marker on the scale shows nominal.</p>
  <p>Each contribution is upper minus lower. Bars compare widths to the widest part. Percentages give each part’s share of total span.</p>
  <p>Changes save locally. Use Save version to keep a comparison point. Export a JSON file to move your work.</p>`);
dlg.addEventListener('close',floatState);
if(!loadError)persist();
else{$('sync').textContent='Not saved';$('storage').hidden=false;$('storage').textContent='Local storage unavailable. Export a copy before leaving.'}
render();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./offline.js').catch(()=>{});

