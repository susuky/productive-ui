const {run}=require('./harness.cjs');
const assert=require('node:assert/strict');
run('site',async(context,url)=>{
 const c=await context(1440,900);let p=await c.newPage();
 const edit=async sql=>{await p.keyboard.press('Control+a');await p.keyboard.insertText(sql)};
 const exec=async sql=>{await edit(sql);await p.keyboard.press('Control+Enter')};
 const reopen=async()=>{await p.close();p=await c.newPage();await p.goto(url+'index.html');await p.locator('#db-name.ready').waitFor()};
 await p.goto(url+'#fixtures/workshop.sqlite');await p.locator('#result td').first().waitFor();
 await exec("BEGIN; UPDATE bookings SET paid_twd = 909 WHERE booking_id = 101;");
 await p.locator('#save-state').getByText('Uncommitted changes').or(p.getByText('Uncommitted changes')).first().waitFor();
 await reopen();await exec("SELECT paid_twd FROM bookings WHERE booking_id = 101;");
 assert.match(await p.locator('#result').innerText(),/900/);
 console.log('Uncommitted change excluded from local reopen');
 await exec('UPDATE bookings SET paid_twd = paid_twd+1 WHERE booking_id = 101;');
 await reopen();await exec("SELECT paid_twd FROM bookings WHERE booking_id = 101;");
 assert.match(await p.locator('#result').innerText(),/901/);
 console.log('Committed change available exactly once after immediate close');
 await edit("SELECT '≤ 5' AS example;\nDELETE FROM bookings;");
 await p.keyboard.press('Control+Home');await p.keyboard.press('Shift+End');
 const selected=await p.evaluate(()=>getSelection().toString());await p.waitForTimeout(80);
 await reopen();assert.equal(await p.evaluate(()=>getSelection().toString()),selected);
 await p.keyboard.press('Control+Enter');assert.match(await p.locator('#result').innerText(),/≤ 5/);
 console.log('Selection restored and executed:',selected);
 await exec("SELECT count(*) FROM bookings;");assert.match(await p.locator('#result').innerText(),/17/);
 console.log('Unselected DELETE left all 17 bookings intact');
 await c.close();
})
