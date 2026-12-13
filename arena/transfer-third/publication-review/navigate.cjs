require('./browse.cjs')(async({b,out,p,fs,base,save})=>{
 const tab=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 await tab.goto(base)
 const scan=async name=>{
  await tab.screenshot({path:p.join(out,name+'.png')})
  let d=await tab.evaluate(()=>({body:document.body.innerText,controls:[...document.querySelectorAll('input,button,select,summary,a')].filter(e=>e.getClientRects().length>0).map(e=>[e.tagName+'#'+e.id+'.'+e.className,e.innerText.trim().slice(0,32),e.placeholder||e.title||e.ariaLabel||"",e.getAttribute('href')||''])}))
  save(name+'.json',d)
  console.log(name,d.body.slice(0,350),d.controls.slice(0,18),d.controls.filter(e=>/third|kitchen|ledger|json.notes/i.test(e.join(' '))).slice(0,8))
 }
 await tab.locator('input:visible').first().fill('JSON field notes')
 await scan('search')
 for(let view of ['Results','Blind review','Run']){await tab.getByRole('button',{name:view,exact:true}).first().click({timeout:2000});await scan(view.replace(' ','-'))}
}).catch(e=>{console.error(e);process.exitCode=1})
