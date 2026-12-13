'use strict'
const $=s=>document.querySelector(s)
const storageKey='weekendMeals:'+new URL('.',location.href).pathname
const narrow=matchMedia('(max-width:1010px)')
const phone=matchMedia('(max-width:700px)')
const recipeOf=id=>state.recipes.find(r=>r.id===id)
const planOf=id=>state.plan.find(p=>p.id===id)
const active=()=>recipeOf(state.activeId)
const planned=()=>planOf(state.activeId)
const amount=$('#servings')
const drawer=$('#drawer')
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const str=v=>typeof v==='string'&&v.trim().length>0
const positive=n=>Number.isFinite(n)&&n>0
let state={recipes:[],plan:[],activeId:null,checked:[],removed:null}
let groceries=[]
let writeError=false
function validRecipe(r) {
  return r && str(r.id) && str(r.title) && Number.isInteger(r.servings) && r.servings>0
    && Array.isArray(r.ingredients) && r.ingredients.every(i=>i && str(i.itemId) && str(i.name)
      && typeof i.variant==='string' && positive(i.quantity) && ['g','ml','個'].includes(i.unit))
}
function readWork(data) {
  if(!Array.isArray(data?.recipes)||!data.recipes.length||!data.recipes.every(validRecipe)||!Array.isArray(data.plan))return null
  const ids=new Set(data.recipes.map(r=>r.id))
  if(ids.size!==data.recipes.length||!ids.has(data.activeId)||
    !data.plan.every(p=>p&&ids.has(p.id)&&positive(p.servings))||
    data.plan.length!==new Set(data.plan.map(p=>p.id)).size)return null
  const removed=data.removed
  return {recipes:data.recipes,plan:data.plan,activeId:data.activeId,
    checked:Array.isArray(data.checked)?data.checked:[],
    removed:removed&&ids.has(removed.id)&&positive(removed.servings)&&!data.plan.some(p=>p.id===removed.id)?removed:null}
}
// Keep exact fractions until each group has been added.
function fraction(value) {
  const [base,exp='0']=String(value).split('e')
  const [whole,decimals='']=base.split('.')
  const places=decimals.length-Number(exp)
  return [BigInt(whole+decimals)*10n**BigInt(Math.max(0,-places)),10n**BigInt(Math.max(0,places))]
}
function scaled(line,recipe,servings) {
  const [q,d]=fraction(line.quantity)
  const [p,f]=fraction(servings)
  return [q*p,d*f*BigInt(recipe.servings)]
}
function sum([a,b],[c,d]) {
  let x=b,y=d
  while(y) [x,y]=[y,x%y]
  return [a*(d/x)+c*(b/x),b*(d/x)]
}
function decimal([n,d]) {
  const whole=n/d
  let rest=n%d,digits='',count=0
  if(!rest)return String(whole)
  while(rest&&count<16) {
    rest*=10n
    digits+=String(rest/d)
    rest%=d
    if(count||!digits.endsWith('0'))count++
  }
  if(rest*2n>=d) {
    const rounded=String(BigInt(digits)+1n)
    if(rounded.length>digits.length)return String(whole+1n)
    digits=rounded.padStart(digits.length,'0')
  }
  return String(whole)+'.'+digits.replace(/0+$/,'')
}
function groupItems() {
  const groups=new Map(),names=new Map()
  for(const {id,servings} of state.plan) {
    const recipe=recipeOf(id)
    for(const i of recipe.ingredients) {
      const key=JSON.stringify([i.itemId,i.unit])
      if(!groups.has(key)) {
        const group={...i,key,total:[0n,1n],related:false}
        groups.set(key,group)
        if(!names.has(i.name))names.set(i.name,[])
        names.get(i.name).push(group)
      }
      const group=groups.get(key)
      group.total=sum(group.total,scaled(i,recipe,servings))
      group.related ||= id===state.activeId
    }
  }
  return [...names.values()].sort((a,b)=>b.length-a.length).flatMap(items=>items.map(item=>({...item,quantity:decimal(item.total),
    showId:items.some(i=>i!==item&&i.variant===item.variant&&i.unit===item.unit)})))
}
function notice(s) {
  $('#notice span').textContent=s
  $('#notice').hidden=!s
}
function storageStatus() {
  $('#saved').hidden=writeError||!state.recipes.length
  $('#writeFailure').hidden=!writeError
}
function save() {
  try {
    localStorage.setItem(storageKey,JSON.stringify(state))
    writeError=false
  } catch {writeError=true}
  storageStatus()
}
function download(content,type,name) {
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
  a.download=name.replace(/[\\/:*?"<>|]/g,'-')
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function jsonFile(value,name) {
  download(JSON.stringify(value,null,2),'application/json',name+'.json')
}
function csvField(value) {
  return /[",\r\n]/.test(value)?'"'+value.replaceAll('"','""')+'"':value
}
function exportShopping() {
  const rows=groceries.map(i=>[i.itemId,i.name,i.variant,i.quantity,i.unit].map(csvField).join(','))
  download(['itemId,name,variant,quantity,unit',...rows].join('\r\n')+'\r\n','text/csv','週末購物清單.csv')
}
function renderBook() {
  const root=$('#books')
  root.replaceChildren()
  for(const added of [true,false]) {
    const list=added?state.plan.map(p=>recipeOf(p.id)):state.recipes.filter(r=>!planOf(r.id))
    if(!list.length)continue
    const head=document.createElement('h3')
    head.className='recipesHead'
    head.innerHTML=(added?'本次備餐':'尚未加入')+'<span>'+list.length+' 道</span>'
    root.append(head)
    for(const {id,title,servings} of list) {
      const selected=state.activeId===id
      const book=document.createElement('div')
      book.className='book'+(selected?' current':'')
      const label=(added?'已安排 '+planOf(id).servings:'原配方 '+servings)+' 份'
      book.innerHTML='<button class="choose"><span class="art">'+meal(recipeOf(id))+'</span><span>'+esc(title)+'<small>'+label+'</small></span></button>'
        +'<button class="side'+(added?' added':'')+'">'+icon(added?'tick':'plus')+'</button>'
      const [choose,action]=book.children
      if(selected)choose.setAttribute('aria-current','true')
      choose.onclick=()=>{state.activeId=id;commit('選取'+title,true)}
      const actionName=added?'從備餐移除「'+title+'」':'加入備餐「'+title+'」'
      action.setAttribute('aria-label',actionName)
      action.title=actionName
      action.onclick=()=>added?remove(id):add(id)
      root.append(book)
    }
  }
}
function itemContent(i,n,leader=false) {
  const variant=i.variant?'<small>'+esc(i.variant)+'</small>':''
  const ident=i.showId?'<small>'+esc(i.itemId)+'</small>':''
  return '<span class="name"><span>'+esc(i.name)+'</span>'+variant+ident+'</span>'
    +(leader?'<span class="leader"></span>':'')
    +'<span class="amount'+(i.related?' related':'')+'"><b>'+n+'</b> <span class="unit">'+i.unit+'</span></span>'
}
function renderAmounts() {
  const recipe=active(),resp=planned()?.servings??recipe.servings
  $('#ingredients').innerHTML=recipe.ingredients.map(i=>'<li class="row">'+itemContent(i,decimal(scaled(i,recipe,resp)),true)+'</li>').join('')
  $('#less').disabled=resp<=1
  amount.style.width=Math.min(7,Math.max(2.6,amount.value.length+.3))+'ch'
}
function updateProgress() {
  const n=groceries.length,marked=state.checked.length
  $('#statusCount').innerHTML='<span>'+state.plan.length+' 道菜・'+n+' 項食材</span><span>已買 '+marked+' / '+n+' 項</span>'
  $('.rule div').style.width=(n?100*marked/n:0)+'%'
}
function renderShopping() {
  const old=new Map(groceries.map(i=>[i.key,i.quantity]))
  groceries=groupItems()
  const items=new Map(groceries.map(i=>[i.key,i.quantity]))
  state.checked=state.checked.filter(k=>items.has(k)&&(!old.has(k)||items.get(k)===old.get(k)))
  const empty=!groceries.length
  $('#csv').hidden=$('#shoppingState').hidden=empty
  $('#emptyShop').hidden=!empty
  $('#shopping').innerHTML=groceries.map(i=>'<li><label class="row"><input type="checkbox" '+(state.checked.includes(i.key)?'checked':'')+'>'+itemContent(i,i.quantity)+'</label></li>').join('')
  updateProgress()
}
function render() {
  const show=!!state.recipes.length
  $('#start').hidden=show
  $('#desk').hidden=!show
  $('#files').classList.toggle('ready',show)
  $('#showLibrary').hidden=$('#showFiles').hidden=$('#saveWork').hidden=!show
  storageStatus()
  if(!show)return
  const recipe=active(),entry=planned()
  renderBook()
  $('#dishArt').innerHTML=meal(recipe)
  $('#title').textContent=recipe.title
  $('#tagline').innerHTML='<span>'+(entry?'本次備餐':'尚未加入')+'</span><span>原配方 '+recipe.servings+' 份</span>'
  $('.stepper').hidden=$('#remove').hidden=!entry
  $('#add').hidden=!!entry
  $('#amountHint').hidden=true
  amount.value=entry?.servings??recipe.servings
  $('#undo').hidden=!state.removed
  if(state.removed)$('#undo>span').textContent='已移除「'+recipeOf(state.removed.id).title+'」'+state.removed.servings+' 份'
  renderAmounts()
  renderShopping()
}

function commit(message,focus=false) {
  if(drawer.open)drawer.close()
  notice('')
  render()
  save()
  $('#live').textContent=message
  if(focus) {
    const target=planned()?amount:$('#add')
    target.focus({preventScroll:true})
    if(narrow.matches)window.scrollTo(0,0)
    else if(target.getBoundingClientRect().y<0)$('#editor').scrollIntoView({block:'start'})
  }
}
function add(id) {
  if(planOf(id))return
  const recipe=recipeOf(id)
  state.plan.push({id,servings:recipe.servings})
  state.activeId=id
  if(state.removed?.id===id)state.removed=null
  commit('已加入'+recipe.title,true)
}
function remove(id) {
  const idx=state.plan.findIndex(p=>p.id===id)
  if(idx<0)return
  const [removed]=state.plan.splice(idx,1)
  state.removed={...removed,index:idx}
  if(id===state.activeId)state.activeId=state.plan[Math.min(idx,state.plan.length-1)]?.id??id
  commit('已移除'+recipeOf(id).title+'，可復原')
  $('#restore').focus({preventScroll:true})
  if($('#restore').getBoundingClientRect().y<0)window.scrollTo(0,0)
}
function restore() {
  const {id,servings,index}=state.removed
  state.plan.splice(index,0,{id,servings})
  state.activeId=id
  state.removed=null
  commit('已復原'+active().title+servings+'份',true)
}
function updateServing(value) {
  const valid=positive(value)
  $('#amountHint').hidden=valid
  amount.setAttribute('aria-invalid',String(!valid))
  if(!valid)return
  planned().servings=value
  renderAmounts()
  renderShopping()
  $('.book.current .choose small').textContent='已安排 '+value+' 份'
  save()
  $('#live').textContent=active().title+value+' 份，購物清單已更新'
}
function changeBy(n) {
  const [v,d]=fraction(planned().servings)
  const next=Number(decimal([v+d*BigInt(n),d]))
  if(positive(next)) {
    amount.value=next
    updateServing(next)
  }
}
function finishEditing() {
  if(!planned())return
  amount.value=planned().servings
  $('#amountHint').hidden=true
  amount.removeAttribute('aria-invalid')
}
function closeMenu() {
  $('#files').classList.remove('open')
  $('#showFiles').setAttribute('aria-expanded','false')
}
function moveLibrary() {
  if(drawer.open)drawer.close()
  const target=narrow.matches?drawer:$('#shelf')
  target.append($('#library'))
  closeMenu()
}
let pendingWork
function openWorkspace(incoming) {
  state=incoming
  groceries=[]
  $('#toggle').setAttribute('aria-expanded','false')
  commit('已開啟工作檔')
  window.scrollTo(0,0)
}
async function importFiles(files,workOnly=false) {
  if(!files.length)return
  if(drawer.open)drawer.close()
  closeMenu()
  const incoming=[],errors=[]
  for(const file of files) {
    try {
      const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
      const work=readWork(data)
      if(work&&files.length===1) {
        if(state.recipes.length) {
          pendingWork=work
          $('#replace p').textContent='「'+file.name+'」中的 '+work.recipes.length+' 道食譜和備餐安排將取代目前的內容。'
          $('#replace').returnValue=''
          $('#replace').showModal()
        }else openWorkspace(work)
        return
      }
      if(!workOnly&&validRecipe(data))incoming.push(data)
      else errors.push(file.name)
    } catch {errors.push(file.name)}
  }
  let updated=0
  if(incoming.length) {
    for(const recipe of incoming) {
      const index=state.recipes.findIndex(r=>r.id===recipe.id)
      if(index===-1)state.recipes.push(recipe)
      else {state.recipes[index]=recipe;updated++}
    }
    state.activeId=incoming[0].id
    commit('已匯入 '+incoming.length+' 道食譜')
  }
  if(errors.length)notice('未匯入「'+errors.join('」、「')+'」。請選擇'+(workOnly?'已下載的 JSON 工作檔。':'符合範例格式的食譜 JSON，每檔一道菜。'))
  else if(updated)notice('已更新 '+updated+' 道相同 ID 的食譜。')
  window.scrollTo(0,0)
}
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
$('.drawing').innerHTML=groceryArt()
for(const btn of document.querySelectorAll('.import'))btn.onclick=()=>$('#recipeFiles').click()
for(const field of [$('#recipeFiles'),$('#workFile')])field.onchange=()=>{
  const files=Array.from(field.files)
  field.value=''
  importFiles(files,field.id==='workFile')
}
$('#notice button').onclick=()=>notice('')
$('#retry').onclick=save
$('#replace').onclose=()=>{
  if($('#replace').returnValue==='yes')openWorkspace(pendingWork)
  pendingWork=null
}
$('#showFiles').onclick=()=>{
  const opened=$('#files').classList.toggle('open')
  $('#showFiles').setAttribute('aria-expanded',String(opened))
}
document.addEventListener('click',e=>{if(!e.target.closest('#files,#showFiles'))closeMenu()})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#files').classList.contains('open')) {
    closeMenu()
    $('#showFiles').focus()
  }
})
$('#openWork').onclick=()=>{closeMenu();$('#workFile').click()}
$('#saveWork').onclick=()=>{closeMenu();jsonFile(state,'週末備餐工作檔')}
$('#showLibrary').onclick=()=>{
  drawer.showModal()
  const current=$('.book.current .choose')
  current.focus({preventScroll:true})
  current.scrollIntoView({block:'center'})
}
$('#closeLibrary').onclick=()=>drawer.close()
drawer.onclick=e=>{if(e.target===drawer)drawer.close()}
$('#add').onclick=()=>add(state.activeId)
$('#remove').onclick=()=>remove(state.activeId)
$('#restore').onclick=restore
$('#original').onclick=()=>jsonFile(active(),active().title)
$('#toggle').onclick=e=>{
  const button=e.currentTarget
  button.setAttribute('aria-expanded',String(button.getAttribute('aria-expanded')!=='true'))
}
$('#csv').onclick=exportShopping
$('#shopping').onchange=e=>{
  const index=Array.from($('#shopping').children).indexOf(e.target.closest('li'))
  const {key}=groceries[index]
  if(e.target.checked)state.checked.push(key)
  else state.checked=state.checked.filter(v=>v!==key)
  updateProgress()
  save()
}
amount.onfocus=()=>amount.select()
amount.oninput=()=>updateServing(Number(amount.value.trim().replace(',','.')))
amount.onblur=finishEditing
amount.onkeydown=e=>{
  if(e.key==='Enter'||e.key==='Escape')amount.blur()
  if(e.key==='ArrowUp'||e.key==='ArrowDown') {
    e.preventDefault()
    changeBy(e.key==='ArrowUp'?1:-1)
  }
}
$('#less').onclick=()=>changeBy(-1)
$('#more').onclick=()=>changeBy(1)
document.addEventListener('dragover',event=>{
  if(event.dataTransfer.types.includes('Files')) {
    event.preventDefault()
    $('#drop').hidden=false
  }
})
document.addEventListener('dragleave',event=>{if(!event.relatedTarget)$('#drop').hidden=true})
document.addEventListener('drop',event=>{
  event.preventDefault()
  $('#drop').hidden=true
  importFiles(Array.from(event.dataTransfer.files))
})
narrow.addEventListener('change',moveLibrary)
phone.addEventListener('change',closeMenu)
moveLibrary()
try {
  const saved=localStorage.getItem(storageKey)
  if(saved)state=readWork(JSON.parse(saved))||state
} catch {writeError=true}
render()
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js')

