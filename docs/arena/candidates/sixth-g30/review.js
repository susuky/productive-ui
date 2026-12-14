'use strict';

// The rendered SVG is a surface. Graphviz's JSON output owns identity and adjacency.
function createReview({editor,engineEl,formatEl,rawEl,renderGraph,updateState,resizeSVG,zoom,fit,show_error}) {
  const $ = id => document.getElementById(id)
  const root = document.documentElement
  const narrow = matchMedia('(max-width: 800px)')
  const compact = matchMedia('(max-width: 1199px)')
  const original = $('original').content.textContent
  const sample = editor.getValue()
  const menu = $('menu'), dialog = $('transfer'), note = $('note')
  const select = $('node-list'), shareURL = $('shareurl')
  const encode = val => LZString.compressToEncodedURIComponent(JSON.stringify(val))
  const decode = val => JSON.parse(LZString.decompressFromEncodedURIComponent(val))
  let selected = null, notes = new Map(), nodes = new Map(), svg, edges = []
  let activeMode = narrow.matches ? 'diagram' : 'split'
  let rememberedMode = activeMode
  let lastField = null, pending = 0
  let source = null, compressed, fromHistory = false

  function snapshot() {
    return {dot: editor.getValue(), engine: engineEl.value, selected, notes: Object.fromEntries(notes)}
  }

  // Keep the upstream compressed graph parameter usable on its own.
  // Store the selected node and notes together in the link's local fragment.
  function link(doc) {
    const url = new URL(location.href)
    for (const k of ['url','raw','format','compressed']) url.searchParams.delete(k)
    url.searchParams.set('engine', doc.engine)
    if (source !== doc.dot) {
      source = doc.dot
      compressed = LZString.compressToEncodedURIComponent(source)
    }
    url.searchParams.set('compressed', compressed)
    url.hash = 'review=' + encode({selected:doc.selected,notes:doc.notes})
    return url.href
  }
  function saved(message) {
    if ($('saved').textContent !== message) $('saved').textContent = message
  }
  function remember() {
    clearTimeout(pending)
    const doc = snapshot()
    const current = history.state
    const changed = current && (current.dot !== doc.dot || current.engine !== doc.engine)
    const method = changed && !fromHistory ? 'pushState' : 'replaceState'
    try {
      history[method](doc,'',link(doc))
      saved('Saved in URL')
    } catch {
      saved('Use Share to save a file')
    }
    fromHistory = false
  }
  function restoreReview(doc) {
    selected = doc.selected ?? null
    notes = new Map(Object.entries(doc.notes || {}))
    lastField = null
  }
  if (location.hash.startsWith('#review=')) {
    try { restoreReview(decode(location.hash.slice(8))) }
    catch { saved('Unreadable review link') }
  }
  function loadDocument(doc,historyEntry) {
    clearTimeout(pending)
    fromHistory = historyEntry
    restoreReview(doc)
    engineEl.value = doc.engine
    formatEl.value = 'svg'
    rawEl.checked = false
    fit()
    editor.session.setValueAndRenderGraphImmediately(doc.dot)
    setMode(narrow.matches ? 'diagram' : 'split')
  }
  window.addEventListener('popstate', e => {
    if (e.state && typeof e.state.dot === 'string') loadDocument(e.state,true)
    else location.reload()
  })
  window.addEventListener('pagehide', () => { if (pending) remember() })

  function share() {
    closeMenu()
    remember()
    const doc = snapshot()
    const n = notes.size
    $('summary').textContent = [doc.engine, n + (n===1?' note':' notes'), doc.selected].filter(Boolean).join('  ·  ')
    shareURL.value = link(doc)
    $('transfer-msg').textContent = ''
    dialog.showModal()
    shareURL.focus()
    shareURL.select()
  }
  function saveFile() {
    closeMenu()
    remember()
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)], {type:'application/json'}))
    a.download = 'graphviz-review.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }
  $('copy').onclick = async () => {
    shareURL.focus()
    shareURL.select()
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(shareURL.value)
      else if (!document.execCommand('copy')) throw Error()
      $('transfer-msg').textContent = 'Review link copied'
    } catch { $('transfer-msg').textContent = 'Use Copy on the selected link.' }
  }
  shareURL.onclick = () => shareURL.select()
  $('download-review').onclick = $('save-review').onclick = saveFile
  $('import').onclick = $('open-review').onclick = () => {
    closeMenu()
    $('file').click()
  }
  $('file').onchange = async e => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    try {
      const doc = JSON.parse(await file.text())
      if (typeof doc.dot !== 'string' || !Array.from(engineEl.options).some(o=>o.value===doc.engine)
        || !(doc.notes && typeof doc.notes==='object') || Object.values(doc.notes).some(t=>typeof t!=='string')
        || (doc.selected!=null && typeof doc.selected!=='string')) throw Error()
      dialog.close()
      loadDocument(doc,false)
    } catch {
      if (!dialog.open) share()
      $('transfer-msg').textContent = 'Choose a Graphviz review JSON file. Your current review is unchanged.'
    }
  }

  function closeMenu() {
    if (menu.hidden) return
    menu.hidden = true
    $('tools').setAttribute('aria-expanded','false')
  }
  function positionOptions() {
    closeMenu()
    if (compact.matches) $('small-options').append($('options'))
    else $('top').insertBefore($('options'),$('share'))
  }
  positionOptions()
  compact.addEventListener('change',positionOptions)
  $('tools').onclick = () => {
    menu.hidden = !menu.hidden
    $('tools').setAttribute('aria-expanded',!menu.hidden)
  }
  document.addEventListener('pointerdown',e => {
    if (!menu.contains(e.target) && !$('tools').contains(e.target)) closeMenu()
  })
  document.addEventListener('keydown',e => {
    if (e.key==='Escape' && !menu.hidden) {closeMenu();$('tools').focus()}
  })
  menu.addEventListener('focusout',e => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget) && !$('tools').contains(e.relatedTarget)) closeMenu()
  })
  for (const [id,doc] of [['original-example',original],['dependency-example',sample]]) {
    const a = $(id)
    a.href = location.pathname + '?raw=' + encodeURIComponent(doc)
  }
  $('download').addEventListener('click',closeMenu)

  function setMode(mode,focus=false) {
    if (mode==='split' && narrow.matches) mode='diagram'
    activeMode=mode
    if (!narrow.matches) rememberedMode=mode
    root.dataset.view=mode
    for (const b of $('views').querySelectorAll('button')) b.setAttribute('aria-pressed',b.dataset.view===mode)
    editor.resize(true)
    resizeSVG()
    if (focus && mode==='dot') editor.focus()
  }
  function showOutput() {
    if (activeMode==='dot') setMode(narrow.matches?'diagram':'split')
    closeMenu()
  }
  for (const b of $('views').querySelectorAll('button')) {
    b.onclick = () => {
      closeMenu()
      const view = b.dataset.view
      setMode(view,true)
      if (view==='diagram' && (formatEl.value!=='svg'||rawEl.checked)) {
        formatEl.value='svg'
        rawEl.checked=false
        renderGraph()
      }
    }
  }
  narrow.addEventListener('change',() => setMode(narrow.matches ? (activeMode==='dot'?'dot':'diagram') : rememberedMode))
  setMode(activeMode)
  for (const el of [engineEl,formatEl,rawEl]) el.addEventListener('change', showOutput)
  $('splitter').onkeydown = e => {
    if (!['ArrowLeft','ArrowRight','Home'].includes(e.key)) return
    e.preventDefault()
    const width = $('editor-pane').offsetWidth / innerWidth * 100
    const next = e.key==='Home'?38:Math.max(10,Math.min(90,width+(e.key==='ArrowLeft'?-3:3)))
    root.style.setProperty('--editor-width',next+'%')
  }
  const observe = new ResizeObserver(() => {
    editor.resize(true)
    resizeSVG()
    if (activeMode==='split') $('splitter').setAttribute('aria-valuenow',Math.round($('editor-pane').offsetWidth/innerWidth*100))
    positionLabels()
  })
  observe.observe($('editor-pane'))
  observe.observe($('review'))
  $('zoom-in').onclick = () => zoom(1)
  $('zoom-out').onclick = () => zoom(-1)
  $('fit').onclick = fit
  $('find').onclick = () => { editor.focus();editor.execCommand('find') }
  $('undo').onclick = () => { editor.undo();editor.focus() }
  $('redo').onclick = () => { editor.redo();editor.focus() }
  $('settings').onclick = () => { editor.focus(); editor.showSettingsMenu() }
  // Ace builds this panel lazily for its shortcut and menu command.
  const settingsObserver = new MutationObserver(() => {
    const panel = $('ace_settingsmenu')
    if (!panel || panel.hasAttribute('aria-label')) return
    panel.setAttribute('role','region')
    panel.setAttribute('aria-label','Editor settings')
    for (const row of panel.querySelectorAll('.ace_optionsMenuEntry')) {
      const label = row.querySelector('label')
      if (label) for (const field of row.querySelectorAll('input')) {
        field.setAttribute('aria-label', label.textContent+(field.type==='number' && row.querySelector('[type=checkbox]')?' size':''))
      }
    }
  })
  settingsObserver.observe(document.body,{childList:true})
  editor.textInput.getElement().setAttribute('aria-label','DOT source')

  function element(tag, text) {
    const el = document.createElement(tag)
    el.textContent = text
    return el
  }
  function row(id,dir) {
    const item = nodes.get(id)
    const button = element('button','')
    button.append(element('b',item.label),element('code',id))
    button.title = item.label + ' · ' + id
    button.onclick = () => {
      const keyboard = button.matches(':focus-visible')
      choose(id)
      if (keyboard) select.focus()
    }
    return button
  }
  function connections(name,links) {
    $(name+'-count').textContent=links.size
    const list=$(name+'-list')
    list.replaceChildren(...[...links].map(id=>row(id,name)))
    if (!links.size) list.append(element('span','None'))
    list.scrollTop = 0
  }
  function optionName(item) {
    return (notes.has(item.id)?'●  ':'')+item.label+'  ·  '+item.id
  }
  function displayNode() {
    const item=nodes.get(selected)
    if (!item) { $('inspector').hidden=true;return }
    $('inspector').hidden=false
    select.value=selected
    $('selected-label').textContent=item.label
    $('selected-id').textContent=selected
    $('pick').title = item.label+' · '+selected
    $('prev').disabled=$('next').disabled=nodes.size<2
    connections('in',item.incoming)
    connections('out',item.outgoing)
    if (lastField !== item.id) {
      note.value=notes.get(selected)??''
      note.scrollTop=0
      lastField=item.id
      $('inspector').scrollTop=0
    }
    note.setAttribute('aria-label','Note for '+item.label+' · '+item.id)
    for (const n of nodes.values()) {
      if (!n.el) continue
      n.el.setAttribute('aria-pressed',n===item)
      n.el.classList.toggle('selected',n===item)
      n.el.classList.toggle('upstream',item.incoming.has(n.id))
      n.el.classList.toggle('downstream',item.outgoing.has(n.id))
    }
    for (const edge of edges) {
      if (!edge.el) continue
      edge.el.classList.toggle('upstream',edge.to===selected)
      edge.el.classList.toggle('downstream',edge.from===selected)
    }
  }
  function choose(id) {
    if (!nodes.has(id)) return
    selected=id
    displayNode()
    updateState()
    positionLabels()
    const target = nodes.get(id).el
    if (target && svg) {
      const a=target.getBoundingClientRect(),b=svg.getBoundingClientRect()
      if (a.left<b.left-1 || a.right>b.right+1 || a.top<b.top-1 || a.bottom>b.bottom+1) {
        svgPanZoom(svg).panBy({x:(b.left+b.right-a.left-a.right)/2,y:(b.top+b.bottom-a.top-a.bottom)/2})
      }
    }
  }
  select.onchange=()=>choose(select.value)
  function step(direction) {
    if (select.length) choose(select.options[(select.selectedIndex+select.length+direction)%select.length].value)
  }
  $('prev').onclick=()=>step(-1)
  $('next').onclick=()=>step(1)
  note.oninput=()=>{
    if (lastField===null) return
    const existed = notes.has(lastField)
    if (note.value.length) notes.set(lastField,note.value)
    else notes.delete(lastField)
    const item=nodes.get(lastField)
    if (item && existed!==notes.has(lastField)) {
      item.option.textContent=optionName(item)
      item.el?.classList.toggle('noted',!existed)
    }
    clearTimeout(pending)
    saved('Saving…')
    pending=setTimeout(updateState,140)
  }
  note.addEventListener('blur',()=>{ if (pending) updateState() })

  function bindNode(item,duplicates) {
    const el=item.el
    el.setAttribute('role','button')
    el.setAttribute('tabindex','0')
    el.setAttribute('aria-label',item.label+' · '+item.id)
    el.dataset.nodeId=item.id
    el.classList.toggle('noted',notes.has(item.id))
    let origin
    el.addEventListener('pointerdown',e=>origin=[e.clientX,e.clientY])
    el.addEventListener('click',e=>{
      e.preventDefault()
      if (!origin || Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<7) choose(item.id)
    })
    el.addEventListener('keydown',e=>{
      if (['Enter',' '].includes(e.key)) {
        e.preventDefault()
        choose(item.id)
      }
    })
    // Keep the full label as authored. Duplicate IDs sit just outside the graph
    // when that edge is clear and have fixed screen type even during zoom.
    if (duplicates) {
      item.caption = element('button',item.id)
      item.caption.className = 'identity'
      item.caption.hidden = true
      item.caption.tabIndex = -1
      item.caption.onclick = () => choose(item.id)
      svg.parentElement.append(item.caption)
    }
  }
  function positionLabels() {
    if (!svg || !svg.isConnected) return
    const captions=[...nodes.values()].filter(n=>n.caption)
    if (!captions.length) return
    const graphBox=svg.querySelector('g.graph').getBoundingClientRect()
    const view=svg.getBoundingClientRect()
    const occupied=[]
    for (const n of captions) {
      const box=n.el.getBoundingClientRect()
      const above=box.top-graphBox.top < box.height/3
      const below=graphBox.bottom-box.bottom < box.height/3
      const x=(box.left+box.right)/2-view.left
      const y=above?box.top-view.top-26:box.bottom-view.top+2
      const width=n.id.length*7.5 + 10
      const collision=occupied.some(other=>Math.abs(other.x-x)<(width+other.width)/2 && Math.abs(y-other.y)<24)
      n.caption.hidden=(!above&&!below) || y < -6 || y+24>view.height+9 || x<width/2 || x+width/2>view.width || collision
      if (n.caption.hidden) continue
      occupied.push({x,y,width})
      n.caption.style.left=x+'px'
      n.caption.style.top=y+'px'
      n.caption.classList.toggle('active',selected===n.id)
    }
  }
  function mount(graph,rootSVG) {
    svg = rootSVG
    $('canvas-tools').hidden=!svg
    nodes=new Map()
    edges=[]
    const labels = new Map(), byIndex=new Map()
    for (const object of (graph.objects||[]).slice(graph._subgraph_cnt||0)) {
      const id=object.name
      const renderedLabel=(object._ldraw_||[]).filter(op=>op.op==='T').map(op=>op.text).join(' ')
      const label=renderedLabel||(!object.label||object.label==='\\N'?id:object.label)
      const item={id,label,incoming:new Set(),outgoing:new Set()}
      labels.set(label,(labels.get(label)||0)+1)
      byIndex.set(object._gvid,item)
      nodes.set(id,item)
    }
    const byTitle=new Map()
    for (const obj of graph.edges||[]) {
      const a=byIndex.get(obj.tail), b=byIndex.get(obj.head)
      if (!a || !b) continue
      a.outgoing.add(b.id)
      b.incoming.add(a.id)
      if (!graph.directed) { b.outgoing.add(a.id);a.incoming.add(b.id) }
      const edge={from:a.id,to:b.id}
      edges.push(edge)
      const key=a.id+(obj.tailport?':'+obj.tailport:'')+(graph.directed?'->':'--')+b.id+(obj.headport?':'+obj.headport:'')
      if (!byTitle.has(key)) byTitle.set(key,[])
      byTitle.get(key).push(edge)
    }
    if (svg) {
      for (const g of svg.querySelectorAll('g.node')) {
        const id=g.querySelector('title')?.textContent
        const item=nodes.get(id)
        if (!item) continue
        item.el=g
        bindNode(item,labels.get(item.label)>1)
      }
      for (const g of svg.querySelectorAll('g.edge')) {
        const match=byTitle.get(g.querySelector('title')?.textContent)?.shift()
        if (match) match.el=g
      }
    }
    const items=[...nodes.values()]
    if (!nodes.has(selected)) selected=(items.find(n=>labels.get(n.label)>1)||items[0])?.id??null
    $('graph-name').textContent=graph.name || 'Graph'
    $('stats').textContent=nodes.size+' node'+(nodes.size===1?'':'s')+' · '+edges.length+' edge'+(edges.length===1?'':'s')
    select.replaceChildren(...items.map(n=>n.option=new Option(optionName(n),n.id)))
    displayNode()
    requestAnimationFrame(positionLabels)
  }
  return {mount,remember,share,setMode,positionLabels}
}
