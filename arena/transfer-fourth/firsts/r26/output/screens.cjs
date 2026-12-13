require('./harness.cjs')(async({fresh,capture,load,download,assert,sample})=>{
  for (const [width,height,name] of [[1366,768,'desktop'],[390,844,'mobile']]) {
    const p=await fresh(width,height,name==='mobile');
    await capture(p,name+'-empty');
    await load(p);
    await capture(p,name+'-import');
    assert.deepEqual(await download(p,'json',name+'-export'),sample);
    await p.click('#home');
    await capture(p,name+'-home');
    await p.locator('.pin').nth(2).click();
    await capture(p,name+'-edit');
    console.log(name,await p.locator('#position').innerText());
    await p.click('#add');
    await p.locator('#map').click({position:{x:220,y:180}});
    await capture(p,name+'-add');
    await p.context().close();
  }
});
