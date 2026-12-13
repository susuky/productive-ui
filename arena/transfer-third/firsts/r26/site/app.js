'use strict';
const $=id=>document.getElementById(id);
const paths={
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', close:'M6 6l12 12M6 18L18 6',
  folder:'M2 18V5q0-2 2-2h5l3 3h7q2 0 2 2v2M2 19l3-9h17l-3 10H3z',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  upload:'M12 16V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  check:'M4 12l5 5L20 6', trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
  back:'M9 5L3 11l6 6M3 11h11q7 0 7 8', down:'M6 9l6 6 6-6', right:'M9 6l6 6-6 6',
  bag:'M4 8h16l1 13H3zM8 10V7q0-5 4-5t4 5v3',
  pot:'M2 10h20M4 10v7q0 4 4 4h8q4 0 4-4v-7M3 7Q12 2 21 7M11 4V2h2v2',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'
};
function icon(key){
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+paths[key]+'"/></svg>';
}
function safe(text){
  return String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
$('brand').insertAdjacentHTML('afterbegin',Art.logo);
$('list-title').insertAdjacentHTML('afterbegin',icon('bag'));
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));

const empty=()=>({recipes:[],plan:[],activeId:null,checked:[]});
const key='weekend-menu:'+new URL('.',location.href).pathname;
let state=empty(), removals=[], pending, groups=[], catalog=[], failedRead=false;
const hasText=s=>typeof s==='string'&&s.trim()!=='';
const servings=n=>Number.isSafeInteger(n)&&n>0;
function isRecipe(r){
  return r&&hasText(r.id)&&hasText(r.title)&&servings(r.servings)&&Array.isArray(r.ingredients)
    &&r.ingredients.every(i=>i&&hasText(i.itemId)&&hasText(i.name)&&typeof i.variant==='string'&&
    Number.isFinite(i.quantity)&&i.quantity>0&&['g','ml','個'].includes(i.unit));
}
function isWork(w){
  if(!w||!Array.isArray(w.recipes)||!w.recipes.every(isRecipe)||!Array.isArray(w.plan)
      ||!w.plan.every(p=>p&&w.recipes.some(r=>r.id===p.id)&&servings(p.servings)))return false;
  return [w.plan,w.recipes].every(a=>new Set(a.map(x=>x.id)).size===a.length)&&
    (w.plan.length?w.plan.some(p=>p.id===w.activeId):w.activeId===null)&&
    Array.isArray(w.checked)&&w.checked.every(k=>typeof k==='string');
}
const recipe=id=>state.recipes.find(x=>x.id===id);
const planned=id=>state.plan.find(x=>x.id===id);
function announce(text){ $('announce').textContent=text }
function save(){
  try{
    localStorage.setItem(key,JSON.stringify(state));
    $('saved').innerHTML=icon('check')+'已存於本機';
    $('warning').hidden=true;
  }catch{
    $('saved').textContent='';
    $('warning').hidden=false;
    $('warning').innerHTML='本機儲存失敗，請下載工作檔保留變更。<button data-act="retry">重試儲存</button>';
  }
}
try{
  const raw=localStorage.getItem(key);
  if(raw){
    const stored=JSON.parse(raw);
    if(!isWork(stored))throw Error();
    state=stored;
    $('saved').innerHTML=icon('check')+'已存於本機';
  }
}catch{failedRead=true}

