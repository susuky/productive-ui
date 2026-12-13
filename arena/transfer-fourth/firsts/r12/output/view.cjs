const run=require('./browser.cjs');
run(async page=>{
 for(const [w,h,t] of [[1366,800,false],[375,600,true],[320,480,true]]) {
  const p=await page(w,h,'site/',t);
  await p.waitForTimeout(120);
  const capture=async key=>p.screenshot({path:'output/'+w+'-'+key+'.png'});
  await capture('empty');
  await p.locator('#file').setInputFiles('input/samples/round.json');
  await p.waitForTimeout(100);
  await capture('sample');
  console.log(w,await p.evaluate(()=>[venueMap.getZoom(),venueMap.getCenter(),document.querySelectorAll('.point-pin').length]));
  await p.locator('#home').click();await capture('fit');
  await p.locator('.active .edit').click();await capture('edit');
 }
});
