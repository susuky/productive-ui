from pathlib import Path
import shutil
P=Path('/home/nvidia/ping/productive-ui/docs/studies/frame-studio')
E=Path('/home/nvidia/ping/productive-ui/evidence/v08/novice-builder-201')
shutil.copyfile(P/'app.js',E/'native-undo-before-app.js')
p=P/'app.js';s=p.read_text()
s=s.replace('photoOriginal=null,listScroll=0;','photoOriginal=null,listScroll=0,draftFeedbackTimer=null;')
old="if(el){el.textContent=text;el.classList.toggle('error',error);}"
assert s.count(old)==1;s=s.replace(old,"if(el){if(el.textContent!==text)el.textContent=text;el.classList.toggle('error',error);}")
old="capture();active.sample=false;queueDraft();updateEstimate();fitTitle();$('#identity-summary').textContent=active.customer||'客人與交件資料';$('#identity-date').textContent=active.due?active.due.slice(5).replace('-','/')+' 交件':'';$('#form-error').hidden=true;"
new="capture();active.sample=false;queueDraft();if(['width','height','frame','glass'].includes(e.target.id))updateEstimate();if(e.target.id==='title')fitTitle();if(e.target.id==='customer')$('#identity-summary').textContent=active.customer||'客人與交件資料';if(e.target.id==='due')$('#identity-date').textContent=active.due?active.due.slice(5).replace('-','/')+' 交件':'';$('#form-error').hidden=true;"
assert s.count(old)==1;s=s.replace(old,new)
old="drafts.set(snapshot.id,snapshot);feedback('正在保留草稿…');"
new="drafts.set(snapshot.id,snapshot);clearTimeout(draftFeedbackTimer);feedback('正在保留草稿…');"
assert s.count(old)==1;s=s.replace(old,new)
old="if(active?.id===snapshot.id&&v===editVersion)feedback('未完成編輯 · 草稿已保留');renderList();"
new="if(!saveBusy&&v===editVersion){draftFeedbackTimer=setTimeout(()=>{if(active?.id===snapshot.id&&v===editVersion&&drafts.has(snapshot.id))feedback('未完成編輯 · 草稿已保留');renderList();},300);}"
assert s.count(old)==1;s=s.replace(old,new)
old="saveBusy=true;const previous="
assert s.count(old)==1;s=s.replace(old,"saveBusy=true;clearTimeout(draftFeedbackTimer);const previous=")
p.write_text(s)
(E/'native-undo-diagnosis.md').write_text('''The first CJK typing probe used Playwright character-by-character insertText; the blank native textarea also undid one CJK character at a time. A Latin keyboard sequence provided the useful comparison: the blank native field undid the whole insertion, while the app undid only part. Native observations are preserved.

The form was rewriting the pricing choices, title sizing, identity summary, list, and saving status on every keystroke, including notes. The revision updates only the affected presentation and delays the draft success/list repaint until a 300 ms pause. Every input still writes its draft immediately; the saved label is emitted only after the durable transaction has completed. The native editing node and value remain untouched during typing.
''')
print('EDITING_REPAIR_WRITTEN')
