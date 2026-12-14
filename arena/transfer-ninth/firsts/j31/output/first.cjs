const check=require('./browser.cjs');
check(async({page,shot,width,touch})=>{
 await page.waitForSelector('#stripeList .stripe');
 console.log(await page.locator('.summary').innerText());
 console.log('Overflow',await page.evaluate(()=>Array.from(document.querySelectorAll('.stripeRow,.panel,.lot,.yarn,.metric,.bar,.summary,input')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText,e.scrollWidth,e.clientWidth]).slice(0,6)));
 await shot('first');
 if(!touch) {
  await page.locator('#sheet').click();
  await page.pdf({path:'output/first.pdf',format:'A4',printBackground:true});
 }
});
