const run=require('./harness.cjs');
run(async make=>{
  for (const mobile of [false,true]){
    const p=mobile?await make(390,844,true):await make();
    async function screenshot(name){
      await p.screenshot({path:'output/'+(mobile?'mobile-':'desktop-')+name+'.png'});
    }
    await screenshot('empty');
    console.log(await p.evaluate(()=>({center:venueMap.getCenter(),zoom:venueMap.getZoom(),width:document.body.scrollWidth,svg:document.querySelector('img.leaflet-image-layer').getBoundingClientRect()})));
    await p.click('#sample');await p.waitForSelector('#item-3');
    await p.waitForSelector('#toast',{state:'hidden',timeout:5000});
    await screenshot('sample');
    await p.click('.point[title^="3 ·"]');
    await screenshot('editor');
    await p.click('.cancel');await p.click('#home');
    await screenshot('full');
    await p.close();
  }
});
