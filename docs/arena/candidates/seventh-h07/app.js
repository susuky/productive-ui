'use strict';
const $ = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const sides = ['receipt','invoice'];
const phone = matchMedia('(max-width: 799px)');
const key = 'matchbook.studio-0327';
const dollars = n => (n/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const cents = s => {
  const match = /^(\d+)(?:\.(\d{1,2}))?$|^\.(\d{1,2})$/.exec(s.trim());
  if (!match) return null;
  const n = Number(match[1] || 0)*100 + Number((match[2] || match[3] || '').padEnd(2,'0'));
  return Number.isSafeInteger(n) && n>0 ? n : null;
};
const fold = s => String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const emptyView = () => ({receipt:'',invoice:'',active:'receipt',drafts:{},search:{receipt:'',invoice:''},status:{receipt:'all',invoice:'all'}});
let source, book, view, pending, editing;
const items = (side,b=book) => b[side+'s'];
const item = (side,id,b=book) => items(side,b).find(row=>row.id===id);
const selected = side => item(side,view[side]);
const name = row => row.payer || row.client;
const detail = row => row.reference || row.project;
const balance = (side,row,allocations=book.allocations) => row.amountCents-allocations.reduce((sum,a)=>sum+(a[side+'Id']===row.id?a.amountCents:0),0);
const room = (a,allocations=book.allocations,b=book) => Math.min(...sides.map(side => {
  const row = item(side,a[side+'Id'],b);
  return row ? balance(side,row,allocations) : 0;
}));
const pair = () => ({receiptId:view.receipt,invoiceId:view.invoice});
const pairKey = () => view.receipt+'|'+view.invoice;
const short = a => a.receiptId+' → '+a.invoiceId+' · '+dollars(a.amountCents);
const undoLabel = a => a ? a.kind+' '+short(a.after || a.before) : '';
const status = (left,total) => left===0?'full':left===total?'open':'partial';
const states = {all:'All statuses',open:'Unallocated',partial:'Partial',full:'Fully allocated'};
const label = side => side==='receipt'?'available':'owed';

function change(list, action, reverse=false) {
  const previous = reverse ? action.after : action.before;
  const next = reverse ? action.before : action.after;
  const rows = list.slice();
  if (action.index<0 || action.index>rows.length || !Number.isInteger(action.index)) throw Error('Invalid allocation position.');
  if (previous && !same(rows[action.index], previous)) throw Error('Mismatch in matching history.');
  if (next) {
    rows.splice(action.index,previous?1:0,next);
  } else if (previous) rows.splice(action.index,1);
  else throw Error('Empty matching action.');
  return rows;
}
function same(a,b) {
  return a && b && a.amountCents===b.amountCents && a.receiptId===b.receiptId && a.invoiceId===b.invoiceId;
}
function checkWorkspace(b) {
  if (b?.ledgerId!==source.ledgerId || b.unit!=='cent' || b.currency!=='USD' || b.schemaVersion!==source.schemaVersion
    || !Array.isArray(b.history) || !Array.isArray(b.allocations) || !Array.isArray(b.redo||[])) throw Error('Choose a March studio receipts workspace.');
  for (const side of sides) {
    const original = items(side,source);
    if (!Array.isArray(items(side,b)) || items(side,b).length!==original.length ||
      !original.every(row=>Object.entries(row).every(([k,v])=>item(side,row.id,b)?.[k]===v))) throw Error('The original ledger is incomplete or changed.');
  }
  const check = list => {
    for (let i=0; i<list.length; i++) {
      const a = list[i];
      if (!Number.isSafeInteger(a?.amountCents) || a.amountCents<=0 || a.amountCents>room(a,list.slice(0,i),b)) throw Error('Invalid allocation or balance in file.');
    }
  };
  let rows = [];
  for (const a of b.history) {
    rows = change(rows,a);
    check(rows);
  }
  if (rows.length!==b.allocations.length || !rows.every((r,i)=>same(r,b.allocations[i]))) throw Error('Matching history does not agree with allocations.');
  for (const a of [...(b.redo||[])].reverse()) {
    rows = change(rows,a);
    check(rows);
  }
  return b;
}
function readView(b) {
  const v = emptyView(), saved = b.view;
  if (!saved) return v;
  if (saved.active==='invoice') v.active='invoice';
  for (const s of sides) {
    if(item(s,saved[s],b)) v[s]=saved[s];
    if(typeof saved.search?.[s]==='string') v.search[s]=saved.search[s];
    if(Object.hasOwn(states,saved.status?.[s])) v.status[s]=saved.status[s];
  }
  for (const [k,value] of Object.entries(saved.drafts||{})) if(k.includes('|') && typeof value==='string') v.drafts[k]=value;
  return v;
}
function store(next=book, ui=view) {
  try {
    localStorage.setItem(key,JSON.stringify({...next,view:ui}));
    $('saved').textContent='Saved locally';
    return true;
  } catch {
    $('saved').textContent='Save failed';
    return false;
  }
}
function notice(message='',error=false) {
  $('notice').textContent=message;
  $('notice').classList.toggle('error',error);
  $('amount').setAttribute('aria-invalid',String(error));
}
function activate(side) {
  view.active=side;
  for(const s of sides) {
    $('tab-'+s).setAttribute('aria-pressed',String(s===side));
    $(s+'s').hidden = phone.matches && s!==side;
  }
}
function entry(side,row) {
  const left=balance(side,row), state=status(left,row.amountCents);
  const day = 'Mar '+Number((row.received || row.due).slice(-2));
  return '<button type="button" class="row '+state+'" data-key="'+row.id+'" aria-pressed="'+(row.id===view[side])+'">'+
    '<span class="tick">'+icon('check')+'</span>'+
    '<span class="who"><strong>'+esc(name(row))+'</strong><span>'+esc(detail(row))+'</span></span>'+
    '<span class="id"><b>'+row.id+'</b><span>'+day+'</span></span>'+
    '<span class="money" title="Original '+dollars(row.amountCents)+'"><strong>'+dollars(left)+'</strong><span>'+ (state==='open'?'Open':state==='full'?'Fully allocated':'Partial')+'</span></span></button>';
}
function list(side) {
  const query=fold(view.search[side]).trim().split(/\s+/), filter=view.status[side];
  const rows=items(side).filter(row=>{
    const left=balance(side,row);
    const hay=fold([...Object.values(row),dollars(row.amountCents),dollars(left)].join(' '));
    return (filter==='all' || status(left,row.amountCents)===filter) && query.every(term=>hay.includes(term));
  });
  const box=$(side+'List');
  box.innerHTML=rows.map(row=>entry(side,row)).join('') || '<div class="empty">No '+side+'s found. <button class="reset">Clear filters</button></div>';
  $(side+'Count').textContent=rows.length;
  $(side+'Total').textContent=dollars(rows.reduce((sum,row)=>sum+balance(side,row),0));
  requestAnimationFrame(drawPair);
}
function drawPair() {
  if(!$('receiptList')) return;
  const bridge=$('bridge'), area=$('sheets').getBoundingClientRect();
  const start=$('receiptList').querySelector('[aria-pressed=true]');
  const end=$('invoiceList').querySelector('[aria-pressed=true]');
  bridge.replaceChildren();
  if (phone.matches || !start || !end) return;
  const left=start.getBoundingClientRect(), right=end.getBoundingClientRect();
  const x1=left.right-area.x-1, x2=right.x-area.x+1;
  const y1=left.top-area.y+left.height/2, y2=right.top-area.y+right.height/2;
  const mid=(x1+x2)/2;
  bridge.innerHTML='<path d="M'+x1+' '+y1+' C'+(mid+6)+' '+y1+' '+(mid-6)+' '+y2+' '+x2+' '+y2+'"/>'+
    '<circle cx="'+x1+'" cy="'+y1+'" r="3"/><circle cx="'+x2+'" cy="'+y2+'" r="3"/>';
}
const pairLayout = new ResizeObserver(drawPair);
function choose(side,id) {
  const other = side==='receipt'?'invoice':'receipt';
  view[side]=id;
  const next = !selected(other) || balance(other,selected(other))===0 ? other : null;
  if (next) activate(next);
  notice();
  render();
  store();
  if (phone.matches) {
    if (next) $('tab-'+next).focus({preventScroll:true});
    else $(side+'List').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  } else if (next) {
    $(next+'Search').focus(); $(next+'Search').select();
  } else {
    $('amount').focus(); $('amount').select();
  }
}
function buildList(side) {
  const receipt=side==='receipt';
  const title=receipt?'Receipts':'Invoices';
  $('sheets').insertAdjacentHTML('beforeend',
    '<section id="'+side+'s" aria-label="'+title+'">'+
    '<div class="sheetHead"><h2>'+icon(side)+title+' <span id="'+side+'Count"></span></h2><div class="total"><strong id="'+side+'Total"></strong> '+label(side)+'</div></div>'+
    '<div class="filters"><label class="finder">'+icon('search')+'<input id="'+side+'Search" type="search" placeholder="Search '+side+'s" aria-label="Search '+side+'s"></label>'+
    '<select id="'+side+'Status" aria-label="Filter '+side+'s by status">'+Object.entries(states).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></div>'+
    '<div class="columns"><span>'+(receipt?'Payer / Reference':'Client / Project')+'</span><span>ID / '+(receipt?'Date':'Due')+'</span><span>'+label(side)+'</span></div>'+
    '<div class="list" id="'+side+'List"></div></section>');
  const search=$(side+'Search'), filter=$(side+'Status'), rows=$(side+'List');
  function query() {
    view.search[side]=search.value; view.status[side]=filter.value;
    list(side); rows.scrollTop=0; store();
  }
  search.oninput=query; filter.onchange=query;
  search.onkeydown=e=>{
    if(e.isComposing) return;
    const first=rows.querySelector('[data-key]');
    if(e.key==='Enter' && first) choose(side,first.dataset.key);
    if(e.key==='ArrowDown') {e.preventDefault();first?.focus()}
  };
  rows.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn) return;
    if(btn.dataset.key) choose(side,btn.dataset.key);
    else {search.value=''; filter.value='all'; query(); search.focus()}
  };
  rows.onkeydown=e=>{
    const el=e.target.closest('button');
    if(!el) return;
    const moves={ArrowUp:el.previousElementSibling || search,ArrowDown:el.nextElementSibling,Home:rows.firstElementChild,End:rows.lastElementChild};
    if (moves[e.key]) {e.preventDefault();moves[e.key].focus()}
  };
  $('tab-'+side).onclick=()=>{activate(side);store()};
}
function preview() {
  const n=cents($('amount').value), cap=room(pair());
  const ok=n && n<=cap;
  for (const s of sides) {
    const row=selected(s), left=row && balance(s,row), title=s==='receipt'?'Receipts':'Invoices';
    const target=$(s==='receipt'?'from':'to');
    const remaining=row ? dollars(left)+' '+label(s) : '';
    const effect=ok?' → '+dollars(left-n):'';
    $('tab-'+s).innerHTML='<span class="tabTitle">'+icon(s)+title+'</span>'+
      (row?'<b>'+row.id+' · '+esc(detail(row).split('\n')[0])+'</b><span>'+remaining+'</span>':'<b>Select '+(s==='receipt'?'a receipt':'an invoice')+'</b>');
    target.innerHTML='<span class="eyebrow">'+(s==='receipt'?'From':'To')+(row?' · '+row.id:'')+'</span>'+
      (row?'<strong>'+esc(name(row))+' · '+esc(detail(row))+'</strong><span>'+remaining+'<b>'+effect+'</b></span>':
      '<strong>Select '+(s==='receipt'?'a receipt':'an invoice')+'</strong>');
  }
  $('max').disabled=!cap;
  $('max').textContent=cap?'Use '+dollars(cap):'Use max';
  if (!$('notice').textContent) {
    if (ok && phone.matches) notice('After · '+dollars(balance('receipt',selected('receipt'))-n)+' available · '+dollars(balance('invoice',selected('invoice'))-n)+' owed');
    else if (view.receipt && view.invoice && !cap) notice(!balance('receipt',selected('receipt'))?'Choose a receipt with funds.':'Choose an invoice with a balance.');
  }
}
function render() {
  for(const s of sides) {
    $(s+'Search').value=view.search[s]; $(s+'Status').value=view.status[s]; list(s);
  }
  activate(view.active);
  $('amount').value=view.drafts[pairKey()] || '';
  $('undo').disabled=!book.history.length;
  $('undo').title='Undo '+undoLabel(book.history.at(-1));
  $('redo').disabled=!book.redo?.length;
  $('redo').title='Redo '+undoLabel(book.redo?.at(-1));
  $('count').textContent=book.allocations.length;
  $('log').setAttribute('aria-label','Allocations '+book.allocations.length);
  preview();
}
function validate(n,limit) {
  if (!n) return 'Enter a positive USD amount with up to two decimals.';
  if (n>limit) return 'Maximum '+dollars(limit)+'. Reduce the amount.';
  return '';
}
function commit(action,operation='new') {
  const inverse=operation==='undo';
  const next={...book,history:book.history.slice(),redo:[...(book.redo || [])],allocations:change(book.allocations,action,inverse)};
  if(inverse) {next.history.pop();next.redo.push(action)}
  else {
    next.history.push(action);
    if(operation==='redo') next.redo.pop();
    else next.redo=[];
  }
  const ui=structuredClone(view);
  const target=action.after || action.before;
  if(operation==='new' && action.kind==='allocate') {
    delete ui.drafts[pairKey()];
    if(!balance('receipt',selected('receipt'),next.allocations)) ui.active='receipt';
    else if(!balance('invoice',selected('invoice'),next.allocations)) ui.active='invoice';
  }
  if(!store(next,ui)) {notice('Could not save. Free browser storage and retry.',true);return false}
  book=next; view=ui;
  const verb=inverse?'Undid':operation==='redo'?'Redid':action.kind==='remove'?'Removed':action.kind==='edit'?'Updated':'Allocated';
  notice(verb+' '+short(target));
  render();
  return true;
}
$('amount').oninput=()=>{
  const d=$('amount').value;
  if(d) view.drafts[pairKey()]=d; else delete view.drafts[pairKey()];
  notice(); preview(); store();
};
$('max').onclick=()=>{
  $('amount').value=(room(pair())/100).toFixed(2);
  $('amount').oninput();
  if(!phone.matches){$('amount').focus();$('amount').select()}
};
$('ticket').onsubmit=e=>{
  e.preventDefault();
  const missing=sides.find(s=>!selected(s));
  if(missing) {
    notice(missing==='receipt'?'Select a receipt first.':'Select an invoice first.',true);
    activate(missing);
    if(phone.matches) $('tab-'+missing).focus(); else $(missing+'Search').focus();
    return;
  }
  const n=cents($('amount').value);
  const cap=room(pair());
  const error=cap ? validate(n,cap) : (!balance('receipt',selected('receipt'))?'Choose a receipt with funds.':'Choose an invoice with a balance.');
  if(error){notice(error,true);$('amount').focus();$('amount').select();return}
  if(commit({kind:'allocate',index:book.allocations.length,before:null,after:{...pair(),amountCents:n}})) {
    if(phone.matches) $('tab-'+view.active).focus({preventScroll:true});
    else if(room(pair())) $('amount').focus();
    else {const search=$(view.active+'Search');search.focus();search.select()}
  }
};
function step(op) {
  const a=(op==='undo'?book.history:book.redo)?.at(-1);
  if(a && commit(a,op) && $(op).disabled) $(op==='undo'?'redo':'undo').focus();
}
$('undo').onclick=()=>step('undo');
$('redo').onclick=()=>step('redo');
document.addEventListener('keydown',e=>{
  if(e.isComposing || e.target.matches('input, select') || document.querySelector('dialog[open]'))return;
  if((e.ctrlKey||e.metaKey) && !e.altKey && e.key.toLowerCase()==='z') {e.preventDefault();step(e.shiftKey?'redo':'undo')}
});
phone.onchange=()=>activate(view.active);


