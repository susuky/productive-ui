import {fields,model,fmt,signed,empty,work,validNumber,parseCSV,csv} from './analysis.js'
import * as samples from './samples.js'
import {plot} from './plot.js'

const $=id=>document.getElementById(id)
const icons={
  upload:'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',
  download:'M12 3v13m-6-6 6 6 6-6M4 16v5h16v-5',
  folder:'M3 18V5a1 1 0 0 1 1-1h6l3 3h7a1 1 0 0 1 1 1v2H6l-3 9h16l3-9',
  save:'M3 4h14l4 4v12H3ZM8 4v6h8V4M8 20v-6h8v6',
  edit:'M4 16 16 4q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM14 6l4 4',
  close:'M6 6l12 12M6 18 18 6',
  undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
  redo:'M15 5l6 6-6 6M20 11H10q-7 0-7 8',
  locate:'M12 4a8 8 0 1 0 .01 0M12 1v5m0 12v5M1 12h5m12 0h5m-10 0h.01',
  check:'M4 12l5 5L20 6',
  plus:'M12 4v16M4 12h16',
  exclude:'M5 12h14M12 3a9 9 0 1 0 .01 0',
  file:'M14 3H5v18h14V8Zm0 0v5h5M9 13h6m-6 4h5'
}
const icon=name=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const names={standards:'標準品',unknowns:'未知樣本'}
const key='calibration-v1:'+location.pathname.replace(/index\.html$/,'')
const isPhone=matchMedia('(max-width: 920px)')
const historyGroup=document.querySelector('.history')
function arrange(){
  if(isPhone.matches)$('mobileHistory').append(historyGroup)
  else document.querySelector('.tools').prepend(historyGroup)
}
arrange()
isPhone.addEventListener('change',arrange)

