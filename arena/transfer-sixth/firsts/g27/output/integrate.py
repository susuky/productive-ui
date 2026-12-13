from pathlib import Path
s=Path('input/product/main.js').read_text()
def cut(a,b,c):
 global s
 start=s.index(a)
 end=s.index(b,start)
 s=s[:start]+c+s[end:]
cut("  toggleBtn.addEventListener","  //http://stackoverflow.com",'''  function resizeSVG() {
    editor.resize(true);
    review.resize();
  }
  splitter.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    handleMouseMoveWhileDraggingSplitter({
      clientX: splitter.offsetLeft + (event.key === 'ArrowLeft' ? -30 : 30)
    });
  });
  splitter.addEventListener('dblclick', () => requestAnimationFrame(resizeSVG));
  new ResizeObserver(() => resizeSVG()).observe(reviewElement);

''')
s=s.replace('if (percentage >= 10 && percentage <= 90)', 'if (percentage >= 20 && percentage <= 74)')
s=s.replace('    console.trace();','    review.error(e);').replace('    console.error(e);','    downloadBtn.removeAttribute("href");')
s=s.replace('    show_status("error", 500);','    show_status("");')
s=s.replace('    el_stetus.innerHTML = text;', '    el_stetus.textContent = text;')
cut('  function copyShareURL(', '  function copyToClipboard(','''  function copyShareURL() {
    const compressedUrl = new URL(location.href);
    compressedUrl.search = "";
    compressedUrl.hash = "";
    compressedUrl.searchParams.set("engine", engineEl.value);
    compressedUrl.searchParams.set("compressed", LZString.compressToEncodedURIComponent(editor.getValue()));
    compressedUrl.searchParams.set("review", review.encode());
    review.share(compressedUrl.href);
  }

''')
cut('  function renderGraph() {','  function updateState()', '''  let generation = 0;
  const review = createReview({editor, reviewElement, engineEl, formatEl, rawEl,
    updateState, renderGraph, copyToClipboard, show_status});
  function renderGraph() {
    clearTimeout(lastHD);
    const version = ++generation;
    reviewer.classList.add("working");
    downloadBtn.removeAttribute("href");
    Viz.instance().then(viz => {
      if (version !== generation) return;
      const dot = editor.getValue(), engine = engineEl.value;
      const format = formatEl.value === "png" ? "svg" : formatEl.value;
      // Both projections use the same graph, layout and resolved node identities.
      const result = viz.renderFormats(dot, [format, "json0"], {engine});
      if (result.status !== "success") {
        show_error(result.errors.find(e => e.level === "error") || result.errors[0] || result);
        return;
      }
      const meta = JSON.parse(result.output.json0);
      const output = format === "svg"
        ? parser.parseFromString(result.output.svg, "image/svg+xml").documentElement
        : { ...result, output: result.output[format] };
      review.prepare(meta);
      updateOutput(output, version);
    }).catch(error => {
      if (version === generation) show_error(error);
    }).finally(() => {
      if (version === generation) reviewer.classList.remove("working");
    });
  }

''')
cut('    // Hash','    const updateOutputEvent', '''    const content = encodeURIComponent(editor.getValue());
    updatedUrl.hash = content;
    for (const key of ["raw","compressed","url"]) updatedUrl.searchParams.delete(key);
    updatedUrl.searchParams.set("engine", engineEl.value);
    if (updatedUrl.searchParams.has("format")) updatedUrl.searchParams.set("format",formatEl.value);
    updatedUrl.searchParams.set("review", review.encode());
    updatedUrl.search = updatedUrl.searchParams.toString().replaceAll('%2C', ',');
    try {
      review.writeURL(updatedUrl, {content, engine:engineEl.value, review:updatedUrl.searchParams.get("review")});
    } catch {
      show_status("Use Save review to keep a file copy.", 3500);
    }
  }

  function updateOutput(result, version) {
''')
s=s.replace('    var text = reviewer.querySelector("#text");','    review.detach();\n    var text = reviewer.querySelector("#text");')
s=s.replace('      svgPanZoom(result, {','''      review.decorate(result);
      const controller = svgPanZoom(result, {''')
s=s.replace('        controlIconsEnabled: true,','        controlIconsEnabled: false,')
s=s.replace('    } else if (formatEl.value == "png") {','      review.attach(result, controller);\n    } else if (formatEl.value == "png") {')
s=s.replace('        if (err) {','        if (version !== generation) return;\n        if (err) {')
s=s.replace('      text.appendChild(document.createTextNode(result));','''      const mime = {svg:"image/svg+xml",json:"application/json",ps:"application/postscript"}[formatEl.value] || "text/plain";
      downloadBtn.href = "data:" + mime + ";charset=utf-8," + encodeURIComponent(result);
      downloadBtn.download = "graphviz." + formatEl.value;
      text.appendChild(document.createTextNode(result));''')
s=s.replace('  editor.setTheme("ace/theme/twilight");','''  editor.setTheme("ace/theme/twilight");
  editor.setOptions({showPrintMargin:false, wrap:true, scrollPastEnd:0.25});
  editor.renderer.setScrollMargin(14,16,0,0);
  editor.renderer.setPadding(12);''')
cut('  editor.getSession().setValueAndRenderGraphImmediately', '  (function initEditorStableWidthGutterRenderer', '''  editor.getSession().setValueAndRenderGraphImmediately = value => {
    editor.getSession().setValue(value);
    renderGraph();
  };
  editor.getSession().on("change", function () {
    clearTimeout(lastHD);
    generation++;
    downloadBtn.removeAttribute("href");
    lastHD = setTimeout(renderGraph, 350);
  });

  window.onpopstate = function (event) {
    if (!event.state?.content) { location.reload(); return; }
    const next = decodeURIComponent(event.state.content);
    review.restore(event.state.review);
    if (event.state.engine) engineEl.value = event.state.engine;
    if (next !== editor.getValue()) editor.getSession().setValue(next);
    renderGraph();
  };

''')
s=s.replace('  share.addEventListener','  shareEl.addEventListener')
s=s.replace("    classList.add('editor-collapsed'", "    classList.add('presentation', 'editor-collapsed'")
s=s.replace("  if (params.has('raw')) {", """  review.init(params);
  if (params.has('raw')) {""")
s=s.replace('    fetch(url)', '    fetch(url, {mode:"same-origin"})')
s=s.replace("  document.documentElement.classList.add('ready');", "  document.documentElement.classList.add('ready');\n  requestAnimationFrame(resizeSVG);")
Path('site/main.js').write_text(s)
