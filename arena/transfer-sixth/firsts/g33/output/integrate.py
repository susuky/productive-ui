from pathlib import Path
s=Path("input/product/main.js").read_text()
def replace(a,b,part):
    global s
    start=s.index(a)
    s=s[:start]+part+s[s.index(b,start):]
replace('  // Splitter','  //http://stackoverflow', '''  let panZoom = null;
  let revision = 0;

  function setEditorWidth(width) {
    const px = Math.max(220, Math.min(innerWidth - 330, width));
    document.documentElement.style.setProperty('--editor-width', px + 'px');
    splitter.setAttribute('aria-valuenow', Math.round(100 * px / innerWidth));
  }
  splitter.addEventListener('dblclick', () => setEditorWidth(innerWidth / 2));
  splitter.addEventListener('pointerdown', e => {
    splitter.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  splitter.addEventListener('pointermove', e => {
    if (splitter.hasPointerCapture(e.pointerId)) setEditorWidth(e.clientX);
  });
  splitter.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      setEditorWidth(editorPaneElement.offsetWidth + (e.key === 'ArrowLeft' ? -20 : 20));
      e.preventDefault();
    }
  });
  const resize = new ResizeObserver(() => {
    editor.resize(true);
    if (!panZoom || !reviewElement.clientWidth || !reviewElement.clientHeight) return;
    const { width, height } = panZoom.getSizes();
    const dx = reviewElement.clientWidth - width;
    const dy = reviewElement.clientHeight - height;
    if (!dx && !dy) return;
    panZoom.resize();
    if (Math.abs(panZoom.getZoom() - 1) < 0.01) {
      panZoom.fit().center();
    } else {
      panZoom.panBy({x: dx / 2, y: dy / 2});
    }
  });
  resize.observe(editorPaneElement);
  resize.observe(reviewElement);

''')
replace('  // if the editor','  function show_status','''  const review = createGraphReview({
    editor, engineEl, formatEl, rawEl, shareURLEl, updateState, renderGraph, show_error,
    show_status, copyToClipboard, panZoom: () => panZoom
  });

''')
s=s.replace('el_stetus.innerHTML', 'el_stetus.textContent')
replace('    console.trace();','    reviewer.classList.remove("working");','''    show_status("");
    errorEl.hidden = false;
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled', 'true');
''')
replace('  function copyShareURL', '  function copyToClipboard','''  // Local compressed URL from the upstream Share fallback.
  function copyShareURL() {
    const rawContent = editor.getSession().getDocument().getValue();
    const compressedContent = LZString.compressToEncodedURIComponent(rawContent);
    const compressedUrl = new URL(location.href);
    for (const key of ["raw", "url", "compressed"]) compressedUrl.searchParams.delete(key);
    compressedUrl.searchParams.set("engine", engineEl.value);
    compressedUrl.searchParams.set("compressed", compressedContent);
    review.share(compressedUrl);
  }

''')
replace('  function renderGraph()', '    const updateOutputEvent', '''  const vizReady = Viz.instance();
  function renderGraph() {
    clearTimeout(lastHD);
    const current = ++revision;
    reviewer.classList.add("working");
    show_status("Rendering…");
    downloadBtn.removeAttribute('href');
    downloadBtn.setAttribute('aria-disabled', 'true');
    vizReady.then(viz => {
      if (current !== revision) return;
      const format = formatEl.value === "png" ? "svg" : formatEl.value;
      const source = editor.getValue();
      const result = viz.renderFormats(source, [format, "dot_json"], { engine: engineEl.value });
      if (result.status !== "success") {
        show_error(result.errors.find(e => e.level === "error") || result.errors[0] || result);
        return;
      }
      const graph = JSON.parse(result.output.dot_json);
      const output = format === "svg"
        ? parser.parseFromString(result.output.svg, "image/svg+xml").documentElement
        : {...result, output: result.output[format]};
      if (format === 'svg' && output.localName !== 'svg') throw Error('Invalid SVG output');
      updateOutput(output, current);
      review.bind(graph, source);
      updateState();
    }).catch(show_error).finally(() => {
      if (current === revision) {
        reviewer.classList.remove('working');
        show_status("");
      }
    });
  }

  function updateState(replace = false) {
    const updateStateEvent = new Event('updateState', {cancelable: true});
    GraphvizOnline.dispatchEvent(updateStateEvent);
    if (updateStateEvent.defaultPrevented) return;
    const updatedUrl = new URL(location.href);
    const content = encodeURIComponent(editor.getValue());
    const meta = review.meta();
    updatedUrl.hash = content + (meta ? '#review=' + meta : '');
    for (const key of ['raw', 'url', 'compressed']) updatedUrl.searchParams.delete(key);
    updatedUrl.searchParams.set('engine', engineEl.value);
    if (updatedUrl.searchParams.has('format')) updatedUrl.searchParams.set('format', formatEl.value);
    updatedUrl.search = updatedUrl.searchParams.toString().replaceAll('%2C', ',');
    const method = replace || !history.state || updatedUrl.href === location.href ? 'replaceState' : 'pushState';
    history[method]({content, engine: engineEl.value, meta}, '', updatedUrl);
  }

  function updateOutput(result, current) {
''')
replace('    var text = reviewer.querySelector','    if (!result)', '''    if (panZoom) {
      panZoom.destroy();
      panZoom = null;
    }
    reviewer.replaceChildren();
    errorEl.hidden = true;
    errorEl.textContent = "";
    downloadBtn.removeAttribute('aria-disabled');
''')
s=s.replace('      svgPanZoom(result, {','      panZoom = svgPanZoom(result, {').replace('controlIconsEnabled: true','controlIconsEnabled: false')
s=s.replace('        if (err) {','        if (current !== revision) return;\n        if (err) {')
s=s.replace('      text.appendChild(document.createTextNode(result));','''      const type = {svg:"image/svg+xml", json:"application/json", ps:"application/postscript"}[formatEl.value] || "text/plain";
      downloadBtn.href = "data:" + type + ";charset=utf-8," + encodeURIComponent(result);
      downloadBtn.download = "graphviz." + formatEl.value;
      text.appendChild(document.createTextNode(result));''')
