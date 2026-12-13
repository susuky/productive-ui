from pathlib import Path
s=Path('input/product/main.js').read_text()
def sub(a,b,repl):
 global s
 start=s.index(a)
 stop=s.index(b,start)
 s=s[:start]+repl+s[stop:]
def patch(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
sub("  toggleBtn.addEventListener(", "  //http://stackoverflow.com/",'''  // Keep the same viewport when switching panes. Fit is sticky until a manual gesture.
  let camera = null, manual = false, prevReviewRect, savedCamera, lastEngine
  function resizeSVG() {
    if (!camera) return
    const rect = camera.getSizes()
    const svg = reviewer.querySelector(':scope > a > svg')
    if (!svg || !svg.clientWidth || !svg.clientHeight) return
    const dw = svg.clientWidth - prevReviewRect.width
    const dh = svg.clientHeight - prevReviewRect.height
    if (dw || dh) {
      camera.resize()
      if (manual) camera.panBy({x: dw/2, y: dh/2})
      else camera.fit().center()
      prevReviewRect = svg.getBoundingClientRect()
    }
  }
  function fit() {
    manual = false
    savedCamera = null
    if (camera) camera.resize().fit().center()
  }
  function zoom(delta) {
    if (!camera) return
    manual = true
    if (delta>0) camera.zoomIn()
    else camera.zoomOut()
  }
  function unmountCamera() {
    if (manual && camera) {
      savedCamera={zoom:camera.getZoom(),pan:camera.getPan(),width:prevReviewRect.width,height:prevReviewRect.height}
    }
    if (lastEngine !== engineEl.value) { manual = false; savedCamera = null }
    lastEngine = engineEl.value
    if (camera) camera.destroy()
    camera=null
  }
  window.addEventListener('resize', resizeSVG)

''')
patch('  function show_error(e) {','''  function show_error(e) {
    document.getElementById('canvas-tools').hidden = true
    downloadBtn.removeAttribute("href")
    downloadBtn.setAttribute("aria-disabled","true")''')
patch("    console.trace();\n    console.error(e);\n",'')
patch('    errorEl.appendChild(document.createTextNode(message));','''    errorEl.appendChild(document.createTextNode(message));
    const notice = document.getElementById('editor-error')
    notice.hidden = false
    notice.textContent = message''')
sub('  function copyShareURL(e)', '  function updateState()', '''  function copyShareURL() { review.share() }

  let generation=0, layout
  function invalidate() {
    ++generation
    reviewer.classList.add('working')
    downloadBtn.removeAttribute('href')
    downloadBtn.setAttribute('aria-disabled','true')
  }

  function enableDownload(url,filename) {
    downloadBtn.href = url
    downloadBtn.download = 'graphviz.'+filename
    downloadBtn.removeAttribute('aria-disabled')
  }

  function renderGraph() {
    clearTimeout(lastHD)
    invalidate()
    const version = generation
    const dotContent = editor.getValue()
    const options = {format: formatEl.value, engine: engineEl.value}
    show_status("Rendering…")
    // Use one Viz instance for the native renderer and the relationship model.
    if (!layout) layout=Viz.instance()
    layout.then(function(viz) {
      if (version!==generation) return
      const image = options.format==='png' || options.format==='svg'
      const result = image ? viz.renderSVGElement(dotContent,options) : viz.render(dotContent,options)
      if (result.status && result.status!=='success') throw result.errors?.[0] || result
      const model = options.format==='json' ? result : viz.render(dotContent,{format:'json',engine:options.engine})
      if (model.status!=='success') throw model.errors?.[0] || model
      updateOutput(result,JSON.parse(model.output),version)
    }).catch(err => {
      if (version!==generation) return
      show_error(err)
      updateState()
    }).finally(() => {
      if (version===generation) {
        reviewer.classList.remove('working')
        show_status('')
      }
    })
  }

''')
sub('    const updatedUrl = new URL(window.location)', '    const updateOutputEvent', '''    review.remember()
  }

  function updateOutput(result,graph,version) {
    unmountCamera()
    document.getElementById('editor-error').hidden = true
    errorEl.textContent = ''
''')
patch('    var a = reviewer.querySelector("a");','    var a = reviewer.querySelector(":scope > a");')
patch('      downloadBtn.href = url;\n      downloadBtn.download = "graphviz.svg";','      enableDownload(url,"svg");')
patch('      svgPanZoom(result, {','''      result.addEventListener('wheel', () => manual = true, {passive:true})
      result.addEventListener('dblclick', () => manual = true)
      result.addEventListener('pointermove', e => { if (e.buttons) manual = true })
      result.setAttribute('aria-label','Dependency diagram')
      camera = svgPanZoom(result, {''')
patch('        controlIconsEnabled: true,','        controlIconsEnabled: false,')
patch("            this.hammer.on('doubletap', function (ev) {", "            this.hammer.on('doubletap', function (ev) {\n              manual = true")
patch('    } else if (formatEl.value == "png") {','''      prevReviewRect = result.getBoundingClientRect()
      if (manual && savedCamera) {
        camera.zoom(savedCamera.zoom).pan({
          x:savedCamera.pan.x+(prevReviewRect.width-savedCamera.width)/2,
          y:savedCamera.pan.y+(prevReviewRect.height-savedCamera.height)/2
        })
      }
    } else if (formatEl.value == "png") {''')
patch('        if (err) {','        if (version !== generation) return\n        if (err) {')
patch('        downloadBtn.href = image.src;\n        downloadBtn.download = "graphviz.png";','''        image.alt = "Graphviz diagram"
        enableDownload(image.src,"png")''')
patch('      text.appendChild(document.createTextNode(result));','''      const mime = {svg:'image/svg+xml',json:'application/json',ps:'application/postscript'}[formatEl.value] || 'text/plain'
      enableDownload('data:'+mime+';charset=utf-8,'+encodeURIComponent(result),formatEl.value)
      text.tabIndex = 0
      text.appendChild(document.createTextNode(result));''')
patch('    updateState()\n  }\n\n  let renderGraphImmediately', '''    review.mount(graph, camera ? result : null)
    updateState()
  }

  let renderGraphImmediately''')
sub('  editor.setTheme(', '  (function initEditorStableWidthGutterRenderer()', '''  editor.setTheme("ace/theme/tomorrow_night")
  editor.getSession().setMode("ace/mode/dot")
  editor.setOptions({fontSize:"15px",showPrintMargin:false,wrap:true,tabSize:2})
  editor.renderer.setScrollMargin(16,24,0,0)
  editor.renderer.setPadding(12)
  ace.require("ace/ext/settings_menu").init(editor)
  const review = createReview({editor,engineEl,formatEl,rawEl,renderGraph,updateState,resizeSVG,zoom,fit,show_error})
  editor.getSession().setValueAndRenderGraphImmediately = (value) => {
    renderGraphImmediately = true
    editor.getSession().setValue(value)
    renderGraphImmediately = false
    renderGraph()
  }
  editor.getSession().on("change", function (delta) {
    clearTimeout(lastHD)
    if (renderGraphImmediately) return
    invalidate()
    lastHD = setTimeout(renderGraph,280)
  })

''')
patch('  share.addEventListener("click", copyShareURL);','  shareEl.addEventListener("click", copyShareURL);')
patch("    classList.add('editor-collapsed', 'hide-editor-toggle');",'''    review.setMode('diagram')
    classList.add('presentation', 'hide-editor-toggle')''')
patch("    const url = params.get('url');", """    const url = new URL(params.get('url'),location.href);""")
patch('    fetch(url)',"    fetch(url,{mode:'same-origin'})")
patch('  } else if (location.hash.length > 1) {','  } else if (location.hash.length > 1 && !location.hash.startsWith("#review=")) {')
patch("  document.documentElement.classList.add('ready');","""  document.documentElement.classList.add('ready');
  editor.resize(true)""")
patch('return (gutterPad + row).slice(-gutterChars);','return (gutterPad + (row+1)).slice(-gutterChars);')
Path('site/main.js').write_text(s)
