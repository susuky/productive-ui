import {records,fields,measure,numeric,readPlan,metres,fmt} from './card.js';
import {geometry,weave} from './loom.js';

const $=s=>document.querySelector(s);
const desk=$('#desk'), dialog=$('#box'), preview=$('#preview');
const icons={
  undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  redo:'m15 5 6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
  chevron:'m6 9 6 6 6-6', up:'m5 15 7-7 7 7',down:'m5 9 7 7 7-7',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', close:'M6 6l12 12M18 6 6 18',
  check:'m4 12 5 5L20 6',
  pen:'m15 5 4 4M4 20l5-1L21 7l-4-4L5 15z',
  in:'M12 2v13M7 10l5 5 5-5M3 15v5h18v-5',
  out:'M12 15V2m-5 5 5-5 5 5M3 15v5h18v-5',
  share:'M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3',
  print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 11.5h1',
  copy:'M9 9h11v12H9zM5 16H3V3h12v2',
  remove:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  more:'M5 12h.1m6.9 0h.1m6.9 0h.1',
  folder:'M3 5h7l2 3h9v12H3z',
  warn:'M12 3 2 20h20zM12 9v4m0 3v.3'
};
function icon(id) {
  return `<svg focusable="false" aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="${id==='more'?4:1.8}" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[id]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const {cones,examples}=await records();
const key='reed-room:'+new URL('.',location.href).pathname;
const newCard=plan=>({plan,undo:[],redo:[]});
let library;
try { library=JSON.parse(localStorage.getItem(key)); } catch {}
library??={cards:examples.map(newCard),index:0};
const card=()=>library.cards[library.index], plan=()=>card().plan;
let selected=-1,single=false,metrics,calcFrame,session=null,editIndex,chosen,saved;
function save() {
  try {
    localStorage.setItem(key,JSON.stringify(library));
    saved=true;
  } catch { saved=false; }
  $('#saved').innerHTML=saved?icon('check')+'Saved locally':'Not saved · Export a copy';
  $('#mobileSave').innerHTML=$('#saved').innerHTML;
  $('#saved').classList.toggle('short',!saved);
}

function apply(p,merge=false) {
  const c=card();
  if (!merge) {
    c.undo.push(c.plan);
    if(c.undo.length>100) c.undo.shift();
    c.redo=[];
  }
  c.plan=p;
  save();
}
function change(edit,focus) {
  const next=structuredClone(plan());
  edit(next);
  try { measure(next,cones); }
  catch(e){ message(e.message); return; }
  apply(next);
  render();
  if (focus) focus();
}
function history(direction) {
  const c=card();
  if(!c[direction].length) return;
  c[direction==='undo'?'redo':'undo'].push(c.plan);
  c.plan=c[direction].pop();
  session=null;
  selected=-1;
  save();render();
  $('#announce').textContent=direction==='undo'?'Change undone':'Change redone';
}
function open(index) {
  if(dialog.open) dialog.close();
  library.index=index;selected=-1;single=false;
  save();render();tab('stripes');window.scrollTo(0,0);
}
function create(p) {
  library.cards.push(newCard(p));
  open(library.cards.length-1);
}

const swatch=c=>`<span class="swatch" style="--color:${c.hex}" aria-hidden="true"></span>`;
const yarnLabel=c=>`${swatch(c)}<span class="yname">${c.shade} <small>${c.yarn}</small></span>`;
const number=i=>String(i+1).padStart(2,'0');
const btn=(act,svg,label,disabled=false,cls='')=>`<button class="icon ${cls}" data-act="${act}" title="${label}" aria-label="${label}" ${disabled?'disabled':''}>${icon(svg)}</button>`;
const stepper=(field,v,label,index)=>`<span class="stepper">
  ${btn('minus','minus','Decrease '+label,v<=1)}
  <input type="text" inputmode="numeric" autocomplete="off" aria-label="${label}" data-key="${field}" value="${v}" ${index!=null?'data-index="'+index+'"':''}>
  ${btn('plus','plus','Increase '+label)}
</span>`;

function render() {
  const p=plan();
  document.title=p.name+' · Reed room';
  $('#name').textContent=p.name;
  $('#plans').setAttribute('aria-label','Open plans, current plan '+p.name);
  $('#rows').innerHTML=`<div class="stripe headings"><span>#</span><span>Yarn</span><span>Ends</span><span class="move">Move</span></div>`+
    p.stripes.map(({yarn,ends},i)=>`<div class="stripe row" data-row="${i}">
    <span class="index">${number(i)}</span>
    <button class="yarn" data-act="yarn" aria-label="Change yarn on stripe ${i+1}, ${cones.get(yarn).shade} ${yarn}">${yarnLabel(cones.get(yarn))}${icon('chevron')}</button>
    ${stepper('ends',ends,'Ends for stripe '+(i+1),i)}
    <div class="move">${btn('up','up','Move stripe '+(i+1)+' up',!i)}${btn('down','down','Move stripe '+(i+1)+' down',i===p.stripes.length-1)}</div>
    ${btn('more','more','Stripe '+(i+1)+' actions')}
  </div>`).join('');
  $('#fields').innerHTML=Object.entries(fields).map(([k,[label,unit]])=>`<div class="field" data-field="${k}"><span>${label}</span>${!unit?
    stepper(k,p[k],label):
    `<span class="unit"><input aria-label="${label} (${unit})" inputmode="decimal" autocomplete="off" data-key="${k}" value="${p[k]}"><small>${unit}</small></span>`}</div>`).join('');
  message('');
  refresh();
}
function message(msg) {
  $('#error').textContent=msg;
  $('#error').hidden=!msg;
}
function refresh() {
  const p=plan(),m=metrics=measure(p,cones);
  $('[data-act=undo]').disabled=!card().undo.length;
  $('[data-act=redo]').disabled=!card().redo.length;
  $('#stats').innerHTML=[['Width',fmt(m.width),'cm'],['Ends',fmt(m.count),''],['Per end',fmt(m.perEnd),'cm'],['Total yarn',metres(m.total),'m']].map(([label,n,u])=>
    `<div><dt>${label}</dt><dd>${n}<small>${u?' '+u:''}</small></dd></div>`).join('');
  const n=m.short.length;
  $('#balance').className=n?'short':'good';
  $('#balance').innerHTML=n?icon('warn')+n+' short':icon('check')+'In stock';
  $('#badge').textContent=n||'';
  $('#cones').innerHTML=`<table><thead><tr><th>Yarn</th><th>Need (m)</th><th>Stock (m)</th><th>Left (m)</th></tr></thead><tbody>`+m.stock.map(c=>`<tr class="${c.left<0?'low':''}"><th><div class="cone">${yarnLabel(c)}</div></th><td>${metres(c.need)}</td><td>${metres(c.cm)}</td><td class="${c.left<0?'short':''}">${c.left<0?'<span class="sr">Short </span>−':''}${metres(Math.abs(c.left))}</td></tr>`).join('')+'</tbody></table>';
  $('#formula div').innerHTML=`${p.pieces} × ${p.clothCm} cm + ${p.takeUpPct}% take-up<br>+ ${p.pieces-1} × ${p.gapCm} cm gaps<br>+ ${p.loomCm} cm loom waste<br><strong>Round up to ${fmt(m.perEnd)} cm per end.</strong>`;
  draw();
}
function draw() {
  cancelAnimationFrame(calcFrame);
  calcFrame=requestAnimationFrame(()=>{
    const p=plan(), m=metrics;
    weave(preview,p,m,single,cones);
    preview.setAttribute('aria-label',`${single?1:p.repeat} × ${m.cycle} ends, left to right. `+p.stripes.map(s=>s.yarn+' '+s.ends).join(', '));
    mark();
    const span=single?m.cycle/p.endsPerCm:m.width;
    const steps=preview.clientWidth<500?2:4;
    $('#scale').innerHTML=Array.from({length:steps+1},(_,i)=>`<span>${fmt(span*i/steps)}${i===steps?' cm':''}</span>`).join('');
    $('[data-act=full]').setAttribute('aria-pressed',!single);
    $('[data-act=single]').setAttribute('aria-pressed',single);
  });
}
function mark() {
  const {bands,repeats}=geometry(plan(),metrics,single), b=bands[selected];
  const count=preview.clientWidth/repeats<1?0:repeats;
  $('#marks').innerHTML=b?Array.from({length:count},(_,i)=>`<i style="left:${(i+b.start)*100/repeats}%;width:${b.share*100/repeats}%"></i>`).join(''):'';
  document.querySelectorAll('.row').forEach((e,i)=>e.classList.toggle('selected',i===selected));
}
function tab(name) {
  document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tab===name));
  document.querySelectorAll('.panels>section').forEach(el=>el.classList.toggle('active',el.id===name));
}
function focusRow(i,act='ends') {
  selected=i;mark();
  const el=$('[data-row="'+i+'"] '+(act==='ends'?'input':'[data-act="'+act+'"]'));
  if(!el) return;
  el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
  if(el.select) el.select();
}
preview.addEventListener('click',e=>{
  const hit=geometry(plan(),metrics,single).hit(e.offsetX/preview.clientWidth);
  tab('stripes');focusRow(hit,'yarn');
});
new ResizeObserver(draw).observe(preview);

