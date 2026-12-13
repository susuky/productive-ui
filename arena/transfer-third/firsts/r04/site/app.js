'use strict';
const $ = id => document.getElementById(id);
const glyphs = {
  folder:'<path d="M3 18V5q0-1 1-1h5l3 3h8q1 0 1 1v2M3 19l3-8h16l-3 8q-.3 1-1 1H4q-1 0-1-1Z"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 1 1 1h14q1 0 1-1v-4"/>',
  import:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v4q0 1 1 1h14q1 0 1-1v-4"/>',
  basket:'<path d="M3 9h18q1 0 1 1l-2 9q0 1-1 1H5q-1 0-1-1l-2-9q0-1 1-1Zm3 0 4-6m8 6-4-6M8 13l.5 3.5m3.5-3.5v3.5m4-3.5-.5 3.5"/>',
  undo:'<path d="M8 4 3 9l5 5M4 9h11a5 5 0 1 1 0 10H9"/>',
  up:'<path d="M12 20V4m-6 6 6-6 6 6"/>',
  down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  minus:'<path d="M5 12h14"/>',
  bin:'<path d="M3 6h18M9 6V3h6v3M5 6l1 14h12l1-14m-9 4v6m4-6v6"/>',
  disk:'<rect x="2.5" y="3" width="19" height="14.5" rx="2.4"/><path d="M9 21h6m-3-3v3M8 10l3 3 5-5"/>',
  document:'<path d="M5 3h9l5 5v13H5ZM14 3v5h5m-7 3v6m-3-3 3 3 3-3"/>'
};
const icon = name => '<svg xmlns="http://www.w3.org/2000/svg" class="icon" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>{el.outerHTML=icon(el.dataset.icon)});
const safe = v => String(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const positive = n => Number.isFinite(n) && n>0;
const nonempty = s => typeof s==='string' && s.trim()!=='';
function isRecipe(r){
  return r && nonempty(r.id) && nonempty(r.title) && Number.isSafeInteger(r.servings) && r.servings>0 &&
    Array.isArray(r.ingredients) && r.ingredients.every(a=>a && nonempty(a.itemId) && nonempty(a.name) &&
      typeof a.variant==='string' && positive(a.quantity) && ['g','ml','個'].includes(a.unit));
}
function work(data) {
  if (!data || !Array.isArray(data.recipes) || !data.recipes.every(isRecipe) || !Array.isArray(data.plan)) return;
  const recipes=data.recipes, plan=data.plan, ids=new Set(recipes.map(r=>r.id));
  const hasRecipe = p=>p && ids.has(p.id) && positive(p.servings);
  if(ids.size!==recipes.length || !plan.every(hasRecipe)) return;
  const planned=new Set(plan.map(p=>p.id));
  if(planned.size!==plan.length || (plan.length && !planned.has(data.active))) return;
  const removed=hasRecipe(data.removed) && !planned.has(data.removed.id) ? data.removed : null;
  return {recipes,plan,active:plan.length ? data.active : null,removed,checked:Array.isArray(data.checked)?data.checked:[]};
}
const storageKey='weekend-mise:'+location.pathname.replace(/index\.html$/,'');
let state={recipes:[],plan:[],active:null,checked:[],removed:null};
try {
  state=work(JSON.parse(localStorage.getItem(storageKey))) || state;
} catch {}
let showingExamples=!state.recipes.length;
const recipe = id=>state.recipes.find(r=>r.id===id);
const planned = id=>state.plan.find(p=>p.id===id);
const current = ()=>planned(state.active);
let timeout;
function notify(message, error=false){
  clearTimeout(timeout);
  $('notice').textContent=message;
  $('notice').className=error?'error':'';
  $('notice').hidden=false;
  timeout=setTimeout(()=>$('notice').hidden=true,error?5500:2200);
}
function clearNotice(){ $('notice').hidden=true; }
document.addEventListener('pointerdown',clearNotice);
document.addEventListener('keydown',clearNotice);
function persist(){
  try{
    localStorage.setItem(storageKey,JSON.stringify(state));
    $('saved').innerHTML=icon('disk')+'<span>已存於本機</span>';
  }catch{
    $('saved').textContent='本機空間不足，請下載工作檔';
  }
}

// Keep ratios exact during scaling and addition. Round only when displaying a repeating decimal.
function ratio(n) {
  const [digits,exp]=String(n).split('e');
  const places=(digits.split('.')[1]||'').length-Number(exp||0);
  return [BigInt(digits.replace('.',''))*10n**BigInt(Math.max(0,-places)),10n**BigInt(Math.max(0,places))];
}
function gcd(x,y){
  while(y) [x,y]=[y,x%y];
  return x;
}
function add([a,b],[c,d]){
  const common=gcd(b,d);
  return [a*(d/common)+c*(b/common),b*(d/common)];
}
function decimal([n,d]){
  let result=String(n/d);
  let remainder=n%d;
  if(!remainder) return result;
  let denominator=d/gcd(n,d);
  for(const factor of [2n,5n]) while(denominator%factor===0n) denominator/=factor;
  const finite=denominator===1n;
  let fraction='';
  while(remainder && (finite || fraction.length<12 || !/[1-9]/.test(fraction))){
    remainder*=10n;
    fraction+=String(remainder/d);
    remainder%=d;
  }
  if(remainder*2n>=d){
    const digits=String(BigInt(result+fraction)+1n).padStart(fraction.length+1,'0');
    result=digits.slice(0,-fraction.length);
    fraction=digits.slice(-fraction.length);
  }
  fraction=fraction.replace(/0+$/,'');
  return fraction? result+'.'+fraction : result;
}
function scaled(p) {
  const r=recipe(p.id), [s,t]=ratio(p.servings);
  return r.ingredients.map(a=>{
    const [n,d]=ratio(a.quantity);
    return {...a,amount:[n*s,d*t*BigInt(r.servings)],key:JSON.stringify([a.itemId,a.unit])};
  });
}
function groceries(){
  const grouped=new Map();
  for(const p of state.plan){
    for(const item of scaled(p)){
      const line=grouped.get(item.key);
      if(line) line.amount=add(line.amount,item.amount);
      else grouped.set(item.key,item);
    }
  }
  return Array.from(grouped.values(),a=>({...a,quantity:decimal(a.amount)}));
}
function download(fileName,data,type){
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  a.href=url;
  a.download=fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function json(name,data){
  download(name+'.json',JSON.stringify(data,null,2)+'\n','application/json');
}
function csvField(value){
  const s=String(value);
  return /[",\r\n]/.test(s)? '"'+s.replaceAll('"','""')+'"' :s;
}
$('save').onclick=()=>json('週末備餐-工作檔',state);
$('csv').onclick=()=>{
  const cols=['itemId','name','variant','quantity','unit'];
  const rows=groceries().map(a=>cols.map(k=>csvField(a[k])).join(','));
  download('購物清單.csv',[cols.join(','),...rows].join('\r\n')+'\r\n','text/csv');
};
$('open').onclick=()=>$('work-file').click();
$('add').onclick=()=>$('recipe-files').click();
$('work-file').onchange=async e=>{
  const file=e.target.files[0];
  e.target.value='';
  if(!file) return;
  let restored;
  try{restored=work(JSON.parse(await file.text()))}catch{}
  if(!restored){ notify('請選擇先前下載的備餐工作檔 JSON',true); return; }
  state=restored;
  showingExamples=!state.recipes.length;
  refresh();
  window.scrollTo({top:0,behavior:'instant'});
  notify('已開啟工作檔 ・ '+state.recipes.length+' 份食譜，'+state.plan.length+' 道菜');
};
function remember(r){
  const index=state.recipes.findIndex(old=>old.id===r.id);
  if(index<0) state.recipes.push(r);
  else state.recipes[index]=r;
}
$('recipe-files').onchange=async e=>{
  const files=[...e.target.files];
  e.target.value='';
  if(!files.length) return;
  const accepted=[],skipped=[];
  for(const file of files){
    try{
      const r=JSON.parse(await file.text());
      if(isRecipe(r)){ accepted.push(r); continue; }
    }catch{}
    skipped.push(file.name);
  }
  if(accepted.length){
    accepted.forEach(remember);
    showingExamples=false;
    refresh();
    const first=state.recipes.findIndex(r=>r.id===accepted[0].id);
    $('catalog').children[first].scrollIntoView({block:'nearest'});
  }
  const success=accepted.length===1 ? '已匯入「'+accepted[0].title+'」' : '已匯入 '+accepted.length+' 份食譜';
  notify(success+(skipped.length?'。格式不符，已略過 '+skipped.join('、'):''),!!skipped.length);
};
function itemName(a,rows){
  const ambiguous=rows.some(b=>b.itemId!==a.itemId && b.name===a.name && b.unit===a.unit && b.variant===a.variant);
  const label=ambiguous ? [a.variant,a.itemId].filter(Boolean).join(' ・ ') : a.variant;
  return '<span class="item-name">'+safe(a.name)+(label?'<small>'+safe(label)+'</small>':'')+'</span>';
}
const quantity = a=>'<strong class="amount">'+safe(a.quantity)+' <span>'+safe(a.unit)+'</span></strong>';
function thumb(r){
  let art=r.id;
  if(!samples.some(s=>s.id===r.id && s.title===r.title)){
    const title=r.title+' '+r.ingredients.map(a=>a.name).join(' ');
    art=/湯|羹|粥|鍋/.test(r.title)?'tofu-soup':/飯|米/.test(r.title)?'egg-rice':/蛋/.test(title)?'mushroom-omelet':'pan';
  }
  return '<img class="dish" alt="" src="./'+art+'.svg" width="56" height="56">';
}
function catalog(){
  $('mine').setAttribute('aria-pressed',!showingExamples);
  $('example').setAttribute('aria-pressed',showingExamples);
  $('mine').textContent='我的 '+state.recipes.length;
  const collection=showingExamples?samples:state.recipes;
  if(!collection.length){
    $('catalog').innerHTML='<p class="empty-book">匯入 JSON 食譜，或從範例加入菜色。</p>';
    return;
  }
  $('catalog').innerHTML=collection.map((r,i)=>{
    const inPlan=planned(r.id),name=safe(r.title);
    const desc=r.servings+' 份<span aria-hidden="true">・</span>'+r.ingredients.length+' 種食材';
    return '<div class="recipe-row">'+thumb(r)+'<div class="dish-meta"><h3>'+name+'</h3><p>'+desc+'</p></div>'+
      '<button class="icon-button" data-get="'+i+'" title="下載原食譜 JSON" aria-label="下載 '+name+' 原食譜 JSON">'+icon('save')+'</button>'+
      '<button class="pick '+(inPlan?'chosen':'')+'" data-pick="'+i+'" aria-label="'+(inPlan?'調整 ':'加入 ')+name+'">'+
      icon(inPlan?'check':'plus')+(inPlan?'已加入':'加入')+'</button></div>';
  }).join('');
  $('catalog').querySelectorAll('[data-get]').forEach(button=>{
    const r=collection[Number(button.dataset.get)];
    button.onclick=()=>json(r.title,r);
  });
  $('catalog').querySelectorAll('[data-pick]').forEach(button=>{
    const r=collection[Number(button.dataset.pick)];
    button.onclick=()=>{
      if(!recipe(r.id)) remember(r);
      if(!planned(r.id)){
        state.plan.push({id:r.id,servings:recipe(r.id).servings});
        if(state.removed?.id===r.id) state.removed=null;
      }
      state.active=r.id;
      refresh();
      if($('meal').getBoundingClientRect().top<0) $('meal').scrollIntoView({block:'start'});
    };
  });
}
$('mine').onclick=()=>{ showingExamples=false;catalog(); };
$('example').onclick=()=>{ showingExamples=true;catalog(); };
function renderMeal(){
  $('meal-count').textContent=state.plan.length+' 道';
  $('undo').hidden=!state.removed;
  if(state.removed) $('undo').title='復原「'+recipe(state.removed.id).title+'」';
  $('go-list').hidden=!state.plan.length;
  const p=current();
  if(!p){
    $('plan').innerHTML='<div class="welcome"><img src="./board.svg" alt=""><div><h3>想做哪些菜？</h3>'+
      '<p>從食譜簿加入菜色，再調整份數。</p></div></div>';
    return;
  }
  const r=recipe(p.id);
  let tabs='';
  if(state.plan.length>1){
    tabs='<div class="dishes" role="group" aria-label="選擇要調整的菜">'+state.plan.map((dish,i)=>
      '<button data-tab="'+i+'" aria-pressed="'+(dish.id===p.id)+'"><b>'+safe(recipe(dish.id).title)+'</b>'+
      ' <span>'+dish.servings+' 份</span></button>').join('')+'</div>';
  }
  $('plan').innerHTML=tabs+'<div class="editor">'+
    '<div class="edit-head">'+thumb(r)+'<div class="dish-meta"><h3>'+safe(r.title)+'</h3><p>原配方 '+r.servings+' 份</p></div>'+
    '<div class="stepper"><button id="minus" aria-label="減少一份">'+icon('minus')+'</button>'+
    '<label><input id="servings" type="number" inputmode="decimal" min="0" step="any" aria-label="備餐份數" value="'+p.servings+'"><span>份</span></label>'+
    '<button id="plus" aria-label="增加一份">'+icon('plus')+'</button></div></div>'+
    '<ul id="amounts" aria-label="這道菜的食材用量"></ul>'+
    '<div class="edit-actions"><button class="link" id="original">'+icon('document')+'下載原食譜 JSON</button>'+
    '<button class="link" id="remove" aria-label="移除 '+safe(r.title)+'">'+icon('bin')+'移除</button></div></div>';
  $('plan').querySelectorAll('[data-tab]').forEach(button=>{
    button.onclick=()=>{
      state.active=state.plan[Number(button.dataset.tab)].id;
      refresh();
      $('plan').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    };
  });
  const chosen=$('plan').querySelector('[aria-pressed="true"]');
  if(chosen){
    const strip=chosen.parentElement;
    strip.scrollTop=chosen.offsetTop-(strip.clientHeight-chosen.offsetHeight)/2;
  }
  $('original').onclick=()=>json(r.title,r);
  $('remove').onclick=()=>{
    const index=state.plan.indexOf(p);
    state.removed={...p,index};
    state.plan.splice(index,1);
    state.active=state.plan[Math.min(index,state.plan.length-1)]?.id??null;
    refresh();
    if($('meal').getBoundingClientRect().top<0) $('meal').scrollIntoView({block:'start'});
    $('undo').focus({preventScroll:true});
    notify('已移除「'+r.title+'」');
  };
  const input=$('servings');
  function setPortions(n){
    if(!positive(n)) return;
    p.servings=n;
    if(chosen) chosen.querySelector('span').textContent=n+' 份';
    renderQuantities();
    renderList();
    persist();
  }
  input.oninput=()=>setPortions(input.valueAsNumber);
  input.onblur=()=>{ input.value=p.servings; };
  input.onkeydown=e=>{ if(e.key==='Enter') input.blur(); };
  const step=diff=>{
    const n=Number((p.servings+diff).toPrecision(15));
    if(positive(n)){ input.value=n; setPortions(n); }
  };
  $('minus').onclick=()=>step(-1);
  $('plus').onclick=()=>step(1);
  renderQuantities();
}
$('undo').onclick=()=>{
  const {id,index,servings}=state.removed;
  state.plan.splice(index,0,{id,servings});
  state.active=id;
  state.removed=null;
  refresh();
};
function renderQuantities(){
  const p=current();
  $('minus').disabled=p.servings<=1;
  $('servings').style.width=Math.min(8,Math.max(3.6,String(p.servings).length+0.9))+'ch';
  const rows=scaled(p);
  $('amounts').innerHTML=rows.map(a=>
    '<li>'+itemName(a,rows)+quantity({...a,quantity:decimal(a.amount)})+'</li>').join('');
}
function renderList(){
  const rows=groceries();
  const key = a=>a.key+'@'+a.quantity;
  const valid=new Set(rows.map(key));
  state.checked=state.checked.filter(k=>valid.has(k));
  $('csv').disabled=!rows.length;
  $('go-meal').hidden=!rows.length;
  $('shop-count').textContent=rows.length+' 項';
  if(!rows.length){
    $('list').innerHTML='<div class="empty-list"><img src="./basket.svg" alt=""><p>加入菜色後，食材用量會自動加總。</p></div>';
    return;
  }
  $('list').innerHTML='<ul>'+rows.map((a,i)=>'<li><label><input type="checkbox" data-check="'+i+'" '+
    (state.checked.includes(key(a))?'checked':'')+'><span class="box">'+icon('check')+'</span>'+itemName(a,rows)+quantity(a)+'</label></li>').join('')+'</ul>';
  $('list').querySelectorAll('input').forEach(input=>{
    const k=key(rows[Number(input.dataset.check)]);
    input.onchange=()=>{
      if(input.checked) state.checked.push(k);
      else state.checked=state.checked.filter(item=>item!==k);
      persist();
    };
  });
}
function refresh(){
  renderMeal();
  catalog();
  renderList();
  persist();
}
refresh();
if('serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js').catch(()=>{});
