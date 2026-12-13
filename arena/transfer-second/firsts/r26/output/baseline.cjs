const fs=require('fs'),src=fs.readFileSync('input/exhibit.dot','utf8');
require('./browser.cjs')('input/product',async(b,url)=>{
 const p=await b.newPage();p.setDefaultTimeout(4000);p.on('pageerror',e=>console.log(e.message));await p.goto(url+'#'+encodeURIComponent(src));await p.waitForSelector('#review svg .node');console.log('initial nodes',await p.locator('.node').count());
 console.log(await p.evaluate(async src=>{let v=await Viz.instance(),r=v.render(src,{format:'json'}),j=JSON.parse(r.output);return [j.objects.map(o=>[o._gvid,o.name,o.label,o.nodes]),j.edges.map(e=>[e._gvid,e.tail,e.head,e.label]),[...document.querySelectorAll('.node,.edge')].map(g=>[g.id,g.querySelector('title').textContent])]},src));
 await p.screenshot({path:'output/old.png'});await p.locator('#engine select').selectOption('circo');await p.waitForTimeout(220);await p.locator('#raw input').check();await p.waitForSelector('#text');console.log('raw', (await p.locator('#text').innerText()).slice(0,80));
})
