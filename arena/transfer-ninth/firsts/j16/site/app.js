import {cones,fields,loadCones,parseNumber,readCard,measure,cmToM as metres,widthText} from './model.js';
import {stripeAt,weave,indicate,ruler} from './weave.js';

const $=id=>document.getElementById(id);
const paths={
 down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 undo:'m9 4-6 6 6 6M3 10h11a6 6 0 0 1 6 6v3',
 redo:'m15 4 6 6-6 6m6-6H10a6 6 0 0 0-6 6v3',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 paper:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h6',
 share:'M4 11v9h16v-9M12 15V3m-5 5 5-5 5 5',
 settings:'M3 6h5m4 0h9M3 18h10m4 0h4M8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6m-14-11h6m-3-3v6',
 less:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6m-14-11h6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'m6 6 12 12m0-12L6 18',
 check:'m4 12 5 5L20 6',more:'M5 12h.5M12 12h.5M19 12h.5',
 copy:'M10 9h11v12H10zM6 15H3V3h11v2',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 open:'M3 19V5h7l2 3h9v11zM3 19l4-8h14',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
 import:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5'
};
const icon=id=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'" fill="none" stroke="currentColor" stroke-width="'+(id==='more'?3.5:1.8)+'" stroke-linecap="round" stroke-linejoin="round"/></svg>';
for(const i of document.querySelectorAll('[data-icon]')) i.outerHTML=icon(i.dataset.icon);
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const mono=s=>'<span class="code">'+s+'</span>';
function yarn(code,mode=''){
  const {shade,hex}=cones.get(code);
  return '<span class="yarn '+mode+'"><i class="thread" aria-hidden="true" style="--shade:'+hex+'"></i><span class="dye"><b>'+shade+'</b> '+mono(code)+'</span></span>';
}
const source=async path=>(await fetch('studio/'+path)).text();
const [inventory,...examples]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(source));
loadCones(inventory);
const defaults=examples.map(s=>readCard(JSON.parse(s)));
const key='reed-room/1:'+location.pathname.replace(/index\.html$/,'');
const card=p=>({p,undo:[],redo:[],selected:-1});
let db, active, plan, metrics, single=false, tab='edit';
try{db=JSON.parse(localStorage.getItem(key))}catch{}
if(!db)db={index:0,cards:defaults.map(card)};
function save(){
  $('error').hidden=true;
  let success=true;
  try {localStorage.setItem(key,JSON.stringify(db))} catch {success=false}
  $('warning').hidden=success;
  $('saved').innerHTML=success?icon('check')+'Saved locally':'';
}
$('retry').onclick=save;
function selectPlan(index){
  db.index=index;
  active=db.cards[index];
  plan=active.p;
  single=false;
  switchTab('edit');
  render();
  save();
  window.scrollTo(0,0);
}
function snapshot(label){
  return {label,p:plan,selected:active.selected};
}
function replace(next,selected,label,merge=false){
  if(JSON.stringify(next)===JSON.stringify(plan))return false;
  try{measure(next)}catch(error){errorMessage(error.message);return false}
  if(!merge)active.undo.push(snapshot(label));
  active.redo=[];
  plan=active.p=next;
  active.selected=selected;
  save();
  return true;
}
function edit(label,fn,index=active.selected,focus){
  const p=structuredClone(plan);
  fn(p);
  if(!replace(p,index,label))return;
  render();
  if(focus)focusRow(index,focus);
}
function reverse(from,to){
  if(!active[from].length)return;
  const event=active[from].pop();
  active[to].push(snapshot(event.label));
  active.p=plan=event.p;
  active.selected=event.selected;
  render();save();
  $(active[from].length?from:to).focus({preventScroll:true});
  if(tab==='edit'&&active.selected>=0)showRow(active.selected);
  $('notice').textContent=(from==='undo'?'Undid ':'Redid ')+event.label;
}
function historyButtons(){
  for(const action of ['undo','redo']){
    const btn=$(action);
    btn.disabled=!active[action].length;
    btn.title=action[0].toUpperCase()+action.slice(1)+(btn.disabled?'':' '+active[action].at(-1).label)+' (Ctrl+'+(action==='undo'?'Z':'Shift+Z')+')';
    btn.setAttribute('aria-label',btn.title);
  }
}
$('undo').onclick=()=>reverse('undo','redo');
$('redo').onclick=()=>reverse('redo','undo');
document.addEventListener('keydown',e=>{
  if(e.isComposing || $('panel').open || e.target.matches('input,textarea') || !(e.ctrlKey||e.metaKey))return;
  const k=e.key.toLowerCase();
  if(k==='z'||k==='y'){e.preventDefault();(k==='y'||e.shiftKey?$('redo'):$('undo')).click()}
});
function reps(){return single?1:plan.repeat}
function marks(i=active.selected){
  indicate($('marks'),plan,metrics,reps(),i);
}
function paint(){
  if(!metrics)return;
  weave($('sample'),plan,metrics,reps());
  ruler($('scale'),plan,metrics,reps());
  marks();
}
new ResizeObserver(paint).observe($('sample'));
function preview(){
  $('full').setAttribute('aria-pressed',!single);
  $('one').setAttribute('aria-pressed',single);
  $('zoom').innerHTML=(single?'<b>1×</b>':'')+icon(single?'less':'zoom');
  $('zoom').setAttribute('aria-label',single?'Show full warp':'Zoom to one repeat');
  $('sample').setAttribute('aria-label',(single?'One repeat':'Full warp')+' from left to right, '+reps()+' × '+plan.stripes.map(s=>s.ends+' '+s.yarn).join(', '));
  paint();
}
$('full').onclick=()=>{single=false;preview()};
$('one').onclick=()=>{single=true;preview()};
$('zoom').onclick=()=>{single=!single;preview()};
function at(e){
  const r=$('sample').getBoundingClientRect();
  return stripeAt(plan,metrics,reps(),(e.clientX-r.left)/r.width);
}
$('sample').onclick=e=>{const i=at(e); switchTab('edit');choose(i);focusRow(i,'ends')};
$('sample').onpointermove=e=>{
  if(e.pointerType==='touch')return;
  const i=at(e),s=plan.stripes[i];
  $('sample').title='Stripe '+(i+1)+' · '+s.yarn+' '+cones.get(s.yarn).shade+' · '+s.ends+' ends';
  marks(i);
};
$('sample').onpointerleave=()=>marks();
function choose(i,persist=true){
  if(i===active.selected)return;
  row(active.selected)?.classList.remove('chosen');
  active.selected=i;
  row(i)?.classList.add('chosen');
  marks();if(persist)save();
}
function chip(action,label,glyph,disabled=false){
  return '<button type="button" class="icon" data-act="'+action+'" aria-label="'+label+'" title="'+label+'"'+(disabled?' disabled':'')+'>'+icon(glyph)+'</button>';
}
function step(i,n){
  const target=i===-1?'repeat':'ends',label=i===-1?'Repeat count':'Ends for stripe '+(i+1);
  return '<div class="step">'+chip('dec','Decrease '+label.toLowerCase(),'minus',n===1)+'<input type="text" autocomplete="off" inputmode="numeric" aria-label="'+label+'" data-act="'+target+'" value="'+n+'">'+chip('inc','Increase '+label.toLowerCase(),'plus')+'</div>';
}
function render(){
  $('job').textContent=plan.name;
  $('plans').title='Plans · '+plan.name;
  $('plans').setAttribute('aria-label','Plans · '+plan.name);
  document.title=plan.name+' · Reed warp planner';
  $('repeat').innerHTML='Repeat '+step(-1,plan.repeat);
  $('stripes').innerHTML=plan.stripes.map(({yarn:code,ends},i)=>{
    const s='stripe '+(i+1);
    return '<div id="stripe-'+i+'" class="row stripe'+(active.selected===i?' chosen':'')+'" data-i="'+i+'"><span class="num">'+(i+1)+'</span><button class="pick" title="Change yarn for '+s+', '+cones.get(code).shade+' '+code+'" data-act="pick"><span class="sr">Change yarn for '+s+', </span>'+yarn(code)+icon('down')+'</button>'+step(i,ends)+
    '<div class="actions"><span class="arrows">'+chip('up','Move '+s+' earlier','up',!i)+chip('down','Move '+s+' later','down',i===plan.stripes.length-1)+'</span>'+chip('more','More actions for '+s,'more')+'</div></div>';
  }).join('');
  update();
}
function update(){
  metrics=measure(plan);
  const {ends,width,per,unit,total,short}=metrics;
  $('metrics').innerHTML='<span><b>'+widthText(width)+'</b> cm<span class="desktop"> wide</span></span><span><b>'+ends+'</b> ends</span><span><b>'+per+'</b> cm / end</span><span class="desktop"><b>'+plan.endsPerCm+'</b> ends / cm</span>';
  $('report').innerHTML=stockTable()+'<div class="total"><span>Total yarn</span><b>'+metres(total)+' m</b></div>';
  $('summary').innerHTML='<span>'+unit+' ends × '+plan.repeat+(plan.repeat===1?' repeat':' repeats')+'</span><b>'+ends+' ends</b>';
  $('flag').innerHTML=short.length?'<strong>'+short.length+' short</strong>':'<b>'+icon('check')+'In stock</b>';
  $('alert').textContent=short.length?short.length+' short':'';
  historyButtons();preview();
}
function stockTable(){
  return '<table class="stock"><thead><tr><th>Yarn</th><th class="count">Ends</th><th>Pull (m)</th><th>Stock (m)</th><th>Balance</th></tr></thead><tbody>'+
  metrics.used.map(s=>'<tr'+(s.balance<0?' class="short"':'')+'><th scope="row">'+yarn(s.code)+'</th><td class="count">'+s.ends+'</td><td>'+metres(s.pull)+'</td><td>'+metres(s.cm)+'</td><td><span>'+metres(Math.abs(s.balance))+' m</span> '+(s.balance<0?'short':'left')+'</td></tr>').join('')+'</tbody></table>';
}
function row(i){return $('stripe-'+i)}
function showRow(i){row(i)?.scrollIntoView({block:'nearest'})}
function focusRow(i,action){
  const elem=(i===-1?$('repeat'):row(i))?.querySelector('[data-act="'+action+'"]');
  if(!elem)return;
  (elem.disabled?elem.parentElement.querySelector('button:enabled,input'):elem)?.focus({preventScroll:true});
  showRow(i);
}
function positionOf(el){return Number(el.closest('.stripe')?.dataset.i??-1)}
function move(index,step,origin){
  const dest=index+step;
  if(dest<0||dest>=plan.stripes.length)return;
  edit('move stripe '+(index+1)+' to '+(dest+1),p=>{
    p.stripes.splice(dest,0,...p.stripes.splice(index,1));
  },dest,origin);
}
function setNumber(n,i,merge=false){
  const p=structuredClone(plan);
  if(i<0)p.repeat=n;
  else p.stripes[i].ends=n;
  const changed=replace(p,i<0?active.selected:i,i<0?'repeat count':'ends on stripe '+(i+1),merge);
  if(changed)update();
  return changed;
}
function errorMessage(s){
  $('error').firstElementChild.textContent=s;
  $('error').hidden=false;
}
$('error').querySelector('button').onclick=()=>{$('error').hidden=true};
$('order').addEventListener('focusin',e=>{
  const t=e.target;
  if(t.closest('.stripe'))choose(positionOf(t),false);
  if(t.matches('input')){
    t.select();
    t.original={p:plan,undo:active.undo.slice(),redo:active.redo};
    t.dataset.merged='';
  }
});
$('order').oninput=e=>{
  const el=e.target,i=positionOf(el),n=parseNumber(el.value);
  if(!n){
    el.setAttribute('aria-invalid','true');
    el.setCustomValidity('Enter a positive whole number.');
    return;
  }
  el.removeAttribute('aria-invalid');el.setCustomValidity('');
  if(setNumber(n,i,!!el.dataset.merged))el.dataset.merged='1';
  el.previousElementSibling.disabled=n===1;
};
$('order').addEventListener('focusout',e=>{
  const el=e.target;
  if(!el.matches('input'))return;
  const i=positionOf(el);
  const failed=el.hasAttribute('aria-invalid');
  if(el.original && el.dataset.merged && (failed || JSON.stringify(plan)===JSON.stringify(el.original.p))){
    plan=active.p=el.original.p;
    active.undo=el.original.undo;
    active.redo=el.original.redo;
    save();update();
  }
  delete el.original;
  el.value=i===-1?plan.repeat:plan.stripes[i].ends;
  el.previousElementSibling.disabled=el.value==='1';
  if(failed){
    el.removeAttribute('aria-invalid');el.setCustomValidity('');
    errorMessage('Use a positive whole number. Kept '+el.value+'.');
  }
});
$('order').onkeydown=e=>{
  if(e.target.matches('input') && !e.isComposing && e.key==='Enter'){
    if(!e.target.reportValidity())return;
    e.target.blur();
  }
};
$('stripes').onpointerover=e=>{const i=positionOf(e.target);if(i!==-1&&e.pointerType!=='touch')marks(i)};
$('stripes').onpointerleave=()=>marks();
$('order').onclick=e=>{
  const t=e.target.closest('button'),i=positionOf(e.target);
  if(i>=0)choose(i);
  const act=t?.dataset.act;
  if(!act)return;
  if(act==='pick')yarnPanel(i);
  if(act==='more')actionsPanel(i);
  if(act==='up'||act==='down')move(i,act==='up'?-1:1,act);
  if(act==='inc'||act==='dec'){
    const n=(i===-1?plan.repeat:plan.stripes[i].ends)+(act==='inc'?1:-1);
    if(n>0 && setNumber(n,i)){
      const el=t.closest('.step').querySelector('input');
      el.value=n;el.previousElementSibling.disabled=n===1;
      if(t.disabled)el.focus({preventScroll:true});
      if(i>=0)showRow(i);
    }
  }
};
$('add').onclick=()=>yarnPanel(plan.stripes.length,true);
function switchTab(name){
  tab=name;
  document.body.classList.toggle('stockOpen',tab==='stock');
  $('editTab').setAttribute('aria-pressed',tab==='edit');
  $('stockTab').setAttribute('aria-pressed',tab==='stock');
}
$('editTab').onclick=()=>switchTab('edit');
$('stockTab').onclick=()=>switchTab('stock');
function panel(title,html,cls=''){
  const dlg=$('panel');
  dlg.className=cls;
  $('heading').textContent=title;
  $('content').innerHTML=html;
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
  $('close').focus({preventScroll:true});
}
function close(){ $('panel').close() }
$('close').onclick=close;
$('panel').onclick=e=>{if(e.target===$('panel')){
  const box=$('panel').getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)close();
}};
function menuAction(id,act,glyph,cls='',blocked=false){
  return '<button type="button" id="'+id+'" class="menuItem '+cls+'"'+(blocked?' disabled':'')+'>'+icon(glyph)+act+'</button>';
}
function actionsPanel(i,focused=''){
  const s=plan.stripes[i];
  panel('Stripe '+(i+1)+' of '+plan.stripes.length,
    '<div class="choice">'+yarn(s.yarn)+'<b>'+s.ends+' ends</b></div>'+
    '<div class="movement">'+menuAction('earlier','Move up','up','bordered',!i)+menuAction('later','Move down','down','bordered',i===plan.stripes.length-1)+'</div>'+
    menuAction('duplicate','Duplicate stripe','copy')+
    menuAction('insert','Insert after','plus')+
    menuAction('remove','Delete stripe','trash','danger',plan.stripes.length===1),'narrow');
  if(focused)$( $(focused).disabled?(focused==='earlier'?'later':'earlier'):focused ).focus({preventScroll:true});
  $('earlier').onclick=()=>{move(i,-1);actionsPanel(i-1,'earlier');showRow(i-1)};
  $('later').onclick=()=>{move(i,1);actionsPanel(i+1,'later');showRow(i+1)};
  $('duplicate').onclick=()=>{
    close();
    edit('duplicate stripe '+(i+1),p=>p.stripes.splice(i+1,0,{...s}),i+1,'more');
  };
  $('insert').onclick=()=>yarnPanel(i+1,true);
  $('remove').onclick=()=>{
    close();
    edit('delete stripe '+(i+1),p=>p.stripes.splice(i,1),Math.min(i,plan.stripes.length-2),'more');
  };
}
function yarnPanel(i,add=false){
  const stripe=add?{yarn:null,ends:4}:plan.stripes[i];
  panel((add?'Add stripe ':'Yarn for stripe ')+(i+1),
    (add?'<label class="newEnds">Ends <input type="text" inputmode="numeric" id="newEnds" value="4"></label>':'')+
    '<div class="hint"><span>Yarn lot</span><span>In stock</span><span>After change</span></div>'+
    '<div id="choices">'+[...cones.values()].map(c=>'<button data-code="'+c.code+'" class="choice" aria-pressed="'+(c.code===stripe.yarn)+'">'+yarn(c.code)+'<span>'+metres(c.cm)+' m</span><span></span></button>').join('')+'</div>'+
    '<div id="chooseError" role="alert"></div>');
  function forecast(){
    const n=add?parseNumber($('newEnds').value):stripe.ends;
    $('chooseError').textContent=n?'':'Enter a positive whole number of ends.';
    for(const btn of $('choices').children){
      const code=btn.dataset.code,c=cones.get(code);
      const orig=metrics.used.find(s=>s.code===code)?.pull||0;
      const balance=c.cm-orig-(code===stripe.yarn?0:n*plan.repeat*metrics.per);
      btn.disabled=!n;
      btn.lastChild.className=balance<0?'deficit':'';
      btn.lastChild.textContent=n?metres(Math.abs(balance))+' m '+(balance<0?'short':'left'):'—';
    }
  }
  if(add){
    $('newEnds').onfocus=e=>e.target.select();
    $('newEnds').oninput=forecast;
  }
  forecast();
  $('choices').onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn||btn.disabled)return;
    const code=btn.dataset.code;
    const ends=add?parseNumber($('newEnds').value):stripe.ends;
    close();
    edit((add?'add stripe ':'change yarn on stripe ')+(i+1),p=>p.stripes.splice(i,add?0:1,{yarn:code,ends}),i,'pick');
  };
}
function finishCard(p){
  db.cards.push(card(p));
  close();
  selectPlan(db.cards.length-1);
  $('plans').focus();
}
function settings(mode='edit'){
  const initial=mode==='new'?{...defaults[0],name:'',repeat:1,pieces:1,stripes:[{yarn:'C01',ends:12}]}:
    mode==='copy'?{...plan,name:plan.name+' copy'}:plan;
  panel(mode==='edit'?'Plan settings':mode==='copy'?'Duplicate plan':'New plan',
    '<form id="settings"><label class="name">Plan name<input id="name" name="name" value="'+escapeText(initial.name)+'" required></label>'+
    '<div class="fields">'+fields.map(([key,label,unit,type])=>'<label>'+label+(unit?' <small>('+unit+')</small>':'')+
    '<input name="'+key+'" inputmode="'+(type==='count'?'numeric':'decimal')+'" value="'+initial[key]+'" required></label>').join('')+'</div>'+
    '<div id="outcome" role="status"></div><div class="submit"><button type="button" class="bordered" id="cancel">Cancel</button><button type="submit" class="primary">'+(mode==='edit'?'Apply changes':'Create plan')+'</button></div></form>');
  const form=$('settings');
  function readFields(){
    let data={...initial,name:$('name').value};
    if(!data.name.trim())throw Error('Enter a plan name.');
    for(const [k,label,,type] of fields){
      const n=parseNumber(form.elements.namedItem(k).value,type);
      if(!Number.isFinite(n))throw Error(label+' must be '+(type==='count'?'a positive whole number.':type==='positive'?'greater than zero.':'zero or more.'));
      data[k]=n;
    }
    return readCard(data);
  }
  function showImpact(){
    try{
      const next=readFields(),m=measure(next);
      $('outcome').className='';
      $('outcome').innerHTML=widthText(m.width)+' cm · '+m.ends+' ends · '+m.per+' cm / end'+
        '<br>'+(m.short.length?'<span class="deficit">'+m.short.map(s=>s.code+' short '+metres(-s.balance)+' m').join(', ')+'</span>':'All yarn in stock');
      return next;
    }catch(err){$('outcome').className='deficit';$('outcome').textContent=err.message}
  }
  if(mode!=='new')showImpact();
  $('cancel').onclick=close;
  form.oninput=showImpact;
  form.onsubmit=e=>{
    e.preventDefault();
    const data=showImpact();
    if(!data)return;
    if(mode==='edit'){close();edit('plan settings',p=>Object.assign(p,data))}
    else finishCard(data);
  };
}
$('setup').onclick=$('config').onclick=()=>settings();
function plans(error=''){
  panel('Plans',
    '<div class="planActions"><button id="new" class="primary">'+icon('plus')+'New plan</button>'+
    '<button id="import" class="bordered">'+icon('import')+'Import JSON</button></div>'+
    '<div role="alert" class="deficit">'+escapeText(error)+'</div>'+
    '<div id="library">'+db.cards.map(({p},i)=>{
      const m=measure(p);
      return '<button data-record="'+i+'" aria-pressed="'+(db.index===i)+'"><span class="mini" aria-hidden="true">'+p.stripes.map(s=>'<i style="flex:'+s.ends+';background:'+cones.get(s.yarn).hex+'"></i>').join('')+'</span><span><b>'+escapeText(p.name)+'</b><small>'+widthText(m.width)+' cm · '+m.ends+' ends · '+p.pieces+(p.pieces===1?' piece':' pieces')+'</small></span>'+(db.index===i?icon('check'):'')+'</button>';
    }).join('')+'</div>'+
    menuAction('copy','Duplicate current plan','copy')+
    '<span class="saveState">'+($('warning').hidden?'Saved locally on this device':'Local save unavailable')+'</span>');
  $('new').onclick=()=>settings('new');
  $('copy').onclick=()=>settings('copy');
  $('import').onclick=()=>$('file').click();
  $('library').onclick=e=>{
    const record=e.target.closest('button');
    if(record){close();selectPlan(Number(record.dataset.record))}
  };
}
$('plans').onclick=()=>plans();
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if(!file)return;
  $('file').value='';
  try{
    const obj=readCard(JSON.parse(await file.text()));
    finishCard(obj);
  }catch(err){plans(err.name==='SyntaxError'?'Invalid JSON. Choose a reed-warp/1 file.':err.message)}
};
function winding(){
  const {unit,ends,positions,per,width,total}=metrics;
  const batch=plan.repeat;
  const seq=plan.stripes.map(({ends:count,yarn:code},i)=>{
    const first=positions[i]+1,last=positions[i]+count;
    return '<tr><td>'+(i+1)+'</td><th scope="row">'+yarn(code)+'</th><td>'+count+'</td><td>'+(first===last?first:first+'–'+last)+'</td></tr>';
  }).join('');
  const all=batch<=32?Array.from({length:batch},(_,i)=>'<span>□ '+(i+1)+' · '+(i*unit+1)+'–'+((i+1)*unit)+'</span>').join(''):'Each pass covers '+unit+' ends. Last pass · '+(ends-unit+1)+'–'+ends;
  return '<div class="paper"><h1>'+escapeText(plan.name)+'</h1><div class="paperMetrics"><b>'+widthText(width)+' cm wide</b><b>'+plan.endsPerCm+' ends/cm</b><b>'+ends+' ends</b><b>'+per+' cm per end</b></div>'+
    '<p>'+plan.pieces+' × '+plan.clothCm+' cm cloth · '+plan.takeUpPct+'% take-up · '+plan.gapCm+' cm gap · '+plan.loomCm+' cm loom waste</p>'+
    '<h2>Wind left to right · '+batch+(batch===1?' pass':' passes')+'</h2>'+
    '<p>Wind all '+plan.stripes.length+' rows in order for each pass. '+unit+' ends × '+batch+' = '+ends+' ends.</p>'+
    '<table class="winding"><thead><tr><th>No.</th><th>Yarn</th><th>Ends</th><th>In pass</th></tr></thead><tbody>'+seq+'</tbody></table>'+
    '<div class="passes">'+all+'</div><h2>Yarn to pull · '+metres(total)+' m</h2>'+stockTable()+'</div>';
}
function sheet(){
  panel('Winding sheet','<button class="primary" id="printAction">'+icon('print')+'Print / Save PDF</button>'+winding(),'wide');
  $('printAction').onclick=()=>window.print();
}
window.addEventListener('beforeprint',()=>{$('print').innerHTML='<p>Reed &nbsp; / &nbsp; Winding sheet</p>'+winding()});
function download(){
  const l=document.createElement('a');
  l.href=URL.createObjectURL(new Blob([JSON.stringify(plan,null,2)+'\n'],{type:'application/json'}));
  l.download=plan.name.replace(/[\\/:*?"<>|]/g,'-')+'.json';
  l.click();setTimeout(()=>URL.revokeObjectURL(l.href),30000);
}
$('export').onclick=download;
$('sheet').onclick=sheet;
$('share').onclick=()=>{
  panel('Share plan',menuAction('download','Export JSON','download')+menuAction('winding','Winding sheet','paper')+menuAction('load','Import JSON','import'),'narrow');
  $('download').onclick=download;$('winding').onclick=sheet;
  $('load').onclick=()=>$('file').click();
};
selectPlan(db.index);
const pin=new ResizeObserver(()=>{
  const top=document.querySelector('header').offsetHeight;
  const warp=document.querySelector('.result').offsetHeight;
  const nav=document.querySelector('nav').offsetHeight;
  const root=document.documentElement;
  root.style.setProperty('--header',top+'px');
  root.style.setProperty('--swatch',warp+'px');
  root.style.setProperty('--nav',nav+'px');
  document.body.classList.toggle('unpinned',top+warp+nav>window.innerHeight*.55);
});
for(const el of document.querySelectorAll('header,.result,nav,body'))pin.observe(el);
