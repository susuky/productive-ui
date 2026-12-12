'use strict'
const $=id=>document.getElementById(id)
const key='fairshare.receipt'
const escapeText=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const amount=Fair.decimal
let bill=null,history=[],detail=-1,editing=-1,mode
function money(cents){
  const prefix={USD:'$',EUR:'€',GBP:'£',AUD:'$',CAD:'$',TWD:'NT$',HKD:'HK$'}[bill.currency]
  const [whole,fraction]=amount(Math.abs(cents)).split('.')
  return (cents<0?'−':'')+prefix+Number(whole).toLocaleString('en-US')+'.'+fraction
}
function notice(message){
  $('warning').hidden=!message
  $('warning').textContent=message
}
function showError(message=''){
  $('error').hidden=!message
  $('error').textContent=message
}
function save(message){
  notice('')
  try{
    localStorage.setItem(key,JSON.stringify({bill,history,detail}))
    $('status').textContent=message?message+' · Saved locally':'Saved locally'
  }catch{
    notice('Changes are unsaved. Download a JSON copy in Files or free browser space.')
    $('status').textContent='Unsaved'
  }
}
function change(next,action){
  Fair.verify(next)
  if(bill)history.push({bill,detail,action})
  if(history.length>30)history.shift()
  bill=next
  render()
  save(action)
}
function render(){
  $('welcome').hidden=!!bill
  $('work').hidden=$('export').hidden=!bill
  $('undo').disabled=!history.length
  $('undo').title=history.length?'Undo '+history.at(-1).action:'Undo'
  $('undo').setAttribute('aria-label',$('undo').title)
  if(!bill)return
  const s=Fair.split(bill)
  $('title').textContent=bill.name
  $('people').textContent=bill.people.length+' diners · '+bill.items.length+' items'
  $('people').title='Edit receipt and diners'
  $('items').innerHTML=bill.items.map((item,i)=>{
    const all=item.shares.every(w=>w===1)
    const weighted=item.shares.some(w=>w>1)
    return '<article><button class="item row" data-item="'+i+'"><span>'+escapeText(item.name)+' <i aria-hidden="true">✎</i></span><b>'+money(item.amount)+'</b></button>'+
      '<div class="chips" role="group" aria-label="'+escapeText(item.name)+'">'+
      bill.people.map((name,j)=>'<button data-diner="'+j+'" data-index="'+i+'" aria-pressed="'+(item.shares[j]>0)+'">'+
        (item.shares[j]?'✓ ':'')+escapeText(name)+(weighted&&item.shares[j]?' ×'+item.shares[j]:'')+'</button>').join('')+
      '<button class="everyone" aria-pressed="'+all+'" data-all="'+i+'">All</button></div></article>'
  }).join('')
  $('sum').textContent='Subtotal '+money(s.subtotal)
  $('discount').innerHTML='<span>'+(s.off?'Discount'+(bill.mode==='percent'?' ('+amount(bill.discount)+'%)':'')+' ✎':'+ Discount')+'</span><b>'+money(-s.off||0)+'</b>'
  $('net').textContent=money(s.total)
  $('currency').textContent=bill.currency+' total'
  $('match').className=s.difference?'mismatch':''
  $('match').textContent=bill.expected===null?'Compare with receipt total →':s.difference?'Receipt '+money(bill.expected)+' · '+money(Math.abs(s.difference))+(s.difference>0?' short':' over')+' · Edit':'✓ Matches receipt '+money(bill.expected)
  $('jump').textContent=money(s.total)+(s.difference?' · Check total':' · Totals ↓')
  $('jump').href=s.difference?'#match':'#totals'
  $('export').disabled=!bill.items.length||!!s.difference
  $('export').title=s.difference?'Correct the receipt difference before exporting':'Download itemized CSV'
  renderPeople(s)
}
function renderPeople(s=Fair.split(bill)){
  $('diners').innerHTML=bill.people.map((name,i)=>{
    const open=detail===i
    const items=bill.items.map((item,k)=>item.shares[i]?'<div class="row"><span>'+escapeText(item.name)+' · '+item.shares[i]+'/'+item.shares.reduce((a,b)=>a+b,0)+'</span><span>'+money(s.rows[k][i])+'</span></div>':'').join('')
    return '<article><button class="person row" data-person="'+i+'" aria-expanded="'+open+'">'+
      '<span class="avatar" aria-hidden="true">'+escapeText([...name][0].toUpperCase())+'</span><strong>'+escapeText(name)+'</strong><b>'+money(s.net[i])+'</b><span aria-hidden="true">'+(open?'−':'+')+'</span></button>'+
      (open?'<div class="breakdown">'+(items||'<p>No dishes assigned</p>')+'<div class="row"><span>Subtotal</span><span>'+money(s.gross[i])+'</span></div><div class="row"><span>Discount</span><span>'+money(-s.credit[i]||0)+'</span></div><div class="row owed"><span>Owes</span><span>'+money(s.net[i])+'</span></div></div>':'')+'</article>'
  }).join('')
  $('count').textContent='All '+bill.people.length+' diners'
  $('check').textContent=money(s.net.reduce((a,b)=>a+b,0))
}
$('items').onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {item,index,diner,all}=button.dataset
  if(item!==undefined)return itemDialog(+item)
  const i=+(index??all), next=structuredClone(bill), row=next.items[i]
  let selector='[data-all="'+i+'"]'
  if(all!==undefined){
    if(row.shares.every(w=>w===1))return
    row.shares.fill(1)
  }else{
    row.shares[+diner]=row.shares[+diner]?0:1
    if(!row.shares.some(Boolean)){
      const msg=document.createElement('p')
      msg.className='error'
      msg.setAttribute('role','alert')
      msg.textContent='Choose another diner before removing the last one.'
      const parent=button.closest('article')
      parent.querySelector('.error')?.remove()
      parent.append(msg)
      return
    }
    selector='[data-index="'+i+'"][data-diner="'+diner+'"]'
  }
  change(next,'Split '+row.name)
  document.querySelector(selector).focus({preventScroll:true})
}
$('diners').onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const i=+button.dataset.person
  detail=detail===i?-1:i
  renderPeople()
  save()
  document.querySelector('[data-person="'+i+'"]').focus({preventScroll:true})
}
function dialog(kind,title,html,submit='Save'){
  mode=kind
  $('content').innerHTML=html
  $('label').textContent=title
  $('apply').textContent=submit
  $('actions').hidden=kind==='files'
  $('delete').hidden=kind!=='item'||editing<0
  showError()
  $('content').onclick=null
  $('panel').showModal()
  $('content').querySelector('input,button')?.focus()
}
function rowInput(id,title,value='',attr=''){
  return '<label for="'+id+'">'+title+'</label><input id="'+id+'" '+attr+' value="'+escapeText(value)+'">'
}
function dinerField(name,index){
  return '<div class="row"><input class="name" required aria-label="Diner name" data-person="'+index+'" value="'+escapeText(name)+'" placeholder="Name"><button type="button" class="remove" aria-label="Remove diner">−</button></div>'
}
function setup(create=false) {
  const target=create?{name:'Dinner',people:['',''],currency:'USD',expected:null}:bill
  dialog(create?'new':'edit',create?'New receipt':'Receipt & diners',
    rowInput('name','Receipt name',target.name,'required')+
    '<div class="pair"><div><label for="unit">Currency</label><select id="unit">'+['USD','EUR','GBP','TWD','CAD','AUD','HKD'].map(c=>'<option '+(target.currency===c?'selected':'')+'>'+c+'</option>').join('')+'</select></div>'+
    '<div>'+rowInput('expected','Printed total',target.expected===null?'':amount(target.expected),'placeholder="Optional" inputmode="decimal"')+'</div></div>'+
    '<fieldset><legend>Diners</legend><div id="names">'+target.people.map(dinerField).join('')+'</div>'+
    '<button id="newDiner" type="button">+ Add diner</button></fieldset>',create?'Start receipt':'Save changes')
  $('names').onclick=e=>{
    if(!e.target.matches('.remove'))return
    if($('names').children.length<=2)return showError('Keep at least two diners.')
    e.target.parentElement.remove()
    showError()
  }
  $('newDiner').onclick=()=>{
    $('names').insertAdjacentHTML('beforeend',dinerField('',-1))
    $('names').lastChild.querySelector('input').focus()
  }
  if(create)$('name').select()
}
function itemDialog(i=-1){
  editing=i
  const item=bill.items[i]||{name:'',shares:bill.people.map(()=>1)}
  dialog('item',i<0?'Add an item':'Edit item',
    rowInput('dish','Dish or shared cost',item.name,'required placeholder="e.g. Tea or service charge"')+
    rowInput('price','Price · '+bill.currency,item.amount?amount(item.amount):'','required inputmode="decimal" placeholder="0.00"')+
    '<fieldset aria-labelledby="shares"><div class="row"><b id="shares">Shares</b><div class="actions"><button type="button" id="equal">Everyone</button><button type="button" id="none">Clear</button></div></div>'+
    bill.people.map((p,j)=>'<div class="share row"><label for="share'+j+'">'+escapeText(p)+'</label>'+
    '<button type="button" data-step="-1" aria-label="Fewer shares for '+escapeText(p)+'">−</button>'+
    '<input id="share'+j+'" type="number" required min="0" max="999" step="1" inputmode="numeric" value="'+item.shares[j]+'">'+
    '<button type="button" data-step="1" aria-label="More shares for '+escapeText(p)+'">+</button></div>').join('')+
    '<p>0 skips a diner. 2 is a double share.</p></fieldset>',i<0?'Add item':'Save item')
  $('content').onclick=e=>{
    const {step}=e.target.dataset
    if(step){
      const field=e.target.parentElement.querySelector('input')
      field.value=Math.min(999,Math.max(0,+field.value+Number(step)))
    }else if(['equal','none'].includes(e.target.id)){
      document.querySelectorAll('.share input').forEach(input=>input.value=e.target.id==='equal'?1:0)
    }
  }
}
$('discount').onclick=()=>dialog('discount','Discount',
  '<label for="kind">Apply as</label><select id="kind"><option value="amount">'+bill.currency+' amount</option><option value="percent" '+(bill.mode==='percent'?'selected':'')+'>Percentage (%)</option></select>'+
  rowInput('value','Discount',amount(bill.discount),'inputmode="decimal" required')+'<p>Split by each diner’s subtotal, including fees. Enter 0 to remove the discount.</p>','Apply discount')
