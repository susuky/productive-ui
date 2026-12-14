require('./server.cjs')(async open=>{
const p=await open(1440,900);const key=key=>p.keyboard.press(key);
await key('Tab');await key('Tab');await key('Enter');await key('Enter');await p.keyboard.type('M-003');await key('Tab');await key('Enter');await key('Tab');await key('Enter');await p.keyboard.type('T-003');await key('Tab');await key('Enter');
console.log(await p.locator('#editor').innerText());
for(let i=0;i<16 && await p.evaluate(()=>document.activeElement.id!=='submitLoan');i++) await key('Tab');
await key('Enter');console.log((await p.locator('#message').textContent()));await p.reload();console.log(await p.locator('tbody tr').first().innerText());
await key('Tab');await key('Tab');await key('Enter');console.log(await p.locator('#message').textContent())
})
