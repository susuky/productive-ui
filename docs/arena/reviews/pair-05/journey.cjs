require('./browser.cjs')(async({side,size,p,body,tab,key,button,focus,act,download,snap})=>{
 const find=p.getByRole('searchbox'), status=p.getByRole('combobox'), undo=button(/^Undo/);
 const pay=id=>button(new RegExp("Record payment INV-"+id)), client=id=>button(new RegExp('Edit client INV-'+id)), amt=p.getByRole(side==='A'?'textbox':'spinbutton',{name:'Payment amount'}), name=p.getByRole('textbox',{name:'Client name'});
 const note=async label=>{await p.waitForTimeout(140);const content=await body();console.log(label,content.length<500?content:content.slice(0,100)+' / '+content.slice(-140),await focus())};
 await p.waitForTimeout(300);
 for(let i=0;i<5&&!(await find.evaluate(e=>e===document.activeElement));i++)await tab();
 await p.keyboard.type('Mina');await note('Two results');
 for(let i=0;i<9&&!(await pay(106).evaluate(e=>e===document.activeElement));i++)await tab();
 if(await pay(106).evaluate(e=>e===document.activeElement))await key('Enter');else await act(pay(106));
 console.log('opened payment',await focus());await snap('pay');
 for(let value of ['0','-1','950.01']){
  await amt.fill(value);await key('Enter');console.log('Invalid',value,(await p.getByRole('dialog').innerText()).replace(/\s+/g,' '),await amt.evaluate(e=>e.validationMessage))
 }
 await snap('error');await amt.fill('125.25');await key('Enter');await note('Saved');await snap('posted');
 await status.selectOption({label:'Partial'});await note('Partial');
 console.log('CSV',(await download(button(/CSV/),'all.csv')).trim().replace(/\r?\n/g,'|'));
 await p.reload();await p.waitForTimeout(300);console.log('Reload',await find.inputValue(),await status.inputValue());await find.fill('INV-106');await note('Persisted');
 await act(undo);await note('Undo payment');await status.selectOption({label:'All invoices'});await note('Restored invoice');
 await act(client(106));await name.fill('Changed');await act(button(/Cancel/));await note('Cancelled');
 await act(client(106));await name.fill('East, "河"');await key('Enter');await note('Client edit');
 await act(pay(106));await amt.fill('0.01');await key('Enter');await note('Cent');
 await p.reload();await p.waitForTimeout(220);await find.fill('INV-106');await note('Reload 2');await act(undo);await note('Undo cent');await act(undo);await note('Undo client');
 await find.fill('');await status.selectOption({label:side==='A'?'Overdue':'Overdue (4)'});console.log('Overdue',(await body()).match(/INV-\d+/g));
 await find.fill('INV-111');await act(pay(111));await act(button(/Pay in full|Use balance/));console.log('Full balance',await amt.inputValue());await act(button(/Save payment/));await note('Paid and out of filter');await snap('paid');await act(undo);await note('Undo paid');
 await status.selectOption({label:'All invoices'});await find.fill('');await act(pay(109));await amt.fill('15.01');await key('Enter');await note('Far record');await snap('far');await act(undo);await note('Undo far');await snap('farUndo');
})
