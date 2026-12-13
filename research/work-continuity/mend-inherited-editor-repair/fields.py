from pathlib import Path
p=Path('fields/docs/apps/mend/assets/app.js')
s=p.read_text().replace("const DRAFT_KEY='mend-session-drafts-v1',NOTE_DRAFT_KEY='mend-note-drafts-v1';","const DRAFT_PREFIX='mend-drafts-v2/';")
s=s.replace("""function readDrafts(){
  setDrafts(JSON.parse(localStorage.getItem(DRAFT_KEY)||'[]'),JSON.parse(localStorage.getItem(NOTE_DRAFT_KEY)||'[]'));
}""","""// A tab can acquire the lock before its storage cache sees another tab's write.
// Give each unfinished field its own key so typing never rewrites its neighbours.
function readDrafts(){
  const edits=new Map(),notes=new Map();
  for(const key of Object.keys(localStorage)){
    if(!key.startsWith(DRAFT_PREFIX))continue;
    const [,id,name]=key.split('/'),value=JSON.parse(localStorage.getItem(key));
    if(name==='handover')notes.set(id,value);
    else edits.set(id,{...edits.get(id),[name]:value});
  }
  setDrafts(edits,notes);
}""")
s=s[:s.index('function migrateDrafts(){')]+"""function migrateDrafts(){
  for(const storage of [localStorage,sessionStorage]){
    for(const key of ['mend-session-drafts-v1','mend-note-drafts-v1']){
      const previous=storage.getItem(key);if(previous===null)continue;
      for(const [id,value] of JSON.parse(previous)){
        if(key==='mend-session-drafts-v1')sessionDrafts.set(id,{...sessionDrafts.get(id),...value});
        else noteDrafts.set(id,value);
      }
      if(storeDrafts())storage.removeItem(key);
    }
  }
}
"""+s[s.index('// A tab can unload'):]
s=s.replace("""    localStorage.setItem(DRAFT_KEY,JSON.stringify([...sessionDrafts]));
    localStorage.setItem(NOTE_DRAFT_KEY,JSON.stringify([...noteDrafts]));""","""    const fields=new Map();
    for(const [id,draft] of sessionDrafts){
      for(const [name,value] of Object.entries(draft))fields.set(DRAFT_PREFIX+id+'/'+name,value);
    }
    for(const [id,text] of noteDrafts)fields.set(DRAFT_PREFIX+id+'/handover',text);
    for(const key of Object.keys(localStorage)){
      if(key.startsWith(DRAFT_PREFIX)&&!fields.has(key))localStorage.removeItem(key);
    }
    for(const [key,value] of fields){
      const next=JSON.stringify(value);
      if(localStorage.getItem(key)!==next)localStorage.setItem(key,next);
    }""")
s=s.replace("if(![KEY,DRAFT_KEY,NOTE_DRAFT_KEY].includes(event.key))return;","if(event.key!==KEY&&!event.key?.startsWith(DRAFT_PREFIX))return;")
p.write_text(s)
p=Path('fields/docs/apps/mend/index.html')
p.write_text(p.read_text().replace('v=resumed-fields','v=draft-fields-v2'))
p=Path('fields/docs/apps/mend/README.md')
s=p.read_text()
s=s[:s.index('1. Click a note,')]+"""1. Open **Edit** or select a note. On phones, expand **Notes** first. **×** keeps a draft for **Resume**. **Discard** withdraws the draft you see. **Save** or **Save note** commits your changes. On HTTPS or localhost, other tabs keep their own unfinished edits. **Undo** reverses one saved change at a time.
"""+s[s.index('2. To transfer the work,'):]
p.write_text(s)
