require('./browse.cjs')(async({b,save,base,p,fs,out})=>{
 const logs=[],issues=[]
 for(const [width,height] of [[320,480],[390,844]]){
  let tab=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
  const shot=async name=>tab.screenshot({path:p.join(out,'final-'+width+'-'+name+'.png')})
  if(width===320){
   await tab.goto(base+'transfer-third-study.html')
   const pref=tab.locator('.table-scroll').first()
   await pref.evaluate(e=>e.parentElement.scrollIntoView())
   const dims=await pref.evaluate(e=>({width:e.clientWidth,required:e.scrollWidth,view:innerWidth,page:document.documentElement.scrollWidth,table:[...e.querySelectorAll('th,td')].map(c=>{let r=new Range();r.selectNodeContents(c);return [c.innerText,Math.round(e.getBoundingClientRect().right-r.getBoundingClientRect().right)]})}))
   await shot('preferences')
   if(dims.required>dims.width||dims.page>width||dims.table.some(row=>row[1]<0)||dims.table[3][0]!=='Overall')issues.push('table')
   logs.push({width,dims})
  }
  const uid='transfer3-r20'
  await tab.goto(base+'?view=results&run='+uid)
  await tab.waitForFunction(()=>document.querySelector('#run-select').selectedOptions[0].textContent.startsWith('transfer3-r20'))
  await tab.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  for(const id of ['transfer3-r20','transfer3-r30']){
   if(id!==uid){const val=await tab.locator('#run-select option').filter({hasText:id}).getAttribute('value');await tab.locator('#run-select').selectOption(val)}
   const x=await tab.locator('#run-select').evaluate(s=>({n:s.options.length,text:s.selectedOptions[0].textContent,available:s.clientWidth,card:document.querySelector('#run-content .summary').innerText,url:location.search,page:document.documentElement.scrollWidth}))
   if(!x.text.startsWith(id+' · ')||!x.card.includes(id)||!x.card.includes('Needs repair')||x.n!==411||x.page>width)issues.push(id+' at '+width)
   await shot(id)
   logs.push({width,id,x})
  }
  await tab.context().close()
 }
 save('final-mobile.json',{logs,issues})
 console.log(JSON.stringify({logs,issues}))
 if(issues.length)process.exitCode=1
}).catch(e=>{console.error(e);process.exitCode=1})
