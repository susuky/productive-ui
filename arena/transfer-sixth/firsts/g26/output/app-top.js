function inspect() {
  const boxes = sheet.stickers.map(bounds);
  return boxes.map((box,i) => {
    const outside = box.corners.some(([x,y])=>x < 5-1e-7 || x > 205+1e-7 || y < 5-1e-7 || y > 292+1e-7);
    const overlaps = [];
    boxes.forEach((other,j)=>{
      if (i !== j && intersects(box,other)) overlaps.push(j);
    });
    return outside || overlaps.length ? {outside, overlaps} : null;
  });
}

// A translation leaves the four axes of each rectangle pair unchanged.
// Along each axis, the two projections overlap for one open interval of moves.
// The nearest free point lies on an edge projection or at two edges' intersection.
function freePosition(gap) {
  const box = bounds(item);
  const range = (b,[x,y]) => {
    const p = b.corners.map(([u,v])=>u*x+v*y);
    return [Math.min(...p), Math.max(...p)];
  };
  const [left,right] = range(box,[1,0]), [top,bottom] = range(box,[0,1]);
  const x0 = 5-left, x1 = 205-right, y0 = 5-top, y1 = 292-bottom;
  const eps = 1e-8;
  if (x1 < x0-eps || y1 < y0-eps) return;
  const lines = [[1,0,x0],[1,0,x1],[0,1,y0],[0,1,y1]];
  const blocked = sheet.stickers.filter(s=>s!==item).map(s=>{
    const other = bounds(s);
    return [...box.axes,...other.axes].map(axis=>{
      const [a,b] = range(box,axis), [c,d] = range(other,axis);
      const min = c-b-gap, max = d-a+gap;
      lines.push([...axis,min],[...axis,max]);
      return [...axis,min,max];
    });
  });
  let best, distance = Infinity;
  function consider(dx,dy) {
    const d = dx*dx + dy*dy;
    if (dx<x0-eps || dx>x1+eps || dy<y0-eps || dy>y1+eps || d>=distance) return;
    if (blocked.some(shape=>shape.every(([x,y,min,max])=>{
      const move = x*dx + y*dy;
      return move>min+eps && move<max-eps;
    }))) return;
    distance = d;
    best = {x:+(item.x+dx).toFixed(8),y:+(item.y+dy).toFixed(8)};
  }
  lines.forEach(([x,y,c],i)=>{
    consider(c*x,c*y);
    for (let j=0; j<i; j++) {
      const [u,v,k] = lines[j];
      const det = x*v-y*u;
      if (Math.abs(det)>1e-12) consider((c*v-y*k)/det,(x*k-c*u)/det);
    }
  });
  return best;
}

function place() {
  const target = freePosition(1) || freePosition(0);
  if (!target) return notify('No room at this size. Reduce the width or height.');
  record(snapshot());
  Object.assign(item,target);
  render();
  if (!compact.matches) $('#list [aria-pressed=true]').focus({preventScroll:true});
  notify('Sticker moved');
}

const compact = matchMedia('(max-width: 800px)');
const selectedOnPage = new Map();
let flags = [], dirty = false;
function html(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text!==undefined) node.textContent=text;
  return node;
}

function chipFor(s) {
  const chip = svg('svg',{viewBox:'0 0 32 32',class:'chip','aria-hidden':'true'});
  chip.append(svg('rect',{width:32,height:32,fill:s.color}),motif(s,16,16,21));
  return chip;
}

function identity(s,i) {
  return '#' + (i+1) + ' ' + (s.text || 'Untitled') + ' · ' + detail(s);
}
function detail(s) {
  return [s.date, s.id].filter(Boolean).join(' · ') || s.width + ' × ' + s.height + ' mm';
}

function showList(open) {
  document.querySelector('main').classList.toggle('listing',open);
  $('#show-list').setAttribute('aria-expanded',open);
  if (open) {
    const current = $('#list [aria-pressed=true]');
    current.scrollIntoView({block:'nearest'});
    current.focus({preventScroll:true});
  } else if (compact.matches) $('#show-list').focus({preventScroll:true});
}
function choose(i) {
  if (compact.matches && $('main').classList.contains('listing')) showList(false);
  select(sheet,sheet.stickers[i]);
}

function updateButtons(container, data, active, action, draw) {
  while (container.childElementCount>data.length) container.lastChild.remove();
  data.forEach((entry,i)=>{
    let button = container.children[i];
    if (!button) {
      button = document.createElement('button');
      button.type='button';
      container.append(button);
    }
    button.setAttribute('aria-pressed',entry===active);
    button.onclick = ()=>action(i);
    draw(button,entry,i);
  });
}

