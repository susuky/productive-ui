from pathlib import Path
import shutil,json
repo=Path('/home/nvidia/ping/productive-ui')
D=repo/'docs/reviews/v08/skill-refinement-268'
E=repo/'evidence/v08/skill-refinement-268'
W=repo/'.artifacts/skill-refinement-268'
source=repo/'docs/reviews/v08/skill-cold-261/app'
for directory in [D,E,W]: directory.mkdir(exist_ok=True,parents=True)
for side in ['before','candidate']:
    shutil.copytree(source,W/side/'app',dirs_exist_ok=False)
    shutil.copytree(repo/'skills/productive-ui',W/side/'skills/productive-ui',dirs_exist_ok=False)
shutil.copy2(repo/'evidence/v08/skill-cold-261/downloads/final-native-work.json',E/'input-native-work.json')
app=W/'candidate/app'
s=(app/'app.js').read_text()
def change(old,new):
    global s
    assert s.count(old)==1,(old[:100],s.count(old))
    s=s.replace(old,new,1)
change("const fields=['pet','breed','owner','phone','date','time','service','duration','pickup','handling','pickupNote'];","""const fields=['pet','breed','owner','phone','date','time','service','duration','pickup','handling','pickupNote'];
const timeNames={time:'到店時間',pickup:'接回時間'};
const editMark='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15z"/></svg>';
let placeTimer;
function rememberPlace(){
 try{localStorage.setItem('hiyori-place',JSON.stringify({view,selected,query,day:$('#day').value,scrollY:window.scrollY}));}catch{}
}
function restorePlace(){
 try{const place=JSON.parse(localStorage.getItem('hiyori-place')||'null');if(!place)return null;
 view=place.view;selected=place.selected;query=place.query||'';$('#search').value=query;$('#day').value=place.day;return place;
 }catch{return null}
}
function focusRecord(){document.querySelector('.record-title h1')?.focus({preventScroll:true})}
function timeControl(r,field){return '<button class="time-value" data-adjust="'+r.id+'" data-field="'+field+'" aria-label="更正'+timeNames[field]+'，目前 '+esc(r[field])+'"><span>'+esc(r[field])+'</span>'+editMark+'</button>'}
window.addEventListener('scroll',()=>{clearTimeout(placeTimer);placeTimer=setTimeout(rememberPlace,120)},{passive:true});
window.addEventListener('pagehide',rememberPlace);""")
change("function render(){\n document.body", "function render(){\n document.body")
# Save orientation after the original render, preserving the existing render implementation.
change("function render(){\n document.body.classList.remove", "function renderWorkspace(){\n document.body.classList.remove")
change("function renderRecord(r){","function render(){renderWorkspace();rememberPlace()}\nfunction renderRecord(r){")
change("<h1>'+esc(r.pet)+'</h1>","<h1 tabindex=\"-1\">'+esc(r.pet)+'</h1>")
change("'<div class=\"detail-wrap\"><button","'<div class=\"detail-wrap\"><button")
old="<div><dt>預約</dt><dd>'+humanDate(r.date)+' '+esc(r.time)+'</dd></div>"
new="<div><dt>'+humanDate(r.date)+' 到店</dt><dd>'+timeControl(r,'time')+'</dd></div>"
change(old,new)
change("<div><dt>接回</dt><dd>'+esc(r.pickup)+'</dd></div>","<div><dt>接回</dt><dd>'+timeControl(r,'pickup')+'</dd></div>")
change("async function openEditor(recordId=null,draftId=null,again=false){","async function openEditor(recordId=null,draftId=null,again=false,field=null){")
change("editing={id:draft?.id||crypto.randomUUID(),recordId:again?null:recordId,original:again?null:record||null,petId:record?.petId||null};","""const quick=field&&(!draft||(fields.every(k=>k===field||String(draft[k]||'')===String(record[k]||''))&&JSON.stringify(draft.images||[])===JSON.stringify(record.images||[])))?field:null;
 editing={id:draft?.id||crypto.randomUUID(),recordId:again?null:recordId,original:again?null:record||null,petId:record?.petId||null,quick};
 $('#editor').classList.toggle('quick-editor',!!quick);
 $('#bookingForm').querySelectorAll('.fields>label').forEach(label=>{label.hidden=!!quick&&!label.querySelector('[name="'+quick+'"]')});
 $('#bookingForm').querySelectorAll('.identity-fields,fieldset').forEach(group=>{group.hidden=!!quick&&!group.querySelector('[name="'+quick+'"]')});
 $('#formPhotos').hidden=!!quick;""")
