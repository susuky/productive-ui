const Axe=require('@axe-core/playwright').default;
require('./serve.cjs')(async(b,u)=>{
 const c=await b.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true});
 const p=await c.newPage();p.setDefaultTimeout(2400);await p.goto(u);await p.waitForSelector('.node');
 console.log('Edges',await p.evaluate(()=>[...document.querySelectorAll('.edge[data-kind]')].map(g=>[g.querySelector('title').textContent,g.dataset.kind])));
 await p.tap('#find');await p.fill('#query','review');console.log('Review count',await p.locator('#results .target').count());
 await p.tap('#results [data-id=review_access]');await p.fill('#note','Access check');await p.tap('#prev');console.log('prev',await p.innerText('#node-id'));
 console.log('axe', (await new Axe({page:p}).analyze()).violations.map(v=>v.id));
 await p.tap('#toggle-btn');console.log('mobile editor',await p.locator('#editor').isVisible());
 await p.tap('#toggle-btn');await p.tap('#fit');console.log('fit',await p.innerText('#scale'));
});
