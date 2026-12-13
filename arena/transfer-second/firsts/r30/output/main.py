from pathlib import Path
s=Path('input/product/main.js').read_text()
def replace(a,b,new):
 global s
 i=s.index(a); j=s.index(b,i)
 s=s[:i]+new+s[j:]
replace("  toggleBtn.addEventListener", "  //http://stackoverflow", "")
replace('    console.trace();','    reviewer.classList.remove("working");', '''    show_status("Check DOT");
    downloadBtn.removeAttribute('href');
    notes.error();
''')
replace('  function copyShareURL','  (function initEditorStableWidthGutterRenderer', '''  const vizPromise = Viz.instance()
  let generation = 0
  const notes = createNotebook({editor, engineEl, formatEl, rawEl, renderGraph, vizPromise, downloadBtn, show_error, toggleBtn, reviewer})
  const engineOptions = () => ({engine: engineEl.value,format: formatEl.value})
  function resizeSVG(){editor.resize(true); notes.resize()}

  async function renderGraph({historic = false} = {}) {
    clearTimeout(lastHD)
    const ticket = ++generation
    reviewer.classList.add('working')
    show_status("Rendering…")
    try {
      const viz = await vizPromise
      if (ticket !== generation) return
      const source = editor.getValue()
      const cfg = engineOptions()
      const result = ['png','svg'].includes(cfg.format) ? viz.renderSVGElement(source, cfg) : viz.render(source,cfg)
      if (result.status && result.status !== 'success') throw result.errors[0]
      const graph = notes.parse(viz, source, cfg.engine)
      GraphvizOnline.dispatchEvent(new CustomEvent('updateOutput', {detail:{result}}))
      rawEl.disabled = cfg.format !== 'svg'
      document.querySelector('#raw').classList.toggle('disabled',rawEl.disabled)
      notes.unmount()
      reviewer.replaceChildren(errorEl)
      reviewer.classList.remove('working','error')
      downloadBtn.removeAttribute('href')
      let svg = null
      if (cfg.format === 'svg' || cfg.format === 'png') {
        const xml = new XMLSerializer().serializeToString(result)
        const url = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
        if (cfg.format==='png') {
          svgXmlToImage(url, (err,img)=>{
            if (ticket!==generation) return
            if(err) return show_error(err)
            img.alt = graph.name || "Graph"
            downloadBtn.href=img.src
            downloadBtn.download='graphviz.png'
            reviewer.append(img)
          })
        } else {
          downloadBtn.href=url
          downloadBtn.download='graphviz.svg'
          if (rawEl.checked) appendText(xml)
          else {
            svg=result
            reviewer.append(svg)
          }
        }
      } else {
        appendText(result.output)
        downloadBtn.href="data:text/plain;charset=utf-8,"+encodeURIComponent(result.output)
        downloadBtn.download="graphviz."+cfg.format
      }
      notes.mount(graph, svg)
      show_status("")
      const event = new Event("updateState", {cancelable:true})
      GraphvizOnline.dispatchEvent(event)
      if (!event.defaultPrevented) notes.updateURL(historic)
    } catch (error) {
      if (ticket===generation) show_error(error)
    }
  }

  function appendText(value) {
    const pre = document.createElement("pre")
    pre.id='text'
    pre.textContent=value
    reviewer.append(pre)
  }

  editor.setTheme("ace/theme/twilight")
  editor.getSession().setMode("ace/mode/dot")
  editor.setOptions({fontSize:14,showPrintMargin:false,showFoldWidgets:true})
  editor.renderer.setPadding(12)
  editor.renderer.setScrollMargin(14,14)
  editor.getSession().setValueAndRenderGraphImmediately = value => {
    editor.setValue(value,-1)
    renderGraph()
  }
  editor.getSession().on("change", ()=>{
    clearTimeout(lastHD)
    generation++
    downloadBtn.removeAttribute('href')
    lastHD = setTimeout(renderGraph,350)
  })

''')
s=s.replace('  share.addEventListener("click", copyShareURL);','')
replace("  if (params.has('raw'))","  document.documentElement.classList.add('ready');","")
s=s.replace("})(document);",'''  editor.resize(true)
  notes.start(params)
})(document);''')
s=s.replace('    worker = null,\\n    parser = new DOMParser(),\\n    showError = null,\\n','')
s=s.replace('    shareEl = document.querySelector("#share"),\\n    shareURLEl = document.querySelector("#shareurl"),\\n','')
s=s.replace('  const reviewer', '  const reviewer')
Path("site/main.js").write_text(s)
