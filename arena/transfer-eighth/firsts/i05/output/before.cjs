const run=require('./browser.cjs');
run(async({open,shot,sizes})=>{
 for (const [w,h] of sizes){
 const p=await open(w,h);
 const key=k=>p.keyboard.press(k);
 const act=async s=>{if(w<500)return p.locator(s).tap();for(let i=0;i<60;i++){
 if(await p.evaluate(sel=>document.activeElement.matches(sel),s))return key('Enter');await key('Tab');}throw Error('Could not reach '+s);};
 console.log('Loans',await p.locator('#loans tr').count());if(w===1440)await shot(p,'before-desktop');
 await act('#newLoan');await act('#member');await p.keyboard.type('Jamie');
 console.log(await p.locator('#results').innerText());await act('#results button:last-child');
 await act('#asset');await p.keyboard.type('drill');console.log(await p.locator('#results').innerText());
 await act('#results button:nth-child(2)');if(w===320)await shot(p,'before-phone');
 await act('#submitLoan');console.log(await p.locator('#message').innerText());
 await act('#loans tr:first-child button');console.log(await p.locator('#message').innerText());
 await act('#undo');console.log(await p.locator('#message').innerText());await p.context().close();
 }
});
