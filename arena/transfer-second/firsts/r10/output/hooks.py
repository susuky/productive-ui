from pathlib import Path
s=Path('input/product/main.js').read_text()
def cut(begin,end,replacement):
 global s
 a=s.index(begin);b=s.index(end,a)
 s=s[:a]+replacement+s[b:]
cut('  let resizeSVGTimer','  //http:', '''  function resizeSVG() {
    editor.resize(true);
    Notes.resize();
  }
  new ResizeObserver(resizeSVG).observe(reviewElement);
  new ResizeObserver(()=>editor.resize(true)).observe(editorPaneElement);

''')
s=s.replace('    console.trace();\n    console.error(e);\n    show_status("error", 500);','    Notes.error(e);').replace('    el_stetus.innerHTML = text;', '    el_stetus.textContent = text;')
cut('  function copyShareURL','  function renderGraph()', '''  let vizPromise, revision = 0;
''')
s=s.replace('    reviewer.classList.add("working");','''    const active = ++revision;
    clearTimeout(lastHD);
    reviewer.classList.add("working");''').replace('    show_status("rendering...");\n    Viz.instance().then(function (viz) {','''    (vizPromise ||= Viz.instance()).then(function (viz) {
      if(active !== revision) return;''').replace('        updateOutput(result);','''        const model = JSON.parse(viz.renderString(dotContent,{format:"json0",engine:options.engine}));
        Notes.before();
        updateOutput(result,active);
        Notes.render(model, reviewer.querySelector("svg"));''').replace('      show_status("done", 500)','')
cut('  function updateState()', '  function updateOutput(result)', '')
s=s.replace('function updateOutput(result)', 'function updateOutput(result,active)').replace('controlIconsEnabled: true,','controlIconsEnabled: false,\n        maxZoom: 40,').replace("            // Enable pinch","""            this.hammer.on('tap', ev=> {
              if(ev.pointerType==='touch') Notes.tap(ev.target);
            });
            // Enable pinch""")
s=s.replace('        if (err) {','        if (active !== revision) return;\n        if (err) {')
s=s.replace('      text.appendChild(document.createTextNode(result));','''      downloadBtn.href = 'data:text/plain;charset=utf-8,'+encodeURIComponent(result);
      downloadBtn.download = 'graphviz.'+formatEl.value;
      text.appendChild(document.createTextNode(result));''').replace('    updateState()','')
s=s.replace('  editor.setTheme','''  editor.setOptions({fontSize:"14px",showPrintMargin:false,wrap:true,scrollPastEnd:.15});
  editor.renderer.setScrollMargin(12,12);
  editor.setTheme''')
s=s.replace('    clearTimeout(lastHD);\n    if (renderGraphImmediately)', '    clearTimeout(lastHD);\n    Notes.dirty();\n    if (renderGraphImmediately)').replace('setTimeout(renderGraph, 1500)','setTimeout(renderGraph, 350)')
cut('  window.onpopstate', '  (function initEditorStable', '')
s=s.replace('  share.addEventListener("click", copyShareURL);','  Notes.init(editor,renderGraph);')
s=s.replace("  if (params.has('raw')) {","""  if (Notes.start(params)) {
    renderGraph();
  } else if (params.has('raw')) {""")
s=s.replace("  document.documentElement.classList.add('ready');","""  document.documentElement.classList.add('ready');
  editor.resize(true);""")
Path('site/main.js').write_text(s)
