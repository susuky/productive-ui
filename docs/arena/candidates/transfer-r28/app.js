const KEY = 'ceramic-shelves-v1';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const esc = value => String(value).replace(/[&<>"]/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[ch]));
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
let state = JSON.parse(localStorage.getItem(KEY) || 'null') || structuredClone(LOAD_INITIAL);
let active = state.pieces[0]?.id;
let editing, gesture;
const piece = (id = active) => state.pieces.find(p => p.id === id);
const shelf = id => state.shelves.find(s => s.id === id);
const where = p => ({shelfId:p.shelfId, x:p.x, y:p.y});
const locationText = p => `${p.shelfId} · ${p.x}, ${p.y} mm`;

function placementError(p, pos, data = state) {
  const s = data.shelves.find(s => s.id === pos.shelfId);
  if (!s) return 'Choose a shelf.';
  if (![pos.x,pos.y].every(Number.isFinite)) return 'Enter both X and Y in millimetres.';
  if (p.height > s.clearance)
    return `${p.id} too tall · ${p.height} mm > ${s.clearance} mm clearance.`;
  const maxX = s.width - p.width, maxY = s.depth - p.depth;
  if (maxX < 0 || maxY < 0) return `${p.id} is too large for ${s.name}.`;
  if (pos.x < 0 || pos.y < 0 || pos.x > maxX || pos.y > maxY)
    return `Outside ${s.id} · X 0–${maxX}, Y 0–${maxY} mm.`;
  const hit = data.pieces.find(q => q.id !== p.id && q.shelfId === s.id &&
    pos.x < q.x + q.width && pos.x + p.width > q.x &&
    pos.y < q.y + q.depth && pos.y + p.depth > q.y);
  if (hit) return `${p.id} overlaps ${hit.id} · ${hit.name}.`;
  return '';
}

// Store changed fields only. Opening the JSON resumes its own undo and redo stacks.
function persist(next) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
    state = next;
    $('#file-error').textContent = '';
    $('#saved').innerHTML = icon('check') + 'Saved in browser';
    return true;
  } catch {
    $('#file-error').textContent = 'Browser storage is full. Change canceled. Export your current load to keep a copy.';
    return false;
  }
}
function change(command, direction, message) {
  const next = structuredClone(state);
  next.history ??= {past:[], future:[]};
  const {past,future} = next.history;
  if (direction === 'undo') future.push(past.pop());
  else if (direction === 'redo') past.push(future.pop());
  else { past.push(command); future.length = 0; }
  const p = next.pieces.find(p => p.id === command.id);
  const patch = direction === 'undo' ? command.before : command.after;
  if ('note' in patch) p.note = patch.note;
  else Object.assign(p, where(patch));
  if (!persist(next)) return;
  active = p.id;
  render();
  $('#notice').textContent = message + ' · ' + ('note' in patch ? p.id : locationText(p));
}
function historyStep(dir) {
  const cmd = state.history?.[dir === 'undo' ? 'past' : 'future'].at(-1);
  if (cmd) change(cmd,dir,dir === 'undo' ? 'Undone' : 'Redone');
}
function place(p, pos, feedback) {
  const error = placementError(p,pos);
  if (error) {
    feedback.textContent = error;
    feedback.classList.add('bad');
    $('#notice').textContent = '';
    return;
  }
  if (p.x === pos.x && p.y === pos.y && p.shelfId === pos.shelfId) {
    $('#notice').textContent = 'Already at ' + locationText(p);
    return;
  }
  change({ id:p.id, before:where(p), after:pos },'move','Moved');
}

