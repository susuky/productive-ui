const fs=require('node:fs')
const {default:AxeBuilder}=require('@axe-core/playwright')
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs')
const folder='output/'+process.argv[2]+'/'
fs.mkdirSync(folder,{recursive:true})
const write=(name,x)=>fs.writeFileSync(folder+name+'.json',JSON.stringify(x))
async function inspect(p,name) {
 const out=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
 write(name+'-audit',out)
 console.log(name,'audit',JSON.stringify(out.findings).slice(0,340),'n=',out.findings.length)
 const axe=await new AxeBuilder({page:p}).analyze()
 write(name+'-axe',axe.violations)
 console.log(name,JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target.join(' ')] )).slice(0,630))
}
require('./browser.cjs')(async(create,root)=>{
 for(const w of [320,390,1280]){
 const p=await create(w,w===320?480:w===390?660:760,w<500);await p.goto(root+'site/')
 await p.locator('#workfile').setInputFiles('output/journey-a/desktop.work.json')
 await p.waitForTimeout(150)
 await inspect(p,w)
 if(w===320){
 await p.locator('#show').click();await inspect(p,'drawer');await p.locator('#hide').click()
 await p.locator('.drop.work').click();await inspect(p,'menu');await p.keyboard.press('Escape')
 }
 for(const args of [2,{factor:2,includeRoot:false}]){
 const id=w+'-'+(args===2?'large':'fixed')
 write(id,await p.evaluate(enlargeText,args))
 await p.screenshot({path:folder+id+'.png'})
 const out=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24})
 write(id+'-audit',out)
 console.log(id,await p.evaluate(()=>[document.body.scrollWidth,innerWidth,document.querySelector('#note').getBoundingClientRect().bottom,innerHeight]))
 await p.evaluate(restoreText)
 }
 }
})
