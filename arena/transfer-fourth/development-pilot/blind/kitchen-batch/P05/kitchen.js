const $ = id => document.getElementById(id)
const small = matchMedia('(max-width: 800px)')
const storageKey = 'weekend-kitchen/' + location.pathname.replace(/index\.html$/, '')
const amounts = new Intl.NumberFormat('en-US',{maximumSignificantDigits:15, useGrouping:false})
const esc = s => String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))
const positive = n => Number.isSafeInteger(n) && n > 0
const named = s => typeof s==='string' && s.trim().length
const empty = () => ({recipes:[], plan:[], activeId:null, checked:{}})
let state=empty(), removed=null, groups=[]
const recipe = id=>state.recipes.find(r=>r.id===id)
const serving = id=>state.plan.find(p=>p.id===id)
const current = ()=>serving(state.activeId)

function validateRecipe(r){
  if(!r || !named(r.id) || !named(r.title) || !positive(r.servings) || !Array.isArray(r.ingredients)) {
    throw Error('每檔需有一道食譜，請檢查 id、title、servings 與 ingredients。')
  }
  r.ingredients.forEach((i,n)=>{
    if(!i || !named(i.itemId) || !named(i.name) || typeof i.variant!=='string' ||
       !Number.isFinite(i.quantity) || i.quantity<=0 || !['g','ml','個'].includes(i.unit)) {
      throw Error('第 '+(n+1)+' 筆食材有誤，請檢查品項、名稱、種類、正數用量與單位（g、ml、個）。')
    }
  })
  return r
}
function readWork(obj){
  if(!Array.isArray(obj?.recipes) || !Array.isArray(obj.plan))throw Error('請選擇用「下載工作檔」儲存的 JSON 檔。')
  obj.recipes.forEach(validateRecipe)
  const ids = new Set(obj.recipes.map(r=>r.id))
  const selected = new Set(obj.plan.map(p=>p?.id))
  if(ids.size!==obj.recipes.length || selected.size!==obj.plan.length ||
     obj.plan.some(p=>!ids.has(p?.id)||!positive(p.servings)) || (selected.size && !selected.has(obj.activeId))) {
    throw Error('工作檔中的食譜與備餐資料不符，請檢查食譜編號和份數。')
  }
  return { recipes:obj.recipes,plan:obj.plan,activeId:obj.activeId,checked:obj.checked||{} }
}
function message(t){
  $('error').hidden=!t
  $('error').querySelector('span').textContent=t||''
}
$('error').querySelector('button').onclick=()=>message()
function saved(){
  $('saved').innerHTML=icon('check')+'已儲存於本機'
  $('saved').classList.remove('failed')
}
function persist(){
  try{
    localStorage.setItem(storageKey,JSON.stringify({...state,removed}))
    saved()
  }catch{
    $('saved').textContent='未儲存，請下載工作檔'
    $('saved').classList.add('failed')
  }
}
function load(){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey))
    if(data){state=readWork(data);removed=data.removed||null;saved()}
  }catch{
    message('本機資料讀取失敗，請開啟之前下載的工作檔。')
  }
}

