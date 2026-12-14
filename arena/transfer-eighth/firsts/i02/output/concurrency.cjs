require('./run.cjs')(async({open,url,data,assert})=>{
 const first=await open(),second=await first.context().newPage();
 await second.goto(url+'index.html');
 const pick=async(page,id)=>{await page.fill('#find',id);await page.click('#results button')};
 const startLoan=async(page,member)=>{
  await page.click('#newLoan');await pick(page,member);await pick(page,'T-002');await pick(page,'T-003');await page.click('#review');await page.fill('#note','Desk '+member)
 };
 await Promise.all([startLoan(first,'M-007'),startLoan(second,'M-001')]);
 await Promise.all([first.evaluate(()=>document.querySelector('form').requestSubmit()),second.evaluate(()=>document.querySelector('form').requestSubmit())]);
 await first.waitForFunction(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname))?.loans.length===9);
 const winner=(await data()).loans[0];
 const loserPage=winner.memberId==='M-007'?second:first;
 await loserPage.waitForSelector('#submitLoan:disabled');
 assert.equal(await loserPage.locator('#basket .error').count(),2);
 assert.equal(await loserPage.inputValue('#note'),winner.memberId==='M-007'?'Desk M-001':'Desk M-007');
 await loserPage.evaluate(()=>document.querySelector('form').requestSubmit());
 await loserPage.click('#asset');await pick(loserPage,'T-004');await loserPage.click('#review');
 while(await loserPage.locator('#basket .error').count())await loserPage.locator('#basket .remove').first().click();
 await loserPage.click('#submitLoan');await loserPage.waitForSelector('#editor',{state:'hidden'});
 await first.reload();
 const current=await data();
 assert.equal(current.loans.length,10);assert.deepEqual(current.loans[1],winner);
 assert.deepEqual(current.loans[0].items,[{assetId:'T-004',returnedOn:null}]);
 assert.deepEqual(current.loans.slice(2),require('../input/sample.json').loans);
 console.log('PASS concurrent same IDs in two tabs. One committed. Other stayed open with original note, removed two unavailable tools and successfully lent T-004. Reload kept both loans and untouched originals.')
})
