(function cueDesk(){
  'use strict'
  const $=id=>document.getElementById(id)
  const escape=text=>String(text).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s])
  const icon=id=>`<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`
  const label=c=>`${c.department} ${c.number}`
  const tag=c=>`<span class="tag ${c.department}">${icon(c.department)}${escape(label(c))}</span>`
  const scene=c=>c.scene==='Bows'?'Bows':`Scene ${c.scene}`
  const pad=n=>String(n).padStart(2,'0')
  const fields=['id','scene','department','number','trigger','action','note']
  const editable=['trigger','action','note']
  const storageKey='call-desk:'+location.pathname.replace(/index\.html$/,'')
  const phone=matchMedia('(max-width:900px)')
  const search=$('search'), rows=$('rows'), editor=$('editor'), transfer=$('transfer')
  let show, editingId, returnTo, sheetOpen=false

  // The show uses IDs for every position and every call, even across repeated calls.
  function readShow(source){
    const data=JSON.parse(source)
    const validString=value=>typeof value==='string'
    const invalid=()=>{throw new Error('Invalid show')}
    if(!validString(data.show.title)||!Array.isArray(data.cues)||!data.cues.length)invalid()
    const ids=new Set()
    for(const c of data.cues){
      if(!fields.every(f=>validString(c[f]))||!c.id||ids.has(c.id)||!['LX','SND','FLY'].includes(c.department))invalid()
      ids.add(c.id)
    }
    const position=id=>id===null||ids.has(id)
    if(!position(data.nextCueId)||!Array.isArray(data.calledCueIds)||data.calledCueIds.some(id=>!ids.has(id)))invalid()
    if(!Array.isArray(data.history)||('redo' in data&&!Array.isArray(data.redo)))invalid()
    for(const op of [...data.history,...data.redo||[]]){
      if(!ids.has(op.id)||!['call','jump','edit','move','revise'].includes(op.type))invalid()
      for(const side of [op.before,op.after]){
        if(!side||typeof side!=='object')invalid()
        if('next' in side&&!position(side.next))invalid()
        if('index' in side&&(!Number.isInteger(side.index)||side.index<0||side.index>=data.cues.length))invalid()
        for(const field of editable)if(field in side&&!validString(side[field]))invalid()
      }
    }
    return data
  }
  function store(data,where){
    const failed=where?where.querySelector('.error'):$('warning')
    try{localStorage.setItem(storageKey,JSON.stringify(data))}
    catch{
      failed.textContent=where===editor?'Storage full or unavailable. Free space and save again.':where===transfer?'Storage unavailable. Free space and reopen the file.':'Local save failed. Free space and retry the action.'
      failed.hidden=false
      $('saved').hidden=true
      return false
    }
    failed.hidden=true
    $('saved').hidden=false
    $('warning').hidden=true
    show=data
    return true
  }
  show=readShow($('original').textContent)
  try{
    const current=localStorage.getItem(storageKey)
    if(current)show=readShow(current)
    else store(show)
  }catch{
    $('saved').hidden=true
    $('warning').hidden=false
    $('warning').textContent='Could not read local copy. Open a show JSON to resume.'
  }
  const byId=id=>show.cues.find(c=>c.id===id)
  const at=id=>show.cues.findIndex(c=>c.id===id)
  const isCalled=id=>show.calledCueIds.includes(id)
  const current=()=>byId(show.nextCueId)
  const announce=text=>{$('live').textContent=text}
  function describe(op){
    const action={call:'Call',jump:'Select',edit:'Edit',move:'Move',revise:'Edit & move'}[op.type]
    return action+' '+label(byId(op.id))
  }
  function apply(data,id,values){
    const cue=data.cues.find(c=>c.id===id)
    if('next' in values)data.nextCueId=values.next
    if('called' in values){
      if(!values.called)data.calledCueIds=data.calledCueIds.filter(v=>v!==id)
      else if(!data.calledCueIds.includes(id))data.calledCueIds.push(id)
    }
    if('index' in values){
      data.cues.splice(data.cues.indexOf(cue),1)
      data.cues.splice(values.index,0,cue)
    }
    for(const key of editable)if(key in values)cue[key]=values[key]
  }
  function commit(op){
    const data=structuredClone(show)
    apply(data,op.id,op.after)
    data.history.push(op)
    delete data.redo
    return store(data,editor.open?editor:null)
  }
  function playback(redo=false){
    const data=structuredClone(show)
    const op=redo?data.redo?.pop():data.history.pop()
    if(!op)return
    if(redo)data.history.push(op)
    else (data.redo??=[]).push(op)
    if(!data.redo?.length)delete data.redo
    apply(data,op.id,redo?op.after:op.before)
    if(!store(data))return
    const changedPosition='next' in op.after
    const target=changedPosition?show.nextCueId:op.id
    redraw(target,changedPosition||target===show.nextCueId)
    announce(`${redo?'Redid':'Undid'} ${describe(op)}. ${status()}`)
    const focused=redo?$('redo'):$('undo')
    if(focused.disabled||focused.hidden)focusDesk()
  }
  function status(){
    const c=current()
    return c?`Next ${label(c)}. ${c.trigger}. ${c.action}.`:'End of cue sheet.'
  }
  function go(){
    const c=current()
    if(!c)return
    const {id}=c
    const op={id,type:'call',before:{next:id,called:isCalled(id)},after:{next:show.cues[at(id)+1]?.id??null,called:true}}
    if(!commit(op))return
    redraw(show.nextCueId??id,true)
    announce(`${label(c)} called. ${status()}`)
    focusDesk()
  }
  function selectCue(id){
    if(id!==show.nextCueId&&!commit({type:'jump',id,before:{next:show.nextCueId},after:{next:id}}))return
    toggleSheet(false)
    redraw(id,true)
    announce(status())
    focusDesk()
  }
  function focusDesk(){
    ;(current()?$('go'):$('undo').disabled?$('call'):$('undo')).focus({preventScroll:true})
  }
  function art(dept){
    let drawing
    if(dept==='LX'){
      drawing=`<defs>
      <linearGradient id="ray" x1="1" y1=".25" x2=".05" y2=".72"><stop stop-color="#ffce75" stop-opacity=".5"/><stop offset=".65" stop-color="#ffbd59" stop-opacity=".09"/><stop offset="1" stop-color="#ffbd59" stop-opacity="0"/></linearGradient>
      <radialGradient id="pool"><stop stop-color="#ffdb92" stop-opacity=".3"/><stop offset="1" stop-color="#ffc268" stop-opacity="0"/></radialGradient></defs>
      <path d="M223 51L0 77L0 174H122L251 93Z" fill="url(#ray)"/>
      <ellipse cx="216" cy="88" rx="64" ry="63" fill="url(#pool)"/>
      <g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
      <path opacity=".35" d="M213 9H340M213 15H340M232 9V15M326 9V15"/>
      <path d="M265 9V3H282V20H265V15M274 21V29M250 48V28H298V44"/>
      <g transform="translate(272 65) rotate(-26)">
      <path fill="#252828" d="M-46-24H25L39-13V13L25 24H-46Z"/>
      <path d="M23-24V24M-32-24V24M-20-24V24M-37-24V24"/>
      <path fill="#352f27" d="M-46-22L-68-35L-63-5L-46-2ZM-46 22L-68 35L-63 5L-46 2Z"/>
      <path d="M-47-19V19" stroke="#ffe7b1" stroke-width="4"/>
      <path opacity=".8" stroke-width="3" d="M-12-16H11M-12-10H11M-12 10H11M-12 16H11"/>
      <circle r="5"/><circle r="1.5" fill="currentColor"/>
      </g>
      <path d="M274 29V65" stroke-width="4"/><circle cx="274" cy="65" r="6" fill="#282721"/>
      <path opacity=".6" d="M313 46Q328 48 324 30T339 12M186 80L85 105M204 102L123 153"/>
      </g>
      <g fill="currentColor" opacity=".68">${Array.from({length:20},(_,i)=>`<circle cx="${101+i*31%101}" cy="${84+i*43%42}" r="${i%2?.7:1.2}"/>`).join('')}</g>`
    }else if(dept==='SND'){
      drawing=`<g fill="none" stroke="currentColor"><path opacity=".16" d="M50 30H360M50 60H360M50 90H360M50 120H360M50 150H360"/>
      <path d="M30 90H360" opacity=".58"/><g stroke-width="3.7" stroke-linecap="round">${Array.from({length:54},(_,i)=>{
        const amp=Math.round((Math.exp(-((i-28)**2)/36)*74+Math.exp(-((i-12)**2)/20)*26+Math.exp(-((i-42)**2)/24)*55+4)*(.54+.46*Math.abs(Math.cos(i*3.71))))
        return `<path d="M${38+i*6} ${90-amp}v${2*amp}" opacity="${.15+Math.min(1,i/24)*.8}"/>`
      }).join('')}</g></g>`
    }else{
      drawing=`<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
      <path opacity=".4" d="M86 7H360M86 13H360M166 7V13M286 7V13"/>
      <path d="M172 7V22M310 7V22M162 88V31A10 10 0 0 1 182 31V88M300 88V31A10 10 0 0 1 320 31V88"/>
      <circle cx="172" cy="31" r="6"/><circle cx="310" cy="31" r="6"/>
      <path fill="#3d3032" d="M126 88H355V98H126Z"/>
      <path d="M146 98V160H336V98" fill="#462f33"/>
      ${Array.from({length:12},(_,i)=>`<path opacity=".55" d="M${153+i*15} 98l-3 62h6Z" fill="currentColor"/>`).join('')}
      <path d="M227 54L241 40L255 54M241 40V74M100 80V120M86 106L100 120L114 106" stroke-width="3"/></g>`
    }
    return `<svg aria-hidden="true" class="art" viewBox="0 0 360 180" preserveAspectRatio="xMaxYMid meet">${drawing}</svg>`
  }
  
