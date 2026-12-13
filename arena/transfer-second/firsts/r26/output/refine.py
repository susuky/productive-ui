from pathlib import Path
p=Path('site/main.js'); s=p.read_text()
s=s.replace("const paths=new Map(Array.from(svg.querySelectorAll('g.edge'),g=>[g.id,g]));", """const paths=new Map();
    for(const g of svg.querySelectorAll('g.edge')){
      const name=g.querySelector('title')?.textContent;
      if(!paths.has(name))paths.set(name,[]);
      paths.get(name).push(g);
    }""")
s=s.replace("const g=paths.get(obj.id)||paths.get('edge'+(obj._gvid+1));","""const link=directed?'->':'--';
      const key=src+(obj.tailport?':'+obj.tailport:'')+link+dst+(obj.headport?':'+obj.headport:'');
      const g=(paths.get(key)||paths.get(src+link+dst))?.shift();""")
s=s.replace('if(!viewport && mobile.matches && selected!==null && nodes.get(selected)?.g){',"""if(!viewport && mobile.matches && selected!==null && nodes.get(selected)?.g){""")
s=s.replace("""pz.zoom(Math.max(.91,Math.min(5,14/(parseFloat(label.getAttribute('font-size')||14)*pz.getSizes().realZoom))));
        requestAnimationFrame(()=>{if(pz===instance)center()});""","""const node=nodes.get(selected);
        const nearby=[node.g,...node.incoming.map(e=>nodes.get(e.src).g),...node.outgoing.map(e=>nodes.get(e.dst).g)].filter(Boolean);
        const boxes=nearby.map(g=>g.getBBox());
        const width=Math.max(...boxes.map(b=>b.x+b.width))-Math.min(...boxes.map(b=>b.x));
        const size=parseFloat(label.getAttribute('font-size')||14);
        const scale=Math.min(15/size,Math.max(11/size,(review.clientWidth-16)/width));
        pz.zoom(Math.max(.91,Math.min(6,.91*scale/pz.getSizes().realZoom)));
        requestAnimationFrame(()=>{
          if(pz!==instance)return;
          const area=review.getBoundingClientRect();
          const positions=nearby.map(g=>g.getBoundingClientRect());
          const left=Math.min(...positions.map(n=>n.left)), right=Math.max(...positions.map(n=>n.right));
          const top=Math.min(...positions.map(n=>n.top)), bottom=Math.max(...positions.map(n=>n.bottom));
          if(right-left<=area.width && bottom-top<=area.height)
            pz.panBy({x:area.left+(area.width-left-right)/2,y:area.top+(area.height-top-bottom)/2});
          else center();
        });""")
s=s.replace("if(!g)continue;\n      g.setAttribute('role','button')","if(!g)continue;\n      g.setAttribute('role','button')")
s=s.replace("if(first && !presentation){","""if(graph.name && graph.name!=='%3')document.title=graph.name+' · Graphviz Online';
    if(first && !presentation){""")
s=s.replace("if(visual){\n        review.append(result);","""if(visual){
        review.append(result);""")
s=s.replace("const inf=input && $('trace').value!=='out',outf=output && $('trace').value!=='in';","""const inf=input && $('trace').value!=='out',outf=output && $('trace').value!=='in';""")
s=s.replace("for(const e of edges)mark(e.g,incomingEdges.has(e),outgoingEdges.has(e));","""for(const e of edges){
      const incomingEdge=incomingEdges.has(e), outgoingEdge=outgoingEdges.has(e);
      const both=incomingEdge&&outgoingEdge&&$('trace').value==='both';
      mark(e.g,incomingEdge&&(!both||e.src!==selected||e.dst===selected),outgoingEdge&&(!both||e.dst!==selected||e.src===selected));
    }""")
s=s.replace("if(!g)return;\n      const inf","if(!g)return;\n      const inf")
s=s.replace("if(n.g)","if(n.g)")
s=s.replace("let viewport = null, pz = null, lastSize, first = true, restoring = false;","let viewport = null, pz = null, lastSize, first = true, restoring = false;")
p.write_text(s)
p=Path('output/test.cjs')
s=p.read_text().replace("assert.deepEqual(data.notes,[['review_design',A],['review_access',B]]);","assert.deepEqual(new Map(data.notes),new Map([['review_design',A],['review_access',B]]));")
p.write_text(s)
