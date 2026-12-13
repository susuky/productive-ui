from pathlib import Path
p=Path('output/app.js')
s=p.read_text().replace("    const groups=Array.from(svg.querySelectorAll('g.edge'));\n    const byId=new Map(groups.map(el=>[el.id,el]));\n    for (const edge of edges)\n      edge.el=byId.get(edge.id||'edge'+(edge._gvid+1));", """    // Graphviz can assign SVG order independently of the JSON edge numbers.
    // Match exact Graphviz titles, including any ports, without splitting node IDs.
    const groups=new Map();
    for (const group of svg.querySelectorAll('g.edge')) {
      const name=group.querySelector('title')?.textContent;
      if (!groups.has(name)) groups.set(name,[]);
      groups.get(name).push(group);
    }
    for (const edge of edges) {
      const a=edge.from.name+(edge.tailport?':'+edge.tailport:'');
      const b=edge.to.name+(edge.headport?':'+edge.headport:'');
      const group=groups.get(a+'->'+b) || groups.get(a+'--'+b) || groups.get(b+'--'+a);
      if (group?.length) edge.el=group.shift();
    }""")
s=s.replace("zoom?.zoomOut()","zoom?.zoomBy(1/1.5)").replace("zoom?.zoomIn()","zoom?.zoomBy(1.5)")
s=s.replace("""  $('fit').onclick""","""  function focusNode() {
    const el=nodes.get(selected)?.el;
    if(!el || !zoom) return;
    const b=el.getBoundingClientRect(),c=svg.getBoundingClientRect();
    if(!b.width || !c.width) return;
    zoom.panBy({x:c.left+c.width/2-b.left-b.width/2,y:c.top+c.height/2-b.top-b.height/2});
    zoom.zoomBy(Math.max(1,Math.min(1.25*svg.viewBox?.baseVal?.width||10,Math.min(100,c.width*.28)/b.width)));
    view=readView();
    queueState();
  }
  $('focus').onclick=focusNode;
  $('fit').onclick""")
s=s.replace("Math.min(1.25*svg.viewBox?.baseVal?.width||10,Math.min(100,c.width*.28)/b.width)","Math.min(100,c.width*.28)/b.width")
s=s.replace("    $('clear').disabled=", "    $('focus').disabled=$('clear').disabled=")
s=s.replace("    restoreView();\n  }\n  function show_error","""    const firstMobileView=phone.matches && !view && !root.classList.contains('hide-editor-toggle');
    restoreView();
    if (firstMobileView) requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if (zoom && nodes.get(selected)?.el?.getBoundingClientRect().width<58) focusNode();
    }));
  }
  function show_error""")
s=s.replace("    const node=nodes.get(name);\n      if(!node)", "    const node=nodes.get(name);\n      if(!node)")
s=s.replace("    if (!ready || replacing || !valid) return;", "    if (!ready || replacing || !valid) return;")
s=s.replace("  let defaultDOT = editor.getValue(), pendingSource = null;", "  const defaultDOT = editor.getValue();")
s=s.replace("  editor.setTheme", "  editor.setTheme")
p.write_text(s)
p=Path('output/build.py')
s=p.read_text().replace(" 'fit':'", " 'focus':'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M3 12h4m10 0h4M12 3v4m0 10v4M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',\n 'fit':'")
s=s.replace('<button id="minus"','<button id="focus" title="Center selected node" aria-label="Center selected node">@focus</button><button id="minus"')
s=s.replace("app=Path", "gutter=gutter.replace('gutterPad + row','gutterPad + (row+1)')\napp=Path")
p.write_text(s)