change("$('#editorTitle').textContent=recordId&&!again?'更正預約':draft?'繼續接待':'新增預約';","$('#editorTitle').textContent=quick?timeNames[quick]:recordId&&!again?'更正預約':draft?'繼續接待':'新增預約';")
change("$('#editor').showModal();$('#bookingForm').elements.pet.focus({preventScroll:true});$('.form-scroll').scrollTop=0;$('#bookingForm').querySelectorAll('textarea').forEach(el=>el.scrollTop=0);","$('#editor').showModal();$('.form-scroll').scrollTop=0;$('#bookingForm').querySelectorAll('textarea').forEach(el=>el.scrollTop=0);const target=$('#bookingForm').elements[field||'pet'];target.focus({preventScroll:true});if(field&&!quick)target.scrollIntoView({block:'nearest'});")
change("const recordId=editing?.recordId,draftId=editing?.id;$('#editor').close();editing=null;formTouched=false;render();(document.querySelector('[data-edit=\"'+recordId+'\"]')","const recordId=editing?.recordId,draftId=editing?.id,quick=editing?.quick;$('#editor').close();editing=null;formTouched=false;render();(document.querySelector('[data-adjust=\"'+recordId+'\"][data-field=\"'+quick+'\"]')||document.querySelector('[data-edit=\"'+recordId+'\"]')")
change("await commit(next);$('#editor').close();editing=null;formTouched=false;view='today';","const quick=editing.quick;await commit(next);$('#editor').close();editing=null;formTouched=false;view='today';")
change("document.querySelector('[data-edit=\"'+record.id+'\"]')?.focus();","(document.querySelector('[data-adjust=\"'+record.id+'\"][data-field=\"'+quick+'\"]')||document.querySelector('[data-edit=\"'+record.id+'\"]'))?.focus();")
change("if(b.dataset.open){selected=b.dataset.open;render();if(matchMedia('(max-width:680px)').matches)window.scrollTo(0,0)}","if(b.dataset.open){selected=b.dataset.open;render();focusRecord();if(matchMedia('(max-width:680px)').matches)window.scrollTo(0,0);rememberPlace()}\n if(b.dataset.adjust)await openEditor(b.dataset.adjust,null,false,b.dataset.field);")
change("view='today';selected=null;render();toast('資料已匯入，可以接著工作')","view='today';selected=null;query='';$('#search').value='';selected=visibleRecords().find(r=>r.status!=='done')?.id||visibleRecords()[0]?.id||null;render();focusRecord();toast('資料已匯入，可以接著工作')")
change("db=await openDB();state=await readState();render();if('serviceWorker'in navigator)","db=await openDB();state=await readState();const place=restorePlace();if(!place)selected=visibleRecords().find(r=>r.status!=='done')?.id||visibleRecords()[0]?.id||null;render();if(selected)focusRecord();if(place)requestAnimationFrame(()=>window.scrollTo(0,place.scrollY||0));if('serviceWorker'in navigator)")
(app/'app.js').write_text(s)
css=(app/'app.css').read_text()
css+="""
/* The working time is the correction entry; the same native form owns the write. */
.time-value{display:inline-flex;align-items:center;gap:.55rem;padding:.2rem .35rem .2rem 0;min-height:2.75rem;border-radius:0;border-bottom:1px solid #71926f;font-size:1.45rem;letter-spacing:-.035em;font-variant-numeric:tabular-nums;line-height:1.25}
.time-value svg{width:1rem;height:1rem;color:#4d6546}
.appointment-facts{align-items:start}
.appointment-facts>div{flex:1 1 9rem;min-width:0}
.appointment-facts dt{font-size:.8125rem;line-height:1.5}
.appointment-facts dd{margin-top:.3rem}
.record-title h1:focus{outline:none}
.record-title h1:focus-visible{outline:3px solid #ce793e;outline-offset:4px}
.quick-editor{width:25rem}
.quick-editor .form-scroll{padding-top:1rem;padding-bottom:1.1rem}
.quick-editor fieldset{border:0;margin:0;padding:0}
.quick-editor legend{display:none}
.quick-editor .fields{display:block}
.quick-editor .fields input{font-size:1.7rem;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.quick-editor .dialog-footer>span{flex-basis:auto}
.quick-editor .dialog-footer .primary{flex:0 1 auto;min-width:0}
@media(min-width:681px){
 main{padding-top:1.25rem}
 .workspace-tools{margin-top:.7rem}
 .queue{gap:0}
 .appointment{border-width:0 0 1px;border-color:#c4cfbb;border-radius:0;background:transparent;padding:1.2rem .9rem}
 .appointment.selected{background:#e2ead7;border-color:#a4b795;box-shadow:inset 3px 0 #285341}
 .appointment .time{font-family:"Noto Serif CJK TC",serif;font-size:1.4rem}
 .record{border-radius:.25rem;border-color:#b9c7ae}
 .record-top{background:#e7eddc}
 .record-title h1{font-size:2.15rem}
 .record-photo{border-radius:.25rem}
 .workspace.no-selection .appointment-body{display:grid;grid-template-columns:minmax(13rem,1.3fr) minmax(9rem,1fr) minmax(15rem,1.2fr);gap:1rem;align-items:center}
 .workspace.no-selection .service,.workspace.no-selection .appointment-meta{margin:0}
 .workspace.no-selection .appointment-meta{justify-content:flex-end}
}
@media(min-width:681px) and (max-width:1100px){
 .workspace.no-selection .appointment-body{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
 .workspace.no-selection .appointment-meta{grid-column:1/-1;justify-content:flex-start}
}
@media(max-width:680px){
 .time-value{font-size:1.45rem}
 .appointment-facts{gap:.85rem 1.1rem}
 .appointment-facts>div{flex-basis:8rem}
 .quick-editor .dialog-footer>span{flex:1 1 8rem}
 .quick-editor .dialog-footer .primary{flex:0 1 auto}
}
"""
(app/'app.css').write_text(css)
(app/'sw.js').write_text((app/'sw.js').read_text().replace('hiyori-studio-261-v1','hiyori-studio-268-v1'))
(E/'plan.json').write_text(json.dumps({'baseline':'Frozen skill-cold-261/app and its complete final native export','purpose':['Correct arrival/pickup at the displayed value using the existing form/draft/storage owner','Keep the selected day, record, query and scroll through a real cold return','Move keyboard focus into the opened record','Carry time-led identity through records and contextual correction'],'sourceScope':'Only independent268 candidate app;261 and266 inputs immutable','newScores':'None assigned'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'copiedAppFiles':len(list(app.iterdir())),'candidate':str(app),'next':'Parse, render, operate original full work and compare actual changes'},ensure_ascii=False))
