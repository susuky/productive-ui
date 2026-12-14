const run=require('./browser.cjs');
run(async({open})=>{
 const p=await open(0),press=key=>p.keyboard.press(key);
 await p.screenshot({path:'output/before.png'});
 await press('Tab'); await press('Tab'); await press('Enter'); await press('Enter');
 await p.keyboard.type('M-007');await press('Tab');await press('Enter');
 await press('Tab');await press('Enter');await p.keyboard.type('T-003');
 await press('Tab');await press('Enter');
 console.log('Existing checkout',await p.locator('dialog[open]').innerText());
 for(let j=0;j<15&&!await p.locator('#submitLoan:focus').count();j++)await press('Tab');
 await press('Enter');
 console.log('Result',await p.locator('#message').innerText());
 const phone=await open(2);await phone.locator('#newLoan').tap();await phone.screenshot({path:'output/before-small.png'});
},'input/product');
