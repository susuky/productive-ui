from pathlib import Path
p=Path("site/app.js")
s=Path("input/app.js").read_text()
s=s[:s.index('function render(activeField)')]+'''const inventory = $('.inventory');
const picker = $('#picker');
const compact = matchMedia('(max-width: 930px)');
const remembered = new WeakMap();
let listedSheet, listedProject;

function moveInventory() {
  if (picker.open) picker.close();
  if (compact.matches) picker.append(inventory);
  else $('main').prepend(inventory);
}
moveInventory();
compact.addEventListener('change', moveInventory);
$('#open-list').onclick = () => {
  picker.showModal();
  $('#list [aria-pressed="true"]').scrollIntoView({block:'nearest'});
};
$('#close-list').onclick = () => picker.close();
picker.onclick = e => {
  if (e.target === picker) picker.close();
};

function chip(s) {
  const icon = svg('svg',{viewBox:'0 0 40 40',class:'chip','aria-hidden':'true'});
  icon.append(svg('rect',{width:40,height:40,fill:s.color}),motif(s,20,20,26));
  return icon;
}
function span(className,text) {
  const node = document.createElement('span');
  node.className = className;
  node.textContent = text;
  return node;
}

function updatePages() {
  if (listedProject !== project) {
    listedProject = project;
    $('#pages').replaceChildren(...project.pages.map((page,i) => {
      const name = page.name || 'Page ' + (i+1);
      const tab = button('',page === sheet,()=>select(page,remembered.get(page) || page.stickers[0]));
      const badge = span('tab-count',page.stickers.length);
      badge.setAttribute('aria-hidden','true');
      tab.append(span('tab-name',name),badge);
      tab.title = name + ' · ' + page.stickers.length + ' stickers';
      return tab;
    }));
  }
  project.pages.forEach((page,i)=>$('#pages').children[i].setAttribute('aria-pressed',page === sheet));
}

function updateInventory(alerts) {
  if (listedSheet !== sheet) {
    listedSheet = sheet;
    $('#list').replaceChildren(...sheet.stickers.map((s,i) => {
      const row = button('',s === item,()=>{
        if (picker.open) picker.close();
        select(sheet,s);
      });
      const copy = span('copy','');
      copy.append(span('title',''),span('detail',''));
      row.append(chip(s),copy,span('flag','!'),span('ordinal','#' + (i+1)));
      return row;
    }));
  }
  sheet.stickers.forEach((s,i)=>{
    const row = $('#list').children[i];
    row.setAttribute('aria-pressed',s === item);
    row.querySelector('.title').textContent = s.text || 'Untitled';
    row.querySelector('.detail').textContent = s.date || s.width + ' × ' + s.height + ' mm';
    row.querySelector('.flag').hidden = !alerts[i];
    row.title = [s.text || 'Untitled',s.date,alerts[i]].filter(Boolean).join(' · ');
  });
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  $('#project').textContent = $('#project-name').textContent = project.name || 'Untitled';
  $('#sheet-count').textContent = project.pages.length + (project.pages.length === 1 ? ' sheet' : ' sheets');
  $('#undo').disabled = !historyStack.length;
  $('#mobile-count').textContent = $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index + 1);
  $('#selected-title').textContent = item.text || 'Untitled';
  $('#selected-detail').textContent = item.date || item.width + ' × ' + item.height + ' mm';
  $('#selected-art').replaceChildren(chip(item));
  const preview = svg('svg',{viewBox:'0 0 ' + item.width + ' ' + item.height});
  const artPreview = artwork(item);
  artPreview.removeAttribute('transform');
  preview.append(artPreview);
  $('#preview').replaceChildren(preview);
  $('#status').textContent = count ? count + (count === 1 ? ' sticker flagged' : ' stickers flagged') : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  $('#warning').textContent = alerts[index];
  updatePages();
  updateInventory(alerts);
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8b919a','stroke-width':.42,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',['#'+(i+1),s.text || 'Untitled',s.date,alerts[i]].filter(Boolean).join(' · '));
    layer.append(art);
    if (alerts[i] || s === item) {
      const frame = {transform:transform(s),x:-1.2,y:-1.2,width:s.width+2.4,height:s.height+2.4,rx:1.8};
      if (s === item) guides.append(svg('rect',{...frame,stroke:'white','stroke-width':2}));
      guides.append(svg('rect',{...frame,stroke:alerts[i] ? '#d5380b' : '#253bd6',
        'stroke-width':s === item ? 1.05 : .8,'stroke-dasharray':s === item ? 'none' : '2 1'}));
    }
  });
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function select(page,s) {
  sheet = page;
  item = s;
  remembered.set(page,s);
  render();
  if (!compact.matches) $('#list [aria-pressed="true"]').scrollIntoView({block:'nearest'});
  const active = $('#pages [aria-pressed="true"]');
  const tabs = $('#pages');
  if (active.offsetLeft < tabs.scrollLeft || active.offsetLeft + active.offsetWidth > tabs.scrollLeft + tabs.clientWidth) {
    tabs.scrollLeft = active.offsetLeft - 3;
  }
}

''' + s[s.index('function snapshot()'):]
s=s.replace("form.addEventListener('focusin'",'''function nudge(dx,dy) {
  record(snapshot());
  if (dx) item.x = +(item.x + dx).toFixed(10);
  if (dy) item.y = +(item.y + dy).toFixed(10);
  render();
}
for (const control of form.querySelectorAll('.nudge button')) {
  control.onclick = ()=>nudge(Number(control.dataset.dx || 0),Number(control.dataset.dy || 0));
}

form.addEventListener('focusin' ''').replace("'focusin' ,","'focusin',")
s=s.replace("gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot()};", "gesture = {id:e.pointerId,start:point(e),x:item.x,y:item.y,before:snapshot(),\n    clientX:e.clientX,clientY:e.clientY,threshold:e.pointerType === 'touch' ? 5 : 2};")
s=s.replace("  const p = point(e);","  if (Math.hypot(e.clientX - gesture.clientX,e.clientY - gesture.clientY) < gesture.threshold) return;\n  gesture.threshold = 0;\n  const p = point(e);")
s=s.replace("  if (gesture || !(e.ctrlKey", """  if (!gesture && !picker.open && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.matches('input')) {
    const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (step && (e.target === document.body || e.target.closest('#list, .nudge'))) {
      e.preventDefault();
      nudge(...step);
      return;
    }
  }
  if (gesture || !(e.ctrlKey""")
s=s.replace("notify('Project imported');","notify('Imported ' + next.name + ' · ' + $('#sheet-count').textContent);")
s=s.replace("  $('#print').onclick = ()=>window.print();","""  $('#print').onclick = ()=>{
    $('#output').replaceChildren(pageSVG());
    window.print();
  };""")
p.write_text(s)
