from pathlib import Path
s=Path('input/product/app.js').read_text()
s=s[:s.index('function inspect()')]+Path('output/review.js').read_text()+'\n'+s[s.index('function snapshot()'):]
s=s.replace("function record(before) {",'''function nameUndo() {
  const previous=historyStack.at(-1);
  $('#undo').disabled=!previous;
  $('#undo').title=previous?'Undo '+previous.label+' (Ctrl or ⌘ + Z)':'Undo (Ctrl or ⌘ + Z)';
}

function record(before,action='edit') {
  const page=before.project.pages.find(p=>p.id===before.page);
  const i=page.stickers.findIndex(s=>s.id===before.sticker);
  before.label=action==='import'?'project import':action+' · '+identify(page.stickers[i],i);''')
s=s.replace("  $('#undo').disabled = false;","  nameUndo();")
s=s.replace("  restore(historyStack.pop());","""  const before=historyStack.pop();
  restore(before);
  nameUndo();
  notify('Undid '+before.label);""")
s=s.replace("  record(snapshot());\n  item.rotation","  record(snapshot(),'rotation');\n  item.rotation").replace("    record(fieldStart);","    record(fieldStart,f.name);").replace("record(gesture.before);","record(gesture.before,'move');")
s=s.replace("    notify('Saved in this browser');","    notify('Saved · '+sheet.name+' · #'+(sheet.stickers.indexOf(item)+1));")
s=s.replace("toast.hidden = true,3000","toast.hidden = true,2100")
s=s.replace("  sheet=page;","  $('#toast').hidden=true;\n  sheet=page;")
s=s.replace("  historyStack.push(before);","  $('#toast').hidden=true;\n  historyStack.push(before);")
s=s.replace("if (e.key === 'Enter' && e.target.matches('input'))","if (!e.isComposing && e.key === 'Enter' && e.target.matches('input'))")
s=s.replace("  document.activeElement.blur();\n  const selected", "  document.activeElement.blur();\n  paper.focus({preventScroll:true});\n  const selected")
s=s.replace("  if (e.key === 'Escape') $('details').open = false;", """  if (e.isComposing) return;
  if (e.key === 'Escape' && $('details').open) {
    $('details').open = false;
    $('summary').focus();
  }
  const direction={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if (direction && !gesture && !e.metaKey && !e.altKey && !e.ctrlKey &&
      (e.target===paper || e.target.closest('#list button,#nudge button'))) {
    e.preventDefault();
    nudge(...direction);
    return;
  }""")
s=s.replace("  $('#left').onclick", """  const mobile=matchMedia('(max-width: 760px)');
  function arrange() {
    const arrows=[$('#left'),$('#right')];
    if (mobile.matches) {
      $('.inventory').append($('#nudge'));
      $('#toggle').before(...arrows);
    } else {
      $('.properties').append($('#nudge'));
      $('.rotation').append(...arrows);
    }
  }
  arrange();
  mobile.addEventListener('change',arrange);
  $('#toggle').onclick=()=>{
    const show=$('.properties').classList.toggle('show-text');
    $('#toggle').textContent=show?'Size':'Text';
    $('#toggle').setAttribute('aria-expanded',show);
  };
  for (const b of document.querySelectorAll('#nudge button')) b.onclick=()=>nudge(...b.dataset.dir.split(',').map(Number));
  $('#issues').onclick=()=>{
    const index=sheet.stickers.indexOf(item);
    const next=flagged.find(s=>sheet.stickers.indexOf(s)>index) || flagged[0];
    if (next) select(sheet,next);
  };
  $('#left').onclick""")
s=s.replace("JSON.stringify(project,null,2)", "JSON.stringify({...project,selection:{page:sheet.id,sticker:item.id}},null,2)")
s=s.replace("""      record(snapshot());
      restore({project:next});
      notify('Project imported');""","""      record(snapshot(),'import');
      const {selection,...data}=next;
      restore({project:data,page:selection?.page,sticker:selection?.sticker});
      notify('Imported · '+sheet.name+' · #'+(sheet.stickers.indexOf(item)+1));""")
s=s.replace("    if (!e.target.closest('summary')) $('details').open = false;", """    if (!e.target.closest('summary')) {
      $('details').open = false;
      if(e.target.closest('.menu')) $('summary').focus({preventScroll:true});
    }""")
s=s.replace("const pages=$('#pages');","const pages=$('#pages');")
s=s.replace("  if(active)active.scrollIntoView({block:'nearest',inline:'nearest'});","""  if (active) {
    const parent=$('#pages'), a=active.getBoundingClientRect(), p=parent.getBoundingClientRect();
    if(a.left<p.left)parent.scrollLeft+=a.left-p.left-3;
    if(a.right>p.right)parent.scrollLeft+=a.right-p.right+3;
  }""")
s=s.replace("  let saved;","  let saved;")
Path('site/app.js').write_text(s)
