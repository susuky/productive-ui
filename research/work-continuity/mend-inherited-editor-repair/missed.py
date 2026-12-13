from pathlib import Path
p=Path('tx4/docs/apps/mend/assets/app.js')
s=Path('tx3/docs/apps/mend/assets/app.js').read_text()
old="""    // Another tab may withdraw a resumed field while this save is queued.
    for(const name of command.inherited||[]){
      const draft=type==='note'?noteDrafts.get(id):sessionDrafts.get(id)?.[name];
      if(!sameField(value[name],draft))delete value[name];
    }"""
new="""    // A queued save can outlive a withdrawal or miss an intervening commit.
    const previous=history.at(-1)?.find(s=>s.id===id);
    for(const name of Object.keys(value||{})){
      const draft=type==='note'?noteDrafts.get(id):sessionDrafts.get(id)?.[name];
      const completed=draft===undefined&&sameField(value[name],previous?.[name]);
      if(completed||(command.inherited?.includes(name)&&!sameField(value[name],draft)))delete value[name];
    }"""
assert old in s
p.write_text(s.replace(old,new))
