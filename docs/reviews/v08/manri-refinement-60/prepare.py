from pathlib import Path
import difflib
import json
import shutil

ROOT = Path.cwd()
ART = ROOT / '.artifacts/manri-refinement-60'
EV = ROOT / 'evidence/v08/manri-refinement-60'
REV = ROOT / 'docs/reviews/v08/manri-refinement-60'
BASE = ROOT / 'docs/studies/plain-brief-photography/refinement-3'
AFTER = ROOT / 'docs/studies/plain-brief-photography/refinement-4'
for directory in (ART, EV, REV):
    directory.mkdir(parents=True, exist_ok=True)
if not AFTER.exists():
    shutil.copytree(BASE, AFTER)

app = (BASE / 'app.js').read_text()
app = app.replace("images:12,people:'1 人'", "images:12,people:'1 人',minPeople:1,maxPeople:1")
app = app.replace("images:20,people:'2–5 人'", "images:20,people:'2–5 人',minPeople:2,maxPeople:5")
app = app.replace("images:25,people:'1 人'", "images:25,people:'1 人',minPeople:1,maxPeople:1")
app = app.replace("function inquiryText(){", """function serviceQuote(service){
 if(!service)return '待討論';
 const count=Number(draft.people);
 if(draft.people && (!Number.isInteger(count)||count<service.minPeople||count>service.maxPeople))return '洽詢報價（方案為 '+service.people+'）';
 return 'NT$ '+service.price.toLocaleString();
}
function inquiryText(){""")
app = app.replace("s.name+' / NT$ '+s.price.toLocaleString()+' / '", "s.name+' / '+serviceQuote(s)+' / '")
app = app.replace("summaryLine('方案費用',s?'NT$ '+s.price.toLocaleString():'待討論')", "summaryLine('方案費用',serviceQuote(s))")
start = app.index("$('download-draft').addEventListener('click',()=>{")
end = app.index("$('copy-inquiry').addEventListener('click',async()=>{")
app = app[:start] + """function draftFeedback(message,error=false){
 const status=$('export-status');status.textContent=message;status.classList.toggle('error',error);
 $('draft-menu').open=true;
 return status;
}
$('download-draft').addEventListener('click',()=>{
 const ok=save(true);const content=JSON.stringify(draft,null,2);const blob=new Blob([content],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='manri-inquiry-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 draftFeedback(ok?'已下載草稿，可在另一個裝置匯入。':'已下載目前的草稿；瀏覽器儲存失敗，下載檔保留全部內容。',!ok);
});
$('import-draft').addEventListener('change',async event=>{
 const file=event.target.files[0];if(!file)return;
 try{
  const imported=cleanRecord(JSON.parse(await file.text()));
  previousImport={...draft,references:[...draft.references]};draft=imported;
  const ok=save(true);populateForm();renderGallery();renderSummary();
  const status=draftFeedback(ok?'已匯入草稿。 ':'草稿已載入本頁，請下載保留。 ',!ok);
  const undo=document.createElement('button');undo.type='button';undo.className='text-button';undo.textContent='復原匯入';
  undo.addEventListener('click',()=>{
   draft=previousImport;previousImport=null;save(true);populateForm();renderGallery();renderSummary();
   draftFeedback('已復原匯入。');$('import-button').focus();
  });
  status.append(undo);
 }
 catch(e){draftFeedback('無法匯入。請選擇慢日下載的 JSON 草稿。',true);}
 event.target.value='';$('import-button').focus({preventScroll:true});
});
""" + app[end:]
copy_start = app.index("$('copy-inquiry').addEventListener('click',async()=>{")
copy_end = app.index("function route(){",copy_start)
app = app[:copy_start] + app[copy_start:copy_end].replace("$('export-status')","$('copy-status')") + app[copy_end:]
(AFTER / 'app.js').write_text(app)

html = (BASE / 'index.html').read_text().replace('v=refinement1v2','v=refinement4')
html = html.replace('<input type="file" id="import-draft" accept=".json,application/json" hidden></div>',
    '<input type="file" id="import-draft" accept=".json,application/json" hidden><p id="export-status" role="status" aria-live="polite" aria-atomic="true"></p></div>')
html = html.replace('<p id="export-status" role="status"></p>',
    '<p id="copy-status" role="status"></p>')
(AFTER / 'index.html').write_text(html)

css = (BASE / 'style.css').read_text().replace('.inquiry-preview #export-status', '.inquiry-preview #copy-status')
css += """
/* Keep transfer feedback beside its existing menu action. */
.draft-menu .draft-tools{width:20em;min-width:0;max-width:calc(100vw - 2rem)}
.draft-menu #export-status{font-size:.8125rem;line-height:1.7;overflow-wrap:anywhere;color:var(--green)}
.draft-menu #export-status:empty{display:none}
.draft-menu #export-status:not(:empty){padding-top:10px;border-top:1px solid var(--rule)}
.draft-menu #export-status.error{color:#9d291d}
.draft-menu #export-status .text-button{width:auto;margin-inline-start:.4em}

/* The single-column grid uses its existing 36px preview margin. */
@media(max-width:800px){.inquiry-layout{row-gap:0}}
"""
(AFTER / 'style.css').write_text(css)
sw = (BASE / 'sw.js').read_text().replace('manri-refinement-3-shell-v1','manri-refinement-4-shell-v2').replace('v=refinement1v2','v=refinement4')
(AFTER / 'sw.js').write_text(sw)

patch = []
for name in ['index.html','app.js','style.css','sw.js']:
    patch.extend(difflib.unified_diff((BASE/name).read_text().splitlines(keepends=True),(AFTER/name).read_text().splitlines(keepends=True),fromfile='a/docs/studies/plain-brief-photography/refinement-3/'+name,tofile='b/docs/studies/plain-brief-photography/refinement-4/'+name))
(EV / 'implementation.diff').write_text(''.join(patch))
print(json.dumps({'candidate':str(AFTER.relative_to(ROOT)),'changedSource':['index.html','app.js','style.css','sw.js'],'originalNativeKeys':list(json.loads((EV/'original-native-source.json').read_text()))},ensure_ascii=False))
