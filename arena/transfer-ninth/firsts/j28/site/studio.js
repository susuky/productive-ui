import {fields,integer,reason,readCard,measure,fmt,meters,esc} from './warp.js'
import {icon,pad,lot,metrics,inventory,sheet} from './ui.js'
import {draw,bands} from './preview.js'

const $=id=>document.getElementById(id)
const [csv,...examples]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(async file=>{
 const result=await fetch('data/'+file)
 return file.endsWith('.csv')?result.text():result.json()
}))
const cones=new Map(csv.trim().split(/\r?\n/).slice(1).map(line=>{
 const [code,shade,hex,m]=line.split(',')
 return [code,{code,shade,hex,stock:Math.round(Number(m)*100)}]
}))
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const compact=matchMedia('(max-width: 879px)')
const popup=$('popup')
const record=plan=>({plan,past:[],future:[],drafts:{},selected:null,tab:'stripes',mode:'full'})
const key='reed-room/1:'+new URL('.',location.href).pathname
const book={current:0,cards:examples.map(x=>record(readCard(x,cones)))}
try{
 const data=localStorage.getItem(key)
 if(data) Object.assign(book,JSON.parse(data))
}catch{$('writeFailure').hidden=false}
let rec=book.cards[book.current], info, notifyTimer, painting, editStart
const fieldkey=k=>k.startsWith('stripe')
const title=k=>fieldkey(k)?'Stripe '+(+k.slice(6)+1)+' ends':k==='repeat'?'Repeats':fields.find(f=>f[0]===k)[1]
const get=(p,k)=>fieldkey(k)?p.stripes[+k.slice(6)].ends:p[k]
const set=(p,k,v)=>{if(fieldkey(k))p.stripes[+k.slice(6)].ends=v;else p[k]=v}
function save(){
 try{
   localStorage.setItem(key,JSON.stringify(book))
   $('save').innerHTML=icon('check')+'Saved locally'
   $('writeFailure').hidden=true
 }catch{
   $('writeFailure').hidden=false
   $('save').textContent='Unsaved'
 }
}
function announce(msg){
 clearTimeout(notifyTimer)
 $('status').textContent=msg
 notifyTimer=setTimeout(()=>$('status').textContent='',2400)
}
function paint(){
 cancelAnimationFrame(painting)
 painting=requestAnimationFrame(()=>draw($('fabric'),$('ruler'),rec,info,cones))
}
function showTab(tab){
 rec.tab=tab
 const mobile=compact.matches
 if(!mobile&&tab==='stock')rec.tab=tab='stripes'
 for(const k of ['stripes','setup','stock'])$(k).setAttribute('aria-pressed',k===tab)
 $('sequence').hidden=tab!=='stripes'
 $('settings').hidden=tab!=='setup'
 $('yarns').hidden=mobile&&tab!=='stock'
 if(mobile&&tab==='stock')document.querySelector('.editor').append($('yarns'))
 else document.querySelector('.workspace').append($('yarns'))
}
function update(){
 const p=rec.plan
 info=measure(p,cones)
 $('summary').innerHTML=metrics(info,p)
 $('perRepeat').textContent=info.unit+' ends each'
 $('yarns').innerHTML=inventory(info)
 $('shortCount').textContent=info.short.length?' '+info.short.length+' short':''
 $('calc').innerHTML=`<b>${info.cm} cm per end</b><span>${p.clothCm} × ${p.pieces} × (1 + ${p.takeUpPct}%) + ${p.gapCm} × ${p.pieces-1} + ${p.loomCm} cm, rounded up once.</span>`
 for(const k of ['undo','redo']){
   const item=(k==='undo'?rec.past:rec.future).at(-1)
   const label=(k==='undo'?'Undo':'Redo')+(item?' '+item.label:'')
   $(k).disabled=!item
   $(k).title=label
   $(k).setAttribute('aria-label',label)
 }
 document.querySelectorAll('[data-act="minus"]').forEach(x=>{x.disabled=get(p,x.dataset.key)<=1&&!rec.drafts[x.dataset.key]})
 const pending=Object.keys(rec.drafts)[0]
 $('error').hidden=!pending
 if(pending)$('error').innerHTML=`Showing last valid values. <button data-act="fix">Fix ${title(pending).toLowerCase()}</button>`
 paint()
}
function input(k,label=title(k)){
 const draft=rec.drafts[k]
 return `<input id="field-${k}" data-field="${k}" type="text" inputmode="${integer(k)?'numeric':'decimal'}" autocomplete="off" value="${esc(draft?.raw??get(rec.plan,k))}" aria-label="${label}" aria-invalid="${!!draft}" aria-describedby="problem-${k}">`
}
function problem(k){
 const issue=rec.drafts[k]
 return `<div class="problem" id="problem-${k}" ${issue?'':'hidden'}><span>${issue?.message??''}</span> <button data-act="reset" data-key="${k}">Reset</button></div>`
}
function stepper(k){
 const label=title(k)
 return `<div class="stepper"><button aria-label="Decrease ${label}" data-act="minus" data-key="${k}">${icon('minus')}</button>${input(k)}<button aria-label="Increase ${label}" data-act="plus" data-key="${k}">${icon('plus')}</button></div>`
}
function mark(){
 document.querySelectorAll('#list li').forEach((li,i)=>li.classList.toggle('chosen',i===rec.selected))
 paint()
}
function render(){
 const p=rec.plan
 $('planName').textContent=p.name
 $('rename').setAttribute('aria-label','Rename '+p.name)
 document.title=p.name+' · Reed Room'
 for(const k of ['unit','full'])$(k).setAttribute('aria-pressed',rec.mode===k)
 $('repeatBox').innerHTML=stepper('repeat')+problem('repeat')
 $('list').innerHTML=p.stripes.map((s,i)=>{
   const y=cones.get(s.yarn), k='stripe'+i
   return `<li id="row-${i}"><button class="choose" id="pick-${i}" data-act="pick" data-index="${i}" aria-description="Change yarn for stripe ${i+1}" title="Change yarn for stripe ${i+1}"><span class="number">${pad(i+1)}</span>${lot(y)}${icon('down')}</button>
    ${stepper(k)}
    <button class="square menu" id="more-${i}" data-act="more" data-index="${i}" aria-label="Stripe ${i+1} actions" title="Move, duplicate or delete stripe">${icon('more')}</button>${problem(k)}</li>`
 }).join('')
 $('settings').innerHTML=fields.map(([k,label,unit])=>`<div class="setting"><label for="field-${k}">${label}</label><div class="entry">${input(k,label+' '+unit)}<span>${unit}</span></div>${problem(k)}</div>`).join('')+'<div id="calc"></div>'
 showTab(rec.tab)
 mark()
 update()
}
function focus(id,scroll=false){
 let dest=$(id)
 if(!dest)return
 if(dest.disabled)dest=dest.nextElementSibling||dest.previousElementSibling
 dest?.focus({preventScroll:!scroll})
 if(scroll)dest?.scrollIntoView({block:'nearest'})
}
function ensure(){
 const k=Object.keys(rec.drafts)[0]
 if(!k)return true
 if(popup.open)popup.close()
 showTab(fieldkey(k)||k==='repeat'?'stripes':'setup')
 focus('field-'+k,true)
 return false
}
const snapshot=()=>({plan:rec.plan,selected:rec.selected,tab:rec.tab})
function apply(next,label,selected=rec.selected,where){
 const before=snapshot()
 if(JSON.stringify(next)!==JSON.stringify(before.plan)){
  try{measure(next,cones)}catch(e){announce(e.message);return}
  rec.past.push({...before,label})
  rec.future=[]
  rec.plan=next
 }
 rec.selected=selected
 render();save()
 if(where)focus(where,true)
}
function travel(back){
 if(!ensure())return
 const src=back?rec.past:rec.future, dest=back?rec.future:rec.past
 if(!src.length)return
 const {plan,selected,label,tab}=src.pop()
 dest.push({...snapshot(),label})
 Object.assign(rec,{plan,selected,tab})
 render();save()
 announce((back?'Undid ':'Redid ')+label)
 const dir=back?'undo':'redo'
 focus($(dir).disabled?(back?'redo':'undo'):dir)
}
function edit(el){
 const k=el.dataset.field, raw=el.value, next=structuredClone(rec.plan)
 let message=reason(k,raw)
 set(next,k,Number(raw))
 if(!message)try{measure(next,cones)}catch(e){message=e.message}
 if(message){
   rec.drafts[k]={raw,message}
 }else{
   delete rec.drafts[k]
   if(get(next,k)!==get(rec.plan,k)){
     if(!editStart||editStart.el!==el){
        editStart={el,start:snapshot(),future:rec.future}
     }
     if(editStart.action)rec.past.pop()
     if(Number(raw)!==get(editStart.start.plan,k)){
       editStart.action={...editStart.start,label:title(k)+' → '+raw}
       rec.past.push(editStart.action);rec.future=[]
     }else{editStart.action=null;rec.future=editStart.future}
     rec.plan=next
   }
 }
 el.setAttribute('aria-invalid',!!message)
 $('problem-'+k).hidden=!message
 $('problem-'+k).querySelector('span').textContent=message
 update();save()
}
document.addEventListener('focusin',e=>{
 const k=e.target.dataset.field
 if(!k)return
 editStart=null
 if(fieldkey(k)){rec.selected=+k.slice(6);mark()}
})
document.addEventListener('focusout',e=>{
 const k=e.target.dataset.field
 if(k&&!rec.drafts[k])e.target.value=get(rec.plan,k)
 editStart=null
})
document.addEventListener('input',e=>{
 if(e.target.dataset.field&&!e.isComposing)edit(e.target)
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||popup.open)return
 if(e.target.tagName==='INPUT'){
   if(e.key==='Enter'&&e.target.dataset.field&&!rec.drafts[e.target.dataset.field])e.target.blur()
   return
 }
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault()
   travel(e.key.toLowerCase()==='z'&&!e.shiftKey)
 }
})
function modal(name,body,kind=''){
 popup.className=kind
 popup.innerHTML=`<div class="dialogbar"><h2 id="dialogTitle">${esc(name)}</h2><button class="square" data-act="close" aria-label="Close">${icon('close')}</button></div><div class="inside">${body}</div>`
 if(!popup.open)popup.showModal()
 popup.scrollTop=0
}
function pick(i,adding){
 const item=rec.plan.stripes[i]
 modal(adding?'Add stripe':'Stripe '+(i+1)+' · Change yarn',
 `<div class="picker">${[...cones.values()].map(y=>`<button data-act="choose" data-index="${i}" data-code="${y.code}" data-add="${adding}" aria-pressed="${!adding&&item?.yarn===y.code}">${lot(y)}<span>${meters(y.stock)} m</span>${!adding&&item?.yarn===y.code?icon('check'):''}</button>`).join('')}</div>`)
}
function more(i){
 const arr=rec.plan.stripes
 modal('Stripe '+(i+1)+' · '+arr[i].yarn,`<div class="actions">${[
  ['up','Move up',i===0],['down','Move down',i===arr.length-1],['copy','Duplicate stripe'],['plus','Insert after'],['trash','Delete stripe',arr.length===1]
 ].map(([op,label,off])=>`<button data-act="change" data-index="${i}" data-op="${op}" ${off?'disabled':''}>${icon(op)}${label}</button>`).join('')}</div>`)
}
function selectPlan(i){
 popup.close();book.current=i;rec=book.cards[i]
 render();save();window.scrollTo(0,0);focus('plans')
}
function addCard(plan){
 book.cards.push(record(plan))
 selectPlan(book.cards.length-1)
}
function plans(){
 modal('Plans',`<div class="files">
   <button class="primary" data-act="new">${icon('plus')}New plan</button>
   <button class="outline" data-act="import">${icon('import')}Import JSON</button>
   <input type="file" id="openFile" hidden accept=".json,application/json">
 </div><p hidden role="alert" id="fileError"></p>
 <div class="cards">${book.cards.map(({plan,drafts},i)=>{
  const m=measure(plan,cones)
  let x=0
  const stops=plan.stripes.map(s=>{
    const y=x; x+=s.ends*100/m.unit
    return cones.get(s.yarn).hex+' '+y+'% '+x+'%'
  })
  return `<button data-act="open" data-index="${i}" aria-pressed="${book.current===i}">
   <span class="sample-icon" style="background:linear-gradient(90deg,${stops.join(',')})"></span>
   <span><b>${esc(plan.name)}</b>
   <small>#${pad(i+1)} · ${m.ends} ends · ${fmt(m.width)} cm${Object.keys(drafts).length?' · Draft':''}</small></span>
   ${book.current===i?icon('check'):''}</button>`
 }).join('')}</div>`)
 $('openFile').onchange=async e=>{
   const file=e.target.files[0]
   if(!file)return
   try{
    const data=JSON.parse(await file.text())
    const plan=readCard(data,cones)
    if(e.target.isConnected&&popup.open){
     addCard(plan)
     announce('Imported '+plan.name)
    }
   }catch(err){
     if($('fileError')){
       $('fileError').hidden=false
       $('fileError').textContent=err instanceof SyntaxError?'Invalid JSON. Check the file and try again.':err.message
       e.target.value=''
     }
   }
 }
}
function nameForm(create){
 modal(create?'New plan':'Rename plan',`<form id="nameForm"><label for="newName">Plan name</label><input id="newName" type="text" required pattern=".*\\S.*" value="${create?'':esc(rec.plan.name)}"><button class="primary" type="submit">${create?'Create plan':'Save name'}</button></form>`)
 $('newName').select()
 $('nameForm').onsubmit=e=>{
  e.preventDefault()
  const name=$('newName').value.trim()
  if(!name)return
  popup.close()
  if(create)addCard({...examples[0],name,pieces:1,repeat:1,stripes:[{yarn:'C01',ends:12}]})
  else apply({...rec.plan,name},'Rename to '+name,rec.selected,'rename')
 }
}
function download(){
 const a=document.createElement('a')
 const url=URL.createObjectURL(new Blob([JSON.stringify(rec.plan,null,2)+'\n'],{type:'application/json'}))
 a.href=url;a.download=rec.plan.name.replace(/[\\/:*?"<>|]/g,'-')+'.json'
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function winding(){
 modal('Winding sheet',`<div class="files"><button class="primary" data-act="print">${icon('print')}Print / PDF</button><button data-act="download" class="outline">${icon('download')}Export JSON</button></div><div class="doc">${sheet(rec.plan,info,cones)}</div>`,'printDialog')
}
window.addEventListener('beforeprint',()=>{$('paper').innerHTML=sheet(rec.plan,info,cones)})
window.addEventListener('afterprint',()=>{$('paper').replaceChildren()})
function changeStripe(i,op){
 const p=structuredClone(rec.plan), arr=p.stripes
 let dest=i,label
 if(op==='plus'){pick(i+1,true);return}
 popup.close()
 if(op==='trash'){arr.splice(i,1);dest=Math.min(i,arr.length-1);label='Delete'}
 else if(op==='copy'){arr.splice(i+1,0,{...arr[i]});dest=i+1;label='Duplicate'}
 else{dest=i+(op==='up'?-1:1);[arr[dest],arr[i]]=[arr[i],arr[dest]];label='Move'}
 apply(p,label+' stripe '+(i+1),dest,'more-'+dest)
}
$('fabric').addEventListener('click',e=>{
 const f=(e.clientX-e.currentTarget.getBoundingClientRect().left)/e.currentTarget.clientWidth
 const x=(f*(rec.mode==='full'?info.ends:info.unit))%info.unit
 rec.selected=bands(rec.plan,cones).findIndex(b=>b.lo<=x&&x<b.hi)
 showTab('stripes');mark();save();focus('pick-'+rec.selected,true)
})
document.addEventListener('click',e=>{
 const button=e.target.closest('button[data-act]')
 if(!button)return
 const {act,index,key:k,code,op,add}=button.dataset,i=Number(index)
 const p=structuredClone(rec.plan)
 switch(act){
 case 'close':popup.close();return
 case 'plans':plans();return
 case 'open':selectPlan(i);return
 case 'import':$('openFile').click();return
 case 'rename':case 'new':nameForm(act==='new');return
 case 'undo':case 'redo':travel(act==='undo');return
 case 'stripes':case 'stock':case 'setup':showTab(act);save();return
 case 'full':case 'unit':rec.mode=act;render();save();return
 case 'retry':save();return
 case 'fix':ensure();return
 case 'reset':delete rec.drafts[k];render();save();focus('field-'+k);return
 case 'minus':case 'plus':{
   const n=get(p,k)+(act==='minus'?-1:1)
   if(n<1)return
   delete rec.drafts[k]
   set(p,k,n)
   apply(p,title(k)+' → '+n,fieldkey(k)?+k.slice(6):rec.selected)
   const dest=document.querySelector('[data-act="'+act+'"][data-key="'+k+'"]')
   if(dest.disabled)focus('field-'+k);else dest.focus({preventScroll:true})
   return
 }
 }
 if(!ensure())return
 switch(act){
 case 'pick':rec.selected=i;mark();pick(i,false);break
 case 'more':rec.selected=i;mark();more(i);break
 case 'add':pick(p.stripes.length,true);break
 case 'choose':
   popup.close()
   if(add==='true')p.stripes.splice(i,0,{yarn:code,ends:4})
   else p.stripes[i].yarn=code
   apply(p,(add==='true'?'Add':'Change')+' stripe '+(i+1)+' · '+code,i,'pick-'+i)
   break
 case 'change':changeStripe(i,op);break
 case 'download':download();break
 case 'sheet':winding();break
 case 'print':window.print();break
 }
})
compact.addEventListener('change',()=>showTab(rec.tab))
new ResizeObserver(paint).observe($('fabric'))
render();save()
