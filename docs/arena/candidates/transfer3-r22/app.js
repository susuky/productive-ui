const $ = selector => document.querySelector(selector)
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const paths = {
  folder:'M3 17V5a1 1 0 0 1 1-1h5l3 3h7a2 2 0 0 1 2 2v1M3 19h16l3-9H6l-3 9Z',
  save:'M5 3h11l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2Zm2 18v-8h10v8M8 3v5h7V3',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  upload:'M12 16V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'m6 6 12 12M6 18 18 6',
  book:'M4 18V6a3 3 0 0 1 3-3h13v14H7a2 2 0 0 0 0 4h13M18 17v4M9 3v7l2.5-2 2.5 2V3',
  pot:'M4 10h16l-1 8q0 3-3 3H8q-3 0-3-3l-1-8ZM4 13H1m19 0h3M4 7q8-4 16 0M12 5V3',
  basket:'M2 10h20l-2 9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM6 10l4-7m8 7-4-7M8 14l.5 3m3.5-3v3m4-3-.5 3',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 13q0 2 2 2h8q2 0 2-2l1-13M10 10v7m4-7v7',
  undo:'M8 4 3 9l5 5M3 9h12a6 6 0 0 1 0 12h-5',
  check:'m5 12 4 4L19 6',ok:'M22 12A10 10 0 1 1 12 2q3 0 5 1M7 12l4 4L21 5',
  chevron:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',
}
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
document.querySelectorAll('[data-i]').forEach(node=>node.outerHTML=icon(node.dataset.i))

