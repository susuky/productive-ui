const fs=require('fs');
require('./serve.cjs')(async(page,url)=>{
let p=await page(1440); await p.goto(url);await p.waitForSelector('#review svg');await p.screenshot({path:'output/original.png'});await p.locator('#engine select').selectOption('neato');await p.waitForTimeout(150);
let src=fs.readFileSync('input/dependencies.dot','utf8');await p.evaluate(src=>GraphvizOnline.editor.getSession().setValueAndRenderGraphImmediately(src),src);await p.locator('#review g.node').first().waitFor();await p.waitForTimeout(180);
console.log(await p.evaluate(async d=>{let viz=await Viz.instance(), graph=viz.renderJSON(d,{engine:"dot"});return {editor:GraphvizOnline.editor.getValue(),node:document.querySelector('#review g.node').outerHTML,graph:Object.keys(graph),obj:graph.objects.map(a=>[a.name,a.label,a._gvid,a.pos]),links:graph.edges.map(a=>[a.tail,a.head]),download:download.download}},src));
await p.locator('#format select').selectOption('json');await p.waitForSelector('#review #text');console.log((await p.locator('#text').innerText()).slice(0,100));await p.locator('#share').click();await p.waitForSelector('#shareurl');console.log('share',(await p.inputValue('#shareurl')).slice(0,100))})
