'use strict'
const $=s=>document.querySelector(s)
const $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const icons={
  folder:'M3 19V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM3 10h18',
  up:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
  down:'M12 3v13m-5-5 5 5 5-5M4 15v5h16v-5',
  chevron:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',
  edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  bookmark:'M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4z',
  compare:'M3 4h7v16H3zM14 4h7v16h-7z',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 16v-5m0-4v.5',
  dots:'M5 12h.2M12 12h.2M19 12h.2',check:'M4 12l5 5L20 6',x:'M6 6l12 12M6 18 18 6',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  arrowup:'M12 20V4m-7 7 7-7 7 7',arrowdown:'M12 4v16m-7-7 7 7 7-7',
  grid:'M3 4h18v16H3zM3 10h18M3 15h18M9 10v10',
  braces:'M9 3H7q-2 0-2 2v5l-2 2 2 2v5q0 2 2 2h2M15 3h2q2 0 2 2v5l2 2-2 2v5q0 2-2 2h-2',
  status:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 12l3 3 5-6',
  warning:'M12 3 2 21h20zM12 9v5m0 3v.2',
  sign:'M5 8h14M12 2v12M5 19h14'
}
function ico(name) {return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" stroke="currentColor" stroke-width="'+(name==='dots'?4:1.8)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'}
$$('[data-i]').forEach(el=>el.innerHTML=ico(el.dataset.i))
const html=(sel,content)=>{$(sel).innerHTML=content}
const storageKey='stackline-projects-1'
const copy=a=>structuredClone(a)
const date=s=>new Date(s).toLocaleString('en',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
const version=(label,a)=>({label,date:Date.now(),a:copy(a)})
function makeProject(a,initial){
  return {a,versions:initial?[version(initial,a)]:[],changed:Date.now(),unit:MM,base:-1,target:-1}
}
let db
try{db=JSON.parse(localStorage.getItem(storageKey))}catch{}
db??={current:0,projects:[makeProject(example,'Original drawing')]}
let project=db.projects[db.current], undoStack=[],redoStack=[],draft=null,invalid=false, timer
const assembly=()=>project.a
const active=()=>draft||assembly()
const selected=k=>k===-1?active():project.versions[k].a
const disabled=(sel,state)=>{$(sel).disabled=!!state}
function persist(){
  let ok=true
  try{localStorage.setItem(storageKey,JSON.stringify(db))}catch{ok=false}
  $('#saved').innerHTML=ico(ok?'status':'warning')+(ok?'Saved locally':'Storage full · export JSON')
  $('.smallSaved').textContent=ok?'Saved locally':'Export to save'
}
function notify(s) {
  clearTimeout(timer)
  $('#toast').hidden=false
  $('#toast').textContent=s
  timer=setTimeout(()=>$('#toast').hidden=true,3400)
}
function commit(next,render=true) {
  validate(next)
  if(JSON.stringify(next)!==JSON.stringify(assembly())){undoStack.push(assembly());redoStack=[]}
  project.a=next
  project.changed=Date.now()
  draft=null; invalid=false
  persist()
  if(render) draw()
  else buttons()
}
function historyStep(back){
  if(draft){draft=null;invalid=false;draw();return}
  const [take,give]=back?[undoStack,redoStack]:[redoStack,undoStack]
  if(!take.length)return
  give.push(assembly())
  project.a=take.pop(); project.changed=Date.now()
  persist();draw()
}
function switchTo(i){
  db.current=i;project=db.projects[i];draft=null;invalid=false
  undoStack=[];redoStack=[]
  persist();draw(); window.scrollTo(0,0)
}
function newProject(a,initial){
  db.projects.push(makeProject(a,initial))
  switchTo(db.projects.length-1)
}
const labels={min:'Minimum',nom:'Nominal',max:'Maximum'}
const metricKeys=Object.keys(labels)
const signed=(x,u=project.unit)=> (x>0n?'+':'')+fmt(x,u,true)
function condition({min,max}){
  if(min>0n) return ['Always clear','good']
  if(max<0n) return ['Interference','bad']
  if(min===0n&&max===0n) return ['Just touching','touch']
  if(min===0n) return ['May touch','touch']
  if(max===0n) return ['Interference or touch','bad']
  return ['May interfere','bad']
}
function ruler(g){
  const {min,max,nom}=g,u=project.unit
  let l=min<nom?min:nom,r=max>nom?max:nom
  const range=r-l
  if(!range || (l<=range*2n && r>=-range*2n)){
    if(l>0n)l=0n
    if(r<0n)r=0n
  }
  const margin=(r-l)/16n+1n
  l-=margin;r+=margin
  const pos=v=>Number((v-l)*100000n/(r-l))/1000
  const z=Math.max(0,Math.min(100,pos(0n))),a=pos(min),b=pos(max),n=pos(nom)
  const zero=l<=0n&&r>=0n?'<div class="zero" style="left:'+z+'%"><strong>0</strong></div>':''
  const desired=(r-l+4n)/5n || 1n
  const base=10n**BigInt(String(desired).length-1)
  const step=[base,2n*base,5n*base,10n*base].find(v=>v>=desired)
  const minor=step%10n===0n?step/10n:step%5n===0n?step/5n:1n
  let marks=''
  for(let i=((l+ (l>0n?minor-1n:0n))/minor)*minor;i<=r;i+=minor){
    const pct=pos(i)
    const major=i%step===0n
    const label=fmt(i,u)
    const visible=major&&i!==0n&&pct>7&&pct<93&&label.length<=6
    marks+='<span style="left:'+pct+'%;height:'+(major?9:4)+'px">'+(visible?'<em>'+label+'</em>':'')+'</span>'
  }
  let band=''
  if(min<0n)band+='<b class="band danger" style="left:'+a+'%;width:'+(Math.min(z,b)-a)+'%"></b>'
  if(max>0n)band+='<b class="band" style="left:'+Math.max(z,a)+'%;width:'+(b-Math.max(z,a))+'%"></b>'
  return '<div class="ruler" aria-label="Gap range and nominal position"><div class="rail"><div class="below" style="width:'+z+'%"></div>'+band+
    [a,b].map((v,i)=>'<i style="left:'+v+'%;background:var(--'+((i?max:min)<0n?'rust':'deep')+')"></i>').join('')+
    zero+'<div class="diamond" style="left:'+n+'%"></div><div class="marks">'+marks+'</div></div></div>'
}
function paintGap(a,g){
  const u=project.unit,[state,tone]=condition(g)
  const show=!!a.dimensions.length&&!invalid
  const len=Math.max(...metricKeys.map(k=>fmt(g[k],u,true).length))
  html('#now',show?metricKeys.map(k=>'<div><small>'+({min:'Min',nom:'Nom',max:'Max'})[k]+' · '+u+'</small><b class="'+(g[k]<0n?'neg':'')+'">'+fmt(g[k],u,true)+'</b></div>').join(''):'<span>'+(invalid?'Correct the highlighted dimension':'Add a dimension')+'</span>')
  html('#gap','<div class="panehead"><h2>Gap range</h2><div class="seg" aria-label="Display units">'+[MM,UM].map(unit=>'<button data-do="unify" data-u="'+unit+'" aria-pressed="'+(unit===u)+'" aria-label="Display results in '+unit+'">'+unit+'</button>').join('')+'</div></div>'+
    (show?'<div class="values '+(len>9?'long':len>7?'medium':'')+'">'+metricKeys.map(k=>'<div><div class="caption '+k+'">'+labels[k]+'</div><strong class="'+(g[k]<0n?'neg':k==='nom'?'teal':'')+'">'+fmt(g[k],u,true)+'</strong></div>').join('')+'</div>'+
    ruler(g)+'<div class="legend"><strong class="status '+tone+'">'+ico(tone==='good'?'status':'warning')+state+'</strong><span>Span <b>'+fmt(g.span,u,true)+' '+u+'</b></span></div>':
    '<div class="empty">'+(invalid?'Correct the highlighted dimension to recalculate.':'Add your first dimension to calculate the gap.')+'</div>'))
}
function paintImpact(a,g){
  const sorted=g.items.slice().sort((a,b)=>Number(b.span-a.span))
  const max=sorted[0]?.span||0n
  const names=new Set(),duplicate=new Set()
  for(const {name} of a.dimensions) {if(names.has(name))duplicate.add(name);names.add(name)}
  const prevScroll=$('.bars')?.scrollTop||0
  const rows=sorted.map(({d,i,span})=>{
    const pct=g.span?Number(span)*100/Number(g.span):0
    const text=d.name+(duplicate.has(d.name)?' · '+d.id:'')
    const w=max?Number(span)*100/Number(max):0
    return '<button data-do="jump" class="bar plain '+(max&&span===max?'leader':'')+'" data-index="'+i+'" title="Edit '+esc(text)+' · '+fmt(span,project.unit)+' '+project.unit+'"><span>'+esc(d.name)+(duplicate.has(d.name)?'<code>'+esc(d.id)+'</code>':'')+'</span><div><b style="width:'+w+'%"></b></div><strong>'+fmt(span,project.unit,true)+'</strong><small>'+(pct>0&&pct<0.5?'&lt;1':Math.round(pct))+'%</small></button>'
  }).join('')
  html('#impact','<div class="panehead"><h2>Range contributors</h2><span class="muted">Span · '+project.unit+'</span></div>'+
    (invalid||!rows?'<div class="empty">No contributions to show</div>':'<div class="bars">'+rows+'</div>'))
  if($('.bars'))$('.bars').scrollTop=prevScroll
}
function buttons(){
  disabled('#quickUndo',!draft&&!undoStack.length);disabled('#undo',!draft&&!undoStack.length);disabled('#redo',!!draft||!redoStack.length)
  for(const el of $$('main button[data-do]:not(#undo):not(#redo):not([data-do="discard"]):not([data-do="unify"]):not([data-do="sign"]):not([data-do="help"]),header button[data-do]'))el.disabled=invalid
  $('#compare').classList.toggle('active',project.base>=0)
}
function preview(){
  const a=invalid?assembly():active(),g=calculate(a)
  paintGap(a,g);paintImpact(a,g);showLive()
  drawDiff();buttons()
}
function numfield(k,d,i=''){
  const title=titleCase(k)
  return '<label class="num"><span>'+title+'</span><div><input aria-label="'+title+(i!==''?' for '+esc(d.name)+' · '+esc(d.id):'')+'" inputmode="decimal" autocomplete="off" spellcheck="false" data-n="'+k+'" name="'+k+'" value="'+esc(d[k])+'" required>'+
    (k==='nominal'?'':'<button data-do="sign" type="button" tabindex="-1" class="sign" title="Change sign of '+k+'" aria-label="Change sign of '+k+'">'+ico('sign')+'</button>')+'</div></label>'
}
function unitSelect(d){
  return '<select name="unit" aria-label="Unit for '+esc(d.name)+'"><option>mm</option><option '+(d.unit===UM?'selected':'')+'>µm</option></select>'
}
function direction(d,i){
  return '<div class="seg dir">'+[1,-1].map(v=>'<button type="button" data-do="direction" data-dir="'+v+'" title="'+(v===1?'Add':'Subtract')+' '+esc(d.name)+'" aria-label="'+(v===1?'Add':'Subtract')+' '+esc(d.id)+'" aria-pressed="'+(v===d.direction)+'">'+ico(v===1?'plus':'minus')+'</button>').join('')+'</div>'
}
function draw(){
  $('#name').textContent=assembly().name;$('#aid').textContent=assembly().id
  document.title=assembly().name+' · Stackline'
  const ds=assembly().dimensions
  $('#count').textContent=ds.length
  html('#errors','')
  html('#rows',ds.length?'<div class="row labels"><div>Part / ID</div><div>Direction</div><div>Nominal</div><div>Lower</div><div>Upper</div><div>Unit</div></div>'+
  ds.map((d,i)=>'<div class="row part" data-index="'+i+'">'+
    '<button class="partname plain" title="Edit '+esc(d.name)+' ('+esc(d.id)+')" data-do="edit"><b>'+esc(d.name)+'</b><span>'+esc(d.id)+'</span></button>'+
    direction(d,i)+dataKeys.map(k=>numfield(k,d,i)).join('')+unitSelect(d)+
    '<button class="plain more" data-do="edit" aria-label="Edit or remove '+esc(d.name)+'" title="Edit, move or remove">'+ico('dots')+'</button></div>').join(''):
    '<div class="empty">Your stack is empty.</div>')
  preview()
}
function parseFields(root,d){
  const out={...d}
  for(const k of dataKeys){
    try{out[k]=numeric(root.querySelector('[data-n="'+k+'"]').value,d.unit)}
    catch(e){throw Error(titleCase(k)+' · '+e.message)}
  }
  inspect(out)
  return out
}
function onInline(){
  draft=copy(assembly());invalid=false
  html('#errors','')
  for(const row of $$('.part')){
    const i=Number(row.dataset.index)
    row.classList.remove('invalid')
    row.querySelector('.error')?.remove()
    for(const el of row.querySelectorAll('input')) el.removeAttribute('aria-invalid')
    try{draft.dimensions[i]=parseFields(row,draft.dimensions[i])}
    catch(e){
      invalid=true
      row.classList.add('invalid')
      row.insertAdjacentHTML('beforeend','<div class="error" role="alert">'+esc(e.message)+' <button data-do="discard" class="plain">Discard edit</button></div>')
      for(const el of row.querySelectorAll('input')) el.setAttribute('aria-invalid','true')
    }
  }
  preview()
}
function changed(index,transform){
  const a=copy(assembly())
  transform(a.dimensions,index)
  commit(a)
}
function applyDraft(){
  if(draft&&!invalid)commit(draft,false)
}
function versionOptions(index,current){
  return (current?'<option value="-1" '+(index===-1?'selected':'')+'>Current work</option>':'')+project.versions.map((v,i)=>'<option value="'+i+'" '+(index===i?'selected':'')+'>V'+(i+1)+' · '+esc(v.label)+'</option>').reverse().join('')
}
function detail(d){
  return (d.direction===1?'+ ':'− ')+d.nominal+' ['+d.lower+', '+d.upper+'] '+d.unit
}
function diffParts(a,b){
  const byId=v=>new Map(v.dimensions.map((d,i)=>[d.id,{d,i}]))
  const aa=byId(a),bb=byId(b)
  const all=new Set([...bb.keys(),...aa.keys()])
  const changes=[]
  for(const id of all){
    const old=aa.get(id),now=bb.get(id)
    const o=old?.d,n=now?.d
    let change=''
    if(!old)change='Added · '+esc(detail(n))
    else if(!now)change='Removed · '+esc(detail(o))
    else{
      const notes=[]
      if(o.name!==n.name) notes.push('Renamed from '+esc(o.name))
      if(old.i!==now.i) notes.push('Position '+(old.i+1)+' → '+(now.i+1))
      if(detail(o)!==detail(n)) notes.push(esc(detail(o))+' → '+esc(detail(n)))
      change=notes.join(' · ')
    }
    if(change)changes.push('<div><b>'+esc((n||o).name)+' · '+esc(id)+'</b><span>'+change+'</span></div>')
  }
  if(a.name!==b.name||a.id!==b.id)changes.push('<div>Assembly · '+esc(a.name)+' ('+esc(a.id)+') → '+esc(b.name)+' ('+esc(b.id)+')</div>')
  return changes.length?'<details><summary>'+changes.length+' change'+(changes.length>1?'s':'')+'</summary>'+changes.join('')+'</details>':'<p class="muted">No changes</p>'
}
function drawDiff(){
  const {base,target,unit}=project
  $('#diff').hidden=base<0||invalid
  if($('#diff').hidden)return
  const opened=$('#diff details')?.open
  const a=selected(base),b=selected(target)
  const ga=calculate(a),gb=calculate(b)
  const cell=(v,aa)=>aa.dimensions.length?fmt(v,unit,true):'—'
  html('#diff','<div class="panehead"><h2>Compare versions</h2><button class="plain" data-do="closeCompare" aria-label="Close comparison">'+ico('x')+'</button></div>'+
    '<div class="pair"><label>From<select id="base">'+versionOptions(base,false)+'</select></label><label>To<select id="target">'+versionOptions(target,true)+'</select></label></div>'+
    '<div class="comparetable"><b>Gap · '+unit+'</b><b>From</b><b>To</b><b>Change</b>'+
    metricKeys.concat('span').map(k=>'<span>'+(labels[k]||'Span')+'</span><span>'+cell(ga[k],a)+'</span><span>'+cell(gb[k],b)+'</span><strong>'+(a.dimensions.length&&b.dimensions.length?signed(gb[k]-ga[k]):'—')+'</strong>').join('')+
    '</div>'+diffParts(a,b)+'<button class="link" data-do="restore">'+ico('undo')+'Restore V'+(base+1)+'</button>')
  if(opened&&$('#diff details'))$('#diff details').open=true
}
const modal=$('#modal')
let modalSubmit,modalEdit,backFocus
function close(){
  modal.close()
  if(backFocus?.isConnected)backFocus.focus({preventScroll:true})
}
function dialog(title,body,submit,handler){
  modalSubmit=handler
  html('#modal','<form novalidate><div class="panehead"><h2 id="title">'+esc(title)+'</h2><button type="button" class="plain" data-do="cancel" aria-label="Close">'+ico('x')+'</button></div>'+
    '<div class="content">'+body+'<div id="formError" class="error" role="alert"></div></div>'+
    (submit?'<div class="actions"><button type="button" data-do="cancel">Cancel</button><button type="submit" class="primary">'+submit+'</button></div>':'')+'</form>')
  if(!modal.open){backFocus=document.activeElement;modal.showModal()}
  const auto=$('#modal [autofocus]')
  if(auto){auto.focus();if(auto.select)auto.select()}
  else $('#modal [data-do="cancel"]').focus()
}
function report(message){
  $('#formError').textContent=message
}
function slug(s){
  return s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')
}
function freeId(str,ds){
  const id=slug(str)||'part'
  let temp=id,c=2
  while(ds.some(d=>d.id===temp))temp=id+'-'+c++
  return temp
}
function textFields(a,label){
  return '<div class="pair"><label>'+label+' name<input name="name" value="'+esc(a.name)+'" autocomplete="off" autofocus required></label><label>'+label+' ID<input name="id" autocomplete="off" value="'+esc(a.id)+'" required></label></div>'
}
function trackName(generate){
  const label=$('#modal [name=name]'),id=$('#modal [name=id]')
  let manual=false
  label.addEventListener('input',()=>{if(!manual)id.value=generate(label.value)})
  id.addEventListener('input',()=>{manual=!!id.value})
}
function assemblyEditor(fresh){
  const a=fresh?{name:'',id:'',dimensions:[]}:copy(assembly())
  dialog(fresh?'New assembly':'Edit assembly',textFields(a,'Assembly'),fresh?'Create assembly':'Save changes',data=>{
    const updated=validate({...a,...data})
    if(fresh)newProject(updated)
    else commit(updated)
    close()
  })
  if(fresh)trackName(s=>slug(s)||'assembly')
}
function getEdited(){
  const {d,i}=modalEdit
  const next=parseFields(modal,d)
  next.name=$('#modal [name=name]').value
  next.id=$('#modal [name=id]').value
  const result=copy(assembly())
  result.dimensions[i]=next
  return result
}
function editPreview(){
  if(!$('#editPreview'))return
  try{
    const r=getEdited()
    const {min,max}=calculate(r),u=project.unit
    const d=r.dimensions[modalEdit.i],v=inspect({...d,direction:1})
    html('#editPreview','<span>Part length</span><b>'+fmt(v.min,d.unit,true)+' to '+fmt(v.max,d.unit,true)+' '+d.unit+'</b><span>Gap preview</span><b>'+fmt(min,u,true)+' to '+fmt(max,u,true)+' '+u+'</b>')
    report('')
  }catch(e){html('#editPreview','');report(e.message)}
}
function editor(i,duplicate=false) {
  const ds=assembly().dimensions
  const fresh=i===undefined||duplicate
  const d=i===undefined?{name:'',id:'',unit:MM,direction:1,nominal:0,lower:0,upper:0}:copy(ds[i])
  if(duplicate){d.id=freeId(d.id,ds);d.name+=' copy'}
  modalEdit={d,i:fresh?ds.length:i}
  const extras=fresh?'':'<div class="extras"><button type="button" class="plain" data-do="remove" title="Remove dimension">'+ico('trash')+'Delete</button><button type="button" class="plain" data-do="duplicate">'+ico('copy')+'Duplicate</button><button type="button" data-do="moveup" title="Move up" aria-label="Move dimension up" '+(i===0?'disabled':'')+'>'+ico('arrowup')+'</button><button type="button" data-do="movedown" title="Move down" aria-label="Move dimension down" '+(i===ds.length-1?'disabled':'')+'>'+ico('arrowdown')+'</button></div>'
  dialog(fresh?'Add dimension':'Edit dimension',textFields(d,'Part')+
    '<div class="pair tools"><div><span>Direction</span>'+direction(d)+'</div><label>Unit'+unitSelect(d)+'</label></div>'+
    '<div class="nums">'+dataKeys.map(k=>numfield(k,d)).join('')+'</div>'+
    '<div id="editPreview"></div>'+extras,
    fresh?'Add dimension':'Save changes',()=>{
      const a=getEdited()
      commit(a);close();focusRow(modalEdit.i,false)
    })
  if(i===undefined)trackName(s=>freeId(s,ds))
  editPreview()
}
function projectPicker(){
  const list=db.projects.map((p,i)=>({p,i})).sort((x,y)=>y.p.changed-x.p.changed)
  dialog('Open assembly','<div class="openactions"><button type="button" data-do="import">'+ico('up')+'Import JSON</button><button type="button" data-do="new" class="primary">'+ico('plus')+'New assembly</button></div><h3>Saved on this device</h3>'+
    list.map(({p,i})=>'<button type="button" class="choice" data-do="project" data-index="'+i+'"><div><b>'+esc(p.a.name)+'</b><span>'+esc(p.a.id)+' · '+date(p.changed)+'</span></div>'+(i===db.current?ico('check'):ico('right'))+'</button>').join(''))
}
async function importFile(file) {
  if(!file)return
  let a
  try{a=validate(JSON.parse(await file.text()))}
  catch(e){
    dialog('Could not open file','<p class="error">'+esc(e instanceof SyntaxError?'Invalid JSON. Choose an assembly JSON file.':e.message)+'</p><button data-do="import" type="button">'+ico('up')+'Choose another file</button>')
    return
  }
  if(modal.open)close()
  newProject(a,'As imported')
  notify('Imported '+a.name)
}
function exportsDialog(){
  dialog('Export assembly','<button class="choice" data-do="json" type="button">'+ico('braces')+'<div><b>Download JSON</b><span>Editable assembly in original units</span></div>'+ico('down')+'</button><button class="choice" data-do="csv" type="button" '+(assembly().dimensions.length?'':'disabled')+'>'+ico('grid')+'<div><b>Download CSV</b><span>Original dimensions with spans and gaps in mm</span></div>'+ico('down')+'</button>')
}
function download(type){
  const a=assembly(),text=type==='json'?JSON.stringify(a,null,2):csv(a)
  const blob=new Blob([text],{type:(type==='json'?'application/json':'text/csv')+';charset=utf-8'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob);link.download=(slug(a.id)||'assembly')+'.'+type
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  close()
}
function saveVersion(compareNow=false){
  const name='Version '+(project.versions.length+1)
  dialog('Save version','<label>Version name<input name="label" autocomplete="off" required autofocus value="'+name+'"></label><label class="tick"><input type="checkbox" name="compare" '+(compareNow||project.base<0?'checked':'')+'>Compare to my next edits</label>','Save version',({label,compare})=>{
    if(!label.trim())throw Error('Enter a version name.')
    project.versions.push(version(label,assembly()))
    if(compare){project.base=project.versions.length-1;project.target=-1}
    persist();close();preview();notify('Saved '+label)
  })
}
function versionPicker(){
  if(!project.versions.length){saveVersion(true);return}
  dialog('Compare versions','<div class="pair"><label>From<select name="base">'+versionOptions(project.base===-1?project.versions.length-1:project.base,false)+'</select></label><label>To<select name="target">'+versionOptions(project.target,true)+'</select></label></div>'+
    '<h3>Saved versions</h3>'+project.versions.map((v,i)=>{
      const g=calculate(v.a),u=project.unit
      return '<div class="choice"><div><b>V'+(i+1)+' · '+esc(v.label)+'</b><span>'+date(v.date)+(v.a.dimensions.length?' · '+fmt(g.min,u,true)+' to '+fmt(g.max,u,true)+' '+u:'')+'</span></div><button type="button" data-do="restore" data-index="'+i+'">Restore</button></div>'
    }).reverse().join(''),'Compare',({base,target})=>{
      project.base=+base;project.target=+target;persist();close();preview()
      $('#diff').scrollIntoView({block:'nearest'})
    })
}
function help(){
  dialog('How clearance is calculated','<p>Enter signed lower and upper deviations in each part’s unit. For 10 mm ± 0.05 mm, use 10, −0.05 and 0.05. One millimetre equals 1,000 µm.</p><h3>Worst-case limits</h3><p>Each part can independently reach its shortest or longest length. The minimum gap adds the shortest positive parts and subtracts the longest negative parts. Reverse those choices for the maximum. Nominal uses the drawing values.</p><p>Positive gaps mean clearance. At zero the surfaces touch. Negative gaps mean interference. The diamond marks nominal and the shaded bar shows all possible gaps. The ruler zooms in when the range is far from zero.</p><h3>Range contributors</h3><p>Each span equals upper minus lower. The longest bar marks the largest span. Percentages show each part’s share of the total range. Select a bar to edit its part.</p>')
}
function focusRow(i,input=true){
  const row=$$('.part')[i]
  if(!row)return
  row.scrollIntoView({block:'nearest'})
  row.classList.add('highlight')
  setTimeout(()=>row.classList.remove('highlight'),1600)
  const el=row.querySelector(input?'input':'.partname')
  el.focus({preventScroll:true})
  if(input)el.select()
}
function toggleSign(btn){
  const input=btn.previousElementSibling
  const t=input.value.trim()
  input.value=t.startsWith('-')?t.slice(1):'-'+t.replace(/^\+/,'')
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus()
  input.setSelectionRange(input.value.length,input.value.length)
}
function doAction(btn){
  const kind=btn.dataset.do
  const i=Number(btn.closest('[data-index]')?.dataset.index)
  if(!modal.open&&!['undo','quickUndo','redo','discard','sign'].includes(kind))applyDraft()
  switch(kind){
    case 'open':projectPicker();break
    case 'new':assemblyEditor(true);break
    case 'rename':assemblyEditor(false);break
    case 'project':close();switchTo(i);break
    case 'import':$('#file').click();break
    case 'export':exportsDialog();break
    case 'csv': case 'json':download(kind);break
    case 'top':window.scrollTo(0,0);break
    case 'quickUndo':case 'undo':historyStep(true);break
    case 'redo':historyStep(false);break
    case 'save':saveVersion();break
    case 'compare':versionPicker();break
    case 'closeCompare':project.base=-1;project.target=-1;persist();preview();$('#compare').focus();break
    case 'restore':{
      const v=project.versions[Number.isNaN(i)?project.base:i]
      if(modal.open)close()
      project.target=-1
      commit(copy(v.a));notify('Restored '+v.label+' · Undo available')
      break
    }
    case 'cancel':close();break
    case 'unify':
      project.unit=btn.dataset.u;persist();preview()
      $('#gap [aria-pressed=true]').focus({preventScroll:true})
      break
    case 'sign':toggleSign(btn);break
    case 'discard':draft=null;invalid=false;draw();focusRow(i);break
    case 'jump':focusRow(i);break
    case 'add':editor();break
    case 'edit':editor(i);break
    case 'duplicate':editor(modalEdit.i,true);break
    case 'remove':
      changed(modalEdit.i,(ds,j)=>ds.splice(j,1)); close();notify('Removed dimension · Undo available');$('#undo').focus({preventScroll:true});break
    case 'moveup':case 'movedown':{
      const from=modalEdit.i,to=from+(kind==='moveup'?-1:1)
      const a=getEdited()
      a.dimensions.splice(to,0,a.dimensions.splice(from,1)[0])
      commit(a);close();focusRow(to,false)
      break
    }
    case 'direction':
      if(modal.open){
        modalEdit.d.direction=Number(btn.dataset.dir)
        for(const b of $$('#modal .dir button'))b.setAttribute('aria-pressed',String(btn===b))
        editPreview()
      }else{
        changed(i,(ds,j)=>ds[j].direction=Number(btn.dataset.dir))
        $$('.part')[i].querySelector('[aria-pressed=true]').focus({preventScroll:true})
      }
      break
    case 'help':help();break
  }
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]')
  if(!btn||btn.disabled)return
  e.preventDefault()
  try{doAction(btn)}catch(err){if(modal.open)report(err.message);else notify(err.message)}
})
document.addEventListener('pointerdown',e=>{if(e.target.closest('.sign'))e.preventDefault()})
modal.addEventListener('submit',e=>{
  e.preventDefault()
  try{if(modalSubmit)modalSubmit(Object.fromEntries(new FormData(e.target)))}catch(err){report(err.message)}
})
modal.addEventListener('input',e=>{if(e.target.matches('input'))editPreview()})
$('#rows').addEventListener('input',e=>{if(e.target.matches('input[data-n]'))onInline()})
$('#rows').addEventListener('focusout',e=>{
  if(e.target.matches('input[data-n]')){
    const row=e.target.closest('.part')
    if(!row||!row.isConnected)return
    applyDraft()
    if(!invalid)e.target.value=assembly().dimensions[+row.dataset.index][e.target.dataset.n]
  }
})
$('#file').addEventListener('change',e=>{
  const file=e.target.files[0]
  e.target.value=''
  importFile(file)
})
document.addEventListener('change',e=>{
  const el=e.target
  if(el.matches('select[name=unit]')){
    if(modal.open){
      try{
        modalEdit.d=changeUnit(parseFields(modal,modalEdit.d),el.value)
        for(const k of dataKeys)$('#modal [data-n="'+k+'"]').value=modalEdit.d[k]
        editPreview()
      }catch(err){el.value=modalEdit.d.unit;report(err.message)}
    }else{
      const i=Number(el.closest('.part').dataset.index)
      if(invalid){el.value=assembly().dimensions[i].unit;return}
      try{
        changed(i,(ds,j)=>ds[j]=changeUnit(ds[j],el.value))
        $$('.part')[i].querySelector('select').focus({preventScroll:true})
      }catch(err){el.value=assembly().dimensions[i].unit;notify(err.message)}
    }
  }
  if(el.matches('#base,#target')){
    project[el.id]=+el.value;persist();drawDiff();$('#'+el.id).focus({preventScroll:true})
  }
})
document.addEventListener('keydown',e=>{
  if(modal.open)return
  const field=e.target.closest('#rows [data-n]')
  if(e.key==='Escape'&&draft){
    const row=field?.closest('.part')
    const index=Number(row?.dataset.index)
    draft=null;invalid=false;draw()
    if(!Number.isNaN(index))focusRow(index)
  }
  if(e.key==='Enter'&&field){
    e.preventDefault()
    if(!invalid)field.blur()
  }
  if(e.ctrlKey||e.metaKey){
    const key=e.key.toLowerCase()
    if(key==='s'&&!invalid){e.preventDefault();applyDraft();saveVersion()}
    if(key==='z'||key==='y'){
      e.preventDefault()
      historyStep(key==='z'&&!e.shiftKey)
    }
  }
})
window.addEventListener('pagehide',applyDraft)
document.addEventListener('visibilitychange',()=>{if(document.hidden)applyDraft()})
persist();draw()

function showLive(){
  $('#live').hidden=$('#gap').getBoundingClientRect().bottom>24
}
window.addEventListener('scroll',showLive,{passive:true})
window.addEventListener('resize',showLive)
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register('./offline.js').catch(()=>notify('Offline reload unavailable. Keep the site files together.'))
}
