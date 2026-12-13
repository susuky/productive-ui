const test=require('./harness.cjs');
test(async(open,url)=>{
 for(let [w,h] of [[1440,900],[390,640],[320,480]]){
 const p=await open(w,h);await p.waitForTimeout(480);await p.shot('draft-'+w);
 console.log('summary',await p.locator('#summary').innerText(),'node',await p.locator('#node-id').innerText(),await p.locator('#error').textContent(),await p.locator('#details').innerText());
 console.log(await p.locator('g.node').evaluateAll(els=>els.map(el=>[el.dataset.id,el.getBoundingClientRect().toJSON()])));
 if(w<500){await p.act('#more');await p.shot('draft-menu-'+w);await p.act('#more');await p.act('#dot');await p.shot('draft-dot-'+w)}
 }
}).catch(e=>{console.error(e);process.exitCode=1});
