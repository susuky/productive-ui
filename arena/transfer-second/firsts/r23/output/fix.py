from pathlib import Path
p=Path('site/main.js');s=p.read_text()
s=s.replace("const e=byIndex.get(g.id)||edges.find(e=>!e.g&&g.querySelector('title')?.textContent===e.from+(json.directed?'->':'--')+e.to);","""const title=g.querySelector('title')?.textContent;
  const e=edges.find(e=>!e.g&&title===e.from+(json.directed?'->':'--')+e.to)||byIndex.get(g.id);""")
s=s.replace("if(initial&&phone.matches&&selected!==null){","if(initial&&phone.matches&&selected!==null){")
s=s.replace(" node.g?.setAttribute('aria-pressed',id===selected);"," node.g?.setAttribute('aria-pressed',id===selected);")
s=s.replace("  if(type==='png'){","  if(type==='png'){")
s=s.replace("  updateDetail();\n  if(type", "  updateDetail();\n  if(type")
s=s.replace("function selectNode(id,navigate=true){","function selectNode(id,navigate=true){\n $('detail').scrollTop=0;")
s=s.replace(" editor.session.setScrollTop(s.scroll||0);"," editor.session.setScrollTop(s.scroll||0);")
s=s.replace("const loop=other.seen.has(id),meta=[];","const loop=other.seen.has(id),meta=[];")
s=s.replace("function attachPan(svg){","function attachPan(svg){")
s=s.replace("const v=await viz;","const v=await viz;")
s=s.replace(" $('shareurl').value=link(full);"," $('shareurl').value=link(full);")
s=s.replace("const tab=1;","")
s=s.replace("if(!location.search){","if(!location.search){")
s=s.replace(" if(!opts.includes('editable'))", """ for(const name of ['engine','format','raw','download','share']){
  if(opts.includes('show-'+name))root.classList.add('allow-'+name);
 }
 if(!opts.includes('editable'))""")
s=s.replace(" if(history.state?.workspace)return load(history.state.workspace);"," if(history.state?.workspace)return load(history.state.workspace);")
p.write_text(s)
p=Path('site/index.html')
p.write_text(p.read_text().replace('<title>','<link rel="icon" href="data:,"><title>').replace('<header id="options">','<h1 class="sr">Graphviz Online</h1><header id="options">'))
