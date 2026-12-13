from pathlib import Path
f=Path("site/review.js")
s=f.read_text().replace("let loading = false, lastView = 'split', reviewLink = false, error = false;","let loading = false, lastView = 'split', reviewLink = false, error = false;")
s=s.replace('let source = \'\', activeEngine, name, outputUrl, pan, renderTimer, statusTimer, savedTimer;', 'let source = \'\', activeEngine, name, outputUrl, pan, renderTimer, statusTimer;').replace('    clearTimeout(savedTimer);\n','')
s=s.replace("if(result.status!=='success')throw new Error(result.errors.find(x=>x.level==='error')?.message||result.errors[0]?.message||'Enter a DOT graph.');","""const failure=result.errors.find(x=>x.level==='error');
      if(failure || result.status!=='success'){
        const message=failure?.message||result.errors[0]?.message||'Enter a DOT graph.';
        throw new Error(message.includes('has no position')?message+'. Set a pos attribute for every node or choose another engine.':message);
      }""")
s=s.replace("if(example && text && labels.get(label)>1) {","""if(text && labels.get(label)>1 && el.querySelectorAll('text').length===1 &&
         Number(text.getAttribute('font-size'))<=15 && Number(text.getAttribute('font-size'))>=12 &&
         el.getBBox().height>=29 && el.getBBox().width>=id.length*4.6) {""")
s=s.replace("sub.setAttribute('font-size','8.6');","sub.setAttribute('font-size','8.6');\n        sub.setAttribute('font-family','sans-serif');")
s=s.replace("n.el.classList.toggle('has-note',notes.has(n.id));","""const marker=n.el.querySelector('.note-marker');
      if(!notes.has(n.id)) marker?.remove();
      else if(!marker) {
        const box=n.el.getBBox(),dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
        dot.setAttribute('class','note-marker');
        dot.setAttribute('cx',box.x+box.width-4);
        dot.setAttribute('cy',box.y+2);
        dot.setAttribute('r',3.3);
        n.el.append(dot);
      }""")
s=s.replace("if(initialChoice && !graph.has(selected))selected=example?'check_east':graph.keys().next().value??null;","""if(initialChoice && !graph.has(selected)){
      const duplicate=[...graph.values()].find(n=>labels.get(n.label)>1);
      selected=duplicate?.id??graph.keys().next().value??null;
    }""")
s=s.replace("function buildGraph(svg,model,example)", "function buildGraph(svg,model)").replace("buildGraph(svg,model,example);","buildGraph(svg,model);")
s=s.replace("const example=dot.trim()===sample.trim();","const matchesCanvas=model.bgcolor==='#f7f8fb' && model.objects?.every(n=>n.fillcolor==='#e7edff');").replace("canvas.classList.toggle('sample',example);","canvas.classList.toggle('sample',!!matchesCanvas);")
s=s.replace('if (!renderer) renderer=await viz;', 'if (!renderer) renderer=await viz;')
s=s.replace('    selected=state.selected??null;',"""    graph=new Map(); links=[];
    pan?.destroy();pan=null;current=null;rendered=null;
    canvas.replaceChildren();
    $('#text').replaceChildren();
    $('#counts').textContent='';
    selected=state.selected??null;""")
s=s.replace("    if(!startup) {","    if(!startup) {\n      options();showNode();")
s=s.replace("    if (loading) return;","    if (loading) return;")
f.write_text(s)
f=Path('site/review.css')
s=f.read_text().replace('.links section>div{max-height:60px}', '.links section>div{max-height:78px}')
s+='''\n.note-marker{fill:#fdb22f;stroke:white;stroke-width:1.15;pointer-events:none}
#review .graph>polygon[fill="white"][stroke="none"]{fill:transparent}
#editor-pane .ace_content{font-variant-ligatures:none}
#ace_settingsmenu .ace_optionsMenuEntry button[ace_selected_button=true]{background:#eeebff;box-shadow:none;color:#4133b9}
body:has(#ace_settingsmenu) .ace_closeButton{display:none}
#ace_settingsmenu td select,#ace_settingsmenu td input[type=number]{border-radius:5px;border:1px solid #c5cde0;padding:4px;background:white}
#ace_settingsmenu tr.ace_optionsMenuEntry>td:first-child{color:#3b4761}
#ace_settingsmenu input[type=checkbox]{accent-color:#5141d5;width:16px;height:16px}
#ace_settingsmenu #closeSettings{height:36px;z-index:1}
@media(max-width:700px){body #ace_settingsmenu{min-width:min(270px,89vw);padding-inline:18px}}
'''
f.write_text(s)
