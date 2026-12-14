import {run,sql} from './browser.mjs';
const prefix=process.argv[2]||'first';
await run('site',async page=>{
 await Promise.all([[320,480],[390,640],[1440,900]].map(async ([w,h])=>{
 const p=await page(w,h);await p.load(w===390?'play/':'');const snap=name=>p.snap(prefix+'-'+w+'-'+name);
 await snap('blank');
 if (w<750)await p.hit('#workspace');
 await p.locator('#toolbar input').setInputFiles('site/fixtures/workshop.sqlite');
 await p.waitForSelector('#result td');await snap('file');
 await p.locator('#editor').fill(sql);await p.hit('#execute');
 await p.hit('#save-query'); await p.fill('#query-name','Woodcut · workshop 11');await p.fill('#query-note','Check both Alex Lin bookings before emailing the list.');await p.hit('#submit-query');
 await snap('result');
 console.log(w,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#result').getBoundingClientRect().toJSON(),document.querySelector('#result').scrollWidth]));
 await p.hit('#expand');await snap('read');await p.hit('#switch-view');await snap('other');await p.hit('#expand');
 await p.hit('#show-tables');await p.hit('[data-arg="bookings"]');await snap('schema');
 }))
})
