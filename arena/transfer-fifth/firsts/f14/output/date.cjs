require('./tools.cjs')(async(browser,root,check,fs)=>{
 const {enlargeText}=await import('../guide/scripts/text-enlargement.mjs')
 const p=await browser.newPage({viewport:{width:320,height:568}})
 await p.goto(root+'site/')
 await p.locator('#entries button').nth(1).click()
 await p.evaluate(enlargeText,2)
 const css=[
 '#at{height:auto}#at::-webkit-datetime-edit-fields-wrapper{display:flex;flex-wrap:wrap;white-space:normal}#at::-webkit-datetime-edit{display:flex;flex-wrap:wrap;white-space:normal}',
 '#at{height:auto;max-width:none;min-width:13em}#at::-webkit-datetime-edit-fields-wrapper{display:block;white-space:normal} #at::-webkit-datetime-edit{display:block;white-space:normal}',
 '#at{height:auto}#at::-webkit-datetime-edit{overflow:visible;white-space:normal}#at::-webkit-datetime-edit-fields-wrapper{white-space:normal;display:flow-root;overflow:visible}'
 ]
 for(let i=0;i<css.length;i++){
   const t=await p.addStyleTag({content:css[i]})
   await p.screenshot({path:'date'+i+'.png'})
   await t.evaluate(el=>el.remove())
 }
})
