require('./harness.cjs')(async fresh=>{
  const p=await fresh();
  for(const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844],[360,800]]) {
    await p.setViewportSize({width,height});
    await p.waitForTimeout(180);
    console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight, ...Array.from(document.querySelectorAll('.wrap,.metrics,.bar,.cardhead,.reading,.output')).filter(el=>el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+3).map(el=>el.className+' '+[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight].join(','))]));
    await p.screenshot({path:'output/'+width+'.png',fullPage:true});
  }
})
