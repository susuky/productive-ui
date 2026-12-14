const host=require('./host.cjs'),{AxeBuilder}=require('@axe-core/playwright');
host(async({url,open})=>{
const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
for(let [w,h] of [[320,480],[390,640],[1440,900]]){
const p=await open(w,h);await p.goto(url+'#fixtures/workshop.sql');await p.waitForSelector('#result tr');
const inspect=async stage=>{
const a=await p.evaluate(auditInterface);
console.log(w,stage,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),JSON.stringify(a.findings).slice(0,1000));
};
const axe=async()=>console.log(w,'axe',(await new AxeBuilder({page:p}).analyze()).violations.map(x=>[x.id,x.nodes.map(y=>y.target).join(',')]));
await inspect('base');await axe();
await p.locator('#save-query').click();await p.fill('#query-name','Workshop participants');await p.fill('#query-note','多行文字\nTesting');await p.locator('#submit-query').click();
await inspect('active');await axe();
if(w===320) {await p.locator('#edit-query').tap();await inspect('edit');await axe();await p.keyboard.press('Escape')}
for(const scale of [2,{factor:2,includeRoot:false}]){
await p.evaluate(enlargeText,scale);await inspect('large'+JSON.stringify(scale));
if(w===320) {await p.locator('#edit-query').tap();await inspect('edit enlarged');await p.locator('#submit-query').tap();await p.locator('#workspace').tap();await inspect('menu enlarged');await p.locator('#files .close').tap()}
await p.evaluate(restoreText);
}
await p.context().close();
}
});
