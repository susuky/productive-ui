const run=require('./runner.cjs'),fs=require('fs'),AxeBuilder=require('@axe-core/playwright').default
const dir='output/'+process.argv[2]+'/';fs.mkdirSync(dir,{recursive:true})
run(async({page})=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
for(const w of [320,390,1440]){
const p=await page(w)
const test=async(name,axe=true)=>{
 const a=await p.evaluate(auditInterface)
 const v=axe?(await new AxeBuilder({page:p}).analyze()).violations:[]
 fs.writeFileSync(dir+name+w+'.json',JSON.stringify({audit:a,violations:v},null,2))
 console.log(w,name,Object.keys(a),JSON.stringify(a).slice(0,200),v.map(x=>[x.id,x.nodes.length,x.nodes[0].target]))
}
await test('initial')
await (w===1440?p.locator('#node2').click():p.locator('#node2').tap())
await p.locator('#note').fill('East\nLine 2')
await test('active')
for(const [name,mode] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
 try{
 await p.evaluate(enlargeText,mode);await p.waitForTimeout(200)
 console.log(name,w,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
 await p.screenshot({path:dir+name+w+'.png'})
 await test(name,false)
 }catch(e){console.log(e)}
 finally{await p.evaluate(restoreText)}
}
await (w===1440?p.locator('#share').click():p.locator('#share').tap())
await test('share')
}
})
