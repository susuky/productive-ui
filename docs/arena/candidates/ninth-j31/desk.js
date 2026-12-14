'use strict';
const $=id=>document.getElementById(id);
const paths={
  pen:'M14 5l5 5 M3 21l5-1L21 7a2 2 0 000-3l-1-1a2 2 0 00-3 0L4 16z',
  down:'M6 9l6 6 6-6',up:'M6 15l6-6 6 6',back:'M20 12H4m7-7l-7 7 7 7',
  undo:'M9 4L3 10l6 6M3 10h11a6 6 0 016 6v3',
  redo:'M15 4l6 6-6 6m6-6H10a6 6 0 00-6 6v3',
  upload:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
  download:'M12 3v12m-5-5 5 5 5-5M4 14v6h16v-6',
  printer:'M7 8V3h10v5M7 17H3V8h18v9h-4M7 14h10v7H7zM17 11h1',
  more:'M4 12a1 1 0 102 0 1 1 0 00-2 0M11 12a1 1 0 102 0 1 1 0 00-2 0M18 12a1 1 0 102 0 1 1 0 00-2 0',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M18 6L6 18',
  check:'M5 12l5 5L20 7', duplicate:'M8 8h12v13H8zM4 16V3h12',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  addBelow:'M3 4h18M3 9h18M7 17h10m-5-5v10',
  warn:'M12 3L2 21h20zM12 10v4m0 3v.25'
};
function icon(name){
 return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const fields=[
  ['endsPerCm','Sett','ends/cm'],
  ['pieces','Pieces',''],
  ['clothCm','Cloth per piece','cm'],
  ['takeUpPct','Take-up','%'],
  ['gapCm','Gap between pieces','cm'],
  ['loomCm','Loom waste','cm']
];
const nonNegative=['takeUpPct','gapCm','loomCm'];
const integers=['pieces','ends','repeat'];
const validNumber=(field,n)=>Number.isFinite(n)&&(nonNegative.includes(field)?n>=0:n>0)&&(!integers.includes(field)||Number.isSafeInteger(n));
const illegal=field=>nonNegative.includes(field)?'Enter zero or more.':integers.includes(field)?'Enter a whole number above zero.':'Enter a number above zero.';
const storageKey='reed-plans:'+location.pathname.replace(/index\.html$/,'');
let yarns,desk,committedEdit=null,highlight=-1,tipTimer;
const record=()=>desk.plans[desk.active];
const plan=()=>record().versions[record().at];
const asRecord=p=>({at:0,versions:[p]});
const metres=cm=>(cm/100).toFixed(2);
const display=n=>Number(n.toFixed(3)).toString();
const swatch=y=>'<span class="swatch" style="background-color:'+y.hex+'"></span>';
const metric=(id,value,unit='')=>$(id).innerHTML=value+'<small> '+unit+'</small>';
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function tip(text){
 clearTimeout(tipTimer);$('message').textContent=text;$('message').hidden=false;
 tipTimer=setTimeout(()=>$('message').hidden=true,3400);
}
function validate(p){
 if(p?.schema!=='reed-warp/1')throw Error('Choose a reed-warp/1 JSON plan.');
 if(typeof p.name!=='string'||!p.name.trim())throw Error('Give the plan a name.');
 const result={schema:p.schema,name:p.name};
 for(const [field,label] of [...fields,['repeat','Repeat']]){
   if(!validNumber(field,p[field]))throw Error(label+'. '+illegal(field));
   result[field]=p[field];
 }
 if(!Array.isArray(p.stripes)||!p.stripes.length)throw Error('Add at least one stripe.');
 result.stripes=p.stripes.map((s,index)=>{
  if(typeof s?.yarn!=='string'||!Object.hasOwn(yarns,s.yarn))throw Error('Stripe '+(index+1)+' has an unknown yarn code'+(typeof s?.yarn==='string'?' “'+s.yarn+'”':'')+'.');
  if(!validNumber('ends',s.ends))throw Error('Stripe '+(index+1)+' needs a whole number of ends above zero.');
  return {yarn:s.yarn,ends:s.ends};
 });
 return result;
}
// Represent the inputs as integer multiples of a common decimal unit.
// This keeps exact centimetre boundaries intact before the one ceiling.
function lengthPerEnd(p){
 const terms=[p.clothCm,p.takeUpPct,p.gapCm,p.loomCm].map(x=>{
   const [num,exp]=String(x).split('e');
   return [BigInt(num.replace('.','')),(num.split('.')[1]?.length||0)-Number(exp||0)];
 });
 const digits=Math.max(0,...terms.map(t=>t[1])),unit=10n**BigInt(digits);
 const [cloth,takeup,gap,loom]=terms.map(([n,d])=>n*10n**BigInt(digits-d));
 const pieces=BigInt(p.pieces);
 const sum=cloth*pieces*(100n*unit+takeup)+(gap*(pieces-1n)+loom)*100n*unit;
 const denom=100n*unit*unit;
 return Number((sum+denom-1n)/denom);
}
function compute(p){
 const counts={},length=lengthPerEnd(p);let single=0;
 for(const stripe of p.stripes){
  single+=stripe.ends;
  counts[stripe.yarn]=(counts[stripe.yarn]||0)+stripe.ends*p.repeat;
 }
 const total=single*p.repeat,width=total/p.endsPerCm;
 const rows=[...new Set([...Object.keys(counts),...Object.keys(yarns)])].map(code=>{
   const y=yarns[code],ends=counts[code]||0,need=ends*length;
   return {...y,ends,need,left:y.available-need};
 });
 return {single,total,width,length,rows,short:rows.filter(y=>y.left<0).length};
}

function save(){
 let state='Saved locally';
 try{localStorage.setItem(storageKey,JSON.stringify(desk))}catch{state='Changes unsaved'}
 $('saved').textContent=state;
 if(state==='Changes unsaved')tip('Local storage full or disabled. Export JSON to keep this plan.');
}
function storeChange(change,edit=null){
 const r=record(),next=structuredClone(plan());
 change(next);
 if(edit&&committedEdit===edit)r.versions[r.at]=next;
 else{
   r.versions.splice(r.at+1);
   r.versions.push(next);
   if(r.versions.length>100)r.versions.shift();
   r.at=r.versions.length-1;
 }
 committedEdit=edit;
 save();
}
function undo(delta){
 const r=record();
 if(r.at+delta<0||r.at+delta>=r.versions.length)return;
 committedEdit=null;r.at+=delta;save();render();
}
function switchTo(index){
 desk.active=index;committedEdit=null;highlight=-1;
 $('modal').close();save();tab('stripes');render();window.scrollTo(0,0);
}
function addPlan(p){
 desk.plans.push(asRecord(p));switchTo(desk.plans.length-1);
}

async function load(){
 const [csv,first,second]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(async name=>{
  const response=await fetch('records/'+name);
  return name.endsWith('json')?response.json():response.text();
 }));
 yarns=Object.fromEntries(csv.trim().split(/\r?\n/).slice(1).map(line=>{
  const [code,name,hex,stock]=line.split(',');
  return [code,{code,name,hex,available:Math.round(Number(stock)*100)}];
 }));
 try{desk=JSON.parse(localStorage.getItem(storageKey))}catch{}
 if(!desk)desk={active:0,plans:[asRecord(first),asRecord(second)]};
 save();render();
 new ResizeObserver(draw).observe($('cloth'));
}

