from pathlib import Path
source=Path('input/app.js').read_text()
source=source.replace('let project, sheet, item, gesture, fieldStart, toastTimer;', '''let project, sheet, item, gesture, fieldStart, toastTimer;
const remembered = new WeakMap();
const inventory = $('#inventory');
const list = $('#list');
const picker = $('#picker');
const compact = matchMedia('(max-width:969px)');''')
source=source.replace('function render(activeField) {','''function chipFor(s) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return chip;
}

function descriptor(s,i) {
  return '#' + (i+1) + ' ' + (s.text || 'Untitled') + ', ' +
    (s.date ? s.date + ', ' : '') + s.motif + ', ' + s.width + ' × ' + s.height + ' mm';
}

function reveal(container,node,axis) {
  const outer = container.getBoundingClientRect(), inner = node.getBoundingClientRect();
  if (axis === 'x') {
    if (inner.left < outer.left) container.scrollLeft += inner.left - outer.left - 3;
    if (inner.right > outer.right) container.scrollLeft += inner.right - outer.right + 3;
  } else {
    const top = outer.top + (compact.matches ? 52 : 0);
    if (inner.top < top) container.scrollTop += inner.top - top - 4;
    if (inner.bottom > outer.bottom) container.scrollTop += inner.bottom - outer.bottom + 4;
  }
}

function toggleList(open) {
  inventory.classList.toggle('open',open);
  picker.setAttribute('aria-expanded',String(open));
  if (open) {
    const active = list.querySelector('[aria-pressed=true]');
    reveal(inventory,active,'y');
    active.focus({preventScroll:true});
  }
}

function render(activeField) {''')
source=source.replace("  $('#number').textContent = '#' + (index + 1);",'''  $('#project-name').textContent = project.name;
  $('#page-count').textContent = project.pages.length + (project.pages.length === 1 ? ' page' : ' pages');
  $('#selected-art').replaceChildren(chipFor(item));
  $('#selected-name').textContent = item.text || 'Untitled';
  $('#selected-info').textContent = '#' + (index + 1) + ' / ' + sheet.stickers.length + '  ·  ' +
    (item.date || item.width + ' × ' + item.height + ' mm');
  picker.setAttribute('aria-label','Choose sticker, ' + descriptor(item,index));
  $('#previous').disabled = $('#next').disabled = sheet.stickers.length < 2;
  $('#status').disabled = !count;
  $('#status').title = count ? 'Go to the next flagged sticker' : 'This page is ready to print';
  $('#status').onclick = () => {
    for (let offset = 1; offset <= alerts.length; offset++) {
      const i = (index + offset) % alerts.length;
      if (alerts[i]) { select(sheet,sheet.stickers[i]); break; }
    }
  };''')
source=source.replace("  $('#pages').replaceChildren(...project.pages.map(page => button(page.name,page === sheet,()=>select(page,page.stickers[0]))));","""  const pages = $('#pages');
  const focusPage = pages.contains(document.activeElement);
  const focusList = list.contains(document.activeElement);
  pages.replaceChildren(...project.pages.map(page => button(page.name,page === sheet,
    ()=>select(page,remembered.get(page) || page.stickers[0]))));
  const tab = pages.querySelector('[aria-pressed=true]');
  if (focusPage) tab.focus({preventScroll:true});
  reveal(pages,tab,'x');""")
source=source.replace("art.setAttribute('aria-label',s.text);", """art.setAttribute('aria-label',descriptor(s,i));
    art.setAttribute('role','group');
    art.append(svg('title',{},descriptor(s,i)));""")
source=source.replace("""    const row = button('',s === item,()=>select(sheet,s));
    const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
    chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));""","""    if (s === item) {
      const corners = svg('g',{transform:transform(s),fill:'white',stroke:alerts[i] ? '#d33514':'#253bd6','stroke-width':.8});
      for (const x of [-.85,s.width+.85]) for (const y of [-.85,s.height+.85])
        corners.append(svg('circle',{cx:x,cy:y,r:1.28}));
      guides.append(corners);
    }
    const row = button('',s === item,()=>{
      select(sheet,s);
      if (compact.matches) {
        toggleList(false);
        picker.focus({preventScroll:true});
      }
    });
    row.title = descriptor(s,i);
    row.setAttribute('aria-label',row.title + (alerts[i] ? ', ' + alerts[i] : ''));
    const chip = chipFor(s);""")