const glaze = {
  P01:['#dfede4','#679988','#255d58','#4a8c82','#aed3bb','#e7eccd'],
  P02:['#e8ecf5','#8695b8','#273454','#516891','#9faec4','#e6e5d8'],
  P03:['#f6e6d9','#ca9576','#853f27','#c86e47','#ebad80','#fff2d4'],
  P04:['#f9edd0','#b59352','#72401a','#c08834','#e0b15b','#ffe2a5']
};
const neutral = ['#ecebe5','#999889','#514e43','#96907f','#bfbda8','#eee6d6'];
function pottery(p) {
  const [,,dark,mid,light,cream] = glaze[p.id] || neutral;
  const circle = (r,fill,stroke='none',width=1,extra='') =>
    `<circle cx="50" cy="50" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const rings = (r,shade,n) => Array.from({length:n},(_,i)=>circle(r+i*1.4,'none',shade,.45,'opacity=".48"')).join('');
  const gradient = (name,cols) => `<radialGradient id="${name}" cx=".63" cy=".67" r=".74">${cols.map((col,i)=>`<stop offset="${i/(cols.length-1)}" stop-color="${col}"/>`).join('')}</radialGradient>`;
  const id = state.pieces.indexOf(p);
  const field = 'ware-' + id;
  const outer = 'outer-' + id;
  const vessel = p.id === 'P02', plate = p.id === 'P03', cup = p.id === 'P04';
  const lip = vessel ? 19 : plate ? 45 : 42;
  let detail = '';
  if (plate) {
    detail = circle(43,'#fae2c0',cream,1.4) + circle(40.5,'none',mid,2.2,'stroke-dasharray="1 3.24" stroke-linecap="round"') +
      circle(37.5,'url(#'+field+')',mid,.8) + rings(30,cream,3) + circle(28,'none',mid,.5);
  } else {
    detail = rings(lip*.6,light,4) + circle(lip*.53,'none',dark,.8,'opacity=".48"') +
      `<path d="M${50-lip*.78} 50 A${lip*.78} ${lip*.78} 0 0 0 50 ${50+lip*.78}" fill="none" stroke="${cream}" stroke-linecap="round" stroke-width="2.4" opacity=".64"/>`;
  }
  const speckles = Array.from({length:54},(_,i)=>{
    const a=i*2.4, r=Math.sqrt(i)*5.8;
    return `<circle cx="${(50+r*Math.cos(a)).toFixed(1)}" cy="${(50+r*Math.sin(a)).toFixed(1)}" r="${i%2?.36:.63}" fill="${i%4?dark:cream}" opacity=".29"/>`;
  }).join('');
  return `<symbol id="ceramic-${id}" viewBox="0 0 100 100">
    <defs>${gradient(field,[vessel?'#111628':plate?'#f7cfab':light,plate?'#f6c7a1':mid,dark])}
    <radialGradient id="${outer}" cx=".32" cy=".25" r=".75"><stop stop-color="${cream}"/><stop offset=".45" stop-color="${light}"/><stop offset=".83" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs>
    <g transform="${cup?'translate(1 11) scale(.78)':''}">
     ${circle(47,'#342319','none',0,'opacity=".13" transform="translate(1.5 2.4)"')}
     ${cup?`<path d="M87 30C128 24 128 77 87 70" fill="none" stroke="${dark}" stroke-width="12"/><path d="M87 29C128 23 128 76 87 69" fill="none" stroke="${light}" stroke-width="9"/>`:''}
     ${circle(47,'url(#'+outer+')',dark,.8)}
     ${vessel?rings(26,light,4):''}
     ${circle(lip,'url(#'+field+')',cream,vessel?4:2.2)}
     ${detail}${speckles}
     <path d="M11 39A41 41 0 0 1 39 11" stroke="${cream}" stroke-width="1.7" fill="none" stroke-linecap="round" opacity=".65"/>
    </g></symbol>`;
}
function footprint(p,pos=p,preview=false) {
  const [tint,line,dark] = glaze[p.id] || neutral;
  const index = state.pieces.indexOf(p);
  const labelSize = Math.min(16,p.width/(.65*p.id.length+1),p.depth*.35);
  const labelW = labelSize*(.65*p.id.length+.7);
  const attrs = preview ? 'class="ghost"' :
    `class="foot" tabindex="0" role="button" data-id="${esc(p.id)}" aria-label="${esc(p.id+' '+p.name+' · '+locationText(p)+'. Arrow keys to move.')} "`;
  return `<g ${attrs} transform="translate(${pos.x} ${pos.y})">
    <rect class="base" width="${p.width}" height="${p.depth}" fill="${tint}" stroke="${line}" />
    <use href="#ceramic-${index}" width="${p.width}" height="${p.depth}" pointer-events="none"/>
    <rect class="label" x="2" y="2" width="${labelW}" height="${labelSize*1.43}" rx="3" fill="#fffefa" pointer-events="none"/>
    <text x="${2+labelW/2}" y="${2+labelSize*1.08}" text-anchor="middle" font-family="ui-monospace,monospace" font-size="${labelSize}" font-weight="700" fill="${dark}" pointer-events="none">${esc(p.id)}</text>
  </g>`;
}
function ticks(size,axis) {
  const step = Math.max(1,Math.ceil(size/7/10)*10);
  const values = axis === 'x' ? [0] : [];
  for (let i=step; i<size-step*.6; i+=step) values.push(i);
  values.push(size);
  return values.map(v=>`<span class="tick ${axis}" style="${axis==='x'?'left':'top'}:${v/size*100}%">${v}</span>`).join('');
}
function shelfView(s,i) {
  const pieces = state.pieces.filter(p=>p.shelfId===s.id);
  return `<article class="shelf">
    <h2><span class="code">${esc(s.id)}</span>${esc(s.name)}</h2>
    <div class="meta"><span>${s.width} × ${s.depth} mm</span><span class="clearance">${icon('rise')}${s.clearance} mm clearance</span></div>
    <div class="board">
      ${ticks(s.depth,'y')}${ticks(s.width,'x')}
      <svg class="mat" data-shelf="${esc(s.id)}" viewBox="0 0 ${s.width} ${s.depth}" aria-label="${esc(s.name)} layout" role="group">
        <defs>
          <pattern id="fine${i}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#e2e4db" stroke-width="1" fill="none"/></pattern>
          <pattern id="major${i}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="url(#fine${i})"/><path d="M60 0H0V60" stroke="#c3c9bd" stroke-width="1.2" fill="none"/></pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#major${i})"/>
        ${pieces.map(p=>footprint(p)).join('')}
      </svg>
      <div class="feedback" role="alert"></div>
    </div>
  </article>`;
}
function row(p,i) {
  return `<article class="line" data-row="${esc(p.id)}">
    <button class="piece-button" data-select="${esc(p.id)}" aria-label="Edit position of ${esc(p.id+' '+p.name)}">
      <svg aria-hidden="true" viewBox="0 0 100 100"><use href="#ceramic-${i}"/></svg>
      <span>${esc(p.name)}<small>${esc(p.id)}</small></span>
    </button>
    <span>${p.width} × ${p.depth} × ${p.height} mm</span>
    <span>${esc(locationText(p))}</span>
    <p class="note-text">${esc(p.note)}</p>
    <button class="edit" data-note="${esc(p.id)}" title="Note ${esc(p.id)}" aria-label="Note ${esc(p.id)}">${icon('pen')}</button>
  </article>`;
}
function clearFeedback() {
  $('#notice').textContent = '';
  $('#error').textContent = '';
  all('.feedback').forEach(el=>{el.textContent='';el.classList.remove('bad')});
}
function select(id) {
  active = id;
  const p = piece();
  clearFeedback();
  if (!p) return;
  $('#pick').value = p.id;
  $('#dest').value = p.shelfId;
  $('#active').textContent = p.id;
  $('#x').value = p.x;
  $('#y').value = p.y;
  $('#dims').textContent = `${p.width} × ${p.depth} × ${p.height} mm · W × D × H`;
  all('.foot').forEach(el=>{
    el.classList.toggle('chosen', el.dataset.id === id);
    el.setAttribute('aria-pressed',String(el.dataset.id === id));
  });
  all('[data-row]').forEach(el=>el.classList.toggle('current',el.dataset.row===id));
}
function render() {
  document.title = $('h1').textContent = state.title;
  const empty = !state.pieces.length;
  document.body.classList.toggle('empty',empty);
  $('#empty').hidden = !empty;
  $('#undo').disabled = !state.history?.past.length;
  $('#redo').disabled = !state.history?.future.length;
  $('#shelves').innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${state.pieces.map(pottery).join('')}</defs></svg>`+state.shelves.map(shelfView).join('');
  $('#pieces').innerHTML = state.pieces.map(row).join('');
  $('#count').textContent = state.pieces.length;
  $('#load-notes').textContent = state.notes || '';
  $('#pick').replaceChildren(...state.pieces.map(p=>new Option(p.id + ' · ' + p.name,p.id)));
  $('#dest').replaceChildren(...state.shelves.map(s=>new Option(s.id + ' · ' + s.name,s.id)));
  select(active);
}

// Keep the original footprint in the document until a legal drop is committed.
const boards = $('#shelves');
function point(mat,e) {
  return new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.getScreenCTM().inverse());
}
function inside(mat,e) {
  const rect = mat.getBoundingClientRect();
  return e.clientX >= rect.left && e.clientX <= rect.right &&
         e.clientY >= rect.top && e.clientY <= rect.bottom;
}
function attempt(g,e) {
  const target = all('.mat').find(mat=>inside(mat,e));
  if (!target) return {target:g.origin, error:'Drop inside a shelf.'};
  const pt = point(target,e);
  const pos = {shelfId:target.dataset.shelf,
    x:Math.round(pt.x - g.dx), y:Math.round(pt.y - g.dy)};
  return {target, pos, error:placementError(g.p,pos)};
}
function endGesture() {
  const g = gesture;
  if (!g) return;
  gesture = null;
  g.foot?.classList.remove('moving');
  document.body.classList.remove('dragging');
  $('.ghost')?.remove();
  if (boards.hasPointerCapture(g.pointerId)) boards.releasePointerCapture(g.pointerId);
  clearFeedback();
}
// SVG groups do not consistently honor touch-action. Only a touch on a piece owns the drag.
boards.addEventListener('touchstart',e=>{
  if (e.target.closest('.foot') && e.cancelable) e.preventDefault();
},{passive:false});
boards.addEventListener('pointerdown',e=>{
  if (gesture || !e.isPrimary || e.button !== 0 || !active) return;
  const origin = e.target.closest('.mat');
  if (!origin) return;
  const foot = e.target.closest('.foot');
  if (foot) select(foot.dataset.id);
  const p = piece(), pt = point(origin,e);
  clearFeedback();
  gesture = {pointerId:e.pointerId,origin,foot,p,sx:e.clientX,sy:e.clientY,
    dx:foot ? pt.x-p.x : p.width/2, dy:foot ? pt.y-p.y : p.depth/2};
  boards.setPointerCapture(e.pointerId);
});
boards.addEventListener('pointermove',e=>{
  const g = gesture;
  if (!g || e.pointerId !== g.pointerId) return;
  if (!g.drag && Math.hypot(e.clientX-g.sx,e.clientY-g.sy)<3) return;
  g.drag = true;
  if (!g.foot) return;
  g.foot.classList.add('moving');
  document.body.classList.add('dragging');
  const {target,pos,error} = attempt(g,e);
  $('.ghost')?.remove();
  if (pos) {
    target.insertAdjacentHTML('beforeend',footprint(g.p,pos,true));
    $('.ghost').classList.toggle('bad',!!error);
  }
  const message = target.parentElement.querySelector('.feedback');
  if (g.message && g.message!==message) g.message.textContent='';
  g.message = message;
  message.classList.toggle('bad',!!error);
  message.textContent = error || locationText(pos);
});
boards.addEventListener('pointerup',e=>{
  const g = gesture;
  if (!g || e.pointerId !== g.pointerId) return;
  const result = attempt(g,e);
  endGesture();
  if (g.foot && !g.drag || !g.foot && g.drag) return;
  const feedback = result.target.parentElement.querySelector('.feedback');
  if (!result.pos) {
    feedback.classList.add('bad');
    feedback.textContent = result.error;
  } else place(g.p,result.pos,feedback);
});
for (const event of ['pointercancel','lostpointercapture']) {
  boards.addEventListener(event,e=>{ if (e.pointerId===gesture?.pointerId) endGesture() });
}
window.addEventListener('blur',endGesture);
boards.addEventListener('keydown',e=>{
  const foot = e.target.closest('.foot');
  if (!foot || gesture) return;
  const vector = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if (!vector && !['Enter',' '].includes(e.key)) return;
  e.preventDefault();
  select(foot.dataset.id);
  if (!vector) { $('#dest').focus(); return; }
  const p = piece(), step = e.shiftKey ? 10 : 1;
  const pos = {shelfId:p.shelfId,x:p.x+vector[0]*step,y:p.y+vector[1]*step};
  place(p,pos,foot.closest('.board').querySelector('.feedback'));
  $('.foot.chosen').focus({preventScroll:true});
});
$('#pick').onchange = e=>select(e.target.value);
$('#position').oninput = clearFeedback;
$('#position').onsubmit = e=>{
  e.preventDefault();
  clearFeedback();
  place(piece(),{shelfId:$('#dest').value,x:$('#x').valueAsNumber,y:$('#y').valueAsNumber},$('#error'));
};
$('.tip a').onclick = e=>{
  e.preventDefault();
  $('#editor').scrollIntoView({block:'nearest'});
  $('#dest').focus({preventScroll:true});
};
$('#undo').onclick = ()=>historyStep('undo');
$('#redo').onclick = ()=>historyStep('redo');
document.addEventListener('keydown',e=>{
  if (e.key === 'Escape' && gesture) { endGesture(); return; }
  if ($('#note').open || gesture || e.target.matches('input,textarea') || !(e.ctrlKey || e.metaKey)) return;
  const key = e.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  e.preventDefault();
  historyStep(key==='y'||e.shiftKey ? 'redo':'undo');
});

