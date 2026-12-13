import demo from './demo.js'
import {analysis,fit,pick,openWork,saveWork,readCSV,exportCSV,standards,unknowns,names,numeric,schema} from './model.js'
import {icon,$,esc,num,sig,residual} from './ui.js'
import {draw,renderCurve} from './plot.js'

for(const i of document.querySelectorAll('[data-icon]')) i.outerHTML=icon(i.dataset.icon)
const storageKey='calibration-workbench/1'+location.pathname.replace(/index\.html$/,'')
let state=analysis('範例分析',demo),past=[],future=[],f,timer,menu=null,edit=null
const dlg=$('#dialog'), form=$('#form')
try {
  const data=JSON.parse(localStorage.getItem(storageKey))
  if(data) {
    state=analysis(data.state.name,data.state)
    past=data.past||[];future=data.future||[]
  }
} catch {}
function persist(){
  let ok=true
  try {localStorage.setItem(storageKey,JSON.stringify({state,past,future}))}
  catch {ok=false}
  $('#saved').innerHTML=ok?icon('ok')+'已自動儲存':'尚未儲存'
  $('#save-error').hidden=ok
}
function notify(msg) {
  clearTimeout(timer)
  const el=$('#toast')
  el.textContent=msg
  el.hidden=false
  timer=setTimeout(()=>{el.hidden=true},2100)
}
function historyButton(key,records){
  let b=$('#'+key),item=records.at(-1)
  b.disabled=!item
  b.title=(key==='undo'?'復原':'重做')+(item?' '+item.note:'')+' ('+(key==='undo'?'Ctrl+Z':'Ctrl+Shift+Z')+')'
  b.setAttribute('aria-label',b.title)
}
function change(next,note){
  past.push({state,note})
  if(past.length>30) past.shift()
  future=[];state=next
  render()
  notify('已'+note)
}
function travel(undo){
  const from=undo?past:future,to=undo?future:past
  if(!from.length)return
  const item=from.pop()
  to.push({state,note:item.note})
  state=item.state
  render()
  notify((undo?'已復原「':'已重做「')+item.note+'」')
}
function select(kind,index,scroll=false){
  let r=state[kind][index]
  state={...state,selection:{kind,id:r.id}}
  const row=updateSelection()
  renderCurve(state,f)
  if(scroll && row && window.innerWidth>=1000) reveal(row)
  persist()
}
function reveal(row){
  const box=row.closest('.table-wrap'),bounds=box.getBoundingClientRect(),rect=row.getBoundingClientRect()
  const diff=rect.top-bounds.top-box.querySelector('thead').clientHeight
  if(diff<0)box.scrollTop+=diff
  else if(rect.bottom>bounds.bottom)box.scrollTop+=rect.bottom-bounds.bottom
}
function updateSelection(){
  let active=null
  for(let tr of document.querySelectorAll('tbody tr')){
    const {kind,index}=tr.dataset
    const yes=state.selection?.kind===kind && state[kind][index].id===state.selection.id
    tr.classList.toggle('current',yes)
    tr.querySelector('.identity').setAttribute('aria-pressed',yes)
    if(yes)active=tr
  }
  return active
}
function toggle(index){
  const arr=state.standards.slice(),r=arr[index]
  arr[index]={...r,included:!r.included}
  change({...state,standards:arr,selection:{kind:standards,id:r.id}},(r.included?'排除 ':'納入 ')+r.id)
}
function table(kind){
  const std=kind===standards,rows=state[kind],name=names[kind]
  $('#count-'+kind).textContent=std?'納入 '+f.n+' / '+rows.length:rows.length+' 筆'
  const box=$('#table-'+kind)
  if(!rows.length){
    box.innerHTML='<div class="empty">尚無'+name+'，請匯入 CSV 或新增一筆量測。</div>'
    return
  }
  const heads=(std?'<th scope="col" class="include">納入</th>':'')+'<th scope="col" class="id">ID</th><th scope="col" class="label">名稱</th>'+
    (std?'<th scope="col" class="x">濃度 <small>mg/L</small></th>':'')+
    '<th scope="col" class="y">響應 <small>AU</small></th>'+
    (std?'<th scope="col" class="res">殘差 <small>AU</small></th>':'<th scope="col" class="output">濃度 <small>mg/L</small></th>')
  let body=rows.map((r,i)=>{
    const id=esc(r.id),label=esc(r.label)
    const attr=' data-kind="'+kind+'" data-index="'+i+'"'
    const check=std?'<td class="toggle"><label><input type="checkbox" data-action="toggle"'+attr+' aria-label="納入標準品 '+id+' '+label+'" '+(r.included?'checked':'')+'></label></td>':''
    const calc=std?residual(f,r,i):f.invert?.(r.response)
    const text=std?(!r.included?'已排除':sig(calc)):num(calc)
    return '<tr'+attr+' class="'+(std&&!r.included?'disabled':'')+'">'+check+
      '<td class="id">'+id+'</td><th scope="row"><button class="identity" data-action="pick"'+attr+' aria-label="選取'+name+' '+id+' '+label+'"><span>'+id+'</span> <b>'+label+'</b></button></th>'+
      (std?'<td>'+esc(r.concentration)+'</td>':'')+
      '<td><button class="measure" data-action="edit"'+attr+' aria-label="編輯'+name+' '+id+' 響應 '+esc(r.response)+' AU">'+esc(r.response)+icon('pen')+'</button></td>'+
      '<td class="'+(std?'errval':'result')+'" title="'+(calc??text)+'">'+text+'</td></tr>'
  }).join('')
  box.innerHTML='<table aria-label="'+name+'"><thead><tr>'+heads+'</tr></thead><tbody>'+body+'</tbody></table>'
}
function render() {
  f=fit(state.standards)
  $('#name').textContent=state.name
  document.title=state.name+' · 校正曲線工作台'
  historyButton('undo',past);historyButton('redo',future)
  table(standards);table(unknowns)
  const why=f.error||(!f.slope?'擬合線斜率為 0，請檢查標準品響應。':
    state.unknowns.some(r=>f.invert(r.response)==null)?'濃度超出計算範圍，請檢查響應。':'')
  $('#result-note').hidden=!state.unknowns.length||!why
  $('#result-note').textContent=why
  $('#results').disabled=!state.unknowns.length||Boolean(why)
  $('#standardsCSV').disabled=!state.standards.length
  $('#download-note').textContent=!state.unknowns.length?'請先加入未知樣本。':why
  $('#download-note').hidden=!$('#results').disabled
  renderCurve(state,f)
  updateSelection()
  persist()
}
function download(suffix,contents,json=false) {
  let a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([contents],{type:(json?'application/json':'text/csv')+';charset=utf-8'}))
  a.download=state.name+'-'+suffix
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  notify('已下載 '+a.download)
}
function menuClose(returnFocus=false) {
  if(!menu)return
  const trigger=menu
  $('#'+trigger.getAttribute('aria-controls')).hidden=true
  trigger.setAttribute('aria-expanded','false')
  menu=null
  if(returnFocus)trigger.focus()
}
function toggleMenu(t) {
  const closing=menu===t
  menuClose()
  if(!closing) {
    menu=t
    $('#'+t.getAttribute('aria-controls')).hidden=false
    t.setAttribute('aria-expanded','true')
  }
}
function alertForm(message,field) {
  $('#error').hidden=false
  $('#error').textContent=message
  if(field){field.setAttribute('aria-invalid','true');field.focus()}
}
function show(title,html,action,focus,allowDelete=false) {
  $('#modal-title').textContent=title
  $('#fields').innerHTML=html
  $('#error').hidden=true
  $('#delete').hidden=!allowDelete
  $('#submit').textContent=action
  $('#submit').disabled=false
  dlg.showModal()
  if(focus){const a=$(focus);a.focus();if(a.type==='text')a.select()}
}
function fileImport(kind){
  edit={type:'csv',kind}
  show('匯入'+names[kind]+' CSV','<label class="file">選擇 UTF-8 CSV 檔案<input id="csv-file" type="file" accept=".csv,text/csv"></label><p class="hint">首列欄位順序</p><code>'+schema(kind)+'</code><p id="preview"></p>','匯入','#csv-file')
  $('#submit').disabled=true
  $('#csv-file').onchange=async function(){
    const file=this.files[0],context=edit
    $('#submit').disabled=true
    $('#error').hidden=true
    $('#preview').textContent=''
    if(!file)return
    try {
      const data=readCSV(await file.text(),kind)
      if(context!==edit || file!==this.files[0])return
      context.rows=data
      $('#preview').textContent='已讀取 '+data.length+' 筆'+names[kind]+(state[kind].length?'，將取代目前的 '+state[kind].length+' 筆。':'。')
      $('#submit').disabled=false
    } catch(e){if(context===edit && file===this.files[0])alertForm(e.message)}
  }
}
$('#open-file').onchange=async function(){
  const file=this.files[0]
  if(!file)return
  this.value=''
  try {
    const current=openWork(await file.text())
    change(current,'開啟 '+current.name)
    window.scrollTo(0,0)
  } catch(e) {
    edit={type:'retryOpen'}
    show('無法開啟工作檔','<p>'+esc(e.message)+'</p>','重新選擇','#submit')
  }
}
function uniqueId(kind){
  let i=kind===standards?0:1,id
  const ids=new Set(state[kind].map(r=>r.id))
  do {id=kind===standards?'s'+i:'u'+String(i).padStart(2,'0');i++} while(ids.has(id))
  return id
}
function startEdit(kind,index){
  const std=kind===standards,r=state[kind][index],name=names[kind]
  edit={type:'row',kind,index}
  let fields='<label>ID<input type="text" id="row-id" '+(r?'readonly':'')+'></label><label>名稱<textarea id="label" rows="2"></textarea></label><div class="values">'+(std?'<label>濃度 (mg/L)<input id="concentration" type="text" inputmode="decimal"></label>':'')+'<label>響應 (AU)<input id="response" type="text" inputmode="decimal"></label></div>'+(std?'<label class="check"><input type="checkbox" id="included">納入擬合</label>':'')
  show((r?'編輯':'新增')+name,fields,r?'儲存變更':'新增',null,!!r)
  $('#row-id').value=r?.id??uniqueId(kind)
  $('#label').value=r?.label??''
  $('#response').value=r?.response??''
  if(std){
    $('#concentration').value=r?.concentration??''
    $('#included').checked=r?.included??true
  }
  const target=$(r?'#response':'#row-id')
  target.focus();target.select()
}
form.oninput=e=>{e.target.removeAttribute('aria-invalid');$('#error').hidden=true}
form.onsubmit=e=>{
  e.preventDefault()
  const {type,kind,index}=edit
  if(type==='retryOpen'){dlg.close();$('#open-file').click();return}
  if(type==='csv'){
    if(!edit.rows)return
    const next={...state,[kind]:edit.rows}
    next.selection=kind===standards?pick(next):{kind,id:edit.rows[0].id}
    change(next,'匯入 '+edit.rows.length+' 筆'+names[kind])
    $('#table-'+kind).scrollTop=0
  } else if(type==='name'){
    const name=$('#analysis-name').value.trim()
    if(!name)return alertForm('請填入分析名稱。',$('#analysis-name'))
    if(name!==state.name)change({...state,name},'重新命名為 '+name)
  } else {
    const arr=state[kind].slice(),old=arr[index],std=kind===standards
    const id=old?.id??$('#row-id').value
    if(!id.trim())return alertForm('請填入 ID。',$('#row-id'))
    if(!old && arr.some(r=>r.id===id))return alertForm('此 ID 已使用，請換一個 ID。',$('#row-id'))
    for(const key of (std?['concentration','response']:['response'])) {
      if(!numeric($('#'+key).value))return alertForm('請輸入有效的'+(key==='concentration'?'濃度':'響應')+'數值。',$('#'+key))
    }
    const val=$('#label').value
    const label=old && old.label.replace(/\r\n?/g,'\n')===val?old.label:val
    const row={id,label,response:$('#response').value.trim()}
    if(std){row.concentration=$('#concentration').value.trim();row.included=$('#included').checked}
    if(!old||Object.keys(row).some(k=>row[k]!==old[k])){
      if(old)arr[index]=row;else arr.push(row)
      const note=old?'修改 '+id+(old.response!==row.response?' 響應 '+old.response+' → '+row.response:''):'新增 '+id
      change({...state,[kind]:arr,selection:{kind,id}},note)
      reveal($('#'+kind+' tr.current'))
    }
  }
  dlg.close()
}
function restoreFocus(el){
  if(!el)return
  const {kind,index,action,point}=el.dataset
  const selector='[data-action="'+action+'"][data-kind="'+kind+'"][data-index="'+index+'"]'
  const target=point?$(selector+'[data-point="'+point+'"]'):$('#'+kind+' '+selector)
  target?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  $('#toast').hidden=true
  const button=e.target.closest('[data-action]')
  if(button===menu || button?.id==='filemenu'||button?.id==='exports'){
    if(button){toggleMenu(button);return}
  }
  if(menu)menuClose(!!button)
  if(!button) {
    const tr=e.target.closest('tbody tr')
    if(tr && !e.target.closest('.toggle') && !window.getSelection().toString())select(tr.dataset.kind,+tr.dataset.index)
    return
  }
  const {action,kind}=button.dataset,index=+button.dataset.index
  switch(action){
    case 'undo':travel(true);break
    case 'redo':travel(false);break
    case 'retry':persist();break
    case 'new':change(analysis('未命名分析'),'新增空白分析');window.scrollTo(0,0);break
    case 'example':change(analysis('範例分析',demo),'載入範例分析');window.scrollTo(0,0);break
    case 'rename':
      edit={type:'name'}
      show('重新命名','<label>分析名稱<input type="text" id="analysis-name"></label>','儲存',null)
      $('#analysis-name').value=state.name
      $('#analysis-name').select();break
    case 'open':$('#open-file').click();break
    case 'save':download('工作檔.json',saveWork(state),true);break
    case 'results':download('未知樣本濃度.csv',exportCSV(state,unknowns));break
    case 'standardsCSV':download('標準品.csv',exportCSV(state,standards));break
    case 'import':fileImport(kind);break
    case 'add':case 'edit':startEdit(kind,index);break
    case 'cancel':dlg.close();break
    case 'delete':{
      const {kind,index}=edit
      const arr=state[kind].slice(),deleted=arr.splice(index,1)[0]
      const next={...state,[kind]:arr}
      if(state.selection?.kind===kind&&state.selection.id===deleted.id)next.selection=pick(next)
      change(next,'刪除 '+deleted.id)
      dlg.close();break
    }
    case 'toggle':{
      const chart=button.closest('#selected')
      toggle(index)
      if(chart)$('#selected button')?.focus({preventScroll:true})
      else restoreFocus(button)
      break
    }
    case 'pick':{
      const mark=button.dataset.point
      select(kind,index,!!mark)
      if(mark)restoreFocus(button)
      break
    }
  }
})
document.addEventListener('keydown',e=>{
  if(dlg.open || e.isComposing)return
  if(menu && e.key==='Escape'){menuClose(true);return}
  if(menu && (e.key==='ArrowDown'||e.key==='ArrowUp')){
    e.preventDefault()
    const list=[...document.querySelectorAll('.menu:not([hidden]) button:enabled')]
    const i=list.indexOf(document.activeElement)
    list[(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length]?.focus()
  }
  if(e.ctrlKey||e.metaKey){
    const k=e.key.toLowerCase()
    if(k==='z'||k==='y'){e.preventDefault();travel(k==='z'&&!e.shiftKey)}
    if(k==='s'){e.preventDefault();download('工作檔.json',saveWork(state),true)}
  }
})
document.addEventListener('focusin',e=>{if(menu && !e.target.closest('.file-actions'))menuClose()})
render()
new ResizeObserver(()=>draw(state,f)).observe($('#plot'))
