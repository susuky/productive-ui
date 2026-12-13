const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);
const paths = {
  folder: 'M3 18V5q0-1 1-1h6l2 3h8q1 0 1 1v2M3 19h16l3-9H6Z',
  save: 'M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v6h9V3M7 21v-8h10v8',
  upload: 'M4 15v4q0 1 1 1h14q1 0 1-1v-4M12 15V3M7 8l5-5 5 5',
  download: 'M4 16v3q0 1 1 1h14q1 0 1-1v-3M12 3v12M7 10l5 5 5-5',
  bag: 'M4 7h16l1 12q0 2-2 2H5q-2 0-2-2L4 7ZM8 9V6a4 4 0 0 1 8 0v3',
  checked: 'M5 12l4 4L19 6',
  auto: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  remove: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  undo: 'M4 12V5M4 12h7M4 12q3-6 9-6a8 8 0 0 1 7 12',
  up: 'M12 20V4M5 11l7-7 7 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
};
function icon(name){
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85"><path d="'+paths[name]+'"/></svg>';
}
$('#mark').innerHTML = art.mark;
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const key = 'weekend-meals:' + new URL('.', location.href).pathname;
const blank = () => ({recipes:[], plan:[], activeId:null, checked:[], removed:null});
let state = blank(), shelf=[], grouped=[], timer, mobileFirst=null;
const chosen = id => state.plan.find(d=>d.id===id);
const recipe = id => state.recipes.find(d=>d.id===id);
const active = () => chosen(state.activeId);
const decimals=new Intl.NumberFormat("en-US",{useGrouping:false,maximumSignificantDigits:14});
const num=n=>decimals.format(n);
const positive = n => Number.isFinite(n) && n>0;
const isString = v=>typeof v==='string' && v.trim().length>0;
function validRecipe(value){
  return isString(value?.id) && isString(value.title) && Number.isInteger(value.servings) && value.servings>0 &&
    Array.isArray(value.ingredients) && value.ingredients.every(row=>isString(row?.itemId) &&
      isString(row.name) && typeof row.variant==='string' && positive(row.quantity) && ['g','ml','個'].includes(row.unit));
}
function workFile(data){
  const ids = new Set(data?.recipes?.map(r=>r.id));
  if(!Array.isArray(data?.recipes) || ids.size!==data.recipes.length || !data.recipes.every(validRecipe) ||
     !Array.isArray(data.plan) || !data.plan.every(d=>ids.has(d?.id) && positive(d.servings)) ||
     new Set(data.plan.map(d=>d.id)).size!==data.plan.length) throw Error('work');
  const restored = {...blank(), recipes:data.recipes, plan:data.plan};
  restored.activeId = data.plan.find(d=>d.id===data.activeId)?.id ?? data.plan[0]?.id ?? null;
  if(Array.isArray(data.checked)) restored.checked=data.checked.filter(isString);
  if(ids.has(data.removed?.row?.id) && positive(data.removed.row.servings) && !data.plan.some(d=>d.id===data.removed.row.id)) {
    restored.removed=data.removed;
  }
  mobileFirst=restored.activeId;
  return restored;
}
document.addEventListener('pointerdown',()=>$('#notice').hidden=true);
function announce(str){
  const el=$('#notice');
  clearTimeout(timer);
  el.textContent=str;
  el.hidden=false;
  timer=setTimeout(()=>el.hidden=true,3200);
}
function saved(){
  try {
    localStorage.setItem(key, JSON.stringify(state));
    $('#storage').innerHTML=icon('auto')+'已存於本機';
  } catch {
    $('#storage').textContent='請另存工作檔';
    announce('瀏覽器無法自動儲存，請另存工作檔');
  }
}
function shopping(){
  const groups=new Map();
  for(const row of state.plan){
    const original=recipe(row.id);
    for(const ingredient of original.ingredients){
      const groupId=JSON.stringify([ingredient.itemId,ingredient.unit]);
      if(!groups.has(groupId))groups.set(groupId,{...ingredient,quantity:0,groupId});
      groups.get(groupId).quantity+=ingredient.quantity*row.servings/original.servings;
    }
  }
  return [...groups.values()];
}
function download(name,type,body){
  const a=document.createElement('a');
  a.download=name;
  a.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function jsonDownload(name,value){
  download(name+'.json','application/json',JSON.stringify(value,null,2));
}
function csvCell(value){
  const text=String(value);
  return /[",\n\r]/.test(text)? '"'+text.replaceAll('"','""')+'"' : text;
}
$('#csv').onclick=()=>{
  const rows=shopping().map(r=>[r.itemId,r.name,r.variant,num(r.quantity),r.unit].map(csvCell).join(','));
  download('購物清單.csv','text/csv',['itemId,name,variant,quantity,unit',...rows].join('\r\n')+'\r\n');
};
$('#save').onclick=()=>jsonDownload('週末備餐工作檔',state);
$('#open').onclick=()=>$('#workspace').click();
$('#import').onclick=()=>$('#recipes').click();
async function readJSON(file){
  return JSON.parse((await file.text()).replace(/^\uFEFF/,''));
}
$('#workspace').onchange=async e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(!file)return;
  try{
    state=workFile(await readJSON(file));
    render();
    window.scrollTo(0,0);
    announce('已開啟工作檔，共 '+state.recipes.length+' 道食譜');
  }catch{
    announce('工作檔格式有誤，請選擇「另存工作檔」產生的 JSON');
  }
};
$('#recipes').onchange=async e=>{
  const files=Array.from(e.target.files);
  e.target.value='';
  const accepted=new Map(), rejected=[];
  for(const file of files){
    try{
      const r=await readJSON(file);
      if(!validRecipe(r))throw Error('recipe');
      accepted.set(r.id,r);
    }catch{
      rejected.push(file.name);
    }
  }
  if(accepted.size){
    state.recipes=[...accepted.values(),...state.recipes.filter(r=>!accepted.has(r.id))];
    render();
    $('#library-title').scrollIntoView({block:'nearest'});
  }
  const msg=[];
  if(accepted.size)msg.push('已匯入 '+accepted.size+' 道食譜');
  if(rejected.length)msg.push(rejected.join('、')+' 格式有誤，請選擇單道食譜 JSON');
  if(msg.length)announce(msg.join('。'));
};
function badge(n){return '<span class="count">'+n+'</span>';}
function portion(row, title){
  return '<div class="stepper" role="group" aria-label="'+title+'的份數">'+
    '<button data-action="less" aria-label="減少'+title+'的份數" '+(row.servings<=1?'disabled':'')+'>'+icon('minus')+'</button>'+
    '<input class="'+(num(row.servings).length>3?'wide':'')+'" aria-label="'+title+'份數" type="number" inputmode="decimal" min="0" step="any" required value="'+num(row.servings)+'"><span>份</span>'+
    '<button data-action="more" aria-label="增加'+title+'的份數">'+icon('plus')+'</button></div>';
}
function illustration(r,small=false){
  return art.dish(samples.some(s=>s.id===r.id)?r.id:r,small);
}
function drawMenu(){
  const n=state.plan.length;
  const undo=state.removed?'<button id="undo" class="text" data-action="undo">'+icon('undo')+'復原移除</button>':'';
  const shoppingLink=n?'<button data-action="jump" class="to-list">'+icon('bag')+'購物清單<span class="jump-count"></span>'+icon('arrow')+'</button>':'';
  const head='<div class="section-head"><h2>本次菜單'+badge(n)+'</h2>'+undo+shoppingLink+'</div>';
  if(!n){
    $('#menu').innerHTML=(undo?head:'')+'<div class="intro"><div><h2>這週想煮什麼？</h2><p>從食譜庫加入菜色，自動整理購物清單。</p></div>'+art.produce+'</div>';
    return;
  }
  // Pin the restored dish on a phone without changing the exported menu order.
  const rows=state.plan.map((row,i)=>({row,i}));
  if(mobileFirst && matchMedia('(max-width: 800px)').matches){
    rows.sort((a,b)=>Number(b.row.id===mobileFirst)-Number(a.row.id===mobileFirst));
  }
  $('#menu').innerHTML=head+'<div class="plan">'+rows.map(({row,i})=>{
    const r=recipe(row.id), title=escapeHTML(r.title);
    return '<article data-row="'+i+'" class="dish'+(row.id===state.activeId?' active':'')+'">'+
      '<button class="name" data-action="view" title="查看'+title+'">'+illustration(r,true)+'<span>'+title+'</span></button>'+
      portion(row,title)+'<button data-action="remove" class="plain remove" aria-label="移除'+title+'" title="移除'+title+'">'+icon('remove')+'</button></article>';
  }).join('')+'</div>';
}
function drawShelf(){
  shelf=[...state.recipes,...samples.filter(s=>!recipe(s.id))];
  $('#shelf').innerHTML=shelf.map((r,i)=>{
    const picked=!!chosen(r.id), title=escapeHTML(r.title);
    const example=!recipe(r.id)?'<span class="demo">範例</span>':'';
    const text='<span class="card-title">'+title+'</span><span class="yield">'+r.servings+' 份・'+r.ingredients.length+' 種食材</span>';
    return '<article data-card="'+i+'" class="card"><button class="card-view" data-action="view" aria-label="查看'+title+'食譜">'+
      '<span class="picture">'+illustration(r)+example+'</span><span class="caption">'+text+'</span></button>'+
      '<button class="original" data-action="original" aria-label="下載'+title+'原食譜 JSON" title="下載原食譜 JSON">'+icon('download')+'JSON</button>'+
      '<button class="pick '+(picked?'picked':'')+'" data-action="pick" aria-label="'+(picked?'已加入':'加入')+title+'">'+
      (picked?icon('checked')+'已加入':icon('plus')+'加入')+'</button></article>';
  }).join('');
}
function line(row,qty=row.quantity){
  return '<span class="item">'+escapeHTML(row.name)+(row.variant?'<span class="variant">'+escapeHTML(row.variant)+'</span>':'')+'</span>'+
      '<span class="amount">'+num(qty)+'<span class="unit">'+row.unit+'</span></span>';
}
function drawShopping(){
  grouped=shopping();
  $('#shopping').classList.toggle('empty',!grouped.length);
  $('#item-count').textContent=grouped.length+' 項';
  if($('.jump-count'))$('.jump-count').textContent=grouped.length;
  $('#csv').disabled=!grouped.length;
  $('#items').innerHTML=grouped.length?grouped.map((r,i)=>
    '<label class="grocery"><input type="checkbox" data-index="'+i+'" '+(state.checked.includes(r.groupId)?'checked':'')+'>'+
    '<span class="tick">'+icon('checked')+'</span>'+line(r)+'</label>').join('') :
    '<div class="empty-list">'+art.bag+'<strong>清單還是空的</strong><p>加入菜色後，就能在這裡勾選食材。</p></div>';
}
$('#items').onchange=e=>{
  const id=grouped[e.target.dataset.index].groupId;
  if(e.target.checked)state.checked.push(id);
  else state.checked=state.checked.filter(it=>it!==id);
  saved();
};
function render(){
  drawMenu();drawShelf();drawShopping();saved();
}
function mark(row){
  if(!row || state.activeId===row.id)return;
  state.activeId=row.id;
  document.querySelectorAll('.dish').forEach(d=>d.classList.toggle('active',state.plan[d.dataset.row].id===row.id));
  saved();
}
function update(el,qty){
  if(!positive(qty))return;
  const row=state.plan[el.dataset.row];
  mark(row);
  row.servings=qty;
  el.querySelector('input').classList.toggle('wide',num(qty).length>3);
  el.querySelector('[data-action="less"]').disabled=qty<=1;
  drawShopping();
  saved();
}
function focusDish(){
  const target=$('.dish.active');
  if(!target)return;
  target.scrollIntoView({block:'nearest'});
  target.querySelector('.name').focus({preventScroll:true});
}
function add(r){
  if(!recipe(r.id))state.recipes.push(r);
  if(!chosen(r.id))state.plan.push({id:r.id,servings:r.servings});
  if(state.removed?.row.id===r.id)state.removed=null;
  state.activeId=r.id;
  render();
  focusDish();
}
function remove(i){
  const [row]=state.plan.splice(i,1);
  state.removed={row,index:i};
  if(state.activeId===row.id)state.activeId=state.plan[Math.min(i,state.plan.length-1)]?.id??null;
  render();
  $('#undo').scrollIntoView({block:'nearest'});
}
function undo(){
  const {row,index}=state.removed;
  state.plan.splice(index,0,row);
  state.activeId=row.id;
  state.removed=null;
  render();
  focusDish();
}
let opened;
function viewRecipe(r){
  opened=r;
  const row=chosen(r.id);
  if(row)mark(row);
  const amount=row?.servings??r.servings;
  $('#detail').innerHTML='<button class="plain close" data-action="close" aria-label="關閉">'+icon('close')+'</button>'+
    '<div class="recipe-intro">'+illustration(r,true)+'<div><h2 id="detail-title">'+escapeHTML(r.title)+'</h2>'+
    '<p>'+(row?'菜單 '+num(amount)+' 份 · ':'')+'原食譜 '+r.servings+' 份</p></div></div>'+
    r.ingredients.map(x=>'<div class="ingredient">'+line(x,x.quantity*amount/r.servings)+'</div>').join('')+
    '<div class="actions"><button data-action="original">'+icon('download')+'原食譜 JSON</button>'+
    '<button class="primary" data-action="pick">'+(row?'調整份數':'加入菜單')+'</button></div>';
  $('#detail').showModal();
}
$('#detail').onclick=e=>{
  if(e.target!==$('#detail'))return;
  const box=e.target.getBoundingClientRect();
  if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)e.target.close();
};
$('#menu').addEventListener('focusin',e=>{
  const dish=e.target.closest('.dish');
  if(dish && !e.target.closest('.remove'))mark(state.plan[dish.dataset.row]);
});
$('#menu').addEventListener('input',e=>{
  if(e.target.matches('input'))update(e.target.closest('.dish'),e.target.valueAsNumber);
});
$('#menu').addEventListener('focusout',e=>{
  if(!e.target.matches('input'))return;
  const row=state.plan[e.target.closest('.dish').dataset.row];
  if(row)e.target.value=num(row.servings);
});
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-action]');
  const dish=e.target.closest('.dish');
  if(!button){
    if(dish)mark(state.plan[dish.dataset.row]);
    return;
  }
  const i=dish?.dataset.row, card=button.closest('.card'), dialog=button.closest('dialog');
  const r=card?shelf[card.dataset.card]:dish?recipe(state.plan[i].id):opened;
  switch(button.dataset.action){
    case 'view':viewRecipe(r);break;
    case 'original':jsonDownload(r.title,r);break;
    case 'close':$('#detail').close();break;
    case 'pick':if(dialog)dialog.close();add(r);break;
    case 'remove':remove(Number(i));break;
    case 'undo':undo();break;
    case 'less':case 'more':{
      const value=Number(num(state.plan[i].servings+(button.dataset.action==='more'?1:-1)));
      update(dish,value);
      dish.querySelector('input').value=num(value);
      break;
    }
    case 'jump':$('#shopping').scrollIntoView();$('#shopping').focus({preventScroll:true});break;
    case 'top':window.scrollTo(0,0);break;
  }
});
try{
  const previous=localStorage.getItem(key);
  if(previous)state=workFile(JSON.parse(previous));
}catch{announce('請由工作檔重新載入食譜');}
render();
if('serviceWorker' in navigator && ['http:','https:'].includes(location.protocol)){
  navigator.serviceWorker.register('./offline.js').catch(()=>{});
}
