shutil.copytree(ordinary40/'after/coffee',ordinary40/'retained-coffee-candidate01')
p=ordinary40/'after/coffee/index.html'
source=p.read_text()
old='<summary class="icon-button" aria-label="筆記與資料選單"><span>資料</span><span id="exportFeedback" role="status" hidden></span></summary>'
new='<summary class="icon-button" aria-label="筆記與資料選單"><span class="data-label">資料</span><svg class="data-menu-icon" aria-hidden="true"><use href="#i-more"/></svg><span id="exportFeedback" role="status" hidden></span></summary>'
assert old in source
p.write_text(source.replace(old,new))
p=ordinary40/'after/coffee/styles.css';source=p.read_text()
source=source.replace('#journal .list-heading h1{font-size:1.375rem;','#journal .list-heading h1{font-size:1.125rem;')
source=source.replace('#journal .sort-control select{width:5.2em;max-width:none;','#journal .sort-control select{width:5.2em;min-width:0;max-width:none;')
source=source.replace('#journal .method-filter select{width:4.3em;max-width:none;','#journal .method-filter select{width:4.3em;min-width:0;max-width:none;')
source+='''
.data-menu-icon{display:none}
@media(max-width:520px){
 .app-header{column-gap:10px}
 .brand{font-size:1.125rem;gap:6px}
 .header-actions{gap:8px}
 .new-note{font-size:.875rem;padding-inline:10px;gap:5px}
 .data-menu>summary{width:44px;min-width:44px;min-height:44px;padding:8px}
 .data-menu>summary .data-label{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
 .data-menu-icon{display:block;width:20px;height:20px}
 #journal .view-filters svg{display:none}
 #journal .view-filters{flex:0 0 auto}
 .data-menu.exported>summary{width:auto}
}
'''
p.write_text(source)
write_json(ordinary40/'evidence/coffee-candidate02-reason.json',{'observedAt':datetime.now(timezone.utc).isoformat(),'previousCandidate':'retained-coffee-candidate01','observedFailure':'At 360px true 2x, inherited select min-width:7em overlapped the favorite filter. Header and list title also wrapped into extra rows.','changes':['Remove the inherited min-width for these existing compact selects.','Keep the data menu as its existing labeled icon affordance on phones.','Scale the brand and list heading to their task hierarchy.','Remove the redundant heart beside the explicit favorite filter text.'],'dataChanges':None})
source=(repo/'.artifacts/root40-coffee-verify.py').read_text()
source=source.replace("out=ordinary40/'evidence/coffee-candidate01'","out=ordinary40/'evidence/coffee-candidate02'")
source=source[:source.index("coffee40before=coffee40('before')")]
exec(compile(source,'root40-coffee-verify-candidate02','exec'))
coffee40after2=coffee40('after')
