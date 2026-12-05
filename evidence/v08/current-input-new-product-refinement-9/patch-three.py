from pathlib import Path
a=Path('docs/studies/current-input/new-product/refinement-9/app')
s=(a/'app.js').read_text()
helper="""function comparableValues(values){
 const v={};
 for(const key of ['bean','origin','roaster','roast','process','method','date','notes','duration','grind','recipe'])v[key]=String(values[key]??'').trim();
 for(const key of ['dose','water','temperature'])v[key]=values[key]===''||values[key]==null?'':Number(values[key]);
 v.rating=Number(values.rating)||0;v.favorite=Boolean(values.favorite);v.flavors=[...(values.flavors||[])];return v;
}
function hasDraftChanges(session,values){
 const source=session.mode==='edit'?notes.find(n=>n.id===session.sourceId):null;
 const base=comparableValues(source||blankValues()),next=comparableValues(values);
 return Object.keys(base).some(key=>key==='flavors'?base.flavors.length!==next.flavors.length||base.flavors.some(value=>!next.flavors.includes(value)):base[key]!==next[key]);
}
"""
s=s.replace('function updateDraftButton(){',helper+'function updateDraftButton(){',1)
s=s.replace(" if(!formSession)return;\n drafts.last=formSession.key;drafts.items[formSession.key]={...formSession,values:currentValues()};"," if(!formSession)return;\n const values=currentValues();\n if(!hasDraftChanges(formSession,values)){clearCurrentDraft();return true;}\n drafts.last=formSession.key;drafts.items[formSession.key]={...formSession,values};",1)
s=s.replace(" if(keep&&formSession){const v=currentValues();if(v.bean||v.notes||v.flavors.length||formSession.mode!=='new'){if(!rememberDraft())return;}else clearCurrentDraft();}"," if(keep&&formSession&&!rememberDraft())return;",1)
s=s.replace('readLocation();render();\nif(', """// Retire unchanged drafts retained by earlier versions; keep every authored change.
for(const [key,saved] of Object.entries(drafts.items))if(!hasDraftChanges(saved,saved.values))delete drafts.items[key];
if(!drafts.items[drafts.last])drafts.last=Object.keys(drafts.items).at(-1)||null;
try{writeDrafts();}catch{}
readLocation();render();
if(""",1)
(a/'app.js').write_text(s)
h=(a/'index.html').read_text()
h=h.replace('<div class="form-grid"><label class="field">產地<input name="origin" maxlength="80" placeholder="例：衣索比亞"></label><label class="field">烘豆店<input name="roaster" maxlength="100" placeholder="在哪裡買的豆子？"></label></div>','<div class="form-grid bean-provenance"><label class="field">產地<textarea class="short-text" name="origin" maxlength="80" rows="1" placeholder="例：衣索比亞"></textarea></label><label class="field">烘豆店<textarea class="short-text" name="roaster" maxlength="100" rows="1" placeholder="在哪裡買的豆子？"></textarea></label></div>')
(a/'index.html').write_text(h)
with (a/'styles.css').open('a') as f:f.write("""
/* Keep the existing flavor action horizontal and let authored bean names wrap. */
.custom-flavor input{min-width:0;flex:1 1 0}
.custom-flavor .text-button{flex:0 0 auto;white-space:nowrap;min-width:max-content}
.form-grid.bean-provenance{grid-template-columns:repeat(auto-fit,minmax(min(100%,14em),1fr))}
.field textarea.short-text{field-sizing:content;min-height:2.9em;resize:vertical;overflow-wrap:anywhere}
""")
p=Path('docs/studies/plain-brief-pottery/refinement-4/app')
s=(p/'app.js').read_text()
s=s.replace("'<td class=", "'<td class=",1) if False else s
s=s.replace('<td class="cell-note">\'+esc(p.note)+\'</td>','<td class="cell-note">\'+(p.note?\'<span class="note-preview">\'+esc(p.note)+\'</span>\':\'\')+\'</td>',1)
assert 'note-preview' in s
(p/'app.js').write_text(s)
with (p/'styles.css').open('a') as f:f.write("""
/* Full notes remain in the existing registration editor; the roster shows a readable preview. */
.roster td{vertical-align:top}
.roster .note-preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;white-space:pre-wrap}
""")
g=Path('docs/studies/plain-brief-gear/refinement-3/app')
s=(g/'app.js').read_text()
s=s.replace("  let view='loans'", "  let retainedDraft=draft;\n  let view='loans'",1)
s=s.replace(":draft?'繼續填寫'",":retainedDraft?'繼續填寫'",1)
start=s.index('  function saveDraft() {')
end=s.index('  function heading(',start)
s=s[:start]+"""  function hasDraftChanges(value) {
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
""" + s[end:]
s=s.replace("  function requestClose() {if(modalMode==='borrow'){captureDraft();saveDraft();}closeModal();}","  function requestClose() {if(modalMode==='borrow'){captureDraft();if(!saveDraft())return;draft=retainedDraft?copy(retainedDraft):null;}closeModal();}",1)
s=s.replace("  parseURL();render();if(readError)", "  if(draft&&!hasDraftChanges(draft))clearDraft();\n  parseURL();render();if(readError)",1)
(g/'app.js').write_text(s)
with (g/'styles.css').open('a') as f:f.write("""
/* The existing record title is an action, distinct from the adjacent borrower text. */
.object-link .gear-name{color:#355d40;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em;text-decoration-color:#82977f}
.object-link:hover .gear-name,.object-link:focus-visible .gear-name{text-decoration-thickness:2px;text-decoration-color:currentColor}
""")
# Each copied app has its own scoped worker; update only its cache name.
for app in [a,g]:
 p=app/'sw.js';t=p.read_text();t=t.replace('refinement-8','refinement-9').replace('refinement-2','refinement-3');p.write_text(t)
print('A9/P4/G3 patches written')
