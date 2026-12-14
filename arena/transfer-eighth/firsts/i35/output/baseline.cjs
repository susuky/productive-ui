require('./host.cjs')(async open=>{
 const p=await open();
 await p.screenshot({path:'output/original.png'})
 await p.locator('#newLoan').click();await p.locator('#member').click();await p.keyboard.type('Jamie');await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.locator('#asset').click();await p.keyboard.type('T-003');await p.keyboard.press('Tab');await p.keyboard.press('Enter')
 await p.locator('#submitLoan').click(); console.log(await p.locator('#message').innerText());await p.locator('#loans button').first().click();console.log(await p.locator('#message').innerText());await p.reload();await p.locator('#undo').click();console.log(await p.locator('#message').innerText());
 const t=await open(320);await t.locator('#newLoan').tap();await t.locator('#member').tap();await t.locator('#find').fill('Jamie'); console.log(await t.locator('#results').innerText())
})
