require('./browser.cjs')(async({p,size,side,body,tab,key,button,focus,act,download,snap})=>{
 const find=p.getByRole('searchbox'), q=p.getByRole(side==='A'?'spinbutton':'textbox',{name:'Quantity'}), give=button(/Hand out|Give packets/i), undo=button(/Undo/);
 await p.waitForTimeout(350); for(let i=0;i<4&&!(await find.evaluate(e=>e===document.activeElement));i++)await tab();await p.keyboard.type('Tomato');console.log('Filtered',await body());
 for(let i=0;i<4&&!(await focus()).includes('LOT-01');i++){await tab();if((await focus()).includes('Black Cherry'))break}
 await key('ArrowDown');console.log('Choice',await focus());
 if(!await p.getByRole('radio',{name:/Brandywine/}).isChecked())await act(p.getByText('Brandywine',{exact:true}).first());
 for(let i=0;i<4&&!(await q.evaluate(e=>e===document.activeElement));i++)await tab();
 await key('Control+a');await p.keyboard.type('3');
 await tab(2);if(await give.evaluate(e=>e===document.activeElement))await key('Enter');else await act(give);
 console.log('Given',await body());await snap('given');
 console.log('CSV',(await download(button(/CSV/),'all.csv')).trim().replace(/\r?\n/g,'|'));
 await find.fill('Genovese');console.log('Different search',await body());
 await p.reload();console.log('Reload',await body());
 await act(p.getByText('Black Cherry',{exact:true}).first());
 await act(undo);console.log('Undo',await body());
 await find.fill('Oakleaf');
 if(!(await p.getByRole('radio',{name:/Oakleaf/}).isChecked()))await act(p.getByText('Oakleaf, red',{exact:true}).first());
 for (let n of ['-1','0','1.5','9']){
  await q.fill(n);if(await give.isEnabled())await act(give);else await q.press('Enter');
  console.log('Invalid',n,await q.inputValue(),await q.evaluate(e=>e.validationMessage),await body());
 }
 await snap('error');
 await q.fill('8');await act(give);console.log('Sold out',await body());await snap('zero');
 await find.fill('zzzz');console.log('No matches',await body(),await give.isVisible()&&await give.isEnabled());
 await find.fill('');await act(p.getByText('紅莧菜',{exact:true}).first());await snap('last');await act(button(/Increase quantity/));await act(give); console.log('Final lot',await body());
 await act(undo);console.log('Undo 2',await body());if(await undo.isEnabled()){await act(undo);console.log('Undo 3',await body())}
})
