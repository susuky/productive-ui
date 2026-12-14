const {run,tools,save}=require('./actions.cjs')
run(async({open,root,front,browser,viewports})=>{
 let actions=[],checks=[],errors=[]
 let file=process.argv[2]||'focus'
 for(let [n,size] of viewports.entries()){
  let p=await open(size),id=['i07','i08','i33'][n]
  let {goStudy,w,touch,role,button,box,link,settle,report,activate,choose,screen,focus,viewport,atRun}=tools(p,actions)
  for(let entry of ['title','Open isolated preview','Task prompt']){
   try{
    await goStudy(root+front)
    await activate(p.locator('a[href$="eighth-'+id+'"]').first(),id,true)
    await box('Run').waitFor()
    let source=p.url()
    let el=entry==='title'?p.getByRole('link',{name:/^Open preview:/}):link(entry)
    let original=await el.getAttribute('href')
    let expected=await el.evaluate(l=>{let next=[...document.querySelectorAll('a[href],button:enabled,summary,select,input')].filter(e=>e.getClientRects().length&&e.tabIndex>=0); return next[next.indexOf(l)+1]?.getAttribute('href')})
    await activate(el,entry,true)
    await p.waitForURL(new URL(original,source).href);await p.waitForLoadState('load')
    await settle();let destination={errors:p.errors.slice(),url:p.url(),title:await p.title(),content:(await p.locator('body').innerText()).trim().slice(0,135),viewport:await viewport()}
    await p.goBack();await box('Run').waitFor();await settle()
    let returned=await focus(),returnedURL=p.url(),shot=await screen('back-'+entry.split(' ')[0])
    await p.keyboard.press('Tab');await settle()
    let next=await focus();next.shot=await screen('next-'+entry.split(' ')[0])
    let row={w,id,entry,original,expected,source,destination,returned,returnedURL,shot,next,pass:returned.href===original&&source===returnedURL&&returned.inView&&returned.fragments.every(f=>f.hit)&&returned.focusVisible&&next.href===expected&&next.unobstructed&&next.focusVisible}
    checks.push(row)
    report('Back → Tab',{entry,pass:row.pass})
   }catch(e){errors.push({w,id,entry,error:e.message.slice(0,500),shot:await screen('focus-error-'+entry.split(' ')[0])})}finally{save(file,{browser:browser.version(),actions,checks,errors})}
  }
  await p.context().close()
 }
 console.log(JSON.stringify({errors,checks:checks.map(c=>[c.w,c.entry,c.pass,c.returned.focusVisible,c.next.focusVisible,c.next.label]),mismatch:checks.filter(x=>!x.pass).slice(0,1)},null,1))
})