// Accumulate complete quantities before formatting. Original lines are never edited.
function shopping(){
  const collected=new Map()
  for(const p of state.plan){
    const r=recipe(p.id)
    for(const i of r.ingredients){
      const key=JSON.stringify([i.itemId,i.unit])
      if(!collected.has(key))collected.set(key,{...i,key,quantity:0,part:0})
      const g=collected.get(key)
      const value=i.quantity*p.servings/r.servings
      g.quantity+=value
      if(p.id===state.activeId)g.part+=value
    }
  }
  return [...collected.values()].sort((a,b)=>Number(b.part>0)-Number(a.part>0))
}
const amount=n=>amounts.format(n)
const bought=g=>state.checked[g.key]===amount(g.quantity)
function progress(){
  const n=groups.filter(bought).length
  $('count').textContent=n ? '已買 '+n+' / '+groups.length+' 項' : groups.length+' 項'
}
function renderLines(){
  groups=shopping()
  progress()
  $('lines').innerHTML=groups.map((g,n)=>{
    const checked=bought(g)
    const duplicate=groups.some(o=>o.itemId!==g.itemId&&o.name===g.name&&o.variant===g.variant&&o.unit===g.unit)
    const item=esc(g.name)+(g.variant?' <span class="variant">'+esc(g.variant)+'</span>':'')+
        (duplicate?' <small>'+esc(g.itemId)+'</small>':'')
    const part=g.part ? '<span class="share" aria-hidden="true"><span style="width:'+(100*g.part/g.quantity)+'%"></span></span>'+amount(g.part) : '–'
    return '<tr class="'+(checked?'bought ':'')+(g.part?'present':'')+'">'+
      '<th scope="row"><label><input type="checkbox" data-index="'+n+'" '+(checked?'checked':'')+
      ' aria-label="'+esc(g.name+' '+g.variant+' '+amount(g.quantity)+' '+g.unit+' 已購買')+'"><span>'+item+'</span></label></th>'+
      '<td class="part"><div>'+part+'</div></td>'+
      '<td class="total"><strong>'+amount(g.quantity)+'</strong> <span>'+esc(g.unit)+'</span></td></tr>'
  }).join('')
  $('csv').disabled=!groups.length
}
$('lines').onchange=e=>{
  const g=groups[e.target.dataset.index]
  if(e.target.checked)state.checked[g.key]=amount(g.quantity)
  else delete state.checked[g.key]
  e.target.closest('tr').classList.toggle('bought',e.target.checked)
  progress()
  persist()
}
$('lines').onclick=e=>{
  if(!e.target.closest('label'))e.target.closest('tr')?.querySelector('input')?.click()
}

