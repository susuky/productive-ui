const {default:AxeBuilder}=require('@axe-core/playwright')
require('./browser.cjs')(async({open,fs})=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
const name=process.argv[2]||'audit';
for (const [w,h] of [[1440,900],[390,640],[320,480]]){
const p=await open(w,h);
async function check(state){
const a=await p.evaluate(auditInterface);const ax=await new AxeBuilder({page:p}).analyze()
fs.writeFileSync('output/'+name+w+state+'.json',JSON.stringify({a,violations:ax.violations},null,2));
console.log(state,Object.keys(a),a.findings?.slice(0,10).map(i=>[i.kind||i.issue,i.selector]),'axe',ax.violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,4).map(n=>n.target.join())]))
}
await check('diagram')
if(w===320||w===1440)for (let opt of [2,{factor:2,includeRoot:false}]){
const result=await p.evaluate(enlargeText,opt);
await p.screenshot({path:'output/'+name+w+'-large'+(opt===2?'root':'fixed')+'.png'});
console.log('2x',await p.evaluate(()=>Array.from(document.querySelectorAll('.top,#options,#inspector,.details,#choose,.editor-tools,.memo')).filter(e=>e.getBoundingClientRect().width).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])));
await p.evaluate(restoreText);
}
if(w!==390){
await p.click('button[data-view="dot"]'); await p.waitForTimeout(100);await check('dot');await p.screenshot({path:'output/'+name+w+'-dot.png'});
await p.click('#find');await p.waitForTimeout(300);console.log('find',await p.locator('.ace_search').isVisible());await p.screenshot({path:'output/'+name+w+'-search.png'});await p.keyboard.press('Escape');
await p.click('#settings');await p.waitForTimeout(300);console.log('settings',await p.locator('#ace_settingsmenu').isVisible());await p.screenshot({path:'output/'+name+w+'-settings.png'});
if(await p.locator('.dismiss').isVisible())await p.click('.dismiss');
console.log('dismiss',await p.locator('#ace_settingsmenu').isVisible())
}
await p.context().close()
}
})
