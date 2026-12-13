const examples = [
  {
    "id": "chicken-rice",
    "title": "香菇雞肉炊飯",
    "servings": 2,
    "ingredients": [
      {
        "itemId": "rice-white",
        "name": "白米",
        "variant": "蓬萊米",
        "quantity": 150,
        "unit": "g"
      },
      {
        "itemId": "chicken-thigh",
        "name": "雞腿肉",
        "variant": "去骨",
        "quantity": 240,
        "unit": "g"
      },
      {
        "itemId": "shiitake-fresh",
        "name": "香菇",
        "variant": "新鮮",
        "quantity": 80,
        "unit": "g"
      },
      {
        "itemId": "soy-light",
        "name": "醬油",
        "variant": "薄鹽",
        "quantity": 15,
        "unit": "ml"
      },
      {
        "itemId": "water",
        "name": "水",
        "variant": "",
        "quantity": 165,
        "unit": "ml"
      }
    ]
  },
  {
    "id": "egg-rice",
    "title": "蔥花蛋拌飯",
    "servings": 2,
    "ingredients": [
      {
        "itemId": "rice-white",
        "name": "白米",
        "variant": "蓬萊米",
        "quantity": 140,
        "unit": "g"
      },
      {
        "itemId": "egg",
        "name": "雞蛋",
        "variant": "",
        "quantity": 2,
        "unit": "個"
      },
      {
        "itemId": "soy-light",
        "name": "醬油",
        "variant": "薄鹽",
        "quantity": 7.5,
        "unit": "ml"
      },
      {
        "itemId": "scallion",
        "name": "青蔥",
        "variant": "",
        "quantity": 12,
        "unit": "g"
      },
      {
        "itemId": "water",
        "name": "水",
        "variant": "",
        "quantity": 155,
        "unit": "ml"
      }
    ]
  },
  {
    "id": "mushroom-omelet",
    "title": "鮮菇煎蛋",
    "servings": 1,
    "ingredients": [
      {
        "itemId": "egg",
        "name": "雞蛋",
        "variant": "",
        "quantity": 2,
        "unit": "個"
      },
      {
        "itemId": "shiitake-fresh",
        "name": "香菇",
        "variant": "新鮮",
        "quantity": 3,
        "unit": "個"
      },
      {
        "itemId": "soy-light",
        "name": "醬油",
        "variant": "薄鹽",
        "quantity": 2.5,
        "unit": "ml"
      },
      {
        "itemId": "scallion",
        "name": "青蔥",
        "variant": "",
        "quantity": 6,
        "unit": "g"
      },
      {
        "itemId": "olive-oil",
        "name": "橄欖油",
        "variant": "",
        "quantity": 5,
        "unit": "ml"
      }
    ]
  },
  {
    "id": "tofu-soup",
    "title": "香菇豆腐蛋花湯",
    "servings": 4,
    "ingredients": [
      {
        "itemId": "tofu-soft",
        "name": "豆腐",
        "variant": "嫩豆腐",
        "quantity": 280,
        "unit": "g"
      },
      {
        "itemId": "shiitake-dried",
        "name": "香菇",
        "variant": "乾燥",
        "quantity": 12,
        "unit": "g"
      },
      {
        "itemId": "egg",
        "name": "雞蛋",
        "variant": "",
        "quantity": 2,
        "unit": "個"
      },
      {
        "itemId": "pepper-white",
        "name": "白胡椒粉",
        "variant": "",
        "quantity": 0.5,
        "unit": "g"
      },
      {
        "itemId": "water",
        "name": "水",
        "variant": "",
        "quantity": 960,
        "unit": "ml"
      },
      {
        "itemId": "scallion",
        "name": "青蔥",
        "variant": "",
        "quantity": 16,
        "unit": "g"
      }
    ]
  }
];

