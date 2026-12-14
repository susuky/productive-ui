import {loadData, calculate, readPlan, error, fields, label, whole, widthCm, metres} from './warp.js'
import {weave} from './fabric.js'
import {icon} from './icons.js'

const $=s=>document.querySelector(s)
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(action,text,kind='',extra='')=>'<button data-action="'+action+'" class="'+kind+'" '+extra+'>'+text+'</button>'
const named=(action,title,symbol,kind='',disabled=false)=>button(action,icon(symbol),kind,'title="'+title+'" aria-label="'+title+'" '+(disabled?'disabled':''))
const {examples,cones}=await loadData()
const key='reed-room:'+new URL('.',location).pathname
const card=p=>({p,undo:[],redo:[],invalid:{}})
let library={active:0,cards:examples.map(card)}
try{
 const saved=localStorage.getItem(key)
 if(saved)library=JSON.parse(saved)
}catch{}
let single=false, editing=null
const current=()=>library.cards[library.active]
const plan=()=>current().p
const stats=()=>calculate(plan(),cones)
const dialog=$('#dialog')
const tell=message=>{$('#feedback').textContent=message}
function persist(){
 let success=false
 try{localStorage.setItem(key,JSON.stringify(library));success=true}catch{}
 $('#saved').innerHTML=success?icon('done')+'<span>Saved<span class="desktop"> locally</span></span>':'Unsaved'
 $('#saved').title=success?'Saved locally on this device':'Local save failed'
 $('#saveError').hidden=success
}
const swatch=cone=>'<span aria-hidden="true" class="swatch" style="--yarn:'+cone.hex+'"></span>'
const yarnName=cone=>swatch(cone)+'<span class="lot"><strong>'+cone.shade+'</strong> <code>'+cone.yarn+'</code></span>'
const sample=()=>weave($('#warp'),$('#ruler'),plan(),stats(),cones,single)
new ResizeObserver(sample).observe($('#warp'))
function change(description,transform) {
 const c=current(), updated=structuredClone(c.p)
 transform(updated)
 if(JSON.stringify(c.p)===JSON.stringify(updated))return false
 calculate(updated,cones)
 if(!editing?.applied){
   c.undo.push({p:c.p,description})
   if(editing)editing.applied=true
 }
 c.p=updated
 c.redo=[]
 return true
}
function revise(description,transform,focus){
 editing=null
 change(description,transform)
 persist()
 render()
 tell(description)
 if(focus)focusControl(focus)
}
function focusControl(selector){
 const control=$(selector)
 if(control){control.focus({preventScroll:true});control.scrollIntoView({block:'nearest'})}
}
function history(action){
 editing=null
 const c=current(), other=action==='undo'?'redo':'undo'
 if(action==='undo' && invalid()){
   c.invalid={}
   tell('Reverted invalid input')
 }else{
   const item=c[action].pop()
   if(!item)return
   c[other].push({description:item.description,p:c.p})
   c.p=item.p
   tell((action==='undo'?'Undid ':'Redid ')+item.description)
 }
 persist()
 render()
 if($('[data-action="'+action+'"]').disabled)focusControl($('[data-action="'+other+'"]:enabled') ? '[data-action="'+other+'"]' : '#name')
}
const invalid=()=>Object.keys(current().invalid).length>0
function raw(field){
 const p=plan()
 const value=field.startsWith('ends.')?p.stripes[field.split('.')[1]].ends:p[field]
 return current().invalid[field]?.value??value
}
function numberInput(field){
 return '<input autocomplete="off" inputmode="'+(whole(field)?'numeric':'decimal')+'" data-field="'+field+'" aria-label="'+label(field)+'" value="'+esc(raw(field))+'">'
}
function stepper(field){
 const name=label(field)
 return '<span class="stepper" data-stepper="'+field+'">'+named('minus','Decrease '+name,'minus')+numberInput(field)+named('plus','Increase '+name,'plus')+'</span>'
}
function update(p,field,n){
 if(field.startsWith('ends.'))p.stripes[field.split('.')[1]].ends=n
 else p[field]=n
}
function setNumber(input){
 const field=input.dataset.field, value=input.value.trim()
 if(!editing || editing.input!==input)editing={input,applied:false}
 const n=/^(?:\d+\.?\d*|\.\d+)$/.test(value)?Number(value):NaN
 let message=error(field,n)
 if(!message){
   try{
     change('change '+label(field)+' to '+n,p=>update(p,field,n))
   }catch(e){message=e.message}
 }
 if(message)current().invalid[field]={value:input.value,message}
 else delete current().invalid[field]
 persist()
 refresh()
}
function adjust(btn,dir){
 const input=btn.parentNode.querySelector('input'), field=input.dataset.field
 const n=Number(input.value)+dir
 if(n<1)return
 editing=null
 try{
   change('change '+label(field)+' to '+n,p=>update(p,field,n))
   input.value=n
   persist()
   refresh()
   tell(label(field)+', '+n)
   if(btn.disabled)input.focus()
 }catch(e){tell(e.message)}
}
function paintError(){
 const bag=current().invalid
 const first=Object.values(bag)[0]
 const box=$('#invalid')
 box.hidden=!first
 if(first)box.innerHTML='<span>'+esc(first.message)+' Showing the last valid warp.</span>'+button('fix','Fix')+button('revert','Revert')
 for(const input of document.querySelectorAll('[data-field]')){
   const issue=bag[input.dataset.field]
   input.setAttribute('aria-invalid',String(!!issue))
   if(issue)input.setAttribute('aria-describedby','invalid')
   else input.removeAttribute('aria-describedby')
   if(input.closest('.stepper'))input.previousElementSibling.disabled=Number(input.value)<=1 || !!issue
 }
}
function render(){
 const p=plan()
 $('#name').innerHTML='<span>'+esc(p.name)+'</span>'+icon('pencil')
 $('#name').setAttribute('aria-label','Rename '+p.name)
 document.title=p.name+' · Reed room'
 $('#repeatInput').innerHTML=stepper('repeat')
 $('#rows').innerHTML=p.stripes.map(({yarn},i)=>{
   const cone=cones.get(yarn)
   return '<li data-index="'+i+'"><span class="index">'+(i+1)+'</span>'+
    button('yarn',yarnName(cone)+icon('down'),'yarn','aria-label="'+cone.shade+' '+yarn+', change stripe '+(i+1)+' yarn"')+
    stepper('ends.'+i)+named('options','Stripe '+(i+1)+' actions','more','more')+'</li>'
 }).join('')
 $('#fields').innerHTML=Object.entries(fields).map(([id,[title,unit]])=>'<label>'+title+'<span>'+numberInput(id)+(unit?'<small>'+unit+'</small>':'')+'</span></label>').join('')
 refresh()
}
function refresh(){
 const p=plan(),s=stats(),c=current()
 paintError()
 for(const op of ['undo','redo']){
   const b=$('[data-action="'+op+'"]'),verb=op==='undo'?'Undo':'Redo'
   const what=invalid()&&op==='undo'?'invalid entry':c[op].at(-1)?.description
   b.disabled=!what||invalid()&&op==='redo'
   b.title=verb+(what?' '+what:'')
   b.setAttribute('aria-label',b.title)
 }
 sample()
 $('#warp').setAttribute('aria-label',(single?'One repeat':s.ends+' ends across '+p.repeat+' repeats')+', left to right: '+p.stripes.map(x=>x.yarn+' × '+x.ends).join(', '))
 $('#repeatNote').textContent=s.perSet+' ends × '+p.repeat+' repeat'+(p.repeat===1?'':'s')
 $('#zoom').innerHTML=single?icon('fit')+'Full warp':icon('zoom')+'One repeat'
 $('#zoom').hidden=p.repeat===1
 $('#metrics').innerHTML=[['Width',widthCm(s.width),'cm'],['Total ends',s.ends,''],['Per end',metres(s.lengthCm),'m'],['Total yarn',metres(s.total),'m']].map(([name,value,unit])=>'<div><dt>'+name+'</dt><dd>'+value+(unit?' <small>'+unit+'</small>':'')+'</dd></div>').join('')
 $('#count').textContent=s.short||''
 $('#count').setAttribute('aria-label',s.short+' short')
 $('#stock').innerHTML=stockTable(s)
 $('#explain').textContent=p.pieces+' × '+p.clothCm+' cm of cloth with '+p.takeUpPct+'% take-up, plus '+(p.pieces-1)+' × '+p.gapCm+' cm of gaps and '+p.loomCm+' cm loom waste. Rounded up once to '+s.lengthCm+' cm ('+metres(s.lengthCm)+' m).'
}
function stockTable(s){
 const flag=s.short?'<span class="short">'+icon('warning')+s.short+' short</span>':'<span class="ok">'+icon('check')+'In stock</span>'
 return '<div class="section-head"><h2>Yarn stock</h2>'+flag+'<span class="mobile total">'+metres(s.total)+' m total</span></div>'+
 '<table><thead><tr><th>Yarn</th><th class="desktop">Ends</th><th>Need (m)</th><th>Stock (m)</th><th>Balance (m)</th></tr></thead><tbody>'+
 s.stock.map(x=>'<tr><th scope="row"><span class="yarn-label">'+yarnName(x)+'</span></th><td class="desktop">'+x.ends+'</td><td><b>'+metres(x.need)+'</b></td><td>'+metres(x.cm)+'</td><td class="'+(x.left<0?'shortage':'')+'">'+(x.left<0?'<b>'+metres(-x.left)+' short</b>':metres(x.left)+' left')+'</td></tr>').join('')+
 '</tbody></table>'
}
function panel(id){
 $('#main').dataset.panel=id
 for(const t of document.querySelectorAll('[data-panel]:is(button)'))t.setAttribute('aria-pressed',String(t.dataset.panel===id))
}
function showProblem(){
 const id=Object.keys(current().invalid)[0]
 panel(fields[id]?'settings':'stripes')
 focusControl('[data-field="'+id+'"]')
 $('#invalid').scrollIntoView({block:'nearest'})
}
function open(title,content,kind=''){
 dialog.className=kind
 dialog.innerHTML='<div class="dialog-head"><h2 id="dialogTitle">'+esc(title)+'</h2>'+named('close','Close','close')+'</div><div class="dialog-body">'+content+'</div>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
const close=()=>dialog.close()
function activate(ix){
 library.active=ix
 single=false
 editing=null
 panel('stripes')
 persist()
 render()
 close()
 window.scrollTo(0,0)
 tell('Opened '+plan().name)
}
function create(p){
 library.cards.push(card(p))
 activate(library.cards.length-1)
}
function plans(){
 const list=library.cards.map(({p,invalid},i)=>{
   const preview=p.stripes.map(row=>'<i style="background:'+cones.get(row.yarn).hex+';flex:'+row.ends+'"></i>').join('')
   const match=library.cards.filter(c=>c.p.name===p.name)
   const index=match.length>1?' · '+(match.findIndex(c=>c.p===p)+1)+' of '+match.length:''
   const desc=Object.keys(invalid).length?'Check inputs':statsFor(p)
   return button('switch','<span class="mini">'+preview+'</span><span><strong>'+esc(p.name)+index+'</strong><small>'+desc+'</small></span>'+(library.active===i?icon('check'):''),'choice','data-id="'+i+'" '+(library.active===i?'aria-current="true"':''))
 }).join('')
 open('Plans','<div class="actions">'+button('new',icon('plus')+'New plan','primary')+button('import',icon('upload')+'Import JSON')+'</div>'+list+button('copy',icon('duplicate')+'Duplicate current plan','block'))
}
function statsFor(p){
 const s=calculate(p,cones)
 return widthCm(s.width)+' cm · '+s.ends+' ends · '+metres(s.lengthCm)+' m per end'
}
function nameForm(mode){
 const titles={rename:'Rename plan',new:'New plan',copy:'Duplicate plan'}
 const value=mode==='new'?'':plan().name+(mode==='copy'?' copy':'')
 open(titles[mode],'<form id="nameForm" data-mode="'+mode+'"><label>Plan name<input name="name" required value="'+esc(value)+'" autocomplete="off"></label><div class="actions">'+button('close','Cancel','','type="button"')+'<button class="primary" type="submit">'+(mode==='rename'?'Save name':'Create plan')+'</button></div></form>')
 const input=$('#nameForm input')
 input.focus()
 input.select()
}
dialog.addEventListener('submit',e=>{
 e.preventDefault()
 const mode=e.target.dataset.mode,input=e.target.elements.name
 const name=input.value.trim()
 if(!name){input.setCustomValidity('Enter a plan name.');input.reportValidity();return}
 if(mode==='rename'){close();revise('rename to '+name,p=>p.name=name,'#name')}
 else if(mode==='new')create({...examples[0],name,pieces:1,repeat:1,stripes:[{yarn:'C01',ends:8}]})
 else create({...structuredClone(plan()),name})
})
function yarnPicker(i){
 const edit=i!==undefined, active=plan().stripes[i]?.yarn
 const options=Array.from(cones.values(),lot=>{
  const selected=lot.yarn===active
  return button('select',yarnName(lot)+'<span class="available">'+metres(lot.cm)+' m</span>'+(selected?icon('check'):''),'choice','data-yarn="'+lot.yarn+'" aria-pressed="'+selected+'"')
 }).join('')
 const count=edit?'':'<label class="add-ends">Ends<input id="newEnds" value="8" autocomplete="off" inputmode="numeric" required pattern="[0-9]+"></label>'
 open(edit?'Yarn for stripe '+(i+1):'Add stripe',count+'<div class="picker" data-index="'+(i??-1)+'">'+options+'</div>','picker-dialog')
 if(edit)dialog.querySelector('[aria-pressed="true"]').focus()
}
function selectYarn(btn){
 const yarn=btn.dataset.yarn, ix=+btn.closest('.picker').dataset.index
 const input=$('#newEnds'),n=input?Number(input.value):null
 if(input&&(error('ends.0',n)||!input.validity.valid)){
   input.setCustomValidity('Enter a positive whole number of ends.')
   input.reportValidity()
   return
 }
 const row=ix<0?plan().stripes.length:ix
 try{
   change(ix<0?'add '+yarn+' stripe':'set stripe '+(ix+1)+' to '+yarn,p=>{
     if(ix<0)p.stripes.push({yarn,ends:n})
     else p.stripes[ix].yarn=yarn
   })
 }catch(e){input.setCustomValidity(e.message);input.reportValidity();return}
 close()
 persist()
 render()
 focusControl('[data-index="'+row+'"] .yarn')
 tell('Stripe '+(row+1)+', '+yarn)
}
function options(i){
 const {yarn,ends}=plan().stripes[i], n=plan().stripes.length
 open('Stripe '+(i+1),'<div class="options" data-index="'+i+'"><div class="choice">'+yarnName(cones.get(yarn))+'<span>'+ends+' ends</span></div>'+
 button('earlier',icon('up')+'Move up','block',!i?'disabled':'')+
 button('later',icon('down')+'Move down','block',i===n-1?'disabled':'')+
 button('duplicate',icon('duplicate')+'Duplicate stripe','block')+
 button('remove',icon('trash')+'Delete stripe','block danger',n===1?'disabled':'')+'</div>')
}
function reorder(op,i){
 const n=plan().stripes.length
 const j=op==='remove'?Math.min(i,n-2):op==='earlier'?i-1:i+1
 const operation={remove:'delete',duplicate:'duplicate',earlier:'move up',later:'move down'}[op]
 close()
 revise(operation+' stripe '+(i+1),p=>{
   const list=p.stripes, item=list[i]
   if(op!=='duplicate')list.splice(i,1)
   if(op!=='remove')list.splice(j,0,{...item})
 },'[data-index="'+j+'"] .more')
}
function download(){
 const p=plan()
 const url=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)+'\n'],{type:'application/json'}))
 const a=document.createElement('a')
 a.href=url
 a.download=p.name.replace(/[\\/:*?"<>|]/g,'-')+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
 tell('Downloaded '+a.download)
 if(dialog.open)close()
}
$('#file').addEventListener('change',async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 try{
   const plan=readPlan(JSON.parse(await file.text()),cones)
   create(plan)
 }catch(err){
   open('Import failed','<p role="alert">'+esc(file.name)+' · '+esc(err instanceof SyntaxError?'Invalid JSON. Select a valid reed-warp/1 file.':err.message)+'</p>'+button('import',icon('upload')+'Choose another file','primary'))
 }
})

