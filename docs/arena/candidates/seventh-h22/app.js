'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const draw = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const usd = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
const money = n => usd.format(n/100);
const shortDate = value => new Date(value+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'});
const clean = value => String(value).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const key = 'receipt-matching:'+initialLedger.ledgerId;
const mobile = matchMedia('(max-width: 970px)');
const keys = {receipts:'receiptId', invoices:'invoiceId'};
const collections = Object.keys(keys);
const labels = {receipts:'Receipt',invoices:'Invoice'};
const remaining = {receipts:'Available', invoices:'Owed'};
const sides = {receipts:$('#from'), invoices:$('#to')};
const amount = $('#amount');
const active = {receipts:null, invoices:null};
const filters = {receipts:'All',invoices:'All'};
const statusLabels = ['All','Unallocated','Partial','Full'];
let ledger, panel='receipts', editing=null, draft=null, incoming=null;
const selected = kind => ledger[kind].find(item=>item.id===active[kind]);
function amountLeft(kind,item,exclude=null){
  return ledger.allocations.reduce((balance,a,i)=>
    i!==exclude && a[keys[kind]]===item.id ? balance-a.amountCents : balance,item.amountCents);
}
function available(kind){
  return selected(kind) ? amountLeft(kind, selected(kind), editing) : 0;
}
function maximum(){return Math.min(available('receipts'),available('invoices'))}
function cents(text){
  const parts = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim().replace(/^\./,'0.'));
  if(!parts) return null;
  let n = Number(parts[1])*100+Number((parts[2]||'').padEnd(2,'0'));
  return Number.isSafeInteger(n) ? n : null;
}
function describe(a){return a.receiptId+' → '+a.invoiceId+' · '+money(a.amountCents)}
function apply(rows,change,inverse){
  const before=inverse ? change.after : change.before;
  const after=inverse ? change.before : change.after;
  rows.splice(change.index,before ? 1 : 0,...(after?[after]:[]));
}
function setSaved(text,ok){
  for(const node of [$('#saved'),$('#mobileSaved')]){
    node.textContent=text;
    node.classList.toggle('ok',ok);
  }
}
function message(text='',error=false){
  $('#message').textContent=text;
  $('#message').classList.toggle('error',error);
  amount.removeAttribute('aria-invalid');
}
function persist(next){
  try{
    localStorage.setItem(key,JSON.stringify(next));
    ledger=next;
    setSaved('Saved locally',true);
    return true;
  }catch{
    setSaved('Save failed',false);
    message('Could not save. Allow local storage or free space and try again.',true);
    return false;
  }
}
function selectTab(kind){
  panel=kind;
  for(const b of all('nav button')){
    const on=b.dataset.tab===kind;
    b.setAttribute('aria-pressed',on);
    $('#'+b.dataset.tab).classList.toggle('current',on);
  }
  for(const k of collections) sides[k].classList.toggle('current',k===kind);
}
function choose(kind,id){
  active[kind]=id;
  message();
  renderBook(kind);
  renderPair();
  const other=kind==='receipts'?'invoices':'receipts';
  if(mobile.matches && active[kind] && !active[other]) selectTab(other);
  if(mobile.matches) window.scrollTo(0,0);
}
function showBook(kind){
  selectTab(kind);
  const rows=all('#'+kind+' .record:not([hidden])');
  const row=rows.find(b=>b.getAttribute('aria-pressed')==='true')||rows[0];
  if(!mobile.matches) (row||$('#'+kind+' input')).focus();
  if(row) row.scrollIntoView({block:'nearest'});
}
function closePopups(){
  for(let b of all('.status')){
    b.setAttribute('aria-expanded','false');
    b.nextElementSibling.hidden=true;
  }
  $('#filesBtn').setAttribute('aria-expanded','false');
  $('#fileActions').classList.remove('opened');
}
function dropdown(button,box){
  button.addEventListener('click',()=>{
    const opening=button.getAttribute('aria-expanded')==='false';
    closePopups();
    if(opening){
      button.setAttribute('aria-expanded','true');
      if(button.id==='filesBtn') box.classList.add('opened');
      else box.hidden=false;
    }
  });
  button.parentElement.addEventListener('focusout',e=>{
    if(e.relatedTarget && !button.parentElement.contains(e.relatedTarget)) closePopups();
  });
}
function buildBook(kind){
  const book=$('#'+kind), name=labels[kind];
  book.replaceChildren($('#ledgerList').content.cloneNode(true));
  book.querySelector('h2').innerHTML=draw(kind==='receipts'?'bank':'bill')+name+'s <span></span>';
  const input=book.querySelector('input');
  const clear=book.querySelector('.clear');
  const button=book.querySelector('.status');
  const options=book.querySelector('.options');
  const list=book.querySelector('.list');
  input.placeholder='Search '+kind;
  input.setAttribute('aria-label',input.placeholder);
  input.addEventListener('input',()=>{list.scrollTop=0;renderBook(kind)});
  input.addEventListener('keydown',event=>{
    if(event.isComposing||!['ArrowDown','Enter'].includes(event.key))return;
    const match=list.querySelector('.record:not([hidden])');
    if(match){event.preventDefault();match.focus()}
  });
  clear.setAttribute('aria-label','Clear '+name.toLowerCase()+' search');
  clear.addEventListener('click',()=>{ input.value='';renderBook(kind);input.focus() });
  dropdown(button,options);
  for(const status of statusLabels){
    const option=document.createElement('button');
    option.textContent=status;
    option.onclick=()=>{
      filters[kind]=status;
      list.scrollTop=0;
      renderBook(kind);
      closePopups();
      button.focus();
    };
    options.append(option);
  }
  for(const item of ledger[kind]){
    const row=document.createElement('button');
    row.className='record';
    row.dataset.id=item.id;
    row.onclick=e=>{
      choose(kind,item.id);
      if(e.detail!==0||mobile.matches)return;
      const other=kind==='receipts'?'invoices':'receipts';
      if(active[other]){amount.focus();return}
      const visible=all('#'+other+' .record:not([hidden])');
      const sameParty=visible.find(button=>{
        const peer=ledger[other].find(x=>x.id===button.dataset.id);
        return (peer.client||peer.payer)===(item.client||item.payer);
      });
      (sameParty||visible[0]||$('#'+other+' input')).focus();
    };
    row.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const visible=[...list.querySelectorAll('.record:not([hidden])')];
      const next=visible.indexOf(row)+(e.key==='ArrowDown'?1:-1);
      visible[next]?.focus();
    };
    list.append(row);
  }
  const empty=document.createElement('div');
  empty.className='empty';
  empty.innerHTML='No matching '+kind+'. <button>Clear filters</button>';
  empty.querySelector('button').onclick=()=>{
    input.value=''; filters[kind]='All'; renderBook(kind);button.focus();
  };
  list.append(empty);
}
function renderBook(kind){
  const book=$('#'+kind), isReceipt=kind==='receipts';
  const input=book.querySelector('input');
  const q=clean(input.value).split(/\s+/);
  book.querySelector('.clear').hidden=!input.value;
  const filter=book.querySelector('.status');
  filter.querySelector('span').textContent=filters[kind];
  filter.setAttribute('aria-label','Filter '+kind+' by status: '+filters[kind]);
  filter.classList.toggle('filtered',filters[kind]!=='All');
  for(const b of book.querySelectorAll('.options button')) b.setAttribute('aria-pressed',b.textContent===filters[kind]);
  const rows=book.querySelectorAll('.record');
  let total=0,shown=0;
  ledger[kind].forEach((item,i)=>{
    const bal=amountLeft(kind,item);
    const state=bal===0?'Full':bal===item.amountCents?'Unallocated':'Partial';
    const row=rows[i], chosen=active[kind]===item.id;
    total+=bal;
    const data=clean([...Object.values(item),money(item.amountCents),money(bal),state].join(' '));
    row.hidden=!(q.every(word=>data.includes(word)) && (filters[kind]==='All'||filters[kind]===state));
    if(!row.hidden)shown++;
    row.dataset.state=state;
    row.setAttribute('aria-pressed',chosen);
    const name=isReceipt?item.payer:item.client;
    const detail=isReceipt?item.reference:item.project;
    const date=isReceipt?shortDate(item.received):'Due '+shortDate(item.due);
    const status=state==='Full'?(isReceipt?'Fully allocated':'Paid in full'):state;
    row.title=[item.id,name,detail,date,item.note].filter(Boolean).join(' · ');
    row.setAttribute('aria-description',remaining[kind]+' '+money(bal)+' of '+money(item.amountCents)+', '+status);
    row.innerHTML='<span class="mark">'+(chosen?draw('check'):'')+'</span>'+
      '<span class="recordName"><b>'+escapeText(name)+'</b><span>'+escapeText(detail).replaceAll('\n',' · ')+'</span>'+
      '<span class="meta"><code>'+escapeText(item.id)+'</code><span>'+date+'</span></span></span>'+
      '<span class="balance"><b>'+money(bal)+'</b>'+
      (state!=='Unallocated'?'<span class="original">left of '+money(item.amountCents)+'</span>':'')+
      '<span class="state">'+(state==='Full'?draw('check'):'')+(state==='Unallocated'?remaining[kind]:status)+'</span></span>';
  });
  book.querySelector('.empty').hidden=shown>0;
  book.querySelector('h2 span').textContent=shown===rows.length?shown:shown+'/'+rows.length;
  book.querySelector('.total').innerHTML='<b>'+money(total)+'</b><span>'+remaining[kind]+' in total</span>';
}
function renderPair(){
  const edit=editing!==null;
  $('#mode').textContent=edit?'Edit allocation':'New allocation';
  $('#editing').hidden=!edit;
  $('#slip').classList.toggle('editing',edit);
  $('#allocate span').textContent=edit?'Save':'Allocate';
  for(const kind of collections){
    const b=sides[kind],item=selected(kind),isReceipt=kind==='receipts';
    const detail=item?(isReceipt?item.payer:item.project):'Choose '+labels[kind].toLowerCase();
    const name=item?item.id:labels[kind];
    const bal=item?money(available(kind)):'';
    b.classList.toggle('filled',!!item);
    b.title=(item?'Change ':'Choose ')+labels[kind].toLowerCase();
    b.innerHTML='<span class="symbol">'+draw(isReceipt?'bank':'bill')+'</span>'+
      '<span class="endpoint"><span class="identifier">'+escapeText(name)+draw('down')+'</span><strong>'+escapeText(detail)+'</strong></span>'+
      (item?'<span class="free"><b>'+bal+'</b><span>'+remaining[kind]+'</span></span>':'');
  }
  const both=active.receipts && active.invoices;
  $('#limit').textContent=both?'Max '+money(maximum()):'';
  $('#max').disabled=!both||maximum()===0;
  $('#max').title=both?'Use '+money(maximum()):'Select a receipt and invoice';
}
function renderMatches(){
  const a=ledger.allocations;
  $('#sum').textContent=money(a.reduce((n,row)=>n+row.amountCents,0));
  $('#count').textContent=a.length;
  $('#tabCount').textContent=a.length||'';
  const list=$('#matches');
  list.replaceChildren();
  if(!a.length){
    list.innerHTML='<div class="emptyLog">'+draw('bill')+'No allocations yet</div>';
  }
  for(let i=a.length-1;i>=0;i--){
    const row=a[i];
    const inv=ledger.invoices.find(x=>x.id===row.invoiceId);
    const item=document.createElement('button');
    item.className='match';
    item.title='Edit allocation '+describe(row);
    item.setAttribute('aria-description','Edit allocation');
    item.innerHTML='<span><code>'+escapeText(row.receiptId)+draw('arrow')+escapeText(row.invoiceId)+'</code>'+
      '<span>'+escapeText(inv.client)+' · '+escapeText(inv.project)+'</span></span><b>'+money(row.amountCents)+'</b>'+draw('edit');
    item.onclick=()=>editMatch(i);
    list.append(item);
  }
  for(const [id,stack] of [['Undo',ledger.history],['Redo',ledger.redo||[]]]){
    const btn=$('#'+id.toLowerCase()+'Btn'),last=stack.at(-1);
    btn.disabled=!last;
    btn.title=id+(last?' '+last.type+' '+describe(last.after||last.before):'');
    btn.setAttribute('aria-label',btn.title);
  }
}
function render(){
  for(const k of collections) renderBook(k);
  renderPair();
  renderMatches();
  selectTab(panel);
}
function start(){
  editing=null;draft=null;
  amount.value='';
  for(const k of collections){
    active[k]=null;
    filters[k]='All';
    buildBook(k);
  }
  panel='receipts';
  render();
}
function editMatch(i){
  const row=ledger.allocations[i];
  if(editing===null) draft={...active,amount:amount.value};
  editing=i;
  active.receipts=row.receiptId;
  active.invoices=row.invoiceId;
  amount.value=(row.amountCents/100).toFixed(2);
  message('Balances include this '+money(row.amountCents)+' allocation.');
  render();
  if(mobile.matches) window.scrollTo(0,0);
  else{ amount.focus();amount.select() }
}
function leaveEdit(){
  if(draft){
    active.receipts=draft.receipts;active.invoices=draft.invoices;
    amount.value=draft.amount;
  }
  draft=null; editing=null;
}
function commit(after){
  const index=editing??ledger.allocations.length;
  const before=ledger.allocations[index]||null;
  if(before && after && same(before,after)){
    leaveEdit();render();message('No changes.');return;
  }
  const change={type:!before?'allocation':!after?'removal':'edit',index,before,after};
  const next={...ledger,allocations:[...ledger.allocations],history:[...ledger.history,change],redo:[]};
  apply(next.allocations,change,false);
  if(!persist(next))return;
  if(editing!==null)leaveEdit();
  else amount.value='';
  render();
  $('#matches').scrollTop=0;
  message((!after?'Removed ':before?'Updated ':'Allocated ')+describe(after||before));
}
function undoRedo(reverse){
  let next={...ledger,allocations:[...ledger.allocations],history:[...ledger.history],redo:[...(ledger.redo||[])]};
  const change=(reverse?next.history:next.redo).pop();
  if(!change)return;
  (reverse?next.redo:next.history).push(change);
  apply(next.allocations,change,reverse);
  if(!persist(next))return;
  if(editing!==null)leaveEdit();
  const a=(reverse?change.before:change.after)||change.after||change.before;
  if(!amount.value){
    active.receipts=a.receiptId;
    active.invoices=a.invoiceId;
  }
  render();
  $('#matches').scrollTop=0;
  message((reverse?'Undid ':'Redid ')+change.type+' · '+describe(a));
}
function validateAmount(text){
  if(!active.receipts || !active.invoices){
    const needed=!active.receipts&&!active.invoices?'a receipt and an invoice':!active.receipts?'a receipt':'an invoice';
    message('Choose '+needed+' first.',true);
    showBook(!active.receipts?'receipts':'invoices');
    return null;
  }
  const n=cents(text);
  let error='';
  if(n===null||n<1)error='Enter a positive USD amount with at most two decimals.';
  else if(n>available('receipts'))error=active.receipts+' has '+money(available('receipts'))+' available.';
  else if(n>available('invoices'))error=active.invoices+' has '+money(available('invoices'))+' left to pay.';
  if(error){
    message(error,true);
    amount.setAttribute('aria-invalid','true');
    amount.focus();
    return null;
  }
  return n;
}
$('#slip').onsubmit=e=>{
  e.preventDefault();
  const n=validateAmount(amount.value);
  if(n!==null)commit({receiptId:active.receipts,invoiceId:active.invoices,amountCents:n});
};
$('#max').onclick=()=>{amount.value=(maximum()/100).toFixed(2);message()};
amount.oninput=()=>message();
$('#cancel').onclick=()=>{leaveEdit();render();message()};
$('#remove').onclick=()=>commit(null);
$('#undoBtn').onclick=()=>undoRedo(true);
$('#redoBtn').onclick=()=>undoRedo(false);
for(const k of collections) sides[k].onclick=()=>showBook(k);
for(const b of all('nav button')) b.onclick=()=>selectTab(b.dataset.tab);
dropdown($('#filesBtn'),$('#fileActions'));
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.files,.chooser'))closePopups();
});
document.addEventListener('keydown',e=>{
  if($('dialog').open)return;
  if(e.key==='Escape'){
    const open=$('button[aria-expanded=true]');
    if(open){closePopups();open.focus()}
    else if(editing!==null)$('#cancel').click();
  }
  if((e.metaKey||e.ctrlKey) && !e.target.matches('input') && ['y','z'].includes(e.key.toLowerCase())){
    e.preventDefault();
    undoRedo(e.key.toLowerCase()==='z'&&!e.shiftKey);
  }
});