replace('    updateState()\n  }','  (function initEditorStable', '''  }

  editor.setTheme("ace/theme/twilight");
  editor.getSession().setMode("ace/mode/dot");
  editor.setFontSize(14);
  editor.session.setUseWrapMode(true);
  editor.setOption('showPrintMargin', false);
  editor.renderer.setPadding(12);
  editor.renderer.setScrollMargin(12, 12);
  editor.getSession().setValueAndRenderGraphImmediately = (value) => {
    editor.getSession().setValue(value);
    renderGraph();
  }
  editor.getSession().on("change", () => {
    clearTimeout(lastHD);
    ++revision;
    downloadBtn.removeAttribute("href");
    downloadBtn.setAttribute("aria-disabled","true");
    lastHD = setTimeout(renderGraph, 320);
  });

  window.onpopstate = ({ state }) => {
    if (state?.content !== undefined) {
      engineEl.value = state.engine;
      review.restore(state.meta);
      editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(state.content));
    }
  };

''')
s=s.replace('  share.addEventListener', '  shareEl.addEventListener')
s=s.replace("  if (params.has('raw')) {", """  review.init(params);
  document.documentElement.classList.add('ready');
  const [prefix, metadata] = location.hash.split('#review=');
  const encodedSource = prefix.substring(1);
  if (metadata) review.restore(metadata);
  if (params.has('raw')) {""")
s=s.replace('    fetch(url)',"""    if (new URL(url, location.href).origin !== location.origin) {
      show_error(new Error("Only local graph URLs are available. Use Open review to load a DOT file."));
      return;
    }
    fetch(url)""")
s=s.replace("  } else if (location.hash.length > 1) {\n    editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(location.hash.substring(1)));","  } else if (encodedSource) {\n    editor.getSession().setValueAndRenderGraphImmediately(decodeURIComponent(encodedSource));")
s=s.replace("  document.documentElement.classList.add('ready');\n\n})(document);","})(document);")
Path('site/main.js').write_text(s)
