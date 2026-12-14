require('./browser.cjs')(async open=>{
 const page=await open(1440,900), key=k=>page.keyboard.press(k);
 console.log(await page.locator('body').innerText());
 await page.screenshot({path:'output/original.png'});
 for(const k of ['Tab','Tab','Enter','Enter'])await key(k);
 console.log(await page.locator('dialog[open]').allTextContents());
 await page.keyboard.type('M-007');await key('Tab');await key('Enter');await key('Tab');await key('Enter');
 await page.keyboard.type('T-003');await key('Tab');await key('Enter');
 console.log(await page.locator('dialog[open]').allTextContents());
 for(let i=0;i<14;i++){if(await page.evaluate(()=>document.activeElement.id==='submitLoan'))break;await key('Tab')}
 await key('Enter'); console.log('Legacy checkout',await page.locator('#message').innerText());
 const stored=await page.evaluate(()=>localStorage.getItem('northbank:'+location.pathname));
 if(!stored)throw Error('No original record');
 require('node:fs').writeFileSync('output/legacy.json',stored);
 await page.context().close()
})
