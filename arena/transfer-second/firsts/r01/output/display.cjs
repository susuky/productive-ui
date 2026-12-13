require('./run.cjs')(async ({open,assert})=>{
  for(const [w,h] of [[1440,900],[390,844],[320,568],[768,1024],[910,650],[1024,768],[375,667],[1280,720]]) {
    const page = await open(w,h);
    await page.screenshot({path:'output/view'+w+'.png'});
    console.log(w,h,await page.evaluate(()=>[
      document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight,
      ...['.board','#paper','.foot','#list','.properties','#project'].map(s=>{
        const e=document.querySelector(s);const r=e.getBoundingClientRect();return [s,Math.round(r.width),Math.round(r.height),e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight].join(' ');
      })
    ]));
    await page.close();
  }
});
