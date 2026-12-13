'use strict'
const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const html=escapeText
const paths={
  pencil:'M4 16 16 4a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14 6l4 4',
  folder:'M2 7V5q0-1 1-1h6l2 3h10q1 0 1 1v11q0 1-1 1H3q-1 0-1-1zM2 10h20',
  plus:'M5 12h14M12 5v14',
  close:'M5 5l14 14M5 19 19 5',
  down:'M6 9l6 6 6-6',
  right:'M9 6l6 6-6 6',
  compare:'M5 4h14l3 3v10l-3 3H5l-3-3V7zM12 2v20M5 12h4m-2-2v4M15 12h4',
  save:'M4 3h12l5 5v12q0 1-1 1H4q-1 0-1-1V4q0-1 1-1zM8 3v6h8V3M7 21v-7h10v7',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
  check:'M4 12l5 5L20 6',
  danger:'M12 3 2 20h20zM12 9v5m0 3v.2',
  touch:'M3 6v12m18-12v12M7 12h10',
  import:'M4 14v6h16v-6M12 16V3m-5 5 5-5 5 5',
  export:'M4 14v6h16v-6M12 3v13m-5-5 5 5 5-5',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  sign:'M3 8h10M8 3v10M11 17h10',
  copy:'M8 8h13v13H8zM3 16V3h13',
  swap:'M3 7h17l-4-4M21 17H4l4 4'
}
const icon=key=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`
$$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))

const storageKey='fitcheck.work:'+location.pathname.replace(/index\.html$/,'')
const snapshot=(a,label)=>({a,label,when:Date.now()})
let session={a:example,versions:[snapshot(example,'Original drawing')],past:[],future:[],unit:'mm'}
let loadIssue=false
try {
  const cached=JSON.parse(localStorage.getItem(storageKey))
  if (cached) {
    validate(cached.a)
    session=cached
  }
} catch {loadIssue=true}
const doc=()=>session.a
const toDisplay=(n,u=session.unit)=>String(inUnit(n,u))
const number=(n,u=session.unit)=>u==='mm' ? (n/1000).toFixed(3) : String(n)
const signed=n=>(n>0?'+':'')+n
const date=when=>new Date(when).toLocaleString('en',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
const dims=()=>doc().dimensions
const makeId=(prefix,records)=>{
  let i=1
  while (records.some(r=>r.id===prefix+i)) ++i
  return prefix+i
}
function persist(){
  try{
    localStorage.setItem(storageKey,JSON.stringify(session))
    $('#writeError').hidden=true
    $('#sync').textContent='Saved locally'
    return true
  } catch {
    $('#writeError').hidden=false
    $('#sync').textContent='Unsaved'
    return false
  }
}
let noticeTimer
function tell(message){
  const n=$('#notice')
  clearTimeout(noticeTimer)
  n.textContent=message
  n.classList.add('lit')
  noticeTimer=setTimeout(()=>n.classList.remove('lit'),3500)
}
function acknowledge(action){
  const r=results(doc())
  const scope=r.parts.length?' · Gap '+number(r.min)+' to '+number(r.max)+' '+session.unit:''
  tell(action+scope)
}
function commit(a,label,id=null){
  if (JSON.stringify(a)===JSON.stringify(doc())) return false
  session.past.push({a:doc(),label,id})
  session.past=session.past.slice(-50)
  session.a=a
  session.future=[]
  persist()
  paint()
  acknowledge(label)
  return true
}
function historyAction(undo) {
  const [from,to]=undo?[session.past,session.future]:[session.future,session.past]
  if (!from.length) return
  const last=from.pop()
  to.push({...last,a:doc()})
  session.a=last.a
  persist()
  paint()
  const index=dims().findIndex(d=>d.id===last.id)
  const target=index<0 ? $('.document') : rowAt(index)
  target.classList.add('flash')
  setTimeout(()=>target.classList.remove('flash'),1200)
  acknowledge((undo?'Undid · ':'Redid · ')+last.label)
}
$('#undo').onclick=()=>historyAction(true)
$('#redo').onclick=()=>historyAction(false)
$('#retry').onclick=()=>{if(persist()) tell('Saved locally')}
const modal=$('dialog')
const body=$('#modal')
let opener
function openDialog(title,content,style='',focus){
  const wasOpen=modal.open
  if(!wasOpen) opener=document.activeElement
  modal.className=style
  $('#modalTitle').textContent=title
  body.innerHTML=content
  if(!wasOpen) modal.showModal()
  const first=focus && $(focus)
  if(first) first.focus({preventScroll:true})
  modal.scrollTop=0
  body.scrollTop=0
}
function dismiss(next){
  modal.close()
  if(next) next.focus({preventScroll:true})
  else if(opener?.isConnected) opener.focus({preventScroll:true})
}
$('#close').onclick=()=>dismiss()
document.addEventListener('keydown',e=>{
  if(!(e.metaKey||e.ctrlKey)||e.altKey||modal.open)return
  const key=e.key.toLowerCase()
  if (['z','y','s'].includes(key)) {
    e.preventDefault()
    if (key==='s') saveVersion()
    else historyAction(key==='z'&&!e.shiftKey)
  }
})
function statusText(r){
  const [color,label]=assessment(r)
  return `<span class="state ${color}">${icon(color==='clear'?'check':color)}${label}</span>`
}
// Linear ruler. The zero contact datum, nominal and both limits always share a scale.
function scale(r) {
  const left=Math.min(0,r.min,r.nom),right=Math.max(0,r.max,r.nom)
  const range=right-left||10
  const min=left-range*.10,max=right+range*.10
  const pos=x=>(x-min)*100/(max-min)
  const ticks=[1,2,2.5,5,10].map(n=>n*Math.pow(10,Math.floor(Math.log10(range/5))))
  const step=ticks.find(n=>n>=range/5&&Number.isInteger(n))||Math.max(1,Math.ceil(range/5))
  let marks=''
  for(let j=Math.ceil(min/step*5);j<=Math.floor(max/step*5);j++){
    const v=j*step/5
    const major=j%5===0
    marks+=`<span class="tick ${major?'major':''} ${j===0?'zero':''}" style="left:${pos(v)}%">${major?`<span>${toDisplay(v)}</span>`:''}</span>`
  }
  const bar=(lo,hi,kind)=>lo<hi?`<span class="band ${kind}" style="left:${pos(lo)}%;width:${pos(hi)-pos(lo)}%"></span>`:''
  const limit=n=>`<span class="limit" style="left:${pos(n)}%"></span>`
  return `<div class="ruler" aria-hidden="true">
    <div class="rail"></div>
    ${bar(r.min,Math.min(0,r.max),'negative')}${bar(Math.max(0,r.min),r.max,'positive')}
    ${limit(r.min)}${limit(r.max)}
    ${marks}
    <span class="cursor" style="left:${pos(r.nom)}%"></span>
  </div>`
}
function spaceTicks(){
  const ruler=$('.ruler')
  if (!ruler) return
  const labels=$$('.major > span')
  labels.forEach(e=>e.hidden=false)
  const occupied=[]
  const bounds=ruler.getBoundingClientRect()
  for(const elem of labels.sort((a,b)=>Number(b.parentElement.classList.contains('zero'))-Number(a.parentElement.classList.contains('zero')))){
    const box=elem.getBoundingClientRect()
    if(box.left<bounds.left-8||box.right>bounds.right+8||occupied.some(q=>box.left<q.right+8&&box.right>q.left-8)) elem.hidden=true
    else occupied.push(box)
  }
}
new ResizeObserver(spaceTicks).observe($('.gauge'))
const stats=[['min','Minimum'],['nom','Nominal'],['max','Maximum']]
function readings(r){
  return `<div class="readings">${stats.map(([k,l])=>`<div><span>${l}</span><b>${number(r[k])}</b></div>`).join('')}</div>`
}
function renderResults(){
  const r=results(doc())
  const u=session.unit
  const set=dims().length
  $('#result').innerHTML=set?
    `${readings(r)}${scale(r)}<div class="verdict">${statusText(r)}<span class="total">Span <b>${number(r.span)} ${u}</b></span></div>`:
    '<p class="empty">Add the first dimension to calculate the gap.</p>'
  $$('#units button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.unit===u))
  $('#spanCaption').textContent='Span · '+u
  const rank=$('#ranking')
  const sorted=[...r.parts].sort((a,b)=>b.span-a.span)
  const highest=sorted[0]?.span
  const usedNames=new Set(),duplicates=new Set()
  for (const {d} of sorted) {
    if (usedNames.has(d.name)) duplicates.add(d.name)
    usedNames.add(d.name)
  }
  const scroll=rank.scrollTop
  rank.innerHTML=set?sorted.map(({d,i,span})=>{
    const pct=r.span?span*100/r.span:0
    const name=html(d.name)+(duplicates.has(d.name)?' · '+html(d.id):'')
    return `<button class="contrib" data-index="${i}" title="Edit ${html(d.name)} · ${html(d.id)}" aria-haspopup="dialog" aria-description="Span in ${u}, ID ${html(d.id)}"><span class="sr">Edit </span>
      <span class="rankname">${name}</span><span class="rankvalue">${number(span)}</span><span class="percent">${pct>0&&pct<0.05?'&lt;0.1':+pct.toFixed(1)}%</span>
      <span class="track"><span class="${span===highest?'lead':''}" style="width:${highest?100*span/highest:0}%"></span></span>
    </button>`
  }).join(''):'<p class="empty">No dimensions yet</p>'
  rank.scrollTop=scroll
  spaceTicks()
}
const rowAt=index=>$('#rows [data-index="'+index+'"]')
function paint(){
  const a=doc()
  $('#title').textContent=a.name
  $('#code').textContent=a.id
  $('#rename').setAttribute('aria-label','Edit assembly '+a.name)
  document.title=a.name+' · Fitcheck'
  for(const [id,stack] of [['undo',session.past],['redo',session.future]]){
    const btn=$('#'+id)
    btn.disabled=!stack.length
    btn.title=(id==='undo'?'Undo':'Redo')+(stack.length?' · '+stack.at(-1).label:'')
  }
  $('#count').textContent=dims().length
  $('#rows').innerHTML=dims().length?dims().map((d,i)=>{
    const b=length(d)
    const vals=[d.nominal,signed(d.lower),signed(d.upper)]
    return `<button class="row part" data-index="${i}" aria-haspopup="dialog" aria-description="${d.direction===1?'Add':'Subtract'}, nominal ${d.nominal} ${d.unit}, lower ${d.lower}, upper ${d.upper}">
      <span class="partname"><span class="sr">Edit </span><span class="polarity ${d.direction===1?'add':'sub'}">${d.direction===1?'+':'−'}</span><span><b>${html(d.name)}</b><span class="partid">${html(d.id)}</span></span></span>
      ${vals.map((value,n)=>`<span class="measure"><span class="smallLabel">${['Nominal','Lower','Upper'][n]}</span>${value}</span>`).join('')}
      <span class="rowunit">${d.unit}</span><span class="limits">${toDisplay(b.min,d.unit)} – ${toDisplay(b.max,d.unit)}</span>
      ${icon('right')}</button>`
  }).join(''):'<p class="empty">Use Add to start your stack.</p>'
  renderResults()
}
for(const id of ['rows','ranking']) $('#'+id).onclick=e=>{
  const button=e.target.closest('[data-index]')
  if(button) editor(+button.dataset.index)
}
$('#units').onclick=e=>{
  const u=e.target.dataset.unit
  if (u) {
    session.unit=u
    persist()
    renderResults()
  }
}
$('#add').onclick=()=>editor(-1)
$('#rename').onclick=()=>assemblyForm(false)
$('#files').onclick=files
$('#save').onclick=saveVersion
$('#compare').onclick=compare


const textBox=(id,label,value,mode='')=>`<label for="${id}">${label}<input id="${id}" name="${id}" value="${html(value)}" autocomplete="off" ${mode}></label>`
const actions=(label,extra='')=>`<div class="actions">${extra}<span class="spacer"></span><button type="button" id="cancel">Cancel</button><button class="primary" type="submit" id="apply">${label}</button></div>`
const errBlock='<p role="alert" class="error" id="error" hidden></p>'
function problem(message,field,move=true) {
  const error=$('#error')
  error.hidden=!message
  error.textContent=message||''
  $$('#modal [aria-invalid]').forEach(el=>{
    el.removeAttribute('aria-invalid')
    el.removeAttribute('aria-describedby')
  })
  if (field) {
    field.setAttribute('aria-invalid','true')
    field.setAttribute('aria-describedby','error')
    if(move) field.focus()
  }
}
function assemblyForm(isNew){
  const existing=doc()
  const next=isNew?{id:makeId('assembly-',session.versions.map(v=>v.a).concat(existing)),name:''}:existing
  openDialog(isNew?'New assembly':'Edit assembly',`
    <form novalidate>
      <div class="fields">
        ${textBox('assemblyName','Assembly name',next.name)}
        ${textBox('assemblyId','Assembly ID',next.id)}
        ${errBlock}
      </div>
      ${actions(isNew?'Create':'Apply')}
    </form>`,'','#assemblyName')
  $('#cancel').onclick=()=>dismiss()
  $('#modal form').onsubmit=e=>{
    e.preventDefault()
    const name=$('#assemblyName').value,id=$('#assemblyId').value
    if (!named(name)) return problem('Enter the assembly name.',$('#assemblyName'))
    if (!named(id)) return problem('Enter the assembly ID.',$('#assemblyId'))
    const a={...(isNew?{dimensions:[]}:existing),id,name}
    commit(a,(isNew?'Created ':'Updated ')+name)
    dismiss(isNew?$('#add'):$('#rename'))
    if (isNew) $('#add').scrollIntoView({block:'nearest'})
  }
}
function readNumber(text){
  const v=text.trim().replace('−','-').replace(',','.')
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN
}
function editor(index){
  const adding=index<0
  const source=adding?{id:makeId('d',dims()),name:'',nominal:'',lower:0,upper:0,unit:'mm',direction:1}:dims()[index]
  const start=results(doc())
  let unit=source.unit
  const deviation=(key,label)=>`<div><label for="${key}">${label}</label>
    <div class="deviation"><input id="${key}" name="${key}" inputmode="decimal" value="${source[key]}" autocomplete="off"><button type="button" data-sign="${key}" title="Change sign" aria-label="Change sign of ${key}">${icon('sign')}</button></div></div>`
  const positions=Array.from({length:dims().length+(adding?1:0)},(_,i)=>`<option value="${i}" ${i===(adding?dims().length:index)?'selected':''}>${i+1}</option>`).join('')
  openDialog(adding?'Add dimension':'Edit dimension',`
    <form novalidate>
      <div class="fields">
        <div class="identity">
          ${textBox('name','Part name',source.name)}
          ${textBox('id','Part ID',source.id)}
        </div>
        <div class="options">
          <label for="direction">Direction<select id="direction"><option value="1">+ Add</option><option value="-1" ${source.direction===-1?'selected':''}>− Subtract</option></select></label>
          <label for="unit">Unit<select id="unit"><option>mm</option><option ${unit==='µm'?'selected':''}>µm</option></select></label>
          <label for="position">Order<select id="position">${positions}</select></label>
        </div>
        <div class="numbers">
          ${textBox('nominal','Nominal',source.nominal,'inputmode="decimal"')}
          ${deviation('lower','Lower')}
          ${deviation('upper','Upper')}
        </div>
        ${errBlock}
        <div id="preview"></div>
      </div>
      ${actions(adding?'Add':'Apply',adding?'':`<button type="button" id="remove" class="dangerButton" aria-label="Remove dimension" title="Remove dimension">${icon('trash')}<span>Remove</span></button>`)}
    </form>`,'editor',adding?'#name':'#nominal')
  if(!adding) $('#nominal').select()
  function getDraft(){
    return {...source,name:$('#name').value,id:$('#id').value,direction:Number($('#direction').value),unit,
      ...Object.fromEntries(fields.map(k=>[k,readNumber($('#'+k).value)]))}
  }
  function changed(part) {
    const list=dims().slice()
    if(!adding) list.splice(index,1)
    if(part) list.splice(+$('#position').value,0,part)
    return {...doc(),dimensions:list}
  }
  function check(d,submit){
    // A name isn't necessary to preview the geometry of a newly added part.
    let item=issue(submit?d:{...d,name:'draft',id:'draft'})
    if (!item && submit && dims().some((row,i)=>i!==index && row.id===d.id)) item=['id','This ID is already in use. Choose a different part ID.']
    return item
  }
  function preview(submit=false){
    const part=getDraft()
    const problemItem=check(part,submit)
    const target=$('#preview')
    if (problemItem) {
      const [key,msg]=problemItem
      const missing=!$('#'+key).value
      target.innerHTML=missing?'<p class="incomplete">Enter all three values to preview the gap.</p>':'<p class="incomplete">Correct the highlighted value to preview the gap.</p>'
      if (submit || !missing) problem(msg,$('#'+key),submit)
      else problem()
      return
    }
    problem()
    const a=changed(part),result=results(a)
    const current=length(part)
    target.innerHTML=`<div class="previewHead"><b>Gap · ${session.unit}</b>${statusText(result)}</div>
       <div class="readings">${stats.map(([k,label])=>{
         const delta=result[k]-start[k]
         return `<div><span>${label}</span><b>${number(result[k])}</b>${dims().length?`<small>${delta===0?'—':'Δ '+signed(inUnit(delta,session.unit))}</small>`:''}</div>`
       }).join('')}</div>
       <div class="partLimits">Part limits &nbsp; ${toDisplay(current.min,unit)} – ${toDisplay(current.max,unit)} ${unit}</div>`
    return a
  }
  const form=$('#modal form')
  form.addEventListener('input',e=>{if(e.target.id!=='unit')preview()})
  $('#unit').onchange=e=>{
    const newUnit=e.target.value
    const values=fields.map(k=>[k,$('#'+k).value])
    for(const [key,text] of values){
      if(!text.trim()) continue
      if(!validValue(readNumber(text),unit)){
        e.target.value=unit
        problem('Correct '+key+' in '+unit+' before switching units.',$('#'+key))
        return
      }
    }
    for(const [key,text] of values){
      if(text.trim()) $('#'+key).value=toDisplay(microns(readNumber(text),unit),newUnit)
    }
    unit=newUnit
    preview()
  }
  $$('[data-sign]').forEach(b=>b.onclick=()=>{
    const input=$('#'+b.dataset.sign)
    const text=input.value.trim()
    input.value=/^[-−]/.test(text)?text.slice(1):'-'+text.replace(/^\+/,'')
    input.focus()
    input.setSelectionRange(input.value.length,input.value.length)
    preview()
  })
  $('#cancel').onclick=()=>dismiss()
  const fromRanking=opener?.classList.contains('contrib')
  function finish(nextIdx,removed=false){
    const item=fromRanking?$('#ranking [data-index="'+nextIdx+'"]'):rowAt(nextIdx)
    const next=item||$('#add')
    dismiss(next)
    next.scrollIntoView({block:'nearest'})
    if(!removed) {
      next.classList.add('flash')
      setTimeout(()=>next.classList.remove('flash'),1200)
    }
  }
  if(!adding) $('#remove').onclick=()=>{
    commit(changed(null),'Removed '+source.name,source.id)
    finish(Math.min(index,dims().length-1),true)
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const a=preview(true)
    if(!a) return
    const position=+$('#position').value
    const d=a.dimensions[position]
    commit(a,(adding?'Added ':'Edited ')+d.name,d.id)
    finish(position)
  }
  preview()
}
function download(data,type,suffix) {
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url
  link.download=doc().id.replace(/[\\/:*?"<>|]/g,'_')+'.'+suffix
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function files(){
  const saved=session.versions
  openDialog('File',`<div class="files">
      <button id="newAssembly">${icon('plus')}New assembly</button>
      <button id="import">${icon('import')}Import JSON</button>
      <input id="fileInput" type="file" accept=".json,application/json" hidden aria-label="Import assembly JSON">
      ${errBlock}
      <div class="fileGroup">
        <h3>Export ${html(doc().name)}</h3>
        <button id="exportJson">${icon('export')}Export JSON <small>Editable assembly</small></button>
        <button id="exportCsv">${icon('export')}Export CSV <small>Data &amp; results</small></button>
      </div>
      <div class="fileGroup">
        <h3>Open saved version</h3>
        ${saved.map(({a,label,when},i)=>`<button class="openVersion" data-version="${i}"><span>${html(label)}<small>${html(a.name)} · ${html(a.id)} · ${date(when)}</small></span>${icon('right')}</button>`).join('')}
      </div>
    </div>`,'','#newAssembly')
  $('#newAssembly').onclick=()=>assemblyForm(true)
  $('#exportJson').onclick=()=>download(JSON.stringify(doc(),null,2),'application/json','json')
  $('#exportCsv').onclick=()=>download(csv(doc()),'text/csv','csv')
  $('#import').onclick=()=>$('#fileInput').click()
  $('#fileInput').onchange=async e=>{
    const input=e.target
    const file=input.files[0]
    if(!file)return
    const button=$('#import')
    button.disabled=true
    problem()
    try {
      const contents=await file.text()
      if(!modal.open || !input.isConnected) return
      const assembly=validate(JSON.parse(contents.replace(/^\uFEFF/,'')))
      if (commit(assembly,'Imported '+assembly.name)) {
        session.versions.unshift(snapshot(assembly,assembly.name+' · imported'))
        persist()
      }else tell('Already open · '+assembly.name)
      dismiss($('#files'))
      window.scrollTo(0,0)
    }catch(err){
      if(modal.open && input.isConnected) problem(err instanceof SyntaxError?'Invalid JSON. Choose an assembly file with valid JSON.':err.message)
    }finally{
      input.value=''
      button.disabled=false
    }
  }
  $$('.openVersion').forEach(b=>b.onclick=()=>restore(saved[+b.dataset.version]))
}
function restore(version) {
  if(!commit(version.a,'Opened '+version.label)) tell('Already open · '+version.label)
  dismiss($('#files'))
  window.scrollTo(0,0)
}
function saveVersion(){
  const selected=doc()
  openDialog('Save version',`
    <form novalidate>
      <div class="fields">
        ${textBox('versionName','Version name',selected.name+' · '+(session.versions.length+1))}
        <p class="sub">Saved on this device under File and Compare.</p>
        ${errBlock}
      </div>
      ${actions('Save version')}
    </form>`,'','#versionName')
  $('#versionName').select()
  $('#cancel').onclick=()=>dismiss()
  $('#modal form').onsubmit=e=>{
    e.preventDefault()
    const label=$('#versionName').value
    if(!named(label)) return problem('Enter a version name.',$('#versionName'))
    session.versions.unshift(snapshot(selected,label))
    if(!persist()){
      session.versions.shift()
      return problem('Could not save locally. Try again or use File to export JSON.')
    }
    dismiss()
    tell('Version saved · '+label)
  }
}


function compare(){
  const list=[{a:doc(),label:'Current',when:null},...session.versions]
  function selector(key,caption,idx) {
    return `<label for="${key}">${caption}<select id="${key}">${list.map((v,i)=>`<option value="${i}" ${idx===i?'selected':''}>${html(v.label)}${v.when?' · '+date(v.when):''}</option>`).join('')}</select></label>`
  }
  openDialog('Compare versions',`
    <div class="pair">${selector('base','From',1)}<button type="button" id="swap" aria-label="Swap versions">${icon('swap')}</button>${selector('trial','To',0)}</div>
    <div id="comparison"></div>`,'compare','#base')
  const from=$('#base'),to=$('#trial')
  function refresh(){
    const a=list[+from.value],b=list[+to.value]
    const x=results(a.a),y=results(b.a)
    const show=(r,k)=>r.parts.length?number(r[k]):'—'
    const status=r=>r.parts.length?statusText(r):'<span>No dimensions</span>'
    const caption=(v,id,r)=>`<div class="which"><small>${id==='from'?'From':'To'} · ${html(v.label)}</small><b>${html(v.a.name)} · ${html(v.a.id)}</b>${status(r)}${v.when?`<button id="open${id}">Open version</button>`:''}</div>`
    const union=new Map()
    x.parts.forEach(p=>union.set(p.d.id,{old:p}))
    y.parts.forEach(p=>union.set(p.d.id,{...union.get(p.d.id),next:p}))
    function describe(p){
      if(!p)return '—'
      const d=p.d
      return `#${p.i+1} · ${html(d.name)} · ${d.direction===1?'+':'−'}${d.nominal} [${signed(d.lower)}, ${signed(d.upper)}] ${d.unit}`
    }
    const changes=[...union].map(([id,{old,next}])=>{
      if(old&&next&&old.i===next.i&&['name','direction','unit',...fields].every(k=>old.d[k]===next.d[k])) return ''
      return `<div class="change"><b>${html(id)} · ${!old?'Added':!next?'Removed':'Changed'}</b><div>From &nbsp;${describe(old)}</div><div>To &nbsp;${describe(next)}</div></div>`
    }).join('')
    $('#comparison').innerHTML=`
      <div class="picks">${caption(a,'from',x)}${caption(b,'to',y)}</div>
      <table><caption>Gap · ${session.unit}</caption>
        <thead><tr><th scope="col">Metric</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Δ</th></tr></thead>
        <tbody>${[...stats,['span','Span']].map(([k,label])=>{
          const delta=y[k]-x[k]
          return `<tr><th scope="row">${label}</th><td>${show(x,k)}</td><td>${show(y,k)}</td><td>${x.parts.length&&y.parts.length?(delta>0?'+':'')+number(delta):'—'}</td></tr>`
        }).join('')}</tbody>
      </table>
      <h3>Dimension changes</h3>${changes||'<p class="sub">No dimension changes</p>'}`
    if(a.when) $('#openfrom').onclick=()=>restore(a)
    if(b.when) $('#opento').onclick=()=>restore(b)
  }
  from.onchange=to.onchange=refresh
  $('#swap').onclick=()=>{
    const tmp=from.value
    from.value=to.value
    to.value=tmp
    refresh()
  }
  refresh()
}
if(loadIssue) {
  $('#sync').textContent='Unsaved'
  $('#writeError').hidden=false
} else persist()
paint()

