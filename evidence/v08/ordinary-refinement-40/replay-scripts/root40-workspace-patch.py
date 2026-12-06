w40=ordinary40/'after/workspace/demo'
js=(w40/'demo.js').read_text()
js=js.replace("heading('Inbox','','')","heading('Start a client conversation','','')")
js=js.replace("heading('Inbox','Keep conversations", "heading('Conversations','Keep conversations")
js=js.replace("inbox:'Inbox'","inbox:'Conversations'")
js=js.replace("icon('inbox')+'Inbox", "icon('inbox')+'Conversations")
js=js.replace('aria-label="Back to inbox"','aria-label="Back to conversations"')
old='<span class="avatar \' +'
avatar="""<span class="avatar '+esc(t.color)+'">'+esc(t.name.split(' ').map(p=>p[0]).join(''))+'</span>"""
assert js.count(avatar)==1
js=js.replace(avatar,'')
js=js.replace('<label class="full-field">Message<textarea name="body" rows="6" placeholder="Write the first message…"', '<label class="full-field">Message or call note<textarea name="body" rows="6" placeholder="Keep the client’s request and the next reply together…"')
anchor="  $('.current-mode').textContent=mode==='after'?'':'Before';"
assert anchor in js
js=js.replace(anchor,anchor+"\n  $$('[data-comparison]').forEach(el=>el.hidden=params.get('compare')!=='1');")
old="""  $('.notes-empty').hidden=!query||count>0;
}"""
new="""  $('.notes-empty').hidden=!query||count>0;
  const selected=$('[data-note="'+selectedNote+'"]');
  const showSelection=!query||!!(selected&&!selected.hidden);
  const panel=$('.editor-panel');
  if(panel)panel.hidden=!showSelection;
  let empty=$('.editor-search-empty');
  if(!empty){
    empty=document.createElement('div');empty.className='editor-search-empty empty';empty.setAttribute('role','status');
    $('.editor-workspace').append(empty);
  }
  empty.hidden=showSelection;
  empty.textContent=count?'Choose a document from the results.':'No documents match this search.';
  syncDocumentOutline();
}"""
assert js.count(old)==1
js=js.replace(old,new)
old="""  const tools=$('.document-tools'),back=$('#back-notes'),undo=$('#undo-edit');
  if(compact){
    $('.workspace-heading').prepend(back);
    tools.insertBefore(undo,$('.outline-menu'));
    menu.prepend(create,tools);
  }else{
    tools.prepend(back);
    tools.insertBefore(undo,$('.outline-menu'));
    $('.editor-panel').prepend(tools);
  }"""
new="""  const tools=$('.document-tools'),back=$('#back-notes'),undo=$('#undo-edit'),outline=$('.outline-menu');
  if(compact){
    $('.workspace-heading').prepend(back);
    tools.append(undo);
    actions.insertBefore(outline,details);
    menu.prepend(create,tools);
  }else{
    tools.prepend(back);
    tools.append(undo,outline);
    $('.editor-panel').prepend(tools);
  }"""
