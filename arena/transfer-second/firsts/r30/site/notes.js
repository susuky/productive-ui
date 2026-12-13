'use strict'

function createNotebook({editor, engineEl, formatEl, rawEl, renderGraph, vizPromise, downloadBtn, show_error, toggleBtn, reviewer}) {
  const $ = id => document.getElementById(id)
  const root = document.documentElement
  const phone = matchMedia('(max-width: 760px)')
  const localKey = 'GraphvizOnline:workspace:' + location.pathname
  let graph = null, nodes = new Map(), edges = [], notes = new Map(), drafts = new Map()
  let selected = null, direction = 'both', filterNotes = false, editIndex = null
  let camera, view = null, svg = null, dot = null, toastTimer, pending = null, initial = true
  let touchDown = null, lastEngine, valid = false, booting = true
  const elem = (tag, text, cls) => {
    const el = document.createElement(tag)
    if (text != null) el.textContent = text
    if (cls) el.className = cls
    return el
  }
  function message(text) {
    $('toast').textContent = text
    clearTimeout(toastTimer)
    toastTimer = setTimeout(()=>$('toast').textContent='',3000)
  }
  function parse(viz, source, engine) {
    const data = viz.render(source, {format:'json0',engine})
    if (data.status !== 'success') throw data.errors[0] || Error('Cannot read graph')
    return JSON.parse(data.output)
  }
  function snapshot() {
    return {version:1, dot:editor.getValue(), engine:engineEl.value, format:formatEl.value, raw:rawEl.checked,
      selected, direction, depth:$('depth').value, notes:Object.fromEntries(notes), drafts:Object.fromEntries(drafts),
      view:position(), cursor:editor.getCursorPosition(), scroll:editor.session.getScrollTop(),
      editorVisible:!root.classList.contains('editor-collapsed'), filterNotes, search:$('search').value}
  }
  function persist() {
    if (booting || !valid || editor.getValue()!==dot) return
    const state=snapshot()
    try { localStorage.setItem(localKey,JSON.stringify(state)) }
    catch { $('status').textContent='Save a workspace file' }
  }
  function updateURL(historic) {
    const url=new URL(location.href)
    const source=editor.getValue()
    for(const key of ['url','raw','compressed','workspace']) url.searchParams.delete(key)
    url.searchParams.set('engine',engineEl.value)
    if (formatEl.value!=='svg') url.searchParams.set('format',formatEl.value)
    else url.searchParams.delete('format')
    url.search=url.searchParams.toString().replaceAll('%2C',',')
    url.hash=encodeURIComponent(source)
    const method = initial || historic || location.href===url.href ? 'replaceState' : 'pushState'
    history[method]({content:encodeURIComponent(source),engine:engineEl.value,format:formatEl.value},'',url)
    initial=false
  }
  window.onpopstate = event=>{
    if (!event.state?.content) { location.reload(); return }
    engineEl.value=event.state.engine
    formatEl.value=event.state.format||'svg'
    editor.setValue(decodeURIComponent(event.state.content),-1)
    renderGraph({historic:true})
  }
  function visibleEditor(visible) {
    root.classList.toggle('editor-collapsed',!visible)
    toggleBtn.setAttribute('aria-pressed',String(visible))
    toggleBtn.querySelector('span').textContent=phone.matches && visible?'Graph':'Editor'
    editor.resize(true)
  }
  toggleBtn.onclick=()=>{
    visibleEditor(root.classList.contains('editor-collapsed'))
    persist()
  }
  phone.addEventListener('change',()=>visibleEditor(!phone.matches && !root.classList.contains('hide-editor-toggle')))
  new ResizeObserver(()=>{ editor.resize(true); resize() }).observe(reviewer)
  window.addEventListener('pagehide',persist)
  function useState(state) {
    booting=true
    valid=false
    unmount()
    view=state.view || null
    dot=state.dot
    engineEl.value=lastEngine=state.engine
    formatEl.value=state.format || 'svg'
    rawEl.checked=!!state.raw
    direction=state.direction || 'both'
    $('depth').value=state.depth || '1'
    selected=state.selected ?? null
    filterNotes=!!state.filterNotes
    $('search').value=state.search || ''
    notes=new Map(Object.entries(state.notes || {}))
    drafts=new Map(Object.entries(state.drafts || {}))
    visibleEditor(!phone.matches && state.editorVisible!==false && !new URLSearchParams(location.search).has('presentation'))
    editor.setValue(state.dot,-1)
    if(state.cursor) editor.moveCursorToPosition(state.cursor)
    editor.session.setScrollTop(state.scroll || 0)
    renderGraph()
  }
  function validate(state, viz) {
    if(!state || state.version!==1 || typeof state.dot!=='string' ||
      engineEl.options.indexOf(state.engine)<0 || formatEl.options.indexOf(state.format)<0 ||
      !state.notes || typeof state.notes!=='object' || Array.isArray(state.notes) ||
      Object.values(state.notes).some(items=>!Array.isArray(items)||items.some(item=>typeof item!=='string')) ||
      (state.selected!=null && typeof state.selected!=='string') ||
      (state.view && (!['x','y','zoom'].every(k=>Number.isFinite(state.view[k])) || state.view.zoom<=0)) ||
      (state.cursor && !['row','column'].every(k=>Number.isInteger(state.cursor[k]))) ||
      (state.drafts && Object.values(state.drafts).some(d=>typeof d!=='string')) ||
      (state.direction && !['both','incoming','outgoing'].includes(state.direction)) ||
      (state.depth && !['1','2','all'].includes(state.depth))) throw Error('Choose a Graphviz workspace exported from Share.')
    parse(viz,state.dot,state.engine)
    return state
  }
  async function start(params) {
    visibleEditor(!phone.matches && !params.has('presentation'))
    try {
      let source = null
      if(params.has('workspace')) {
        const packed=LZString.decompressFromEncodedURIComponent(params.get('workspace'))
        const state=validate(JSON.parse(packed),await vizPromise)
        useState(state)
        return
      }
      if(params.has('raw')) source=params.get('raw')
      else if(params.has('compressed')) source=LZString.decompressFromEncodedURIComponent(params.get('compressed'))
      else if(params.has('url')){
        const res=await fetch(params.get('url'))
        if(!res.ok) throw Error(await res.text()||'Could not load DOT')
        source=await res.text()
      } else if(location.hash.length>1) source=decodeURIComponent(location.hash.slice(1))
      if(!params.has('presentation') && !['url','raw','compressed'].some(k=>params.has(k))) {
        let saved
        try { saved=JSON.parse(localStorage.getItem(localKey)) } catch {}
        if(saved && (source===null || source===saved.dot)){
          if (params.has('engine')) saved.engine=engineEl.value
          if (params.has('format')) saved.format=formatEl.value
          useState(saved)
          return
        }
      }
      if(source!==null) editor.setValue(source,-1)
      renderGraph()
    }catch(err){show_error(err)}
  }
  function error() {
    valid=false
    $('view-tools').hidden=true
    $('inspector').inert=true
    $('inspector').classList.add('stale')
    $('export').disabled=true
    $('share').disabled=true
    if(phone.matches && !root.classList.contains('hide-editor-toggle')) visibleEditor(true)
    $('status').textContent=$('error').textContent || 'Check DOT'
  }
  function unmount() {
    if(camera){
      view=position()
      camera.destroy()
      camera=null
    }
    svg=null
  }
  function mount(data, element) {
    graph=data
    svg=element
    valid=true
    $('inspector').inert=false
    $('inspector').classList.remove('stale')
    $('export').disabled=false
    $('share').disabled=false
    $('view-tools').hidden=!svg
    $('filename').textContent=(graph.name||'graph')+'.dot'
    if(dot!==editor.getValue() || lastEngine!==engineEl.value) view=null
    dot=editor.getValue()
    lastEngine=engineEl.value
    const objects=data.objects || []
    const count=data._subgraph_cnt || 0
    nodes=new Map(objects.slice(count).map(obj=>[obj.name,{
      id:obj.name, label:!obj.label || obj.label==='\\N'?obj.name:obj.label,
      incoming:[], outgoing:[]
    }]))
    for(const cluster of objects.slice(0,count)) {
      if(!cluster.name.startsWith('cluster')) continue
      for(const index of cluster.nodes || []){
        const node=nodes.get(objects[index]?.name)
        if(node) node.group=cluster.label || cluster.name
      }
    }
    edges=[]
    const byTitle=new Map()
    for(const edge of data.edges || []) {
      const from=nodes.get(objects[edge.tail]?.name), to=nodes.get(objects[edge.head]?.name)
      if (!from || !to) continue
      const link={from,to,label:edge.label || ''}
      edges.push(link)
      from.outgoing.push([to,link])
      to.incoming.push([from,link])
      if(!data.directed){
        to.outgoing.push([from,link])
        from.incoming.push([to,link])
      }
      const name=from.id+(edge.tailport?':'+edge.tailport:'')+(data.directed?'->':'--')+to.id+(edge.headport?':'+edge.headport:'')
      if(!byTitle.has(name)) byTitle.set(name,[])
      byTitle.get(name).push(link)
    }
    if(selected!==null && !nodes.has(selected) && !notes.has(selected) && !drafts.has(selected)) selected=null
    draw()
    if(svg) {
      for (const nodeEl of svg.querySelectorAll('g.node')) {
        const node=nodes.get(nodeEl.querySelector('title')?.textContent)
        if(!node) continue
        node.el=nodeEl
        nodeEl.dataset.nodeId=node.id
        nodeEl.setAttribute('tabindex','0')
        nodeEl.setAttribute('role','button')
        nodeEl.setAttribute('aria-label',node.label+' · '+node.id)
        nodeEl.addEventListener('pointerdown',e=>{touchDown=[e.clientX,e.clientY]})
        nodeEl.addEventListener('click',e=>{
          if(touchDown && Math.hypot(e.clientX-touchDown[0],e.clientY-touchDown[1])>7) return
          choose(node.id)
        })
        nodeEl.addEventListener('keydown',e=>{
          if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(node.id)}
        })
      }
      for(const el of svg.querySelectorAll('g.edge')) {
        const edge=byTitle.get(el.querySelector('title')?.textContent)?.shift()
        if(edge) edge.el=el
      }
      enablePan()
      highlight()
      if(view) restore(view)
      else if(selected!==null) reveal(selected)
    }
    booting=false
    persist()
  }

  // Save center in graph coordinates, zoom relative to the fitted diagram.
  function position(){
    if(!camera) return view
    const {realZoom,width,height,viewBox:box}=camera.getSizes()
    if(!width||!height||!realZoom) return view
    const pan=camera.getPan()
    return {zoom:realZoom/Math.min(width/box.width,height/box.height),
      x:(width/2-pan.x)/realZoom, y:(height/2-pan.y)/realZoom}
  }
  function restore(pos) {
    if(!camera || !pos) return
    camera.fit()
    camera.zoom(camera.getZoom()*pos.zoom)
    const {realZoom,width,height}=camera.getSizes()
    camera.pan({x:width/2-pos.x*realZoom,y:height/2-pos.y*realZoom})
  }
  function resize(){
    if(!camera || !reviewer.clientWidth || !reviewer.clientHeight) return
    const pos=position()
    camera.resize()
    restore(pos)
  }
  function reveal(id) {
    if(!camera) return
    const el=nodes.get(id)?.el
    if(!el) return
    const box=el.getBoundingClientRect(), bounds=svg.getBoundingClientRect()
    const x=box.left+box.width/2-bounds.left, y=box.top+box.height/2-bounds.top
    if(box.height<30) camera.zoomAtPoint(camera.getZoom()*34/Math.max(box.height,1),{x,y})
    if(box.height<30 || box.left<bounds.left || box.right>bounds.right || box.top<bounds.top || box.bottom>bounds.bottom)
      camera.panBy({x:bounds.width/2-x,y:bounds.height/2-y})
  }
  function enablePan(){
    let timer
    camera=svgPanZoom(svg,{
      fit:true,center:true,minZoom:.08,maxZoom:100,zoomScaleSensitivity:.35,
      onUpdatedCTM(){ clearTimeout(timer);timer=setTimeout(persist,180) },
      customEventsHandler:{
        haltEventListeners:['touchstart','touchmove','touchend','touchleave','touchcancel'],
        init({instance,svgElement}){
          const h=this.hammer=Hammer(svgElement,{inputClass:Hammer.TouchInput})
          h.get('pinch').set({enable:true})
          h.on('doubletap',()=>instance.zoomIn())
          let x=0,y=0,zoom=1
          h.on('panstart panmove',e=>{
            if(e.type==='panstart') x=y=0
            instance.panBy({x:e.deltaX-x,y:e.deltaY-y})
            x=e.deltaX;y=e.deltaY
          })
          h.on('pinchstart pinchmove',e=>{
            if(e.type==='pinchstart') zoom=instance.getZoom()
            const rect=svgElement.getBoundingClientRect()
            instance.zoomAtPoint(zoom*e.scale,{x:e.center.x-rect.left,y:e.center.y-rect.top})
          })
        },
        destroy(){this.hammer.destroy()}
      }
    })
  }
  $('plus').onclick=()=>camera?.zoomIn()
  $('minus').onclick=()=>camera?.zoomOut()
  $('fit').onclick=()=>camera?.fit().center()
  function choose(id) {
    selected=id
    draw()
    reveal(id)
    persist()
  }
  function marker(node) {
    const el=node.el
    if(!el) return
    let badge=el.querySelector('.note-dot')
    const has=notes.get(node.id)?.length>0
    if(has && !badge) {
      const box=el.getBBox()
      badge=document.createElementNS('http://www.w3.org/2000/svg','circle')
      badge.setAttribute('cx',box.x+box.width*.9)
      badge.setAttribute('cy',box.y+box.height*.13)
      badge.setAttribute('r','4.5')
      badge.classList.add('note-dot')
      el.append(badge)
    } else if(!has) badge?.remove()
  }
  function trace(key){
    const start=nodes.get(selected)
    const links=new Set(), found=new Map()
    if(!start || (direction!=='both' && direction!==key)) return {links,found}
    const max=$('depth').value==='all'?Infinity:Number($('depth').value)
    const visited=new Set([selected])
    const queue=[[start,0]]
    for(let index=0;index<queue.length;index++){
      const [node,depth]=queue[index]
      if(depth>=max) continue
      for(const [other,edge] of node[key]){
        links.add(edge)
        if(other===start && depth>0) continue
        if(!found.has(other.id)) found.set(other.id,{node:other,depth:depth+1,labels:new Set()})
        if(edge.label && depth===0) found.get(other.id).labels.add(edge.label)
        if(visited.has(other.id)) continue
        visited.add(other.id)
        queue.push([other,depth+1])
      }
    }
    return {links,found}
  }
  function highlight(){
    const incoming=trace('incoming'), outgoing=trace('outgoing')
    const mark=(el,left,right,active=false)=>{
      if(!el) return
      el.classList.toggle('upstream',left)
      el.classList.toggle('downstream',right)
      el.classList.toggle('picked',active)
      el.classList.toggle('muted',nodes.has(selected) && !active && !left && !right)
    }
    for(const [id,node] of nodes){
      marker(node)
      mark(node.el,incoming.found.has(id),outgoing.found.has(id),selected===id)
      node.el?.setAttribute('aria-pressed',String(selected===id))
    }
    for(const edge of edges) mark(edge.el,incoming.links.has(edge),outgoing.links.has(edge))
    if(selected===null) return
    $('neighbors').replaceChildren()
    for(const [key,result] of Object.entries({incoming,outgoing})){
      $(key).textContent=(key==='incoming'?'Incoming ':'Outgoing ')+result.found.size
      if(direction!==key && direction!=='both') {
        $(key).textContent=key==='incoming'?'Incoming':'Outgoing'
        continue
      }
      const col=elem('div',null,key)
      for(const {node,depth,labels} of result.found.values()){
        const row=nodeButton(node)
        row.prepend(elem('span',key==='incoming'?'←':'→','arrow'))
        if(depth>1) row.append(elem('small',depth+' hops'))
        else if(labels.size) row.append(elem('small',[...labels].join(', ')))
        col.append(row)
      }
      if(!result.found.size) col.append(elem('p','No '+key+' links'))
      $('neighbors').append(col)
    }
  }
  function nodeButton(node) {
    const button=elem('button',null,'node-row')
    const name=elem('span',null,'name')
    name.append(elem('b',node.label))
    const info=[node.group,node.id].filter(t=>t && t!==node.label)
    if(info.length) name.append(elem('code',info.join(' · ')))
    button.append(name)
    const count=notes.get(node.id)?.length
    if(count) button.append(elem('span',String(count),'indicator'))
    button.title=node.id
    button.onclick=()=>choose(node.id)
    return button
  }
  function browse(){
    $('total').textContent=nodes.size
    $('noted').textContent=Array.from(notes.values()).reduce((n,list)=>n+list.length,0)
    $('nodes-tab').setAttribute('aria-pressed',String(!filterNotes))
    $('notes-tab').setAttribute('aria-pressed',String(filterNotes))
    const query=$('search').value.toLocaleLowerCase().trim()
    const list=$('results')
    list.replaceChildren()
    const all=new Set([...nodes.keys(),...notes.keys(),...drafts.keys()])
    for(const id of all){
      const node=nodes.get(id)||{id,label:id,group:'Removed from DOT'}
      const items=notes.get(id)||[]
      if(filterNotes && !items.length && !drafts.has(id)) continue
      if(![node.label,node.group,id,...items].join(' ').toLocaleLowerCase().includes(query)) continue
      const row=nodeButton(node)
      if(filterNotes) row.querySelector('.name').append(elem('span',items.at(-1)||drafts.get(id),'excerpt'))
      list.append(row)
    }
    if(!list.childElementCount) list.append(elem('p',query?'No matches':filterNotes?'Select a node to write its first note.':'No nodes in this graph.'))
  }
  $('search').oninput=()=>{browse();persist()}
  $('search').onkeydown=e=>{if(e.key==='Enter') $('results').querySelector('button')?.click()}
  for(const key of ['nodes-tab','notes-tab']) $(key).onclick=()=>{
    filterNotes=key==='notes-tab'
    browse();persist()
  }
  function draw(){
    const chosen=selected!==null
    $('browse').hidden=chosen
    $('selection').hidden=!chosen
    if(!chosen) browse()
    else {
      const node=nodes.get(selected)
      $('current').replaceChildren(elem('b',node?.label||selected),elem('code',[node?.group || (node?'':'Removed from DOT'),selected].filter(Boolean).join(' · ')))
      $('current').title=selected
      for(const key of ['incoming','outgoing','both']) $(key).setAttribute('aria-pressed',String(direction===key))
      renderNotes()
      document.querySelector('.details').scrollTop=0
    }
    highlight()
  }
  $('back').onclick=()=>choose(null)
  $('clear').onclick=()=>{
    direction='both';$('depth').value='1';filterNotes=false;$('search').value=''
    camera?.fit().center()
    choose(null)
  }
  for(const key of ['incoming','outgoing','both']) $(key).onclick=()=>{
    direction=key
    for(const option of ['incoming','outgoing','both']) $(option).setAttribute('aria-pressed',String(option===key))
    highlight();persist()
  }
  $('depth').onchange=()=>{highlight();persist()}
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !document.querySelector('dialog[open]') && !editor.isFocused()){
      if(editIndex!==null) renderNotes()
      else if(selected!==null) choose(null)
    }
  })
  const note=$('note'), submit=$('compose').querySelector('[type=submit]')
  function renderNotes(){
    editIndex=null
    const list=notes.get(selected)||[]
    $('note-count').textContent=list.length
    note.value=drafts.get(selected)||''
    note.placeholder='Note for '+selected+'…'
    submit.disabled=!note.value.trim()
    submit.textContent='Save note'
    $('cancel').hidden=true
    $('notes').replaceChildren()
    list.forEach((text,i)=>{
      const item=elem('article')
      const edit=elem('button','Edit'), remove=elem('button','Delete')
      edit.onclick=()=>{
        editIndex=i
        note.value=text
        note.focus()
        note.select()
        submit.textContent='Save changes'
        submit.disabled=false
        $('cancel').hidden=false
      }
      remove.onclick=()=>{
        list.splice(i,1)
        if(!list.length) notes.delete(selected)
        renderNotes();highlight();persist()
      }
      item.append(elem('p',text),edit,remove)
      $('notes').append(item)
    })
    $('journal').scrollTop=0
  }
  note.oninput=()=>{
    submit.disabled=!note.value.trim()
    if(editIndex!==null) return
    if(note.value) drafts.set(selected,note.value)
    else drafts.delete(selected)
    persist()
  }
  note.onkeydown=e=>{
    if(e.key==='Enter' && (e.ctrlKey||e.metaKey)){e.preventDefault();$('compose').requestSubmit()}
  }
  $('cancel').onclick=renderNotes
  $('compose').onsubmit=e=>{
    e.preventDefault()
    if(selected===null || !note.value.trim()) return
    const list=notes.get(selected)||[]
    if(editIndex===null){ list.unshift(note.value);drafts.delete(selected) }
    else list[editIndex]=note.value
    notes.set(selected,list)
    note.blur()
    renderNotes();highlight();persist()
    message('Note saved on '+selected)
  }

  function saveFile(data,type,name){
    const link=elem('a')
    link.download=name
    link.href=URL.createObjectURL(new Blob([data],{type}))
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),3000)
  }
  $('save-dot').onclick=()=>saveFile(editor.getValue(),'text/plain;charset=utf-8',$('filename').textContent)
  function shareLink() {
    const url=new URL(location.href)
    url.hash=''
    url.search=''
    url.searchParams.set('engine',engineEl.value)
    if(formatEl.value!=='svg') url.searchParams.set('format',formatEl.value)
    if($('include-notes').checked){
      url.searchParams.set('workspace',LZString.compressToEncodedURIComponent(JSON.stringify(snapshot())))
    } else {
      url.searchParams.set('compressed',LZString.compressToEncodedURIComponent(editor.getValue()))
    }
    const presentation=new URLSearchParams(location.search).get('presentation')
    if(presentation!==null) url.searchParams.set('presentation',presentation)
    $('shareurl').value=url.href
    $('copy').textContent='Copy link'
  }
  $('share').onclick=async()=>{
    if(dot!==editor.getValue()) await renderGraph()
    if(!valid) return
    shareLink()
    $('sharing').showModal()
  }
  $('include-notes').onchange=shareLink
  $('shareurl').onclick=()=>$('shareurl').select()
  $('copy').onclick=async()=>{
    $('shareurl').select()
    try{
      await navigator.clipboard.writeText($('shareurl').value)
      $('copy').textContent='Copied'
    }catch{
      $('copy').textContent=document.execCommand('copy')?'Copied':'Select & copy'
    }
  }
  $('export').onclick=()=>saveFile(JSON.stringify(snapshot(),null,2),'application/json','graph-workspace.json')
  $('open-file').onclick=()=>{
    $('file').value=''
    $('problem').textContent=''
    $('import').disabled=true
    $('importing').showModal()
  }
  $('file').onchange=async()=>{
    const file=$('file').files[0]
    $('import').disabled=true
    pending=null
    $('problem').textContent=''
    if(!file) return
    try{
      const source=await file.text()
      const state=/\.(dot|gv|txt)$/i.test(file.name)?{version:1,dot:source,notes:{},engine:'dot',format:'svg'}:JSON.parse(source)
      pending=validate(state,await vizPromise)
      $('problem').textContent='Opening will replace this workspace. '+Object.keys(pending.notes).length+' nodes with notes in this file.'
      $('import').disabled=false
    }catch(err){$('problem').textContent='Cannot open file. '+err.message}
  }
  $('import').onclick=()=>{
    if(!pending) return
    $('importing').close()
    $('include-notes').checked=true
    useState(pending)
    message('Workspace opened')
  }
  return {start,parse,unmount,mount,error,updateURL,resize}
}
