const fs=require('fs');
require('./server.cjs')(async(browser,url)=>{
 const p=await browser.newPage({viewport:{width:1160,height:690}});
 p.setDefaultTimeout(3500);p.on('pageerror',e=>console.log(e.message));
 await p.goto(url+'?raw='+encodeURIComponent(fs.readFileSync('input/exhibit.dot','utf8')));
 await p.waitForSelector('.node');await p.waitForTimeout(200);
 console.log(await p.evaluate(async()=>{
 let v=await Viz.instance(), o=JSON.parse(v.renderString(GraphvizOnline.editor.getValue(),{format:'json'}));
 return [o.name,o.directed,o.objects.map(({_gvid,name,label,nodes})=>[_gvid,name,label,nodes]),o.edges.map(({_gvid,tail,head,label})=>[_gvid,tail,head,label]),document.querySelector('.node').outerHTML,document.querySelector('.edge').outerHTML,document.querySelector('.cluster').outerHTML]
 }));
 await p.screenshot({path:'output/baseline.png'});
 await p.addStyleTag({content:':root{--editor-width:30%} #review svg text{font-family:Arial;font-size:13px;fill:#23364e} #review .node ellipse{stroke:#73869c;fill:#fff} .cluster polygon{fill:#f4f7fa;stroke:#c4d0e1} #review #node3 ellipse{fill:#1a6170;stroke:#1a6170} #review #node3 text{fill:white} #review{margin-bottom:200px}'});
 await p.waitForTimeout(500);await p.screenshot({path:'output/frame-bottom.png'});
 await p.addStyleTag({content:'#review{margin:0 275px 0 0}'});await p.setViewportSize({width:1161,height:690});await p.waitForTimeout(400);await p.screenshot({path:'output/frame-side.png'});
 await p.selectOption('#engine select','circo');await p.waitForTimeout(200);console.log(await p.locator('.node').count());
});
