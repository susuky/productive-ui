const run=require('./browser.cjs'),a=require('node:assert/strict'),fs=require('node:fs');
run(async(open,env)=>{
 const first=await open(1440,900),p=await first.context().newPage();
 p.setDefaultTimeout(3000);p.on('pageerror',e=>env.errors.push(e.message));await p.goto(env.url);
 const state=()=>first.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
 const pick=async(page,id)=>{await page.keyboard.type(id);await page.keyboard.press('Enter')};
 const key=k=>first.keyboard.press(k);
 const sample=JSON.parse(fs.readFileSync('input/sample.json'));
 const earlier=structuredClone(sample);
 earlier.asOf='2027-01-01';earlier.extra={shelf:'A'};earlier.assets[3].home='A4';earlier.loans[0].items[0].memo='carried forward';
 await first.evaluate(src=>localStorage.setItem('northbank:'+location.pathname,JSON.stringify(src)),earlier);
 await first.reload();
 await key('n');await pick(first,'M-001');await pick(first,'T-004');await pick(first,'T-005');
 await key('Shift+Tab');await key('Tab');
 for(let i=0;i<18;i++){if(await first.evaluate(()=>document.activeElement.id==='note'))break;await key('Tab')}
 await first.keyboard.type('keep my draft');
 a.equal(await first.locator('#due').inputValue(),'2027-01-08');
 await p.keyboard.press('n');await pick(p,'M-007');await pick(p,'T-004');await p.keyboard.press('Control+Enter');
 await first.locator('#formError').waitFor();
 a.equal(await first.locator('#submitLoan').isDisabled(),true);
 a.equal(await first.locator('#note').inputValue(),'keep my draft');
 const afterSecond=await state();a.equal(afterSecond.loans.length,9);
 a.deepEqual(afterSecond.loans[0].items,[{assetId:'T-004',returnedOn:null}]);
 await key('Control+Enter');a.deepEqual(await state(),afterSecond);
 for(let i=0;i<18;i++){if(await first.evaluate(()=>document.activeElement.matches('.remove[aria-label*="T-004"]')))break;await key('Shift+Tab')}
 await key('Enter');a.equal(await first.locator('#basket .item').count(),1);
 await key('Control+Enter');
 const final=await state();a.equal(final.loans.length,10);a.equal(final.loans[0].items[0].assetId,'T-005');a.equal(final.loans[0].borrowedOn,earlier.asOf);
 a.equal(final.loans[0].note,'keep my draft');a.deepEqual(final.loans.slice(2),earlier.loans);a.deepEqual(final.assets,earlier.assets);a.deepEqual(final.extra,earlier.extra);
 await p.locator('#loans tr').filter({hasText:'T-005'}).waitFor();
 console.log('PASS two tabs, same copy selected, blocked after second tab checkout, first draft kept, corrected commit, extras and new asOf preserved');
});
