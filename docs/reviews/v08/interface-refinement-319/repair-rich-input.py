from pathlib import Path
repo=Path('/home/nvidia/ping/productive-ui');W=repo/'.artifacts/integration-318-exact-source'
E=repo/'evidence/v08/interface-refinement-319'
p=W/'docs/demo/demo.js';before=p.read_text()
(E/'stillwork-before-plain-input-fix.js').write_text(before)
old="    field?.addEventListener('beforeinput',beginNoteEdit);"
new="""    field?.addEventListener('beforeinput',event=>{
      beginNoteEdit(event);
      if(field.id==='document-preview'&&event.cancelable&&event.inputType==='insertText'&&typeof event.data==='string'&&event.data.includes('\\n')){
        event.preventDefault();
        document.execCommand('insertHTML',false,'<span data-plain-input="true" style="white-space:pre-wrap">'+esc(event.data)+'</span>');
      }
    });"""
assert old in before
p.write_text(before.replace(old,new,1))
p=W/'docs/demo/sw.js';before=p.read_text()
(E/'stillwork-before-plain-input-sw.js').write_text(before)
assert "refinement319'" in before
p.write_text(before.replace("refinement319'","refinement319-text'",1))
print('Native multiline text insertion reuses the existing plain-text HTML insertion path. Markdown block serialization remains unchanged.')
