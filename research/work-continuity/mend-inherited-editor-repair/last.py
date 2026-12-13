from pathlib import Path
p=Path('final/docs/apps/mend/assets/app.js')
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:80],s.count(a))
 s=s.replace(a,b)
sub("""// Only fields resumed when the dialog opened follow the shared draft.
// An input in this dialog takes ownership of that field until it is saved.
let inherited=new Set();""","""// A resumed value belongs to this form only until it is withdrawn or replaced.
// Never adopt a new draft from another tab in an already open editor.
let inherited=new Set();
function sameField(a,b){
  return Array.isArray(a)?Array.isArray(b)&&a.length===b.length&&a.every(id=>b.includes(id)):a===b;
}
function followsSaved(name,value,base,draft){
  if(!inherited.has(name))return sameField(value,base);
  if(sameField(value,draft))return false;
  inherited.delete(name);
  return true;
}""")
sub("""  if(draft.volunteers&&(draft.volunteers.length!==saved.volunteers.length||draft.volunteers.some(id=>!saved.volunteers.includes(id))))changes.volunteers=draft.volunteers;""","""  if(draft.volunteers&&!sameField(draft.volunteers,saved.volunteers))changes.volunteers=draft.volunteers;""")
sub("if(JSON.stringify(draft?.[name])===JSON.stringify(previous))delete draft[name];","if(sameField(draft?.[name],previous))delete draft[name];")
sub("if(JSON.stringify(value[name])!==JSON.stringify(draft))delete value[name];","if(!sameField(value[name],draft))delete value[name];")
sub("      const unchanged=checked.length===editorBase.volunteers.length&&checked.every(id=>editorBase.volunteers.includes(id));\n","")
sub("""        if(inherited.has(name))field.value=draft[name]??next[name];
        else if(field.value===editorBase[name])field.value=next[name];""","""        if(followsSaved(name,field.value,editorBase[name],draft[name]))field.value=next[name];""")
sub("""      if(unchanged||inherited.has('volunteers')){
        const ids=inherited.has('volunteers')&&draft.volunteers||next.volunteers;
        for(const field of document.querySelectorAll('[name=volunteer]'))field.checked=ids.includes(field.value);
      }
      for(const name of inherited)if(!(name in draft))inherited.delete(name);""","""      if(followsSaved('volunteers',checked,editorBase.volunteers,draft.volunteers)){
        for(const field of document.querySelectorAll('[name=volunteer]'))field.checked=next.volunteers.includes(field.value);
      }""")
sub("""      if(inherited.has('notes')){
        $('#note-text').value=noteDrafts.get(noteSelected)??next.notes;
        if(!noteDrafts.has(noteSelected))inherited.delete('notes');
      }else if($('#note-text').value===noteBase)$('#note-text').value=next.notes;""","""      if(followsSaved('notes',$('#note-text').value,noteBase,noteDrafts.get(noteSelected)))$('#note-text').value=next.notes;""")
sub("  const fields=event?.target?[event.target.name==='volunteer'?'volunteers':event.target.id]:['start','end'];", "  const fields=event?[event.target.name==='volunteer'?'volunteers':event.target.id]:['start','end'];")
sub("  const draft=editorDraft(),patch=Object.fromEntries(fields.filter(name=>[...EDIT_FIELDS,'volunteers'].includes(name)).map(name=>[name,draft[name]]));","  const draft=editorDraft(),patch=Object.fromEntries(fields.map(name=>[name,draft[name]]));")
sub("""onSave('#session-form',element=>{
  const data=Object.fromEntries(new FormData(element));
  const form={...Object.fromEntries(EDIT_FIELDS.map(k=>[k,data[k]])),volunteers:[...document.querySelectorAll('[name=volunteer]:checked')].map(x=>x.value)};
  const changes=changedFields(form,editorBase||sessions.find(s=>s.id===selected));""","""onSave('#session-form',()=>{
  const changes=changedFields(editorDraft(),editorBase);""")
sub("    submit(form);","    submit();")
sub("  const draft=editorDraft(),patch=Object.fromEntries(fields.map(name=>[name,draft[name]]));","  const draft=editorDraft(),patch=Object.fromEntries(fields.map(name=>[name,draft[name]]));")
p.write_text(s)
p=Path('final/docs/apps/mend/README.md')
s=p.read_text().replace('If one tab discards a resumed field, other tabs return to its saved value unless you edited that field there.', 'When another tab discards or replaces a draft, fields you resumed return to their saved values. Fields you edited here keep your changes.')
p.write_text(s)
p=Path('mend-test.mjs')
s=p.read_text()
s=s.replace("['discard','revert','edit-again','note-discard','note-edit-again']","['discard','revert','edit-again','note-discard','note-edit-again','note-replace']")
s=s.replace("edited=mode.endsWith('edit-again');","edited=mode.endsWith('edit-again')||mode==='note-replace';")
s=s.replace("   if(edited)await text(b).fill(local);", """   if(mode==='note-replace'){
    await press(a,'Close notes');await a.getByRole('dialog').waitFor({state:'hidden'});await press(a,'Resume 1 draft');
   }
   if(edited)await text(b).fill(local);""")
p.write_text(s)
p=Path('focused.mjs')
head=p.read_text().split("  r.resumedFields=[];")[0]
tail=p.read_text()[p.read_text().index(" results.push(r);"):]
p.write_text(head+s[s.index("  r.resumedFields=[];"):s.index(" }\n if(width===320){")]+tail)
