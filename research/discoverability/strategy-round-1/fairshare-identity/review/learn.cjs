const {targets,host,context,printJSON}=require('./start.cjs'), fs=require('node:fs'),path=require('node:path');
(async()=>{await host(targets[0],async(browser,url)=>{
    const c=await context(browser,1440,900),p=await c.newPage();
    const dir=path.join(__dirname,'orientation','original');
    const button=name=>p.getByRole('button',{name});
    const click=async name=>button(name).first().click({timeout:3000});
    const see=async name=>{await p.screenshot({path:path.join(dir,name+'.png')});const snap=await p.locator('body').ariaSnapshot();console.log(name,snap.includes('dialog')?snap.slice(snap.indexOf('dialog')-2):snap)};
    await p.goto(url,{waitUntil:'networkidle'});await click(/Try Sunday/);await see('sample');
    await p.getByText('How the cents split',{exact:true}).click();await see('math');
    await click('Files');await see('menu');await click('Close');
    await click(/^Edit/);await see('edit');await click('Close');
    await click(/Add item/);await see('add');await click('Close');
    await click(/discount/i);await see('discount');await click('Close');
    await click(/match/i);await see('match');await click('Close');
    await c.close();
  });})();
