require('./browser.cjs')(async({open,read,tabTo,activate,snap,assert,fs,widths})=>{
  for(const w of widths){
    const p=await open(w);
    await snap(p,'starter-'+w);
    if(w!==1440){await p.context().close();continue}
    const act=s=>activate(p,s);
    const chooser=p.waitForEvent('filechooser');
    await act('#open');await (await chooser).setFiles('input/session.json');
    await p.waitForSelector('#status:text("Opened")');
    console.log('Opened original session');
    await tabTo(p,'audio');await p.keyboard.press('Space');
    await p.waitForFunction(()=>!document.querySelector('audio').paused && document.querySelector('audio').currentTime>0.05);
    await p.keyboard.press('Space');
    await act('article[data-id=R03] button:text("Seek")');
    assert.equal(await p.locator('audio').evaluate(e=>e.currentTime),9.2);
    console.log('Played, paused, sought east Bell 9.2');
    await act('#add');await p.keyboard.type('Test');await act('button[type=submit]');
    assert.equal((await read(p)).regions.length,6);
    await act('article[data-id=R06] button:text("Delete")');
    assert.equal((await read(p)).regions.length,5);
    await act('#undo');assert.equal((await read(p)).regions[5].label,'Test');
    console.log('Added R06, deleted it, undid deletion');
    await act('article[data-id=R02] button:text("Edit")');
    await tabTo(p,'#note');await p.keyboard.press('End');await p.keyboard.type(' Nearby stall.');await act('button[type=submit]');
    const seed=await read(p);
    assert.equal(seed.history[1].before.id,'R02');
    const download=p.waitForEvent('download');await act('#save');await (await download).saveAs('output/starter-session.json');
    assert.deepEqual(JSON.parse(fs.readFileSync('output/starter-session.json')),seed);
    console.log('Edited north Bell, downloaded full original JSON with history',seed.history.map(e=>[e.type,e.id]));
    await p.context().close();
  }
});
