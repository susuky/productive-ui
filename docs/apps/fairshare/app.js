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
  if(message)$('error').scrollIntoView({block:'nearest'})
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
function change(next,action,nextDetail=detail){
  Fair.verify(next)
  if(bill)history.push({bill,detail,action})
  if(history.length>30)history.shift()
  bill=next
  detail=nextDetail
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
  $('jump').textContent=money(s.total)+(s.difference?' · Check total':bill.paid?' · Settle ↓':' · Totals ↓')
  $('jump').href=s.difference?'#match':'#totals'
  $('export').disabled=!bill.items.length||!!s.difference
  $('export').title=s.difference?'Correct the receipt difference before exporting':'Download itemized CSV'
  renderPlan(s)
  renderPeople(s)
}
function gapText(gap){
  return money(Math.abs(gap))+(gap>0?' left to assign':' over the total')
}
function renderPlan({settlement,total,difference}){
  $('payments').hidden=!total&&!settlement
  $('payments').textContent=settlement?'Payments':'Who paid?'
  $('summaryTitle').textContent=settlement?'Settle up':'Who owes what'
  $('plan').hidden=!settlement
  $('copyStatus').hidden=true
  $('copy').textContent='Copy'
  $('transfers').replaceChildren()
  if(!settlement)return
  const {gap,transfers}=settlement
  $('copy').hidden=!transfers.length
  $('planTitle').textContent=bill.currency+' · '+money(total)+(gap||difference?' total':' paid')
  if(difference){
    $('transfers').innerHTML='<a href="#match">Check the printed total of '+money(bill.expected)+' →</a>'
  }else if(gap){
    $('transfers').textContent=gapText(gap)+'. Edit payments.'
  }else if(!transfers.length){
    $('transfers').textContent='Everyone paid their share.'
  }else{
    $('transfers').innerHTML=transfers.map(({from,to,amount})=>
      '<div class="row"><strong><bdi>'+escapeText(bill.people[from])+'</bdi> <span class="to">pays</span> <bdi>'+escapeText(bill.people[to])+'</bdi></strong><b>'+money(amount)+'</b></div>'
    ).join('')
  }
}
$('copy').onclick=async()=>{
  const {settlement,total}=Fair.split(bill)
  const lines=settlement.transfers.map(({from,to,amount})=>bill.people[from]+' pays '+bill.people[to]+' '+money(amount))
  try{
    await navigator.clipboard.writeText([bill.name+' · '+bill.currency+' '+money(total),...lines].join('\n'))
    $('copy').textContent='Copied'
    $('copyStatus').hidden=true
  }catch{
    $('copyStatus').textContent='Select the repayments to copy them.'
    $('copyStatus').hidden=false
  }
}
function renderPeople(s=Fair.split(bill)){
  $('diners').innerHTML=bill.people.map((name,i)=>{
    const open=detail===i
    const discountBasis=s.off?'<small>'+money(s.off)+' × '+money(s.gross[i])+' ÷ '+money(s.subtotal)+'</small>':''
    const items=bill.items.map((item,k)=>item.shares[i]?'<div class="row"><span>'+escapeText(item.name)+' · '+item.shares[i]+'/'+item.shares.reduce((a,b)=>a+b,0)+'</span><span>'+money(s.rows[k][i])+'</span></div>':'').join('')
    const paid=bill.paid?'<small>Paid '+money(bill.paid[i])+'</small>':''
    const share='<b>'+money(s.net[i])+'</b>'
    const balance=bill.paid?bill.paid[i]-s.net[i]:0
    const outcome=bill.paid&&!s.difference&&!s.settlement.gap?
      '<div class="row"><span>'+(balance>0?'Gets back':balance<0?'Pays back':'Settled')+'</span><span>'+money(Math.abs(balance))+'</span></div>':''
    return '<article><button class="person row" data-person="'+i+'" aria-expanded="'+open+'">'+
      '<span class="avatar" aria-hidden="true">'+escapeText([...name][0].toUpperCase())+'</span><strong>'+escapeText(name)+paid+'</strong>'+(bill.paid?'<span class="portion">'+share+'<small>Share</small></span>':share)+'<span aria-hidden="true">'+(open?'−':'+')+'</span></button>'+
      (open?'<div class="breakdown">'+(items||'<p>No dishes assigned</p>')+'<div class="row"><span>Subtotal</span><span>'+money(s.gross[i])+'</span></div><div class="row"><span>Discount'+discountBasis+'</span><span>'+money(-s.credit[i]||0)+'</span></div><div class="row owed"><span>'+(bill.paid?'Share':'Owes')+'</span><span>'+money(s.net[i])+'</span></div>'+outcome+'</div>':'')+'</article>'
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
  $('apply').disabled=false
  $('clearPaid').hidden=kind!=='payments'||!bill.paid
  $('content').oninput=null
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
    const i=+e.target.previousElementSibling.dataset.person
    if(target.paid?.[i])return showError('Reassign '+target.people[i]+'’s '+money(target.paid[i])+' in Payments before removing this diner.')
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
    rowInput('dish','Dish or shared cost',item.name,'required placeholder="e.g. Tea"')+
    rowInput('price','Price · '+bill.currency,item.amount?amount(item.amount):'','required inputmode="decimal" placeholder="0.00"')+
    '<fieldset aria-labelledby="shares"><div class="row"><b id="shares">Shares</b><div class="actions"><button type="button" id="equal">Everyone</button><button type="button" id="none">Clear</button></div></div>'+
    bill.people.map((p,j)=>'<div class="share row"><label for="share'+j+'">'+escapeText(p)+'</label>'+
    '<button type="button" data-step="-1" aria-label="Fewer shares for '+escapeText(p)+'">−</button>'+
    '<input id="share'+j+'" type="number" required min="0" max="999" step="1" inputmode="numeric" value="'+item.shares[j]+'">'+
    '<button type="button" data-step="1" aria-label="More shares for '+escapeText(p)+'">+</button></div>').join('')+
    '<p>0 skips a diner. 2 is a double share. For a shared fee, enter the full amount and set shares here.</p></fieldset>',i<0?'Add item':'Save item')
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
function readPaid(){
  return bill.people.map((_,i)=>Fair.cents($('paid'+i).value.trim()||0))
}
$('payments').onclick=()=>{
  const split=Fair.split(bill)
  dialog('payments','Who paid?',
    '<div class="row"><b>At the restaurant · '+bill.currency+'</b><b>'+money(split.total)+'</b></div>'+
    bill.people.map((name,i)=>'<div class="payment row"><label for="paid'+i+'">'+escapeText(name)+'</label>'+
      '<input id="paid'+i+'" inputmode="decimal" placeholder="0.00" value="'+(bill.paid?.[i]?amount(bill.paid[i]):'')+'">'+
      '<button type="button" data-rest="'+i+'">All</button></div>').join('')+
    '<p role="status" id="remaining"></p>','Save payments')
  // Keeping the live text nodes intact lets native Undo group a whole entry.
  const remaining=$('remaining').appendChild(document.createTextNode(''))
  const buttons=[...document.querySelectorAll('[data-rest]')]
  function update(){
    let gap
    try{
      gap=Fair.settle(readPaid(),split).gap
      remaining.data=gap?gapText(gap):'✓ Matches '+money(split.total)
    }catch(err){remaining.data=err.message}
    $('apply').disabled=gap!==0
    buttons.forEach((button,i)=>{
      button.firstChild.data=gap===split.total?'All':'Rest'
      button.disabled=!(gap>0)
      button.setAttribute('aria-label','Assign '+(gap===split.total?'all':'the rest')+' to '+bill.people[i])
    })
  }
  $('content').oninput=update
  $('content').onclick=e=>{
    const i=e.target.dataset.rest
    if(i===undefined)return
    const paid=readPaid()
    $('paid'+i).value=amount(paid[i]+Fair.settle(paid,split).gap)
    update()
    $('apply').focus()
  }
  update()
}
function showTotals(){
  const target=$('payments').hidden?$('totals'):$('payments')
  target.focus({preventScroll:true})
  const end=$('plan').hidden?target:$('plan')
  if(target.getBoundingClientRect().top<0||end.getBoundingClientRect().bottom>innerHeight)$('totals').scrollIntoView()
}
$('clearPaid').onclick=()=>{
  const next=structuredClone(bill)
  delete next.paid
  change(next,'Cleared payments')
  $('panel').close()
  showTotals()
}
$('discount').onclick=()=>dialog('discount','Discount',
  '<label for="kind">Apply as</label><select id="kind"><option value="amount">'+bill.currency+' amount</option><option value="percent" '+(bill.mode==='percent'?'selected':'')+'>Percentage (%)</option></select>'+
  rowInput('value','Discount',amount(bill.discount),'inputmode="decimal" required')+'<p>Each diner gets a discount in proportion to their subtotal, including shared costs. Enter 0 to remove it.</p>','Apply discount')
$('form').onsubmit=e=>{
  e.preventDefault()
  try{
    let next=structuredClone(bill),action,nextDetail=detail
    if(mode==='new'||mode==='edit'){
      const fields=[...document.querySelectorAll('.name')]
      const people=fields.map(input=>input.value.trim())
      if(new Set(people.map(n=>n.toLowerCase())).size!==people.length||people.some(n=>!n))throw Error('Give each diner a different name.')
      if(mode==='new')next={items:[],discount:0,mode:'amount'}
      nextDetail=mode==='new'||detail<0?-1:fields.findIndex(field=>+field.dataset.person===detail)
      if(next.paid)next.paid=fields.map(field=>next.paid[+field.dataset.person]??0)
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
    }else if(mode==='payments'){
      next.paid=readPaid()
      action='Updated payments'
    }else if(mode==='discount'){
      next.mode=$('kind').value
      next.discount=Fair.cents($('value').value)
      action='Updated discount'
    }else return
    if(JSON.stringify(next)!==JSON.stringify(bill))change(next,action,nextDetail)
    $('panel').close()
    if(mode==='new'){$('add').focus();window.scrollTo(0,0)}
    if(mode==='payments')return showTotals()
    if(mode==='item'&&editing>=0)document.querySelector('[data-item="'+editing+'"]').focus({preventScroll:true})
    // Rendering the receipt can move the dialog's return target outside the viewport.
    const target=document.activeElement
    if(target.matches(':focus-visible')){
      const bounds=target.getBoundingClientRect()
      if(bounds.top<0||bounds.bottom>innerHeight)target.scrollIntoView({block:'center'})
    }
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
  const changedPayment=JSON.stringify(bill.paid)!==JSON.stringify(previous.bill.paid)
  bill=previous.bill
  detail=previous.detail
  render()
  save('Undid “'+previous.action+'”')
  if(changedPayment)showTotals()
}
document.onkeydown=e=>{
  if($('panel').open||e.isComposing)return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click();return}
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(!$('work').hidden&&!e.target.closest('input,textarea,select,[contenteditable]')&&e.key.toLowerCase()==='n'){
    e.preventDefault();$('add').click()
  }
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
    '<button type="button" data-sample>Try Sunday noodles</button><p><a href="sample.json" download>Sample JSON</a> · <a href="https://github.com/susuky/productive-ui/tree/main/docs/apps/fairshare">Guide &amp; source</a> · <a href="https://github.com/susuky/productive-ui/blob/main/LICENSE">MIT</a></p>')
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
  if(b.hasAttribute('data-sample')){
    try{importBill(await(await fetch('sample.json')).json())}
    catch{notice('Open the sample JSON in Files.')}
  }
})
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
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