function updateNumber(input) {
  const {key,index}=input.dataset;
  const value=input.value.trim(),n=/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value)?Number(value):NaN;
  let error=numeric(key,n);
  const next=structuredClone(plan());
  const target=key==='ends'?next.stripes[Number(index)]:next;
  const changed=target[key]!==n;
  if (!error) {
    target[key]=n;
    try { measure(next,cones); } catch(e){ error=e.message; }
  }
  input.setAttribute('aria-invalid',!!error);
  input.parentElement.classList.toggle('invalid',!!error);
  const area=input.closest('.row,.field');
  area.querySelector('.problem')?.remove();
  if (error) {
    area.insertAdjacentHTML('beforeend','<span class="problem" role="alert">'+error+'</span>');
    return;
  }
  message('');
  if(changed) {
    apply(next,session===input);
    session=input;
    if(input.parentElement.classList.contains('stepper')) input.previousElementSibling.disabled=n===1;
    refresh();
  }
}
desk.addEventListener('input',e=>{
  const el=e.target;
  if(el.dataset.key) updateNumber(el);
});
desk.addEventListener('focusin',e=>{
  const row=e.target.closest('.row');
  if(row){selected=Number(row.dataset.row);mark();}
  if(e.target.dataset.key) e.target.select();
});
desk.addEventListener('focusout',e=>{
  const input=e.target;
  if(!input.dataset.key) return;
  const {key,index}=input.dataset;
  input.value=key==='ends'?plan().stripes[index].ends:plan()[key];
  input.removeAttribute('aria-invalid');
  input.parentElement.classList.remove('invalid');
  input.closest('.row,.field').querySelector('.problem')?.remove();
  session=null;
});
document.addEventListener('keydown',e=>{
  if(dialog.open) return;
  const k=e.key.toLowerCase(),input=e.target;
  if((e.metaKey||e.ctrlKey) && (k==='z'||k==='y')) {
    e.preventDefault();
    input.blur();
    history(k==='y'||e.shiftKey?'redo':'undo');
  } else if(input.dataset?.key) {
    if(k==='enter'||k==='escape') {
      e.preventDefault();
      const cancel=k==='escape' && session===input;
      input.blur();if(cancel) history('undo');
    }
    if((k==='arrowup'||k==='arrowdown') && input.inputMode==='numeric') {
      e.preventDefault();
      input.value=Math.max(1,Number(input.value||0)+(k==='arrowup'?1:-1));
      updateNumber(input);
    }
  }
});

