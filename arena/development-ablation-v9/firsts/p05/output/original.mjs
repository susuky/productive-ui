import {run,sql} from './browser.mjs';
await run('input/product',async page=>{
 const p=await page(320,480);await p.load();await p.snap('old-blank');
 await p.hit('#workspace');await p.locator('#toolbar input').setInputFiles('input/product/fixtures/workshop.sqlite');
 await p.waitForSelector('#result td');await p.snap('old-file');
 await p.hit('#editor');await p.locator('#editor').fill(sql);await p.hit('#execute');
 await p.hit('#save-query'); await p.fill('#query-name','Woodcut · workshop 11');await p.fill('#query-note','Check both Alex Lin bookings before emailing the list.');await p.hit('#submit-query');
 await p.snap('old-result');
 console.log('before',await p.evaluate(()=>[document.body.innerText,document.querySelector('#result').getBoundingClientRect().toJSON(),document.querySelector('#result').scrollWidth]));
 await p.hit('#show-tables');await p.hit('[data-arg="bookings"]');await p.snap('old-schema');await p.hit('#execute');await p.ready();await p.reload();await p.ready();await p.snap('old-restore');
 console.log('after reload',await p.locator('#editor').innerText());
})
