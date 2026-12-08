from pathlib import Path
import re,shutil
root=Path('docs/reviews/v08/cue-shoe-refinement-310/cue')
p=root/'source/app.js'
s=p.read_text()
s=s.replace("function focusSelector(selector){requestAnimationFrame(()=>document.querySelector(selector)?.focus())}","function focusSelector(selector){document.querySelector(selector)?.focus()}")
a=s.index('function taskRow(');b=s.index('function renderWork()',a)
s=s[:a]+'''function taskRow(s,t){
 const draft=!!state.drafts[s.id+':'+t.id],label=(draft?'繼續修改：':'編輯：')+t.title;
 const pencil='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l5-1L20 8a2 2 0 0 0-5-5L4 14z"/></svg>';
 return '<article class="cue '+(t.done?'done ':'')+(t.critical?'is-critical':'')+'"><time>'+esc(t.time)+'</time><label class="check"><span class="sr">'+(t.done?'撤回完成 ':'完成 ')+esc(t.title)+'</span><input type="checkbox" data-toggle="'+t.id+'" '+(t.done?'checked':'')+'></label><details class="cue-detail"><summary><div class="cue-title"><h3>'+esc(t.title)+'</h3></div><div class="owner"><span class="team">'+esc(t.team)+'</span><strong>'+esc(t.owner||'待指派')+'</strong>'+(t.critical?'<span class="critical">上台前</span>':'')+'</div></summary><p class="notes">'+esc(t.notes)+'</p></details><button class="edit-task icon-action" data-edit-task="'+t.id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'+pencil+(draft?'<span class="draft-dot" aria-hidden="true"></span>':'')+'</button></article>';
}
function taskList(s,tasks){
 if(!document.body.classList.contains('board'))return tasks.map(t=>taskRow(s,t)).join('');
 return ['舞台','影音','前台',...new Set(tasks.map(t=>t.team).filter(t=>!['舞台','影音','前台'].includes(t)))].map(team=>{
  const group=tasks.filter(t=>t.team===team);return group.length?'<section class="cue-lane"><h3 class="lane-name">'+esc(team)+' <span>'+group.length+'</span></h3>'+group.map(t=>taskRow(s,t)).join('')+'</section>':'';
 }).join('');
}
''' +s[b:]
s=s.replace("'<section class=\"empty-stage\"><h2>'","'<section class=\"empty-stage\"><div class=\"empty-stage-inner\"><h2>'")
s=s.replace("+'</button></section>';","+'</button></div></section>';")
s=s.replace("const undoLabel=undoTask?", "const completed=s.tasks.length-pending.length;\n const undoLabel=undoTask?")
s=s.replace("+'<small>SHOW DAY</small></div></header>'+", "+'<small>SHOW DAY</small></div></header>'+") # unchanged baseline marker
oldstart=s.index(" '<header class=\"show-top\">")
oldend=s.index(" '<section class=\"work-toolbar\"",oldstart)
s=s[:oldstart]+''' '<header class="show-top"><div class="show-heading"><div class="show-kicker"><button class="mobile-back" id="back">← 場次</button><time class="eyebrow" datetime="'+esc(s.date)+'">'+esc(date(s.date))+'</time><span class="show-progress" aria-label="'+completed+' 項完成，共 '+s.tasks.length+' 項"><b>'+completed+'</b> / '+s.tasks.length+'</span><button id="edit-show" class="icon-action" aria-label="'+(state.drafts[s.id]?'繼續修改場次':'編輯場次')+'" title="'+(state.drafts[s.id]?'繼續修改場次':'編輯場次')+'">'+pencil+(state.drafts[s.id]?'<span class="draft-dot" aria-hidden="true"></span>':'')+'</button></div><h2>'+esc(s.title)+'</h2><div class="context-row"><div class="meta"><span>開門 <b>'+esc(s.doors||'待定')+'</b></span><span>演出 <b>'+esc(s.start||'待定')+'</b></span><span>場務 <b>'+esc(s.lead||'待指派')+'</b></span></div><details class="show-note"><summary>交代</summary><div class="show-note-body"><p>'+esc(s.notes)+'</p></div></details></div></div><div class="progress-rule" aria-hidden="true"><span style="width:'+(s.tasks.length?completed/s.tasks.length*100:0)+'%"></span></div></header>'+
''' +s[oldend:]
s=s.replace("visibleTasks.map(t=>taskRow(s,t)).join('')","taskList(s,visibleTasks)")
s=s.replace("navigator.serviceWorker?.register('./sw.js?release=r295')","navigator.serviceWorker?.register('./sw.js?release=r310')")
p.write_text(s)
sw=root/'source/sw.js';sw.write_text(sw.read_text().replace('cue-desk-r303-','cue-desk-r310-'))
print('updated Cue behavior and structure',len(s))
