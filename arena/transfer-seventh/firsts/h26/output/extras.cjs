require('./runtime.cjs')(async({start,fs,assert})=>{
 const desk=await start(),get=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
 const audioOriginal=JSON.parse(fs.readFileSync('input/session.json'));
 for(const [i,part] of ['.clip[data-id="R02"]','#trim-start','#trim-end'].entries()){
  const rect=await desk.locator(part).boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
  await desk.mouse.move(x,y);await desk.mouse.down();await desk.mouse.move(x+(i===1?-11:12),y,{steps:8});await desk.mouse.up();
  const s=await get(desk);assert.equal(s.history.length,i+1);const r=s.regions[1];console.log('Desktop drag',part,r.startMs,r.endMs);
  if(i===0)assert.equal(r.endMs-r.startMs,1900)
 }
 for(let i=0;i<3;i++)await desk.keyboard.press('Control+z');
 assert.deepEqual((await get(desk)).regions,audioOriginal.regions);
 const phone=await start(320,480);
 assert.equal(await get(phone),null);
 const chooser=phone.waitForEvent('filechooser');await phone.tap('#open');await (await chooser).setFiles('output/transfer.json');
 await phone.getByRole('status').filter({hasText:'Opened'}).waitFor();
 const desktopFile=JSON.parse(fs.readFileSync('output/transfer.json'));assert.deepEqual(await get(phone),desktopFile);
 await phone.tap('#undo');assert.deepEqual((await get(phone)).regions[2],desktopFile.history.at(-1).before);
 await phone.tap('article[data-id="R02"] .more');await phone.tap('article[data-id="R02"] .edit');
 assert.equal(await phone.inputValue('#note'),'Unsaved north');await phone.tap('[type=submit]');
 assert.equal((await get(phone)).regions[1].note,'Unsaved north');
 await phone.reload();await phone.waitForSelector('article');assert.equal((await get(phone)).regions[1].note,'Unsaved north');
 await phone.tap('#undo');assert.deepEqual((await get(phone)).regions[1],audioOriginal.regions[1]);
 console.log('Fresh 320px device opened actual JSON, undid R03, resumed R02 draft, saved, reopened, undid.');
 await phone.tap('#add');await phone.tap('#label');await phone.keyboard.insertText('Short clip');
 await phone.fill('#start','19999');await phone.fill('#end','20000');await phone.tap('[type=submit]');
 await phone.screenshot({path:'output/end-boundary.png'});
 assert.equal((await get(phone)).regions.at(-1).endMs,20000);
 console.log('1ms clip at end viewport',await phone.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]))
})
