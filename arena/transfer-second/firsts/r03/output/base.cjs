require('./browser.cjs')(async(page,url,dot)=>{
const p=await page();await p.goto(url+'#'+encodeURIComponent(dot));await p.waitForSelector('svg g.node');await p.waitForTimeout(200);
console.log(await p.evaluate(async()=>{
const viz=await Viz.instance(),dot=GraphvizOnline.editor.getValue(),j=JSON.parse(viz.render(dot,{format:'json'}).output);
return [j.objects.map(({_gvid,name,label,nodes})=>[_gvid,name,label,nodes]),j.edges.map(({_gvid,tail,head,label})=>[_gvid,tail,head,label]),document.querySelector('#review svg').outerHTML.slice(0,3700)]
}));
await p.screenshot({path:'output/original.png'});await p.click('#share');await p.waitForSelector('#shareurl:visible');console.log('share', (await p.inputValue('#shareurl')).substring(0,70));await p.selectOption('#engine select','circo');await p.waitForTimeout(200);await p.click('#toggle-btn');
await p.setViewportSize({width:390,height:620});await p.selectOption('#engine select','dot');await p.waitForTimeout(400);
await p.addStyleTag({content:'head{} #options {display:none} #review {background:#f6f8fd; margin-bottom:240px} #review .graph>polygon {fill:transparent} .node ellipse {fill:white;stroke:#7584a5} #node3 ellipse {fill:#185aef} #node3 text {fill:white} .edge path{stroke:#58617a} .node text{font-family:sans-serif} #review::after{position:fixed;bottom:0;left:0;right:0;background:white;padding:20px;white-space:pre;line-height:2.0;font-family:sans-serif;content:"Design / Review    review_design\\A← Draft         ← Print queue    revise\\A→ Print queue\\A  Add a note…"}'});await p.screenshot({path:'output/try1.png'});await p.addStyleTag({content:'#review svg{transform:scale(1.85);transform-origin:34% 49%} #review::after{content:"Review     •    review_design\\A Incoming     |    Outgoing\\A Draft                Print queue\\A Print queue    revise\\A  Add a note…"}'});await p.screenshot({path:'output/try2.png'})
})
