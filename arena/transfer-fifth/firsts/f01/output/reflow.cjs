const fs=require('node:fs'),assert=require('node:assert/strict');
require('./harness.cjs')(async({make,shot,audit,errors,enlargeText,restoreText})=>{
  for(let [width,height] of [[320,568],[390,660],[1366,820]]){
    const page=await make(width,height,width<500);
    await shot(page,'final'+width,true);
    await audit(page,'final'+width);
    await page.evaluate(enlargeText,2);await shot(page,'reflow'+width,true);await audit(page,'reflow'+width,false);
    await page.evaluate(restoreText);await page.evaluate(enlargeText,{factor:2,includeRoot:false});
    await shot(page,'reflowFixed'+width,true);await audit(page,'reflowFixed'+width,false);
    await page.evaluate(restoreText);
    if(width!==320){await page.context().close();continue}
    await page.locator('#toggleImpact').tap();await page.locator('.rank').last().tap();
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Nominal for spacer');
    await page.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('unavailable')}});
    await page.locator('[data-row="3"] [name=nominal]').fill('123');await page.keyboard.press('Enter');
    assert.ok(await page.locator('#storage').isVisible());assert.match(await page.locator('#sync').innerText(),/Not saved/);
    await page.evaluate(()=>{Storage.prototype.setItem=window.originalSet});
    await page.locator('#retry').tap();await page.reload();
    assert.equal(await page.locator('[data-row="3"] [name=nominal]').inputValue(),'123');
    await page.keyboard.press('Control+z');assert.equal(await page.locator('[data-row="3"] [name=nominal]').inputValue(),'50');
    await page.keyboard.press('Control+Shift+z');assert.equal(await page.locator('[data-row="3"] [name=nominal]').inputValue(),'123');
    console.log('retry, reload, undo and redo succeeded');
    await page.context().close();
  }
  assert.deepEqual(errors,[]);
});