// Add exact decimal fractions before formatting the combined amount once.
function amount(row,people,yieldCount){
  const [base,e=0]=String(row.quantity).split('e');
  const decimals=(base.split('.')[1]||'').length-Number(e);
  return [BigInt(base.replace('.',''))*BigInt(people)*10n**BigInt(Math.max(0,-decimals)),
    BigInt(yieldCount)*10n**BigInt(Math.max(0,decimals))];
}
function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
function decimal([a,b]){
  const whole=(a/b).toString();
  let rest=a%b;
  if(!rest)return whole;
  let fraction='',significant=0;
  while(rest&&significant<18){
    rest*=10n;
    const next=rest/b;
    fraction+=String(next);
    rest%=b;
    if(significant||next)significant++;
  }
  return whole+'.'+fraction.replace(/0+$/,'');
}
function combine(){
  const byId=new Map();
  for(const p of state.plan){
    const r=recipe(p.id);
    for(const i of r.ingredients){
      const key=JSON.stringify([i.itemId,i.unit]);
      if(!byId.has(key))byId.set(key,{...i,key,total:[0n,1n]});
      const group=byId.get(key);
      const [a,b]=group.total,[c,d]=amount(i,p.servings,r.servings);
      const common=gcd(b,d);
      group.total=[a*(d/common)+c*(b/common),b*(d/common)];
    }
  }
  const byName=new Map();
  for(const g of byId.values()){
    g.quantity=decimal(g.total);
    if(!byName.has(g.name))byName.set(g.name,[]);
    byName.get(g.name).push(g);
  }
  return [...byName.values()].sort((a,b)=>b.length-a.length).flat();
}
function recalculate(){
  const old=new Map(groups.map(g=>[g.key,g.quantity]));
  groups=combine();
  state.checked=groups.filter(g=>old.get(g.key)===g.quantity&&state.checked.includes(g.key)).map(g=>g.key);
}
function download(data,type,name){
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
const json=(obj,name)=>download(JSON.stringify(obj,null,2)+'\n','application/json',name+'.json');
function csv(){
  const fields=['itemId','name','variant','quantity','unit'];
  const quote=v=>/[,"\r\n]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
  const lines=groups.map(g=>fields.map(k=>quote(g[k])).join(','));
  download([fields.join(','),...lines].join('\r\n')+'\r\n','text/csv','購物清單.csv');
}

function libraryHTML(){
  catalog=state.recipes.length?state.recipes:examples;
  return '<div class="cards">'+catalog.map((r,i)=>{
    const p=planned(r.id),title=safe(r.title);
    return '<article class="card tone'+(i%4)+'" data-n="'+i+'">'+
      '<button class="choose" data-act="pick">'+
      Art.dish(r)+'<span class="card-title">'+title+'</span>'+
      '<span class="card-line"><span>'+(p?'目前 '+p.servings:'原配方 '+r.servings)+' 份</span><b class="add'+(p?' selected':'')+'">'+icon(p?'check':'plus')+(p?'調整':'加入')+'</b></span></button>'+
      '<button class="get" data-act="original" title="下載原食譜 JSON" aria-label="下載'+title+'原食譜 JSON">'+icon('download')+'</button></article>';
  }).join('')+'</div>';
}
function activeCard(r,p){
  const name=safe(r.title);
  return '<article class="active-card"><div class="portrait">'+Art.dish(r)+'</div>'+
    '<div class="details"><h3 tabindex="-1" id="active-title">'+name+'</h3>'+
    '<span class="yield">原配方 '+r.servings+' 份</span>'+
    '<div class="stepper"><button data-act="less" aria-label="減少一份" aria-disabled="'+(p.servings===1)+'">'+icon('minus')+'</button>'+
    '<label><input id="servings" aria-label="'+name+'份數" type="number" inputmode="numeric" min="1" step="1" style="width:'+Math.max(2.4,String(p.servings).length+0.3)+'ch" value="'+p.servings+'">份</label>'+
    '<button data-act="more" aria-label="增加一份">'+icon('plus')+'</button></div>'+
    '<button data-act="recipe" class="original" aria-label="下載'+name+'原食譜 JSON">'+icon('download')+'原食譜 JSON</button></div>'+
    '<button class="remove" data-act="remove" title="從菜單移除" aria-label="移除'+name+'">'+icon('trash')+'</button></article>';
}
function otherRows(){
  const others=state.plan.filter(p=>p.id!==state.activeId);
  if(!others.length)return '';
  return '<div class="others"><button class="toggle" data-act="toggle" aria-controls="rows" aria-expanded="false">'+
    '<span class="minis">'+others.slice(0,3).map(p=>Art.dish(recipe(p.id))).join('')+'</span>其他 '+others.length+' 道菜'+icon('down')+'</button>'+
    '<div id="rows">'+others.map(p=>{
      const r=recipe(p.id),name=safe(r.title);
      return '<div class="other" data-n="'+state.plan.indexOf(p)+'"><button class="switch" data-act="switch">'+
        Art.dish(r)+'<strong>'+name+'</strong><span>'+p.servings+' 份</span>'+icon('right')+'</button>'+
        '<button data-act="removeOther" class="remove" aria-label="移除'+name+'" title="從菜單移除">'+icon('trash')+'</button></div>';
    }).join('')+'</div></div>';
}
function renderMenu(){
  const n=state.plan.length;
  $('menu-title').innerHTML=n?'備餐菜單 <small>'+n+' 道</small>':(state.recipes.length?'食譜庫 <small>'+state.recipes.length+' 道</small>':'範例食譜');
  $('import').className=n?'':'primary';
  $('library').hidden=!n;
  $('planner').innerHTML=n?activeCard(recipe(state.activeId),planned(state.activeId))+otherRows():libraryHTML();
  const latest=removals.at(-1);
  $('undo').hidden=!latest;
  $('undo').innerHTML=latest?'<span>已移除「'+safe(recipe(latest.item.id).title)+'」</span><button data-act="undo">'+icon('back')+'復原</button>':'';
}
function progress(){
  $('progress').textContent=state.checked.length?'已買 '+state.checked.length+' / '+groups.length+' 項':state.plan.length+' 道菜，共 '+groups.length+' 項';
}
function renderShopping(){
  const has=groups.length>0;
  $('csv').disabled=!has;
  $('receipt').classList.toggle('empty',!has);
  $('shopping').innerHTML=has?'<div id="progress"></div><ul>'+groups.map((g,i)=>
    '<li><label><input type="checkbox" data-group="'+i+'" '+(state.checked.includes(g.key)?'checked':'')+'>'+
    '<span class="tick">'+icon('check')+'</span>'+Art.ingredient(g)+
    '<span class="what"><strong>'+safe(g.name)+'</strong> '+(g.variant?'<span class="variety">'+safe(g.variant)+'</span>':'')+'</span>'+
    '<span class="qty">'+g.quantity+' <span>'+g.unit+'</span></span></label></li>').join('')+'</ul>':
    '<div class="empty-body">'+Art.basket+'<h3>'+(state.plan.length?'這份菜單沒有食材':'想吃什麼，挑道菜吧！')+'</h3><p>'+(state.plan.length?'再選一道含食材的食譜。':'加入菜色後，這裡會合計食材用量。')+'</p></div>';
  if(has)progress();
}
function redraw(focusActive=false){
  renderMenu();renderShopping();
  if(focusActive){
    window.scrollTo(0,0);
    ($('active-title')||$('import')).focus({preventScroll:true});
  }
}
function updateCount(n){
  if(!servings(n))return;
  const p=planned(state.activeId);
  if(!$('servings').matches(':focus'))$('servings').value=n;
  $('servings').style.width=Math.max(2.4,String(n).length+0.3)+'ch';
  if(n===p.servings)return;
  p.servings=n;
  document.querySelector('[data-act="less"]').setAttribute('aria-disabled',String(n===1));
  recalculate();save();renderShopping();
  announce(recipe(p.id).title+' '+n+' 份，購物清單已更新');
}
function select(id){
  state.activeId=id;
  if(!planned(id)){
    state.plan.push({id,servings:recipe(id).servings});
    removals=removals.filter(x=>x.item.id!==id);
    recalculate();
  }
  save();redraw(true);
}
function remove(id){
  const at=state.plan.findIndex(p=>p.id===id);
  const [item]=state.plan.splice(at,1);
  const purchased=groups.filter(g=>state.checked.includes(g.key)).map(g=>[g.key,g.quantity]);
  removals.push({at,item,active:state.activeId,purchased});
  if(id===state.activeId)state.activeId=state.plan[Math.min(at,state.plan.length-1)]?.id??null;
  recalculate();save();redraw();
  $('undo').querySelector('button').focus({preventScroll:true});
  $('undo').scrollIntoView({block:'nearest'});
  announce('已移除'+recipe(id).title+'，可復原');
}
function undo(){
  const last=removals.pop();
  if(!last)return;
  state.plan.splice(last.at,0,last.item);
  state.activeId=planned(last.active)?last.active:last.item.id;
  const prev=new Map(groups.map(g=>[g.key,g.quantity]));
  recalculate();
  const bought=new Map(last.purchased);
  for(const g of groups){
    if(prev.get(g.key)!==g.quantity&&bought.get(g.key)===g.quantity)state.checked.push(g.key);
  }
  save();redraw(true);
  announce('已復原'+recipe(last.item.id).title+' '+last.item.servings+' 份');
}
function dialog(kind,title,body){
  $('sheet').dataset.content=kind;
  $('dialog-title').textContent=title;
  $('dialog-content').innerHTML=body;
  if(!$('sheet').open)$('sheet').showModal();
  $('sheet').scrollTop=0;
}
function library(){
  dialog('library','食譜庫','<div class="modalTools"><span>'+state.recipes.length+' 道食譜</span><button data-act="import">'+icon('upload')+'匯入食譜</button></div>'+libraryHTML());
}
function acceptWork(){
  state=pending;pending=null;removals=[];groups=combine();save();
  $('sheet').close();redraw(true);
  announce('已開啟工作檔，共 '+state.recipes.length+' 道食譜');
}
async function loadFiles(input){
  const files=[...input.files];input.value='';
  if(!files.length)return;
  const work=input===$('work-file');
  let name;
  try{
    const batch=[];
    for(const f of files){
      name=f.name;
      const data=JSON.parse(await f.text());
      if(work){
        if(!isWork(data))throw Error();
        pending=data;
        if(state.recipes.length){
          dialog('confirm','開啟工作檔','<p>「'+safe(name)+'」包含 '+pending.recipes.length+' 道食譜，將取代本機的食譜庫及菜單。</p><div class="buttons"><button data-act="close">取消</button><button class="primary" data-act="accept">開啟並取代</button></div>');
        }else acceptWork();
        return;
      }
      if(!isRecipe(data))throw Error();
      batch.push(data);
    }
    const all=new Map(batch.map(r=>[r.id,r]));
    state.recipes=[...all.values(),...state.recipes.filter(r=>!all.has(r.id))];
    recalculate();save();redraw();
    if(state.plan.length)library();else{$('sheet').close();window.scrollTo(0,0)}
    announce('已匯入 '+all.size+' 道食譜');
  }catch{
    dialog('error','檔案格式不符','<p>請檢查「'+safe(name)+'」。'+(work?'請選擇下載的 JSON 工作檔。':'請選擇每檔一道、含原始份數與食材用量的 JSON 食譜。')+'</p><button class="primary" data-act="'+(work?'open':'import')+'">重新選擇檔案</button>');
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');
  if(!b)return;
  const p=planned(state.activeId);
  const n=Number(b.closest('[data-n]')?.dataset.n);
  switch(b.dataset.act){
    case 'open':$('work-file').click();break;
    case 'import':$('recipe-file').click();break;
    case 'backup':json(state,'週末備餐工作檔');$('sheet').close();break;
    case 'files':dialog('files','工作檔','<p>包含所有食譜、菜單、目前份數和採買進度。</p><div class="file-buttons"><button class="primary" data-act="open">'+icon('folder')+'開啟工作檔</button><button class="secondary" data-act="backup">'+icon('download')+'下載工作檔</button></div>');break;
    case 'accept':acceptWork();break;
    case 'retry':save();break;
    case 'close':$('sheet').close();break;
    case 'library':library();break;
    case 'pick':
      if(!state.recipes.length)state.recipes=[...examples];
      $('sheet').close();select(catalog[n].id);break;
    case 'switch':select(state.plan[n].id);break;
    case 'less':updateCount(p.servings-1);break;
    case 'more':updateCount(p.servings+1);break;
    case 'toggle':b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));break;
    case 'remove':remove(p.id);break;
    case 'removeOther':remove(state.plan[n].id);break;
    case 'undo':undo();break;
    case 'recipe':json(recipe(p.id),recipe(p.id).title);break;
    case 'original':json(catalog[n],catalog[n].title);break;
    case 'csv':csv();break;
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.type==='file')loadFiles(el);
  if(el.hasAttribute('data-group')){
    const group=groups[Number(el.dataset.group)];
    state.checked=state.checked.filter(k=>k!==group.key);
    if(el.checked)state.checked.push(group.key);
    progress();save();
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='servings'&&!e.isComposing)updateCount(e.target.valueAsNumber);
});
document.addEventListener('focusout',e=>{
  if(e.target.id==='servings'&&planned(state.activeId)){
    e.target.value=planned(state.activeId).servings;
  }
});
document.addEventListener('keydown',e=>{
  if(e.target.id==='servings'&&e.key==='Enter'&&!e.isComposing)e.target.blur();
  if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!e.shiftKey&&removals.length&&!$('sheet').open&&e.target.tagName!=='INPUT'){
    e.preventDefault();undo();
  }
});
groups=combine();redraw();
if(failedRead){
  $('warning').hidden=false;
  $('warning').textContent='無法讀取本機資料，請開啟備份工作檔。';
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js');
