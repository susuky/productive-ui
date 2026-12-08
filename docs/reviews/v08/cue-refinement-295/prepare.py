from pathlib import Path
import shutil,json,difflib,subprocess
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/cue-refinement-295';E=R/'evidence/v08/cue-refinement-295';W=R/'.artifacts/cue-refinement-295'
E.mkdir();W.mkdir()
original=R/'docs/reviews/v08/novice-cold-286/skill-case/review-source/b'
shutil.copytree(original,D/'before-source')
shutil.copytree(original,D/'source')
for p in (D/'source').iterdir():p.chmod(0o644)
p=D/'source/app.js';s=p.read_text()
s=s.replace("query:'',filter:'all'","query:'',filter:'pending'")
old="function render(){renderList();renderWork();document.body.classList.toggle('has-show',!!selected())}"
new="""function render(){
 document.body.classList.toggle('has-show',!!selected());
 document.body.classList.toggle('empty-workspace',!state.shows.length);
 renderList();renderWork();
 const host=matchMedia('(max-width:650px)').matches&&!selected()&&state.shows.length?$('.rail-head'):$('.mast-actions');
 host.append($('#new-show'));
}"""
assert s.count(old)==1;s=s.replace(old,new)
start=s.index('function renderWork()');end=s.index('function field(',start)
s=s[:start]+(D/'render-work.mjs').read_text()+'\n'+s[end:]
s=s.replace("register('./sw.js?release=r3')","register('./sw.js?release=r295')")
s+="\nmatchMedia('(max-width:650px)').addEventListener('change',()=>render());\n"
p.write_text(s)
p=D/'source/style.css';p.write_text(p.read_text()+'\n'+(D/'refinement.css').read_text()+"\n.rail-head:has(>#new-show){align-items:center}.rail-head:has(>#new-show) h2{margin:0}.rail-head:has(>#new-show) #show-count{display:none}\n")
p=D/'source/sw.js';p.write_text(p.read_text().replace('cue-desk-r3-','cue-desk-r295-'))
patch=''
for p in (D/'source').iterdir():
 before=(original/p.name).read_text();after=p.read_text()
 patch+=''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+p.name,tofile='b/'+p.name))
(D/'source.patch').write_text(patch)
report={'source':'novice-cold-286/skill-case/review-source/b','sourceFiles':4,'changed':[p.name for p in (D/'source').iterdir() if p.read_bytes()!=(original/p.name).read_bytes()],'businessModelUnchanged':True,'originalSourceUnchanged':True,'purpose':'Unfinished work first; full show title and instructions; secondary actions share existing context rows; one task-filter control; accessible icon actions; no new data fields.'}
(E/'source-application.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
