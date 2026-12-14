from pathlib import Path
s=Path('input/product/main.js').read_text()
def block(a,b,new):
 global s
 i=s.index(a)
 j=s.index(b,i+1)
 s=s[:i]+new+s[j:]
block("  toggleBtn.addEventListener", "  //http://stackoverflow", '''  let panZoom = null;
  let resizeSVGTimer = null;
  function resizeSVG({throttle} = {}) {
    if (throttle) {
      clearTimeout(resizeSVGTimer);
      resizeSVGTimer = setTimeout(resizeSVG, throttle);
      return;
    }
    editor.resize(true);
    if (panZoom && reviewElement.clientWidth && reviewElement.clientHeight) {
      const {width, height} = panZoom.getSizes();
      const current = panZoom.getPan();
      const zoom = panZoom.getZoom();
      panZoom.resize();
      const size = panZoom.getSizes();
      if (zoom === 1 && !reviewElement.classList.contains('moved')) {
        panZoom.fit().center();
      } else {
        panZoom.pan({x: current.x + (size.width-width)/2, y: current.y + (size.height-height)/2});
      }
    }
  }
  new ResizeObserver(() => resizeSVG()).observe(reviewElement);

''')
s=s.replace('el_stetus.innerHTML = text;', 'el_stetus.textContent = text;')
s=s.replace('    console.trace();\n    console.error(e);\n    show_status("error", 500);','    show_status("");')
s=s.replace('    errorEl.appendChild(document.createTextNode(message));','''    errorEl.appendChild(document.createTextNode(message));
    document.getElementById('syntax').textContent = message;
    document.getElementById('syntax').hidden = false;
    downloadBtn.removeAttribute('href');
    review.failed();''')
block('  function copyShareURL', '  function copyToClipboard', '''  // Use GraphvizOnline's local compressed URL for the graph, with the
  // review metadata alongside it. Older graph links still load as before.
  function reviewURL() {
    const url = new URL(location.href);
    for (const key of ['raw','url','format']) url.searchParams.delete(key);
    url.hash = "";
    url.searchParams.set('engine', engineEl.value);
    url.searchParams.set('compressed', LZString.compressToEncodedURIComponent(editor.getValue()));
    url.searchParams.set('review', LZString.compressToEncodedURIComponent(JSON.stringify(review.metadata())));
    return url;
  }

  function copyShareURL() {
    shareURLEl.value = reviewURL().href;
    document.getElementById('sharing').showModal();
    shareURLEl.select();
  }

''')
block('  function renderGraph() {','  function updateOutput(result)', '''  const vizReady = Viz.instance();
  let revision = 0;
  function renderGraph() {
    clearTimeout(lastHD);
    const current = ++revision;
    reviewer.classList.add("working");
    reviewer.classList.remove("error");
    downloadBtn.removeAttribute('href');
    show_status("Rendering…");
    vizReady.then(function (viz) {
      if (current !== revision) return;
      const format = formatEl.value === 'png' ? 'svg' : formatEl.value;
      const rendered = viz.renderFormats(editor.getValue(), [format, 'json0'], {engine:engineEl.value});
      if (rendered.status !== 'success') {
        show_error(rendered.errors.find(e=>e.level==='error') || rendered.errors[0] || rendered);
        return;
      }
      const out = rendered.output[format];
      const result = format === 'svg' ? parser.parseFromString(out, "image/svg+xml").documentElement : {output:out, status:'success', errors:rendered.errors};
      document.getElementById('syntax').hidden = true;
      updateOutput(result, JSON.parse(rendered.output.json0), current);
    }).catch(show_error).finally(() => {
      if (current !== revision) return;
      reviewer.classList.remove("working");
      show_status("");
    });
  }

  function updateState(replace = false) {
    const event = new Event('updateState', {cancelable:true});
    GraphvizOnline.dispatchEvent(event);
    if (event.defaultPrevented) return;
    const url = reviewURL();
    if (formatEl.value !== 'svg') url.searchParams.set('format', formatEl.value);
    const state = {content:encodeURIComponent(editor.getValue()), engine:engineEl.value};
    if (replace || !history.state || url.href === location.href) history.replaceState(state, '', url);
    else history.pushState(state, '', url);
  }

''')
s=s.replace('function updateOutput(result)', 'function updateOutput(result, graph, current)')
s=s.replace('    var text = reviewer.querySelector("#text");','''    if (panZoom) {
      panZoom.destroy();
      panZoom = null;
      reviewer.classList.remove('moved');
    }
    var text = reviewer.querySelector("#text");''')
s=s.replace('      svgPanZoom(result, {','      panZoom = svgPanZoom(result, {').replace('controlIconsEnabled: true','controlIconsEnabled: false')
s=s.replace("if (err) {\n          show_error(err)", "if (current !== revision) return;\n        if (err) {\n          show_error(err)")
s=s.replace('      text.appendChild(document.createTextNode(result));', '''      downloadBtn.href = 'data:' + ({svg:'image/svg+xml',json:'application/json',ps:'application/postscript'}[formatEl.value]||'text/plain') + ';charset=utf-8,' + encodeURIComponent(result);
      downloadBtn.download = 'graphviz.' + formatEl.value;
      text.appendChild(document.createTextNode(result));''')
s=s.replace('    updateState()','    review.rendered(graph, panZoom);\n    updateState()')
s=s.replace('  let renderGraphImmediately = false;', '''  const review = createGraphReview({editor, engineEl, formatEl, rawEl, renderGraph, copyToClipboard, updateState, resizeSVG});
  let renderGraphImmediately = false;''')
s=s.replace('    lastHD = setTimeout(renderGraph, 1500);','''    downloadBtn.removeAttribute("href");
    lastHD = setTimeout(renderGraph, 340);''')
block('  window.onpopstate', '  (function initEditorStableWidthGutterRenderer', '''  window.onpopstate = function (event) {
    if (!event.state || event.state.content === undefined) return;
    const params = new URLSearchParams(location.search);
    engineEl.value = event.state.engine;
    formatEl.value = params.get('format') || 'svg';
    rawEl.checked = false;
    review.readMetadata(params);
    const text = decodeURIComponent(event.state.content);
    if (text !== editor.getValue()) editor.session.setValue(text);
    renderGraph();
  };

''')
s=s.replace('  share.addEventListener', '  shareEl.addEventListener')
s=s.replace('  if (params.has(\'raw\')) {','''  review.start(params);
  if (params.has('raw')) {''')
s=s.replace('if (params.has(\'presentation\')) {','''if (params.has('presentation')) {
    document.documentElement.classList.add('presentation');''')
s=s.replace('editor.getSession().setValueAndRenderGraphImmediately(LZString.decompressFromEncodedURIComponent(compressed));', '''const value = LZString.decompressFromEncodedURIComponent(compressed);
    if (value == null) show_error({message:'Unable to read this graph link.'});
    else editor.getSession().setValueAndRenderGraphImmediately(value);''')
s=s.replace('    editor.getSession().setValue(value);','''    editor.getSession().setValue(value);
    if (renderGraphImmediately) {
      renderGraphImmediately = false;
      renderGraph();
    }''')
Path('site/main.js').write_text(s)
