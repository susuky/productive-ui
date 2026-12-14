const {run}=require('./host.cjs');
run(async({page,url,sizes})=>{
 for(const [w] of sizes){
 const p=await page(w), touch=w<600;
 const use=target=>touch?p.locator(target).tap():p.locator(target).click();
 for(const f of ['workshop.sqlite','workshop.sql']){
 await p.goto(url+'/input/product/#fixtures/'+f);
 await p.waitForFunction(f=>document.querySelector('#db-name').innerText===f && document.querySelector('#result table'),f);
 console.log(f,await p.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#editor').innerText,document.querySelector('#status').innerText,document.querySelector('#result').innerText.slice(0,100)]));
 if(f.endsWith('sqlite'))await p.screenshot({path:'output/original-'+w+'.png'});
 await use('#show-tables');await use('[data-arg="bookings"]');
 console.log(await p.locator('#status').innerText(),await p.locator('#result').innerText());
 await use('#editor'); await p.keyboard.press('Control+a');await p.keyboard.insertText("SELECT count(*) AS seats FROM confirmed_roster;");
 if(touch)await use('#execute');else await p.keyboard.press('Control+Enter');
 console.log('query',await p.locator('#result').innerText())
 }
 await p.context().close()
 }
});
