from pathlib import Path
import json,shutil
P=Path('/home/nvidia/ping/productive-ui/docs/studies/frame-studio')
E=Path('/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-201')
D=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/novice-builder-201')
if (E/'watch-audit.json').exists():shutil.copyfile(E/'watch-audit.json',E/'first-audit.json')
p=P/'app.js';s=p.read_text()
def replace(old,new):
 global s
 if s.count(old)!=1:raise ValueError('Expected one source occurrence: '+old[:100]+' ; got '+str(s.count(old)))
 s=s.replace(old,new)
replace('photoOriginal=null;','photoOriginal=null,listScroll=0;')
replace("function selectJob(id){routeTo(id);$('#title')?.focus({preventScroll:true});}","function selectJob(id){if(!document.body.classList.contains('detail-view'))listScroll=window.scrollY;routeTo(id);$('#detail-pane')?.focus({preventScroll:true});}")
replace("+'\" aria-label=\"'+escapeHTML((r.title||'未命名作品')+'，'+(r.customer||'未填客人')+'，'+STATUSES[r.status])+'\"'","+'\"'") if False else None
# Native button text contains the complete visible record; no overriding shortened name.
old="""+'" aria-label="'+escapeHTML((r.title||'未命名作品')+'，'+(r.customer||'未填客人')+'，'+STATUSES[r.status])+'">"""
replace(old,"""+'">""")
s=s.replace('<h3>','<h2>').replace('</h3>','</h2>')
replace('<input id="title" name="title" required placeholder="例如：山霧之間" autocomplete="off">','<textarea id="title" name="title" rows="1" required placeholder="例如：山霧之間" autocomplete="off"></textarea>')
replace('</label><div class="identity-fields">','</label><details class="identity" '+"""'+(!r.customer?'open':'')+'""" + '><summary><span id="identity-summary">'+"""'+escapeHTML(r.customer||'客人與交件資料')+'""" + '</span><span id="identity-date">'+"""'+(r.due?r.due.slice(5).replace('-','/')+' 交件':'')+'""" + '</span><span aria-hidden="true">⌄</span></summary><div class="identity-fields">')
replace('</select></label></div><div class="art-and-quote">','</select></label></div></details><div class="art-and-quote">')
old='<div class="materials"><label>框材<select id="frame" name="frame"><option value="wood">木框</option><option value="aluminum">鋁框</option></select></label><label>玻璃<select id="glass" name="glass"><option value="standard">一般玻璃</option><option value="low">低反光玻璃</option></select></label></div><div id="estimate-lines" class="estimate-lines"></div>'
new='<input id="frame" name="frame" type="hidden"><input id="glass" name="glass" type="hidden"><fieldset class="materials"><legend>框材與玻璃</legend><div id="material-options" class="material-options"></div></fieldset><details class="breakdown"><summary>計價明細</summary><div id="estimate-lines" class="estimate-lines"></div></details>'
replace(old,new)
replace("+'</span></strong></div></section></div><details class=\"notes\" '", "+'</span></strong></div><div id=\"price-change\" class=\"price-change\"></div></section></div><details class=\"notes\" '")
replace("updateEstimate();$('#back-list').onclick", "fitTitle();updateEstimate();$('#material-options').onclick=e=>{const b=e.target.closest('[data-material]');if(!b)return;const [frame,glass]=b.dataset.material.split(':');$('#frame').value=frame;$('#glass').value=glass;capture();active.sample=false;queueDraft();updateEstimate();$('#material-options [data-material=\"'+b.dataset.material+'\"]').focus({preventScroll:true});};$('#back-list').onclick")
replace("routeTo(null);const row=$('[data-id=\"'+r.id+'\"]');row?.focus({preventScroll:true});", "routeTo(null);requestAnimationFrame(()=>window.scrollTo(0,listScroll));const row=$('[data-id=\"'+r.id+'\"]');row?.focus({preventScroll:true});")
replace("function capture(){","function fitTitle(){const el=$('#title');if(!el)return;el.style.height='auto';el.style.height=el.scrollHeight+'px';}\naddEventListener('resize',fitTitle);\nfunction capture(){")
replace("capture();active.sample=false;queueDraft();updateEstimate();$('#form-error').hidden=true;", "capture();active.sample=false;queueDraft();updateEstimate();fitTitle();$('#identity-summary').textContent=active.customer||'客人與交件資料';$('#identity-date').textContent=active.due?active.due.slice(5).replace('-','/')+' 交件':'';$('#form-error').hidden=true;")
replace("function updateEstimate(){const e=estimate(active);","function updateEstimate(){const e=estimate(active);const choices=[];for(const frame of Object.keys(FRAME))for(const glass of Object.keys(GLASS)){const price=estimate({...active,frame,glass});const chosen=active.frame===frame&&active.glass===glass;choices.push('<button type=\"button\" class=\"material-choice\" data-material=\"'+frame+':'+glass+'\" aria-pressed=\"'+chosen+'\"><span>'+FRAME[frame].name+' · '+(glass==='standard'?'一般玻璃':'低反光')+'</span><strong>'+(price?'NT$ '+money(price.total):'填入尺寸')+'</strong>'+(chosen?'<i aria-hidden=\"true\">✓</i>':'')+'</button>');}$('#material-options').innerHTML=choices.join('');const previous=records.find(r=>r.id===active.id),baseline=previous&&estimate(previous);$('#price-change').textContent=e&&baseline&&e.total!==baseline.total?'已存報價 NT$ '+money(baseline.total)+' → '+(e.total>baseline.total?'增加':'減少')+' NT$ '+money(Math.abs(e.total-baseline.total)):'';")
replace("feedback('已儲存在本機');$('#save-job').disabled=false;", "feedback('已儲存在本機');updateEstimate();$('#save-job').disabled=false;")
p.write_text(s)
p=P/'index.html';s=p.read_text().replace('aria-label="留白，返回案件"','aria-label="留白 裱框工作台，返回案件"').replace('aria-label="搜尋作品、客人或案件編號"','aria-label="搜尋作品、客人或編號"').replace('class="detail-pane" aria-label','class="detail-pane" tabindex="-1" aria-label');p.write_text(s)
p=P/'style.css';s=p.read_text().replace('--muted:#627064','--muted:#52604f').replace('color:#6d756b','color:#56614f').replace('.record h3','.record h2').replace('.title-field input','.title-field textarea')
s+='''
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.detail-pane:focus{outline:none}
.title-field textarea{display:block;min-height:0;resize:none;overflow:hidden;line-height:1.4}
.identity{margin:.65rem 0 1.2rem;border-bottom:1px solid var(--line)}
.identity summary{list-style:none;display:flex;align-items:center;gap:.65rem;padding:.6rem 0;cursor:pointer;min-height:44px;font-size:.875rem}
.identity summary::-webkit-details-marker{display:none}
.identity summary #identity-summary{flex:1;min-width:0;overflow-wrap:anywhere}
.identity summary #identity-date{font-variant-numeric:tabular-nums;color:var(--muted)}
.identity[open] summary{font-weight:600}
.identity .identity-fields{margin:.5rem 0 1rem}
.materials{display:block;margin:1rem 0 0;padding:0;border:0;min-width:0}
.materials legend{font-size:.875rem;padding:0;margin-bottom:.35rem}
.material-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14ch),1fr));gap:.5rem;font-size:.875rem}
.material-choice{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:.3rem;padding:.65rem .7rem;font-size:.8125rem;background:var(--surface);text-align:left;min-width:0}
.material-choice strong{font-size:1.05rem;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.4}
.material-choice[aria-pressed=true]{background:var(--green);border-color:var(--green);color:#fff}
.material-choice i{font-style:normal;position:absolute;right:.5rem;bottom:.65rem}
.material-choice:hover{background:#e2e9dd}
.material-choice[aria-pressed=true]:hover{background:#365442}
.breakdown{margin-top:.65rem}
.breakdown summary{font-size:.8125rem;cursor:pointer;min-height:40px;display:flex;align-items:center;gap:.3rem;color:var(--muted)}
.breakdown summary:before{content:"＋"}
.breakdown[open] summary:before{content:"−"}
.breakdown .estimate-lines{margin-top:0}
.price-change{font-size:.75rem;color:var(--warning);min-height:1.35rem;margin-top:.4rem}
@media(max-width:760px){.identity{margin:.25rem 0 .9rem}.identity summary{flex-wrap:wrap}.identity summary #identity-summary{min-width:100px}.art-and-quote{gap:.75rem}.photo-preview{height:180px}.photo-tools{min-height:40px}.pricing{padding:.85rem}.materials{margin-top:.75rem}.material-choice{padding:.55rem .65rem}.breakdown{margin-top:.4rem}.total-line{margin-top:.25rem}.identity .identity-fields{margin:.5rem 0}.title-field textarea{background:transparent}}
'''
p.write_text(s)
p=P/'sw.js';p.write_text(p.read_text().replace('frame-studio-offline-v1','frame-studio-offline-v2'))
(D/'decision-note.md').write_text('''# Design decision and first autonomous revision

The task is repeated intake, visual inspection, pricing and delivery tracking. The two rendered routes use the same original fictional jobs and artwork.

Chosen: a warm paper ledger with original artwork and pricing on a connected workbench. The ledger keeps title, customer, stage, due date and total visible together. Route A's large image cards offer a stronger gallery rhythm but show fewer complete records and separate comparison from the decision. Route B retains an intentionally framed specimen and a recognizable dark-green selected state. The final workspace uses the serif artwork title, quiet sans-serif controls, tabular price values and restrained paper/green palette.

Observed in the first working journey:
- Comparing wood/general, wood/low-reflection and aluminum/low-reflection involved changing the select, reading a total, and remembering it for the next option.
- On the phone, customer/contact/stage fields consumed the first 290 px before the original artwork; pricing required a further scroll.
- Opening an existing record focused the editable title, which would summon a software keyboard during inspection.
- The independent axe/rendered audit identified two text-contrast cases, skipped record heading levels and shortened accessible names.

First autonomous revision:
- Four valid material combinations display their current total together; choosing a combination updates both material values at once. A changed total shows the difference from the committed quote.
- Existing customer, contact, date and stage fields live in one disclosure whose summary keeps customer and due date visible. New intake opens it.
- Artwork and estimation lead the active phone frame. Existing records focus the work surface; only new work focuses the title. Long titles wrap in an auto-height native textarea.
- Detailed arithmetic uses the existing pricing block's disclosure. Save and quote actions stay in the contextual footer.
- Contrast and semantic names/headings are repaired at their actual source.

Preserved: original media bytes, dimensions, exact CJK and mixed-script notes including leading blank lines, four stages, committed record vs recoverable draft, search/filter, current record, quote and full native transfer.
The first working source and native user-created output remain in evidence/v08/novice-builder-201. No self-assigned score.
''')
print('AUTONOMOUS_REVISION_WRITTEN')
