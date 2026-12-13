require('./host.cjs')(async open=>{
  for (const [name,w,h] of [['desktop',1366,768],['mobile',390,844],['narrow',320,640],['tablet',822,940]]) {
    const p=await open(w,h,w<600);
    await p.screenshot({path:'output/'+name+'.png'});
    console.log(name,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#board').getBoundingClientRect().bottom]));
    await p.close();
  }
});
