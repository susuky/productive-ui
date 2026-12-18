(() => {
'use strict';
const M=window.ScopeModel, words=window.ScopeWords;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state=M.empty(navigator.language.toLowerCase().startsWith('zh')?'zh-Hant':'en');
let pending=false, conflict=false, bootBlocked=false, failedSave=false, originalRaw=null, view='edit', lastOpener=null, pendingImport=null, toastTimer;
try{
  const interrupted=sessionStorage.getItem(M.KEY);
  if(interrupted){
    ({state,originalRaw}=JSON.parse(interrupted));pending=true;
  }else{
    originalRaw=localStorage.getItem(M.KEY);
    if(originalRaw!==null)state=M.parse(originalRaw);
  }
}
catch{bootBlocked=true;failedSave=true;}
const t=k=>words[state.locale][k]||k;
const current=()=>state.proposals.find(p=>p.id===state.selectedId);
const format=(c,currency,code=false)=>(code?currency+' ':'')+new Intl.NumberFormat(state.locale==='en'?'en-US':'zh-TW',{minimumFractionDigits:currency==='USD'||c%100?2:0,maximumFractionDigits:2}).format(c/100);
const dateText=v=>v?new Intl.DateTimeFormat(state.locale==='en'?'en-US':'zh-TW',{year:'numeric',month:'short',day:'numeric'}).format(new Date(v+'T12:00:00')):'—';
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+({
plus:'M12 5v14M5 12h14',print:'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7zM17 11h.01',folder:'M3 7V4h7l2 3h9v13H3z',close:'m6 6 12 12M18 6 6 18'
}[k]||'M5 12h14')+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const button=(text,action,cls='',attrs='')=>'<button type="button" class="button '+cls+'" data-action="'+action+'" '+attrs+'>'+text+'</button>';
const field=(label,key,value,type='text',attrs='')=>'<label class="field"><span>'+esc(label)+'</span><input type="'+type+'" data-p-field="'+key+'" value="'+esc(value)+'" '+attrs+'></label>';
const moreIcon="<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"4\" cy=\"12\" r=\"1.7\"/><circle cx=\"12\" cy=\"12\" r=\"1.7\"/><circle cx=\"20\" cy=\"12\" r=\"1.7\"/></svg>";
const menu=(label,contents)=>'<details class="menu"><summary class="icon-button" aria-label="'+esc(label)+'">'+moreIcon+'</summary><div class="menu-panel">'+contents+'</div></details>';

function notify(text){
  clearTimeout(toastTimer);$('#toast').textContent=text;$('#toast').hidden=false;
  toastTimer=setTimeout(()=>{$('#toast').hidden=true;},4500);
}
// Keep writes in order across tabs, including a reload during an edit.
function persist(touch=false){
  if(touch&&current())current().updatedAt=new Date().toISOString();
  if(pending)return;
  pending=true;
  if(navigator.locks)navigator.locks.request(M.KEY,write);
  else write();
}
function write(){
  pending=false;
  try{
    if(bootBlocked)throw Error('Read failed');
    conflict=localStorage.getItem(M.KEY)!==originalRaw;
    if(!conflict){
      const next=JSON.stringify(state);
      localStorage.setItem(M.KEY,next);
      originalRaw=next;
      sessionStorage.removeItem(M.KEY);
    }
    failedSave=conflict;
  }catch{failedSave=true;}
  renderStorage();
}
window.addEventListener('pagehide',()=>{
  if(pending||conflict)sessionStorage.setItem(M.KEY,JSON.stringify({state,originalRaw}));
});
window.addEventListener('storage',event=>{
  if(event.key!==M.KEY||!event.newValue||pending||failedSave||$('#dialog').open||
      document.activeElement.matches('input,textarea,select')||$('#app input:invalid')||$('details.menu[open]'))return;
  const incoming=M.parse(event.newValue);
  if(incoming.proposals.some(p=>p.id===state.selectedId))incoming.selectedId=state.selectedId;
  originalRaw=event.newValue;
  state=incoming;
  render();
});
function renderStorage(){
  const correction=Boolean($('#app input:invalid'));
  $$('.save-status').forEach(el=>{el.textContent=t(failedSave?'failed':correction?'correction':'saved');el.classList.toggle('failed',failedSave||correction);});
  const box=$('#storage-error');box.hidden=!failedSave;
  if(conflict){
    box.innerHTML='<span>'+t('conflict')+'</span><div>'+button(t('export'),'export','small')+button(t('openSaved'),'open-saved','small')+'</div>';
  }else if(failedSave)box.innerHTML='<span>'+t(bootBlocked?'readError':'storageError')+'</span><div>'+button(t('retry'),'retry','small')+button(t(bootBlocked?'original':'export'),bootBlocked?'download-original':'export','small')+'</div>';
}
function grow(el){if(el.tagName==='TEXTAREA'){el.style.height='auto';if(!CSS.supports('field-sizing','content'))el.style.height=el.scrollHeight+'px';}}
function renderHeader(){
  document.documentElement.lang=state.locale;
  $('.skip-link').textContent=state.locale==='en'?'Skip to proposal':'前往提案';
  $('#locale').value=state.locale;
  const bg=$('#back-gallery');if(bg)bg.textContent=t('backGallery');
  $('#library-button').setAttribute('aria-label',t('proposals')+' '+state.proposals.length);
  $('#library-button').innerHTML=icon('folder')+'<span>'+t('proposals')+'</span> <span class="count">'+state.proposals.length+'</span>';
  $('#main-menu-trigger').setAttribute('aria-label',t('more'));$('#main-menu-trigger').innerHTML=moreIcon;
  $('#main-menu-items').innerHTML=button(t('newProposal'),'new')+button(t('duplicate'),'duplicate','',current()?'':'disabled')+'<hr>'+button(t('import'),'import')+button(t('export'),'export')+'<hr>'+button(t('deleteProposal'),'delete-proposal','danger',current()?'':'disabled')+'<hr><a href="https://github.com/susuky/productive-ui/tree/main/docs/apps/scope">'+t('guide')+'</a><a href="https://github.com/susuky/productive-ui/blob/main/LICENSE">'+t('license')+'</a><a href="../../work/">Productive UI</a>';
}
const versionLabel=p=>p.revision?t('revision')+' '+p.revision.number:t('baseVersion');
const hasVersions=p=>p.revision||state.proposals.some(q=>q.revision?.family===p.id);
function updateComparison(p,total){
  const prev=state.proposals.find(q=>q.id===p.revision?.parent);
  const next=state.proposals.findLast(q=>q.revision?.parent===p.id);
  const box=$('.comparison'),mobile=$('.mobile-total');
  if(!prev&&!next)return;
  const other=prev||next;
  const amounts=M.totals(other),same=p.currency===other.currency;
  const diff=prev?total.total-amounts.total:amounts.total-total.total;
  const signed=n=>(n>0?'+':n<0?'−':'')+format(Math.abs(n),p.currency);
  const delta=same?signed(diff):t('differentCurrency');
  const changeList=prev?M.changes(prev,p):[];
  const lineChanges=new Map(changeList.map(line=>[line.id,line]));
  const link=button(versionLabel(other)+'<span>'+format(amounts.total,other.currency,true)+'</span>','open-version','version-link','data-id="'+esc(other.id)+'"');
  const summary='<div class="change-total"><span>'+t('difference')+'</span><strong>'+delta+'</strong></div>';
  box.innerHTML=link+summary+changeList.map(({id,before,after,delta})=>{
    const label=esc((after||before).name||t('noItem'));
    const amount=same?'<strong>'+signed(delta)+'</strong>':'';
    return after?button('<span>'+label+'</span>'+amount,'jump-line','jump-line','data-item="'+esc(id)+'"'):'<div class="removed-line"><span>'+t('removed')+' · '+label+'</span>'+amount+'</div>';
  }).join('');
  mobile.innerHTML='<button type="button" data-action="show-comparison"><span>'+versionLabel(other)+' · '+format(amounts.total,other.currency,!same)+'</span><b>'+delta+' ↗</b></button><div><span>'+versionLabel(p)+'</span><strong>'+format(total.total,p.currency,true)+'</strong></div>';
  $$('.deliverable').forEach(row=>{
    const line=lineChanges.get(row.dataset.iid);
    row.classList.toggle('changed',Boolean(line));
    const el=$('.line-delta',row);
    if(!line){el.textContent='';return;}
    const {before,after,delta}=line;
    const was=!before?t('added'):before.mode!==after.mode?t('was')+t(before.mode):t('modified');
    el.textContent=was+(same?' · '+signed(delta):'');
  });
}
function toolbar(){
  return '<div class="workspace-toolbar"><div class="view-switch" role="group" aria-label="'+t('preview')+'">'+
    button(t('edit'),'edit',view==='edit'?'active':'','aria-pressed="'+(view==='edit')+'"')+
    button(t('preview'),'preview',view==='preview'?'active':'','aria-pressed="'+(view==='preview')+'"')+
    '</div>'+button(t('revise'),'revise','revise')+'<span class="save-status"></span>'+button(icon('print')+'<span>'+t('print')+'</span>','print','primary')+'</div>';
}
function renderRow(item,group,index){
  return '<div class="deliverable '+(item.mode==='optional'?'optional-row':'')+'" data-iid="'+esc(item.id)+'" data-gid="'+esc(group.id)+'">'+
    '<div class="item-copy"><label class="sr-only" for="name-'+esc(item.id)+'">'+t('name')+'</label><textarea rows="1" id="name-'+esc(item.id)+'" class="item-name" data-item-field="name" placeholder="'+t('name')+'">'+esc(item.name)+'</textarea>'+
    '<label class="sr-only" for="desc-'+esc(item.id)+'">'+t('description')+'</label><textarea rows="1" id="desc-'+esc(item.id)+'" class="item-description" data-item-field="description" placeholder="'+t('description')+'">'+esc(item.description)+'</textarea>'+
    '<label class="sr-only" for="mode-'+esc(item.id)+'">'+t('itemType')+'</label><select class="mode-select" data-item-field="mode" id="mode-'+esc(item.id)+'">'+
    ['included','optional','selected'].map(mode=>'<option value="'+mode+'"'+(item.mode===mode?' selected':'')+'>'+t(mode)+'</option>').join('')+'</select><span class="line-delta"></span></div>'+
    '<div class="item-pricing"><label class="number-field qty-field"><span>'+t('quantity')+'</span><input type="number" min="0" step="any" inputmode="decimal" data-item-field="quantity" aria-label="'+t('quantity')+'" value="'+item.quantity+'"></label>'+
    '<label class="number-field rate-field"><span>'+t('unitPrice')+'</span><input type="number" min="0" step="0.01" inputmode="decimal" data-item-field="unitPrice" aria-label="'+t('unitPrice')+'" value="'+item.unitPrice+'"></label>'+
    '<div class="line-amount"><span class="mobile-label">'+t('amount')+'</span><output data-line-amount>'+format(M.amount(item),current().currency)+'</output></div></div>'+
    '<div class="item-tools">'+menu(t('itemActions'),button(t('move'),'move-item')+button(t('moveUp'),'item-up','',index===0?'disabled':'')+button(t('moveDown'),'item-down','',index===group.items.length-1?'disabled':'')+'<hr>'+button(t('deleteItem'),'delete-item','danger'))+'</div><span class="field-error" hidden></span></div>';
}
function renderGroup(group,index){
  const total=group.items.filter(i=>i.mode!=='optional').reduce((s,i)=>s+M.amount(i),0);
  return '<section class="scope-group" data-gid="'+esc(group.id)+'">'+
    '<div class="group-heading"><label class="sr-only" for="group-'+esc(group.id)+'">'+t('group')+'</label><textarea rows="1" id="group-'+esc(group.id)+'" data-group-field="name" placeholder="'+t('group')+'">'+esc(group.name)+'</textarea><span class="group-total" data-group-total>'+format(total,current().currency,true)+'</span>'+
    menu(t('groupActions'),button(t('moveUp'),'group-up','',index===0?'disabled':'')+button(t('moveDown'),'group-down','',index===current().groups.length-1?'disabled':'')+'<hr>'+button(t('deleteGroup'),'delete-group','danger'))+'</div>'+
    '<div class="column-headings" aria-hidden="true"><span>'+t('deliverables')+'</span><span>'+t('quantity')+'</span><span>'+t('unitPrice')+'</span><span>'+t('amount')+'</span><span></span></div>'+
    (group.items.length?group.items.map((i,n)=>renderRow(i,group,n)).join(''):'<p class="empty-group">'+t('emptyGroup')+'</p>')+
    button(icon('plus')+t('addItem'),'add-item','text-button')+'</section>';
}
const start=$('#start');
function renderStart(){
  $('#app').replaceChildren(start);
  $$('[data-label]',start).forEach(el=>{el.textContent=t(el.dataset.label);});
  const sample=M.sample(state.locale),[design,build]=sample.groups;
  const [website,extra]=build.items,prices=M.totals(sample);
  const price=(amount,code=false)=>format(amount,sample.currency,code);
  $('#example-client').textContent=sample.clientName;
  $('#example-design').textContent=design.name;
  $('#design-cost').textContent=price(prices.total-M.amount(website));
  $('#example-build').textContent=website.name;
  $('#build-cost').textContent=price(M.amount(website));
  $('#example-extra').textContent=extra.name;
  $('#extra-cost').textContent=price(prices.optional);
  $('#example-base').textContent=price(prices.total,true);
  $('#example-full').textContent=price(prices.total+prices.optional,true);
}
function render(resetScroll=false){
  const scroll=resetScroll?0:window.scrollY;renderHeader();
  const p=current(),app=$('#app');
  if(!p){
    view='edit';renderStart();
  }else{
    app.innerHTML=toolbar()+'<div id="editor" class="editor"'+(view==='preview'?' hidden':'')+'>'+
      '<div class="working-document"><h1 class="sr-only">'+t('appName')+'</h1><div class="proposal-heading"><label class="sr-only" for="proposal-title">'+t('title')+'</label><textarea id="proposal-title" rows="1" class="proposal-title" data-p-field="title" placeholder="'+t('title')+'">'+esc(p.title)+'</textarea>'+
      '<label class="sr-only" for="proposal-summary">'+t('summary')+'</label><textarea id="proposal-summary" rows="1" class="proposal-summary" data-p-field="summary" placeholder="'+t('summary')+'">'+esc(p.summary)+'</textarea></div>'+
      '<div class="proposal-meta"><div class="client-fields">'+field(t('client'),'clientName',p.clientName,'text','placeholder="'+t('clientPlaceholder')+'"')+field(t('clientContact'),'clientContact',p.clientContact,'text','placeholder="'+t('clientContact')+'"')+'</div>'+field(t('validUntil'),'validUntil',p.validUntil,'date')+button(t('details'),'details','quiet small')+'</div>'+
      '<div id="groups">'+(p.groups.length?p.groups.map(renderGroup).join(''):'<div class="no-groups"><h2>'+t('noGroups')+'</h2><p>'+t('noGroupsText')+'</p></div>')+'</div>'+
      button(icon('plus')+t('addGroup'),'add-group','add-group')+
      '<section class="exclusions-section"><label for="exclusions">'+t('exclusions')+'</label><textarea id="exclusions" rows="3" data-p-field="exclusions" placeholder="'+t('exclusionsPlaceholder')+'">'+esc(p.exclusions)+'</textarea></section></div>'+
      '<aside class="estimate"><div class="estimate-main"><div class="estimate-heading"><h2>'+(hasVersions(p)?versionLabel(p):t('total'))+'</h2><label class="sr-only" for="currency">'+t('currency')+'</label><select id="currency" data-p-field="currency"><option value="USD"'+(p.currency==='USD'?' selected':'')+'>USD</option><option value="TWD"'+(p.currency==='TWD'?' selected':'')+'>TWD</option></select></div><div class="grand-total" data-total="total" data-code="true"></div></div>'+
      '<div class="comparison" aria-live="polite"></div><dl class="cost-breakdown"><div><dt>'+t('base')+'</dt><dd data-total="included"></dd></div><div><dt>'+t('chosen')+'</dt><dd data-total="selected"></dd></div><div class="available-options"><dt>'+t('available')+'</dt><dd data-total="optional"></dd></div></dl>'+
      '<label class="terms-label" for="terms">'+t('notes')+'</label><textarea id="terms" rows="4" data-p-field="notes" placeholder="'+t('notesPlaceholder')+'">'+esc(p.notes)+'</textarea></aside>'+
      '<div class="mobile-total"><span>'+t('total')+'</span><strong data-total="total" data-code="true"></strong></div></div>';
    updateTotals();
  }
  $('#client-proposal').hidden=!p||view!=='preview';
  if(p&&view==='preview')renderPrint();
  $$('#app textarea').forEach(grow);renderStorage();renderUndo();
  requestAnimationFrame(()=>window.scrollTo({top:scroll,behavior:'instant'}));
}
function updateTotals(){
  const p=current();if(!p)return;const total=M.totals(p);
  $$('[data-total]').forEach(el=>{el.textContent=format(total[el.dataset.total],p.currency,el.dataset.code==='true');});
  $$('.scope-group').forEach(section=>{
    const g=p.groups.find(v=>v.id===section.dataset.gid);if(!g)return;
    $('[data-group-total]',section).textContent=format(g.items.filter(i=>i.mode!=='optional').reduce((s,i)=>s+M.amount(i),0),p.currency,true);
    $$('.deliverable',section).forEach(row=>{
      const i=g.items.find(v=>v.id===row.dataset.iid);if(!i)return;
      $('[data-line-amount]',row).textContent=format(M.amount(i),p.currency);row.classList.toggle('optional-row',i.mode==='optional');
    });
  });
  updateComparison(p,total);
}
function renderUndo(){
  const box=$('#undo-notice'),d=state.lastDeleted;box.hidden=!d;
  if(d)box.innerHTML='<span>'+t('deleted')+': <strong>'+esc(d.record.title||d.record.name||t('noItem'))+'</strong></span>'+button(t('undo'),'undo','small');
}
function context(el){
  const p=current(),gid=el.closest('[data-gid]')?.dataset.gid,iid=el.closest('[data-iid]')?.dataset.iid;
  const group=p?.groups.find(g=>g.id===gid),item=group?.items.find(i=>i.id===iid);
  return{p,group,item};
}
function renderRowError(row){
  const invalid=$('input:invalid',row),error=$('.field-error',row);
  error.hidden=!invalid;error.textContent=invalid?.validationMessage||'';
}
function changeField(el){
  const {p,group,item}=context(el);if(!p)return;let changed=false;
  if(el.dataset.pField){
    const key=el.dataset.pField;
    if(p[key]!==el.value){p[key]=el.value;changed=true;$$('[data-p-field="'+key+'"]').forEach(other=>{if(other!==el){other.value=el.value;grow(other);}});}
  }else if(el.dataset.groupField&&group){
    if(group.name!==el.value){group.name=el.value;changed=true;}
  }else if(el.dataset.itemField&&item){
    const key=el.dataset.itemField,value=['quantity','unitPrice'].includes(key)?Number(el.value):el.value;
    el.setCustomValidity('');
    if(typeof value==='number'){
      const old=item[key];item[key]=value;
      const okay=Number.isFinite(value)&&value>=0&&el.validity.valid&&Object.values(M.totals(p)).every(Number.isSafeInteger);
      item[key]=old;
      if(!okay){
        const message=t(key==='unitPrice'&&el.validity.stepMismatch?'pricePrecision':'invalidNumber');
        el.setCustomValidity(message);el.setAttribute('aria-invalid','true');
        renderRowError(el.closest('.deliverable'));renderStorage();return;
      }
      el.removeAttribute('aria-invalid');renderRowError(el.closest('.deliverable'));renderStorage();
    }
    if(item[key]!==value){item[key]=value;changed=true;}
  }
  grow(el);if(changed){persist(true);updateTotals();}
}
function openDialog(title,body,footer=''){
  const d=$('#dialog');if(!d.open)lastOpener=document.activeElement;
  $('#dialog-content').innerHTML='<div class="dialog-heading"><h2 id="dialog-title">'+esc(title)+'</h2>'+button(icon('close'),'close-dialog','icon-button','aria-label="'+t('close')+'"')+'</div><div class="dialog-body">'+body+'</div>'+(footer?'<div class="dialog-footer">'+footer+'</div>':'');
  if(!d.open)d.showModal();
  const focus=$('[autofocus]',d)||$('input,select',d);if(focus)focus.focus();$$('textarea',d).forEach(grow);
}
function closeDialog(){$('#dialog').close();}
$('#dialog').addEventListener('close',()=>{if(lastOpener?.isConnected)lastOpener.focus();});
function library(){
  openDialog(t('proposals'),'<div class="library-top">'+button(icon('plus')+t('newProposal'),'new','primary')+'</div>'+
    (state.proposals.length?'<div class="proposal-list">'+state.proposals.map(p=>'<button class="proposal-list-item'+(p.id===state.selectedId?' selected':'')+'" data-action="select" data-id="'+esc(p.id)+'"><span><strong>'+esc(p.title||t('noTitle'))+'</strong><small>'+(hasVersions(p)?versionLabel(p)+' · ':'')+esc(p.clientName||t('noClient'))+'</small></span><span class="proposal-list-amount">'+format(M.totals(p).total,p.currency,true)+'</span></button>').join('')+'</div>':'<p>'+t('emptyIntro')+'</p>'));
}
function details(){
  const p=current();
  openDialog(t('proposalDetails'),'<div class="details-grid">'+field(t('author'),'authorName',p.authorName)+field(t('authorContact'),'authorContact',p.authorContact)+field(t('client'),'clientName',p.clientName)+field(t('clientContact'),'clientContact',p.clientContact)+field(t('issueDate'),'issueDate',p.issueDate,'date')+field(t('validUntil'),'validUntil',p.validUntil,'date')+'</div>',button(t('done'),'close-dialog','primary'));
}
function addProposal(example=false){
  const p=example?M.sample(state.locale):M.proposal(state.locale);
  if(example&&$('#example-option').checked)p.groups[1].items[1].mode='selected';
  if(!example)p.groups.push({id:M.uid(),name:t('scope'),items:[]});
  state.proposals.push(p);state.selectedId=p.id;view='edit';
  if($('#dialog').open)closeDialog();persist();render(true);
  $('#proposal-title').focus();if(!example)$('#proposal-title').select();
}
function revise(){
  const p=M.revision(current(),state.proposals);
  state.proposals.push(p);state.selectedId=p.id;view='edit';
  persist();render(true);
  $('#proposal-title').focus({preventScroll:true});
}
function duplicate(){
  const p=structuredClone(current());p.id=M.uid();p.title=(p.title||t('noTitle'))+' — '+t('copy');
  delete p.revision;
  p.clientName='';p.clientContact='';
  p.groups.forEach(g=>{g.id=M.uid();g.items.forEach(i=>i.id=M.uid());});
  p.createdAt=new Date().toISOString();p.updatedAt=p.createdAt;
  state.proposals.push(p);state.selectedId=p.id;view='edit';persist();render(true);
  $('.proposal-meta [data-p-field="clientName"]').focus();
}
function remove(kind,el){
  const {p,group,item}=context(el);if(!p)return;
  if(kind==='proposal'){
    const index=state.proposals.indexOf(p);state.lastDeleted={kind,index,record:structuredClone(p)};
    state.proposals.splice(index,1);state.selectedId=state.proposals[Math.min(index,state.proposals.length-1)]?.id||null;
  }
  if(kind==='group'){
    const index=p.groups.indexOf(group);state.lastDeleted={kind,index,proposalId:p.id,record:structuredClone(group)};p.groups.splice(index,1);
  }
  if(kind==='item'){
    const index=group.items.indexOf(item);state.lastDeleted={kind,index,proposalId:p.id,groupId:group.id,record:structuredClone(item)};group.items.splice(index,1);
  }
  persist(kind!=='proposal');render();$('[data-action="undo"]')?.focus();
}
function restore(){
  const d=state.lastDeleted;if(!d)return;
  if(d.kind==='proposal'){
    if(!state.proposals.some(p=>p.id===d.record.id))state.proposals.splice(d.index,0,d.record);state.selectedId=d.record.id;
  }else{
    const p=state.proposals.find(v=>v.id===d.proposalId);
    const array=d.kind==='group'?p?.groups:p?.groups.find(g=>g.id===d.groupId)?.items;
    if(!array)return;if(!array.some(v=>v.id===d.record.id))array.splice(d.index,0,d.record);state.selectedId=p.id;
  }
  state.lastDeleted=null;view='edit';persist(d.kind!=='proposal');render();notify(t('restored'));
}
function reorder(kind,direction,el){
  const {p,group,item}=context(el),array=kind==='group'?p.groups:group.items,value=kind==='group'?group:item;
  const i=array.indexOf(value),j=i+direction;if(j<0||j>=array.length)return;
  [array[i],array[j]]=[array[j],array[i]];persist(true);render();
}
function moveItem(el){
  const {p,group,item}=context(el);
  openDialog(t('moveItem'),'<p class="move-name">'+esc(item.name||t('noItem'))+'</p><label class="field"><span>'+t('destination')+'</span><select id="move-destination">'+p.groups.map(g=>'<option value="'+esc(g.id)+'"'+(g.id===group.id?' selected':'')+'>'+esc(g.name||t('noGroup'))+'</option>').join('')+'</select></label>',
    button(t('move'),'confirm-move','primary','data-source="'+esc(group.id)+'" data-item="'+esc(item.id)+'"'));
}
function validVisible(){
  const invalid=$('#app input:invalid');if(invalid){invalid.reportValidity();invalid.focus();return false;}return true;
}
function renderPrint(){
  const p=current();if(!p){$('#client-proposal').innerHTML='';return;}
  const invalid=$('#app input:invalid');
  if(invalid){
    const itemName=invalid.closest('.deliverable')?.querySelector('[data-item-field="name"]')?.value||'';
    $('#client-proposal').innerHTML='<section class="paper-heading"><h1>'+t('correction')+'</h1><p>'+esc(itemName)+'</p><p>'+esc(invalid.getAttribute('aria-label')||'')+': '+esc(invalid.value)+'</p><p>'+esc(invalid.validationMessage)+'</p><p>'+t('printCorrection')+'</p></section>';
    return;
  }
  const total=M.totals(p);
  const paragraphs=text=>esc(text).replace(/\n/g,'<br>');
  $('#client-proposal').innerHTML='<header class="paper-heading"><div class="paper-top"><span>'+t('printScope')+(hasVersions(p)?' · '+versionLabel(p):'')+'</span><span>'+esc(p.authorName)+'</span></div><h1>'+esc(p.title||t('noTitle'))+'</h1>'+(p.summary?'<p class="paper-summary">'+paragraphs(p.summary)+'</p>':'')+'</header>'+
    '<div class="paper-parties"><div><span>'+t('client')+'</span><strong>'+esc(p.clientName||'—')+'</strong><p>'+esc(p.clientContact)+'</p></div><div><span>'+t('author')+'</span><strong>'+esc(p.authorName||'—')+'</strong><p>'+esc(p.authorContact)+'</p></div><div><span>'+t('issueDate')+'</span><strong>'+dateText(p.issueDate)+'</strong><span>'+t('validUntil')+'</span><strong>'+dateText(p.validUntil)+'</strong></div></div>'+
    p.groups.map(g=>'<section class="paper-group"><h2>'+esc(g.name||t('noGroup'))+'</h2><table><thead><tr><th>'+t('deliverables')+'</th><th>'+t('quantity')+'</th><th>'+t('unitPrice')+'</th><th>'+t('amount')+' ('+p.currency+')</th></tr></thead><tbody>'+
      g.items.map(i=>'<tr class="'+(i.mode==='optional'?'paper-optional':'')+'"><td><strong>'+esc(i.name||t('noItem'))+'</strong>'+(i.description?'<p>'+paragraphs(i.description)+'</p>':'')+(i.mode!=='included'?'<span class="paper-option">'+t(i.mode==='optional'?'optionalNote':'selectedNote')+'</span>':'')+'</td><td>'+i.quantity+'</td><td>'+format(Math.round(i.unitPrice*100),p.currency)+'</td><td>'+format(M.amount(i),p.currency)+'</td></tr>').join('')+'</tbody></table></section>').join('')+
    '<section class="paper-totals"><div><span>'+t('base')+'</span><span>'+format(total.included,p.currency,true)+'</span></div>'+(total.selected?'<div><span>'+t('chosen')+'</span><span>'+format(total.selected,p.currency,true)+'</span></div>':'')+'<div class="paper-grand"><strong>'+t('printedTotal')+'</strong><strong>'+format(total.total,p.currency,true)+'</strong></div>'+(total.optional?'<div class="paper-options-total"><span>'+t('available')+'</span><span>'+format(total.optional,p.currency,true)+'</span></div>':'')+'</section>'+
    '<div class="paper-notes">'+(p.exclusions?'<section><h2>'+t('exclusions')+'</h2><p>'+paragraphs(p.exclusions)+'</p></section>':'')+(p.notes?'<section><h2>'+t('notes')+'</h2><p>'+paragraphs(p.notes)+'</p></section>':'')+'</div>';
}
function download(name,text){
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportAll(){
  if(!validVisible())return;download('scope-proposals-'+M.today()+'.json',JSON.stringify(state,null,2));notify(t('exported'));
}
async function importFile(file){
  pendingImport=null;openDialog(t('importTitle'),'<p>'+t('loading')+'</p>');
  try{
    const imported=M.parse(await file.text());pendingImport=imported;
    const updates=imported.proposals.filter(p=>state.proposals.some(old=>old.id===p.id)).length;
    openDialog(t('importTitle'),'<p class="file-name">'+esc(file.name)+'</p><div class="import-counts"><strong>'+(imported.proposals.length-updates)+' '+t('newCount')+'</strong><strong>'+updates+' '+t('updateCount')+'</strong></div><p>'+t('importIntro')+'</p>',button(t('close'),'close-dialog','quiet')+button(t('importConfirm'),'confirm-import','primary'));
  }catch{
    openDialog(t('importTitle'),'<p class="import-error" role="alert">'+t('invalidFile')+'</p>',button(t('chooseFile'),'import','primary'));
  }
}
function confirmImport(){
  if(!pendingImport)return;
  const incoming=pendingImport,wasEmpty=!state.proposals.length,next=structuredClone(state);
  incoming.proposals.forEach(p=>{const index=next.proposals.findIndex(old=>old.id===p.id);if(index===-1)next.proposals.push(p);else next.proposals[index]=p;});
  if(incoming.selectedId)next.selectedId=incoming.selectedId;
  if(wasEmpty){next.locale=incoming.locale;next.lastDeleted=incoming.lastDeleted;}
  // A backup can restore a deleted item, possibly in another group.
  const d=next.lastDeleted;
  if(d){
    const proposal=next.proposals.find(p=>p.id===d.proposalId);
    if(d.kind==='proposal'&&next.proposals.some(p=>p.id===d.record.id)
      ||d.kind==='group'&&proposal?.groups.some(g=>g.id===d.record.id)
      ||d.kind==='item'&&(!proposal?.groups.some(g=>g.id===d.groupId)||proposal.groups.some(g=>g.items.some(i=>i.id===d.record.id))))next.lastDeleted=null;
  }
  M.validate(next);state=next;pendingImport=null;view='edit';persist();closeDialog();render(true);notify(t('imported'));
}
function retrySave(){
  if(bootBlocked){
    try{
      const raw=localStorage.getItem(M.KEY),stored=raw===null?M.empty(state.locale):M.parse(raw);
      state.proposals.forEach(p=>{if(!stored.proposals.some(v=>v.id===p.id))stored.proposals.push(p);});
      if(state.selectedId)stored.selectedId=state.selectedId;state=stored;originalRaw=raw;bootBlocked=false;
    }catch{renderStorage();return;}
  }
  persist();render();
}
document.addEventListener('input',event=>{if(event.target.matches('[data-p-field],[data-group-field],[data-item-field]'))changeField(event.target);});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.matches('[data-p-field],[data-item-field]')){changeField(el);if(el.dataset.pField==='currency')notify(t('currencyChanged'));}
  if(el.id==='locale'){if(!validVisible()){el.value=state.locale;return;}state.locale=el.value;persist();render();}
  if(el.id==='import-file'&&el.files[0]){if(validVisible())importFile(el.files[0]);el.value='';}
});
document.addEventListener('focusout',event=>{
  const el=event.target;if(el.matches('input[type=number][data-item-field]')&&el.value===''&&!el.validationMessage)el.value='0';
});
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]');
  if(el&&!el.disabled){
    const action=el.dataset.action,{p,group}=context(el);
    $$('details.menu[open]').forEach(d=>d.open=false);
    if(action!=='close-dialog'&&!validVisible())return;
    if(action==='new')addProposal();
    if(action==='sample')addProposal(true);
    if(action==='duplicate'&&p)duplicate();
    if(action==='revise'&&p)revise();
    if(action==='show-comparison')openDialog(versionLabel(p)+' · '+format(M.totals(p).total,p.currency,true),'<div class="comparison">'+$('.estimate .comparison').innerHTML+'</div>');
    if(action==='jump-line'){
      if($('#dialog').open)closeDialog();
      const row=$('.deliverable[data-iid="'+CSS.escape(el.dataset.item)+'"]');
      $('.mode-select',row).focus({preventScroll:true});row.scrollIntoView({block:'center'});
      lastOpener=null;
    }
    if(action==='select'||action==='open-version'){state.selectedId=el.dataset.id;view='edit';persist();closeDialog();render(true);$('#proposal-title').focus({preventScroll:true});}
    if(action==='edit'||action==='preview'){if(!validVisible())return;view=action==='edit'?'edit':'preview';render(true);$('[data-action="'+action+'"]').focus();}
    if(action==='print'&&p){if(!validVisible())return;renderPrint();window.print();}
    if(action==='details')details();
    if(action==='close-dialog')closeDialog();
    if(action==='add-group'&&p){
      const g={id:M.uid(),name:t('scope'),items:[]};p.groups.push(g);persist(true);render();
      $('#group-'+CSS.escape(g.id)).focus();$('#group-'+CSS.escape(g.id)).select();
    }
    if(action==='add-item'&&group){
      const item={id:M.uid(),name:'',description:'',quantity:1,unitPrice:0,mode:'included'};group.items.push(item);persist(true);render();
      $('#name-'+CSS.escape(item.id)).focus();
    }
    if(action==='delete-proposal')remove('proposal',el);
    if(action==='delete-group')remove('group',el);
    if(action==='delete-item')remove('item',el);
    if(action==='undo')restore();
    if(action==='group-up')reorder('group',-1,el);
    if(action==='group-down')reorder('group',1,el);
    if(action==='item-up')reorder('item',-1,el);
    if(action==='item-down')reorder('item',1,el);
    if(action==='move-item')moveItem(el);
    if(action==='confirm-move'){
      const source=p.groups.find(g=>g.id===el.dataset.source),destination=p.groups.find(g=>g.id===$('#move-destination').value);
      if(source&&destination&&source!==destination){const index=source.items.findIndex(i=>i.id===el.dataset.item);destination.items.push(source.items.splice(index,1)[0]);persist(true);}
      closeDialog();render();
    }
    if(action==='export')exportAll();
    if(action==='import')$('#import-file').click();
    if(action==='confirm-import')confirmImport();
    if(action==='retry')retrySave();
    if(action==='open-saved')openDialog(t('openSaved'),'<p>'+t('discard')+'</p>',button(t('cancel'),'close-dialog','quiet','autofocus')+button(t('openSaved'),'discard-tab','danger'));
    if(action==='discard-tab'){
      conflict=false;sessionStorage.removeItem(M.KEY);location.reload();
    }
    if(action==='download-original'&&originalRaw!==null)download('scope-original.json',originalRaw);
  }
  if(!event.target.closest('details.menu'))$$('details.menu[open]').forEach(d=>d.open=false);
});
document.addEventListener('keydown',event=>{
  if(event.isComposing||event.altKey||$('#dialog').open)return;
  if((event.ctrlKey||event.metaKey)&&!event.shiftKey&&event.key.toLowerCase()==='z'){
    if(event.target.matches?.('input,textarea,[contenteditable]'))return;
    if(state.lastDeleted){event.preventDefault();restore();}
    return;
  }
  if(event.key==='Escape'){const open=$('details.menu[open]');if(open){open.open=false;$('summary',open).focus();event.preventDefault();}}
});
document.addEventListener('toggle',event=>{if(event.target.matches?.('details.menu')&&event.target.open)$$('details.menu[open]').forEach(d=>{if(d!==event.target)d.open=false;});},true);
$('#library-button').addEventListener('click',()=>{if(validVisible())library();});
document.addEventListener('focusin',event=>{
  const el=event.target;
  if(!el.closest('#editor'))return;
  requestAnimationFrame(()=>{
    const bar=$('.mobile-total');
    if(!bar||!bar.getClientRects().length)return;
    const rect=el.getBoundingClientRect(),bottom=bar.getBoundingClientRect().top-12;
    if(rect.height<=bottom-12&&rect.bottom>bottom)window.scrollBy({top:rect.bottom-bottom,behavior:'instant'});
    else if(rect.top<12)window.scrollBy({top:rect.top-12,behavior:'instant'});
  });
});
window.addEventListener('beforeprint',renderPrint);
render();
if(pending){pending=false;persist();}
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();

// Wave 24: Escape closes main menu
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("#main-menu")?.open) {
    $("#main-menu").open = false;
    $("#main-menu-trigger")?.focus();
  }
});
