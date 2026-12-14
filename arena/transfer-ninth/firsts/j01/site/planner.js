'use strict';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icons = {
  folder:'M3 5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v11H3zM3 10h18',
  down:'m6 9 6 6 6-6', up:'m6 15 6-6 6 6',
  undo:'M8 4 3 9l5 5M3 9h11a6 6 0 1 1 0 12h-3',
  redo:'m16 4 5 5-5 5m5-5H10a6 6 0 1 0 0 12h3',
  upload:'M12 15V3m-5 5 5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  print:'M6 8V3h12v5m0 9h3V8H3v9h3m0-4h12v8H6zM17 11h1',
  pencil:'m4 15-1 6 6-1L21 8l-5-5zM13 6l5 5M4 15l5 5',
  check:'m5 12 4 4L19 6',
  saved:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6',
  stripes:'M4 4v16m5-16v16m2-16v16m5-16v16m4-16v16',
  settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5v4h4V5zM13 15v4h4v-4z',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', x:'M6 6l12 12M6 18 18 6',
  more:'M5 12h.1M12 12h.1M19 12h.1',
  drag:'M8 5h.1M8 12h.1M8 19h.1M16 5h.1M16 12h.1M16 19h.1',
  copy:'M8 8h12v13H8zM4 16V3h12',
  reverse:'M4 8 8 4l4 4M8 4v16m4-4 4 4 4-4M16 20V4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  alert:'M12 3 2 20h20L12 3zm0 6v4m0 3v.2'
};
const icon = key => '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(['drag','more'].includes(key)?3.2:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key]+'"/></svg></i>';
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));

