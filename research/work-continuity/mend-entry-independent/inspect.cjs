require('./runner.cjs')(async({page,context,ss,tree})=>{
 const p=await page(await context()), b=name=>p.getByRole('button',{name}), row=p.getByRole('article').filter({has:p.getByRole('heading',{name:/Chairs/})});
 const details=async()=>{await tree(p,p.getByRole('banner'));await tree(p,row);if(await p.getByRole('dialog').count())await tree(p,p.getByRole('dialog'))};
 await p.getByText('Files',{exact:true}).first().click();
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),b(/Open workspace/).click()]);await chooser.setFiles('initial-dual.json');await p.getByRole('dialog').getByText('Open workspace',{exact:true}).last().click();await p.waitForTimeout(150);await details();
 await b(/^Resume draft for Chairs/).click();
 await p.getByText('Session details & notes').click();await details();
 await b(/^Save$/).click();await p.waitForTimeout(150);await details();
 await b(/^Resume 1/).click();await details();await b(/^Discard/).click();await details();
 await b(/^Undo/).click();await details();
})
