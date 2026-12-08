from pathlib import Path
import re
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/cue-refinement-303'
s=D/'source'
html=(s/'index.html').read_text()
html=html.replace('<button type="button" id="close" aria-label="保留草稿並關閉">×</button>','<button type="button" id="close" aria-label="保留草稿並關閉"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>')
old='<div class="fields" id="fields"></div><footer><p id="edit-status" role="status"></p><div><button type="button" id="discard">放棄修改</button>'
new='<div class="editor-body"><div class="fields" id="fields"></div><p id="edit-status" role="status"></p></div><footer><div><button type="button" id="discard" aria-label="放棄修改">放棄</button>'
assert old in html
html=html.replace(old,new)
(s/'index.html').write_text(html)
js=(s/'app.js').read_text()
old=" const selectedFilter=value=>filter===value?' selected':'';"
new=old+"\n const undoTask=state.undo?.showId===s.id?s.tasks.find(t=>t.id===state.undo.taskId):null;\n const undoLabel=undoTask?(state.undo.from?'恢復完成：':'撤回完成：')+undoTask.title:'';"
assert old in js
js=js.replace(old,new)
old="'<button class=\"undo icon-action\" id=\"undo\" aria-label=\"撤回上一個完成\" title=\"撤回上一個完成\">'+undo+'</button>'"
new="'<button class=\"undo undo-action\" id=\"undo\" aria-label=\"'+esc(undoLabel)+'\" title=\"'+esc(undoLabel)+'\">'+undo+'<span>撤回</span></button>'"
assert old in js
js=js.replace(old,new)
js=js.replace('else next.drafts[editing.key]={...editing,data};','else if(!next.drafts[editing.key]||!sameFields(data,next.drafts[editing.key].data))next.drafts[editing.key]={...editing,data};')
(s/'app.js').write_text(js)
css="""
/* Editing keeps one scrolling content surface at enlarged text sizes. */
html:has(dialog[open]){overflow:hidden}
#editor{max-height:calc(100dvh - 16px);background:#f7f8f2;border-color:#9da99b;overflow:hidden}
#editor #form{display:grid;grid-template-rows:auto minmax(0,1fr) auto;max-height:calc(100dvh - 20px)}
#editor #form>header{padding:10px 14px;align-items:center;border-bottom:1px solid #cfd5c8;min-width:0}
#editor-title{font-size:1rem;line-height:1.25;margin:0;overflow-wrap:anywhere}
#editor #close{width:44px;height:44px;flex:none;min-width:44px;padding:10px;display:grid;place-items:center}
#editor #close svg{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
.editor-body{min-height:0;overflow:auto;overscroll-behavior:contain}
#editor .fields{overflow:visible;padding:16px 14px;gap:14px}
#editor .fields>label{line-height:1.45}
#editor .fields input,#editor .fields select,#editor .fields textarea{min-width:0;width:100%}
#editor .fields .check-field input{width:24px}
#editor .fields textarea{field-sizing:content;min-height:9lh;max-height:none;resize:none;overflow-y:hidden}
#editor #edit-status{margin:0;padding:0 14px 14px;font-size:.85rem;line-height:1.45;max-width:none}
#editor #edit-status:empty{display:none}
#editor #form>footer{display:block;padding:8px 14px;border-top:1px solid #cfd5c8}
#editor #form>footer>div{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0}
#editor #form>footer button{min-width:0;min-height:44px;font-size:.95rem;line-height:1.3;padding:9px 12px;white-space:normal}
#editor #discard{background:transparent}
.work-toolbar .undo-action{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:7px 10px;font-size:.85rem;border-color:transparent;background:transparent}
.undo-action svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
@media(max-width:650px){
 #editor{width:calc(100vw - 12px);max-width:calc(100vw - 12px)}
 #editor #form>header{padding:6px 10px}
 #editor .fields{padding:14px 10px}
 #editor #edit-status{padding:0 10px 14px}
 #editor #form>footer{padding:7px 10px}
 .cue{grid-template-columns:44px minmax(0,1fr) 44px;gap:6px 8px;padding:14px 12px}
 .cue .check{grid-column:1;grid-row:1}
 .cue time{grid-column:2;grid-row:1;align-self:center}
 .cue .edit-task{grid-column:3;grid-row:1;justify-self:end;align-self:center;margin:0;min-width:44px}
 .cue .body{grid-column:1/-1;grid-row:2;min-width:0}
 .cue h3{margin:4px 0 6px}
 .cue .notes{line-height:1.65;margin-top:10px;max-width:none}
 .cue .owner{line-height:1.5}
 .work-toolbar .actions{gap:4px}
 .work-toolbar .undo-action{gap:4px;padding-inline:4px}
}
"""
(s/'style.css').write_text((s/'style.css').read_text()+css)
(s/'sw.js').write_text(re.sub(r'295', '303', (s/'sw.js').read_text()))
(D/'refinement.css').write_text(css)
print('Updated four candidate files; before-source is unchanged.')
