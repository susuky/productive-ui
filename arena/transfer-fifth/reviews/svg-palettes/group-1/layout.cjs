const {fs,path,base,aliases,vp,openServer,client}=require('./base.cjs')
openServer(async(browser,url)=>{
 for(const alias of aliases)await Promise.all(vp.map(async([w,h])=>{
  const c=await client(browser,w,h),p=await c.newPage();p.setDefaultTimeout(4000)
  await p.goto(url+'/'+alias+'/index.html');await p.waitForTimeout(900)
  const fields=await p.locator('button:visible, [role=button]:visible').evaluateAll(list=>list.filter(x=>/palettes|agree|ok|accept/i.test(x.innerText+' '+x.title+' '+x.getAttribute('aria-label'))).map(x=>[x.innerText,x.title,x.getAttribute('aria-label'),x.getBoundingClientRect().toJSON()]))
  console.log(alias,w,JSON.stringify(fields), (await p.locator('body').innerText()).slice(-300))
  await p.screenshot({path:path.join(__dirname,'layout',alias+'-'+w+'.png')});await c.close()
 }))
})