function numberInput(field,value,label,index=-1){
 const whole=integers.includes(field);
 return '<input'+(index<0?' id="'+field+'"':'')+' type="text" inputmode="'+(whole?'numeric':'decimal')+'" autocomplete="off" spellcheck="false" value="'+value+'" data-field="'+field+'" data-index="'+index+'" aria-label="'+label+'">';
}
function stepper(field,value,label,index=-1){
 return '<div class="stepper"><button class="icon" title="Decrease '+label+'" aria-label="Decrease '+label+'" data-step="-1" '+(value===1?'disabled':'')+'>'+icon('minus')+'</button>'+
 numberInput(field,value,label,index)+'<button class="icon" title="Increase '+label+'" aria-label="Increase '+label+'" data-step="1">'+icon('plus')+'</button></div>';
}
function stripeRow(s,index){
 const n=index+1,y=yarns[s.yarn],len=plan().stripes.length;
 const control=(action,title,svg,disabled=false)=>'<button class="icon '+action+'" title="'+title+'" aria-label="'+title+'" data-action="'+action+'" '+(disabled?'disabled':'')+'>'+icon(svg)+'</button>';
 return '<div class="stripeRow stripe" data-row="'+index+'">'+
 '<span class="index">'+n+'</span><div class="yarn">'+swatch(y)+'<span class="lot"><b class="long">'+y.name+'</b> '+y.code+'</span>'+icon('down')+
 '<select aria-label="Stripe '+n+' yarn" title="'+y.name+' · '+y.code+'">'+
 Object.values(yarns).map(opt=>'<option value="'+opt.code+'" '+(s.yarn===opt.code?'selected':'')+'>'+opt.name+' · '+opt.code+'</option>').join('')+
 '</select></div>'+stepper('ends',s.ends,'Stripe '+n+' ends',index)+
 control('raise','Move stripe '+n+' up','up',index===0)+control('lower','Move stripe '+n+' down','down',n===len)+
 control('duplicate','Duplicate stripe '+n,'duplicate')+control('remove','Delete stripe '+n,'trash',len===1)+
 control('options','Stripe '+n+' actions','more')+'</div>';
}
function render(){
 const p=plan();
 $('currentName').textContent=p.name;
 document.title=p.name+' · Reed warp planner';
 $('plans').setAttribute('aria-label','Open plans, current plan '+p.name);
 $('repeatControl').innerHTML=stepper('repeat',p.repeat,'Repeat');
 $('fields').innerHTML=fields.map(([key,label,unit])=>'<label><span>'+label+'</span><span class="quantity">'+numberInput(key,p[key],label+(unit?' ('+unit+')':''))+(unit?'<span>'+unit+'</span>':'')+'</span></label>').join('');
 renderStripes();
}
function renderStripes(){
 $('stripeList').innerHTML=plan().stripes.map(stripeRow).join('');
 refresh();
}
function refresh(){
 const p=plan(),c=compute(p);
 $('undo').disabled=record().at===0;
 $('redo').disabled=record().at===record().versions.length-1;
 metric('width',display(c.width),'cm');
 metric('ends',c.total);
 metric('length',c.length,'cm');
 metric('total',metres(c.total*c.length),'m');
 $('repeatSummary').textContent=c.single+' '+(c.single===1?'end':'ends')+' × '+p.repeat+' '+(p.repeat===1?'repeat':'repeats')+' = '+c.total+' '+(c.total===1?'end':'ends');
 $('allowance').innerHTML='<span>Length per end</span><b>'+metres(c.length)+' m</b>';
 $('warnings').textContent=c.short||'';
 $('shortage').className=c.short?'short':'';
 $('shortage').innerHTML=c.short?icon('warn')+c.short+' short':icon('check')+'In stock';
 $('stockList').innerHTML=c.rows.map(y=>'<tr class="'+(y.left<0?'deficit':y.need?'':'unused')+'">'+
 '<th scope="row"><span class="yarnStock">'+swatch(y)+'<span><b>'+y.name+'</b><span class="code"> '+y.code+'</span></span></span></th>'+
 '<td>'+(y.need?metres(y.need):'—')+'</td><td>'+metres(y.available)+'</td><td>'+
 (y.left<0?'<strong>'+metres(-y.left)+' <span>short</span></strong>':metres(y.left))+'</td></tr>').join('');
 draw();
}
function tab(name){
 document.querySelectorAll('[data-tab]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.tab===name));
 document.querySelectorAll('.panel').forEach(section=>section.classList.toggle('active',section.id===name));
}
document.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>{
 tab(button.dataset.tab);
 window.scrollTo(0,0);
});
function selectStripe(index){
 highlight=index;
 document.querySelectorAll('.stripe').forEach((el,i)=>el.classList.toggle('selected',i===index));
 drawSelection(index);
}
function focusRow(index,target){
 const row=$('stripeList').children[index];
 if(!row)return;
 selectStripe(index);
 const el=row.querySelector(target);
 if(el&&!el.disabled)el.focus({preventScroll:true});
 else row.querySelector('select').focus({preventScroll:true});
 row.scrollIntoView({block:'nearest'});
 if(el?.tagName==='INPUT')el.select();
}
function stripeAction(action,index){
 const ss=plan().stripes;
 let next=index,focus='input';
 if(action==='options'){
    const y=yarns[ss[index].yarn];
    dialog('Stripe '+(index+1),'<div class="menu stripeMenu">'+
      '<div class="rowInfo">'+swatch(y)+y.name+' · '+y.code+'<span>'+ss[index].ends+' ends</span></div>'+
      '<button data-act="duplicate">'+icon('duplicate')+'Duplicate stripe</button>'+
      '<button data-act="insert">'+icon('addBelow')+'Insert below</button>'+
      '<button class="danger" data-act="remove" '+(ss.length===1?'disabled':'')+'>'+icon('trash')+'Delete stripe</button></div>');
    $('dialogBody').querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{$('modal').close();stripeAction(b.dataset.act,index)});
    return;
 }
 if(action==='raise'||action==='lower'){
    next+=action==='raise'?-1:1;
    if(next<0||next>=ss.length)return;
    storeChange(({stripes})=>stripes.splice(next,0,...stripes.splice(index,1)));
    focus='.'+action;
 }else if(action==='remove'){
    if(ss.length<=1)return;
    storeChange(({stripes})=>stripes.splice(index,1));next=Math.min(index,ss.length-2);
    focus='select';
 }else if(action==='duplicate'){
    storeChange(({stripes})=>stripes.splice(index+1,0,{...stripes[index]}));next++;
 }else if(action==='insert'||action==='add'){
    const yarn=Object.keys(yarns).find(code=>code!==ss[index]?.yarn);
    storeChange(({stripes})=>stripes.splice(index+1,0,{yarn,ends:1}));next++;
    focus='select';
 }else return;
 renderStripes();focusRow(next,focus);
}
$('add').onclick=()=>stripeAction('add',plan().stripes.length-1);
$('stripeList').addEventListener('click',e=>{
 const row=e.target.closest('.stripe');if(!row)return;
 const index=Number(row.dataset.row);
 selectStripe(index);
 const button=e.target.closest('[data-action]');
 if(button)stripeAction(button.dataset.action,index);
});
$('stripeList').addEventListener('focusin',e=>selectStripe(Number(e.target.closest('.stripe').dataset.row)));
$('stripeList').addEventListener('change',e=>{
 if(e.target.tagName!=='SELECT')return;
 const index=Number(e.target.closest('.stripe').dataset.row);
 const yarn=e.target.value;if(yarn===plan().stripes[index].yarn)return;
 storeChange(p=>p.stripes[index].yarn=yarn);
 const y=yarns[yarn],container=e.target.parentElement;
 container.querySelector('.swatch').style.backgroundColor=y.hex;
 container.querySelector('.lot').innerHTML='<b class="long">'+y.name+'</b> '+y.code;
 e.target.title=y.name+' · '+y.code;
 refresh();
});
function currentValue(input){
 const {field,index}=input.dataset;
 return field==='ends'?plan().stripes[index].ends:plan()[field];
}
function updateValue(input,n,edit){
 const {field,index}=input.dataset;
 if(currentValue(input)===n)return;
 storeChange(p=>{
  if(field==='ends')p.stripes[index].ends=n;
  else p[field]=n;
 },edit);
 if(input.parentElement.classList.contains('stepper'))input.previousElementSibling.disabled=n===1;
 refresh();
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-step]');if(!button)return;
 const input=button.parentElement.querySelector('input');
 const n=currentValue(input)+Number(button.dataset.step);
 if(validNumber(input.dataset.field,n)){
   input.value=n;input.setCustomValidity('');input.removeAttribute('aria-invalid');updateValue(input,n);
 }
});
document.addEventListener('input',e=>{
 const input=e.target;if(!input.dataset.field)return;
 $('message').hidden=true;
 const field=input.dataset.field,n=Number(input.value);
 const ok=/^(?:\d+\.?\d*|\.\d+)$/.test(input.value.trim())&&validNumber(field,n);
 input.setAttribute('aria-invalid',!ok);
 input.setCustomValidity(ok?'':illegal(field));
 if(ok)updateValue(input,n,input);
 else if(committedEdit===input)cancelEdit(input);
});
function cancelEdit(input){
 const r=record();
 r.versions.splice(r.at,1);
 r.at--;committedEdit=null;
 if(input.parentElement.classList.contains('stepper'))input.previousElementSibling.disabled=currentValue(input)===1;
 save();refresh();
}
document.addEventListener('focusout',e=>{
 const input=e.target;if(!input.dataset.field)return;
 committedEdit=null;
 const previous=currentValue(input);
 if(!input.validity.valid)tip(illegal(input.dataset.field)+' Kept '+previous+'.');
 input.value=previous;
 input.setCustomValidity('');input.removeAttribute('aria-invalid');
});
document.addEventListener('keydown',e=>{
 if($('modal').open||$('paper').open)return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();undo(e.shiftKey||e.key.toLowerCase()==='y'?1:-1);return;
 }
 const input=e.target;if(!input.dataset.field)return;
 if(e.key==='Enter'){e.preventDefault();input.blur()}
 if(e.key==='Escape'){
   if(committedEdit===input)cancelEdit(input);
   input.setCustomValidity('');input.blur();
 }
 if(['ArrowUp','ArrowDown'].includes(e.key)&&integers.includes(input.dataset.field)){
    e.preventDefault();
    const button=input.parentElement.querySelector('[data-step="'+(e.key==='ArrowUp'?'1':'-1')+'"]');
    button?.click();
 }
});
$('undo').onclick=()=>undo(-1);
$('redo').onclick=()=>undo(1);