const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt = n => String(Number(n.toFixed(2)));
const metres = cm => (cm/100).toFixed(2);
const swatch = yarn => '<span class="swatch" style="--dye:'+cones.get(yarn).hex+'"></span>';
const controls = [
  ['endsPerCm', 'Sett', 'ends/cm'],
  ['pieces', 'Pieces', ''],
  ['clothCm', 'Cloth per piece', 'cm'],
  ['takeUpPct', 'Take-up', '%'],
  ['gapCm', 'Gap between pieces', 'cm'],
  ['loomCm', 'Loom waste', 'cm']
];
const whole = ['pieces','repeat','ends'];
const positive = [...whole,'endsPerCm','clothCm'];
const valid = (key,n) => Number.isFinite(n) && (!whole.includes(key)||Number.isSafeInteger(n)) && (positive.includes(key)?n>0:n>=0);
let cones, examples, workspace;
let single = false, tab = 'stripes', focusStripe = -1, noticeTimer, currentEdit = null, beforeEdit = null;
const key = 'reed-room/1:' + new URL('.', location.href).pathname;
const book = () => workspace.cards[workspace.current];
const plan = () => book().data;
const card = data => ({data, past:[], future:[]});
const modal = $('#modal');
function validate(p) {
  if(!p || p.schema !== 'reed-warp/1') throw Error('Choose a reed-warp/1 JSON plan.');
  if(typeof p.name!=='string'||!p.name.trim()) throw Error('The plan needs a name.');
  for(const [k,label] of [...controls,['repeat','Repeats']]) {
    if(!valid(k,p[k])) throw Error(label+' must be '+(whole.includes(k)?'a positive whole number.':positive.includes(k)?'greater than zero.':'zero or more.'));
  }
  if(!Array.isArray(p.stripes)||p.stripes.length===0) throw Error('The plan needs at least one stripe.');
  p.stripes.forEach((s,i)=>{
    if(!s||!cones.has(s.yarn)) throw Error('Stripe '+(i+1)+' has an unknown yarn code ('+(s?.yarn??'missing')+').');
    if(!valid('ends',s.ends)) throw Error('Stripe '+(i+1)+' needs a positive whole number of ends.');
  });
}
function measure(p) {
  const cloth = p.clothCm*p.pieces;
  const takeUp = cloth*p.takeUpPct/100;
  const gaps = p.gapCm*(p.pieces-1);
  // Remove floating-point noise at whole centimetres, then round the complete end once.
  const length = Math.ceil(Number((cloth+takeUp+gaps+p.loomCm).toPrecision(15)));
  const unit = p.stripes.reduce((n,s)=>n+s.ends,0);
  const ends = unit*p.repeat;
  const yarns = new Map();
  for (const stripe of p.stripes) {
    yarns.set(stripe.yarn,(yarns.get(stripe.yarn)||0)+stripe.ends*p.repeat);
  }
  const stock = [...cones].map(([code,c])=>{
    const count = yarns.get(code)||0;
    const need = count*length;
    return {code, ...c, count, need, left:c.stock-need};
  });
  return {cloth,takeUp,gaps,length,unit,ends,width:ends/p.endsPerCm,total:length*ends,stock,short:stock.filter(c=>c.left<0).length};
}
function notify(message, bad=false, sticky=false) {
  clearTimeout(noticeTimer);
  const n = $('#notice');
  n.textContent = message;
  n.className = bad?'bad':'';
  n.hidden = !message;
  if(!sticky) noticeTimer=setTimeout(()=>n.hidden=true, bad?4500:2200);
}
function save() {
  try {
    localStorage.setItem(key,JSON.stringify(workspace));
    $('#saved').innerHTML=icon('saved')+'Saved locally';
    $('#saved').title='Saved on this device';
  } catch {
    $('#saved').innerHTML=icon('alert')+'Unsaved';
    notify('Local storage is full or blocked. Export JSON to save your work.',true);
  }
}
function change(fn,{input=null,rebuild=true,focus=-1}={}) {
  const b = book();
  const next = structuredClone(b.data);
  fn(next);
  if(JSON.stringify(next)===JSON.stringify(b.data)) return;
  if(!input || currentEdit!==input) {
    beforeEdit=input?{data:b.data,past:[...b.past],future:b.future}:null;
    b.past.push(b.data);
    if(b.past.length>100) b.past.shift();
  }
  b.future=[];
  b.data=next;
  currentEdit=input;
  focusStripe=focus;
  save();
  render(rebuild);
}
function travel(back) {
  const b=book();
  const [from,to]=back?[b.past,b.future]:[b.future,b.past];
  if(!from.length) return;
  to.push(b.data);
  b.data=from.pop();
  currentEdit=null;
  focusStripe=-1;
  save();
  render();
  notify(back?'Change undone':'Change redone');
}
function step(field,value,label,index='') {
  const id=field+index;
  const attrs=' data-field="'+field+'" data-index="'+index+'"';
  return '<div class="step"><button data-do="dec"'+attrs+' aria-label="Decrease '+label+'"'+(value<=1?' disabled':'')+'>'+icon('minus')+'</button>'+
    '<input id="'+id+'" aria-label="'+label+'"'+attrs+' inputmode="numeric" autocomplete="off" value="'+value+'">'+
    '<button data-do="inc"'+attrs+' aria-label="Increase '+label+'">'+icon('plus')+'</button></div>';
}
function stripeRow({yarn,ends},i) {
  const {shade}=cones.get(yarn);
  const n=i+1;
  return '<li class="stripe" data-i="'+i+'">'+
    '<button class="handle" data-do="options" aria-label="Move stripe '+n+'" title="Drag to reorder or use arrow keys">'+icon('drag')+'</button>'+
    '<span class="seq">'+n+'</span>'+
    '<button class="yarn" data-do="yarn" aria-label="Stripe '+n+' yarn, '+shade+' '+yarn+'">'+swatch(yarn)+'<span>'+shade+'<span class="code">'+yarn+'</span></span>'+icon('down')+'</button>'+
    step('ends',ends,'Stripe '+n+' ends',i)+
    '<button class="plain more" data-do="options" aria-label="Stripe '+n+' options" title="Move, duplicate or delete">'+icon('more')+'</button></li>';
}
function drawEditor() {
  const p=plan();
  $('#name').value=p.name;
  $('#repeatBox').innerHTML=step('repeat',p.repeat,'Repeats');
  $('#rows').innerHTML=p.stripes.map(stripeRow).join('');
  $('#settings').innerHTML=controls.map(([k,label,unit])=>'<label>'+label+'<span class="field"><input inputmode="'+(whole.includes(k)?'numeric':'decimal')+'" id="'+k+'" data-field="'+k+'" autocomplete="off" value="'+p[k]+'">'+unit+'</span></label>').join('');
}
function render(rebuild=true) {
  if(rebuild) drawEditor();
  const p=plan(), m=measure(p);
  document.title=p.name+' · Reed room';
  const name=$('#name');
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.font=getComputedStyle(name).font;
  name.style.width=Math.ceil(ctx.measureText(name.value).width+7)+'px';
  $('#undo').disabled=!book().past.length;
  $('#redo').disabled=!book().future.length;
  $('[data-do=reverse]').disabled=p.stripes.length<2;
  $('#width').innerHTML=fmt(m.width)+' <small>cm</small>';
  $('#ends').textContent=m.ends;
  $('#length').innerHTML=m.length+' <small>cm</small>';
  $('#total').innerHTML=metres(m.total)+' <small>m</small>';
  $('#subtotal').innerHTML='<strong>'+m.unit+'</strong> ends × '+p.repeat+' = <strong>'+m.ends+'</strong>';
  const parts=[
    ['Cloth • '+p.pieces+' × '+p.clothCm+' cm',m.cloth],
    ['Take-up • '+p.takeUpPct+'%',m.takeUp],
    ['Gaps • '+(p.pieces-1)+' × '+p.gapCm+' cm',m.gaps],
    ['Loom waste',p.loomCm],
    ['Rounded up',m.length]
  ];
  $('#breakdown').innerHTML=parts.map(([s,v])=>'<div><span>'+s+'</span><span>'+Number(v.toFixed(6))+' cm</span></div>').join('');
  showStock(m);
  drawWarp(p,m);
  $('#printable').innerHTML=paper(p,m);
}
function showStock(m) {
  const short=$('#short');
  short.innerHTML=m.short?icon('alert')+m.short+' short':icon('check')+'In stock';
  short.className=m.short?'':'ok';
  $('#mobileShort').textContent=m.short||'';
  $('#mobileShort').setAttribute('aria-label',m.short+' yarns short');
  $('#inventory').innerHTML=m.stock.filter(c=>c.count||$('#showAll').checked).map(c=>
    '<tr><td><div class="line">'+swatch(c.code)+'<span>'+c.shade+'<span class="code">'+c.code+'</span></span></div></td>'+
    '<td>'+c.count+'</td><td>'+metres(c.need)+'</td><td>'+metres(c.stock)+'</td><td>'+
    (c.left<0?'<span class="shortage">'+icon('alert')+metres(-c.left)+' short</span>':metres(c.left))+'</td></tr>'
  ).join('');
}
function mini(p) {
  const n=p.stripes.reduce((a,s)=>a+s.ends,0);
  let cursor=0;
  const stops=p.stripes.map(s=>{
    const start=cursor;
    cursor+=s.ends;
    return cones.get(s.yarn).hex+' '+(start/n*100)+'% '+(cursor/n*100)+'%';
  });
  return 'background:linear-gradient(to right,'+stops.join(',')+') 0 0 / '+100/p.repeat+'% 100% repeat-x';
}
function paper(p,m) {
  let end=0;
  const lines = p.stripes.map((s,i)=>{
    const first=end+1;
    end+=s.ends;
    return '<tr><td>'+(i+1)+'</td><td>'+swatch(s.yarn)+s.yarn+' '+cones.get(s.yarn).shade+'</td><td>'+s.ends+'</td><td>'+first+'–'+end+'</td><td>'+s.ends*p.repeat+'</td></tr>';
  }).join('');
  const tally=p.repeat<=36?'<div class="tally">'+Array.from({length:p.repeat},(_,i)=>'<span>'+(i+1)+' · ends '+(i*m.unit+1)+'–'+((i+1)*m.unit)+'</span>').join('')+'</div>':'<p>Repeats finished ____ / '+p.repeat+'</p>';
  return '<div class="paper"><div class="sub">Reed room · Winding sheet</div><h1>'+esc(p.name)+'</h1>'+
    '<div class="strip" style="'+mini(p)+'"></div><dl class="measure">'+$('.measure').innerHTML.replace(/ id="[^"]+"/g,'')+'</dl>'+
    '<p>Sett <b>'+p.endsPerCm+' ends/cm</b> · Wind <b>'+metres(m.length)+' m</b> per end</p>'+
    '<p>'+p.pieces+' × '+p.clothCm+' cm cloth · '+p.takeUpPct+'% take-up · '+(p.pieces-1)+' × '+p.gapCm+' cm gaps · '+p.loomCm+' cm loom</p>'+
    '<h3>Winding order · '+p.repeat+' × '+m.unit+' ends</h3>'+
    '<p>Start at the left. Wind steps 1–'+p.stripes.length+' in order '+p.repeat+(p.repeat===1?' time':' times')+' total.</p>'+
    '<table><thead><tr><th>Step</th><th>Yarn</th><th>Ends</th><th>In repeat</th><th>Total ends</th></tr></thead><tbody>'+lines+'</tbody></table>'+tally+
    '<h3>Yarn to pull · '+(m.short?m.short+' short':'All in stock')+'</h3>'+
    '<table><thead><tr><th>Yarn</th><th>Ends</th><th>Pull (m)</th><th>Stock (m)</th><th>Short (m)</th></tr></thead><tbody>'+
    m.stock.filter(c=>c.count).map(c=>'<tr><td>'+swatch(c.code)+c.code+' '+c.shade+'</td><td>'+c.count+'</td><td>'+metres(c.need)+'</td><td>'+metres(c.stock)+'</td><td class="'+(c.left<0?'warn':'')+'">'+(c.left<0?metres(-c.left):'—')+'</td></tr>').join('')+
    '</tbody></table></div>';
}

