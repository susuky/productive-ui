from pathlib import Path
p=Path('tx5/docs/apps/mend/assets/app.js')
s=Path('tx4/docs/apps/mend/assets/app.js').read_text()
s=s.replace('      const completed=draft===undefined&&sameField(value[name],previous?.[name]);','''      const changedElsewhere=command.base&&!sameField(command.base[name],current[name]);
      const completed=changedElsewhere&&draft===undefined&&sameField(value[name],previous?.[name]);''')
s=s.replace("type:'session',id:selected,value:changes,inherited", "type:'session',id:selected,base:editorBase,value:changes,inherited")
s=s.replace("type:'note',id:noteSelected,value:value===noteBase", "type:'note',id:noteSelected,base:{notes:noteBase},value:value===noteBase")
p.write_text(s)
p=Path('tx5/docs/apps/mend/index.html')
p.write_text(p.read_text().replace('v=committed-fields','v=resumed-workspace'))
s=Path('tx4-test.mjs').read_text()
s=s.replace("'note-edit-again','note-replace']", "'note-edit-again','note-replace','retype','note-retype']")
key="   const text=page=>page.getByLabel(field,{exact:true});"
assert s.count(key)==1
s=s.replace(key,key+"""
   if(mode.endsWith('retype')){
    const current=structuredClone(original);
    for(const notes of [draft,'FINAL']){
     await press(b,'Edit notes for '+session.title);await enter(b,'Handover notes',notes);await press(b,'Save note');
     current.history.push(structuredClone(current.sessions));current.sessions.find(s=>s.id===session.id).notes=notes;
    }
    await press(a,(note?'Edit notes for ':'Edit ')+session.title);
    if(!note)await a.locator('#session-details summary').click();
    assert.equal(await text(a).inputValue(),'FINAL');await text(a).fill(draft);
    await press(b,'Resume 1 draft');assert.equal(await text(b).inputValue(),draft);await text(b).fill(local);
    await press(b,'Discard');await b.getByRole('dialog').waitFor({state:'hidden'});
    assert.deepEqual(await get('withdrawn'),current);assert.equal(await text(a).inputValue(),draft);
    await press(a,note?'Save note':'Save');
    const saved=structuredClone(current);saved.history.push(current.sessions);saved.sessions.find(s=>s.id===session.id).notes=draft;
    assert.deepEqual(await get('saved'),saved);await press(a,'Undo last change');assert.deepEqual(await get('undo'),current);
    r.resumedFields.push({mode,passed:true});await c.close();continue;
   }""")
Path('mend-test.mjs').write_text(s)
p=Path('focused.mjs');old=p.read_text()
head=old.split('  r.resumedFields=[];')[0]
tail=old[old.index(' results.push(r);'):]
Path('tx5-focus.mjs').write_text((head+s[s.index('  r.resumedFields=[];'):s.index(' }\n if(width===320){')]+tail).replace("chromium.launch({headless:true", "chromium.launch({channel:'chrome',headless:true"))
