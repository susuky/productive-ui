from pathlib import Path
s=Path('input/product/main.js').read_text()
def change(a,b,v):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+v+s[j:]
change('  const toggleBtn', '  //http://stackoverflow', '''  const splitter = document.getElementById('splitter');
  const root = document.documentElement;
  const resizePanel = width => {
    width = Math.min(75, Math.max(20, width));
    root.style.setProperty('--editor-width', width + '%');
    splitter.setAttribute('aria-valuenow', Math.round(width));
  };
  splitter.addEventListener('dblclick', () => resizePanel(50));
  splitter.addEventListener('pointerdown', e => splitter.setPointerCapture(e.pointerId));
  splitter.addEventListener('pointermove', e => {
    if (splitter.hasPointerCapture(e.pointerId)) resizePanel(100 * e.clientX / innerWidth);
  });
  splitter.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      resizePanel(+splitter.getAttribute('aria-valuenow') + (e.key === 'ArrowRight' ? 3 : -3));
    }
  });

''')
change('  // if the editor is','  function svgXmlToImage', '''  const work = createReview({editor, engineEl, formatEl, rawEl, renderGraph, show_status});
  const vizReady = Viz.instance();
  let ticket = 0;
  function show_status(text, hide = 2500) {
    clearTimeout(t_stetus);
    el_stetus.textContent = text;
    t_stetus = setTimeout(() => { el_stetus.textContent = ''; }, hide);
  }

  function show_error(e) {
    reviewer.classList.remove('working');
    errorEl.textContent = e.message || 'Unable to render this graph.';
    errorEl.hidden = false;
    downloadBtn.removeAttribute('href');
    work.error(errorEl.textContent);
  }

''')
change('  function copyShareURL', '  function copyToClipboard', '''  function copyShareURL() {
    // Use upstream's local compressed URL without contacting a shortening service.
    const compressedUrl = new URL(location.href);
    compressedUrl.hash = '';
    compressedUrl.search = '';
    compressedUrl.searchParams.set('engine', engineEl.value);
    compressedUrl.searchParams.set('compressed', LZString.compressToEncodedURIComponent(editor.getValue()));
    compressedUrl.searchParams.set('review', work.serialize());
    shareURLEl.value = compressedUrl.toString();
    work.share();
  }

''')
change("  function renderGraph()","  function updateOutput(result)",'''  async function renderGraph() {
    clearTimeout(lastHD);
    const current = ++ticket;
    reviewer.classList.add('working');
    try {
      const viz = await vizReady;
      if (current !== ticket) return;
      const dotContent = editor.getValue();
      const options = { format: formatEl.value, engine: engineEl.value };
      const result = ['svg', 'png'].includes(options.format)
        ? viz.renderSVGElement(dotContent, options)
        : viz.render(dotContent, options);
      if (result.status && result.status !== 'success') throw result.errors[0];
      const graph = viz.render(dotContent, {engine: options.engine, format: 'dot_json'});
      if (graph.status !== 'success') throw graph.errors[0];
      work.graph(JSON.parse(graph.output));
      errorEl.hidden = true;
      updateOutput(result, current);
    } catch (err) {
      if (ticket === current) show_error(err);
    } finally {
      if (ticket === current) {
        reviewer.classList.remove('working');
        work.updateState();
      }
    }
  }

''')
s=s.replace('function updateOutput(result)', 'function updateOutput(result, current)')
change('    var text = reviewer.querySelector', '    if (formatEl.value == "svg" &&', '''    work.detach();
    reviewer.replaceChildren();
    downloadBtn.removeAttribute('href');
    work.preview(formatEl.value === 'svg' && !rawEl.checked);

''')
s=s.replace('var a = document.createElement("a");','var a = document.createElement("div");')
s=s.replace('      svgPanZoom(result, {','      const pan = svgPanZoom(result, {').replace('controlIconsEnabled: true','controlIconsEnabled: false')
s=s.replace('    } else if (formatEl.value == "png")', '''      work.attach(result, pan);
    } else if (formatEl.value == "png")''')
s=s.replace('function (err, image) {','function (err, image) {\n        if (current !== ticket) return;')
s=s.replace('image.setAttribute("title", "graphviz");','image.alt = "Graphviz PNG output";')
s=s.replace('      reviewer.appendChild(text);','''      reviewer.appendChild(text);
      const type = formatEl.value === 'svg' ? 'image/svg+xml' : formatEl.value === 'json' ? 'application/json' : 'text/plain';
      downloadBtn.href = 'data:' + type + ';charset=utf-8,' + encodeURIComponent(result);
      downloadBtn.download = 'graphviz.' + formatEl.value;''')
change('    updateState()','  (function initEditorStable', '''  }

  editor.setTheme('ace/theme/twilight');
  editor.session.setMode('ace/mode/dot');
  editor.session.setValueAndRenderGraphImmediately = value => {
    editor.session.setValue(value);
    renderGraph();
  };
  editor.session.on('change', () => {
    ++ticket;
    clearTimeout(lastHD);
    downloadBtn.removeAttribute('href');
    lastHD = setTimeout(renderGraph, 250);
  });

''')
s=s.replace('  share.addEventListener','  shareEl.addEventListener')
s=s.replace("  if (params.has('raw')) {", """  work.start(params, copyToClipboard);
  if (params.has('raw')) {""")
Path('site/main.js').write_text(s)