const $=id=>document.getElementById(id);
const storageKey='meal-planner:'+new URL('./',location.href).pathname;
let state={recipes:[],plan:[],activeId:null,checked:[],removals:[]};
let pending=new Set(),proposed,storageError=false;
const byId=id=>state.recipes.find(r=>r.id===id);
const planned=id=>state.plan.find(r=>r.id===id);
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const countOk=n=>Number.isSafeInteger(n)&&n>0;
const textOk=s=>typeof s==='string'&&s.trim().length>0;
function recipeOk(r){
  return r&&textOk(r.id)&&textOk(r.title)&&countOk(r.servings)&&Array.isArray(r.ingredients)&&
    r.ingredients.every(i=>i&&textOk(i.itemId)&&textOk(i.name)&&typeof i.variant==='string'&&
      Number.isFinite(i.quantity)&&i.quantity>0&&['g','ml','個'].includes(i.unit));
}
function workOk(w){
  return w&&Array.isArray(w.recipes)&&w.recipes.every(recipeOk)&&Array.isArray(w.plan)&&
    new Set(w.recipes.map(r=>r.id)).size===w.recipes.length&&new Set(w.plan.map(p=>p?.id)).size===w.plan.length&&
    w.plan.every(p=>p&&w.recipes.some(r=>r.id===p.id)&&countOk(p.servings))&&
    (w.plan.length?w.plan.some(p=>p.id===w.activeId):w.activeId===null)&&Array.isArray(w.checked)&&
    Array.isArray(w.removals)&&w.removals.every(v=>v&&w.recipes.some(r=>r.id===v.id)&&countOk(v.servings));
}
function notify(message,problem=false){
  const alert=$('notice');
  alert.firstElementChild.textContent=message;
  alert.classList.toggle('problem',problem);
  alert.hidden=!message;
}
function save(){
  try{
    localStorage.setItem(storageKey,JSON.stringify(state));
    storageError=false;
  }catch{storageError=true}
  statusText();
}
function statusText(){
  $('writeIssue').hidden=!storageError;
  $('status').innerHTML=!storageError&&state.recipes.length?icon('saved')+'已存於本機':'';
}
function download(name,body,type){
  const file=new Blob([body],{type:type+';charset=utf-8'});
  const a=document.createElement('a');
  a.download=name;
  a.href=URL.createObjectURL(file);
  document.body.append(a);
  a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
const saveOriginal=r=>download(r.title+'.json',JSON.stringify(r,null,2),'application/json');
const saveWork=()=>download('週末備餐工作檔.json',JSON.stringify(state,null,2),'application/json');
const csvField=value=>/[",\r\n]/.test(value)?'"'+String(value).replaceAll('"','""')+'"':value;
function saveCsv(){
  const lines=['itemId,name,variant,quantity,unit'];
  for(const row of shopping())lines.push([row.itemId,row.name,row.variant,row.amount,row.unit].map(csvField).join(','));
  download('購物清單.csv',lines.join('\r\n')+'\r\n','text/csv');
}
// Keep each decimal as a fraction until all same-unit contributions are summed.
function scaled(item,servings,yieldCount){
  const [mantissa,power]=String(item.quantity).split('e');
  const point=mantissa.indexOf('.');
  const places=(point<0?0:mantissa.length-point-1)-Number(power||0);
  return {num:BigInt(mantissa.replace('.',''))*BigInt(servings)*10n**BigInt(Math.max(0,-places)),
          den:BigInt(yieldCount)*10n**BigInt(Math.max(0,places))};
}
function decimal({num,den}){
  let digits=String(num/den), rest=num%den;
  if(!rest) return digits;
  let decimals='';
  while(rest&&decimals.replace(/^0+/,'').length<16){
    rest*=10n;
    decimals+=String(rest/den);
    rest%=den;
  }
  if(2n*rest>=den){
    const next=String(BigInt(digits+decimals)+1n).padStart(digits.length+decimals.length,'0');
    digits=next.slice(0,-decimals.length);
    decimals=next.slice(-decimals.length).replace(/0+$/,'');
  }
  return decimals?digits+'.'+decimals:digits;
}
function shopping(){
  const groups=new Map();
  for(const entry of state.plan){
    const recipe=byId(entry.id);
    for(const item of recipe.ingredients){
      const key=JSON.stringify([item.itemId,item.unit]);
      const q=scaled(item,entry.servings,recipe.servings);
      const row=groups.get(key);
      if(!row) groups.set(key,{...item,key,...q});
      else if(row.den===q.den) row.num+=q.num;
      else {
        row.num=row.num*q.den+q.num*row.den;
        row.den*=q.den;
      }
    }
  }
  const rows=Array.from(groups.values());
  const order=[...new Set(rows.map(r=>r.name))];
  return rows.sort((a,b)=>order.indexOf(a.name)-order.indexOf(b.name)).map(r=>({...r,amount:decimal(r)}));
}
const ingredient=item=>`<span class="ingredient">${esc(item.name)}${item.variant?` <small>${esc(item.variant)}</small>`:''}</span>`;
const amount=(item,n)=>`<span class="amount"><b>${n}</b> <span>${item.unit}</span></span>`;
function updateTally(){
  const total=$('list').children.length;
  $('tally').textContent=`已買 ${state.checked.length} / ${total} 項`;
  $('line').style.width=(total?100*state.checked.length/total:0)+'%';
  $('clear').hidden=!state.checked.length;
}
function showShopping(previous=new Map()){
  const rows=shopping();
  state.checked=state.checked.filter(key=>rows.some(r=>r.key===key&&(!previous.has(key)||previous.get(key)===r.amount)));
  $('list').innerHTML=rows.map((row,index)=>`
    <li><label>
      <input type="checkbox" value="${index}" ${state.checked.includes(row.key)?'checked':''}>
      ${ingredient(row)}${amount(row,row.amount)}
    </label></li>`).join('');
  [...$('list').querySelectorAll('input')].forEach((el,i)=>{
    el.onchange=()=>{
      const k=rows[i].key;
      state.checked=el.checked?[...state.checked,k]:state.checked.filter(key=>key!==k);
      updateTally();save();
    };
    if(previous.has(rows[i].key)&&previous.get(rows[i].key)!==rows[i].amount)el.closest('li').classList.add('changed');
  });
  updateTally();
}
const beforeChange=()=>new Map(shopping().map(r=>[r.key,r.amount]));
function measurements(entry){
  const r=byId(entry.id);
  return r.ingredients.map(i=>`<li>${ingredient(i)}${amount(i,decimal(scaled(i,entry.servings,r.servings)))}</li>`).join('');
}
function setActive(id){
  if(state.activeId===id)return;
  state.activeId=id;
  [...$('cards').children].forEach((card,i)=>{
    const selected=state.plan[i].id===id;
    card.classList.toggle('active',selected);
    card.querySelector('.pick').setAttribute('aria-pressed',String(selected));
  });
  save();
}

function renderCards(){
  $('dishCount').textContent=state.plan.length+' 道';
  $('cards').innerHTML=state.plan.map((e,i)=>{
    const r=byId(e.id),title=esc(r.title),active=state.activeId===r.id;
    return `<article class="card${active?' active':''}" aria-labelledby="name-${i}">
      <button class="pick" aria-pressed="${active}" aria-label="選取${title}">${plate(r)}<span id="name-${i}">${title}</span></button>
      <button class="plain icon remove" aria-label="移除${title}" title="移除${title}">${icon('trash')}</button>
      <div class="adjust">
        <div class="stepper">
          <button class="plain icon less" aria-label="減少${title}份數" ${e.servings===1?'disabled':''}>${icon('minus')}</button>
          <label><input type="number" min="1" step="1" inputmode="numeric" required value="${e.servings}" aria-label="${title}份數"><span>份</span></label>
          <button class="plain icon more" aria-label="增加${title}份數">${icon('plus')}</button>
        </div>
        <button class="plain swap" aria-haspopup="dialog" ${state.plan.length>1?'':'hidden'}>${icon('switch')}切換菜色</button>
      </div>
      <div class="error" role="alert" hidden>請輸入大於 0 的整數</div>
      <div class="meta">
        <button class="plain disclose" aria-controls="detail-${i}" aria-expanded="false">${icon('down')}食材用量</button>
        <button class="plain original" aria-label="下載${title}原食譜 ${r.servings} 份 JSON" title="下載原食譜 JSON">${icon('download')}原食譜 ${r.servings} 份</button>
      </div>
      <ul class="detail" id="detail-${i}" hidden>${measurements(e)}</ul>
    </article>`;
  }).join('');
  [...$('cards').children].forEach((card,i)=>{
    const entry=state.plan[i];
    const find=s=>card.querySelector(s);
    const input=find('input'),less=find('.less'),error=find('.error');
    const activate=()=>setActive(entry.id);
    const resizeInput=()=>input.style.width=Math.max(2,input.value.length+.9)+'ch';
    resizeInput();
    function adjust(next,typed=false){
      if(!countOk(next)){
        error.hidden=false;
        input.setAttribute('aria-invalid','true');
        return;
      }
      activate();error.hidden=true;input.removeAttribute('aria-invalid');
      if(!typed)input.value=next;
      resizeInput();
      if(entry.servings===next)return;
      const previous=beforeChange();
      entry.servings=next;
      less.disabled=next===1;
      find('.detail').innerHTML=measurements(entry);
      showShopping(previous);
      save();
      $('live').textContent=`${byId(entry.id).title} ${next} 份，購物清單已更新`;
    }
    input.onfocus=activate;
    input.oninput=()=>adjust(input.valueAsNumber,true);
    input.onblur=()=>adjust(entry.servings);
    input.onkeydown=e=>{
      if(e.key==='Enter'){e.preventDefault(); if(input.validity.valid)input.blur();else input.reportValidity()}
    };
    less.onclick=()=>adjust(entry.servings-1);
    find('.more').onclick=()=>adjust(entry.servings+1);
    find('.pick').onclick=()=>state.plan.length>1&&narrow.matches?switchDish():activate();
    find('.swap').onclick=switchDish;
    find('.remove').onclick=()=>removeDish(i);
    find('.original').onclick=()=>saveOriginal(byId(entry.id));
    find('.disclose').onclick=event=>{
      activate();
      const detail=find('.detail');
      detail.hidden=!detail.hidden;
      event.currentTarget.setAttribute('aria-expanded',String(!detail.hidden));
    };
  });
}
function switchDish(){
  $('dishes').innerHTML=state.plan.map(p=>{
    const r=byId(p.id),active=p.id===state.activeId;
    return `<button class="plain" aria-pressed="${active}">${plate(r)}<span>${esc(r.title)}</span><strong>${p.servings} 份</strong>${active?icon('check'):''}</button>`;
  }).join('');
  [...$('dishes').children].forEach((btn,i)=>btn.onclick=()=>{
    $('switcher').close();setActive(state.plan[i].id);focusDish();
  });
  $('switcher').showModal();
}
const narrow=matchMedia('(max-width: 51rem)');
function focusDish(){
  const active=$('cards').querySelector('.active .pick');
  if(active)active.focus({preventScroll:true});
}
function removeDish(index){
  const before=beforeChange();
  const [entry]=state.plan.splice(index,1);
  const active=state.activeId===entry.id;
  const now=beforeChange();
  const checked=state.checked.filter(key=>before.get(key)!==now.get(key)).map(key=>[key,before.get(key)]);
  state.removals.push({...entry,index,active,checked});
  state.undoFolded=false;
  if(active) state.activeId=(state.plan[index]||state.plan.at(-1))?.id??null;
  notify('');render(before);save();
  $('undo').focus({preventScroll:true});
  $('undoBar').scrollIntoView({block:'nearest'});
}
function undo(){
  const entry=state.removals.pop();
  if(!entry)return;
  const before=beforeChange();
  state.plan.splice(entry.index,0,{id:entry.id,servings:entry.servings});
  if(entry.active||!state.activeId)state.activeId=entry.id;
  render(before);
  const now=beforeChange();
  for(const [key,value] of entry.checked||[]){
    if(value===now.get(key)&&!state.checked.includes(key)) state.checked.push(key);
  }
  showShopping();save();focusDish();
  $('live').textContent=`已復原${byId(entry.id).title} ${entry.servings} 份`;
}


function updatePending(){
  $('add').disabled=!pending.size;
  $('add').textContent='加入備餐'+(pending.size?`（${pending.size} 道）`:'');
  const available=state.recipes.length-state.plan.length;
  $('all').hidden=!available;
  $('all').textContent=pending.size===available?'取消全選':'全選';
}
function catalog(){
  $('recipeCount').textContent=state.recipes.length+' 道';
  $('choices').innerHTML=state.recipes.map(r=>{
    const p=planned(r.id);
    return `<div class="choice">
      <label><input type="checkbox" ${p?'disabled checked':pending.has(r.id)?'checked':''}>
        ${plate(r)}
        <span class="recipe-name">${esc(r.title)}
          <small>${p?`備餐中 · ${p.servings} 份`:`原食譜 ${r.servings} 份 · ${r.ingredients.length} 種食材`}</small>
        </span>
      </label>
      <button class="plain icon original" title="下載原食譜 JSON" aria-label="下載${esc(r.title)}原食譜 JSON">${icon('download')}</button>
    </div>`;
  }).join('');
  [...$('choices').children].forEach((choice,index)=>{
    const r=state.recipes[index];
    choice.querySelector('input').onchange=event=>{
      if(event.target.checked) pending.add(r.id);
      else pending.delete(r.id);
      updatePending();
    };
    choice.querySelector('button').onclick=()=>saveOriginal(r);
  });
  updatePending();
}
function showLibrary(){
  $('library').append($('catalog'));
  $('catalog').hidden=false;
  $('closeLibrary').hidden=false;
  $('importIssue').hidden=true;
  catalog();
  $('library').showModal();
}
function render(previous){
  const working=state.plan.length>0;
  const has=state.recipes.length>0;
  $('start').hidden=has;
  $('saveWork').hidden=!has;
  $('workMenu').hidden=!has;
  $('openWork').classList.toggle('loaded',has);
  $('shelf').hidden=!has||working;
  $('workspace').hidden=!working;
  $('shelf').append($('catalog'));
  $('catalog').hidden=!has||working;
  $('closeLibrary').hidden=true;
  if(!working&&has) catalog();
  if(working) renderCards();
  showShopping(previous);
  const removed=state.removals.at(-1);
  $('undoBar').hidden=!removed||(working&&state.undoFolded===true);
  $('compactUndo').hidden=!removed||!state.undoFolded;
  if(removed)$('compactUndo').title=$('compactUndo').ariaLabel='復原移除'+byId(removed.id).title;
  if(removed) $('undoBar').firstElementChild.textContent=`已移除 ${byId(removed.id).title}（${removed.servings} 份）`;
  statusText();
}
function add(){
  if(!pending.size)return;
  const before=beforeChange();
  const additions=state.recipes.filter(r=>pending.has(r.id)&&!planned(r.id)).map(r=>({id:r.id,servings:r.servings}));
  if(!additions.length)return;
  state.plan.push(...additions);
  state.activeId=additions[0].id;
  state.removals=state.removals.filter(r=>!pending.has(r.id));
  pending.clear();
  if($('library').open)$('library').close();
  notify('');
  render(before);
  save();
  focusDish();
  $('cards').querySelector('.active').scrollIntoView({block:'nearest'});
}
function ingest(recipes,errors=[]){
  const before=beforeChange();
  let changed=0;
  for(const r of recipes){
    const index=state.recipes.findIndex(old=>old.id===r.id);
    if(index<0)state.recipes.push(r);
    else {state.recipes[index]=r;changed++}
  }
  let problem=errors.length?`無法匯入 ${errors.join('、')}，請選用單道食譜 JSON。`:'';
  if(!$('library').open){
    render(before);
    if(state.plan.length)showLibrary();
  }else{
    catalog();renderCards();showShopping(before);
  }
  const feedback=problem||(changed?`已更新 ${changed} 道同編號食譜。`:'');
  $('importIssue').hidden=!feedback||!state.recipes.length;
  $('importIssue').textContent=feedback;
  notify(!state.recipes.length?problem:'',true);
  if(recipes.length){
    save();
    const index=state.recipes.findIndex(r=>r.id===recipes[0].id);
    $('choices').children[index].scrollIntoView({block:'nearest'});
  }
}
async function readRecipes(files){
  const good=[],bad=[];
  for(const file of files){
    try{
      const r=JSON.parse(await file.text());
      if(recipeOk(r))good.push(r); else bad.push(file.name);
    }catch{bad.push(file.name)}
  }
  ingest(good,bad);
}
function restoreWork(){
  state=proposed;
  state.undoFolded=true;
  pending.clear();
  proposed=null;
  $('replace').close();
  $('importIssue').hidden=true;
  notify('');
  render();
  save();
  window.scrollTo(0,0);
}
async function readWork(file){
  if(!file)return;
  try{
    const w=JSON.parse(await file.text());
    if(!workOk(w))throw Error();
    proposed=w;
  }catch{
    notify('無法開啟工作檔，請選用「下載工作檔」產生的 JSON。',true);
    $('notice').scrollIntoView({block:'nearest'});
    return;
  }
  if(!state.recipes.length)restoreWork();
  else {
    $('incoming').textContent=`新檔有 ${proposed.recipes.length} 道食譜、${proposed.plan.length} 道備餐，將取代目前的 ${state.recipes.length} 道食譜與安排。`;
    $('replace').showModal();
  }
}
$('all').onclick=()=>{
  const available=state.recipes.filter(r=>!planned(r.id));
  pending=pending.size===available.length?new Set():new Set(available.map(r=>r.id));
  catalog();
};
$('add').onclick=add;
$('demo').onclick=()=>ingest(examples);
$('choose').onclick=showLibrary;
$('closeLibrary').onclick=()=>$('library').close();
$('undo').onclick=undo;
$('compactUndo').onclick=undo;
$('hideUndo').onclick=()=>{
  state.undoFolded=true;
  $('undoBar').hidden=true;
  $('compactUndo').hidden=!state.plan.length;
  save();
};
$('notice').lastElementChild.onclick=()=>notify('');
$('retry').onclick=save;
$('csv').onclick=saveCsv;
$('clear').onclick=()=>{state.checked=[]; showShopping();save()};
$('clear').textContent='清除勾選';
$('workMenu').onclick=()=>$('work').showModal();
$('workOpen').onclick=$('openWork').onclick=()=>{$('work').close();$('workFile').click()};
$('workSave').onclick=$('saveWork').onclick=$('backup').onclick=saveWork;
$('confirm').onclick=restoreWork;
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('[data-import]').forEach(b=>b.onclick=()=>$('recipeFiles').click());
$('recipeFiles').onchange=e=>{readRecipes([...e.target.files]);e.target.value=''};
$('workFile').onchange=e=>{readWork(e.target.files[0]);e.target.value=''};
document.ondragover=e=>{
  if(!e.dataTransfer.types.includes('Files'))return;
  e.preventDefault();
  $('drop').hidden=!!document.querySelector('dialog[open]');
};
document.ondragleave=e=>{if(!e.relatedTarget)$('drop').hidden=true};
document.ondrop=e=>{
  e.preventDefault();$('drop').hidden=true;
  if(!document.querySelector('dialog[open]')||$('library').open)readRecipes([...e.dataTransfer.files]);
};
document.onkeydown=e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!e.shiftKey&&e.target.tagName!=='INPUT'&&!document.querySelector('dialog[open]')&&state.removals.length){
    e.preventDefault();undo();
  }
};
try{
  const previous=localStorage.getItem(storageKey);
  if(previous){
    const saved=JSON.parse(previous);
    if(workOk(saved))state=saved;
  }
}catch{storageError=true}
render();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./worker.js');

