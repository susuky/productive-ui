const {run,open,shot,wait,sizes,options,fs,path,assert,rev,chromium,out}=require('./common.cjs')
run("mend-discard",async({newpage,root})=>{
 const data=[]
 await Promise.all([sizes[3],sizes[4]].map(async size=>{
 const p=await newpage(size), id=size.join("x"), row={id,actions:{}}, b=name=>p.getByRole('button',{name,exact:true})
 const act=async l=>{if(size[0]<600)await l.tap();else await l.click();await wait(240)}
 await open(p,'/apps/mend/');await wait(250)
 await act(b('Edit Bikes back on the road'));await p.getByRole('textbox',{name:"Ends"}).fill('12:17')
 await p.keyboard.press('Escape');await wait(300)
 for(const action of ['Escape','Close','Close editor and keep draft']){
   if(action!=='Escape'){await act(b('Resume 1 draft'));await act(b(action))}
   await p.reload();await wait(220)
   row.actions[action]=await b("Resume 1 draft").isVisible()
 }
 await act(b("Resume 1 draft"));await p.getByRole("dialog").locator("summary").focus();await p.keyboard.press("Enter")
 await p.getByRole("textbox",{name:"Session notes"}).focus();await wait(380)
 const snap=await p.locator('body').ariaSnapshot()
 out(id+'-expanded.txt',snap)
 await shot(p,id+'-expanded')
 row.discardEntry=snap.split("\n").filter(s=>/discard|cancel|revert|remove draft/i.test(s))
 await act(b('Close'))
 await act(p.locator("summary",{hasText:"Files"}))
 const list=await p.locator('body').ariaSnapshot()
 out(id+'-files.txt',list)
 row.menuDiscard=list.split('\n').filter(s=>/discard|cancel|revert|remove draft/i.test(s))
 await shot(p,id+'-files')
 data.push(row)
 }))
 out('result.json',data);console.log(data)
})