// Each vertical thread spans one end. The preview repeats a single proportional unit.
const canvas=$('#cloth');
function drawWarp(p,m) {
  const scale=window.devicePixelRatio||1;
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if(!w||!h) return;
  canvas.width=Math.round(w*scale); canvas.height=Math.round(h*scale);
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  const repeats=single?1:p.repeat;
  const ends=m.unit*repeats;
  const unit=w/repeats;
  const pitch=w/ends;
  const fringe=Math.round(Math.min(14,h*.085));
  const top=fringe, bottom=h-top;
  const material=p.stripes.map(s=>({...s, color:cones.get(s.yarn).hex}));
  canvas.setAttribute('aria-label',(single?'One repeat':p.repeat+' repeats')+' from left, '+material.map(s=>s.yarn+' '+s.ends+' ends').join(', '));
  ctx.fillStyle='#e9e3d8';
  ctx.fillRect(0,top,w,bottom-top);
  // Render an even sampling of subpixel threads on dense warps.
  const columns=Math.min(Math.ceil(w*scale),ends);
  const step=w/columns;
  let cumulative=0;
  const boundaries=material.map(s=>(cumulative+=s.ends));
  for(let j=0;j<columns;j++){
    const index=Math.floor((j+.5)*ends/columns);
    const stripe=boundaries.findIndex(limit=>index%m.unit<limit);
    const x=j*step;
    const phase=Math.sin(j*83.19)+.6*Math.sin(j*11.3);
    const start=top*(.23+phase*.13);
    const stop=h-top*(.24-.12*Math.sin(j*23.1));
    ctx.fillStyle=material[stripe].color;
    ctx.fillRect(x,top,step+.5,bottom-top);
    const groups=Math.max(1,Math.round(step/3));
    const thread=step/groups;
    for(let g=0;g<groups;g++) {
      const xx=x+g*thread;
      ctx.fillStyle=material[stripe].color;
      ctx.fillRect(xx+thread*.12,start,thread*.8,stop-start);
      ctx.fillStyle='rgba(30,19,11,'+(.15+phase*.04)+')';
      ctx.fillRect(xx,start,Math.min(.85,thread*.26),stop-start);
      ctx.fillStyle='rgba(255,252,232,'+(.125+phase*.03)+')';
      ctx.fillRect(xx+thread*.35,start,Math.min(1.05,thread*.38),stop-start);
    }
  }
  // A fine repeating over-under texture keeps the draw cost independent of end count.
  const tile=document.createElement('canvas');
  tile.width=12; tile.height=12;
  const t=tile.getContext('2d');
  for(let i=0;i<4;i++) {
    t.fillStyle='#19150921'; t.fillRect(0,3*i,12,1);
    t.fillStyle='#fff6df34'; t.fillRect(0,3*i+1,12,1);
    for(let j=i%2;j<4;j+=2) {
      t.fillStyle='#fffbe537'; t.fillRect(j*3,3*i+1,2,1);
      t.fillStyle='#2a190d1f'; t.fillRect(j*3+2,3*i+1,1,2);
    }
  }
  ctx.fillStyle=ctx.createPattern(tile,'repeat');
  ctx.fillRect(0,top,w,bottom-top);
  const shade=ctx.createLinearGradient(0,top,0,bottom);
  shade.addColorStop(0,'#37200429'); shade.addColorStop(.02,'#fff4ce10');
  shade.addColorStop(.7,'#fff0dc00'); shade.addColorStop(.98,'#301e0207'); shade.addColorStop(1,'#38260234');
  ctx.fillStyle=shade;
  ctx.fillRect(0,top,w,bottom-top);
  if(focusStripe>=0&&focusStripe<material.length&&unit>=1) {
    for(let i=0;i<repeats;i++) {
      const x=unit*i+(boundaries[focusStripe-1]||0)*pitch;
      const width=material[focusStripe].ends*pitch;
      ctx.fillStyle='#134b40';
      ctx.fillRect(x,0,width,3);
      ctx.fillRect(x,h-3,width,3);
      ctx.strokeStyle='#ffffffbb'; ctx.lineWidth=1;
      ctx.strokeRect(x+.5,top+.5,Math.max(0,width-1),bottom-top-1);
    }
  }
  const width=ends/p.endsPerCm;
  const divisions=w>=540&&width%7===0?7:4;
  const inc=width/divisions;
  let ticks='';
  for(let i=0;i<=divisions;i++) {
    const value=i===divisions?fmt(width)+' cm':fmt(i*inc);
    ticks+='<span style="left:'+i/divisions*100+'%">'+value+'</span>';
  }
  for(let i=0;i<=divisions*5;i++) ticks+='<b class="'+(i%5?'':'major')+'" style="left:'+i/(5*divisions)*100+'%"></b>';
  $('#ticks').innerHTML=ticks;
}
function present(title,body,kind='') {
  $('#modalTitle').textContent=title;
  $('#content').innerHTML=body;
  modal.className=kind;
  $('.modalHead [data-do=print]')?.remove();
  if(kind==='sheet') $('#modalTitle').insertAdjacentHTML('afterend','<button class="primary" data-do="print">'+icon('print')+'Print</button>');
  if(!modal.open) modal.showModal();
  modal.scrollTop=0;
}
function plans(error='') {
  present('Plans','<div class="flex plans"><button class="primary" data-do="new">'+icon('plus')+'New plan</button>'+
    '<button class="outline" data-do="import">'+icon('upload')+'Import JSON</button></div>'+
    '<div id="importError" role="alert">'+esc(error)+'</div>'+
    workspace.cards.map(({data:p},i)=>'<div class="plan">'+
      '<button class="choose" data-do="open" data-index="'+i+'" aria-current="'+(workspace.current===i)+'"><span class="mini" style="'+mini(p)+'"></span><span><strong>'+esc(p.name)+'</strong><small>'+measure(p).ends+' ends · '+p.repeat+'×'+(workspace.current===i?' · Open':'')+'</small></span></button>'+
      '<button class="plain" data-do="copyPlan" data-index="'+i+'" title="Duplicate plan" aria-label="Duplicate '+esc(p.name)+'">'+icon('copy')+'</button></div>').join('')+
    '<div class="examples">Start from original '+examples.map((p,i)=>'<button data-do="original" data-index="'+i+'">'+esc(p.name)+'</button>').join('')+'</div>');
}
function openCard(index) {
  modal.close();
  workspace.current=index;
  single=false;
  focusStripe=-1;
  currentEdit=null;
  selectTab('stripes');
  save();
  render();
  preview(false);
  window.scrollTo(0,0);
}
function create(p) {
  workspace.cards.push(card(p));
  openCard(workspace.cards.length-1);
}
function startNew(){
  create({schema:'reed-warp/1',name:'Untitled',endsPerCm:8,pieces:1,clothCm:100,gapCm:0,loomCm:50,takeUpPct:8,repeat:1,stripes:[{yarn:'C01',ends:8}]});
  $('#name').focus();
  $('#name').select();
}
async function importFile() {
  const file=$('#file').files[0];
  if(!file) return;
  $('#file').value='';
  let p;
  try { p=JSON.parse(await file.text()); }
  catch { plans('Could not read this JSON file. Choose an editable plan.'); return; }
  try { validate(p); }
  catch(e) { plans(e.message); return; }
  create(p);
  notify('Imported as a separate plan');
}
function download() {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(plan(),null,2)+'\n'],{type:'application/json'}));
  a.download=plan().name.trim().replace(/[\x00-\x1F<>:"/\\|?*]/g,'-')+'.json';
  document.body.append(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function yarnPicker(index,add=false){
  const yarn=add?null:plan().stripes[index].yarn;
  present(add?'Add stripe':'Stripe '+(index+1)+' yarn',
    (add?'<div class="flex"><label for="newEnds">Ends</label>'+step('newEnds',8,'New stripe ends')+'</div>':'')+
    '<div class="picker">'+[...cones].map(([code,c])=>'<button data-do="'+(add?'insert':'replace')+'" data-index="'+index+'" data-yarn="'+code+'" aria-pressed="'+(code===yarn)+'">'+swatch(code)+'<span>'+c.shade+'<span class="code">'+code+' · '+fmt(c.stock/100)+' m</span></span></button>').join('')+'</div>');
}
function options(i) {
  const p=plan();
  const item=(action,svg,title,off=false)=>'<button data-do="'+action+'" data-index="'+i+'"'+(off?' disabled':'')+'>'+icon(svg)+title+'</button>';
  present('Stripe '+(i+1)+' · '+p.stripes[i].yarn,'<div class="menu">'+
    item('up','up','Move up',i===0)+item('down','down','Move down',i===p.stripes.length-1)+
    item('duplicate','copy','Duplicate stripe')+item('after','plus','Insert stripe after')+
    item('delete','trash','Delete stripe',p.stripes.length===1)+'</div>');
}
function selectTab(next) {
  tab=next;
  $('.work').dataset.tab=tab;
  $('#setup').hidden=tab!=='setup';
  $('#stripes').hidden=tab!=='stripes';
  $$('[data-section]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.section===tab));
  focusStripe=-1;
  drawWarp(plan(),measure(plan()));
}
function preview(once) {
  single=once;
  $$('[data-do=single]').forEach(b=>b.setAttribute('aria-pressed',once));
  $$('[data-do=full]').forEach(b=>b.setAttribute('aria-pressed',!once));
  drawWarp(plan(),measure(plan()));
}
function reveal(i,sel='.yarn') {
  const el=$('[data-i="'+i+'"] '+sel);
  if(!el)return;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});
}
function move(i,to) {
  if(i===to||to<0||to>=plan().stripes.length)return;
  change(p=>p.stripes.splice(to,0,p.stripes.splice(i,1)[0]),{focus:to});
  reveal(to,'.handle');
}
function reportField(el,message) {
  el.setCustomValidity(message);
  if(message) el.setAttribute('aria-invalid','true');
  else el.removeAttribute('aria-invalid');
  if(el.closest('dialog')) {
    $$('.picker button').forEach(b=>b.disabled=!!message);
    if(message) el.reportValidity();
  } else {
    notify(message,!!message,!!message);
  }
}
function readValue(el) {
  const k=el.dataset.field;
  if(k==='newEnds') return 8;
  if(k==='ends') return plan().stripes[+el.dataset.index].ends;
  return plan()[k||'name'];
}
function setValue(el,n,typing) {
  const k=el.dataset.field, i=+el.dataset.index;
  if(k!=='newEnds') change(p=>{
    if(k==='ends') p.stripes[i].ends=n;
    else p[k||'name']=n;
  },{input:typing?el:null,rebuild:false,focus:k==='ends'?i:-1});
  if(!typing) el.value=n;
  const minus=el.closest('.step')?.querySelector('[data-do=dec]');
  if(minus) minus.disabled=n<=1;
}
function editField(el) {
  const k=el.dataset.field;
  const text=el.value.trim();
  let n,message='';
  if(!k){
    n=el.value;
    if(!text) message='Enter a plan name.';
  } else {
    n=/^([0-9]+\.?[0-9]*|\.[0-9]+)$/.test(text)?Number(text):NaN;
    const field=k==='newEnds'?'ends':k;
    if(!valid(field,n)) message=whole.includes(field)?'Enter a whole number above zero.':positive.includes(field)?'Enter a number above zero.':'Enter zero or a positive number.';
  }
  reportField(el,message);
  if(!message) setValue(el,n,true);
}
function increment(button,by) {
  const el=button.closest('.step').querySelector('input');
  const n=Math.max(1,Number(el.value)+by);
  if(!Number.isSafeInteger(n)) return;
  reportField(el,'');
  setValue(el,n,false);
}


function bind() {
  $('#file').addEventListener('change',importFile);
  $('#showAll').addEventListener('change',()=>showStock(measure(plan())));
  const field = el=>el.matches('#name,input[data-field]');
  document.addEventListener('input',e=>{if(field(e.target))editField(e.target)});
  document.addEventListener('focusout',e=>{
    const el=e.target;
    if(!field(el))return;
    const invalid=el.hasAttribute('aria-invalid');
    const rollback=invalid&&currentEdit===el&&beforeEdit;
    if(rollback) Object.assign(book(),beforeEdit);
    currentEdit=null;
    beforeEdit=null;
    if(el.dataset.field!=='newEnds'||invalid) el.value=readValue(el);
    if(rollback){
      const minus=el.closest('.step')?.querySelector('[data-do=dec]');
      if(minus)minus.disabled=Number(el.value)<=1;
      save();
      render(false);
    }
    if(invalid) {
      reportField(el,'');
      if(!el.closest('dialog')) notify('Invalid value. Restored '+el.value+'.',true);
    }
  });
  document.addEventListener('focusin',e=>{
    const row=e.target.closest('.stripe');
    if(modal.open)return;
    const next=row?+row.dataset.i:-1;
    if(next!==focusStripe){
      focusStripe=next;
      drawWarp(plan(),measure(plan()));
    }
  });
  document.addEventListener('keydown',e=>{
    if(modal.open)return;
    const el=e.target;
    if(field(el)&&['Enter','Escape'].includes(e.key)) {
      e.preventDefault();
      if(e.key==='Escape'&&currentEdit===el) {
        Object.assign(book(),beforeEdit);
        currentEdit=null;
        el.value=readValue(el);
        const minus=el.closest('.step')?.querySelector('[data-do=dec]');
        if(minus)minus.disabled=Number(el.value)<=1;
        save();render(false);
      }
      el.blur();
      return;
    }
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
      e.preventDefault();
      if(field(el)&&el.hasAttribute('aria-invalid')) {el.blur();return}
      travel(e.key.toLowerCase()==='z'&&!e.shiftKey);
      return;
    }
    if(!['ArrowUp','ArrowDown'].includes(e.key)) return;
    const delta=e.key==='ArrowUp'?-1:1;
    if(el.matches('.handle')){
      e.preventDefault();
      const i=+el.closest('.stripe').dataset.i;
      move(i,i+delta);
    } else if(el.matches('.step input')) {
      e.preventDefault();
      increment(el,-delta);
    }
  });
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled)return;
    if(b.dataset.section){selectTab(b.dataset.section);return}
    const a=b.dataset.do;
    const i=Number(b.dataset.index??b.closest('.stripe')?.dataset.i);
    const p=plan();
    switch(a){
      case 'undo': case 'redo': travel(a==='undo');break;
      case 'plans': plans();break;
      case 'new': startNew();break;
      case 'rename': $('#name').focus(); $('#name').select(); break;
      case 'import': $('#file').click(); break;
      case 'open': openCard(i);break;
      case 'original': create(structuredClone(examples[i]));break;
      case 'copyPlan': {
        const copy=structuredClone(workspace.cards[i].data);
        copy.name+=' copy';
        create(copy);
        break;
      }
      case 'export': download();break;
      case 'sheet': present('Winding sheet',$('#printable').innerHTML,'sheet'); break;
      case 'print': modal.close(); window.print();break;
      case 'close': modal.close();break;
      case 'full': case 'single':preview(a==='single');break;
      case 'inc':case 'dec':increment(b,a==='inc'?1:-1);break;
      case 'options': options(i);break;
      case 'yarn': yarnPicker(i);break;
      case 'add': yarnPicker(p.stripes.length,true);break;
      case 'after': yarnPicker(i+1,true);break;
      case 'up':case 'down':modal.close();move(i,a==='up'?i-1:i+1);break;
      case 'duplicate':
        modal.close();
        change(q=>q.stripes.splice(i+1,0,{...q.stripes[i]}),{focus:i+1});
        reveal(i+1);break;
      case 'delete':
        modal.close();
        change(q=>q.stripes.splice(i,1));
        reveal(Math.min(i,p.stripes.length-2));break;
      case 'reverse':change(q=>q.stripes.reverse());break;
      case 'insert': case 'replace': {
        const yarn=b.dataset.yarn;
        const ends=Number($('#newEnds')?.value);
        modal.close();
        if(a==='insert') change(q=>q.stripes.splice(i,0,{yarn,ends}),{focus:i});
        else change(q=>q.stripes[i].yarn=yarn,{focus:i});
        reveal(i);break;
      }
    }
  });
  canvas.addEventListener('click',e=>{
    const p=plan(),m=measure(p);
    const ratio=(e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth;
    const index=(ratio*(single?1:p.repeat)%1)*m.unit;
    let end=0;
    const i=p.stripes.findIndex(s=>(end+=s.ends)>index);
    selectTab('stripes');
    reveal(i);
    yarnPicker(i);
  });
  let drag=null;
  const rows=$('#rows');
  rows.addEventListener('pointerdown',e=>{
    const h=e.target.closest('.handle');
    if(!h||e.button!==0)return;
    const row=h.closest('.stripe');
    h.setPointerCapture(e.pointerId);
    const i=+row.dataset.i;
    drag={row,i,to:i,y:e.clientY,dy:0,start:window.scrollY};
  });
  rows.addEventListener('pointermove',e=>{
    if(!drag)return;
    const d=drag;
    if(Math.abs(e.clientY-d.y)<5&&!d.dy)return;
    if(e.clientY>window.innerHeight-16)window.scrollBy(0,4);
    else if(e.clientY<60)window.scrollBy(0,-4);
    d.dy=e.clientY-d.y+window.scrollY-d.start;
    d.to=Math.max(0,Math.min(rows.children.length-1,d.i+Math.round(d.dy/d.row.offsetHeight)));
    d.row.classList.add('moving');
    d.row.style.transform='translateY('+d.dy+'px)';
    $$('.above,.below').forEach(el=>el.classList.remove('above','below'));
    if(d.to!==d.i)rows.children[d.to].classList.add(d.to>d.i?'below':'above');
  });
  function endDrag(e){
    if(!drag)return;
    const {i,to,row,dy}=drag;
    drag=null;
    row.classList.remove('moving');
    row.style.transform='';
    $$('.above,.below').forEach(el=>el.classList.remove('above','below'));
    if(e.type==='pointerup'&&dy)move(i,to);
  }
  rows.addEventListener('pointerup',endDrag);
  rows.addEventListener('pointercancel',endDrag);
  matchMedia('(max-width:860px)').addEventListener('change',e=>{
    if(!e.matches&&tab==='stock')selectTab('stripes');
    render(false);
  });
  new ResizeObserver(()=>drawWarp(plan(),measure(plan()))).observe(canvas);
}
async function load() {
  const [csv,...samples]=await Promise.all(['cones.csv','breakwater.json','dusk.json'].map(async file=>{
    const r=await fetch('./data/'+file);
    return file.endsWith('csv')?r.text():r.json();
  }));
  cones=new Map(csv.trim().split(/\r?\n/).slice(1).map(line=>{
    const [code,shade,hex,m]=line.split(',');
    return [code,{shade,hex,stock:Math.round(Number(m)*100)}];
  }));
  examples=samples;
  workspace=JSON.parse(localStorage.getItem(key))||{current:0,cards:examples.map(card)};
  bind();
  render();
  save();
}
load();
