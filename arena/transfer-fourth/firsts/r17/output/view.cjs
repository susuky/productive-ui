require('./run.cjs')(async start=>{
  for(const [width,height,mobile] of [[1366,768,false],[390,844,true],[1024,768,false]]){
    const page=await start(width,height,mobile);
    await page.waitForTimeout(250);
    console.log(width,await page.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom(),document.querySelector('#layers').innerText,document.querySelectorAll('.point-pin').length]));
    await page.screenshot({path:'output/'+width+'.jpg',quality:77});
    await page.click('.open-row');
    await page.waitForTimeout(250);
    await page.screenshot({path:'output/'+width+'edit.jpg',quality:72});
  }
});