function showWarning(alert) {
  const warning = $('#warning');
  warning.replaceChildren();
  $('.foot').classList.toggle('problem',!!alert);
  $('#place').hidden = !alert;
  if (!alert) return;
  if (alert.outside) warning.append(html('span','outside','Outside 5 mm safe area'));
  if (alert.overlaps.length) {
    warning.append(html('span','overlaps','Overlaps'));
    alert.overlaps.forEach(i=>{
      const s = sheet.stickers[i];
      const partner = html('button','partner','#'+(i+1)+' '+(s.text || 'Untitled'));
      partner.title = identity(s,i);
      partner.setAttribute('aria-label','Select '+identity(s,i));
      partner.onclick = ()=>{
        choose(i);
        $('#status').focus({preventScroll:true});
      };
      warning.append(partner);
    });
  }
}

function drawGuides(guides,s,flagged) {
  const w = s.width, h = s.height;
  const frame = svg('g',{transform:transform(s)});
  if (flagged) {
    frame.append(svg('rect',{x:-.5,y:-.5,width:w+1,height:h+1,rx:.7,class:'flagged'}));
  }
  if (s===item) {
    const k = flagged ? 2 : 1;
    frame.append(svg('rect',{x:-k,y:-k,width:w+2*k,height:h+2*k,rx:.6,class:'selected'}));
    for (const cx of [-k,w+k]) for (const cy of [-k,h+k]) {
      frame.append(svg('circle',{cx,cy,r:compact.matches?2.5:1.35,class:'corner'}));
    }
  }
  guides.append(frame);
}

function render(activeField) {
  const alerts = inspect();
  flags = alerts.flatMap((a,i)=>a?[i]:[]);
  const count = flags.length;
  const index = sheet.stickers.indexOf(item);
  $('#project').textContent = $('#menu-name').textContent = project.name;
  $('#undo').disabled = !historyStack.length;
  $('#count').textContent = sheet.stickers.length;
  $('#number').textContent = '#' + (index + 1);
  $('#selected-name').textContent = item.text || 'Untitled';
  $('#swatch').replaceChildren(chipFor(item));
  $('#detail').textContent = detail(item);
  $('#identity').title = identity(item,index);
  const status = $('#status');
  status.disabled = !count;
  status.classList.toggle('problem',!!count);
  status.textContent = count ? count + (count===1?' flagged':' flagged') : 'Ready to print';
  status.title = count ? 'Select next flagged sticker' : 'All stickers are inside the safe area and clear of each other';
  status.setAttribute('aria-label',count ? count + ' flagged. Select next flagged sticker' : 'Ready to print');
  showWarning(alerts[index]);
  updateButtons($('#pages'),project.pages,sheet,i=>{
    const p=project.pages[i];
    select(p,p.stickers.find(s=>s.id===selectedOnPage.get(p.id))||p.stickers[0]);
  },(node,p)=>{
    node.textContent=p.name;
    node.title=p.name;
  });
  const layer = svg('g');
  const guides = svg('g',{'pointer-events':'none',fill:'none','aria-hidden':'true'});
  guides.append(svg('rect',{x:5,y:5,width:200,height:287,class:'safe'}));
  updateButtons($('#list'),sheet.stickers,item,choose,(row,s,i)=>{
    const art = artwork(s);
    art.setAttribute('data-id',s.id);
    art.setAttribute('aria-label',identity(s,i));
    layer.append(art);
    if (alerts[i] && s!==item) drawGuides(guides,s,true);
    const copy = html('span','copy');
    const title = html('span','row-title');
    title.append(html('span','ordinal','#'+(i+1)),document.createTextNode(s.text||'Untitled'));
    copy.append(title,html('span','detail',detail(s)));
    row.replaceChildren(chipFor(s),copy);
    let label = identity(s,i);
    if (alerts[i]) {
      const flag = html('span','problem','!');
      flag.setAttribute('aria-hidden','true');
      row.append(flag);
      if (alerts[i].outside) label += '. Outside 5 mm safe area';
      if (alerts[i].overlaps.length) label += '. Overlaps '+alerts[i].overlaps.map(j=>'#'+(j+1)).join(', ');
    }
    row.title = label;
    row.setAttribute('aria-label',label);
  });
  drawGuides(guides,item,!!alerts[index]);
  paper.replaceChildren(layer,guides);
  for (const f of form.querySelectorAll('input')) if (f !== activeField) f.value = item[f.name];
}

function select(page,s,persist=true) {
  const changed = page!==sheet || s!==item;
  sheet = page;
  item = s;
  selectedOnPage.set(page.id,s.id);
  render();
  if (!changed) return;
  $('#announcer').textContent = page.name + ', ' + identity(s,page.stickers.indexOf(s));
  $('#list [aria-pressed=true]').scrollIntoView({block:'nearest'});
  $('#pages [aria-pressed=true]').scrollIntoView({inline:'nearest',block:'nearest'});
  if (persist && !dirty) {
    try { localStorage.setItem(storage,JSON.stringify(snapshot())); }
    catch { notify('Browser storage unavailable. Export JSON to keep this selection.'); }
  }
}
