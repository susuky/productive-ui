const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
  try {
    const ctx=await browser.newContext({offline:true,viewport:{width:390,height:730},isMobile:true,hasTouch:true});
    const page=await ctx.newPage();
    page.setDefaultTimeout(2400);
    await page.goto(pathToFileURL(process.cwd()+'/app/index.html').href);
    await page.fill('#strength-stock','25');
    await page.fill('#available-stock','50.05');
    await page.locator('#available-stock').blur();
    assert.equal(await page.textContent('#left'),'0.00 mL left');
    assert.equal(await page.textContent('#totalWater .amount'),'439.95 mL');
    await page.reload();
    assert.equal(await page.inputValue('#strength-stock'),'25.00');
    assert.equal(await page.inputValue('#available-stock'),'50.05');
    console.log('PASS exact stock change, available volume, water recomputation and reload');
    await page.setInputFiles('#file','checks/second-plan.json');
    await page.waitForSelector('#empty');
    await page.tap('#add');
    await page.fill('dialog .wide input','Table 1');
    await page.fill('#editConc','12.5');
    await page.fill('#editVol','1.005');
    await page.tap('#apply');
    assert.equal(await page.inputValue('#volume-0'),'1.01');
    assert.equal(await page.textContent('#totalStock .amount'),'1.01 mL');
    await page.tap('#undo');
    assert.equal(await page.locator('.row').count(),0);
    await page.tap('#undo');
    assert.equal(await page.inputValue('#available-stock'),'50.05');
    console.log('PASS empty JSON import, touch add, decimal tie 1.005 rounded to 1.01, undo add and import');
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
