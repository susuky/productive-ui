const fs=require('node:fs'),path=require('node:path');
const root='docs/reviews/v08/release-checks/home-23';
const after=path.join(root,'source-after'),before=path.join(root,'source-before');
function edit(file,fn){const p=path.join(after,file);const s=fs.readFileSync(p,'utf8');fs.writeFileSync(p,fn(s));}
function replace(s,a,b){if(!s.includes(a))throw Error('Source fragment absent: '+a.slice(0,100));return s.replace(a,b);}
edit('docs/demo/index.html',s=>{
s=s.replaceAll('?v=22','?v=23');
s=replace(s,'>Editor</button>','>Documents</button>');
s=replace(s,'</nav>\n<details class="demo-options">','</nav>\n<details class="scene-picker"><summary aria-label="Choose workspace"><span id="current-scene">Inbox</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></summary><nav aria-label="Workspace"><button data-scene="inbox" aria-pressed="true">Inbox</button><button data-scene="editor" aria-pressed="false">Documents</button><button data-scene="analytics" aria-pressed="false">Analytics</button></nav></details>\n<details class="demo-options">');
s=replace(s,'title="Workspace options">•••</summary>','title="Workspace options"><span class="current-mode">After</span><span aria-hidden="true">•••</span></summary>');
return s;
});
edit('docs/demo/demo.js',s=>{
s=replace(s,"document.body.dataset.scene=scene;","document.body.dataset.scene=scene;\n  $('#current-scene').textContent=({inbox:'Inbox',editor:'Documents',analytics:'Analytics'})[scene];\n  $('.current-mode').textContent=mode==='after'?'After':'Before';");
s=replace(s,"if(scene==='editor')fitDocumentTitle();","if(scene==='editor'){fitDocumentTitle();placeDocumentMeta();}");
s=replace(s,"function changeScene(next){if(next===scene)return;","function changeScene(next){$('.scene-picker').open=false;if(next===scene)return;");
s=replace(s,"+icon('check')+'Save</button><details class=\"notes-data-menu\"><summary aria-label=\"Notes data\" title=\"Notes data\">","+icon('check')+'<span class=\"save-label\">'+(dirtyNotes.has(n?.id)?'Save':'Saved')+'</span></button><details class=\"notes-data-menu\"><summary aria-label=\"Document actions\" title=\"Document actions\">");
s=replace(s,"function fitDocumentTitle(){","function placeDocumentMeta(){\n  const status=$('.document-status'),menu=$('.notes-data-menu>div');if(!status||!menu)return;\n  const preview=$('#preview-note'),words=$('#word-count'),saved=$('#save-state');\n  if(mode==='after'){menu.prepend(preview);menu.append(words,saved);status.hidden=true;}\n  else{status.append(words,preview,saved);status.hidden=false;}\n}\nfunction fitDocumentTitle(){");
s=replace(s,"$('#save-state').textContent=dirty?'Unsaved changes':'Saved';$('#save-state').className=dirty?'':'saved';","$('#save-state').textContent=dirty?'Unsaved changes':'Saved';$('#save-state').className=dirty?'':'saved';\n  $('.save-label').textContent=dirty?'Save':'Saved';");
s=replace(s,"$('#save-state').className='saved';const row=","$('#save-state').className='saved';$('.save-label').textContent='Saved';const row=");
s=replace(s,"function bindEditor() {\n  syncEditorPreview();","function bindEditor() {\n  syncEditorPreview();\n  placeDocumentMeta();");
s=replace(s,"()=>{editorPreview=!editorPreview;syncEditorPreview();}","()=>{editorPreview=!editorPreview;syncEditorPreview();$('.notes-data-menu').open=false;}");
s=replace(s,"const compactOptions=matchMedia('(max-width:760px)');\nfunction syncOptions(){ $('.demo-options').open=!compactOptions.matches; }\ncompactOptions.addEventListener('change',syncOptions);syncOptions();","$('.demo-options').open=false;");
s=replace(s,"const sidebar=mobile?0:parseFloat(getComputedStyle(document.body).getPropertyValue('--sidebar'));","const sidebar=mobile||mode==='after'?0:parseFloat(getComputedStyle(document.body).getPropertyValue('--sidebar'));");
return s;
});
edit('docs/demo/sw.js',s=>s.replaceAll('home-22','home-23').replaceAll('?v=22','?v=23'));
edit('docs/demo/v08.css',s=>s+`
/* Home 23: one scene navigator; the authored document owns the working surface. */
.mode-after{--sidebar:0px}
.mode-after .app-shell{grid-template-columns:minmax(0,1fr)}
.mode-after .app-sidebar{display:none}
.mode-after:not(.embed){height:100svh;display:flex;flex-direction:column;overflow:hidden}
.mode-after:not(.embed) #workspace{flex:1;min-height:0;height:auto;width:100%;padding:16px 24px 22px;overflow:hidden}
.mode-after:not(.embed) .demo-foot{display:none}
.demo-bar{height:auto;min-height:64px;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:24px;padding:8px 24px}
.demo-bar .wordmark,.demo-bar .scenes{min-width:0;margin:0}
.demo-bar .scenes{justify-content:flex-start;flex-wrap:nowrap;overflow:visible;gap:4px}
.demo-bar .scenes button{white-space:nowrap;font-size:14px;line-height:1.4;min-height:44px}
.demo-options{margin:0}
.demo-options>summary{display:flex;width:auto;gap:10px;min-height:44px;padding:0 8px;font-size:14px;line-height:1.4}
.current-mode{letter-spacing:0}
.demo-options-panel{position:absolute;top:calc(100% + 8px);right:0;z-index:40;display:flex;flex-direction:column;align-items:stretch;gap:8px;width:max-content;max-width:calc(100vw - 24px);padding:12px;background:#fcfcfa;border:1px solid #bcc8d8;border-radius:7px;box-shadow:0 8px 24px #23395820}
.demo-options:not([open]) .demo-options-panel{display:none}
.demo-options .mode-switch{order:0;margin:0;flex-wrap:wrap}
.demo-options .source-link{display:block;padding:10px 8px}
.demo-options-panel #reset-data{text-align:left;font-size:13px;padding:8px;min-height:44px}
.options-storage{display:block;font-size:12px;color:#526581;padding:0 8px}
.scene-picker{display:none;position:relative;min-width:0}
.scene-picker>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;list-style:none;min-height:44px;padding:5px 8px;color:#253a59;font-size:16px;line-height:1.35;font-weight:650;cursor:pointer}
.scene-picker>summary::-webkit-details-marker{display:none}
.scene-picker>summary svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.7;flex:none}
.scene-picker nav{position:absolute;left:0;top:calc(100% + 5px);z-index:42;min-width:100%;width:max-content;max-width:calc(100vw - 80px);padding:6px;background:#fcfcfa;border:1px solid #bcc8d8;border-radius:6px;box-shadow:0 8px 24px #23395820}
.scene-picker:not([open]) nav{display:none}
.scene-picker button{display:block;width:100%;min-height:44px;text-align:left;padding:10px 12px;border:0;background:none;font:inherit;font-size:16px;line-height:1.35;color:#304968}
.scene-picker button[aria-pressed=true]{background:#e1eaf8;color:#243e65;font-weight:650}
.mode-after .document-title,.mode-after .document-title:focus{max-height:none;overflow:hidden;font-size:30px;line-height:1.35;letter-spacing:-.7px;margin-bottom:20px}
.mode-after .document-content{padding:28px 36px 24px;max-width:940px}
.mode-after .document-status[hidden]{display:none}
.mode-after .notes-data-menu #word-count,.mode-after .notes-data-menu #save-state{display:block;padding:7px 12px;font-size:13px;line-height:1.5;color:#526581}
.mode-after .notes-data-menu #word-count{border-top:1px solid #d8e1ed;margin-top:5px}
.mode-after .notes-data-menu #save-state{padding-top:0}
.mode-after .notes-data-menu #save-state.saved{color:#315e50}
.mode-after .notes-data-menu .preview-toggle{margin:0;border:0;background:none;border-radius:3px;font:inherit;text-align:left}
.mode-after .notes-data-menu .preview-toggle[aria-pressed=true]{background:#e1eaf8;color:#243e65}
.mode-after .note-row strong{font-size:15px;line-height:1.5;white-space:normal;overflow-wrap:anywhere}
.mode-after .note-row small{font-size:12px;line-height:1.5}
.mode-after .note-row p{font-size:13px;line-height:1.6}
.mode-after .document-tools{height:auto;min-height:48px;flex-wrap:wrap}
.mode-after .workspace-heading{min-height:56px;padding:6px 22px}
.mode-after .inbox-workspace{grid-template-columns:355px minmax(0,1fr)}
.mode-after .editor-workspace{grid-template-columns:255px minmax(0,1fr) 160px}
@media(max-width:1180px){
 .demo-bar .wordmark-label{display:none}
 .mode-after .editor-workspace{grid-template-columns:225px minmax(0,1fr)}
 .mode-after .inbox-workspace{grid-template-columns:310px minmax(0,1fr)}
 .mode-after .document-content{padding-inline:28px}
}
@media(max-width:760px){
 .demo-bar{min-height:52px;padding:4px 8px;gap:8px;grid-template-columns:36px minmax(0,1fr) 44px}
 .demo-bar .wordmark{justify-content:center}
 .demo-bar .scenes{display:none}
 .scene-picker{display:block}
 .demo-options>summary{width:44px;padding:0;justify-content:center}
 .demo-options .current-mode{display:none}
 .mode-after:not(.embed) #workspace{padding:0}
 .mode-after .inbox-workspace,.mode-after .editor-workspace{display:flex}
 .mode-after .workspace-heading{min-height:48px;padding:4px 16px}
 .mode-after .app-main:has(.editor-workspace.mobile-detail) .workspace-heading>div:first-child{display:none}
 .mode-after .app-main:has(.editor-workspace.mobile-detail) .heading-actions{margin-left:auto}
 .mode-after .document-content{padding:18px 20px 24px}
 .mode-after .document-title,.mode-after .document-title:focus{font-size:24px;line-height:1.45;letter-spacing:-.3px;margin-bottom:18px}
 .mode-after .document-tools{flex-wrap:nowrap;min-height:46px}
 .mode-after .notes-data-menu>div{max-height:calc(100svh - 130px);overflow:auto}
}
`);
const files=['docs/demo/demo.js','docs/demo/v08.css','docs/demo/index.html','docs/demo/sw.js','docs/index.html'];
for(const file of files){const relative=file.replace(/^docs\//,'');fs.copyFileSync(path.join(after,file),path.join('evidence/v08/ordinary-cold-21-followup/home23-preview',relative));}
console.log(JSON.stringify({updated:files,preview:'evidence/v08/ordinary-cold-21-followup/home23-preview'}));
