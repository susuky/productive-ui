'use strict';
const $ = id => document.getElementById(id);
const compact = matchMedia('(max-width:920px)');
const storageKey = 'weekend-meals:' + new URL('./', location.href).pathname;
const units = ['g','ml','個'];
const amount = new Intl.NumberFormat('en-US',{useGrouping:false,maximumSignificantDigits:15});
const validPortions = n => Number.isSafeInteger(n) && n>0;
const text = x => typeof x === 'string' && !!x.trim();
const recipeValid = r => r && text(r.id) && text(r.title) && validPortions(r.servings)
  && Array.isArray(r.ingredients) && r.ingredients.every(g=>g && text(g.itemId) && text(g.name)
    && typeof g.variant==='string' && Number.isFinite(g.quantity) && g.quantity>0 && units.includes(g.unit));
function isWork(d) {
  return d && Array.isArray(d.recipes) && d.recipes.every(recipeValid)
    && Array.isArray(d.plan) && d.plan.every(p=>p && validPortions(p.servings) && d.recipes.some(r=>r.id===p.id))
    && (d.recipes.length ? d.recipes.some(r=>r.id===d.activeId) : d.activeId===null);
}
function readWork(d) {
  if (!isWork(d)) throw new Error('請選擇由「下載工作檔」儲存的 JSON。');
  return {recipes:d.recipes, plan:d.plan, activeId:d.activeId,
    checked:Array.isArray(d.checked)?d.checked:[], removed:d.removed||null};
}
let state = {recipes:[],plan:[],activeId:null,checked:[],removed:null};
const recipe = id => state.recipes.find(r=>r.id===id);
const entry = id => state.plan.find(p=>p.id===id);
const current = () => recipe(state.activeId);
function alertUser(message) {
  $('messageText').textContent=message;
  $('message').hidden=!message;
  if(message) $('message').scrollIntoView({block:'nearest'});
}
function save() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state));
    $('writeError').hidden=true;
    $('saveState').hidden=!state.recipes.length;
  } catch {
    $('writeError').hidden=false;
    $('saveState').hidden=true;
  }
}
function el(tag,cls,value) {
  const node=document.createElement(tag);
  node.className=cls;
  if(value!==undefined) node.textContent=value;
  return node;
}
function makeButton(cls, label, handler) {
  const node=el('button',cls);
  if(label) node.setAttribute('aria-label',label);
  node.addEventListener('click',handler);
  return node;
}
// Scale original lines once per calculation. Only format after summing a group.
function scale(g, planned, source) {
  return planned===source ? g.quantity : g.quantity*planned/source;
}
function shopping() {
  const groups=new Map();
  const names=new Map();
  for (const p of state.plan) {
    const r=recipe(p.id);
    for (const g of r.ingredients) {
      const key=JSON.stringify([g.itemId,g.unit]);
      if(!groups.has(key)) {
        groups.set(key,{...g, key, quantity:0});
        if(!names.has(g.name)) names.set(g.name,{order:names.size,kinds:0});
        names.get(g.name).kinds++;
      }
      groups.get(key).quantity+=scale(g,p.servings,r.servings);
    }
  }
  // Keep different measures and varieties of the same product together.
  return [...groups.values()].sort((a,b)=>{
    const x=names.get(a.name),y=names.get(b.name);
    return y.kinds-x.kinds || x.order-y.order || a.itemId.localeCompare(b.itemId);
  });
}
function displayAmount(g) {
  const q=el('span','quantity');
  q.append(el('span','value',amount.format(g.quantity)),el('span','unit',g.unit));
  return q;
}
function displayName(g,peers) {
  const name=el('span','name');
  name.append(el('span','food',g.name));
  if(g.variant) name.append(el('small','variant',g.variant));
  if(peers.some(other=>other.itemId!==g.itemId && other.name===g.name && other.unit===g.unit && other.variant===g.variant)) {
    name.append(el('small','itemCode',g.itemId));
  }
  return name;
}
function progress(rows) {
  $('itemCount').textContent=state.plan.length+' 道菜 · '+rows.length+' 項食材';
  $('progress').textContent='已買 '+state.checked.length+' / '+rows.length;
  $('itemCount').parentNode.hidden=!rows.length;
}
function showList(before) {
  const rows=shopping();
  const prior=before && new Map(before.map(g=>[g.key,g.quantity]));
  if(prior) {
    state.checked=state.checked.filter(key=>rows.some(g=>g.key===key && prior.get(key)===g.quantity));
  }
  $('list').replaceChildren(...rows.map(g=>{
    const row=el('label','item');
    const box=el('input','check');
    box.type='checkbox';
    box.checked=state.checked.includes(g.key);
    box.addEventListener('change',()=>{
      state.checked=state.checked.filter(k=>k!==g.key);
      if(box.checked) state.checked.push(g.key);
      progress(rows);
      save();
    });
    const quantity=displayAmount(g);
    if(prior && prior.get(g.key)!==g.quantity) quantity.classList.add('changed');
    row.append(box,displayName(g,rows),quantity);
    return row;
  }));
  progress(rows);
  $('noPlan').hidden=!!rows.length;
  $('csv').disabled=!rows.length;
}
function showDetails() {
  const r=current();
  const n=entry(r.id)?.servings ?? r.servings;
  $('lines').replaceChildren(...r.ingredients.map(g=>{
    const line=el('div','line');
    line.append(displayName(g,r.ingredients),displayAmount({...g,quantity:scale(g,n,r.servings)}));
    return line;
  }));
}
function renderLibrary() {
  $('bookCount').textContent=state.recipes.length;
  $('recipes').replaceChildren(...state.recipes.map(r=>{
    const p=entry(r.id);
    const active=state.activeId===r.id;
    const row=el('div','entry'+(active?' current':''));
    const pick=makeButton('inspect','',()=>selectRecipe(r.id));
    if(active) pick.setAttribute('aria-current','true');
    pick.innerHTML=kitchen.plate(r);
    const copy=el('span','indexName',r.title);
    copy.append(el('small','yield','原方 '+r.servings+' 份'));
    pick.append(copy);
    row.append(pick);
    if(p) {
      const serves=el('span','serves');
      serves.innerHTML=icon('tick');
      serves.append(document.createTextNode(p.servings+' 份'));
      pick.append(serves);
    } else {
      const add=makeButton('addRow','加入備餐 '+r.title,()=>addRecipe(r.id));
      add.innerHTML=icon('plus')+'加入';
      row.append(add);
    }
    return row;
  }));
}
function sizeField() {
  $('portions').style.width=Math.max(2,$('portions').value.length+0.4)+'ch';
}
function updateRecipe() {
  const r=current(), p=entry(r.id);
  const n=p?.servings ?? r.servings;
  $('title').textContent=r.title;
  $('portrait').innerHTML=kitchen.plate(r);
  $('planCount').textContent='本次備餐 · '+state.plan.length+' 道菜';
  $('mobileCount').textContent='已選 '+state.plan.length+' 道';
  $('remove').hidden=!p;
  $('remove').setAttribute('aria-label','移除 '+r.title+' 的備餐安排');
  $('add').hidden=!!p;
  $('add').innerHTML=icon('plus')+'加入備餐 · '+r.servings+' 份';
  $('add').setAttribute('aria-label','加入備餐 · '+r.servings+' 份 '+r.title);
  $('stepper').hidden=!p;
  $('portions').value=n;
  $('portions').setAttribute('aria-label',r.title+' 備餐份數');
  $('portions').removeAttribute('aria-invalid');
  $('portionError').hidden=true;
  $('less').disabled=n<=1;
  sizeField();
  $('original').setAttribute('aria-label','下載原食譜 JSON '+r.title+'，原方 '+r.servings+' 份');
  const removed=state.removed && recipe(state.removed.id);
  $('recovery').hidden=!removed;
  if(removed) {
    $('lastRemoved').textContent='已移除「'+removed.title+'」'+state.removed.servings+' 份';
    $('undo').setAttribute('aria-label','復原移除 '+removed.title);
  }
  showDetails();
}
function render(before) {
  const empty=state.recipes.length===0;
  $('welcome').hidden=!empty;
  $('workspace').hidden=empty;
  $('save').hidden=empty;
  if(empty) return;
  renderLibrary();
  updateRecipe();
  showList(before);
}
function finish(message,before) {
  if($('drawer').open) $('drawer').close();
  alertUser('');
  render(before);
  save();
  $('status').textContent=message;
  $('title').focus({preventScroll:true});
  if(compact.matches || $('title').getBoundingClientRect().top<0) window.scrollTo(0,0);
}
function selectRecipe(id) {
  state.activeId=id;
  finish('已選取'+current().title);
}
function addRecipe(id) {
  const before=shopping();
  const r=recipe(id);
  state.activeId=id;
  if(!entry(id)) state.plan.push({id,servings:r.servings});
  if(state.removed?.id===id) state.removed=null;
  finish('已加入'+r.title+'，共 '+state.plan.length+' 道菜',before);
}
function removeRecipe() {
  const before=shopping(), id=state.activeId;
  const index=state.plan.findIndex(p=>p.id===id);
  const [p]=state.plan.splice(index,1);
  state.removed={...p,index};
  state.activeId=state.plan[Math.min(index,state.plan.length-1)]?.id ?? id;
  finish('已移除'+recipe(id).title+'，可復原',before);
  $('undo').focus({preventScroll:true});
}
function undo() {
  const before=shopping();
  const {id,servings,index}=state.removed;
  state.plan.splice(index,0,{id,servings});
  state.activeId=id;
  state.removed=null;
  finish('已復原'+current().title+'，'+servings+' 份',before);
}
function setCount(n, typing=false) {
  const p=entry(state.activeId);
  if(!p) return;
  const valid=validPortions(n);
  $('portionError').hidden=valid;
  if(!valid) {
    $('portions').setAttribute('aria-invalid','true');
    return;
  }
  $('portions').removeAttribute('aria-invalid');
  if(!typing) $('portions').value=n;
  sizeField();
  if(p.servings===n) return;
  const before=shopping();
  p.servings=n;
  if(n===1 && document.activeElement===$('less')) $('portions').focus({preventScroll:true});
  $('less').disabled=n===1;
  showDetails();
  renderLibrary();
  showList(before);
  save();
  $('status').textContent=current().title+' '+n+' 份，已更新購物清單';
}
function loadRecipes(recipes,asPlan=false) {
  const before=shopping();
  for(const r of recipes) {
    const index=state.recipes.findIndex(d=>d.id===r.id);
    if(index<0) state.recipes.push(r);
    else state.recipes[index]=r;
    if(asPlan && !entry(r.id)) state.plan.push({id:r.id,servings:r.servings});
  }
  state.activeId=recipes[0].id;
  finish('已匯入 '+recipes.length+' 道食譜',before);
}
async function load(files,mode) {
  if(!files.length) return;
  if($('drawer').open) $('drawer').close();
  try {
    const records=await Promise.all(files.map(async f=>{
      try { return JSON.parse((await f.text()).replace(/^\uFEFF/,'')); }
      catch { throw new Error(f.name+' 讀取失敗，請選擇 UTF-8 JSON 檔案。'); }
    }));
    if(mode==='work' || (mode==='drop' && records.length===1 && isWork(records[0]))) {
      if(recipeValid(records[0])) throw new Error('這是一道食譜，請按「匯入食譜」。');
      state=readWork(records[0]);
      $('detail').setAttribute('aria-expanded','false');
      finish('已開啟工作檔，共 '+state.recipes.length+' 道食譜');
      window.scrollTo(0,0);
      return;
    }
    const bad=records.findIndex(r=>!recipeValid(r));
    if(bad!==-1) throw new Error(isWork(records[bad])?'這是工作檔，請按「開啟工作檔」。':files[bad].name+' 格式不符，請確認食譜名稱、原始份數、食材與單位。');
    loadRecipes(records);
  } catch(e) { alertUser(e.message); }
}
function download(filename,body,type) {
  const link=document.createElement('a');
  link.download=filename;
  link.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function saveJSON(name,data) {
  download(name+'.json',JSON.stringify(data,null,2)+'\n','application/json');
}
function csvCell(v) {
  const s=String(v);
  return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
}
function saveCSV() {
  const lines=shopping().map(g=>[g.itemId,g.name,g.variant,amount.format(g.quantity),g.unit].map(csvCell).join(','));
  download('購物清單.csv',['itemId,name,variant,quantity,unit',...lines,''].join('\r\n'),'text/csv');
}
function arrangeLibrary() {
  if($('drawer').open) $('drawer').close();
  (compact.matches?$('drawerContent'):$('rail')).append($('library'));
}
compact.addEventListener('change',arrangeLibrary);
arrangeLibrary();
$('choose').onclick=()=>{
  $('drawer').showModal();
  const pick=$('recipes').querySelector('.current .inspect');
  pick?.focus({preventScroll:true});
  pick?.scrollIntoView({block:'nearest'});
};
$('close').onclick=()=>$('drawer').close();
$('drawer').onclick=e=>{ if(e.target===$('drawer')) $('drawer').close(); };
$('detail').onclick=()=> $('detail').setAttribute('aria-expanded',String($('detail').getAttribute('aria-expanded')!=='true'));
$('open').onclick=()=>$('workFile').click();
$('import').onclick=$('start').onclick=()=>$('recipeFile').click();
for(const [id,kind] of [['recipeFile','recipe'],['workFile','work']]) {
  $(id).onchange=e=>{
    const files=[...e.target.files];
    e.target.value='';
    load(files,kind);
  };
}
window.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files')) return;
  e.preventDefault();
  $('drop').hidden=false;
});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget) $('drop').hidden=true;});
window.addEventListener('drop',e=>{
  e.preventDefault();
  $('drop').hidden=true;
  load([...e.dataTransfer.files],'drop');
});
$('save').onclick=()=>saveJSON('週末備餐工作檔',state);
$('original').onclick=()=>saveJSON(current().title,current());
$('csv').onclick=saveCSV;
$('less').onclick=()=>setCount(entry(state.activeId).servings-1);
$('more').onclick=()=>setCount(entry(state.activeId).servings+1);
$('portions').onfocus=e=>e.target.select();
$('portions').oninput=e=>setCount(e.target.valueAsNumber,true);
$('portions').onblur=()=>setCount(entry(state.activeId)?.servings);
$('portions').onkeydown=e=>{if(!e.isComposing && ['Enter','Escape'].includes(e.key)) e.target.blur();};
$('remove').onclick=removeRecipe;
$('undo').onclick=undo;
$('add').onclick=()=>addRecipe(state.activeId);
$('dismiss').onclick=()=>alertUser('');
$('retry').onclick=save;
$('examples').onclick=()=>loadRecipes(examples,true);
$('board').innerHTML=kitchen.board;
for(const r of examples) {
  const taste=makeButton('taste','',()=>loadRecipes([r],true));
  taste.innerHTML=kitchen.plate(r);
  const copy=el('span','',r.title);
  copy.append(el('small','',r.servings+' 份 · '+r.ingredients.length+' 項食材'));
  taste.append(el('span','live','加入範例 '),copy);
  taste.insertAdjacentHTML('beforeend',icon('plus'));
  $('tastes').append(taste);
}
try {
  const saved=localStorage.getItem(storageKey);
  if(saved) state=readWork(JSON.parse(saved));
  $('saveState').hidden=!state.recipes.length;
} catch { alertUser('讀不到本機資料，請開啟先前下載的工作檔。'); }
render();
if('serviceWorker' in navigator && location.protocol!=='file:') {
  navigator.serviceWorker.register('./offline.js').catch(()=>alertUser('離線快取失敗，請重新載入網頁。'));
}
