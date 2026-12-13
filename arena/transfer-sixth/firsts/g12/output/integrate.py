from pathlib import Path
s=Path('site/main.js').read_text()
def replace_range(a,b,new):
 global s
 i=s.index(a)
 s=s[:i]+new+s[s.index(b,i):]
s=s.replace("  const GraphvizOnline =", "  const review = window.reviewController;\n  const GraphvizOnline =")
s=s.replace("    document.documentElement.style.setProperty('--editor-width', `calc(50% - var(--splitter-width))`);","    review.setSplit(50);")
s=s.replace("      document.documentElement.style.setProperty('--editor-width', `${percentage}%`);","      review.setSplit(percentage);")
replace_range("  toggleBtn.addEventListener", "  //http://stackoverflow", """  // The same viewport and Ace instance survive pane changes.
  function resizeSVG() { review.resize(); }

""")
s=s.replace("    console.trace();\n    console.error(e);\n    show_status(\"error\", 500);","    show_status('');")
s=s.replace("    errorEl.appendChild(document.createTextNode(message));","    errorEl.appendChild(document.createTextNode(message));\n    review.error(message);")
replace_range("    let content = encodeURIComponent", "  function copyToClipboard", """    const rawContent = editor.getSession().getDocument().getValue();
    const compressedContent = LZString.compressToEncodedURIComponent(rawContent);
    const compressedUrl = new URL(location.href);
    for (const key of ["url", "raw", "review", "format"]) compressedUrl.searchParams.delete(key);
    compressedUrl.searchParams.set("engine", engineEl.value);
    compressedUrl.searchParams.set("compressed", compressedContent);
    compressedUrl.hash = "";
    shareURLEl.value = compressedUrl.toString();
    review.share(compressedUrl);
  }

""")
s=s.replace("  function renderGraph() {", """  let revision = 0;
  function renderGraph() {
    clearTimeout(lastHD);
    const request = ++revision;
    rawEl.disabled = formatEl.value !== 'svg';
    if (rawEl.disabled) rawEl.checked = false;
    downloadBtn.removeAttribute('href');""")
s=s.replace("    Viz.instance().then(function (viz) {","    Viz.instance().then(function (viz) {\n      if (request !== revision) return;")
s=s.replace("        updateOutput(result);","""        // Graphviz resolves DOT identifiers, ports, edge chains and subgraphs.
        const graph = JSON.parse(viz.renderString(dotContent, {engine: options.engine, format:'dot_json'}));
        review.prepare(graph, result);
        updateOutput(result, request);""")
s=s.replace("      show_error(err);\n    }).finally(() => {","      if (request === revision) show_error(err);\n    }).finally(() => {\n      if (request !== revision) return;")
s=s.replace('    show_status("rendering...");','    show_status("");').replace('      show_status("done", 500)','')
replace_range("    const updatedUrl = new URL", "  function updateOutput(result)", """    review.remember(true);
  }

""")
s=s.replace("function updateOutput(result)","function updateOutput(result, request)")
s=s.replace('var a = reviewer.querySelector("a");','var a = reviewer.querySelector(".rendered");')
s=s.replace('var a = document.createElement("a");','var a = document.createElement("div"); a.className = "rendered";')
s=s.replace('      svgPanZoom(result, {','      const viewport = svgPanZoom(result, {').replace('        controlIconsEnabled: true,','        controlIconsEnabled: false,\n        dblClickZoomEnabled: true,\n        minZoom: 0.03,\n        maxZoom: 80,')
s=s.replace("          , destroy: function () {","          , destroy: function () {")
s=s.replace('      });\n    } else if (formatEl.value == "png")','      });\n      review.attach(result, viewport);\n    } else if (formatEl.value == "png")')
s=s.replace("function (err, image) {\n        if (err)", "function (err, image) {\n        if (revision !== request) return;\n        if (err)")
s=s.replace('        image.setAttribute("title", "graphviz");','        image.setAttribute("alt", "Rendered graph");')
s=s.replace('      text.appendChild(document.createTextNode(result));','''      const mime = {svg:'image/svg+xml', json:'application/json', ps:'application/postscript'}[formatEl.value] || 'text/plain';
      downloadBtn.href = "data:" + mime + ";charset=utf-8," + encodeURIComponent(result);
      downloadBtn.download = "graphviz." + formatEl.value;
      text.tabIndex = 0;
      text.appendChild(document.createTextNode(result));''')
s=s.replace('  editor.setTheme("ace/theme/twilight");','''  editor.setTheme("ace/theme/tomorrow_night");
  editor.setOptions({fontSize:14, showPrintMargin:false, wrap:true, scrollPastEnd:0.25});
  editor.renderer.setScrollMargin(12,12);
  editor.textInput.getElement().setAttribute('aria-label', 'DOT source');
  ace.require('ace/ext/settings_menu').init(editor);''')
s=s.replace('    lastHD = setTimeout(renderGraph, 1500);','''    ++revision;
    downloadBtn.removeAttribute('href');
    lastHD = setTimeout(renderGraph, 300);''')
s=s.replace('  window.onpopstate = function (event) {\n    if (event.state != null && event.state.content != undefined) {\n      editor.getSession().setValue(decodeURIComponent(event.state.content));\n    }\n  };','''  window.onpopstate = function (event) {
    if (event.state && event.state.content !== undefined) {
      engineEl.value = event.state.engine;
      review.restore(event.state);
      const value = decodeURIComponent(event.state.content);
      if (editor.getValue() !== value) editor.session.setValueAndRenderGraphImmediately(value);
      else renderGraph();
    }
  };''')
s=s.replace("  share.addEventListener", "  shareEl.addEventListener")
s=s.replace("  if (params.has('raw')) {", """  review.mount(editor, renderGraph);
  document.documentElement.classList.add('ready');
  editor.resize(true);
  try {
  if (params.has('raw')) {""")
s=s.replace("  document.documentElement.classList.add('ready');\n\n})(document);","  } catch (error) { show_error(error); }\n\n})(document);")
Path('site/editor.js').write_text(s)
