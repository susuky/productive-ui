'use strict';
const $ = id => document.getElementById(id);
const icon = name => '<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
const escapeHTML = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
const key='weekend-meals:'+new URL('.',location.href).pathname;
let work = {recipes:[],plan:[],active:null};
let removed = null;
let showingSamples = false;
let noticeTimer;
let pendingWork;
const recipe = id => work.recipes.find(r=>r.id===id);
const serving = id => work.plan.find(p=>p.id===id);
const isText = s => typeof s==='string' && !!s.trim();
const positive = n => Number.isFinite(n) && n>0;
function validRecipe(r){
  return !!r && isText(r.id) && isText(r.title) && positive(r.servings) && Number.isInteger(r.servings)
    && Array.isArray(r.ingredients) && r.ingredients.every(i=>i && isText(i.itemId) && isText(i.name)
      && typeof i.variant==='string' && positive(i.quantity) && ['ml','g','個'].includes(i.unit));
}
function validWork(w){
  if (!w || !Array.isArray(w.recipes) || !w.recipes.every(validRecipe) || !Array.isArray(w.plan)) return false;
  const ids = new Set(w.recipes.map(r=>r.id));
  return ids.size===w.recipes.length && w.plan.every(p=>p && ids.has(p.id) && positive(p.servings))
      && new Set(w.plan.map(p=>p.id)).size===w.plan.length
      && (w.plan.length ? w.plan.some(p=>p.id===w.active) : w.active===null);
}
function notify(message,error=false){
  const bar=$('notice');
  bar.hidden=false;
  bar.className=error?'error':'';
  bar.textContent=message;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>bar.hidden=true,error?5400:2600);
}
function saved(){
  $('status').className='';
  $('status').innerHTML=icon('saved')+'已儲存於本機';
}
function save(){
  try {
    localStorage.setItem(key,JSON.stringify(work));
    saved();
  } catch {
    $('status').className='error';
    $('status').textContent='無法自動儲存，請匯出工作檔';
  }
}
function read(){
  try {
    const source = localStorage.getItem(key);
    if (!source) return;
    const stored = JSON.parse(source);
    if (!validWork(stored)) throw new Error();
    work=stored; saved();
  } catch {
    $('status').className='error';
    $('status').textContent='無法讀取本機資料';
  }
}
// Decimal display and CSV use the same amounts. Remove binary arithmetic tails.
function decimal(value){
  const [base,exp] = Number(value.toPrecision(15)).toString().split('e');
  if(!exp) return base;
  const digits=base.replace('.',''), point=Number(exp)+1;
  if(point<=0) return '0.'+'0'.repeat(-point)+digits;
  if(point>=digits.length) return digits.padEnd(point,'0');
  return digits.slice(0,point)+'.'+digits.slice(point);
}
function lines(p){
  const r=recipe(p.id);
  return r.ingredients.map(i=>({...i, quantity:i.quantity*p.servings/r.servings}));
}
function shopping(){
  const items = new Map();
  for(const dish of work.plan) for(const i of lines(dish)){
    const id = JSON.stringify([i.itemId,i.unit]);
    if(items.has(id)) items.get(id).quantity+=i.quantity;
    else items.set(id,i);
  }
  return [...items.values()];
}
function download(name,content,mime){
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
  a.href=url; a.download=name; document.body.append(a);
  a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function jsonFile(name,data){ download(name+'.json',JSON.stringify(data,null,2)+'\n','application/json'); }
function csvField(s){
  return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
}
function exportList(){
  const rows=shopping().map(i=>[i.itemId,i.name,i.variant,decimal(i.quantity),i.unit].map(csvField).join(','));
  download('購物清單.csv',['itemId,name,variant,quantity,unit',...rows,''].join('\r\n'),'text/csv');
}
function art(r){
  const ingredients = r.ingredients.map(i=>i.name).join(' ');
  const mushroom = /香菇|蕈|蘑菇/.test(ingredients);
  const veggie='<path d="M27 34Q8 30 15 15Q29 16 27 34M27 34Q23 13 41 11Q44 29 27 34" fill="#9bca71"/><path d="m21 23 6 10 9-14"/>';
  const cap='<g transform="translate(31 20) rotate(20)"><path d="M-3 1h6l1 11h-8Z" fill="#ffedc8"/><path d="M-11 2C-11-12 10-14 11 2Q0 6-11 2Z" fill="#bf7953"/><path d="m-3-4 6 4m-5 0 4-4" stroke="#ffdfa4" stroke-width="1.4"/></g>';
  const egg='<path d="M13 27q-3-7 4-9 5-9 13-3 11-4 12 6 8 6-2 11 0 8-10 6-7 6-12-2-8 0-5-9Z" fill="#ffffe9"/><circle cx="27" cy="26" r="7" fill="#ffbe36"/><path stroke="#fff6b6" d="M24 25q0-2 2-2"/>';
  const rice='<path d="M10 27q-1-10 6-10 2-7 10-5 6-5 11 3 9 0 8 12Z" fill="#fffcec"/><path d="M18 21h2m4-5 1 2m10 3 2 1" stroke="#bdad79"/>';
  const bowl='<path d="M8 27h40q-2 12-14 15v3H21v-3Q11 40 8 27Z" fill="#72a79a"/><path d="M15 31q3 6 8 7" stroke="#e9f5ce"/>';
  const soup='<ellipse cx="28" cy="26" rx="20" ry="9" fill="#ffdb83"/><path d="M8 26q1 14 14 17v2h12v-2q13-4 14-17Q28 40 8 26Z" fill="#ec8a60"/><path fill="#fffcdc" d="m12 23 9-5 6 5-1 5-8 2Zm17 5 8-3 5 3-9 3Z"/><path d="M19 12q-3-2 0-5m6 4q-3-2 0-5" stroke="#7c8868"/>';
  let food, paper;
  if(/湯|粥/.test(r.title)){paper='#fbebd8';food=(mushroom?cap:'')+soup}
  else if(/米|飯/.test(ingredients+r.title)){
    paper='#e1efdb';food=rice+(mushroom?cap:/蛋/.test(ingredients)?'<g transform="translate(3 2) scale(.82)">'+egg+'</g>':'')+bowl;
  } else if(/蛋/.test(ingredients+r.title)){
    paper='#fff1c7';food='<ellipse cx="28" cy="29" rx="22" ry="16" fill="#9ebdbc"/><ellipse cx="28" cy="28" rx="21" ry="15" fill="#fffbea"/>'+egg+(mushroom?'<g transform="translate(25 1) scale(.58)">'+cap+'</g>':'');
  } else {paper='#e5edcd';food=veggie+bowl}
  return '<svg class="dish" viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" rx="17" fill="'+paper+'"/><g fill="none" stroke="#254837" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+food+'</g></svg>';
}

// Recipe files remain unchanged. The plan references each recipe by id.
function quantity(i,dup=false){
  const label='<span class="ingredient">'+escapeHTML(i.name)+(i.variant?'<small>'+escapeHTML(i.variant)+'</small>':'')+
    (dup?'<small>'+escapeHTML(i.itemId)+'</small>':'')+'</span>';
  return label+'<span class="amount">'+decimal(i.quantity)+' <span>'+i.unit+'</span></span>';
}
function ingredientRows(items){
  return items.map(i=>'<div class="line">'+quantity(i)+'</div>').join('');
}
function downloadRecipe(r){
  return '<button class="plain" data-action="original" data-id="'+escapeHTML(r.id)+'" aria-label="下載'+escapeHTML(r.title)+'原食譜 JSON">'+icon('down')+'原食譜 JSON</button>';
}
function libraryRow(r,sample=false){
  const added=!!serving(r.id), here=work.active===r.id;
  const title=escapeHTML(r.title);
  const id=escapeHTML(r.id);
  const tag=sample?'sample':added?'activate':'add';
  const action=added?icon('check')+(here?'調整中':'已加入'):icon('plus')+'加入';
  return '<div class="book-row'+(here?' selected':'')+'">'+
    '<details><summary aria-label="查看'+title+'原食譜">'+art(r)+'<span><strong>'+title+'</strong>'+
    '<small>'+r.servings+' 份<span class="bullet">·</span>'+r.ingredients.length+' 項食材 '+icon('right')+'</small></span></summary>'+
    '<div class="preview">'+ingredientRows(r.ingredients)+downloadRecipe(r)+'</div></details>'+
    '<button class="add '+(added?'plain':'soft')+'" data-action="'+tag+'" data-id="'+id+'" aria-label="'+(added?'調整':'加入')+title+'">'+action+'</button></div>';
}
function drawBook(){
  const fresh=work.recipes.length===0;
  const more=samples.filter(s=>!recipe(s.id));
  const imports=fresh?'<button id="drop" data-action="import">'+icon('file')+'<span><span class="dragtext">拖曳 JSON 到這裡</span><span class="taptext">選擇食譜 JSON</span>，每個檔案一道菜</span></button>':
    work.recipes.map(r=>libraryRow(r)).join('');
  const demo=more.length ? '<details class="examples" '+(fresh||showingSamples?'open':'')+'><summary>範例食譜'+icon('right')+'</summary>'+
    more.map(r=>libraryRow(r,true)).join('')+'</details>':'';
  $('shelf').innerHTML=imports+demo;
  const demos=document.querySelector('.examples');
  if(demos) demos.ontoggle=()=>{if(demos.isConnected)showingSamples=demos.open};
}
function drawCart(){
  const rows=shopping();
  $('listCount').textContent=rows.length+' 項';
  $('csv').disabled=!rows.length;
  const previous=new Set(Array.isArray(work.purchased)?work.purchased:[]);
  const displayed=rows.map(i=>JSON.stringify([i.name,i.variant,i.unit]));
  $('cartRows').innerHTML=rows.map((i,index)=>{
    const id=JSON.stringify([i.itemId,i.unit,decimal(i.quantity)]);
    const dup=displayed.indexOf(displayed[index])!==displayed.lastIndexOf(displayed[index]);
    return '<label class="line buy"><input type="checkbox" value="'+escapeHTML(id)+'" '+(previous.has(id)?'checked':'')+'>'+
      '<span class="box">'+icon('check')+'</span>'+quantity(i,dup)+'</label>';
  }).join('')||'<p>這次的食譜沒有列出食材。</p>';
  recordPurchases();
}
function recordPurchases(){
  work.purchased=Array.from($('cartRows').querySelectorAll('input:checked'),node=>node.value);
}
$('cartRows').onchange=()=>{recordPurchases(); save()};
function drawPlan(){
  const p=serving(work.active);
  $('desk').classList.toggle('empty',!p);
  $('list').hidden=!p;
  $('planCount').textContent=work.plan.length+' 道';
  $('undoBar').innerHTML=removed?'<span>已移除「'+escapeHTML(recipe(removed.dish.id).title)+'」</span><button class="plain" data-action="undo">'+icon('undo')+'復原</button>':'';
  if(!p){
    $('current').innerHTML='<div class="welcome"><img src="./lunch.svg" alt="" width="360" height="240">'+
      '<h3>選一道菜，開始備餐</h3><p>加入食譜後，這裡會依份數整理購物清單。</p></div>';
    $('other').innerHTML='';
    return;
  }
  const r=recipe(p.id);
  const title=escapeHTML(r.title);
  $('current').innerHTML=
    '<div class="editor"><div class="title">'+art(r)+'<div><h3>'+title+'</h3><small>原食譜 '+r.servings+' 份</small></div>'+
    '<button class="remove" data-action="remove" aria-label="移除'+title+'">'+icon('close')+'移除</button></div>'+
    '<div class="portion"><label for="servings">備餐份數</label><div class="step">'+
    '<button data-action="less" aria-label="減少一份">'+icon('minus')+'</button>'+
    '<input id="servings" type="number" min="0" step="any" inputmode="decimal" required value="'+p.servings+'" aria-label="'+title+'備餐份數">'+
    '<span>份</span><button data-action="more" aria-label="增加一份">'+icon('plus')+'</button></div></div>'+
    '<div class="sub"><h4>食材用量</h4>'+downloadRecipe(r)+'</div><div id="scaled">'+ingredientRows(lines(p))+'</div></div>';
  const field=$('servings');
  field.onfocus=()=>field.select();
  field.oninput=()=>{
    if(positive(field.valueAsNumber)) updateAmount(field.valueAsNumber);
  };
  field.onchange=field.onblur=()=>{
    if(!positive(field.valueAsNumber)) notify('請輸入大於 0 的份數',true);
    field.value=p.servings;
  };
  field.onkeydown=e=>{if(e.key==='Enter')field.blur()};
  updateStep(p);
  $('other').innerHTML=work.plan.filter(other=>other!==p).map(other=>{
    const dish=recipe(other.id);
    return '<button data-action="activate" data-id="'+escapeHTML(dish.id)+'">'+art(dish)+
      '<strong>'+escapeHTML(dish.title)+'</strong><span>'+other.servings+' 份</span>'+icon('right')+'</button>';
  }).join('');
}
function updateStep(p){
  const minus=document.querySelector('[data-action="less"]');
  minus.disabled=p.servings<=1;
  $('servings').style.width=Math.max(2.4,Math.min(8,String(p.servings).length+.7))+'ch';
}
function updateAmount(amount){
  const p=serving(work.active);
  if(!positive(amount)||amount===p.servings)return;
  p.servings=amount;
  updateStep(p);
  $('scaled').innerHTML=ingredientRows(lines(p));
  drawCart();
  save();
}
function draw(){
  $('exportWork').disabled=!work.recipes.length;
  drawBook();
  drawPlan();
  drawCart();
}
function jump(id){
  const target=$(id);
  target.scrollIntoView({block:'start'});
}
function activate(id){
  work.active=id;
  draw(); save();
  if(window.innerWidth<1100||$('plan').getBoundingClientRect().top<0) jump('plan');
}
function add(id,sample=false){
  if(sample){
    work.recipes.push(samples.find(s=>s.id===id));
    showingSamples=true;
  }
  if(!serving(id)) work.plan.push({id,servings:recipe(id).servings});
  if(removed?.dish.id===id)removed=null;
  activate(id);
}
function removeActive(){
  const index=work.plan.findIndex(p=>p.id===work.active);
  removed={dish:work.plan.splice(index,1)[0],index,purchased:work.purchased};
  work.active=(work.plan[index]||work.plan[index-1])?.id??null;
  draw(); save();
  if(innerWidth<1100)jump('plan');
}
function undo(){
  const {index,dish}=removed;
  work.plan.splice(index,0,dish);
  work.purchased=[...removed.purchased,...work.purchased];
  removed=null;
  activate(dish.id);
}
$('desk').addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');
  if(!btn)return;
  const {action,id}=btn.dataset;
  switch(action){
    case 'add': add(id); break;
    case 'sample': add(id,true); break;
    case 'activate': activate(id); break;
    case 'original': {
      const r=recipe(id)||samples.find(s=>s.id===id);
      jsonFile(r.title,r);
      break;
    }
    case 'less': case 'more': {
      const amount=Number(decimal(serving(work.active).servings+(action==='less'?-1:1)));
      updateAmount(amount); $('servings').value=amount;
      break;
    }
    case 'remove': removeActive(); break;
    case 'undo': undo(); break;
    case 'choose': jump('book'); break;
    case 'shopping': jump('list'); break;
    case 'import': $('recipeFile').click(); break;
  }
});
function useWork(w){
  work=w; removed=null; showingSamples=false;

  $('notice').hidden=true;
  draw(); save(); window.scrollTo(0,0);
}
async function readFile(file){
  return JSON.parse((await file.text()).replace(/^\uFEFF/,''));
}
async function openWork(file){
  try {
    const w=await readFile(file);
    if(!validWork(w))throw new Error();
    if(work.recipes.length){
      pendingWork=w;
      $('replace').returnValue='cancel';
      $('replace').showModal();
    }else useWork(w);
  } catch {
    notify('請選擇完整的 JSON 工作檔。單道菜請用「匯入食譜」。',true);
  }
}
$('replace').onclose=()=>{
  if($('replace').returnValue==='open')useWork(pendingWork);
  pendingWork=null;
};
async function importFiles(files){
  let count=0, errors=0, wrongType=false;
  for(const file of files){
    try {
      const r=await readFile(file);
      if(!validRecipe(r)){
        if(validWork(r))wrongType=true;
        errors++; continue;
      }
      const index=work.recipes.findIndex(item=>item.id===r.id);
      if(index===-1)work.recipes.push(r);
      else work.recipes[index]=r;
      count++;
    }catch{errors++}
  }
  if(count){
    showingSamples=false;
    draw(); save();
    if(work.plan.length&&innerWidth<1100) jump('book');
  }
  const result=count?'已匯入 '+count+' 道食譜':'';
  const issue=wrongType?'工作檔請用「開啟工作檔」。':errors+' 個檔案格式有誤，請選擇單道食譜 JSON。';
  notify(errors?[result,issue].filter(Boolean).join('。'):result,errors>0);
}
$('importRecipe').onclick=()=>$('recipeFile').click();
$('openWork').onclick=()=>$('workFile').click();
$('exportWork').onclick=()=>jsonFile('週末備餐工作檔',work);
$('csv').onclick=exportList;
$('recipeFile').onchange=e=>{
  const files=[...e.target.files]; e.target.value='';
  if(files.length)importFiles(files);
};
$('workFile').onchange=e=>{
  const file=e.target.files[0]; e.target.value='';
  if(file) openWork(file);
};
document.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return;
  e.preventDefault(); $('book').classList.add('drag');
});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('book').classList.remove('drag')});
document.addEventListener('drop',e=>{
  e.preventDefault(); $('book').classList.remove('drag');
  if(e.dataTransfer.files.length)importFiles([...e.dataTransfer.files]);
});
if(location.protocol!=='file:' && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./offline.js').catch(()=>{});
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
read();
draw();
