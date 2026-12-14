import {fields,whole,problem,normalise,measure,metres,widthCm,originals} from './model.js';
import {draw,scaleMarks,segments} from './preview.js';
import {icon} from './icons.js';

const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=i=>String(i+1).padStart(2,'0');
const button=(action,name,symbol,i='',attrs='')=>`<button type="button" class="ico" data-act="${action}" data-i="${i}" title="${escape(name)}" aria-label="${escape(name)}" ${attrs}>${icon(symbol)}</button>`;
const action=(key,symbol,label,style='plain')=>`<button type="button" class="${style}" data-act="${key}">${icon(symbol)}${label}</button>`;
const say=message=>$('#announce').textContent=message;
const modal=$('#modal'),file=$('#file');
for(const i of all('[data-icon]'))i.outerHTML=icon(i.dataset.icon);

const {palette,plans}=await originals();
const key='reed-room/1@'+new URL('.',location.href).pathname;
const fresh=plan=>({plan,selected:null,undo:[],redo:[]});
let db={active:0,docs:plans.map(fresh)};
let storeFailed=false;
try{const saved=localStorage.getItem(key);if(saved)db=JSON.parse(saved)}catch{storeFailed=true}
const current=()=>db.docs[db.active], plan=()=>current().plan, measures=()=>measure(plan(),palette);
let zoom=false,showAll=false,tab='sequence',typing=null,invalid=null;
const status=$('#saved');
function persist(){
 try{localStorage.setItem(key,JSON.stringify(db));storeFailed=false}
 catch {storeFailed=true}
 showSaved();
}
function showSaved(){
 const notice=$('#writeIssue');
 notice.hidden=!storeFailed;
 if(storeFailed)notice.innerHTML=`Changes are in this tab only. ${action('retry','undo','Retry save','outlined')} ${action('export','export','Export JSON')}`;
 status.innerHTML=storeFailed?'Unsaved':invalid?'Fix value':icon('check')+' Saved locally';
}
function describeHistory(){
 for(const key of ['undo','redo']){
  const b=$('[data-act="'+key+'"]'),item=current()[key].at(-1);
  b.disabled=!item;
  b.title=(key==='undo'?'Undo':'Redo')+(item?' '+item.label:'');
  b.setAttribute('aria-label',b.title);
 }
}
function commit(next,label,selected=current().selected,focus,rawInput){
 const doc=current();
 const same=JSON.stringify(doc.plan)===JSON.stringify(next);
 if(same&&!rawInput)return;
 measure(next,palette);
 if(rawInput){
  if(typing?.el!==rawInput)typing={el:rawInput,original:doc.plan,undo:doc.undo,redo:doc.redo,selected:doc.selected};
  const changed=JSON.stringify(typing.original)!==JSON.stringify(next);
  doc.undo=changed?[...typing.undo,{plan:typing.original,selected:typing.selected,label}]:typing.undo;
  doc.redo=changed?[]:typing.redo;
 }else{
  typing=null;
  doc.undo.push({plan:doc.plan,selected:doc.selected,label});
  doc.redo=[];
 }
 doc.selected=selected;doc.plan=next;
 persist();
 if(rawInput){paintResults();describeHistory();updateRanges()}
 else {render(); if(focus)refocus(focus)}
}
function history(direction){
 const doc=current(),reverse=direction==='undo'?'redo':'undo';
 const entry=doc[direction].pop();if(!entry)return;
 doc[reverse].push({plan:doc.plan,selected:doc.selected,label:entry.label});
 doc.plan=entry.plan;doc.selected=entry.selected;
 typing=null;persist();render();
 say((direction==='undo'?'Undid ':'Redid ')+entry.label);
 const b=$('[data-act="'+direction+'"]');
 if(b.disabled)$('[data-act="'+reverse+'"]').focus({preventScroll:true});
 if(doc.selected!==null&&tab==='sequence')row(doc.selected)?.scrollIntoView({block:'nearest'});
}
function refocus(selector) {
 const element=$(selector);if(!element)return;
 element.focus({preventScroll:true});element.scrollIntoView({block:'nearest'});
}
function activate(index){
 db.active=index;typing=null;zoom=false;tab='sequence';showAll=false;
 modal.close();persist();render();window.scrollTo(0,0);
 all('.planlink').find(x=>x.offsetWidth)?.focus({preventScroll:true});
 say(plan().name+' opened');
}
function create(p){db.docs.push(fresh(p));activate(db.docs.length-1)}
function tinyBand(p) {
 return `<span class="tiny" aria-hidden="true">${p.stripes.map(s=>`<i style="flex:${s.ends};background:${palette[s.yarn].hex}"></i>`).join('')}</span>`;
}
const swatch=id=>`<span aria-hidden="true" class="swatch" style="--yarn:${palette[id].hex}"></span>`;
const lot=id=>`${swatch(id)}<span class="lot"><strong>${palette[id].shade}</strong> <code>${id}</code></span>`;
const row=i=>$('#row-'+i);
function counter(value,i) {
 const repeat=i==='r',what=repeat?'Repeats':'Ends for stripe '+(i+1);
 return `<div class="counter">
  ${button('less','Decrease '+what.toLowerCase(),'minus',i,value===1?'disabled':'')}
  <input id="${repeat?'repeat':'ends-'+i}" class="count" inputmode="numeric" autocomplete="off" data-i="${i}" aria-label="${what}" value="${value}">
  ${button('more','Increase '+what.toLowerCase(),'plus',i)}
 </div>`;
}
function order(s,i){
 const n=i+1, last=n===plan().stripes.length;
 return `<div class="grid item" id="row-${i}" data-row="${i}">
  <span class="index">${pad(i)}</span>
  <button class="pick" data-act="pick" data-i="${i}" title="Change yarn for stripe ${n}">${lot(s.yarn)}<span class="sr"> Change yarn for stripe ${n}</span>${icon('down')}</button>
  ${counter(s.ends,i)}
  <span class="range"></span>
  <div class="rowTools">
   ${button('up','Move stripe '+n+' up','up',i,i===0?'disabled':'')}
   ${button('down','Move stripe '+n+' down','down',i,last?'disabled':'')}
   ${button('copy','Duplicate stripe '+n,'copy',i)}
   ${button('delete','Delete stripe '+n,'delete',i,last&&!i?'disabled':'')}
  </div>
  <div class="options">${button('options','Stripe '+n+' options','more',i)}</div>
 </div>`;
}
function updateRanges(){
 let end=0;
 plan().stripes.forEach((s,i)=>{
  const first=end+1;end+=s.ends;row(i).querySelector('.range').textContent=first===end?end:first+'–'+end;
 });
}
function paintMarkers(){
 const {stripes}=plan(),sel=current().selected,markers=$('#markers');
 for(const r of all('.item'))r.classList.toggle('selected',Number(r.dataset.row)===sel);
 if(sel===null){markers.innerHTML='';return}
 const m=measures(),left=stripes.slice(0,sel).reduce((a,s)=>a+s.ends,0),reps=zoom?1:plan().repeat;
 const width=100*stripes[sel].ends/m.one/reps;
 let html='';
 const step=Math.max(1,Math.ceil(10*reps/$('#warp').clientWidth));
 for(let r=0;r<reps;r+=step){
  html+=`<i style="left:${100*(r+left/m.one)/reps}%;width:${width}%"></i>`;
 }
 markers.innerHTML=html;
}
function select(i) {
 if(i===current().selected)return;
 current().selected=i;paintMarkers();
}
function preview(){
 const p=plan(),m=measures();
 if(p.repeat===1)zoom=false;
 draw($('#fabric'),p,palette,zoom?1:p.repeat);
 scaleMarks($('#ruler'),zoom?m.one/p.endsPerCm:m.width,widthCm);
 segments($('#brackets'),zoom?1:p.repeat);
 const toggle=$('[data-act="zoom"]');
 toggle.hidden=p.repeat===1;
 toggle.setAttribute('aria-pressed',zoom);
 toggle.innerHTML=icon(zoom?'fit':'zoom')+(zoom?'Full warp':'1 repeat');
 toggle.title=zoom?'Show full warp':'Zoom to one repeat';
 $('#warp').setAttribute('aria-label',`Warp preview, ${zoom?'one repeat':p.repeat+' repeats'}, ${zoom?m.one:m.total} ends. Select a stripe to edit.`);
 paintMarkers();
}
function paintResults(){
 const p=plan(),m=measures();
 $('#stats').innerHTML=[[m.total,'Ends'],[widthCm(m.width),'Width · cm'],[m.length,'cm / end'],[p.endsPerCm,'Ends / cm']].map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('');
 $('#per').textContent='× '+m.one+' ends';
 for(const input of all('.count')){
  const less=input.previousElementSibling;less.disabled=Number(input.value)<=1;
 }
 preview();stock();
}
function stock(){
 const m=measures();
 const tag=`<span class="${m.short?'short':'ok'}">${m.short?icon('alert')+m.short+' short':icon('check')+'In stock'}</span>`;
 $('#shortage').innerHTML=tag;$('#shortFlag').innerHTML=m.short?tag:'';
 $('#total').textContent=metres(m.pull)+' m to pull';
 const rows=[...m.stock];
 if(showAll)for(const c of Object.values(palette))if(!rows.some(s=>s.yarn===c.yarn))rows.push({yarn:c.yarn,ends:0,cm:0,left:c.cm,available:c.cm});
 $('#inventory').innerHTML=`<table>
 <thead><tr><th>Yarn</th><th>Pull (m)</th><th>Stock (m)</th><th>Balance (m)</th></tr></thead>
 <tbody>${rows.map(s=>`<tr class="${s.left<0?'lack':''}"><th scope="row"><div class="yarn">${lot(s.yarn)}</div></th><td data-label="Pull (m)">${metres(s.cm)}</td><td data-label="Stock (m)">${metres(s.available)}</td><td data-label="Balance (m)">${s.left<0?'Short ':''}${metres(s.left)}</td></tr>`).join('')}</tbody>
 </table>
 <button class="plain allCones" data-act="all" aria-expanded="${showAll}">${showAll?'Used yarns':'All '+Object.keys(palette).length+' cones'} ${icon(showAll?'up':'down')}</button>`;
}
function showTab(){
 $('.below').classList.toggle('showStock',tab==='stock');
 for(const name of ['sequence','stock'])$('[data-act="'+name+'"]').setAttribute('aria-pressed',tab===name);
}
function render(){
 const p=plan();
 document.title=p.name+' · Reed room';
 all('.job').forEach(s=>{s.textContent=p.name;s.parentNode.setAttribute('aria-label',p.name+', open plans')});
 $('#rows').innerHTML=p.stripes.map(order).join('');
 $('#repeatStep').innerHTML=counter(p.repeat,'r');
 updateRanges();showSaved();describeHistory();showTab();paintResults();
}
function markInvalid(el,message){
 invalid=el;
 el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','countError');
 let error=$('#countError');
 if(!error){
  error=document.createElement('p');error.id='countError';error.setAttribute('role','alert');
  (el.closest('.item')||$('.tools')).after(error);
 }
 error.innerHTML=escape(message)+' <button data-act="revert">Revert</button>';showSaved();
}
function clearError(){
 if(!invalid)return;
 invalid.removeAttribute('aria-invalid');invalid.removeAttribute('aria-describedby');
 $('#countError')?.remove();invalid=null;showSaved();
}
function changeCount(key,value,el){
 const repeat=key==='r',index=Number(key),p=plan(),next=structuredClone(p);
 const label=repeat?'repeat count':'stripe '+(index+1)+' ends';
 if(repeat)next.repeat=value;
 else next.stripes[index].ends=value;
 
 commit(next,label,repeat?current().selected:index,null,el);

}
document.addEventListener('input',e=>{
 const el=e.target;if(!el.matches('.count')||e.isComposing)return;
 const value=Number(el.value);
 if(!/^\d+$/.test(el.value)||problem('ends',value)){markInvalid(el,'Enter a positive whole number.');return}
 clearError();
 try{changeCount(el.dataset.i,value,el)}
 catch(error){markInvalid(el,error.message)}
});
document.addEventListener('focusin',e=>{
 if(invalid&&e.target!==invalid&&!e.target.closest('#countError')){invalid.focus();return}
 let box=e.target.closest('.item');if(box&&!invalid)select(+box.dataset.row);
});
document.addEventListener('focusout',e=>{
 const el=e.target;
 if(!el.matches('.count'))return;
 if(el!==invalid)el.value=String(+el.value);
 typing=null;
});
function revert(){
 const el=invalid,k=el.dataset.i;
 el.value=k==='r'?plan().repeat:plan().stripes[+k].ends;clearError();el.focus();el.select();
}
function editStripe(act,i,yarn,count){
 const next=structuredClone(plan()),s=next.stripes;
 let index=i;
 switch(act){
  case 'pick':s[i].yarn=yarn;break;
  case 'add':index=s.length;s.push({yarn,ends:count});break;
  case 'copy':index=i+1;s.splice(index,0,{...s[i]});break;
  case 'delete':if(s.length===1)return;s.splice(i,1);index=Math.min(i,s.length-1);break;
  case 'up':case 'down':
   index=i+(act==='up'?-1:1);if(!s[index])return;
   [s[i],s[index]]=[s[index],s[i]];break;
 }
 measure(next,palette);
 modal.close();tab='sequence';showTab();
 const verb={pick:'change yarn on',add:'add',copy:'duplicate',delete:'delete',up:'move',down:'move'}[act];
 const focus=`#row-${index} [data-act="${['up','down'].includes(act)&&matchMedia('(min-width: 1051px)').matches&&index>0&&index<s.length-1?act:'pick'}"]`;
 commit(next,verb+' stripe '+(act==='add'?index+1:i+1),index,focus);
 select(index);say('Stripe '+(index+1)+', '+s[index].yarn+', '+s[index].ends+' ends');
}


