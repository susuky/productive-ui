require('./harness.cjs')(async setup=>{
  const p=await setup();
  for(const [w,h] of [[1366,768],[1120,720],[936,700],[390,630],[320,568]]){
    await p.setViewportSize({width:w,height:h});await p.waitForTimeout(90);
    console.log(w,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,...[document.getElementById('curve'),document.getElementById('unknowns')].map(n=>Math.round(n.getBoundingClientRect().bottom))]));
    await p.screenshot({path:'output/'+w+'.png',fullPage:true});
  }
})
