const fs=require('fs');
require('./harness.cjs')(async(b,u)=>{
 const p=await b.newPage({viewport:{width:320,height:568}});p.setDefaultTimeout(3000);
 await p.goto(u+'input/product/?raw='+encodeURIComponent(fs.readFileSync('input/exhibit.dot','utf8')));await p.waitForSelector('.node');
 await p.evaluate(async()=>{
  const s=GraphvizOnline.editor.getValue(),g=(await Viz.instance()).renderSVGElement(s);document.body.replaceChildren(g);g.id='frame';g.querySelector('#node3 ellipse').setAttribute('fill','#4843b6');g.querySelector('#node3 text').setAttribute('fill','#fff');
  document.body.insertAdjacentHTML('beforeend','<section><h2>Review <small>Design</small></h2><code>review_design</code><main><div><b>Into Review</b><p>Draft</p><p>Print queue</p></div><div><b>From Review</b><p>Print queue</p></div></main><textarea>Check the caption proof</textarea></section>');
 });await p.addStyleTag({content:'body{font:14px Arial;color:#252b39;background:#edf0f3}#frame{display:block;width:300px;height:280px;margin:10px}section{padding:18px;background:white}main{display:flex;gap:30px;margin:20px 0}h2{margin:0 0 5px}small{font-size:12px}textarea{width:95%;padding:8px;font:inherit}'});
 await p.screenshot({path:'output/fit.jpg',quality:60});await p.addStyleTag({content:'#frame{width:815px;margin-left:-93px}main>div:first-child{color:#ac4a12}main>div:last-child{color:#067561}'});await p.screenshot({path:'output/focus.jpg',quality:60});
})