$('#pieces').onclick = e=>{
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.select) {
    select(button.dataset.select);
    $('#editor').scrollIntoView({block:'nearest'});
    $('#dest').focus({preventScroll:true});
    return;
  }
  editing = piece(button.dataset.note);
  $('#note-title').textContent = editing.name;
  $('#note textarea').value = editing.note;
  $('#note').showModal();
};
$('#note form').onsubmit = e=>{
  if (e.submitter?.value !== 'save') return;
  const note = $('#note textarea').value;
  if (note !== editing.note) {
    change({id:editing.id,before:{note:editing.note},after:{note}},'note','Note saved');
    $('#note').close();
    all('[data-note]').find(el=>el.dataset.note===editing.id).focus({preventScroll:true});
  }
};

function validLoad(data) {
  const string = x=>typeof x==='string';
  const positive = x=>Number.isFinite(x)&&x>0;
  const records = list=>Array.isArray(list) &&
    list.every(o=>o && string(o.id) && o.id && string(o.name) && positive(o.width) && positive(o.depth)) &&
    new Set(list.map(o=>o.id)).size === list.length;
  if (!data || data.schemaVersion!==1 || !string(data.title) ||
      !records(data.shelves) || !records(data.pieces) ||
      data.shelves.some(s=>!positive(s.clearance)) ||
      data.pieces.some(p=>!positive(p.height)||!string(p.note)||placementError(p,p,data))) return false;
  if (!data.history) return true;
  return [data.history.past,data.history.future].every(stack=>Array.isArray(stack)&&stack.every(c=>
    c && data.pieces.some(p=>p.id===c.id) && [c.before,c.after].every(patch=>patch &&
      (string(patch.note) || (Number.isFinite(patch.x) && Number.isFinite(patch.y) &&
        data.shelves.some(s=>s.id===patch.shelfId))))));
}
$('#download').onclick = ()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
  a.download='ceramic-load.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#open').onclick = $('#empty-open').onclick = ()=>$('#import').click();
$('#import').onchange = async e=>{
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  let load;
  try {
    load = JSON.parse(await file.text());
    if (!validLoad(load)) throw new Error();
  } catch {
    $('#file-error').textContent = 'Could not open this load. Check the JSON, shelf sizes and piece positions. Current load kept.';
    return;
  }
  if (persist(load)) {
    active = state.pieces[0]?.id;
    render();
  }
};
if (localStorage.getItem(KEY)) $('#saved').innerHTML = icon('check') + 'Saved in browser';
render();
