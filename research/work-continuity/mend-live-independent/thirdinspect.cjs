const {run,snapshot,shot,write,btn,log,dest}=require('./driver.cjs')
run(async({context,page})=>{const c=await context(), p=await page(c)
const show=async (tag)=>{const s=await snapshot(p,tag);console.log(s.slice(s.indexOf('link "MIT"')+5)||s)}
await p.getByText('Files',{exact:true}).click();const wait=p.waitForEvent('filechooser'); await btn(p,'Open workspace…').click();await (await wait).setFiles(dest('inspect-two.json')); await btn(p,'Open workspace').click(); console.log((await snapshot(p,'07-imported')).split('\n').filter(x=>/Chairs|draft|undo|Undo|HOLD|button "Save/i.test(x)))
await btn(p,/Edit Chairs|Resume.*Chairs/).first().click()
await show('08-reopen')
await p.getByText('Session details & notes',{exact:true}).click()
await p.getByRole('textbox',{name:'Session notes'}).fill('TEMP')
await btn(p,'Save').click()
console.log((await snapshot(p,'09-saved')).split('\n').filter(x=>/Chairs|draft|undo|Undo|HOLD|button "Save/i.test(x)))
await btn(p,'Undo last change').click()
console.log((await snapshot(p,'10-undo')).split('\n').filter(x=>/Chairs|draft|undo|Undo|HOLD|button "Save/i.test(x)))

})
