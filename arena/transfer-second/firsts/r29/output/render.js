const list = $('#list');
const picker = $('#inventory-dialog');
const recent = new WeakMap();
let renderedPage;

// Reuse the print artwork, including its turn. The position on A4 is irrelevant
// here: fit the rotated bounds instead of cropping to the unturned label.
function thumbnail(s) {
  const origin = {...s, x:0, y:0};
  const {corners} = bounds(origin);
  const xs = corners.map(([x])=>x), ys = corners.map(([,y])=>y);
  const x = Math.min(...xs), y = Math.min(...ys);
  const viewBox = [x,y,Math.max(...xs)-x,Math.max(...ys)-y].join(' ');
  const mini = svg('svg',{viewBox,class:'chip','aria-hidden':'true'});
  mini.append(artwork(origin));
  return mini;
}

function numberOf(count, singular) {
  return count + ' ' + singular + (count === 1 ? '' : 's');
}

function stickerLabel(s,i) {
  return ['#' + (i+1),s.text || 'Untitled',s.date,s.width + ' × ' + s.height + ' mm'].filter(Boolean).join(', ');
}

function rebuildPage() {
  $('#project').textContent = project.name;
  $('#project').title = project.name;
  $('#menuName').textContent = project.name;
  const total = project.pages.reduce((sum,p)=>sum+p.stickers.length,0);
  $('#total').textContent = numberOf(project.pages.length,'page') + ' · ' + numberOf(total,'sticker');
  $('#count').textContent = sheet.stickers.length;
  $('#pages').replaceChildren(...project.pages.map((page,i)=>{
    const node = button(page.name || 'Page ' + (i + 1), page === sheet, ()=>{
      const focused = document.activeElement === node;
      select(page,recent.get(page) || page.stickers[0]);
      if (focused) $('#pages').children[i].focus({preventScroll:true});
    });
    node.title = node.textContent + ' · ' + numberOf(page.stickers.length,'sticker');
    return node;
  }));
  const activeTab = $('#pages [aria-pressed=true]');
  if (activeTab) activeTab.scrollIntoView({block:'nearest',inline:'nearest'});
  list.replaceChildren(...sheet.stickers.map((s,i)=>{
    const row = button('',s === item,()=>{
      select(sheet,s);
      if (picker.open) picker.close();
    });
    const copy = document.createElement('span');
    copy.className = 'copy';
    const title = document.createElement('span'), detail = document.createElement('span');
    detail.className = 'detail';
    copy.append(title,detail);
    const badge = document.createElement('span');
    badge.className = 'badge';
    row.append(thumbnail(s),copy,badge);
    return row;
  }));
  renderedPage = sheet;
}

function render(activeField) {
  const alerts = inspect();
  const count = alerts.filter(Boolean).length;
  const index = sheet.stickers.indexOf(item);
  const fresh = renderedPage !== sheet;
  if (fresh) rebuildPage();
  $('#undo').disabled = !historyStack.length;
  $('#number').textContent = '#' + (index + 1);
  $('#status').textContent = count ? numberOf(count,'sticker') + ' flagged' : 'Ready to print';
  $('#status').classList.toggle('problem',!!count);
  $('#warning').textContent = alerts[index];
  const redraw = !gesture && !['x','y'].includes(activeField?.name);
  if (redraw) $('#preview').replaceChildren(thumbnail(item));

  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,stroke:'#8591a7','stroke-width':.44,'stroke-dasharray':'2 1.7'}));
  sheet.stickers.forEach((s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',stickerLabel(s,i));
    layer.append(art);
    const selected = s === item;
    if (alerts[i] || selected) {
      const rect = {
        transform:transform(s),x:-1.15,y:-1.15,width:s.width+2.3,height:s.height+2.3,rx:1.4,
        'vector-effect':'non-scaling-stroke'
      };
      if (selected) guides.append(svg('rect',{...rect,stroke:'white','stroke-width':4}));
      guides.append(svg('rect',{...rect,stroke:alerts[i] ? '#d83915' : '#264bff',
        'stroke-width':selected ? 2.25 : 1.5, 'stroke-dasharray':selected ? 'none' : '4 3'}));
    }

    const row = list.children[i];
    row.setAttribute('aria-pressed',selected);
    row.setAttribute('aria-label',stickerLabel(s,i) + (alerts[i] ? '. ' + alerts[i] : ''));
    row.title = row.getAttribute('aria-label');
    if (fresh || selected) {
      if (redraw && !fresh) row.firstElementChild.replaceWith(thumbnail(s));
      row.children[1].firstElementChild.textContent = s.text || 'Untitled';
      row.children[1].lastElementChild.textContent = s.date || s.width + ' × ' + s.height + ' mm';
    }
    row.lastElementChild.textContent = alerts[i] ? '!' : '#' + (i+1);
    row.lastElementChild.classList.toggle('problem', !!alerts[i]);
  });
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function revealRow() {
  const row = list.querySelector('[aria-pressed=true]');
  if (row && row.offsetWidth) row.scrollIntoView({block:'nearest'});
}

function select(page,s) {
  sheet = page;
  item = s;
  recent.set(page,s);
  render();
  revealRow();
}

function moveBy(x,y) {
  record(snapshot());
  item.x += x;
  item.y += y;
  render();
}