const demo=()=>({...empty(),demo:true,standards:parseCSV(samples.standards,'standards'),unknowns:parseCSV(samples.unknowns,'unknowns')})
let state,fit,chosen,largest,storageBlocked=false
const storageMessage=message=>{
  $('saveState').textContent='未儲存'
  $('storageError').textContent=message+' 請儲存工作檔以保留變更。'
  $('storageError').hidden=false
}
try{
  const saved=localStorage.getItem(key)
  state=saved?work(saved):demo()
}catch{
  state=empty()
  storageBlocked=true
  storageMessage('無法讀取先前的分析。')
}
function persist(){
  if(storageBlocked)return
  try{
    localStorage.setItem(key,JSON.stringify(state))
    $('saveState').innerHTML=icon('check')+'已存於本機'
    $('storageError').hidden=true
  }catch{ storageMessage('瀏覽器無法自動儲存。') }
}
const selectedRow=()=>state.selected&&state[state.selected.kind].find(r=>r.id===state.selected.id)
const rowID=(kind,i)=>kind+'-'+i
const rowEl=(kind,r)=>$(rowID(kind,state[kind].indexOf(r)))
const res=r=>fit.error||!r.included?'—':signed(fit.residual(r),Math.max(Math.abs(+r.response),Math.abs(fit.predict(+r.concentration))))
const solution=r=>{
  if(!fit.slope)return null
  const value=fit.inverse(r.response)
  return Number.isFinite(value)?value:null
}
const output=r=>{
  const v=solution(r)
  return v==null?'—':Math.abs(v)>=1e6||v!==0&&Math.abs(v)<1e-6?fmt(v):v.toFixed(6)
}
const outside=r=>{
  const v=solution(r)
  const eps=Number.EPSILON*Math.max(Math.abs(fit.high),Math.abs(fit.low))*4
  return v!=null&&(v<fit.low-eps||v>fit.high+eps)
}
function buildRows(kind){
  const standard=kind==='standards'
  const group=$(kind)
  group.innerHTML=state[kind].map((r,i)=>{
    const label=escape(r.label),id=escape(r.id)
    return '<tr id="'+rowID(kind,i)+'" data-index="'+i+'">'+
      (standard?'<td class="yes"><label><input type="checkbox" aria-label="納入標準品 '+id+' '+label+'"></label></td>':'')+
      '<th scope="row"><button class="rowSelect"><span class="code">'+id+'</span> <span class="name">'+label+'</span></button></th>'+
      (standard?'<td class="level">'+escape(r.concentration)+'</td>':'')+
      '<td class="measure"><button class="response"><span></span>'+icon('edit')+'</button></td>'+
      '<td class="result"></td></tr>'
  }).join('')
  group.closest('.scroll').hidden=!state[kind].length
  $(standard?'addStandards':'addUnknowns').hidden=!!state[kind].length
}
function updateRows(kind){
  const standard=kind==='standards'
  const rows=$(kind).rows
  state[kind].forEach((r,i)=>{
    const tr=rows[i]
    tr.classList.toggle('active',r===chosen)
    tr.querySelector('.rowSelect').setAttribute('aria-pressed',String(r===chosen))
    if(standard){
      tr.classList.toggle('omitted',!r.included)
      tr.querySelector('input').checked=r.included
    }
    const response=tr.querySelector('.response')
    response.firstElementChild.textContent=r.response
    response.setAttribute('aria-label','修改'+names[kind]+' '+r.id+' '+r.label+' 的響應 '+r.response+' AU')
    const result=tr.querySelector('.result')
    result.textContent=standard?(r.included?res(r):'已排除'):output(r)
    result.title=standard?(!fit.error&&r.included?'擬合響應 '+fmt(fit.predict(+r.concentration),10)+' AU':''):(solution(r)!=null?String(solution(r))+' mg/L':'')
    if(!standard&&outside(r))result.insertAdjacentHTML('beforeend','<small class="outside">外推</small>')
  })
}
function refreshPlot(){
  const standard=state.selected?.kind==='standards'
  $('curve').classList.toggle('sample',!standard)
  $('inspect').hidden=!chosen
  $('begin').hidden=!!state.standards.length
  $('drawing').hidden=!state.standards.length
  $('equation').hidden=!state.standards.length
  document.querySelector('.legend').hidden=!state.standards.length
  $('excluded').hidden=fit.n===state.standards.length
  if(chosen){
    $('identity').innerHTML='<span class="code">'+escape(chosen.id)+'</span><strong>'+escape(chosen.label)+'</strong>'
    const meta=standard?escape(chosen.concentration)+' mg/L · ':''
    $('identity').insertAdjacentHTML('beforeend','<small>'+meta+escape(chosen.response)+' AU</small>')
    $('reading').innerHTML=standard?(chosen.included?'<small>殘差 (AU)</small><strong>'+res(chosen)+'</strong>':'<strong>已排除</strong>'):'<small>推算濃度 (mg/L)</small><strong>'+output(chosen)+'</strong>'
    $('toggle').innerHTML=standard?(chosen.included?icon('exclude')+'排除':icon('plus')+'納入'):icon('edit')+'修改'
    $('toggle').setAttribute('aria-label',(standard?(chosen.included?'排除標準品 ':'重新納入標準品 '):'修改未知樣本響應 ')+chosen.id+' '+chosen.label)
  }
  plot($('drawing'),state,fit,chosen)
}
function historyButtons(){
  for(const kind of ['undo','redo']){
    const a=state[kind].at(-1),label=kind==='undo'?'復原':'重做'
    const value=a&&(kind==='undo'?a.before:a.after)
    const detail=a?(a.field==='included'?(value?'納入 ':'排除 ')+a.id:a.id+' 響應回到 '+value+' AU'):''
    const button=$(kind)
    button.disabled=!a
    button.title=label+(detail?' · '+names[a.kind]+' '+detail:'')+(kind==='undo'?' (Ctrl+Z)':' (Ctrl+Shift+Z)')
    button.setAttribute('aria-label',button.title)
  }
}
function render(rebuild=false){
  if(rebuild)for(const kind in fields)buildRows(kind)
  fit=model(state.standards)
  largest=null
  if(!fit.error){
    for(const row of state.standards)if(row.included&&(!largest||Math.abs(fit.residual(row))>Math.abs(fit.residual(largest))))largest=row
  }
  $('source').textContent=state.demo?'範例資料':'我的分析'
  chosen=selectedRow()
  if(!chosen){
    chosen=largest||state.standards[0]||state.unknowns[0]
    state.selected=chosen?{kind:state.standards.length?'standards':'unknowns',id:chosen.id}:null
  }
  $('equation').innerHTML=fit.error?'<p class="problem">'+fit.error+'</p>':
    '<span class="formula"><i>y</i> = '+fmt(fit.slope,8)+'<i>x</i> '+(fit.intercept<0?'−':'+')+' '+fmt(Math.abs(fit.intercept),8)+'</span>'+
    '<span class="r2">R² = '+(fit.r2==null?'—':fit.r2.toFixed(6))+'</span>'
  $('equation').title=fit.error||('普通最小平方法 · 斜率 '+fit.slope+' · 截距 '+fit.intercept)
  $('includedCount').textContent=fit.n+' / '+state.standards.length+' 納入'
  $('unknownCount').textContent=state.unknowns.length+' 筆'
  $('largest').disabled=!largest
  $('fitError').textContent=fit.error||(!fit.slope?'斜率為零，請檢查標準品響應。':state.unknowns.some(r=>solution(r)==null)?'推算超出數值範圍，請檢查樣本響應。':'')
  $('fitError').hidden=!state.unknowns.length||!$('fitError').textContent
  $('downloadResults').disabled=!state.unknowns.length||!$('fitError').hidden
  for(const kind in fields)updateRows(kind)
  historyButtons()
  refreshPlot()
  persist()
}
function showRow(kind,r,focus=false){
  const el=rowEl(kind,r)
  const region=el.closest('.scroll')
  const {top,bottom}=el.getBoundingClientRect()
  const box=region.getBoundingClientRect()
  const head=region.querySelector('thead').offsetHeight
  if(top<box.top+head)region.scrollTop+=top-box.top-head
  else if(bottom>box.bottom)region.scrollTop+=bottom-box.bottom
  if(focus){
    el.querySelector('.rowSelect').focus({preventScroll:true})
    if(top<0||bottom>innerHeight)el.scrollIntoView({block:'center'})
  }
}
function select(kind,r){
  if(!r)return
  state.selected={kind,id:r.id}
  chosen=r
  for(const k in fields)updateRows(k)
  refreshPlot()
  showRow(kind,r)
  persist()
  $('live').textContent=names[kind]+' '+r.id+' '+r.label+(kind==='standards'?' 殘差 '+res(r)+' AU':' 推算濃度 '+output(r)+' mg/L')
}
function change(kind,r,field,value){
  if(r[field]===value)return
  state.undo.push({kind,id:r.id,field,before:r[field],after:value})
  state.redo=[]
  apply(state.undo.at(-1),value)
}
function apply(action,value){
  const {kind,id,field}=action
  const r=state[kind].find(r=>r.id===id)
  r[field]=value
  state.selected={kind,id}
  render()
  showRow(kind,r)
  $('live').textContent=id+(field==='included'?(value?' 已納入':' 已排除'):' 響應已改為 '+value+' AU')+'。'+$('equation').textContent
}
function step(op){
  const a=state[op].pop()
  if(!a)return
  const undo=op==='undo'
  state[undo?'redo':'undo'].push(a)
  const restore=$(op)===document.activeElement
  apply(a,undo?a.before:a.after)
  if(restore&&$(op).disabled)$(undo?'redo':'undo').focus({preventScroll:true})
}
for(const kind in fields){
  $(kind).addEventListener('click',e=>{
    const tr=e.target.closest('tr')
    if(!tr||e.target.closest('.yes'))return
    const r=state[kind][Number(tr.dataset.index)]
    select(kind,r)
    if(e.target.closest('.response'))edit(kind,r)
  })
}
$('standards').onchange=e=>{
  const r=state.standards[e.target.closest('tr').dataset.index]
  change('standards',r,'included',e.target.checked)
}
$('drawing').onclick=e=>{
  const g=e.target.closest('[data-point]')
  const rect=$('drawing').getBoundingClientRect()
  let index=g?Number(g.dataset.point):-1
  if(!g){
    let shortest=23
    for(const p of $('drawing').coords||[]){
      const dist=Math.hypot(p.x-e.clientX+rect.left,p.y-e.clientY+rect.top)
      if(dist<shortest){shortest=dist;index=p.i}
    }
  }
  select('standards',state.standards[index])
}
$('toggle').onclick=()=>state.selected.kind==='standards'?change('standards',chosen,'included',!chosen.included):edit('unknowns',chosen)
$('largest').onclick=()=>{
  select('standards',largest)
  if(isPhone.matches)$('curve').scrollIntoView({block:'start'})
}
$('undo').onclick=()=>step('undo')
$('redo').onclick=()=>step('redo')
document.addEventListener('keydown',e=>{
  if($('modal').open||e.isComposing||!(e.ctrlKey||e.metaKey))return
  const k=e.key.toLowerCase()
  if(k==='z'||k==='y'){e.preventDefault();step(k==='y'||e.shiftKey?'redo':'undo')}
  if(k==='s'){e.preventDefault();saveWork()}
})
new ResizeObserver(()=>plot($('drawing'),state,fit,chosen)).observe($('drawing'))


