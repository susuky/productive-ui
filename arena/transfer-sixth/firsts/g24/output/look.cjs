require('./serve.cjs')(async(make,url)=>{
 await Promise.all([1440,390,320].map(async w=>{
  const p=await make(w);
  p.on('console',m=>{if(w===320)console.log(m.type(),m.text().slice(0,200))});
  await p.goto(url);await p.waitForTimeout(700);
  console.log(w,await p.evaluate(()=>({view:[innerWidth,innerHeight],name:document.querySelector('#node-name').innerText,error:document.querySelector('#error').textContent,nodes:Array.from(document.querySelectorAll('.node'),g=>[g.getAttribute('aria-label'),g.getBoundingClientRect().width,g.getBoundingClientRect().height]),overflows:Array.from(document.querySelectorAll('main,#panel,#options,.memo,.current,#review-pane,.routes,#graphbar,#editbar')).map(n=>[n.id||n.className,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight])})));
  await p.screenshot({path:'output/look'+w+'.png'});
  await p.locator('#dot').click();await p.waitForTimeout(100);
  await p.screenshot({path:'output/editor'+w+'.png'});
  await p.locator('#settings').click();await p.waitForTimeout(100);await p.screenshot({path:'output/options'+w+'.png'});
 }))
})
