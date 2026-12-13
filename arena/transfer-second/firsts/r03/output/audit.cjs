const {AxeBuilder}=require('@axe-core/playwright');
require('./browser.cjs')(async(page,url)=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(const [w,h] of [[1350,780],[320,568]]){
const p=await page(w,h);await p.goto(url);await p.waitForSelector('#node3');
const audit=await p.evaluate(auditInterface);console.log(w,JSON.stringify(audit).slice(0,1300));
const axe=await new AxeBuilder({page:p}).analyze();console.log(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(',')).slice(0,6)]));
for(const factor of [2,{factor:2,includeRoot:false}]){
await p.evaluate(enlargeText,factor);console.log(w,factor,await p.evaluate(()=>[document.body.scrollWidth,innerWidth,document.querySelector('#note').offsetWidth]));await p.screenshot({path:'output/enlarge'+w+'-'+(factor===2?'a':'b')+'.png'});await p.evaluate(restoreText)
}
await p.evaluate(()=>Storage.prototype.setItem=()=>{throw Error('No space')});await p.fill('#note','retained');console.log('retry test',await p.innerText('#saved'),await p.isVisible('#retry'));await p.close();
}
})
