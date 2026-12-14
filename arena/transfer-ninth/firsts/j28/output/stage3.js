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
