const $ = sel => document.querySelector(sel)
const $$ = sel => [...document.querySelectorAll(sel)]
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number = new Intl.NumberFormat('en-US',{maximumSignificantDigits:15,useGrouping:false})
const fmt = n => number.format(n)
const compact = matchMedia('(max-width: 800px)')
const storageKey = 'weekend-prep:' + new URL('.',location.href).pathname
const empty = () => ({recipes:[], plan:[], active:null, checked:[], removed:[], redo:[]})
let state = empty(), pendingWork, saveFailed=false
const recipe = id => state.recipes.find(x=>x.id===id)
const planned = id => state.plan.find(x=>x.id===id)
const key = r => JSON.stringify([r.itemId,r.unit])
const isString = v => typeof v==='string' && !!v.trim()
const positive = n => Number.isFinite(n)&&n>0
const popup = $('#popup')
$('#logo').innerHTML = stamp

function validateRecipe(r) {
  if (!r || !isString(r.id) || !isString(r.title)) throw Error('食譜需要 id 和 title。')
  if (!Number.isInteger(r.servings) || r.servings<1) throw Error('原配方的 servings 請填正整數。')
  if (!Array.isArray(r.ingredients)) throw Error('請提供 ingredients 食材清單。')
  r.ingredients.forEach((v,i)=>{
    if(!v || !isString(v.itemId) || !isString(v.name) || typeof v.variant!=='string' ||
       !positive(v.quantity) || !['g','ml','個'].includes(v.unit))
      throw Error('第 '+(i+1)+' 項食材請填入 itemId、name、variant、正數 quantity 和單位 unit（g、ml 或個）。')
  })
  return r
}
function readWork(o) {
  if(!o || !Array.isArray(o.recipes) || !Array.isArray(o.plan))
    throw Error('請開啟由週末備餐匯出的工作檔。單道食譜請用「匯入食譜」。')
  const ids=new Set(o.recipes.map(r=>validateRecipe(r).id))
  const inPlan=new Set()
  for(const x of o.plan){
    if(!x || !ids.has(x.id) || !positive(x.servings) || inPlan.has(x.id)) throw Error('請檢查工作檔的菜色與份數。')
    inPlan.add(x.id)
  }
  if(ids.size!==o.recipes.length || (inPlan.size && !inPlan.has(o.active))) throw Error('工作檔中的食譜或選取項目重複或遺失。')
  const history = list => (Array.isArray(list)?list:[]).filter(x=>x && ids.has(x.id) && positive(x.servings) && Number.isInteger(x.index))
  return {recipes:o.recipes,plan:o.plan,active:o.active??null,checked:Array.isArray(o.checked)?o.checked:[],
          removed:history(o.removed),redo:history(o.redo),sample:!!o.sample}
}
function store() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state))
    saveFailed=false
    $('#saved').innerHTML=icon('check')+'已存於本機'
  } catch {
    saveFailed=true
    $('#saved').textContent='未儲存'
  }
  $('#save-error').hidden=!saveFailed
}
function problem(msg) {
  const el=$('#alert')
  el.hidden=!msg
  el.innerHTML=msg?'<span>'+esc(msg)+'</span>'+button('dismiss','', 'close','plain','關閉訊息'):''
}
function announce(msg) { $('#notice').textContent=msg }
function download(name,content,type='application/json'){
  const url=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url; link.download=name
  document.body.append(link); link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function quoteCSV(v) {
  const s=String(v)
  return /[",\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
}
function exportCSV(){
  const rows=shopping().map(r=>[r.itemId,r.name,r.variant,fmt(r.total),r.unit].map(quoteCSV).join(','))
  download('購物清單.csv',['itemId,name,variant,quantity,unit',...rows,''].join('\r\n'),'text/csv')
}

// Preserve first appearance within each name; only the stable item and unit determine grouping.
function shopping(){
  const groups=new Map(), order=new Map()
  for(const p of state.plan) {
    const r=recipe(p.id)
    for(const line of r.ingredients) {
      const id=key(line)
      if(!order.has(line.name)) order.set(line.name, order.size)
      if(!groups.has(id)) groups.set(id,{...line,id,part:0,total:0})
      const group=groups.get(id), quantity=line.quantity*p.servings/r.servings
      group.total+=quantity
      if(p.id===state.active) group.part+=quantity
    }
  }
  return [...groups.values()].sort((a,b)=>order.get(a.name)-order.get(b.name))
}
function updatePlan(change) {
  const prev=new Map(shopping().map(row=>[row.id,fmt(row.total)]))
  change()
  const same=shopping().filter(row=>prev.get(row.id)===fmt(row.total)).map(row=>row.id)
  state.checked=state.checked.filter(id=>same.includes(id))
  store()
}
function button(action,text,i,cls='',label='',id=null) {
  return '<button type="button" data-do="'+action+'" class="'+cls+'"'+
     (id===null?'':' data-id="'+esc(id)+'"')+(label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+
     (i?icon(i):'')+(text?'<span>'+esc(text)+'</span>':'')+'</button>'
}
const fileButton=()=> button('open','開啟工作檔','open','light','開啟工作檔 JSON')
const exportButton=()=>button('export','匯出工作檔','save','light','匯出工作檔 JSON')
const importButton=()=>button('import','匯入食譜','upload','primary','匯入食譜 JSON')
const originalButton=r=>button('original','原配方 '+r.servings+' 份 JSON','save','original','下載「'+r.title+'」原配方 '+r.servings+' 份 JSON',r.id)
function toolbar() {
  $('#tools').innerHTML=!state.recipes.length?fileButton():compact.matches?
    button('pick','食譜','book','bare','食譜庫與匯入食譜')+button('work','工作檔','open','bare'):
    fileButton()+exportButton()+importButton()
}
function welcome(){
  return `<section class="start">
   ${harvest}
   <div class="invite">
    <h2>這週，想煮什麼？</h2>
    <p>每個 JSON 檔放一道菜，可一次匯入多個檔案。</p>
    <div class="actions">${button('import','匯入食譜 JSON','upload','primary')}${button('sample','試用範例','', 'light')}</div>
   </div></section>`
}
function historyTools(){
  let top=state.removed.at(-1),again=state.redo.at(-1)
  return (top?button('undo','復原移除','undo','text','復原移除「'+recipe(top.id).title+'」'):'')+
   (again?button('redo','','redo','plain','重做移除「'+recipe(again.id).title+'」'):'')
}
function portionControl(p) {
  const name=recipe(p.id).title
  return `<div class="step">
  ${button('minus','','minus','plain','減少「'+name+'」份數',p.id)}
  <label><input type="number" inputmode="decimal" step="any" min="0" required aria-label="${esc(name)}份數" data-id="${esc(p.id)}" value="${p.servings}"><span>份</span></label>
  ${button('plus','','add','plain','增加「'+name+'」份數',p.id)}
  </div>`
}
function planRow(p) {
  const r=recipe(p.id), active=p.id===state.active
  const title=esc(r.title)
  return `<article class="planned ${active?'active':''}" data-item="${esc(r.id)}">
   ${dish(r)}
   <button data-do="select" data-id="${esc(r.id)}" class="identity" aria-label="${compact.matches?'切換菜色，目前是':'調整'}「${title}」" aria-pressed="${active}">
      <span class="dish-title">${title}</span>${compact.matches?icon('down'):''}
   </button>
   <div class="source">${originalButton(r)}${compact.matches?'<span>共 '+state.plan.length+' 道</span>':''}</div>
   ${portionControl(p)}
   ${button('remove','','close','plain remove','移除「'+r.title+'」',r.id)}
   <p hidden class="warning">請輸入大於 0 的份數。</p>
  </article>`
}
function choice(r){
  const p=planned(r.id)
  return `<article class="choice">
    ${dish(r)}
    <button data-do="${p?'switch':'add'}" data-id="${esc(r.id)}" class="identity" aria-label="${p?'切換至':'加入'}「${esc(r.title)}」${p?'':'到備餐'}">
      <span class="dish-title">${esc(r.title)}</span>
    </button>
    ${originalButton(r)}
    ${p?button('switch',fmt(p.servings)+' 份',state.active===r.id?'check':'arrow','text','切換至「'+r.title+'」'+fmt(p.servings)+' 份',r.id):
          button('add','加入','add','add','加入「'+r.title+'」',r.id)}
   </article>`
}
function library() {
  const available=state.recipes.filter(r=>!planned(r.id))
  if(!available.length) return ''
  return `<section class="library">
    <div class="heading"><h2>${state.plan.length?'可加入的食譜':'挑選食譜'}<small>${available.length} 道</small></h2>
      ${compact.matches?importButton():''}</div>
    ${available.map(choice).join('')}
    </section>`
}
function planner() {
  const count=state.plan.length
  const head = compact.matches&&state.removed.length?
    '<span class="last">已移除'+esc(recipe(state.removed.at(-1).id).title)+'</span>':
    '<h2>這次備餐<small>'+count+' 道</small></h2>'
  return `<div class="planner">
   ${count || state.removed.length?`<section class="plan" aria-label="這次備餐">
     <div class="heading" ${compact.matches&&count&&!state.removed.length?'hidden':''}>${head}<div class="tools">${historyTools()}${compact.matches?'':button('pick','挑選食譜','add','text')}</div></div>
     <div class="dishes">${state.plan.map(planRow).join('')}</div></section>`:''}
     ${(!compact.matches||!count)?library():''}
     ${state.sample&&!compact.matches?button('leave','結束範例','','text end-demo'):''}
   </div>`
}
function listRows(rows){
  const seen=new Map()
  for (const row of rows) {
    const k=JSON.stringify([row.name,row.variant,row.unit])
    seen.set(k,(seen.get(k)||0)+1)
  }
  return rows.map(r=>{
    const duplicate=seen.get(JSON.stringify([r.name,r.variant,r.unit]))>1
    const checked=state.checked.includes(r.id)
    const amount=v=>'<b>'+fmt(v)+'</b><span class="unit">'+esc(r.unit)+'</span>'
    return `<li>
     <label class="line ${checked?'done':''}">
      <span class="food"><input type="checkbox" aria-label="${esc([r.name,r.variant,duplicate?r.itemId:'','採買總量',fmt(r.total),r.unit].filter(Boolean).join(' '))}" data-key="${esc(r.id)}" ${checked?'checked':''}>
      <span class="names"><strong>${esc(r.name)}</strong>${r.variant?'<span>'+esc(r.variant)+'</span>':''}${duplicate?'<small>'+esc(r.itemId)+'</small>':''}</span></span>
      <span class="part">${r.part?amount(r.part):'–'}</span>
      <span class="total">${amount(r.total)}</span>
     </label>
    </li>`
  }).join('')
}
function checkCount(length) {
  return state.checked.length?'已買 '+state.checked.length+' / '+length:length+' 項'
}
function receipt(){
  const rows=shopping()
  return `<section class="paper" aria-label="購物清單">
   <div class="heading"><h2>購物清單<small id="counter">${checkCount(rows.length)}</small></h2>
   ${rows.length?button('csv','下載 CSV','save','primary','下載 CSV 購物清單'):''}</div>
    ${rows.length?`<div class="keys"><span>食材</span><span class="part-label">這道菜</span><span>採買總量</span></div>
       <ul id="groceries">${listRows(rows)}</ul>`:
      `<div class="waiting">${icon('basket')}<p>${state.plan.length?'這道菜沒有食材。':'加入菜色後，就能查看採買總量。'}</p></div>`}
  </section>`
}
function refresh(){
  toolbar()
  $('#content').innerHTML=state.recipes.length?'<div class="workspace">'+planner()+receipt()+'</div>':welcome()
  syncRows()
}
function syncRows(){
  for(const row of $$('.planned')){
    const p=planned(row.dataset.item)
    row.classList.toggle('active',p.id===state.active)
    row.querySelector('.identity').setAttribute('aria-pressed',p.id===state.active)
    row.querySelector('[data-do=minus]').disabled=p.servings<=1
    const input=row.querySelector('input')
    input.style.width=Math.max(2.2, String(input.value).length+0.5)+'ch'
  }
}
function refreshTable(){
  if(!$('#groceries')) return
  const rows=shopping()
  $('#counter').textContent=checkCount(rows.length)
  $('#groceries').innerHTML=listRows(rows)
}
function focusDish(id){
  const row=$$('.planned').find(el=>el.dataset.item===id)
  if(row){
    row.querySelector('button').focus({preventScroll:true})
    if(compact.matches)window.scrollTo(0,0)
    else row.scrollIntoView({block:'nearest'})
  } else if($('.choice')) $('.choice button').focus()
}
function selectDish(id){
  if(state.active!==id) {
    state.active=id
    store();syncRows();refreshTable()
  }
}
function adjust(id,n){
  const p=planned(id)
  updatePlan(()=>{state.active=id;p.servings=n})
  syncRows();refreshTable()
  announce(recipe(id).title+' '+fmt(n)+' 份，購物清單已更新。')
}
function addDish(id){
  if(planned(id))return
  updatePlan(()=>{
    state.plan.push({id,servings:recipe(id).servings})
    state.active=id
    state.removed=state.removed.filter(x=>x.id!==id)
    state.redo=[]
  })
  refresh();focusDish(id)
  announce('已加入'+recipe(id).title)
}
function removeDish(id,redo=false){
  const i=state.plan.findIndex(x=>x.id===id)
  if(i===-1)return
  updatePlan(()=>{
    if(redo)state.redo.pop()
    else state.redo=[]
    const [p]=state.plan.splice(i,1)
    state.removed.push({...p,index:i,active:state.active})
    if(id===state.active) state.active=(state.plan[i]||state.plan.at(-1))?.id??null
  })
  refresh()
  $('[data-do=undo]').focus({preventScroll:true})
  $('[data-do=undo]').scrollIntoView({block:'nearest'})
  announce('已移除'+recipe(id).title+'，可復原移除。')
}
function undo(){
  if(!state.removed.length)return
  updatePlan(()=>{
    const p=state.removed.pop()
    state.plan.splice(p.index,0,{id:p.id,servings:p.servings})
    state.redo.push(p)
    state.active=planned(p.active)?p.active:p.id
  })
  refresh();focusDish(state.active)
  announce('已復原'+recipe(state.redo.at(-1).id).title)
}

function show(title,body){
  popup.innerHTML='<div class="heading"><h2 id="dialog-title">'+esc(title)+'</h2>'+button('close','','close','plain','關閉')+'</div>'+body
  if(!popup.open)popup.showModal()
  popup.scrollTop=0
}
function picker(){
  const other=state.recipes.filter(r=>!planned(r.id))
  const chosen=state.plan.map(p=>choice(recipe(p.id))).join('')
  show('我的食譜',`<div class="dialog-tools">${importButton()}${compact.matches&&!state.removed.length?historyTools():''}${state.sample?button('leave','結束範例','','text'):''}</div>
    ${chosen?'<h3>這次備餐</h3>'+chosen:''}
    ${other.length?'<h3>可加入的食譜</h3>'+other.map(choice).join(''):''}`)
}
function loadWork(work) {
  state=work
  store();refresh();window.scrollTo(0,0)
  announce('已開啟工作檔，共有 '+state.recipes.length+' 道食譜。')
}
async function loadFiles(files,asWork) {
  if(!files.length)return
  problem('')
  const errors=[], input=[]
  for (const file of files){
    try {
      const data=JSON.parse(await file.text())
      if(asWork){
        pendingWork=readWork(data)
        if (state.recipes.length && !state.sample) {
          show('開啟工作檔？','<p>「'+esc(file.name)+'」含 '+pendingWork.recipes.length+' 道食譜，會取代目前的食譜與備餐安排。</p><div class="actions">'+
             button('close','取消','','light')+button('replace','開啟並取代','','primary')+'</div>')
        } else loadWork(pendingWork)
        return
      }
      if(data?.recipes)throw Error('請使用「開啟工作檔」匯入完整安排。')
      input.push(validateRecipe(data))
    } catch(e){
      errors.push(file.name+'：'+(e instanceof SyntaxError?'請檢查 JSON 格式。':e.message))
    }
  }
  if(input.length){
    state.sample=false
    updatePlan(()=>{
      const all=new Map(state.recipes.map(r=>[r.id,r]))
      input.forEach(r=>all.set(r.id,r))
      state.recipes=[...all.values()]
    })
    refresh();window.scrollTo(0,0)
    if(state.plan.length)picker()
    announce('已匯入 '+input.length+' 道食譜。')
  }
  if(errors.length) {
    if(popup.open)popup.close()
    problem(errors.join('\n'));window.scrollTo(0,0)
  }
}
for(const input of [$('#recipes'),$('#workspace')]) {
  input.addEventListener('change',()=>{
    const files=[...input.files]
    input.value=''
    loadFiles(files,input.id==='workspace')
  })
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b){
    const article=e.target.closest('.planned')
    if(article)selectDish(article.dataset.item)
    return
  }
  const {do:action,id}=b.dataset
  if(!action)return
  if(popup.open && !['original','export'].includes(action)) popup.close()
  switch(action){
    case 'open':$('#workspace').click();break
    case 'replace':loadWork(pendingWork);break
    case 'import':$('#recipes').click();break
    case 'work':show('工作檔','<div class="operations">'+fileButton()+exportButton()+'</div>');break
    case 'export':download('週末備餐工作檔.json',JSON.stringify(state,null,2));break
    case 'original':{
      const r=recipe(id)
      download(r.title+'.json',JSON.stringify(r,null,2));break
    }
    case 'csv':exportCSV();break
    case 'sample':
      state={...empty(),recipes:examples,plan:examples.slice(0,3).map((r,i)=>({id:r.id,servings:i===1?3:r.servings})),active:examples[1].id,sample:true}
      store();problem('');refresh();window.scrollTo(0,0);break
    case 'leave':state=empty();store();problem('');refresh();window.scrollTo(0,0);break
    case 'pick':picker();break
    case 'switch':selectDish(id);focusDish(id);break
    case 'add':addDish(id);break
    case 'select':if(compact.matches) picker();else selectDish(id);break
    case 'plus':
    case 'minus':{
      const newValue=Number(fmt(planned(id).servings+(action==='plus'?1:-1)))
      if(newValue<=0)break
      b.closest('article').querySelector('input').value=newValue
      adjust(id,newValue);break
    }
    case 'remove':removeDish(id);break
    case 'undo':undo();break
    case 'redo':removeDish(state.redo.at(-1).id,true);break
    case 'dismiss':problem('');break
    case 'retry':store();break
  }
})
document.addEventListener('focusin',e=>{
  if(e.target.matches('.planned input'))selectDish(e.target.dataset.id)
})
document.addEventListener('input',e=>{
  const el=e.target
  if(!el.matches('.planned input'))return
  const n=el.valueAsNumber
  const ok=positive(n)
  el.setAttribute('aria-invalid',!ok)
  el.closest('article').querySelector('.warning').hidden=ok
  if(ok)adjust(el.dataset.id,n)
})
document.addEventListener('focusout',e=>{
  const el=e.target
  if(!el.matches('.planned input'))return
  if(planned(el.dataset.id)) el.value=planned(el.dataset.id).servings
  el.removeAttribute('aria-invalid')
  el.closest('article').querySelector('.warning').hidden=true
})
document.addEventListener('keydown',e=>{
  if(e.target.matches('input')) {
    if(e.key==='Enter'&&e.target.type==='number')e.target.blur()
    return
  }
  if(popup.open)return
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
    e.preventDefault()
    if(!e.shiftKey)undo()
    else if(state.redo.length)removeDish(state.redo.at(-1).id,true)
  }
})
document.addEventListener('change',e=>{
  const el=e.target
  if(!el.matches('.food input'))return
  const id=el.dataset.key
  state.checked=state.checked.filter(x=>x!==id)
  if(el.checked)state.checked.push(id)
  el.closest('.line').classList.toggle('done',el.checked)
  $('#counter').textContent=checkCount(shopping().length)
  store()
})
compact.addEventListener('change',()=>{
  refresh()
  if(compact.matches)window.scrollTo(0,0)
})
try {
  const previous=localStorage.getItem(storageKey)
  if(previous){
    state=readWork(JSON.parse(previous))
    $('#saved').innerHTML=icon('check')+'已存於本機'
  }
} catch {
  problem('本機資料讀取失敗，請用工作檔繼續。')
}
refresh()
if ('serviceWorker' in navigator && location.protocol!=='file:') {
  navigator.serviceWorker.register('./offline.js').catch(()=>problem('離線頁面尚未儲存。請連線後重新載入。'))
}
