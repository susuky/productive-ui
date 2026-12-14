const run=require('./check.cjs');
run(async({page,width,height,mobile,context,paste,committed,button,act,assert,box,shot})=>{
 const content=Array.from({length:28},(_,i)=> (i===0?'Open API':'row '+i).padEnd(78,' ')+'END').join('\n');
 await paste(content);
 if(!mobile){
  await act(button('tool-select---move'));
  await box(718,436,762,456);
 }
 await act(button('export-button'));
 await act(button('svg-button'));
 const preview=button('svg-preview');
 const size=()=>preview.evaluate(e=>[e.clientWidth,e.clientHeight,e.scrollWidth,e.scrollHeight,e.scrollTop,e.scrollLeft,document.documentElement.scrollWidth]);
 const fit=await size();console.log(width,'fit',fit);
 assert.equal(fit[0],fit[2]);assert.equal(fit[1],fit[3]);
 await act(page.getByRole('button',{name:/zoom/}));
 const zoom=await size();console.log(width,'zoom',zoom);
 assert.ok(zoom[2]>zoom[0] && zoom[3]>zoom[1]);
 if(mobile){
  const cdp=await context.newCDPSession(page);
  const {x,y,width:w,height:h}=await preview.boundingBox();
  const move=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
  await move('touchStart',x+w-21,y+h-21);
  for(let i=1;i<=8;i++) await move('touchMove',x+w-21-i*20,y+h-21-i*18);
  await move('touchEnd');await cdp.detach();
 }else{
  const row=preview.locator("text").first();
  const bounds=await row.boundingBox();
  await page.mouse.move(bounds.x+1,bounds.y+bounds.height/2);
  await page.mouse.down();await page.mouse.move(bounds.x+107,bounds.y+bounds.height/2,{steps:12});await page.mouse.up();
  const selected=await page.evaluate(()=>getSelection().toString());
  await page.keyboard.press('Control+c');
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  console.log(width,'mouse copied',copied,'selected',selected);
  assert.equal(copied,selected);assert.equal(selected.trim(),'Open API');
  await page.mouse.wheel(185,167);
 }
 await page.waitForTimeout(350);
 const after=await size();console.log(width,'scrolled',after);
 assert.ok(after[4]>0&&after[5]>0&&after[6]===width);
 await act(page.getByRole('button',{name:/fit/}));
 assert.deepEqual(await size(),fit);
 await act(button('export-button'));
 assert.equal(await committed(),content);
},'interaction');