assert js.count(old)==1
js=js.replace(old,new)
old="  const show=mode==='before'||/^#{1,3} /m.test(noteById()?.body||'');"
new="  const selected=$('[data-note=\"'+selectedNote+'\"]');\n  const show=(mode==='before'||/^#{1,3} /m.test(noteById()?.body||''))&&(!notesQuery.trim()||!!(selected&&!selected.hidden));"
assert js.count(old)==1
js=js.replace(old,new)
(w40/'demo.js').write_text(js)
h=(w40/'index.html').read_text()
h=h.replace('>Inbox</button>','>Conversations</button>').replace('>Inbox</span>','>Conversations</span>')
h=h.replace('<div class="mode-switch" aria-label="Interface version">','<div class="mode-switch" aria-label="Interface version" data-comparison hidden>')
h=h.replace('<a class="source-link"','<a class="source-link" data-comparison hidden')
h=h.replace('?v=33','?v=34')
(w40/'index.html').write_text(h)
sw=(w40/'sw.js').read_text().replace('stillwork-33','stillwork-34').replace('?v=33','?v=34')
(w40/'sw.js').write_text(sw)
css="""

/* Stillwork 34: conversation work begins with a clear object and readable body. */
[data-comparison][hidden],.editor-panel[hidden],.editor-search-empty[hidden]{display:none!important}
.mode-after .app-shell:has(.inbox-start){background:transparent;border:0;box-shadow:none}
.mode-after .app-main:has(.inbox-start){background:transparent}
.mode-after .app-main:has(.inbox-start) .workspace-heading{padding-top:24px;padding-bottom:18px}
.mode-after .app-main:has(.inbox-start) .workspace-heading h1{font-size:30px;line-height:1.25}
.mode-after .inbox-start{background:transparent}
.mode-after .start-conversation{padding:24px 28px;background:#fffef9;border:1px solid #cbd5c8;border-top:3px solid #375a45;border-radius:5px;box-shadow:0 8px 24px #23352a08}
.mode-after .start-conversation .conversation-fields{gap:18px}
.mode-after .start-conversation textarea{min-height:144px}
.mode-after .start-actions{margin-top:18px}
.mode-after .thread-content h2{font-size:26px;line-height:1.3;letter-spacing:-.35px;max-width:46rem;margin-bottom:12px;overflow-wrap:anywhere}
.mode-after .thread-meta{margin-bottom:20px}
.editor-search-empty{display:grid;align-content:center;justify-content:center;min-width:0;padding:24px;color:#526554}
.mode-after[data-scene="analytics"] .workspace-heading{height:auto;min-height:52px;flex:none}
.mode-after[data-scene="analytics"] .workspace-toolbar{height:auto;min-height:48px;flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:8px 16px}
.mode-after[data-scene="analytics"] .activity-range{position:static;flex:1 1 14em;white-space:normal;min-width:0;overflow-wrap:anywhere}
.mode-after[data-scene="analytics"] .workspace-toolbar .view-tabs{position:static;flex:0 0 auto;margin-left:auto}
@media(max-width:760px){
 .mode-after .app-main:has(.inbox-start) .workspace-heading{display:flex;padding:18px 20px 12px}
 .mode-after .app-main:has(.inbox-start) .workspace-heading h1{font-size:23px;line-height:1.3}
 .mode-after .inbox-start{padding:0 16px 24px}
 .mode-after .start-conversation{padding:18px 16px}
 .mode-after .start-conversation .conversation-fields{gap:14px}
 .mode-after .start-conversation textarea{min-height:8em}
 .mode-after .thread-content{padding:18px 20px 16px}
 .mode-after .thread-content h2{font-size:20px;line-height:1.3;letter-spacing:0}
 .mode-after .thread-meta{margin-bottom:16px}
 .editor-search-empty{display:none!important}
 .mode-after.compact-document .workspace-heading{padding-inline:8px}
 .mode-after.compact-document .heading-actions{gap:4px}
 .mode-after.compact-document .heading-actions>.outline-menu{display:block;position:relative;margin:0;flex:none}
 .mode-after.compact-document .heading-actions>.outline-menu>summary{width:44px;min-height:44px}
 .mode-after.compact-document .heading-actions>.outline-menu>.outline-menu-items{position:absolute;right:0;top:100%;width:min(290px,calc(100vw - 24px));max-height:60svh;overflow:auto}
 .mode-after.compact-document #save-note{padding-inline:10px;width:44px;min-width:44px}
 .mode-after.compact-document #save-note .save-label{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
 .mode-after[data-scene="analytics"] .workspace-heading{padding:6px 12px}
 .mode-after[data-scene="analytics"] .workspace-toolbar{padding:8px 12px}
}
"""
(w40/'v08.css').write_text((w40/'v08.css').read_text()+css)
syntax=subprocess.run(['node','--check',str(w40/'demo.js')],cwd=repo,capture_output=True,text=True)
write_json(ordinary40/'evidence/workspace-first-candidate-syntax.json',{'exitCode':syntax.returncode,'stdout':syntax.stdout,'stderr':syntax.stderr})
print('WORKSPACE40_SYNTAX',syntax.returncode,syntax.stderr)
assert syntax.returncode==0
