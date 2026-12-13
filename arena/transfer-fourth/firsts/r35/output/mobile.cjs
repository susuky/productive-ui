const assert=require("node:assert/strict");
require("./browser.cjs")(async p=>{
  for(const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844],[360,800],[320,620]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(80);
    const sizes=await p.evaluate(()=>[document.documentElement.scrollWidth,...Array.from(document.querySelectorAll(".scroll"),el=>el.scrollWidth-el.clientWidth)]);
    assert.deepEqual(sizes,[width,0,0]);
    console.log("No horizontal overflow",width,height);
    await p.screenshot({path:"output/size-"+width+".png",fullPage:true});
  }
  await p.setViewportSize({width:390,height:844});
  await p.click("#showUnknown");
  assert.equal(await p.locator("#fit .sample").count(),0);
  await p.click("#showUnknown");
  assert.equal(await p.locator("#fit .sample").count(),3);
  await p.hover('#fit .standard[data-index="5"]');
  assert.match(await p.locator("#tip").textContent(),/s5/);
  assert.equal(await p.locator("#standards tr.selected").count(),1);
  await p.press('#fit .standard[data-index="5"]','Enter');
  assert.equal(await p.locator("#unknowns .resultValue").first().textContent(),"20.00");
  await p.press('#fit .standard[data-index="5"]','Space');
  assert.equal(await p.locator("#unknowns .resultValue").first().textContent(),"18.666667");
  await p.click("#rename");await p.fill("#workName","手機分析");await p.press("#workName","Enter");
  await p.fill("#unknowns .reading >> nth=0","0.57");await p.reload();
  assert.equal(await p.locator("#name").textContent(),"手機分析");
  assert.equal(await p.inputValue("#unknowns .reading >> nth=0"),"0.57");
  await p.click("#undo");
  assert.equal(await p.inputValue("#unknowns .reading >> nth=0"),"0.50");
  await p.click("#new");await p.click("#action .primary");
  assert.match(await p.locator("#standards code").textContent(),/included/);
  await p.click("#new");await p.click("#demo");
  assert.equal(await p.locator("#standards tbody tr").count(),6);
  console.log("Mobile legend, hover, Enter, Space, rename, unfinished edit on reload, undo, empty analysis and demo passed");
});