'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const copy = v => JSON.parse(JSON.stringify(v));
  const uid = p => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,7);
  const day = (offset = 0) => {const d = new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  const today = () => day();
  const daysBetween = (a,b) => Math.round((Date.parse(b+'T12:00:00')-Date.parse(a+'T12:00:00'))/86400000);
  const shortDate = d => d ? d.slice(5).replace('-','/') : '';
  const fullDate = d => d ? d.replaceAll('-','/') : '';
  const dateHTML = d => (d.slice(0,4) !== today().slice(0,4) ? '<span class="date-year">'+esc(d.slice(0,4))+'</span>' : '') + esc(shortDate(d));
  const kindName = k => ({camera:'相機',lens:'鏡頭',other:'配件'}[k] || '配件');
  const checkIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  const xIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
  const gearSVG = kind => {
    const shapes = kind === 'lens'
      ? '<rect x="12" y="10" width="28" height="32" rx="4"/><path d="M12 17h28M12 35h28M17 12v4m4-4v4m4-4v4m4-4v4m4-4v4m4-4v4M16 36v4m5-4v4m5-4v4m5-4v4m5-4v4"/><ellipse cx="26" cy="26" rx="9" ry="6"/><ellipse cx="26" cy="26" rx="5" ry="3"/>'
      : kind === 'other'
      ? '<rect x="15" y="9" width="23" height="16" rx="3"/><path d="M19 25v16h15V25M18 14h17M18 19h17M22 41v4h9v-4"/><path d="M24 28v9m5-9v9"/>'
      : '<path d="M7 18h9l4-6h13l4 6h8v23H7z"/><circle cx="27" cy="29" r="10"/><circle cx="27" cy="29" r="6"/><path d="M11 21v16M38 21h3M10 14h7M21 15h11"/>';
    return '<span class="gear-art" aria-hidden="true"><svg viewBox="0 0 52 52">'+shapes+'</svg></span>';
  };
  const emptyArt = () => '<svg class="empty-illustration" viewBox="0 0 210 140" aria-hidden="true"><ellipse cx="105" cy="125" rx="82" ry="5" fill="#dde3d3"/><path d="M32 58h32l9-15h40l10 15h18v61H32z" fill="#dce4cc" stroke="#627651" stroke-width="2"/><rect x="36" y="63" width="18" height="51" rx="4" fill="#bccba5"/><circle cx="94" cy="89" r="26" fill="#f7f7ee" stroke="#4e6844" stroke-width="3"/><circle cx="94" cy="89" r="18" fill="#536e48"/><circle cx="94" cy="89" r="10" fill="#a9bd8d"/><circle cx="89" cy="84" r="4" fill="#eff2e4"/><rect x="121" y="67" width="12" height="6" rx="2" fill="#738660"/><path d="M42 51h15M78 49h28" stroke="#4e6844" stroke-width="3" stroke-linecap="round"/><rect x="149" y="63" width="35" height="57" rx="6" fill="#e9e9d8" stroke="#788769" stroke-width="2"/><path d="M150 74h33M150 107h33M155 65v7m5-7v7m5-7v7m5-7v7m5-7v7m5-7v7" stroke="#788769" stroke-width="2"/><path d="M163 30c0-10 16-10 16 0 0 6-8 9-8 15" fill="none" stroke="#6d8257" stroke-width="2" stroke-linecap="round"/><path d="m167 41 4 5 5-4" fill="none" stroke="#6d8257" stroke-width="2"/><circle cx="41" cy="29" r="12" fill="#edc456"/><path d="m36 29 4 4 7-8" fill="none" stroke="#405333" stroke-width="2"/></svg>';
  const DEMO = new URLSearchParams(location.search).get('demo') === '1';
  const KEY = 'jieguang-gear-initial-v1' + (DEMO ? '-demo' : '');
  const DRAFT_KEY = KEY + '-draft';
  const fresh = () => ({version:1,gear:[],loans:[]});
  function example() {
    return {version:1,gear:[
      {id:'g1',name:'Sony α7 IV',kind:'camera',note:'機身編號：A7-01',archived:false},
      {id:'g2',name:'FE 24–70mm F2.8 GM II',kind:'lens',note:'含遮光罩、前後蓋',archived:false},
      {id:'g3',name:'FUJIFILM X100VI',kind:'camera',note:'銀色機身 · 附皮套',archived:false},
      {id:'g4',name:'FE 85mm F1.8',kind:'lens',note:'',archived:false},
      {id:'g5',name:'Godox V1 閃光燈',kind:'other',note:'附充電器',archived:false},
      {id:'g6',name:'FE 35mm F1.8',kind:'lens',note:'',archived:false},
      {id:'g7',name:'Manfrotto 旅行腳架',kind:'other',note:'',archived:false}
    ],loans:[
      {id:'l1',borrower:'怡安',borrowedAt:day(-6),dueAt:day(-2),note:'週末去台南拍照。相機含兩顆電池、充電器與背帶。鏡頭的前後蓋和遮光罩一起借出。',items:[{gearId:'g1',returnedAt:null},{gearId:'g2',returnedAt:null}]},
      {id:'l2',borrower:'阿哲',borrowedAt:day(-3),dueAt:day(2),note:'週末家庭旅行。',items:[{gearId:'g3',returnedAt:null}]},
      {id:'l3',borrower:'小米',borrowedAt:day(-1),dueAt:day(7),note:'人像拍攝，閃燈附充電器。',items:[{gearId:'g4',returnedAt:null},{gearId:'g5',returnedAt:null}]},
      {id:'l4',borrower:'阿哲',borrowedAt:day(-21),dueAt:day(-14),note:'街拍練習。',items:[{gearId:'g6',returnedAt:day(-15)}]}
    ]};
  }
  let data = fresh(), draft = null, readError = '';
  try {const saved=localStorage.getItem(KEY);data=saved ? JSON.parse(saved) : (DEMO ? example() : fresh());draft=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null');}
  catch {readError='這部裝置的紀錄暫時無法讀取，請重新整理或匯入已下載的備份。';}
  let retainedDraft=draft;
  let view='loans', query='', onlyDue=false, showArchived=false, searchExpanded=false, lastUndo=null, focusReturn=null, modalMode='', selectedLoan=null, importData=null, composing=false;
  const viewState={loans:{q:'',flag:false},gear:{q:'',flag:false},history:{q:'',flag:false}};
  const activeItems = l => l.items.filter(i=>!i.returnedAt);
  const activeLoans = () => data.loans.filter(l=>activeItems(l).length);
  const gearById = id => data.gear.find(g=>g.id===id);
  const loanById = id => data.loans.find(l=>l.id===id);
  const gearHolder = id => activeLoans().find(l=>l.items.some(i=>i.gearId===id&&!i.returnedAt));
  const overdue = l => Boolean(l.dueAt && l.dueAt <= today());
  const itemText = (l, all=false) => (all?l.items:activeItems(l)).map(i=>gearById(i.gearId)?.name||'器材');
  function parseURL() {
    const p = new URLSearchParams(location.search);
    view=['loans','gear','history'].includes(p.get('view'))?p.get('view'):'loans';
    query=p.get('q')||'';onlyDue=view==='loans'&&p.get('due')==='1';showArchived=view==='gear'&&p.get('archived')==='1';
    viewState[view]={q:query,flag:onlyDue||showArchived};searchExpanded=Boolean(query||onlyDue||showArchived);
  }
  function updateURL(push=false) {
    const p=new URLSearchParams();if(DEMO)p.set('demo','1');if(view!=='loans')p.set('view',view);if(query)p.set('q',query);if(onlyDue)p.set('due','1');if(showArchived)p.set('archived','1');
    history[push?'pushState':'replaceState']({},'',location.pathname+(p.size?'?'+p:''));
  }
  function goView(next) {
    viewState[view]={q:query,flag:onlyDue||showArchived};view=next;query=viewState[next].q;onlyDue=next==='loans'&&viewState[next].flag;showArchived=next==='gear'&&viewState[next].flag;
    searchExpanded=Boolean(query||onlyDue||showArchived);updateURL(true);render();window.scrollTo(0,0);
  }
  function focusMainAction() {
    const action=$('#main-action');
    (action.hidden?$('.main-nav a[aria-current="page"]'):action)?.focus();
  }
  function updateMainAction() {
    $('#main-action').innerHTML=view==='gear'?'<span aria-hidden="true">＋</span> 新增器材':retainedDraft?'繼續填寫':'<span aria-hidden="true">＋</span> 新增借出';
    const starter=$('#first-loan-form');
    $('#main-action').hidden=Boolean(starter)||view==='history';
    if(starter){
      const input=$('#first-borrower');
      if(document.activeElement!==input)input.value=retainedDraft?.borrower||'';
      const gearInput=$('#first-gear');
      if(gearInput&&document.activeElement!==gearInput)gearInput.value=retainedDraft?.pendingName||'';
    }
  }
  function render() {
    const active=activeLoans(), count=active.reduce((n,l)=>n+activeItems(l).length,0);
    $('#loan-count').textContent=count;
    $$('.main-nav a').forEach(a=>{if(a.dataset.view===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    $('.main-nav a[aria-current="page"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
    $('#page-title').textContent=({loans:data.loans.length?'器材在誰手上？':'記下第一筆借出',gear:'我的器材',history:'借用紀錄'}[view]);
    $('.main').classList.toggle('returning-ledger',view==='loans'&&data.loans.length>0);
    $('#search').value=query;$('#search').placeholder=view==='gear'?'搜尋器材':'搜尋器材或朋友';
    $('.search-field .sr-only').textContent=$('#search').placeholder;
    updateMainAction();
    $('#demo-exit').hidden=!DEMO;$('#demo-link').hidden=DEMO;
    const dueCount=active.filter(overdue).length, archived=data.gear.filter(g=>g.archived).length;
    const filter=$('#due-filter');
    filter.hidden=view==='history'||(view==='loans'?!dueCount&&!onlyDue:!archived&&!showArchived);
    filter.innerHTML=view==='gear'?'封存 <span>'+archived+'</span>':'已到期 <span>'+dueCount+'</span>';
    filter.setAttribute('aria-pressed',String(view==='gear'?showArchived:onlyDue));
    renderList();updateMainAction();
    $('#search-toggle').hidden=$('#toolbar').hidden;
    $('#toolbar').classList.toggle('expanded',searchExpanded);
    $('#search-toggle').setAttribute('aria-expanded',String(searchExpanded));
    $('#search-toggle').classList.toggle('active-filter',Boolean(query||onlyDue||showArchived));
  }
  function renderList() {
    const search=query.trim().toLocaleLowerCase(), host=$('#workspace');
    let records;
    if(view==='gear') {
      const all=data.gear.filter(g=>Boolean(g.archived)===showArchived);
      records=all.filter(g=>(g.name+' '+g.note).toLocaleLowerCase().includes(search));
      $('#scope-count').textContent=records.length+' 件器材';
      $('#toolbar').hidden=!data.gear.length&&!query;
      host.innerHTML=records.length?'<div class="gear-list">'+records.map(gearRow).join('')+'</div>':emptyState(search || showArchived ? 'filtered':'gear');
      return;
    }
    const isHistory=view==='history';
    const all=isHistory?data.loans:data.loans.filter(l=>activeItems(l).length);
    records=all.filter(l=>(!onlyDue||overdue(l))&&(l.borrower+' '+itemText(l,true).join(' ')+' '+l.note).toLocaleLowerCase().includes(search));
    records.sort((a,b)=>isHistory ? (lastReturn(b)||b.borrowedAt).localeCompare(lastReturn(a)||a.borrowedAt) : (a.dueAt||'9999').localeCompare(b.dueAt||'9999')||a.borrowedAt.localeCompare(b.borrowedAt));
    const itemCount=new Set(records.flatMap(l=>(isHistory?l.items:activeItems(l)).map(item=>item.gearId))).size;
    $('#scope-count').textContent=itemCount+' 件器材 · '+records.length+' 筆借用';
    $('#toolbar').hidden=!all.length&&!query&&!onlyDue;
    host.innerHTML=records.length?'<div class="ledger-head" aria-hidden="true"><span>借出器材</span><span>借用人</span><span>'+(isHistory?'歸還進度':'預計歸還')+'</span><span></span></div><div class="ledger">'+records.map(l=>isHistory?historyRow(l):loanRow(l,false)).join('')+'</div>':emptyState(search||onlyDue?'filtered':isHistory?'history':'loans');
  }
  function emptyState(type) {
    if(type==='filtered')return '<div class="empty filtered"><h2>沒有符合的紀錄</h2><p>'+(query?'「'+esc(query)+'」沒有搜尋結果。':view==='gear'?'目前沒有封存的器材。':'目前沒有已到期的借用。')+'</p><button class="link-button" data-action="clear-filter">顯示全部</button></div>';
    if(type==='loans'&&!data.loans.length)return '<form id="first-loan-form" class="first-loan"><div class="first-loan-entry"><div class="first-field"><label for="first-borrower">借給誰</label><input id="first-borrower" name="borrower" required autocomplete="off" placeholder="姓名或團隊名稱" value="'+esc(retainedDraft?.borrower||'')+'"></div>'+(!data.gear.length&&!retainedDraft?.gearIds?.length?'<div class="first-field"><label for="first-gear">借出什麼</label><input id="first-gear" name="gear" autocomplete="off" placeholder="例如 Sony α7 IV" value="'+esc(retainedDraft?.pendingName||'')+'"></div>':'')+'<button class="button primary first-submit" type="submit">繼續 →</button></div></form>';
    return '<div class="empty compact-empty"><h2>'+(type==='loans'?'器材都回來了':type==='gear'?'還沒有器材':'還沒有借用紀錄')+'</h2></div>';
  }
  function captureFirstBorrower() {
    if(!draft)draft={loanId:null,borrower:'',borrowedAt:today(),dueAt:'',note:'',gearIds:[],newGear:[],pendingName:'',pendingKind:'camera'};
    draft.borrower=$('#first-borrower').value;
    if($('#first-gear'))draft.pendingName=$('#first-gear').value;
    return saveDraft();
  }
  function lastReturn(l) {return l.items.map(i=>i.returnedAt||'').sort().at(-1)||'';}
  function dueDisplay(l) {
    if(!l.dueAt)return '<span class="date-status">未約歸還日</span>';
    const n=daysBetween(today(),l.dueAt), status=n<0?'逾期 '+(-n)+' 天':n===0?'今天歸還':n===1?'明天歸還':n+' 天後';
    return '<div class="due-date">'+dateHTML(l.dueAt)+'</div><span class="date-status '+(n<0?'overdue':n===0?'today':'')+'">'+status+'</span>';
  }
  function loanRow(l,isHistory) {
    const items=isHistory?l.items:activeItems(l), first=gearById(items[0]?.gearId);
    const gearNames=items.map(i=>'<span class="gear-name">'+esc(gearById(i.gearId)?.name||'器材')+'</span>').join('');
    const partial=l.items.length-items.length;
    return '<article class="loan-row '+(isHistory?'history-row':'')+'" data-loan="'+esc(l.id)+'"><div class="gear-info">'+gearSVG(first?.kind)+'<button class="object-link" data-action="detail" data-id="'+esc(l.id)+'" aria-label="查看'+esc(l.borrower)+'的借用：'+esc(itemText(l,isHistory).join('、'))+'">'+gearNames+(partial?'<span class="gear-extra">另 '+partial+' 件已歸還</span>':'')+'</button></div><div class="borrower-cell"><button class="borrower-name borrower-link" data-action="detail" data-id="'+esc(l.id)+'" aria-label="查看'+esc(l.borrower)+'的借用">'+esc(l.borrower)+'</button><div class="borrower-meta">'+esc(shortDate(l.borrowedAt))+' 借出</div></div><div class="due-cell">'+(isHistory?'<div class="due-date">'+dateHTML(lastReturn(l))+'</div>':dueDisplay(l))+'</div><div class="row-action">'+(isHistory?'<span class="returned-marker">'+checkIcon+'已歸還</span>':'<button class="button small" data-action="return" data-id="'+esc(l.id)+'" aria-label="記錄'+esc(l.borrower)+'歸還器材">歸還</button>')+'</div></article>';
  }

  function historyRow(l) {
    const returned=l.items.filter(i=>i.returnedAt), active=activeItems(l);
    const names=l.items.map(i=>'<span class="history-item"><span class="gear-name">'+esc(gearById(i.gearId)?.name||'器材')+'</span><span class="item-status '+(i.returnedAt?'returned':'open')+'">'+(i.returnedAt?checkIcon+esc(fullDate(i.returnedAt))+' 歸還':'借出中')+'</span></span>').join('');
    const progress='<div class="return-progress" aria-label="'+l.items.length+' 件器材，'+returned.length+' 件已歸還"><strong>'+returned.length+'<span> / '+l.items.length+'</span></strong><span>件已歸還</span></div>';
    const date=active.length?(l.dueAt?esc(fullDate(l.dueAt))+' 預計歸還':'未約歸還日'):esc(fullDate(lastReturn(l)))+' 全部歸還';
    return '<article class="loan-row history-row" data-loan="'+esc(l.id)+'"><div class="gear-info">'+gearSVG(gearById(l.items[0]?.gearId)?.kind)+'<button class="object-link history-items" data-action="detail" data-id="'+esc(l.id)+'" aria-label="查看'+esc(l.borrower)+'的借用：'+esc(itemText(l,true).join('、'))+'">'+names+'</button></div><div class="borrower-cell"><button class="borrower-name borrower-link" data-action="detail" data-id="'+esc(l.id)+'" aria-label="查看'+esc(l.borrower)+'的借用">'+esc(l.borrower)+'</button><div class="borrower-meta">'+esc(shortDate(l.borrowedAt))+' 借出</div></div><div class="due-cell">'+progress+'<span class="history-date">'+date+'</span></div><div class="row-action">'+(active.length?'<button class="button small" data-action="return" data-id="'+esc(l.id)+'" aria-label="記錄'+esc(l.borrower)+'歸還器材">歸還</button>':'<span class="returned-marker">'+checkIcon+'已歸還</span>')+'</div></article>';
  }

  function gearRow(g) {
    const holder=gearHolder(g.id);
    return '<article class="inventory-row" data-gear="'+esc(g.id)+'">'+gearSVG(g.kind)+'<button class="object-link" data-action="edit-gear" data-id="'+esc(g.id)+'" aria-label="編輯器材 '+esc(g.name)+'"><span class="gear-name">'+esc(g.name)+'</span><span class="inventory-status '+(holder?'out':'')+'">'+(g.archived?'已封存':holder?'借給 '+esc(holder.borrower):'在你這裡')+' · '+kindName(g.kind)+'</span></button>'+(g.archived?'<button class="button small" data-action="restore-gear" data-id="'+esc(g.id)+'">恢復</button>':holder?'<button class="link-button borrowed-link" data-action="detail" data-id="'+esc(holder.id)+'">查看借用</button>':'<button class="button small" data-action="lend-gear" data-id="'+esc(g.id)+'">借出</button>')+'</article>';
  }
  function showFeedback(message,undo=false,error=false) {
    const el=$('#feedback');el.hidden=false;el.classList.toggle('error',error);
    el.innerHTML='<span>'+esc(message)+'</span>'+(undo?'<button class="undo" data-action="undo">復原</button>':'')+'<button class="close-feedback" data-action="dismiss-feedback" aria-label="關閉提示">×</button>';
  }
  function formError(message,focusSelector) {
    const node=$('#form-error');
    if(node){node.hidden=false;node.textContent=message;}else showFeedback(message,false,true);
    if(focusSelector)$(focusSelector)?.focus();
  }
  function saveData(next,{undo=true}={}) {
    try {localStorage.setItem(KEY,JSON.stringify(next));if(undo)lastUndo=copy(data);data=next;return true;}
    catch {formError('這次沒有儲存成功。你填的內容還在，請再按一次儲存。');return false;}
  }
  function finish(message,{undo=true,focusSelector=null}={}) {
    closeModal();render();showFeedback(message,undo);
    if(focusSelector){const target=$(focusSelector);if(target?.getClientRects().length)target.focus();else focusMainAction();}
  }
  function hasDraftChanges(value) {
    if(!value)return false;
    const saved=value.loanId?loanById(value.loanId):null;
    const base=saved||{borrower:'',borrowedAt:today(),dueAt:'',note:''};
    if(['borrower','borrowedAt','dueAt','note'].some(key=>String(value[key]??'')!==String(base[key]??'')))return true;
    return !saved&&Boolean(value.gearIds?.length||value.newGear?.length||value.pendingName||value.pendingKind&&value.pendingKind!=='camera');
  }
  function saveDraft() {
    try {
      if(hasDraftChanges(draft)){localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));retainedDraft=copy(draft);}
      else if(!retainedDraft||retainedDraft.loanId===draft?.loanId){localStorage.removeItem(DRAFT_KEY);retainedDraft=null;}
      updateMainAction();return true;
    } catch {formError('草稿尚未儲存到這部裝置。請保留這個畫面，再試一次儲存。');return false;}
  }
  function clearDraft() {draft=null;retainedDraft=null;try{localStorage.removeItem(DRAFT_KEY);}catch{}updateMainAction();}
  function heading(title,eyebrow='') {return '<div class="dialog-header"><div class="dialog-heading">'+(eyebrow?'<p class="dialog-eyebrow">'+esc(eyebrow)+'</p>':'')+'<h2 id="dialog-title">'+esc(title)+'</h2></div><button type="button" class="icon-button" data-action="close-dialog" aria-label="關閉">'+xIcon+'</button></div>';}
  const messageHTML='<p id="form-error" class="dialog-message" role="alert" hidden></p>';
  function openModal(html,mode,focus) {
    const dialog=$('#editor');
    if(!dialog.open)focusReturn=document.activeElement;
    modalMode=mode;dialog.dataset.mode=mode;dialog.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    const initialFocus=document.activeElement,target=focus?$(focus):$('#dialog-title');
    requestAnimationFrame(()=>{if(dialog.open&&document.activeElement===initialFocus)target?.focus();});
  }
  function closeModal() {
    const dialog=$('#editor');if(!dialog.open)return;
    dialog.close();modalMode='';selectedLoan=null;
    const closedFocus=document.activeElement,returnTo=focusReturn;
    requestAnimationFrame(()=>{if(dialog.open||document.activeElement!==closedFocus)return;if(returnTo?.isConnected)returnTo.focus();else focusMainAction();});
  }
  function requestClose() {if(modalMode==='borrow'){captureDraft();if(!saveDraft())return;draft=retainedDraft?copy(retainedDraft):null;}closeModal();}
  function captureDraft() {
    if(modalMode!=='borrow'||!draft||!$('#borrower'))return;
    draft.borrower=$('#borrower').value;draft.borrowedAt=$('#borrowed-at').value;draft.dueAt=$('#due-at').value;draft.note=$('#loan-note').value;
    if(!draft.loanId)draft.gearIds=$$('input[name="loan-gear"]:checked').map(x=>x.value);
    if($('#new-gear-name')){draft.pendingName=$('#new-gear-name').value;draft.pendingKind=$('#new-gear-kind').value;}
  }
  function openBorrow({loanId=null,gearId=null}={}) {
    if(loanId) {
      const l=loanById(loanId);
      if(!draft||draft.loanId!==loanId)draft={loanId:l.id,borrower:l.borrower,borrowedAt:l.borrowedAt,dueAt:l.dueAt,note:l.note,gearIds:l.items.map(i=>i.gearId),newGear:[],pendingName:'',pendingKind:'camera'};
    } else if(!draft)draft={loanId:null,borrower:'',borrowedAt:today(),dueAt:'',note:'',gearIds:[],newGear:[],pendingName:'',pendingKind:'camera'};
    if(gearId&&!draft.gearIds.includes(gearId)&&!gearHolder(gearId))draft.gearIds.push(gearId);
    renderBorrow(true);
  }
  function renderBorrow(initial=false) {
    const oldScroll=$('.dialog-body')?.scrollTop||0;
    const options=[...data.gear.filter(g=>(!g.archived||draft.gearIds.includes(g.id))&&(draft.loanId||!gearHolder(g.id))),...draft.newGear];
    const fixed=Boolean(draft.loanId), l=fixed?loanById(draft.loanId):null;
    const list=options.filter(g=>!fixed||draft.gearIds.includes(g.id)).sort((a,b)=>Number(Boolean(gearHolder(a.id)))-Number(Boolean(gearHolder(b.id)))).map(g=>{
      const holder=gearHolder(g.id), selected=draft.gearIds.includes(g.id), unavailable=holder&&holder.id!==draft.loanId;
      return '<div class="gear-choice"><input type="checkbox" name="loan-gear" id="choice-'+esc(g.id)+'" value="'+esc(g.id)+'" '+(selected?'checked ':'')+(fixed||unavailable?'disabled':'')+'><label for="choice-'+esc(g.id)+'">'+'<span class="choice-name">'+esc(g.name)+'</span>'+(unavailable?'<small>借給 '+esc(holder.borrower)+'</small>':'')+'</label><span class="choice-kind">'+kindName(g.kind)+'</span>'+(g.name.length>28?'<button type="button" class="choice-expand" data-action="expand-choice" aria-expanded="false" aria-label="展開器材名稱">⌄</button>':'')+'</div>';
    }).join('');
    const addOpen=!fixed&&(!options.length||draft.addOpen||draft.pendingName);
    const addForm='<div class="inline-add" id="inline-new-gear" '+(addOpen?'':'hidden')+'><div class="inline-add-grid"><label><span>器材名稱</span><input id="new-gear-name" placeholder="例如 Sony α7 IV" value="'+esc(draft.pendingName||'')+'"></label><label><span>類型</span><select id="new-gear-kind" aria-label="類型">'+['camera','lens','other'].map(k=>'<option value="'+k+'" '+(k===(draft.pendingKind||'camera')?'selected':'')+'>'+kindName(k)+'</option>').join('')+'</select></label></div><button type="button" class="button small" data-action="add-draft-gear">加入這筆借出</button></div>';
    const names=[...new Set(data.loans.map(x=>x.borrower))];
    const html=heading(fixed?'修改借用':'新增借出')+'<form id="loan-form" class="dialog-form"><div class="dialog-body"><div class="field"><label for="borrower">借給誰</label><input id="borrower" name="borrower" required placeholder="朋友的名字" autocomplete="off" list="borrower-names" value="'+esc(draft.borrower)+'"><datalist id="borrower-names">'+names.map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist></div><fieldset class="gear-choices"><legend>借出器材</legend>'+(list?'<div class="choice-list">'+list+'</div>':'')+(!fixed?'<button type="button" class="link-button" data-action="show-add-gear" '+(addOpen?'hidden':'')+'>＋ 新增器材</button>'+addForm:'')+'</fieldset><div class="field-row"><div class="field"><label for="borrowed-at">借出日期</label><input id="borrowed-at" type="date" required max="'+today()+'" value="'+esc(draft.borrowedAt)+'"></div><div class="field"><label for="due-at">預計歸還<span class="optional">選填</span></label><input id="due-at" type="date" min="'+esc(draft.borrowedAt)+'" value="'+esc(draft.dueAt)+'"></div></div><div class="field"><label for="loan-note">備註<span class="optional">選填</span></label><textarea id="loan-note" rows="3" placeholder="配件、外觀狀況，或和朋友的約定">'+esc(draft.note)+'</textarea></div></div><div class="dialog-footer">'+messageHTML+'<div class="dialog-actions"><button type="button" class="button quiet left-action" data-action="discard-draft">放棄草稿</button><button type="submit" class="button primary">'+(fixed?'儲存修改':'記錄借出')+'</button></div></div></form>';
    openModal(html,'borrow',initial?'#borrower':null);
    if(!initial)requestAnimationFrame(()=>{const b=$('.dialog-body');if(b)b.scrollTop=oldScroll;});
  }
  function addDraftGear(renderAfter=true) {
    captureDraft();
    const name=(draft.pendingName||'').trim();
    if(!name){formError('請填寫器材名稱。','#new-gear-name');return false;}
    const g={id:uid('gear'),name,kind:draft.pendingKind||'camera',note:'',archived:false};
    draft.newGear.push(g);draft.gearIds.push(g.id);draft.pendingName='';draft.addOpen=false;
    saveDraft();if(renderAfter){renderBorrow();requestAnimationFrame(()=>$('#choice-'+g.id)?.focus());}return true;
  }
  function submitLoan() {
    if(composing)return;
    captureDraft();
    if(draft.pendingName?.trim())addDraftGear(false);
    if(!draft.borrower.trim()){formError('請填寫借用人的名字。','#borrower');return;}
    if(!draft.gearIds.length){formError('請選擇器材，或新增一件器材。',data.gear.length?'input[name="loan-gear"]:not(:disabled)':'#new-gear-name');return;}
    if(!draft.borrowedAt||draft.borrowedAt>today()){formError('借出日期請填今天或更早的日期。','#borrowed-at');return;}
    if(draft.dueAt&&draft.dueAt<draft.borrowedAt){formError('預計歸還日期要在借出日期當天或之後。','#due-at');return;}
    const previous=draft.loanId?loanById(draft.loanId):null;
    if(previous&&previous.items.some(i=>i.returnedAt&&i.returnedAt<draft.borrowedAt)){formError('借出日期要在已記錄的歸還日期之前。','#borrowed-at');return;}
    const currentGearIds=previous?activeItems(previous).map(item=>item.gearId):draft.gearIds;
    const conflict=currentGearIds.map(gearHolder).find(l=>l&&l.id!==draft.loanId);
    if(conflict){formError('其中一件器材目前借給 '+conflict.borrower+'，請先記錄歸還。');return;}
    const next=copy(data);next.gear.push(...draft.newGear.filter(g=>draft.gearIds.includes(g.id)));
    const record={id:previous?.id||uid('loan'),borrower:draft.borrower.trim(),borrowedAt:draft.borrowedAt,dueAt:draft.dueAt,note:draft.note,items:previous?copy(previous.items):draft.gearIds.map(id=>({gearId:id,returnedAt:null}))};
    if(previous)next.loans=next.loans.map(l=>l.id===record.id?record:l);else next.loans.push(record);
    if(!saveData(next))return;
    clearDraft();finish(previous?'借用紀錄已更新':'已記錄借給 '+record.borrower+' 的 '+record.items.length+' 件器材',{focusSelector:'[data-loan="'+CSS.escape(record.id)+'"] .object-link'});
  }
  function openDetail(id) {
    const l=loanById(id);if(!l)return;selectedLoan=id;
    const active=activeItems(l);
    const html=heading('借用紀錄')+'<div class="dialog-body"><div class="detail-person"><span class="avatar" aria-hidden="true">'+esc(l.borrower.slice(0,1))+'</span><div><h3>'+esc(l.borrower)+'</h3><p>'+fullDate(l.borrowedAt)+' 借出'+(l.dueAt?' · '+fullDate(l.dueAt)+' 預計歸還':' · 未約歸還日')+'</p></div></div><div>'+l.items.map(i=>{const g=gearById(i.gearId);return '<div class="detail-gear">'+gearSVG(g?.kind)+'<p>'+esc(g?.name||'器材')+(g?.note?'<small>'+esc(g.note)+'</small>':'')+'</p><span class="detail-status">'+(i.returnedAt?esc(fullDate(i.returnedAt))+'<br>已歸還':'借出中')+'</span></div>';}).join('')+'</div>'+(l.note?'<p class="detail-note"><span class="detail-note-label">借用備註</span>'+esc(l.note)+'</p>':'')+'</div><div class="dialog-footer">'+messageHTML+'<div class="dialog-actions"><button type="button" class="button quiet left-action" data-action="edit-loan" data-id="'+esc(l.id)+'">修改紀錄</button>'+(active.length?'<button type="button" class="button primary" data-action="return" data-id="'+esc(l.id)+'">記錄歸還</button>':'<button type="button" class="button" data-action="close-dialog">關閉</button>')+'</div></div>';
    openModal(html,'detail','#dialog-title');$('#dialog-title').tabIndex=-1;
  }
  function openReturn(id) {
    const l=loanById(id);if(!l)return;selectedLoan=id;
    const waiting=activeItems(l), completed=l.items.filter(i=>i.returnedAt);
    const choices=waiting.map(i=>{const g=gearById(i.gearId);return '<div class="gear-choice"><input type="checkbox" id="return-'+esc(i.gearId)+'" name="return-gear" value="'+esc(i.gearId)+'"'+(waiting.length===1?' checked':'')+'><label for="return-'+esc(i.gearId)+'">'+'<span class="choice-name">'+esc(g?.name||'器材')+'</span>'+(g?.note?'<small>'+esc(g.note)+'</small>':'')+'</label><span class="choice-kind">'+kindName(g?.kind)+'</span>'+((g?.name||'').length>28?'<button type="button" class="choice-expand" data-action="expand-choice" aria-expanded="false" aria-label="展開器材名稱">⌄</button>':'')+'</div>';}).join('');
    const already=completed.length?'<section class="received-history" aria-labelledby="received-title"><h3 id="received-title">先前已歸還</h3>'+completed.map(i=>'<p><span>'+checkIcon+esc(gearById(i.gearId)?.name||'器材')+'</span><time datetime="'+esc(i.returnedAt)+'">'+esc(fullDate(i.returnedAt))+'</time></p>').join('')+'</section>':'';
    const note=l.note?'<section class="handoff-note" aria-labelledby="return-note-title"><h3 id="return-note-title">借用備註</h3><p>'+esc(l.note)+'</p></section>':'';
    const html=heading('記錄歸還')+'<form id="return-form" class="dialog-form"><div class="dialog-body return-body"><p class="return-borrower"><span class="return-borrower-name">'+esc(l.borrower)+'</span></p><div class="return-work"><fieldset class="gear-choices"><legend class="return-selection"><span>這次收到的器材</span>'+(waiting.length>1?'<button type="button" class="link-button" data-action="select-return-all">全選</button>':'')+'</legend><div class="choice-list">'+choices+'</div></fieldset><div class="field"><label for="returned-at">歸還日期</label><input id="returned-at" type="date" value="'+today()+'" min="'+esc(l.borrowedAt)+'" max="'+today()+'" required></div>'+already+'</div>'+note+'</div><div class="dialog-footer">'+messageHTML+'<div class="dialog-actions"><button id="confirm-return" type="submit" class="button primary">'+(waiting.length===1?'確認歸還 1 件':'確認歸還')+'</button></div></div></form>';
    openModal(html,'return','input[name="return-gear"]');
  }
  function updateReturnCount() {
    const button=$('#confirm-return');
    if(button){const n=$$('input[name="return-gear"]:checked').length;button.textContent=n?'確認歸還 '+n+' 件':'確認歸還';const all=$('[data-action="select-return-all"]');if(all)all.textContent=n===$$('input[name="return-gear"]').length?'清除':'全選';}
  }
  function submitReturn() {
    const ids=$$('input[name="return-gear"]:checked').map(x=>x.value), date=$('#returned-at').value, l=loanById(selectedLoan);
    if(!ids.length){formError('請選擇這次收到的器材。','input[name="return-gear"]');return;}
    if(!date||date<l.borrowedAt||date>today()){formError('歸還日期請填借出日期到今天之間。','#returned-at');return;}
    const next=copy(data), target=next.loans.find(x=>x.id===l.id);
    target.items.forEach(i=>{if(ids.includes(i.gearId))i.returnedAt=date;});
    if(!saveData(next))return;
    const remaining=activeItems(target).length;
    finish(remaining?'已歸還 '+ids.length+' 件':'已全數歸還');
  }
  function openGear(id=null) {
    const g=id?gearById(id):{name:'',kind:'camera',note:''}, holder=id?gearHolder(id):null;
    const html=heading(id?'編輯器材':'新增器材')+'<form id="gear-form" class="dialog-form" data-id="'+esc(id||'')+'"><div class="dialog-body"><div class="field"><label for="gear-name">器材名稱</label><input id="gear-name" required placeholder="例如 Sony α7 IV" value="'+esc(g.name)+'"></div><div class="field"><label for="gear-kind">類型</label><select id="gear-kind">'+['camera','lens','other'].map(k=>'<option value="'+k+'" '+(g.kind===k?'selected':'')+'>'+kindName(k)+'</option>').join('')+'</select></div><div class="field"><label for="gear-note">辨識備註<span class="optional">選填</span></label><textarea id="gear-note" placeholder="序號、顏色或隨附配件" rows="3">'+esc(g.note)+'</textarea></div>'+(holder?'<p class="field-hint">目前借給 '+esc(holder.borrower)+'，歸還後可封存。</p>':'')+'</div><div class="dialog-footer">'+messageHTML+'<div class="dialog-actions">'+(id&&!holder?'<button type="button" class="button quiet left-action '+(!g.archived?'danger':'')+'" data-action="'+(g.archived?'restore-gear':'archive-gear')+'" data-id="'+esc(id)+'">'+(g.archived?'恢復器材':'封存器材')+'</button>':'<button type="button" class="button quiet" data-action="close-dialog">取消</button>')+'<button type="submit" class="button primary">儲存器材</button></div></div></form>';
    openModal(html,'gear','#gear-name');
  }
  function submitGear() {
    const form=$('#gear-form'), id=form.dataset.id, name=$('#gear-name').value.trim();
    if(!name){formError('請填寫器材名稱。','#gear-name');return;}
    const next=copy(data), g={id:id||uid('gear'),name,kind:$('#gear-kind').value,note:$('#gear-note').value,archived:id?Boolean(gearById(id).archived):false};
    if(id)next.gear=next.gear.map(x=>x.id===id?g:x);else next.gear.push(g);
    if(!saveData(next))return;
    finish(id?'器材資料已更新':'已新增 '+name);
  }
  function archiveGear(id,archived) {
    const next=copy(data), g=next.gear.find(x=>x.id===id);if(!g)return;
    g.archived=archived;if(!saveData(next))return;finish((archived?'已封存 ':'已恢復 ')+g.name);
  }
  function exportBackup() {
    const payload={app:'jieguang',version:1,exportedAt:new Date().toISOString(),data};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='jieguang-backup-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    showFeedback('備份已產生 · '+data.gear.length+' 件器材，'+data.loans.length+' 筆借用',Boolean(lastUndo));
  }
  function validImport(p) {
    const d=p?.data;
    return p?.app==='jieguang'&&p.version===1&&d?.version===1&&Array.isArray(d.gear)&&Array.isArray(d.loans)&&d.gear.every(g=>typeof g.id==='string'&&typeof g.name==='string'&&['camera','lens','other'].includes(g.kind)&&typeof g.note==='string')&&d.loans.every(l=>typeof l.id==='string'&&typeof l.borrower==='string'&&typeof l.borrowedAt==='string'&&typeof l.dueAt==='string'&&typeof l.note==='string'&&Array.isArray(l.items)&&l.items.length&&l.items.every(i=>d.gear.some(g=>g.id===i.gearId)&&(i.returnedAt===null||typeof i.returnedAt==='string')));
  }
  async function readImport(file) {
    if(!file)return;
    try{
      const p=JSON.parse(await file.text());
      if(!validImport(p))throw new Error('format');
      importData=p.data;
      openModal(heading('匯入備份')+'<div class="dialog-body"><div class="import-summary"><div><strong>'+importData.gear.length+'</strong><span>件器材</span></div><div><strong>'+importData.loans.length+'</strong><span>筆借用紀錄</span></div></div><p class="dialog-note">'+esc(file.name)+'</p><p>匯入後會取代目前這部裝置上的紀錄。</p></div><div class="dialog-footer">'+messageHTML+'<div class="dialog-actions"><button type="button" class="button quiet" data-action="close-dialog">取消</button><button type="button" class="button primary" data-action="confirm-import">匯入這份備份</button></div></div>','import','#dialog-title');$('#dialog-title').tabIndex=-1;
    }catch{showFeedback('這份檔案不是借光備份。請選擇從「下載備份」取得的 JSON 檔。',false,true);}
    finally{$('#import-file').value='';}
  }
  function closeMenu(){ $('#data-menu').hidden=true;$('#menu-button').setAttribute('aria-expanded','false');}
  $('#menu-button').addEventListener('click',()=>{const hidden=!$('#data-menu').hidden;$('#data-menu').hidden=hidden;$('#menu-button').setAttribute('aria-expanded',String(!hidden));if(!hidden)$('#export-button').focus();});
  document.addEventListener('click',e=>{if(!e.target.closest('.header-tools'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#data-menu').hidden){closeMenu();$('#menu-button').focus();}});
  $('#export-button').addEventListener('click',()=>{closeMenu();exportBackup();});
  $('#import-button').addEventListener('click',()=>{closeMenu();$('#import-file').click();});
  $('#import-file').addEventListener('change',e=>readImport(e.target.files[0]));
  $('#search-toggle').addEventListener('click',()=>{searchExpanded=!searchExpanded;$('#toolbar').classList.toggle('expanded',searchExpanded);$('#search-toggle').setAttribute('aria-expanded',String(searchExpanded));if(searchExpanded)$('#search').focus();});
  $('#search').addEventListener('input',e=>{query=e.target.value;$('#search-toggle').classList.toggle('active-filter',Boolean(query||onlyDue||showArchived));updateURL();renderList();});
  $('#due-filter').addEventListener('click',()=>{if(view==='gear')showArchived=!showArchived;else onlyDue=!onlyDue;updateURL();render();$('#due-filter').focus();});
  $$('.main-nav a').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();goView(a.dataset.view);}));
  $('#main-action').addEventListener('click',()=>view==='gear'?openGear():openBorrow());
  $('#workspace').addEventListener('input',e=>{if(e.target.id==='first-borrower'||e.target.id==='first-gear')captureFirstBorrower();});
  $('#workspace').addEventListener('compositionstart',()=>{composing=true;});
  $('#workspace').addEventListener('compositionend',()=>{composing=false;});
  $('#workspace').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault();});
  $('#workspace').addEventListener('submit',e=>{
    if(e.target.id!=='first-loan-form')return;
    e.preventDefault();if(composing||!captureFirstBorrower())return;
    openBorrow();requestAnimationFrame(()=>{const next=draft.pendingName?$('#borrowed-at'):$('#new-gear-name')||$('input[name="loan-gear"]:not(:disabled)');if(next?.getClientRects().length)next.focus();});
  });
  $('#editor').addEventListener('cancel',e=>{e.preventDefault();requestClose();});
  $('#editor').addEventListener('compositionstart',()=>{composing=true;});
  $('#editor').addEventListener('compositionend',()=>{composing=false;});
  $('#editor').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault();
    if(e.key==='Tab'){
      const controls=[...$('#editor').querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
      const first=controls[0],last=controls.at(-1);
      if(e.target.matches('input[type="date"]')){const index=controls.indexOf(e.target);e.preventDefault();controls[(index+(e.shiftKey?-1:1)+controls.length)%controls.length]?.focus();return;}
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  });
  $('#editor').addEventListener('input',()=>{if(modalMode==='borrow'){captureDraft();saveDraft();}});
  $('#editor').addEventListener('change',e=>{if(modalMode==='return')updateReturnCount();if(modalMode==='borrow'){captureDraft();if(e.target.id==='borrowed-at')$('#due-at').min=draft.borrowedAt;saveDraft();}});
  $('#editor').addEventListener('submit',e=>{e.preventDefault();if(composing)return;if(e.target.id==='loan-form')submitLoan();if(e.target.id==='return-form')submitReturn();if(e.target.id==='gear-form')submitGear();});
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b)return;
    const action=b.dataset.action,id=b.dataset.id;
    if(action==='expand-choice'){const expanded=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(expanded));b.setAttribute('aria-label',expanded?'收起器材名稱':'展開器材名稱');b.textContent=expanded?'⌃':'⌄';b.closest('.gear-choice').classList.toggle('expanded',expanded);}
    if(action==='close-dialog')requestClose();
    if(action==='detail')openDetail(id);
    if(action==='return')openReturn(id);
    if(action==='select-return-all'){const choices=$$('input[name="return-gear"]'),select=choices.some(x=>!x.checked);choices.forEach(x=>x.checked=select);updateReturnCount();}
    if(action==='edit-loan')openBorrow({loanId:id});
    if(action==='edit-gear')openGear(id);
    if(action==='lend-gear')openBorrow({gearId:id});
    if(action==='archive-gear')archiveGear(id,true);
    if(action==='restore-gear')archiveGear(id,false);
    if(action==='show-add-gear'){captureDraft();draft.addOpen=true;saveDraft();renderBorrow();requestAnimationFrame(()=>$('#new-gear-name')?.focus());}
    if(action==='add-draft-gear')addDraftGear();
    if(action==='discard-draft'){clearDraft();closeModal();render();showFeedback('已放棄這份草稿');}
    if(action==='dismiss-feedback'){$('#feedback').hidden=true;focusMainAction();}
    if(action==='clear-filter'){query='';onlyDue=false;showArchived=false;updateURL();render();$('#search').focus();}
    if(action==='undo'&&lastUndo){const restored=copy(lastUndo);if(saveData(restored,{undo:false})){lastUndo=null;render();showFeedback('已復原上一個變更');focusMainAction();}}
    if(action==='confirm-import'&&importData){if(saveData(copy(importData))){clearDraft();query='';onlyDue=false;showArchived=false;updateURL();finish('已匯入 '+importData.gear.length+' 件器材與 '+importData.loans.length+' 筆借用');importData=null;}}
  });
  window.addEventListener('popstate',()=>{parseURL();render();});
  if(draft&&!hasDraftChanges(draft))clearDraft();
  parseURL();render();if(readError)showFeedback(readError,false,true);
  if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
