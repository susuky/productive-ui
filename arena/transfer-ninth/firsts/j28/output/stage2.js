function render(){
 const p=rec.plan
 $('planName').textContent=p.name
 $('rename').setAttribute('aria-label','Rename '+p.name)
 document.title=p.name+' · Reed Room'
 for(const k of ['unit','full'])$(k).setAttribute('aria-pressed',rec.mode===k)
 $('repeatBox').innerHTML=stepper('repeat')+problem('repeat')
 $('list').innerHTML=p.stripes.map((s,i)=>{
   const y=cones.get(s.yarn), k='stripe'+i
   return `<li id="row-${i}"><button class="choose" id="pick-${i}" data-act="pick" data-index="${i}" aria-label="Stripe ${i+1}, change yarn ${y.shade} ${y.code}"><span class="number">${pad(i+1)}</span>${lot(y)}${icon('down')}</button>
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