function displayBook(){
  function row(r,p){
    const title=esc(r.title),active=r.id===state.activeId
    const description=plate(r)+'<span class="recipe-name">'+title+'</span>'
    const attrs='data-index="'+state.recipes.indexOf(r)+'"'
    return '<div class="recipe'+(active?' selected':'')+'" '+attrs+'>'+
      (p?'<button class="select" data-do="choose" '+(active?'aria-current="true"':'')+'>'+description+
         '<span class="portion">'+p.servings+' 份</span></button>'+
         '<button class="icon remove" data-do="remove" aria-label="移除'+title+'" title="移除這道菜">'+icon('close')+'</button>':
         '<button class="select add" data-do="add" aria-label="加入'+title+'">'+description+
         '<span class="verb">'+icon('plus')+'加入</span></button>'+
         '<button class="icon download" data-do="download" aria-label="下載'+title+'原食譜 JSON" title="下載原食譜 JSON">'+icon('download')+'</button>')+
       '</div>'
  }
  const other=state.recipes.filter(r=>!serving(r.id))
  const heading=(t,n)=>'<h3>'+t+' <span>'+n+' 道</span></h3>'
  $('recipes').innerHTML=(state.plan.length?heading('這次備餐',state.plan.length)+
      state.plan.map(p=>row(recipe(p.id),p)).join(''):'')+
      (other.length?heading('可加入',other.length)+other.map(r=>row(r)).join(''):'')
}
function showUndo(){
  $('undoRow').hidden=!removed
  if(removed)$('undoRow').querySelector('span').textContent='已移除「'+recipe(removed.dish.id).title+'」'+removed.dish.servings+' 份'
}
function view(){
  const any=!!state.recipes.length,hasPlan=!!state.plan.length
  document.body.classList.toggle('initial',!any)
  document.body.classList.toggle('planning',hasPlan)
  $('welcome').hidden=any
  $('workspace').hidden=!any
  $('emptyPlan').hidden=hasPlan
  $('plan').hidden=!hasPlan
  $('save').disabled=!any
  $('showBook').hidden=!hasPlan
  displayBook()
  showUndo()
  if(!hasPlan)return
  const r=recipe(state.activeId)
  $('title').textContent=r.title
  $('art').innerHTML=plate(r)
  $('original').querySelector('span').innerHTML='原食譜 '+r.servings+' 份<span class="format"> · JSON</span>'
  $('original').title='下載原食譜 JSON'
  $('original').setAttribute('aria-label','下載'+r.title+'原食譜 JSON，原配方 '+r.servings+' 份')
  $('servings').value=current().servings
  validateField()
  renderLines()
}
function change(note){
  persist()
  view()
  $('notice').textContent=note
}
function focusActive(){
  if(small.matches&&!$('drawer').open){
    window.scrollTo(0,0)
    $('more').focus({preventScroll:true})
  }else{
    const active=$('book').querySelector('.selected .select')
    active?.focus({preventScroll:true})
    active?.scrollIntoView({block:'nearest'})
    if($('dish').getBoundingClientRect().top<0)window.scrollTo(0,0)
  }
}
function editRecipe(action,r){
  const p=serving(r.id)
  if(action==='download'){downloadRecipe(r);return}
  if(action==='remove'){
    const index=state.plan.indexOf(p)
    removed={index,dish:p,activeId:state.activeId}
    state.plan.splice(index,1)
    if(state.activeId===p.id)state.activeId=(state.plan[index]||state.plan[index-1])?.id||null
    change('已移除'+r.title+'，可復原')
    if(!state.plan.length)closeShelf()
    $('undo').focus()
    return
  }
  if(action==='add'){
    state.plan.push({id:r.id,servings:r.servings})
    if(removed?.dish.id===r.id)removed=null
  }
  state.activeId=r.id
  change('正在調整'+r.title+'，'+current().servings+' 份')
  closeShelf()
  focusActive()
}
$('recipes').onclick=e=>{
  const b=e.target.closest('button')
  if(b)editRecipe(b.dataset.do,state.recipes[b.closest('.recipe').dataset.index])
}
$('undo').onclick=()=>{
  if(!removed)return
  const {index,dish,activeId}=removed
  state.plan.splice(index,0,dish)
  if(activeId===dish.id||!state.activeId)state.activeId=dish.id
  removed=null
  change('已復原'+recipe(dish.id).title+'，'+dish.servings+' 份')
  closeShelf()
  focusActive()
}
function validateField(){
  const n=$('servings').valueAsNumber,ok=positive(n)
  $('invalid').hidden=ok
  $('servings').setAttribute('aria-invalid',String(!ok))
  $('less').disabled=ok&&n===1
  $('more').disabled=n===Number.MAX_SAFE_INTEGER
  $('csv').disabled=$('save').disabled=!ok
  if(ok)$('servings').style.width=Math.max(2,String(n).length+0.4)+'ch'
  return ok
}
function adjust(){
  if(!validateField())return
  const p=current()
  p.servings=$('servings').valueAsNumber
  $('recipes').querySelector('.selected .portion').textContent=p.servings+' 份'
  renderLines()
  persist()
  $('notice').textContent=recipe(p.id).title+' '+p.servings+' 份，購物清單已更新'
}
function step(delta){
  $('servings').value=Math.max(1,current().servings+delta)
  adjust()
  if($('less').disabled&&delta<0)$('more').focus({preventScroll:true})
}
$('servings').oninput=adjust
$('servings').onfocus=$('servings').onclick=e=>e.target.select()
$('servings').onkeydown=e=>{
  if(e.key==='Enter'&&validateField())e.target.blur()
  if(e.key==='Escape'){e.target.value=current().servings;validateField();e.target.blur()}
}
$('less').onclick=()=>step(-1)
$('more').onclick=()=>step(1)

