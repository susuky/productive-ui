from pathlib import Path
p=Path('tx3/docs/apps/mend/assets/app.js')
s=Path('tx2/docs/apps/mend/assets/app.js').read_text()
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('function followsSaved(name,value,base,draft){\n  if(!inherited.has(name))return sameField(value,base);', '''function followsSaved(name,value,base,draft,committed){
  if(!inherited.has(name))return sameField(value,base)||sameField(value,committed);''')
sub('function refreshOpenEditors(incoming){', '''// A delayed notification can confirm that our edit was saved. Only display
// values from the latest transaction, even after several edits in another tab.
function refreshOpenEditors(committed){''')
sub('    const next=incoming.find(s=>s.id===selected);','    const next=sessions.find(s=>s.id===selected),saved=committed?.find(s=>s.id===selected);')
sub('followsSaved(name,field.value,editorBase[name],draft[name])','followsSaved(name,field.value,editorBase[name],draft[name],saved?.[name])')
sub("followsSaved('volunteers',checked,editorBase.volunteers,draft.volunteers)", "followsSaved('volunteers',checked,editorBase.volunteers,draft.volunteers,saved?.volunteers)")
sub('    const next=incoming.find(s=>s.id===noteSelected);','    const next=sessions.find(s=>s.id===noteSelected),saved=committed?.find(s=>s.id===noteSelected);')
sub("followsSaved('notes',$('#note-text').value,noteBase,noteDrafts.get(noteSelected))","followsSaved('notes',$('#note-text').value,noteBase,noteDrafts.get(noteSelected),saved?.notes)")
sub('refreshOpenEditors(sessions)', 'refreshOpenEditors()')
sub('refreshOpenEditors(event.data||sessions)', 'refreshOpenEditors(event.data)')
p.write_text(s)
p=Path('tx3/docs/apps/mend/index.html');p.write_text(p.read_text().replace('v=workspace-transaction','v=committed-fields'))
