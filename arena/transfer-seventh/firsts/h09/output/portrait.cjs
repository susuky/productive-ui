const assert=require('node:assert/strict'), fs=require('node:fs');
require('./run.cjs')(async fresh=>{
 for (const w of [1440,320]){
  const {page:p,ctx,capture,press}=await fresh(w);
  const click=s=>press(p.locator(s));
  const png=await p.evaluate(()=>{
    const a=document.createElement('canvas');a.width=137;a.height=289;
    const c=a.getContext('2d');c.fillStyle='#18504f';c.fillRect(0,0,a.width,a.height);
    c.fillStyle='#ffc168';c.beginPath();c.arc(56,108,31,0,Math.PI*2);c.fill();
    return a.toDataURL();
  });
  const file='output/portrait.png';
  fs.writeFileSync(file, Buffer.from(png.split(',')[1],'base64'));
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click('#open-art')]);
  await chooser.setFiles(file);
  await p.waitForFunction(()=>AppConfig.WIDTH===137&&AppConfig.HEIGHT===289);
  await click('#compare-art');await click('#confirm-pin');
  await click('#canvas_minipaint');
  await click('#compare-art');
  await capture('portrait');
  assert(await p.evaluate(()=>document.querySelector('#proof-before').toDataURL()!==document.querySelector('#proof-after').toDataURL()));
  if(w===1440){
   for (const [key,side] of [['Home','after'],['End','before']]){
    await p.keyboard.press(key);
    const [dl]=await Promise.all([p.waitForEvent('download'),click('#export-proof')]);
    const target='output/edge-'+side+'.png';await dl.saveAs(target);
    const src='data:image/png;base64,'+fs.readFileSync(target).toString('base64');
    const result=await p.evaluate(async ([src,side])=>{
     const img=new Image();img.src=src;await img.decode();
     const ctx=document.createElement('canvas').getContext('2d');
     ctx.canvas.width=img.width;ctx.canvas.height=img.height;ctx.drawImage(img,0,0);
     return [img.width,img.height,ctx.canvas.toDataURL()===document.querySelector('#proof-'+side).toDataURL()];
    },[src,side]);
    console.log('edge',key,side,result);assert.deepEqual(result,[137,289,true]);
    if(key==='Home'){await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'divider')}
   }
  }
  console.log('portrait test passed',w);await ctx.close()
 }
});
