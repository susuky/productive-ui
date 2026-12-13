Object.assign(globalThis,{
 rec:async(s,k,shot=false)=>{let name=folder(s)+'/'+k,out=await aria(s);put(name+'.txt',out);if(shot)await snap(name,s.p,150);return out},
 down:async(s,b,name)=>{let [d]=await Promise.all([s.p.waitForEvent('download',{timeout:5500}),act(s,b)]);dirfor(name);await d.saveAs(file(name));log('download',name,d.suggestedFilename());return file(name)},
 share:async(s,k='share')=>{await act(s,btn(s,'Share'));await delay(300);await rec(s,k,true)},
 exportWork:async(s,k='handoff')=>{let l=s.q==='Q31'?s.p.getByRole('link',{name:'Export workspace'}):btn(s,/Export workspace|Download workspace/);return down(s,l,folder(s)+'/'+k+'.json')},
 runOne:async(s,k,fn)=>{try{await fn(s);log('done',s.code,k)}catch(e){log('FAILED',s.code,k,e.message.slice(0,460));await rec(s,'failed-'+k,true).catch(()=>{})}},
 loop:async(s)=>{let scope=s.p.getByRole('region',{name:/Selected node|Graph details|Node inspector|Node details/});for(let i=1;i<=2;i++){await act(s,scope.getByRole('button',{name:/Print queue.*print_queue/}).last());await delay(230);let out=await rec(s,'queue-'+i,i===1);if(i===1)log(s.q,out.split('Zoom out').pop().split('\n').filter(l=>/review_design|revise|Incoming|Upstream|Outgoing|Downstream/.test(l)).join('\n'));await act(s,scope.getByRole('button',{name:/Review.*review_design/}).last());await delay(230);await rec(s,'back-'+i)}},
 noteValue:async(s)=>s.q==='Q11'?(await s.p.getByRole('paragraph').allInnerTexts()).join('\n'):await box(s).inputValue(),
 continueWork:async s=>{
  await loop(s)
  await select(s,'review_access')
  await setNote(s,notes.review_access+'x')
  let out=await rec(s,'access-draft',true)
  if(s.q==='Q11'){await act(s,btn(s,/Edit note on review_access/));out=await rec(s,'edit-field');log('Q11 field',out.slice(-680));return}
  await box(s).press('Control+End');await s.p.keyboard.press('Backspace');await delay(160);if(s.q!=='Q31'&&await btn(s,'Save note').isEnabled())await act(s,btn(s,'Save note'));await delay(650);await rec(s,'access',true)
 },
 mobileStart:async s=>{if(s.h!==480)await share(s);else await snap(folder(s)+'/share',s.p);await exportWork(s,'short');await s.ctx.close()}
})
for(let a of qs)await runOne(all[a],'normal',continueWork)
for(let sz of sizes.slice(1)){for(let a of qs)await runOne(all[a+sz.join('x')],'mobile-export',mobileStart)}