function allocationInfo(a) {
  const r=item('receipt',a.receiptId), i=item('invoice',a.invoiceId);
  return r.id+' · '+name(r)+' · '+detail(r)+'\n'+i.id+' · '+name(i)+' · '+detail(i);
}
function showLog() {
  const entries=$('entries');
  entries.replaceChildren();
  const total=book.allocations.reduce((sum,a)=>sum+a.amountCents,0);
  $('logTitle').textContent='Allocations · '+dollars(total);
  if(!book.allocations.length) entries.textContent='No allocations yet.';
  for(let index=book.allocations.length-1;index>=0;index--) {
    const a=book.allocations[index], line=document.createElement('div'), btn=document.createElement('button');
    line.className='logRow';
    line.innerHTML='<div><strong>'+dollars(a.amountCents)+'</strong><p>'+esc(allocationInfo(a))+'</p></div>';
    btn.type='button';btn.textContent='Edit';btn.setAttribute('aria-label','Edit '+short(a));
    btn.onclick=()=>{
      editing=index;
      const roomHere=room(a)+a.amountCents;
      $('editInfo').textContent=allocationInfo(a)+'\nMaximum '+dollars(roomHere);
      $('editAmount').value=(a.amountCents/100).toFixed(2);
      $('editError').textContent='';
      $('editBox').showModal();
      if(!phone.matches) {$('editAmount').focus();$('editAmount').select()}
    };
    line.append(btn);entries.append(line);
  }
}
$('log').onclick=()=>{$('logNotice').textContent='';showLog();$('records').showModal()};
function adjust(remove) {
  const before=book.allocations[editing], n=cents($('editAmount').value);
  if(!remove) {
    const err=validate(n,room(before)+before.amountCents);
    if(err) {
      $('editError').textContent=err;$('editAmount').focus();$('editAmount').select();return;
    }
    if (n===before.amountCents) {$('editBox').close();return}
  }
  if(!commit({kind:remove?'remove':'edit',index:editing,before,after:remove?null:{...before,amountCents:n}})) {
    $('editError').textContent=$('notice').textContent;return;
  }
  $('editBox').close();showLog();
  $('logNotice').textContent=$('notice').textContent;
  const buttons=$('entries').querySelectorAll('button');
  (buttons[Math.max(0,buttons.length-1-editing)] || $('records').querySelector('.close')).focus();
}
$('editForm').onsubmit=e=>{e.preventDefault();adjust(false)};
$('remove').onclick=()=>adjust(true);
for(const btn of document.querySelectorAll('.close')) btn.onclick=()=>btn.closest('dialog').close();
function download(extension,content,type) {
  const link=document.createElement('a');
  link.download='STUDIO-0327-'+(extension==='json'?'workspace':'allocations')+'.'+extension;
  link.href=URL.createObjectURL(new Blob([content],{type}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),5000);
  $('fileBox').close();
}
$('download').onclick=()=>download('json',JSON.stringify({...book,view},null,2)+'\n','application/json');
$('csv').onclick=()=>{
  const lines=['receiptId,invoiceId,amountCents',...book.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(','))];
  download('csv',lines.join('\r\n')+'\r\n','text/csv;charset=utf-8');
};
function fileOptions() {
  pending=null;
  $('confirm').hidden=true;$('fileActions').hidden=false;
  $('fileNotice').textContent='';
}
$('files').onclick=()=>{fileOptions();$('fileBox').showModal()};
$('open').onclick=()=>{$('reader').value='';$('reader').click()};
$('cancelOpen').onclick=()=>{fileOptions();$('open').focus()};
function openBook(next) {
  const ui=readView(next);
  if(!store(next,ui)) {$('fileNotice').textContent='Could not save. Free browser storage and retry.';return}
  book=next;view=ui;
  $('fileBox').close();
  notice('Opened '+book.ledgerId+' · '+book.allocations.length+' allocations');
  render();
  for (const s of sides) $(s+'List').scrollTop=0;
  if(book.history.length) $('undo').focus();
}
$('replace').onclick=()=>openBook(pending);
$('reader').onchange=async e=>{
  const file=e.target.files[0];
  if(!file) return;
  fileOptions();
  try {
    pending=checkWorkspace(JSON.parse(await file.text()));
    if(!book.history.length && !book.redo?.length && !Object.keys(view.drafts).length) {openBook(pending);return}
    $('summary').textContent='Replace current work with '+pending.title+' ('+pending.allocations.length+' allocations)?';
    $('confirm').hidden=false;$('fileActions').hidden=true;$('cancelOpen').focus();
  } catch(error) {
    $('fileNotice').textContent=error instanceof SyntaxError?'Invalid JSON. Choose a workspace file.':error.message;
    $('open').focus();
  }
};
async function init() {
  source=await (await fetch('./ledger.json')).json();
  for(const side of sides) buildList(side);
  for(const el of document.querySelectorAll('#sheets, #sheets section, .list, .columns')) pairLayout.observe(el);
  book=source;
  try {
    const saved=localStorage.getItem(key);
    if(saved) {
      book=checkWorkspace(JSON.parse(saved));
      $('saved').textContent='Saved locally';
    }
    view=readView(book);
  } catch {
    view=emptyView();
    notice('Could not load saved work. Open a JSON workspace.',true);
  }
  render();
}
init().catch(()=>notice('Cannot open ledger.json. Reload the workspace.',true));