function download(content,type,suffix){
  const blob=new Blob([content],{type});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=ledger.ledgerId+suffix;
  document.body.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  closePopups();
}
$('#jsonBtn').onclick=()=>download(JSON.stringify(ledger,null,2),'application/json','-workspace.json');
$('#csvBtn').onclick=()=>{
  const rows=ledger.allocations.map(a=>[a.receiptId,a.invoiceId,a.amountCents].join(','));
  download(['receiptId,invoiceId,amountCents',...rows,''].join('\r\n'),'text/csv;charset=utf-8','-allocations.csv');
};
function same(a,b){
  return a.receiptId===b.receiptId && a.invoiceId===b.invoiceId && a.amountCents===b.amountCents;
}
function validLedger(file){
  if(!['ledgerId','schemaVersion','currency','unit'].every(k=>file[k]===initialLedger[k]))return false;
  for(const k of collections){
    if(!Array.isArray(file[k]) || file[k].length!==initialLedger[k].length)return false;
    if(!initialLedger[k].every(original=>file[k].some(item=>Object.keys(original).every(field=>original[field]===item[field]))))return false;
  }
  if(!Array.isArray(file.allocations)||!Array.isArray(file.history)||!Array.isArray(file.redo??[]))return false;
  function valid(rows){
    return rows.every(a=>Number.isSafeInteger(a.amountCents) && a.amountCents>0 &&
      collections.every(k=>file[k].some(item=>item.id===a[keys[k]]))) &&
      collections.every(k=>file[k].every(item=>rows.reduce((n,a)=>n+(a[keys[k]]===item.id?a.amountCents:0),0)<=item.amountCents));
  }
  const rows=[];
  function replay(changes){
    for(const change of changes){
      const {index,before,after}=change;
      if(!Number.isInteger(index)||index<0||index>rows.length||(!before&&!after))return false;
      if(before && (!rows[index]||!same(before,rows[index])))return false;
      apply(rows,change,false);
      if(!valid(rows))return false;
    }
    return true;
  }
  return replay(file.history) && rows.length===file.allocations.length &&
    rows.every((a,i)=>same(a,file.allocations[i])) && replay([...(file.redo||[])].reverse());
}
const fileInput=$('#openFile'),dialog=$('dialog');
$('#openBtn').onclick=()=>{closePopups();fileInput.click()};
fileInput.onchange=async()=>{
  const file=fileInput.files[0];
  if(!file)return;
  fileInput.value='';
  try{
    const data=JSON.parse(await file.text());
    if(!validLedger(data))throw new Error();
    incoming=data;
    if(ledger.history.length || ledger.redo?.length || amount.value){
      $('#openText').textContent=file.name+' contains '+data.allocations.length+' allocations. Opening it replaces the local workspace and its history.';
      dialog.showModal();
    }else openIncoming();
  }catch{
    incoming=null;
    message('Could not open this file. Choose a valid '+initialLedger.ledgerId+' workspace JSON.',true);
  }
};
function openIncoming(){
  if(persist(incoming)){
    start();
    message('Opened '+ledger.ledgerId+' · '+ledger.allocations.length+' allocations');
  }
  incoming=null;
  dialog.close();
}
$('#confirmOpen').onclick=openIncoming;
$('#cancelOpen').onclick=()=>dialog.close();
dialog.onclose=()=>{incoming=null};
try{
  const stored=localStorage.getItem(key);
  if(stored){
    ledger=JSON.parse(stored);
    setSaved('Saved locally',true);
  }else{
    ledger=initialLedger;
    persist(ledger);
  }
}catch{
  ledger=initialLedger;
  setSaved('Local save unavailable',false);
  message('Allow local storage to save your work.',true);
}
start();
window.addEventListener('storage',e=>{
  if(e.key!==key||!e.newValue)return;
  ledger=JSON.parse(e.newValue);
  if(editing!==null)leaveEdit();
  render();
  message('Local workspace updated in another tab.');
});

