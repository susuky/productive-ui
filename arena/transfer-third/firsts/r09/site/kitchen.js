(function setup() {
  'use strict';
  const $=selector=>document.querySelector(selector);
  const svg=iconSVG;
  const encode=value=>String(value).replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'})[ch]);
  const storageKey=`weekend-kitchen:${new URL('./',location.href).pathname}`;
  const empty=()=>({recipes:[],plan:[],active:null,examplesAvailable:false,checked:[],removed:null});
  let state=empty();
  let offered=null;
  let expanded=false;
  let totals=[];
  const forId=id=>state.recipes.find(recipe=>recipe.id===id);
  const planFor=id=>state.plan.find(entry=>entry.id===id);
  const keyOf=item=>JSON.stringify([item.itemId,item.unit]);
  const positive=value=>Number.isFinite(value)&&value>0;
  const label=value=>typeof value==='string'&&value.trim().length>0;
  const validRecipe=recipe=>recipe && label(recipe.id) && label(recipe.title) && Number.isInteger(recipe.servings) && positive(recipe.servings)
    && Array.isArray(recipe.ingredients) && recipe.ingredients.length>0
    && recipe.ingredients.every(item=>item && label(item.itemId) && label(item.name) && typeof item.variant==='string' && positive(item.quantity) && ['g','ml','個'].includes(item.unit));
  function readWork(store) {
    if(!store || !Array.isArray(store.recipes) || !store.recipes.every(validRecipe) || !Array.isArray(store.plan)) throw new Error();
    const ids=new Set(store.recipes.map(r=>r.id));
    const planned=new Set(store.plan.map(p=>p.id));
    if(ids.size!==store.recipes.length || planned.size!==store.plan.length || !store.plan.every(p=>ids.has(p.id)&&positive(p.servings)) ||
      (store.plan.length?!planned.has(store.active):store.active!==null)) throw new Error();
    return {...empty(),recipes:store.recipes,plan:store.plan,active:store.active,examplesAvailable:Boolean(store.examplesAvailable),checked:Array.isArray(store.checked)?store.checked:[],
      removed:store.removed&&ids.has(store.removed.id)&&positive(store.removed.servings)&&!planned.has(store.removed.id)?store.removed:null};
  }
  function save() {
    try {
      localStorage.setItem(storageKey,JSON.stringify(state));
      $('#saveWarning').hidden=true;
      $('#saveStatus').innerHTML=svg('saved',16)+'已存於本機';
    } catch {
      $('#saveStatus').textContent='';
      $('#saveWarning').hidden=false;
    }
  }
  function note(message='',problem=false) {
    const box=$('#picker').open?$('#pickNotice'):$('#notice');
    box.hidden=!message;
    box.classList.toggle('problem',problem);
    box.innerHTML=message?`<span>${encode(message)}</span><button class="round" data-action="hideNotice" aria-label="關閉提示">${svg('close')}</button>`:'';
  }
  function announce(message) { $('#announcer').textContent=message }
  function amount(quantity) {
    // Render and export the same decimal, without binary floating point tails.
    const value=String(Number(quantity.toPrecision(14)));
    if(!value.includes('e')) return value;
    const [coefficient,exp]=value.split('e');
    const digits=coefficient.replace('.','');
    const point=1+Number(exp);
    return point<=0?'0.'+'0'.repeat(-point)+digits:digits.padEnd(point,'0');
  }
  function scaled(item,recipe,portion) {
    return item.quantity*portion.servings/recipe.servings;
  }
  function combine() {
    const groups=new Map();
    const names=new Map();
    for(const portion of state.plan) {
      const recipe=forId(portion.id);
      for(const item of recipe.ingredients) {
        const key=keyOf(item);
        if(!names.has(item.name)) names.set(item.name,names.size);
        if(!groups.has(key)) groups.set(key,{...item,quantity:0});
        groups.get(key).quantity+=scaled(item,recipe,portion);
      }
    }
    return [...groups.values()].sort((a,b)=>names.get(a.name)-names.get(b.name) || a.variant.localeCompare(b.variant,'zh-Hant') || a.unit.localeCompare(b.unit));
  }
  function download(filename,data,type) {
    const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
    const anchor=document.createElement('a');
    anchor.href=url;
    anchor.download=filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  }
  function exportJSON(filename,obj) {
    download(filename,JSON.stringify(obj,null,2)+'\n','application/json');
  }
  function csv() {
    const quote=value=>/[",\r\n]/.test(value)?`"${value.replaceAll('"','""')}"`:value;
    const rows=totals.map(i=>[i.itemId,i.name,i.variant,amount(i.quantity),i.unit].map(quote).join(','));
    download('購物清單.csv',['itemId,name,variant,quantity,unit',...rows,''].join('\r\n'),'text/csv');
  }
  function itemTitle(item,disambiguate=false) {
    return `<span class="ingredient">${encode(item.name)}${item.variant?` <span class="variety">${encode(item.variant)}</span>`:''}${disambiguate?` <small>${encode(item.itemId)}</small>`:''}</span>`;
  }
  function number(item,quantity) {
    return `<span class="quantity">${amount(quantity)}<span class="unit">${item.unit}</span></span>`;
  }
  function tally() {
    $('#tally').textContent=totals.length?(state.checked.length?`已買 ${state.checked.length}/${totals.length}`:`${totals.length} 項`):'';
  }
  function shopping(changing=false) {
    const before=new Map(totals.map(i=>[keyOf(i),i.quantity]));
    totals=combine();
    const kept=new Set(totals.filter(i=>!changing || i.quantity<=before.get(keyOf(i))).map(keyOf));
    state.checked=state.checked.filter(key=>kept.has(key));
    const emptyList=!totals.length;
    $('#csv').disabled=emptyList;
    tally();
    if(emptyList) {
      $('#groceries').innerHTML=`<div class="empty">${marketArt()}<p>選好料理，就能在這裡核對食材。</p></div>`;
      return;
    }
    const labels=new Map();
    for(const item of totals) {
      const key=JSON.stringify([item.name,item.variant,item.unit]);
      labels.set(key,(labels.get(key)||0)+1);
    }
    $('#groceries').innerHTML=totals.map((item,i)=>{
      const key=keyOf(item);
      const duplicate=labels.get(JSON.stringify([item.name,item.variant,item.unit]))>1;
      const changed=changing && before.get(key)!==item.quantity;
      return `<label class="line${changed?' changed':''}"><input type="checkbox" data-index="${i}" ${state.checked.includes(key)?'checked':''}>${itemTitle(item,duplicate)}${number(item,item.quantity)}</label>`;
    }).join('');
  }
  function listRecipes() {
    const source=state.recipes.length&&!state.examplesAvailable?state.recipes:[...state.recipes,...examples.filter(r=>!forId(r.id))];
    const list=source.map((recipe,i)=>{
      const selected=planFor(recipe.id);
      const action=selected?'select':'add';
      const title=encode(recipe.title);
      const extra=source.some(r=>r.title===recipe.title&&r.id!==recipe.id)?` · ${encode(recipe.id)}`:'';
      return `<div class="choice">
        <button class="recipe" data-action="${action}" data-i="${i}"><span class="sr">${selected?'切換到':'加入菜單'} </span>
          ${dishArt(recipe)}
          <span class="recipeName"><b>${title}</b><small>原配方 ${recipe.servings} 份 · ${recipe.ingredients.length} 項食材${extra}</small></span>
          <span class="add${selected?' included':''}">${svg(selected?'check':'plus',20)}${selected?'<span>已加入</span>':''}</span>
        </button>
        <button data-action="original" data-i="${i}" class="round original" aria-label="下載 ${title} 原配方 JSON" title="下載原配方 JSON">${svg('download',18)}</button>
      </div>`;
    });
    if(!state.recipes.length) list.unshift('<p class="caption">範例食譜</p>');
    else if(state.examplesAvailable && source.length>state.recipes.length) list.splice(state.recipes.length,0,'<p class="caption">範例食譜</p>');
    return list.join('');
  }
  function refreshPicker() {
    $('#choices').innerHTML=listRecipes();
    $('#done').textContent=state.plan.length?`完成 · ${state.plan.length} 道`:'完成';
  }
  function showPicker() {
    note();
    refreshPicker();
    $('#pickNotice').hidden=true;
    $('#picker').showModal();
    $('#choices').scrollTop=0;
  }
  function portions() {
    const recipe=forId(state.active);
    const portion=planFor(state.active);
    if(!recipe) return;
    $('#portions').innerHTML=recipe.ingredients.map(item=>`<div class="line">${itemTitle(item)}${number(item,scaled(item,recipe,portion))}</div>`).join('');
    $('#decrease').disabled=portion.servings<=1;
    $('#servings').style.width=Math.max(2,String(portion.servings).length+0.4)+'ch';
  }
  function drawDish() {
    const recipe=forId(state.active);
    if(!recipe) { $('#focus').replaceChildren();return }
    const title=encode(recipe.title);
    const n=planFor(recipe.id).servings;
    const index=state.recipes.indexOf(recipe);
    $('#focus').innerHTML=`
      <div class="feature">
        ${dishArt(recipe)}
        <div class="dishEditor">
          <h3 tabindex="-1" id="dishTitle">${title}</h3>
          <div class="stepper" role="group" aria-label="${title} 份數">
            <button id="decrease" data-action="decrease" aria-label="減少一份">${svg('minus',22)}</button>
            <label><input type="number" id="servings" inputmode="decimal" step="any" min="0" aria-label="${title} 份數" value="${n}">份</label>
            <button data-action="increase" aria-label="增加一份">${svg('plus',22)}</button>
          </div>
        </div>
        <button class="round remove" data-action="remove" data-i="${index}" aria-label="移除 ${title}" title="從菜單移除">${svg('close',22)}</button>
      </div>
      <div class="fold">
        <button id="viewAmounts" aria-expanded="${expanded}" aria-controls="portions" data-action="amounts">食材用量${svg('down',16)}</button>
        <button class="saveOriginal" data-action="original" data-i="${index}" aria-label="下載 ${title} 原配方 ${recipe.servings} 份 · JSON" title="下載原配方 JSON">${svg('download',17)}原配方 ${recipe.servings} 份 · JSON</button>
      </div>
      <div id="portions" ${expanded?'':'hidden'}></div>`;
    portions();
  }
  function draw() {
    const count=state.plan.length;
    const swap=count>1?`<button id="swap" data-action="switch" aria-label="切換菜色，共 ${count} 道" aria-controls="others" aria-expanded="false">${count} 道 ${svg('down',16)}</button>`:'';
    $('#menuTitle').innerHTML=count?`本次菜單<small class="${swap?'desktop':''}">${count} 道</small>${swap}`:'挑選食譜';
    $('#pick').hidden=!count;
    $('#shelf').innerHTML=count?'':listRecipes();
    drawDish();
    $('#others').classList.remove('open');
    $('#others').innerHTML=state.plan.filter(p=>p.id!==state.active).map(p=>{
      const r=forId(p.id);
      const i=state.recipes.indexOf(r);
      return `<div class="other"><button class="recipe" data-action="select" data-i="${i}" aria-label="切換到 ${encode(r.title)} ${p.servings} 份">
        ${dishArt(r)}<span class="recipeName">${encode(r.title)}</span><span class="yield">${p.servings} 份</span>${svg('next',18)}
        </button><button class="round" data-action="remove" data-i="${i}" aria-label="移除 ${encode(r.title)}" title="從菜單移除">${svg('close',18)}</button></div>`;
    }).join('');
    const undo=state.removed;
    $('#undoArea').hidden=!undo;
    $('#undoArea').innerHTML=undo?`<span>已移除「${encode(forId(undo.id).title)}」${undo.servings} 份</span><button data-action="undo">${svg('undo',17)}復原</button>`:'';
    shopping();
    if($('#picker').open) refreshPicker();
  }
  function commit() { draw(); save() }
  function bringActive() {
    if($('#picker').open) $('#picker').close();
    const target=$('#dishTitle')||$('#menuTitle');
    target.focus({preventScroll:true});
    if(target.getBoundingClientRect().top<0 || target.getBoundingClientRect().bottom>window.innerHeight-110) $('#menu').scrollIntoView({block:'start'});
  }
  function add(r) {
    if(!forId(r.id)) {
      state.recipes.push(r);
      state.examplesAvailable=true;
    }
    if(!planFor(r.id)) state.plan.push({id:r.id,servings:r.servings});
    if(state.removed?.id===r.id) state.removed=null;
    state.active=r.id;
    expanded=false;
    commit();
    if($('#picker').open) {
      const box=$('#choices');
      box.querySelector(`[data-i="${state.recipes.indexOf(forId(r.id))}"]`)?.focus({preventScroll:true});
      announce(`${r.title} 已加入菜單`);
    } else bringActive();
  }
  function remove(r) {
    const index=state.plan.findIndex(p=>p.id===r.id);
    const [old]=state.plan.splice(index,1);
    state.removed={...old,index,wasActive:state.active===r.id,checked:[...state.checked]};
    if(state.active===r.id) state.active=state.plan[index]?.id??state.plan.at(-1)?.id??null;
    expanded=false;
    commit();
    $('#undoArea button').focus();
  }
  function undo() {
    const old=state.removed;
    if(!old) return;
    state.plan.splice(old.index,0,{id:old.id,servings:old.servings});
    if(old.wasActive||!state.active) state.active=old.id;
    const existing=new Set(totals.map(keyOf));
    state.checked.push(...(old.checked||[]).filter(k=>!existing.has(k)));
    state.removed=null;
    commit();
    bringActive();
    announce(`已復原 ${forId(old.id).title} ${old.servings} 份`);
  }
  function changePortion(value,manual=false) {
    const planned=planFor(state.active);
    if(!positive(value)) return;
    if(!manual) $('#servings').value=value;
    if(planned.servings===value) return;
    planned.servings=value;
    portions();
    shopping(true);
    save();
    announce(`${forId(state.active).title} ${value} 份，購物清單已更新`);
  }
  function importFiles(files) {
    return Promise.all(files.map(async file=>{
      try {
        const recipe=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
        return validRecipe(recipe)?{recipe}:{error:file.name};
      } catch { return {error:file.name} }
    })).then(results=>{
      const rejected=[];
      const fresh=[];
      let updated=0;
      for(const result of results) {
        if(result.error) {rejected.push(result.error);continue}
        const recipe=result.recipe;
        const index=state.recipes.findIndex(r=>r.id===recipe.id);
        if(index===-1) {state.recipes.push(recipe);fresh.push(recipe)}
        else {state.recipes[index]=recipe;updated++}
      }
      if(fresh.length||updated) {
        state.examplesAvailable=false;
        commit();
        if(state.plan.length&&!$('#picker').open) showPicker();
      }
      const feedback=[];
      if(fresh.length) feedback.push(`已匯入 ${fresh.length} 道食譜`);
      if(updated) feedback.push(`已更新 ${updated} 道同 ID 食譜`);
      if(rejected.length) feedback.push(`${rejected.join('、')} 格式不符，請選擇單道食譜 JSON`);
      note(feedback.join('。'),rejected.length>0);
      if(fresh.length) {
        const container=$('#picker').open?$('#choices'):$('#shelf');
        const entry=container.querySelector(`button[data-i="${state.recipes.indexOf(fresh[0])}"]`);
        entry?.focus({preventScroll:true});
        if(entry && entry.getBoundingClientRect().top>window.innerHeight-90) entry.scrollIntoView({block:'center'});
      }
    });
  }
  function restore() {
    state=offered;
    offered=null;
    expanded=false;
    note();
    commit();
    window.scrollTo(0,0);
    announce(`工作檔已開啟，共 ${state.recipes.length} 道食譜`);
  }
  async function openFile(file) {
    try {
      offered=readWork(JSON.parse((await file.text()).replace(/^\uFEFF/,'')));
    } catch {note('請選擇備餐工作檔 JSON。單道食譜請用「匯入食譜」。',true);return}
    if(!state.recipes.length) restore();
    else {
      $('#replaceInfo').textContent=`「${file.name}」含 ${offered.recipes.length} 道食譜，將取代本機的食譜與菜單。`;
      $('#replace').showModal();
    }
  }
  document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=svg(el.dataset.icon)});
  $('#recipesFile').onchange=e=>{
    const files=Array.from(e.target.files);
    e.target.value='';
    if(files.length) importFiles(files);
  };
  $('#openWork').onclick=()=>$('#workFile').click();
  $('#workFile').onchange=e=>{
    const file=e.target.files[0];
    e.target.value='';
    if(file) openFile(file);
  };
  $('#saveWork').onclick=()=>exportJSON('週末備餐工作檔.json',state);
  $('#confirmOpen').onclick=()=>{$('#replace').close();restore()};
  $('#retry').onclick=save;
  $('#csv').onclick=csv;
  $('#pick').onclick=showPicker;
  $('#groceries').onchange=e=>{
    const key=keyOf(totals[e.target.dataset.index]);
    if(e.target.checked) state.checked.push(key);
    else state.checked=state.checked.filter(k=>k!==key);
    tally();save();
  };
  $('#focus').oninput=e=>{
    if(e.target.id==='servings') changePortion(e.target.valueAsNumber,true);
  };
  $('#focus').addEventListener('focusout',e=>{
    if(e.target.id!=='servings') return;
    if(!positive(e.target.valueAsNumber)) announce('份數須大於零，已保留上一次的份數');
    if(planFor(state.active)) e.target.value=planFor(state.active).servings;
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Enter' && e.target.id==='servings') e.target.blur();
    if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='z' && !e.shiftKey && !e.target.matches('input') && state.removed && !$('dialog[open]')) {e.preventDefault();undo()}
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-action]');
    if(!button) return;
    const i=Number(button.dataset.i);
    const available=[...state.recipes,...examples.filter(r=>!forId(r.id))];
    const recipe=available[i];
    const current=planFor(state.active)?.servings;
    switch(button.dataset.action) {
      case 'import': $('#recipesFile').click();break;
      case 'dismiss': $('#picker').close();bringActive();break;
      case 'hideNotice': button.parentElement.hidden=true;break;
      case 'cancelOpen': $('#replace').close();offered=null;break;
      case 'add': note();add(recipe);break;
      case 'original': exportJSON(`${recipe.title}.json`,recipe);break;
      case 'select':
        state.active=recipe.id;expanded=false;commit();bringActive();break;
      case 'switch':
        button.setAttribute('aria-expanded',String($('#others').classList.toggle('open')));break;
      case 'decrease': changePortion(Number(amount(current-1)));if(button.disabled) $('#servings').focus();break;
      case 'increase': changePortion(Number(amount(current+1)));break;
      case 'undo': undo();break;
      case 'remove': remove(recipe);break;
      case 'amounts':
        expanded=!expanded;
        button.setAttribute('aria-expanded',String(expanded));$('#portions').hidden=!expanded;break;
    }
  });
  try {
    const local=localStorage.getItem(storageKey);
    if(local) {
      state=readWork(JSON.parse(local));
      $('#saveStatus').innerHTML=svg('saved',16)+'已存於本機';
    }
  } catch {$('#saveWarning').hidden=false}
  draw();
  if('serviceWorker' in navigator && location.protocol!=='file:') {
    navigator.serviceWorker.register('./sw.js').catch(()=>note('未能快取頁面，請連線後重新開啟。',true));
  }
})();
