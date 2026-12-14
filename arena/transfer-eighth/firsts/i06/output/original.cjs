const {run}=require('./harness.cjs');
run('site',async(context,url)=>{
 const c=await context(1440,900),p=await c.newPage();
 const done=new Promise(r=>p.on('pageerror',e=>{console.log(e.stack);r()}));
 await p.goto(url+'test/suite.html');
 await Promise.race([done,p.waitForTimeout(25000)]);
 console.log(await p.locator('#console').innerText());await c.close()
})
