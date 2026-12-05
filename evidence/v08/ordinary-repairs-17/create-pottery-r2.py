from pathlib import Path
import shutil, difflib, datetime, json
root=Path('/home/nvidia/ping/productive-ui')
base=root/'docs/studies/plain-brief-pottery/refinement-1'
target=root/'docs/studies/plain-brief-pottery/refinement-2'
assert not target.exists(), 'Target exists; do not overwrite'
shutil.copytree(base/'app',target/'app')
p=target/'app/app.js'
s=p.read_text()
anchor="function submitForm(e){"
helper="""function removeUnusedDemo(next){
const original=seed().classes,classFields=['title','date','start','end','capacity','note'],personFields=['name','phone','note','status','joinedAt','previousStatus','cancelledAt'];
next.classes=next.classes.flatMap(course=>{
const sample=original.find(c=>c.id===course.id);if(!sample)return [course];
const keptPeople=course.people.filter(person=>{
const samplePerson=sample.people.find(p=>p.id===person.id);
return !samplePerson||personFields.some(field=>person[field]!==samplePerson[field]);
});
const courseEdited=classFields.some(field=>course[field]!==sample[field]);
return courseEdited||keptPeople.length?[{...course,people:keptPeople}]:[];
});
next.demo=false;
}
function demoRemoval(){
const next=structuredClone(data);removeUnusedDemo(next);
return {courses:data.classes.length-next.classes.length,people:data.classes.reduce((n,c)=>n+c.people.length,0)-next.classes.reduce((n,c)=>n+c.people.length,0)};
}
"""
assert s.count(anchor)==1
s=s.replace(anchor,helper+anchor)
anchor="if(mode.kind==='clear'){if(commit(next=>{next.demo=false;next.classes=[];},'已清空課程，可以開始建立你的課表')){ui.selected=null;ui.detailOpen=false;closeModal({saved:true});render();updateURL();}}"
repl="""if(mode.kind==='clear-demo'){
const count=demoRemoval();
if(commit(removeUnusedDemo,'已移除 '+count.courses+' 堂未使用的示範課程與 '+count.people+' 筆示範報名')){closeModal({saved:true});render();updateURL();}
}
"""+anchor
assert s.count(anchor)==1
s=s.replace(anchor,repl)
old="""{label:data.demo?'清空示範資料':'清空所有課程',icon:'trash',danger:true,run:()=>modalShell(data.demo?'清空示範資料？':'清空所有課程？','','<p class="dialog-copy">'+(data.demo?'移除示範課程與學員，開始建立你的課表。':'將移除 '+data.classes.length+' 堂課與其中的報名資料。')+'</p><p class="form-hint">完成後可以按「撤銷」恢復。</p>','確認清空',{danger:true,kind:'clear'})}"""
new="""{label:data.demo?'移除示範資料':'清空所有課程',icon:'trash',danger:true,run:()=>{
const count=data.demo?demoRemoval():null;
modalShell(data.demo?'移除示範資料？':'清空所有課程？','','<p class="dialog-copy">'+(count?'將移除 '+count.courses+' 堂未修改的示範課程與 '+count.people+' 筆示範報名。你建立或編輯的課程與報名都會保留。':'將移除 '+data.classes.length+' 堂課與其中的報名資料。')+'</p><p class="form-hint">完成後可以按「撤銷」恢復。</p>',data.demo?'確認移除':'確認清空',{danger:true,kind:data.demo?'clear-demo':'clear'});
}}"""
assert s.count(old)==1
s=s.replace(old,new)
old="""+'</div><section class="wait-section" aria-labelledby="wait-heading"><div class="section-heading"><h2 id="wait-heading" tabindex="-1">候補 <span>'+w+'</span></h2>'+(w?'<span class="order-label">依報名順序</span>':'')+'</div>'+(w?'<div class="wait-box" id="waiting-roster">'+roster(c,waiting(c),'waiting')+'</div>':'<p class="empty-wait">目前沒有候補</p>')+'</section>'+"""
new="""+'</div>'+(w?'<section class="wait-section" aria-labelledby="wait-heading"><div class="section-heading"><h2 id="wait-heading" tabindex="-1">候補 <span>'+w+'</span></h2><span class="order-label">依報名順序</span></div><div class="wait-box" id="waiting-roster">'+roster(c,waiting(c),'waiting')+'</div></section>':'')+"""
assert s.count(old)==1
s=s.replace(old,new)
p.write_text(s)
p=target/'app/styles.css';s=p.read_text()
s=s.replace('.roster .cell-note{font-size:.8125rem;color:var(--muted);white-space:pre-wrap}', '.roster .cell-note{font-size:.9375rem;line-height:1.7;color:var(--text);white-space:pre-wrap}')
s=s.replace('.roster .cell-note{font-size:.75rem}', '.roster .cell-note{font-size:.9375rem}')
s=s.replace('.roster .cell-note{grid-column:2;grid-row:3;font-size:.75rem;line-height:1.6;', '.roster .cell-note{grid-column:2;grid-row:3;font-size:.9375rem;line-height:1.7;')
s=s.replace('.class-note p{white-space:pre-wrap;max-width:45em;', '.class-note p{font-size:.9375rem;white-space:pre-wrap;max-width:45em;')
p.write_text(s)
diff=''.join(''.join(difflib.unified_diff((base/'app'/name).read_text().splitlines(True),(target/'app'/name).read_text().splitlines(True),fromfile=str((base/'app'/name).relative_to(root)),tofile=str((target/'app'/name).relative_to(root)))) for name in ['app.js','styles.css'])
(target/'source.patch').write_text(diff)
print(json.dumps({'created_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'target':str(target),'patch_bytes':len(diff.encode()),'scope':'new copy only'},ensure_ascii=False))
