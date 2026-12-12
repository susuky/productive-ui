const {run}=require('./harness.cjs')
const path=require('path')
run(async({alias,p,snap,dir,width,save,origin,home})=>{
 if(alias==='original')return
 const guide=p.locator('summary,a').filter({hasText:/guide/i}).first()
 await guide.click()
 await p.evaluate(()=>document.fonts.ready)
 const view=await snap(p,'guide')
 if(width===1440)console.log(alias,view.text.slice(0,5200))
 console.log(alias,width,view.url,view.dimensions,view.controls.filter(x=>x.href&&x.label).map(x=>[x.label,x.href]))
 let links=await p.locator('a').evaluateAll(els=>els.filter(e=>e.innerText).map(e=>({label:e.innerText,url:e.href,download:e.hasAttribute('download'),target:e.target})))
 let saved=[]
 for(const [i,l] of links.entries()){
 let u=new URL(l.url); if(u.origin!==origin){saved.push({...l,external:true});continue}
 const r=await p.request.get(l.url),body=await r.body()
 saved.push({...l,url:l.url.replace(origin,''),status:r.status(),size:body.length})
 if(l.download||/\.(json|csv)$/.test(u.pathname)){
 let loc=p.locator('a').filter({hasText:l.label}).first()
 if(l.download&&await loc.isVisible()){
 let [dl]=await Promise.all([p.waitForEvent('download'),loc.click()])
 let fname=dl.suggestedFilename()
 await dl.saveAs(path.join(dir,fname));saved.at(-1).actual=fname
 }else{save(path.basename(u.pathname),body)}
 }
 }
 save('links.json',saved)
 if(alias==='U02'){
 await p.goto(origin+home);await p.locator('summary').filter({hasText:/How do I fix/}).click()
 await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
 await snap(p,'foot')
 }
})
