const {run,save,photo,read}=require('./browser.cjs')
run(async ({page})=>{
 const findings=[]
 for(const [w,h,t] of [[1366,768,false],[320,480,true]]){
    const p=await page(w,h,t)
    const chooser=p.waitForEvent('filechooser')
    await p.locator('#openbutton')[t?'tap':'click']()
    await (await chooser).setFiles('input/announcement.md')
    await p.waitForFunction(()=>document.title==='North Quay release')
    await photo(p,'before-'+w)
    const info=await p.evaluate(()=>[innerWidth,innerHeight,...['in','out','navbar'].map(id=>{const {width,height}=document.getElementById(id).getBoundingClientRect();return [id,width,height]})])
    await p.locator('#browsersavebutton')[t?'tap':'click']()
    await p.waitForTimeout(350)
    findings.push({w,h,t,info,saved:await p.evaluate(()=>localStorage.getItem('content'))===read('input/announcement.md')})
    await photo(p,'before-save-'+w)
    await p.context().close()
 }
 save('before.json',findings)
 console.log(findings)
},'input/app')