function drawCall(){
    const c=current()
    if(!c){
      $('call').innerHTML=`<div class="end">${icon('tick')}<h2>End of cue sheet</h2><p>${show.calledCueIds.length} of ${show.cues.length} cues called.</p><button class="soft" id="findCue">Choose next cue</button></div>`
      $('findCue').onclick=()=>{toggleSheet(true);search.focus()}
      return
    }
    const position=at(c.id)
    const next=show.cues[position+1]
    const pinned=`<div class="stand">
      <div class="standTop">
        <span class="mark">${icon('play')}Next</span><span>${escape(scene(c))}</span><span class="place">#${pad(position+1)}</span>
        ${isCalled(c.id)?`<span class="called">${icon('check')}Called</span>`:''}
        <button class="edit soft" data-edit="${escape(c.id)}" aria-label="Edit or move ${escape(label(c))}">${icon('pencil')}<span>Edit<span class="moveHint"> or move</span></span></button>
      </div>
      <div class="cue ${c.department} ${label(c).length>7?'long wide':label(c).length>5?'long':label(c).length>4?'medium':''}">${art(c.department)}
        <h2>${c.department} <span class="id">${escape(c.number)}</span></h2>
      </div>
      <div class="read">
        <div><div class="label">Trigger</div><p class="trigger">${escape(c.trigger)}</p></div>
        <div><div class="label">Action</div><p class="action">${escape(c.action)}</p></div>
        ${c.note?`<div class="notes">${icon('note')}<span>${escape(c.note)}</span></div>`:''}
      </div>
    </div>`
    const following=next?`<div class="follow">
      <div class="label">Following${c.scene!==next.scene?`<span>${escape(scene(next))}</span>`:''}</div>
      <div class="followRow">${tag(next)}<div class="followText">${escape(next.trigger)}<small>${escape(next.action)}</small></div>
      <button class="icon" data-edit="${escape(next.id)}" title="Edit or move following cue" aria-label="Edit following cue ${escape(label(next))}">${icon('pencil')}</button></div>
    </div>`:'<div class="follow"><div class="label">Last cue in the sheet</div></div>'
    $('call').innerHTML=pinned+following
  }
  function drawKeys(){
    const op=show.history.at(-1),redo=show.redo?.at(-1)
    $('total').textContent=`${show.calledCueIds.length} / ${show.cues.length} called`
    $('strip').innerHTML=show.cues.map((c,i)=>`<i class="${i&&show.cues[i-1].scene!==c.scene?'scene ':''}${isCalled(c.id)?'done ':''}${show.nextCueId===c.id?'here':''}"></i>`).join('')
    $('go').disabled=!current()
    $('goTarget').textContent=current()?` Call ${label(current())}`:''
    $('undo').disabled=!op
    $('undo').querySelector('small').textContent=op?describe(op):''
    $('undo').title=op?`Undo ${describe(op)} (Ctrl+Z)`:'Undo'
    $('redo').hidden=!redo
    $('redo').title=redo?`Redo ${describe(redo)} (Ctrl+Shift+Z)`:'Redo'
    $('redo').setAttribute('aria-label',$('redo').title)
  }
  function drawRows(){
    const terms=search.value.trim().toLowerCase().split(/\s+/)
    $('clear').hidden=!search.value
    let group='',html='',count=0
    for(const [index,c] of show.cues.entries()){
      const haystack=[...fields.slice(1).map(f=>c[f]),scene(c)].join(' ').toLowerCase()
      if(!terms.every(term=>haystack.includes(term)||(term.includes('-')&&c.id.toLowerCase().includes(term))))continue
      if(c.scene!==group||!count){
        if(count)html+='</ol>'
        group=c.scene
        html+=`<h3 class="sceneHeading">${escape(scene(c))}</h3><ol class="group" aria-label="${escape(scene(c))}">`
      }
      count++
      const id=escape(c.id),name=escape(label(c)),ready=show.nextCueId===c.id,called=isCalled(c.id)
      html+=`<li class="row${ready?' current':''}" data-row="${id}">
        <button class="choose" data-next="${id}" ${ready?'aria-current="step"':''}>
        <span class="index">${pad(index+1)}${called?`<span title="Called">${icon('check')}</span>`:''}</span>
        ${tag(c)}
        <span class="words">${escape(c.trigger)}<small>${escape(c.action)}</small></span>
        <span class="indicator">${ready?icon('play')+'Next':'Set next'}</span><span class="sr">${id}${called?', called':''}</span>
        </button>
        <button class="icon" data-edit="${id}" title="Edit or move ${name}" aria-label="Edit or move ${name}, ${id}">${icon('pencil')}</button>
      </li>`
    }
    $('count').textContent=terms[0]?`${count}/${show.cues.length}`:String(count)
    rows.innerHTML=count?html+'</ol>':'<div class="none">No matching cues<button class="soft" id="reset">Clear search</button></div>'
  }
  function locate(id,center=false){
    const row=Array.from(rows.querySelectorAll('.row')).find(el=>el.dataset.row===id)
    if(!row||!rows.clientHeight)return
    const top=row.offsetTop, height=row.offsetHeight
    if(center||top<rows.scrollTop||top+height>rows.scrollTop+rows.clientHeight)
      rows.scrollTop=top-(rows.clientHeight-height)*(center?.5:.28)
  }
  function redraw(target,reset){
    $('title').textContent=show.show.title
    $('revision').textContent=show.show.revision||''
    document.title=show.show.title+' · Cue desk'
    drawCall()
    drawKeys()
    drawRows()
    if(reset)$('call').scrollTop=0
    if(target)locate(target)
  }
  function toggleSheet(visible){
    sheetOpen=visible
    document.body.classList.toggle('listing',visible)
    $('switch').innerHTML=visible?icon('play')+'Desk':icon('list')+'Sheet'
    $('switch').setAttribute('aria-expanded',String(visible))
    if(visible&&phone.matches&&show.nextCueId)locate(show.nextCueId)
  }
  $('switch').onclick=()=>toggleSheet(!sheetOpen)
  $('go').onclick=go
  $('undo').onclick=()=>playback(false)
  $('redo').onclick=()=>playback(true)
  $('locate').onclick=()=>{
    search.value=''
    drawRows()
    locate(show.nextCueId??show.cues.at(-1).id,true)
  }
  function clearSearch(){
    search.value=''
    drawRows()
    locate(show.nextCueId)
    search.focus()
  }
  $('clear').onclick=clearSearch
  search.oninput=()=>{drawRows();rows.scrollTop=0}
  search.onkeydown=e=>{
    if(e.key==='Escape'){
      e.preventDefault()
      if(search.value)clearSearch()
      else search.blur()
    }
    if(e.key==='Enter'&&!e.isComposing)rows.querySelector('.choose')?.focus()
  }
  $('call').addEventListener('click',handleCue)
  rows.addEventListener('click',handleCue)
  function handleCue(event){
    const btn=event.target.closest('button')
    if(!btn)return
    if(btn.dataset.edit)openEdit(btn)
    else if(btn.dataset.next)selectCue(btn.dataset.next)
    else if(btn.id==='reset')clearSearch()
  }
  function openEdit(btn){
    editingId=btn.dataset.edit
    returnTo=btn.closest('#rows')?rows:$('call')
    const c=byId(editingId)
    $('editHeading').innerHTML=`Edit <span class="${c.department}">${escape(label(c))}</span>`
    $('editRef').textContent=`${scene(c)} · ${c.id} · #${pad(at(c.id)+1)}`
    for(const key of editable)$(key==='note'?'noteText':key).value=c[key]
    const others=show.cues.filter(v=>v.id!==c.id)
    $('position').replaceChildren(...show.cues.map((_,i)=>new Option(`${pad(i+1)} · ${i?'After '+label(others[i-1]):'First cue'}`,String(i+1))))
    $('position').selectedIndex=at(c.id)
    step(0)
    editor.querySelector('.error').hidden=true
    editor.showModal()
    editor.querySelector('.formBody').scrollTop=0
  }
  function step(amount){
    const select=$('position')
    select.selectedIndex+=amount
    $('earlier').disabled=select.selectedIndex===0
    $('later').disabled=select.selectedIndex===show.cues.length-1
  }
  $('earlier').onclick=()=>step(-1)
  $('later').onclick=()=>step(1)
  $('position').onchange=()=>step(0)
  $('cancel').onclick=editor.querySelector('.close').onclick=()=>editor.close()
  $('form').onsubmit=event=>{
    event.preventDefault()
    const c=byId(editingId),before={},after={}
    for(const key of editable){
      const value=$(key==='note'?'noteText':key).value
      if(value!==c[key]){before[key]=c[key];after[key]=value}
    }
    const edited=Object.keys(after).length>0
    const destination=$('position').selectedIndex
    const moved=destination!==at(c.id)
    if(!edited&&!moved){editor.close();return}
    if(moved){before.index=at(c.id);after.index=destination}
    const op={type:moved?(edited?'revise':'move'):'edit',id:c.id,before,after}
    if(!commit(op))return
    editor.close()
    redraw(c.id,c.id===show.nextCueId)
    const focus=Array.from(returnTo.querySelectorAll('[data-edit]')).find(el=>el.dataset.edit===editingId)
    ;(focus??(returnTo===rows?search:$('go'))).focus({preventScroll:true})
    announce(`${label(c)} saved at position ${destination+1}.`)
  }
  $('files').onclick=()=>{
    $('summary').textContent=`${show.show.title} · ${show.show.revision} · ${show.cues.length} cues`
    transfer.querySelector('.error').hidden=true
    transfer.showModal()
  }
  transfer.querySelector('.close').onclick=()=>transfer.close()
  function download(type,content){
    const url=URL.createObjectURL(new Blob([content],{type:(type==='csv'?'text/csv':'application/json')+';charset=utf-8'}))
    const link=document.createElement('a')
    link.href=url
    link.download=show.show.title.replace(/[^\p{L}\p{N}_-]+/gu,'-')+'.'+type
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    transfer.close()
  }
  $('json').onclick=()=>download('json',JSON.stringify(show,null,2)+'\n')
  $('csv').onclick=()=>{
    const quote=value=>'"'+value.replaceAll('"','""')+'"'
    const lines=show.cues.map(c=>fields.map(key=>quote(c[key])).join(','))
    download('csv',[fields.join(','),...lines].join('\r\n')+'\r\n')
  }
  $('openFile').onclick=()=>$('upload').click()
  $('upload').onchange=async()=>{
    const file=$('upload').files[0]
    if(!file)return
    $('upload').value=''
    let data
    try{data=readShow(await file.text())}
    catch{
      const error=transfer.querySelector('.error')
      error.hidden=false
      error.textContent='Choose a valid show JSON. Your current show is unchanged.'
      return
    }
    if(!transfer.open||!store(data,transfer))return
    transfer.close()
    search.value=''
    rows.scrollTop=0
    toggleSheet(false)
    redraw(show.nextCueId,true)
    focusDesk()
    announce('Show opened. '+status())
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.isComposing||editor.open||transfer.open||e.target.closest('textarea,input,select,[contenteditable]'))return
    const key=e.key.toLowerCase()
    if(e.metaKey||e.ctrlKey){
      if(key==='z'||key==='y'){
        e.preventDefault()
        if(!e.repeat)playback(key==='y'||e.shiftKey)
      }
      return
    }
    if(e.shiftKey&&key!=='g')return
    if(key==='/'){
      e.preventDefault()
      if(phone.matches)toggleSheet(true)
      search.focus()
      search.select()
    }
    if(phone.matches&&sheetOpen)return
    if(key==='g'||key===' '&&(e.target===document.body||e.target===$('go'))){
      e.preventDefault()
      if(!e.repeat)go()
    }
  })
  toggleSheet(false)
  redraw(show.nextCueId,true)
})()
