require('./runner.cjs')(async({open})=>{
 for (const width of [360,1240,320,390]) {
 const p=await open(width,width===1240?870:width===390?740:560);
 const snap=name=>p.screenshot({path:'output/'+(process.argv[2]||'')+name+width+'.jpg',quality:90});
 await snap('intro');
 await p.locator('#sample').click();await p.locator('.row').first().waitFor();
 await snap('list');console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('#session').offsetHeight,document.querySelector('.row').offsetHeight]));
 await p.locator('[data-id="p011"] .open').click();await snap('edit');
 await p.keyboard.press('Escape');await p.locator('#files').click();await snap('files');await p.close();
 }
});
