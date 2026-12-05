from pathlib import Path
import shutil
ROOT=Path('/home/nvidia/ping/productive-ui')
PUB=ROOT/'docs/reviews/v08/ordinary-cold-22-followup'
BASE=ROOT/'docs/studies/plain-brief-gear/refinement-6/app'
common_css="""
/* Refinement 6: the lending record supplies the visual structure. */
.main{padding-top:28px}
.page-heading{margin-bottom:22px}
.ledger-head{background:var(--accent);color:var(--surface);padding-block:12px;font-size:.8125rem;border-radius:8px 8px 0 0}
.ledger{border-top:0}
.loan-row{background:var(--surface);padding-inline:16px}
.ledger-head>:first-child{padding-left:78px}
.gear-art{background:var(--selected);box-shadow:none;border-radius:8px}
.gear-art svg{filter:none}
.empty.ledger-empty{min-height:0;display:block;padding:0;text-align:left;border:0;background:transparent;border-radius:0}
.empty-ledger-head{display:grid;grid-template-columns:minmax(0,1fr) 1fr 1fr;gap:24px;background:var(--accent);color:var(--surface);border-radius:8px 8px 0 0;padding:13px 24px;font-size:.875rem}
.empty-ledger-body{padding:32px 24px;border-bottom:1px solid var(--line);background:var(--surface)}
.empty.ledger-empty h2{font-size:1.375rem;margin:0;font-weight:580}
.empty.compact-empty{min-height:0;padding:30px 24px;text-align:left;align-items:flex-start;border-radius:8px;background:var(--surface)}
.empty.compact-empty h2{margin:0}
.empty.compact-empty p{margin-top:8px}
.first-loan{max-width:760px;background:var(--surface);border-top:4px solid var(--accent);padding:28px 30px 30px;border-bottom:1px solid var(--line)}
.first-loan label{display:block;font-size:1.125rem;line-height:1.5;font-weight:620;margin-bottom:14px}
.first-loan-entry{display:flex;align-items:stretch;gap:12px}
.first-loan input{min-width:0;flex:1;font:inherit;font-size:1rem;line-height:1.5;padding:14px 15px;border:1px solid var(--control);border-radius:7px;background:var(--surface)}
.first-loan button{flex:none;white-space:normal}
.first-loan input::placeholder{color:var(--muted)}
.return-borrower{grid-column:1/-1;min-width:0;margin:0}
.return-borrower summary{cursor:pointer;display:flex;align-items:baseline;gap:10px;list-style:none;min-height:44px;padding:8px 0;border-bottom:1px solid var(--line)}
.return-borrower summary::-webkit-details-marker{display:none}
.return-borrower summary::after{content:'⌄';flex:none;color:var(--accent)}
.return-borrower[open] summary::after{content:'⌃'}
.return-borrower-label{font-size:.875rem;line-height:1.5;color:var(--muted);flex:none}
.return-borrower-name{font-size:1rem;line-height:1.5;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:580}
.return-borrower[open] .return-borrower-name{white-space:normal;overflow:visible;overflow-wrap:anywhere}
.return-body{row-gap:16px}
dialog[data-mode="return"] .dialog-actions{flex-wrap:nowrap}
dialog[data-mode="return"] .dialog-footer .button{width:100%}
@media(max-width:720px){
 .main{padding-top:22px}
 .loan-row{padding-inline:14px}
 .ledger{border-top:3px solid var(--accent);border-radius:6px 6px 0 0}
 .empty-ledger-head{gap:12px;padding:12px 18px}
 .empty-ledger-body{padding:26px 18px}
 .first-loan{padding:24px 20px}
 .first-loan-entry{flex-direction:column}
 .first-loan input{width:100%;flex:none}
 .first-loan button{align-self:flex-start;min-height:48px}
}
@media(max-width:480px){
 dialog[data-mode="return"] .dialog-header{padding-block:14px}
 dialog[data-mode="return"] .dialog-footer{padding-top:12px;padding-bottom:max(14px,env(safe-area-inset-bottom))}
 .return-borrower summary{gap:8px}
}
"""
for route in ['ledger','entry']:
 dest=PUB/'previews'/('G-'+route)/'app'
 shutil.copytree(BASE,dest)
 js=(dest/'app.js').read_text()
 start=js.index('  function emptyState(type) {')
 end=js.index('  function lastReturn',start)
 if route=='ledger':
  empty="""  function emptyState(type) {
    if(type==='filtered')return '<div class="empty filtered"><h2>沒有符合的紀錄</h2><p>'+(query?'「'+esc(query)+'」沒有搜尋結果。':view==='gear'?'目前沒有封存的器材。':'目前沒有已到期的借用。')+'</p><button class="link-button" data-action="clear-filter">顯示全部</button></div>';
    if(type==='loans')return '<div class="empty ledger-empty"><div class="empty-ledger-head" aria-hidden="true"><span>借出器材</span><span>借用人</span><span>預計歸還</span></div><div class="empty-ledger-body"><h2>'+(data.loans.length?'器材都回來了':'還沒有借出的器材')+'</h2></div></div>';
    return '<div class="empty compact-empty"><h2>'+(type==='gear'?'還沒有器材':'還沒有借用紀錄')+'</h2></div>';
  }
"""
 else:
  empty="""  function emptyState(type) {
    if(type==='filtered')return '<div class="empty filtered"><h2>沒有符合的紀錄</h2><p>'+(query?'「'+esc(query)+'」沒有搜尋結果。':view==='gear'?'目前沒有封存的器材。':'目前沒有已到期的借用。')+'</p><button class="link-button" data-action="clear-filter">顯示全部</button></div>';
    if(type==='loans'&&!data.loans.length)return '<form id="first-loan-form" class="first-loan"><label for="first-borrower">借給誰</label><div class="first-loan-entry"><input id="first-borrower" name="borrower" required autocomplete="off" placeholder="姓名或團隊名稱" value="'+esc(retainedDraft?.borrower||'')+'"><button class="button primary" type="submit">'+(retainedDraft?.gearIds?.length?'繼續填寫':'選擇器材 →')+'</button></div></form>';
    return '<div class="empty compact-empty"><h2>'+(type==='loans'?'器材都回來了':type==='gear'?'還沒有器材':'還沒有借用紀錄')+'</h2></div>';
  }
  function captureFirstBorrower() {
    if(!draft)draft={loanId:null,borrower:'',borrowedAt:today(),dueAt:'',note:'',gearIds:[],newGear:[],pendingName:'',pendingKind:'camera'};
    draft.borrower=$('#first-borrower').value;
    return saveDraft();
  }
"""
 js=js[:start]+empty+js[end:]
 js=js.replace("const html=heading('記錄歸還',l.borrower)+'<form", "const html=heading('記錄歸還')+'<form")
 js=js.replace('<div class="dialog-body return-body"><div class="return-work">','<div class="dialog-body return-body"><details class="return-borrower"><summary aria-label="展開或收起完整借用人"><span class="return-borrower-label">借用人</span><span class="return-borrower-name>PLACEHOLDER')
 js=js.replace('<span class="return-borrower-name>PLACEHOLDER','<span class="return-borrower-name">'+ "'+esc(l.borrower)+'" +'</span></summary></details><div class="return-work">')
 js=js.replace('<div class="dialog-actions"><button type="button" class="button quiet" data-action="close-dialog">取消</button><button id="confirm-return"','<div class="dialog-actions"><button id="confirm-return"')
 if route=='entry':
  js=js.replace("$('#page-title').textContent=({loans:'器材在誰手上？',gear:'我的器材',history:'借用紀錄'}[view]);","$('#page-title').textContent=({loans:data.loans.length?'器材在誰手上？':'記下第一筆借出',gear:'我的器材',history:'借用紀錄'}[view]);")
  js=js.replace("    renderList();\n    $('#search-toggle')","    renderList();updateMainAction();\n    $('#search-toggle')",1)
  js=js.replace("  function render() {","  function render() {",1)
  mark="    $('#main-action').innerHTML=view==='gear'?'<span aria-hidden=\"true\">＋</span> 新增器材':retainedDraft?'繼續填寫':'<span aria-hidden=\"true\">＋</span> 新增借出';"
  js=js.replace(mark,mark+"""
    const starter=$('#first-loan-form');
    $('#main-action').hidden=Boolean(starter);
    if(starter){
      const input=$('#first-borrower');
      if(document.activeElement!==input)input.value=retainedDraft?.borrower||'';
      starter.querySelector('button').textContent=retainedDraft?.gearIds?.length?'繼續填寫':'選擇器材 →';
    }""")
  marker="  $('#editor').addEventListener('cancel'"
  handlers="""  $('#workspace').addEventListener('input',e=>{if(e.target.id==='first-borrower')captureFirstBorrower();});
  $('#workspace').addEventListener('compositionstart',()=>{composing=true;});
  $('#workspace').addEventListener('compositionend',()=>{composing=false;});
  $('#workspace').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault();});
  $('#workspace').addEventListener('submit',e=>{
    if(e.target.id!=='first-loan-form')return;
    e.preventDefault();if(composing||!captureFirstBorrower())return;
    openBorrow();requestAnimationFrame(()=>{const next=$('#new-gear-name')||$('input[name="loan-gear"]:not(:disabled)');if(next?.getClientRects().length)next.focus();});
  });
"""
  js=js.replace(marker,handlers+marker)
 (dest/'app.js').write_text(js)
 (dest/'styles.css').write_text((dest/'styles.css').read_text()+common_css)
 (dest/'sw.js').write_text((dest/'sw.js').read_text().replace("jieguang-gear-refinement-5","jieguang-G6-preview-"+route))
print('Two working G directions created: ledger and entry.')
