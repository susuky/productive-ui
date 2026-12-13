from pathlib import Path
p=Path('site/main.js');s=p.read_text().replace('    const rect = camera.getSizes()\n','').replace('    const dw = svg.clientWidth - prevReviewRect.width\n    const dh = svg.clientHeight - prevReviewRect.height','    const rect = svg.getBoundingClientRect()\n    const dw = rect.width - prevReviewRect.width\n    const dh = rect.height - prevReviewRect.height')
s=s.replace('        controlIconsEnabled: false,','        controlIconsEnabled: false,\n        onUpdatedCTM: () => review.positionLabels(),')
p.write_text(s)
p=Path('site/index.html');s=p.read_text().replace('<div class="brand">','<h1 class="brand" aria-label="Graphviz Online">').replace('Online</b></span></div>','Online</b></span></h1>').replace('role="separator"','role="separator" aria-valuemin="10" aria-valuemax="90" aria-valuenow="38"');p.write_text(s)
p=Path('site/review.js');s=p.read_text().replace("const observe = new ResizeObserver(() => { editor.resize(true); resizeSVG() })","""const observe = new ResizeObserver(() => {
    editor.resize(true)
    resizeSVG()
    if (activeMode==='split') $('splitter').setAttribute('aria-valuenow',Math.round($('editor-pane').offsetWidth/innerWidth*100))
    positionLabels()
  })""")
s=s.replace("  $('settings').onclick = () => { editor.focus(); editor.showSettingsMenu() }","""  $('settings').onclick = () => { editor.focus(); editor.showSettingsMenu() }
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
  settingsObserver.observe(document.body,{childList:true})""")
a=s.index('    // Add a second line');b=s.index('  function mount(graph',a)
s=s[:a]+'''    // Keep the full label as authored. Duplicate IDs sit just outside the graph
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
''' +s[b:]
s=s.replace("    const target = nodes.get(id).el","    positionLabels()\n    const target = nodes.get(id).el")
s=s.replace("  return {mount,remember,share,setMode}","  return {mount,remember,share,setMode,positionLabels}")
s=s.replace("    displayNode()\n  }\n  return","    displayNode()\n    requestAnimationFrame(positionLabels)\n  }\n  return")
s=s.replace('let lastField = null, rendered = \'\', pending = 0','let lastField = null, pending = 0')
p.write_text(s)
