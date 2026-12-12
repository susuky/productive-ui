require('./runner.cjs')(async({page,context,ss,tree})=>{
 const p=await page(await context()), b=name=>p.getByRole('button',{name}), row=p.getByRole('article').filter({has:p.getByRole('heading',{name:/Chairs/})});
 const details=async()=>{await tree(p,p.getByRole('banner'));await tree(p,row);if(await p.getByRole('dialog').count())await tree(p,p.getByRole('dialog'))};
 await b(/^Edit notes for Chairs/).click();await p.getByRole('textbox').last().fill('HOLD\n先留一張便箋。\n還在等下一位。'); await p.keyboard.press('Escape');
 await row.getByText(/^Edit$/).click();await p.getByRole('textbox',{name:'Starts'}).fill('12:38');await b(/^Close editor/).click();
 await p.reload();await ss(p,'dual');await details();
 await b(/^Resume 2/).click();await ss(p,'resume');await details();
 await p.keyboard.press('Escape');
 await p.getByText('Files',{exact:true}).first().click();
 const [dl]=await Promise.all([p.waitForEvent('download'),b(/^Save workspace/).click()]);await dl.saveAs('initial-dual.json');
 const x=await page(await context());await x.getByText('Files',{exact:true}).first().click();
 const [chooser]=await Promise.all([x.waitForEvent('filechooser'),x.getByRole('button',{name:/Open workspace/}).click()]);await chooser.setFiles('initial-dual.json');await x.waitForTimeout(250);
 console.log((await x.locator('body').ariaSnapshot()).slice(-1400));
})
