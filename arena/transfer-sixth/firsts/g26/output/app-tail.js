function setDirty(value) {
  dirty=value;
  $('#project').classList.toggle('dirty',value);
  $('#save').classList.toggle('dirty',value);
  $('#save').title = (value?'Unsaved changes. ':'') + 'Save in this browser (Ctrl or ⌘ + S)';
}

function portableProject() {
  return {...project,page:sheet.id,sticker:item.id};
}

function setMode(textMode) {
  form.classList.toggle('writing',textMode);
  $('#mode').textContent=textMode ? 'Position' : 'Edit text';
  $('#mode').setAttribute('aria-pressed',textMode);
}

function arrangeTools() {
  const parent = compact.matches ? $('.menu') : $('nav');
  parent.append($('#download'),$('#print'));
  $('#project-menu').open = false;
  $('main').classList.remove('listing');
  $('#show-list').setAttribute('aria-expanded','false');
  setMode(false);
  if (project) render();
}

async function start() {
  let saved;
  try {
    const incoming = JSON.parse(localStorage.getItem(storage));
    if (incoming && valid(incoming.project)) saved=incoming;
  } catch {}
  if (saved) restore(saved);
  else {
    const response = await fetch('./sample.json');
    const sample = await response.json();
    if (!valid(sample)) throw Error('Invalid sample');
    restore({project:sample});
  }
  arrangeTools();
  compact.addEventListener('change',arrangeTools);
  $('#show-list').onclick=()=>showList(true);
  $('#close-list').onclick=()=>showList(false);
  $('#mode').onclick=()=>setMode(!form.classList.contains('writing'));
  $('#status').onclick=()=>{
    const current = sheet.stickers.indexOf(item);
    choose(flags.find(i=>i>current) ?? flags[0]);
  };
  $('#place').onclick=place;
  $('#left').onclick = ()=>rotate(-90);
  $('#right').onclick = ()=>rotate(90);
  $('#save').onclick = save;
  $('#undo').onclick = undo;
  $('#download').onclick = ()=>download(sheet.id + '.svg','image/svg+xml',new XMLSerializer().serializeToString(pageSVG()));
  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(portableProject(),null,2));
  $('#import').onclick = ()=>$('#file').click();
  $('#file').onchange = async e=>{
    const file = e.target.files[0];
    if (!file) return;
    try {
      const next = JSON.parse(await file.text());
      if (!valid(next)) throw Error('Invalid project');
      record(snapshot());
      restore({project:next,page:next.page,sticker:next.sticker});
      if ($('main').classList.contains('listing')) showList(false);
      setMode(false);
      notify('Project imported');
    } catch {
      notify('Choose a Paperform project JSON file.');
    }
    e.target.value = '';
  };
  document.addEventListener('click',e=>{
    if (!e.target.closest('summary')) $('#project-menu').open = false;
  });
  window.addEventListener('beforeprint',()=>$('#output').replaceChildren(pageSVG()));
  $('#print').onclick = ()=>window.print();
}

start().catch(()=>{
  $('#status').textContent = 'Could not load sample.json';
  $('#status').classList.add('problem');
});