function sheetContent(){
 const p=plan(),s=stats()
 const numbers='<div class="job">'+[
  ['Width',widthCm(s.width)+' cm'],['Sett',p.endsPerCm+' ends/cm'],['Total ends',s.ends],['Per end',s.lengthCm+' cm · '+metres(s.lengthCm)+' m']
 ].map(([name,val])=>'<div>'+name+'<strong>'+val+'</strong></div>').join('')+'</div>'
 const meta='<p>'+p.pieces+' × '+p.clothCm+' cm cloth · '+p.takeUpPct+'% take-up · '+p.gapCm+' cm gaps · '+p.loomCm+' cm loom waste</p>'
 const pulls='<h3>Yarn to pull · '+metres(s.total)+' m</h3><table><thead><tr><th>Yarn</th><th>Ends</th><th>Pull (m)</th><th>Stock (m)</th><th>Short (m)</th></tr></thead><tbody>'+
 s.stock.map(x=>'<tr><th>'+yarnName(x)+'</th><td>'+x.ends+'</td><td>'+metres(x.need)+'</td><td>'+metres(x.cm)+'</td><td class="'+(x.left<0?'shortage':'')+'">'+(x.left<0?metres(-x.left)+' short':'—')+'</td></tr>').join('')+
 '</tbody></table>'
 let wind='<h3>Winding order · left to right</h3><p>Wind '+s.perSet+' ends × '+p.repeat+' repeat'+(p.repeat===1?'':'s')+' for '+s.ends+' ends.</p>'
 const compact=p.repeat*p.stripes.length>240
 if(compact)wind+='<p>Follow the stripe list below for each repeat. Start each new repeat where the previous one ends.</p>'
 let end=0
 wind+='<table class="steps"><thead><tr><th>'+(compact?'Set':'Repeat')+'</th><th>Stripe</th><th>Yarn</th><th>Ends</th><th>'+(compact?'In set':'End range')+'</th></tr></thead><tbody>'
 for(let r=1;r<=(compact?1:p.repeat);r++){
   wind+=p.stripes.map((x,i)=>{
     const start=end+1
     end+=x.ends
     return '<tr class="'+(i===0?'first':'')+'"><td>'+(compact?'× '+p.repeat:r)+'</td><td>'+(i+1)+'</td><th>'+yarnName(cones.get(x.yarn))+'</th><td><b>'+x.ends+'</b></td><td>'+start+'–'+end+'</td></tr>'
   }).join('')
 }
 return '<article class="sheet"><div class="sheet-id">Reed room · Winding sheet</div><h2>'+esc(p.name)+'</h2>'+numbers+meta+pulls+wind+'</tbody></table></article>'
}
function preparePrint(){
 $('#print').innerHTML=invalid()?'<p>Correct the highlighted fields before printing this warp.</p>':sheetContent()
}
window.addEventListener('beforeprint',preparePrint)
window.addEventListener('afterprint',()=>$('#print').replaceChildren())
function sheet(){
 open('Winding sheet',button('print',icon('print')+'Print sheet','primary')+sheetContent(),'paper')
}
function share(){
 open('Share plan',button('export',icon('download')+'Export JSON','block')+
 button('sheet',icon('print')+'Winding sheet','block')+button('import',icon('upload')+'Import JSON','block'))
}
document.addEventListener('input',e=>{
 if(e.target.matches('input'))e.target.setCustomValidity('')
 if(e.target.dataset.field)setNumber(e.target)
})
document.addEventListener('focusout',e=>{
 if(e.target===editing?.input){
   editing=null
   e.target.value=raw(e.target.dataset.field)
 }
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||dialog.open)return
 const field=e.target.dataset.field
 if(field && e.key==='Enter'){e.target.blur();return}
 if(field && e.key==='Escape' && current().invalid[field]){
   delete current().invalid[field]
   e.target.value=raw(field)
   e.target.blur()
   refresh()
   persist()
   return
 }
 if(e.target.matches('input,textarea,select,[contenteditable]'))return
 if(e.ctrlKey||e.metaKey){
   const k=e.key.toLowerCase()
   if(k==='z'||k==='y'){
     e.preventDefault()
     const op=k==='y'||e.shiftKey?'redo':'undo'
     if(!$('[data-action="'+op+'"]').disabled)history(op)
   }
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.panel){
   const id=b.dataset.panel
   panel(id)
   if(id!=='stripes'){
     const section=$('#'+id)
     if(section.offsetHeight+90<innerHeight)section.scrollIntoView({block:'nearest'})
     else $('nav').scrollIntoView({block:'start'})
   }
   return
 }
 const op=b.dataset.action,index=b.closest('[data-index]')?.dataset.index
 if(!op)return
 if(invalid() && ['options','plus','minus','add','yarn','export','sheet','copy'].includes(op)){
   close()
   showProblem()
   return
 }
 switch(op){
   case 'close':close();break
   case 'plans':plans();break
   case 'switch':activate(+b.dataset.id);break
   case 'new':case 'copy':case 'rename':nameForm(op);break
   case 'retry':persist();break
   case 'fix':showProblem();break
   case 'share':share();break
   case 'sheet':sheet();break
   case 'print':window.print();break
   case 'export':download();break
   case 'import':$('#file').click();break
   case 'revert':history('undo');break
   case 'undo':case 'redo':history(op);break
   case 'zoom':single=!single;refresh();break
   case 'plus':case 'minus':adjust(b,op==='plus'?1:-1);break
   case 'add':yarnPicker();break
   case 'yarn':yarnPicker(+index);break
   case 'select':selectYarn(b);break
   case 'options':options(+index);break
   case 'remove':case 'earlier':case 'later':case 'duplicate':reorder(op,+index);break
 }
})
dialog.addEventListener('click',e=>{
 if(e.target!==dialog)return
 const rect=dialog.getBoundingClientRect()
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close()
})
panel('stripes')
render()
persist()