function dialog(heading,html){
 $('heading').textContent=heading;
 $('dialogBody').innerHTML=html;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;
}
$('close').onclick=()=>$('modal').close();
function named(action){
 const rename=action==='rename';
 const defaultName=rename?plan().name:'Untitled warp';
 dialog(rename?'Rename plan':'New plan',
   '<form id="nameForm"><label for="newName">Plan name</label><input id="newName" required autocomplete="off">'+
   '<button type="submit" class="primary">'+(rename?'Save name':'Create plan')+'</button></form>');
 const name=$('newName');
 name.value=defaultName;name.focus();name.select();
 name.oninput=()=>name.setCustomValidity('');
 $('nameForm').onsubmit=e=>{
  e.preventDefault();
  if(!name.value.trim()){name.setCustomValidity('Enter a plan name.');name.reportValidity();return}
  const value=name.value.trim();
  if(rename){
   if(plan().name!==value)storeChange(p=>p.name=value);
   $('modal').close();render();
  }else{
   addPlan({schema:'reed-warp/1',name:value,endsPerCm:8,clothCm:100,pieces:1,gapCm:0,loomCm:50,takeUpPct:5,repeat:1,stripes:[{yarn:'C01',ends:1}]});
  }
 };
}
const menuButton=(id,svg,text)=>'<button id="'+id+'">'+icon(svg)+text+'</button>';
function plans(){
 dialog('Plans','<div class="planList">'+desk.plans.map((r,i)=>{
   const p=r.versions[r.at],c=compute(p);
   const colors=p.stripes.map(s=>'<span style="background:'+yarns[s.yarn].hex+';flex:'+s.ends+'"></span>').join('');
   return '<button data-plan="'+i+'" class="'+(i===desk.active?'current':'')+'"><span class="mini">'+colors+'</span>'+
      '<span class="planName"><b>'+escapeText(p.name)+'</b><small>'+c.total+' ends · '+display(c.width)+' cm</small></span>'+(i===desk.active?icon('check'):'')+'</button>';
 }).join('')+'</div><div class="menu">'+menuButton('new','plus','New plan')+menuButton('import','upload','Import JSON')+menuButton('export','download','Export JSON')+menuButton('editName','pen','Rename plan')+'</div>');
 $('dialogBody').querySelectorAll('[data-plan]').forEach(el=>el.onclick=()=>switchTo(Number(el.dataset.plan)));
 bindMenu();
}
function actions(){
 dialog('Plan actions','<div class="menu">'+menuButton('editName','pen','Rename plan')+menuButton('switch','down','Open plans')+menuButton('new','plus','New plan')+menuButton('import','upload','Import JSON')+menuButton('export','download','Export JSON')+menuButton('viewSheet','printer','Winding sheet')+'</div>');
 $('switch').onclick=plans;
 $('viewSheet').onclick=()=>{$('modal').close();showSheet()};
 bindMenu();
}
function bindMenu(){
 $('new').onclick=()=>named('new');
 $('editName').onclick=()=>named('rename');
 $('import').onclick=()=>$('file').click();
 $('export').onclick=download;
}
$('plans').onclick=plans;
$('actions').onclick=actions;
$('rename').onclick=()=>named('rename');
function download(){
 $('modal').close();
 const blob=new Blob([JSON.stringify(plan(),null,2)+'\n'],{type:'application/json'});
 const a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download=plan().name.replace(/[\\/:*?"<>|]/g,'-')+'.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
document.querySelectorAll('[data-upload]').forEach(button=>button.onclick=()=>$('file').click());
document.querySelectorAll('[data-download]').forEach(button=>button.onclick=download);
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';
 try{
    const data=validate(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
    addPlan(data);tip('Imported as a new plan.');
 }catch(error){
    const text=error instanceof SyntaxError?'This file contains invalid JSON.':error.message;
    dialog('Couldn’t import plan','<div class="importError"><p>'+escapeText(text)+'</p><button id="again" class="primary">Choose another file</button></div>');
    $('again').onclick=()=>$('file').click();
 }
};

// The horizontal scale is proportional to end counts. The texture simulates
// alternating over/under picks at the available screen resolution.
function stripeAt(x,p,single){
 const cycle=(x*p.repeat)%1;
 const end=Math.min(single-1,Math.floor(cycle*single));
 let total=0;
 for(let i=0;i<p.stripes.length;i++){
  total+=p.stripes[i].ends;if(total>end)return i;
 }
 return p.stripes.length-1;
}
function draw(){
 const p=plan(),c=compute(p),canvas=$('cloth'),dpr=window.devicePixelRatio||1;
 const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
 if(!w||!h)return;
 const ctx=canvas.getContext('2d');
 canvas.width=$('guides').width=w;
 canvas.height=$('guides').height=h;
 const rgb=p.stripes.map(({yarn})=>yarns[yarn].hex.match(/[a-f\d]{2}/gi).map(ch=>parseInt(ch,16)));
 const pixels=ctx.createImageData(w,h),arr=pixels.data;
 const thread=w/c.total;
 const visible=thread<2*dpr?2*dpr:thread/Math.ceil(thread/(7*dpr));
 const pick=Math.min(3.8*dpr,visible*.87);
 const threadLight=[],picks=[];
 for(let y=0;y<h;y++){
  const pos=(y+.5)/pick;
  picks[y]=[Math.floor(pos)%2,Math.sin(Math.PI*(pos%1)),Math.random()*.04-.02];
 }
 for(let x=0;x<w;x++){
  const [r,g,b]=rgb[stripeAt((x+.5)/w,p,c.single)];
  const pos=(x+.5)/visible,col=Math.floor(pos);
  const glow=Math.sin(Math.PI*(pos%1)),edge=Math.cos(Math.PI*(pos%1));
  if(!threadLight[col])threadLight[col]=Math.random()*.06-.03;
  for(let y=0;y<h;y++){
    const [row,shine,flax]=picks[y],over=col%2===row;
    const light=threadLight[col]+flax+(Math.random()-.5)*.115;
    const depth=over?.68+.29*glow+.085*shine+.05*edge:.70+.19*shine+.105*glow;
    const reflection=over?16*glow+9*edge:23*shine;
    const k=(y*w+x)*4;
    arr[k]=r*(depth+light)+reflection;
    arr[k+1]=g*(depth+light)+reflection*.96;
    arr[k+2]=b*(depth+light)+reflection*.92;
    arr[k+3]=255;
  }
 }
 ctx.putImageData(pixels,0,0);
 const scale=$('scale');
 const maxLabels=Math.max(2,Math.floor(canvas.clientWidth/70));
 const divisions=p.repeat<=maxLabels?p.repeat:maxLabels;
 const steps=divisions===1?Math.min(maxLabels,4):divisions;
 let ticks='';
 for(let i=0;i<=steps;i++){
   ticks+='<span style="left:'+i*100/steps+'%">'+display(i*c.width/steps)+(i===steps?' cm':'')+'</span>';
 }
 scale.innerHTML=ticks;
 canvas.setAttribute('aria-label',p.stripes.map(s=>s.yarn+' '+s.ends+' ends').join(', ')+'. Repeat '+p.repeat+' times from the left.');
 selectStripe(highlight);
}
function drawSelection(index){
 const canvas=$('guides'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 const p=plan();
 if(!p.stripes[index])return;
 const c=compute(p),step=w/p.repeat;
 const start=p.stripes.slice(0,index).reduce((n,s)=>n+s.ends,0)*w/c.total;
 const band=p.stripes[index].ends*w/c.total;
 if(step<2)return;
 const dpr=window.devicePixelRatio||1;
 for(let n=0;n<p.repeat;n++){
   const x=start+n*step;
   ctx.fillStyle='rgba(12,29,22,.76)';ctx.fillRect(x,0,band,4*dpr);ctx.fillRect(x,h-4*dpr,band,4*dpr);
   ctx.strokeStyle='#fffefa';ctx.lineWidth=Math.min(band/2,1.75*dpr);
   ctx.strokeRect(x+ctx.lineWidth/2,1.5*dpr,band-ctx.lineWidth,h-3*dpr);
 }
}
function picked(e){
 const box=$('cloth').getBoundingClientRect(),p=plan();
 return stripeAt(Math.min(.99999999,Math.max(0,(e.clientX-box.left)/box.width)),p,compute(p).single);
}
$('cloth').onpointermove=e=>{
 if(e.pointerType!=='mouse')return;
 const index=picked(e),s=plan().stripes[index];
 $('cloth').title='Stripe '+(index+1)+' · '+yarns[s.yarn].name+' '+s.yarn+' · '+s.ends+' ends';
 drawSelection(index);
};
$('cloth').onpointerleave=()=>drawSelection(highlight);
$('cloth').onclick=e=>{
 const index=picked(e);
 tab('stripes');
 selectStripe(index);
 $('stripeList').children[index].scrollIntoView({block:'nearest'});
};
$('stripeList').onpointerover=e=>{
 const row=e.target.closest('.stripe');if(row&&e.pointerType==='mouse')drawSelection(Number(row.dataset.row));
};
$('stripeList').onpointerleave=()=>drawSelection(highlight);

function buildSheet(){
 const p=plan(),c=compute(p);
 const measure=(label,value)=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
 const rows=(titles,data)=>'<table><thead><tr>'+titles.map(title=>'<th scope="col">'+title+'</th>').join('')+'</tr></thead><tbody>'+data.join('')+'</tbody></table>';
 const yarnName=y=>'<span class="yarnStock">'+swatch(y)+'<span><b>'+y.name+'</b> <span class="code">'+y.code+'</span></span></span>';
 let end=0;
 $('printContent').innerHTML='<div class="kicker">Reed · Winding sheet</div><h1>'+escapeText(p.name)+'</h1>'+
    '<dl>'+measure('Width',display(c.width)+' cm')+measure('Sett',p.endsPerCm+' ends/cm')+measure('Ends',c.total)+measure('Per end',c.length+' cm')+'</dl>'+
    '<p>'+p.pieces+' × '+p.clothCm+' cm cloth, '+p.takeUpPct+'% take-up, '+Math.max(p.pieces-1,0)+' × '+p.gapCm+' cm gaps, '+p.loomCm+' cm loom waste</p>'+
    '<h2>Winding order · '+p.repeat+' '+(p.repeat===1?'repeat':'repeats')+'</h2><p>Start at the left. Wind these '+c.single+' '+(c.single===1?'end':'ends')+(p.repeat===1?' once.':' '+p.repeat+' times in all.')+'</p>'+
    rows(['Stripe','Yarn · Lot','Ends','End range¹'],p.stripes.map((s,i)=>{
     const start=end+1;end+=s.ends;
     return '<tr><td>'+(i+1)+'</td><th scope="row">'+yarnName(yarns[s.yarn])+'</th><td>'+s.ends+'</td><td>'+(start===end?start:start+'–'+end)+'</td></tr>';
    }))+'<p class="footnote">¹ End numbers restart at 1 for each repeat.</p>'+
    '<h2>Yarn to pull · '+metres(c.total*c.length)+' m</h2>'+
    rows(['Yarn · Lot','Ends','Pull (m)','Stock (m)','Short (m)'],c.rows.filter(y=>y.need).map(y=>
     '<tr class="'+(y.left<0?'deficit':'')+'"><th scope="row">'+yarnName(y)+'</th><td>'+y.ends+'</td><td>'+metres(y.need)+'</td><td>'+metres(y.available)+'</td><td>'+(y.left<0?'<strong>'+metres(-y.left)+'</strong>':'—')+'</td></tr>'));
}
function showSheet(){
 buildSheet();$('paper').showModal();$('paper').scrollTop=0;
}
$('sheet').onclick=showSheet;
$('back').onclick=()=>$('paper').close();
$('print').onclick=()=>window.print();
window.addEventListener('beforeprint',buildSheet);
load();