$('form').onsubmit=e=>{
  e.preventDefault()
  try{
    let next=structuredClone(bill),action
    if(mode==='new'||mode==='edit'){
      const fields=[...document.querySelectorAll('.name')]
      const people=fields.map(input=>input.value.trim())
      if(new Set(people.map(n=>n.toLowerCase())).size!==people.length||people.some(n=>!n))throw Error('Give each diner a different name.')
      if(mode==='new')next={items:[],discount:0,mode:'amount'}
      for(const item of next.items){
        const everyone=item.shares.every(w=>w===1)
        item.shares=fields.map(field=>item.shares[+field.dataset.person]??(everyone?1:0))
        if(!item.shares.some(Boolean))throw Error('Assign '+item.name+' to another diner before removing its owner.')
      }
      Object.assign(next,{name:$('name').value.trim(),currency:$('unit').value,people,expected:$('expected').value.trim()?Fair.cents($('expected').value):null})
      action=mode==='new'?'Started receipt':'Edited receipt'
    }else if(mode==='item'){
      const name=$('dish').value.trim()
      if(!name)throw Error('Name the dish.')
      const item={name,amount:Fair.cents($('price').value),shares:bill.people.map((_,i)=>+$('share'+i).value)}
      if(editing<0)next.items.push(item)
      else next.items[editing]=item
      action=(editing<0?'Added ':'Edited ')+name
    }else if(mode==='discount'){
      next.mode=$('kind').value
      next.discount=Fair.cents($('value').value)
      action='Updated discount'
    }else return
    if(JSON.stringify(next)!==JSON.stringify(bill))change(next,action)
    $('panel').close()
    if(mode==='new'){$('add').focus();window.scrollTo(0,0)}
    if(mode==='item'&&editing>=0)document.querySelector('[data-item="'+editing+'"]').focus({preventScroll:true})
  }catch(err){showError(err.message)}
}
$('delete').onclick=()=>{
  const next=structuredClone(bill)
  const [row]=next.items.splice(editing,1)
  try{change(next,'Removed '+row.name);$('panel').close()}
  catch(err){showError(err.message)}
}
$('close').onclick=()=>$('panel').close()
$('add').onclick=()=>itemDialog()
$('settings').onclick=$('people').onclick=$('match').onclick=()=>setup()
$('undo').onclick=()=>{
  if(!history.length)return
  const previous=history.pop()
  bill=previous.bill
  detail=previous.detail
  render()
  save('Undid “'+previous.action+'”')
}
document.onkeydown=e=>{
  if(!$('panel').open&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click()}
}
function download(text,ext,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type}))
  a.download=bill.name+'-split.'+ext
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('export').onclick=()=>download('\uFEFF'+Fair.csv(bill),'csv','text/csv;charset=utf-8')
$('files').onclick=()=>{
  dialog('files','Files','<button type="button" data-create>New receipt</button><button type="button" data-import>Open JSON</button>'+
    (bill?'<button id="backup" type="button">Download JSON</button>':'')+
    '<button type="button" data-sample>Try Sunday noodles</button><p><a href="sample.json" download>Sample JSON</a> · <a href="service-charge.html">Fees &amp; discounts</a> · <a href="https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare">Guide &amp; source</a> · <a href="https://github.com/susuky/productive-ui/blob/main/LICENSE">MIT</a></p>')
  if($('backup'))$('backup').onclick=()=>{
    download(JSON.stringify({bill,history,detail},null,2),'json','application/json')
    $('panel').close()
  }
}
function importBill(data){
  const current=data.bill||data
  Fair.verify(current)
  if(data.history)for(const step of data.history)Fair.verify(step.bill)
  if(bill&&!confirm('Replace the current receipt? Cancel to download a copy first.'))return
  bill=current
  history=data.history||[]
  detail=data.detail??0
  render()
  save()
  window.scrollTo(0,0)
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-create],[data-sample],[data-import]')
  if(!b)return
  $('panel').close()
  if(b.hasAttribute('data-create'))setup(true)
  if(b.hasAttribute('data-import'))$('load').click()
  if(b.hasAttribute('data-sample'))await openExample('sample.json')
})
async function openExample(file){
  try{importBill(await (await fetch(file)).json())}
  catch{notice('Open the example JSON in Files.')}
}
$('load').onchange=async e=>{
  const [f]=e.target.files
  if(!f)return
  e.target.value=''
  try{importBill(JSON.parse(await f.text()))}
  catch{notice('Choose a Fairshare JSON file with diners, prices and shares.')}
}
try{
  const saved=localStorage.getItem(key)
  if(saved)importBill(JSON.parse(saved))
}catch{notice('Open the project JSON in Files.')}
render()
if(location.hash==='#service-example'){
  window.history.replaceState(null,'',location.pathname+location.search)
  openExample('service-charge.json')
}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
