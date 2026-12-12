module.exports=async({p,side,touch,log,wait,click,txt,role,b,enter,key,shot,snap,geom,data,focus,fresh,url,id,mode})=>{
 const a=side==='A',search=p.getByRole('searchbox'),move=b(/Move NGC 884 (up|earlier)/),list=p.getByRole('list'),item=list.getByRole('button',{name:/NGC 884/}).first()
 const visible=async()=> (await snap()).split('\n').map(t=>t.trim()).filter(t=>t.includes('button')&&!t.includes('Move ')||t.includes('textbox')||t.includes('status:')||t.includes('planned /')).join(' | ')
 const summary=async()=> (await snap()).split('\n').filter(t=>/button "(Next|Up next)|\d+ planned|status:|NGC 884 .*min/.test(t)).map(t=>t.trim()).join(' | ')
 const close=async()=>{if(!a&&touch){await click(b(/close/i).first());await wait()}}
 const action=async re=>click(b(re).first())
 const notes=p.getByRole('textbox',{name:/Notes/i})
 const input='Clouds receded.\nTwo red stars.'
 await key('Tab');log('Tab',await focus())
 await click(search);await search.fill('Double Cluster');log('same name',await visible());await shot('name')
 await search.fill('NGC 884');log('filtered by ID',await visible())
 await search.fill('');await wait()
 await move.focus();for(let i=0;i<4;i++){
   if(touch)await click(move);else{if(!(await move.evaluate(el=>document.activeElement===el)))await move.focus();await key('Enter')}
   await wait(110);log('up',i+1,await focus(),await summary())
 }
 await shot('ordered')
 await search.fill('NGC 884');await click(item);await wait()
 if(!await notes.isVisible()){log('compact actions',await visible());await action(/note|red stars|edit/i)}
 await click(notes);await notes.fill(input);await key('Tab')
 log('editing',await visible());await action(/Skip/i);await shot('skipped');log('after skip',await visible(),await geom())
 await p.reload();await wait(380)
 log('reload',await summary())
 if(!await notes.isVisible()||!await notes.getAttribute('aria-label').then(s=>s?.includes('884')))if(await item.isVisible())await click(item)
 await wait();log('reopened',await visible())
 await action(/undo skip|return to planned|undo.*skip|reset.*planned/i);await wait();log('undo skipped',await summary())
 await action(/mark.*observed/i);await shot('observed');log('record',await summary())
 await close();await search.fill('NGC 869');log('other cluster',await visible())
 const out=JSON.parse(await data(b(/download/i),'whole.json'));log('export',Object.keys(out),out.session,out.targets?.map(t=>[t.id,t.catalogId,t.status,t.notes]))
 await p.reload();await wait(380)
 if(await item.isVisible())await click(item)
 await wait();log('observed persists',await visible())
 await action(/undo.*observ|return to planned|reset.*planned/i)
 await wait();log('undo observed',await summary());await close()
 const c=await fresh();try{
 const q=await c.newPage();q.setDefaultTimeout(3000);q.on('dialog',d=>d.accept());await q.goto(url);await q.waitForTimeout(400)
 const [choose]=await Promise.all([q.waitForEvent('filechooser'),click(q.getByRole('button',{name:/open/i}).first())]);await choose.setFiles('evidence/'+id+'-'+mode+'-whole.json')
 await q.waitForTimeout(350)
 let confirm=q.getByRole('button',{name:/replace|confirm|import|load night|open night/i}).last()
 if(await confirm.isVisible())await click(confirm)
 await q.waitForTimeout(350);log('fresh import', (await snap(q.locator('body'))).split('\n').filter(t=>/button "(Next|Up next)|\d+ planned|status:|NGC 884 .*min|dialog/.test(t)).map(l=>l.trim()))
 await q.screenshot({path:'evidence/'+id+'-'+mode+'-import.png'})
 const reexport=JSON.parse(await dataFor(q,'return.json'))
 async function dataFor(q,name){let d=q.waitForEvent('download');await click(q.getByRole('button',{name:/download/i}));let file=await d,pth='evidence/'+id+'-'+mode+'-'+name;await file.saveAs(pth);return require('node:fs').readFileSync(pth,'utf8')}
 log('re-export',Object.keys(reexport),reexport.targets?.[0],reexport.synthetic)
 }finally{await c.close()}
}
