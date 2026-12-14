const run=require('./browser.cjs');
run(async({open,read,tabTo,activate,snap,assert,fs,widths})=>{
  let path='output/1440-filtered-field-notes.json';
  for(const w of [320,1440,390]){
    const p=await open(w);
    const act=s=>w===1440?activate(p,s):p.locator(s).tap();
    const chooser=p.waitForEvent('filechooser');
    await act('#open');await (await chooser).setFiles(path);
    await p.waitForSelector('#status:text("Opened")');
    const prior=JSON.parse(fs.readFileSync(path));
    assert.deepEqual(await read(p),prior);
    console.log('PASS actual imported file',path,'on clean',w,'with',prior.history.length,'undoable edits');
    const last=prior.history.at(-1);
    await act('#undo');
    const reverted=await read(p);
    assert.equal(reverted.history.length,prior.history.length-1);
    assert.deepEqual(reverted.regions.find(r=>r.id===last.id),last.before);
    await act('article[data-id=R02] .edit');
    await p.keyboard.press('End');
    await p.keyboard.insertText(' '+w);
    await act('button[type=submit]');
    const updated=await read(p);
    assert.equal(updated.regions[1].label,last.id==='R02'?last.before.label+' '+w:'Bell '+w);
    assert.deepEqual(updated.regions[1].tags,['north']);
    assert.deepEqual(updated.recording,prior.recording);
    assert.deepEqual(updated.regions.slice(3),prior.regions.slice(3));
    const down=p.waitForEvent('download');await act('#save');
    path='output/continued-on-'+w+'.json';
    await (await down).saveAs(path);
    assert.deepEqual(JSON.parse(fs.readFileSync(path)),updated);
    await snap(p,'handoff-'+w);
    console.log('PASS undo, continued R02 correction, saved',path);
    await p.context().close();
  }
});