function download(name,data,type){
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}))
  a.href=url;a.download=name
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function downloadRecipe(r){
  download(r.title+'.json',JSON.stringify(r,null,2),'application/json')
}
function cell(value){
  const s=String(value)
  return /[,"\r\n]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
}
$('csv').onclick=()=>{
  const rows=groups.map(i=>[i.itemId,i.name,i.variant,amount(i.quantity),i.unit].map(cell).join(','))
  download('購物清單.csv',['itemId,name,variant,quantity,unit',...rows].join('\r\n')+'\r\n','text/csv')
}
$('original').onclick=()=>downloadRecipe(recipe(state.activeId))
$('save').onclick=()=>{
  menu(false)
  download('週末備餐工作檔.json',JSON.stringify(state,null,2),'application/json')
}

async function parse(f){
  let data
  try{data=JSON.parse(await f.text())}catch{throw Error('無法讀取，請選擇 UTF-8 格式的 JSON 檔。')}
  return data
}
async function importRecipes(files){
  const errors=[]
  let count=0
  for(const f of files){
    try{
      const r=validateRecipe(await parse(f))
      const idx=state.recipes.findIndex(o=>o.id===r.id)
      if(idx<0)state.recipes.push(r)
      else state.recipes[idx]=r
      count++
    }catch(e){errors.push(f.name+'：'+e.message)}
  }
  if(count){
    change('已匯入 '+count+' 道食譜')
    if(small.matches&&state.plan.length&&!$('drawer').open)showShelf()
    const list=$('recipes').querySelectorAll('.add')
    if(list.length)list[list.length-count>=0?list.length-count:0].focus()
  }
  message(errors.join('　'))
}
function confirmWork(work){
  if(!state.recipes.length)return true
  $('confirmText').textContent='將載入 '+work.recipes.length+' 道食譜與 '+work.plan.length+' 道備餐，取代這台裝置上的 '+state.recipes.length+' 道食譜和目前安排。'
  const d=$('replace')
  d.returnValue=''
  d.showModal()
  return new Promise(resolve=>d.onclose=()=>resolve(d.returnValue==='ok'))
}
async function openWork(file){
  try{
    const work=readWork(await parse(file))
    if(!await confirmWork(work))return
    state=work;removed=null
    message()
    closeShelf()
    change('已開啟工作檔，'+state.plan.length+' 道備餐')
    window.scrollTo(0,0)
    $('shelf').scrollTop=0
    if(state.plan.length){
      if(!small.matches){
        $('shelf').scrollTop=$('book').querySelector('.selected').offsetTop-$('shelf').clientHeight/2
        $('servings').focus({preventScroll:true})
      }
    }
  }catch(e){message(file.name+'：'+e.message)}
}
function pick(input,handler){
  input.onchange=async()=>{
    const files=[...input.files]
    input.value=''
    if(files.length)await handler(files)
  }
  return ()=>{menu(false);input.click()}
}
$('firstImport').onclick=$('import').onclick=pick($('recipeFile'),importRecipes)
$('firstWork').onclick=$('open').onclick=pick($('workFile'),files=>openWork(files[0]))

function menu(open){
  $('fileOptions').setAttribute('aria-expanded',String(open))
  $('workMenu').classList.toggle('shown',open)
}
$('fileOptions').onclick=()=>menu(!$('workMenu').classList.contains('shown'))
document.addEventListener('click',e=>{if(!e.target.closest('.work'))menu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('workMenu').classList.contains('shown')){menu(false);$('fileOptions').focus()}
  if((e.ctrlKey||e.metaKey)&&e.key==='z'&&removed&&!e.target.matches('input')&&!$('replace').open){
    e.preventDefault();$('undo').click()
  }
})
function showShelf(){
  $('drawer').append($('book'))
  $('book').querySelector('.heading').after($('messages'))
  $('drawer').showModal()
  $('closeBook').focus()
  $('book').querySelector('.selected')?.scrollIntoView({block:'nearest'})
}
function closeShelf(){
  if(!$('drawer').open)return
  $('drawer').close()
  $('shelf').append($('book'))
  document.querySelector('header').after($('messages'))
}
$('showBook').onclick=showShelf
$('closeBook').onclick=closeShelf
$('drawer').oncancel=e=>{e.preventDefault();closeShelf()}
$('drawer').onclick=e=>{if(e.target===$('drawer'))closeShelf()}
small.onchange=()=>{closeShelf();menu(false)}
load()
view()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')

