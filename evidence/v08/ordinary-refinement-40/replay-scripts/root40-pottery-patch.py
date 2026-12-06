p40=ordinary40/'after/pottery'
js=(p40/'app.js').read_text()
old="""aria-haspopup="menu" aria-expanded="false" aria-label="'+esc(p.name)+'：'+attendanceLabel(p.attendance)+'，設定出席">'+attendanceLabel(p.attendance)+icon('right')+'</button>'"""
new="""aria-pressed="'+(p.attendance==='present')+'" aria-label="'+esc(p.name)+'：'+attendanceLabel(p.attendance)+(p.attendance==='present'?'，清除出席標記':'，標記出席')+'">'+icon('check')+(p.attendance==='present'?'已出席':p.attendance==='absent'?'缺席':'出席')+'</button>'"""
assert js.count(old)==1
js=js.replace(old,new)
old="""+'<button type="button" class="row-edit" data-action="edit-person" data-person="'+esc(p.id)+'" aria-label="編輯 '+esc(p.name)+' 的報名">編輯</button><button type="button" class="row-cancel" data-action="cancel-person" data-person="'+esc(p.id)+'" aria-label="取消 '+esc(p.name)+(status==='waiting'?' 的候補':' 的報名')+'">取消</button></div>')"""
new="""+'<button type="button" class="icon-button person-menu" data-action="person-menu" data-person="'+esc(p.id)+'" aria-haspopup="menu" aria-expanded="false" aria-label="'+esc(p.name)+' 的報名選項">'+icon('more')+'</button></div>')"""
assert js.count(old)==1
js=js.replace(old,new)
old="""if(action==='attendance'){const p=selected().people.find(p=>p.id===b.dataset.person);openMenu(b,[{label:'出席',icon:'check',checked:p.attendance==='present',run:()=>setAttendance(p.id,'present')},{label:'缺席',icon:'close',checked:p.attendance==='absent',run:()=>setAttendance(p.id,'absent')},{label:'未點名',icon:'more',checked:!p.attendance,run:()=>setAttendance(p.id,'unmarked')}],p.name);}"""
new="""if(action==='attendance'){const p=selected().people.find(p=>p.id===b.dataset.person);setAttendance(p.id,p.attendance==='present'?'unmarked':'present');}"""
assert js.count(old)==1
js=js.replace(old,new)
old="""if(action==='person-menu'){const c=selected(),p=c.people.find(p=>p.id===b.dataset.person);openMenu(b,[{label:'編輯報名',icon:'edit',run:()=>openPerson(p.id)},{label:p.status==='waiting'?'取消候補':'取消報名',icon:'close',danger:true,run:()=>cancelPerson(p.id)}],p.name);}"""
new="""if(action==='person-menu'){const c=selected(),p=c.people.find(p=>p.id===b.dataset.person);openMenu(b,[...(p.status==='enrolled'?[{label:'標記缺席',icon:'close',checked:p.attendance==='absent',run:()=>setAttendance(p.id,'absent')},{label:'清除點名',icon:'more',checked:!p.attendance,run:()=>setAttendance(p.id,'unmarked')}]:[]),{label:'編輯報名',icon:'edit',run:()=>openPerson(p.id)},{label:p.status==='waiting'?'取消候補':'取消報名',icon:'close',danger:true,run:()=>cancelPerson(p.id)}],p.name);}"""
assert js.count(old)==1
js=js.replace(old,new)
anchor="""for(const id of reading.people){const note=host.querySelector('[data-person="'+CSS.escape(id)+'"] .note-disclosure');if(note)note.open=true;}
}
}"""
new="""for(const id of reading.people){const note=host.querySelector('[data-person="'+CSS.escape(id)+'"] .note-disclosure');if(note)note.open=true;}
}
const query=ui.q.trim().toLocaleLowerCase();
if(query){
 const matches=p=>[p.name,p.phone,p.note].some(value=>value.toLocaleLowerCase().includes(query));
 if(cancelled(c).some(matches)&&host.querySelector('.cancelled-section'))host.querySelector('.cancelled-section').open=true;
 for(const person of c.people.filter(p=>p.note.toLocaleLowerCase().includes(query))){
  const disclosure=host.querySelector('[data-person="'+CSS.escape(person.id)+'"] .note-disclosure');if(disclosure)disclosure.open=true;
 }
}
}"""
assert js.count(anchor)==1
js=js.replace(anchor,new)
old="function updateDraftActions(){$('#new-class-label').textContent=drafts.has('new-class')?'繼續課程':'新增課程';}"
new="function updateDraftActions(){const draft=drafts.has('new-class');$('#new-class-label').textContent=draft?(mobile()?'續寫':'繼續課程'):(mobile()?'課程':'新增課程');$('#new-class').setAttribute('aria-label',draft?'繼續課程':'新增課程');}"
assert js.count(old)==1
js=js.replace(old,new)
(p40/'app.js').write_text(js)
(p40/'styles.css').write_text((p40/'styles.css').read_text()+"""

/* Refinement 13: the roster owns the working space. */
.course-title-preview{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.roster .person-menu{min-width:44px;min-height:44px;padding:8px;color:var(--muted)}
.roster .wait-actions{align-items:center;gap:4px}
.attendance-button svg{transform:none}
.attendance-button:not(.present) svg{opacity:.35}
@container(min-width:42em){
 .roster .action-col{width:calc(6em + 52px)}
}
@media(min-width:901px){
 .detail-heading{display:block}
 .detail-topline{display:flex;align-items:center;gap:12px}
 .detail-topline .detail-date{margin:0}
 .detail-topline .detail-actions{margin-left:auto;flex:none}
 .detail-title,.long-course-title .detail-title{margin-top:12px}
 .detail-time{margin-top:12px}
}
@media(max-width:540px){
 .app-header{gap:10px}
 .header-actions{gap:4px}
 #new-class{padding-inline:10px}
 .month-toolbar{margin-bottom:12px;align-items:center}
 .month-toolbar h1{flex-direction:row;align-items:baseline;gap:8px}
 #month-label{font-size:1.25rem;line-height:1.3}
 #year-label{font-size:.75rem}
 .month-actions .text-button{padding-inline:4px}
 .course-tools{gap:6px}
 .filter-box select{width:4.5em}
 .search-box{padding-inline:8px}
 .roster .wait-actions{flex-direction:row;flex-wrap:wrap;gap:4px;align-items:center}
}
""")
h=(p40/'index.html').read_text().replace('?v=12','?v=13')
(p40/'index.html').write_text(h)
syntax=subprocess.run(['node','--check',str(p40/'app.js')],capture_output=True,text=True)
print('POTTERY40_SYNTAX',syntax.returncode,syntax.stderr)
assert syntax.returncode==0