function show(title,html,kind,focus){
 modal.className=kind;
 modal.innerHTML=`<div class="dialogHeading"><h2 id="dialogName">${escape(title)}</h2>${button('close','Close','close')}</div>${html}`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 if(focus)$(focus)?.focus({preventScroll:true});
}
function plansDialog(){
 show('Plans',`<div class="choices">${db.docs.map(({plan:p},i)=>{
 const m=measure(p,palette);
 return `<button data-act="open" data-i="${i}" aria-current="${db.active===i}">${tinyBand(p)}<span class="cardName"><b>${escape(p.name)}</b><small>${m.total} ends · ${widthCm(m.width)} cm · ${m.length} cm/end</small></span>${db.active===i?icon('check'):''}</button>`;
 }).join('')}</div><div class="buttons">${action('import','import','Import JSON')}${action('duplicate','copy','Copy plan')}${action('new','plus','New plan','primary')}</div>`,'plans','.choices [aria-current="true"]');
}
function menu(){
 show(plan().name,`<div class="lists">
 ${action('plans','folder','Plans')+action('setup','settings','Plan setup')+action('new','plus','New plan')+action('import','import','Import JSON')+action('export','export','Export JSON')+action('sheet','print','Winding sheet')}</div>
 <div class="locally">${storeFailed?'Unsaved changes in this tab':icon('check')+' Saved locally on this device'}</div>`,'fileMenu');
}
function options(i){
 const s=plan().stripes[i],last=plan().stripes.length===1;
 const names=[['up','up','Move up',i===0],['down','down','Move down',i===plan().stripes.length-1],['copy','copy','Duplicate stripe'],['delete','delete','Delete stripe',last]];
 show('Stripe '+(i+1),`<div class="lists"><button data-act="pick" data-i="${i}">${lot(s.yarn)} <span class="spacer"></span> ${s.ends} ends ${icon('down')}</button>
 ${names.map(([key,sym,text,disabled])=>`<button data-act="${key}" data-i="${i}" ${disabled?'disabled':''}>${icon(sym)}${text}</button>`).join('')}</div>`,'optionsDialog');
}
function yarnPicker(i){
 const adding=i===null,p=plan(),m=measures(),chosen=adding?null:p.stripes[i].yarn;
 if(!adding)select(i);
 show(adding?'Add stripe':'Stripe '+(i+1)+' · Choose yarn',`
 ${adding?'<label class="newEnds">Ends <input type="text" inputmode="numeric" autocomplete="off" id="newCount" value="4"></label>':''}
 <div class="pickHeading"><span>Yarn</span><span>After change</span></div>
 <div class="choices yarns">${Object.keys(palette).map(id=>`<button data-act="choose" data-yarn="${id}" data-i="${adding?'add':i}" aria-pressed="${id===chosen}">
 ${lot(id)}${chosen===id?icon('check'):''}<span class="spacer"></span><span class="projected"></span></button>`).join('')}</div>
 <div id="pickError" class="error" role="alert"></div>`,'picker',adding?null:'.yarns [aria-pressed="true"]');
 function project(){
  const value=adding?Number($('#newCount').value):p.stripes[i].ends;
  const error=adding&&(!/^\d+$/.test($('#newCount').value)||problem('ends',value))?'Enter a positive whole number of ends.':'';
  $('#pickError').textContent=error;
  if(adding)$('#newCount').setAttribute('aria-invalid',!!error);
  for(const b of all('.yarns button')){
   const id=b.dataset.yarn;
   const left=(m.stock.find(x=>x.yarn===id)?.left??palette[id].cm)-(id===chosen?0:value*m.length*p.repeat);
   const span=b.querySelector('.projected');
   span.classList.toggle('warn',left<0);span.textContent=error?'':metres(left)+(left<0?' m short':' m left');
  }
 }
 project();if(adding)$('#newCount').addEventListener('input',project);
}
function setup(type){
 const isNew=type==='new',copy=type==='duplicate';
 const p=isNew?{schema:'reed-warp/1',name:'',endsPerCm:8,clothCm:100,pieces:1,gapCm:0,loomCm:50,takeUpPct:5,repeat:1,stripes:[{yarn:'C01',ends:8}]}:structuredClone(plan());
 if(copy)p.name+=' copy';
 const order=['name','endsPerCm','repeat','clothCm','pieces','gapCm','loomCm','takeUpPct'];
 show(isNew?'New plan':copy?'Copy plan':'Plan setup',`<form id="setupForm" novalidate>
 <div class="fields">${order.map(k=>`<label class="field ${k}">${fields[k]}
 <input name="${k}" type="text" autocomplete="off" ${k==='name'?'':whole.includes(k)?'inputmode="numeric"':'inputmode="decimal"'} value="${escape(p[k])}" aria-describedby="err-${k}">
 <span class="error" id="err-${k}"></span></label>`).join('')}</div>
 <div id="estimate" role="status"></div>
 <div class="buttons"><button data-act="close" type="button">Cancel</button><button class="primary" type="submit">${isNew||copy?'Create plan':'Apply changes'}</button></div></form>`,'setup',isNew||copy?'#setupForm [name="name"]':null);
 const form=$('#setupForm');
 function read(submit=false){
  const next=structuredClone(p);let first;
  for(const k of order){
   const input=form.elements[k],raw=input.value.trim();
   const value=next[k]=k==='name'?raw:/^(?:\d+\.?\d*|\.\d+)$/.test(raw)?Number(raw):NaN;
   const err=problem(k,value);
   if(err)first??=input;
   if(submit||input.getAttribute('aria-invalid')==='true'){
    input.setAttribute('aria-invalid',!!err);
    $('#err-'+k).textContent=err;
   }
  }
  const box=$('#estimate');
  if(first&&(!isNew||first.name!=='name'||submit)){box.textContent='';if(submit)first.focus();return null}
  try{
   const m=measure(next,palette);
   box.textContent=`${m.total} ends · ${widthCm(m.width)} cm wide · ${m.length} cm/end · ${metres(m.pull)} m total`;
   return next
  }catch(e){box.textContent=e.message;return null}
 }
 read();form.addEventListener('input',()=>read());
 form.addEventListener('submit',e=>{
  e.preventDefault();const next=read(true);if(!next)return;
  modal.close();
  if(isNew||copy)create(next);else {commit(next,'plan setup');say('Applied plan setup')}
 });
}
function exportPlan(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(plan(),null,2)+'\n'],{type:'application/json'}));
 a.download=plan().name.replace(/[\/\\:*?"<>|\u0000-\u001f]/g,'-')+'.json';a.href=url;a.click();
 setTimeout(()=>URL.revokeObjectURL(url),3000);modal.close();say('Exported '+plan().name);
}
file.addEventListener('change',async()=>{
 const source=file.files[0];if(!source)return;
 try{
  const parsed=JSON.parse(await source.text());
  create(normalise(parsed,palette));
 }catch(error){
  show('Import failed',`<p role="alert">${escape(error instanceof SyntaxError?'This file contains invalid JSON.':error.message)}</p>
  <p>${escape(plan().name)} is unchanged.</p><div class="buttons">${action('import','import','Choose another file','primary')}</div>`,'failure');
 }
});
function sheet(){
 const m=measures(),p=plan();let end=0;
 $('#paper').innerHTML=`<div class="sheetNav">${action('back','undo','Back to plan')+action('print','print','Print','primary')}</div>
 <article>
 <div class="paperTitle"><img src="mark.svg" width="26" alt="">Reed room<span class="spacer"></span>Winding sheet</div>
 <h1>${escape(p.name)}</h1>
 <div class="paperStats">${[['Width',widthCm(m.width)+' cm'],['Sett',p.endsPerCm+' ends/cm'],['Total ends',m.total],['Length / end',m.length+' cm']].map(([key,v])=>`<div>${key}<b>${v}</b></div>`).join('')}</div>
 <p>${p.pieces} ${p.pieces===1?'piece':'pieces'} × ${p.clothCm} cm · ${p.takeUpPct}% take-up · ${p.gapCm} cm between pieces · ${p.loomCm} cm loom allowance</p>
 <h2>Wind left to right · ${p.repeat} ${p.repeat===1?'repeat':'repeats'}</h2>
 <p>${m.one} ends per repeat × ${p.repeat} = ${m.total} ends. Wind the sequence below ${p.repeat===1?'once':p.repeat+' times in total'}.</p>
 ${tinyBand(p)}
 <table><thead><tr><th>#</th><th>Yarn</th><th>Ends</th><th>In repeat</th></tr></thead>
 <tbody>${p.stripes.map((s,i)=>{
  const start=end+1;end+=s.ends;
  return `<tr><td>${pad(i)}</td><td>${swatch(s.yarn)}<b>${s.yarn}</b> ${palette[s.yarn].shade}</td><td><b>${s.ends}</b></td><td>${start}–${end}</td></tr>`;
 }).join('')}</tbody></table>
 <div class="ticks">Completed repeats ${p.repeat<=24?Array.from({length:p.repeat},(_,i)=>`<span>${i+1}</span>`).join(''):' ______ / '+p.repeat}</div>
 <h2>Yarn to pull · ${metres(m.pull)} m</h2>
 <table><thead><tr><th>Yarn</th><th>Ends</th><th>Pull (m)</th><th>Stock (m)</th><th>Short (m)</th></tr></thead>
 <tbody>${m.stock.map(s=>`<tr><td>${swatch(s.yarn)}<b>${s.yarn}</b> ${palette[s.yarn].shade}</td><td>${s.ends}</td><td><b>${metres(s.cm)}</b></td><td>${metres(s.available)}</td><td>${s.left<0?'<b>Short '+metres(s.left)+'</b>':'—'}</td></tr>`).join('')}</tbody></table>
 </article>`;
}
let previousScroll=0;
function openSheet(){
 modal.close();previousScroll=scrollY;sheet();document.body.classList.add('printing');window.scrollTo(0,0);$('[data-act="back"]').focus({preventScroll:true});
}
function back(){
 document.body.classList.remove('printing');window.scrollTo(0,previousScroll);preview();
 const opener=all('header [data-act="sheet"],header [data-act="menu"]').find(b=>b.offsetWidth);
 opener?.focus({preventScroll:true});
}
window.addEventListener('beforeprint',sheet);
function locate(ev) {
 const p=plan(),m=measures(),r=$('#warp').getBoundingClientRect();
 let i=current().selected??0;
 if(ev.detail>0){
  const target=Math.min(.999999,Math.max(0,(ev.clientX-r.left)/r.width))*(zoom?1:p.repeat)%1*m.one;
  let end=0;i=p.stripes.findIndex(s=>(end+=s.ends)>target);
 }
 tab='sequence';showTab();select(i);refocus('#ends-'+i);$('#ends-'+i).select();
}
function runAct(act,el,e){
 const k=el.dataset.i,i=+k;
 switch(act){
  case 'undo':case 'redo':history(act);break;
  case 'plans':plansDialog();break;
  case 'open':activate(i);break;
  case 'new':case 'duplicate':case 'setup':setup(act);break;
  case 'menu':menu();break;
  case 'import':file.value='';file.click();break;
  case 'export':exportPlan();break;
  case 'sheet':openSheet();break;
  case 'print':window.print();break;
  case 'back':back();break;
  case 'close':modal.close();break;
  case 'retry':persist();break;
  case 'sequence':case 'stock':
   tab=act;showTab();
   if(tab==='stock'&&!showAll)$('#inventory tbody tr:last-child').scrollIntoView({block:'nearest'});
   break;
  case 'all':showAll=!showAll;stock();$('.allCones').focus({preventScroll:true});break;
  case 'zoom':zoom=!zoom;preview();break;
  case 'locate':locate(e);break;
  case 'pick':yarnPicker(i);break;
  case 'add':yarnPicker(null);break;
  case 'choose':{
   if(k==='add'&&$('#newCount').getAttribute('aria-invalid')==='true'){$('#newCount').focus();return}
   editStripe(k==='add'?'add':'pick',i,el.dataset.yarn,k==='add'?+$('#newCount').value:null);break;
  }
  case 'options':select(i);options(i);break;
  case 'up':case 'down':case 'copy':case 'delete':editStripe(act,i);break;
  case 'less':case 'more':{
   const input=el.closest('.counter').querySelector('.count');
   const value=Number(input.value)+(act==='more'?1:-1);
   changeCount(k,value);
   const other=$('[data-act="'+act+'"][data-i="'+k+'"]');
   (other.disabled ? other.parentNode.querySelector('[data-act=more]') : other).focus({preventScroll:true});
   break;
  }
 }
}
document.addEventListener('pointerdown',e=>{
 if(invalid&&e.target!==invalid&&!e.target.closest('#countError')){e.preventDefault();invalid.focus()}
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return;
 const act=el.dataset.act;
 if(invalid){
  if(act==='revert')revert();else invalid.focus();
  return;
 }
 try{runAct(act,el,e)}catch(error){
  if(modal.open&&$('#pickError'))$('#pickError').textContent=error.message;
  else show('Check values','<p role="alert">'+escape(error.message)+'</p>','failure');
 }
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'&&document.body.classList.contains('printing')){back();return}
 if(modal.open)return;
 if(e.key==='Escape'&&invalid){revert();return}
 if(e.target.matches('.count')){
  if(e.key==='Enter'){if(!invalid)e.target.blur();else invalid.focus();e.preventDefault()}
  if(!invalid&&['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault();
   const btn=e.key==='ArrowUp'?e.target.nextElementSibling:e.target.previousElementSibling;
   if(!btn.disabled){const id=e.target.id;btn.click();$('#'+id).focus({preventScroll:true})}
  }
  return;
 }
 if(e.target.matches('input,select,textarea')||invalid||document.body.classList.contains('printing'))return;
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();history(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo');
 }
});
render();
const resize=new ResizeObserver(()=>{if($('#warp').offsetWidth)preview()});
resize.observe($('#warp'));resize.observe($('#ruler'));

