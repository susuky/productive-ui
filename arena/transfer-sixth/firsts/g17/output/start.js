async function start() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storage)); } catch {}
  if (saved && valid(saved.project)) {
    savedContent = JSON.stringify(saved.project);
    restore(saved);
  } else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    savedContent = JSON.stringify(sample);
    restore({project:sample});
  }
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#fix').onclick = ()=>{
    if (!suggestion) return;
    change(suggestion,'spacing');
    if ($('#fix').hidden) form.elements.x.focus({preventScroll:true});
  };
  $('#save').onclick = save;
  $('#undo').onclick = ()=>travel(true);
  $('#redo').onclick = ()=>travel(false);
  $('#show-list').onclick = ()=>toggleList(!$('#inventory').classList.contains('open'));
  $('#close-list').onclick = ()=>{ toggleList(false); $('#show-list').focus(); };
  $('#show-text').onclick = ()=>{
    const open = !$('main').classList.contains('editing');
    toggleText(open);
    if (open) $('#text').focus({preventScroll:true});
  };
  drawer.addEventListener('change',()=>toggleList(false));
  compact.addEventListener('change',()=>toggleText(false));
  $('#download').onclick = ()=>download(sheet.id+'.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>{
    const portable = {...project,selection:{page:sheet.id,sticker:item.id}};
    download(project.name+'.json','application/json',JSON.stringify(portable,null,2));
    $('summary').focus();
  };
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      const {selection,...content} = next;
      record(snapshot(),'project import');
      restore({project:content,page:selection?.page,sticker:selection?.sticker});
      notify('Imported · '+sheet.name+' · '+describe(item,sheet.stickers.indexOf(item)));
    } catch { notify('Choose a Paperform project JSON file.'); }
    e.target.value = '';
    $('summary').focus();
  };
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(error=>{
  console.error(error);
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
