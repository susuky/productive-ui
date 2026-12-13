from pathlib import Path
p=Path('site/notes.js')
s=p.read_text()
s=s.replace("let editor, renderNow", "let direction='both', editor, renderNow")
s=s.replace("depth:$('depth').value,panel", "depth:$('depth').value,direction,panel")
s=s.replace("    selected=s.selected??null;", """    selected=s.selected??null;
    direction=['in','out'].includes(s.direction)?s.direction:'both';""")
s=s.replace("      svg.dataset.trace=!has?", """      if(model.directed){
        if(direction==='in') out=false;
        if(direction==='out') into=false;
      }
      svg.dataset.trace=!has?""")
s=s.replace("      block.append(el('h3',name+' · '+items.result.size));", """      const heading=el('h3');
      if(model.directed){
        const toggle=el('button',name+' · '+items.result.size);
        toggle.title='Highlight '+name.toLowerCase()+' paths only';
        toggle.setAttribute('aria-pressed',String(direction===dir));
        toggle.onclick=()=>{direction=direction===dir?'both':dir;trace();save();};
        heading.append(toggle);
      }else heading.textContent=name+' · '+items.result.size;
      block.append(heading);""")
s=s.replace("    panel=panelName;", """    panel=panelName;
    direction='both';""")
s=s.replace("      for(const g of svg.querySelectorAll('g.edge'))groups.set(g.id,g);", """      // SVG edge numbers use input order. JSON edge numbers follow Graphviz's traversal.
      for(const g of svg.querySelectorAll('g.edge')){
        const title=g.querySelector('title')?.textContent;
        if(!groups.has(title))groups.set(title,[]);
        groups.get(title).push(g);
      }""")
s=s.replace("""      const edge={from:ids.get(e.tail),to:ids.get(e.head),svg:groups.get(e.id||'edge'+(e._gvid+1))};""", """      const from=ids.get(e.tail),to=ids.get(e.head),join=data.directed?'->':'--';
      const label=from+(e.tailport?':'+e.tailport:'')+join+to+(e.headport?':'+e.headport:'');
      const edge={from,to,svg:groups.get(label)?.shift()||groups.get(from+join+to)?.shift()};""")
s=s.replace("    $('list').hidden=$('search').hidden=!open?false:true;", "    $('list').hidden=$('search').hidden=open;")
s=s.replace("if(selected!==null && !nodes.has(selected) && !notes.has(selected))selected=null;", """if(selected!==null && !nodes.has(selected) && !notes.has(selected))selected=null;
    if(!model.directed || selected===null)direction='both';""")
s=s.replace("    $('state').textContent='Rendered';", """    $('state').textContent='Rendered';
    if(!model.directed)direction='both';""")
p.write_text(s)
p=Path('site/workspace.css')
s=p.read_text().replace('fill:var(--surface);stroke:var(--tone);stroke-width:2.3','fill:var(--surface)!important;stroke:var(--tone)!important;stroke-width:2.3!important').replace('font:550 14px/1.3 inherit;','font-weight:550;')
s=s.replace("#connections h3::before", "#connections h3 button::before").replace("#connections .out h3::before","#connections .out h3 button::before")
s+="""
#connections h3 button {gap:4px;color:inherit;min-height:28px;border:none;padding:0 6px;margin-left:-6px}
#connections h3 button[aria-pressed="true"] {color:white}
#connections .in h3 button[aria-pressed="true"] {background:var(--in)}
#connections .out h3 button[aria-pressed="true"] {background:var(--out)}
#connections .row {position:relative;line-height:1.3}
#connections .row small{white-space:nowrap}
#annotation>div {min-height:28px}
#annotation {position:sticky;align-self:start;top:8px}
@media(max-width:1080px){
  #annotation {position:static}
  #parts{gap:6px}
}
@media(max-width:760px) {
  #options select,#depth,#shareurl {font-size:16px}
  #options #engine select {width:72px}
  #options #format select {width:65px}
  #connections h3 button {min-height:33px}
  #connections .row {min-height:46px}
  #inspector {height:51dvh}
  #detail:has(#note:focus) #connections {max-height:26dvh;overflow:auto}
}
@media(max-width:375px){
  #options #engine select {width:62px}
  #options #format select {width:58px}
}
"""
p.write_text(s)
