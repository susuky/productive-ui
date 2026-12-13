require('./testbase.cjs')(async(browser,url)=>{
 for(let [width,height] of [[1366,800],[375,615],[320,528]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<700});
 p.setDefaultTimeout(2200);p.on('pageerror',e=>console.log(e));
 await p.goto(url);
 const shot=async name=>p.screenshot({path:'output/'+name+width+'.jpg',quality:70});
 await shot('empty');
 console.log(await p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom()]));
 await p.locator('#sample').click();await p.locator('#apply').click();
 await shot('sample');
 console.log(await p.evaluate(()=>[venueMap.getCenter(),venueMap.getZoom(),document.querySelector('.record.selected')?.getBoundingClientRect()]));
 await p.locator('.edit').click();await shot('edit');
 await p.close()
 }
})
