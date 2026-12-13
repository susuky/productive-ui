from pathlib import Path
p=Path('candidate/docs/apps/mend/assets/app.js')
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:80],s.count(a))
 s=s.replace(a,b)
sub("let draftStorageError=false,editorBase=null;","""let draftStorageError=false,editorBase=null;
// Only fields resumed when the dialog opened follow the shared draft.
// An input in this dialog takes ownership of that field until it is saved.
let inherited=new Set();""")
sub("    readSaved();refreshOpenEditors(sessions);","    readSaved();try{readDrafts()}catch{}refreshOpenEditors(sessions);")
sub("    }else if(value===undefined)drafts.delete(id);","""    }else if(type==='noteDraft'&&'discard' in command){
      if(drafts.get(id)===command.discard)drafts.delete(id);
    }else if(value===undefined)drafts.delete(id);""")
sub("    const updated={...current,...value};","""    // Discard can win the lock after submit but before this save runs.
    for(const name of command.inherited||[]){
      const draft=type==='note'?noteDrafts.get(id):sessionDrafts.get(id)?.[name];
      if(JSON.stringify(value[name])!==JSON.stringify(draft))delete value[name];
    }
    const updated={...current,...value};""")
sub("""      for(const name of EDIT_FIELDS){const field=$('#'+name);if(field.value===editorBase[name])field.value=next[name]}
      if(unchanged)for(const field of document.querySelectorAll('[name=volunteer]'))field.checked=next.volunteers.includes(field.value);""","""      const draft=sessionDrafts.get(selected)||{};
      const oldStart=$('#start').value,oldEnd=$('#end').value;
      for(const name of EDIT_FIELDS){
        const field=$('#'+name);
        if(inherited.has(name))field.value=draft[name]??next[name];
        else if(field.value===editorBase[name])field.value=next[name];
      }
      if(unchanged||inherited.has('volunteers')){
        const ids=inherited.has('volunteers')&&draft.volunteers||next.volunteers;
        for(const field of document.querySelectorAll('[name=volunteer]'))field.checked=ids.includes(field.value);
      }
      for(const name of inherited)if(!(name in draft))inherited.delete(name);""")
sub("""      $('#editor-kicker').textContent=$('#station').value;
      availability();""","""      $('#editor-kicker').textContent=$('#station').value;
      if(oldStart!==$('#start').value||oldEnd!==$('#end').value)choices();else availability();""")
sub("""      if($('#note-text').value===noteBase)$('#note-text').value=next.notes;""","""      if(inherited.has('notes')){
        $('#note-text').value=noteDrafts.get(noteSelected)??next.notes;
        if(!noteDrafts.has(noteSelected))inherited.delete('notes');
      }else if($('#note-text').value===noteBase)$('#note-text').value=next.notes;""")
sub("""  try{if(event.key===KEY){readSaved();const update=JSON.parse(event.newValue||'null');refreshOpenEditors(update?.sessions||sessions);lastChange=null}readDrafts();updateSaveStatus();if(!$('#editor').open&&!$('#note-editor').open)render()}catch{}""","""  try{
    if(event.key===KEY){readSaved();lastChange=null}
    readDrafts();
    if(event.key===KEY||inherited.size)refreshOpenEditors(event.key===KEY?JSON.parse(event.newValue||'null')?.sessions||sessions:sessions);
    updateSaveStatus();
    if(!$('#editor').open&&!$('#note-editor').open)render();
  }catch{}""")
sub("  rememberDraft('sessionDraft',selected,patch,'#form-message');","  for(const name of fields)inherited.delete(name);\n  rememberDraft('sessionDraft',selected,patch,'#form-message');")
sub("  for(const name of EDIT_FIELDS)$('#'+name).value=s[name];","  inherited=new Set(Object.keys(draft));\n  for(const name of EDIT_FIELDS)$('#'+name).value=s[name];")
sub("  changeWorkspace({type:'session',id:selected,value:changes},result=>{","  changeWorkspace({type:'session',id:selected,value:changes,inherited:[...inherited]},result=>{")
sub("  $('#note-text').value=noteDrafts.has(id)?noteDrafts.get(id):s.notes;","  inherited=new Set(noteDrafts.has(id)?['notes']:[]);\n  $('#note-text').value=noteDrafts.get(id)??s.notes;")
sub("  rememberDraft('noteDraft',noteSelected,value===noteBase?undefined:value,'#note-message');","  inherited.delete('notes');\n  rememberDraft('noteDraft',noteSelected,value===noteBase?undefined:value,'#note-message');")
sub("$('#cancel-note').onclick=()=>changeWorkspace({type:'noteDraft',id:noteSelected},closeNoteEditor);","$('#cancel-note').onclick=()=>changeWorkspace({type:'noteDraft',id:noteSelected,discard:$('#note-text').value},closeNoteEditor);")
sub("  changeWorkspace({type:'note',id:noteSelected,value:value===noteBase?{}:{notes:value}},saved=>{","  changeWorkspace({type:'note',id:noteSelected,value:value===noteBase?{}:{notes:value},inherited:[...inherited]},saved=>{")
p.write_text(s)
p=Path('candidate/docs/apps/mend/index.html')
p.write_text(p.read_text().replace('app.js?v=field-drafts','app.js?v=resumed-fields'))
p=Path('candidate/docs/apps/mend/README.md')
p.write_text(p.read_text().replace('Drafts retain changes to separate fields or sessions across tabs.', 'Drafts retain changes to separate fields or sessions across tabs. If one tab discards a resumed field, other tabs return to its saved value unless you edited that field there.'))