function show(title,content,classes='',focus='') {
  dialog.className=classes;
  dialog.innerHTML=`<div class="bar"><h2 id="modalTitle">${title}</h2>${btn('close','close','Close')}</div>
    <div class="body">${content}</div>`;
  if(!dialog.open) dialog.showModal();
  dialog.querySelector('.body').scrollTop=0;
  const target=focus?dialog.querySelector(focus):dialog.querySelector('[data-act=close]');
  target?.focus();
  if(target?.select && !target.readOnly) target.select();
}
dialog.addEventListener('click',e=>{
  if(e.target===dialog) {
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }
});
const action=(id,label,glyph,classes='',attrs='')=>`<button class="${classes}" data-act="${id}" ${attrs}>${glyph?icon(glyph):''}${label}</button>`;
function plans() {
  show('Plans',`<div class="buttons">${action('new','New plan','plus','primary')+action('import','Import JSON','in','accent')}</div>
    <div class="plans">${library.cards.map(({plan:p},i)=>`<button class="choice" data-open="${i}" aria-current="${i===library.index}"><span class="mini" style="background:${ribbon(p)}"></span><span>${escape(p.name)}<small>${p.stripes.length} stripes · ${p.repeat} repeats</small></span>${i===library.index?icon('check'):''}</button>`).join('')}</div>
    <div class="buttons">${action('rename','Rename','pen')+action('copy','Duplicate plan','copy')}</div>
    <div class="savedmsg">${$('#saved').innerHTML}</div>`);
}
function ribbon(p) {
  const n=p.stripes.reduce((sum,s)=>sum+s.ends,0);
  let cursor=0;
  return 'linear-gradient(to right,'+p.stripes.map(s=>{
    const start=cursor; cursor+=100*s.ends/n;
    return cones.get(s.yarn).hex+' '+start+'% '+cursor+'%';
  }).join(',')+')';
}
function named(kind) {
  const rename=kind==='rename',copy=kind==='copy';
  const value=rename?plan().name:copy?plan().name+' copy':'';
  show(rename?'Rename plan':copy?'Duplicate plan':'New plan',`<form id="naming">
    <label for="title">Plan name</label><input id="title" required pattern=".*\\S.*" autocomplete="off" value="${escape(value)}">
    <button class="primary block">${rename?'Save name':'Create plan'}</button></form>`,'','#title');
  $('#naming').onsubmit=e=>{
    e.preventDefault();const name=$('#title').value.trim();
    if(!name)return;
    dialog.close();
    if(rename) {if(plan().name!==name)change(p=>p.name=name);}
    else if(copy)create({...structuredClone(plan()),name});
    else create({...examples[0],name,repeat:1,pieces:1,stripes:[{yarn:'C01',ends:10}]});
  };
}
function palette(index,adding) {
  editIndex=index;
  chosen=adding?null:plan().stripes[index].yarn;
  show(adding?'Add stripe':'Stripe '+(index+1)+' yarn',`${adding?'<label class="newcount" for="newEnds">Ends<input id="newEnds" inputmode="numeric" value="10" autocomplete="off"></label>':''}
    <div class="palette">${[...cones.values()].map(c=>`<button class="choice" data-cone="${c.yarn}" aria-pressed="${chosen===c.yarn}">${yarnLabel(c)}</button>`).join('')}</div>
    ${adding?'<div id="paletteError" role="alert"></div>'+action('append','Add stripe','plus','primary block','disabled'):''}`);
}
function more(i) {
  const s=plan().stripes;
  editIndex=i;
  show('Stripe '+(i+1)+' · '+s[i].yarn,`<div class="actions">
    ${action('up','Move up','up','',i===0?'disabled':'')}
    ${action('down','Move down','down','',i===s.length-1?'disabled':'')}
    ${action('insert','Insert stripe after','plus')}
    ${action('duplicate','Duplicate stripe','copy')}
    ${action('remove','Delete stripe','remove','short',s.length===1?'disabled':'')}</div>`);
}
function importPlan() {
  show('Import plan',`<label class="choose" for="file">Open a reed-warp/1 JSON file</label><input id="file" type="file" accept=".json,application/json">
    <label for="json">Or paste plan JSON</label><textarea id="json" spellcheck="false"></textarea>
    <div id="fileError" role="alert"></div>
    ${action('paste','Import as new plan','in','primary block')}`);
  $('#file').onchange=async e=>{
    const input=e.target,file=input.files?.[0];
    if(!file)return;
    try{
      const text=await file.text();
      if(dialog.open && input===$('#file')){
        $('#json').value=text;input.value='';read();
      }
    } catch { $('#fileError').textContent='Could not open this file. Try pasting the JSON.'; }
  };
}
function read(){
  try{create(readPlan($('#json').value,cones));}
  catch(e){$('#fileError').textContent=e.message;}
}
function exportPlan() {
  show('Export plan',`<label for="json">Editable JSON · reed-warp/1</label><textarea readonly id="json" spellcheck="false"></textarea>
    <div class="buttons">${action('download','Download JSON','in','primary')+action('clipboard','Copy JSON','copy','accent')}</div>
    <div id="copied" role="status"></div>`,'transfer');
  $('#json').value=JSON.stringify(plan(),null,2);
}
function download() {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([$('#json').value],{type:'application/json'}));
  link.download=plan().name.replace(/[\\/:*?"<>|]/g,'-')+'.json';
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
async function clipboard() {
  const result=$('#copied');
  try{await navigator.clipboard.writeText($('#json').value);result.textContent='JSON copied.';}
  catch{$('#json').select();result.textContent='Select Copy to copy the plan.';}
}

function sheet(){
  const p=plan(),m=metrics;
  let sum=0;
  return `<div class="sheet">
    <small>REED ROOM &nbsp; / &nbsp; WINDING SHEET</small>
    <h1>${escape(p.name)}</h1>
    <div class="strip" style="background:${ribbon(p)}"></div>
    <p><strong>${fmt(m.width)} cm</strong> wide · ${p.endsPerCm} ends/cm · <strong>${fmt(m.count)} ends</strong> · ${fmt(m.perEnd)} cm per end</p>
    <p>${p.pieces} × ${p.clothCm} cm cloth · ${p.takeUpPct}% take-up · ${p.gapCm} cm between pieces · ${p.loomCm} cm loom waste</p>
    <h3>Wind left to right · ${p.repeat} × ${m.cycle} ends</h3>
    <p>Work the rows in order ${p.repeat} ${p.repeat===1?'time':'times'} in total.</p>
    <table><thead><tr><th>Row</th><th>Yarn</th><th>Ends</th><th>In repeat</th></tr></thead><tbody>
    ${p.stripes.map((s,i)=>{
      const c=cones.get(s.yarn);const from=sum+1;sum+=s.ends;
      return `<tr><td>${i+1}</td><td>${swatch(c)}${c.yarn} · ${c.shade}</td><td>${s.ends}</td><td>${from}–${sum}</td></tr>`;
    }).join('')}</tbody></table>
    <h3>Pull ${metres(m.total)} m · all repeats</h3>
    <table><thead><tr><th>Yarn</th><th>Ends</th><th>Pull (m)</th><th>Stock (m)</th><th>Short (m)</th></tr></thead><tbody>
    ${m.stock.filter(c=>c.ends).map(c=>`<tr><td>${swatch(c)}${c.yarn}</td><td>${c.ends}</td><td>${metres(c.need)}</td><td>${metres(c.cm)}</td><td class="${c.left<0?'short':''}">${c.left<0?metres(-c.left):'—'}</td></tr>`).join('')}
    </tbody></table>
    <strong class="${m.short.length?'short':'good'}">${m.short.length?'Short by '+m.short.map(c=>c.yarn+' '+metres(-c.left)+' m').join(', '):'All yarn in stock'}</strong>
  </div>`;
}
window.addEventListener('beforeprint',()=>{ $('#paper').innerHTML=sheet(); });
function printPreview(){
  show('Winding sheet',action('now','Print / Save PDF','print','primary block')+sheet(),'proof');
}

desk.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button || button.disabled)return;
  const d=button.dataset;
  if(d.tab)return tab(d.tab);
  if(d.open!=null)return open(Number(d.open));
  const row=button.closest('.row');
  const i=row?Number(row.dataset.row):editIndex;
  const act=d.act;
  if(d.cone){
    chosen=d.cone;
    if($('#newEnds')){
      dialog.querySelectorAll('[data-cone]').forEach(b=>b.setAttribute('aria-pressed',b===button));
      $('[data-act=append]').disabled=false;
    }else{
      dialog.close();
      if(plan().stripes[i].yarn!==chosen)change(p=>p.stripes[i].yarn=chosen,()=>focusRow(i,'yarn'));
    }
    return;
  }
  switch(act) {
    case 'plans':return plans();
    case 'close':return dialog.close();
    case 'new':case 'rename':case 'copy':return named(act);
    case 'share':return show('Share plan',`<div class="actions">${action('export','Export JSON','out')+action('print','Winding sheet','print')+action('import','Import JSON','in')}</div>`);
    case 'import':return importPlan();
    case 'paste':return read();
    case 'export':return exportPlan();
    case 'download':return download();
    case 'clipboard':return clipboard();
    case 'print':return printPreview();
    case 'now':dialog.close();$('#paper').innerHTML=sheet();return window.print();
    case 'undo':case 'redo':return history(act);
    case 'full':case 'single':single=act==='single';return draw();
    case 'plus':case 'minus':{
      const input=button.parentElement.querySelector('input');
      input.value=Number(input.value)+(act==='plus'?1:-1);
      updateNumber(input);session=null;return;
    }
    case 'more':return more(i);
    case 'add':return palette(plan().stripes.length,true);
    case 'insert':return palette(i+1,true);
    case 'yarn':return palette(i,false);
    case 'append': {
      const ends=Number($('#newEnds').value),error=numeric('ends',ends);
      if(error){$('#paletteError').textContent=error;$('#newEnds').focus();return;}
      dialog.close();
      return change(p=>p.stripes.splice(i,0,{yarn:chosen,ends}),()=>focusRow(i,'yarn'));
    }
    case 'remove':
      dialog.close();
      return change(p=>p.stripes.splice(i,1),()=>focusRow(Math.min(i,plan().stripes.length-1),'more'));
    case 'duplicate':
      dialog.close();
      return change(p=>p.stripes.splice(i+1,0,{...p.stripes[i]}),()=>focusRow(i+1,'more'));
    case 'up':case 'down':{
      if(dialog.open)dialog.close();
      const j=i+(act==='up'?-1:1);
      return change(p=>p.stripes.splice(j,0,p.stripes.splice(i,1)[0]),()=>focusRow(j,j===0||j===plan().stripes.length-1?'more':act));
    }
  }
});
render();
save();
