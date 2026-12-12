require('./runner.cjs')(async({page,context,ss,tree})=>{
 const p=await page(await context()), b=name=>p.getByRole('button',{name}), row=p.getByRole('article').filter({hasText:/Chairs, stools/}).filter({has:p.getByRole('heading',{name:/Chairs/})});
 const details=async()=>{await tree(p,p.getByRole('banner'));await tree(p,row);if(await p.getByRole('dialog').count())await tree(p,p.getByRole('dialog'))};
 await p.getByText('Files',{exact:true}).first().click(); await tree(p,p.getByRole('banner'));await p.keyboard.press('Escape');
 await b(/^Edit notes for Chairs/).click();await details();
 await p.getByRole('textbox').last().fill('HOLD\n先留一張便箋。\n還在等下一位。');
 await p.keyboard.press('Escape');await ss(p,'hold');await details();
 await row.getByText(/^Edit$/).click();await details();await ss(p,'timedit');
})
