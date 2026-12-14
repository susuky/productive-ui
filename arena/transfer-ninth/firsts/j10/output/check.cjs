const app=require('./runner.cjs');
const {default:AxeBuilder}=require('@axe-core/playwright');
const {auditInterface}=require('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs');
app(async (open,url)=>{
 for (const [w,h] of [[1440,900],[320,480],[390,640]]){
 const p=await open(w,h);await p.goto(url);
 await p.locator('#rows li').first().waitFor();
 const shot=async s=>p.screenshot({path:'output/'+w+s+'.png'});
 const check=async s=>{
 const r=await p.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24})
 console.log(w,s,r.viewport,r.findings.length,r.findings.slice(0,3))
 const axe=await new AxeBuilder({page:p}).analyze()
 console.log("axe",axe.violations.map(x=>[x.id,x.nodes.length,x.nodes[0].target]))
 }
 await shot('start');await check('start')
 if(w<500){
 await p.locator('button[data-panel="stock"]').tap();await shot('stock');await check('stock')
 await p.locator('button[data-panel="settings"]').tap();await check('settings')
 await p.locator('button[data-panel="stripes"]').tap();
 }
 await p.locator('.yarn').nth(1)[w<500?'tap':'click']();await shot('picker');await check('picker')
 await p.keyboard.press('Escape')
 for(const factor of [2,{factor:2,includeRoot:false}]){
 await p.evaluate(enlargeText,factor)
 const r=await p.evaluate(auditInterface,{root:'#app',minTextPx:12,targetPx:24})
 console.log(w,"text",factor,r.findings.length,r.findings.slice(0,2),await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]))
 if(typeof factor==='number'&&w===320)await shot('large')
 await p.evaluate(restoreText)
 }
 await p.context().close()
 }
})
