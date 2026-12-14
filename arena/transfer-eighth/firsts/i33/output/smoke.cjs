const {run}=require('./host.cjs');
run(async({page,url,sizes})=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs');
 const {enlargeText,restoreText}=await import('../guide/scripts/text-enlargement.mjs');
 const {default:AxeBuilder}=require('@axe-core/playwright');
 for(const [w] of sizes.reverse()){
 const p=await page(w), touch=w<600;
 const use=target=>touch?p.locator(target).tap():p.locator(target).click();
 await p.goto(url+'/site/#fixtures/workshop.sqlite');
 await p.waitForSelector('#result table');
 await p.waitForTimeout(250);
 const metrics=()=>p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth, document.querySelector('#status').innerText,document.querySelector('#saved').innerText]);
 console.log('initial',await metrics());
 await p.screenshot({path:'output/fresh-'+w+'.png'});
 await use('#workspace'); if(touch)await p.screenshot({path:'output/tools-'+w+'.png'}); await p.keyboard.press('Escape');
 await use(touch?'#new-mobile':'#new-query');await p.locator('#query-name').fill('Confirmed seats'); await use('#confirm');
 await use('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText('SELECT title, count(*) AS seats\nFROM confirmed_roster\nGROUP BY title;');
 await use('#execute');console.log('result',await p.locator('#result').innerText());
 await p.waitForTimeout(200);await p.screenshot({path:'output/query-'+w+'.png'});
 const audit=await p.evaluate(auditInterface);
 console.log('audit',JSON.stringify(audit).slice(0,1300));
 const axe=await new AxeBuilder({page:p}).analyze(); console.log('axe',JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)])));
 for(const mode of [2,{factor:2,includeRoot:false}]){
 await p.evaluate(enlargeText,mode);console.log('2x',await metrics());await p.evaluate(restoreText)
 }
 await p.context().close()
 }
});