const key='weekend-meals:'+new URL('./',location.href).pathname
let state={recipes:[],plan:[],activeId:null,checked:[]}
let undo=[],first=null,tab='book',toastTimer
const recipe=id=>state.recipes.find(r=>r.id===id)
const planned=id=>state.plan.find(p=>p.id===id)
const validNumber=n=>Number.isFinite(n)&&n>0
const isText=s=>typeof s==='string'&&s.trim().length>0
function validateRecipe(r){
  if(!r || !isText(r.id)||!isText(r.title)||!Number.isInteger(r.servings)||r.servings<1||
    !Array.isArray(r.ingredients)||!r.ingredients.every(i=>i&&isText(i.name)&&isText(i.itemId)&&typeof i.variant==='string'&&validNumber(i.quantity)&&['g','ml','個'].includes(i.unit)))
    throw new Error('請選擇含菜名、原始份數與食材的單道食譜 JSON。')
  return r
}
function readWork(data){
  if(!Array.isArray(data?.recipes)||!Array.isArray(data.plan))throw new Error('請選擇「匯出工作檔」儲存的 JSON。')
  const recipes=data.recipes.map(validateRecipe)
  const plan=data.plan
  if(!plan.every(p=>p&&recipes.some(r=>r.id===p.id)&&validNumber(p.servings)))throw new Error('工作檔中的食譜或份數不完整。')
  state={recipes,plan,activeId:plan.find(p=>p.id===data.activeId)?.id??plan[0]?.id??null,checked:Array.isArray(data.checked)?data.checked:[]}
  first=state.activeId
  undo=[]
  tab=first?'plan':'book'
  $('#examples').open=false
}
function tell(message,error=false){
  const toast=$('.toast')
  toast.textContent=message
  toast.hidden=false
  toast.classList.toggle('error',error)
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>toast.hidden=true,error?7000:2600)
}
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(state))
    $('#saved').innerHTML=icon('ok')+'已儲存於本機'
  }catch{
    $('#saved').textContent='本機儲存空間不足'
    tell('無法自動儲存，請匯出工作檔保留變更。',true)
  }
}
function decimal(n){
  const s=String(Number(n.toPrecision(15)))
  if(!s.includes('e'))return s
  const [coefficient,exp]=s.split('e')
  const digits=coefficient.replace('.','')
  const point=Number(exp)+1
  if(point<=0)return '0.'+'0'.repeat(-point)+digits
  return point<digits.length?digits.slice(0,point)+'.'+digits.slice(point):digits.padEnd(point,'0')
}
function scaled(r,p){
  return r.ingredients.map(i=>({...i,quantity:i.quantity*p.servings/r.servings}))
}
function groups(){
  const map=new Map()
  for(const p of state.plan){
    for(const item of scaled(recipe(p.id),p)){
      const key=JSON.stringify([item.itemId,item.unit])
      if(map.has(key))map.get(key).quantity+=item.quantity
      else map.set(key,item)
    }
  }
  return [...map.values()]
}
function checkKey(i){
  return JSON.stringify([i.itemId,i.unit,decimal(i.quantity)])
}
function saveFile(name,text,type){
  const a=document.createElement('a')
  const url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
  a.href=url
  a.download=name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function asJSON(name,data){
  saveFile(name+'.json',JSON.stringify(data,null,2)+'\n','application/json')
}
function csv(){
  const field=s=>/[",\n\r]/.test(s)?'"'+s.replaceAll('"','""')+'"':s
  const lines=groups().map(i=>[i.itemId,i.name,i.variant,decimal(i.quantity),i.unit].map(field).join(','))
  saveFile('購物清單.csv',['itemId,name,variant,quantity,unit',...lines,''].join('\r\n'),'text/csv')
}
function addRecipe(r){
  const n=state.recipes.findIndex(entry=>entry.id===r.id)
  if(n<0)state.recipes.push(r)
  else state.recipes[n]=r
}
function addToPlan(r){
  if(!recipe(r.id))addRecipe(r)
  if(!planned(r.id))state.plan.push({id:r.id,servings:r.servings})
  undo=undo.filter(item=>item.dish.id!==r.id)
  state.activeId=r.id
  tab='plan'
}
async function loadFiles(files,mode){
  const ok=[],errors=[]
  let opened=false
  for(const file of files){
    try{
      const data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
      if(mode==='work'||(mode==='drop'&&files.length===1&&Array.isArray(data?.recipes))){
        readWork(data)
        opened=true
      }else{
        const r=validateRecipe(data)
        addRecipe(r)
        ok.push(r.title)
      }
    }catch(e){
      errors.push(file.name+'　'+(e instanceof SyntaxError?'JSON 格式錯誤。':e.message))
    }
  }
  if(opened||ok.length){
    if(!opened)tab='book'
    refresh()
    window.scrollTo(0,0)
  }
  if(errors.length) tell(errors.join('\n'),true)
  else if(opened) $('.toast').hidden=true
  else if(ok.length) tell(ok.length===1?'已匯入「'+ok[0]+'」':'已匯入 '+ok.length+' 道食譜')
}
$('#open').onclick=()=>$('#openFile').click()
$('#save').onclick=()=>asJSON('週末備餐工作檔',state)
for(const [id,mode] of [['#openFile','work'],['#importFiles','recipes']]){
  $(id).onchange=e=>{
    const files=[...e.target.files]
    e.target.value=''
    if(files.length)loadFiles(files,mode)
  }
}
document.addEventListener('dragover',e=>{
  if(!e.dataTransfer.types.includes('Files'))return
  e.preventDefault()
  $('.drop').hidden=false
})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('.drop').hidden=true})
document.addEventListener('drop',e=>{
  e.preventDefault()
  $('.drop').hidden=true
  loadFiles([...e.dataTransfer.files],'drop')
})
function action(actionName,id,body,cls='',label=''){
  const desc=label?' aria-label="'+esc(label)+'" title="'+esc(label)+'"':''
  return '<button type="button" class="'+cls+'" data-action="'+actionName+'" data-id="'+esc(id)+'"'+desc+'>'+body+'</button>'
}
function info(r){
  return '<span class="meta"><b>'+esc(r.title)+'</b><small>原食譜 '+r.servings+' 份</small></span>'
}
function recipeRow(r,sample=false){
  const ready=!!planned(r.id)
  return '<div class="recipe-row">'+
    action(sample?'previewSample':'preview',r.id,food(r)+info(r),'recipe-link','查看原食譜 '+r.title)+
    action(sample?'sample':ready?'focus':'add',r.id,ready?icon('check')+'已加入':icon('plus')+'加入','btn tiny '+(ready?'quiet':'outline'),(ready?'調整份數 ':'加入備餐 ')+r.title)+'</div>'
}
function quantity(i){
  return '<span class="qty">'+decimal(i.quantity)+' <span>'+i.unit+'</span></span>'
}
function ingredient(i){
  return '<span class="ingredient">'+esc(i.name)+(i.variant?'<small>'+esc(i.variant)+'</small>':'')+'</span>'+quantity(i)
}
function ingredients(lines){
  return '<ul class="ingredients">'+lines.map(i=>'<li>'+ingredient(i)+'</li>').join('')+'</ul>'
}
function showRecipe(r,sample){
  const dialog=$('#recipeDialog')
  const existing=planned(r.id)
  dialog.innerHTML='<div class="dialog-head">'+food(r)+'<div><h2 id="recipeTitle">'+esc(r.title)+'</h2><p>原食譜 '+r.servings+' 份</p></div>'+
  action('close','',icon('close'),'btn icon-btn','關閉')+'</div>'+
  ingredients(r.ingredients)+'<div class="dialog-actions">'+
  action(sample?'saveSample':'original',r.id,icon('download')+'原食譜 JSON','btn outline','下載原食譜 JSON')+
  action(sample?'sample':existing?'focus':'add',r.id,existing?'調整份數':icon('plus')+'加入備餐','btn primary')+'</div>'
  dialog.showModal()
}
function renderBook(){
  $('#recipes').innerHTML=state.recipes.map(r=>recipeRow(r)).join('')
  $('#bookCount').textContent=state.recipes.length
  const more=samples.filter(r=>!recipe(r.id))
  $('#examples').hidden=!more.length
  $('#more').innerHTML=more.map(r=>recipeRow(r,true)).join('')
}
function planRow(p){
  const r=recipe(p.id)
  const active=p.id===state.activeId
  return '<div class="dish'+(active?' active':'')+'" data-dish="'+esc(p.id)+'">'+
    action('focus',p.id,info(r),'dish-link','調整 '+r.title)+
    '<div class="stepper">'+action('minus',p.id,icon('minus'),'change','減少 '+r.title+' 份數')+
    '<label class="portion"><input data-portions="'+esc(p.id)+'" aria-label="'+esc(r.title)+' 份數" type="number" inputmode="decimal" step="any" min="0" value="'+p.servings+'">份</label>'+
    action('plus',p.id,icon('plus'),'change','增加 '+r.title+' 份數')+'</div>'+
    action('remove',p.id,icon('trash'),'btn icon-btn remove','移除 '+r.title)+'</div>'
}
function renderPlan(){
  const list=[...state.plan]
  if(planned(first))list.unshift(list.splice(list.findIndex(p=>p.id===first),1)[0])
  $('#planCount').textContent=list.length
  $('#undo').hidden=undo.length===0
  $('#dishes').innerHTML=list.length?list.map(planRow).join(''):
    '<div class="empty"><img src="./market.svg" alt=""><h3>今天想煮哪幾道？</h3><p>在食譜庫點「加入」，就能調整份數。</p><button class="btn primary compact-only" data-tab="book">挑選食譜'+icon('next')+'</button></div>'
}
function renderDetails(){
  const p=planned(state.activeId)
  const r=recipe(state.activeId)
  for(const row of document.querySelectorAll('[data-dish]')){
    const active=row.dataset.dish===state.activeId
    row.classList.toggle('active',active)
    row.querySelector('.dish-link').setAttribute('aria-pressed',active)
    row.querySelector('[data-action=minus]').disabled=planned(row.dataset.dish).servings<=1
  }
  $('#details').innerHTML=p?
    '<div class="detail-title"><h3>'+esc(r.title)+'<small>'+decimal(p.servings)+' 份</small></h3>'+
    action('original',r.id,icon('download')+'原食譜 JSON','btn text-btn','下載原食譜 JSON '+r.title)+'</div>'+
    ingredients(scaled(r,p)):''
}
function renderList(){
  const rows=groups()
  state.checked=state.checked.filter(k=>rows.some(i=>checkKey(i)===k))
  $('#csv').disabled=!rows.length
  $('#listCount').textContent=rows.length
  $('#shopping').innerHTML=rows.length?
  '<ul class="shopping">'+rows.map((i,j)=>'<li><label><input type="checkbox" data-check="'+j+'" '+(state.checked.includes(checkKey(i))?'checked':'')+'>'+ingredient(i)+'</label></li>').join('')+'</ul>':
  '<div class="empty"><span class="empty-basket">'+icon('basket')+'</span><h3>購物清單是空的</h3><p>加入料理後，自動合計食材用量。</p></div>'
}
function showTab(name){
  tab=name
  for(const b of document.querySelectorAll('#tabs button')){
    const id=b.dataset.tab
    b.setAttribute('aria-pressed',id===tab)
    b.querySelector('span').textContent=$('#'+id+'Count').textContent
    $('#'+id).classList.toggle('selected',id===tab)
  }
}
function refresh(){
  const empty=!state.recipes.length
  $('#start').hidden=!empty
  $('#desk').hidden=empty
  $('#save').hidden=empty
  $('#saved').hidden=empty
  document.body.classList.toggle('landing',empty)
  if(empty)return
  renderBook()
  renderPlan()
  renderDetails()
  renderList()
  showTab(tab)
  persist()
}
function adjust(id,amount){
  const p=planned(id)
  state.activeId=id
  if(validNumber(amount)&&p.servings!==amount){
    p.servings=Number(amount.toPrecision(15))
    renderList()
  }
  renderDetails()
  persist()
}
$('#dishes').addEventListener('focusin',e=>{
  if(e.target.hasAttribute('data-portions')){
    adjust(e.target.dataset.portions)
    e.target.select()
  }
})
$('#dishes').addEventListener('input',e=>{
  if(e.target.hasAttribute('data-portions'))adjust(e.target.dataset.portions,e.target.valueAsNumber)
})
$('#dishes').addEventListener('focusout',e=>{
  if(e.target.hasAttribute('data-portions')){
    const p=planned(e.target.dataset.portions)
    if(p)e.target.value=p.servings
  }
})
$('#dishes').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.hasAttribute('data-portions'))e.target.blur()
})
$('#shopping').addEventListener('change',e=>{
  const k=checkKey(groups()[Number(e.target.dataset.check)])
  if(e.target.checked)state.checked.push(k)
  else state.checked=state.checked.filter(v=>v!==k)
  persist()
})
function enterPlan(id){
  if(matchMedia('(max-width: 1000px)').matches || !state.activeId)first=id
  refresh()
  if(matchMedia('(max-width: 1000px)').matches) window.scrollTo(0,0)
  else $('.dish.active')?.scrollIntoView({block:'nearest'})
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const {action:act,id,tab:target}=b.dataset
  if(target){showTab(target);window.scrollTo(0,0);return}
  if(!act)return
  const sample=samples.find(s=>s.id===id)
  const dialog=$('#recipeDialog')
  if(dialog.open&&!['saveSample','original'].includes(act))dialog.close()
  switch(act){
    case 'import':$('#importFiles').click();break
    case 'csv':csv();break
    case 'original':asJSON(recipe(id).title,recipe(id));break
    case 'saveSample':asJSON(sample.title,sample);break
    case 'preview':showRecipe(recipe(id),false);break
    case 'previewSample':showRecipe(sample,true);break
    case 'sample':
      addToPlan(sample)
      $('#examples').open=true
      enterPlan(id)
      break
    case 'all':
      samples.forEach(addToPlan)
      state.activeId=samples[0].id
      enterPlan(state.activeId)
      break
    case 'add':addToPlan(recipe(id));enterPlan(id);break
    case 'focus':
      adjust(id)
      if(!b.classList.contains('dish-link')){
        first=id
        tab='plan'
        enterPlan(id)
      }
      break
    case 'plus':
    case 'minus':{
      const row=b.closest('.dish')
      const next=planned(id).servings+(act==='plus'?1:-1)
      adjust(id,next)
      row.querySelector('input').value=planned(id).servings
      break
    }
    case 'remove':{
      const index=state.plan.findIndex(p=>p.id===id)
      const [dish]=state.plan.splice(index,1)
      undo.push({dish,index,active:state.activeId,first})
      if(id===state.activeId)state.activeId=(state.plan[index]||state.plan.at(-1))?.id??null
      if(id===first)first=state.activeId
      refresh()
      break
    }
    case 'undo':{
      const item=undo.pop()
      if(!item)break
      state.plan.splice(item.index,0,item.dish)
      state.activeId=planned(item.active)?item.active:item.dish.id
      first=item.first
      refresh()
      break
    }
  }
})
$('#recipeDialog').addEventListener('click',e=>{
  if(e.target!==e.currentTarget)return
  const box=e.target.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)e.target.close()
})
$('#gallery').innerHTML=samples.map(r=>'<article>'+
  action('previewSample',r.id,food(r)+info(r),'feature','查看原食譜 '+r.title)+
  action('sample',r.id,icon('plus'),'add-button','加入備餐 '+r.title)+'</article>').join('')
try{
  const data=localStorage.getItem(key)
  if(data)readWork(JSON.parse(data))
}catch{}
refresh()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
