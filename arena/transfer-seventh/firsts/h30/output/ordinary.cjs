const fs=require('node:fs'),run=require('./host.cjs'),assert=require('node:assert/strict');
run(async pageAt=>{
 const p=await pageAt(1440,'input/product/');
 await p.locator('#main_menu_0_0').click();
 await p.locator('#main_menu_1_2').click();
 const [c]=await Promise.all([p.waitForEvent('filechooser'),p.locator('#main_menu_2_0').click()]);
 await c.setFiles('output/final/1440/portable.json');
 await p.waitForFunction(()=>AppConfig.WIDTH===240);await p.waitForTimeout(300);
 const received=await p.evaluate(()=>JSON.parse(FileSave.export_as_json()));
 const expected=JSON.parse(fs.readFileSync('output/final/1440/native-project.json'));
 assert.deepEqual(received,expected);
 await p.screenshot({path:'output/stock-portable.png'});
 console.log('Stock miniPaint also opened the portable project, all native fields identical');
 await p.close();
 for(let w of [320,390]){
  const m=await pageAt(w);const touch=s=>m.locator(s).tap();
  await touch('#main_menu_0_0');await touch('#main_menu_1_2');
  const [f]=await Promise.all([m.waitForEvent('filechooser'),touch('#main_menu_2_0')]);await f.setFiles('output/final/1440/portable.json');
  await m.waitForFunction(()=>document.querySelector('#proof-start span').textContent==='Compare');await touch('#proof-start');
  const position=async()=>Number(await m.locator('#proof-divider').getAttribute('aria-valuenow'));
  assert.equal(await position(),169);
  const r=await m.locator('#proof-frame').boundingBox();
  const x=r.x+169/240*r.width,y=r.y+.39*r.height;
  const s=await m.context().newCDPSession(m);
  const emit=async(type,xx)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:xx==null?[]:[{id:0,x:xx,y}]});
  await emit('touchStart',x);
  for(let i=1;i<=20;i++)await emit('touchMove',x-(x-r.x-r.width*.1)*i/20);
  await emit('touchEnd');await s.detach();
  assert.equal(await position(),24);
  await m.screenshot({path:'output/cross-device-'+w+'.png'});
  console.log(w,'Desktop portable on phone, seam restored at 169. Touch on line inside image released at 24 of 240.');
  await m.close()
 }
})
