from pathlib import Path
s=Path('input/app.js').read_text()
s=s.replace('const historyStack = [];','''const historyStack = [];
const selectedByPage = new Map();
const board = $('.board');
const scales = [1, 1.25, 1.5, 2, 2.5, 3];
let zoom = 0;

function focusSticker() {
  if (!zoom) return;
  board.scrollLeft = 16 + (item.x + item.width/2) * paper.clientWidth / 210 - board.clientWidth/2;
  board.scrollTop = 10 + (item.y + item.height/2) * paper.clientHeight / 297 - board.clientHeight/2;
}

function setZoom(level) {
  zoom = level;
  paper.style.setProperty('--zoom',scales[level]);
  $('#smaller').disabled = !level;
  $('#larger').disabled = level === scales.length - 1;
  $('#fit').textContent = level ? scales[level]*100 + '%' : 'Fit';
  focusSticker();
}

function stickerNumber(index) {
  return '#' + String(index + 1).padStart(2,'0');
}
''')
s=s.replace("'Overlaps #' + (j+1) + ' '","'Overlaps ' + stickerNumber(j) + ' '")
s=s.replace("  $('#project').textContent = project.name;", """  const projectName = document.createElement('span');
  projectName.textContent = project.name;
  $('#project').replaceChildren(projectName);
  $('#scope').textContent = project.pages.length + (project.pages.length === 1 ? ' page' : ' pages') +
    ' · ' + project.pages.reduce((sum,p)=>sum+p.stickers.length,0) + ' stickers';""")
s=s.replace("  $('#number').textContent = '#' + (index + 1);","""  $('#number').textContent = stickerNumber(index);
  const preview = svg('svg',{viewBox:'0 0 ' + item.width + ' ' + item.height,'aria-hidden':true});
  preview.append(artwork({...item,x:0,y:0,rotation:0}));
  $('#preview').replaceChildren(preview);""")
s=s.replace("count + (count === 1 ? ' sticker flagged' : ' stickers flagged')", "count + ' flagged'")
s=s.replace("  $('#warning').textContent = alerts[index];","""  $('#warning').textContent = alerts[index];
  $('#status').disabled = !count;
  $('#status').title = count ? 'Select next flagged sticker' : 'Print at 100% on A4, without margins';
  $('#status').onclick = ()=>{
    for (let offset = 1; offset <= alerts.length; offset++) {
      const j = (index + offset) % alerts.length;
      if (alerts[j]) {
        select(sheet, sheet.stickers[j]);
        break;
      }
    }
  };""")
s=s.replace("  $('#pages').replaceChildren(...project.pages.map(page => button(page.name,page === sheet,()=>select(page,page.stickers[0]))));","""  $('#pages').replaceChildren(...project.pages.map(page => {
    const tab = button(page.name,page === sheet,()=>{
      const previous = selectedByPage.get(page.id);
      select(page,page.stickers.find(s=>s.id === previous) || page.stickers[0]);
    });
    const total = document.createElement('span');
    total.textContent = page.stickers.length;
    total.setAttribute('aria-hidden','true');
    tab.append(total);
    return tab;
  }));""")
s=s.replace("art.setAttribute('aria-label',s.text);", """art.setAttribute('aria-label',[stickerNumber(i),s.text || 'Untitled',s.date].filter(Boolean).join(' · '));""")
s=s.replace("    row.append(chip,copy);", """    const order = document.createElement('span');
    order.className = 'order';
    order.textContent = stickerNumber(i);
    row.append(chip,copy,order);
    row.title = [order.textContent,title.textContent,s.date,s.width + ' × ' + s.height + ' mm'].filter(Boolean).join(' · ');""")
s=s.replace('row.title = alerts[i];','row.title += " · " + alerts[i];')
s=s.replace("  $('#list').replaceChildren(...rows);","""  $('#list').replaceChildren(...rows);
  if (activeField) revealRow();""")
s=s.replace('''function select(page,s) {
  sheet = page;
  item = s;
  render();
}''','''function revealRow() {
  const list = $('#list');
  const active = list.querySelector('[aria-pressed=true]');
  const pane = list.parentElement;
  const box = active.getBoundingClientRect();
  const visible = pane.getBoundingClientRect();
  if (box.right > visible.right - 8) list.scrollLeft += box.right - visible.right + 8;
  if (box.left < visible.left + 8) list.scrollLeft += box.left - visible.left - 8;
  if (box.bottom > visible.bottom) pane.scrollTop += box.bottom - visible.bottom + 8;
  if (box.top < visible.top) pane.scrollTop += box.top - visible.top - 8;
}

function select(page,s,fromPaper=false) {
  const changedPage = sheet !== page;
  sheet = page;
  item = s;
  selectedByPage.set(page.id,s.id);
  render();
  revealRow();
  if (changedPage) {
    setZoom(0);
    const tab = $('#pages [aria-pressed=true]');
    const rect = tab.getBoundingClientRect();
    const tabs = $('#pages').getBoundingClientRect();
    if (rect.left < tabs.left || rect.right > tabs.right) $('#pages').scrollLeft += rect.left - tabs.left;
  } else if (!fromPaper) focusSticker();
}''')
s=s.replace('  select(sheet,selected);','  select(sheet,selected,true);')
s=s.replace('gesture = {id:e.pointerId,','gesture = {id:e.pointerId,px:e.clientX,py:e.clientY,')
s=s.replace('  const p = point(e);','''  if (!gesture.moved && Math.hypot(e.clientX - gesture.px,e.clientY - gesture.py) < 3) return;
  gesture.moved = true;
  const p = point(e);''')
s=s.replace("  $('#left').onclick = ()=>rotate(-90);", """  $('#smaller').onclick = ()=>setZoom(zoom-1);
  $('#larger').onclick = ()=>setZoom(zoom+1);
  $('#fit').onclick = ()=>setZoom(0);
  for (const control of form.querySelectorAll('[data-axis]')) {
    control.onclick = ()=>{
      const axis = control.dataset.axis;
      record(snapshot());
      item[axis] = Number((item[axis] + Number(control.dataset.step)).toFixed(10));
      render();
    };
  }
  $('#left').onclick = ()=>rotate(-90);""")
s=s.replace('      restore({project:next});','      selectedByPage.clear();\n      restore({project:next});')
s=s.replace("  $('#export').onclick = ()=>download(project.name + '.json','application/json',JSON.stringify(project,null,2));", """  $('#export').onclick = ()=>{
    download(project.name + '.json','application/json',JSON.stringify(project,null,2));
    notify('Exported ' + $('#scope').textContent);
  };""")
Path('site/app.js').write_text(s)