source=source.replace("""    row.append(chip,copy);
    if (alerts[i]) {""","""    const ordinal = document.createElement('span');
    ordinal.className = 'ordinal';
    ordinal.textContent = '#' + (i+1);
    row.append(chip,copy,ordinal);
    if (alerts[i]) {""")
source=source.replace("      row.title = alerts[i];","      row.title += ' · ' + alerts[i];")
source=source.replace("  $('#list').replaceChildren(...rows);", """  list.replaceChildren(...rows);
  if (focusList) rows[index].focus({preventScroll:true});""")
source=source.replace("""  item = s;
  render();""","""  item = s;
  remembered.set(page,s);
  render();
  if (!compact.matches) reveal(inventory,list.querySelector('[aria-pressed=true]'),'y');""")
source=source.replace("  document.activeElement.blur();\n  const selected", """  document.activeElement.blur();
  const selected""")
source=source.replace("""  gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');""", """  gesture = {id:e.pointerId,start:point(e),clientX:e.clientX,clientY:e.clientY,x:item.x,y:item.y,before:snapshot()};
  paper.classList.add('dragging');""")
source=source.replace("""  const p = point(e);""", """  if (!gesture.moved && Math.hypot(e.clientX-gesture.clientX,e.clientY-gesture.clientY) < (e.pointerType === 'touch' ? 4 : 1)) return;
  gesture.moved = true;
  const p = point(e);""")
source=source.replace("""  if (e.key === 'Escape') $('details').open = false;""", """  if (e.key === 'Escape') {
    $('details').open = false;
    if (inventory.classList.contains('open')) {
      toggleList(false);
      picker.focus({preventScroll:true});
    }
  }""")
source=source.replace("""  $('#left').onclick = ()=>rotate(-90);""","""  picker.onclick = ()=>{
    if (compact.matches) toggleList(!inventory.classList.contains('open'));
    else list.querySelector('[aria-pressed=true]').focus();
  };
  compact.addEventListener('change',()=>toggleList(false));
  $('#dismiss').onclick = ()=>{ toggleList(false); picker.focus({preventScroll:true}); };
  document.addEventListener('pointerdown',e=>{
    if (inventory.classList.contains('open') && !inventory.contains(e.target) && !picker.contains(e.target)) {
      toggleList(false);
    }
    if (!e.target.closest('details')) $('details').open = false;
  });
  function stepSticker(step) {
    const stickers = sheet.stickers;
    select(sheet,stickers[(stickers.indexOf(item) + step + stickers.length) % stickers.length]);
  }
  $('#previous').onclick = ()=>stepSticker(-1);
  $('#next').onclick = ()=>stepSticker(1);
  for (const control of form.querySelectorAll('[data-step]')) {
    control.title = control.getAttribute('aria-label');
    control.onclick = ()=>{
      const [dx,dy] = control.dataset.step.split(' ').map(Number);
      record(snapshot());
      if (dx) item.x = Number((item.x + dx).toFixed(10));
      if (dy) item.y = Number((item.y + dy).toFixed(10));
      render();
    };
  }
  $('#left').onclick = ()=>rotate(-90);""")
source=source.replace("""      notify('Project imported');""","""      notify('Imported ' + $('#page-count').textContent + ' · Save to keep in this browser');""")
source=source.replace("""  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(project,null,2));""","""  $('#export').onclick = ()=>{
    download(project.name + '.json','application/json',JSON.stringify(project,null,2));
    notify('Exported ' + $('#page-count').textContent + ' as JSON');
  };""")
Path('site/app.js').write_text(source)
