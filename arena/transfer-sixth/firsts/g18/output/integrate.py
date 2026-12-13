from pathlib import Path
s=Path('site/upstream/main.js').read_text()
def replace(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b)
def section(a,b,body):
    global s
    i=s.index(a)
    j=s.index(b,i)
    s=s[:i]+body+'\n\n'+s[j:]
replace("querySelector('#github-link')","querySelector('#brand')")
section("  toggleBtn.addEventListener","  //http://stackoverflow",'''  let currentZoom, prevReviewRect, resizeSVGTimer;
  function resizeSVG({ throttle } = {}) {
    if (throttle) {
      clearTimeout(resizeSVGTimer);
      resizeSVGTimer = setTimeout(resizeSVG, 80);
      return;
    }
    editor.resize(true);
    if (!currentZoom || !prevReviewRect) return;
    const rect = reviewElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dw = rect.width - prevReviewRect.width;
    const dh = rect.height - prevReviewRect.height;
    if (!dw && !dh) return;
    const pan = currentZoom.getPan();
    const sizes = currentZoom.getSizes();
    const centered = Math.abs(pan.x + sizes.viewBox.width * sizes.realZoom / 2 - prevReviewRect.width / 2) < 2
      && Math.abs(pan.y + sizes.viewBox.height * sizes.realZoom / 2 - prevReviewRect.height / 2) < 2;
    const wasFitted = centered && Math.abs(currentZoom.getZoom() - 1) < 0.01;
    currentZoom.resize();
    if (wasFitted) currentZoom.fit().center();
    else currentZoom.panBy({x:dw / 2,y:dh / 2});
    prevReviewRect = rect;
  }
  new ResizeObserver(() => resizeSVG()).observe(reviewElement);
  new ResizeObserver(() => editor.resize(true)).observe(editorPaneElement);''')
replace('console.trace();\n    console.error(e);','review.failed();\n    downloadBtn.removeAttribute("href");')
section('  function copyShareURL(e)', '  function copyToClipboard', '''  function copyShareURL() {
    // Use GraphvizOnline's compressed URL directly. No third-party shortener.
    const rawContent = editor.getSession().getDocument().getValue();
    const compressedContent = LZString.compressToEncodedURIComponent(rawContent);
    const compressedUrl = new URL(location.href);
    for (const name of ["raw", "url", "presentation", "format"]) compressedUrl.searchParams.delete(name);
    compressedUrl.searchParams.set("compressed", compressedContent);
    compressedUrl.searchParams.set("engine", engineEl.value);
    compressedUrl.searchParams.set("review", review.encode());
    compressedUrl.hash = "";
    shareURLEl.value = compressedUrl.toString();
    review.share();
  }''')
replace('  function renderGraph() {','''  let version = 0;
  const renderer = Viz.instance();
  function renderGraph() {
    const rendering = ++version;
    downloadBtn.removeAttribute("href");''')
replace('    Viz.instance().then(function (viz) {','    renderer.then(function (viz) {\n      if (rendering !== version) return;')
replace('        updateOutput(result);','''        // Never interpret DOT syntax or labels as IDs. Use the Graphviz node/edge table.
        const data = viz.render(dotContent, { engine: engineEl.value, format: "dot_json" });
        updateOutput(result, rendering);
        review.render(JSON.parse(data.output));''')
replace('      show_status("done", 500)','      show_status("", 0)')
section('    const updatedUrl = new URL(window.location)', '  function updateOutput', '''    review.persist(true);
  }''')
replace('  function updateOutput(result) {','''  function updateOutput(result, rendering) {
    if (currentZoom) currentZoom.destroy();
    currentZoom = null;
    const isDiagram = formatEl.value === "svg" && !rawEl.checked;
    document.documentElement.classList.toggle("output-mode", !isDiagram);''')
replace('      svgPanZoom(result, {','      prevReviewRect = reviewer.getBoundingClientRect();\n      currentZoom = svgPanZoom(result, {')
replace('        controlIconsEnabled: true,','        controlIconsEnabled: false,')
replace('        if (err) {','        if (version !== rendering) return;\n        if (err) {')
replace('      text.appendChild(document.createTextNode(result));','''      const media = {json:"application/json", svg:"image/svg+xml", ps:"application/postscript"};
      downloadBtn.download = "graphviz." + formatEl.value;
      downloadBtn.href = "data:" + (media[formatEl.value] || "text/plain") + ";charset=utf-8," + encodeURIComponent(result);
      text.appendChild(document.createTextNode(result));''')
replace('    updateState()\n  }','  }')
section('  let renderGraphImmediately = false;', '  (function initEditorStableWidthGutterRenderer()', '''  editor.setTheme("ace/theme/twilight");
  editor.getSession().setMode("ace/mode/dot");
  editor.setFontSize(14);
  editor.setShowPrintMargin(false);
  editor.setOptions({wrap:true});
  let loading = false;
  editor.getSession().setValueAndRenderGraphImmediately = (value) => {
    clearTimeout(lastHD);
    loading = true;
    editor.getSession().setValue(value);
    loading = false;
    renderGraph();
  };
  editor.getSession().on("change", function () {
    if (loading) return;
    clearTimeout(lastHD);
    ++version;
    downloadBtn.removeAttribute("href");
    lastHD = setTimeout(renderGraph, 300);
  });''')
replace('  formatEl.addEventListener("change", renderGraph);','''  const review = createReview({editor, engineEl, formatEl, rawEl, copyToClipboard, resizeSVG,
    zoom:()=>currentZoom, renderGraph});
  formatEl.addEventListener("change", () => {
    if (formatEl.value !== "svg") rawEl.checked = false;
    renderGraph();
  });''')
replace('  share.addEventListener("click", copyShareURL);','  shareEl.addEventListener("click", copyShareURL);')
replace("  if (params.has('raw')) {", """  review.restore(params);
  if (params.has('raw')) {""")
replace("        review.render(JSON.parse(data.output));","        review.render(JSON.parse(data.output));\n        updateState();")
Path('site/main.js').write_text(s)