function download(filename,text,type){
  const href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
  const a=document.createElement('a')
  a.href=href;a.download=filename;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(href),1500)
  $('live').textContent='已建立 '+filename
}
function saveWork(){
  download('calibration-work.json',JSON.stringify(state,null,2),'application/json')
}
function exportCSV(kind){
  download(kind==='unknowns'?'unknown-results.csv':'standards.csv',csv(state,kind,fit),'text/csv')
}
const modal=$('modal')
const close=()=>modal.close()
$('close').onclick=$('cancel').onclick=close
function error(message,el){
  $('actionError').hidden=!message
  $('actionError').textContent=message
  if(el){
    el.setAttribute('aria-invalid','true')
    el.setAttribute('aria-describedby','actionError')
    el.focus()
  }
  if(message)$('actionError').scrollIntoView({block:'nearest'})
}
const choice=(id,symbol,title,desc,disabled=false)=>'<button '+(disabled?'disabled ':'')+'type="button" class="choice" id="'+id+'">'+icon(symbol)+'<span><b>'+title+'</b><small>'+desc+'</small></span></button>'
let onSubmit
$('form').onsubmit=e=>{
  e.preventDefault()
  if(onSubmit&&!$('confirm').disabled)onSubmit()
}
function open(title,html,confirm='',handler=null){
  $('dialogTitle').textContent=title
  $('content').innerHTML=html
  error('')
  $('confirm').textContent=confirm
  $('confirm').disabled=false
  document.querySelector('.actions').hidden=!confirm
  onSubmit=handler
  if(!modal.open)modal.showModal()
  const first=$('content').querySelector('input:not([type=file]),button:not(:disabled),input[type=file]')||$('cancel')
  first.focus({preventScroll:true})
  modal.scrollTop=0
}
function edit(kind,r){
  const past=state.undo.find(a=>a.kind===kind&&a.id===r.id&&a.field==='response')
  const restore=past&&past.before!==r.response
  open('修改響應','<div class="editName"><span class="code">'+escape(r.id)+'</span><b>'+escape(r.label)+'</b>'+
    (kind==='standards'?'<span>'+escape(r.concentration)+' mg/L</span>':'<span>未知樣本</span>')+'</div>'+
    '<label for="value">量測響應 (AU)</label><input id="value" inputmode="decimal" autocomplete="off" spellcheck="false">'+
    (restore?'<button type="button" class="restore" id="original">帶入原始值 '+escape(past.before)+' AU</button>':''),'儲存變更',()=>{
      const raw=$('value').value.trim()
      if(!validNumber(raw)){error('請輸入有效數字，例如 0.50。',$('value'));return}
      close()
      change(kind,r,'response',raw)
    })
  const field=$('value')
  field.value=r.response
  field.select()
  field.oninput=()=>{error('');field.removeAttribute('aria-invalid')}
  if(restore)$('original').onclick=()=>{field.value=past.before;field.focus();field.oninput()}
}
function replace(next,focusId){
  close()
  storageBlocked=false
  state=next
  render(true)
  document.querySelectorAll('.scroll').forEach(el=>el.scrollTop=0)
  if(chosen)showRow(state.selected.kind,chosen)
  $(focusId).focus({preventScroll:true})
  window.scrollTo(0,0)
  $('live').textContent='目前有 '+state.standards.length+' 筆標準品、'+state.unknowns.length+' 筆未知樣本。'
}
function startNew(sample=false){
  const next=sample?demo():empty()
  if(!state.standards.length&&!state.unknowns.length){replace(next,'fileBtn');return}
  open(sample?'載入範例資料':'新增空白分析','<p>將取代目前的 '+state.standards.length+' 筆標準品與 '+state.unknowns.length+' 筆未知樣本，並清除修改紀錄。</p><button id="backup" type="button" data-icon="save">'+icon('save')+'先儲存目前工作檔</button>',sample?'載入範例':'建立空白分析',()=>replace(next,'fileBtn'))
  $('backup').onclick=saveWork
}
function openWork(){
  let loaded
  open('開啟工作檔','<label for="workfile">選取 JSON 工作檔</label><input id="workfile" type="file" accept=".json,application/json"><p id="preview">開啟後會取代目前的分析與修改紀錄。</p>','開啟工作檔',()=>replace(loaded,'fileBtn'))
  $('confirm').disabled=true
  const input=$('workfile')
  input.onchange=async()=>{
    const file=input.files[0]
    $('confirm').disabled=true
    error('')
    input.removeAttribute('aria-invalid')
    $('preview').textContent=''
    if(!file)return
    try{
      const next=work(await file.text())
      if(!input.isConnected||input.files[0]!==file)return
      loaded=next
      const n=next.standards.filter(r=>r.included).length
      $('preview').textContent=next.standards.length+' 筆標準品（'+n+' 筆納入）與 '+next.unknowns.length+' 筆未知樣本將取代目前分析。'
      $('confirm').disabled=false
    }catch(err){if(input.isConnected&&input.files[0]===file)error(err.message,input)}
  }
}
function importForm(first='standards'){
  const order=first==='standards'?['standards','unknowns']:['unknowns','standards']
  const next={}
  const clause=state.demo?'匯入後會清除範例資料。':'只取代本次匯入的表格與該表的修改紀錄。'
  const sections=order.map(k=>'<div class="importGroup"><label for="csv-'+k+'">'+names[k]+' CSV</label><input type="file" id="csv-'+k+'" accept=".csv,text/csv"><details><summary>貼上 CSV 文字</summary><textarea rows="4" spellcheck="false" aria-label="貼上'+names[k]+' CSV" id="paste-'+k+'"></textarea></details><code>'+fields[k].join(',')+'</code><p role="status" id="msg-'+k+'"></p></div>').join('')
  open('匯入量測資料','<p class="note">可匯入一張或兩張表。'+clause+'</p>'+sections,'匯入資料',()=>{
    const data=state.demo?empty():{...state}
    Object.assign(data,next)
    for(const k of ['undo','redo'])data[k]=data[k].filter(a=>!next[a.kind])
    data.selected=null
    replace(data,'importBtn')
  })
  $('confirm').disabled=true
  const conditions={}
  const update=()=>{
    $('confirm').disabled=!Object.keys(next).length||Object.values(conditions).some(Boolean)
  }
  for(const k of order){
    const input=$('csv-'+k),paste=$('paste-'+k),msg=$('msg-'+k)
    input.setAttribute('aria-describedby',msg.id)
    paste.setAttribute('aria-describedby',msg.id)
    function read(text,el){
      input.removeAttribute('aria-invalid')
      paste.removeAttribute('aria-invalid')
      msg.className=''
      delete next[k]
      conditions[k]=false
      msg.textContent=''
      if(text.trim()){
        try{
          next[k]=parseCSV(text,k)
          msg.textContent='將匯入 '+next[k].length+' 筆'+names[k]+'。'
        }catch(err){
          msg.className='error'
          msg.textContent=err.message
          conditions[k]=true
          el.setAttribute('aria-invalid','true')
        }
      }
      update()
    }
    input.onchange=async()=>{
      const file=input.files[0]
      paste.value=''
      if(!file)return read('',input)
      conditions[k]=true
      update()
      try{
        const text=await file.text()
        if(file!==input.files[0])return
        if(!text.trim())throw new Error('請選擇含量測資料的 CSV 檔。')
        read(text,input)
      }catch(err){
        msg.textContent=err.message
        msg.className='error'
      }
    }
    paste.oninput=()=>{input.value='';read(paste.value,paste)}
  }
}
$('fileBtn').onclick=()=>{
  open('分析檔案',
    choice('new','plus','新增空白分析','從自己的量測資料開始')+
    choice('load','folder','開啟工作檔','從 JSON 接續分析')+
    choice('save','save','儲存工作檔','下載含標準品、納入狀態、未知樣本與修改紀錄的 JSON')+
    choice('example','file','載入範例資料','6 筆標準品與 3 筆未知樣本'))
  $('new').onclick=()=>startNew()
  $('example').onclick=()=>startNew(true)
  $('load').onclick=openWork
  $('save').onclick=()=>{saveWork();close()}
}
$('exportBtn').onclick=()=>{
  const resultInfo=!state.unknowns.length?'請先匯入未知樣本。':$('fitError').textContent||state.unknowns.length+' 筆量測響應與推算濃度 (mg/L)'
  open('匯出 CSV',
    choice('outUnknown','download','未知樣本結果',resultInfo,$('downloadResults').disabled)+
    choice('outStandard','download','標準品資料',state.standards.length?state.standards.length+' 筆量測資料，保留排除點與納入狀態':'請先匯入標準品。',!state.standards.length))
  $('outUnknown').onclick=()=>{exportCSV('unknowns');close()}
  $('outStandard').onclick=()=>{exportCSV('standards');close()}
}
$('saveBtn').onclick=saveWork
$('startImport').onclick=$('importBtn').onclick=$('addStandards').onclick=()=>importForm()
$('addUnknowns').onclick=()=>importForm('unknowns')
$('trySample').onclick=()=>startNew(true)
$('downloadResults').onclick=()=>exportCSV('unknowns')
render(true)
if(chosen)showRow(state.selected.kind,chosen)

