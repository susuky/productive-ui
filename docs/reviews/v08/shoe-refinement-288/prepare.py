from pathlib import Path
import difflib,json,subprocess
p=D288/'source/app.js';p.chmod(0o644);s=p.read_text();before=s
s=s.replace("function render(){renderList();renderDetail();}","function render(){document.body.classList.toggle('workspace-empty',workspace.records.length===0);renderList();renderDetail();}")
old="if(b.dataset.filter){updateView({filter:b.dataset.filter,selected:null});render();return;}"
new="if(b.dataset.filter){const key=b.dataset.filter;updateView({filter:key,selected:null});render();document.querySelector('[data-filter=\"'+key+'\"]')?.focus({preventScroll:true});return;}"
assert s.count(old)==1;s=s.replace(old,new)
old="  if(!r){$('#detail').innerHTML="
# Source uses one leading space; replace the complete empty-detail statement.
lines=s.splitlines(True)
for i,line in enumerate(lines):
 if "if(!r){$('#detail').innerHTML=" in line:
  lines[i]=""" if(!r){
  if(!workspace.records.length){const draft=pending('new'),data=draft?.data;$('#detail').innerHTML='<section class="intake-start" aria-labelledby="intake-start-title"><span class="ticket-no">#'+String(workspace.nextNumber).padStart(3,'0')+'</span><h1 id="intake-start-title">'+(draft?'繼續這張接件單':'接下今天的第一雙鞋')+'</h1><p>'+(draft?esc([data?.customer,data?.shoe].filter(Boolean).join(' · ')||'尚未完成的接件資料'): '記下鞋況、原始照片與約定時間。')+'</p><button class="primary" data-action="'+(draft?'resume-new':'new')+'">'+(draft?'繼續接件':'＋ 接件')+'</button></section>';}
  else $('#detail').innerHTML='<div class="empty"><span class="empty-mark" aria-hidden="true">履</span><h2>維修單</h2><p>選取左側維修單，查看鞋況與下一步。</p></div>';
  return;
 }
"""
  break
else:raise AssertionError('empty source absent')
s=''.join(lines)
needle=" const undo=undoIndex>=0?"
a=s.index(needle);b=s.index('\n',a)
progress="""
 const ordered=workspace.records.slice().sort((a,b)=>(a.pickup||'9999').localeCompare(b.pickup||'9999')||a.number-b.number),current=ordered.findIndex(x=>x.id===r.id);
 const pager=ordered.length>1?'<nav class="ticket-pager" aria-label="切換維修單">'+[-1,1].map(step=>{const next=ordered[current+step];return '<button class="quiet" '+(next?'data-select="'+next.id+'" aria-label="'+(step<0?'上一張':'下一張')+'維修單：'+esc(next.customer)+'" title="'+esc(next.customer)+'"':'disabled aria-label="'+(step<0?'已是第一張':'已是最後一張')+'"')+'>'+(step<0?'←':'→')+'</button>';}).join('')+'</nav>':'';
 const progress='<div class="stage-actions"><div id="record-error" role="status"></div>'+(action?'<button class="primary" data-next="'+action[1]+'">'+action[0]+'</button>':'<strong>已交還客人 · '+stamp(r.collectedAt)+'</strong>')+undo+'<span class="stage-note">'+({repair:'',ready:'修妥 '+stamp(r.finishedAt),notified:'通知 '+stamp(r.notifiedAt),collected:''}[r.stage])+'</span></div>';
"""
s=s[:b]+progress+s[b:]
old="<div class=\"ticket-tools\"><button class=\"quiet "
new="<div class=\"ticket-tools\">'+pager+'<button class=\"quiet "
assert s.count(old)==1;s=s.replace(old,new)
lines=s.splitlines(True)
for i,line in enumerate(lines):
 if line.lstrip().startswith("'<div id=\"record-error\""):
  lines[i]=" '</div>'+\n";break
else:raise AssertionError('old stage actions absent')
s=''.join(lines)
old="}).join('')+'</ul></article>';"
new="}).join('')+'</ul>'+progress+'</article>';"
assert s.count(old)==1;s=s.replace(old,new)
old=" if(b.dataset.record){select(b.dataset.record);return;}"
new=old+"\n if(b.dataset.select){const record=workspace.records.find(r=>r.id===b.dataset.select);if(record){updateView({selected:record.id,filter:record.stage,query:''});$('#search').value='';render();$('.work-ticket')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}return;}"
assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s)
css=D288/'source/styles.css';css.chmod(0o644)
css.write_text(css.read_text()+'''\n/* The empty workspace has one working entry; controls follow the current ticket. */
.brand-mark{flex-shrink:0;inline-size:1.7em;block-size:1.9em;min-inline-size:38px;min-block-size:42px;line-height:1.15}
body.workspace-empty main{display:block;max-width:58rem;padding:40px 28px}
body.workspace-empty .queue,body.workspace-empty #new-button{display:none}
body.workspace-empty .detail{display:block;border:0;padding:0;min-height:0}
.intake-start{background:var(--paper);border-top:5px solid var(--ochre);padding:clamp(24px,5vw,56px);box-shadow:0 1px 3px #26332d0d}
.intake-start h1{font-family:serif;font-size:clamp(1.75rem,3vw,2.4rem);line-height:1.45;max-width:18ch;margin:18px 0 12px;overflow-wrap:anywhere}
.intake-start p{color:var(--muted);margin:0 0 28px;max-width:42ch;overflow-wrap:anywhere}
.ticket-pager{display:flex;gap:2px}
.ticket-pager button{width:44px;min-height:44px;padding:6px}
.ticket-pager button:disabled{cursor:default;opacity:.35}
.ticket-header .ticket-tools{flex-shrink:1;justify-content:flex-end}
.work-ticket>.stage-actions{position:sticky;bottom:0;z-index:5;background:var(--paper);border-top:1px solid var(--line);padding:12px 0;margin-top:22px;box-shadow:0 -8px 0 var(--paper)}
.stage-actions #record-error:empty{display:none}
.stage-actions #record-error:not(:empty){flex:1 1 100%}
.work-ticket>.stage-actions .primary{max-width:100%;white-space:normal}
@media(max-width:760px){
 .brand-mark{inline-size:1.55em;block-size:1.85em;min-inline-size:30px;min-block-size:36px}
 body.workspace-empty main{padding:24px 16px}
 .ticket-header{flex-wrap:wrap}
 .ticket-header .ticket-tools{gap:2px;flex-wrap:wrap;margin-left:auto}
 .ticket-pager{gap:0}
 .work-ticket>.stage-actions{padding:10px 0;margin-top:18px}
}
@media(max-width:360px){body.workspace-empty main{padding:20px 12px}.intake-start{padding:24px 18px}}
''')
sw=D288/'source/sw.js';sw.chmod(0o644);sw.write_text(sw.read_text().replace('shoe-refinement-281','shoe-refinement-288').replace('shoebench-281','shoebench-288'))
patch=''
changed=[]
for p in sorted((D288/'source').iterdir()):
 old=(D288/'before-source'/p.name).read_text();new=p.read_text()
 if old!=new:
  changed.append(p.name);patch+=''.join(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='a/'+p.name,tofile='b/'+p.name))
(D288/'source.patch').write_text(patch)
print(json.dumps({'changed':changed,'syntax':subprocess.run([NODE,'--check',str(D288/'source/app.js')],capture_output=True,text=True).returncode}))
