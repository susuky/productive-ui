'use strict';

const $ = id => document.getElementById(id);
const storageKey = `weekend-recipes:${location.pathname.replace(/index\.html$/,'')}`;
const state = {recipes:[], plan:[], active:null, bought:[]};
let removed=null, view='library', previewRecipe=null, toastTimer;
const narrow=matchMedia('(max-width: 900px)');
const getRecipe=id => state.recipes.find(recipe=>recipe.id===id);
const planned=id => state.plan.find(p=>p.id===id);
const indexOf=id => state.recipes.findIndex(r=>r.id===id);
const esc=value=>String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const amountFormat = new Intl.NumberFormat('en-US',{useGrouping:false,maximumSignificantDigits:15});
const number=value=>amountFormat.format(value);
function scaled(recipe,servings){
  return recipe.ingredients.map(i=>({...i,quantity:i.quantity*servings/recipe.servings}));
}
function totals(){
  const rows=new Map();
  for(const entry of state.plan) {
    for(const item of scaled(getRecipe(entry.id),entry.servings)){
      const key=JSON.stringify([item.itemId,item.unit]);
      if(rows.has(key)) rows.get(key).quantity+=item.quantity;
      else rows.set(key,item);
    }
  }
  return [...rows.values()].map(item=>({...item,quantity:number(item.quantity)}));
}
function mark(item){
  return JSON.stringify([item.itemId,item.unit,item.quantity]);
}
const nonEmpty=v=>typeof v==='string' && !!v.trim();
const positive=v=>Number.isFinite(v)&&v>0;
function isRecipe(r){
  return r && nonEmpty(r.id) && nonEmpty(r.title) && Number.isInteger(r.servings) && r.servings>0 &&
    Array.isArray(r.ingredients) && r.ingredients.every(i=>i && nonEmpty(i.itemId) && nonEmpty(i.name) &&
        typeof i.variant==='string' && positive(i.quantity) && ['g','ml','個'].includes(i.unit));
}
function isWork(w){
  if(!w || !Array.isArray(w.recipes) || !w.recipes.every(isRecipe) || !Array.isArray(w.plan)) return false;
  const ids=new Set(w.recipes.map(r=>r.id));
  return ids.size===w.recipes.length && w.plan.every(p=>p && ids.has(p.id) && positive(p.servings)) &&
    new Set(w.plan.map(p=>p.id)).size===w.plan.length &&
    (w.plan.length ? w.plan.some(p=>p.id===w.active) : w.active===null);
}
function restore(data){
  state.recipes=data.recipes;
  state.plan=data.plan;
  state.active=data.active;
  state.bought=Array.isArray(data.bought)?data.bought:[];
  removed=null;
  view=state.plan.length?'plan':'library';
}
function notice(message){
  clearTimeout(toastTimer);
  $('notice').textContent=message;
  $('notice').hidden=false;
  toastTimer=setTimeout(()=>$('notice').hidden=true,2800);
}
function warn(message=''){
  $('warning').textContent=message;
  $('warning').hidden=!message;
}
function save(){
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    $('status').innerHTML=icon('saved')+'已存於本機';
  }catch{
    $('status').textContent='本機儲存失敗';
    warn('本機無法自動儲存，請另存工作檔以保留這次的安排。');
  }
}
function download(text,name,mime){
  const url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function downloadRecipe(recipe){
  download(JSON.stringify(recipe,null,2)+'\n',recipe.id+'.json','application/json');
}
function exportCSV(){
  const columns=['itemId','name','variant','quantity','unit'];
  const quote=s=>/[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
  const lines=totals().map(row=>columns.map(k=>quote(row[k])).join(','));
  download([columns.join(','),...lines].join('\r\n')+'\r\n','購物清單.csv','text/csv');
}
function addRecipes(recipes){
  for(const recipe of recipes){
    const i=indexOf(recipe.id);
    if(i<0) state.recipes.push(recipe);
    else state.recipes[i]=recipe;
  }
}
async function readFiles(event){
  const input=event.target;
  const files=Array.from(input.files);
  input.value='';
  await importJSON(files,input.id==='work');
}
async function importJSON(files,work){
  if(!files.length) return;
  let file, data=[];
  try {
    for(file of files){
      const obj=JSON.parse(await file.text());
      if(work ? !isWork(obj) : !isRecipe(obj)){
        if(!work && isWork(obj)) throw Error('請用「開啟工作檔」載入整份安排。');
        if(work && isRecipe(obj)) throw Error('這是單道食譜，請選擇「匯入食譜」。');
        throw Error(work?'請選擇由這裡另存的完整工作檔。':'請檢查菜名、原始份數和每項食材的用量及單位。');
      }
      data.push(obj);
    }
  }catch(error){
    warn(`${file.name} 匯入失敗。${error instanceof SyntaxError?'請檢查 JSON 格式。':error.message}`);
    window.scrollTo(0,0);
    return;
  }
  warn();
  if(work){
    restore(data[0]);
    update(true);
  }else{
    data=[...new Map(data.map(r=>[r.id,r])).values()];
    const added=data.filter(r=>!getRecipe(r.id)).length;
    addRecipes(data);
    view='library';
    update(true);
    notice([added && `新增 ${added} 道食譜`, data.length-added && `更新 ${data.length-added} 道食譜`].filter(Boolean).join('，'));
  }
}
function labelTitle(recipe){
  const duplicate=state.recipes.filter(r=>r.title===recipe.title).length>1;
  return `${esc(recipe.title)}${duplicate?` <small>${esc(recipe.id)}</small>`:''}`;
}
function itemTitle(item,rows){
  const disambiguate=rows.some(r=>r.itemId!==item.itemId && r.name===item.name && r.variant===item.variant && r.unit===item.unit);
  return `<span class="name">${esc(item.name)}${item.variant?` <small>${esc(item.variant)}</small>`:''}${disambiguate?` <small>${esc(item.itemId)}</small>`:''}</span>`;
}
function measures(item){
  return `<span class="measure">${esc(item.quantity)} <span>${esc(item.unit)}</span></span>`;
}
function ingredientList(recipe,servings){
  const items=scaled(recipe,servings);
  return `<ul class="ingredients">${items.map(item=>`<li>${itemTitle(item,items)}${measures({...item,quantity:number(item.quantity)})}</li>`).join('')}</ul>`;
}
function sampleGallery(){
  return examples.map((recipe,i)=>`
    <button class="example" data-act="example" data-i="${i}">
      <span class="picture" style="background:${paper[i]}">${drawing(recipe)}</span>
      <span class="example-caption"><span><strong>${esc(recipe.title)}</strong><small>${recipe.servings} 份 · ${recipe.ingredients.length} 種食材</small></span>${icon('arrow')}</span>
    </button>`).join('');
}
function preview(recipe,example=false){
  $('preview').scrollTop=0;
  previewRecipe=recipe;
  const i=indexOf(recipe.id);
  const inPlan=planned(recipe.id);
  const action=example?'use-example':(inPlan?'activate':'add');
  $('preview').innerHTML=`
    <div class="section-head">
      <h2 id="preview-title">${esc(recipe.title)}</h2>
      <button data-act="close" aria-label="關閉" class="icon-button">${icon('close')}</button>
    </div>
    <p class="muted">原食譜 ${recipe.servings} 份</p>
    ${ingredientList(recipe,recipe.servings)}
    <div class="dialog-actions">
       <button data-act="original" class="text-action">${icon('download')}原食譜 JSON</button>
       <button data-act="${action}" data-i="${i}" class="primary">${icon(inPlan?'arrow':'plus')}${inPlan?'查看備餐':'加入備餐'}</button>
    </div>`;
  if(!$('preview').open)$('preview').showModal();
}
function sectionHead(kind,title,count,action=''){
  return `<div class="section-head"><h2 id="${kind}-heading">${title}<span class="count">${count}</span></h2>${action}</div>`;
}
function library(){
  const cards=state.recipes.map((r,i)=>{
    const picked=!!planned(r.id);
    const inFocus=state.active===r.id;
    return `<li class="recipe${inFocus?' current':''}">
      <button class="show" data-act="preview" data-i="${i}" aria-label="查看${esc(r.title)}原食譜">
        ${drawing(r)}
        <span class="meta"><strong>${labelTitle(r)}</strong>
        <small>原食譜 ${r.servings} 份</small></span>
      </button>
      <button data-act="${picked?'activate':'add'}" data-i="${i}" class="pick${picked?' picked':''}"
          aria-label="${picked?'查看備餐':'加入備餐'} ${esc(r.title)}">
          ${icon(picked?'check':'plus')}${picked?'已加入':'加入'}
      </button>
    </li>`;
  }).join('');
  return sectionHead('library','食譜庫',state.recipes.length,`<button data-act="import" class="soft">${icon('upload')}匯入食譜</button>`)+
    `<ul class="recipes">${cards}</ul>`+
    (examples.some(r=>!getRecipe(r.id))?`<button data-act="choose-examples" class="text-action">${icon('book')}挑選範例食譜</button>`:'');
}
function stepper(entry){
  const qty=number(entry.servings);
  return `<div class="servings">
    <label for="servings">備餐份數</label>
    <div class="stepper">
      <button class="sub icon-button" data-act="minus" aria-label="減少一份" ${entry.servings<=1?'disabled':''}>${icon('minus')}</button>
      <input id="servings" value="${qty}" type="number" step="any" min="0" inputmode="decimal" aria-label="備餐份數">
      <button class="add icon-button" data-act="plus" aria-label="增加一份">${icon('plus')}</button>
    </div>
  </div>`;
}
function dish(entry){
  const r=getRecipe(entry.id), i=indexOf(entry.id), active=state.active===r.id;
  return `<li class="dish${active?' selected':''}">
    <div class="dish-header">
      ${active?`<h3><strong>${labelTitle(r)}</strong></h3>`:`
        <button data-act="activate" data-i="${i}" aria-expanded="false">
          <strong>${labelTitle(r)}</strong><span>${number(entry.servings)} 份</span>${icon('chevron')}
        </button>`}
      <button data-act="remove" data-i="${i}" class="icon-button remove" title="移除${esc(r.title)}" aria-label="移除${esc(r.title)}">${icon('trash')}</button>
    </div>
    ${active?`<div class="details">
      ${stepper(entry)}
      <div class="subhead"><h3>食材用量</h3>
      <button data-act="recipe" data-i="${i}" aria-label="下載${esc(r.title)}原食譜 JSON" class="text-action">${icon('download')}原食譜 JSON</button></div>
      <div id="scaled">${ingredientList(r,entry.servings)}</div>
    </div>`:''}
  </li>`;
}
function plan(){
  const undo=removed?`<button data-act="undo" class="text-action" title="復原移除${esc(getRecipe(removed.entry.id).title)}">${icon('undo')}復原移除</button>`:'';
  const empty=`<div class="empty-plan"><img src="basket.svg" alt="">
    <h3>挑幾道菜來備餐</h3>
    <p class="wide-hint">從食譜庫按「加入」，再調整每道菜的份數。</p>
    <button data-act="switch" data-view="library" class="primary compact-hint">從食譜庫選菜${icon('arrow')}</button>
    </div>`;
  return sectionHead('plan','本次備餐',state.plan.length,undo)+(state.plan.length?`<ul class="dishes">${state.plan.map(dish).join('')}</ul>`:empty);
}
function shopping(){
  const rows=totals();
  const done=rows.filter(row=>state.bought.includes(mark(row))).length;
  const csv=`<button class="primary" data-act="csv" ${rows.length?'':'disabled'}>${icon('download')}下載 CSV</button>`;
  const body=rows.length?
    `<div class="progress"><span id="progress">已買 ${done} / ${rows.length} 項</span><progress value="${done}" max="${rows.length}" aria-label="採買進度"></progress></div>
     <ul class="shopping">${rows.map((row,i)=>`<li><label for="check-${i}">
      <input type="checkbox" data-row="${i}" id="check-${i}" ${state.bought.includes(mark(row))?'checked':''}>
      ${itemTitle(row,rows)}${measures(row)}
     </label></li>`).join('')}</ul>`:
     `<div class="empty-list">${icon('basket')}加入菜色後，這裡會列出食材總量。</div>`;
  return sectionHead('shop','購物清單',rows.length,csv)+body;
}
function showView(scroll=false){
  $('workspace').dataset.view=view;
  document.querySelectorAll('nav button').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.view===view));
  });
  if(scroll)window.scrollTo(0,0);
}
function render(scroll=false){
  const ready=state.recipes.length>0;
  $('start').hidden=ready;
  $('workspace').hidden=!ready;
  document.querySelector('button[data-act="export"]').hidden=!ready;
  $('status').hidden=!ready;
  if(ready){
    $('gallery').replaceChildren();
    $('library').innerHTML=library();
    $('plan').innerHTML=plan();
    $('planned-count').textContent=state.plan.length;
    $('shop').innerHTML=shopping();
    showView(scroll);
  }
}
function trimBought(){
  const keys=new Set(totals().map(mark));
  state.bought=state.bought.filter(key=>keys.has(key));
}
function update(scroll=false){
  trimBought();
  save();
  render(scroll);
}
function activate(recipe){
  if(!planned(recipe.id)){
    state.plan.push({id:recipe.id,servings:recipe.servings});
    if(removed?.entry.id===recipe.id)removed=null;
  }
  state.active=recipe.id;
  view='plan';
  update(narrow.matches);
  if(!narrow.matches) {
    const current=document.querySelector('.dish.selected');
    const box=current.getBoundingClientRect();
    if(box.top<0 || box.top+135>innerHeight)current.scrollIntoView({block:'start'});
  }
}
function setServings(n){
  if(!positive(n))return;
  const entry=planned(state.active);
  entry.servings=n;
  document.querySelector('[data-act="minus"]').disabled=n<=1;
  $('scaled').innerHTML=ingredientList(getRecipe(state.active),n);
  trimBought();
  $('shop').innerHTML=shopping();
  save();
}
function removeRecipe(recipe){
  const index=state.plan.findIndex(p=>p.id===recipe.id);
  const entry=state.plan.splice(index,1)[0];
  removed={entry,index};
  if(state.active===entry.id)state.active=(state.plan[index]||state.plan.at(-1))?.id??null;
  update(narrow.matches);
  notice(`已移除「${recipe.title}」`);
}
function undoRemoval(){
  const {entry,index}=removed;
  state.plan.splice(index,0,entry);
  removed=null;
  activate(getRecipe(entry.id));
  notice(`已復原「${getRecipe(entry.id).title}」`);
}
function checkItem(input){
  const key=mark(totals()[+input.dataset.row]);
  if(input.checked)state.bought.push(key);
  else state.bought=state.bought.filter(k=>k!==key);
  const progress=document.querySelector('progress');
  progress.value=state.bought.length;
  $('progress').textContent=`已買 ${progress.value} / ${progress.max} 項`;
  save();
}
function openExamples(){
  $('preview').innerHTML=`<div class="section-head"><h2 id="preview-title">範例食譜</h2><button data-act="close" aria-label="關閉" class="icon-button">${icon('close')}</button></div>
    <ul class="recipes">${examples.map((r,i)=>getRecipe(r.id)?'':`<li><button class="show" data-act="example" data-i="${i}">${drawing(r)}<strong>${esc(r.title)}</strong>${icon('arrow')}</button></li>`).join('')}</ul>
    <button class="primary" data-act="examples">載入剩餘範例</button>`;
  $('preview').showModal();
}
function handleAction(button){
  const i=Number(button.dataset.i);
  const recipe=state.recipes[i], act=button.dataset.act;
  if(!['preview','example','choose-examples','original'].includes(act) && $('preview').open)$('preview').close();
  $('notice').hidden=true;
  switch(act){
    case 'switch':
      view=button.dataset.view;
      showView(true);
      break;
    case 'import': $('files').click();break;
    case 'open': $('work').click();break;
    case 'export': download(JSON.stringify(state,null,2)+'\n','週末備餐工作檔.json','application/json');break;
    case 'recipe': downloadRecipe(recipe);break;
    case 'original': downloadRecipe(previewRecipe);break;
    case 'csv': exportCSV();break;
    case 'example': preview(examples[i],true);break;
    case 'preview': preview(recipe);break;
    case 'choose-examples': openExamples();break;
    case 'examples':
      addRecipes(examples.filter(r=>!getRecipe(r.id)));
      warn();
      view='library';
      update(true);
      break;
    case 'use-example':
      addRecipes([previewRecipe]);
      warn();
      activate(previewRecipe);
      break;
    case 'activate': case 'add': activate(recipe);break;
    case 'remove': removeRecipe(recipe);break;
    case 'undo': undoRemoval();break;
    case 'plus': case 'minus': {
      const next=Number(number(planned(state.active).servings+(act==='plus'?1:-1)));
      if(next>0){
        $('servings').value=number(next);
        setServings(next);
      }
      break;
    }
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-act]');
  if(!button)return;
  handleAction(button);
  if(event.detail===0 && !button.isConnected && !$('preview').open){
    const selector=button.dataset.i!==undefined?`[data-i="${button.dataset.i}"]`:'';
    const candidates=[...document.querySelectorAll(`#library button${selector}, .selected button`)];
    candidates.find(b=>b.offsetWidth)?.focus({preventScroll:true});
  }
});
$('files').addEventListener('change',readFiles);
$('work').addEventListener('change',readFiles);
$('plan').addEventListener('input',event=>{
  if(event.target.id==='servings')setServings(event.target.valueAsNumber);
});
$('plan').addEventListener('focusout',event=>{
  if(event.target.id==='servings'){
    if(!positive(event.target.valueAsNumber))notice('份數須大於 0，已保留上次的份數。');
    event.target.value=number(planned(state.active).servings);
  }
});
$('plan').addEventListener('keydown',event=>{
  if(event.target.id==='servings' && event.key==='Enter')event.target.blur();
});
$('shop').addEventListener('change',event=>{
  if(event.target.matches('input[type=checkbox]'))checkItem(event.target);
});
window.addEventListener('dragover',event=>{
  if(!event.dataTransfer.types.includes('Files'))return;
  event.preventDefault();
  $('drag').hidden=false;
});
window.addEventListener('dragleave',event=>{
  if(!event.relatedTarget)$('drag').hidden=true;
});
window.addEventListener('drop',async event=>{
  event.preventDefault();
  $('drag').hidden=true;
  const files=Array.from(event.dataTransfer.files);
  await importJSON(files,false);
});

$('gallery').innerHTML=sampleGallery();
try{
  const prior=JSON.parse(localStorage.getItem(storageKey));
  if(isWork(prior)){
    restore(prior);
    $('status').innerHTML=icon('saved')+'已存於本機';
  }
}catch{
  warn('無法讀取本機資料，請開啟工作檔。');
}
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  navigator.serviceWorker.register('./offline.js');
}
