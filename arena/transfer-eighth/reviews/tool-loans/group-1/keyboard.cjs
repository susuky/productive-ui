module.exports=async({d,record,save,put,log,due,uiHistory})=>{
 const p=d.p,trace=log.focusTrace=[]
 async function focus(){
 return await p.evaluate(()=>{let e=document.activeElement,b=e.getBoundingClientRect();return {tag:e.nodeName,id:e.id,type:e.type,label:e.getAttribute('aria-label')||e.innerText?.slice(0,56)||e.placeholder||'',value:e.value,focusVisible:e.matches(':focus-visible'),inViewport:b.top>=0&&b.bottom<=innerHeight,activeDescendant:e.getAttribute('aria-activedescendant')}})}
 async function next(key,typing=false){
 if(typing){d.actions.push('type '+key);await p.keyboard.type(key);await d.wait(65)}
 else {d.actions.push('key '+key);await p.keyboard.press(key);await d.wait(/Tab/.test(key)?20:110)}
 let f=await focus();trace.push({key:typing?'type '+key:key,focus:f});return f}
 async function to(fn,back=false){let f=await focus();for(let n=0;n<50&&!fn(f);n++) f=await next(back?'Shift+Tab':'Tab');if(!fn(f))throw Error('Keyboard focus target not reached: '+fn+' last '+JSON.stringify(f));return f}
 async function search(id){
 let f=await to(e=>e.tag==='INPUT'&&e.type==='search'&&e.id!=='search')
 if(f.value)await next('Control+a')
 await next(id,true);await next('Enter')
 }
 async function review(){if(await d.l('#review').isVisible()&&!(await d.l('#submitLoan').isVisible()))await next('Control+Enter')}
 const first=await focus();trace.push({key:'initial',focus:first});log.keyboardStart=d.actions.length
 if(first.tag==='INPUT'){await to(e=>e.id==='newLoan',true);await next('Enter')}else await next(d.a==='Y31'?'Alt+n':'n')
 await search('M-001');await search('T-002');await search('T-003')
 await review()
 await record('two-chosen',true,{tools:await uiHistory()})
 if(!await d.l('#submitLoan').isVisible())throw Error('Review not visible')
 if((await focus()).type==='search'){await next('T-003',true)}
 await to(e=>e.tag==='BUTTON'&&/Remove.*T-003/.test(e.label))
 await next('Enter')
 await record('removed',false,{tools:await uiHistory()})
 await to(e=>e.id==='member'||/^Change/.test(e.label),true)
 await next('Enter');await search('M-007')
 await record('changed',false,{tools:await uiHistory()})
 if(!await p.locator('input[type=search]:visible:not(#search)').count()){await to(e=>e.id==='asset');await next('Enter')}
 await search('T-009');await review()
 const short=(await d.l('#submitLoan').getAttribute('title')||'').includes('Ctrl+Enter')
 if(!short){if((await focus()).type==='search'){await next('T-009',true)}
 await to(e=>e.id==='submitLoan')}
 let v=await d.l('#due').inputValue();if(v!==due)throw Error('Due date shown '+v)
 await record('revised',true,{due:v,tools:await uiHistory()})
 let check=await p.context().newPage();await check.goto(p.url());await d.wait(130);log.beforeCommitSavedDesk=await check.locator('body').innerText();await check.close();await p.bringToFront();trace.push({key:'return from read-only second tab',focus:await focus()})
 await next(short?'Control+Enter':'Enter');log.keyboardEnd=d.actions.length
 await record('committed',true)
 await save('keyboard')
}
